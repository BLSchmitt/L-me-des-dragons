// Simulation d'équilibrage : joue une partie entière en temps virtuel, avec un hasard à graine fixe.
// Sert aux tests (garde-fous chiffrés).
import { collectMission, eligibleHeroes, estimateChance, missionDurationMs, startMission, tickMissions } from "./missions";
import { chooseStart, pendingEncounters, resolveEncounter } from "./companions";
import { canHeroUse, equipItem, freeCopies, heroReadyAt, isHeroWounded, unequipSlot } from "./progression";
import { newGame } from "./save";
import { evalCondition } from "./conditions";
import { accessCondition, arcSteps, effectiveMission, isArcComplete, isHeroBusy, isRepeatable, launchOptions, missionStatus } from "./story";
import { heroStatsAtLevel } from "./stats";
import { idleTroops, recruitTroop } from "./troops";
import { Condition, EQUIPMENT_SLOTS, GameContent, GameState, HeroId, ItemId, MissionDef, MissionId, OptionId, Party, STATS, Stat } from "./types";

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
  /** État final de la partie simulée. */
  finalState: GameState;
}

/** Missions encore à réussir pour qu'une condition soit remplie. */
function missingMissions(condition: Condition | undefined, state: GameState): MissionId[] {
  if (condition === undefined || evalCondition(condition, state)) return [];
  if (condition.type === "missionSucceeded") return [condition.missionId];
  return condition.type === "all" || condition.type === "any" ? condition.of.flatMap((part) => missingMissions(part, state)) : [];
}

/** Ce qui ferme encore le prochain chapitre de chaque arc : le contrat que le joueur va faire d'abord. */
function gateMissions(content: GameContent, state: GameState): Set<MissionId> {
  const gates = content.arcs.flatMap((arc) => {
    const next = arcSteps(content, state, arc.id).find((step) => step.status !== "done");
    return next?.status === "locked" ? missingMissions(accessCondition(content, next.mission), state) : [];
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
}

/**
 * L'équipement qu'un joueur soigneux met pour une approche : tout ce que portent les héros libres revient au
 * pot commun, puis chacun, du plus doué au moins doué dans `stat`, prend le meilleur objet de chaque
 * emplacement (à égalité, celui qui a le plus de points). `first`, le héros à qui la
 * mission appartient, se sert le premier, et les blessés en dernier ; les héros en mission gardent le leur.
 */
export function equipFor(content: GameContent, state: GameState, stat: Stat, now: number, first?: HeroId): GameState {
  const free = Object.keys(state.heroes).filter((id) => !isHeroBusy(state, id));
  const skill = (id: HeroId) => heroStatsAtLevel(content.heroes[id], state.heroes[id].level)[stat] + (id === first ? 1000 : 0) - (isHeroWounded(content, state, id, now) ? 1000 : 0);
  let next = state;
  for (const heroId of free) for (const slot of EQUIPMENT_SLOTS) next = unequipSlot(next, heroId, slot);
  const worth = (itemId: ItemId) => {
    const { stats } = content.items[itemId];
    return (stats[stat] ?? 0) * 100 + STATS.reduce((sum, s) => sum + (stats[s] ?? 0), 0);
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
 * recrute des bataillons avec son or, décide aussitôt des rencontres, et collecte dès que c'est prêt.
 * S'arrête quand tous les arcs sont terminés (ou au plafond de temps).
 */
export function simulate(content: GameContent, seed: number, maxSeconds: number, options: SimOptions = {}): SimReport {
  const { recruits = true, comfort = 0.55, sideFirst = false } = options;
  const rng = seededRng(seed);
  let state: GameState = newGame(content);
  const starter = Object.keys(state.heroes)[0];
  if (starter !== undefined) state = chooseStart(content, state, starter, 0);
  let now = 0;
  const report: SimReport = { seconds: 0, arcDoneAt: {}, launches: {}, successes: {}, firstChance: {}, firstLevel: {}, levels: {}, finalState: state };
  for (const arc of content.arcs) report.arcDoneAt[arc.id] = null;

  const recruitAll = () => {
    for (const type of Object.values(content.troopTypes)) {
      for (let done = false; !done; ) {
        const recruited = recruitTroop(content, state, type.id);
        if (recruited.ok) state = recruited.state;
        else done = true;
      }
    }
  };

  interface Plan {
    mission: MissionDef;
    party: Required<Party>;
    optionId: OptionId | null;
    chance: number;
    /** L'état où l'équipe est habillée pour cette approche. */
    dressed: GameState;
  }
  const planFor = (mission: MissionDef, dressedFor: (stat: Stat, first?: HeroId) => GameState): Plan | null => {
    const free = eligibleHeroes(content, state, mission.id, now);
    if (free.length === 0) return null;
    let best: Plan | null = null;
    for (const optionId of mission.choice ? launchOptions(mission).map((o) => o.id) : [null]) {
      const dressed = dressedFor(effectiveMission(mission, optionId).stat, mission.requiredHeroId);
      const chanceOf = (party: Required<Party>) => estimateChance(content, dressed, mission.id, party, optionId);
      const alone = (heroId: HeroId): Required<Party> => ({ heroIds: [heroId], troopIds: [], consumableIds: [] });
      const chiefs = mission.requiredHeroId === undefined ? free : [mission.requiredHeroId];
      let party = chiefs.map(alone).reduce((a, b) => (chanceOf(b) > chanceOf(a) ? b : a));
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
      if (best === null || chance > best.chance) best = { mission, party, optionId, chance, dressed };
    }
    return best;
  };

  const launchAll = () => {
    for (;;) {
      recruitAll();
      const wardrobe = new Map<string, GameState>();
      const dressedFor = (stat: Stat, first?: HeroId): GameState => {
        const key = `${stat}/${first ?? ""}`;
        const dressed = wardrobe.get(key) ?? equipFor(content, state, stat, now, first);
        wardrobe.set(key, dressed);
        return dressed;
      };
      const gates = gateMissions(content, state);
      const rank = (plan: Plan): number => {
        const { mission, chance } = plan;
        const xpPerSec = (chance * mission.xpReward) / (missionDurationMs(mission) / 1000);
        const kind = mission.kind === "histoire" ? (sideFirst ? 1 : 3) : isRepeatable(mission) ? (gates.has(mission.id) ? 2 : 0) : sideFirst ? 3 : gates.has(mission.id) ? 2 : 1;
        // Sous le seuil de confort, tout passe après ce qui est sûr.
        return (chance >= comfort ? 100 : 0) + kind * 10 + (chance >= comfort ? Math.min(9, xpPerSec) : chance * 9);
      };
      const plans = Object.values(content.missions)
        .filter((m) => missionStatus(content, state, m.id) === "available")
        .flatMap((m) => planFor(m, dressedFor) ?? []);
      if (plans.length === 0) return;
      const pick = plans.reduce((a, b) => (rank(b) > rank(a) ? b : a));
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
    // Prochain événement : une fin de mission, ou le rétablissement d'un héros blessé resté au camp.
    const events = state.missions.map((m) => m.endTime);
    for (const heroId of Object.keys(state.heroes)) {
      if (!isHeroBusy(state, heroId) && isHeroWounded(content, state, heroId, now)) events.push(heroReadyAt(content, state, heroId));
    }
    const next = Math.min(...events);
    if (!Number.isFinite(next) || (next <= now && state.missions.length === 0)) break; // plus rien à faire
    now = Math.max(now, next);
    state = tickMissions(state, now);
    for (const instance of state.missions.filter((m) => m.status === "ready")) {
      const collected = collectMission(content, state, instance.id, now);
      state = collected.state;
      if (collected.result?.success) report.successes[instance.missionId] = (report.successes[instance.missionId] ?? 0) + 1;
    }
    for (const { encounter } of pendingEncounters(content, state)) {
      const option = encounter.options.find((o) => o.recruits === recruits) ?? encounter.options[0];
      const decided = resolveEncounter(content, state, encounter.heroId, option.id, now);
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
