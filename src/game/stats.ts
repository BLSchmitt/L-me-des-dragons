// Caractéristiques des héros : Force, Agilité, Magie, Meneur. Tout est dérivé du contenu et de l'état.
//   total = points de départ + croissance par niveau + équipement + don choisi à la rencontre
import { encounterFlag } from "./conditions";
import { lookup } from "./lookup";
import { GameContent, GameState, HeroDef, HeroId, HeroState, STATS, Stat, Stats } from "./types";

export const noStats = (): Stats => ({ force: 0, agilite: 0, magie: 0, meneur: 0 });

export function addStats(a: Stats, b: Partial<Stats> | undefined): Stats {
  const sum = { ...a };
  for (const stat of STATS) {
    const extra = b?.[stat];
    if (extra !== undefined && Number.isFinite(extra)) sum[stat] += extra;
  }
  return sum;
}

/** La caractéristique la plus haute (à égalité, la première dans l'ordre de STATS). */
export function bestStat(stats: Stats): Stat {
  return STATS.reduce((best, stat) => (stats[stat] > stats[best] ? stat : best), STATS[0]);
}

/** Points gagnés depuis le niveau 1 : croissance × (niveau − 1), arrondie en dessous. */
export function growthStats(def: HeroDef, level: number): Stats {
  const gained = noStats();
  for (const stat of STATS) gained[stat] = Math.max(0, Math.floor(def.growth[stat] * (Math.max(1, level) - 1) + 1e-9));
  return gained;
}

/** Caractéristiques propres au héros à un niveau donné, sans équipement ni don. */
export function heroStatsAtLevel(def: HeroDef, level: number): Stats {
  return addStats(growthStats(def, level), def.stats);
}

/** Somme des points des objets équipés (ids inconnus ignorés). */
export function equipmentStats(content: GameContent, hero: HeroState): Stats {
  return Object.values(hero.equipped).reduce((sum, itemId) => addStats(sum, lookup(content.items, itemId)?.stats), noStats());
}

/** Points que le choix fait à la rencontre donne à ce compagnon, pour toujours. */
export function giftStats(content: GameContent, state: GameState, heroId: HeroId): Stats {
  const chosen = state.flags[encounterFlag(heroId)];
  if (chosen === undefined) return noStats();
  const encounter = Object.values(content.missions).find((m) => m.encounter?.heroId === heroId)?.encounter;
  return addStats(noStats(), encounter?.options.find((o) => o.id === chosen)?.bonus);
}

export interface HeroStats {
  base: Stats;
  level: Stats;
  equipment: Stats;
  gift: Stats;
  total: Stats;
}

/** Détail des caractéristiques d'un héros de l'équipe (zéros si héros inconnu). */
export function heroStats(content: GameContent, state: GameState, heroId: HeroId): HeroStats {
  const def = lookup(content.heroes, heroId);
  const hero = lookup(state.heroes, heroId);
  if (!def || !hero) return { base: noStats(), level: noStats(), equipment: noStats(), gift: noStats(), total: noStats() };
  const base = { ...def.stats };
  const level = growthStats(def, hero.level);
  const equipment = equipmentStats(content, hero);
  const gift = giftStats(content, state, heroId);
  return { base, level, equipment, gift, total: [level, equipment, gift].reduce(addStats, base) };
}

export interface PowerBreakdown {
  stat: Stat;
  base: number;
  level: number;
  equipment: number;
  gift: number;
  total: number;
}

/** Puissance d'un héros dans une caractéristique, ligne par ligne. Sans `stat` : sa meilleure caractéristique. */
export function heroPowerBreakdown(content: GameContent, state: GameState, heroId: HeroId, stat?: Stat): PowerBreakdown {
  const stats = heroStats(content, state, heroId);
  const used = stat ?? bestStat(stats.total);
  return {
    stat: used,
    base: stats.base[used],
    level: stats.level[used],
    equipment: stats.equipment[used],
    gift: stats.gift[used],
    total: stats.total[used],
  };
}

export function heroPower(content: GameContent, state: GameState, heroId: HeroId, stat?: Stat): number {
  return heroPowerBreakdown(content, state, heroId, stat).total;
}
