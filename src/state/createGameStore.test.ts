// Tests PURS du store : stockage en mémoire, horloge et hasard injectés. Aucun import de React Native.
import { FIXTURE, newTeam } from "../game/__fixtures__/content";
import { SAGA, swornTeam } from "../game/__fixtures__/saga";
import {
  CHEAT_GOLD,
  checkInvariants,
  healingUntil,
  heroPath,
  needsStart,
  newGame,
  pendingEncounters,
  pendingOaths,
  planNotifications,
  serializeSave,
} from "../game/engine";
import { GameContent, GameState, StartError } from "../game/types";
import {
  CORRUPT_BACKUP_KEY,
  FAST_MISSIONS_SCALE,
  GameEvent,
  KeyValueStorage,
  PREFS_KEY,
  SAVE_KEY,
  createGameStore,
} from "./createGameStore";

const T0 = 1_800_000_000_000;

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  const log: string[] = [];
  const control = {
    failRead: false,
    failWrite: (_key: string): boolean => false,
    /** Si elle est posée, chaque lecture attend cette promesse (lecture lente du disque). */
    readGate: null as Promise<void> | null,
  };
  const storage: KeyValueStorage = {
    async getItem(key) {
      log.push(`get ${key}`);
      if (control.readGate) await control.readGate;
      if (control.failRead) throw new Error("lecture impossible");
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      log.push(`set ${key}`);
      if (control.failWrite(key)) throw new Error("écriture impossible");
      data.set(key, value);
    },
  };
  return { storage, data, log, control };
}

function setup(initial: Record<string, string> = {}, content: GameContent = FIXTURE, timeScale?: () => number) {
  const mem = memoryStorage(initial);
  const clock = { now: T0 };
  const chance = { value: 0 };
  const make = () => createGameStore({ content, storage: mem.storage, now: () => clock.now, rng: () => chance.value, timeScale });
  return { ...mem, clock, chance, make, store: make() };
}

/** Un téléphone dont la partie sauvegardée réunit déjà h_a, h_b et h_c. */
const setupTeam = () => setup({ [SAVE_KEY]: serializeSave(newTeam(), T0) });

const saved = (mem: { data: Map<string, string> }): { version: number; savedAt: number; state: GameState } => JSON.parse(mem.data.get(SAVE_KEY)!);

/** Laisse la file d'écriture se vider SANS appeler flush() (qui écrirait lui-même) : un tour de boucle d'événements. */
const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe("A1 — clés de stockage", () => {
  it("les trois clés sont celles de la décision", () => {
    expect(SAVE_KEY).toBe("lmd_save_v4");
    expect(CORRUPT_BACKUP_KEY).toBe("lmd_save_corrupt");
    expect(PREFS_KEY).toBe("lmd_prefs_v1");
  });

  it("le store ne sait que lire et écrire : il ne peut supprimer aucune clé", async () => {
    const { store, storage } = setup();
    expect(Object.keys(storage).sort()).toEqual(["getItem", "setItem"]);
    await store.load();
    await store.reset();
  });

  it("une partie d'avant (lmd_save_v1 à v3) n'est ni lue, ni écrite, ni supprimée, même après une remise à zéro", async () => {
    const old = {
      lmd_save_v3: JSON.stringify({ version: 3, savedAt: T0, state: { ...newTeam(), gold: 777 } }),
      lmd_save_v2: '{"version":2}',
      lmd_save_v1: "{oups",
    };
    const t = setup(old);
    expect(await t.store.load()).toMatchObject({ origin: "new", repairs: [] });
    expect(t.store.getState()).toEqual(newGame(FIXTURE)); // rien n'est repris
    t.store.launchMission("c_simple", "h_a", null);
    await t.store.flush();
    await t.store.reset();
    await t.make().load();
    expect([...new Set(t.log)].sort()).toEqual([`get ${SAVE_KEY}`, `set ${SAVE_KEY}`]); // aucune autre clé touchée
    for (const [key, value] of Object.entries(old)) expect(t.data.get(key)).toBe(value);
  });

  it("un fichier v3 rangé sous la clé v4 n'est pas relu : copie de secours, puis partie neuve", async () => {
    const raw = JSON.stringify({ version: 3, savedAt: T0, state: newTeam() });
    const t = setup({ [SAVE_KEY]: raw });
    expect((await t.store.load())?.origin).toBe("corrupt");
    await settle();
    expect(t.data.get(CORRUPT_BACKUP_KEY)).toBe(raw);
    expect(saved(t).state).toEqual(newGame(FIXTURE));
  });
});

describe("garde « sauvegarde chargée »", () => {
  it("avant la fin du chargement : toute action est refusée sans lever, et rien n'est écrit", async () => {
    const { store, log } = setup();
    expect(store.getHydration()).toBe("loading");
    expect(store.getLastLoad()).toBeNull();
    expect(store.launchMission("c_simple", "h_a", null)).toEqual({ ok: false, error: "locked", notHydrated: true });
    expect(store.declineMission("c_choix", "refus")).toBe(false);
    expect(store.collectMission("i1")).toBeNull();
    expect(store.equip("h_a", "arme_a")).toBe(false);
    expect(store.unequip("h_a", "weapon")).toBe(false);
    expect(store.tick()).toBe(T0);
    await store.flush();
    expect(log).toEqual([]);
    expect(store.getState()).toEqual(newGame(FIXTURE));
  });

  it("aucune sauvegarde : partie neuve, écrite sous la clé v4", async () => {
    const t = setup();
    const result = await t.store.load();
    await settle(); // pas de flush() : c'est le chargement lui-même qui doit écrire
    expect(t.log).toEqual([`get ${SAVE_KEY}`, `set ${SAVE_KEY}`]); // une seule écriture
    expect(result).toMatchObject({ origin: "new", repairs: [] });
    expect(t.store.getHydration()).toBe("ready");
    expect(t.store.getLastLoad()).toBe(result);
    expect([...t.data.keys()]).toEqual([SAVE_KEY]);
    expect(saved(t)).toEqual({ version: 4, savedAt: T0, state: newGame(FIXTURE) });
  });

  it("load() est idempotent : une seule lecture, la même promesse", async () => {
    const { store, log } = setup();
    const a = store.load();
    const b = store.load();
    expect(a).toBe(b);
    await a;
    await store.load();
    expect(log.filter((l) => l === `get ${SAVE_KEY}`)).toHaveLength(1);
  });

  it("échec de LECTURE : « error », aucune écriture (la sauvegarde existante n'est pas écrasée), nouvel essai possible", async () => {
    const existing = serializeSave({ ...newGame(FIXTURE), flags: { depart: "h_a", voie: "a" } }, T0 - 1000);
    const t = setup({ [SAVE_KEY]: existing });
    t.control.failRead = true;
    await expect(t.store.load()).resolves.toBeNull();
    expect(t.store.getHydration()).toBe("error");
    expect(t.store.launchMission("c_simple", "h_a", null)).toMatchObject({ ok: false, notHydrated: true });
    await t.store.flush();
    expect(t.log.some((l) => l.startsWith("set"))).toBe(false);
    expect(t.data.get(SAVE_KEY)).toBe(existing);

    t.control.failRead = false; // « Réessayer »
    const retry = await t.store.load();
    expect(retry?.origin).toBe("v4");
    expect(t.store.getHydration()).toBe("ready");
    expect(t.store.getState().flags).toEqual({ depart: "h_a", voie: "a" });
  });

  it("A1 — sauvegarde illisible : copiée sous lmd_save_corrupt AVANT toute réécriture, puis partie neuve", async () => {
    const t = setup({ [SAVE_KEY]: "{oups" });
    const result = await t.store.load();
    await settle(); // pas de flush() : la réécriture vient du chargement
    expect(t.log.filter((l) => l.startsWith("set"))).toEqual([`set ${CORRUPT_BACKUP_KEY}`, `set ${SAVE_KEY}`]);
    expect(result?.origin).toBe("corrupt");
    expect(t.store.getLastLoad()?.origin).toBe("corrupt");
    expect(t.data.get(CORRUPT_BACKUP_KEY)).toBe("{oups");
    expect(saved(t).state).toEqual(newGame(FIXTURE));
    const sets = t.log.filter((l) => l.startsWith("set"));
    expect(sets[0]).toBe(`set ${CORRUPT_BACKUP_KEY}`);
    expect(sets.indexOf(`set ${CORRUPT_BACKUP_KEY}`)).toBeLessThan(sets.indexOf(`set ${SAVE_KEY}`));
  });

  it("A1 — si la copie de secours échoue, rien n'est écrasé : « error », et on peut réessayer", async () => {
    const t = setup({ [SAVE_KEY]: "{oups" });
    t.control.failWrite = (key) => key === CORRUPT_BACKUP_KEY;
    await expect(t.store.load()).resolves.toBeNull();
    expect(t.store.getHydration()).toBe("error");
    expect(t.data.get(SAVE_KEY)).toBe("{oups");
    expect(t.log.filter((l) => l === `set ${SAVE_KEY}`)).toEqual([]);

    t.control.failWrite = () => false;
    expect((await t.store.load())?.origin).toBe("corrupt");
    await t.store.flush();
    expect(t.data.get(CORRUPT_BACKUP_KEY)).toBe("{oups");
    expect(t.store.getHydration()).toBe("ready");
  });

  it("une sauvegarde v4 saine n'est pas réécrite au chargement", async () => {
    const existing = serializeSave(newGame(FIXTURE), T0 - 5000);
    const t = setup({ [SAVE_KEY]: existing });
    expect((await t.store.load())?.origin).toBe("v4");
    await settle();
    expect(t.log).toEqual([`get ${SAVE_KEY}`]);
    expect(t.data.get(SAVE_KEY)).toBe(existing);
    expect(t.data.has(CORRUPT_BACKUP_KEY)).toBe(false);
  });

  /** Une v4 lisible écrite par une version plus riche du jeu : un objet, un compteur et une instance inconnus d'ici. */
  const richer = () => {
    const state = newGame(FIXTURE);
    return JSON.stringify({
      version: 4,
      savedAt: T0 - 1000,
      state: {
        ...state,
        gold: 900,
        inventory: { ...state.inventory, objet_futur: 1 },
        heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level: 3 } },
        stats: { contrat_futur: { successes: 3, failures: 0, declines: 0 } },
      },
    });
  };

  it("A1 — sauvegarde v4 lisible mais RÉPARÉE : le texte lu est recopié sous lmd_save_corrupt avant la réécriture", async () => {
    const raw = richer();
    const t = setup({ [SAVE_KEY]: raw });
    const result = await t.store.load();
    await settle();
    expect(result?.origin).toBe("v4");
    expect(result?.repairs).toEqual([
      "objet objet_futur retiré de l'inventaire (inconnu ou nombre invalide)",
      "compteur contrat_futur retiré",
    ]);
    expect(t.log.filter((l) => l.startsWith("set"))).toEqual([`set ${CORRUPT_BACKUP_KEY}`, `set ${SAVE_KEY}`]);
    expect(t.data.get(CORRUPT_BACKUP_KEY)).toBe(raw); // rien n'est perdu : l'original est récupérable, à l'octet près
    expect(saved(t).state).toMatchObject({ gold: 900, inventory: newGame(FIXTURE).inventory });
    expect(saved(t).state.heroes.h_a.level).toBe(3);
    expect(saved(t).state.stats).toEqual({});

    // au lancement suivant la sauvegarde est saine : ni copie ni réécriture
    t.log.length = 0;
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    await settle();
    expect(t.log).toEqual([`get ${SAVE_KEY}`]);
    expect(t.data.get(CORRUPT_BACKUP_KEY)).toBe(raw);
  });

  it("A1 — v4 réparée : si la copie de secours échoue, la sauvegarde lue n'est pas écrasée (« error », nouvel essai possible)", async () => {
    const raw = richer();
    const t = setup({ [SAVE_KEY]: raw });
    t.control.failWrite = (key) => key === CORRUPT_BACKUP_KEY;
    await expect(t.store.load()).resolves.toBeNull();
    await settle();
    expect(t.store.getHydration()).toBe("error");
    expect(t.data.get(SAVE_KEY)).toBe(raw);
    expect(t.log.filter((l) => l === `set ${SAVE_KEY}`)).toEqual([]);

    t.control.failWrite = () => false;
    expect((await t.store.load())?.origin).toBe("v4");
    await settle();
    expect(t.store.getHydration()).toBe("ready");
    expect(t.data.get(CORRUPT_BACKUP_KEY)).toBe(raw);
  });
});

describe("A6 — les actions ne lèvent jamais", () => {
  it("launchMission renvoie { ok: true, instance } et l'instance est déjà dans l'état", async () => {
    const { store } = setup();
    await store.load();
    const result = store.launchMission("c_choix", "h_a", "doux");
    expect(result).toEqual({
      ok: true,
      instance: { id: "i1", missionId: "c_choix", heroId: "h_a", heroIds: ["h_a"], troopIds: [], consumableIds: [], optionId: "doux", startTime: T0, endTime: T0 + 20_000, status: "in_progress", willSucceed: true },
    });
    expect(store.getState().missions).toEqual([result.ok ? result.instance : null]);
  });

  it.each<[string, string, string, string | null, StartError]>([
    ["mission inconnue", "fantome", "h_a", null, "unknown_mission"],
    ["héros inconnu", "c_simple", "personne", null, "unknown_hero"],
    ["mission verrouillée", "h2", "h_a", null, "locked"],
    ["héros non autorisé", "h1", "h_c", null, "wrong_hero"],
    ["choix obligatoire", "c_choix", "h_a", null, "choice_required"],
    ["option inconnue", "c_choix", "h_a", "zzz", "unknown_option"],
    ["option de refus", "c_choix", "h_a", "refus", "option_declines"],
  ])("lancement interdit (%s) : { ok: false, error }, état et disque inchangés", async (_name, missionId, heroId, optionId, error) => {
    const t = setupTeam();
    await t.store.load();
    await t.store.flush();
    const before = t.store.getState();
    const writes = t.log.length;
    let result: ReturnType<typeof t.store.launchMission> | undefined;
    expect(() => {
      result = t.store.launchMission(missionId, heroId, optionId);
    }).not.toThrow();
    expect(result).toEqual({ ok: false, error });
    expect(t.store.getState()).toBe(before);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(t.log.length).toBe(writes);
  });

  it("héros occupé, histoire déjà en vol, histoire terminée", async () => {
    const t = setup();
    await t.store.load();
    expect(t.store.launchMission("h1", "h_a", null).ok).toBe(true);
    expect(t.store.launchMission("c_simple", "h_a", null)).toEqual({ ok: false, error: "hero_busy" });
    expect(t.store.launchMission("h1", "h_a", null)).toEqual({ ok: false, error: "already_active" });
    t.clock.now += 10_000;
    expect(t.store.collectMission("i1")?.success).toBe(true);
    expect(t.store.launchMission("h1", "h_a", null)).toEqual({ ok: false, error: "done" });
  });

  it("A7 — plusieurs héros lancent le même contrat en parallèle", async () => {
    const t = setupTeam();
    await t.store.load();
    expect(t.store.launchMission("c_simple", "h_a", null).ok).toBe(true);
    expect(t.store.launchMission("c_simple", "h_b", null).ok).toBe(true);
    expect(t.store.launchMission("c_simple", "h_c", null).ok).toBe(true);
    expect(t.store.getState().missions.map((m) => m.heroId)).toEqual(["h_a", "h_b", "h_c"]);
  });

  it("declineMission renvoie un booléen ; un refus ne change que le compteur et le journal", async () => {
    const t = setup();
    await t.store.load();
    expect(t.store.declineMission("c_choix", "refus")).toBe(true);
    expect(t.store.declineMission("c_choix", "dur")).toBe(false);
    expect(t.store.declineMission("c_simple", "refus")).toBe(false);
    expect(t.store.declineMission("fantome", "refus")).toBe(false);
    expect(t.store.getState().stats).toEqual({ c_choix: { successes: 0, failures: 0, declines: 1 } });
    expect(t.store.getState().journal).toHaveLength(1);
    expect(t.store.getState().missions).toEqual([]);
    expect(t.store.launchMission("c_choix", "h_a", "dur").ok).toBe(true); // toujours disponible
    await t.store.flush();
    expect(saved(t).state.stats.c_choix.declines).toBe(1);
  });

  it("collectMission renvoie null (sans lever) pour une instance inconnue ou pas prête", async () => {
    const t = setup();
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    expect(t.store.collectMission("i99")).toBeNull();
    expect(t.store.collectMission("i1")).toBeNull();
    t.clock.now += 10_000;
    expect(t.store.collectMission("i1")).toMatchObject({ success: true, xpGained: 20, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 20 });
    expect(t.store.collectMission("i1")).toBeNull(); // double appui
    expect(t.store.getState().heroes.h_a.xp).toBe(20);
  });

  it("equip / unequip renvoient true si l'équipement a changé, même pendant une mission (A8)", async () => {
    const t = setup({ [SAVE_KEY]: serializeSave({ ...newGame(FIXTURE), inventory: { ...newGame(FIXTURE).inventory, arme_a: 1, arme_z: 1 }, heroes: { ...newGame(FIXTURE).heroes, h_a: { ...newGame(FIXTURE).heroes.h_a, equipped: { weapon: "arme_a" } } } }, T0) });
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    expect(t.store.equip("h_a", "arme_z")).toBe(true);
    expect(t.store.equip("h_a", "arme_z")).toBe(false); // déjà équipé
    expect(t.store.equip("h_a", "bijou_y")).toBe(false); // pas possédé
    expect(t.store.equip("personne", "arme_z")).toBe(false);
    expect(t.store.unequip("h_a", "weapon")).toBe(true);
    expect(t.store.unequip("h_a", "weapon")).toBe(false);
    await t.store.flush();
    expect(saved(t).state.heroes.h_a.equipped).toEqual({});
    expect(t.store.getState().missions).toHaveLength(1);
  });
});

describe("parcours et horloge", () => {
  it("parcours complet : lancer, fermer, rouvrir plus tard, récupérer", async () => {
    const t = setupTeam();
    await t.store.load();
    expect(t.store.launchMission("c_objet", "h_b", null).ok).toBe(true);
    await t.store.flush(); // passage en arrière-plan

    t.clock.now += 30_000;
    const reopened = t.make();
    expect(reopened.getHydration()).toBe("loading");
    expect((await reopened.load())?.origin).toBe("v4");
    expect(reopened.getState().missions[0].status).toBe("ready");
    const result = reopened.collectMission("i1");
    expect(result).toMatchObject({ success: true, xpGained: 30, goldGained: 10, itemsGained: ["bijou_y"] });
    await reopened.flush();
    expect(saved(t).state.heroes.h_b.xp).toBe(30);
    expect(saved(t).state).toMatchObject({ gold: newTeam().gold + 10, inventory: { bijou_b: 1, bijou_y: 1 } });
    expect(saved(t).state.missions).toEqual([]);
    expect(saved(t).savedAt).toBe(T0 + 30_000);
  });

  it("tick fait passer les missions à « prêt » ; sans changement il n'écrit rien et ne prévient personne", async () => {
    const t = setup();
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    await t.store.flush();
    let calls = 0;
    t.store.subscribe(() => {
      calls += 1;
    });
    const writes = t.log.length;
    const before = t.store.getState();
    t.clock.now += 9_999;
    expect(t.store.tick()).toBe(T0 + 9_999);
    expect(t.store.getState()).toBe(before);
    expect(calls).toBe(0);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(t.log.length).toBe(writes);
    t.clock.now += 1;
    t.store.tick();
    expect(t.store.getState().missions[0].status).toBe("ready");
    expect(calls).toBe(1);
  });

  it("recul d'horloge en cours de session : la mission n'est pas rallongée", async () => {
    const t = setup();
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    t.clock.now += 4000;
    t.store.tick(); // il reste 6 s
    t.clock.now -= 86_400_000; // l'horloge recule d'un jour
    t.store.tick();
    const instance = t.store.getState().missions[0];
    expect(instance.endTime - t.clock.now).toBe(6000);
    t.clock.now += 6000;
    t.store.tick();
    expect(t.store.getState().missions[0].status).toBe("ready");
  });

  it("recul d'horloge pendant la fermeture : détecté grâce à l'heure écrite par flush()", async () => {
    const t = setup();
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    t.clock.now += 3000;
    await t.store.flush(); // il reste 7 s
    t.clock.now -= 7 * 86_400_000;
    const reopened = t.make();
    await reopened.load();
    expect(reopened.getState().missions[0].endTime - t.clock.now).toBe(7000);
  });

  it("équiper ou déséquiper juste après un recul d'horloge n'en efface pas la trace : le temps restant est conservé", async () => {
    for (const action of ["aucune", "equip", "unequip"] as const) {
      const t = setup({ [SAVE_KEY]: serializeSave({ ...newTeam(), inventory: { ...newTeam().inventory, bijou_b: 1, bijou_y: 1 }, heroes: { ...newTeam().heroes, h_b: { ...newTeam().heroes.h_b, equipped: { trinket: "bijou_b" } } } }, T0) });
      await t.store.load();
      t.store.launchMission("c_objet", "h_a", null); // 30 s
      t.clock.now += 25_000;
      t.store.tick(); // il reste 5 s
      t.clock.now -= 3_600_000; // recul d'une heure, aucun battement entre-temps
      if (action === "equip") expect(t.store.equip("h_b", "bijou_y")).toBe(true);
      if (action === "unequip") expect(t.store.unequip("h_b", "trinket")).toBe(true);
      t.store.tick();
      expect(t.store.getState().missions[0].endTime - t.clock.now).toBe(5000); // et non 30 000
      expect(checkInvariants(FIXTURE, t.store.getState())).toEqual([]);
    }
  });

  it.each(["launch", "decline", "collect"] as const)(
    "une action (%s) faite juste après un recul d'horloge, sans battement entre-temps, recale d'abord les missions en cours",
    async (action) => {
      const t = setupTeam();
      await t.store.load();
      expect(t.store.launchMission("c_simple", "h_c", null).ok).toBe(true); // i1 : 10 s
      t.clock.now += 10_000;
      t.store.tick(); // i1 prête (pour l'action « collect »)
      expect(t.store.launchMission("c_objet", "h_a", null).ok).toBe(true); // i2 : 30 s, celle qu'on observe
      t.clock.now += 20_000;
      t.store.tick(); // il reste 10 s à i2
      t.clock.now -= 3_600_000; // l'horloge recule d'une heure
      if (action === "launch") expect(t.store.launchMission("c_simple", "h_b", null).ok).toBe(true);
      if (action === "decline") expect(t.store.declineMission("c_choix", "refus")).toBe(true);
      if (action === "collect") expect(t.store.collectMission("i1")?.success).toBe(true);
      const observed = () => t.store.getState().missions.find((m) => m.id === "i2")!;
      expect(observed().endTime - t.clock.now).toBe(10_000); // recalée par l'action elle-même
      t.clock.now += 10_000;
      t.store.tick();
      expect(observed().status).toBe("ready");
      expect(checkInvariants(FIXTURE, t.store.getState())).toEqual([]);
    }
  );

  it("A4 — un recul de 5 s ou moins est ignoré", async () => {
    const t = setup();
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    t.clock.now += 8000;
    t.store.tick();
    const before = t.store.getState();
    t.clock.now -= 5000;
    t.store.tick();
    expect(t.store.getState()).toBe(before);
  });
});

describe("abonnements et événements", () => {
  it("subscribe : prévenu à chaque changement d'état ou d'hydratation, plus après désabonnement", async () => {
    const { store } = setupTeam();
    let calls = 0;
    const unsubscribe = store.subscribe(() => {
      calls += 1;
    });
    await store.load();
    expect(calls).toBe(1);
    store.launchMission("c_simple", "h_a", null);
    expect(calls).toBe(2);
    store.launchMission("c_simple", "h_a", null); // refusé : rien ne change
    expect(calls).toBe(2);
    unsubscribe();
    store.launchMission("c_simple", "h_b", null);
    expect(calls).toBe(2);
  });

  it("onEvent : la suite des événements d'une partie, chacun émis après la mise à jour de l'état", async () => {
    const t = setup();
    const events: GameEvent[] = [];
    const seen: number[] = [];
    t.store.onEvent((event, state) => {
      events.push(event);
      seen.push(state.missions.length);
      expect(state).toBe(t.store.getState());
    });
    await t.store.load();
    const launched = t.store.launchMission("c_simple", "h_a", null);
    t.store.declineMission("c_choix", "refus");
    t.clock.now += 10_000;
    t.store.tick();
    const ready = t.store.getState().missions[0];
    const result = t.store.collectMission("i1");
    await t.store.reset();
    expect(events).toEqual([
      { type: "hydrated", origin: "new", repairs: [] },
      { type: "launched", instance: launched.ok ? launched.instance : null },
      { type: "declined", missionId: "c_choix", optionId: "refus" },
      { type: "ready", instances: [ready] },
      { type: "collected", instanceId: "i1", result },
      { type: "reset" },
    ]);
    expect(seen).toEqual([0, 1, 1, 1, 0, 0]);
  });

  it("aucun événement pour une action refusée ; « clock_adjusted » quand l'horloge recule", async () => {
    const t = setup();
    await t.store.load();
    const events: GameEvent[] = [];
    const off = t.store.onEvent((event) => events.push(event));
    t.store.launchMission("fantome", "h_a", null);
    t.store.declineMission("c_simple", "x");
    t.store.collectMission("i9");
    expect(events).toEqual([]);
    t.store.launchMission("c_simple", "h_a", null);
    t.clock.now -= 3_600_000;
    t.store.tick();
    expect(events.map((e) => e.type)).toEqual(["launched", "clock_adjusted"]);
    off();
    t.clock.now += 3_600_000;
    t.store.tick();
    expect(events).toHaveLength(2);
  });

  it("les événements suffisent à tenir les notifications à jour (plan vide une fois appliqué)", async () => {
    const t = setupTeam();
    const scheduled = new Map<string, number>();
    const replan = (state: GameState) => {
      const plan = planNotifications(state, scheduled, t.clock.now);
      for (const id of plan.cancel) scheduled.delete(id);
      for (const n of plan.schedule) scheduled.set(n.identifier, n.fireAt);
    };
    t.store.onEvent((_event, state) => replan(state));
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    t.store.launchMission("c_objet", "h_b", null);
    expect([...scheduled]).toEqual([["mission:i1", T0 + 11_000], ["mission:i2", T0 + 31_000]]);
    t.clock.now -= 86_400_000; // l'horloge recule : tout est reprogrammé
    t.store.tick();
    expect([...scheduled]).toEqual([["mission:i1", t.clock.now + 11_000], ["mission:i2", t.clock.now + 31_000]]);
    t.clock.now += 10_000;
    t.store.tick();
    t.store.collectMission("i1");
    expect([...scheduled.keys()]).toEqual(["mission:i2"]); // annulée à la collecte
    await t.store.reset();
    expect([...scheduled.keys()]).toEqual([]);
    expect(planNotifications(t.store.getState(), scheduled, t.clock.now)).toEqual({ cancel: [], schedule: [] });
  });

  it("un abonné qui lève ne casse ni les autres abonnés ni l'action", async () => {
    const t = setup();
    let calls = 0;
    t.store.subscribe(() => {
      throw new Error("abonné défaillant");
    });
    t.store.onEvent(() => {
      throw new Error("écouteur défaillant");
    });
    t.store.subscribe(() => {
      calls += 1;
    });
    await expect(t.store.load()).resolves.toMatchObject({ origin: "new" });
    expect(t.store.launchMission("c_simple", "h_a", null).ok).toBe(true);
    expect(calls).toBe(2);
  });
});

describe("personnage de départ et rencontres", () => {
  it("avant le chargement : refusés sans lever", () => {
    const { store } = setup();
    expect(store.chooseStart("h_a")).toBe(false);
    expect(store.resolveEncounter("h_b", "ruse")).toEqual({ ok: false, error: "not_hydrated" });
    expect(store.cheatMax()).toBe(false);
  });

  it("chooseStart : une fois par partie, retrouvé au redémarrage, redemandé après une remise à zéro", async () => {
    const t = setup();
    await t.store.load();
    expect(needsStart(t.store.getState())).toBe(true);
    expect(t.store.chooseStart("h_b")).toBe(false);
    expect(t.store.chooseStart("h_a")).toBe(true);
    expect(t.store.chooseStart("h_a")).toBe(false);
    await t.store.flush();
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(needsStart(next.getState())).toBe(false);
    await next.reset();
    expect(needsStart(next.getState())).toBe(true);
  });

  it("rencontre : réussir la mission, fermer sans choisir, choisir à la réouverture ; le choix est écrit et définitif", async () => {
    const t = setup();
    await t.store.load();
    t.store.chooseStart("h_a");
    for (const missionId of ["h1", "c_rencontre"]) {
      const launched = t.store.launchMission(missionId, "h_a", null);
      if (!launched.ok) throw new Error(launched.error);
      t.clock.now = launched.instance.endTime;
      expect(t.store.collectMission(launched.instance.id)?.success).toBe(true);
    }
    expect(t.store.resolveEncounter("h_b", "zzz")).toEqual({ ok: false, error: "unknown_option" });
    await t.store.flush(); // l'application est fermée avant le choix

    const next = t.make();
    await next.load();
    expect(pendingEncounters(FIXTURE, next.getState()).map((m) => m.id)).toEqual(["c_rencontre"]);
    expect(next.resolveEncounter("h_b", "ruse")).toEqual({
      ok: true,
      recruited: true,
      option: expect.objectContaining({ id: "ruse" }),
      xpHeroId: null,
      xpGained: 0,
      levelBefore: null,
      levelAfter: null,
      goldGained: 0,
      unlocked: { missionIds: ["c_de_b"], chronicleIds: [], troopTypeIds: [] },
    });
    expect(next.resolveEncounter("h_b", "adieu")).toEqual({ ok: false, error: "already_decided" });
    await settle(); // l'action écrit d'elle-même
    expect(saved(t).state).toEqual(next.getState());
    const last = t.make();
    expect(await last.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(last.getState().heroes.h_b).toMatchObject({ level: 2 });
    expect(checkInvariants(FIXTURE, last.getState())).toEqual([]);
  });
});

describe("potions, vétérans, serments", () => {
  it("avant le chargement : refusés sans lever", () => {
    const { store } = setup();
    expect(store.drinkPotion("h_a", "po_petite")).toEqual({ ok: false, error: "not_hydrated" });
    expect(store.promoteTroop("t1")).toEqual({ ok: false, error: "not_hydrated" });
    expect(store.swearOath("s_un", "o_roc")).toEqual({ ok: false, error: "not_hydrated" });
  });

  it("drinkPotion : la potion agit à l'heure murale, jeu fermé compris ; le héros repart quand elle a fini", async () => {
    const team = newTeam();
    const hurt: GameState = { ...team, consumables: { po_petite: 1 }, heroes: { ...team.heroes, h_a: { ...team.heroes.h_a, hp: 0, hpAt: T0 } } };
    const t = setup({ [SAVE_KEY]: serializeSave(hurt, T0) });
    await t.store.load();
    expect(t.store.drinkPotion("h_b", "po_petite")).toEqual({ ok: false, error: "full_health" });
    expect(t.store.drinkPotion("h_a", "po_petite")).toEqual({ ok: true, remedy: { consumableId: "po_petite", hp: 10, from: T0, to: T0 + 60_000 } });
    expect(t.store.getState().consumables).toEqual({});
    expect(t.store.drinkPotion("h_a", "po_petite")).toEqual({ ok: false, error: "already_healing" });
    expect(t.store.launchMission("c_simple", "h_a", null)).toEqual({ ok: false, error: "hero_healing" });
    await settle();
    t.clock.now = T0 + 60_000;
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(next.launchMission("c_simple", "h_a", null).ok).toBe(true);
    expect(next.getState().heroes.h_a).toMatchObject({ hp: 20 });
  });

  it("drinkPotion : l'horloge a reculé juste avant : la potion commence quand même maintenant", async () => {
    const team = newTeam();
    const hurt: GameState = { ...team, consumables: { po_petite: 1 }, heroes: { ...team.heroes, h_a: { ...team.heroes.h_a, hp: 0, hpAt: T0 } } };
    const t = setup({ [SAVE_KEY]: serializeSave(hurt, T0) });
    await t.store.load();
    t.clock.now = T0 - 3_600_000;
    expect(t.store.drinkPotion("h_a", "po_petite").ok).toBe(true);
    expect(healingUntil(t.store.getState(), "h_a", t.clock.now)).toBe(t.clock.now + 60_000);
    expect(checkInvariants(FIXTURE, t.store.getState())).toEqual([]);
  });

  it("promoteTroop : le vétéran est tiré avec le hasard injecté ; écrit, relu à l'identique", async () => {
    const team: GameState = { ...newTeam(), troops: [{ id: "t1", typeId: "tr_a", count: 4, level: 3, xp: 0, deeds: { agilite: 2 } }], nextTroopSeq: 2 };
    const t = setup({ [SAVE_KEY]: serializeSave(team, T0) });
    await t.store.load();
    t.chance.value = 0.9;
    expect(t.store.promoteTroop("t9")).toEqual({ ok: false, error: "unknown_troop" });
    expect(t.store.promoteTroop("t1")).toEqual({ ok: true, heroId: "v_a2", level: 2, legacy: { stat: "agilite", points: 4 }, troop: team.troops[0] });
    expect(t.store.promoteTroop("t1")).toEqual({ ok: false, error: "unknown_troop" }); // double appui : rien de plus
    await settle();
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(next.getState()).toEqual(t.store.getState());
  });

  it("swearOath : définitif, écrit, retrouvé au redémarrage", async () => {
    const t = setup({ [SAVE_KEY]: serializeSave(swornTeam([], SAGA), T0) }, SAGA);
    await t.store.load();
    expect(t.store.swearOath("s_un", "zzz")).toEqual({ ok: false, error: "unknown_option" });
    const sworn = t.store.swearOath("s_un", "o_ciel");
    expect(sworn).toMatchObject({ ok: true, option: { id: "o_ciel" }, path: { rank: 1 }, before: null });
    expect(sworn).not.toHaveProperty("state");
    expect(t.store.swearOath("s_un", "o_roc")).toEqual({ ok: false, error: "already_sworn" });
    await settle();
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(heroPath(SAGA, next.getState(), "h_a")).toMatchObject({ def: { id: "ciel" }, rank: 1 });
    expect(pendingOaths(SAGA, next.getState()).map(({ oath }) => oath.id)).toEqual(["s_deux", "s_trois"]);
  });
});

describe("outils de développement", () => {
  it.each(["neuve", "en cours"])("cheatMax sur une partie %s : écrite, relue à l'identique sans réparation, et toujours jouable", async (kind) => {
    const t = kind === "neuve" ? setup() : setupTeam();
    await t.store.load();
    if (kind === "en cours") {
      expect(t.store.launchMission("c_equipe", { heroIds: ["h_a", "h_b"] }, null).ok).toBe(true);
      expect(t.store.launchMission("c_simple", "h_c", null).ok).toBe(true);
    }
    const flying = t.store.getState().missions;
    expect(t.store.cheatMax()).toBe(true);
    const state = t.store.getState();
    expect(state.missions).toEqual(flying);
    expect(state.gold).toBe(CHEAT_GOLD);
    expect(checkInvariants(FIXTURE, state)).toEqual([]);
    await settle();
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(next.getState()).toEqual(state);
    expect(t.data.has(CORRUPT_BACKUP_KEY)).toBe(false);

    t.clock.now += 40_000;
    next.tick();
    for (const instance of flying) expect(next.collectMission(instance.id)?.success).toBe(true);
    expect(next.launchMission("h1", "h_a", null).ok).toBe(true); // une mission unique déjà faite se relance
    await next.flush();
    expect(await t.make().load()).toMatchObject({ origin: "v4", repairs: [] });
  });

  it("missions 10 fois plus courtes : lu à CHAQUE lancement ; une mission déjà partie garde sa durée", async () => {
    const scale = { value: 1 };
    const t = setup({ [SAVE_KEY]: serializeSave(newTeam(), T0) }, FIXTURE, () => scale.value);
    await t.store.load();
    const slow = t.store.launchMission("c_objet", "h_a", null);
    scale.value = FAST_MISSIONS_SCALE;
    const quick = t.store.launchMission("c_objet", "h_b", null);
    if (!slow.ok || !quick.ok) throw new Error("lancement refusé");
    expect([slow.instance.endTime - T0, quick.instance.endTime - T0]).toEqual([30_000, 3000]);
    t.clock.now += 3000;
    t.store.tick();
    expect(t.store.getState().missions.map((m) => m.status)).toEqual(["in_progress", "ready"]);
    // au rechargement, la mission courte n'est ni rallongée ni « réparée »
    await t.store.flush();
    const next = t.make();
    expect(await next.load()).toMatchObject({ origin: "v4", repairs: [] });
    expect(next.getState()).toEqual(t.store.getState());
  });
});

describe("écritures", () => {
  it("échec d'écriture : la partie continue en mémoire, l'erreur est exposée puis effacée", async () => {
    const t = setup();
    await t.store.load();
    await t.store.flush();
    expect(t.store.getPersistError()).toBeNull();
    let calls = 0;
    t.store.subscribe(() => {
      calls += 1;
    });

    t.control.failWrite = () => true;
    expect(t.store.launchMission("c_simple", "h_a", null).ok).toBe(true);
    await t.store.flush();
    expect(t.store.getPersistError()).toEqual(new Error("écriture impossible"));
    expect(calls).toBeGreaterThanOrEqual(2); // l'état a changé, puis l'erreur est apparue
    expect(t.store.getState().missions).toHaveLength(1); // rien n'est perdu en mémoire
    expect(saved(t).state.missions).toEqual([]); // le disque a encore l'ancien état

    t.control.failWrite = () => false;
    await t.store.flush();
    expect(t.store.getPersistError()).toBeNull();
    expect(saved(t).state.missions).toHaveLength(1);
  });

  it("jamais deux écritures concurrentes, et le disque finit sur le dernier état", async () => {
    const t = setupTeam();
    let inFlight = 0;
    let maxInFlight = 0;
    const slow: KeyValueStorage = {
      getItem: t.storage.getItem,
      async setItem(key, value) {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 1));
        await t.storage.setItem(key, value);
        inFlight -= 1;
      },
    };
    const store = createGameStore({ content: FIXTURE, storage: slow, now: () => t.clock.now, rng: () => 0 });
    await store.load();
    store.launchMission("c_simple", "h_a", null);
    store.launchMission("c_simple", "h_b", null);
    store.declineMission("c_choix", "refus");
    store.launchMission("c_objet", "h_c", null);
    await store.flush();
    expect(maxInFlight).toBe(1);
    expect(saved(t).state).toEqual(store.getState());
  });
});

describe("remise à zéro", () => {
  it("repart d'une partie neuve écrite sous v4", async () => {
    const t = setup();
    await t.store.load();
    t.store.launchMission("c_simple", "h_a", null);
    t.clock.now += 500;
    await t.store.reset();
    expect(t.store.getState()).toEqual(newGame(FIXTURE));
    expect(t.store.getHydration()).toBe("ready");
    expect(saved(t)).toEqual({ version: 4, savedAt: T0 + 500, state: newGame(FIXTURE) });
    expect(t.store.launchMission("c_simple", "h_a", null)).toMatchObject({ ok: true, instance: { id: "i1" } });
  });

  it("fonctionne depuis l'état « error » (« Recommencer une partie »), et un chargement tardif ne l'annule pas", async () => {
    const existing = serializeSave({ ...newGame(FIXTURE), flags: { voie: "b" } }, T0);
    const t = setup({ [SAVE_KEY]: existing });
    t.control.failRead = true;
    await t.store.load();
    expect(t.store.getHydration()).toBe("error");
    t.control.failRead = false;
    await t.store.reset();
    expect(t.store.getHydration()).toBe("ready");
    expect(t.store.getLastLoad()?.origin).toBe("new");
    expect(t.store.getState()).toEqual(newGame(FIXTURE));
    await t.store.load(); // ne relit pas l'ancienne sauvegarde par-dessus la partie neuve
    expect(t.store.getState().flags).toEqual({});
    expect(saved(t).state.flags).toEqual({});
  });

  it("une remise à zéro pendant le chargement l'emporte sur la sauvegarde en cours de lecture", async () => {
    const existing = serializeSave({ ...newGame(FIXTURE), flags: { voie: "b" } }, T0);
    const t = setup({ [SAVE_KEY]: existing });
    const loading = t.store.load();
    const resetting = t.store.reset();
    await Promise.all([loading, resetting]);
    expect(t.store.getState().flags).toEqual({});
    expect(t.store.getHydration()).toBe("ready");
    await t.store.flush();
    expect(saved(t).state.flags).toEqual({});
  });

  it("lecture lente : la remise à zéro se termine AVANT que la lecture n'aboutisse, et la sauvegarde lue n'est jamais appliquée", async () => {
    const existing = serializeSave({ ...newGame(FIXTURE), flags: { voie: "b" }, stats: { c_simple: { successes: 9, failures: 0, declines: 0 } } }, T0);
    const t = setup({ [SAVE_KEY]: existing });
    let release: () => void = () => undefined;
    t.control.readGate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const events: GameEvent[] = [];
    t.store.onEvent((event) => events.push(event));

    const loading = t.store.load(); // la lecture reste en attente
    await settle();
    expect(t.store.getHydration()).toBe("loading");
    await t.store.reset(); // « Recommencer une partie » pendant ce temps
    expect(t.store.getHydration()).toBe("ready");
    expect(saved(t).state).toEqual(newGame(FIXTURE));

    release(); // la lecture aboutit enfin, avec l'ancienne sauvegarde
    await loading;
    await settle();
    expect(t.store.getState()).toEqual(newGame(FIXTURE)); // elle n'a rien remplacé
    expect(t.store.getHydration()).toBe("ready");
    expect(t.store.getLastLoad()?.origin).toBe("new");
    expect(saved(t).state).toEqual(newGame(FIXTURE));
    expect(events.map((e) => e.type)).toEqual(["reset"]); // pas de « hydrated » tardif
    expect(t.log.filter((l) => l.startsWith("set"))).toEqual([`set ${SAVE_KEY}`]);
  });

  it("lecture lente qui ÉCHOUE après une remise à zéro : la partie neuve reste « ready »", async () => {
    const t = setup({ [SAVE_KEY]: "{oups" });
    let release: () => void = () => undefined;
    t.control.readGate = new Promise<void>((resolve) => {
      release = resolve;
    });
    t.control.failRead = true;
    const loading = t.store.load();
    await settle();
    await t.store.reset();
    release();
    await loading;
    await settle();
    expect(t.store.getHydration()).toBe("ready");
    expect(t.store.getState()).toEqual(newGame(FIXTURE));
  });
});
