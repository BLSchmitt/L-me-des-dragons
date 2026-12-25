// Paquet « Grande Machine » : tout est plaque, piston, fournaise et lampe. Cran 5 du steampunk.
import { frame } from "./cadre.mjs";
import * as scenes from "./decors.mjs";
import * as foes1 from "./foes1.mjs";
import * as foes2 from "./foes2.mjs";
import * as foes3 from "./foes3.mjs";
import { backdrop } from "./fond-ecran.mjs";
import * as heros from "./heros.mjs";
import * as heros2 from "./heros2.mjs";
import { pierre } from "./pierre.mjs";
import * as troops from "./troupes.mjs";
import * as veterans from "./veterans.mjs";

export default {
  id: "machine",
  heroes: { pierre, ...heros, ...heros2, ...veterans },
  troops: { ...troops },
  foes: { ...foes1, ...foes2, ...foes3 },
  scenes: { ...scenes },
  frame,
  backdrop,
};
