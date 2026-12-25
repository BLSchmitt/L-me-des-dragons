// Demandes à deux caractéristiques, sur le CONTENU D'ESSAI et la SAGA D'ESSAI (voir __fixtures__).
// h_a : Force 10, Agilité 4, Magie 1 ; arme_a : Force + 2. tr_a : Force 4, Agilité 2 ; tr_c : Force 1, Magie 7.
import { cloneContent, FIXTURE, newTeam } from "./__fixtures__/content";
import { SAGA, swornTeam } from "./__fixtures__/saga";
import { addHero } from "./companions";
import { estimateChance, teamBreakdown } from "./missions";
import { successChance } from "./progression";
import { seededRng } from "./simulate";
import { Demand, StatDemand, demandOf, heroPower, heroPowerBreakdown, heroStats, weigh } from "./stats";
import { effectiveMission } from "./story";
import { abilityBonus, teamPower } from "./team";
import { troopPower } from "./troops";
import { GameState, STATS, Stat, TroopState } from "./types";

const C = FIXTURE;
const troop = (over: Partial<TroopState> = {}): TroopState => ({ id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 0, ...over });
const mixed = (stat: Stat, second: Stat, share: number): StatDemand[] => demandOf({ stat, second: { stat: second, share } });

describe("ce que demande une mission", () => {
  it("une seule caractéristique, ou une principale et une seconde dont les parts font 1", () => {
    expect(demandOf(C.missions.c_simple)).toEqual([{ stat: "force", share: 1 }]);
    expect(demandOf(SAGA.missions.c_simple)).toEqual([{ stat: "force", share: 0.7 }, { stat: "agilite", share: 0.3 }]);
  });

  it("une seconde part illisible ou identique à la principale est ignorée", () => {
    for (const second of [{ stat: "force", share: 0.3 }, { stat: "magie", share: 0 }, { stat: "magie", share: 1 }, { stat: "magie", share: NaN }] as const) {
      expect(demandOf({ stat: "force", second })).toEqual([{ stat: "force", share: 1 }]);
    }
  });

  it("l'approche remplace la demande : sa caractéristique principale fait oublier la seconde de la mission", () => {
    const asked = (optionId: string) => demandOf(effectiveMission(SAGA.missions.c_approches, optionId)).map((d) => d.stat);
    expect(asked("front")).toEqual(["force", "meneur"]); // rien de propre à l'approche : celles de la mission
    expect(asked("nuit")).toEqual(["agilite", "force"]); // les deux siennes
    expect(asked("rituel")).toEqual(["magie"]); // la sienne seule
    expect(asked("foudre")).toEqual(["magie", "force"]);
  });

  it("l'approche applique aussi difficulté, durée et récompenses", () => {
    expect(effectiveMission(SAGA.missions.c_approches, "nuit")).toMatchObject({ stat: "agilite", difficulty: 10, durationSec: 30, xpReward: 12, goldReward: 30, itemReward: "arme_nuit" });
  });
});

describe("puissance sur deux caractéristiques", () => {
  it("héros : somme des parts × points, arrondie UNE fois", () => {
    const state = newTeam(C);
    // 12 × 0,7 + 4 × 0,3 = 9,6 -> 10 (arrondir chaque part donnerait 8 + 1 = 9)
    expect(heroPower(C, state, "h_a", mixed("force", "agilite", 0.3))).toBe(10);
    expect(heroPower(C, state, "h_a", "force")).toBe(12);
    expect(heroPower(C, state, "h_a", mixed("agilite", "force", 0.5))).toBe(8);
  });

  it("le détail s'additionne au total : les points d'arrondi vont aux plus grands restes", () => {
    // départ 10 × 0,7 + 4 × 0,3 = 8,2 ; équipement 2 × 0,7 = 1,4 : 8 + 1, et le point qui manque va à l'équipement
    expect(heroPowerBreakdown(C, newTeam(C), "h_a", mixed("force", "agilite", 0.3))).toEqual({
      stat: "force", base: 8, level: 0, equipment: 2, gift: 0, path: 0, total: 10,
    });
  });

  it("bataillon : pondéré lui aussi, au prorata de l'effectif, expérience comprise", () => {
    const asked = mixed("force", "agilite", 0.3);
    expect(troopPower(C, troop(), asked)).toBe(3); // 4 × 0,7 + 2 × 0,3 = 3,4
    expect(troopPower(C, troop({ level: 3 }), asked)).toBe(7); // 8 × 0,7 + 6 × 0,3 = 7,4
    expect(troopPower(C, troop({ level: 3, count: 4 }), asked)).toBe(4); // la moitié : 3,7
    // la part où il n'a aucun point ne rapporte rien, même avec de l'expérience
    expect(troopPower(C, troop({ level: 3 }), mixed("force", "magie", 0.5))).toBe(4);
  });

  it("un bataillon à qui l'on demande du Meneur sert avec sa meilleure caractéristique, en premier comme en second", () => {
    const mages = troop({ typeId: "tr_c", count: 4 });
    expect(troopPower(C, troop(), mixed("force", "meneur", 0.4))).toBe(4);
    expect(troopPower(C, mages, mixed("force", "meneur", 0.4))).toBe(3); // 1 × 0,6 + 7 × 0,4 = 3,4
    expect(troopPower(C, mages, mixed("meneur", "force", 0.4))).toBe(5); // 7 × 0,6 + 1 × 0,4 = 4,6
  });

  it("capacité « sur une caractéristique » : elle compte si la mission la demande, en premier ou en second", () => {
    const m = C.missions.c_simple;
    const magic = C.abilities.cap_magie;
    expect(abilityBonus(magic, { ...m, stat: "magie" }, [], 0)).toBe(6);
    expect(abilityBonus(magic, { ...m, second: { stat: "magie", share: 0.2 } }, [], 0)).toBe(6);
    expect(abilityBonus(magic, { ...m, second: { stat: "agilite", share: 0.2 } }, [], 0)).toBe(0);
  });

  it("l'écran et le tirage voient la même équipe : la demande de l'approche choisie", () => {
    const state: GameState = { ...swornTeam(["ciel"]), troops: [troop()], nextTroopSeq: 2 };
    const party = { heroIds: ["h_a", "h_b"], troopIds: ["t1"] };
    for (const optionId of ["front", "nuit", "rituel", "foudre"]) {
      const mission = effectiveMission(SAGA.missions.c_approches, optionId);
      const view = teamBreakdown(SAGA, state, "c_approches", party, optionId, 0);
      const asked = demandOf(mission);
      expect(view.lines.filter((l) => l.kind === "hero").map((l) => l.amount)).toEqual(["h_a", "h_b"].map((id) => heroPower(SAGA, state, id, asked)));
      expect(view.lines.filter((l) => l.kind === "troop").map((l) => l.amount)).toEqual([troopPower(SAGA, state.troops[0], asked)]);
      expect(view.chance).toBe(successChance(SAGA, view.total, mission.difficulty));
      expect(view.chance).toBe(estimateChance(SAGA, state, "c_approches", party, optionId));
    }
  });
});

it("propriété : quelle que soit la demande, le détail tombe juste, et rien n'est jamais NaN ni négatif", () => {
  const rng = seededRng(11);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)];
  const ways = ["roc", "ciel", "lien", null];
  for (let i = 0; i < 1500; i++) {
    let state = swornTeam([pick(ways), pick(ways), pick(ways)]);
    state = addHero(SAGA, { ...state, flags: { ...state.flags, ...(rng() < 0.5 && { rencontre_h_b: "ruse" }) } }, "v_a1", 0);
    const items = Object.values(SAGA.items);
    const heroes = Object.fromEntries(
      Object.entries(state.heroes).map(([id, hero]) => {
        const item = pick(items);
        return [id, { ...hero, level: 1 + Math.floor(rng() * 5), equipped: rng() < 0.7 ? { [item.slot]: item.id } : {}, ...(id === "v_a1" && { legacy: { stat: pick(STATS), points: 4 } }) }];
      })
    );
    state = { ...state, heroes, troops: [troop({ typeId: pick(["tr_a", "tr_b", "tr_c"]), count: 1 + Math.floor(rng() * 4), level: 1 + Math.floor(rng() * 3) })] };
    const demand: Demand | undefined = pick([undefined, pick(STATS), demandOf({ stat: pick(STATS), second: { stat: pick(STATS), share: 0.2 + rng() * 0.3 } })]);
    for (const heroId of Object.keys(heroes)) {
      const { stat, total, ...parts } = heroPowerBreakdown(SAGA, state, heroId, demand);
      expect(STATS).toContain(stat);
      expect(Object.values(parts).reduce((sum, n) => sum + n, 0)).toBe(total);
      expect(Object.values(parts).every(Number.isInteger)).toBe(true);
      expect(total).toBeGreaterThanOrEqual(0);
      if (demand !== undefined) expect(Math.abs(total - weigh(heroStats(SAGA, state, heroId).total, demand))).toBeLessThanOrEqual(0.5 + 1e-9);
      const lines = heroStats(SAGA, state, heroId);
      for (const s of STATS) expect(lines.base[s] + lines.level[s] + lines.equipment[s] + lines.gift[s] + lines.path[s]).toBe(lines.total[s]);
    }
    expect(troopPower(SAGA, state.troops[0], demand)).toBeGreaterThanOrEqual(0);
    const team = teamPower(SAGA, state, pick(Object.values(SAGA.missions)), { heroIds: Object.keys(heroes), troopIds: ["t1"] });
    expect(team.lines.reduce((sum, line) => sum + line.amount, 0)).toBe(team.total);
    expect(Number.isInteger(team.total)).toBe(true);
  }
});

it("le contenu d'essai n'est pas modifié par ces calculs", () => {
  const before = cloneContent(SAGA);
  heroPowerBreakdown(SAGA, swornTeam(["roc", "roc", "ciel"]), "h_a", mixed("force", "magie", 0.4));
  expect(SAGA).toEqual(before);
});
