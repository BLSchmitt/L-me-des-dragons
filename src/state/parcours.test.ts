// Parcours de test officiel, de bout en bout, sur le CONTENU RÉEL : store pur + stockage en mémoire +
// horloge et hasard simulés (aucun import de React Native ni d'expo-*).
//   Missions → « Le camp des gnolls » → « Attaquer de nuit » → Pierre → Lancer (30 s) → fermer →
//   rouvrir → résultat disponible → récupérer → XP et or visibles.
// Lot « Équipes » : l'or et l'inventaire sont communs ; Pierre part seul, comme avant, avec les mêmes gains.
// Depuis le Jalon 1, la réussite de ce contrat donne aussi l'armure de cuir (une fois pour l'équipe) et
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
import { GameEvent, KeyValueStorage, LEGACY_SAVE_KEY_V1, LEGACY_SAVE_KEY_V2, SAVE_KEY, createGameStore } from "./createGameStore";

const T0 = 1_800_000_000_000;
const MISSION = "bandits_ravin";
const OPTION = "nuit";
const HERO = "pierre";
/** Or et inventaire communs d'une partie neuve. */
const START_GOLD = 33;
const START_ITEMS = { marteau_fer: 1, gant_cuivre: 1, epee_steampunk: 1 };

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
    expect(eligibleHeroes(content, store.getState(), MISSION, T0)).toContain(HERO);
    expect(checkStart(content, store.getState(), MISSION, HERO, OPTION, T0)).toBeNull();
    expect(content.missions[MISSION].durationSec).toBe(30);
  });

  it("lancer → 30 s d'indisponibilité → prêt → collecte : + 20 XP et + 5 pièces ; sauvegarde relue à l'identique", async () => {
    const t = phone(0); // hasard forcé : réussite
    const { store, events } = await t.boot();
    expect(store.getState().heroes[HERO]).toMatchObject({ level: 1, xp: 0, hp: 30 });
    expect(store.getState()).toMatchObject({ gold: START_GOLD, inventory: START_ITEMS });

    const instance = launchOfficial(store);
    // Au lancement, seule l'heure de référence des points de vie change : pas de récupération en route.
    const before = store.getState().heroes[HERO];
    expect(before).toEqual({ level: 1, xp: 0, equipped: { weapon: "marteau_fer" }, hp: 30, hpAt: T0 + 30_000 });
    expect(instance).toMatchObject({
      missionId: MISSION,
      heroId: HERO,
      heroIds: [HERO],
      troopIds: [],
      consumableIds: [],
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
      expect(eligibleHeroes(content, state, MISSION, t.clock.now)).not.toContain(HERO);
      expect(eligibleHeroes(content, state, "troll_montagne", t.clock.now)).not.toContain(HERO);
      expect(checkStart(content, state, "troll_montagne", HERO, null, t.clock.now)).toBe("hero_busy");
      expect(store.launchMission("troll_montagne", HERO, null)).toEqual({ ok: false, error: "hero_busy" });
      expect(store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_busy" });
      // Le résultat ne se récupère pas en avance, et rien n'est crédité.
      expect(store.collectMission(instance.id)).toBeNull();
      expect(store.getState().heroes[HERO]).toEqual(before);
      expect(store.getState()).toMatchObject({ gold: START_GOLD, inventory: START_ITEMS });
    }
    // Les deux autres héros, eux, restent libres (un contrat peut être mené en parallèle).
    expect(eligibleHeroes(content, store.getState(), MISSION, t.clock.now)).toEqual(["chamane", "prince"]);

    // À 30 s : l'instance est prête ; Pierre est « de retour » mais reste pris jusqu'à la collecte.
    t.clock.now = T0 + 30_000;
    store.tick();
    expect(store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    expect(heroStatus(store.getState(), HERO)).toBe("returned");
    expect(checkStart(content, store.getState(), "troll_montagne", HERO, null, t.clock.now)).toBe("hero_busy");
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
      unlocked: { missionIds: [], chronicleIds: ["lieu_route_des_messagers", "chr_gnolls"] },
    });
    const after = store.getState();
    expect(after.heroes[HERO]).toMatchObject({ level: 1, xp: 20, hp: 30, hpAt: T0 + 31_000 });
    expect(after.gold).toBe(START_GOLD + 5);
    // L'armure est dans l'inventaire commun, pas encore équipée (c'est au joueur de l'équiper).
    expect(after.inventory).toEqual({ ...START_ITEMS, armure_cuir: 1 });
    expect(after.heroes[HERO].equipped).toEqual({ weapon: "marteau_fer" });
    expect(after.missions).toEqual([]);
    expect(after.stats[MISSION]).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(after.journal).toEqual([{ at: T0 + 31_000, missionId: MISSION, heroId: HERO, optionId: OPTION, outcome: "success" }]);
    expect(heroStatus(after, HERO)).toBe("available");
    expect(store.collectMission(instance.id)).toBeNull(); // double appui : rien de plus
    expect(store.getState()).toBe(after);
    expect(checkInvariants(content, after)).toEqual([]);
    // Le contrat est répétable : Pierre peut repartir tout de suite.
    expect(checkStart(content, after, MISSION, HERO, OPTION, t.clock.now)).toBeNull();

    // Redémarrage : la sauvegarde est relue à l'identique.
    await store.flush();
    expect(store.getPersistError()).toBeNull();
    expect(t.saved()).toMatchObject({ version: 3, state: after });
    t.clock.now = T0 + 600_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v3", repairs: [] });
    expect(second.store.getState()).toEqual(after);
    expect(second.events.map((e) => e.type)).toEqual(["hydrated"]);
    // Les anciennes clés n'ont jamais été écrites.
    expect(t.data.has(LEGACY_SAVE_KEY_V1)).toBe(false);
    expect(t.data.has(LEGACY_SAVE_KEY_V2)).toBe(false);
  });

  it("application fermée pendant la mission, rouverte après la fin : résultat disponible, puis XP et or", async () => {
    const t = phone(0);
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    t.clock.now = T0 + 2_000;
    await first.store.flush(); // passage en arrière-plan, puis l'application est tuée
    const atClose = first.store.getState();
    expect(t.saved()).toMatchObject({ version: 3, savedAt: T0 + 2_000, state: atClose });

    // 45 s plus tard, nouveau processus : aucun battement n'a eu lieu entre-temps.
    t.clock.now = T0 + 45_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v3", repairs: [] });
    const reopened = second.store.getState();
    // Tout est relu à l'identique ; seule l'instance est passée de « en cours » à « prête ».
    expect(reopened).toEqual({ ...atClose, missions: [{ ...instance, status: "ready" }] });
    expect(heroStatus(reopened, HERO)).toBe("returned");
    expect(reopened.heroes[HERO]).toMatchObject({ level: 1, xp: 0 });
    expect(reopened.gold).toBe(START_GOLD);

    const result = second.store.collectMission(instance.id);
    expect(result).toMatchObject({ success: true, xpGained: 20, goldGained: 5 });
    const after = second.store.getState();
    expect(after.heroes[HERO]).toMatchObject({ level: 1, xp: 20 });
    expect(after.gold).toBe(START_GOLD + 5);
    expect(after.missions).toEqual([]);
    expect(checkInvariants(content, after)).toEqual([]);

    // Encore un redémarrage : la récompense n'est ni perdue ni donnée deux fois.
    await second.store.flush();
    const third = await t.boot();
    expect(third.loaded).toMatchObject({ origin: "v3", repairs: [] });
    expect(third.store.getState()).toEqual(after);
    expect(third.store.collectMission(instance.id)).toBeNull();
    expect(third.store.getState().heroes[HERO]).toMatchObject({ xp: 20 });
    expect(third.store.getState().gold).toBe(START_GOLD + 5);
  });

  it("application fermée puis rouverte AVANT la fin : la mission continue à la même heure, Pierre reste indisponible", async () => {
    const t = phone(0);
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    await first.store.flush();
    const atClose = first.store.getState();

    t.clock.now = T0 + 10_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v3", repairs: [] });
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

  it("issue tirée au lancement : avec un tirage défavorable, échec ⇒ 6 XP, aucune pièce, 12 points de vie en moins, même après redémarrage", async () => {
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
    expect(second.store.getState().heroes[HERO]).toMatchObject({ level: 1, xp: 6, hp: 18, hpAt: T0 + 30_000 }); // 30 − 40 %
    expect(second.store.getState()).toMatchObject({ gold: START_GOLD });
    expect(second.store.getState().inventory).toEqual(START_ITEMS);
    expect(second.store.getState().stats[MISSION]).toEqual({ successes: 0, failures: 1, declines: 0 });
    // Un contrat échoué se retente tout de suite : à 18 points sur 30, Pierre n'est pas « blessé ».
    expect(checkStart(content, second.store.getState(), MISSION, HERO, OPTION, t.clock.now)).toBeNull();
  });

  it("deux échecs de suite : Pierre est blessé, il se repose 90 s, même jeu fermé, puis il repart", async () => {
    const t = phone(0.99);
    const first = await t.boot();
    for (const _round of [1, 2]) {
      const instance = launchOfficial(first.store);
      t.clock.now = instance.endTime;
      expect(first.store.collectMission(instance.id)).toMatchObject({ success: false });
    }
    const hurtAt = t.clock.now;
    expect(first.store.getState().heroes[HERO]).toMatchObject({ hp: 6, hpAt: hurtAt }); // 30 − 12 − 12, sans récupération en route
    expect(first.store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_wounded" });
    expect(eligibleHeroes(content, first.store.getState(), MISSION, hurtAt)).toEqual(["chamane", "prince"]);
    await first.store.flush();

    // 6 points par minute : il en faut 9 de plus pour atteindre la moitié (15), soit 90 s.
    t.clock.now = hurtAt + 89_999;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v3", repairs: [] });
    expect(second.store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_wounded" });
    t.clock.now = hurtAt + 90_000;
    expect(second.store.launchMission(MISSION, HERO, OPTION).ok).toBe(true);
  });
});
