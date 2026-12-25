// Le paquet « papier découpé ». La boîte à outils est dans style.mjs (la lire d'abord).
import { troll } from "./adversaires.mjs";
import { frame } from "./cadre.mjs";
import { chamane } from "./chamane.mjs";
import { ruines } from "./decors.mjs";
import { backdrop } from "./fond.mjs";
import { pierre } from "./pierre.mjs";
import { foes } from "./lot_adversaires.mjs";
import { scenes } from "./lot_decors.mjs";
import { heroes, troops } from "./lot_personnages.mjs";

export default { id: "papier", heroes: { pierre, chamane, ...heroes }, troops, foes: { troll, ...foes }, scenes: { ruines, ...scenes }, frame, backdrop };
