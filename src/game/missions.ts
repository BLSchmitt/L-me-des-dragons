// Missions : les quatre actions du jeu (lancer, refuser, tick, collecter). Fonctions pures et totales :
// (contenu, état, paramètres, horloge, hasard) -> nouvel état. Aucune lecture de Date.now()/Math.random(),
// aucune exception : un lancement ou un refus interdit renvoie { ok: false, error }.
import { applyEffects } from "./conditions";
import { lookup } from "./lookup";
import { addXp, heroPower, successChance } from "./progression";
import { diffUnlocks, findOption, isHeroBusy, isRepeatable, missionStatus, resultText, statsOf, unlockSnapshot } from "./story";
import {
  GameContent,
  GameState,
  HeroId,
  JournalEntry,
  MissionDef,
  MissionId,
  MissionInstance,
  MissionResult,
  MissionStats,
  OptionId,
  StartError,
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
  return mission.difficulty + (findOption(mission, optionId)?.difficultyModifier ?? 0);
}

/** Durée d'une mission en millisecondes (entier de secondes, au moins 1 s : jamais NaN). */
export function missionDurationMs(mission: MissionDef): number {
  const sec = Number.isFinite(mission.durationSec) ? Math.round(mission.durationSec) : 0;
  return Math.max(1, sec) * 1000;
}

/** Chance affichée au joueur avant de lancer (c'est exactement le calcul du tirage réel). 0 si mission inconnue. */
export function estimateChance(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  heroId: HeroId,
  optionId: OptionId | null
): number {
  const mission = lookup(content.missions, missionId);
  if (!mission) return 0;
  return successChance(content, heroPower(content, state, heroId), missionDifficulty(mission, optionId));
}

/** Héros libres et autorisés pour cette mission, dans l'ordre du contenu. */
export function eligibleHeroes(content: GameContent, state: GameState, missionId: MissionId): HeroId[] {
  const mission = lookup(content.missions, missionId);
  if (!mission) return [];
  return Object.keys(content.heroes).filter(
    (id) =>
      lookup(state.heroes, id) !== undefined &&
      !isHeroBusy(state, id) &&
      (mission.requiredHeroId === undefined || mission.requiredHeroId === id)
  );
}

/**
 * null si le lancement est permis, sinon la raison. Utilisé par `startMission` ET par les écrans
 * (bouton désactivé + raison affichée).
 */
export function checkStart(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  heroId: HeroId,
  optionId: OptionId | null
): StartError | null {
  const mission = lookup(content.missions, missionId);
  if (!mission) return "unknown_mission";
  const status = missionStatus(content, state, missionId);
  if (status === "locked") return "locked";
  if (status === "done") return "done";
  if (status === "active") return "already_active";
  if (!lookup(content.heroes, heroId) || !lookup(state.heroes, heroId)) return "unknown_hero";
  if (mission.requiredHeroId !== undefined && mission.requiredHeroId !== heroId) return "wrong_hero";
  if (isHeroBusy(state, heroId)) return "hero_busy";
  if (mission.choice) {
    if (optionId === null) return "choice_required";
    const option = findOption(mission, optionId);
    if (!option) return "unknown_option";
    if (option.decline) return "option_declines";
  } else if (optionId !== null) {
    return "unknown_option";
  }
  return null;
}

export type StartResult =
  | { ok: true; state: GameState; instance: MissionInstance }
  | { ok: false; error: StartError };

/** Lance la mission : tire l'issue tout de suite (`willSucceed`), crée l'instance. Ne lève jamais. */
export function startMission(
  content: GameContent,
  state: GameState,
  missionId: MissionId,
  heroId: HeroId,
  optionId: OptionId | null,
  now: number,
  rng: () => number
): StartResult {
  const error = checkStart(content, state, missionId, heroId, optionId);
  if (error) return { ok: false, error };
  const mission = lookup(content.missions, missionId);
  if (!mission) return { ok: false, error: "unknown_mission" };
  const chance = estimateChance(content, state, missionId, heroId, optionId);
  const instance: MissionInstance = {
    id: `i${state.nextInstanceSeq}`,
    missionId,
    heroId,
    optionId,
    startTime: now,
    endTime: now + missionDurationMs(mission),
    status: "in_progress",
    willSucceed: rng() < chance,
  };
  return {
    ok: true,
    state: { ...state, missions: [...state.missions, instance], nextInstanceSeq: state.nextInstanceSeq + 1 },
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
 * Instance inconnue ou pas prête : état inchangé et résultat null (double appui sans danger).
 * Instance orpheline (mission ou héros disparus du contenu) : retirée, résultat null.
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
  const mission = lookup(content.missions, instance.missionId);
  const heroBefore = lookup(state.heroes, instance.heroId);
  if (!mission || !heroBefore) return { state: withoutInstance, result: null };

  const before = unlockSnapshot(content, state);
  const success = instance.willSucceed;
  const option = findOption(mission, instance.optionId);
  const divisor = content.rules.failureXpDivisor > 0 ? content.rules.failureXpDivisor : 1;
  const xpGained = success ? mission.xpReward : Math.floor(mission.xpReward / divisor);

  // 1. XP et or de base
  const { hero: afterXp, leveledUp } = addXp(
    content,
    { ...heroBefore, gold: heroBefore.gold + (success ? mission.goldReward : 0) },
    xpGained
  );
  let next: GameState = { ...withoutInstance, heroes: { ...withoutInstance.heroes, [instance.heroId]: afterXp } };

  // 2. Objet de récompense (une seule fois par héros) puis effets de la mission et de l'option
  let duplicateItem: MissionResult["duplicateItem"] = null;
  if (success) {
    if (mission.itemReward !== undefined && lookup(content.items, mission.itemReward)) {
      if (heroBefore.inventory.includes(mission.itemReward)) duplicateItem = mission.itemReward;
      else next = applyEffects(next, [{ type: "giveItem", itemId: mission.itemReward }], instance.heroId);
    }
    next = applyEffects(next, mission.onSuccess, instance.heroId);
    next = applyEffects(next, option?.effects, instance.heroId);
  }

  // 3. Faits : compteur + journal
  next = bumpStats(next, mission.id, success ? "successes" : "failures");
  next = pushJournal(content, next, {
    at: now,
    missionId: mission.id,
    heroId: instance.heroId,
    optionId: instance.optionId,
    outcome: success ? "success" : "failure",
  });

  const heroAfter = next.heroes[instance.heroId];
  const result: MissionResult = {
    missionId: mission.id,
    heroId: instance.heroId,
    optionId: instance.optionId,
    success,
    xpGained,
    goldGained: heroAfter.gold - heroBefore.gold,
    itemsGained: heroAfter.inventory.filter((id) => !heroBefore.inventory.includes(id)),
    duplicateItem,
    leveledUp,
    levelBefore: heroBefore.level,
    xpBefore: heroBefore.xp,
    levelAfter: heroAfter.level,
    xpAfter: heroAfter.xp,
    text: resultText(mission, instance.optionId, success ? "success" : "failure"),
    unlocked: diffUnlocks(before, unlockSnapshot(content, next)),
  };
  return { state: next, result };
}

function bumpStats(state: GameState, missionId: MissionId, field: keyof MissionStats): GameState {
  const current = statsOf(state, missionId);
  return { ...state, stats: { ...state.stats, [missionId]: { ...current, [field]: current[field] + 1 } } };
}

function pushJournal(content: GameContent, state: GameState, entry: JournalEntry): GameState {
  return { ...state, journal: capJournal(content, [...state.journal, entry]) };
}
