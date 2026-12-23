// Les types de bataillons (troupes auxiliaires) qu'on recrute au camp, contre de l'or.
// Un bataillon n'accompagne une mission que s'il y a au moins un héros ; il gagne de l'expérience et
// perd des effectifs, définitivement. Tout ici est une proposition de jeu du lot « Équipes »
// (voir src/data/invented.ts). Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { TroopTypeDef } from "../game/types";

export const TROOP_TYPES: TroopTypeDef[] = [
  {
    id: "archers_chasseurs",
    name: "Archers-chasseurs",
    unitName: "archer",
    cost: 15,
    size: 10,
    power: 5,
    startCap: 3,
    maxCap: 5,
    abilities: ["pisteurs"],
    emblem: "🏹",
    origin: { invente: "Bataillon de jeu du lot « Équipes » : 15 pièces, 10 archers, puissance 5, limite de 3 bataillons (5 au plus), capacité « Pisteurs »." },
  },
  {
    id: "fantassins",
    name: "Fantassins",
    unitName: "fantassin",
    cost: 12,
    size: 10,
    power: 6,
    startCap: 3,
    maxCap: 5,
    abilities: ["mur_de_boucliers"],
    emblem: "🛡️",
    origin: { invente: "Bataillon de jeu du lot « Équipes » : 12 pièces, 10 fantassins, puissance 6, limite de 3 bataillons (5 au plus), capacité « Mur de boucliers »." },
  },
  {
    id: "mages",
    name: "Apprentis mages",
    unitName: "apprenti",
    cost: 25,
    size: 6,
    power: 7,
    startCap: 2,
    maxCap: 4,
    abilities: ["eclats"],
    emblem: "✨",
    origin: { invente: "Bataillon de jeu du lot « Équipes » : 25 pièces, 6 apprentis, puissance 7, limite de 2 bataillons (4 au plus), capacité « Éclats »." },
  },
];
