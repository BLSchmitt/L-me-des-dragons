// Missions : les quatre actions du jeu (lancer, refuser, tick, collecter). Fonctions pures et totales :
// (contenu, état, paramètres, horloge, hasard) -> nouvel état. Aucune lecture de Date.now()/Math.random(),
// aucune exception : un lancement ou un refus interdit renvoie { ok: false, error }.
import { applyEffects, encounterFlag, evalCondition, isCheating } from "./conditions";
import { consumableStock, heroLossFactor, spendConsumables, troopLossFactor } from "./consumables";
import { lookup } from "./lookup";
import { sworn } from "./paths";
import { addXp, healingUntil, heroHp, heroHpLoss, isHeroWounded, ownedCopies, settleHp, successChance } from "./progression";
import { isPotion } from "./remedies";
import {
  approachHpFactor,
  diffUnlocks,
  effectiveMission,
  findOption,
  isHeroBusy,
  isRepeatable,
  isTroopBusy,
  missionStatus,
  missionTexts,
  resultText,
  statsOf,
  unlockSnapshot,
} from "./story";
import { TeamPower, normalizeParty, partyDurationMs, partyOfInstance, teamPower } from "./team";
import { addTroopXp, findTroop, troopLosses, troopXpShare, withDeed } from "./troops";
import {
  GameContent,
  GameState,
  HeroId,
  HeroMissionResult,
  HeroState,
  ItemId,
  JournalEntry,
  MissionDef,
  MissionId,
  MissionInstance,
  MissionResult,
  MissionStats,
  OptionId,
  PartyInput,
  StartError,
  TroopMissionResult,
  TroopState,
} from "./types";

/** Nombre maximal d'entrées « ordinaires » du journal (contrats, échecs, refus). */
export const JOURNAL_MAX = 100;

/**
 * Borne le journal : l'entrée qui clôt une mission d'histoire (sa PREMIÈRE réussite, la seule possible
 * en jeu) est gardée pour toujours, donc une au plus par mission d'histoire du contenu ; toutes les
 * autres sont limitées aux JOURNAL_MAX plus récentes. L'ordre chronologique est conservé.
 * Même référence si rien n'est retiré.
 */
export function capJournal(content: GameContent, journal: JournalEntry[]): JournalEntry[] {
  const pinned = new Set<JournalEntry>();
  const closed = new Set<MissionId>();
  for (const e of journal) {
    const mission = lookup(content.missions, e.missionId);
    if (mission === undefined || isRepeatable(mission) || e.outcome !== "success" || closed.has(e.missionId)) continue;
    closed.add(e.missionId);
    pinned.add(e);
  }
  let toDrop = journal.length - pinned.size - JOURNAL_MAX;
  if (toDrop <= 0) return journal;
  return journal.filter((e) => {
    if (pinned.has(e) || toDrop <= 0) return true;
    toDrop -= 1;
    return false;
  });
}

/** D = difficulté de la mission + modificateur de l'option choisie (0 sans option). */
export function missionDifficulty(mission: MissionDef, optionId: OptionId | null): number {
  return effectiveMission(mission, optionId).difficulty;
}

/** Durée DE BASE d'une mission (de l'approche, si on passe `effectiveMission`) en millisecondes (entier de secondes, au moins 1 s : jamais NaN). Avec des consommables : `partyDurationMs`. */
export function missionDurationMs(mission: MissionDef): number {
  const sec = Number.isFinite(mission.durationSec) ? Math.round(mission.durationSec) : 0;
  return Math.max(1, sec) * 1000;
}

/** Points de vie qu'un héros perdrait à son retour, selon l'issue. */
export interface HpRisk {
  heroId: HeroId;
  onSuccess: number;
  onFailure: number;
}

/** Ce que l'approche et les consommables font aux blessures des héros (1 = rien). */
function hpFactor(content: GameContent, mission: MissionDef, optionId: OptionId | null, consumableIds: readonly string[]): number {
  return approachHpFactor(mission, optionId) * heroLossFactor(content, [...new Set(consumableIds)]);
}

/** Détail complet d'un lancement envisagé : puissance ligne par ligne, difficulté, chance, durée, et ce qui l'empêche. */
export interface TeamBreakdown extends TeamPower {
  /** Puissance totale de l'équipe (= `total`). */
  power: number;
  /** Difficulté de la mission, modificateur de l'option compris. */
  difficulty: number;
  /** Chance de réussite : c'est exactement celle du tirage au lancement. */
  chance: number;
  /** Durée de la mission pour cette équipe (consommables de durée compris), en millisecondes. */
  durationMs: number;
  /** Facteur appliqué aux pertes des bataillons par les consommables de l'équipe (1 = aucun effet). */
  troopLossFactor: number;
  /** Ce que chaque héros de l'équipe perdra, selon l'issue (jamais plus que ce qui lui reste au départ). */
  hpRisk: HpRisk[];
  /** Raison qui interdit le lancement (`checkStart`), ou null s'il est permis. */
  error: StartError | null;
}

const EMPTY_TEAM: TeamPower = { lines: [], heroes: 0, troops: 0, abilities: 0, consumables: 0, total: 0 };

/**
 * Tout ce que l'écran de mission affiche pour une équipe : qui apporte quoi (héros, bataillons,
 * capacités, consommables), la puissance totale, la difficulté, la chance, la durée et, s'il y en a
 * une, la raison qui interdit le lancement. Mission inconnue : tout à zéro, erreur « unknown_mission ».
 */
export function teamBreakdown(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  party: PartyInput,
  optionId: OptionId | null,
  now: number
): TeamBreakdown {
  const base = lookup(content.missions, missionId);
  const error = checkStart(content, state, missionId, party, optionId, now);
  if (!base) return { ...EMPTY_TEAM, power: 0, difficulty: 0, chance: 0, durationMs: 0, troopLossFactor: 1, hpRisk: [], error };
  const mission = effectiveMission(base, optionId);
  const team = teamPower(content, state, mission, party);
  const difficulty = mission.difficulty;
  const { heroIds, consumableIds } = normalizeParty(party);
  const factor = hpFactor(content, base, optionId, consumableIds);
  const hpRisk = [...new Set(heroIds)]
    .filter((id) => lookup(content.heroes, id) && lookup(state.heroes, id))
    .map((heroId): HpRisk => {
      const hp = heroHp(content, state, heroId, now);
      const loss = (success: boolean) => Math.min(hp, heroHpLoss(content, heroId, success, factor));
      return { heroId, onSuccess: loss(true), onFailure: loss(false) };
    });
  return {
    ...team,
    power: team.total,
    difficulty,
    chance: successChance(content, team.total, difficulty),
    durationMs: partyDurationMs(content, mission, consumableIds),
    troopLossFactor: troopLossFactor(content, [...new Set(consumableIds)]),
    hpRisk,
    error,
  };
}

/**
 * Chance affichée au joueur avant de lancer (c'est exactement le calcul du tirage réel). 0 si mission inconnue.
 * `party` : un id de héros (seul), ou une équipe { heroIds, troopIds?, consumableIds? }.
 */
export function estimateChance(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  party: PartyInput,
  optionId: OptionId | null
): number {
  const mission = lookup(content.missions, missionId);
  if (!mission) return 0;
  const played = effectiveMission(mission, optionId);
  return successChance(content, teamPower(content, state, played, party).total, played.difficulty);
}

/**
 * Héros qu'on peut envoyer sur cette mission à l'instant `now` : présents, libres, ni blessés ni en train de
 * se soigner, dans l'ordre du contenu. Mission à héros imposé : liste vide si ce héros n'est pas disponible ; lui seul
 * si la mission n'a qu'un emplacement de héros.
 */
export function eligibleHeroes(content: GameContent, state: GameState, missionId: MissionId, now: number): HeroId[] {
  const mission = lookup(content.missions, missionId);
  if (!mission) return [];
  const free = Object.keys(content.heroes).filter(
    (id) => lookup(state.heroes, id) !== undefined && !isHeroBusy(state, id) && healingUntil(state, id, now) === null && !isHeroWounded(content, state, id, now)
  );
  if (mission.requiredHeroId === undefined) return free;
  if (!free.includes(mission.requiredHeroId)) return [];
  return mission.heroSlots > 1 ? free : [mission.requiredHeroId];
}

const hasDuplicate = (ids: readonly string[]): boolean => new Set(ids).size !== ids.length;

/**
 * null si le lancement est permis, sinon la raison. Utilisé par `startMission` ET par les écrans
 * (bouton désactivé + raison affichée). `party` : un id de héros (seul) ou une équipe.
 * Ordre des contrôles : mission, composition de l'équipe (vide, doublons, emplacements), héros
 * (inconnu, héros imposé absent, occupé, en cours de soin, blessé), bataillons, consommables, puis l'option
 * (une approche dont la condition `when` est fausse est inconnue du joueur).
 */
export function checkStart(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  party: PartyInput,
  optionId: OptionId | null,
  now: number
): StartError | null {
  const mission = lookup(content.missions, missionId);
  if (!mission) return "unknown_mission";
  const status = missionStatus(content, state, missionId);
  if (status === "locked") return "locked";
  if (status === "done" && !isCheating(state)) return "done";
  if (status === "active") return "already_active";

  const { heroIds, troopIds, consumableIds } = normalizeParty(party);
  if (heroIds.length === 0) return "no_hero"; // des bataillons ne partent jamais sans héros
  if (hasDuplicate(heroIds) || hasDuplicate(troopIds) || hasDuplicate(consumableIds)) return "duplicate_member";
  if (heroIds.length > mission.heroSlots) return "too_many_heroes";
  if (troopIds.length > mission.troopSlots) return "too_many_troops";
  if (consumableIds.length > mission.consumableSlots) return "too_many_consumables";

  for (const heroId of heroIds) {
    if (!lookup(content.heroes, heroId) || !lookup(state.heroes, heroId)) return "unknown_hero";
  }
  if (mission.requiredHeroId !== undefined && !heroIds.includes(mission.requiredHeroId)) return "wrong_hero";
  for (const heroId of heroIds) if (isHeroBusy(state, heroId)) return "hero_busy";
  for (const heroId of heroIds) if (healingUntil(state, heroId, now) !== null) return "hero_healing";
  for (const heroId of heroIds) if (isHeroWounded(content, state, heroId, now)) return "hero_wounded";

  for (const troopId of troopIds) {
    const troop = findTroop(state, troopId);
    if (!troop || !lookup(content.troopTypes, troop.typeId)) return "unknown_troop";
  }
  for (const troopId of troopIds) if (isTroopBusy(state, troopId)) return "troop_busy";

  for (const consumableId of consumableIds) if (!lookup(content.consumables, consumableId)) return "unknown_consumable";
  for (const consumableId of consumableIds) if (isPotion(lookup(content.consumables, consumableId))) return "not_for_mission";
  for (const consumableId of consumableIds) if (consumableStock(state, consumableId) < 1) return "consumable_missing";

  if (mission.choice) {
    if (optionId === null) return "choice_required";
    const option = findOption(mission, optionId);
    if (!option || !evalCondition(content, option.when, state)) return "unknown_option";
    if (option.decline) return "option_declines";
  } else if (optionId !== null) {
    return "unknown_option";
  }
  return null;
}

export type StartResult =
  | { ok: true; state: GameState; instance: MissionInstance }
  | { ok: false; error: StartError };

/**
 * Lance la mission avec une équipe : tire l'issue tout de suite (`willSucceed`), crée l'instance,
 * CONSOMME les consommables (même si la mission échoue ensuite) et fige les points de vie des héros
 * jusqu'au retour (`hpAt` = heure de fin : pas de récupération en route). Ne lève jamais.
 * `timeScale` : multiplie la durée (réglage de développement « missions 10 fois plus courtes »), au moins 1 s.
 */
export function startMission(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  party: PartyInput,
  optionId: OptionId | null,
  now: number,
  rng: () => number,
  timeScale = 1
): StartResult {
  const error = checkStart(content, state, missionId, party, optionId, now);
  if (error) return { ok: false, error };
  const mission = lookup(content.missions, missionId);
  if (!mission) return { ok: false, error: "unknown_mission" };
  const { heroIds, troopIds, consumableIds } = normalizeParty(party);
  const chance = estimateChance(content, state, missionId, party, optionId);
  const scale = Number.isFinite(timeScale) && timeScale > 0 ? Math.min(1, timeScale) : 1;
  const endTime = now + Math.max(1000, Math.round(partyDurationMs(content, effectiveMission(mission, optionId), consumableIds) * scale));
  const instance: MissionInstance = {
    id: `i${state.nextInstanceSeq}`,
    missionId,
    heroId: heroIds[0],
    heroIds,
    troopIds,
    consumableIds,
    optionId,
    startTime: now,
    endTime,
    status: "in_progress",
    willSucceed: rng() < chance,
  };
  const heroes: Record<HeroId, HeroState> = { ...state.heroes };
  for (const heroId of heroIds) heroes[heroId] = settleHp(content, state, heroId, now, endTime);
  const next = spendConsumables({ ...state, heroes }, consumableIds);
  return {
    ok: true,
    state: { ...next, missions: [...next.missions, instance], nextInstanceSeq: next.nextInstanceSeq + 1 },
    instance,
  };
}

/** null si le refus est permis : mission accessible et option marquée `decline`. */
export function checkDecline(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  optionId: OptionId
): StartError | null {
  const mission = lookup(content.missions, missionId);
  if (!mission) return "unknown_mission";
  const status = missionStatus(content, state, missionId);
  if (status === "locked") return "locked";
  if (status === "done") return "done";
  if (status === "active") return "already_active";
  const option = findOption(mission, optionId);
  if (!option || !option.decline) return "unknown_option";
  return null;
}

export type DeclineResult = { ok: true; state: GameState } | { ok: false; error: StartError };

/**
 * « Ne pas faire cette mission » : aucun héros envoyé, `stats[missionId].declines` + 1, une ligne au
 * journal, et c'est tout. La mission reste disponible, rien ne se débloque, aucun drapeau n'est posé.
 */
export function declineMission(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  optionId: OptionId,
  now: number
): DeclineResult {
  const error = checkDecline(content, state, missionId, optionId);
  if (error) return { ok: false, error };
  const next = bumpStats(state, missionId, "declines");
  return { ok: true, state: pushJournal(content, next, { at: now, missionId, heroId: null, optionId, outcome: "declined" }) };
}

/** Passe en « ready » les instances dont l'heure de fin est atteinte. Même référence si rien ne change. */
export function tickMissions(state: GameState, now: number): GameState {
  let changed = false;
  const missions = state.missions.map((m) => {
    if (m.status === "in_progress" && now >= m.endTime) {
      changed = true;
      return { ...m, status: "ready" as const };
    }
    return m;
  });
  return changed ? { ...state, missions } : state;
}

/**
 * Collecte une instance prête : récompenses, effets, compteurs, journal ; l'instance est retirée.
 *  - XP de la mission (divisée en cas d'échec) PARTAGÉE à parts égales entre les héros présents (floor) ;
 *  - or au pot commun ; objet de récompense donné si l'équipe n'en possède aucun exemplaire ;
 *  - chaque héros perd des points de vie (peu à une réussite, beaucoup à un échec, jamais sous 0) à l'heure de son
 *    RETOUR, pas à celle du coffre : exactement ce qu'annonçait `hpRisk`, et le repos pris depuis compte ;
 *  - chaque bataillon gagne sa part d'XP et subit ses pertes DÉFINITIVES ; à 0 il est retiré de l'état ; à une
 *    réussite, il note dans son vécu la caractéristique principale demandée.
 * Instance inconnue ou pas prête : état inchangé et résultat null (double appui sans danger).
 * Instance orpheline (mission disparue du contenu, ou plus aucun héros connu) : retirée, résultat null.
 */
export function collectMission(
  content: GameContent,
  state: GameState,
  instanceId: string,
  now: number
): { state: GameState; result: MissionResult | null } {
  const instance = state.missions.find((m) => m.id === instanceId);
  if (!instance || instance.status !== "ready") return { state, result: null };

  const withoutInstance: GameState = { ...state, missions: state.missions.filter((m) => m.id !== instanceId) };
  const base = lookup(content.missions, instance.missionId);
  const party = partyOfInstance(instance);
  const heroIds = [...new Set(party.heroIds)].filter((id) => lookup(content.heroes, id) && lookup(state.heroes, id));
  if (!base || heroIds.length === 0) return { state: withoutInstance, result: null };
  const mission = effectiveMission(base, instance.optionId);
  const chiefId = heroIds[0];

  const before = unlockSnapshot(content, state);
  const success = instance.willSucceed;
  const option = findOption(mission, instance.optionId);
  const divisor = content.rules.failureXpDivisor > 0 ? content.rules.failureXpDivisor : 1;
  const missionXp = success ? mission.xpReward : Math.floor(mission.xpReward / divisor);

  // 1. Héros : part d'XP, points de vie
  const wounds = hpFactor(content, base, instance.optionId, party.consumableIds);
  const heroShare = Math.floor(missionXp / heroIds.length);
  const heroes: Record<HeroId, HeroState> = { ...withoutInstance.heroes };
  const heroResults: HeroMissionResult[] = [];
  for (const heroId of heroIds) {
    const heroBefore = state.heroes[heroId];
    // `hpAt` est l'heure de son retour (recalée avec l'horloge) : jusque-là, ses points de vie sont ceux du départ.
    const back = settleHp(content, state, heroId, Math.min(now, heroBefore.hpAt));
    const hpLost = Math.min(back.hp, heroHpLoss(content, heroId, success, wounds));
    const { hero: afterXp, leveledUp } = addXp(content, back, heroShare);
    const heroAfter: HeroState = { ...afterXp, hp: back.hp - hpLost };
    heroes[heroId] = heroAfter;
    heroResults.push({
      heroId,
      xpGained: heroShare,
      levelBefore: heroBefore.level,
      xpBefore: heroBefore.xp,
      levelAfter: heroAfter.level,
      xpAfter: heroAfter.xp,
      leveledUp,
      hpLost,
      hpAfter: heroAfter.hp,
    });
  }

  // 2. Bataillons : part d'XP, puis pertes définitives (calculées sur le niveau qu'ils avaient en mission)
  const lossFactor = troopLossFactor(content, [...new Set(party.consumableIds)]);
  const troopXp = troopXpShare(content, missionXp);
  const troopResults: TroopMissionResult[] = [];
  const troopsAfter = new Map<string, TroopState | null>();
  for (const troopId of [...new Set(party.troopIds)]) {
    const troopBefore = findTroop(state, troopId);
    if (!troopBefore || !lookup(content.troopTypes, troopBefore.typeId)) continue;
    const losses = troopLosses(content, troopBefore, success, lossFactor);
    const grown = addTroopXp(content, troopBefore, troopXp);
    const countAfter = troopBefore.count - losses;
    const veteran = success ? withDeed(grown, mission.stat) : grown;
    troopsAfter.set(troopId, countAfter > 0 ? { ...veteran, count: countAfter } : null);
    troopResults.push({
      troopId,
      typeId: troopBefore.typeId,
      xpGained: troopXp,
      levelBefore: troopBefore.level,
      xpBefore: troopBefore.xp,
      levelAfter: grown.level,
      xpAfter: grown.xp,
      countBefore: troopBefore.count,
      losses,
      countAfter,
      disbanded: countAfter <= 0,
    });
  }
  const troops =
    troopsAfter.size === 0
      ? withoutInstance.troops
      : withoutInstance.troops.flatMap((t) => {
          if (!troopsAfter.has(t.id)) return [t];
          const after = troopsAfter.get(t.id);
          return after ? [after] : [];
        });

  let next: GameState = { ...withoutInstance, heroes, troops, gold: withoutInstance.gold + (success ? mission.goldReward : 0) };

  // 3. Objet de récompense (si l'équipe n'en possède aucun) puis effets de la mission et de l'option
  let duplicateItem: MissionResult["duplicateItem"] = null;
  if (success) {
    if (mission.itemReward !== undefined && lookup(content.items, mission.itemReward)) {
      if (ownedCopies(state, mission.itemReward) > 0) duplicateItem = mission.itemReward;
      else next = applyEffects(next, [{ type: "giveItem", itemId: mission.itemReward }]);
    }
    next = applyEffects(next, mission.onSuccess);
    next = applyEffects(next, option?.effects);
  }

  // 4. Faits : compteur + journal (le journal nomme le chef)
  next = bumpStats(next, mission.id, success ? "successes" : "failures", success ? (option?.tally ?? 1) : 1);
  next = pushJournal(content, next, {
    at: now,
    missionId: mission.id,
    heroId: chiefId,
    optionId: instance.optionId,
    outcome: success ? "success" : "failure",
  });

  const chief = heroResults[0];
  const itemsGained: ItemId[] = Object.keys(next.inventory).filter((id) => ownedCopies(next, id) > ownedCopies(state, id));
  const result: MissionResult = {
    missionId: mission.id,
    heroId: chiefId,
    optionId: instance.optionId,
    success,
    xpGained: chief.xpGained,
    goldGained: next.gold - state.gold,
    itemsGained,
    duplicateItem,
    leveledUp: chief.leveledUp,
    levelBefore: chief.levelBefore,
    xpBefore: chief.xpBefore,
    levelAfter: chief.levelAfter,
    xpAfter: chief.xpAfter,
    text: resultText({ ...mission, ...missionTexts(content, state, mission) }, instance.optionId, success ? "success" : "failure"),
    unlocked: diffUnlocks(before, unlockSnapshot(content, next)),
    encounterHeroId: success ? metHero(next, mission) : null,
    oathId: success && mission.oath && !sworn(next, mission.oath) ? mission.oath.id : null,
    heroes: heroResults,
    troops: troopResults,
    consumableIds: party.consumableIds,
  };
  return { state: next, result };
}

/** Le compagnon que cette mission fait rencontrer, si le joueur n'a pas encore décidé. */
function metHero(state: GameState, mission: MissionDef): HeroId | null {
  const heroId = mission.encounter?.heroId;
  if (heroId === undefined || lookup(state.heroes, heroId) || state.flags[encounterFlag(heroId)] !== undefined) return null;
  return heroId;
}

function bumpStats(state: GameState, missionId: MissionId, field: keyof MissionStats, by = 1): GameState {
  const current = statsOf(state, missionId);
  return { ...state, stats: { ...state.stats, [missionId]: { ...current, [field]: current[field] + by } } };
}

function pushJournal(content: GameContent, state: GameState, entry: JournalEntry): GameState {
  return { ...state, journal: capJournal(content, [...state.journal, entry]) };
}
