// Grands-Yeux : fauve. Accroupi, les pattes en l'air, massue sur l'épaule, jambon brandi.
import { bille, courbe, dessin, g, piece, trait } from "../style.mjs";
import { bandage, ecrin, laurier } from "../visage.mjs";

import { hyene, patte, taches } from "../bestiaire.mjs";
import { bras, cou, epaule, grandeClef, moteur } from "../bustes.mjs";
import { poseTete, trappe } from "../figures.mjs";
import { jambon, massue } from "../objets.mjs";

const F = "#EE9A4D", V = "#ffe6c4";
export const gnoll = dessin((o) => [
  ecrin("#ffb45e", "ecailles", { elite: o.elite, velours: "#1f6a70", clairiere: 0.55 }),
  { id: "arme", svg: g(massue(330), { x: 432, y: 96, r: 24, s: 1.24 }) },
  { id: "cape", svg: grandeClef(236, 52, -8, 1.05, "laiton", 200) },
  { id: "corps", svg: cou(252, 298, 256, 352, { r: 26, m: "cuivre", tours: 3 }) + piece(courbe([[212, 350], [162, 376], [134, 436], [138, 500], [160, 590], [352, 590], [374, 500], [378, 436], [350, 376], [300, 350]], true), F, 11) + taches([[152, 450, 10, 13], [360, 456, 10, 13], [166, 412, 8, 9], [346, 412, 8, 9]], "#7a3f34") + [-1, 1].map((q) => piece(courbe([[256 + q * 150, 500], [256 + q * 104, 460], [256 + q * 66, 500], [256 + q * 70, 580], [256 + q * 156, 590]], true), q < 0 ? "#d9833a" : "#d07a34", 9)).join("") },
  { id: "tenue", svg: moteur(256, 440, 56, "#ff8a3c", "os", { forme: "large", fort: o.elite ? 1.6 : 1.15, m: "cuivre" }) + epaule(152, 400, 28, "cuivre", { bague: "#8a4a2c", elite: o.elite ? "laiton" : null }) + epaule(360, 400, 28, "cuivre", { bague: "#8a4a2c", elite: o.elite ? "laiton" : null }) },
  { id: "tete", svg: poseTete(hyene({ regard: [-0.2, -0.15], blesse: o.wounded, bouche: o.wounded ? "triste" : "sourire" }) + trappe(60, -40, 21, 24) + [-1, 1].map((q) => trait(`M${q * 24} 50Q${q * 27} 66 ${q * 18} 78`, "#7a3f34", 3.6, 0.9) + bille(q * 70, 20, 9)).join("") + (o.wounded ? bandage(-58, 80) : o.elite ? laurier(-72, 60, "#ff8a3c") : ""), { x: 250, y: 220, s: 1.28, r: -8 }) },
  { id: "accessoire", svg: bras([366, 410], [446, 432], [396, 330], F, { r1: 18, j: "cuivre" }) + patte(388, 306, F, { s: 1.15, r: 20 }) + g(jambon(1.7), { x: 108, y: 246, r: -34 }) + bras([146, 410], [84, 440], [112, 332], F, { r1: 18, j: "cuivre" }) + patte(114, 306, F, { s: 1.15, r: -10 }) },
]);
