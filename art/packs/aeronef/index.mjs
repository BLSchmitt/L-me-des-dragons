// Paquet « Aéronefs » : animé d'aventure en plein ciel, tout le monde est équipage.
import * as adversairesA from "./foes_a.mjs";
import * as adversairesB from "./foes_b.mjs";
import * as adversairesC from "./foes_c.mjs";
import * as adversairesD from "./foes_d.mjs";
import * as decorsA from "./scenes_a.mjs";
import * as decorsB from "./scenes_b.mjs";
import { backdrop, frame } from "./cadres.mjs";
import { archers_chasseurs, fantassins, mages } from "./bataillons.mjs";
import { chamane, eclaireuse, mercenaire, prince } from "./heros_a.mjs";
import { apprentie, champion_nuit, gnoll } from "./heros_b.mjs";
import { pierre } from "./pierre.mjs";
import * as V from "./veterans.mjs";

const choix = (m, noms) => Object.fromEntries(noms.map((n) => [n, m[n]]));
export default {
  id: "aeronef",
  heroes: { pierre, chamane, prince, mercenaire, eclaireuse, champion_nuit, gnoll, apprentie, ...choix(V, ["veteran_porte_etendard", "veteran_bouclier", "veteran_oeil_de_faucon", "veteran_braconnier", "veteran_horlogere", "veteran_brumes"]) },
  troops: { fantassins, archers_chasseurs, mages },
  foes: { ...choix(adversairesA, ["gnolls", "golem", "troll", "soudards"]), ...choix(adversairesB, ["loups", "brume", "chantier", "assassins"]), ...choix(adversairesC, ["cerf", "cultistes", "baton", "statue"]), ...choix(adversairesD, ["ogres", "grolls", "tempete", "incendie"]) },
  scenes: { ...choix(decorsA, ["ravin", "sable", "ruines", "ville", "clairiere"]), ...choix(decorsB, ["oasis", "temple_tempete", "montagnes", "temple_nuit"]) },
  frame, backdrop,
};
