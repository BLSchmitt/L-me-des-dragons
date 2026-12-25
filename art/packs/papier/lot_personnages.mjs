// Les six autres héros, les six vétérans et les trois bataillons : un fichier par personnage.
//
// À qui est quelle couleur (deux ronds voisins ne doivent jamais se confondre à 40 px) :
//   Pierre bleu (marteau prune, tempête indigo, bâtisseur sarcelle) · Chamane vert d'eau, crinière rousse
//   Prince cramoisi · Aldric ardoise, espadon en travers · Ysaline vert vif, capuche · Champion violet, masque de lune · gnoll orange, grandes oreilles · Faustine rose
//   Hermance ocre doré, étendard · Gaspard bleu acier, crâne et moustache · Isaure turquoise, cheveux blancs · Colin kaki, grand chapeau · Octavie mauve, montres · Anselme bleu glace, barbe
//   Bataillons : bord festonné et clouté (rouge brique, vert mousse, violet nuit), bannière, trois têtes : jamais le livre-tunnel des héros.
import { apprentie } from "./apprentie.mjs";
import { archers_chasseurs, fantassins, mages } from "./bataillons.mjs";
import { champion_nuit } from "./champion_nuit.mjs";
import { eclaireuse } from "./eclaireuse.mjs";
import { gnoll } from "./gnoll.mjs";
import { mercenaire } from "./mercenaire.mjs";
import { prince } from "./prince.mjs";
import { veteran_bouclier } from "./veteran_bouclier.mjs";
import { veteran_braconnier } from "./veteran_braconnier.mjs";
import { veteran_brumes } from "./veteran_brumes.mjs";
import { veteran_horlogere } from "./veteran_horlogere.mjs";
import { veteran_oeil_de_faucon } from "./veteran_oeil_de_faucon.mjs";
import { veteran_porte_etendard } from "./veteran_porte_etendard.mjs";

export const heroes = {
  prince, mercenaire, eclaireuse, champion_nuit, gnoll, apprentie,
  veteran_porte_etendard, veteran_bouclier, veteran_oeil_de_faucon, veteran_braconnier, veteran_horlogere, veteran_brumes,
};
export const troops = { fantassins, archers_chasseurs, mages };
