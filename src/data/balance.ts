// Règles d'équilibrage. Ce sont exactement les règles du Jalon 0 :
//   chance = puissance / (puissance + difficulté), bornée de 5 % à 95 % ;
//   le niveau ne donne aucune puissance ; XP requise = 100 × niveau ; un échec rapporte floor(XP / 3).
import { GameRules } from "../game/types";

export const RULES: GameRules = {
  powerPerLevel: 0,
  maxLevel: 99,
  xpPerLevel: 100,
  failureXpDivisor: 3,
  minChance: 0.05,
  maxChance: 0.95,
};
