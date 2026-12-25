// Les six autres héros, les six vétérans et les trois bataillons.
import { apprentie } from "./heroes/apprentie.mjs";
import { champion_nuit } from "./heroes/champion_nuit.mjs";
import { eclaireuse } from "./heroes/eclaireuse.mjs";
import { gnoll } from "./heroes/gnoll.mjs";
import { mercenaire } from "./heroes/mercenaire.mjs";
import { prince } from "./heroes/prince.mjs";
import { veteran_bouclier } from "./heroes/veteran_bouclier.mjs";
import { veteran_braconnier } from "./heroes/veteran_braconnier.mjs";
import { veteran_brumes } from "./heroes/veteran_brumes.mjs";
import { veteran_horlogere } from "./heroes/veteran_horlogere.mjs";
import { veteran_oeil_de_faucon } from "./heroes/veteran_oeil_de_faucon.mjs";
import { veteran_porte_etendard } from "./heroes/veteran_porte_etendard.mjs";
import { archers_chasseurs } from "./troops/archers_chasseurs.mjs";
import { fantassins } from "./troops/fantassins.mjs";
import { mages } from "./troops/mages.mjs";

export const heroes = {
  prince, mercenaire, eclaireuse, champion_nuit, gnoll, apprentie,
  veteran_porte_etendard, veteran_bouclier, veteran_oeil_de_faucon, veteran_braconnier, veteran_horlogere, veteran_brumes,
};
export const troops = { fantassins, archers_chasseurs, mages };
