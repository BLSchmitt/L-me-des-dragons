// Les consommables : achetés au camp contre de l'or, ajoutés à une mission (un exemplaire de chaque
// au plus), consommés au lancement — même si la mission échoue ensuite.
// Tout ici est une proposition de jeu du lot « Équipes » (voir src/data/invented.ts).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { ConsumableDef } from "../game/types";

export const CONSUMABLES: ConsumableDef[] = [
  {
    id: "parchemin_raccourci",
    name: "Parchemin du raccourci",
    description: "Un chemin plus court, tracé à l'encre. La mission dure moins longtemps.",
    cost: 8,
    effect: { type: "duration", factor: 0.7 },
    emblem: "📜",
    origin: { invente: "Consommable de jeu du lot « Équipes » : 8 pièces, durée de la mission × 0,7." },
  },
  {
    id: "huile_affutage",
    name: "Huile d'affûtage",
    description: "De quoi affûter les lames avant le départ. Chaque héros armé frappe plus fort.",
    cost: 8,
    effect: { type: "weapons", perHero: 3 },
    emblem: "⚗️",
    origin: { invente: "Consommable de jeu du lot « Équipes » : 8 pièces, +3 de puissance par héros qui porte une arme." },
  },
  {
    id: "bandages",
    name: "Bandages",
    description: "De quoi panser les blessés. Les bataillons perdent moins d'hommes.",
    cost: 6,
    effect: { type: "troopLosses", factor: 0.5 },
    emblem: "🩹",
    origin: { invente: "Consommable de jeu du lot « Équipes » : 6 pièces, pertes des bataillons × 0,5." },
  },
];
