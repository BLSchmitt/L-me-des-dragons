// Progression : XP, niveaux, chance de réussite, points de vie, inventaire commun, équipement.
// Toutes les valeurs d'équilibrage viennent de `content.rules` (aucune constante ici).
import { lookup } from "./lookup";
import { EquipError, EquipmentSlot, GameContent, GameState, HeroId, HeroState, ItemId } from "./types";

/** XP nécessaire pour passer du niveau `level` au suivant : xpPerLevel × n + xpRise × n(n − 1)/2. */
export function xpForLevel(content: GameContent, level: number): number {
  const { xpPerLevel, xpRise = 0 } = content.rules;
  return xpPerLevel * level + (xpRise * level * (level - 1)) / 2;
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

/** XP que ce héros peut encore recevoir avant le niveau maximal (0 s'il y est). */
export function xpRoom(content: GameContent, hero: HeroState): number {
  let room = 0;
  for (let level = hero.level; level < content.rules.maxLevel; level += 1) room += Math.max(0, xpForLevel(content, level));
  return Math.max(0, room - hero.xp);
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

// ---------------------------------------------------------------------------------------------------
// Points de vie des héros (un héros ne meurt jamais : à 0 il est seulement blessé, puis il récupère)
// ---------------------------------------------------------------------------------------------------

/** Points de vie maximaux d'un héros (0 si héros inconnu ou donnée illisible). */
export function heroMaxHp(content: GameContent, heroId: HeroId): number {
  const maxHp = lookup(content.heroes, heroId)?.maxHp;
  return maxHp !== undefined && Number.isFinite(maxHp) && maxHp > 0 ? Math.floor(maxHp) : 0;
}

/** Points de vie regagnés par milliseconde (0 si les règles sont illisibles). */
function regenPerMs(content: GameContent, maxHp: number): number {
  const perMinute = content.rules.heroHpRegenPerMinute * maxHp;
  return Number.isFinite(perMinute) && perMinute > 0 ? perMinute / 60000 : 0;
}

/** Points déjà rendus par la potion en cours (ou finie, tant qu'elle est notée) : sa part écoulée, arrondie en dessous. */
export function remedyHp(hero: HeroState, now: number): number {
  const { remedy } = hero;
  if (!remedy || !(remedy.hp > 0) || !Number.isFinite(remedy.hp) || !(now > remedy.from)) return 0;
  const share = now >= remedy.to || !(remedy.to > remedy.from) ? 1 : (now - remedy.from) / (remedy.to - remedy.from);
  return Math.floor(remedy.hp * share + 1e-9);
}

/**
 * Points de vie d'un héros à l'instant `now`, récupération et potion comprises (calcul paresseux : rien n'est
 * écrit) : min(maxHp, hp + floor(max(0, now − hpAt) × récupération) + part écoulée de la potion).
 * 0 si héros inconnu. Jamais NaN, jamais < 0, et ne baisse jamais avec le temps.
 */
export function heroHp(content: GameContent, state: GameState, heroId: HeroId, now: number): number {
  const hero = lookup(state.heroes, heroId);
  const maxHp = heroMaxHp(content, heroId);
  if (!hero || maxHp === 0) return 0;
  const base = Number.isFinite(hero.hp) ? Math.min(maxHp, Math.max(0, Math.floor(hero.hp))) : maxHp;
  const elapsed = Number.isFinite(now) && Number.isFinite(hero.hpAt) ? Math.max(0, now - hero.hpAt) : 0;
  const regained = Math.floor(elapsed * regenPerMs(content, maxHp)) + remedyHp(hero, now);
  return Number.isFinite(regained) ? Math.min(maxHp, base + regained) : maxHp;
}

/** Plus petit nombre de points de vie avec lequel un héros peut partir : ceil(heroMinHpToStart × maxHp). */
export function minHpToStart(content: GameContent, heroId: HeroId): number {
  const min = content.rules.heroMinHpToStart * heroMaxHp(content, heroId);
  return Number.isFinite(min) && min > 0 ? Math.ceil(min) : 0;
}

/** « Blessé » : sous le seuil de départ, le héros ne peut pas être envoyé en mission. */
export function isHeroWounded(content: GameContent, state: GameState, heroId: HeroId, now: number): boolean {
  return heroHp(content, state, heroId, now) < minHpToStart(content, heroId);
}

/** État d'un héros en un mot, pour son portrait. */
export type HeroHealth = "intact" | "raye" | "brise" | "grave";

/** « intact » à partir de 75 % des points de vie, « raye » à partir de 50 %, « brise » à partir de 25 %, « grave » en dessous. */
export function heroHealth(content: GameContent, state: GameState, heroId: HeroId, now: number): HeroHealth {
  const maxHp = heroMaxHp(content, heroId);
  if (maxHp === 0 || !lookup(state.heroes, heroId)) return "intact";
  const share = heroHp(content, state, heroId, now) / maxHp;
  return share >= 0.75 ? "intact" : share >= 0.5 ? "raye" : share >= 0.25 ? "brise" : "grave";
}

/** Instant (ms) où la potion en cours aura fini d'agir ; null si le héros n'en a pas, ou si elle a fini. */
export function healingUntil(state: GameState, heroId: HeroId, now: number): number | null {
  const remedy = lookup(state.heroes, heroId)?.remedy;
  return remedy && now < remedy.to ? remedy.to : null;
}

/**
 * Instant (ms) à partir duquel le héros peut partir : sa potion a fini d'agir et il n'est plus blessé.
 * Sans potion ni blessure : `hpAt`. Infinity si les règles interdisent toute récupération (validateContent le
 * refuse) ; 0 si héros inconnu.
 */
export function heroReadyAt(content: GameContent, state: GameState, heroId: HeroId): number {
  const hero = lookup(state.heroes, heroId);
  const maxHp = heroMaxHp(content, heroId);
  if (!hero || maxHp === 0) return 0;
  const hpAt = Number.isFinite(hero.hpAt) ? hero.hpAt : 0;
  const free = Math.max(hpAt, hero.remedy && Number.isFinite(hero.remedy.to) ? hero.remedy.to : hpAt);
  const threshold = minHpToStart(content, heroId);
  if (heroHp(content, state, heroId, free) >= threshold) return free;
  // Après la potion, seule la récupération compte : ce qui manque à `hpAt`, moins ce que la potion a rendu.
  const missing = threshold - heroHp(content, state, heroId, hpAt) - remedyHp(hero, free) + remedyHp(hero, hpAt);
  const rate = regenPerMs(content, maxHp);
  if (rate === 0 || threshold > maxHp) return Number.POSITIVE_INFINITY;
  // Arrondi flottant : on recale de quelques millisecondes au plus, dans chaque sens, sur le vrai calcul.
  let at = hpAt + Math.ceil(missing / rate);
  for (let i = 0; i < 4 && at > free && !isHeroWounded(content, state, heroId, at - 1); i += 1) at -= 1;
  for (let i = 0; i < 4 && isHeroWounded(content, state, heroId, at); i += 1) at += 1;
  return at;
}

/**
 * Points de vie que coûte une mission à un héros présent : ceil(taux × maxHp × facteur), où le taux est
 * heroHpLossOnSuccess ou heroHpLossOnFailure et le facteur celui de l'approche et des consommables. Un échec
 * coûte au moins 1 point. (Un héros ne perd jamais plus que ce qui lui reste : c'est `collectMission` qui borne.)
 */
export function heroHpLoss(content: GameContent, heroId: HeroId, success: boolean, factor = 1): number {
  const maxHp = heroMaxHp(content, heroId);
  if (maxHp === 0) return 0;
  const rate = success ? content.rules.heroHpLossOnSuccess : content.rules.heroHpLossOnFailure;
  const loss = rate * maxHp * (Number.isFinite(factor) && factor >= 0 ? factor : 1);
  const lost = Number.isFinite(loss) && loss > 0 ? Math.ceil(loss - 1e-9) : 0;
  return success ? lost : Math.max(1, lost);
}

/**
 * Écrit les points de vie du héros à l'instant `now` et fait repartir la récupération à `from`. Une potion qui
 * a fini d'agir est alors comptée une fois pour toutes, et oubliée.
 */
export function settleHp(content: GameContent, state: GameState, heroId: HeroId, now: number, from = now): HeroState {
  const { remedy: _finished, ...hero } = state.heroes[heroId];
  return { ...hero, hp: heroHp(content, state, heroId, now), hpAt: from };
}

// ---------------------------------------------------------------------------------------------------
// Inventaire commun et équipement
// ---------------------------------------------------------------------------------------------------

/** Exemplaires possédés d'un objet, équipés compris (0 si aucun). */
export function ownedCopies(state: GameState, itemId: ItemId): number {
  const count = lookup(state.inventory, itemId);
  return count !== undefined && Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
}

/** Nombre de héros qui portent cet objet. */
export function equippedCopies(state: GameState, itemId: ItemId): number {
  let worn = 0;
  for (const hero of Object.values(state.heroes)) {
    for (const equipped of Object.values(hero.equipped)) if (equipped === itemId) worn += 1;
  }
  return worn;
}

/** Exemplaires au pot commun, que personne ne porte : possédés − portés (jamais négatif). */
export function freeCopies(state: GameState, itemId: ItemId): number {
  return Math.max(0, ownedCopies(state, itemId) - equippedCopies(state, itemId));
}

/** Vrai si ce héros a le droit de porter cet objet (objet commun, ou exclusif à CE héros). */
export function canHeroUse(content: GameContent, heroId: HeroId, itemId: ItemId): boolean {
  const item = lookup(content.items, itemId);
  return item !== undefined && (item.exclusiveTo === undefined || item.exclusiveTo === heroId);
}

/**
 * null si le héros peut équiper cet objet, sinon la raison. Il faut un exemplaire libre au pot commun
 * et, pour un objet exclusif, être son héros. Permis même pendant une mission (l'issue est tirée au lancement).
 */
export function checkEquip(content: GameContent, state: GameState, heroId: HeroId, itemId: ItemId): EquipError | null {
  const hero = lookup(state.heroes, heroId);
  if (!hero || !lookup(content.heroes, heroId)) return "unknown_hero";
  const item = lookup(content.items, itemId);
  if (!item) return "unknown_item";
  if (hero.equipped[item.slot] === itemId) return "already_equipped";
  if (!canHeroUse(content, heroId, itemId)) return "exclusive";
  if (freeCopies(state, itemId) <= 0) return "none_free";
  return null;
}

/**
 * Équipe un exemplaire libre de l'inventaire commun dans SON emplacement ; l'objet qui s'y trouvait
 * retourne au pot commun. État inchangé (même référence) si `checkEquip` donne une raison.
 */
export function equipItem(content: GameContent, state: GameState, heroId: HeroId, itemId: ItemId): GameState {
  if (checkEquip(content, state, heroId, itemId) !== null) return state;
  const hero = state.heroes[heroId];
  const item = content.items[itemId];
  const next: HeroState = { ...hero, equipped: { ...hero.equipped, [item.slot]: itemId } };
  return { ...state, heroes: { ...state.heroes, [heroId]: next } };
}

/** Vide un emplacement : l'exemplaire retourne au pot commun. Sans effet s'il est déjà vide. */
export function unequipSlot(state: GameState, heroId: HeroId, slot: EquipmentSlot): GameState {
  const hero = lookup(state.heroes, heroId);
  if (!hero || hero.equipped[slot] === undefined) return state;
  const equipped = { ...hero.equipped };
  delete equipped[slot];
  return { ...state, heroes: { ...state.heroes, [heroId]: { ...hero, equipped } } };
}
