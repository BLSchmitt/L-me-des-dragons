// Version web : le même assemblage que src/state/store.ts, mais avec l'adaptateur de notifications du
// navigateur (src/services/notifications.web.ts, que Metro choisit pour la cible « web »).
// Ce qu'on garantit : rien n'est demandé ni annoncé au joueur, et le jeu tourne quand même.
import { content } from "../data";
import { aboutStorageText, notificationStatusText } from "../screens/shared";
import { PERMISSION_UNSUPPORTED, expoNotifications, isAppActive, openSystemSettings } from "../services/notifications.web";
import { KeyValueStorage } from "./createGameStore";
import { PermissionNotice, createGameRuntime } from "./runtime";

const T0 = 1_800_000_000_000;

function setup() {
  const data = new Map<string, string>();
  const storage: KeyValueStorage = {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => void data.set(key, value),
  };
  const clock = { now: T0 };
  const timers = new Map<number, () => void>();
  let timerSeq = 0;
  const warnings: string[] = [];
  const runtime = createGameRuntime({
    content,
    storage,
    now: () => clock.now,
    rng: () => 0,
    notifications: expoNotifications,
    isForeground: () => true,
    setInterval: (callback) => {
      timerSeq += 1;
      timers.set(timerSeq, callback);
      return timerSeq;
    },
    clearInterval: (handle) => void timers.delete(handle as number),
    warn: (message) => warnings.push(message),
  });
  const elapse = (seconds: number): void => {
    for (let s = 0; s < seconds; s += 1) {
      clock.now += 1000;
      for (const callback of [...timers.values()]) callback();
    }
  };
  const notices: PermissionNotice[] = [];
  runtime.onPermissionNotice((notice) => notices.push(notice));
  return { runtime, clock, elapse, notices, warnings };
}

describe("version web — notifications indisponibles", () => {
  it("l'état affiché est « unsupported » dès la première lecture, sans annonce", async () => {
    const t = setup();
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.runtime.getNotificationPermission()).toBe(PERMISSION_UNSUPPORTED);
    expect(t.notices).toEqual([]);
    expect(t.warnings).toEqual([]);
  });

  it("premier lancement de mission : aucune demande, aucun toast de permission, et la mission se termine", async () => {
    const t = setup();
    await t.runtime.init();
    // Parcours de test officiel : « Le camp des gnolls » → « Attaquer de nuit » → Pierre
    const launched = t.runtime.launchMission("bandits_ravin", "pierre", "nuit");
    expect(launched.ok).toBe(true);
    if (!launched.ok) return;
    await t.runtime.idle();
    expect(t.notices).toEqual([]);
    expect(t.runtime.getNotificationPermission().status).toBe("unsupported");

    t.elapse(Math.ceil((launched.instance.endTime - T0) / 1000) + 1);
    await t.runtime.idle();
    const instance = t.runtime.store.getState().missions.find((m) => m.id === launched.instance.id);
    expect(instance?.status).toBe("ready");
    expect(t.warnings).toEqual([]);
  });

  it("une demande explicite ne change rien et n'annonce rien", async () => {
    const t = setup();
    await t.runtime.init();
    expect(await t.runtime.requestNotificationPermission()).toEqual({ status: "unsupported", canAskAgain: false });
    await t.runtime.idle();
    expect(t.notices).toEqual([]);
  });

  it("Réglages : le texte dit que le navigateur ne prévient pas, sans bouton d'activation ni renvoi aux réglages", () => {
    const look = notificationStatusText(PERMISSION_UNSUPPORTED);
    expect(look.title).toBe("Indisponibles dans le navigateur");
    expect(look.text).toBe(
      "Tes héros reviennent quand même\u00A0: rouvre la page pour récupérer les résultats. L'application Android, elle, te prévient.",
    );
    expect(look.canAsk).toBe(false);
    expect(look.settingsOnly).toBe(false);
  });

  it("À propos : dans un navigateur, le texte ne promet ni le hors-ligne ni le téléphone", () => {
    expect(aboutStorageText("web")).toBe(
      "Sans compte. Ta partie est enregistrée dans ce navigateur\u00A0: effacer ses données efface la partie.",
    );
    expect(aboutStorageText("android")).toBe("Jeu hors ligne, sans compte. Ta partie est enregistrée sur ton téléphone.");
  });

  it("l'adaptateur n'a aucun effet et ne rejette jamais", async () => {
    expect(await expoNotifications.getPermissionsAsync()).toEqual({ granted: false, canAskAgain: false, status: "unsupported" });
    expect(await expoNotifications.requestPermissionsAsync()).toMatchObject({ granted: false, status: "unsupported" });
    expect(await expoNotifications.getAllScheduledNotificationsAsync()).toEqual([]);
    expect(await expoNotifications.getPresentedNotificationsAsync()).toEqual([]);
    expect(expoNotifications.getLastNotificationResponse()).toBeNull();
    expect(() => expoNotifications.addNotificationResponseReceivedListener(() => {}).remove()).not.toThrow();
    await expect(openSystemSettings()).resolves.toBeUndefined();
    expect(isAppActive()).toBe(true); // sous node : pas de document, donc « visible »
  });
});
