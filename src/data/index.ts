// Le contenu du jeu, assemblé pour le moteur : `content` est passé à toutes les fonctions de src/game.
import { GameContent } from "../game/types";
import { ABILITIES, TRAITS } from "./abilities";
import { ARCS, STORY_MISSIONS } from "./arcs";
import { RULES } from "./balance";
import { CHRONICLES } from "./chronicles";
import { CONSUMABLES } from "./consumables";
import { FOES } from "./foes";
import { HEROES } from "./heroes";
import { ITEMS } from "./items";
import { CONTRACTS, SCENES } from "./missions";
import { TROOP_TYPES } from "./troops";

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
  traits: byId(TRAITS),
  abilities: byId(ABILITIES),
  troopTypes: byId(TROOP_TYPES),
  consumables: byId(CONSUMABLES),
  scenes: byId(SCENES),
  foes: byId(FOES),
};

export { ABILITIES, TRAITS } from "./abilities";
export { ARCS, STORY_MISSIONS } from "./arcs";
export { RULES } from "./balance";
export { CHRONICLES } from "./chronicles";
export { CONSUMABLES } from "./consumables";
export { FOES } from "./foes";
export { HEROES } from "./heroes";
export { ITEMS } from "./items";
export { CONTRACTS, SCENES } from "./missions";
export { OATHS } from "./oaths";
export { TROOP_TYPES } from "./troops";
export { INVENTED } from "./invented";
export type { InventedEntry } from "./invented";
