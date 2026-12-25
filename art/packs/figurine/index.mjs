// Paquet « Figurines » : petites figurines brillantes à grosse tête, lumière de studio.
import { backdrop } from "./backdrop.mjs";
import { troll } from "./foes/troll.mjs";
import { frame } from "./frame.mjs";
import { chamane } from "./heroes/chamane.mjs";
import { pierre } from "./heroes/pierre.mjs";
import { ruines } from "./scenes/ruines.mjs";
import { foes } from "./lot_adversaires.mjs";
import { scenes } from "./lot_decors.mjs";
import { heroes, troops } from "./lot_personnages.mjs";

export default {
  id: "figurine",
  heroes: { pierre, chamane, ...heroes },
  troops,
  foes: { troll, ...foes },
  scenes: { ruines, ...scenes },
  frame,
  backdrop,
};
