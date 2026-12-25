// La partie entière, de bout en bout, sur le CONTENU RÉEL : store pur + préférences + stockage en mémoire +
// horloge et hasard simulés (aucun import de React Native ni d'expo-*). Aucune valeur d'équilibrage ici :
// le joueur fait tout ce qui est ouvert, et l'on vérifie les règles que TOUT contenu doit respecter.
//   - chaque mission unique est faite une fois, chaque chapitre est atteint, chaque compagnon décidé ;
//   - ce que l'écran Résultat annonce est exactement ce qui vient de s'ouvrir ;
//   - à chaque étape l'état est valide, et un redémarrage le retrouve à l'identique, sans réparation.
// Un « redémarrage » = de nouveaux stores sur le même stockage (même téléphone, mémoire neuve).
import { content } from "../data";
import type { GameState, PathId } from "../game/engine";
import {
  canLaunch,
  checkInvariants,
  eligibleHeroes,
  heroReadyAt,
  isArcComplete,
  isRepeatable,
  missionStatus,
  needsStart,
  optionsFor,
  pathRanks,
  pendingEncounters,
  pendingOaths,
  revealedChronicles,
  startingHeroes,
  unlockSnapshot,
} from "../game/engine";
import type { MissionResult } from "../game/engine";
import { readerView, tabBadges, unlockLines } from "../screens/shared";
import { CORRUPT_BACKUP_KEY, KeyValueStorage, PREFS_KEY, SAVE_KEY, createGameStore } from "./createGameStore";
import { createPrefsStore } from "./prefs";

const T0 = 1_800_000_000_000;
const HERO = startingHeroes(content)[0].id;

/** Un téléphone : stockage, horloge. Le dé fait tout réussir. `boot()` démarre l'application. */
function phone() {
  const data = new Map<string, string>();
  const storage: KeyValueStorage = {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => void data.set(key, value),
  };
  const clock = { now: T0 };
  const boot = async () => {
    const store = createGameStore({ content, storage, now: () => clock.now, rng: () => 0 });
    const prefs = createPrefsStore({ storage });
    const loaded = await store.load();
    await prefs.load();
    return { store, prefs, loaded };
  };
  return { data, clock, boot };
}

type Phone = ReturnType<typeof phone>;
type App = Awaited<ReturnType<Phone["boot"]>>;

/** Envoie un héros libre (le héros imposé s'il y en a un), après l'avoir laissé se reposer s'il le faut, attend, récupère. */
function play(t: Phone, app: App, missionId: string): MissionResult {
  const mission = content.missions[missionId];
  const able = () => eligibleHeroes(content, app.store.getState(), missionId, t.clock.now);
  if (able().length === 0) {
    const state = app.store.getState();
    const resting = mission.requiredHeroId !== undefined ? [mission.requiredHeroId] : Object.keys(state.heroes);
    t.clock.now = Math.max(t.clock.now, Math.min(...resting.map((id) => heroReadyAt(content, state, id))));
    app.store.tick();
  }
  const [free] = able();
  const optionId = optionsFor(content, app.store.getState(), mission)[0]?.id ?? null;
  const launched = app.store.launchMission(missionId, mission.requiredHeroId ?? free, optionId);
  if (!launched.ok) throw new Error(`lancement refusé (${missionId}) : ${launched.error}`);
  t.clock.now = launched.instance.endTime;
  app.store.tick();
  const before = unlockSnapshot(content, app.store.getState());
  const result = app.store.collectMission(launched.instance.id);
  if (!result?.success) throw new Error(`mission ratée ou introuvable (${missionId})`);
  const after = unlockSnapshot(content, app.store.getState());
  // Annoncé = ouvert : rien d'oublié, rien d'inventé.
  expect(result.unlocked.missionIds).toEqual(after.missionIds.filter((id) => !before.missionIds.includes(id)));
  expect(result.unlocked.troopTypeIds).toEqual(after.troopTypeIds.filter((id) => !before.troopTypeIds.includes(id)));
  expect(result.unlocked.chronicleIds).toEqual(after.chronicleIds.filter((id) => !before.chronicleIds.includes(id)));
  const { missionIds, chronicleIds, troopTypeIds } = result.unlocked;
  expect(unlockLines(content, result.unlocked)).toHaveLength(missionIds.length + chronicleIds.length + troopTypeIds.length);
  return result;
}

/** Écrit tout, redémarre : la partie est la même, sans réparation ni copie de secours. */
async function restart(t: Phone, app: App): Promise<App> {
  const state = app.store.getState();
  expect(checkInvariants(content, state)).toEqual([]);
  await app.store.flush();
  await app.prefs.idle();
  const next = await t.boot();
  expect(next.loaded).toMatchObject({ origin: "v4", repairs: [] });
  expect(next.store.getState()).toEqual(state);
  expect(t.data.has(CORRUPT_BACKUP_KEY)).toBe(false);
  return next;
}

/**
 * Fait tout ce qui est ouvert et pas encore fait, dans l'ordre des données, jusqu'à ce qu'il n'y ait plus rien.
 * `recruits` : accueille chaque compagnon, ou les refuse tous. `oath(rang)` : le numéro du choix de son n-ième serment.
 */
async function playEverything(t: Phone, first: App, recruits: boolean, oath: (index: number) => number): Promise<App> {
  let app = first;
  let sworn = 0;
  for (let guard = 0; guard < 200; guard++) {
    const state = app.store.getState();
    const todo = Object.keys(content.missions).find((id) => canLaunch(content, state, id) && (state.stats[id]?.successes ?? 0) === 0);
    if (todo === undefined) return app;
    play(t, app, todo);
    for (const { encounter } of pendingEncounters(content, app.store.getState())) {
      const option = encounter.options.find((o) => o.recruits === recruits)!;
      const decided = app.store.resolveEncounter(encounter.heroId, option.id);
      expect(decided).toMatchObject({ ok: true, recruited: recruits });
      expect(app.store.getState().heroes[encounter.heroId] !== undefined).toBe(recruits);
      expect(app.store.resolveEncounter(encounter.heroId, option.id)).toEqual({ ok: false, error: "already_decided" });
    }
    for (const pending of pendingOaths(content, app.store.getState())) {
      expect(pending.mission.id).toBe(todo); // chaque serment s'ouvre à la réussite de SON chapitre
      const option = pending.oath.options[oath(sworn) % pending.oath.options.length];
      sworn += 1;
      expect(app.store.swearOath(pending.oath.id, option.id)).toMatchObject({ ok: true, option: { id: option.id }, path: { def: { id: option.pathId } } });
      expect(app.store.swearOath(pending.oath.id, option.id)).toEqual({ ok: false, error: "already_sworn" });
    }
    app = await restart(t, app);
  }
  throw new Error("la partie n'avance plus");
}

/** Les rangs acquis dans chaque voie, du plus haut au plus bas. */
const ranksOf = (state: GameState): number[] => Object.values<number>(pathRanks(content, state, HERO) as Record<PathId, number>).sort((a, b) => b - a);

const companions = Object.values(content.heroes).filter((h) => h.role === "compagnon").map((h) => h.id);

async function begin(): Promise<{ t: Phone; app: App }> {
  const t = phone();
  const app = await t.boot();
  expect(needsStart(app.store.getState())).toBe(true);
  expect(app.store.chooseStart(HERO)).toBe(true);
  return { t, app };
}

describe("la partie entière (contenu réel, store pur)", () => {
  it("en accueillant tout le monde : toutes les missions, tous les chapitres, tous les compagnons, tous les bataillons", async () => {
    const { t, app: first } = await begin();
    const app = await playEverything(t, first, true, () => 0); // toujours la même voie
    expect(ranksOf(app.store.getState())[0]).toBe(Object.values(content.missions).filter((m) => m.oath?.heroId === HERO).length);
    const state = app.store.getState();
    for (const mission of Object.values(content.missions)) {
      expect([mission.id, state.stats[mission.id]?.successes ?? 0]).toEqual([mission.id, 1]);
      expect(missionStatus(content, state, mission.id)).toBe(isRepeatable(mission) ? "available" : "done");
    }
    for (const arc of content.arcs) expect(isArcComplete(content, state, arc.id)).toBe(true);
    expect(Object.keys(state.heroes).sort()).toEqual([HERO, ...companions].sort());
    expect(unlockSnapshot(content, state).troopTypeIds).toEqual(Object.keys(content.troopTypes));
  });

  it("en refusant tout le monde : l'histoire va au bout quand même ; seules les missions des compagnons restent fermées", async () => {
    const { t, app: first } = await begin();
    const app = await playEverything(t, first, false, (index) => index); // une voie différente à chaque serment
    expect(ranksOf(app.store.getState())[0]).toBe(1);
    const state = app.store.getState();
    expect(Object.keys(state.heroes)).toEqual([HERO]);
    for (const arc of content.arcs) expect(isArcComplete(content, state, arc.id)).toBe(true);
    const closed = Object.values(content.missions).filter((m) => (state.stats[m.id]?.successes ?? 0) === 0);
    for (const mission of closed) expect(JSON.stringify([mission.requiredHeroId, mission.requires])).toMatch(new RegExp(companions.join("|")));
  });
});

describe("chroniques et préférences", () => {
  it("le point de l'onglet Histoire s'allume à chaque nouvelle fiche, s'éteint quand tout est lu, et s'en souvient", async () => {
    const { t, app: first } = await begin();
    let app = first;
    const readAll = () => {
      for (const { id } of revealedChronicles(content, app.store.getState())) {
        const page = readerView(content, app.store.getState(), id);
        expect(page?.paragraphs.length).toBeGreaterThan(0);
        app.prefs.markChronicleSeen(id);
      }
    };
    const dot = () => tabBadges(content, app.store.getState(), app.prefs.get().seenChronicleIds).story;
    readAll();
    expect(dot()).toBeUndefined();
    const result = play(t, app, "bandits_ravin");
    expect(result.unlocked.chronicleIds.length).toBeGreaterThan(0);
    expect(dot()).toEqual({ dot: true, label: "du nouveau à lire" });
    readAll();
    app = await restart(t, app);
    expect(dot()).toBeUndefined();
    expect([...t.data.keys()].sort()).toEqual([PREFS_KEY, SAVE_KEY].sort());
  });
});

describe("triche sur le contenu réel", () => {
  it("partie en cours, mission en vol : tout s'ouvre, se relit sans réparation, et chaque mission se relance", async () => {
    const { t, app: first } = await begin();
    let app = first;
    expect(app.store.launchMission("bandits_ravin", HERO, "nuit").ok).toBe(true);
    expect(app.store.cheatMax()).toBe(true);
    app = await restart(t, app);
    t.clock.now = app.store.getState().missions[0].endTime;
    expect(app.store.collectMission("i1")?.success).toBe(true);
    for (const missionId of Object.keys(content.missions)) {
      expect(canLaunch(content, app.store.getState(), missionId)).toBe(true);
      play(t, app, missionId);
    }
    await restart(t, app);
  });
});
