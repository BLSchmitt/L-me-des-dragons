// Les objets. Valeurs du Jalon 0, inchangées (emplacements, bonus, textes).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { ItemDef } from "../game/types";

export const ITEMS: ItemDef[] = [
  {
    id: "marteau_fer",
    name: "Marteau de fer",
    slot: "weapon",
    powerBonus: 3,
    description: "Le fidèle marteau de charpentier de Pierre.",
    origin: { livre: 9 },
  },
  {
    id: "gant_cuivre",
    name: "Gant totem en cuivre",
    slot: "trinket",
    powerBonus: 2,
    description: "Relie la Chamane à la terre et à ses totems.",
    origin: { livre: 3 },
  },
  {
    id: "epee_steampunk",
    name: "Épée à fioles",
    slot: "weapon",
    powerBonus: 5,
    description: "Fine lame avec pompe à huile de feu intégrée.",
    origin: { livre: 2 },
  },
  {
    id: "armure_cuir",
    name: "Armure de cuir",
    slot: "armor",
    powerBonus: 2,
    description: "Cuir souple qui ne gêne pas les mouvements.",
    origin: { invente: "Objet générique du Jalon 0, sans source dans le livre ; conservé car c'est une clé de sauvegarde." },
  },
  {
    id: "fiole_poison",
    name: "Fiole de poison",
    slot: "trinket",
    powerBonus: 4,
    description: "Un poison mortel, à manier avec précaution.",
    origin: { livre: 2 },
  },
  {
    id: "totem_tempete",
    name: "Totem de tempête",
    slot: "trinket",
    powerBonus: 6,
    description: "Le totem de sa sœur, chargé d'éclairs.",
    origin: { livre: 14 },
  },
];
