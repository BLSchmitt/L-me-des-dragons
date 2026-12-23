// Version web de l'adaptateur de notifications (Metro choisit ce fichier pour la cible « web »).
// Un navigateur ne sait pas programmer une notification locale pour plus tard sans serveur d'envoi :
// ici rien n'est programmé, rien n'est demandé, et la permission se déclare « unsupported » pour que
// l'écran Réglages le dise. Le jeu, lui, ne dépend jamais d'une notification : les missions se
// terminent d'après l'heure, à la réouverture de la page.
// expo-notifications n'est PAS importé ici : il reste hors du bundle web.
import { PERMISSION_STATUS_UNSUPPORTED } from "./missionNotifications";
import type { ExpoNotificationsLike, PermissionLike } from "./missionNotifications";

const UNSUPPORTED: PermissionLike = Object.freeze({
  granted: false,
  canAskAgain: false,
  status: PERMISSION_STATUS_UNSUPPORTED,
});

const NO_SUBSCRIPTION = Object.freeze({ remove(): void {} });

/** Faux module : mêmes noms que expo-notifications, aucun effet. */
export const expoNotifications: ExpoNotificationsLike<"date", "high"> = {
  SchedulableTriggerInputTypes: { DATE: "date" },
  AndroidImportance: { HIGH: "high" },
  setNotificationHandler: () => {},
  setNotificationChannelAsync: async () => null,
  getPermissionsAsync: async () => UNSUPPORTED,
  requestPermissionsAsync: async () => UNSUPPORTED,
  scheduleNotificationAsync: async (request) => request.identifier,
  cancelScheduledNotificationAsync: async () => {},
  dismissNotificationAsync: async () => {},
  getAllScheduledNotificationsAsync: async () => [],
  getPresentedNotificationsAsync: async () => [],
  addNotificationResponseReceivedListener: () => NO_SUBSCRIPTION,
  getLastNotificationResponse: () => null,
  clearLastNotificationResponse: () => {},
};

/** true si l'onglet du jeu est visible. */
export function isAppActive(): boolean {
  return typeof document === "undefined" || document.visibilityState === "visible";
}

/** Aucun réglage système à ouvrir depuis une page web. */
export async function openSystemSettings(): Promise<void> {}

export * from "./missionNotifications";
