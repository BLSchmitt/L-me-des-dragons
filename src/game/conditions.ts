// Conditions et effets : le seul « langage » que les données utilisent pour parler au moteur.
// Tout est pur et total (aucune exception, aucune lecture du contenu).
import { Condition, Effect, FlagKey, GameState, HeroId, ItemId, MissionId } from "./types";

/** Vrai si la condition est satisfaite par l'état sauvegardé. `undefined` = toujours vrai. */
export function evalCondition(cond: Condition | undefined, state: GameState): boolean {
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
    case "all":
      return cond.of.every((c) => evalCondition(c, state));
    case "any":
      return cond.of.some((c) => evalCondition(c, state));
    case "not":
      return !evalCondition(cond.of, state);
    default: {
      const exhaustive: never = cond;
      void exhaustive;
      return false;
    }
  }
}

/** Applique des effets dans l'ordre. `heroId` = héros concerné (null : seuls les drapeaux s'appliquent). */
export function applyEffects(
  state: GameState,
  effects: readonly Effect[] | undefined,
  heroId: HeroId | null
): GameState {
  if (!effects || effects.length === 0) return state;
  let next = state;
  for (const effect of effects) {
    switch (effect.type) {
      case "setFlag":
        if (next.flags[effect.key] !== effect.value) {
          next = { ...next, flags: { ...next.flags, [effect.key]: effect.value } };
        }
        break;
      case "giveItem": {
        const hero = heroId === null ? undefined : next.heroes[heroId];
        if (heroId !== null && hero && !hero.inventory.includes(effect.itemId)) {
          next = {
            ...next,
            heroes: { ...next.heroes, [heroId]: { ...hero, inventory: [...hero.inventory, effect.itemId] } },
          };
        }
        break;
      }
      case "giveGold": {
        const hero = heroId === null ? undefined : next.heroes[heroId];
        if (heroId !== null && hero && effect.amount !== 0) {
          next = { ...next, heroes: { ...next.heroes, [heroId]: { ...hero, gold: hero.gold + effect.amount } } };
        }
        break;
      }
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
export const all = (...of: Condition[]): Condition => ({ type: "all", of });
export const any = (...of: Condition[]): Condition => ({ type: "any", of });
export const not = (of: Condition): Condition => ({ type: "not", of });

export const setFlag = (key: FlagKey, value: string): Effect => ({ type: "setFlag", key, value });
export const giveItem = (itemId: ItemId): Effect => ({ type: "giveItem", itemId });
export const giveGold = (amount: number): Effect => ({ type: "giveGold", amount });
