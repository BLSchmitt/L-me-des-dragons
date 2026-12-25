// Vétérans, sur le CONTENU D'ESSAI : un bataillon de niveau 3 au camp devient un héros. tr_a a deux vétérans
// (v_a1, qui apporte une arme_a, et v_a2), tr_b et tr_c un seul. Niveau minimal 2, héritage de 4 points.
import { cloneContent, FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { cheatMax } from "./companions";
import { collectMission, startMission, tickMissions } from "./missions";
import { heroMaxHp } from "./progression";
import { loadSave, newGame, serializeSave } from "./save";
import { heroPowerBreakdown, heroStats } from "./stats";
import { checkRecruit, mergeTroops, troopLegacy } from "./troops";
import { GameState, PartyInput, TroopState } from "./types";
import { checkInvariants } from "./validate";
import { checkPromote, promoteTroop, veteranLevel, veteransLeft } from "./veterans";

const C = FIXTURE;
const T0 = 1_800_000_000_000;
const FIRST = () => 0;
const LAST = () => 0.999;
const troop = (id: string, over: Partial<TroopState> = {}): TroopState => ({ id, typeId: "tr_a", count: 5, level: 3, xp: 0, ...over });
const camp = (...troops: TroopState[]): GameState => ({ ...newTeam(C), gold: 100, troops, nextTroopSeq: troops.length + 1 });

function promote(state: GameState, troopId = "t1", rng = FIRST) {
  const r = promoteTroop(C, state, troopId, T0, rng);
  if (!r.ok) throw new Error(`refusé : ${r.error}`);
  expect(checkInvariants(C, r.state)).toEqual([]);
  return r;
}

describe("un bataillon devient un héros", () => {
  it("le bataillon disparaît, son vétéran rejoint l'équipe en pleine forme avec son héritage", () => {
    const state = camp(troop("t1", { deeds: { force: 1, agilite: 3 } }), troop("t2"));
    const r = promote(state);
    expect(r).toMatchObject({ heroId: "v_a1", level: 2, legacy: { stat: "agilite", points: 4 }, troop: state.troops[0] });
    expect(r.state.troops).toEqual([state.troops[1]]);
    expect(r.state.nextTroopSeq).toBe(3); // son id ne sera pas réutilisé
    expect(r.state.heroes.v_a1).toEqual({ level: 2, xp: 0, equipped: { weapon: "arme_a" }, hp: 14, hpAt: T0, legacy: { stat: "agilite", points: 4 } });
    expect(heroMaxHp(C, "v_a1")).toBe(14);
    expect(state.troops).toHaveLength(2); // l'état d'origine n'est pas modifié
  });

  it("propriété : rien de l'inventaire, de l'or, ni des autres héros ne se perd", () => {
    for (const rng of [FIRST, LAST, () => 0.5, () => NaN, () => 1]) {
      const state = camp(troop("t1"), troop("t2", { typeId: "tr_b" }));
      const { state: next, heroId } = promote(state, "t1", rng);
      for (const [itemId, count] of Object.entries(state.inventory)) expect(next.inventory[itemId]).toBeGreaterThanOrEqual(count);
      expect({ ...next, heroes: null, troops: null, inventory: null }).toEqual({ ...state, heroes: null, troops: null, inventory: null });
      const { [heroId]: joined, ...others } = next.heroes;
      expect(others).toEqual(state.heroes);
      expect(joined.level).toBe(2);
    }
  });

  it("lequel se révèle est tiré au hasard parmi ceux qui ne sont pas encore dans l'équipe", () => {
    const state = camp(troop("t1"), troop("t2"));
    expect(veteransLeft(C, state, "tr_a").map((h) => h.id)).toEqual(["v_a1", "v_a2"]);
    expect(promote(state, "t1", LAST).heroId).toBe("v_a2");
    const next = promote(state, "t1", LAST).state;
    expect(veteransLeft(C, next, "tr_a").map((h) => h.id)).toEqual(["v_a1"]);
    expect(promote(next, "t2", LAST).heroId).toBe("v_a1"); // le seul qui reste
    expect(veteransLeft(C, state, "fantome")).toEqual([]);
  });

  it("son niveau : un de moins que le meilleur de l'équipe, entre le minimum et le maximum des règles", () => {
    const at = (level: number): GameState => {
      const state = camp(troop("t1"));
      return { ...state, heroes: { ...state.heroes, h_b: { ...state.heroes.h_b, level } } };
    };
    expect([1, 2, 3, 4, 5].map((level) => promote(at(level)).level)).toEqual([2, 2, 2, 3, 4]);
    expect(veteranLevel(withRules({ veteranMinLevel: 9 }), at(1))).toBe(5); // jamais au-dessus du maximum
  });

  it("refusé : inconnu, en mission, pas assez expérimenté, plus aucun vétéran", () => {
    const state = camp(troop("t1"), troop("t2", { level: 2 }), troop("t3", { typeId: "tr_b" }));
    expect(checkPromote(C, state, "t1")).toBeNull();
    for (const bad of ["t9", "", "__proto__", null as unknown as string]) expect(promoteTroop(C, state, bad, T0, FIRST)).toEqual({ ok: false, error: "unknown_troop" });
    expect(checkPromote(C, camp(troop("t1", { typeId: "fantome" })), "t1")).toBe("unknown_troop");
    expect(promoteTroop(C, state, "t2", T0, FIRST)).toEqual({ ok: false, error: "level_too_low" });
    const away = startMission(C, state, "c_equipe", { heroIds: ["h_a"], troopIds: ["t1"] }, null, T0, FIRST);
    if (!away.ok) throw new Error(away.error);
    expect(checkPromote(C, away.state, "t1")).toBe("troop_busy");
    const next = promote(state, "t3").state;
    expect(checkPromote(C, { ...next, troops: [troop("t4", { typeId: "tr_b" })] }, "t4")).toBe("no_veteran_left");
  });

  it("libère une place au camp", () => {
    const full = camp(troop("t1"), troop("t2"));
    expect(checkRecruit(C, full, "tr_a")).toBe("cap_reached");
    expect(checkRecruit(C, promote(full).state, "tr_a")).toBeNull();
  });
});

describe("ce que le bataillon a vécu", () => {
  /** Joue une mission avec h_a, h_b et t1, et rend le vécu de t1. */
  function deeds(state: GameState, missionId: string, optionId: string | null, success = true): GameState {
    const opened: GameState = { ...state, stats: { h1: { successes: 1, failures: 0, declines: 0 } } };
    const party: PartyInput = { heroIds: ["h_a", "h_b"], troopIds: ["t1"] };
    const started = startMission(C, opened, missionId, party, optionId, T0, success ? FIRST : LAST);
    if (!started.ok) throw new Error(started.error);
    const end = started.instance.endTime;
    return collectMission(C, tickMissions(started.state, end), started.instance.id, end).state;
  }

  it("chaque réussite note la caractéristique principale demandée par l'approche ; un échec ne note rien", () => {
    let state = deeds(camp(troop("t1", { count: 8, level: 1 })), "c_approches", "front");
    expect(state.troops[0].deeds).toEqual({ force: 1 });
    state = deeds(state, "c_approches", "nuit");
    state = deeds(state, "c_approches", "nuit");
    expect(state.troops[0].deeds).toEqual({ force: 1, agilite: 2 });
    expect(deeds(state, "c_meneur", null).troops[0].deeds).toEqual({ force: 1, agilite: 2, meneur: 1 });
    expect(deeds(state, "c_approches", "rituel", false).troops[0].deeds).toEqual({ force: 1, agilite: 2 });
    expect("deeds" in deeds(camp(troop("t1")), "c_equipe", null, false).troops[0]).toBe(false);
  });

  it("l'héritage va à la caractéristique la plus servie ; à égalité, ou sans vécu, à la meilleure du type", () => {
    const { tr_a, tr_c } = C.troopTypes;
    expect(troopLegacy(C, tr_a, { force: 2, agilite: 3 })).toEqual({ stat: "agilite", points: 4 });
    expect(troopLegacy(C, tr_a, { force: 2, agilite: 2 })).toEqual({ stat: "force", points: 4 });
    expect(troopLegacy(C, tr_a)).toEqual({ stat: "force", points: 4 });
    expect(troopLegacy(C, tr_c, {})).toEqual({ stat: "magie", points: 4 });
    expect(troopLegacy(withRules({ veteranLegacy: NaN }), tr_a).points).toBe(0);
  });

  it("l'héritage compte dans les caractéristiques du vétéran, avec les dons", () => {
    const { state } = promote(camp(troop("t1", { deeds: { agilite: 1 } })), "t1", LAST);
    // v_a2 : Agilité 3, + 1 au niveau 2, + 4 d'héritage
    expect(heroStats(C, state, "v_a2")).toMatchObject({ gift: { force: 0, agilite: 4, magie: 0, meneur: 0 }, total: { agilite: 8 } });
    expect(heroPowerBreakdown(C, state, "v_a2", "agilite")).toEqual({ stat: "agilite", base: 3, level: 1, equipment: 0, gift: 4, path: 0, total: 8 });
  });

  it("la fusion additionne les vécus, et n'en invente pas", () => {
    const merge = (a: TroopState["deeds"], b: TroopState["deeds"]) => {
      const one = troop("t1", { count: 2, ...(a && { deeds: a }) });
      const r = mergeTroops(C, camp(one, troop("t2", { count: 2, ...(b && { deeds: b }) })), "t1", "t2");
      if (!r.ok) throw new Error(r.error);
      return r.troop;
    };
    expect(merge({ force: 2 }, { force: 1, magie: 3 }).deeds).toEqual({ force: 3, magie: 3 });
    expect(merge(undefined, { agilite: 1 }).deeds).toEqual({ agilite: 1 });
    expect("deeds" in merge(undefined, undefined)).toBe(false);
  });
});

describe("sauvegardes et triche", () => {
  it("un vétéran, son héritage et le vécu des bataillons se relisent à l'identique", () => {
    const { state } = promote(camp(troop("t1", { deeds: { magie: 2 } }), troop("t2", { deeds: { force: 1, agilite: 4 } })));
    expect(loadSave(C, serializeSave(state, T0), T0)).toMatchObject({ state, repairs: [] });
  });

  it("« tout au maximum » fait venir tous les vétérans, avec un héritage", () => {
    const state = cheatMax(C, newGame(C), T0);
    for (const [typeId, stat] of [["tr_a", "force"], ["tr_b", "force"], ["tr_c", "magie"]]) {
      for (const heroId of C.troopTypes[typeId].veterans) expect(state.heroes[heroId]).toMatchObject({ level: 5, legacy: { stat, points: 4 } });
    }
    expect(state.heroes.h_a.legacy).toBeUndefined();
    expect(state.consumables).toMatchObject({ po_petite: expect.any(Number), po_grande: expect.any(Number) });
    // celui qui était déjà là garde le sien
    const mine = promote(camp(troop("t1", { deeds: { agilite: 9 } }))).state;
    expect(cheatMax(C, mine, T0).heroes.v_a1.legacy).toEqual({ stat: "agilite", points: 4 });
  });

  it("le contenu d'essai n'est pas modifié", () => {
    const before = cloneContent(C);
    promote(camp(troop("t1")));
    expect(C).toEqual(before);
  });
});
