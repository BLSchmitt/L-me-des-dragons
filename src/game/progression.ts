// Progression : XP, niveaux, puissance, chance de réussite, équipement.
// Toutes les valeurs d'équilibrage viennent de `content.rules` (aucune constante ici).
import { lookup } from "./lookup";
import { EquipmentSlot, GameContent, GameState, HeroId, HeroState, ItemId } from "./types";

/** XP nécessaire pour passer du niveau `level` au suivant (xpPerLevel × niveau). */
export function xpForLevel(content: GameContent, level: number): number {
  return content.rules.xpPerLevel * level;
}

/** Vrai quand le niveau maximal est atteint : l'XP ne monte plus. */
export function isMaxLevel(content: GameContent, level: number): boolean {
  return level >= content.rules.maxLevel;
}

/**
 * Ajoute de l'XP et fait passer autant de niveaux que nécessaire, sans dépasser `rules.maxLevel`.
 * Au niveau maximum l'XP reste à 0 (barre pleine côté écran), sans erreur.
 * Rend le même objet `hero` si rien ne change.
 */
export function addXp(
  content: GameContent,
  hero: HeroState,
  amount: number
): { hero: HeroState; leveledUp: boolean; levelsGained: number } {
  const { maxLevel } = content.rules;
  let level = hero.level;
  let xp = hero.xp + (Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0);
  while (level < maxLevel) {
    const needed = xpForLevel(content, level);
    if (!(needed > 0) || xp < needed) break; // needed ≤ 0 : règles invalides, on ne boucle pas
    xp -= needed;
    level += 1;
  }
  if (level >= maxLevel) xp = 0;
  const levelsGained = level - hero.level;
  if (levelsGained === 0 && xp === hero.xp) return { hero, leveledUp: false, levelsGained: 0 };
  return { hero: { ...hero, level, xp }, leveledUp: levelsGained > 0, levelsGained };
}

/** Somme des bonus des objets équipés (ids inconnus ignorés). */
export function equipmentBonus(content: GameContent, hero: HeroState): number {
  let bonus = 0;
  for (const itemId of Object.values(hero.equipped)) {
    const item = lookup(content.items, itemId);
    if (item) bonus += item.powerBonus;
  }
  return bonus;
}

export interface PowerBreakdown {
  base: number;
  /** powerPerLevel × (niveau − 1). */
  level: number;
  equipment: number;
  total: number;
}

/** Détail de la puissance d'un héros (zéros si héros inconnu). */
export function heroPowerBreakdown(content: GameContent, state: GameState, heroId: HeroId): PowerBreakdown {
  const def = lookup(content.heroes, heroId);
  const hero = lookup(state.heroes, heroId);
  if (!def || !hero) return { base: 0, level: 0, equipment: 0, total: 0 };
  const base = def.basePower;
  const level = content.rules.powerPerLevel * (hero.level - 1);
  const equipment = equipmentBonus(content, hero);
  return { base, level, equipment, total: base + level + equipment };
}

/** Puissance = base du héros + powerPerLevel × (niveau − 1) + bonus des objets équipés. 0 si héros inconnu. */
export function heroPower(content: GameContent, state: GameState, heroId: HeroId): number {
  return heroPowerBreakdown(content, state, heroId).total;
}

/**
 * Chance de réussite = puissance / (puissance + difficulté), bornée à [minChance, maxChance].
 * Difficulté ≤ 0 (ou illisible) ⇒ maxChance ; puissance ≤ 0 (ou illisible) ⇒ minChance. Jamais NaN.
 */
export function successChance(content: GameContent, power: number, difficulty: number): number {
  const { minChance, maxChance } = content.rules;
  if (!(difficulty > 0)) return maxChance;
  if (!(power > 0)) return minChance;
  const chance = power / (power + difficulty);
  if (!Number.isFinite(chance)) return maxChance; // puissance infinie
  return Math.min(maxChance, Math.max(minChance, chance));
}

/**
 * Équipe un objet de l'inventaire dans SON emplacement (permis même pendant une mission :
 * l'issue est tirée au lancement). Sans effet si objet inconnu ou absent de l'inventaire.
 */
export function equipItem(content: GameContent, state: GameState, heroId: HeroId, itemId: ItemId): GameState {
  const hero = lookup(state.heroes, heroId);
  const item = lookup(content.items, itemId);
  if (!hero || !item || !hero.inventory.includes(itemId)) return state;
  if (hero.equipped[item.slot] === itemId) return state;
  const next: HeroState = { ...hero, equipped: { ...hero.equipped, [item.slot]: itemId } };
  return { ...state, heroes: { ...state.heroes, [heroId]: next } };
}

/** Vide un emplacement. Sans effet s'il est déjà vide. */
export function unequipSlot(state: GameState, heroId: HeroId, slot: EquipmentSlot): GameState {
  const hero = lookup(state.heroes, heroId);
  if (!hero || hero.equipped[slot] === undefined) return state;
  const equipped = { ...hero.equipped };
  delete equipped[slot];
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...hero, equipped } } };
}
