// Paquet « Automates » : jouets précieux de porcelaine, de laiton et d'émail.
import { apprentie } from "./heros/apprentie.mjs";
import { chamane } from "./heros/chamane.mjs";
import { champion_nuit } from "./heros/champion.mjs";
import { eclaireuse } from "./heros/eclaireuse.mjs";
import { gnoll } from "./heros/gnoll.mjs";
import { mercenaire } from "./heros/mercenaire.mjs";
import { pierre } from "./heros/pierre.mjs";
import { prince } from "./heros/prince.mjs";
import { gaspard, hermance, isaure } from "./heros/veterans_a.mjs";
import { anselme, colin, octavie } from "./heros/veterans_b.mjs";
import * as bataillons from "./bataillons.mjs";

import * as brutes from "./foes/brutes.mjs";
import * as betes from "./foes/betes.mjs";
import * as hommes from "./foes/hommes.mjs";
import * as merveilles from "./foes/merveilles.mjs";
import * as dehors from "./scenes/dehors.mjs";
import * as lieux from "./scenes/lieux.mjs";
import { frame } from "./cadre.mjs";
import { backdrop } from "./fond.mjs";

const veterans = { veteran_porte_etendard: hermance, veteran_bouclier: gaspard, veteran_oeil_de_faucon: isaure, veteran_braconnier: colin, veteran_horlogere: octavie, veteran_brumes: anselme };
export default { id: "automate", heroes: { pierre, chamane, prince, mercenaire, eclaireuse, champion_nuit, gnoll, apprentie, ...veterans }, troops: { ...bataillons }, foes: { ...brutes, ...betes, ...hommes, ...merveilles }, scenes: { ...dehors, ...lieux }, frame, backdrop };
