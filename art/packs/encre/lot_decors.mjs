// Les huit autres décors : un fichier chacun. Les pièces communes sont dans decors.mjs.
import { clairiere } from "./decor_clairiere.mjs";
import { montagnes } from "./decor_montagnes.mjs";
import { oasis } from "./decor_oasis.mjs";
import { ravin } from "./decor_ravin.mjs";
import { sable } from "./decor_sable.mjs";
import { temple_nuit } from "./decor_temple_nuit.mjs";
import { temple_tempete } from "./decor_temple_tempete.mjs";
import { ville } from "./decor_ville.mjs";

export const scenes = { ravin, sable, ville, clairiere, oasis, temple_tempete, montagnes, temple_nuit };
