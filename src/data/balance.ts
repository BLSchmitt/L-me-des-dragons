// Règles d'équilibrage.
// Les six premières sont exactement celles du Jalon 0 :
//   chance = puissance / (puissance + difficulté), bornée de 5 % à 95 % ;
//   le niveau ne donne aucune puissance ; XP requise = 100 × niveau ; un échec rapporte floor(XP / 3).
// Les suivantes arrivent avec le lot « Équipes » (points de vie, bataillons, consommables, or commun) :
// ce sont des propositions de jeu, consignées une à une dans src/data/invented.ts (nature « regle »).
import { GameRules } from "../game/types";

export const RULES: GameRules = {
  powerPerLevel: 0,
  maxLevel: 99,
  xpPerLevel: 100,
  failureXpDivisor: 3,
  minChance: 0.05,
  maxChance: 0.95,

  // ----- Lot « Équipes » -----
  // Or commun de départ : la somme de l'or des trois héros du Jalon 0 (10 + 8 + 15). Rien d'autre n'est offert.
  startingGold: 33,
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

  // ----- Coffres -----
  // La couleur d'un coffre suit sa meilleure récompense : l'objet à gagner, ou l'or qu'il contient.
  chestGold: { bleu: 12, violet: 25, or: 60 },
};
