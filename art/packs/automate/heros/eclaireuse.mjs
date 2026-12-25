// Ysaline : feuillage. De trois quarts, longue-vue levée vers l'horizon, arc à poulies dans le dos.
import { aplat, bille, courbe, dessin, filet, g, piece, rouage } from "../style.mjs";
import { bandage, ecrin, laurier, poing, TEINTS } from "../visage.mjs";
import { sangle } from "../corps.mjs";
import { bras, coque, cou, devant, drape, epaule, grandeClef, moteur } from "../bustes.mjs";
import { figure, lames, poseTete } from "../figures.mjs";
import { arc, longuevue, plume } from "../objets.mjs";

const V = "#5fae4a", NOIR = "#3b2d58", t = TEINTS.brun, L = "#e2cfa4";
export const eclaireuse = dessin((o) => [
  ecrin("#a5d967", "rosace", { elite: o.elite, velours: "#24563f", clairiere: 0.45 }),
  { id: "arme", svg: g(arc(216, "#9a5226", 62), { x: 128, y: 250, r: 22 }) },
  { id: "cape", svg: drape([[230, 330], [160, 340], [104, 390], [66, 470], [40, 560], [100, 590], [420, 590], [410, 470], [380, 380], [320, 336]], V, [[[150, 400], [112, 480], [96, 570]], [[382, 420], [392, 490], [388, 570]]], [[104, 390], [66, 470], [40, 560]]) + grandeClef(424, 116, 36, 1.25, "laiton", 230) },
  { id: "corps", svg: cou(262, 276, 250, 340, { r: 22 }) + coque(L, { x: 250, l: 90, b: 76, y: 340, pente: -6 }) },
  { id: "tenue", svg: piece(courbe([[172, 378], [206, 360], [250, 386], [296, 366], [332, 384], [332, 470], [340, 590], [162, 590], [170, 470]], true), "#7a4a34", 7) + sangle("M166 366Q210 440 300 560", "#c98a4a", 17) + moteur(252, 456, 54, "#8FCF5F", "feuille", { forme: "ovale", fort: o.elite ? 1.6 : 1.15 }) + piece("M146 384C152 326 206 318 252 372C300 322 352 334 356 390C324 370 292 372 252 402C214 366 178 362 146 384Z", V, 7) + filet("M152 374Q204 344 252 394Q300 350 350 380", 4) + bille(252, 390, 11) + epaule(152, 402, 30, "laiton", { bague: "#1f5a3c", elite: o.elite ? "cuivre" : null }) + epaule(350, 404, 30, "laiton", { bague: "#1f5a3c", elite: o.elite ? "cuivre" : null }) },
  { id: "tete", svg: poseTete(piece(courbe([[-88, 96], [-112, 30], [-116, -36], [-92, -100], [-40, -138], [26, -140], [72, -112], [98, -62], [102, 0], [92, 56], [66, 98], [0, 70]], true), V, 10) + aplat(courbe([[-76, 82], [-94, 20], [-88, -46], [-56, -92], [0, -108], [56, -92], [84, -46], [86, 20], [70, 82]], true), "#173d35") +
      figure({ t, forme: "oeuf", tour: 0.75, iris: "#e0a030", oeil: { haut: 0.26, bas: 0.12, biais: 1, regard: [0.55, -0.25], cils: 3, fard: "#a9623f", s: 1.04 }, sourcils: { c: "#2c1c34", e: 7, a: [-10, -10], y: [2, 0] }, levres: { w: 16, c: -0.08, levre: 0.9 }, nez: 0.95, joue: 0.7, trappe: { x: -50, y: 26, a: 24, b: 31, lueur: "#b9e05c" }, ouies: false, blesse: o.wounded }) +
      lames([[[[-46, -88], [-78, -66], [-72, -34], [-86, -8]], [11, 17, 14, 1]], [[[52, -88], [80, -68], [76, -42], [90, -18]], [11, 16, 12, 1]], [[[36, -98], [66, -78], [58, -54], [74, -38]], [13, 17, 12, 1]], [[[38, -100], [4, -96], [-12, -66], [-46, -58], [-60, -34]], [13, 21, 19, 14, 1]]], NOIR) +
      piece("M-112 54C-132 -20 -114 -104 -44 -142C24 -170 92 -122 106 -44Q110 10 96 54C96 6 90 -46 54 -82C12 -114 -46 -102 -76 -58C-96 -26 -100 16 -112 54Z", V, 7) + filet("M-106 34C-102 -10 -92 -42 -74 -62C-46 -100 10 -112 50 -80C84 -48 92 0 94 34", 4.4) + (o.wounded ? bandage(-46, 74) : "") + rouage(-78, -90, 24, { dents: 11 }) + g(plume(104, "#f2fbe0"), { x: -84, y: -96, r: -34 }) + (o.elite ? g(plume(92, "#ffd86b"), { x: -90, y: -86, r: -60 }) + (o.wounded ? "" : laurier(-74, 58, "#d8f59a")) : ""), { x: 254, y: 188, r: 3, s: 1.06 }) },
  { id: "accessoire", svg: devant(g(longuevue(178), { x: 296, y: 352, r: -38, s: 1.2 })) + bras([356, 414], [430, 440], [404, 340], L, { r1: 18 }) + poing(396, 288, { t, s: 1.16, r: 52, sens: -1 }) + bras([146, 412], [172, 492], [280, 404], L, { r1: 18 }) + poing(316, 344, { t, s: 1.12, r: 50 }) },
]);
