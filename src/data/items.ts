import { Item } from "../game/types";

export const ITEMS: Record<string, Item> = {
  marteau_fer: {
    id: "marteau_fer",
    name: "Marteau de fer",
    slot: "weapon",
    powerBonus: 3,
    description: "Le fidèle marteau de charpentier de Pierre.",
  },
  gant_cuivre: {
    id: "gant_cuivre",
    name: "Gant totem en cuivre",
    slot: "trinket",
    powerBonus: 2,
    description: "Relie la Chamane à la terre et à ses totems.",
  },
  epee_steampunk: {
    id: "epee_steampunk",
    name: "Épée à fioles",
    slot: "weapon",
    powerBonus: 5,
    description: "Fine lame avec pompe à huile de feu intégrée.",
  },
  armure_cuir: {
    id: "armure_cuir",
    name: "Armure de cuir",
    slot: "armor",
    powerBonus: 2,
    description: "Cuir souple qui ne gêne pas les mouvements.",
  },
  fiole_poison: {
    id: "fiole_poison",
    name: "Fiole de poison",
    slot: "trinket",
    powerBonus: 4,
    description: "Un poison mortel, à manier avec précaution.",
  },
  totem_tempete: {
    id: "totem_tempete",
    name: "Totem de tempête",
    slot: "trinket",
    powerBonus: 6,
    description: "Le totem de sa sœur, chargé d'éclairs.",
  },
};
