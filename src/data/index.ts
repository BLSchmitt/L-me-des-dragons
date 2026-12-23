// Le contenu du jeu, assemblé pour le moteur : `content` est passé à toutes les fonctions de src/game.
import { GameContent } from "../game/types";
import { ARCS, STORY_MISSIONS } from "./arcs";
import { RULES } from "./balance";
import { CHRONICLES } from "./chronicles";
import { HEROES } from "./heroes";
import { ITEMS } from "./items";
import { CONTRACTS } from "./missions";

/** Range des définitions par id, dans l'ordre d'écriture (l'unicité des ids est vérifiée par les tests). */
function byId<T extends { id: string }>(defs: readonly T[]): Record<string, T> {
  const table: Record<string, T> = {};
  for (const def of defs) table[def.id] = def;
  return table;
}

export const content: GameContent = {
  rules: RULES,
  heroes: byId(HEROES),
  items: byId(ITEMS),
  chronicles: byId(CHRONICLES),
  missions: byId([...CONTRACTS, ...STORY_MISSIONS]),
  arcs: ARCS,
};

export { ARCS, STORY_MISSIONS } from "./arcs";
export { RULES } from "./balance";
export { CHRONICLES } from "./chronicles";
export { HEROES } from "./heroes";
export { ITEMS } from "./items";
export { CONTRACTS } from "./missions";
export { INVENTED } from "./invented";
export type { InventedEntry } from "./invented";
