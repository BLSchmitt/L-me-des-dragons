// Les six autres héros, les six vétérans et les trois bataillons : un fichier par personnage.
import { apprentie } from "./apprentie.mjs";
import { archersChasseurs } from "./archers_chasseurs.mjs";
import { championNuit } from "./champion_nuit.mjs";
import { eclaireuse } from "./eclaireuse.mjs";
import { fantassins } from "./fantassins.mjs";
import { gnoll } from "./gnoll.mjs";
import { mages } from "./mages.mjs";
import { mercenaire } from "./mercenaire.mjs";
import { prince } from "./prince.mjs";
import { gaspard } from "./veteran_bouclier.mjs";
import { colin } from "./veteran_braconnier.mjs";
import { anselme } from "./veteran_brumes.mjs";
import { octavie } from "./veteran_horlogere.mjs";
import { isaure } from "./veteran_oeil_de_faucon.mjs";
import { hermance } from "./veteran_porte_etendard.mjs";

export const heroes = {
  prince, mercenaire, eclaireuse, champion_nuit: championNuit, gnoll, apprentie,
  veteran_porte_etendard: hermance, veteran_bouclier: gaspard, veteran_oeil_de_faucon: isaure,
  veteran_braconnier: colin, veteran_horlogere: octavie, veteran_brumes: anselme,
};
export const troops = { fantassins, archers_chasseurs: archersChasseurs, mages };
