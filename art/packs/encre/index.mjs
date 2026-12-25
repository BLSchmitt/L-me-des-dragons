// ENCRE VIVE — manga d'aventure : trait d'encre modulé, ombres en aplats, regards forts, énergie.
// La boîte à outils est dans style.mjs ; un personnage = un fichier qui rend portrait(o, { fond, cape, … }).
import { frame } from "./cadre.mjs";
import { chamane } from "./chamane.mjs";
import { backdrop } from "./fond-ecran.mjs";
import { pierre } from "./pierre.mjs";
import { ruines } from "./ruines.mjs";
import { troll } from "./troll.mjs";
import { foes } from "./lot_adversaires.mjs";
import { scenes } from "./lot_decors.mjs";
import { heroes, troops } from "./lot_personnages.mjs";

export default {
  id: "encre",
  heroes: { pierre, chamane, ...heroes },
  troops,
  foes: { troll, ...foes },
  scenes: { ruines, ...scenes },
  frame,
  backdrop,
};
