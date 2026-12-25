// Caractéristiques des héros : Force, Agilité, Magie, Meneur. Tout est dérivé du contenu et de l'état.
//   total = points de départ + croissance par niveau + équipement + don (rencontre, héritage d'un vétéran) + voie
import { encounterFlag } from "./conditions";
import { lookup } from "./lookup";
import { heroGrowth, pathRanks } from "./paths";
import { GameContent, GameState, HeroDef, HeroId, HeroState, MissionDef, STATS, Stat, Stats } from "./types";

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

// ---------------------------------------------------------------------------------------------------
// Ce qu'une mission demande
// ---------------------------------------------------------------------------------------------------

/** Une caractéristique demandée, et la part qu'elle compte. */
export interface StatDemand {
  stat: Stat;
  share: number;
}

/** Une caractéristique seule, ou plusieurs avec leurs parts. */
export type Demand = Stat | readonly StatDemand[];

/** Ce que demande une mission (passer `effectiveMission` pour l'approche choisie) : la principale d'abord, somme des parts = 1. */
export function demandOf(mission: Pick<MissionDef, "stat" | "second">): StatDemand[] {
  const { stat, second } = mission;
  if (!second || second.stat === stat || !(second.share > 0) || !(second.share < 1)) return [{ stat, share: 1 }];
  return [
    { stat, share: 1 - second.share },
    { stat: second.stat, share: second.share },
  ];
}

export const demandList = (demand: Demand): readonly StatDemand[] => (typeof demand === "string" ? [{ stat: demand, share: 1 }] : demand);

/** Points pondérés : Σ part × points. Pas encore arrondi. */
export function weigh(stats: Stats, demand: Demand): number {
  return demandList(demand).reduce((sum, { stat, share }) => sum + share * stats[stat], 0);
}

/** Arrondi à l'entier le plus proche (la moitié monte) ; 1e-9 rattrape les 6,499999… nés d'un produit de décimales. */
export const roundPoints = (points: number): number => Math.round(points + 1e-9);

// ---------------------------------------------------------------------------------------------------
// Caractéristiques d'un héros
// ---------------------------------------------------------------------------------------------------

/** Points gagnés depuis le niveau 1 : croissance × (niveau − 1), arrondie en dessous. `growth` : celle d'une voie (défaut : celle du héros). */
export function growthStats(def: HeroDef, level: number, growth: Stats = def.growth): Stats {
  const gained = noStats();
  for (const stat of STATS) gained[stat] = Math.max(0, Math.floor(growth[stat] * (Math.max(1, level) - 1) + 1e-9));
  return gained;
}

/** Caractéristiques propres au héros à un niveau donné, sans équipement, ni don, ni bonus de voie. */
export function heroStatsAtLevel(def: HeroDef, level: number, growth: Stats = def.growth): Stats {
  return addStats(growthStats(def, level, growth), def.stats);
}

/** Somme des points des objets équipés (ids inconnus ignorés). */
export function equipmentStats(content: GameContent, hero: HeroState): Stats {
  return Object.values(hero.equipped).reduce((sum, itemId) => addStats(sum, lookup(content.items, itemId)?.stats), noStats());
}

/** Ce que ce héros a reçu pour toujours : le don choisi à sa rencontre, et l'héritage de son bataillon (vétéran). */
export function giftStats(content: GameContent, state: GameState, heroId: HeroId): Stats {
  const legacy = lookup(state.heroes, heroId)?.legacy;
  const inherited = legacy ? addStats(noStats(), { [legacy.stat]: legacy.points }) : noStats();
  const chosen = state.flags[encounterFlag(heroId)];
  if (chosen === undefined) return inherited;
  const encounter = Object.values(content.missions).find((m) => m.encounter?.heroId === heroId)?.encounter;
  return addStats(inherited, encounter?.options.find((o) => o.id === chosen)?.bonus);
}

/** Bonus de TOUS les rangs acquis, dans toutes les voies du héros (certains retirent des points). */
export function pathStats(content: GameContent, state: GameState, heroId: HeroId): Stats {
  const ranks = pathRanks(content, state, heroId);
  let sum = noStats();
  for (const path of lookup(content.heroes, heroId)?.paths ?? []) {
    for (const { bonus } of path.ranks.slice(0, ranks[path.id] ?? 0)) sum = addStats(sum, bonus);
  }
  return sum;
}

export interface HeroStats {
  base: Stats;
  level: Stats;
  equipment: Stats;
  /** Don de la rencontre, et héritage d'un vétéran. */
  gift: Stats;
  /** Bonus des voies (parfois négatif). */
  path: Stats;
  total: Stats;
}

/** Détail des caractéristiques d'un héros de l'équipe (zéros si héros inconnu). Le total est exactement la somme des lignes. */
export function heroStats(content: GameContent, state: GameState, heroId: HeroId): HeroStats {
  const def = lookup(content.heroes, heroId);
  const hero = lookup(state.heroes, heroId);
  if (!def || !hero) return { base: noStats(), level: noStats(), equipment: noStats(), gift: noStats(), path: noStats(), total: noStats() };
  const base = { ...def.stats };
  const level = growthStats(def, hero.level, heroGrowth(content, state, heroId));
  const equipment = equipmentStats(content, hero);
  const gift = giftStats(content, state, heroId);
  const before = [level, equipment, gift].reduce(addStats, base);
  const path = pathStats(content, state, heroId);
  // Une voie ne fait jamais passer une caractéristique sous 0 : le malus compté est celui qui s'applique.
  for (const stat of STATS) path[stat] = Math.max(0 - before[stat], path[stat]);
  return { base, level, equipment, gift, path, total: addStats(before, path) };
}

/** Les lignes d'une puissance, dans l'ordre d'affichage. */
const POWER_PARTS = ["base", "level", "equipment", "gift", "path"] as const;

export interface PowerBreakdown {
  /** Caractéristique principale. */
  stat: Stat;
  base: number;
  level: number;
  equipment: number;
  gift: number;
  path: number;
  /** Exactement la somme des cinq lignes. */
  total: number;
}

/**
 * Puissance d'un héros pour ce qu'on lui demande, ligne par ligne : total = Σ part × points, arrondi UNE fois.
 * Chaque ligne est arrondie en dessous, et les points qui restent vont aux lignes les plus rognées (plus grand
 * reste ; à égalité, dans l'ordre des lignes) : le détail s'additionne toujours au total.
 * Sans `demand` : sa meilleure caractéristique.
 */
export function heroPowerBreakdown(content: GameContent, state: GameState, heroId: HeroId, demand?: Demand): PowerBreakdown {
  const stats = heroStats(content, state, heroId);
  const asked = demandList(demand ?? bestStat(stats.total));
  const exact = POWER_PARTS.map((part) => weigh(stats[part], asked));
  const whole = exact.map((points) => Math.floor(points + 1e-9));
  const total = roundPoints(exact.reduce((sum, points) => sum + points, 0));
  const left = total - whole.reduce((sum, points) => sum + points, 0);
  if (left > 0) {
    const byLoss = POWER_PARTS.map((_, i) => i).sort((a, b) => exact[b] - whole[b] - (exact[a] - whole[a]) || a - b);
    for (const i of byLoss.slice(0, left)) whole[i] += 1;
  }
  const [base, level, equipment, gift, path] = whole;
  return { stat: asked[0]?.stat ?? bestStat(stats.total), base, level, equipment, gift, path, total };
}

export function heroPower(content: GameContent, state: GameState, heroId: HeroId, demand?: Demand): number {
  return heroPowerBreakdown(content, state, heroId, demand).total;
}
