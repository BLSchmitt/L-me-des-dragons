// Les consommables, achetés au camp contre de l'or. Deux familles :
//   - pour une mission (un exemplaire de chaque au plus) : consommés au lancement, même si elle échoue ensuite ;
//   - les potions de soin (effet `heal`) : un héros blessé la boit au camp. Elle agit peu à peu, et il reste au
//     camp jusqu'à ce qu'elle ait fini.
// Prix et effets des potions : `POTIONS` (src/data/balance.ts).
// Tout ici est une proposition de jeu (voir src/data/invented.ts).
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { ConsumableDef } from "../game/types";
import { POTIONS } from "./balance";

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
  {
    id: "potion_robustesse",
    name: "Potion de robustesse",
    description: "Un goût d'écorce et de clou. Pendant la mission, chaque coup laisse moins de traces sur les héros.",
    cost: POTIONS.robustesse.cost,
    effect: { type: "heroLosses", factor: POTIONS.robustesse.factor },
    emblem: "🧉",
    origin: { invente: "Potion citée dans les notes de l'auteur ; son prix et son effet (moins de points de vie perdus par les héros) sont inventés." },
  },
  {
    id: "potion_soin",
    name: "Potion de soin",
    description: "Rouge, tiède, un peu trop sucrée. Les plaies se referment peu à peu, sans se presser.",
    cost: POTIONS.soin.cost,
    effect: { type: "heal", share: POTIONS.soin.share, seconds: POTIONS.soin.seconds },
    emblem: "🧪",
    origin: { invente: "Potion citée dans les notes de l'auteur ; son prix et son effet (une partie des points de vie, peu à peu) sont inventés." },
  },
  {
    id: "grande_potion_soin",
    name: "Grande potion de soin",
    description: "La même, en bouteille de vigneron. Il faut s'asseoir, la finir, et rester assis un bon moment.",
    cost: POTIONS.grande.cost,
    effect: { type: "heal", share: POTIONS.grande.share, seconds: POTIONS.grande.seconds },
    emblem: "🍷",
    origin: { invente: "Variante de la potion de soin, inventée : plus chère, plus lente, et presque tous les points de vie." },
  },
];
