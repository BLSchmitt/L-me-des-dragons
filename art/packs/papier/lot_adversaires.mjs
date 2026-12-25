// Les quinze autres adversaires, rangés par famille ; les morceaux communs sont dans bestiaire.mjs.
import { gnolls, loups } from "./betes.mjs";
import { grolls, ogres } from "./brutes.mjs";
import { baton, brume, golem, incendie, tempete } from "./epreuves.mjs";
import { assassins, cultistes, soudards } from "./malfrats.mjs";
import { cerf, chantier, statue } from "./merveilles.mjs";

export const foes = { gnolls, golem, soudards, loups, brume, chantier, assassins, cerf, cultistes, baton, statue, ogres, grolls, tempete, incendie };
