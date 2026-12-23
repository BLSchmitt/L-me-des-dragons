// Tests du synchroniseur de notifications avec un FAUX expo-notifications écrit à la main (objet injecté).
// Aucun import de React Native ni d'expo-* ; l'état du jeu est produit par le vrai moteur sur le contenu d'essai.
import { FIXTURE } from "../game/__fixtures__/content";
import { collectMission, newGame, notificationFireAt, startMission, tickMissions } from "../game/engine";
import { GameState, MissionInstance } from "../game/types";
import { createFakeExpoNotifications } from "./__fixtures__/fakeExpoNotifications";
import {
  MISSIONS_CHANNEL_ID,
  PERMISSION_NOT_ASKED,
  PERMISSION_UNKNOWN,
  createMissionNotifications,
  effectivePermission,
} from "./missionNotifications";

const T0 = 1_800_000_000_000;

function setup() {
  const clock = { now: T0 };
  const app = { foreground: true };
  const game: { state: GameState } = { state: newGame(FIXTURE) };
  const fake = createFakeExpoNotifications({ now: () => clock.now, isForeground: () => app.foreground });
  const warnings: string[] = [];
  const make = () =>
    createMissionNotifications({
      api: fake.api,
      content: FIXTURE,
      getState: () => game.state,
      now: () => clock.now,
      isForeground: () => app.foreground,
      warn: (message) => warnings.push(message),
    });
  const launch = (missionId: string, heroId: string): MissionInstance => {
    const started = startMission(FIXTURE, game.state, missionId, heroId, null, clock.now, () => 0);
    if (!started.ok) throw new Error(started.error);
    game.state = started.state;
    return started.instance;
  };
  const finish = (instanceId: string) => {
    game.state = tickMissions(game.state, clock.now);
    game.state = collectMission(FIXTURE, game.state, instanceId, clock.now).state;
  };
  return { clock, app, game, fake, warnings, make, launch, finish, notifications: make() };
}

describe("démarrage : gestionnaire, canal, aucune permission demandée", () => {
  it("init pose le gestionnaire et crée le canal « missions », une seule fois, sans rien demander", async () => {
    const t = setup();
    t.notifications.init();
    t.notifications.init();
    await t.notifications.idle();
    expect(t.fake.handlerSetCount()).toBe(1);
    expect(t.fake.count("channel")).toBe(1);
    expect(t.fake.channels.get(MISSIONS_CHANNEL_ID)).toEqual({
      name: "Missions",
      importance: 6,
      description: "Retour de tes héros",
    });
    expect(t.fake.count("requestPermissions")).toBe(0);
    expect(t.fake.count("getPermissions")).toBe(0);
  });

  it("le canal est créé même si la permission est refusée d'avance (création sans condition)", async () => {
    const t = setup();
    t.fake.control.permission = { granted: false, canAskAgain: false, status: "denied" };
    t.notifications.init();
    await t.notifications.idle();
    expect(t.fake.channels.has(MISSIONS_CHANNEL_ID)).toBe(true);
  });

  it("SDK 58 — au premier plan : ni bannière ni entrée dans le volet ; en arrière-plan : affichée", async () => {
    const t = setup();
    t.notifications.init();
    t.app.foreground = true;
    expect(await t.fake.askHandler()).toEqual({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    });
    t.app.foreground = false;
    expect(await t.fake.askHandler()).toEqual({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    });
  });

  it("une erreur à la pose du gestionnaire ou à la création du canal est avalée et signalée", async () => {
    const t = setup();
    t.fake.control.fail = (call) => call.startsWith("channel");
    t.fake.api.setNotificationHandler = () => {
      throw new Error("module natif absent");
    };
    expect(() => t.notifications.init()).not.toThrow();
    await t.notifications.idle();
    expect(t.warnings).toEqual(["Notifications : gestionnaire de premier plan", "Notifications : création du canal"]);
    // La suite fonctionne quand même.
    const i = t.launch("c_simple", "h_a");
    await expect(t.notifications.sync()).resolves.toBeUndefined();
    expect(t.fake.scheduled.has(`mission:${i.id}`)).toBe(true);
  });
});

describe("synchronisation : une notification par instance en cours", () => {
  it("programme la notification à l'heure de fin arrondie à la seconde supérieure, plus une seconde", async () => {
    const t = setup();
    t.clock.now = T0 + 250;
    const i = t.launch("c_simple", "h_a"); // 10 s : fin à T0 + 10 250
    await t.notifications.sync();
    expect(i.endTime).toBe(T0 + 10_250);
    expect([...t.fake.scheduled.values()]).toEqual([
      {
        identifier: "mission:i1",
        content: {
          title: "Mission terminée",
          body: "Héros A est de retour\u00A0: «\u00A0Contrat simple\u00A0».",
          data: { instanceId: "i1" },
        },
        trigger: { type: "date", date: T0 + 12_000, channelId: "missions" },
      },
    ]);
    expect(T0 + 12_000).toBe(notificationFireAt(i.endTime));
  });

  it("le canal est créé avant la première programmation, même sans init", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    await t.notifications.sync();
    expect(t.fake.calls.indexOf("channel missions")).toBeGreaterThanOrEqual(0);
    expect(t.fake.calls.indexOf("channel missions")).toBeLessThan(t.fake.calls.indexOf("schedule mission:i1"));
  });

  it("jamais en double : dix synchronisations de suite ne programment qu'une fois", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    for (let n = 0; n < 10; n += 1) void t.notifications.sync();
    await t.notifications.idle();
    await t.notifications.sync();
    await t.notifications.sync();
    expect(t.fake.count("schedule")).toBe(1);
    expect(t.fake.scheduled.size).toBe(1);
  });

  it("l'état est lu au moment d'exécuter, pas au moment de demander (pas de photographie périmée)", async () => {
    const t = setup();
    const pending = t.notifications.sync(); // demandée AVANT le lancement
    t.launch("c_simple", "h_a");
    await pending;
    expect(t.fake.scheduled.has("mission:i1")).toBe(true);
  });

  it("deux héros, deux instances : deux notifications distinctes", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.launch("c_objet", "h_b");
    await t.notifications.sync();
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i1", "mission:i2"]);
    expect(t.fake.scheduled.get("mission:i2")?.trigger.date).toBe(T0 + 31_000);
    expect(t.fake.scheduled.get("mission:i2")?.content.body).toBe(
      "Héros B est de retour\u00A0: «\u00A0Contrat à objet\u00A0»."
    );
  });

  it("annulée ET retirée du volet à la collecte", async () => {
    const t = setup();
    const i = t.launch("c_simple", "h_a");
    await t.notifications.sync();
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    t.app.foreground = false;
    t.clock.now = T0 + 60_000;
    await t.fake.deliverDue(); // application en arrière-plan : la notification est dans le volet
    expect(t.fake.presented.has("mission:i1")).toBe(true);
    t.app.foreground = true;
    t.finish(i.id);
    await t.notifications.sync();
    expect(t.fake.presented.size).toBe(0);
    expect(t.fake.scheduled.size).toBe(0);
    expect(t.fake.calls.slice(-2)).toEqual(["cancel mission:i1", "dismiss mission:i1"]);
    // Idempotent : plus rien à faire ensuite.
    const before = t.fake.calls.length;
    await t.notifications.sync();
    expect(t.fake.calls.length).toBe(before);
  });

  it("instance prête non récupérée : on n'y touche pas", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    await t.notifications.sync();
    t.clock.now = T0 + 10_000;
    t.game.state = tickMissions(t.game.state, t.clock.now);
    expect(t.game.state.missions[0].status).toBe("ready");
    const before = t.fake.calls.length;
    await t.notifications.sync();
    await t.notifications.sync({ full: true });
    expect(t.fake.calls.length).toBe(before);
    expect(t.fake.scheduled.has("mission:i1")).toBe(true);
  });

  it("fin dans moins d'une seconde : rien n'est programmé (le jeu est ouvert)", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.clock.now = T0 + 9_500;
    await t.notifications.sync();
    expect(t.fake.count("schedule")).toBe(0);
  });

  it("replanification complète : même identifiant, donc remplacée et jamais doublée", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.launch("c_objet", "h_b");
    await t.notifications.sync();
    await t.notifications.sync({ full: true });
    expect(t.fake.count("schedule")).toBe(4);
    expect(t.fake.scheduled.size).toBe(2);
    await t.notifications.sync(); // une passe ordinaire ensuite ne refait rien
    expect(t.fake.count("schedule")).toBe(4);
  });

  it("heure de fin recalée : reprogrammée sous le même identifiant, à la nouvelle heure", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    await t.notifications.sync();
    t.game.state = {
      ...t.game.state,
      missions: t.game.state.missions.map((m) => ({ ...m, startTime: m.startTime - 5_000, endTime: m.endTime - 5_000 })),
    };
    await t.notifications.sync();
    expect(t.fake.count("schedule mission:i1")).toBe(2);
    expect(t.fake.scheduled.size).toBe(1);
    expect(t.fake.scheduled.get("mission:i1")?.trigger.date).toBe(T0 + 6_000);
  });
});

describe("reprise après un redémarrage de l'application", () => {
  it("replanifiée après chargement : une seule notification, à la même heure", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    await t.notifications.sync();
    const restarted = t.make(); // nouveau processus : plus aucune mémoire de ce qui est programmé
    await restarted.sync({ full: true });
    expect(t.fake.count("schedule mission:i1")).toBe(2);
    expect(t.fake.scheduled.size).toBe(1);
    expect(t.fake.scheduled.get("mission:i1")?.trigger.date).toBe(T0 + 11_000);
    await restarted.sync();
    expect(t.fake.count("schedule mission:i1")).toBe(2);
  });

  it("notification partie pendant que l'application était fermée : retirée du volet à la collecte", async () => {
    const t = setup();
    const i = t.launch("c_simple", "h_a");
    await t.notifications.sync();
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    t.app.foreground = false;
    t.clock.now = T0 + 3_600_000;
    await t.fake.deliverDue();
    t.app.foreground = true;
    const restarted = t.make();
    t.game.state = tickMissions(t.game.state, t.clock.now);
    await restarted.sync({ full: true });
    expect(t.fake.presented.has("mission:i1")).toBe(true); // prête, pas encore récupérée : on la laisse
    t.finish(i.id);
    await restarted.sync();
    expect(t.fake.presented.size).toBe(0);
  });

  it("notification orpheline d'une session précédente : annulée ; identifiants étrangers : jamais touchés", async () => {
    const t = setup();
    const orphan = { content: { title: "x", body: "y", data: {} }, trigger: { type: "date" as const, date: T0 + 99_000, channelId: "missions" } };
    t.fake.scheduled.set("mission:i42", { identifier: "mission:i42", ...orphan });
    t.fake.scheduled.set("autre:1", { identifier: "autre:1", ...orphan });
    t.fake.presented.set("mission:i41", { identifier: "mission:i41", ...orphan });
    t.fake.presented.set("autre:2", { identifier: "autre:2", ...orphan });
    await t.notifications.sync();
    expect([...t.fake.scheduled.keys()]).toEqual(["autre:1"]);
    expect([...t.fake.presented.keys()]).toEqual(["autre:2"]);
    expect(t.fake.calls.filter((c) => c.includes("autre"))).toEqual([]);
  });
});

describe("file sérialisée et erreurs avalées", () => {
  it("jamais deux appels natifs de planification en même temps", async () => {
    const t = setup();
    t.notifications.init();
    t.launch("c_simple", "h_a");
    void t.notifications.sync();
    t.launch("c_objet", "h_b");
    void t.notifications.sync({ full: true });
    void t.notifications.cancelAll();
    void t.notifications.sync();
    await t.notifications.idle();
    expect(t.fake.control.maxInFlight).toBe(1);
    expect(t.fake.scheduled.size).toBe(2);
  });

  it("une programmation qui échoue ne rejette pas, est signalée, et est retentée à la synchronisation suivante", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.launch("c_objet", "h_b");
    t.fake.control.fail = (call) => call === "schedule mission:i1";
    await expect(t.notifications.sync()).resolves.toBeUndefined();
    expect(t.warnings).toEqual(["Notifications : programmation de mission:i1"]);
    expect([...t.fake.scheduled.keys()]).toEqual(["mission:i2"]); // l'échec de l'une n'empêche pas l'autre
    t.fake.control.fail = () => false;
    await t.notifications.sync();
    expect([...t.fake.scheduled.keys()].sort()).toEqual(["mission:i1", "mission:i2"]);
    expect(t.fake.count("schedule mission:i2")).toBe(1);
  });

  it("une annulation qui échoue est retentée ; un retrait qui échoue n'empêche pas l'annulation", async () => {
    const t = setup();
    const i = t.launch("c_simple", "h_a");
    await t.notifications.sync();
    t.clock.now = T0 + 10_000;
    t.finish(i.id);
    t.fake.control.fail = (call) => call.startsWith("cancel");
    await t.notifications.sync();
    expect(t.fake.scheduled.size).toBe(1);
    t.fake.control.fail = (call) => call.startsWith("dismiss");
    await t.notifications.sync();
    expect(t.fake.scheduled.size).toBe(0);
    expect(t.warnings).toEqual(["Notifications : annulation de mission:i1", "Notifications : retrait de mission:i1"]);
  });

  it("le relevé initial qui échoue n'empêche pas de programmer, et sera refait", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.fake.control.fail = (call) => call === "listScheduled";
    await t.notifications.sync();
    expect(t.fake.scheduled.has("mission:i1")).toBe(true);
    t.fake.control.fail = () => false;
    await t.notifications.sync();
    expect(t.fake.count("listScheduled")).toBe(2);
    await t.notifications.sync();
    expect(t.fake.count("listScheduled")).toBe(2); // relevé une seule fois une fois réussi
  });

  it("un pont natif qui ne répond jamais ne fait rien rejeter", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.fake.control.hang = (call) => call.startsWith("schedule");
    let settled = false;
    void t.notifications.sync().then(() => {
      settled = true;
    });
    await new Promise<void>((resolve) => setImmediate(() => resolve()));
    expect(settled).toBe(false);
    expect(t.warnings).toEqual([]);
  });
});

describe("annulation générale (remise à zéro de la partie)", () => {
  it("annule les notifications programmées et retire celles du volet", async () => {
    const t = setup();
    t.launch("c_simple", "h_a");
    t.launch("c_objet", "h_b");
    await t.notifications.sync();
    t.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    t.app.foreground = false;
    t.clock.now = T0 + 12_000;
    await t.fake.deliverDue(); // i1 est partie, i2 est encore programmée
    t.app.foreground = true;
    expect(t.fake.presented.size).toBe(1);
    expect(t.fake.scheduled.size).toBe(1);
    t.game.state = newGame(FIXTURE);
    await t.notifications.cancelAll();
    expect(t.fake.presented.size).toBe(0);
    expect(t.fake.scheduled.size).toBe(0);
  });

  it("identifiant réutilisé par la partie suivante : la nouvelle mission a SA notification", async () => {
    const t = setup();
    t.launch("c_objet", "h_b"); // i1, 30 s : fin à T0 + 30 000
    await t.notifications.sync();
    t.clock.now = T0 + 20_000;
    t.game.state = newGame(FIXTURE);
    void t.notifications.cancelAll();
    t.launch("c_simple", "h_a"); // de nouveau i1, 10 s : même heure de fin que l'ancienne
    await t.notifications.sync();
    expect(t.fake.scheduled.size).toBe(1);
    expect(t.fake.scheduled.get("mission:i1")?.trigger.date).toBe(T0 + 31_000);
    expect(t.fake.scheduled.get("mission:i1")?.content.body).toBe(
      "Héros A est de retour\u00A0: «\u00A0Contrat simple\u00A0»."
    );
  });

  it("une synchronisation déjà en file ne passe pas pour celle d'après l'annulation", async () => {
    const t = setup();
    t.launch("c_objet", "h_b"); // ancienne partie : i1
    await t.notifications.sync();
    void t.notifications.sync(); // en file, pas encore commencée
    t.game.state = newGame(FIXTURE);
    void t.notifications.cancelAll();
    t.launch("c_simple", "h_a"); // nouvelle partie : i1 de nouveau
    void t.notifications.sync(); // doit s'exécuter APRÈS l'annulation, pas se fondre dans la première
    await t.notifications.idle();
    expect(t.fake.scheduled.get("mission:i1")?.content.body).toBe(
      "Héros A est de retour\u00A0: «\u00A0Contrat simple\u00A0»."
    );
    expect(t.fake.calls.lastIndexOf("schedule mission:i1")).toBeGreaterThan(t.fake.calls.lastIndexOf("cancel mission:i1"));
  });
});

describe("permission", () => {
  it("inconnue tant qu'elle n'a pas été lue ; la lecture ne demande rien", async () => {
    const t = setup();
    expect(t.notifications.getPermission()).toBe(PERMISSION_UNKNOWN);
    let changes = 0;
    t.notifications.subscribe(() => {
      changes += 1;
    });
    // Android 13 et plus, installation neuve : le système dit « denied » + canAskAgain (jamais « undetermined »).
    expect(await t.notifications.refreshPermission()).toEqual({ status: "denied", canAskAgain: true });
    await t.notifications.refreshPermission();
    expect(changes).toBe(1); // même état : même référence, aucun rendu
    expect(t.notifications.getPermission()).toBe(t.notifications.getPermission());
    expect(t.fake.count("requestPermissions")).toBe(0);
  });

  it("ensurePermission crée le canal AVANT de demander, et rend la réponse du joueur", async () => {
    const t = setup();
    t.fake.control.answer = "granted";
    expect(await t.notifications.ensurePermission()).toEqual({ status: "granted", canAskAgain: true });
    const order = t.fake.calls.filter((c) => c === "channel missions" || c === "requestPermissions");
    expect(order).toEqual(["channel missions", "requestPermissions"]);
    // Déjà accordée : aucune nouvelle demande.
    await t.notifications.ensurePermission();
    expect(t.fake.count("requestPermissions")).toBe(1);
  });

  it("refus : état « denied », et plus aucune fenêtre système ensuite", async () => {
    const t = setup();
    t.fake.control.answer = "denied";
    expect(await t.notifications.ensurePermission()).toEqual({ status: "denied", canAskAgain: false });
    await t.notifications.ensurePermission();
    expect(t.fake.count("requestPermissions")).toBe(1);
  });

  it("premier refus (le système peut encore demander) : une nouvelle demande explicite rouvre la fenêtre", async () => {
    const t = setup();
    t.fake.control.answer = "denied";
    t.fake.control.canAskAgainAfterDenial = true;
    expect(await t.notifications.ensurePermission()).toEqual({ status: "denied", canAskAgain: true });
    t.fake.control.answer = "granted";
    expect(await t.notifications.ensurePermission()).toEqual({ status: "granted", canAskAgain: true });
    expect(t.fake.count("requestPermissions")).toBe(2);
  });

  it("deux demandes simultanées n'ouvrent qu'une fenêtre", async () => {
    const t = setup();
    const [a, b] = await Promise.all([t.notifications.ensurePermission(), t.notifications.ensurePermission()]);
    expect(a).toEqual(b);
    expect(t.fake.count("requestPermissions")).toBe(1);
  });

  it("une erreur native ne rejette pas", async () => {
    const t = setup();
    t.fake.control.fail = (call) => call === "getPermissions" || call === "requestPermissions";
    await expect(t.notifications.refreshPermission()).resolves.toEqual(PERMISSION_UNKNOWN);
    await expect(t.notifications.ensurePermission()).resolves.toEqual(PERMISSION_UNKNOWN);
    expect(t.warnings).toContain("Notifications : demande de permission");
  });

  it("sans permission, la notification est tout de même programmée (elle s'affichera si la permission arrive)", async () => {
    const t = setup();
    t.fake.control.permission = { granted: false, canAskAgain: false, status: "denied" };
    t.launch("c_simple", "h_a");
    await t.notifications.sync();
    expect(t.fake.scheduled.has("mission:i1")).toBe(true);
  });
});

describe("appui sur une notification", () => {
  it("prévient l'application avec l'identifiant de l'instance", () => {
    const t = setup();
    const taps: string[] = [];
    const off = t.notifications.onTap((id) => taps.push(id));
    t.fake.tap("mission:i7");
    expect(taps).toEqual(["i7"]);
    t.fake.tap("autre:1"); // pas une notification de mission
    expect(taps).toEqual(["i7"]);
    off();
    t.clock.now += 1000;
    t.fake.tap("mission:i8");
    expect(taps).toEqual(["i7"]);
    expect(t.fake.count("addResponseListener")).toBe(1);
  });

  it("démarrage à froid : l'appui qui a ouvert l'application est traité une seule fois", () => {
    const t = setup();
    t.fake.tap("mission:i3", { listening: false });
    const taps: string[] = [];
    t.notifications.onTap((id) => taps.push(id));
    expect(taps).toEqual(["i3"]);
    expect(t.fake.api.getLastNotificationResponse()).toBeNull();
    t.notifications.onTap((id) => taps.push(`bis ${id}`)); // second abonné : rien n'est rejoué
    expect(taps).toEqual(["i3"]);
  });

  it("démarrage à froid : même si le système rejoue AUSSI l'appui à l'écouteur, il n'est traité qu'une fois", () => {
    const t = setup();
    t.fake.control.replayLastResponseToNewListener = true;
    t.fake.tap("mission:i3", { listening: false });
    const taps: string[] = [];
    t.notifications.onTap((id) => taps.push(id));
    expect(taps).toEqual(["i3"]);
    t.clock.now += 5_000;
    t.fake.tap("mission:i4"); // un autre appui, plus tard : traité normalement
    expect(taps).toEqual(["i3", "i4"]);
  });

  it("un écouteur qui lève n'empêche pas les autres", () => {
    const t = setup();
    const taps: string[] = [];
    t.notifications.onTap(() => {
      throw new Error("écouteur défaillant");
    });
    t.notifications.onTap((id) => taps.push(id));
    expect(() => t.fake.tap("mission:i1")).not.toThrow();
    expect(taps).toEqual(["i1"]);
  });
});

describe("askPermission et effectivePermission", () => {
  it("askPermission dit si la fenêtre système a réellement été ouverte", async () => {
    const t = setup();
    t.fake.control.answer = "denied";
    t.fake.control.canAskAgainAfterDenial = true;
    // Premier refus sur Android : « denied » avant, « denied » après ; seule `asked` dit qu'il y a eu une réponse.
    expect(await t.notifications.askPermission()).toEqual({ permission: { status: "denied", canAskAgain: true }, asked: true });
    t.fake.control.canAskAgainAfterDenial = false;
    expect(await t.notifications.askPermission()).toEqual({ permission: { status: "denied", canAskAgain: false }, asked: true });
    // Refus définitif : le système n'ouvre plus rien.
    expect(await t.notifications.askPermission()).toEqual({ permission: { status: "denied", canAskAgain: false }, asked: false });
    expect(t.fake.count("requestPermissions")).toBe(2);
  });

  it("askPermission : déjà accordée ⇒ aucune fenêtre ; échec natif ⇒ pas de réponse", async () => {
    const granted = setup();
    granted.fake.control.permission = { granted: true, canAskAgain: true, status: "granted" };
    expect(await granted.notifications.askPermission()).toEqual({ permission: { status: "granted", canAskAgain: true }, asked: false });
    expect(granted.fake.count("requestPermissions")).toBe(0);
    const broken = setup();
    broken.fake.control.fail = (call) => call === "requestPermissions";
    expect(await broken.notifications.askPermission()).toMatchObject({ asked: false });
  });

  it("effectivePermission : « denied » + canAskAgain avant toute demande du jeu = pas encore demandée", () => {
    const fresh = { status: "denied", canAskAgain: true } as const;
    expect(effectivePermission(fresh, false)).toBe(PERMISSION_NOT_ASKED);
    expect(PERMISSION_NOT_ASKED).toEqual({ status: "undetermined", canAskAgain: true });
    expect(effectivePermission(fresh, true)).toBe(fresh); // le joueur a répondu non : « désactivées »
    const final = { status: "denied", canAskAgain: false } as const;
    expect(effectivePermission(final, false)).toBe(final); // refus définitif : jamais maquillé
    const granted = { status: "granted", canAskAgain: true } as const;
    expect(effectivePermission(granted, false)).toBe(granted);
    expect(effectivePermission(PERMISSION_UNKNOWN, false)).toBe(PERMISSION_UNKNOWN);
  });
});
