// Le Prince : rouge guerre. Cape qui tourne, épée tendue, demi-sourire en coin.
import { courbe, dessin, filet, g, piece, trait, clef } from "../style.mjs";
import { bandage, ecrin, laurier, poing, TEINTS } from "../visage.mjs";
import { bras, coque, cou, drape, epaule, grandeClef, moteur } from "../bustes.mjs";
import { calotte, figure, lames, poseTete } from "../figures.mjs";
import { epee, fiole, montre } from "../objets.mjs";

const ROUGE = "#e2333f", NOIR = "#3b3160", t = TEINTS.clair;
export const prince = dessin((o) => [
  ecrin("#f0949a", "rosace", { elite: o.elite, velours: "#5c1236", clairiere: 0.5 }),
  { id: "cape", svg: drape([[250, 330], [190, 322], [120, 268], [46, 236], [10, 262], [48, 306], [22, 356], [70, 392], [40, 450], [92, 480], [84, 590], [430, 590], [418, 450], [390, 372], [320, 334]], ROUGE, [[[210, 346], [130, 306], [54, 272]], [[190, 380], [120, 366], [44, 362]], [[180, 430], [130, 440], [62, 452]], [[392, 430], [404, 500], [402, 580]]], [[180, 318], [120, 268], [46, 236], [10, 262], [48, 306], [22, 356], [70, 392], [40, 450], [92, 480]]) + grandeClef(112, 158, -40, 1.3, "laiton", 200) },
  { id: "arme", svg: g(epee(330, 11, { demi: true, pommeau: ROUGE }), { x: 402, y: 372, r: 13, s: 1.08 }) },
  { id: "corps", svg: bras([150, 402], [84, 456], [176, 504], "#4a3d70", { r1: 19 }) + cou(264, 276, 256, 340, { r: 22 }) + coque("#3a2f58", { l: 94, b: 78 }) },
  { id: "tenue", svg: piece(courbe([[182, 356], [156, 300], [168, 246], [196, 284], [232, 336], [256, 352], [284, 340], [326, 300], [356, 250], [364, 304], [330, 360], [256, 384]], true, 1 / 8), ROUGE, 7) + filet("M168 248C152 290 166 330 186 356M355 252C368 296 350 334 328 360", 4.4) + moteur(254, 446, 56, ROUGE, "coeur", { forme: "coeur", fort: o.elite ? 1.6 : 1.1 }) +
    trait("M196 372Q256 412 318 372", "#8f5524", 5) + trait("M196 372Q256 412 318 372", "#ffe9a6", 2.4) + g(clef(0, 0, 0.34, 0), { x: 214, y: 392, r: 10 }) + g(montre(14, { a: 20, b: 200 }), { x: 300, y: 396 }) + epaule(158, 392, 32, "laiton", { bague: "#5c1236", elite: o.elite ? "orrose" : null }) + epaule(354, 392, 32, "laiton", { bague: "#5c1236", elite: o.elite ? "orrose" : null }) + g(fiole("#ff7a86", 0.85), { x: 178, y: 490, r: 10 }) + g(fiole("#7fdcff", 0.85), { x: 332, y: 492, r: -10 }) },
  { id: "tete", svg: poseTete(calotte("pointe", "#2b2347", { h: 112 }) + figure({ t, forme: "pointe", tour: 0.62, iris: "#5a4a86", oeil: { haut: 0.38, bas: 0.16, biais: -4, regard: [-0.45, 0], fard: "#e9b8b8" }, sourcils: { c: "#2b2036", e: 8, a: [-6, -14], y: [5, -9] }, levres: { w: 19, c: 0.5, biais: 0.95 }, nez: 0.8, joue: 0.7, trappe: { x: -48, y: 32, a: 25, b: 30, lueur: "#ff9a5c" }, ouies: false, blesse: o.wounded }) +
      lames([[[[-58, -74], [-86, -50], [-88, -10], [-74, 14]], [11, 17, 12, 1]], [[[60, -78], [84, -56], [82, -22], [70, 0]], [11, 15, 10, 1]], [[[36, -106], [-16, -112], [-72, -92], [-104, -46]], [13, 20, 20, 1]], [[[40, -106], [70, -92], [82, -64], [100, -50]], [14, 18, 12, 1]], [[[40, -108], [10, -92], [-34, -78], [-68, -34]], [12, 21, 20, 1]], [[[44, -108], [36, -82], [12, -60], [-22, -42]], [12, 18, 14, 1]], [[[46, -108], [62, -84], [60, -58], [70, -40]], [11, 14, 9, 1]]], NOIR) + (o.wounded ? bandage(-52, 78) : o.elite ? laurier(-92, 70, ROUGE) : ""), { x: 268, y: 178, r: 4 }) },
  { id: "accessoire", svg: bras([360, 402], [444, 446], [408, 386], "#4a3d70", { r1: 19, av: "plein" }) + poing(402, 402, { t, s: 1.15, r: 13, sens: -1 }) },
]);
