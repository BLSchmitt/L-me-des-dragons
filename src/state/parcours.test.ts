// Parcours de test officiel, de bout en bout, sur le CONTENU RÉEL : store pur + stockage en mémoire +
// horloge et hasard simulés (aucun import de React Native ni d'expo-*).
//   Missions → « Le camp des gnolls » → « Attaquer de nuit » → Pierre → Lancer (30 s) → fermer →
//   rouvrir → résultat disponible → récupérer → XP et or visibles.
// Depuis le Jalon 1, la réussite de ce contrat donne aussi l'armure de cuir (une fois par héros) et
// révèle la fiche « La route des Messagers » : la suite du Jalon 1 est dans parcours_jalon1.test.ts.
// Un « redémarrage » = un nouveau store sur le même stockage (même téléphone, mémoire neuve).
import { content } from "../data";
import {
  checkInvariants,
  checkStart,
  eligibleHeroes,
  heroStatus,
  isHeroBusy,
  missionStatus,
  newGame,
} from "../game/engine";
import { GameState } from "../game/types";
import { GameEvent, KeyValueStorage, LEGACY_SAVE_KEY_V1, SAVE_KEY, createGameStore } from "./createGameStore";

const T0 = 1_800_000_000_000;
const MISSION = "bandits_ravin";
const OPTION = "nuit";
const HERO = "pierre";

function phone(rngValue = 0) {
  const data = new Map<string, string>();
  const storage: KeyValueStorage = {
    async getItem(key) {
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      data.set(key, value);
    },
  };
  const clock = { now: T0 };
  /** Démarre l'application : nouveau store, sauvegarde relue. */
  const boot = async () => {
    const store = createGameStore({ content, storage, now: () => clock.now, rng: () => rngValue });
    const events: GameEvent[] = [];
    store.onEvent((event) => events.push(event));
    const loaded = await store.load();
    return { store, events, loaded };
  };
  const saved = (): { version: number; savedAt: number; state: GameState } => JSON.parse(data.get(SAVE_KEY)!);
  return { data, clock, boot, saved };
}

/** Lance le parcours officiel et vérifie l'instance créée. */
function launchOfficial(store: Awaited<ReturnType<ReturnType<typeof phone>["boot"]>>["store"]) {
  const launched = store.launchMission(MISSION, HERO, OPTION);
  if (!launched.ok) throw new Error(`lancement refusé : ${launched.error}`);
  return launched.instance;
}

describe("parcours officiel de bout en bout (contenu réel, store pur)", () => {
  it("dès l'ouverture, sans rien débloquer : le contrat est disponible et Pierre peut le mener de nuit", async () => {
    const t = phone();
    const { store, loaded } = await t.boot();
    expect(loaded).toMatchObject({ origin: "new", repairs: [] });
    expect(store.getHydration()).toBe("ready");
    expect(store.getState()).toEqual(newGame(content));
    expect(missionStatus(content, store.getState(), MISSION)).toBe("available");
    expect(eligibleHeroes(content, store.getState(), MISSION)).toContain(HERO);
    expect(checkStart(content, store.getState(), MISSION, HERO, OPTION)).toBeNull();
    expect(content.missions[MISSION].durationSec).toBe(30);
  });

  it("lancer → 30 s d'indisponibilité → prêt → collecte : + 20 XP et + 5 pièces ; sauvegarde relue à l'identique", async () => {
    const t = phone(0); // hasard forcé : réussite
    const { store, events } = await t.boot();
    const before = store.getState().heroes[HERO];
    expect(before).toMatchObject({ level: 1, xp: 0, gold: 10 });

    const instance = launchOfficial(store);
    expect(instance).toMatchObject({
      missionId: MISSION,
      heroId: HERO,
      optionId: OPTION,
      startTime: T0,
      endTime: T0 + 30_000,
      status: "in_progress",
      willSucceed: true,
    });
    expect(events.map((e) => e.type)).toEqual(["hydrated", "launched"]);

    // Pendant 30 s : Pierre est indisponible, partout.
    for (const elapsed of [0, 1_000, 15_000, 29_000, 29_999]) {
      t.clock.now = T0 + elapsed;
      store.tick();
      const state = store.getState();
      expect(state.missions).toHaveLength(1);
      expect(state.missions[0].status).toBe("in_progress");
      expect(heroStatus(state, HERO)).toBe("in_mission");
      expect(isHeroBusy(state, HERO)).toBe(true);
      expect(eligibleHeroes(content, state, MISSION)).not.toContain(HERO);
      expect(eligibleHeroes(content, state, "troll_montagne")).not.toContain(HERO);
      expect(checkStart(content, state, "troll_montagne", HERO, null)).toBe("hero_busy");
      expect(store.launchMission("troll_montagne", HERO, null)).toEqual({ ok: false, error: "hero_busy" });
      expect(store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_busy" });
      // Le résultat ne se récupère pas en avance, et rien n'est crédité.
      expect(store.collectMission(instance.id)).toBeNull();
      expect(store.getState().heroes[HERO]).toEqual(before);
    }
    // Les deux autres héros, eux, restent libres (un contrat peut être mené en parallèle).
    expect(eligibleHeroes(content, store.getState(), MISSION)).toEqual(["chamane", "prince"]);

    // À 30 s : l'instance est prête ; Pierre est « de retour » mais reste pris jusqu'à la collecte.
    t.clock.now = T0 + 30_000;
    store.tick();
    expect(store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    expect(heroStatus(store.getState(), HERO)).toBe("returned");
    expect(checkStart(content, store.getState(), "troll_montagne", HERO, null)).toBe("hero_busy");
    expect(events.map((e) => e.type)).toEqual(["hydrated", "launched", "ready"]);
    expect(store.getState().heroes[HERO]).toEqual(before);

    // Collecte : réussite, + 20 XP, + 5 pièces ; Jalon 1 : l'armure de cuir et la fiche du lieu.
    t.clock.now = T0 + 31_000;
    const result = store.collectMission(instance.id);
    expect(result).toMatchObject({
      missionId: MISSION,
      heroId: HERO,
      optionId: OPTION,
      success: true,
      xpGained: 20,
      goldGained: 5,
      itemsGained: ["armure_cuir"],
      duplicateItem: null,
      leveledUp: false,
      levelBefore: 1,
      xpBefore: 0,
      levelAfter: 1,
      xpAfter: 20,
      unlocked: { missionIds: [], chronicleIds: ["lieu_route_des_messagers"] },
    });
    const after = store.getState();
    expect(after.heroes[HERO]).toMatchObject({ level: 1, xp: 20, gold: 15 });
    // L'armure est dans l'inventaire de Pierre, pas encore équipée (c'est au joueur de l'équiper).
    expect(after.heroes[HERO].inventory).toEqual(["marteau_fer", "armure_cuir"]);
    expect(after.heroes[HERO].equipped).toEqual({ weapon: "marteau_fer" });
    expect(after.missions).toEqual([]);
    expect(after.stats[MISSION]).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(after.journal).toEqual([{ at: T0 + 31_000, missionId: MISSION, heroId: HERO, optionId: OPTION, outcome: "success" }]);
    expect(heroStatus(after, HERO)).toBe("available");
    expect(store.collectMission(instance.id)).toBeNull(); // double appui : rien de plus
    expect(store.getState()).toBe(after);
    expect(checkInvariants(content, after)).toEqual([]);
    // Le contrat est répétable : Pierre peut repartir tout de suite.
    expect(checkStart(content, after, MISSION, HERO, OPTION)).toBeNull();

    // Redémarrage : la sauvegarde est relue à l'identique.
    await store.flush();
    expect(store.getPersistError()).toBeNull();
    expect(t.saved()).toMatchObject({ version: 2, state: after });
    t.clock.now = T0 + 600_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(second.store.getState()).toEqual(after);
    expect(second.events.map((e) => e.type)).toEqual(["hydrated"]);
    // L'ancienne clé v1 n'a jamais été écrite.
    expect(t.data.has(LEGACY_SAVE_KEY_V1)).toBe(false);
  });

  it("application fermée pendant la mission, rouverte après la fin : résultat disponible, puis XP et or", async () => {
    const t = phone(0);
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    t.clock.now = T0 + 2_000;
    await first.store.flush(); // passage en arrière-plan, puis l'application est tuée
    const atClose = first.store.getState();
    expect(t.saved()).toMatchObject({ version: 2, savedAt: T0 + 2_000, state: atClose });

    // 45 s plus tard, nouveau processus : aucun battement n'a eu lieu entre-temps.
    t.clock.now = T0 + 45_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v2", repairs: [] });
    const reopened = second.store.getState();
    // Tout est relu à l'identique ; seule l'instance est passée de « en cours » à « prête ».
    expect(reopened).toEqual({ ...atClose, missions: [{ ...instance, status: "ready" }] });
    expect(heroStatus(reopened, HERO)).toBe("returned");
    expect(reopened.heroes[HERO]).toMatchObject({ level: 1, xp: 0, gold: 10 });

    const result = second.store.collectMission(instance.id);
    expect(result).toMatchObject({ success: true, xpGained: 20, goldGained: 5 });
    const after = second.store.getState();
    expect(after.heroes[HERO]).toMatchObject({ level: 1, xp: 20, gold: 15 });
    expect(after.missions).toEqual([]);
    expect(checkInvariants(content, after)).toEqual([]);

    // Encore un redémarrage : la récompense n'est ni perdue ni donnée deux fois.
    await second.store.flush();
    const third = await t.boot();
    expect(third.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(third.store.getState()).toEqual(after);
    expect(third.store.collectMission(instance.id)).toBeNull();
    expect(third.store.getState().heroes[HERO]).toMatchObject({ xp: 20, gold: 15 });
  });

  it("application fermée puis rouverte AVANT la fin : la mission continue à la même heure, Pierre reste indisponible", async () => {
    const t = phone(0);
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    await first.store.flush();
    const atClose = first.store.getState();

    t.clock.now = T0 + 10_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v2", repairs: [] });
    expect(second.store.getState()).toEqual(atClose);
    expect(second.store.getState().missions[0]).toEqual(instance); // même fin, même issue tirée au lancement
    expect(heroStatus(second.store.getState(), HERO)).toBe("in_mission");
    expect(second.store.launchMission("troll_montagne", HERO, null)).toEqual({ ok: false, error: "hero_busy" });
    expect(second.store.collectMission(instance.id)).toBeNull();

    t.clock.now = T0 + 29_999;
    second.store.tick();
    expect(second.store.getState().missions[0].status).toBe("in_progress");
    t.clock.now = T0 + 30_000;
    second.store.tick();
    expect(second.store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    expect(second.events.map((e) => e.type)).toEqual(["hydrated", "ready"]);
    expect(second.store.collectMission(instance.id)).toMatchObject({ success: true, xpGained: 20, goldGained: 5 });
  });

  it("issue tirée au lancement : avec un tirage défavorable, échec ⇒ 6 XP, aucune pièce, même après redémarrage", async () => {
    const t = phone(0.99); // hasard forcé : échec (chance de 83 %)
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    expect(instance.willSucceed).toBe(false);
    await first.store.flush();

    t.clock.now = T0 + 30_000;
    const second = await t.boot();
    expect(second.store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    const result = second.store.collectMission(instance.id);
    expect(result).toMatchObject({
      success: false,
      xpGained: 6,
      goldGained: 0,
      itemsGained: [],
      duplicateItem: null,
      unlocked: { missionIds: [], chronicleIds: [] },
    });
    expect(second.store.getState().heroes[HERO]).toMatchObject({ level: 1, xp: 6, gold: 10, inventory: ["marteau_fer"] });
    expect(second.store.getState().stats[MISSION]).toEqual({ successes: 0, failures: 1, declines: 0 });
    // Un contrat échoué se retente tout de suite.
    expect(checkStart(content, second.store.getState(), MISSION, HERO, OPTION)).toBeNull();
  });
});
