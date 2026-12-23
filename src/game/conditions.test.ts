import { FIXTURE } from "./__fixtures__/content";
import { all, any, applyEffects, evalCondition, flagIs, flagSet, giveGold, giveItem, heroLevel, not, setFlag, succeeded } from "./conditions";
import { newGame } from "./save";
import { Condition, GameState } from "./types";

const base = newGame(FIXTURE);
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
    expect(evalCondition(cond, state)).toBe(expected);
  });

  it("A2 — aucune condition ne lit les refus : il n'existe pas de constructeur « refusée »", () => {
    const types = new Set(cases.map(([, c]) => c?.type).filter(Boolean));
    expect([...types].sort()).toEqual(["all", "any", "flag", "heroLevel", "missionSucceeded", "not"]);
  });
});

describe("effets", () => {
  it("posent un drapeau, donnent un objet, donnent de l'or", () => {
    const next = applyEffects(base, [setFlag("k", "v"), giveItem("bijou_y"), giveGold(4)], "h_a");
    expect(next.flags).toEqual({ k: "v" });
    expect(next.heroes.h_a.inventory).toEqual(["arme_a", "bijou_y"]);
    expect(next.heroes.h_a.gold).toBe(5 + 4);
    expect(base.flags).toEqual({}); // l'état d'origine n'est pas modifié
  });

  it("ne dupliquent jamais un objet, n'agissent pas sans héros, et rendent la même référence si rien ne change", () => {
    expect(applyEffects(base, [giveItem("arme_a")], "h_a")).toBe(base);
    expect(applyEffects(base, [giveItem("bijou_y"), giveGold(3)], null)).toBe(base);
    expect(applyEffects(base, [giveItem("bijou_y")], "personne")).toBe(base);
    expect(applyEffects(base, undefined, "h_a")).toBe(base);
    expect(applyEffects(base, [], "h_a")).toBe(base);
    const flagged = applyEffects(base, [setFlag("k", "v")], null);
    expect(applyEffects(flagged, [setFlag("k", "v")], null)).toBe(flagged);
  });
});
