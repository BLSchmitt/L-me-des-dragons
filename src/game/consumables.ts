// Consommables : stock commun, achat contre de l'or, effets cumulés sur une mission.
// Fonctions pures et totales ; les chiffres viennent de `content.consumables`.
import { lookup } from "./lookup";
import { BuyError, ConsumableId, GameContent, GameState } from "./types";

/** Exemplaires en stock d'un consommable (0 si aucun). */
export function consumableStock(state: GameState, consumableId: ConsumableId): number {
  const count = lookup(state.consumables, consumableId);
  return count !== undefined && Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
}

/** null si l'achat est permis, sinon la raison. */
export function checkBuyConsumable(content: GameContent, state: GameState, consumableId: ConsumableId): BuyError | null {
  const def = lookup(content.consumables, consumableId);
  if (!def) return "unknown_consumable";
  if (state.gold < def.cost) return "not_enough_gold";
  return null;
}

export type BuyResult = { ok: true; state: GameState; count: number } | { ok: false; error: BuyError };

/** Achète UN exemplaire contre `cost` pièces ; `count` = stock après l'achat. */
export function buyConsumable(content: GameContent, state: GameState, consumableId: ConsumableId): BuyResult {
  const error = checkBuyConsumable(content, state, consumableId);
  if (error) return { ok: false, error };
  const count = consumableStock(state, consumableId) + 1;
  return {
    ok: true,
    state: {
      ...state,
      gold: state.gold - content.consumables[consumableId].cost,
      consumables: { ...state.consumables, [consumableId]: count },
    },
    count,
  };
}

/** Retire un exemplaire de chaque consommable cité (ceux qui manquent sont ignorés). Une clé à 0 est effacée. */
export function spendConsumables(state: GameState, consumableIds: readonly ConsumableId[]): GameState {
  if (consumableIds.length === 0) return state;
  const consumables = { ...state.consumables };
  for (const id of consumableIds) {
    const left = consumableStock(state, id) - 1;
    if (left > 0) consumables[id] = left;
    else delete consumables[id];
  }
  return { ...state, consumables };
}

/** Produit des facteurs d'un type d'effet (durée, pertes des bataillons, blessures des héros) ; 1 sans consommable de ce type. */
function factorOf(content: GameContent, consumableIds: readonly ConsumableId[], type: "duration" | "troopLosses" | "heroLosses"): number {
  let factor = 1;
  for (const id of consumableIds) {
    const effect = lookup(content.consumables, id)?.effect;
    if (effect !== undefined && effect.type === type && Number.isFinite(effect.factor) && effect.factor >= 0) factor *= effect.factor;
  }
  return factor;
}

/** Facteur appliqué à la durée de la mission par ces consommables (1 = durée inchangée). */
export function durationFactor(content: GameContent, consumableIds: readonly ConsumableId[]): number {
  return factorOf(content, consumableIds, "duration");
}

/** Facteur appliqué aux pertes des bataillons par ces consommables (1 = pertes inchangées). */
export function troopLossFactor(content: GameContent, consumableIds: readonly ConsumableId[]): number {
  return factorOf(content, consumableIds, "troopLosses");
}

/** Facteur appliqué aux points de vie perdus par les héros (1 = blessures inchangées). */
export function heroLossFactor(content: GameContent, consumableIds: readonly ConsumableId[]): number {
  return factorOf(content, consumableIds, "heroLosses");
}
