// Histoire : TOUT l'état de déblocage est DÉRIVÉ ici à partir des faits sauvegardés
// (compteurs, drapeaux, niveaux, instances actives). Rien n'est stocké.
import { evalCondition, isCheating } from "./conditions";
import { lookup } from "./lookup";
import { oathFlag } from "./paths";
import {
  ArcDef,
  ChoiceOptionDef,
  ChronicleCategory,
  ChronicleDef,
  ChronicleId,
  Condition,
  GameContent,
  GameState,
  HeroId,
  HeroStatus,
  JournalEntry,
  MissionDef,
  MissionId,
  MissionInstance,
  MissionStats,
  MissionStatus,
  OptionId,
  TroopTypeId,
  Unlocks,
} from "./types";

const NO_STATS: MissionStats = { successes: 0, failures: 0, declines: 0 };

/** Compteurs d'une mission (zéros si jamais tentée). */
export function statsOf(state: GameState, missionId: MissionId): MissionStats {
  return lookup(state.stats, missionId) ?? NO_STATS;
}

/** Option d'un choix par son id (undefined si pas de choix, id null ou inconnu). */
export function findOption(mission: MissionDef, optionId: OptionId | null): ChoiceOptionDef | undefined {
  if (optionId === null || !mission.choice) return undefined;
  return mission.choice.options.find((o) => o.id === optionId);
}

/** Options qui LANCENT la mission (toutes sauf le refus), dans l'ordre des données, y compris celles qui sont encore cachées. */
export function launchOptions(mission: MissionDef): ChoiceOptionDef[] {
  return (mission.choice?.options ?? []).filter((o) => !o.decline);
}

/** Les approches proposées au joueur MAINTENANT : celles dont la condition `when` est vraie (ou absente). */
export function optionsFor(content: GameContent, state: GameState, mission: MissionDef): ChoiceOptionDef[] {
  return launchOptions(mission).filter((o) => evalCondition(content, o.when, state));
}

/** L'option « Ne pas faire cette mission » (à présenter à part), s'il y en a une. */
export function declineOption(mission: MissionDef): ChoiceOptionDef | undefined {
  return mission.choice?.options.find((o) => o.decline === true);
}

/** Texte à afficher pour une issue : texte de l'option s'il existe, sinon texte de la mission. */
export function resultText(mission: MissionDef, optionId: OptionId | null, outcome: JournalEntry["outcome"]): string | null {
  const option = findOption(mission, optionId);
  if (outcome === "failure") return mission.failureText ?? null;
  if (outcome === "declined") return option?.resultText ?? null;
  return option?.resultText ?? mission.successText ?? null;
}

/** Textes d'une mission, variantes appliquées. */
export interface MissionTexts {
  intro: string | undefined;
  successText: string | undefined;
  failureText: string | undefined;
}

/**
 * La partie telle qu'elle était AVANT ce chapitre, pour ce qui est des serments : ceux qui s'ouvrent avec ce
 * chapitre ou plus tard n'y sont pas. Relire un ancien chapitre redonne ainsi toujours le même récit.
 */
function beforeChapter(content: GameContent, state: GameState, mission: MissionDef): GameState {
  const arc = arcOf(content, mission.id);
  if (!arc) return state;
  const later = arc.missionIds
    .slice(arc.missionIds.indexOf(mission.id))
    .flatMap((id) => lookup(content.missions, id)?.oath?.id ?? [])
    .map(oathFlag);
  if (!later.some((key) => state.flags[key] !== undefined)) return state;
  return { ...state, flags: Object.fromEntries(Object.entries(state.flags).filter(([key]) => !later.includes(key))) };
}

/**
 * Récit d'une mission selon les choix passés : la première variante dont la condition est vraie remplace les
 * textes qu'elle donne, les autres restent ceux de la mission.
 */
export function missionTexts(content: GameContent, state: GameState, mission: MissionDef): MissionTexts {
  const { intro, successText, failureText, variants } = mission;
  const past = variants && variants.length > 0 ? beforeChapter(content, state, mission) : state;
  const variant = variants?.find((v) => evalCondition(content, v.when, past));
  return {
    intro: variant?.intro ?? intro,
    successText: variant?.successText ?? successText,
    failureText: variant?.failureText ?? failureText,
  };
}

/** Seules les missions marquées `repeatable` se refont ; toutes les autres sont uniques. */
export function isRepeatable(mission: MissionDef): boolean {
  return mission.kind === "contrat" && mission.repeatable === true;
}

/**
 * La mission telle qu'elle se joue avec cette approche : difficulté, caractéristiques demandées, durée et
 * récompenses de l'option appliquées. C'est elle qu'il faut passer aux calculs (équipe, durée, coffre).
 * Une approche qui a sa propre caractéristique ne garde pas la seconde de la mission : elle demande la sienne,
 * et sa propre seconde si elle en a une.
 */
export function effectiveMission(mission: MissionDef, optionId: OptionId | null): MissionDef {
  const option = findOption(mission, optionId);
  if (!option || option.decline) return mission;
  const factor = option.durationFactor ?? 1;
  return {
    ...mission,
    difficulty: mission.difficulty + (option.difficultyModifier ?? 0),
    stat: option.stat ?? mission.stat,
    second: option.stat === undefined ? (option.second ?? mission.second) : option.second,
    durationSec: Math.max(1, Math.round(mission.durationSec * (Number.isFinite(factor) && factor > 0 ? factor : 1))),
    xpReward: option.rewards?.xp ?? mission.xpReward,
    goldReward: option.rewards?.gold ?? mission.goldReward,
    itemReward: option.rewards?.itemReward === undefined ? mission.itemReward : (option.rewards.itemReward ?? undefined),
  };
}

/** Ce que cette approche fait aux points de vie perdus par les héros (1 = comme la mission). */
export function approachHpFactor(mission: MissionDef, optionId: OptionId | null): number {
  const factor = findOption(mission, optionId)?.hpFactor;
  return factor !== undefined && Number.isFinite(factor) && factor >= 0 ? factor : 1;
}

/** Peut-on recruter ce type de bataillon ? (Débloqué par des missions secondaires ; tout l'est en mode triche.) */
export function isTroopUnlocked(content: GameContent, state: GameState, typeId: TroopTypeId): boolean {
  const type = lookup(content.troopTypes, typeId);
  return type !== undefined && (isCheating(state) || evalCondition(content, type.requires, state));
}

/** Mission unique « derrière nous » : réussie une fois. (Un refus ne clôt jamais rien.) */
export function isResolved(state: GameState, mission: MissionDef): boolean {
  if (isRepeatable(mission)) return false;
  return statsOf(state, mission.id).successes > 0;
}

/** Toutes les instances actives d'une mission (plusieurs équipes peuvent mener le même contrat). */
export function activeInstancesOfMission(state: GameState, missionId: MissionId): MissionInstance[] {
  return state.missions.filter((m) => m.missionId === missionId);
}

/** Première instance active d'une mission (l'unique pour une mission d'histoire). */
export function activeInstanceOfMission(state: GameState, missionId: MissionId): MissionInstance | undefined {
  return state.missions.find((m) => m.missionId === missionId);
}

/** Héros d'une instance, chef en premier (une instance sans liste — ancien format — n'a que son chef). */
export function instanceHeroIds(instance: MissionInstance): HeroId[] {
  return Array.isArray(instance.heroIds) && instance.heroIds.length > 0 ? instance.heroIds : [instance.heroId];
}

/** L'instance active qui emploie ce héros, comme chef ou comme équipier. */
export function activeInstanceOfHero(state: GameState, heroId: HeroId): MissionInstance | undefined {
  return state.missions.find((m) => instanceHeroIds(m).includes(heroId));
}

/** Un héros est occupé tant qu'une instance (en cours OU prête à collecter) le compte dans son équipe. */
export function isHeroBusy(state: GameState, heroId: HeroId): boolean {
  return activeInstanceOfHero(state, heroId) !== undefined;
}

/** L'instance active qui emploie ce bataillon. */
export function activeInstanceOfTroop(state: GameState, troopId: string): MissionInstance | undefined {
  return state.missions.find((m) => Array.isArray(m.troopIds) && m.troopIds.includes(troopId));
}

/** Un bataillon en mission (en cours OU à collecter) est indisponible : ni renvoi en mission, ni fusion. */
export function isTroopBusy(state: GameState, troopId: string): boolean {
  return activeInstanceOfTroop(state, troopId) !== undefined;
}

/** « Disponible » (available) / « En mission » (in_mission) / « De retour » (returned, résultat à récupérer). */
export function heroStatus(state: GameState, heroId: HeroId): HeroStatus {
  const instance = activeInstanceOfHero(state, heroId);
  if (!instance) return "available";
  return instance.status === "ready" ? "returned" : "in_mission";
}

export function arcOf(content: GameContent, missionId: MissionId): ArcDef | undefined {
  return content.arcs.find((arc) => arc.missionIds.includes(missionId));
}

/** Étape précédente dans l'arc (undefined pour la première étape ou hors arc). */
export function previousStep(content: GameContent, missionId: MissionId): MissionId | undefined {
  const arc = arcOf(content, missionId);
  if (!arc) return undefined;
  const index = arc.missionIds.indexOf(missionId);
  return index > 0 ? arc.missionIds[index - 1] : undefined;
}

/**
 * Condition d'accès complète = étape précédente de l'arc RÉUSSIE (et son serment prononcé, s'il y en a un),
 * héros imposé dans l'équipe, et `requires` de la mission.
 */
export function accessCondition(content: GameContent, mission: MissionDef): Condition | undefined {
  const previous = previousStep(content, mission.id);
  const parts: Condition[] = [];
  if (previous) {
    parts.push({ type: "missionSucceeded", missionId: previous });
    const oath = lookup(content.missions, previous)?.oath;
    if (oath) parts.push({ type: "flag", key: oathFlag(oath.id) });
  }
  if (mission.requiredHeroId !== undefined) parts.push({ type: "heroOwned", heroId: mission.requiredHeroId });
  if (mission.requires) parts.push(mission.requires);
  return parts.length > 1 ? { type: "all", of: parts } : parts[0];
}

/**
 * locked | available | active | done.
 * Une mission répétable n'est jamais « active » ni « done » : elle reste lançable par un autre héros.
 * Une mission unique est « active » tant qu'une instance est en vol, « done » dès sa première réussite.
 * Mode triche : rien n'est « locked » ; une mission « done » peut être relancée (voir `canLaunch`).
 */
export function missionStatus(content: GameContent, state: GameState, missionId: MissionId): MissionStatus {
  const mission = lookup(content.missions, missionId);
  if (!mission) return "locked";
  if (!isRepeatable(mission)) {
    if (isCheating(state) && activeInstanceOfMission(state, missionId)) return "active";
    if (isResolved(state, mission)) return "done";
    if (activeInstanceOfMission(state, missionId)) return "active";
  }
  if (isCheating(state)) return "available";
  return evalCondition(content, accessCondition(content, mission), state) ? "available" : "locked";
}

/** Peut-on lancer cette mission maintenant ? (En mode triche, une mission déjà faite se relance.) */
export function canLaunch(content: GameContent, state: GameState, missionId: MissionId): boolean {
  const status = missionStatus(content, state, missionId);
  return status === "available" || (status === "done" && isCheating(state));
}

export function isChronicleRevealed(content: GameContent, state: GameState, chronicleId: ChronicleId): boolean {
  const chronicle = lookup(content.chronicles, chronicleId);
  return chronicle !== undefined && evalCondition(content, chronicle.revealedWhen, state);
}

export function revealedChronicles(content: GameContent, state: GameState): ChronicleDef[] {
  return Object.values(content.chronicles).filter((c) => evalCondition(content, c.revealedWhen, state));
}

/** Chroniques d'une catégorie (révélées ou non), dans l'ordre des données. */
export function chroniclesOfCategory(content: GameContent, category: ChronicleCategory): ChronicleDef[] {
  return Object.values(content.chronicles).filter((c) => c.category === category);
}

/** Le lieu d'une mission : sa chronique de catégorie « lieu » (undefined si la mission n'en déclare pas). */
export function missionLocation(content: GameContent, missionId: MissionId): ChronicleDef | undefined {
  const locationId = lookup(content.missions, missionId)?.locationId;
  return locationId === undefined ? undefined : lookup(content.chronicles, locationId);
}

/** Photographie de ce qui est débloqué (missions non verrouillées, chroniques révélées, bataillons recrutables). */
export function unlockSnapshot(content: GameContent, state: GameState): Unlocks {
  return {
    missionIds: Object.keys(content.missions).filter((id) => missionStatus(content, state, id) !== "locked"),
    chronicleIds: revealedChronicles(content, state).map((c) => c.id),
    troopTypeIds: Object.keys(content.troopTypes).filter((id) => isTroopUnlocked(content, state, id)),
  };
}

/** Ce qui est dans `after` et pas dans `before` : les nouveautés à annoncer au joueur. */
export function diffUnlocks(before: Unlocks, after: Unlocks): Unlocks {
  return {
    missionIds: after.missionIds.filter((id) => !before.missionIds.includes(id)),
    chronicleIds: after.chronicleIds.filter((id) => !before.chronicleIds.includes(id)),
    troopTypeIds: after.troopTypeIds.filter((id) => !before.troopTypeIds.includes(id)),
  };
}

export interface ArcStepView {
  mission: MissionDef;
  status: MissionStatus;
  /** « succeeded » une fois l'étape réussie, sinon null. */
  outcome: "succeeded" | null;
}

/** Étapes d'un arc avec leur statut dérivé, dans l'ordre (pour l'écran Histoire). */
export function arcSteps(content: GameContent, state: GameState, arcId: string): ArcStepView[] {
  const arc = content.arcs.find((a) => a.id === arcId);
  if (!arc) return [];
  const steps: ArcStepView[] = [];
  for (const missionId of arc.missionIds) {
    const mission = lookup(content.missions, missionId);
    if (!mission) continue;
    steps.push({
      mission,
      status: missionStatus(content, state, missionId),
      outcome: statsOf(state, missionId).successes > 0 ? "succeeded" : null,
    });
  }
  return steps;
}

export function isArcComplete(content: GameContent, state: GameState, arcId: string): boolean {
  const steps = arcSteps(content, state, arcId);
  return steps.length > 0 && steps.every((s) => s.status === "done");
}

export interface StoryLogLine {
  entry: JournalEntry;
  mission: MissionDef;
  text: string | null;
}

/** Chronologie de l'histoire : les entrées du journal qui CLÔTURENT une mission d'histoire (sa réussite), avec leur texte. */
export function storyLog(content: GameContent, state: GameState): StoryLogLine[] {
  const lines: StoryLogLine[] = [];
  for (const entry of state.journal) {
    const mission = lookup(content.missions, entry.missionId);
    if (!mission || mission.kind !== "histoire" || entry.outcome !== "success") continue;
    lines.push({ entry, mission, text: resultText({ ...mission, ...missionTexts(content, state, mission) }, entry.optionId, entry.outcome) });
  }
  return lines;
}
