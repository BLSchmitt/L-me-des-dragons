// Le paquet « vitrail » : verre coloré traversé par la lumière, plombs de laiton, rosaces d'horlogerie.
// La boîte à outils et son mode d'emploi sont dans style.mjs.
import { frame } from "./cadre.mjs";
import { chamane } from "./chamane.mjs";
import { backdrop } from "./fond.mjs";
import { troll } from "./foes/troll.mjs";
import { pierre } from "./pierre.mjs";
import { ruines } from "./scenes/ruines.mjs";
import { foes } from "./lot_adversaires.mjs";
import { scenes } from "./lot_decors.mjs";
import { heroes, troops } from "./lot_personnages.mjs";

export default { id: "vitrail", heroes: { pierre, chamane, ...heroes }, troops, foes: { troll, ...foes }, scenes: { ruines, ...scenes }, frame, backdrop };
