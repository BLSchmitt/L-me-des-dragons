// Tests du moteur sur le CONTENU D'ESSAI (règles propres : +2 de puissance par niveau, niveau max 5,
// 50 XP × niveau, échec = XP / 4, chance bornée de 10 % à 90 %). Aucune valeur du contenu réel ici.
import { FIXTURE, withRules } from "./__fixtures__/content";
import {
  addXp,
  equipItem,
  equipmentBonus,
  heroPower,
  heroPowerBreakdown,
  isMaxLevel,
  successChance,
  unequipSlot,
  xpForLevel,
} from "./progression";
import { newGame } from "./save";
import { GameState, HeroState } from "./types";

const C = FIXTURE;
const hero = (over: Partial<HeroState> = {}): HeroState => ({ level: 1, xp: 0, gold: 0, inventory: [], equipped: {}, ...over });
const withHero = (state: GameState, heroId: string, over: Partial<HeroState>): GameState => ({
  ...state,
  heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], ...over } },
});

describe("XP et niveaux (règles du contenu)", () => {
  it("le seuil d'XP vient des règles : xpPerLevel × niveau", () => {
    expect(xpForLevel(C, 1)).toBe(50);
    expect(xpForLevel(C, 3)).toBe(150);
    expect(xpForLevel(withRules({ xpPerLevel: 100 }), 3)).toBe(300);
  });

  it("ajoute de l'XP sans changer de niveau", () => {
    const r = addXp(C, hero(), 30);
    expect(r.hero).toMatchObject({ level: 1, xp: 30 });
    expect(r.leveledUp).toBe(false);
    expect(r.levelsGained).toBe(0);
  });

  it("passe un niveau, garde le reste d'XP", () => {
    const r = addXp(C, hero(), 60);
    expect(r.hero).toMatchObject({ level: 2, xp: 10 });
    expect(r.leveledUp).toBe(true);
  });

  it("peut passer plusieurs niveaux d'un coup", () => {
    const r = addXp(C, hero(), 50 + 100 + 20);
    expect(r.hero).toMatchObject({ level: 3, xp: 20 });
    expect(r.levelsGained).toBe(2);
  });

  it("rend le même objet si rien ne change", () => {
    const h = hero({ xp: 12 });
    expect(addXp(C, h, 0).hero).toBe(h);
    expect(addXp(C, h, -5).hero).toBe(h);
    expect(addXp(C, h, NaN).hero).toBe(h);
  });

  it("A3 — au niveau maximum, l'XP ne monte plus (elle reste à 0), sans erreur", () => {
    const top = hero({ level: 5, xp: 0 });
    expect(isMaxLevel(C, 5)).toBe(true);
    expect(isMaxLevel(C, 4)).toBe(false);
    const r = addXp(C, top, 10_000);
    expect(r.hero).toBe(top);
    expect(r.leveledUp).toBe(false);
  });

  it("A3 — l'XP qui ferait dépasser le niveau maximum est perdue : niveau max, XP 0", () => {
    const r = addXp(C, hero({ level: 4, xp: 190 }), 500);
    expect(r.hero).toMatchObject({ level: 5, xp: 0 });
    expect(r.leveledUp).toBe(true);
    // 50 + 100 + 150 + 200 = 500 XP pour atteindre le niveau 5 depuis le niveau 1
    expect(addXp(C, hero(), 499).hero).toMatchObject({ level: 4, xp: 199 });
    expect(addXp(C, hero(), 500).hero).toMatchObject({ level: 5, xp: 0 });
    expect(addXp(C, hero(), 1_000_000).hero).toMatchObject({ level: 5, xp: 0 });
  });

  it("A3 — un autre niveau maximum change le plafond (rien n'est en dur dans le moteur)", () => {
    expect(addXp(withRules({ maxLevel: 2 }), hero(), 1000).hero).toMatchObject({ level: 2, xp: 0 });
    expect(addXp(withRules({ maxLevel: 1 }), hero(), 1000).hero).toMatchObject({ level: 1, xp: 0 });
  });

  it("des règles absurdes ne font jamais boucler", () => {
    expect(addXp(withRules({ xpPerLevel: 0 }), hero(), 100).hero).toMatchObject({ level: 1, xp: 100 });
    expect(addXp(withRules({ xpPerLevel: -10 }), hero(), 100).hero.level).toBe(1);
  });
});

describe("puissance", () => {
  it("puissance = base + bonus des objets équipés au niveau 1", () => {
    const state = newGame(C);
    expect(heroPower(C, state, "h_a")).toBe(10 + 2);
    expect(heroPower(C, state, "h_b")).toBe(8 + 1);
    expect(heroPower(C, state, "h_c")).toBe(20);
    expect(equipmentBonus(C, state.heroes.h_a)).toBe(2);
  });

  it("A3 — le niveau ajoute powerPerLevel × (niveau − 1), lu dans les règles", () => {
    const state = withHero(newGame(C), "h_a", { level: 4 });
    expect(heroPower(C, state, "h_a")).toBe(10 + 2 * 3 + 2);
    expect(heroPowerBreakdown(C, state, "h_a")).toEqual({ base: 10, level: 6, equipment: 2, total: 18 });
    expect(heroPower(withRules({ powerPerLevel: 0 }), state, "h_a")).toBe(12);
    expect(heroPower(withRules({ powerPerLevel: 5 }), state, "h_a")).toBe(10 + 15 + 2);
  });

  it("héros inconnu : puissance 0, pas d'exception", () => {
    expect(heroPower(C, newGame(C), "personne")).toBe(0);
    expect(heroPowerBreakdown(C, newGame(C), "personne")).toEqual({ base: 0, level: 0, equipment: 0, total: 0 });
  });

  it("un objet équipé inconnu du contenu est ignoré", () => {
    expect(equipmentBonus(C, hero({ equipped: { weapon: "fantome" } }))).toBe(0);
  });
});

describe("chance de réussite", () => {
  it("chance = P / (P + D), bornée par les règles", () => {
    expect(successChance(C, 10, 10)).toBeCloseTo(0.5);
    expect(successChance(C, 12, 4)).toBeCloseTo(0.75);
    expect(successChance(C, 1, 1000)).toBe(0.1);
    expect(successChance(C, 1000, 1)).toBe(0.9);
  });

  it("A3 — les bornes viennent des règles", () => {
    const other = withRules({ minChance: 0.25, maxChance: 0.6 });
    expect(successChance(other, 1, 1000)).toBe(0.25);
    expect(successChance(other, 1000, 1)).toBe(0.6);
    expect(successChance(other, 10, 10)).toBeCloseTo(0.5);
  });

  it("A10 — difficulté ≤ 0 : chance maximale, jamais NaN", () => {
    expect(successChance(C, 10, 0)).toBe(0.9);
    expect(successChance(C, 10, -3)).toBe(0.9);
    expect(successChance(C, 10, -10)).toBe(0.9); // P + D = 0 : division par zéro évitée
    expect(successChance(C, 0, 0)).toBe(0.9);
    expect(successChance(C, 10, NaN)).toBe(0.9);
  });

  it("A10 — puissance ≤ 0 ou illisible : chance minimale ; puissance infinie : chance maximale", () => {
    expect(successChance(C, 0, 10)).toBe(0.1);
    expect(successChance(C, -4, 10)).toBe(0.1);
    expect(successChance(C, NaN, 10)).toBe(0.1);
    expect(successChance(C, Infinity, 10)).toBe(0.9);
    expect(successChance(C, Infinity, Infinity)).toBe(0.9);
  });

  it("A10 — jamais NaN sur une grille de valeurs", () => {
    const values = [-10, -1, 0, 0.5, 1, 10, 1e9, Infinity, -Infinity, NaN];
    for (const p of values) {
      for (const d of values) {
        const chance = successChance(C, p, d);
        expect(Number.isNaN(chance)).toBe(false);
        expect(chance).toBeGreaterThanOrEqual(0.1);
        expect(chance).toBeLessThanOrEqual(0.9);
      }
    }
  });
});

describe("équipement", () => {
  it("équipe un objet de l'inventaire dans SON emplacement, puis le retire", () => {
    let state = withHero(newGame(C), "h_c", { inventory: ["armure_x"] });
    state = equipItem(C, state, "h_c", "armure_x");
    expect(state.heroes.h_c.equipped.armor).toBe("armure_x");
    expect(heroPower(C, state, "h_c")).toBe(20 + 3);
    state = unequipSlot(state, "h_c", "armor");
    expect(state.heroes.h_c.equipped.armor).toBeUndefined();
    expect("armor" in state.heroes.h_c.equipped).toBe(false);
  });

  it("remplace l'objet du même emplacement", () => {
    let state = withHero(newGame(C), "h_a", { inventory: ["arme_a", "arme_z"] });
    state = equipItem(C, state, "h_a", "arme_z");
    expect(state.heroes.h_a.equipped).toEqual({ weapon: "arme_z" });
    expect(state.heroes.h_a.inventory).toEqual(["arme_a", "arme_z"]);
  });

  it("refuse (sans erreur, même référence) un objet absent de l'inventaire, inconnu, ou un héros inconnu", () => {
    const state = newGame(C);
    expect(equipItem(C, state, "h_a", "bijou_y")).toBe(state);
    expect(equipItem(C, state, "h_a", "fantome")).toBe(state);
    expect(equipItem(C, state, "personne", "arme_a")).toBe(state);
    expect(equipItem(C, state, "h_a", "arme_a")).toBe(state); // déjà équipé
    expect(unequipSlot(state, "h_a", "armor")).toBe(state); // déjà vide
    expect(unequipSlot(state, "personne", "weapon")).toBe(state);
  });
});
