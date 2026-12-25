// Caractéristiques sur le CONTENU D'ESSAI.
//   h_a : Force 10 (+2), Agilité 4 (+0,5), Magie 1 (+0), Meneur 0 ; porte « arme_a » (Force +2)
//   h_b : Force 8 (+2), Agilité 8 (+1,5), Magie 2 (+0,4), Meneur 0 ; porte « bijou_b » (Force +1)
//   Don de la rencontre de h_b, option « ruse » : Agilité +3, Meneur +1.
import { FIXTURE, cloneContent, newTeam, withRules } from "./__fixtures__/content";
import { equipItem, unequipSlot } from "./progression";
import {
  addStats,
  bestStat,
  equipmentStats,
  giftStats,
  growthStats,
  heroPower,
  heroPowerBreakdown,
  heroStats,
  heroStatsAtLevel,
  noStats,
} from "./stats";
import { GameState, STATS, Stats } from "./types";

const C = FIXTURE;
const stats = (over: Partial<Stats> = {}): Stats => ({ ...noStats(), ...over });
const atLevel = (state: GameState, heroId: string, level: number): GameState => ({
  ...state,
  heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], level } },
});
const withFlag = (state: GameState, key: string, value: string): GameState => ({ ...state, flags: { ...state.flags, [key]: value } });

describe("calculs de base", () => {
  it("addStats additionne sans modifier ses entrées, et ignore ce qui est absent ou illisible", () => {
    const a = stats({ force: 1, magie: 2 });
    expect(addStats(a, { force: 4, meneur: 3 })).toEqual({ force: 5, agilite: 0, magie: 2, meneur: 3 });
    expect(a).toEqual({ force: 1, agilite: 0, magie: 2, meneur: 0 });
    expect(addStats(a, undefined)).toEqual(a);
    expect(addStats(a, { force: NaN, agilite: Infinity })).toEqual(a);
  });

  it("noStats rend un nouvel objet à chaque appel (personne ne partage ses zéros)", () => {
    const first = noStats();
    first.force = 9;
    expect(noStats()).toEqual({ force: 0, agilite: 0, magie: 0, meneur: 0 });
  });

  it("bestStat : la plus haute ; à égalité, la première dans l'ordre Force, Agilité, Magie, Meneur", () => {
    expect(STATS).toEqual(["force", "agilite", "magie", "meneur"]);
    expect(bestStat(stats({ magie: 3, force: 2 }))).toBe("magie");
    expect(bestStat(stats({ meneur: 1 }))).toBe("meneur");
    expect(bestStat(stats({ agilite: 5, meneur: 5 }))).toBe("agilite");
    expect(bestStat(noStats())).toBe("force");
  });
});

describe("croissance", () => {
  it("rien au niveau 1, puis croissance × (niveau − 1) arrondie en dessous, caractéristique par caractéristique", () => {
    const b = C.heroes.h_b;
    expect(growthStats(b, 1)).toEqual(noStats());
    expect(growthStats(b, 2)).toEqual({ force: 2, agilite: 1, magie: 0, meneur: 0 }); // 1,5 et 0,4
    expect(growthStats(b, 3)).toEqual({ force: 4, agilite: 3, magie: 0, meneur: 0 }); // 0,8
    expect(growthStats(b, 4)).toEqual({ force: 6, agilite: 4, magie: 1, meneur: 0 }); // 4,5 et 1,2
    expect(growthStats(b, 5)).toEqual({ force: 8, agilite: 6, magie: 1, meneur: 0 });
  });

  it("deux héros ne grandissent pas pareil", () => {
    expect(growthStats(C.heroes.h_a, 5)).toEqual({ force: 8, agilite: 2, magie: 0, meneur: 0 });
    expect(growthStats(C.heroes.h_d, 5)).toEqual({ force: 2, agilite: 2, magie: 0, meneur: 4 });
  });

  it("l'arrondi flottant ne coûte jamais un point : 0,1 × 30 = 3, 0,7 × 10 = 7", () => {
    const def = { ...C.heroes.h_a, growth: stats({ force: 0.1, agilite: 0.7, magie: 1.1 }) };
    expect(growthStats(def, 31).force).toBe(3);
    expect(growthStats(def, 11).agilite).toBe(7);
    expect(growthStats(def, 11).magie).toBe(11);
  });

  it("un niveau sous 1 ne retire rien", () => {
    expect(growthStats(C.heroes.h_a, 0)).toEqual(noStats());
    expect(growthStats(C.heroes.h_a, -4)).toEqual(noStats());
  });

  it("aucune caractéristique ne baisse jamais en montant de niveau", () => {
    for (const def of Object.values(C.heroes)) {
      for (let level = 2; level <= C.rules.maxLevel; level++) {
        const before = heroStatsAtLevel(def, level - 1);
        const after = heroStatsAtLevel(def, level);
        for (const stat of STATS) expect(after[stat]).toBeGreaterThanOrEqual(before[stat]);
      }
    }
  });

  it("heroStatsAtLevel = départ + croissance : l'aperçu d'un niveau est ce que le héros aura vraiment", () => {
    expect(heroStatsAtLevel(C.heroes.h_a, 1)).toEqual(C.heroes.h_a.stats);
    for (const heroId of ["h_a", "h_b", "h_c"]) {
      for (let level = 1; level <= C.rules.maxLevel; level++) {
        const real = heroStats(C, atLevel(newTeam(), heroId, level), heroId);
        expect(heroStatsAtLevel(C.heroes[heroId], level)).toEqual(addStats(real.base, real.level));
      }
    }
  });
});

describe("équipement", () => {
  it("somme des points des objets portés ; un hybride compte dans chaque caractéristique", () => {
    let state: GameState = { ...newTeam(), inventory: { arme_a: 1, bijou_b: 1, armure_x: 1, bijou_y: 1, arme_nuit: 1 } };
    expect(equipmentStats(C, state.heroes.h_a)).toEqual(stats({ force: 2 }));
    state = equipItem(C, equipItem(C, state, "h_a", "armure_x"), "h_a", "bijou_y");
    expect(equipmentStats(C, state.heroes.h_a)).toEqual(stats({ force: 2 + 3 + 4, magie: 2 }));
    state = equipItem(C, state, "h_a", "arme_nuit"); // remplace arme_a
    expect(equipmentStats(C, state.heroes.h_a)).toEqual(stats({ force: 7, agilite: 3, magie: 2, meneur: 1 }));
    expect(heroStats(C, state, "h_a").total).toEqual({ force: 17, agilite: 7, magie: 3, meneur: 1 });
    state = unequipSlot(unequipSlot(unequipSlot(state, "h_a", "weapon"), "h_a", "armor"), "h_a", "trinket");
    expect(heroStats(C, state, "h_a").total).toEqual(C.heroes.h_a.stats);
  });

  it("un objet équipé inconnu du contenu est ignoré", () => {
    expect(equipmentStats(C, { ...newTeam().heroes.h_a, equipped: { weapon: "fantome", armor: "armure_x" } })).toEqual(stats({ force: 3 }));
  });
});

describe("don de la rencontre", () => {
  it("les points de l'option choisie, et d'elle seule", () => {
    const state = newTeam();
    expect(giftStats(C, state, "h_b")).toEqual(noStats()); // rien de décidé
    expect(giftStats(C, withFlag(state, "rencontre_h_b", "ruse"), "h_b")).toEqual(stats({ agilite: 3, meneur: 1 }));
    expect(giftStats(C, withFlag(state, "rencontre_h_b", "simple"), "h_b")).toEqual(noStats()); // accueil sans don
    expect(giftStats(C, withFlag(state, "rencontre_h_b", "zzz"), "h_b")).toEqual(noStats());
    // le don de l'un ne profite pas à l'autre
    expect(giftStats(C, withFlag(state, "rencontre_h_b", "ruse"), "h_a")).toEqual(noStats());
  });

  it("il s'ajoute à tout le reste et ne dépend pas du niveau", () => {
    const state = withFlag(newTeam(), "rencontre_h_b", "ruse");
    for (const level of [1, 3, 5]) {
      const got = heroStats(C, atLevel(state, "h_b", level), "h_b");
      expect(got.gift).toEqual(stats({ agilite: 3, meneur: 1 }));
      expect(got.total.agilite).toBe(got.base.agilite + got.level.agilite + 3);
    }
  });
});

describe("total et puissance", () => {
  it("total = départ + niveau + équipement + don, dans les quatre caractéristiques", () => {
    let state = withFlag(atLevel(newTeam(), "h_b", 4), "rencontre_h_b", "ruse");
    state = equipItem(C, { ...state, inventory: { ...state.inventory, arme_nuit: 1 } }, "h_b", "arme_nuit");
    expect(heroStats(C, state, "h_b")).toEqual({
      base: { force: 8, agilite: 8, magie: 2, meneur: 0 },
      level: { force: 6, agilite: 4, magie: 1, meneur: 0 },
      equipment: { force: 1, agilite: 3, magie: 0, meneur: 1 },
      path: noStats(),
      gift: { force: 0, agilite: 3, magie: 0, meneur: 1 },
      total: { force: 15, agilite: 18, magie: 3, meneur: 2 },
    });
  });

  it("heroPowerBreakdown détaille la caractéristique demandée, et sa somme tombe juste", () => {
    const state = withFlag(atLevel(newTeam(), "h_b", 4), "rencontre_h_b", "ruse");
    expect(heroPowerBreakdown(C, state, "h_b", "agilite")).toEqual({ stat: "agilite", base: 8, level: 4, equipment: 0, gift: 3, path: 0, total: 15 });
    for (const heroId of Object.keys(state.heroes)) {
      for (const stat of STATS) {
        const d = heroPowerBreakdown(C, state, heroId, stat);
        expect(d.stat).toBe(stat);
        expect(d.base + d.level + d.equipment + d.gift).toBe(d.total);
        expect(heroPower(C, state, heroId, stat)).toBe(d.total);
      }
    }
  });

  it("sans caractéristique demandée : la meilleure du héros, équipement et don compris", () => {
    const state = newTeam();
    expect(heroPower(C, state, "h_a")).toBe(12);
    expect(heroPowerBreakdown(C, state, "h_b").stat).toBe("force"); // 9 contre 8
    const gifted = withFlag(state, "rencontre_h_b", "ruse");
    expect(heroPowerBreakdown(C, gifted, "h_b")).toMatchObject({ stat: "agilite", total: 11 });
  });

  it("héros inconnu, ou connu du contenu mais pas dans l'équipe : des zéros, pas d'exception", () => {
    const none = { base: noStats(), level: noStats(), equipment: noStats(), gift: noStats(), path: noStats(), total: noStats() };
    for (const heroId of ["personne", "h_d", "constructor", "__proto__"]) {
      expect(heroStats(C, newTeam(), heroId)).toEqual(none);
      expect(heroPower(C, newTeam(), heroId)).toBe(0);
    }
  });

  it("le calcul ne modifie jamais le contenu", () => {
    const content = cloneContent();
    const result = heroStats(content, atLevel(newTeam(content), "h_a", 3), "h_a");
    result.base.force = 999;
    result.total.force = 999;
    expect(content).toEqual(cloneContent());
    expect(heroStats(withRules({ maxLevel: 9 }), newTeam(), "h_a").total.force).toBe(12);
  });
});
