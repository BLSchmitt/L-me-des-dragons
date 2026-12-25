// Les types de bataillons (troupes auxiliaires) qu'on recrute au camp, contre de l'or.
// Un bataillon n'accompagne une mission que s'il y a au moins un héros ; il gagne de l'expérience et
// perd des effectifs, définitivement. Chaque type se débloque par une mission secondaire (`requires`) : les
// fantassins d'abord (niveau 1), puis les archers (niveau 3), enfin les mages (niveau 5).
// Un bataillon n'a pas de Meneur : dans une mission de Meneur, il sert avec sa meilleure caractéristique,
// et c'est le héros le plus doué en Meneur qui le rend plus fort.
// Au niveau `troopHeroLevel` (src/data/balance.ts), le dernier survivant peut devenir un héros : l'un des
// `veterans` du type (src/data/heroes.ts), chacun une seule fois.
// Tout ici est une proposition de jeu (voir src/data/invented.ts). Les ids sont des clés de sauvegarde : ne
// jamais les renommer.
import { succeeded } from "../game/conditions";
import { TroopTypeDef } from "../game/types";

export const TROOP_TYPES: TroopTypeDef[] = [
  {
    id: "fantassins",
    name: "Fantassins",
    unitName: "fantassin",
    cost: 12,
    size: 10,
    stats: { force: 6, agilite: 1, magie: 0, meneur: 0 },
    requires: succeeded("epees_sans_solde"),
    startCap: 3,
    maxCap: 5,
    abilities: ["mur_de_boucliers"],
    veterans: ["veteran_porte_etendard", "veteran_bouclier"],
    emblem: "🛡️",
    origin: { invente: "Bataillon de jeu du lot « Équipes » : 12 pièces, 10 fantassins, Force 6 et Agilité 1, limite de 3 bataillons (5 au plus), capacité « Mur de boucliers »." },
  },
  {
    id: "archers_chasseurs",
    name: "Archers-chasseurs",
    unitName: "archer",
    cost: 15,
    size: 10,
    stats: { force: 2, agilite: 5, magie: 0, meneur: 0 },
    requires: succeeded("chasseurs_affames"),
    startCap: 3,
    maxCap: 5,
    abilities: ["pisteurs"],
    veterans: ["veteran_oeil_de_faucon", "veteran_braconnier"],
    emblem: "🏹",
    origin: { invente: "Bataillon de jeu du lot « Équipes » : 15 pièces, 10 archers, Agilité 5 et Force 2, limite de 3 bataillons (5 au plus), capacité « Pisteurs »." },
  },
  {
    id: "mages",
    name: "Apprentis mages",
    unitName: "apprenti",
    cost: 25,
    size: 10,
    stats: { force: 0, agilite: 0, magie: 7, meneur: 0 },
    requires: succeeded("cercle_mages"),
    startCap: 2,
    maxCap: 4,
    abilities: ["eclats"],
    veterans: ["veteran_horlogere", "veteran_brumes"],
    emblem: "✨",
    origin: { invente: "Bataillon de jeu du lot « Équipes » : 25 pièces, 10 apprentis, Magie 7, limite de 2 bataillons (4 au plus), capacité « Éclats »." },
  },
];
