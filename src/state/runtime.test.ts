// Tests du CÂBLAGE de l'application (store + préférences + battement + notifications), sous node :
// stockage en mémoire, horloge, hasard et minuteur simulés, faux expo-notifications écrit à la main.
// C'est exactement l'assemblage que src/state/store.ts instancie avec les vraies dépendances.
import { heroKey } from "../art/catalog";
import { content as realContent } from "../data";
import { FIXTURE, newTeam } from "../game/__fixtures__/content";
import { SAGA, swornTeam } from "../game/__fixtures__/saga";
import { effectiveMission, missionDurationMs, needsStart, serializeSave } from "../game/engine";
import { GameContent, GameState } from "../game/types";
import { chronicleList, tabBadges, unlockLines } from "../screens/shared";
import { createFakeExpoNotifications } from "../services/__fixtures__/fakeExpoNotifications";
import { FAST_MISSIONS_SCALE, GameEvent, KeyValueStorage, PREFS_KEY, SAVE_KEY } from "./createGameStore";
import { DEFAULT_PREFS } from "./prefs";
import { PermissionNotice, createGameRuntime } from "./runtime";

const T0 = 1_800_000_000_000;
/** Le parcours de test officiel : le camp des gnolls, de nuit, par Pierre. Durée et gains lus dans le contenu réel. */
const NIGHT = effectiveMission(realContent.missions.bandits_ravin, "nuit");
const NIGHT_MS = missionDurationMs(NIGHT);

function memoryStorage() {
  const data = new Map<string, string>();
  const control = { failRead: false, /** Lecture lente : attend cette promesse avant de répondre. */ readGate: null as Promise<void> | null };
  const storage: KeyValueStorage = {
    async getItem(key) {
      if (control.readGate) await control.readGate;
      if (control.failRead) throw new Error("lecture impossible");
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      data.set(key, value);
    },
  };
  return { storage, data, control };
}

interface SetupOptions {
  content?: GameContent;
  /** Permission de notification déjà accordée par le système (sinon : jamais demandée). */
  granted?: boolean;
  /** Partie d'essai déjà sauvegardée où h_a, h_b et h_c sont réunis (sinon : aucune sauvegarde). */
  team?: boolean;
}

function setup({ content = FIXTURE, granted = false, team = false }: SetupOptions = {}) {
  const mem = memoryStorage();
  if (team) mem.data.set(SAVE_KEY, serializeSave(newTeam(content), T0));
  const clock = { now: T0 };
  const app = { foreground: true };
  const fake = createFakeExpoNotifications({ now: () => clock.now, isForeground: () => app.foreground });
  if (granted) fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
  const timers = new Map<number, () => void>();
  let timerSeq = 0;
  const warnings: string[] = [];
  /** Un « processus » de l'application : même téléphone (stockage, notifications système), mémoire neuve. */
  const boot = () => {
    timers.clear();
    return createGameRuntime({
      content,
      storage: mem.storage,
      now: () => clock.now,
      rng: () => 0,
      notifications: fake.api,
      isForeground: () => app.foreground,
      setInterval: (callback) => {
        timerSeq += 1;
        timers.set(timerSeq, callback);
        return timerSeq;
      },
      clearInterval: (handle) => {
        timers.delete(handle as number);
      },
      warn: (message) => warnings.push(message),
    });
  };
  /** `seconds` secondes passent, application ouverte : l'horloge avance et le battement se déclenche. */
  const elapse = (seconds: number) => {
    for (let s = 0; s < seconds; s += 1) {
      clock.now += 1000;
      for (const callback of [...timers.values()]) callback();
    }
  };
  const savedState = (): { savedAt: number; state: GameState } => JSON.parse(mem.data.get(SAVE_KEY)!);
  const savedPrefs = (): Record<string, unknown> => JSON.parse(mem.data.get(PREFS_KEY) ?? "{}");
  return { ...mem, clock, app, fake, timers, warnings, boot, elapse, savedState, savedPrefs, runtime: boot() };
}

describe("D01 — la notification de fin de mission EST programmée", () => {
  it("au lancement : une notification, à la bonne heure, avec le bon texte, sans attendre aucun rendu", async () => {
    const t = setup({ content: realContent, granted: true });
    await t.runtime.init();
    t.clock.now = T0 + 250;
    // Missions → « Le camp des gnolls » → « Attaquer de nuit » → Pierre → Lancer
    const launched = t.runtime.launchMission("bandits_ravin", "pierre", "nuit");
    expect(launched.ok).toBe(true);
    if (!launched.ok) return;
    expect(launched.instance.endTime).toBe(T0 + 250 + NIGHT_MS);
    await t.runtime.idle();
    expect([...t.fake.scheduled.values()]).toEqual([
      {
        identifier: `mission:${launched.instance.id}`,
        content: {
          title: "Mission terminée",
          body: "Pierre est de retour\u00A0: «\u00A0Le camp des gnolls\u00A0».",
          data: { instanceId: launched.instance.id },
        },
        // la fin tombe un quart de seconde après une seconde ronde : arrondie à la seconde supérieure, plus une seconde
        trigger: { type: "date", date: T0 + NIGHT_MS + 2000, channelId: "missions" },
      },
    ]);
    expect(t.fake.count("schedule")).toBe(1);
    expect(t.warnings).toEqual([]);
  });

  it("jeu fermé : la notification arrive dans le volet, sans annoncer l'issue ; au retour le résultat est prêt", async () => {
    const t = setup({ content: realContent });
    await t.runtime.init();
    t.runtime.launchMission("bandits_ravin", "pierre", "nuit");
    await t.runtime.idle();
    t.app.foreground = false;
    t.runtime.setForeground(false);
    t.clock.now = T0 + NIGHT_MS + 15_000;
    await t.fake.deliverDue();
    expect(t.fake.deliveries).toEqual([{ identifier: "mission:i1", shown: true, behavior: null }]);
    expect(t.fake.presented.get("mission:i1")?.content.body).not.toMatch(/réussi|échec|échou|victoire/i);
    // Réouverture (nouveau processus) : le résultat attend.
    const reopened = t.boot();
    t.app.foreground = true;
    await reopened.init();
    expect(reopened.store.getState().missions).toMatchObject([{ id: "i1", status: "ready" }]);
  });

  it("annulée et retirée du volet à la collecte", async () => {
    const t = setup({ content: realContent });
    await t.runtime.init();
    t.runtime.launchMission("bandits_ravin", "pierre", "nuit");
    await t.runtime.idle();
    t.app.foreground = false;
    t.runtime.setForeground(false);
    t.clock.now = T0 + NIGHT_MS + 15_000;
    await t.fake.deliverDue();
    expect(t.fake.presented.size).toBe(1);
    t.app.foreground = true;
    t.runtime.setForeground(true);
    const result = t.runtime.collectMission("i1");
    expect(result).toMatchObject({ success: true, xpGained: NIGHT.xpReward, goldGained: NIGHT.goldReward });
    await t.runtime.idle();
    expect(t.fake.presented.size).toBe(0);
    expect(t.fake.scheduled.size).toBe(0);
    expect(t.fake.calls).toEqual(expect.arrayContaining(["cancel mission:i1", "dismiss mission:i1"]));
  });

  it("collectée avant l'heure de la notification (jeu resté ouvert) : la notification ne partira jamais", async () => {
    const t = setup({ content: realContent });
    await t.runtime.init();
    t.runtime.launchMission("bandits_ravin", "pierre", "nuit");
    await t.runtime.idle();
    t.elapse(NIGHT_MS / 1000); // la mission se termine jeu ouvert ; la notification est prévue une seconde plus tard
    expect(t.runtime.collectMission("i1")).not.toBeNull();
    await t.runtime.idle();
    t.clock.now += 10_000;
    await t.fake.deliverDue();
    expect(t.fake.deliveries).toEqual([]);
  });

  it("replanifiée après chargement, à la même heure, jamais en double", async () => {
    const t = setup({ granted: true, team: true });
    await t.runtime.init();
    t.runtime.launchMission("c_objet", "h_a", null);
    t.runtime.launchMission("c_choix", "h_b", "doux");
    await t.runtime.idle();
    await t.runtime.store.flush();
    const before = [...t.fake.scheduled.values()];
    expect(before.map((r) => [r.identifier, r.trigger.date])).toEqual([
      ["mission:i1", T0 + 31_000],
      ["mission:i2", T0 + 21_000],
    ]);

    t.clock.now = T0 + 5_000;
    const reopened = t.boot();
    await reopened.init();
    await reopened.idle();
    expect(t.fake.count("schedule mission:i1")).toBe(2); // une fois par session : reprogrammée après chargement
    expect(t.fake.count("schedule mission:i2")).toBe(2);
    expect([...t.fake.scheduled.values()]).toEqual(before); // mêmes identifiants : remplacées, pas doublées
  });

  it("les actions qui ne changent pas les missions ne reprogramment rien", async () => {
    const t = setup({ granted: true, team: true });
    await t.runtime.init();
    t.runtime.launchMission("c_objet", "h_a", null);
    await t.runtime.idle();
    expect(t.runtime.declineMission("c_choix", "refus")).toBe(true);
    expect(t.runtime.unequip("h_a", "weapon")).toBe(true);
    expect(t.runtime.equip("h_a", "arme_a")).toBe(true);
    t.elapse(3);
    await t.runtime.idle();
    expect(t.fake.count("schedule")).toBe(1);
    expect(t.fake.scheduled.size).toBe(1);
  });

  it("trois héros en mission : trois notifications, une par instance", async () => {
    const t = setup({ team: true });
    await t.runtime.init();
    t.runtime.launchMission("c_simple", "h_a", null);
    t.runtime.launchMission("c_simple", "h_b", null);
    t.runtime.launchMission("c_objet", "h_c", null);
    await t.runtime.idle();
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i1", "mission:i2", "mission:i3"]);
    expect([...t.fake.scheduled.values()].map((r) => r.content.body)).toEqual([
      "Héros A est de retour\u00A0: «\u00A0Contrat simple\u00A0».",
      "Héros B est de retour\u00A0: «\u00A0Contrat simple\u00A0».",
      "Le Héros C est de retour\u00A0: «\u00A0Contrat à objet\u00A0».",
    ]);
    expect(t.fake.control.maxInFlight).toBe(1);
  });
});

describe("la planification ne bloque jamais le jeu", () => {
  it("module de notifications qui ne répond jamais : lancement, collecte et sauvegarde fonctionnent", async () => {
    const t = setup();
    t.fake.control.hang = () => true;
    await t.runtime.init(); // le démarrage n'attend pas le module de notifications
    expect(t.runtime.store.getHydration()).toBe("ready");
    const launched = t.runtime.launchMission("c_simple", "h_a", null);
    expect(launched.ok).toBe(true);
    t.elapse(10);
    expect(t.runtime.collectMission("i1")).toMatchObject({ success: true });
    await t.runtime.store.flush();
    expect(t.savedState().state.missions).toEqual([]);
    expect(t.savedState().state.stats.c_simple.successes).toBe(1);
  });

  it("module de notifications qui échoue à chaque appel : aucune exception, erreurs seulement signalées", async () => {
    const t = setup();
    t.fake.control.fail = () => true;
    await t.runtime.init();
    expect(t.runtime.launchMission("c_simple", "h_a", null).ok).toBe(true);
    await t.runtime.idle();
    t.elapse(10);
    expect(t.runtime.collectMission("i1")).not.toBeNull();
    await expect(t.runtime.requestNotificationPermission()).resolves.toMatchObject({ status: "unknown" });
    await t.runtime.idle();
    expect(t.warnings.length).toBeGreaterThan(0);
    expect(t.warnings.every((w) => w.startsWith("Notifications : "))).toBe(true);
    expect(t.fake.scheduled.size).toBe(0);
  });
});

describe("permission : demandée au premier lancement de mission, jamais à froid", () => {
  it("au démarrage : gestionnaire et canal, aucune demande", async () => {
    const t = setup();
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.fake.handlerSetCount()).toBe(1);
    expect(t.fake.channels.has("missions")).toBe(true);
    expect(t.fake.count("requestPermissions")).toBe(0);
    // Android 13 et plus : le SYSTÈME dit déjà « denied » ; l'état AFFICHÉ est « pas encore demandée ».
    expect(t.runtime.notifications.getPermission()).toEqual({ status: "denied", canAskAgain: true });
    expect(t.runtime.getNotificationPermission()).toEqual({ status: "undetermined", canAskAgain: true });
    expect(t.runtime.prefs.get().notifPermissionAsked).toBe(false);
  });

  it("installation neuve (Android 13+) : état affiché « pas encore demandée », aucune annonce, pas de bannière de refus", async () => {
    const t = setup();
    const notices: PermissionNotice[] = [];
    let renders = 0;
    t.runtime.onPermissionNotice((notice) => notices.push(notice));
    t.runtime.subscribeNotificationPermission(() => {
      renders += 1;
    });
    expect(t.runtime.getNotificationPermission().status).toBe("unknown");
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.runtime.getNotificationPermission().status).toBe("undetermined");
    expect(t.runtime.getNotificationPermission()).toBe(t.runtime.getNotificationPermission()); // référence stable
    expect(renders).toBeGreaterThan(0);
    expect(notices).toEqual([]); // la première lecture n'annonce rien
    // Retours au premier plan : toujours rien à annoncer.
    t.runtime.setForeground(true);
    await t.runtime.idle();
    expect(notices).toEqual([]);
  });

  it("premier refus (« denied » avant ET après) : la RÉPONSE est annoncée une fois, l'état affiché passe à « denied »", async () => {
    const t = setup({ team: true });
    const notices: PermissionNotice[] = [];
    t.runtime.onPermissionNotice((notice) => notices.push(notice));
    await t.runtime.init();
    await t.runtime.idle();
    t.fake.control.answer = "denied";
    t.fake.control.canAskAgainAfterDenial = true; // Android : le premier refus n'est pas définitif
    expect(t.runtime.launchMission("c_simple", "h_a", null).ok).toBe(true);
    await t.runtime.idle();
    expect(t.fake.count("requestPermissions")).toBe(1);
    expect(notices).toEqual(["denied"]);
    expect(t.runtime.getNotificationPermission()).toEqual({ status: "denied", canAskAgain: true });
    // Retour au premier plan, lancements suivants : pas d'annonce en double.
    t.runtime.setForeground(true);
    t.runtime.launchMission("c_objet", "h_b", null);
    await t.runtime.idle();
    expect(notices).toEqual(["denied"]);
    // Session suivante : l'état affiché reste « refusée » (la demande est mémorisée), sans nouvelle annonce.
    const reopened = t.boot();
    const later: PermissionNotice[] = [];
    reopened.onPermissionNotice((notice) => later.push(notice));
    await reopened.init();
    await reopened.idle();
    expect(reopened.getNotificationPermission()).toEqual({ status: "denied", canAskAgain: true });
    expect(later).toEqual([]);
  });

  it("fenêtre système ouverte : l'état affiché n'est pas encore « refusée », aucune annonce avant la réponse", async () => {
    const t = setup();
    const notices: PermissionNotice[] = [];
    t.runtime.onPermissionNotice((notice) => notices.push(notice));
    await t.runtime.init();
    await t.runtime.idle();
    t.fake.control.hang = (call) => call === "requestPermissions";
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.notifications.idle();
    expect(t.fake.count("requestPermissions")).toBe(1);
    expect(t.runtime.prefs.get().notifPermissionAsked).toBe(true);
    expect(t.runtime.getNotificationPermission().status).toBe("undetermined");
    expect(notices).toEqual([]);
  });

  it("accordée : annoncée une fois ; refus définitif puis nouvel appui (plus de fenêtre) : pas de seconde annonce", async () => {
    const granted = setup();
    const seen: PermissionNotice[] = [];
    granted.runtime.onPermissionNotice((notice) => seen.push(notice));
    await granted.runtime.init();
    granted.fake.control.answer = "granted";
    granted.runtime.launchMission("c_simple", "h_a", null);
    await granted.runtime.idle();
    expect(seen).toEqual(["granted"]);
    expect(granted.runtime.getNotificationPermission().status).toBe("granted");
    await granted.runtime.requestNotificationPermission(); // déjà accordée : rien à dire
    expect(seen).toEqual(["granted"]);

    const refused = setup();
    const notices: PermissionNotice[] = [];
    const off = refused.runtime.onPermissionNotice((notice) => notices.push(notice));
    await refused.runtime.init();
    refused.fake.control.answer = "denied"; // refus définitif (canAskAgain false)
    await refused.runtime.requestNotificationPermission();
    expect(notices).toEqual(["denied"]);
    await refused.runtime.requestNotificationPermission(); // le système n'ouvre plus rien
    expect(notices).toEqual(["denied"]);
    expect(refused.fake.count("requestPermissions")).toBe(1);
    off();
  });

  it("changement fait dans les réglages du téléphone : annoncé au retour au premier plan", async () => {
    const t = setup();
    const notices: PermissionNotice[] = [];
    t.runtime.onPermissionNotice((notice) => notices.push(notice));
    await t.runtime.init();
    await t.runtime.idle();
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    t.runtime.setForeground(true);
    await t.runtime.idle();
    expect(notices).toEqual(["granted"]);
    t.fake.control.permission = { granted: false, canAskAgain: false, status: "denied" };
    t.runtime.setForeground(true);
    await t.runtime.idle();
    expect(notices).toEqual(["granted", "denied"]);
    expect(t.fake.count("requestPermissions")).toBe(0);
  });

  it("le canal est créé avant toute demande de permission", async () => {
    const t = setup();
    await t.runtime.init();
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.idle();
    const channel = t.fake.calls.indexOf("channel missions");
    expect(channel).toBeGreaterThanOrEqual(0);
    expect(t.fake.calls.indexOf("requestPermissions")).toBeGreaterThan(channel);
    expect(t.fake.count("requestPermissions")).toBe(1);
  });

  it("premier lancement : demandée une fois ; accordée : notée et notifications en place", async () => {
    const t = setup({ team: true });
    await t.runtime.init();
    t.fake.control.answer = "granted";
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.idle();
    expect(t.fake.count("requestPermissions")).toBe(1);
    expect(t.runtime.notifications.getPermission().status).toBe("granted");
    expect(t.savedPrefs().notifPermissionAsked).toBe(true);
    // Programmée dès le lancement, puis reprogrammée par prudence une fois la permission accordée :
    // même identifiant, donc toujours une seule notification.
    expect(t.fake.count("schedule mission:i1")).toBe(2);
    expect(t.fake.scheduled.size).toBe(1);
    // Lancements suivants, puis session suivante : plus aucune demande automatique.
    t.runtime.launchMission("c_objet", "h_b", null);
    await t.runtime.idle();
    const reopened = t.boot();
    await reopened.init();
    reopened.launchMission("c_simple", "h_c", null);
    await reopened.idle();
    expect(t.fake.count("requestPermissions")).toBe(1);
  });

  it("fenêtre système laissée ouverte : la notification est programmée sans attendre la réponse", async () => {
    const t = setup({ team: true });
    await t.runtime.init();
    await t.runtime.idle();
    t.fake.control.hang = (call) => call === "requestPermissions";
    t.runtime.launchMission("c_simple", "h_a", null);
    t.runtime.launchMission("c_objet", "h_b", null);
    await t.runtime.notifications.idle();
    expect(t.fake.count("requestPermissions")).toBe(1);
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i1", "mission:i2"]);
  });

  it("refusée : le jeu marche quand même, la notification reste programmée, on ne redemande pas tout seul", async () => {
    const t = setup();
    await t.runtime.init();
    t.fake.control.answer = "denied";
    expect(t.runtime.launchMission("c_simple", "h_a", null).ok).toBe(true);
    await t.runtime.idle();
    expect(t.runtime.notifications.getPermission()).toEqual({ status: "denied", canAskAgain: false });
    expect(t.fake.scheduled.size).toBe(1);
    t.elapse(10);
    expect(t.runtime.collectMission("i1")).toMatchObject({ success: true });
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.idle();
    expect(t.fake.count("requestPermissions")).toBe(1);
    expect(t.runtime.prefs.get().notifPermissionAsked).toBe(true);
  });

  it("premier refus, le système pourrait redemander : pas de nouvelle fenêtre automatique, seulement sur demande explicite", async () => {
    const t = setup({ team: true });
    await t.runtime.init();
    t.fake.control.answer = "denied";
    t.fake.control.canAskAgainAfterDenial = true;
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.idle();
    expect(t.runtime.notifications.getPermission()).toEqual({ status: "denied", canAskAgain: true });
    t.runtime.launchMission("c_objet", "h_b", null);
    t.runtime.launchMission("c_simple", "h_c", null);
    await t.runtime.idle();
    const reopened = t.boot();
    await reopened.init();
    t.elapse(10);
    reopened.collectMission("i1");
    reopened.launchMission("c_simple", "h_a", null);
    await reopened.idle();
    expect(t.fake.count("requestPermissions")).toBe(1); // une seule demande automatique, pour toujours
    // Réglages ou bannière « Activer » : là, on redemande.
    t.fake.control.answer = "granted";
    await expect(reopened.requestNotificationPermission()).resolves.toEqual({ status: "granted", canAskAgain: true });
    expect(t.fake.count("requestPermissions")).toBe(2);
  });

  it("un lancement refusé par le moteur ne déclenche aucune demande", async () => {
    const t = setup();
    await t.runtime.init();
    expect(t.runtime.launchMission("inconnue", "h_a", null)).toEqual({ ok: false, error: "unknown_mission" });
    expect(t.runtime.launchMission("c_choix", "h_a", null)).toEqual({ ok: false, error: "choice_required" });
    await t.runtime.idle();
    expect(t.fake.count("requestPermissions")).toBe(0);
    expect(t.fake.count("schedule")).toBe(0);
    expect(t.runtime.prefs.get().notifPermissionAsked).toBe(false);
  });

  it("demande explicite (Réglages) : notée ; accordée après coup, les missions en cours sont reprogrammées", async () => {
    const t = setup();
    await t.runtime.init();
    t.fake.control.answer = "denied";
    t.runtime.launchMission("c_objet", "h_a", null);
    await t.runtime.idle();
    expect(t.fake.count("schedule mission:i1")).toBe(1);
    // Le joueur change d'avis dans les réglages du téléphone, puis revient dans le jeu.
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    await expect(t.runtime.requestNotificationPermission()).resolves.toEqual({ status: "granted", canAskAgain: true });
    await t.runtime.idle();
    expect(t.fake.count("requestPermissions")).toBe(1); // déjà accordée côté système : pas de nouvelle fenêtre
    expect(t.fake.count("schedule mission:i1")).toBe(2);
    expect(t.fake.scheduled.size).toBe(1);
  });
});

describe("AppState", () => {
  it("arrière-plan ⇒ écriture immédiate de la sauvegarde (heure comprise) et battement arrêté", async () => {
    const t = setup();
    await t.runtime.init();
    t.runtime.launchMission("c_objet", "h_a", null);
    await t.runtime.idle();
    await t.runtime.store.flush();
    expect(t.timers.size).toBe(1);
    t.clock.now = T0 + 7_000;
    t.app.foreground = false;
    t.runtime.setForeground(false);
    await t.runtime.idle();
    expect(t.savedState().savedAt).toBe(T0 + 7_000);
    expect(t.timers.size).toBe(0);
    expect(t.runtime.ticker.isRunning()).toBe(false);
  });

  it("premier plan ⇒ tick immédiat (mission terminée pendant l'absence) et replanification complète", async () => {
    const t = setup({ granted: true, team: true });
    await t.runtime.init();
    t.runtime.launchMission("c_simple", "h_a", null); // 10 s
    t.runtime.launchMission("c_objet", "h_b", null); // 30 s
    await t.runtime.idle();
    const events: GameEvent["type"][] = [];
    t.runtime.store.onEvent((e) => events.push(e.type));
    t.app.foreground = false;
    t.runtime.setForeground(false);
    t.clock.now = T0 + 15_000; // aucun battement en arrière-plan
    expect(t.runtime.store.getState().missions.map((m) => m.status)).toEqual(["in_progress", "in_progress"]);
    t.app.foreground = true;
    t.runtime.setForeground(true);
    expect(t.runtime.store.getState().missions.map((m) => m.status)).toEqual(["ready", "in_progress"]);
    expect(events).toEqual(["ready"]);
    expect(t.runtime.ticker.getNow()).toBe(T0 + 15_000);
    await t.runtime.idle();
    expect(t.fake.count("schedule mission:i2")).toBe(2); // reprogrammée, même heure
    expect(t.fake.scheduled.get("mission:i2")?.trigger.date).toBe(T0 + 31_000);
    expect(t.fake.count("schedule mission:i1")).toBe(1); // prête : on n'y touche pas
    expect(t.timers.size).toBe(1);
  });

  it("premier plan AVANT la fin d'une lecture lente : aucune notification annulée ni retirée du volet", async () => {
    const t = setup({ granted: true, team: true });
    await t.runtime.init();
    expect(t.runtime.launchMission("c_simple", "h_a", null).ok).toBe(true);
    await t.runtime.idle();
    expect(t.runtime.launchMission("c_objet", "h_b", null).ok).toBe(true); // 30 s : encore en cours au retour
    await t.runtime.idle();
    t.app.foreground = false;
    t.runtime.setForeground(false);
    await t.runtime.idle();
    t.clock.now = T0 + 15_000;
    await t.fake.deliverDue();
    expect([...t.fake.presented.keys()]).toEqual(["mission:i1"]);
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i2"]);

    // Nouveau processus ; AsyncStorage répond lentement, AppState émet « active » entre-temps.
    let release: () => void = () => undefined;
    t.control.readGate = new Promise<void>((resolve) => {
      release = resolve;
    });
    t.app.foreground = true;
    const before = t.fake.calls.length;
    const second = t.boot();
    const starting = second.init();
    second.setForeground(true);
    await second.notifications.idle();
    expect(second.store.getHydration()).toBe("loading");
    const early = t.fake.calls.slice(before).filter((c) => /^(cancel|dismiss|schedule)/.test(c));
    expect(early).toEqual([]); // rien n'est décidé sur la partie par défaut
    expect([...t.fake.presented.keys()]).toEqual(["mission:i1"]);
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i2"]);

    release();
    await starting;
    await second.idle();
    expect(second.store.getHydration()).toBe("ready");
    expect(second.store.getState().missions.map((m) => m.status)).toEqual(["ready", "in_progress"]);
    expect([...t.fake.presented.keys()]).toEqual(["mission:i1"]); // toujours dans le volet
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i2"]); // replanifiée sur la partie CHARGÉE
    expect(t.fake.calls.slice(before).filter((c) => c.startsWith("dismiss"))).toEqual([]);
  });

  it("lecture impossible : le retour au premier plan ne touche à aucune notification", async () => {
    const t = setup({ granted: true });
    await t.runtime.init();
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.idle();
    t.app.foreground = false;
    t.runtime.setForeground(false);
    await t.runtime.idle();
    t.clock.now = T0 + 15_000;
    await t.fake.deliverDue();
    t.control.failRead = true;
    t.app.foreground = true;
    const before = t.fake.calls.length;
    const second = t.boot();
    await second.init();
    second.setForeground(true);
    await second.idle();
    expect(second.store.getHydration()).toBe("error");
    expect(t.fake.calls.slice(before).filter((c) => /^(cancel|dismiss)/.test(c))).toEqual([]);
    expect([...t.fake.presented.keys()]).toEqual(["mission:i1"]);
  });

  it("premier plan ⇒ la permission est relue (le joueur a pu la changer dans les réglages)", async () => {
    const t = setup();
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.runtime.notifications.getPermission().status).toBe("denied"); // Android : jamais demandée
    expect(t.runtime.getNotificationPermission().status).toBe("undetermined");
    let changes = 0;
    t.runtime.notifications.subscribe(() => {
      changes += 1;
    });
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    t.runtime.setForeground(true);
    await t.runtime.idle();
    expect(t.runtime.notifications.getPermission().status).toBe("granted");
    expect(changes).toBe(1);
    expect(t.fake.count("requestPermissions")).toBe(0);
  });

  it("horloge reculée pendant l'absence : heures de fin recalées, notification reprogrammée sous le même identifiant", async () => {
    const t = setup();
    await t.runtime.init();
    t.runtime.launchMission("c_objet", "h_a", null);
    await t.runtime.idle();
    t.runtime.setForeground(false);
    t.clock.now = T0 - 86_400_000;
    t.runtime.setForeground(true);
    await t.runtime.idle();
    const [instance] = t.runtime.store.getState().missions;
    expect(instance.endTime).toBe(t.clock.now + 30_000);
    expect(t.fake.scheduled.size).toBe(1);
    expect(t.fake.scheduled.get("mission:i1")?.trigger.date).toBe(t.clock.now + 31_000);
  });

  it("application au premier plan à l'heure dite : pas de bannière système (le toast interne la remplace)", async () => {
    const t = setup();
    await t.runtime.init();
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    t.runtime.launchMission("c_simple", "h_a", null);
    await t.runtime.idle();
    t.elapse(11);
    await t.fake.deliverDue();
    expect(t.fake.deliveries).toEqual([
      {
        identifier: "mission:i1",
        shown: false,
        behavior: { shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false },
      },
    ]);
    expect(t.fake.presented.size).toBe(0);
  });
});

describe("battement : les missions se terminent à l'heure, même sans écran de décompte", () => {
  it("aucune mission en cours et aucun abonné : aucun minuteur", async () => {
    const t = setup();
    await t.runtime.init();
    expect(t.timers.size).toBe(0);
    expect(t.runtime.ticker.subscriberCount()).toBe(0);
  });

  it("mission en cours : le battement tourne, la mission devient prête à l'heure, puis le battement s'arrête", async () => {
    const t = setup();
    await t.runtime.init();
    const events: GameEvent[] = [];
    t.runtime.store.onEvent((e) => events.push(e));
    t.runtime.launchMission("c_simple", "h_a", null);
    expect(t.timers.size).toBe(1);
    t.elapse(9);
    expect(t.runtime.store.getState().missions[0].status).toBe("in_progress");
    t.elapse(1);
    expect(t.runtime.store.getState().missions[0].status).toBe("ready");
    expect(events.map((e) => e.type)).toEqual(["launched", "ready"]);
    expect(t.timers.size).toBe(0); // plus rien en cours : plus de minuteur
  });

  it("un écran abonné (useNow) partage le même minuteur et reçoit l'heure du battement", async () => {
    const t = setup();
    await t.runtime.init();
    t.runtime.launchMission("c_simple", "h_a", null);
    const seen: number[] = [];
    const off = t.runtime.ticker.subscribe(() => seen.push(t.runtime.ticker.getNow()));
    expect(t.timers.size).toBe(1);
    t.elapse(2);
    expect(seen).toEqual([T0 + 1000, T0 + 2000]);
    off();
    expect(t.timers.size).toBe(1); // la mission en cours garde le battement en vie
  });

  it("mission en cours relue au chargement : le battement reprend", async () => {
    const t = setup();
    await t.runtime.init();
    t.runtime.launchMission("c_objet", "h_a", null);
    await t.runtime.store.flush();
    const reopened = t.boot();
    expect(t.timers.size).toBe(0);
    await reopened.init();
    expect(t.timers.size).toBe(1);
  });
});

describe("démarrage, erreurs de lecture, remise à zéro", () => {
  it("init est idempotent : une seule lecture, un seul canal, un seul gestionnaire", async () => {
    const t = setup();
    const a = t.runtime.init();
    const b = t.runtime.init();
    expect(a).toBe(b);
    await a;
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.fake.handlerSetCount()).toBe(1);
    expect(t.fake.count("channel")).toBe(1);
    expect(t.runtime.store.getHydration()).toBe("ready");
    expect(t.runtime.prefs.isLoaded()).toBe(true);
  });

  it("avant la fin du chargement, les actions ne font rien et rien n'est programmé", async () => {
    const t = setup();
    expect(t.runtime.launchMission("c_simple", "h_a", null)).toEqual({ ok: false, error: "locked", notHydrated: true });
    expect(t.runtime.collectMission("i1")).toBeNull();
    await t.runtime.idle();
    expect(t.fake.calls).toEqual([]);
    expect(t.data.size).toBe(0);
  });

  it("lecture impossible : init ne rejette pas, hydratation « error » ; retryLoad répare", async () => {
    const t = setup();
    t.control.failRead = true;
    await expect(t.runtime.init()).resolves.toBeUndefined();
    expect(t.runtime.store.getHydration()).toBe("error");
    await expect(t.runtime.retryLoad()).resolves.toBeNull();
    t.control.failRead = false;
    await expect(t.runtime.retryLoad()).resolves.toMatchObject({ origin: "new" });
    expect(t.runtime.store.getHydration()).toBe("ready");
    expect(t.runtime.launchMission("c_simple", "h_a", null).ok).toBe(true);
    await t.runtime.idle();
    expect(t.fake.scheduled.size).toBe(1);
  });

  it("resetGame : partie neuve, notifications annulées et retirées, préférences remises à zéro sauf la demande de permission et les illustrations", async () => {
    const t = setup({ team: true });
    await t.runtime.init();
    t.fake.control.answer = "granted";
    t.runtime.launchMission("c_simple", "h_a", null);
    t.runtime.launchMission("c_objet", "h_b", null);
    t.runtime.prefs.markChronicleSeen("lieu_depart");
    t.runtime.prefs.update({ notifBannerDismissed: true });
    t.runtime.prefs.setArtPick(heroKey("h_a"), "encre");
    const { art } = t.runtime.prefs.get();
    expect(art).not.toEqual(DEFAULT_PREFS.art);
    await t.runtime.idle();
    t.app.foreground = false;
    t.runtime.setForeground(false);
    t.clock.now = T0 + 12_000;
    await t.fake.deliverDue(); // i1 dans le volet, i2 encore programmée
    t.app.foreground = true;
    t.runtime.setForeground(true);
    await t.runtime.idle();
    expect([t.fake.presented.size, t.fake.scheduled.size]).toEqual([1, 1]);

    await t.runtime.resetGame();
    await t.runtime.idle();
    expect(t.runtime.store.getState().missions).toEqual([]);
    expect([t.fake.presented.size, t.fake.scheduled.size]).toEqual([0, 0]);
    expect(t.savedPrefs()).toEqual({ ...DEFAULT_PREFS, notifPermissionAsked: true, art });
    expect(t.timers.size).toBe(0);
  });

  it("sauvegarde illisible : la partie neuve automatique remet aussi les chroniques « lues » à zéro", async () => {
    // L'ancienne partie avait lu deux fiches ; sa sauvegarde est devenue illisible, pas ses préférences.
    const t = setup();
    t.data.set(SAVE_KEY, "{pas du json");
    t.data.set(PREFS_KEY, JSON.stringify({ seenChronicleIds: ["lieu_depart", "lieu_cache"], notifPermissionAsked: true, notifBannerDismissed: true }));
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.runtime.store.getLastLoad()?.origin).toBe("corrupt");
    // Comme après « Réinitialiser la partie » : tout repart de zéro, sauf la mémoire de la demande de permission.
    expect(t.savedPrefs()).toEqual({ ...DEFAULT_PREFS, notifPermissionAsked: true });
    const seen = () => t.runtime.prefs.get().seenChronicleIds;
    const rows = () => chronicleList(FIXTURE, t.runtime.store.getState(), seen()).groups[0].rows;
    expect(rows()[0]).toMatchObject({ id: "lieu_depart", isNew: true });
    expect(tabBadges(FIXTURE, t.runtime.store.getState(), seen()).story).toEqual({ dot: true, label: "du nouveau à lire" });

    // Première étape rejouée sur cette partie neuve : la fiche annoncée au Résultat porte bien « Nouveau ».
    const launched = t.runtime.launchMission("h1", "h_a", null);
    if (!launched.ok) throw new Error(launched.error);
    t.clock.now = launched.instance.endTime;
    t.runtime.store.tick();
    const result = t.runtime.collectMission(launched.instance.id)!;
    await t.runtime.idle();
    expect(unlockLines(FIXTURE, result.unlocked).map((line) => line.text)).toContain("Nouvelle chronique\u00A0: Lieu caché");
    expect(rows().map((row) => [row.id, row.isNew])).toEqual([["lieu_depart", true], ["lieu_cache", true]]);
  });

  it("partie d'un format précédent, non reprise : la première partie v4 remet aussi les préférences de partie à zéro", async () => {
    const t = setup();
    t.data.set("lmd_save_v3", "{}");
    t.data.set(PREFS_KEY, JSON.stringify({ seenChronicleIds: ["lieu_depart"], notifPermissionAsked: true, notifBannerDismissed: true, sound: false }));
    await t.runtime.init();
    await t.runtime.idle();
    expect(t.runtime.store.getLastLoad()?.origin).toBe("new");
    expect(t.savedPrefs()).toMatchObject({ seenChronicleIds: [], notifPermissionAsked: true, notifBannerDismissed: false, sound: false });
    expect(t.data.get("lmd_save_v3")).toBe("{}");
  });

  it("sauvegarde lisible : les chroniques lues le restent au redémarrage (aucune remise à zéro des préférences)", async () => {
    const t = setup({ content: realContent });
    await t.runtime.init();
    t.runtime.prefs.markChronicleSeen("chr_pays_de_pierre");
    t.runtime.prefs.update({ notifBannerDismissed: true });
    t.runtime.launchMission("bandits_ravin", "pierre", "nuit"); // une sauvegarde v4 existe désormais
    await t.runtime.store.flush();
    await t.runtime.idle();
    const again = t.boot();
    await again.init();
    await again.idle();
    expect(again.store.getLastLoad()?.origin).toBe("v4");
    expect(again.prefs.get()).toMatchObject({ seenChronicleIds: ["chr_pays_de_pierre"], notifBannerDismissed: true });
    expect(t.savedPrefs()).toMatchObject({ seenChronicleIds: ["chr_pays_de_pierre"], notifBannerDismissed: true });
  });

  it("après une remise à zéro, la première mission (même identifiant i1, même heure de fin) a SA notification", async () => {
    const t = setup({ granted: true, team: true });
    await t.runtime.init();
    t.runtime.launchMission("c_objet", "h_b", null); // i1, fin à T0 + 30 s
    await t.runtime.idle();
    t.elapse(20);
    // Le joueur relance une mission à l'instant même où la partie neuve existe, avant toute tâche de fond.
    let relaunched: unknown = null;
    t.runtime.store.onEvent((event) => {
      if (event.type === "reset") relaunched = t.runtime.launchMission("c_simple", "h_a", null); // i1, fin à T0 + 30 s
    });
    await t.runtime.resetGame();
    expect(relaunched).toMatchObject({ ok: true, instance: { id: "i1", endTime: T0 + 30_000 } });
    await t.runtime.idle();
    expect(t.fake.scheduled.size).toBe(1);
    expect(t.fake.scheduled.get("mission:i1")?.trigger.date).toBe(T0 + 31_000);
    expect(t.fake.scheduled.get("mission:i1")?.content.body).toBe(
      "Héros A est de retour\u00A0: «\u00A0Contrat simple\u00A0»."
    );
  });

  it("appui sur une notification : l'application est prévenue (elle ouvre l'Accueil)", async () => {
    const t = setup();
    await t.runtime.init();
    const taps: string[] = [];
    t.runtime.notifications.onTap((id) => taps.push(id));
    t.fake.tap("mission:i1");
    expect(taps).toEqual(["i1"]);
  });
});

describe("potion, vétéran, serment : le câblage", () => {
  it("les trois actions passent au store, sans demander de permission ni rien programmer", async () => {
    const t = setup({ content: SAGA });
    expect(t.runtime.drinkPotion("h_a", "po_petite")).toEqual({ ok: false, error: "not_hydrated" });
    expect(t.runtime.promoteTroop("t1")).toEqual({ ok: false, error: "not_hydrated" });
    expect(t.runtime.swearOath("s_un", "o_roc")).toEqual({ ok: false, error: "not_hydrated" });
    const team = swornTeam([], SAGA);
    const state: GameState = {
      ...team,
      consumables: { po_petite: 1 },
      heroes: { ...team.heroes, h_a: { ...team.heroes.h_a, hp: 2, hpAt: T0 } },
      troops: [{ id: "t1", typeId: "tr_a", count: 4, level: 3, xp: 0 }],
      nextTroopSeq: 2,
    };
    t.data.set(SAVE_KEY, serializeSave(state, T0));
    await t.runtime.init();
    expect(t.runtime.drinkPotion("h_a", "po_petite").ok).toBe(true);
    expect(t.runtime.promoteTroop("t1")).toMatchObject({ ok: true, heroId: "v_a1" });
    expect(t.runtime.swearOath("s_un", "o_roc").ok).toBe(true);
    await t.runtime.store.flush();
    await t.runtime.idle();
    expect(t.savedState().state).toEqual(t.runtime.store.getState());
    expect(t.fake.scheduled.size).toBe(0);
    expect(t.fake.count("requestPermissions")).toBe(0);
    expect(t.warnings).toEqual([]);
  });
});

describe("réglages de développement", () => {
  it("fastMissions : les missions lancées ensuite durent dix fois moins, notification comprise ; retrouvé au redémarrage", async () => {
    const t = setup({ granted: true, team: true });
    await t.runtime.init();
    const slow = t.runtime.launchMission("c_objet", "h_a", null); // 30 s
    t.runtime.prefs.update({ fastMissions: true });
    const quick = t.runtime.launchMission("c_objet", "h_b", null);
    if (!slow.ok || !quick.ok) throw new Error("lancement refusé");
    expect(slow.instance.endTime).toBe(T0 + 30_000);
    expect(quick.instance.endTime).toBe(T0 + 30_000 * FAST_MISSIONS_SCALE);
    await t.runtime.idle();
    expect(t.fake.scheduled.get("mission:i2")?.trigger.date).toBe(T0 + 4000);
    t.elapse(3);
    expect(t.runtime.collectMission("i2")).toMatchObject({ success: true, xpGained: 30, goldGained: 10 });
    expect(t.runtime.collectMission("i1")).toBeNull();
    await t.runtime.store.flush();
    await t.runtime.idle();

    const again = t.boot();
    await again.init();
    expect(again.store.getLastLoad()).toMatchObject({ origin: "v4", repairs: [] });
    expect(again.prefs.get().fastMissions).toBe(true);
    const third = again.launchMission("c_simple", "h_c", null);
    if (!third.ok) throw new Error(third.error);
    expect(third.instance.endTime - third.instance.startTime).toBe(1000);
    again.prefs.update({ fastMissions: false });
    const normal = again.launchMission("c_simple", "h_b", null);
    if (!normal.ok) throw new Error(normal.error);
    expect(normal.instance.endTime - normal.instance.startTime).toBe(10_000);
  });

  it("cheatMax puis redémarrage : la partie trichée est relue telle quelle ; la remise à zéro l'efface", async () => {
    const t = setup();
    await t.runtime.init();
    expect(t.runtime.launchMission("c_objet", "h_a", null).ok).toBe(true);
    expect(t.runtime.cheatMax()).toBe(true);
    await t.runtime.store.flush();
    await t.runtime.idle();
    const again = t.boot();
    await again.init();
    expect(again.store.getLastLoad()).toMatchObject({ origin: "v4", repairs: [] });
    expect(again.store.getState()).toEqual(t.runtime.store.getState());
    expect(again.launchMission("h4", "h_a", null)).toEqual({ ok: false, error: "hero_busy" }); // sa mission court toujours
    await again.resetGame();
    expect(again.store.getState().flags).toEqual({});
    expect(needsStart(again.store.getState())).toBe(true);
    expect(again.chooseStart("h_a")).toBe(true);
  });
});
