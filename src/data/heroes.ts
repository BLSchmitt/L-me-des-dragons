// Les héros jouables. Valeurs du Jalon 0, inchangées (bases, or et objets de départ).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { HeroDef } from "../game/types";

export const HEROES: HeroDef[] = [
  {
    id: "pierre",
    name: "Pierre",
    title: "Le Charpentier",
    basePower: 12,
    startingGold: 10,
    startingItems: ["marteau_fer"],
    startingEquipment: { weapon: "marteau_fer" },
    origin: { livre: 5 },
  },
  {
    id: "chamane",
    name: "La Chamane",
    title: "Totems et Tempête",
    basePower: 10,
    startingGold: 8,
    startingItems: ["gant_cuivre"],
    startingEquipment: { trinket: "gant_cuivre" },
    origin: { livre: 3 },
  },
  {
    id: "prince",
    name: "Le Prince",
    title: "L'Épée à Fioles",
    basePower: 14,
    startingGold: 15,
    startingItems: ["epee_steampunk"],
    startingEquipment: { weapon: "epee_steampunk" },
    origin: { livre: 2 },
  },
];
