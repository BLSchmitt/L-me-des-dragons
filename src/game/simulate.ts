// Simulation d'équilibrage : joue une partie entière en temps virtuel, avec un hasard à graine fixe.
// Sert aux tests (garde-fous chiffrés).
import { collectMission, eligibleHeroes, estimateChance, missionDurationMs, startMission, tickMissions } from "./missions";
import { heroReadyAt, isHeroWounded } from "./progression";
import { newGame } from "./save";
import { evalCondition } from "./conditions";
import { accessCondition, arcSteps, isArcComplete, isHeroBusy, launchOptions, missionStatus } from "./story";
import { Condition, GameContent, GameState, HeroId, MissionDef, MissionId, OptionId } from "./types";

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

/**
 * Joueur simulé « histoire d'abord », qui envoie toujours un héros SEUL (ni bataillon ni consommable :
 * c'est le parcours de référence, celui d'avant les équipes) : dès qu'un héros est libre et valide, il
 * lance la mission d'histoire disponible, sinon le contrat qui ouvre le chapitre suivant (avec le héros
 * qui y a le plus de chances), sinon le contrat au meilleur XP espéré par seconde ; il
 * choisit l'option (hors refus) la plus favorable ; il collecte dès que c'est prêt ; un héros blessé
 * attend d'avoir récupéré. S'arrête quand tous les arcs sont terminés (ou au plafond de temps s'il
 * n'y a pas d'arc).
 */
export function simulate(content: GameContent, seed: number, maxSeconds: number): SimReport {
  const rng = seededRng(seed);
  let state: GameState = newGame(content);
  let now = 0;
  const report: SimReport = { seconds: 0, arcDoneAt: {}, launches: {}, successes: {}, firstChance: {}, levels: {}, finalState: state };
  for (const arc of content.arcs) report.arcDoneAt[arc.id] = null;
  const divisor = content.rules.failureXpDivisor > 0 ? content.rules.failureXpDivisor : 1;

  const bestOption = (mission: MissionDef, heroId: HeroId): { optionId: OptionId | null; chance: number } => {
    const candidates: (OptionId | null)[] = mission.choice ? launchOptions(mission).map((o) => o.id) : [null];
    let best: { optionId: OptionId | null; chance: number } = { optionId: candidates[0] ?? null, chance: -1 };
    for (const optionId of candidates) {
      const chance = estimateChance(content, state, mission.id, heroId, optionId);
      if (chance > best.chance) best = { optionId, chance };
    }
    return best;
  };

  const launchAll = () => {
    for (;;) {
      const gates = gateMissions(content, state);
      let pick: { mission: MissionDef; heroId: HeroId; optionId: OptionId | null; chance: number; score: number } | null = null;
      for (const mission of Object.values(content.missions)) {
        if (missionStatus(content, state, mission.id) !== "available") continue;
        // Un héros seul : pour une mission à héros imposé, ce ne peut être que lui.
        const candidates = eligibleHeroes(content, state, mission.id, now).filter(
          (heroId) => mission.requiredHeroId === undefined || mission.requiredHeroId === heroId
        );
        for (const heroId of candidates) {
          const { optionId, chance } = bestOption(mission, heroId);
          const expectedXp = chance * mission.xpReward + (1 - chance) * Math.floor(mission.xpReward / divisor);
          const score =
            mission.kind === "histoire"
              ? Number.MAX_SAFE_INTEGER
              : gates.has(mission.id)
                ? 1e9 + chance
                : expectedXp / (missionDurationMs(mission) / 1000);
          if (!pick || score > pick.score) pick = { mission, heroId, optionId, chance, score };
        }
      }
      if (!pick) return;
      const started = startMission(content, state, pick.mission.id, pick.heroId, pick.optionId, now, rng);
      if (!started.ok) throw new Error(`simulation : lancement refusé (${started.error}) pour ${pick.mission.id}`);
      if (report.firstChance[pick.mission.id] === undefined) report.firstChance[pick.mission.id] = pick.chance;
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
