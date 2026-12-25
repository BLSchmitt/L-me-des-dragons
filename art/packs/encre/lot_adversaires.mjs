// Les quinze autres adversaires : un fichier chacun. Les pièces communes (yeux, crocs, pieds, poings) sont dans monstres.mjs.
import { assassins } from "./adversaire_assassins.mjs";
import { baton } from "./adversaire_baton.mjs";
import { brume } from "./adversaire_brume.mjs";
import { cerf } from "./adversaire_cerf.mjs";
import { chantier } from "./adversaire_chantier.mjs";
import { cultistes } from "./adversaire_cultistes.mjs";
import { gnolls } from "./adversaire_gnolls.mjs";
import { golem } from "./adversaire_golem.mjs";
import { grolls } from "./adversaire_grolls.mjs";
import { incendie } from "./adversaire_incendie.mjs";
import { loups } from "./adversaire_loups.mjs";
import { ogres } from "./adversaire_ogres.mjs";
import { soudards } from "./adversaire_soudards.mjs";
import { statue } from "./adversaire_statue.mjs";
import { tempete } from "./adversaire_tempete.mjs";

export const foes = { gnolls, golem, soudards, loups, brume, chantier, assassins, cerf, cultistes, baton, statue, ogres, grolls, tempete, incendie };
