// Équipe du joueur sur le CONTENU D'ESSAI : départ, rencontres (choix définitif), triche.
//   h_a est jouable au départ. h_b se rencontre dans « c_rencontre » (niveau 2) :
//     ruse   = il vient, +3 Agilité et +1 Meneur ; simple = il vient, sans don ;
//     adieu  = refus : 60 XP, « arme_z », drapeau b_parti.
//   h_d se rencontre dans « c_rencontre_d » (niveau 1) : chef = il vient, +2 Meneur ; bourse = refus, 40 pièces.
//   h_c est annoncé (« bientôt ») : on ne le rencontre jamais.
import { FIXTURE, cloneContent, newTeam } from "./__fixtures__/content";
import {
  CHEAT_GOLD,
  addHero,
  cheatMax,
  chooseStart,
  encounterChoice,
  encounterMission,
  needsStart,
  newHero,
  pendingEncounters,
  resolveEncounter,
  startingHeroes,
  writableFlags,
} from "./companions";
import { encounterFlag, isCheating } from "./conditions";
import { checkStart, collectMission, startMission, tickMissions } from "./missions";
import { loadSave, newGame, serializeSave } from "./save";
import { heroStats } from "./stats";
import { canLaunch, heroStatus, missionStatus, unlockSnapshot } from "./story";
import { recruitTroop } from "./troops";
import { GameContent, GameState, PartyInput } from "./types";
import { checkInvariants } from "./validate";

const C = FIXTURE;
const WIN = () => 0;
const T0 = 1_800_000_000_000;
const succeededOnce = { successes: 1, failures: 0, declines: 0 };

/** Un état doit être valide ET se relire à l'identique, sans une seule réparation. */
function expectSound(state: GameState, now = T0, content: GameContent = C): void {
  expect(checkInvariants(content, state)).toEqual([]);
  expect(loadSave(content, serializeSave(state, now), now)).toEqual({ state, origin: "v4", repairs: [] });
}

function launch(state: GameState, missionId: string, party: PartyInput, optionId: string | null = null, now = T0) {
  const r = startMission(C, state, missionId, party, optionId, now, WIN);
  if (!r.ok) throw new Error(`lancement refusé : ${r.error}`);
  return r;
}

/** Lance, réussit et collecte. */
function win(state: GameState, missionId: string, party: PartyInput, optionId: string | null = null, now = T0): GameState {
  const { state: flying, instance } = launch(state, missionId, party, optionId, now);
  const { state: next, result } = collectMission(C, tickMissions(flying, instance.endTime), instance.id, instance.endTime);
  if (!result?.success) throw new Error("mission ratée");
  return next;
}

const started = (): GameState => chooseStart(C, newGame(C), "h_a", T0);
/** h1 puis la rencontre de h_b sont réussies ; rien n'est encore décidé. h_a est au niveau 2, 30 XP. */
const met = (): GameState => win(win(started(), "h1", "h_a", null, T0 - 60_000), "c_rencontre", "h_a", null, T0 - 40_000);

function decide(state: GameState, heroId: string, optionId: string, now = T0) {
  const r = resolveEncounter(C, state, heroId, optionId, now);
  if (!r.ok) throw new Error(`rencontre refusée : ${r.error}`);
  return r;
}

describe("départ", () => {
  it("seuls les héros « départ » sont proposés, et le choix reste à faire sur une partie neuve", () => {
    expect(startingHeroes(C).map((h) => h.id)).toEqual(["h_a"]);
    expect(needsStart(newGame(C))).toBe(true);
    expectSound(newGame(C));
  });

  it("choisir pose le drapeau « depart », garde le héros, et ne se refait pas", () => {
    const state = started();
    expect(state).toEqual({ ...newGame(C), flags: { depart: "h_a" } });
    expect(needsStart(state)).toBe(false);
    expect(chooseStart(C, state, "h_a", T0 + 1)).toBe(state);
    expectSound(state);
  });

  it("un héros « bientôt », un compagnon ou un inconnu ne se choisit pas : même état", () => {
    const fresh = newGame(C);
    for (const heroId of ["h_b", "h_c", "h_d", "personne", "__proto__", ""]) expect(chooseStart(C, fresh, heroId, T0)).toBe(fresh);
  });

  it("avec deux héros de départ, l'autre remplace celui de la partie neuve, avec son seul équipement", () => {
    const content = cloneContent();
    content.heroes.h_c.role = "depart";
    const state = chooseStart(content, newGame(content), "h_c", T0);
    expect(Object.keys(state.heroes)).toEqual(["h_c"]);
    expect(state.inventory).toEqual({});
    expect(state.flags).toEqual({ depart: "h_c" });
    expectSound(state, T0, content);
  });

  it("avec deux héros de départ, choisir pendant une mission ne laisse pas une instance sans héros", () => {
    // DÉFAUT RÉEL (companions.ts, chooseStart) : une mission peut partir avant le choix, puis le choix retire le héros
    // de l'équipe alors que l'instance le nomme encore. Sans effet tant qu'il n'y a qu'un héros « départ ».
    const content = cloneContent();
    content.heroes.h_c.role = "depart";
    const flying = startMission(content, newGame(content), "c_simple", "h_a", null, T0, WIN);
    if (!flying.ok) throw new Error(flying.error);
    expect(checkInvariants(content, chooseStart(content, flying.state, "h_c", T0))).toEqual([]);
  });
});

describe("ajouter un héros", () => {
  it("il arrive au niveau voulu (borné), en pleine forme, avec son équipement en plus de l'inventaire", () => {
    const state = addHero(C, started(), "h_d", T0, 3);
    expect(state.heroes.h_d).toEqual({ level: 3, xp: 0, equipped: { weapon: "arme_a" }, hp: 12, hpAt: T0 });
    expect(state.inventory).toEqual({ arme_a: 2 });
    expectSound(state);
    expect([newHero(C, "h_a", T0, 99).level, newHero(C, "h_a", T0, 0).level, newHero(C, "h_a", T0, 2.9).level]).toEqual([5, 1, 2]);
  });

  it("déjà là ou inconnu : même état, aucun objet en double", () => {
    const state = newTeam();
    expect(addHero(C, state, "h_b", T0)).toBe(state);
    expect(addHero(C, state, "personne", T0)).toBe(state);
  });
});

describe("rencontre", () => {
  it("fermée tant que la mission n'est pas réussie ; à décider ensuite", () => {
    const before = win(started(), "h1", "h_a", null, T0 - 60_000);
    expect(pendingEncounters(C, before)).toEqual([]);
    expect(resolveEncounter(C, before, "h_b", "ruse", T0)).toEqual({ ok: false, error: "not_met" });
    expect(missionStatus(C, before, "c_de_b")).toBe("locked"); // sa mission propre l'attend

    const state = met();
    expect(pendingEncounters(C, state).map((m) => m.id)).toEqual(["c_rencontre"]);
    expect(encounterChoice(C, state, "h_b")).toBeUndefined();
    expect(state.heroes.h_b).toBeUndefined(); // réussir ne suffit pas : c'est le joueur qui décide
    expectSound(state);
  });

  it("une rencontre ratée ne compte pas, et se retente", () => {
    const before = win(started(), "h1", "h_a", null, T0 - 60_000);
    const r = startMission(C, before, "c_rencontre", "h_a", null, T0, () => 0.999);
    if (!r.ok) throw new Error(r.error);
    const failed = collectMission(C, tickMissions(r.state, r.instance.endTime), r.instance.id, r.instance.endTime).state;
    expect(pendingEncounters(C, failed)).toEqual([]);
    expect(missionStatus(C, failed, "c_rencontre")).toBe("available");
  });

  it("acceptée : il rejoint l'équipe à son niveau, avec le don de l'option et son équipement", () => {
    const state = met();
    const { state: next, recruited, xpHeroId, option } = decide(state, "h_b", "ruse");
    expect([recruited, xpHeroId, option.id]).toEqual([true, null, "ruse"]);
    expect(next.heroes.h_b).toEqual({ level: 2, xp: 0, equipped: { trinket: "bijou_b" }, hp: 10, hpAt: T0 });
    expect(next.inventory).toEqual({ arme_a: 1, bijou_b: 1 });
    expect(next.flags[encounterFlag("h_b")]).toBe("ruse");
    expect(encounterChoice(C, next, "h_b")?.id).toBe("ruse");
    // niveau 2 : 8 + 1 ; don : + 3
    expect(heroStats(C, next, "h_b").total).toEqual({ force: 11, agilite: 12, magie: 2, meneur: 1 });
    // rien d'autre n'a bougé
    expect({ ...next, heroes: state.heroes, inventory: state.inventory, flags: state.flags }).toEqual(state);
    expect(pendingEncounters(C, next)).toEqual([]);
    expect(missionStatus(C, next, "c_de_b")).toBe("available");
    expect(unlockSnapshot(C, next).missionIds).toContain("c_de_b");
    expectSound(next);
  });

  it("deux façons d'accueillir donnent deux héros différents", () => {
    const simple = decide(met(), "h_b", "simple").state;
    expect(heroStats(C, simple, "h_b").gift).toEqual({ force: 0, agilite: 0, magie: 0, meneur: 0 });
    expectSound(simple);
  });

  it("refusée : il est perdu, l'XP va au héros qui a mené la mission, l'objet et le drapeau sont donnés", () => {
    const state = met();
    expect(state.heroes.h_a).toMatchObject({ level: 2, xp: 30 });
    const { state: next, recruited, ...gains } = decide(state, "h_b", "adieu");
    expect(recruited).toBe(false);
    expect(gains).toMatchObject({ xpHeroId: "h_a", xpGained: 60, levelBefore: 2, levelAfter: 2, goldGained: 0 });
    expect(next.heroes.h_b).toBeUndefined();
    expect(next.heroes.h_a).toEqual({ ...state.heroes.h_a, xp: 90 }); // 100 pour le niveau 3
    expect(next.inventory).toEqual({ arme_a: 1, arme_z: 1 });
    expect(next.flags).toMatchObject({ rencontre_h_b: "adieu", b_parti: "1" });
    expect(missionStatus(C, next, "c_de_b")).toBe("locked"); // jamais ouverte sans lui
    expect(missionStatus(C, next, "c_rencontre")).toBe("done");
    expectSound(next);
  });

  it("l'XP du refus va au CHEF de la mission, pas au premier héros de l'équipe", () => {
    let state = addHero(C, win(started(), "h1", "h_a", null, T0 - 60_000), "h_c", T0 - 50_000);
    state = win(state, "c_rencontre", { heroIds: ["h_c", "h_a"] }, null, T0 - 40_000);
    const { state: next, xpHeroId } = decide(state, "h_b", "adieu");
    expect(xpHeroId).toBe("h_c");
    expect(next.heroes.h_a).toEqual(state.heroes.h_a);
    // 10 XP de la mission (20 à deux), puis 60 : niveau 2 (50) et 20 XP
    expect(next.heroes.h_c).toMatchObject({ level: 2, xp: 20 });
    expectSound(next);
  });

  it("chef disparu du journal ou de l'équipe : l'XP va au premier héros, jamais dans le vide", () => {
    const state = { ...met(), journal: [] };
    expect(decide(state, "h_b", "adieu").xpHeroId).toBe("h_a");
    const lost = { ...state, journal: [{ at: T0, missionId: "c_rencontre", heroId: "personne", optionId: null, outcome: "success" as const }] };
    expect(decide(lost, "h_b", "adieu").xpHeroId).toBe("h_a");
  });

  describe("héros au niveau maximal (5) : l'XP du refus ne se perd jamais", () => {
    const at = (state: GameState, heroId: string, level: number, xp = 0): GameState => ({ ...state, heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], level, xp } } });

    it("elle va au premier héros de l'équipe qui n'y est pas", () => {
      const state = addHero(C, at(met(), "h_a", 5), "h_c", T0);
      const { state: next, ...gains } = decide(state, "h_b", "adieu");
      expect(gains).toMatchObject({ xpHeroId: "h_c", xpGained: 60, levelBefore: 1, levelAfter: 2, goldGained: 0 });
      expect(next.heroes.h_a).toEqual(state.heroes.h_a);
      expect(next.heroes.h_c).toMatchObject({ level: 2, xp: 10 });
      expectSound(next);
    });

    it("toute l'équipe y est : elle devient de l'or", () => {
      const state = at(met(), "h_a", 5);
      const { state: next, ...gains } = decide(state, "h_b", "adieu");
      expect(gains).toMatchObject({ xpHeroId: null, xpGained: 0, levelBefore: null, levelAfter: null, goldGained: 30 });
      expect(next).toMatchObject({ gold: state.gold + 30, heroes: state.heroes });
      expectSound(next);
    });

    it("il y arrive avec une partie : le reste devient de l'or", () => {
      const state = at(met(), "h_a", 4, 180); // il lui manque 20 XP
      const { state: next, ...gains } = decide(state, "h_b", "adieu");
      expect(gains).toMatchObject({ xpHeroId: "h_a", xpGained: 20, levelBefore: 4, levelAfter: 5, goldGained: 20 });
      expect(next.heroes.h_a).toMatchObject({ level: 5, xp: 0 });
      expectSound(next);
    });
  });

  it("ce que la décision ouvre est annoncé : la mission propre du compagnon accueilli, rien s'il est refusé", () => {
    expect(decide(met(), "h_b", "ruse").unlocked).toEqual({ missionIds: ["c_de_b"], chronicleIds: [], troopTypeIds: [] });
    expect(decide(met(), "h_b", "adieu").unlocked).toEqual({ missionIds: [], chronicleIds: [], troopTypeIds: [] });
  });

  it("refus payé en or : l'or va au pot commun, personne ne gagne d'XP", () => {
    const state: GameState = { ...started(), stats: { c_rencontre_d: succeededOnce } };
    const { state: next, ...gains } = decide(state, "h_d", "bourse");
    expect(next.gold).toBe(state.gold + 40);
    expect(gains).toMatchObject({ xpHeroId: null, xpGained: 0, levelBefore: null, levelAfter: null, goldGained: 40 });
    expect(next.heroes).toEqual(state.heroes);
    expectSound(next);
  });

  it("un choix est DÉFINITIF : ni second accueil, ni second refus, ni changement d'avis", () => {
    for (const first of ["ruse", "simple", "adieu"]) {
      const decided = decide(met(), "h_b", first).state;
      for (const second of ["ruse", "simple", "adieu"]) {
        expect(resolveEncounter(C, decided, "h_b", second, T0 + 1)).toEqual({ ok: false, error: "already_decided" });
      }
      // la mission unique est réussie : on ne le recroise pas non plus
      expect(checkStart(C, decided, "c_rencontre", "h_a", null, T0 + 1e9)).toBe("done");
      // et un rechargement ne rouvre rien
      const reloaded = loadSave(C, serializeSave(decided, T0), T0).state;
      expect(pendingEncounters(C, reloaded)).toEqual([]);
    }
  });

  it("actions interdites : héros sans rencontre, option inconnue", () => {
    for (const heroId of ["h_a", "h_c", "personne", "constructor"]) {
      expect(resolveEncounter(C, met(), heroId, "ruse", T0)).toEqual({ ok: false, error: "unknown_hero" });
    }
    for (const optionId of ["zzz", "", "chef"]) {
      expect(resolveEncounter(C, met(), "h_b", optionId, T0)).toEqual({ ok: false, error: "unknown_option" });
    }
    expect(encounterMission(C, "h_b")?.id).toBe("c_rencontre");
    expect(encounterMission(C, "h_c")).toBeUndefined();
  });

  it("décider pendant qu'une autre mission est en vol ne la touche pas", () => {
    const { state, instance } = launch(met(), "c_simple", "h_a");
    const next = decide(state, "h_b", "adieu").state;
    expect(next.missions).toEqual([instance]);
    expect(next.heroes.h_a).toMatchObject({ xp: 90, hpAt: instance.endTime }); // l'XP arrive, le repos attend le retour
    expectSound(next);
  });
});

describe("triche", () => {
  const everyHero = Object.keys(C.heroes);

  /** Ce que la triche promet, quel que soit l'état de départ. */
  function expectMaxed(state: GameState): void {
    expect(isCheating(state)).toBe(true);
    expect(needsStart(state)).toBe(false);
    expect(Object.keys(state.heroes).sort()).toEqual([...everyHero].sort());
    for (const hero of Object.values(state.heroes)) expect([hero.level, hero.xp]).toEqual([C.rules.maxLevel, 0]);
    for (const itemId of Object.keys(C.items)) expect(state.inventory[itemId]).toBeGreaterThanOrEqual(1);
    for (const id of Object.keys(C.consumables)) expect(state.consumables[id]).toBeGreaterThanOrEqual(9);
    for (const type of Object.values(C.troopTypes)) expect(state.troopCaps[type.id]).toBe(type.maxCap);
    for (const missionId of Object.keys(C.missions)) expect(state.stats[missionId].successes).toBeGreaterThanOrEqual(1);
    expect(state.gold).toBeGreaterThanOrEqual(CHEAT_GOLD);
    expect(pendingEncounters(C, state)).toEqual([]);
    expect(unlockSnapshot(C, state).missionIds.sort()).toEqual(Object.keys(C.missions).sort());
    expect(unlockSnapshot(C, state).troopTypeIds).toEqual(Object.keys(C.troopTypes));
  }

  it("sur une partie NEUVE : tout est au maximum, l'état est valide et se relit à l'identique", () => {
    const state = cheatMax(C, newGame(C), T0);
    expectMaxed(state);
    expect(state.flags).toMatchObject({ depart: "h_a", triche: "1", rencontre_h_b: "ruse", rencontre_h_d: "chef" });
    expect(state.journal).toHaveLength(Object.values(C.missions).filter((m) => m.repeatable !== true).length);
    expectSound(state);
  });

  it("sur une partie EN COURS, missions en vol : elles continuent, se collectent, et rien ne se perd", () => {
    let state: GameState = { ...newTeam(), flags: { depart: "h_a" }, gold: 50_000, stats: { h1: succeededOnce } };
    const recruited = recruitTroop(C, state, "tr_a");
    if (!recruited.ok) throw new Error(recruited.error);
    state = { ...recruited.state, consumables: { co_force: 20 } };
    const first = launch(state, "c_equipe", { heroIds: ["h_a", "h_c"], troopIds: ["t1"] });
    const second = launch(first.state, "c_rencontre", "h_b"); // jamais réussie : la triche la déclare faite pendant qu'elle vole
    const cheated = cheatMax(C, second.state, T0 + 1000);
    expectMaxed(cheated);
    expect(cheated.missions).toEqual([first.instance, second.instance]);
    expect(cheated.heroes.h_a.hpAt).toBe(first.instance.endTime); // pas de repos en route
    expect([cheated.gold, cheated.consumables.co_force]).toEqual([50_000 - 6, 20]); // jamais moins qu'avant
    expect(cheated.troops[0]).toMatchObject({ id: "t1", level: C.rules.troopMaxLevel, xp: 0 });
    expectSound(cheated, T0 + 1000);

    let after = tickMissions(cheated, first.instance.endTime);
    for (const { instance } of [first, second]) {
      const collected = collectMission(C, after, instance.id, first.instance.endTime);
      expect(collected.result?.success).toBe(true);
      after = collected.state;
      expectSound(after, first.instance.endTime);
    }
    expect(everyHero.every((id) => heroStatus(after, id) === "available")).toBe(true);
  });

  it("un compagnon refusé revient ; un choix d'accueil déjà fait est gardé", () => {
    const refused = cheatMax(C, decide(met(), "h_b", "adieu").state, T0);
    expect(refused.flags.rencontre_h_b).toBe("ruse");
    expectMaxed(refused);
    expectSound(refused);
    const kept = cheatMax(C, decide(met(), "h_b", "simple").state, T0);
    expect(kept.flags.rencontre_h_b).toBe("simple");
    expectSound(kept);
  });

  it("n'importe quelle mission se relance, même unique et déjà faite, mais une seule fois à la fois", () => {
    const state = cheatMax(C, newGame(C), T0);
    for (const missionId of Object.keys(C.missions)) expect(canLaunch(C, state, missionId)).toBe(true);
    const { state: flying } = launch(state, "h2", "h_a");
    expectSound(flying);
    expect(checkStart(C, flying, "h2", "h_a", null, T0)).toBe("already_active");
    // les autres règles tiennent toujours : héros imposé
    expect(checkStart(C, state, "h1", "h_b", null, T0)).toBe("wrong_hero");
  });

  it("tricher deux fois ne change plus rien, et l'original n'est jamais modifié", () => {
    const fresh = newGame(C);
    const once = cheatMax(C, fresh, T0);
    expect(fresh).toEqual(newGame(C));
    expect(cheatMax(C, once, T0)).toEqual(once);
  });

  it("tous les drapeaux que le jeu sait poser le sont, avec une valeur permise", () => {
    const flags = cheatMax(C, newGame(C), T0).flags;
    const writable = writableFlags(C);
    expect(Object.keys(flags).sort()).toEqual([...writable.keys()].sort());
    for (const [key, value] of Object.entries(flags)) expect(writable.get(key)?.has(value)).toBe(true);
    expect([...(writable.get("rencontre_h_b") ?? [])]).toEqual(["ruse", "simple", "adieu"]);
    expect([...(writable.get("depart") ?? [])]).toEqual(["h_a"]);
  });
});

it("une partie entière : chaque action laisse un état valide, relu à l'identique", () => {
  let state = newGame(C);
  let now = T0;
  const step = (next: GameState) => {
    state = next;
    expectSound(state, now);
  };
  const run = (missionId: string, party: PartyInput, optionId: string | null = null) => {
    const { state: flying, instance } = launch(state, missionId, party, optionId, now);
    step(flying);
    now = instance.endTime;
    step(tickMissions(state, now));
    step(collectMission(C, state, instance.id, now).state);
  };
  step(chooseStart(C, state, "h_a", now));
  run("h1", "h_a");
  run("c_rencontre", "h_a");
  step(decide(state, "h_b", "ruse", now).state);
  run("c_de_b", "h_b");
  run("h2", "h_a");
  run("c_rencontre_d", "h_b");
  step(decide(state, "h_d", "chef", now).state);
  run("c_unique", "h_d", "oui");
  const troop = recruitTroop(C, state, "tr_c");
  if (!troop.ok) throw new Error(troop.error);
  step(troop.state);
  run("c_meneur", { heroIds: ["h_d", "h_b"], troopIds: ["t1"] });
  run("c_approches", { heroIds: ["h_b"] }, "nuit");
  expect(state.inventory.arme_nuit).toBe(1);
  run("h3", "h_a", "voie_b");
  run("h4", "h_a");
  step(cheatMax(C, state, now));
  expect(Object.keys(state.heroes).sort()).toEqual(Object.keys(C.heroes).sort()); // compagnons et vétérans compris
});
