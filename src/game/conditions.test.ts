import { FIXTURE, newTeam } from "./__fixtures__/content";
import { all, any, applyEffects, evalCondition, flagIs, flagSet, giveGold, giveItem, heroLevel, not, setFlag, succeeded } from "./conditions";
import { Condition, GameState } from "./types";

const base = newTeam(FIXTURE);
const state: GameState = {
  ...base,
  heroes: { ...base.heroes, h_a: { ...base.heroes.h_a, level: 3 } },
  stats: {
    c_simple: { successes: 2, failures: 1, declines: 0 },
    c_choix: { successes: 0, failures: 0, declines: 4 },
    h1: { successes: 0, failures: 3, declines: 0 },
  },
  flags: { voie: "a", vide: "" },
};

describe("conditions", () => {
  const cases: [string, Condition | undefined, boolean][] = [
    ["pas de condition = vrai", undefined, true],
    ["mission réussie", succeeded("c_simple"), true],
    ["mission réussie N fois (atteint)", succeeded("c_simple", 2), true],
    ["mission réussie N fois (pas atteint)", succeeded("c_simple", 3), false],
    ["mission jamais tentée", succeeded("c_objet"), false],
    ["un échec n'est pas une réussite", succeeded("h1"), false],
    ["un refus n'est pas une réussite", succeeded("c_choix"), false],
    ["mission inconnue", succeeded("fantome"), false],
    ["drapeau égal", flagIs("voie", "a"), true],
    ["drapeau différent", flagIs("voie", "b"), false],
    ["drapeau posé", flagSet("voie"), true],
    ["drapeau posé à vide", flagSet("vide"), true],
    ["drapeau absent", flagSet("autre"), false],
    ["niveau atteint", heroLevel("h_a", 3), true],
    ["niveau pas atteint", heroLevel("h_a", 4), false],
    ["niveau d'un héros inconnu", heroLevel("personne", 1), false],
    ["all : tout vrai", all(succeeded("c_simple"), flagSet("voie")), true],
    ["all : un faux", all(succeeded("c_simple"), flagIs("voie", "b")), false],
    ["any : un vrai", any(succeeded("c_objet"), flagSet("voie")), true],
    ["any : tout faux", any(succeeded("c_objet"), flagIs("voie", "b")), false],
    ["not", not(succeeded("c_objet")), true],
    ["imbrication", all(any(heroLevel("h_a", 9), flagIs("voie", "a")), not(flagSet("autre"))), true],
  ];
  it.each(cases)("%s", (_name, cond, expected) => {
    expect(evalCondition(FIXTURE, cond, state)).toBe(expected);
  });

  it("A2 — aucune condition ne lit les refus : il n'existe pas de constructeur « refusée »", () => {
    const types = new Set(cases.map(([, c]) => c?.type).filter(Boolean));
    expect([...types].sort()).toEqual(["all", "any", "flag", "heroLevel", "missionSucceeded", "not"]);
  });
});

describe("effets", () => {
  it("posent un drapeau, donnent un objet à l'inventaire commun, donnent de l'or au pot commun", () => {
    const next = applyEffects(base, [setFlag("k", "v"), giveItem("bijou_y"), giveGold(4)]);
    expect(next.flags).toEqual({ depart: "h_a", k: "v" });
    expect(next.inventory).toEqual({ arme_a: 1, bijou_b: 1, bijou_y: 1 });
    expect(next.gold).toBe(12 + 4);
    expect(next.heroes).toBe(base.heroes); // les héros ne portent plus ni or ni inventaire
    expect(base.flags).toEqual({ depart: "h_a" }); // l'état d'origine n'est pas modifié
    expect(base.inventory).toEqual({ arme_a: 1, bijou_b: 1 });
  });

  it("ne donnent jamais un objet déjà possédé, et rendent la même référence si rien ne change", () => {
    expect(applyEffects(base, [giveItem("arme_a")])).toBe(base); // déjà dans l'inventaire commun (portée par h_a)
    const once = applyEffects(base, [giveItem("bijou_y")]);
    expect(applyEffects(once, [giveItem("bijou_y")])).toBe(once); // un seul exemplaire, jamais deux
    expect(applyEffects(base, [giveGold(0)])).toBe(base);
    expect(applyEffects(base, undefined)).toBe(base);
    expect(applyEffects(base, [])).toBe(base);
    const flagged = applyEffects(base, [setFlag("k", "v")]);
    expect(applyEffects(flagged, [setFlag("k", "v")])).toBe(flagged);
  });
});
