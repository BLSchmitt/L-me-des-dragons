// Les héros jouables. Bases et équipement de départ du Jalon 0, inchangés.
// Depuis le lot « Équipes » : l'or est commun (`RULES.startingGold`), l'inventaire aussi (chaque objet
// porté au départ entre dans l'inventaire commun) ; chaque héros a des points de vie et des capacités
// (src/data/abilities.ts). Points de vie et capacités sont des propositions de jeu (src/data/invented.ts).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { HeroDef } from "../game/types";

export const HEROES: HeroDef[] = [
  {
    id: "pierre",
    name: "Pierre",
    title: "Le Charpentier",
    basePower: 12,
    maxHp: 30,
    abilities: ["brise_roc"],
    startingEquipment: { weapon: "marteau_fer" },
    origin: { livre: 5 },
  },
  {
    id: "chamane",
    name: "La Chamane",
    title: "Totems et Tempête",
    basePower: 10,
    maxHp: 24,
    abilities: ["foudre_en_chaine"],
    startingEquipment: { trinket: "gant_cuivre" },
    origin: { livre: 3 },
  },
  {
    id: "prince",
    name: "Le Prince",
    title: "L'Épée à Fioles",
    basePower: 14,
    maxHp: 28,
    abilities: ["general", "duelliste"],
    startingEquipment: { weapon: "epee_steampunk" },
    origin: { livre: 2 },
  },
];
