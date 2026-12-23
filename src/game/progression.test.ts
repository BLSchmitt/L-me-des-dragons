// Tests du moteur sur le CONTENU D'ESSAI (règles propres : +2 de puissance par niveau, niveau max 5,
// 50 XP × niveau, échec = XP / 4, chance bornée de 10 % à 90 %). Aucune valeur du contenu réel ici.
import { FIXTURE, withRules } from "./__fixtures__/content";
import {
  addXp,
  canHeroUse,
  checkEquip,
  equipItem,
  equipmentBonus,
  equippedCopies,
  failureHpLoss,
  freeCopies,
  heroHp,
  heroMaxHp,
  heroPower,
  heroPowerBreakdown,
  heroReadyAt,
  isHeroWounded,
  isMaxLevel,
  minHpToStart,
  ownedCopies,
  successChance,
  unequipSlot,
  xpForLevel,
} from "./progression";
import { newGame } from "./save";
import { GameState, HeroState } from "./types";

const C = FIXTURE;
const hero = (over: Partial<HeroState> = {}): HeroState => ({ level: 1, xp: 0, equipped: {}, hp: 20, hpAt: 0, ...over });
/** Ajoute des exemplaires à l'inventaire commun. */
const withItems = (state: GameState, items: Record<string, number>): GameState => ({ ...state, inventory: { ...state.inventory, ...items } });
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

describe("points de vie des héros (règles du contenu : −25 % à l'échec, +50 % par minute, départ à 40 %)", () => {
  const T0 = 1_800_000_000_000;
  const hurt = (heroId: string, hp: number, hpAt = T0): GameState => withHero(newGame(C), heroId, { hp, hpAt });

  it("une partie neuve commence avec tous ses points de vie, lus dans le contenu", () => {
    const state = newGame(C);
    expect([heroMaxHp(C, "h_a"), heroMaxHp(C, "h_b"), heroMaxHp(C, "h_c")]).toEqual([20, 10, 16]);
    for (const heroId of ["h_a", "h_b", "h_c"]) {
      expect(heroHp(C, state, heroId, T0)).toBe(heroMaxHp(C, heroId));
      expect(isHeroWounded(C, state, heroId, T0)).toBe(false);
      expect(state.heroes[heroId]).toMatchObject({ hp: heroMaxHp(C, heroId), hpAt: 0 });
    }
  });

  it("récupération paresseuse : hp + floor(temps écoulé × récupération), plafonnée au maximum, sans rien écrire", () => {
    const state = hurt("h_a", 5); // 20 PV max, +50 % par minute = 1 PV toutes les 6 s
    expect(heroHp(C, state, "h_a", T0)).toBe(5);
    expect(heroHp(C, state, "h_a", T0 + 5_999)).toBe(5);
    expect(heroHp(C, state, "h_a", T0 + 6_000)).toBe(6);
    expect(heroHp(C, state, "h_a", T0 + 60_000)).toBe(15);
    expect(heroHp(C, state, "h_a", T0 + 90_000)).toBe(20);
    expect(heroHp(C, state, "h_a", T0 + 10 * 86_400_000)).toBe(20); // jamais au-delà du maximum
    expect(state.heroes.h_a).toMatchObject({ hp: 5, hpAt: T0 }); // l'état n'est pas modifié
  });

  it("le temps ne retire jamais de points de vie : avant `hpAt` (héros en route, horloge reculée), rien ne bouge", () => {
    const state = hurt("h_a", 5, T0 + 30_000);
    expect(heroHp(C, state, "h_a", T0)).toBe(5);
    expect(heroHp(C, state, "h_a", T0 + 30_000)).toBe(5);
    expect(heroHp(C, state, "h_a", T0 + 36_000)).toBe(6);
  });

  it("la récupération suit les règles et le maximum du héros (rien n'est en dur)", () => {
    const state = hurt("h_b", 0); // 10 PV max : 1 PV toutes les 12 s
    expect(heroHp(C, state, "h_b", T0 + 12_000)).toBe(1);
    expect(heroHp(withRules({ heroHpRegenPerMinute: 1 }), state, "h_b", T0 + 12_000)).toBe(2);
    expect(heroHp(withRules({ heroHpRegenPerMinute: 0 }), state, "h_b", T0 + 86_400_000)).toBe(0);
  });

  it("blessé = sous ceil(heroMinHpToStart × maxHp) ; le seuil lui-même permet de partir", () => {
    expect([minHpToStart(C, "h_a"), minHpToStart(C, "h_b"), minHpToStart(C, "h_c")]).toEqual([8, 4, 7]); // 6,4 arrondi à 7
    expect(isHeroWounded(C, hurt("h_a", 7), "h_a", T0)).toBe(true);
    expect(isHeroWounded(C, hurt("h_a", 8), "h_a", T0)).toBe(false);
    expect(isHeroWounded(C, hurt("h_a", 7), "h_a", T0 + 6_000)).toBe(false); // il a récupéré entre-temps
    expect(minHpToStart(withRules({ heroMinHpToStart: 0.5 }), "h_a")).toBe(10);
  });

  it("heroReadyAt : le premier instant où le héros n'est plus blessé", () => {
    const state = hurt("h_a", 5); // il manque 3 PV : 18 s
    const at = heroReadyAt(C, state, "h_a");
    expect(at).toBe(T0 + 18_000);
    expect(isHeroWounded(C, state, "h_a", at - 1)).toBe(true);
    expect(isHeroWounded(C, state, "h_a", at)).toBe(false);
    expect(heroReadyAt(C, hurt("h_a", 8), "h_a")).toBe(T0); // pas blessé : tout de suite
    expect(heroReadyAt(C, newGame(C), "h_a")).toBe(0);
    expect(heroReadyAt(C, hurt("h_a", 0), "h_a")).toBe(T0 + 48_000);
  });

  it("heroReadyAt est exact pour tous les points de vie de départ (jamais une milliseconde trop tôt ni trop tard)", () => {
    for (const heroId of ["h_a", "h_b", "h_c"]) {
      for (let hp = 0; hp <= heroMaxHp(C, heroId); hp++) {
        const state = hurt(heroId, hp);
        const at = heroReadyAt(C, state, heroId);
        expect(isHeroWounded(C, state, heroId, at)).toBe(false);
        if (at > T0) expect(isHeroWounded(C, state, heroId, at - 1)).toBe(true);
      }
    }
  });

  it("sans récupération possible, un héros blessé n'est jamais prêt (Infinity, pas de boucle)", () => {
    expect(heroReadyAt(withRules({ heroHpRegenPerMinute: 0 }), hurt("h_a", 1), "h_a")).toBe(Infinity);
    expect(heroReadyAt(withRules({ heroMinHpToStart: 2 }), hurt("h_a", 1), "h_a")).toBe(Infinity);
  });

  it("perte à l'échec : ceil(heroHpLossOnFailure × maxHp)", () => {
    expect([failureHpLoss(C, "h_a"), failureHpLoss(C, "h_b"), failureHpLoss(C, "h_c")]).toEqual([5, 3, 4]); // 2,5 arrondi à 3
    expect(failureHpLoss(withRules({ heroHpLossOnFailure: 0.4 }), "h_a")).toBe(8);
    expect(failureHpLoss(withRules({ heroHpLossOnFailure: 0 }), "h_a")).toBe(0);
  });

  it("données illisibles ou héros inconnu : jamais d'exception, jamais NaN", () => {
    expect(heroMaxHp(C, "personne")).toBe(0);
    expect(heroHp(C, newGame(C), "personne", T0)).toBe(0);
    expect(isHeroWounded(C, newGame(C), "personne", T0)).toBe(false);
    expect(heroReadyAt(C, newGame(C), "personne")).toBe(0);
    expect(heroHp(C, hurt("h_a", NaN), "h_a", T0)).toBe(20);
    expect(heroHp(C, hurt("h_a", -4), "h_a", T0)).toBe(0);
    expect(heroHp(C, hurt("h_a", 99), "h_a", T0)).toBe(20);
    expect(heroHp(C, hurt("h_a", 5, NaN), "h_a", T0)).toBe(5);
    expect(heroHp(C, hurt("h_a", 5), "h_a", NaN)).toBe(5);
  });
});

describe("inventaire commun et équipement", () => {
  it("une partie neuve possède un exemplaire de chaque objet porté au départ, et rien d'autre", () => {
    const state = newGame(C);
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1 });
    expect([ownedCopies(state, "arme_a"), equippedCopies(state, "arme_a"), freeCopies(state, "arme_a")]).toEqual([1, 1, 0]);
    expect([ownedCopies(state, "armure_x"), equippedCopies(state, "armure_x"), freeCopies(state, "armure_x")]).toEqual([0, 0, 0]);
    expect(ownedCopies(state, "fantome")).toBe(0);
    expect(ownedCopies(state, "constructor")).toBe(0);
  });

  it("exemplaires libres = possédés − portés, jamais négatif", () => {
    let state = withItems(newGame(C), { armure_x: 2 });
    expect(freeCopies(state, "armure_x")).toBe(2);
    state = equipItem(C, state, "h_a", "armure_x");
    expect([equippedCopies(state, "armure_x"), freeCopies(state, "armure_x")]).toEqual([1, 1]);
    state = equipItem(C, state, "h_c", "armure_x");
    expect([equippedCopies(state, "armure_x"), freeCopies(state, "armure_x")]).toEqual([2, 0]);
    expect(freeCopies({ ...state, inventory: {} }, "armure_x")).toBe(0); // inventaire incohérent : 0, pas −2
  });

  it("équipe un exemplaire libre dans SON emplacement, puis le rend au pot commun", () => {
    let state = withItems(newGame(C), { armure_x: 1 });
    state = equipItem(C, state, "h_c", "armure_x");
    expect(state.heroes.h_c.equipped.armor).toBe("armure_x");
    expect(heroPower(C, state, "h_c")).toBe(20 + 3);
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1, armure_x: 1 }); // l'inventaire compte aussi les objets portés
    state = unequipSlot(state, "h_c", "armor");
    expect(state.heroes.h_c.equipped.armor).toBeUndefined();
    expect("armor" in state.heroes.h_c.equipped).toBe(false);
    expect(freeCopies(state, "armure_x")).toBe(1);
  });

  it("remplace l'objet du même emplacement : l'ancien retourne au pot commun, pour n'importe quel héros", () => {
    let state = withItems(newGame(C), { arme_z: 1 });
    state = equipItem(C, state, "h_a", "arme_z");
    expect(state.heroes.h_a.equipped).toEqual({ weapon: "arme_z" });
    expect(freeCopies(state, "arme_a")).toBe(1);
    expect(checkEquip(C, state, "h_c", "arme_a")).toBeNull();
    state = equipItem(C, state, "h_c", "arme_a"); // l'arme de départ de A passe à C : elle est commune
    expect(state.heroes.h_c.equipped).toEqual({ weapon: "arme_a" });
    expect(state.inventory).toEqual({ arme_a: 1, bijou_b: 1, arme_z: 1 });
  });

  it("un seul exemplaire ne se porte qu'une fois : il faut le retirer à l'un pour l'équiper à l'autre", () => {
    let state = withItems(newGame(C), { armure_x: 1 });
    state = equipItem(C, state, "h_a", "armure_x");
    expect(checkEquip(C, state, "h_c", "armure_x")).toBe("none_free");
    expect(equipItem(C, state, "h_c", "armure_x")).toBe(state);
    state = equipItem(C, unequipSlot(state, "h_a", "armor"), "h_c", "armure_x");
    expect(state.heroes.h_c.equipped.armor).toBe("armure_x");
    expect(state.heroes.h_a.equipped.armor).toBeUndefined();
  });

  it("objet exclusif : seul son héros peut l'équiper, même s'il est libre au pot commun", () => {
    expect(canHeroUse(C, "h_b", "bijou_b")).toBe(true);
    expect(canHeroUse(C, "h_a", "bijou_b")).toBe(false);
    expect(canHeroUse(C, "h_a", "bijou_y")).toBe(true);
    expect(canHeroUse(C, "h_a", "fantome")).toBe(false);
    const state = unequipSlot(newGame(C), "h_b", "trinket"); // le bijou de B est libre
    expect(freeCopies(state, "bijou_b")).toBe(1);
    expect(checkEquip(C, state, "h_a", "bijou_b")).toBe("exclusive");
    expect(checkEquip(C, state, "h_c", "bijou_b")).toBe("exclusive");
    expect(equipItem(C, state, "h_a", "bijou_b")).toBe(state);
    expect(checkEquip(C, state, "h_b", "bijou_b")).toBeNull();
    expect(equipItem(C, state, "h_b", "bijou_b").heroes.h_b.equipped).toEqual({ trinket: "bijou_b" });
  });

  it("refuse (sans erreur, même référence) un objet que personne ne possède, inconnu, déjà porté, ou un héros inconnu", () => {
    const state = newGame(C);
    expect(checkEquip(C, state, "h_a", "bijou_y")).toBe("none_free");
    expect(equipItem(C, state, "h_a", "bijou_y")).toBe(state);
    expect(checkEquip(C, state, "h_a", "fantome")).toBe("unknown_item");
    expect(equipItem(C, state, "h_a", "fantome")).toBe(state);
    expect(checkEquip(C, state, "personne", "arme_a")).toBe("unknown_hero");
    expect(equipItem(C, state, "personne", "arme_a")).toBe(state);
    expect(checkEquip(C, state, "h_a", "arme_a")).toBe("already_equipped");
    expect(equipItem(C, state, "h_a", "arme_a")).toBe(state);
    expect(checkEquip(C, state, "h_c", "arme_a")).toBe("none_free"); // portée par A
    expect(unequipSlot(state, "h_a", "armor")).toBe(state); // déjà vide
    expect(unequipSlot(state, "personne", "weapon")).toBe(state);
  });
});
