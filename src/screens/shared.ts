// Aides PURES partagées par les écrans : libellés et petites phrases dérivées du contenu et de l'état.
// Aucun import de React Native ni de src/data (le contenu est toujours passé en paramètre) : ce fichier
// est testé sous node (shared.test.ts). Aucune règle de jeu ici : tout calcul vient de src/game.
import {
  accessCondition,
  activeInstanceOfMission,
  arcOf,
  checkStart,
  eligibleHeroes,
  estimateChance,
  evalCondition,
  formatChance,
  formatDuration,
  heroNameInSentence,
  isMaxLevel,
  lookup,
  missionStatus,
  xpForLevel,
} from "../game/engine";
import type {
  ChoiceOptionDef,
  ChronicleCategory,
  Condition,
  EquipmentSlot,
  GameContent,
  GameState,
  HeroId,
  MissionDef,
  MissionId,
  MissionInstance,
  MissionResult,
  OptionId,
  StartError,
} from "../game/engine";
import type { NotificationPermission } from "../services/missionNotifications";

const NBSP = "\u00A0";

/** Nom du jeu tel qu'il est affiché (le même que `expo.name` dans app.json). */
export const GAME_TITLE = "L'Âme des Dragons";

/** Libellés des emplacements d'équipement. */
export const SLOT_LABELS: Record<EquipmentSlot, string> = { weapon: "Arme", armor: "Armure", trinket: "Bijou" };

/** Libellés des catégories de chroniques (onglet Histoire et écran de lecture). */
export const CHRONICLE_CATEGORY_LABELS: Record<ChronicleCategory, string> = {
  lieu: "Lieux",
  personnage: "Personnages et créatures",
  culte: "Dieux et cultes",
  magie: "Magie et dragons",
};

/**
 * Temps restant d'une instance (ms), borné entre 0 et la durée de l'instance : on n'affiche jamais un
 * temps restant supérieur à la durée de la mission (même horloge que la barre de progression, qui va
 * de `startTime` à `endTime`).
 */
export function instanceRemainingMs(instance: MissionInstance, now: number): number {
  const total = Math.max(0, instance.endTime - instance.startTime);
  return Math.min(total, Math.max(0, instance.endTime - now));
}

/** Avancement de la barre d'XP entre 0 et 1 (pleine au niveau maximum). */
export function xpRatio(content: GameContent, level: number, xp: number): number {
  if (isMaxLevel(content, level)) return 1;
  const needed = xpForLevel(content, level);
  return needed > 0 ? Math.min(1, Math.max(0, xp / needed)) : 0;
}

/** « 1 pièce », « 5 pièces » (le pluriel commence à deux). */
export function piecesLabel(count: number): string {
  return `${count}${NBSP}${count >= 2 ? "pièces" : "pièce"}`;
}

/** « 5 pièces d'or » (lecteur d'écran). */
export function spokenGold(amount: number): string {
  return `${piecesLabel(amount)} d'or`;
}

/** Sur-titre d'une mission : « Contrat », ou « Pierre · Chapitre 3 » pour une mission d'histoire rangée dans un arc. */
export function missionOverline(content: GameContent, missionId: MissionId): string {
  const mission = lookup(content.missions, missionId);
  if (mission === undefined || mission.kind === "contrat") return "Contrat";
  const arc = arcOf(content, mission.id);
  if (arc === undefined) return "Histoire";
  const hero = lookup(content.heroes, arc.heroId);
  const chapter = `Chapitre${NBSP}${arc.missionIds.indexOf(mission.id) + 1}`;
  return hero !== undefined ? `${hero.name} · ${chapter}` : chapter;
}

/** Première condition non remplie d'un arbre de conditions (null si tout est rempli). */
function firstUnmet(condition: Condition, state: GameState): Condition | null {
  if (evalCondition(condition, state)) return null;
  if (condition.type === "all") {
    for (const child of condition.of) {
      const unmet = firstUnmet(child, state);
      if (unmet !== null) return unmet;
    }
    return condition;
  }
  if (condition.type === "any" && condition.of.length > 0) {
    // Aucune branche n'est remplie : on décrit la première.
    return firstUnmet(condition.of[0], state) ?? condition;
  }
  return condition;
}

function describeCondition(content: GameContent, condition: Condition): string {
  if (condition.type === "missionSucceeded") {
    const required = lookup(content.missions, condition.missionId);
    if (required !== undefined) {
      const times = condition.atLeast ?? 1;
      const quoted = `«${NBSP}${required.name}${NBSP}»`;
      return times > 1 ? `réussir ${times}${NBSP}fois ${quoted}` : `réussir ${quoted}`;
    }
  }
  if (condition.type === "heroLevel") {
    const hero = lookup(content.heroes, condition.heroId);
    if (hero !== undefined) return `amener ${heroNameInSentence(hero.name)} au niveau${NBSP}${condition.atLeast}`;
  }
  return "avancer dans l'histoire";
}

/**
 * Verrou écrit en clair : « Pour débloquer : réussir « Le camp des gnolls ». » (contrat) ou
 * « Pour continuer : … » (chapitre). null si la condition d'accès de la mission est remplie.
 * La condition vient du moteur (`accessCondition`) ; seule sa traduction en phrase est faite ici.
 */
export function describeLock(content: GameContent, state: GameState, mission: MissionDef): string | null {
  const access = accessCondition(content, mission);
  if (access === undefined) return null;
  const unmet = firstUnmet(access, state);
  if (unmet === null) return null;
  const prefix = mission.kind === "histoire" ? "Pour continuer" : "Pour débloquer";
  return `${prefix}${NBSP}: ${describeCondition(content, unmet)}.`;
}

// ---------------------------------------------------------------------------------------------------
// Détail d'une mission : approche, pied (résumé + bouton), toast de lancement
// ---------------------------------------------------------------------------------------------------

/** Raison affichée quand le moteur refuse un lancement (table exhaustive : une erreur ajoutée ne compile pas). */
export const START_ERROR_TEXT: Record<StartError, string> = {
  unknown_mission: "Cette mission n'existe plus.",
  unknown_hero: "Ce héros est introuvable.",
  locked: "Cette mission n'est pas encore disponible.",
  done: "Cette mission est terminée.",
  already_active: "Cette mission est déjà en cours.",
  wrong_hero: "Ce héros ne peut pas mener cette mission.",
  hero_busy: "Ce héros est déjà en mission.",
  choice_required: "Choisis une approche.",
  unknown_option: "Cette approche n'existe plus.",
  option_declines: "Cette option n'envoie aucun héros.",
};

/** Nom d'un héros en étiquette ou en tête de phrase (« Ce héros » s'il est inconnu). */
export function heroLabel(content: GameContent, heroId: HeroId): string {
  return lookup(content.heroes, heroId)?.name ?? "Ce héros";
}

export type OptionHintTone = "safer" | "riskier" | "neutral";

/** Indication d'une approche, déduite du seul modificateur de difficulté (jamais de son identifiant). */
export function optionHint(option: ChoiceOptionDef): { hint?: string; tone: OptionHintTone } {
  const modifier = option.difficultyModifier ?? 0;
  if (modifier < 0) return { hint: "Plus sûr", tone: "safer" };
  if (modifier > 0) return { hint: "Plus risqué", tone: "riskier" };
  return { tone: "neutral" };
}

/** Héros que la mission autorise (imposé ou tous), présents dans la partie, dans l'ordre des données. */
export function allowedHeroes(content: GameContent, state: GameState, mission: MissionDef): HeroId[] {
  return Object.keys(content.heroes).filter(
    (id) => lookup(state.heroes, id) !== undefined && (mission.requiredHeroId === undefined || mission.requiredHeroId === id),
  );
}

/**
 * Pied du détail d'une mission : la phrase écrite au-dessus de « Lancer la mission » et l'état du bouton.
 * Le bouton n'est actif que si `checkStart` (moteur) ne renvoie aucune raison ; sinon la raison est écrite.
 * `heroId` : héros choisi (ou imposé), null si aucun ; `optionId` : approche choisie, null si aucune.
 */
export function launchSummary(
  content: GameContent,
  state: GameState,
  mission: MissionDef,
  heroId: HeroId | null,
  optionId: OptionId | null,
): { summary: string; canLaunch: boolean } {
  const blocked = (summary: string) => ({ summary, canLaunch: false });
  const status = missionStatus(content, state, mission.id);
  if (status === "locked") return blocked(describeLock(content, state, mission) ?? START_ERROR_TEXT.locked);
  if (status === "done") return blocked(START_ERROR_TEXT.done);
  if (status === "active") {
    const flying = activeInstanceOfMission(state, mission.id);
    if (flying === undefined) return blocked(START_ERROR_TEXT.already_active);
    return blocked(`${heroLabel(content, flying.heroId)} ${flying.status === "ready" ? "est de retour." : "est en route."}`);
  }
  const allowed = allowedHeroes(content, state, mission);
  if (eligibleHeroes(content, state, mission.id).length === 0) {
    return blocked(allowed.length === 1 ? `${heroLabel(content, allowed[0])} est déjà en mission.` : "Tous tes héros sont en mission.");
  }
  const awaitingOption = mission.choice !== undefined && optionId === null;
  if (awaitingOption && heroId === null) return blocked("Choisis une approche et un héros.");
  if (awaitingOption) return blocked(START_ERROR_TEXT.choice_required);
  if (heroId === null) return blocked("Choisis un héros.");
  const error = checkStart(content, state, mission.id, heroId, optionId);
  if (error !== null) {
    return blocked(error === "hero_busy" ? `${heroLabel(content, heroId)} est déjà en mission.` : START_ERROR_TEXT[error]);
  }
  const chance = estimateChance(content, state, mission.id, heroId, optionId);
  return {
    summary: `${heroLabel(content, heroId)} · ${formatChance(chance)} de réussite · retour dans ${formatDuration(mission.durationSec)}`,
    canLaunch: true,
  };
}

/**
 * Toast affiché après un lancement : « Mission lancée — Pierre · retour dans 30 s ». Il donne aussi le
 * contexte de la demande système de notification, qui s'ouvre juste après le premier lancement.
 */
export function launchToast(content: GameContent, heroId: HeroId, mission: MissionDef): string {
  return `Mission lancée — ${heroLabel(content, heroId)} · retour dans ${formatDuration(mission.durationSec)}`;
}

/**
 * Pied de l'écran Résultat : vrai s'il propose « Réessayer » / « Plus tard » au lieu de « Continuer ».
 * Seulement pour un CHAPITRE (mission d'histoire) échoué que le moteur dit de nouveau lançable ;
 * un contrat, réussi ou échoué, n'a que « Continuer ».
 */
export function resultOffersRetry(content: GameContent, state: GameState, result: MissionResult): boolean {
  const mission = lookup(content.missions, result.missionId);
  return !result.success && mission?.kind === "histoire" && missionStatus(content, state, mission.id) === "available";
}

// ---------------------------------------------------------------------------------------------------
// Toasts globaux et état des notifications
// ---------------------------------------------------------------------------------------------------

/** Toast de fin de mission, jeu ouvert : « Pierre est de retour · Le camp des gnolls », ou le nombre de héros. */
export function readyToast(content: GameContent, instances: readonly MissionInstance[]): string {
  if (instances.length > 1) return `${instances.length}${NBSP}héros sont de retour.`;
  const instance = instances[0];
  const heroName = instance !== undefined ? lookup(content.heroes, instance.heroId)?.name : undefined;
  const missionName = instance !== undefined ? lookup(content.missions, instance.missionId)?.name : undefined;
  return heroName !== undefined && missionName !== undefined ? `${heroName} est de retour · ${missionName}` : "Un héros est de retour.";
}

/** Toast de réponse à la demande de permission (ou de changement fait dans les réglages du téléphone). */
export function permissionToast(notice: "granted" | "denied"): string {
  return notice === "granted" ? "Notifications activées." : "Notifications désactivées. Tu peux changer d'avis dans Réglages.";
}

export interface NotificationStatusText {
  title: string;
  text: string;
  /** Vrai : le système accepte encore d'afficher la demande de permission (bouton « Activer les notifications »). */
  canAsk: boolean;
  /** Vrai : refus définitif, la seule issue est la page de l'application dans les réglages du téléphone. */
  settingsOnly: boolean;
}

/** Carte « Notifications » des Réglages, d'après l'état AFFICHÉ de la permission (`useNotificationPermission`). */
export function notificationStatusText(permission: NotificationPermission): NotificationStatusText {
  switch (permission.status) {
    case "granted":
      return { title: "Activées", text: "Tu es prévenu quand un héros est de retour.", canAsk: false, settingsOnly: false };
    case "denied":
      return permission.canAskAgain
        ? { title: "Désactivées", text: "Tu ne seras pas prévenu à la fin des missions.", canAsk: true, settingsOnly: false }
        : { title: "Désactivées", text: "Pour les activer, passe par les réglages du téléphone.", canAsk: false, settingsOnly: true };
    case "undetermined":
      return {
        title: "Pas encore activées",
        text: "Active-les pour être prévenu quand un héros est de retour.",
        canAsk: true,
        settingsOnly: false,
      };
    case "unknown":
      return { title: "Vérification…", text: "Lecture de l'état des notifications.", canAsk: false, settingsOnly: false };
    default: {
      const unreachable: never = permission.status;
      return unreachable;
    }
  }
}
