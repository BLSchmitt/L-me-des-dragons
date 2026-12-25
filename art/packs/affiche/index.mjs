// Paquet « Belle Époque » : affiches Art nouveau, auréoles fleuries, un bijou d'horlogerie pour seule machine.
import * as B from "./bataillons.mjs";
import { backdrop, frame } from "./cadre.mjs";
import * as F1 from "./foes/un.mjs";
import * as F2 from "./foes/deux.mjs";
import * as F3 from "./foes/trois.mjs";
import * as F4 from "./foes/quatre.mjs";
import * as H1 from "./heros1.mjs";
import { apprentie, champion_nuit, gnoll } from "./heros2.mjs";
import { pierre } from "./pierre.mjs";
import * as S from "./scenes.mjs";
import * as V from "./veterans.mjs";

const { chamane, prince, mercenaire, eclaireuse } = H1;

export default {
  id: "affiche",
  heroes: { pierre, chamane, prince, mercenaire, eclaireuse, champion_nuit, gnoll, apprentie, ...V },
  troops: { ...B },
  foes: { ...F1, ...F2, ...F3, ...F4 },
  scenes: { ...S },
  frame,
  backdrop,
};
