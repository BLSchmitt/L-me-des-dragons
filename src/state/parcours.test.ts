// Parcours de test officiel, de bout en bout, sur le CONTENU RÉEL : store pur + stockage en mémoire +
// horloge et hasard simulés (aucun import de React Native ni d'expo-*).
//   Choisir Pierre → « Le camp des gnolls » → « Attaquer de nuit » → Lancer → fermer → rouvrir →
//   résultat disponible → récupérer → XP et or visibles.
// Durée, gains, points de vie : lus dans le contenu (src/data), jamais recopiés ici. L'équilibrage peut bouger
// sans casser ce fichier. La partie entière est jouée dans parcours_complet.test.ts.
// Un « redémarrage » = un nouveau store sur le même stockage (même téléphone, mémoire neuve).
import { content } from "../data";
import {
  approachHpFactor,
  checkInvariants,
  checkStart,
  effectiveMission,
  eligibleHeroes,
  heroHpLoss,
  heroReadyAt,
  heroStatus,
  isHeroBusy,
  minHpToStart,
  missionDurationMs,
  missionStatus,
  newGame,
} from "../game/engine";
import { GameState } from "../game/types";
import { GameEvent, KeyValueStorage, SAVE_KEY, createGameStore } from "./createGameStore";

const T0 = 1_800_000_000_000;
const MISSION = "bandits_ravin";
const OPTION = "nuit";
const HERO = "pierre";
/** Une autre mission ouverte dès le départ. */
const OTHER = "epees_sans_solde";
const OTHER_OPTION = "bras_de_fer";
/** La mission telle qu'elle se joue de nuit : durée, gains. */
const PLAYED = effectiveMission(content.missions[MISSION], OPTION);
const DURATION = missionDurationMs(PLAYED);
const { xpReward: XP, goldReward: GOLD } = PLAYED;
const ITEM = PLAYED.itemReward!;
/** Or et inventaire communs d'une partie neuve. */
const { gold: START_GOLD, inventory: START_ITEMS } = newGame(content);
const PIERRE = newGame(content).heroes[HERO];
const FAILURE_XP = Math.floor(XP / content.rules.failureXpDivisor);
/** Points de vie perdus de nuit : à une réussite, à un échec. */
const [SCRATCH, LOSS] = [true, false].map((success) => heroHpLoss(content, HERO, success, approachHpFactor(content.missions[MISSION], OPTION)));
/** Nombre d'échecs de suite, de nuit, avant d'être trop blessé pour repartir. */
const FAILURES = Math.floor((PIERRE.hp - minHpToStart(content, HERO)) / LOSS) + 1;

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
    store.chooseStart(HERO); // sans effet si c'est déjà fait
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
    expect(store.getState()).toEqual({ ...newGame(content), flags: { depart: HERO } });
    expect(missionStatus(content, store.getState(), MISSION)).toBe("available");
    expect(eligibleHeroes(content, store.getState(), MISSION, T0)).toEqual([HERO]);
    expect(checkStart(content, store.getState(), MISSION, HERO, OPTION, T0)).toBeNull();
    expect(missionStatus(content, store.getState(), OTHER)).toBe("available");
  });

  it("lancer → indisponibilité → prêt → collecte : XP, or et objet ; sauvegarde relue à l'identique", async () => {
    const t = phone(0); // hasard forcé : réussite
    const { store, events } = await t.boot();
    expect(store.getState().heroes[HERO]).toMatchObject({ level: 1, xp: 0, hp: PIERRE.hp });
    expect(store.getState()).toMatchObject({ gold: START_GOLD, inventory: START_ITEMS });

    const instance = launchOfficial(store);
    // Au lancement, seule l'heure de référence des points de vie change : pas de récupération en route.
    const before = store.getState().heroes[HERO];
    expect(before).toEqual({ ...PIERRE, hpAt: T0 + DURATION });
    expect(instance).toMatchObject({
      missionId: MISSION,
      heroId: HERO,
      heroIds: [HERO],
      troopIds: [],
      consumableIds: [],
      optionId: OPTION,
      startTime: T0,
      endTime: T0 + DURATION,
      status: "in_progress",
      willSucceed: true,
    });
    expect(events.map((e) => e.type)).toEqual(["hydrated", "launched"]);

    // Pendant toute la durée : Pierre est indisponible, partout.
    for (const elapsed of [0, 1_000, DURATION / 2, DURATION - 1_000, DURATION - 1]) {
      t.clock.now = T0 + elapsed;
      store.tick();
      const state = store.getState();
      expect(state.missions).toHaveLength(1);
      expect(state.missions[0].status).toBe("in_progress");
      expect(heroStatus(state, HERO)).toBe("in_mission");
      expect(isHeroBusy(state, HERO)).toBe(true);
      expect(eligibleHeroes(content, state, MISSION, t.clock.now)).not.toContain(HERO);
      expect(eligibleHeroes(content, state, OTHER, t.clock.now)).not.toContain(HERO);
      expect(checkStart(content, state, OTHER, HERO, OTHER_OPTION, t.clock.now)).toBe("hero_busy");
      expect(store.launchMission(OTHER, HERO, OTHER_OPTION)).toEqual({ ok: false, error: "hero_busy" });
      expect(store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_busy" });
      // Le résultat ne se récupère pas en avance, et rien n'est crédité.
      expect(store.collectMission(instance.id)).toBeNull();
      expect(store.getState().heroes[HERO]).toEqual(before);
      expect(store.getState()).toMatchObject({ gold: START_GOLD, inventory: START_ITEMS });
    }
    // À l'heure dite : l'instance est prête ; Pierre est « de retour » mais reste pris jusqu'à la collecte.
    t.clock.now = T0 + DURATION;
    store.tick();
    expect(store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    expect(heroStatus(store.getState(), HERO)).toBe("returned");
    expect(checkStart(content, store.getState(), OTHER, HERO, OTHER_OPTION, t.clock.now)).toBe("hero_busy");
    expect(events.map((e) => e.type)).toEqual(["hydrated", "launched", "ready"]);
    expect(store.getState().heroes[HERO]).toEqual(before);

    // Collecte : réussite, XP, or, objet et fiche du lieu.
    t.clock.now = T0 + DURATION + 1_000;
    const result = store.collectMission(instance.id);
    expect(result).toMatchObject({
      missionId: MISSION,
      heroId: HERO,
      optionId: OPTION,
      success: true,
      xpGained: XP,
      goldGained: GOLD,
      itemsGained: [ITEM],
      duplicateItem: null,
      leveledUp: false,
      levelBefore: 1,
      xpBefore: 0,
      levelAfter: 1,
      xpAfter: XP,
    });
    expect(result?.unlocked.chronicleIds).toContain(content.missions[MISSION].locationId);
    const after = store.getState();
    expect(after.heroes[HERO]).toMatchObject({ level: 1, xp: XP, hp: PIERRE.hp - SCRATCH, hpAt: T0 + DURATION }); // blessé à son retour, pas à l'ouverture du coffre
    expect(after.gold).toBe(START_GOLD + GOLD);
    // L'objet est dans l'inventaire commun, pas encore équipé (c'est au joueur de le faire).
    expect(after.inventory).toEqual({ ...START_ITEMS, [ITEM]: 1 });
    expect(after.heroes[HERO].equipped).toEqual(PIERRE.equipped);
    expect(after.missions).toEqual([]);
    expect(after.stats[MISSION]).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(after.journal).toEqual([{ at: T0 + DURATION + 1_000, missionId: MISSION, heroId: HERO, optionId: OPTION, outcome: "success" }]);
    expect(heroStatus(after, HERO)).toBe("available");
    expect(store.collectMission(instance.id)).toBeNull(); // double appui : rien de plus
    expect(store.getState()).toBe(after);
    expect(checkInvariants(content, after)).toEqual([]);
    // La mission est répétable : Pierre peut repartir tout de suite.
    expect(checkStart(content, after, MISSION, HERO, OPTION, t.clock.now)).toBeNull();

    // Redémarrage : la sauvegarde est relue à l'identique.
    await store.flush();
    expect(store.getPersistError()).toBeNull();
    expect(t.saved()).toMatchObject({ version: 4, state: after });
    t.clock.now = T0 + 600_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v4", repairs: [] });
    expect(second.store.getState()).toEqual(after);
    expect(second.events.map((e) => e.type)).toEqual(["hydrated"]);
    expect([...t.data.keys()]).toEqual([SAVE_KEY]); // rien d'autre n'est écrit
  });

  it("application fermée pendant la mission, rouverte après la fin : résultat disponible, puis XP et or", async () => {
    const t = phone(0);
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    t.clock.now = T0 + 2_000;
    await first.store.flush(); // passage en arrière-plan, puis l'application est tuée
    const atClose = first.store.getState();
    expect(t.saved()).toMatchObject({ version: 4, savedAt: T0 + 2_000, state: atClose });

    // 45 s plus tard, nouveau processus : aucun battement n'a eu lieu entre-temps.
    t.clock.now = T0 + DURATION + 15_000;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v4", repairs: [] });
    const reopened = second.store.getState();
    // Tout est relu à l'identique ; seule l'instance est passée de « en cours » à « prête ».
    expect(reopened).toEqual({ ...atClose, missions: [{ ...instance, status: "ready" }] });
    expect(heroStatus(reopened, HERO)).toBe("returned");
    expect(reopened.heroes[HERO]).toMatchObject({ level: 1, xp: 0 });
    expect(reopened.gold).toBe(START_GOLD);

    const result = second.store.collectMission(instance.id);
    expect(result).toMatchObject({ success: true, xpGained: XP, goldGained: GOLD });
    const after = second.store.getState();
    expect(after.heroes[HERO]).toMatchObject({ level: 1, xp: XP });
    expect(after.gold).toBe(START_GOLD + GOLD);
    expect(after.missions).toEqual([]);
    expect(checkInvariants(content, after)).toEqual([]);

    // Encore un redémarrage : la récompense n'est ni perdue ni donnée deux fois.
    await second.store.flush();
    const third = await t.boot();
    expect(third.loaded).toMatchObject({ origin: "v4", repairs: [] });
    expect(third.store.getState()).toEqual(after);
    expect(third.store.collectMission(instance.id)).toBeNull();
    expect(third.store.getState().heroes[HERO]).toMatchObject({ xp: XP });
    expect(third.store.getState().gold).toBe(START_GOLD + GOLD);
  });

  it("application fermée puis rouverte AVANT la fin : la mission continue à la même heure, Pierre reste indisponible", async () => {
    const t = phone(0);
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    await first.store.flush();
    const atClose = first.store.getState();

    t.clock.now = T0 + DURATION / 2;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v4", repairs: [] });
    expect(second.store.getState()).toEqual(atClose);
    expect(second.store.getState().missions[0]).toEqual(instance); // même fin, même issue tirée au lancement
    expect(heroStatus(second.store.getState(), HERO)).toBe("in_mission");
    expect(second.store.launchMission(OTHER, HERO, OTHER_OPTION)).toEqual({ ok: false, error: "hero_busy" });
    expect(second.store.collectMission(instance.id)).toBeNull();

    t.clock.now = T0 + DURATION - 1;
    second.store.tick();
    expect(second.store.getState().missions[0].status).toBe("in_progress");
    t.clock.now = T0 + DURATION;
    second.store.tick();
    expect(second.store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    expect(second.events.map((e) => e.type)).toEqual(["hydrated", "ready"]);
    expect(second.store.collectMission(instance.id)).toMatchObject({ success: true, xpGained: XP, goldGained: GOLD });
  });

  it("issue tirée au lancement : avec un tirage défavorable, échec ⇒ une part de l'XP, aucune pièce, des points de vie en moins, même après redémarrage", async () => {
    const t = phone(0.99); // hasard forcé : échec
    const first = await t.boot();
    const instance = launchOfficial(first.store);
    expect(instance.willSucceed).toBe(false);
    await first.store.flush();

    t.clock.now = T0 + DURATION;
    const second = await t.boot();
    expect(second.store.getState().missions[0]).toEqual({ ...instance, status: "ready" });
    const result = second.store.collectMission(instance.id);
    expect(result).toMatchObject({
      success: false,
      xpGained: FAILURE_XP,
      goldGained: 0,
      itemsGained: [],
      duplicateItem: null,
      unlocked: { missionIds: [], chronicleIds: [], troopTypeIds: [] },
    });
    expect(second.store.getState().heroes[HERO]).toMatchObject({ level: 1, xp: FAILURE_XP, hp: PIERRE.hp - LOSS, hpAt: T0 + DURATION });
    expect(second.store.getState()).toMatchObject({ gold: START_GOLD });
    expect(second.store.getState().inventory).toEqual(START_ITEMS);
    expect(second.store.getState().stats[MISSION]).toEqual({ successes: 0, failures: 1, declines: 0 });
    // Un seul échec ne suffit pas à être « blessé » : la mission se retente tout de suite.
    expect(checkStart(content, second.store.getState(), MISSION, HERO, OPTION, t.clock.now)).toBeNull();
  });

  it("des échecs de suite : Pierre est blessé, il se repose, même jeu fermé, puis il repart", async () => {
    const t = phone(0.99);
    const first = await t.boot();
    for (let round = 1; round <= FAILURES; round += 1) {
      const instance = launchOfficial(first.store);
      t.clock.now = instance.endTime;
      expect(first.store.collectMission(instance.id)).toMatchObject({ success: false });
    }
    const hurtAt = t.clock.now;
    expect(first.store.getState().heroes[HERO]).toMatchObject({ hp: PIERRE.hp - FAILURES * LOSS, hpAt: hurtAt }); // sans récupération en route
    expect(first.store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_wounded" });
    expect(eligibleHeroes(content, first.store.getState(), MISSION, hurtAt)).toEqual([]);
    await first.store.flush();

    const readyAt = heroReadyAt(content, first.store.getState(), HERO);
    expect(readyAt).toBeGreaterThan(hurtAt);
    t.clock.now = readyAt - 1;
    const second = await t.boot();
    expect(second.loaded).toMatchObject({ origin: "v4", repairs: [] });
    expect(second.store.launchMission(MISSION, HERO, OPTION)).toEqual({ ok: false, error: "hero_wounded" });
    t.clock.now = readyAt;
    expect(second.store.launchMission(MISSION, HERO, OPTION).ok).toBe(true);
  });
});
