// Mince adaptateur natif : le vrai module expo-notifications, tel quel, derrière l'interface
// `ExpoNotificationsLike`. Toute la logique (canal, permission, planification, appui) vit dans
// missionNotifications.ts (pur, testé) ; la DÉCISION de quoi programmer vit dans src/game/notify.ts.
// Aucune garde `Device.isDevice` : les notifications locales fonctionnent aussi sur émulateur.
// Jamais de permission d'alarme exacte (SCHEDULE_EXACT_ALARM) : la livraison reste « au mieux ».
import * as Notifications from "expo-notifications";
import { AppState, Linking } from "react-native";

import type { ExpoNotificationsLike } from "./missionNotifications";

/** Le module réel ; la compilation vérifie qu'il satisfait l'interface dont le jeu se sert. */
export const expoNotifications: ExpoNotificationsLike<
  Notifications.SchedulableTriggerInputTypes.DATE,
  Notifications.AndroidImportance
> = Notifications;

/** true si l'application est au premier plan. */
export function isAppActive(): boolean {
  return AppState.currentState === "active";
}

/** Ouvre la page de l'application dans les réglages du téléphone (permission refusée définitivement). */
export async function openSystemSettings(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch (e) {
    if (__DEV__) console.warn("Réglages du téléphone : ouverture impossible", e);
  }
}

export * from "./missionNotifications";
