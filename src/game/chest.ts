// Rareté des coffres. Un coffre résume ce qu'une mission rapporte : sa couleur est celle de la meilleure
// récompense qu'il contient (l'objet encore à gagner, ou l'or). Fonctions pures.
import { lookup } from "./lookup";
import { GameContent, GameState, MissionDef, MissionResult, RARITIES, Rarity } from "./types";

/** Rang d'une rareté : 0 = la plus courante. */
export function rarityRank(rarity: Rarity): number {
  return RARITIES.indexOf(rarity);
}

export function bestRarity(a: Rarity, b: Rarity): Rarity {
  return rarityRank(a) >= rarityRank(b) ? a : b;
}

/** Rareté d'une somme d'or : le plus haut palier atteint (`rules.chestGold`). */
export function goldRarity(content: GameContent, gold: number): Rarity {
  return RARITIES.reduce<Rarity>((best, rarity) => {
    const from = rarity === "vert" ? 0 : content.rules.chestGold[rarity];
    return gold >= from ? rarity : best;
  }, "vert");
}

function rarityOf(content: GameContent, itemIds: readonly string[], gold: number): Rarity {
  return itemIds.reduce<Rarity>((best, id) => {
    const item = lookup(content.items, id);
    return item === undefined ? best : bestRarity(best, item.rarity);
  }, goldRarity(content, gold));
}

/** L'objet que cette mission donnerait MAINTENANT en cas de réussite ; undefined s'il est déjà possédé. */
export function chestItem(content: GameContent, state: GameState, mission: MissionDef): string | undefined {
  const itemId = mission.itemReward;
  if (itemId === undefined || lookup(content.items, itemId) === undefined) return undefined;
  return (lookup(state.inventory, itemId) ?? 0) > 0 ? undefined : itemId;
}

/** Couleur du coffre promis par une mission. */
export function missionChest(content: GameContent, state: GameState, mission: MissionDef): Rarity {
  const itemId = chestItem(content, state, mission);
  return rarityOf(content, itemId === undefined ? [] : [itemId], mission.goldReward);
}

/** Couleur du coffre rapporté : d'après ce qu'il contient vraiment. Un échec ne rapporte que le coffre le plus simple. */
export function resultChest(content: GameContent, result: Pick<MissionResult, "success" | "itemsGained" | "goldGained">): Rarity {
  return result.success ? rarityOf(content, result.itemsGained, result.goldGained) : "vert";
}
