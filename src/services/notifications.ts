import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { MissionInstance } from "../game/types";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    priority: Notifications.AndroidNotificationPriority.HIGH,
  }),
});

export async function initNotifications(): Promise<void> {
  if (!Device.isDevice) return;
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") return;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("missions", {
      name: "Missions",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function scheduleMissionEnd(
  instance: MissionInstance,
  missionName: string
): Promise<void> {
  const delaySec = Math.max(1, Math.floor((instance.endTime - Date.now()) / 1000));
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Mission terminée",
        body: `« ${missionName} » est terminée. Viens récupérer le résultat !`,
        data: { missionInstanceId: instance.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: delaySec,
        channelId: "missions",
      },
    });
  } catch {
    // notification best-effort
  }
}

export async function cancelAllMissionNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // best-effort
  }
}
