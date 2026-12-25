// Équipes sur le CONTENU D'ESSAI : le contrat « c_equipe » (40 s, difficulté 20, 30 XP, 9 pièces ;
// 3 héros, 2 bataillons, 2 consommables ; caractéristiques « t_gros » et « t_foule »).
// Capacités d'essai : h_a « cap_gros » (+5 contre t_gros), h_b « cap_avec_a » (+3 si h_a est là),
// h_c « cap_par_troupe » (+2 par bataillon) ; tr_a « cap_foule » (+4 contre t_foule) et « cap_rare »
// (contre une caractéristique qu'aucune mission ne porte). Aucune valeur du contenu réel ici.
import { cloneContent, FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { addHero } from "./companions";
import { buyConsumable, checkBuyConsumable, consumableStock, durationFactor, spendConsumables, troopLossFactor } from "./consumables";
import { checkStart, collectMission, eligibleHeroes, estimateChance, startMission, teamBreakdown, tickMissions } from "./missions";
import { equipItem, successChance } from "./progression";
import { heroPower } from "./stats";
import { activeInstanceOfHero, activeInstanceOfTroop, effectiveMission, instanceHeroIds, isHeroBusy, isTroopBusy } from "./story";
import { abilityBonus, normalizeParty, partyDurationMs, partyOfInstance, teamPower, unlockedAbilities } from "./team";
import { findTroop } from "./troops";
import { GameContent, GameState, MissionResult, Party, PartyInput, StartError, TroopState } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const WIN = () => 0;
const LOSE = () => 0.999;
const T0 = 1_800_000_000_000;

const troop = (id: string, over: Partial<TroopState> = {}): TroopState => ({ id, typeId: "tr_a", count: 8, level: 1, xp: 0, ...over });

/** Partie d'essai avec ces bataillons et ce stock de consommables. */
function camp(troops: TroopState[] = [], consumables: Record<string, number> = {}, content: GameContent = C): GameState {
  return { ...newTeam(content), troops, nextTroopSeq: troops.length + 1, consumables };
}

function start(state: GameState, missionId: string, party: PartyInput, rng = WIN, now = T0, content: GameContent = C) {
  const r = startMission(content, state, missionId, party, null, now, rng);
  if (!r.ok) throw new Error(`lancement refusé : ${r.error}`);
  expect(checkInvariants(content, r.state)).toEqual([]);
  return r;
}

/** Lance, attend la fin, collecte. */
function play(state: GameState, party: PartyInput, success = true, content: GameContent = C, missionId = "c_equipe"): { state: GameState; result: MissionResult; at: number } {
  const started = start(state, missionId, party, success ? WIN : LOSE, T0, content);
  const at = started.instance.endTime;
  const collected = collectMission(content, tickMissions(started.state, at), started.instance.id, at);
  if (!collected.result) throw new Error("collecte sans résultat");
  expect(checkInvariants(content, collected.state)).toEqual([]);
  return { state: collected.state, result: collected.result, at };
}

describe("forme d'une équipe", () => {
  it("une chaîne = ce héros seul ; une équipe incomplète reçoit des listes vides", () => {
    expect(normalizeParty("h_a")).toEqual({ heroIds: ["h_a"], troopIds: [], consumableIds: [] });
    expect(normalizeParty({ heroIds: ["h_a", "h_b"] })).toEqual({ heroIds: ["h_a", "h_b"], troopIds: [], consumableIds: [] });
    expect(normalizeParty({ heroIds: ["h_a"], troopIds: ["t1"], consumableIds: ["co_force"] })).toEqual({
      heroIds: ["h_a"],
      troopIds: ["t1"],
      consumableIds: ["co_force"],
    });
  });

  it("une valeur illisible donne une équipe vide, jamais d'exception", () => {
    const empty = { heroIds: [], troopIds: [], consumableIds: [] };
    for (const bad of [null, undefined, 42, [], {}, { heroIds: "h_a" }, { heroIds: [1, null, {}] }] as unknown as PartyInput[]) {
      expect(normalizeParty(bad)).toEqual(empty);
    }
  });
});

describe("lancer une mission en équipe", () => {
  it("l'instance garde toute l'équipe ; le chef est le premier héros", () => {
    const state = camp([troop("t1"), troop("t2")], { co_force: 2, co_duree: 1 });
    const party: Party = { heroIds: ["h_c", "h_a"], troopIds: ["t2", "t1"], consumableIds: ["co_force"] };
    const { state: next, instance } = start(state, "c_equipe", party);
    expect(instance).toMatchObject({
      id: "i1",
      missionId: "c_equipe",
      heroId: "h_c",
      heroIds: ["h_c", "h_a"],
      troopIds: ["t2", "t1"],
      consumableIds: ["co_force"],
      startTime: T0,
      endTime: T0 + 40_000,
      status: "in_progress",
    });
    expect(instanceHeroIds(instance)).toEqual(["h_c", "h_a"]);
    expect(partyOfInstance(instance)).toEqual(party);
    // tous les héros et tous les bataillons de l'équipe sont occupés, les autres non
    expect([isHeroBusy(next, "h_a"), isHeroBusy(next, "h_b"), isHeroBusy(next, "h_c")]).toEqual([true, false, true]);
    expect(activeInstanceOfHero(next, "h_a")).toEqual(instance);
    expect([isTroopBusy(next, "t1"), isTroopBusy(next, "t2")]).toEqual([true, true]);
    expect(activeInstanceOfTroop(next, "t1")).toEqual(instance);
    expect(eligibleHeroes(C, next, "c_simple", T0)).toEqual(["h_b"]);
    // points de vie figés jusqu'au retour, pour chaque héros de l'équipe
    expect(next.heroes.h_a.hpAt).toBe(T0 + 40_000);
    expect(next.heroes.h_c.hpAt).toBe(T0 + 40_000);
    expect(next.heroes.h_b.hpAt).toBe(0);
    expect(state.missions).toEqual([]); // l'état d'origine n'est pas modifié
  });

  it("la forme d'avant les équipes reste valable : un id de héros, seul", () => {
    const alone = start(newTeam(C), "c_equipe", "h_a").instance;
    const asParty = start(newTeam(C), "c_equipe", { heroIds: ["h_a"] }).instance;
    expect(alone).toEqual(asParty);
    expect(alone).toMatchObject({ heroId: "h_a", heroIds: ["h_a"], troopIds: [], consumableIds: [] });
  });

  it("le tirage se fait sur la chance de l'équipe entière", () => {
    const state = newTeam(C);
    const chance = estimateChance(C, state, "c_equipe", { heroIds: ["h_a", "h_b"] }, null);
    expect(chance).toBeCloseTo(29 / 49);
    expect(start(state, "c_equipe", { heroIds: ["h_a", "h_b"] }, () => chance - 0.001).instance.willSucceed).toBe(true);
    expect(start(state, "c_equipe", { heroIds: ["h_a", "h_b"] }, () => chance).instance.willSucceed).toBe(false);
  });

  it("deux équipes mènent le même contrat en même temps, sans membre commun", () => {
    let state = camp([troop("t1"), troop("t2")]);
    state = start(state, "c_equipe", { heroIds: ["h_a"], troopIds: ["t1"] }).state;
    expect(checkStart(C, state, "c_equipe", { heroIds: ["h_b"], troopIds: ["t1"] }, null, T0)).toBe("troop_busy");
    expect(checkStart(C, state, "c_equipe", { heroIds: ["h_b", "h_a"] }, null, T0)).toBe("hero_busy");
    state = start(state, "c_equipe", { heroIds: ["h_b", "h_c"], troopIds: ["t2"] }).state;
    expect(state.missions.map((m) => m.heroIds)).toEqual([["h_a"], ["h_b", "h_c"]]);
    expect(checkInvariants(C, state)).toEqual([]);
  });
});

describe("checkStart : toutes les raisons d'un lancement d'équipe interdit", () => {
  const base = camp([troop("t1"), troop("t2"), troop("t3", { typeId: "tr_b", count: 5 })], { co_force: 1, co_duree: 1, co_armes: 1 });
  const woundedB: GameState = { ...base, heroes: { ...base.heroes, h_b: { ...base.heroes.h_b, hp: 3, hpAt: T0 } } };
  const busy = start(base, "c_simple", "h_c").state;
  const troopAway = start(base, "c_equipe", { heroIds: ["h_c"], troopIds: ["t1"] }).state;
  const orphanTroop: GameState = { ...base, troops: [...base.troops, troop("t4", { typeId: "fantome" })], nextTroopSeq: 5 };

  const cases: [string, GameState, string, PartyInput, StartError | null][] = [
    ["permis : trois héros, deux bataillons, deux consommables", base, "c_equipe", { heroIds: ["h_a", "h_b", "h_c"], troopIds: ["t1", "t3"], consumableIds: ["co_force", "co_duree"] }, null],
    ["permis : un héros seul", base, "c_equipe", { heroIds: ["h_b"] }, null],
    ["aucun héros : des bataillons ne partent jamais seuls", base, "c_equipe", { heroIds: [], troopIds: ["t1"] }, "no_hero"],
    ["aucun héros : équipe vide", base, "c_equipe", { heroIds: [] }, "no_hero"],
    ["trop de héros pour les emplacements", base, "c_simple", { heroIds: ["h_a", "h_b"] }, "too_many_heroes"],
    ["trop de bataillons", base, "c_equipe", { heroIds: ["h_a"], troopIds: ["t1", "t2", "t3"] }, "too_many_troops"],
    ["aucun emplacement de bataillon", base, "c_simple", { heroIds: ["h_a"], troopIds: ["t1"] }, "too_many_troops"],
    ["trop de consommables", base, "c_equipe", { heroIds: ["h_a"], consumableIds: ["co_force", "co_duree", "co_armes"] }, "too_many_consumables"],
    ["aucun emplacement de consommable", base, "c_simple", { heroIds: ["h_a"], consumableIds: ["co_force"] }, "too_many_consumables"],
    ["le même héros deux fois", base, "c_equipe", { heroIds: ["h_a", "h_a"] }, "duplicate_member"],
    ["le même bataillon deux fois", base, "c_equipe", { heroIds: ["h_a"], troopIds: ["t1", "t1"] }, "duplicate_member"],
    ["le même consommable deux fois (un seul de chaque par mission)", base, "c_equipe", { heroIds: ["h_a"], consumableIds: ["co_force", "co_force"] }, "duplicate_member"],
    ["héros inconnu dans l'équipe", base, "c_equipe", { heroIds: ["h_a", "personne"] }, "unknown_hero"],
    ["héros occupé dans l'équipe", busy, "c_equipe", { heroIds: ["h_a", "h_c"] }, "hero_busy"],
    ["héros blessé dans l'équipe", woundedB, "c_equipe", { heroIds: ["h_a", "h_b"] }, "hero_wounded"],
    ["bataillon inconnu", base, "c_equipe", { heroIds: ["h_a"], troopIds: ["t9"] }, "unknown_troop"],
    ["bataillon d'un type disparu du contenu", orphanTroop, "c_equipe", { heroIds: ["h_a"], troopIds: ["t4"] }, "unknown_troop"],
    ["bataillon déjà en mission", troopAway, "c_equipe", { heroIds: ["h_a"], troopIds: ["t1"] }, "troop_busy"],
    ["consommable inconnu", base, "c_equipe", { heroIds: ["h_a"], consumableIds: ["fantome"] }, "unknown_consumable"],
    ["consommable absent du stock", base, "c_equipe", { heroIds: ["h_a"], consumableIds: ["co_pertes"] }, "consumable_missing"],
    ["mission inconnue (avant toute autre raison)", base, "fantome", { heroIds: [] }, "unknown_mission"],
    ["mission verrouillée (avant toute autre raison)", base, "h2", { heroIds: [] }, "locked"],
  ];

  it.each(cases)("%s", (_name, state, missionId, party, expected) => {
    expect(checkStart(C, state, missionId, party, null, T0)).toBe(expected);
    expect(teamBreakdown(C, state, missionId, party, null, T0).error).toBe(expected);
    const result = startMission(C, state, missionId, party, null, T0, WIN);
    if (expected === null) expect(result.ok).toBe(true);
    else expect(result).toEqual({ ok: false, error: expected });
  });

  it("un lancement refusé ne consomme rien et ne change rien", () => {
    const refused = startMission(C, base, "c_equipe", { heroIds: ["h_a"], troopIds: ["t9"], consumableIds: ["co_force"] }, null, T0, WIN);
    expect(refused).toEqual({ ok: false, error: "unknown_troop" });
    expect(base.consumables).toEqual({ co_force: 1, co_duree: 1, co_armes: 1 });
  });

  it("héros imposé : il doit être dans l'équipe, pas forcément en chef", () => {
    const content = cloneContent();
    content.missions.h1.heroSlots = 2;
    const state = newTeam(content);
    expect(checkStart(content, state, "h1", { heroIds: ["h_b"] }, null, T0)).toBe("wrong_hero");
    expect(checkStart(content, state, "h1", { heroIds: ["h_b", "h_c"] }, null, T0)).toBe("wrong_hero");
    expect(checkStart(content, state, "h1", { heroIds: ["h_a"] }, null, T0)).toBeNull();
    expect(checkStart(content, state, "h1", { heroIds: ["h_b", "h_a"] }, null, T0)).toBeNull();
    // les compagnons possibles : tous les héros disponibles, tant que le héros imposé l'est
    expect(eligibleHeroes(content, state, "h1", T0)).toEqual(["h_a", "h_b", "h_c"]);
    expect(eligibleHeroes(C, newTeam(C), "h1", T0)).toEqual(["h_a"]); // un seul emplacement : lui seul
    const away = startMission(content, state, "c_simple", "h_a", null, T0, WIN);
    if (!away.ok) throw new Error(away.error);
    expect(eligibleHeroes(content, away.state, "h1", T0)).toEqual([]); // sans lui, personne ne peut la lancer
  });

  it("ne lève jamais, quelles que soient les valeurs reçues", () => {
    const weird = [null, undefined, "", 42, {}, [], "__proto__", { heroIds: null }, { heroIds: ["h_a"], troopIds: "t1" }, { heroIds: [{}], consumableIds: [null] }];
    for (const party of weird as unknown as PartyInput[]) {
      expect(() => startMission(C, base, "c_equipe", party, null, T0, WIN)).not.toThrow();
      expect(() => teamBreakdown(C, base, "c_equipe", party, null, T0)).not.toThrow();
      expect(() => estimateChance(C, base, "c_equipe", party, null)).not.toThrow();
    }
  });
});

describe("puissance d'équipe et capacités", () => {
  it("un héros seul sur une mission sans caractéristique : exactement sa puissance d'avant les équipes", () => {
    const state = newTeam(C);
    for (const heroId of ["h_a", "h_b", "h_c"]) {
      const team = teamPower(C, state, C.missions.c_simple, heroId);
      expect(team.total).toBe(heroPower(C, state, heroId));
      expect(team).toMatchObject({ troops: 0, abilities: 0, consumables: 0 });
      expect(estimateChance(C, state, "c_simple", heroId, null)).toBe(successChance(C, heroPower(C, state, heroId), 10));
    }
  });

  it("capacité « contre une caractéristique » : active seulement si la mission la porte", () => {
    const state = newTeam(C);
    expect(teamPower(C, state, C.missions.c_equipe, "h_a").total).toBe(12 + 5);
    expect(estimateChance(C, state, "c_equipe", "h_a", null)).toBeCloseTo(17 / 37);
    expect(teamPower(C, state, C.missions.c_simple, "h_a").total).toBe(12);
    const without = cloneContent();
    without.missions.c_equipe.traits = ["t_foule"];
    expect(teamPower(without, state, without.missions.c_equipe, "h_a").total).toBe(12);
  });

  it("capacité « avec ce héros » : active seulement s'il est dans l'équipe", () => {
    const state = newTeam(C);
    expect(teamPower(C, state, C.missions.c_equipe, "h_b").total).toBe(9); // h_a n'est pas là
    expect(teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_b", "h_c"] }).total).toBe(9 + 20);
    expect(teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_b", "h_a"] }).total).toBe(9 + 12 + 5 + 3);
  });

  it("capacité « par bataillon » : puissance × nombre de bataillons présents", () => {
    const state = camp([troop("t1"), troop("t2")]);
    const simple = cloneContent();
    simple.missions.c_equipe.traits = []; // sans caractéristique : seules les capacités d'équipe jouent
    const m = simple.missions.c_equipe;
    expect(teamPower(simple, state, m, { heroIds: ["h_c"] }).total).toBe(20);
    expect(teamPower(simple, state, m, { heroIds: ["h_c"], troopIds: ["t1"] }).total).toBe(20 + 4 + 2);
    expect(teamPower(simple, state, m, { heroIds: ["h_c"], troopIds: ["t1", "t2"] }).total).toBe(20 + 8 + 4);
    expect(teamPower(simple, state, m, { heroIds: ["h_a"], troopIds: ["t1", "t2"] }).total).toBe(12 + 8); // h_a n'a pas cette capacité
  });

  it("les bataillons apportent leur puissance et leurs propres capacités", () => {
    const state = camp([troop("t1"), troop("t2", { count: 4, level: 2 }), troop("t3", { typeId: "tr_b", count: 5 })]);
    const m = C.missions.c_equipe;
    // t1 : 4 + « cap_foule » 4 ; « cap_rare » ne s'applique à aucune mission
    expect(teamPower(C, state, m, { heroIds: ["h_b"], troopIds: ["t1"] }).total).toBe(9 + 4 + 4);
    // t2 : round((4 + 2) × 4 / 8) = 3, + « cap_foule » 4
    expect(teamPower(C, state, m, { heroIds: ["h_b"], troopIds: ["t2"] }).total).toBe(9 + 3 + 4);
    // t3 (tr_b) : 9, sans capacité
    expect(teamPower(C, state, m, { heroIds: ["h_b"], troopIds: ["t3"] }).total).toBe(9 + 9);
  });

  it("chaque capacité de chaque participant est évaluée une fois : le détail ligne par ligne", () => {
    const state = camp([troop("t1"), troop("t2")]);
    const team = teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_c", "h_a", "h_b"], troopIds: ["t1", "t2"] });
    expect(team.lines.map((l) => [l.kind, l.name, l.amount])).toEqual([
      ["hero", "Le Héros C", 20],
      ["hero", "Héros A", 12],
      ["hero", "Héros B", 9],
      ["troop", "Troupe A", 4],
      ["troop", "Troupe A", 4],
      ["ability", "Par bataillon", 4],
      ["ability", "Contre les gros", 5],
      ["ability", "Avec A", 3],
      ["ability", "Contre la foule", 4],
      ["ability", "Contre le rare", 0],
      ["ability", "Contre la foule", 4],
      ["ability", "Contre le rare", 0],
    ]);
    expect(team).toMatchObject({ heroes: 41, troops: 8, abilities: 20, consumables: 0, total: 69 });
    const abilities = team.lines.filter((l) => l.kind === "ability");
    expect(abilities.map((l) => l.kind === "ability" && l.active)).toEqual([true, true, true, true, false, true, false]);
    expect(abilities.map((l) => l.kind === "ability" && `${l.owner.kind}:${l.owner.id}`)).toEqual([
      "hero:h_c",
      "hero:h_a",
      "hero:h_b",
      "troop:t1",
      "troop:t1",
      "troop:t2",
      "troop:t2",
    ]);
    const hero = team.lines[1];
    expect(hero.kind === "hero" && hero.detail).toEqual({ stat: "force", base: 10, level: 0, equipment: 2, gift: 0, path: 0, total: 12 });
  });

  it("abilityBonus : tous les types d'effet, sur les données seules", () => {
    const m = C.missions.c_equipe;
    expect(abilityBonus(C.abilities.cap_gros, m, ["h_a"], 0)).toBe(5);
    expect(abilityBonus(C.abilities.cap_rare, m, ["h_a"], 3)).toBe(0);
    expect(abilityBonus(C.abilities.cap_par_troupe, m, ["h_c"], 0)).toBe(0);
    expect(abilityBonus(C.abilities.cap_par_troupe, m, ["h_c"], 3)).toBe(6);
    expect(abilityBonus(C.abilities.cap_avec_a, m, ["h_b"], 2)).toBe(0);
    expect(abilityBonus(C.abilities.cap_avec_a, m, ["h_b", "h_a"], 0)).toBe(3);
    expect(abilityBonus(C.abilities.cap_magie, m, ["h_a"], 0)).toBe(0); // la mission demande la Force
    expect(abilityBonus(C.abilities.cap_magie, { ...m, stat: "magie" }, ["h_a"], 0)).toBe(6);
    expect(abilityBonus({ ...C.abilities.cap_magie, effect: { type: "always", power: 2 } }, m, [], 0)).toBe(2);
  });

  it("aucune règle n'est liée à un identifiant : donner la capacité à un autre héros la déplace", () => {
    const swapped = cloneContent();
    swapped.heroes.h_a.abilities = [];
    swapped.heroes.h_c.abilities = [{ abilityId: "cap_gros", level: 1 }];
    const state = newTeam(swapped);
    expect(teamPower(swapped, state, swapped.missions.c_equipe, "h_a").total).toBe(12);
    expect(teamPower(swapped, state, swapped.missions.c_equipe, "h_c").total).toBe(20 + 5);
  });

  it("membres inconnus et doublons sont ignorés par le calcul (checkStart les refuse) ; jamais NaN", () => {
    const state = camp([troop("t1")]);
    const team = teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_a", "h_a", "personne"], troopIds: ["t1", "t1", "t9"], consumableIds: ["fantome"] });
    expect(team.total).toBe(12 + 5 + 4 + 4);
    expect(estimateChance(C, state, "fantome", "h_a", null)).toBe(0);
    expect(teamPower(C, state, C.missions.c_equipe, { heroIds: [] }).total).toBe(0);
    expect(estimateChance(C, state, "c_equipe", { heroIds: [] }, null)).toBe(0.1); // puissance 0 : chance minimale
  });

  it("teamBreakdown : puissance, difficulté, chance, durée, pertes et raison du refus, en un seul appel", () => {
    const state = camp([troop("t1")], { co_duree: 1, co_pertes: 1 });
    const party: Party = { heroIds: ["h_a", "h_b"], troopIds: ["t1"], consumableIds: ["co_duree", "co_pertes"] };
    const view = teamBreakdown(C, state, "c_equipe", party, null, T0);
    expect(view).toMatchObject({
      heroes: 21,
      troops: 4,
      abilities: 5 + 3 + 4,
      consumables: 0,
      total: 37,
      power: 37,
      difficulty: 20,
      durationMs: 20_000,
      troopLossFactor: 0.5,
      error: null,
    });
    expect(view.chance).toBeCloseTo(37 / 57);
    expect(view.chance).toBe(estimateChance(C, state, "c_equipe", party, null)); // c'est le calcul du tirage
    expect(view.lines.filter((l) => l.kind === "consumable").map((l) => [l.name, l.amount])).toEqual([["Durée", 0], ["Pertes", 0]]);
    // l'option compte dans la difficulté
    expect(teamBreakdown(C, state, "c_choix", "h_a", "dur", T0)).toMatchObject({ power: 12, difficulty: 20, durationMs: 20_000, error: null });
    expect(teamBreakdown(C, state, "c_choix", "h_a", null, T0).error).toBe("choice_required");
    expect(teamBreakdown(C, state, "fantome", "h_a", null, T0)).toMatchObject({ lines: [], power: 0, chance: 0, durationMs: 0, error: "unknown_mission" });
  });
});

describe("bonus du meneur", () => {
  /** L'équipe d'essai avec h_d (Meneur 5, Force 3 + 2 d'arme), et ces bataillons. */
  const led = (troops: TroopState[], over: Partial<GameState> = {}): GameState => ({ ...addHero(C, camp(troops), "h_d", T0), ...over });
  const m = C.missions.c_equipe;

  it("les bataillons comptent pour leurs points × (1 + Meneur × leadershipPerPoint), arrondi", () => {
    const team = teamPower(C, led([troop("t1"), troop("t2", { typeId: "tr_b", count: 5 })]), m, { heroIds: ["h_d"], troopIds: ["t1", "t2"] });
    // (4 + 9) × 5 × 0,1 = 6,5 -> 7
    expect(team.lines.find((l) => l.kind === "leader")).toEqual({ kind: "leader", heroId: "h_d", name: C.heroes.h_d.name, amount: 7 });
    expect(team).toMatchObject({ heroes: 5, troops: 13 + 7, abilities: 4, total: 5 + 20 + 4 });
    expect(team.lines.map((l) => l.kind)).toEqual(["hero", "troop", "troop", "leader", "ability", "ability"]);
  });

  it("un seul meneur compte, le meilleur de l'équipe : les points ne s'additionnent pas", () => {
    const flags = { rencontre_h_b: "ruse", rencontre_h_d: "chef" }; // h_b : Meneur 1 ; h_d : 5 + 2
    const state = led([troop("t1", { typeId: "tr_b", count: 5 })], { flags });
    const leader = (heroIds: string[]) => teamPower(C, state, m, { heroIds, troopIds: ["t1"] }).lines.find((l) => l.kind === "leader");
    expect(leader(["h_b"])).toMatchObject({ heroId: "h_b", amount: 1 }); // 9 × 0,1
    for (const heroIds of [["h_b", "h_d"], ["h_d", "h_b"]]) expect(leader(heroIds)).toMatchObject({ heroId: "h_d", amount: 6 }); // 9 × 0,7
  });

  it("ni ligne ni bonus sans bataillon, sans point de Meneur, ou si le bonus s'arrondit à zéro", () => {
    const kinds = (state: GameState, party: Party) => teamPower(C, state, m, party).lines.map((l) => l.kind);
    expect(kinds(led([]), { heroIds: ["h_d"], troopIds: [], consumableIds: [] })).not.toContain("leader");
    expect(kinds(led([troop("t1")]), { heroIds: ["h_a", "h_b", "h_c"], troopIds: ["t1"], consumableIds: [] })).not.toContain("leader");
    const gifted = led([troop("t1")], { flags: { rencontre_h_b: "ruse" } });
    expect(kinds(gifted, { heroIds: ["h_b"], troopIds: ["t1"], consumableIds: [] })).not.toContain("leader"); // 4 × 0,1 = 0,4
  });

  it("la règle vient des données : leadershipPerPoint à 0 supprime le bonus", () => {
    const state = led([troop("t1")]);
    const party = { heroIds: ["h_d"], troopIds: ["t1"] };
    expect(teamPower(withRules({ leadershipPerPoint: 0 }), state, m, party).troops).toBe(4);
    expect(teamPower(withRules({ leadershipPerPoint: 1 }), state, m, party).troops).toBe(4 + 20);
  });

  it("l'équipement de meneur compte aussi", () => {
    const state = camp([troop("t1", { typeId: "tr_b", count: 5 })]);
    const party = { heroIds: ["h_a"], troopIds: ["t1"] };
    expect(teamPower(C, state, m, party).troops).toBe(9);
    const armed = equipItem(C, { ...state, inventory: { ...state.inventory, arme_nuit: 1 } }, "h_a", "arme_nuit"); // Meneur 1
    expect(teamPower(C, armed, m, party).troops).toBe(10);
  });
});

describe("mission de Meneur", () => {
  const opened = { h1: { successes: 1, failures: 0, declines: 0 } };
  const troops = [troop("t1"), troop("t2", { typeId: "tr_c", count: 4 })];

  it("les héros apportent leur Meneur, chaque bataillon sa meilleure caractéristique, puis le bonus s'applique", () => {
    const state = { ...addHero(C, camp(troops), "h_d", T0), stats: opened };
    const view = teamBreakdown(C, state, "c_meneur", { heroIds: ["h_d", "h_a"], troopIds: ["t1", "t2"] }, null, T0);
    expect(view.lines.map((l) => [l.kind, l.amount])).toEqual([
      ["hero", 5], ["hero", 0], // h_a n'a aucun point de Meneur
      ["troop", 4], ["troop", 7], // Force pour l'un, Magie pour l'autre
      ["leader", 6], // 11 × 0,5 = 5,5
      ["ability", 0], ["ability", 0], ["ability", 0],
    ]);
    expect(view).toMatchObject({ error: null, power: 22, difficulty: 12, chance: successChance(C, 22, 12) });
  });

  it("sur une mission de Magie, le même bataillon de Force n'apporte rien", () => {
    const state = { ...camp(troops), stats: opened };
    const magie = effectiveMission(C.missions.c_approches, "rituel");
    expect(teamPower(C, state, magie, { heroIds: ["h_a"], troopIds: ["t1"] }).troops).toBe(0);
    expect(teamPower(C, state, magie, { heroIds: ["h_a"], troopIds: ["t2"] }).troops).toBe(7);
  });
});

describe("capacités apprises en montant de niveau", () => {
  it("une capacité n'agit qu'à partir de son niveau, et seulement sur sa caractéristique", () => {
    const at = (level: number): GameState => {
      const state = camp();
      return { ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level } } };
    };
    expect([1, 2, 3, 5].map((level) => unlockedAbilities(C, at(level), "h_a"))).toEqual([
      ["cap_gros"], ["cap_gros"], ["cap_gros", "cap_magie"], ["cap_gros", "cap_magie"],
    ]);
    const rituel = effectiveMission(C.missions.c_approches, "rituel");
    expect(teamPower(C, at(2), rituel, "h_a").abilities).toBe(0);
    expect(teamPower(C, at(3), rituel, "h_a").abilities).toBe(6);
    expect(teamPower(C, at(3), C.missions.c_simple, "h_a").abilities).toBe(0); // Force
    expect(unlockedAbilities(C, camp(), "h_d")).toEqual([]); // pas dans l'équipe
  });
});

describe("partage de l'XP et de l'or", () => {
  it("un héros seul reçoit toute l'XP, comme avant les équipes", () => {
    const { result, state } = play(newTeam(C), "h_a");
    expect(result.xpGained).toBe(30);
    expect(result.heroes.map((h) => [h.heroId, h.xpGained])).toEqual([["h_a", 30]]);
    expect(state.heroes.h_a.xp).toBe(30);
  });

  it("l'XP est partagée à parts égales entre les héros présents, arrondie en dessous", () => {
    const two = play(newTeam(C), { heroIds: ["h_a", "h_b"] });
    expect(two.result.heroes.map((h) => [h.heroId, h.xpGained])).toEqual([["h_a", 15], ["h_b", 15]]);
    expect([two.state.heroes.h_a.xp, two.state.heroes.h_b.xp, two.state.heroes.h_c.xp]).toEqual([15, 15, 0]);
    const three = play(newTeam(C), { heroIds: ["h_c", "h_a", "h_b"] });
    expect(three.result.heroes.map((h) => h.xpGained)).toEqual([10, 10, 10]);
    // échec : 30 / 4 = 7, puis 7 / 2 = 3 chacun (le reste est perdu)
    const failed = play(newTeam(C), { heroIds: ["h_a", "h_b"] }, false);
    expect(failed.result.heroes.map((h) => h.xpGained)).toEqual([3, 3]);
    expect(failed.result.heroes.map((h) => [h.hpLost, h.hpAfter])).toEqual([[5, 15], [3, 7]]);
  });

  it("les champs simples du résultat décrivent le CHEF ; chaque héros a sa ligne (niveaux compris)", () => {
    let state = newTeam(C);
    state = { ...state, heroes: { ...state.heroes, h_b: { ...state.heroes.h_b, xp: 40 } } };
    const { result } = play(state, { heroIds: ["h_c", "h_b"] });
    expect(result).toMatchObject({ heroId: "h_c", xpGained: 15, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 15, leveledUp: false });
    expect(result.heroes).toEqual([
      { heroId: "h_c", xpGained: 15, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 15, leveledUp: false, hpLost: 0, hpAfter: 16 },
      { heroId: "h_b", xpGained: 15, levelBefore: 1, xpBefore: 40, levelAfter: 2, xpAfter: 5, leveledUp: true, hpLost: 0, hpAfter: 10 },
    ]);
  });

  it("l'or va au pot commun, une seule fois quel que soit le nombre de héros ; le journal nomme le chef", () => {
    const { state, result, at } = play(newTeam(C), { heroIds: ["h_b", "h_a", "h_c"] });
    expect(result.goldGained).toBe(9);
    expect(state.gold).toBe(12 + 9);
    expect(state.journal).toEqual([{ at, missionId: "c_equipe", heroId: "h_b", optionId: null, outcome: "success" }]);
    expect(state.stats.c_equipe).toEqual({ successes: 1, failures: 0, declines: 0 });
    expect(state.missions).toEqual([]);
    expect([isHeroBusy(state, "h_a"), isHeroBusy(state, "h_b"), isHeroBusy(state, "h_c")]).toEqual([false, false, false]);
  });

  it("l'objet de récompense va à l'inventaire commun, une seule fois pour toute l'équipe", () => {
    const content = cloneContent();
    content.missions.c_equipe.itemReward = "bijou_y";
    const first = play(newTeam(content), { heroIds: ["h_a", "h_b"] }, true, content);
    expect(first.result.itemsGained).toEqual(["bijou_y"]);
    expect(first.state.inventory.bijou_y).toBe(1);
    const second = play(first.state, { heroIds: ["h_c"] }, true, content);
    expect(second.result).toMatchObject({ itemsGained: [], duplicateItem: "bijou_y" });
    expect(second.state.inventory.bijou_y).toBe(1);
  });
});

describe("bataillons en mission", () => {
  it("réussite : part d'XP, pertes légères ; le bataillon rentre au camp", () => {
    const { state, result } = play(camp([troop("t1")]), { heroIds: ["h_a"], troopIds: ["t1"] });
    expect(result.troops).toEqual([
      { troopId: "t1", typeId: "tr_a", xpGained: 7, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 7, countBefore: 8, losses: 2, countAfter: 6, disbanded: false },
    ]);
    expect(state.troops).toEqual([{ id: "t1", typeId: "tr_a", count: 6, level: 1, xp: 7, deeds: { force: 1 } }]); // il se souvient de la réussite
    expect(isTroopBusy(state, "t1")).toBe(false);
    expect(result.xpGained).toBe(30); // les bataillons ne prennent rien sur la part des héros
  });

  it("échec : pertes lourdes, et la part d'XP d'un échec", () => {
    const { state, result } = play(camp([troop("t1")]), { heroIds: ["h_a"], troopIds: ["t1"] }, false);
    expect(result.troops).toEqual([
      { troopId: "t1", typeId: "tr_a", xpGained: 1, levelBefore: 1, xpBefore: 0, levelAfter: 1, xpAfter: 1, countBefore: 8, losses: 4, countAfter: 4, disbanded: false },
    ]);
    expect(state.troops).toEqual([{ id: "t1", typeId: "tr_a", count: 4, level: 1, xp: 1 }]);
  });

  it("chaque bataillon présent reçoit la part entière (elle n'est pas divisée entre eux)", () => {
    const { result } = play(camp([troop("t1"), troop("t2", { typeId: "tr_b", count: 5 })]), { heroIds: ["h_a"], troopIds: ["t1", "t2"] });
    expect(result.troops.map((t) => [t.troopId, t.xpGained, t.losses])).toEqual([["t1", 7, 2], ["t2", 7, 1]]);
  });

  it("un bataillon expérimenté perd moins ; les pertes se calculent sur le niveau qu'il avait en mission", () => {
    const veteran = play(camp([troop("t1", { level: 2 })]), { heroIds: ["h_a"], troopIds: ["t1"] }, false);
    expect(veteran.result.troops[0]).toMatchObject({ losses: 3, countAfter: 5 });
    // 35 XP + 7 = niveau 2 À LA COLLECTE : les pertes restent celles d'un niveau 1
    const promoted = play(camp([troop("t1", { xp: 35 })]), { heroIds: ["h_a"], troopIds: ["t1"] });
    expect(promoted.result.troops[0]).toMatchObject({ levelBefore: 1, xpBefore: 35, levelAfter: 2, xpAfter: 2, losses: 2, countAfter: 6 });
    expect(promoted.state.troops[0]).toEqual({ id: "t1", typeId: "tr_a", count: 6, level: 2, xp: 2, deeds: { force: 1 } });
  });

  it("effectif tombé à 0 : le bataillon est dissous et retiré de l'état, les autres restent", () => {
    const state = camp([troop("t1", { count: 1 }), troop("t2")]);
    const { state: next, result } = play(state, { heroIds: ["h_a"], troopIds: ["t1", "t2"] }, false);
    expect(result.troops[0]).toMatchObject({ troopId: "t1", countBefore: 1, losses: 1, countAfter: 0, disbanded: true });
    expect(result.troops[1]).toMatchObject({ troopId: "t2", countAfter: 4, disbanded: false });
    expect(next.troops.map((t) => t.id)).toEqual(["t2"]);
    expect(findTroop(next, "t1")).toBeUndefined();
    expect(next.nextTroopSeq).toBe(3); // son id ne sera pas réutilisé
  });

  it("un bataillon resté au camp ne gagne ni ne perd rien", () => {
    const state = camp([troop("t1"), troop("t2")]);
    const { state: next } = play(state, { heroIds: ["h_a"], troopIds: ["t1"] }, false);
    expect(next.troops.find((t) => t.id === "t2")).toBe(state.troops[1]);
  });

  it("un bataillon disparu entre le lancement et la collecte est ignoré, sans erreur", () => {
    const started = start(camp([troop("t1")]), "c_equipe", { heroIds: ["h_a"], troopIds: ["t1"] });
    const gone = { ...tickMissions(started.state, started.instance.endTime), troops: [] };
    const { result, state } = collectMission(C, gone, started.instance.id, started.instance.endTime);
    expect(result?.troops).toEqual([]);
    expect(state.troops).toEqual([]);
  });
});

describe("consommables", () => {
  it("achat : un exemplaire contre son coût en or commun", () => {
    const state = newTeam(C);
    const r = buyConsumable(C, state, "co_force");
    if (!r.ok) throw new Error(r.error);
    expect(r.count).toBe(1);
    expect(r.state.gold).toBe(12 - 5);
    expect(r.state.consumables).toEqual({ co_force: 1 });
    expect(state.consumables).toEqual({}); // l'état d'origine n'est pas modifié
    const again = buyConsumable(C, r.state, "co_force");
    expect(again.ok && again.count).toBe(2);
    expect(consumableStock(r.state, "co_force")).toBe(1);
    expect(consumableStock(r.state, "co_duree")).toBe(0);
    expect(checkInvariants(C, r.state)).toEqual([]);
  });

  it("achat refusé : consommable inconnu, pas assez d'or", () => {
    expect(buyConsumable(C, newTeam(C), "fantome")).toEqual({ ok: false, error: "unknown_consumable" });
    expect(buyConsumable(C, newTeam(C), "constructor")).toEqual({ ok: false, error: "unknown_consumable" });
    const poor = { ...newTeam(C), gold: 4 };
    expect(checkBuyConsumable(C, poor, "co_force")).toBe("not_enough_gold");
    expect(buyConsumable(C, poor, "co_force")).toEqual({ ok: false, error: "not_enough_gold" });
    expect(checkBuyConsumable(C, poor, "co_duree")).toBeNull(); // 4 pièces : le prix exact suffit
  });

  it("consommés AU LANCEMENT, un exemplaire de chacun, même si la mission échoue ensuite", () => {
    const state = camp([], { co_force: 2, co_duree: 1 });
    const started = start(state, "c_equipe", { heroIds: ["h_a"], consumableIds: ["co_force", "co_duree"] }, LOSE);
    expect(started.state.consumables).toEqual({ co_force: 1 }); // une clé à 0 disparaît
    expect(state.consumables).toEqual({ co_force: 2, co_duree: 1 });
    const at = started.instance.endTime;
    const collected = collectMission(C, tickMissions(started.state, at), started.instance.id, at);
    expect(collected.result).toMatchObject({ success: false, consumableIds: ["co_force", "co_duree"] });
    expect(collected.state.consumables).toEqual({ co_force: 1 }); // rien n'est rendu
    expect(spendConsumables(state, [])).toBe(state);
  });

  it("effet « puissance » : s'ajoute à la puissance de l'équipe", () => {
    const state = camp([], { co_force: 1 });
    expect(teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_b"], consumableIds: ["co_force"] })).toMatchObject({ consumables: 7, total: 9 + 7 });
    expect(estimateChance(C, state, "c_equipe", { heroIds: ["h_b"], consumableIds: ["co_force"] }, null)).toBeCloseTo(16 / 36);
  });

  it("effet « armes » : un bonus par héros de l'équipe qui porte une arme", () => {
    const state = camp([], { co_armes: 1 });
    const m = C.missions.c_equipe;
    expect(teamPower(C, state, m, { heroIds: ["h_b"], consumableIds: ["co_armes"] }).consumables).toBe(0); // h_b n'a pas d'arme
    expect(teamPower(C, state, m, { heroIds: ["h_a"], consumableIds: ["co_armes"] }).consumables).toBe(2);
    expect(teamPower(C, state, m, { heroIds: ["h_a", "h_b", "h_c"], consumableIds: ["co_armes"] }).consumables).toBe(2);
    const armed = { ...state, inventory: { ...state.inventory, arme_z: 1 }, heroes: { ...state.heroes, h_c: { ...state.heroes.h_c, equipped: { weapon: "arme_z" } } } };
    expect(teamPower(C, armed, m, { heroIds: ["h_a", "h_b", "h_c"], consumableIds: ["co_armes"] }).consumables).toBe(4);
  });

  it("effet « durée » : la mission dure moins longtemps, arrondie à la seconde supérieure", () => {
    const state = camp([], { co_duree: 1 });
    expect(durationFactor(C, ["co_duree"])).toBe(0.5);
    expect(durationFactor(C, ["co_force", "co_pertes"])).toBe(1);
    expect(partyDurationMs(C, C.missions.c_equipe, [])).toBe(40_000);
    expect(partyDurationMs(C, C.missions.c_equipe, ["co_duree"])).toBe(20_000);
    expect(start(state, "c_equipe", { heroIds: ["h_a"], consumableIds: ["co_duree"] }).instance.endTime).toBe(T0 + 20_000);
    expect(teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_b"], consumableIds: ["co_duree"] }).total).toBe(9); // aucune puissance
    const odd = cloneContent();
    odd.missions.c_equipe.durationSec = 45;
    odd.consumables.co_duree.effect = { type: "duration", factor: 0.7 };
    expect(partyDurationMs(odd, odd.missions.c_equipe, ["co_duree"])).toBe(32_000); // 31,5 -> 32
    odd.missions.c_equipe.durationSec = 30;
    expect(partyDurationMs(odd, odd.missions.c_equipe, ["co_duree"])).toBe(21_000); // 21 pile, malgré l'arrondi flottant
  });

  it("effet « durée » : jamais sous rules.minBoostedDurationSec, sans jamais rallonger une mission plus courte", () => {
    const short = cloneContent();
    short.missions.c_equipe.durationSec = 4;
    expect(partyDurationMs(short, short.missions.c_equipe, ["co_duree"])).toBe(3_000); // 2 s relevées au plancher de 3 s
    short.missions.c_equipe.durationSec = 2;
    expect(partyDurationMs(short, short.missions.c_equipe, ["co_duree"])).toBe(2_000); // déjà sous le plancher : inchangée
    expect(partyDurationMs(withRules({ minBoostedDurationSec: 25 }), C.missions.c_equipe, ["co_duree"])).toBe(25_000);
  });

  it("effet « pertes » : les bataillons perdent moins, en réussite comme en échec", () => {
    expect(troopLossFactor(C, ["co_pertes"])).toBe(0.5);
    expect(troopLossFactor(C, ["co_force"])).toBe(1);
    const state = camp([troop("t1")], { co_pertes: 2 });
    const party: Party = { heroIds: ["h_a"], troopIds: ["t1"], consumableIds: ["co_pertes"] };
    expect(play(state, party, false).result.troops[0]).toMatchObject({ losses: 2, countAfter: 6 }); // 4 sans bandages
    expect(play(state, party, true).result.troops[0]).toMatchObject({ losses: 1, countAfter: 7 }); // 2 sans bandages
    // sans effet sur les héros
    expect(play(state, party, false).result.heroes[0]).toMatchObject({ hpLost: 5 });
  });

  it("les effets de plusieurs consommables se cumulent", () => {
    const state = camp([troop("t1")], { co_force: 1, co_armes: 1 });
    const team = teamPower(C, state, C.missions.c_equipe, { heroIds: ["h_a"], troopIds: ["t1"], consumableIds: ["co_force", "co_armes"] });
    expect(team.consumables).toBe(7 + 2);
    expect(team.total).toBe(12 + 4 + 5 + 4 + 9);
  });
});
