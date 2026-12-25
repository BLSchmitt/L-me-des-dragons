import { content } from "../data";
import { effectiveMission, heroMaxHp, newGame, oathFlag } from "../game/engine";
import type { GameState, MissionDef, MissionResult } from "../game/engine";
import {
  BAND_SIZE,
  CLOCK_MS,
  ORBS,
  PUFFS,
  SHARDS,
  actorMoves,
  bandMoves,
  bannerMoves,
  battleCues,
  battlePlan,
  battleSpots,
  boltKeys,
  bursts,
  decisiveAt,
  decorKeys,
  foeMoves,
  lightKeys,
  lossMoves,
  orbMoves,
  pennantMoves,
  popMoves,
  puffMoves,
  realTime,
  shakeKeys,
  shardMoves,
  slashMoves,
  valueAt,
  withHolds,
  zigzag,
} from "./battleView";
import type { BattlePlan, BattleStageSpots, Keys } from "./battleView";

const NBSP = "\u00A0";
const state: GameState = newGame(content);
const PIERRE_HP = heroMaxHp(content, "pierre");

const member = (heroId = "pierre", hpLost = 0, hpAfter = heroMaxHp(content, heroId)): MissionResult["heroes"][number] => ({
  heroId,
  xpGained: 10,
  levelBefore: 2,
  levelAfter: 3,
  xpBefore: 0,
  xpAfter: 10,
  leveledUp: true,
  hpLost,
  hpAfter,
});

const squad = (typeId = "fantassins", losses = 0, disbanded = false): MissionResult["troops"][number] => ({
  troopId: `${typeId}-${losses}`,
  typeId,
  xpGained: 0,
  levelBefore: 1,
  levelAfter: 1,
  xpBefore: 0,
  xpAfter: 0,
  countBefore: 10,
  losses,
  countAfter: 10 - losses,
  disbanded,
});

function resultOf(missionId: string, success: boolean, patch: Partial<MissionResult> = {}): MissionResult {
  return {
    missionId,
    heroId: "pierre",
    optionId: null,
    success,
    xpGained: 0,
    goldGained: 0,
    itemsGained: [],
    duplicateItem: null,
    leveledUp: false,
    levelBefore: 1,
    levelAfter: 1,
    xpBefore: 0,
    xpAfter: 0,
    heroes: [member()],
    troops: [],
    consumableIds: [],
    text: null,
    unlocked: { missionIds: [], chronicleIds: [], troopTypeIds: [] },
    encounterHeroId: null,
    oathId: null,
    ...patch,
  };
}

function planOf(missionId: string, success: boolean, patch: Partial<MissionResult> = {}): BattlePlan {
  const plan = battlePlan(content, state, resultOf(missionId, success, patch));
  if (plan === null) throw new Error(missionId);
  return plan;
}

const missions = Object.values(content.missions);
const optionsOf = (mission: MissionDef): (string | null)[] => mission.choice?.options.map(({ id }) => id) ?? [null];
/** Toutes les missions, avec toutes leurs approches. */
const plays = missions.flatMap((mission) => optionsOf(mission).map((optionId) => ({ mission, optionId })));

/** Toutes les pistes d'une scène, par nom. */
function tracks(plan: BattlePlan, stage: BattleStageSpots): Record<string, Keys> {
  const all: Record<string, Keys> = { shake: shakeKeys(plan), light: lightKeys(plan), decor: decorKeys(0.5), bolt: boltKeys(plan, false), charge: boltKeys(plan, true) };
  const add = (name: string, moves: object): void => {
    for (const [channel, keys] of Object.entries(moves)) if (Array.isArray(keys)) all[`${name}.${channel}`] = keys as Keys;
  };
  const times = (count: number, name: string, make: (k: number) => object): void => {
    for (let k = 0; k < count; k += 1) add(`${name}${k}`, make(k));
  };
  add("foe", foeMoves(plan, stage));
  add("pop", popMoves(plan, stage, 0.2, 1, 300, 1));
  add("loss", lossMoves(plan, 20));
  add("banner", bannerMoves(plan) ?? {});
  times(plan.actors.length, "actor", (k) => actorMoves(plan, stage, k));
  times(stage.pennants.length, "pennant", (k) => pennantMoves(plan, stage, k));
  times(BAND_SIZE, "band", (k) => bandMoves(plan, stage, k));
  times(ORBS, "orb", (k) => orbMoves(plan, stage, k));
  times(SHARDS, "shard", (k) => shardMoves(plan, stage, k));
  times(PUFFS, "puff", (k) => puffMoves(plan, stage, k));
  times(2, "slash", (k) => slashMoves(plan, k));
  return all;
}

describe("le plan", () => {
  test("chaque mission, avec chaque approche, a sa scène : le geste vient de ce que l'approche demande", () => {
    expect(plays.length).toBeGreaterThan(missions.length);
    for (const { mission, optionId } of plays) {
      const plan = planOf(mission.id, true, { optionId });
      expect(plan.style).toBe(effectiveMission(mission, optionId).stat);
      expect(plan.demand[0]).toBe(plan.style);
      expect(plan.beats[plan.beats.length - 1].style).toBe(plan.style);
      expect(plan.foe.name).toBe(content.foes[mission.foe].name);
      expect(plan.foe.kind).toBe(content.foes[mission.foe].kind);
      expect(plan.scene).toBe(mission.scene);
      expect(plan.approach).toBe(mission.choice?.options.find(({ id }) => id === optionId)?.label ?? null);
    }
  });

  test("les quatre styles et les trois genres d'adversaire se rencontrent dans le jeu", () => {
    const plans = plays.map(({ mission, optionId }) => planOf(mission.id, true, { optionId }));
    expect(new Set(plans.map(({ style }) => style))).toEqual(new Set(["force", "agilite", "magie", "meneur"]));
    expect(new Set(plans.map(({ foe }) => foe.kind))).toEqual(new Set(["creature", "groupe", "epreuve"]));
  });

  test("chacun cède à sa façon", () => {
    const ending = (foe: string): string | undefined => {
      const mission = missions.find((one) => one.foe === foe);
      return mission && planOf(mission.id, true).foe.ending;
    };
    expect(["troll", "gnolls", "brume", "incendie", "chantier", "cerf", "statue"].map(ending)).toEqual(["tombe", "disperse", "dissipe", "eteint", "bati", "libere", "revele"]);
    for (const { foe } of missions.map(({ id }) => planOf(id, true))) {
      if (foe.kind === "creature") expect(foe.ending).toBe("tombe");
      if (foe.kind === "groupe") expect(foe.ending).toBe("disperse");
    }
  });

  test("les acteurs : les héros, leur vie avant et après, puis les bataillons", () => {
    const hurt = member("pierre", Math.round(PIERRE_HP * 0.6), Math.round(PIERRE_HP * 0.3));
    const plan = planOf("troll_montagne", false, { heroes: [hurt, member("chamane")], troops: [squad("fantassins", 3), squad("archers_chasseurs", 0), squad("mages", 10, true)] });
    expect(plan.actors.map(({ key }) => key)).toEqual(["h-pierre", "h-chamane", "t-fantassins-3", "t-archers_chasseurs-0", "t-mages-10"]);
    expect(plan.actors[0]).toMatchObject({ name: "Pierre", skin: "base", level: 2, before: "intact", after: "brise", loss: `−${hurt.hpLost}` });
    expect(plan.actors[1]).toMatchObject({ before: "intact", after: "intact", loss: null });
    expect(plan.actors.slice(2)).toMatchObject([{ loss: "−3", disbanded: false }, { loss: null }, { disbanded: true }]);
  });

  test("la foudre tombe d'abord sur le Pierre de la tempête, et seulement pour une approche de Magie", () => {
    const magic = plays.find(({ mission, optionId }) => effectiveMission(mission, optionId).stat === "magie");
    const blunt = plays.find(({ mission, optionId }) => effectiveMission(mission, optionId).stat === "force" && effectiveMission(mission, optionId).second === undefined);
    const [vent] = Object.values(content.missions).flatMap(({ oath }) => (oath?.id === "pierre_vent" ? [oath] : []));
    const storm = vent.options.find(({ pathId }) => pathId === "tempete");
    const sworn: GameState = { ...state, flags: { ...state.flags, [oathFlag(vent.id)]: storm?.id ?? "" } };
    const keyOf = (game: GameState, play: typeof magic): string | null | undefined =>
      play && battlePlan(content, game, resultOf(play.mission.id, true, { optionId: play.optionId }))?.stormKey;
    expect(keyOf(sworn, magic)).toBe("h-pierre");
    expect(keyOf(state, magic)).toBeNull();
    expect(keyOf(sworn, blunt)).toBeNull();
  });

  test("rien à jouer : mission disparue, ou personne au retour", () => {
    expect(battlePlan(content, state, resultOf("inconnue", true))).toBeNull();
    expect(battlePlan(content, state, resultOf("troll_montagne", true, { heroes: [] }))).toBeNull();
  });

  test("un héros qui n'est plus de l'équipe ne casse rien", () => {
    const plan = planOf("troll_montagne", false, { heroes: [member("prince", 5, 0)] });
    expect(plan.actors[0]).toMatchObject({ before: "intact", after: "intact", loss: "−5" });
  });

  test("lu à la fin seulement", () => {
    const name = content.missions.troll_montagne.name;
    expect(planOf("troll_montagne", true).spoken).toBe(`${name}${NBSP}: mission réussie`);
    expect(planOf("troll_montagne", false).spoken).toBe(`${name}${NBSP}: mission échouée`);
  });
});

describe("le temps", () => {
  test("de 2,8 à 3,6 s, arrêts sur image compris ; deux ou trois échanges avant le coup décisif au plus", () => {
    for (const { mission, optionId } of plays) {
      const plan = planOf(mission.id, false, { optionId });
      expect(plan.durationMs).toBeGreaterThanOrEqual(2800);
      expect(plan.durationMs).toBeLessThanOrEqual(3600);
      expect(plan.beats.filter(({ decisive }) => decisive)).toHaveLength(1);
      expect(plan.beats.length).toBeLessThanOrEqual(4);
      expect(new Set(plan.beats.map(({ by }) => by)).size).toBe(2);
    }
  });

  test("à chaque choc, tout se fige puis reprend où il en était", () => {
    const plan = planOf("troll_montagne", true);
    const [first] = plan.beats;
    const line: Keys = [[0, 0], [CLOCK_MS, CLOCK_MS]];
    const held = withHolds(plan, line);
    expect(valueAt(held, first.at)).toBeCloseTo(first.at);
    expect(valueAt(held, first.at + first.hold)).toBeCloseTo(first.at);
    expect(valueAt(held, plan.durationMs)).toBeCloseTo(CLOCK_MS);
    expect(realTime(plan, first.at)).toBe(first.at);
    expect(realTime(plan, first.at + 1)).toBe(first.at + 1 + first.hold);
    expect(realTime(plan, CLOCK_MS)).toBe(plan.durationMs);
    // Une piste immobile n'y gagne aucune image clé.
    expect(withHolds(plan, [[0, 1]])).toEqual([[0, 1]]);
  });

  test("la partition : tout tombe pendant la scène, les cadres se fendent après le coup décisif", () => {
    for (const { mission, optionId } of plays) {
      for (const success of [true, false]) {
        const plan = planOf(mission.id, success, { optionId });
        const cues = battleCues(plan);
        expect(cues.every(({ at }) => at >= 0 && at < plan.durationMs)).toBe(true);
        const crack = cues.filter((cue) => cue.crack === true);
        expect(crack).toHaveLength(1);
        expect(crack[0].at).toBeGreaterThan(realTime(plan, decisiveAt(plan)));
      }
    }
  });
});

describe("les gestes", () => {
  const team = { heroes: [member("pierre", 4), member("chamane"), member("prince", 9)], troops: [squad("fantassins", 2), squad("mages", 10, true)] };

  test("jusqu'au coup décisif, rien ne distingue une réussite d'un échec : ni geste, ni lumière, ni bruit", () => {
    for (const { mission, optionId } of plays) {
      const won = planOf(mission.id, true, { optionId, ...team });
      const lost = planOf(mission.id, false, { optionId, ...team });
      expect(won.beats).toEqual(lost.beats);
      const until = decisiveAt(won);
      const stage = battleSpots(won, 360, 460);
      const [a, b] = [tracks(won, stage), tracks(lost, stage)];
      expect(Object.keys(a)).toEqual(Object.keys(b));
      for (const name of Object.keys(a)) {
        // Les doubles d'une bande attendent leur tour, invisibles : leur place ne dit rien.
        if (/^band\d\.(?!opacity)/.test(name)) continue;
        for (let ms = 0; ms <= until; ms += 60) {
          if (Math.abs(valueAt(a[name], ms) - valueAt(b[name], ms)) > 1e-9) throw new Error(`${mission.id}, ${name} : l'issue se devine à ${ms} ms`);
        }
      }
      const early = (plan: BattlePlan): unknown => battleCues(plan).filter(({ at }) => at <= realTime(plan, until));
      expect(early(won)).toEqual(early(lost));
    }
  });

  test("des pistes que le pilote natif sait lire : le temps avance, les valeurs sont des nombres, rien après la fin", () => {
    for (const { mission, optionId } of plays) {
      for (const success of [true, false]) {
        const plan = planOf(mission.id, success, { optionId, ...team });
        for (const [name, keys] of Object.entries(tracks(plan, battleSpots(plan, 320, 409)))) {
          expect(keys[0][0]).toBe(0);
          const held = withHolds(plan, keys);
          const wrong = held.findIndex(([at, value], index) => !Number.isFinite(value) || at < (held[index - 1]?.[0] ?? 0) || at > plan.durationMs + 220);
          if (wrong !== -1) throw new Error(`${mission.id}, ${name} : image clé ${JSON.stringify(held[wrong])}`);
        }
      }
    }
  });

  test("ils entrent par la gauche, hors de l'image, et ne sont plus là à la fin", () => {
    for (const { mission, optionId } of plays) {
      for (const success of [true, false]) {
        const plan = planOf(mission.id, success, { optionId, ...team });
        const stage = battleSpots(plan, 360, 460);
        plan.actors.forEach((_, index) => {
          const { x, size } = stage.actors[index];
          const moves = actorMoves(plan, stage, index);
          expect(x + valueAt(moves.x, 0) + size / 2).toBeLessThanOrEqual(0);
          // Chacun a gagné sa place avant le premier échange.
          const settled = moves.x.findIndex(([at, value]) => at > 400 && Math.abs(value) < 0.5);
          expect(moves.x[settled]?.[0]).toBeLessThanOrEqual(plan.beats[0].at);
          const end = x + valueAt(moves.x, CLOCK_MS);
          const gone = end + size / 2 <= 0 || end - size / 2 >= stage.width || valueAt(moves.opacity, CLOCK_MS) === 0;
          if (!gone) throw new Error(`${mission.id} : ${plan.actors[index].name} est encore là`);
        });
        const foe = foeMoves(plan, stage);
        const place = stage.foe.x + valueAt(foe.x, CLOCK_MS);
        const left = valueAt(foe.opacity, CLOCK_MS) < 0.02 || place + stage.foe.size / 2 <= 0 || place - stage.foe.size / 2 >= stage.width;
        if (!left) throw new Error(`${mission.id} : l'adversaire est encore là`);
      }
    }
  });

  test("réussite : une créature tombe, un groupe détale vers la droite ; échec : la bande déferle vers la gauche", () => {
    const stage = (plan: BattlePlan): BattleStageSpots => battleSpots(plan, 360, 460);
    const troll = planOf("troll_montagne", true);
    expect(valueAt(foeMoves(troll, stage(troll)).turn, decisiveAt(troll) + 650)).toBeGreaterThan(75);
    const beaten = planOf("gnolls_crete", true);
    const winners = planOf("gnolls_crete", false);
    for (let rank = 0; rank < BAND_SIZE; rank += 1) {
      expect(valueAt(bandMoves(beaten, stage(beaten), rank).x, CLOCK_MS)).toBeGreaterThan(200);
      expect(valueAt(bandMoves(winners, stage(winners), rank).x, CLOCK_MS)).toBeLessThan(-300);
    }
  });

  test("un Meneur lève sa bannière ; sans bataillon, des renforts chargent à leur place", () => {
    const led = plays.find(({ mission, optionId }) => effectiveMission(mission, optionId).stat === "meneur");
    if (led === undefined) throw new Error("aucune approche de Meneur");
    const alone = planOf(led.mission.id, true, { optionId: led.optionId });
    expect(battleSpots(alone, 360, 460).pennants).toHaveLength(3);
    expect(valueAt(bannerMoves(alone)?.rise ?? [[0, 0]], decisiveAt(alone))).toBe(1);
    const followed = planOf(led.mission.id, false, { optionId: led.optionId, troops: [squad()] });
    expect(battleSpots(followed, 360, 460).pennants).toHaveLength(0);
    expect(valueAt(bannerMoves(followed)?.rise ?? [[0, 1]], CLOCK_MS)).toBe(0);
    expect(bannerMoves(planOf("troll_montagne", true, { optionId: "cogner" }))?.rise ?? null).toBeNull();
  });

  test("deux éclats ne se chevauchent jamais", () => {
    for (const { mission, optionId } of plays) {
      const plan = planOf(mission.id, false, { optionId });
      const list = bursts(plan, battleSpots(plan, 360, 460));
      list.forEach((burst, index) => {
        expect(burst.life).toBeGreaterThan(200);
        if (index > 0) expect(list[index - 1].at + list[index - 1].life).toBeLessThan(burst.at);
      });
    }
  });

  test("sur tous les écrans, chacun reste dans l'image quand il est à sa place", () => {
    for (const [width, height] of [[320, 409], [360, 460], [412, 527], [560, 500]]) {
      const plan = planOf("culte_ombres", true, team);
      const stage = battleSpots(plan, width, height);
      for (const { x, y, size } of stage.actors) {
        expect(x - size * 0.6).toBeGreaterThan(-size * 0.2);
        expect(x + size / 2).toBeLessThan(width * 0.62);
        expect(y).toBeLessThanOrEqual(height);
        expect(y - size * 1.2).toBeGreaterThan(-height * 0.1);
      }
      expect(stage.foe.x + stage.foe.size * 0.5).toBeLessThan(width * 1.06);
    }
  });

  test("un éclair part et arrive où on le lui demande", () => {
    const points = zigzag({ x: 10, y: -50 }, { x: 200, y: 180 }, 7, 3);
    expect(points).toHaveLength(8);
    expect(points[0]).toEqual({ x: 10, y: -50 });
    expect(points[7]).toEqual({ x: 200, y: 180 });
  });
});
