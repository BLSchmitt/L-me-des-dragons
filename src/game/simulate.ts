// Simulation d'équilibrage : joue une partie entière en temps virtuel, avec un hasard à graine fixe.
// Sert aux tests (garde-fous chiffrés).
import { collectMission, eligibleHeroes, estimateChance, missionDurationMs, startMission, tickMissions } from "./missions";
import { chooseStart, pendingEncounters, resolveEncounter } from "./companions";
import { evalCondition } from "./conditions";
import { buyConsumable, consumableStock } from "./consumables";
import { oathSteps, sworn } from "./paths";
import { pendingOaths, swearOath } from "./oaths";
import { canHeroUse, equipItem, freeCopies, heroHpLoss, heroMaxHp, heroReadyAt, isHeroWounded, unequipSlot } from "./progression";
import { checkHeal, drinkPotion, potions } from "./remedies";
import { newGame } from "./save";
import { accessCondition, approachHpFactor, arcSteps, effectiveMission, isArcComplete, isHeroBusy, isRepeatable, isTroopUnlocked, missionStatus, optionsFor } from "./story";
import { Demand, addStats, demandList, demandOf, heroStats, weigh } from "./stats";
import { capUpgradePrice, idleTroops, recruitTroop, troopTotalXp, upgradeTroopCap } from "./troops";
import {
  Condition,
  ConsumableEffect,
  EQUIPMENT_SLOTS,
  GameContent,
  GameState,
  HeroId,
  ItemId,
  MissionDef,
  MissionId,
  OathDef,
  OathOptionDef,
  OptionId,
  Party,
  PathId,
  STATS,
  Stats,
} from "./types";
import { promoteTroop } from "./veterans";

/** Générateur pseudo-aléatoire déterministe (mulberry32) : même graine = même partie. */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SimReport {
  /** Secondes simulées écoulées à la fin (ou au plafond). */
  seconds: number;
  /** Seconde simulée à laquelle chaque arc a été terminé (null = pas terminé). */
  arcDoneAt: Record<string, number | null>;
  launches: Record<MissionId, number>;
  successes: Record<MissionId, number>;
  /** Chance estimée au PREMIER lancement de chaque mission. */
  firstChance: Record<MissionId, number>;
  /** Niveau du chef à ce premier lancement. */
  firstLevel: Record<MissionId, number>;
  levels: Record<HeroId, number>;
  /** Temps d'attente dû aux blessures : secondes passées au camp, blessé ou en train de se soigner, additionnées sur tous les héros. */
  woundedSeconds: number;
  /** Secondes où plus rien n'avançait : aucune mission en vol, et toute l'équipe à l'infirmerie. */
  stoppedSeconds: number;
  /** Chacun de ces arrêts : quand il commence, et combien de secondes il dure. */
  stops: { at: number; seconds: number }[];
  /** Potions bues, et or dépensé pour elles. */
  potionsDrunk: number;
  potionGold: number;
  /** Or gagné pendant la partie (récompenses, dons des compagnons refusés), sans l'or de départ. */
  goldEarned: number;
  /** Bataillons devenus des héros : combien, seconde simulée du premier (null = aucun), et de chacun. */
  promotions: number;
  firstPromotionAt: number | null;
  promotedAt: number[];
  /** État final de la partie simulée. */
  finalState: GameState;
}

/** Missions encore à réussir pour qu'une condition soit remplie. */
function missingMissions(content: GameContent, condition: Condition | undefined, state: GameState): MissionId[] {
  if (condition === undefined || evalCondition(content, condition, state)) return [];
  if (condition.type === "missionSucceeded") return [condition.missionId];
  return condition.type === "all" || condition.type === "any" ? condition.of.flatMap((part) => missingMissions(content, part, state)) : [];
}

/** Ce qui ferme encore le prochain chapitre de chaque arc : le contrat que le joueur va faire d'abord. */
function gateMissions(content: GameContent, state: GameState): Set<MissionId> {
  const gates = content.arcs.flatMap((arc) => {
    const next = arcSteps(content, state, arc.id).find((step) => step.status !== "done");
    return next?.status === "locked" ? missingMissions(content, accessCondition(content, next.mission), state) : [];
  });
  return new Set(gates);
}

/** Règles de conduite du joueur simulé. */
export interface SimOptions {
  /** Accueille-t-il les compagnons rencontrés ? (défaut : oui) */
  recruits?: boolean;
  /** Chance en dessous de laquelle il préfère d'abord s'entraîner ailleurs (défaut 0,55). */
  comfort?: number;
  /** Fait-il toutes les missions secondaires ouvertes avant le chapitre suivant ? (défaut : non, l'histoire d'abord) */
  sideFirst?: boolean;
  /**
   * Ses serments : toujours la même voie (à défaut, le premier choix), ou « partage » : à chaque fois une voie
   * qu'il n'a pas encore prise. Défaut : « partage ».
   */
  oaths?: PathId | "partage";
  /** Boit-il des potions quand l'attente est longue ? (défaut : oui) */
  heals?: boolean;
  /** Fait-il des héros de ses bataillons expérimentés, dès que c'est possible ? (défaut : oui) */
  promotes?: boolean;
  /**
   * Joueur « prudent » (défaut : non). À chances voisines, il préfère l'approche qui blesse le moins ; il ouvre
   * les bataillons dès qu'il le peut et emmène toujours le plus aguerri, même quand il pourrait s'en passer ; il
   * garde toujours de quoi payer une potion, achète pour ses chapitres de quoi protéger les siens, et agrandit
   * son camp quand il a de l'or d'avance.
   */
  careful?: boolean;
}

/** Joueur prudent : ce que valent, en chance de réussite, tous les points de vie d'un héros. */
const WOUNDS_WORTH = 0.4;
/** Joueur prudent : il n'achète que si l'achat lui laisse au moins ce nombre de fois son prix. */
const SPARE_GOLD = 2;
/** Joueur prudent : les consommables qu'il emporte dans un chapitre, dans cet ordre. */
const PROTECTIONS: readonly ConsumableEffect["type"][] = ["heroLosses", "troopLosses"];

/** Il boit une potion si elle lui fait gagner au moins ce temps, et le tiers de l'attente. */
const WORTH_HEALING_MS = 20_000;

/** Le choix du joueur simulé pour ce serment. */
function oathPick(content: GameContent, state: GameState, oath: OathDef, strategy: PathId | "partage"): OathOptionDef {
  if (strategy !== "partage") return oath.options.find((o) => o.pathId === strategy) ?? oath.options[0];
  const taken = oathSteps(content).flatMap((step) => (step.oath.heroId === oath.heroId ? (sworn(state, step.oath)?.pathId ?? []) : []));
  return oath.options.find((o) => !taken.includes(o.pathId)) ?? oath.options[0];
}

/**
 * L'équipement qu'un joueur soigneux met pour une approche : tout ce que portent les héros libres revient au
 * pot commun, puis chacun, du plus doué au moins doué dans ce qui est demandé, prend le meilleur objet de chaque
 * emplacement (à égalité, celui qui a le plus de points). `first`, le héros à qui la
 * mission appartient, se sert le premier, et les blessés en dernier ; les héros en mission gardent le leur.
 */
export function equipFor(content: GameContent, state: GameState, demand: Demand, now: number, first?: HeroId): GameState {
  const free = Object.keys(state.heroes).filter((id) => !isHeroBusy(state, id));
  const skills = new Map<HeroId, number>();
  for (const id of free) {
    const { base, level, gift, path } = heroStats(content, state, id);
    const own = weigh([level, gift, path].reduce<Stats>(addStats, base), demand);
    skills.set(id, own + (id === first ? 1000 : 0) - (isHeroWounded(content, state, id, now) ? 1000 : 0));
  }
  const skill = (id: HeroId) => skills.get(id) ?? 0;
  let next = state;
  for (const heroId of free) for (const slot of EQUIPMENT_SLOTS) next = unequipSlot(next, heroId, slot);
  const worth = (itemId: ItemId) => {
    const { stats } = content.items[itemId];
    return demandList(demand).reduce((sum, d) => sum + d.share * (stats[d.stat] ?? 0), 0) * 100 + STATS.reduce((sum, s) => sum + (stats[s] ?? 0), 0);
  };
  for (const heroId of free.sort((a, b) => skill(b) - skill(a))) {
    for (const slot of EQUIPMENT_SLOTS) {
      const choices = Object.keys(next.inventory).filter((id) => content.items[id]?.slot === slot && freeCopies(next, id) > 0 && canHeroUse(content, heroId, id));
      if (choices.length > 0) next = equipItem(content, next, heroId, choices.reduce((a, b) => (worth(b) > worth(a) ? b : a)));
    }
  }
  return next;
}

/**
 * Joueur simulé « histoire d'abord » : dès qu'un héros est libre et valide, il lance le chapitre ouvert,
 * sinon la mission qui ouvre le chapitre suivant, sinon une mission secondaire neuve, sinon une mission
 * répétable. Avec `sideFirst`, les missions secondaires neuves passent avant tout le reste. Pour chacune il
 * choisit l'approche la plus favorable et ajoute héros et bataillons tant que la chance est sous 75 %.
 * Sous `comfort`, il fait autre chose d'abord s'il le peut. Il s'équipe pour chaque approche (`equipFor`),
 * recrute des bataillons avec son or, décide aussitôt des rencontres et des serments, et collecte dès que c'est
 * prêt. Un héros blessé attend, ou boit une potion quand elle lui fait gagner assez de temps. Un bataillon assez
 * expérimenté devient un héros. Avec `careful`, il joue la sûreté (voir `SimOptions.careful`).
 * S'arrête quand tous les arcs sont terminés (ou au plafond de temps).
 */
export function simulate(content: GameContent, seed: number, maxSeconds: number, options: SimOptions = {}): SimReport {
  const { recruits = true, comfort = 0.55, sideFirst = false, oaths = "partage", heals = true, promotes = true, careful = false } = options;
  const rng = seededRng(seed);
  let state: GameState = newGame(content);
  const starter = Object.keys(state.heroes)[0];
  if (starter !== undefined) state = chooseStart(content, state, starter, 0);
  let now = 0;
  const report: SimReport = {
    seconds: 0, arcDoneAt: {}, launches: {}, successes: {}, firstChance: {}, firstLevel: {}, levels: {},
    woundedSeconds: 0, stoppedSeconds: 0, stops: [], potionsDrunk: 0, potionGold: 0, goldEarned: 0, promotions: 0, firstPromotionAt: null, promotedAt: [], finalState: state,
  };
  for (const arc of content.arcs) report.arcDoneAt[arc.id] = null;

  /** Ce que le joueur prudent garde toujours en bourse : de quoi soigner un blessé. */
  const purse = careful ? Math.min(...potions(content).map((p) => p.cost)) : 0;

  const recruitAll = () => {
    for (const type of Object.values(content.troopTypes)) {
      for (let done = false; !done; ) {
        const recruited = recruitTroop(content, state, type.id);
        if (recruited.ok && recruited.state.gold >= (Number.isFinite(purse) ? purse : 0)) state = recruited.state;
        else done = true;
      }
    }
  };

  /** Les missions dont la réussite ouvre un type de bataillon encore fermé. */
  const troopGates = (): Set<MissionId> =>
    new Set(Object.values(content.troopTypes).flatMap((t) => (t.requires?.type === "missionSucceeded" && !isTroopUnlocked(content, state, t.id) ? [t.requires.missionId] : [])));

  /** Agrandit les limites des bataillons, tant qu'il reste de l'or d'avance. */
  const enlargeCamp = () => {
    for (const { id } of Object.values(content.troopTypes)) {
      const price = capUpgradePrice(content, state, id);
      const raised = price !== null && state.gold >= price * (1 + SPARE_GOLD) ? upgradeTroopCap(content, state, id) : null;
      if (raised?.ok) state = raised.state;
    }
  };

  /** Ajoute à l'équipe de quoi protéger les siens, acheté si l'or le permet. */
  const protect = (plan: Plan): Plan => {
    let { dressed } = plan;
    const consumableIds: string[] = [];
    for (const type of PROTECTIONS) {
      const def = Object.values(content.consumables).find((c) => c.effect.type === type);
      if (!def || consumableIds.length >= plan.mission.consumableSlots || (type === "troopLosses" && plan.party.troopIds.length === 0)) continue;
      const stocked = consumableStock(dressed, def.id) > 0;
      const bought = stocked || dressed.gold < def.cost * (1 + SPARE_GOLD) ? null : buyConsumable(content, dressed, def.id);
      if (bought?.ok) dressed = bought.state;
      if (stocked || bought?.ok) consumableIds.push(def.id);
    }
    return { ...plan, dressed, party: { ...plan.party, consumableIds } };
  };

  /** Millisecondes que ce héros, au camp, doit encore attendre avant de repartir. */
  const waitOf = (from: GameState, heroId: HeroId): number => (isHeroBusy(from, heroId) ? 0 : Math.max(0, heroReadyAt(content, from, heroId) - now));

  /** Soigne les blessés dont l'attente est longue : pour chacun, la potion qui le remet debout le plus tôt. */
  const healAll = () => {
    for (const heroId of Object.keys(state.heroes)) {
      if (!isHeroWounded(content, state, heroId, now)) continue;
      const wait = waitOf(state, heroId);
      let best: { state: GameState; wait: number; cost: number } | null = null;
      for (const potion of potions(content)) {
        const error = checkHeal(content, state, heroId, potion.id, now);
        if (error !== null && error !== "potion_missing") continue;
        const bought = consumableStock(state, potion.id) > 0 ? null : buyConsumable(content, state, potion.id);
        if (bought && !bought.ok) continue;
        const drunk = drinkPotion(content, bought ? bought.state : state, heroId, potion.id, now);
        if (!drunk.ok) continue;
        const left = waitOf(drunk.state, heroId);
        if (best === null || left < best.wait) best = { state: drunk.state, wait: left, cost: bought ? potion.cost : 0 };
      }
      if (best === null || wait - best.wait < Math.max(WORTH_HEALING_MS, wait / 3)) continue;
      state = best.state;
      report.potionsDrunk += 1;
      report.potionGold += best.cost;
    }
  };

  const promoteAll = () => {
    for (const { id } of state.troops) {
      const promoted = promoteTroop(content, state, id, now, rng);
      if (!promoted.ok) continue;
      state = promoted.state;
      report.promotions += 1;
      report.firstPromotionAt ??= now / 1000;
      report.promotedAt.push(now / 1000);
    }
  };

  interface Plan {
    mission: MissionDef;
    party: Required<Party>;
    optionId: OptionId | null;
    chance: number;
    /** Ce que vaut ce plan pour ce joueur : sa chance, moins, s'il est prudent, les blessures à attendre. */
    worth: number;
    /** L'état où l'équipe est habillée pour cette approche. */
    dressed: GameState;
  }
  const planFor = (mission: MissionDef, dressedFor: (demand: Demand, first?: HeroId) => GameState): Plan | null => {
    const free = eligibleHeroes(content, state, mission.id, now);
    if (free.length === 0) return null;
    let best: Plan | null = null;
    const veterans = careful ? idleTroops(state).sort((a, b) => troopTotalXp(content, b) - troopTotalXp(content, a) || b.count - a.count) : [];
    for (const optionId of mission.choice ? optionsFor(content, state, mission).map((o) => o.id) : [null]) {
      const dressed = dressedFor(demandOf(effectiveMission(mission, optionId)), mission.requiredHeroId);
      const chanceOf = (party: Required<Party>) => estimateChance(content, dressed, mission.id, party, optionId);
      const alone = (heroId: HeroId): Required<Party> => ({ heroIds: [heroId], troopIds: [], consumableIds: [] });
      const chiefs = mission.requiredHeroId === undefined ? free : [mission.requiredHeroId];
      let party = chiefs.map(alone).reduce((a, b) => (chanceOf(b) > chanceOf(a) ? b : a));
      if (mission.troopSlots > 0 && veterans.length > 0) party = { ...party, troopIds: [veterans[0].id] };
      for (;;) {
        if (chanceOf(party) >= 0.75) break;
        const bigger: Required<Party>[] = [];
        if (party.troopIds.length < mission.troopSlots) {
          for (const t of idleTroops(state)) if (!party.troopIds.includes(t.id)) bigger.push({ ...party, troopIds: [...party.troopIds, t.id] });
        }
        if (party.heroIds.length < mission.heroSlots) {
          for (const id of free) if (!party.heroIds.includes(id)) bigger.push({ ...party, heroIds: [...party.heroIds, id] });
        }
        const next = bigger.reduce<Required<Party> | null>((a, b) => (a === null || chanceOf(b) > chanceOf(a) ? b : a), null);
        if (next === null || chanceOf(next) <= chanceOf(party)) break;
        party = next;
      }
      const chance = chanceOf(party);
      const lost = (success: boolean) => heroHpLoss(content, party.heroIds[0], success, approachHpFactor(mission, optionId)) / Math.max(1, heroMaxHp(content, party.heroIds[0]));
      const worth = careful ? chance - WOUNDS_WORTH * (chance * lost(true) + (1 - chance) * lost(false)) : chance;
      if (best === null || worth > best.worth) best = { mission, party, optionId, chance, worth, dressed };
    }
    return best;
  };

  const launchAll = () => {
    for (;;) {
      if (promotes) promoteAll();
      if (heals) healAll();
      recruitAll();
      if (careful) enlargeCamp();
      const wardrobe = new Map<string, GameState>();
      const dressedFor = (demand: Demand, first?: HeroId): GameState => {
        const key = `${JSON.stringify(demand)}/${first ?? ""}`;
        const dressed = wardrobe.get(key) ?? equipFor(content, state, demand, now, first);
        wardrobe.set(key, dressed);
        return dressed;
      };
      const gates = gateMissions(content, state);
      const barracks = careful ? troopGates() : new Set<MissionId>();
      const rank = (plan: Plan): number => {
        const { mission, chance } = plan;
        const xpPerSec = (chance * mission.xpReward) / (missionDurationMs(mission) / 1000);
        const kind = barracks.has(mission.id) ? 4 : mission.kind === "histoire" ? (sideFirst ? 1 : 3) : isRepeatable(mission) ? (gates.has(mission.id) ? 2 : 0) : sideFirst ? 3 : gates.has(mission.id) ? 2 : 1;
        // Sous le seuil de confort, tout passe après ce qui est sûr.
        return (chance >= comfort ? 100 : 0) + kind * 10 + (chance >= comfort ? Math.min(9, xpPerSec) : chance * 9);
      };
      const plans = Object.values(content.missions)
        .filter((m) => missionStatus(content, state, m.id) === "available")
        .flatMap((m) => planFor(m, dressedFor) ?? []);
      if (plans.length === 0) return;
      const chosen = plans.reduce((a, b) => (rank(b) > rank(a) ? b : a));
      const pick = careful && chosen.mission.kind === "histoire" ? protect(chosen) : chosen;
      const started = startMission(content, pick.dressed, pick.mission.id, pick.party, pick.optionId, now, rng);
      if (!started.ok) throw new Error(`simulation : lancement refusé (${started.error}) pour ${pick.mission.id}`);
      if (report.firstChance[pick.mission.id] === undefined) {
        report.firstChance[pick.mission.id] = pick.chance;
        report.firstLevel[pick.mission.id] = state.heroes[pick.party.heroIds[0]].level;
      }
      report.launches[pick.mission.id] = (report.launches[pick.mission.id] ?? 0) + 1;
      state = started.state;
    }
  };

  const allArcsDone = () => content.arcs.every((arc) => report.arcDoneAt[arc.id] !== null);
  while (now <= maxSeconds * 1000 && !(content.arcs.length > 0 && allArcsDone())) {
    launchAll();
    // Prochain événement : une fin de mission, ou le rétablissement d'un héros resté au camp (blessure ou potion).
    const events = state.missions.map((m) => m.endTime);
    const waits = Object.keys(state.heroes).map((heroId) => waitOf(state, heroId)).filter((ms) => ms > 0);
    events.push(...waits.map((ms) => now + ms));
    const next = Math.min(...events);
    if (!Number.isFinite(next) || (next <= now && state.missions.length === 0)) break; // plus rien à faire
    const elapsed = Math.max(0, next - now);
    report.woundedSeconds += waits.length * (elapsed / 1000); // aucun n'est prêt avant le prochain événement
    if (state.missions.length === 0 && elapsed > 0) {
      const last = report.stops[report.stops.length - 1];
      report.stoppedSeconds += elapsed / 1000;
      if (last && last.at + last.seconds === now / 1000) last.seconds += elapsed / 1000;
      else report.stops.push({ at: now / 1000, seconds: elapsed / 1000 });
    }
    now = Math.max(now, next);
    state = tickMissions(state, now);
    for (const instance of state.missions.filter((m) => m.status === "ready")) {
      const collected = collectMission(content, state, instance.id, now);
      state = collected.state;
      report.goldEarned += collected.result?.goldGained ?? 0;
      if (collected.result?.success) report.successes[instance.missionId] = (report.successes[instance.missionId] ?? 0) + 1;
    }
    for (const { encounter } of pendingEncounters(content, state)) {
      const option = encounter.options.find((o) => o.recruits === recruits) ?? encounter.options[0];
      const decided = resolveEncounter(content, state, encounter.heroId, option.id, now);
      if (!decided.ok) continue;
      report.goldEarned += decided.goldGained;
      state = decided.state;
    }
    for (const { oath } of pendingOaths(content, state)) {
      const decided = swearOath(content, state, oath.id, oathPick(content, state, oath, oaths).id, now);
      if (decided.ok) state = decided.state;
    }
    // Garde-fou : chaque tour doit avoir vidé les missions échues, sinon un bogue du moteur
    // (mission jamais prête ou jamais retirée) figerait les tests dans une boucle sans fin.
    if (state.missions.some((m) => m.endTime <= now)) throw new Error("simulation bloquée : une mission échue n'a pas été collectée");
    for (const arc of content.arcs) {
      if (report.arcDoneAt[arc.id] === null && isArcComplete(content, state, arc.id)) report.arcDoneAt[arc.id] = now / 1000;
    }
  }
  report.seconds = now / 1000;
  for (const [heroId, hero] of Object.entries(state.heroes)) report.levels[heroId] = hero.level;
  report.finalState = state;
  return report;
}
