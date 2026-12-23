// Notifications de fin de mission : la DÉCISION est pure (testable sous node) ;
// src/services/notifications.ts ne fait qu'exécuter le plan avec expo-notifications.
import { lookup } from "./lookup";
import { instanceHeroIds } from "./story";
import { GameContent, GameState, HeroId, MissionId } from "./types";

export const NOTIFICATION_PREFIX = "mission:";
/** En dessous de ce délai avant la fin on ne programme rien : le jeu est ouvert, le tick affichera le résultat. */
export const MIN_NOTIFICATION_LEAD_MS = 1000;
/** Marge ajoutée après la fin (arrondie à la seconde supérieure) : la notification n'arrive jamais avant le résultat. */
export const NOTIFICATION_MARGIN_MS = 1000;
export const NOTIFICATION_TITLE = "Mission terminée";

/** Identifiant de notification d'une instance : déterministe, donc rien à stocker dans la sauvegarde. */
export function notificationId(instanceId: string): string {
  return NOTIFICATION_PREFIX + instanceId;
}

/** Heure murale de déclenchement : fin de mission arrondie à la seconde supérieure, plus une seconde. */
export function notificationFireAt(endTime: number): number {
  return Math.ceil(endTime / 1000) * 1000 + NOTIFICATION_MARGIN_MS;
}

/** Délai en secondes entières (au moins 1) avant `fireAt`, pour un déclencheur à intervalle. */
export function secondsUntil(fireAt: number, now: number): number {
  return Math.max(1, Math.ceil((fireAt - now) / 1000));
}

export interface ScheduledNotification {
  identifier: string;
  instanceId: string;
  missionId: MissionId;
  /** Chef de mission. */
  heroId: HeroId;
  /** Tous les héros de l'équipe, chef en premier. */
  heroIds: HeroId[];
  /** Heure murale de déclenchement = notificationFireAt(endTime de l'instance). */
  fireAt: number;
}

export interface NotificationPlan {
  /** Identifiants à annuler ET à retirer du volet : leur instance n'existe plus (collectée, partie remise à zéro). */
  cancel: string[];
  /** Notifications à (re)programmer ; reprogrammer le même identifiant remplace l'ancienne. */
  schedule: ScheduledNotification[];
}

/**
 * Compare ce qui DEVRAIT être programmé (une notification par instance en cours) à ce qui l'est.
 * `scheduled` : identifiant -> heure programmée connue (`fireAt`), ou NaN si elle est inconnue
 * (au démarrage, après un chargement : tout est alors reprogrammé).
 * Idempotent : après application du plan, le plan suivant est vide.
 *  - instance en cours : une notification, sauf si la fin est à moins d'une seconde ;
 *  - instance prête : on n'y touche pas (la notification est partie ou va partir) ;
 *  - instance disparue : annulée ;
 *  - heure de fin modifiée par un recalage d'horloge : reprogrammée sous le même identifiant ;
 *  - les identifiants sans le préfixe `mission:` ne sont jamais touchés.
 */
export function planNotifications(
  state: GameState,
  scheduled: ReadonlyMap<string, number>,
  now: number
): NotificationPlan {
  const alive = new Set(state.missions.map((m) => notificationId(m.id)));
  const cancel = [...scheduled.keys()].filter((id) => id.startsWith(NOTIFICATION_PREFIX) && !alive.has(id));
  const schedule: ScheduledNotification[] = [];
  for (const m of state.missions) {
    if (m.status !== "in_progress") continue;
    if (m.endTime - now < MIN_NOTIFICATION_LEAD_MS) continue;
    const identifier = notificationId(m.id);
    const fireAt = notificationFireAt(m.endTime);
    if (scheduled.get(identifier) === fireAt) continue;
    schedule.push({ identifier, instanceId: m.id, missionId: m.missionId, heroId: m.heroId, heroIds: instanceHeroIds(m), fireAt });
  }
  return { cancel, schedule };
}

/**
 * Texte de la notification : « Mission terminée » / « {Héros} est de retour : « {Mission} ». »
 * Avec plusieurs héros, le texte nomme le chef : « {Chef} et son équipe sont de retour : « {Mission} ». »
 * `heroes` : l'id du héros seul, ou la liste des héros de l'équipe (chef en premier).
 * L'issue n'est jamais annoncée.
 */
export function missionNotificationText(
  content: GameContent,
  missionId: MissionId,
  heroes: HeroId | readonly HeroId[]
): { title: string; body: string } {
  const heroIds: readonly HeroId[] = typeof heroes === "string" ? [heroes] : Array.isArray(heroes) ? heroes : [];
  const chief = lookup(content.heroes, heroIds[0]);
  const mission = lookup(content.missions, missionId);
  if (!chief || !mission) return { title: NOTIFICATION_TITLE, body: "Un héros est de retour." };
  const who = new Set(heroIds).size > 1 ? `${chief.name} et son équipe sont de retour` : `${chief.name} est de retour`;
  return { title: NOTIFICATION_TITLE, body: `${who}\u00A0: «\u00A0${mission.name}\u00A0».` };
}
