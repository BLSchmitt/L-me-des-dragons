// Conditions et effets : le seul « langage » que les données utilisent pour parler au moteur.
// Tout est pur et total (aucune exception). Le contenu ne sert qu'à lire la voie d'un héros.
import { lookup } from "./lookup";
import { heroPath } from "./paths";
import { Condition, Effect, FlagKey, GameContent, GameState, HeroId, ItemId, MissionId, PathId } from "./types";

/** Drapeau du personnage de départ (valeur = id du héros choisi). */
export const START_FLAG = "depart";
/** Drapeau du mode triche des réglages : toute mission peut être (re)lancée. */
export const CHEAT_FLAG = "triche";
/** Drapeau d'une rencontre (valeur = id de l'option choisie, définitive). */
export const encounterFlag = (heroId: HeroId): FlagKey => `rencontre_${heroId}`;

export const isCheating = (state: GameState): boolean => state.flags[CHEAT_FLAG] !== undefined;

/** Vrai si la condition est satisfaite par l'état sauvegardé. `undefined` = toujours vrai. */
export function evalCondition(content: GameContent, cond: Condition | undefined, state: GameState): boolean {
  if (!cond) return true;
  switch (cond.type) {
    case "missionSucceeded":
      return (state.stats[cond.missionId]?.successes ?? 0) >= (cond.atLeast ?? 1);
    case "flag": {
      const value = state.flags[cond.key];
      return cond.equals === undefined ? value !== undefined : value === cond.equals;
    }
    case "heroLevel":
      return (state.heroes[cond.heroId]?.level ?? 0) >= cond.atLeast;
    case "heroOwned":
      return lookup(state.heroes, cond.heroId) !== undefined;
    case "heroPath": {
      const path = heroPath(content, state, cond.heroId);
      return path !== null && path.def.id === cond.pathId && path.rank >= (cond.rank ?? 1);
    }
    case "all":
      return cond.of.every((c) => evalCondition(content, c, state));
    case "any":
      return cond.of.some((c) => evalCondition(content, c, state));
    case "not":
      return !evalCondition(content, cond.of, state);
    default: {
      const exhaustive: never = cond;
      void exhaustive;
      return false;
    }
  }
}

/**
 * Applique des effets dans l'ordre. L'or va au pot commun ; un objet entre dans l'inventaire commun
 * seulement si l'équipe n'en possède aucun exemplaire (jamais de doublon donné par le jeu).
 */
export function applyEffects(state: GameState, effects: readonly Effect[] | undefined): GameState {
  if (!effects || effects.length === 0) return state;
  let next = state;
  for (const effect of effects) {
    switch (effect.type) {
      case "setFlag":
        if (next.flags[effect.key] !== effect.value) {
          next = { ...next, flags: { ...next.flags, [effect.key]: effect.value } };
        }
        break;
      case "giveItem":
        if (!((lookup(next.inventory, effect.itemId) ?? 0) > 0)) {
          next = { ...next, inventory: { ...next.inventory, [effect.itemId]: 1 } };
        }
        break;
      case "giveGold":
        if (effect.amount !== 0) next = { ...next, gold: next.gold + effect.amount };
        break;
      default: {
        const exhaustive: never = effect;
        void exhaustive;
      }
    }
  }
  return next;
}

// ---------- Petits constructeurs pour écrire les données lisiblement ----------
export const succeeded = (missionId: MissionId, atLeast?: number): Condition =>
  atLeast === undefined ? { type: "missionSucceeded", missionId } : { type: "missionSucceeded", missionId, atLeast };
export const flagIs = (key: FlagKey, equals: string): Condition => ({ type: "flag", key, equals });
export const flagSet = (key: FlagKey): Condition => ({ type: "flag", key });
export const heroLevel = (heroId: HeroId, atLeast: number): Condition => ({ type: "heroLevel", heroId, atLeast });
export const heroOwned = (heroId: HeroId): Condition => ({ type: "heroOwned", heroId });
export const onPath = (heroId: HeroId, pathId: PathId, rank?: number): Condition =>
  rank === undefined ? { type: "heroPath", heroId, pathId } : { type: "heroPath", heroId, pathId, rank };
export const all = (...of: Condition[]): Condition => ({ type: "all", of });
export const any = (...of: Condition[]): Condition => ({ type: "any", of });
export const not = (of: Condition): Condition => ({ type: "not", of });

export const setFlag = (key: FlagKey, value: string): Effect => ({ type: "setFlag", key, value });
export const giveItem = (itemId: ItemId): Effect => ({ type: "giveItem", itemId });
export const giveGold = (amount: number): Effect => ({ type: "giveGold", amount });
