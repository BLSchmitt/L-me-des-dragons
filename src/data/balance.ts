// ÉQUILIBRAGE DU JEU : tout se règle ici, et seulement ici.
//   1. RULES           : les règles générales (chance, XP, points de vie, bataillons, coffres).
//   2. itemStats       : combien de points vaut un objet, selon sa couleur.
//   3. missionNumbers  : difficulté, XP, or et durée d'une mission, d'après son niveau.
//      otherWay        : une autre approche de la même mission (plus sûre = plus longue).
//   4. campApproach    : les trois façons d'attaquer un camp de gnolls.
//   5. abilityPower    : la force d'une capacité, selon le niveau où elle s'apprend.
// Rappel : chance = puissance / (puissance + difficulté), entre 5 % et 95 %.
//   À puissance égale à la difficulté : 50 %. Deux fois plus de puissance que de difficulté : 67 %.
// Après un changement, lancer « npx jest src/data » : les tests rejouent des parties entières.
import { ChoiceOptionDef, GameRules, Rarity, STATS, Stat, Stats } from "../game/types";

// ---------------------------------------------------------------------------------------------------
// 1. Règles générales
// ---------------------------------------------------------------------------------------------------

export const RULES: GameRules = {
  // Un point de Meneur du meilleur meneur rend les bataillons de l'équipe 4 % plus forts.
  leadershipPerPoint: 0.04,
  maxLevel: 7,
  // XP pour quitter chaque niveau : 70, 210, 420, 700, 1 050, puis 1 470. Les hauts niveaux coûtent de plus en
  // plus cher : qui fait tout le reste avant l'histoire n'arrive pas au maximum avant le dernier chapitre.
  xpPerLevel: 70,
  xpRise: 70,
  // Un échec rapporte le tiers de l'XP.
  failureXpDivisor: 3,
  // Compagnon affronté plutôt qu'accueilli, équipe au niveau maximal : 2 points d'XP deviennent 1 pièce.
  goldPerExtraXp: 0.5,
  minChance: 0.05,
  maxChance: 0.95,

  // Or au départ : de quoi recruter un premier bataillon de fantassins.
  startingGold: 15,
  // Héros : un échec coûte 40 % des points de vie ; ils reviennent à raison de 20 % par minute ;
  // sous 50 % le héros est « blessé » et ne part pas.
  heroHpLossOnFailure: 0.4,
  heroHpRegenPerMinute: 0.2,
  heroMinHpToStart: 0.5,
  // Bataillons : +1 de puissance par niveau, 10 au plus tous types confondus, niveau 6 au plus.
  troopPowerPerLevel: 1,
  maxTroopsTotal: 10,
  troopMaxLevel: 6,
  // Agrandir la limite d'un type : 40 pièces, puis 80, puis 120…
  capUpgradeCost: 40,
  // Chaque bataillon présent reçoit la moitié de l'XP de la mission.
  troopXpShare: 0.5,
  // Pertes définitives : 10 % de l'effectif à une réussite, 40 % à un échec ;
  // 10 % de pertes en moins par niveau au-delà du premier, sans descendre sous la moitié.
  troopLossOnSuccess: 0.1,
  troopLossOnFailure: 0.4,
  troopLossReductionPerLevel: 0.1,
  troopLossMinFactor: 0.5,
  // Une mission raccourcie par un consommable dure au moins 5 secondes.
  minBoostedDurationSec: 5,

  // La couleur d'un coffre suit sa meilleure récompense : l'objet à gagner, ou l'or qu'il contient.
  // Le coffre d'or reste rare : par l'or seul, il faut finir un arc ou une répétable de niveau 6.
  chestGold: { bleu: 12, violet: 40, or: 150 },
};

// ---------------------------------------------------------------------------------------------------
// 2. Objets
// ---------------------------------------------------------------------------------------------------

/** Points à répartir dans un objet, selon sa couleur. Changer un nombre ici change tous les objets de la couleur. */
export const ITEM_BUDGET: Record<Rarity, number> = { vert: 2, bleu: 4, violet: 6, or: 14 };

/**
 * Les points d'un objet : le budget de sa couleur, partagé entre ses caractéristiques.
 *   itemStats("violet", { force: 1 })             → 6 en Force
 *   itemStats("violet", { force: 1, agilite: 1 }) → 3 et 3 (deux caractéristiques : chacune moins forte)
 *   itemStats("violet", { force: 2, agilite: 1 }) → 4 et 2
 * Rien ne se perd : les points restants d'un partage inégal vont aux parts les plus rognées
 * (à égalité, dans l'ordre Force, Agilité, Magie, Meneur).
 */
export function itemStats(rarity: Rarity, parts: Partial<Stats>): Partial<Stats> {
  const budget = ITEM_BUDGET[rarity];
  const used = STATS.filter((stat) => (parts[stat] ?? 0) > 0);
  const whole = used.reduce((sum, stat) => sum + (parts[stat] ?? 0), 0);
  const exact = (stat: Stat) => (budget * (parts[stat] ?? 0)) / whole;
  const stats: Partial<Stats> = {};
  for (const stat of used) stats[stat] = Math.floor(exact(stat) + 1e-9);
  const left = budget - used.reduce((sum, stat) => sum + (stats[stat] ?? 0), 0);
  const byLoss = [...used].sort((a, b) => exact(b) - (stats[b] ?? 0) - (exact(a) - (stats[a] ?? 0)) || STATS.indexOf(a) - STATS.indexOf(b));
  for (const stat of byLoss.slice(0, left)) stats[stat] = (stats[stat] ?? 0) + 1;
  return stats;
}

/** Couleur et points d'un objet, écrits ensemble : ils ne peuvent pas se contredire. */
export const itemOf = (rarity: Rarity, parts: Partial<Stats>): { rarity: Rarity; stats: Partial<Stats> } => ({ rarity, stats: itemStats(rarity, parts) });

// ---------------------------------------------------------------------------------------------------
// 3. Missions
// ---------------------------------------------------------------------------------------------------

/** chapitre = quête principale ; secondaire = mission unique ; repetable = mission qui se refait à volonté. */
export type MissionPace = "chapitre" | "secondaire" | "repetable";

/** XP et or d'une mission qui se fait une fois, à multiplier par son niveau. */
const REWARDS: Record<Exclude<MissionPace, "repetable">, { xp: number; gold: number }> = {
  chapitre: { xp: 105, gold: 10 },
  secondaire: { xp: 25, gold: 8 },
};

/**
 * Une mission répétable paie AU TEMPS PASSÉ : XP et or par minute au niveau 1, et `rise` de plus à chaque
 * niveau (0,35 = +35 %). C'est assez pour qu'un niveau plus haut rapporte plus à la minute, échecs compris.
 */
const PER_MINUTE = { xp: 17, gold: 28.8, rise: 0.35 };

/** Durée en secondes au niveau 1, 2, 3… Courte : le jeu est en test. */
const DURATION_SEC = [25, 45, 60, 90, 120, 180, 240];

/** Le dernier chapitre d'un arc : deux fois plus d'XP (Pierre finit au niveau 6 ou 7), trois fois plus d'or (un coffre d'or). */
export const finaleRewards = (level: number) => ({ xpReward: REWARDS.chapitre.xp * level * 2, goldReward: REWARDS.chapitre.gold * level * 3 });

/** Difficulté moyenne d'un niveau : 5 au niveau 1, puis 4 de plus par niveau. */
export const levelDifficulty = (level: number): number => 5 + 4 * (level - 1);

export interface MissionNumbers {
  level: number;
  difficulty: number;
  xpReward: number;
  goldReward: number;
  durationSec: number;
}

/**
 * Les chiffres d'une mission, d'après son niveau et son genre.
 * `hardness` multiplie la seule difficulté : 1 = un héros du niveau de la mission, dans sa spécialité ;
 * environ 1,3 = il lui faut un avantage ; 2 ou plus = une mission d'équipe (plusieurs héros, des bataillons).
 */
export function missionNumbers(level: number, pace: MissionPace, hardness = 1): MissionNumbers {
  const durationSec = DURATION_SEC[Math.min(DURATION_SEC.length, Math.max(1, level)) - 1];
  const worth = (durationSec / 60) * (1 + PER_MINUTE.rise * (level - 1));
  return {
    level,
    difficulty: Math.max(1, Math.round(levelDifficulty(level) * hardness)),
    xpReward: pace === "repetable" ? Math.round(PER_MINUTE.xp * worth) : REWARDS[pace].xp * level,
    goldReward: pace === "repetable" ? Math.round(PER_MINUTE.gold * worth) : REWARDS[pace].gold * level,
    durationSec,
  };
}

/** XP d'un compagnon refusé qu'on préfère affronter : autant qu'un chapitre de ce niveau. */
export const refusalXp = (level: number): number => REWARDS.chapitre.xp * level;

/** Or qu'un compagnon refusé laisse avec son objet : une fois et demie celui d'un chapitre de ce niveau. */
export const refusalGold = (level: number): number => REWARDS.chapitre.gold * 1.5 * level;

/** Une approche : ce qu'elle demande, sa dureté, sa durée (× celle de la mission) et son or (× celui de la mission). */
export interface Way {
  stat: Stat;
  hardness: number;
  time: number;
  gold?: number;
}
type ApproachNumbers = Pick<ChoiceOptionDef, "stat" | "difficultyModifier" | "durationFactor" | "rewards">;

/**
 * Une autre façon de mener une mission : autre caractéristique, autre difficulté, autre durée.
 *   otherWay(3, "secondaire", 1.2, { stat: "magie", hardness: 0.7, time: 2 })
 * se lit : la mission secondaire de niveau 3 a une dureté de 1,2 ; cette approche demande la Magie, avec
 * une dureté de 0,7 (au lieu de 1,2, pas en plus), et prend deux fois plus de temps. `gold` multiplie l'or.
 * Règle : plus sûr = plus long. Pierre est un mauvais mage et un mauvais meneur : pour qu'une voie patiente
 * soit plus sûre pour lui, sa dureté doit être bien plus basse.
 */
export function otherWay(level: number, pace: MissionPace, missionHardness: number, way: Way): ApproachNumbers {
  const mission = missionNumbers(level, pace, missionHardness);
  return {
    stat: way.stat,
    difficultyModifier: missionNumbers(level, pace, way.hardness).difficulty - mission.difficulty,
    durationFactor: way.time,
    ...(way.gold === undefined ? {} : { rewards: { gold: Math.round(mission.goldReward * way.gold) } }),
  };
}

// ---------------------------------------------------------------------------------------------------
// 4. Camps de gnolls : trois approches
// ---------------------------------------------------------------------------------------------------

type CampStyle = "front" | "nuit" | "encercler";

/**
 * Chaque approche a son intérêt :
 *   front     : la plus rapide et la plus riche, la plus risquée ;
 *   nuit      : la plus sûre, la plus longue, la moins payée ;
 *   encercler : plus sûre que l'assaut dès qu'il y a des bataillons, avec un butin que les autres n'ont pas.
 * `gold` multiplie l'or du camp.
 */
const CAMP: Record<CampStyle, Way> = {
  front: { stat: "force", hardness: 1.3, time: 1 },
  nuit: { stat: "agilite", hardness: 0.25, time: 2.4, gold: 0.25 },
  encercler: { stat: "meneur", hardness: 0.75, time: 1.6, gold: 0.5 },
};

/** Les chiffres d'une approche d'un camp de ce niveau ; la mission elle-même est `missionNumbers(level, "repetable")`. */
export const campApproach = (level: number, style: CampStyle): ApproachNumbers => otherWay(level, "repetable", 1, CAMP[style]);

// ---------------------------------------------------------------------------------------------------
// 5. Capacités des héros
// ---------------------------------------------------------------------------------------------------

export type AbilityReach = "adversaire" | "caracteristique" | "toujours" | "bataillon";

/**
 * Puissance d'une capacité, selon ce qui la déclenche et le niveau où elle s'apprend (1, 3, 5, 7).
 * Plus elle sert souvent, moins elle vaut. Celle du niveau 7 est nettement plus forte.
 */
const ABILITY_POWER: Record<AbilityReach, Record<1 | 3 | 5 | 7, number>> = {
  // Contre un genre d'adversaire, ou aux côtés d'un héros précis.
  adversaire: { 1: 6, 3: 8, 5: 10, 7: 16 },
  // Quand la mission demande cette caractéristique.
  caracteristique: { 1: 4, 3: 6, 5: 8, 7: 14 },
  // À chaque mission.
  toujours: { 1: 3, 3: 4, 5: 6, 7: 10 },
  // Par bataillon présent (trois au plus).
  bataillon: { 1: 2, 3: 3, 5: 4, 7: 6 },
};

/** Puissance d'une capacité de héros apprise à ce niveau. */
export const abilityPower = (level: 1 | 3 | 5 | 7, reach: AbilityReach): number => ABILITY_POWER[reach][level];
