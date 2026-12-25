// Faustine : rose étincelle. Chignon-ressort qui fume, lunettes d'atelier, l'étincelle au bout des doigts.
import { aplat, boite, cercle, clair, courbe, dessin, eclat, EMBLEMES, flou, foudre, fuseau, g, gemme, halo, lin, piece, rivets, sombre, spirale, trait } from "../style.mjs";
import { bandage, ecrin, laurier, main, poing, TEINTS } from "../visage.mjs";
import { sangle } from "../corps.mjs";
import { bras, coque, cou, epaule, grandeClef, moteur } from "../bustes.mjs";
import { calotte, figure, lames, poseTete } from "../figures.mjs";

const ROSE = "#F08FD0", CH = "#b5602f", t = TEINTS.clair;
const lunettes = () => trait("M-88 -34Q0 -76 88 -34", "#6d3a32", 15) + [-1, 1].map((q) => g(piece(cercle(0, 0, 36), "laiton", 5) + `<circle r="26" fill="${lin(["#d8fbff", "#5cc7dc", "#2b7fa8"], 0.1, 0, 0.8, 1)}"/>` + aplat("M-19 -2A20 20 0 0 1 5 -19Q-10 -12 -13 5Z", "#fff", 0.9) + rivets([[-31, 0], [31, 0], [0, -31], [0, 31]], 3, "cuivre"), { x: q * 39, y: -58 })).join("") + piece(boite(-9, -66, 18, 14, 4), "cuivre", 2);
const fumee = (l) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4fb" opacity=".7" filter="${flou(3)}"/>`).join("");
const LIN = "#fdf0ea";
export const apprentie = dessin((o) => [
  ecrin("#f6a6d9", "tourbillon", { elite: o.elite, velours: "#6a2a78", clairiere: 0.48 }),
  { id: "aura", svg: fumee([[318, 26, 18], [344, 10, 22], [304, 4, 16]]) },
  { id: "cape", svg: grandeClef(424, 138, 36, 1.35, "laiton", 220) },
  { id: "corps", svg: cou(244, 282, 256, 344, { r: 22, m: "cuivre" }) + coque(LIN, { l: 90, b: 76, y: 342 }) },
  { id: "tenue", svg: piece(courbe([[182, 384], [204, 360], [224, 374], [256, 380], [288, 374], [308, 360], [330, 384], [342, 480], [350, 590], [162, 590], [170, 480]], true), "#8d4a9e", 7) + sangle("M200 350L208 388", "#6d3a72", 15) + sangle("M312 350L304 388", "#6d3a72", 15) + moteur(256, 448, 55, ROSE, "flamme", { fort: o.elite ? 1.6 : 1.2, forme: "rond", m: "cuivre" }) + piece("M202 346Q256 376 310 346L314 362Q256 396 198 362Z", "#ff9ed8", 3) + epaule(164, 396, 30, "cuivre", { bague: "#8d4a9e", elite: o.elite ? "laiton" : null }) + epaule(348, 396, 30, "cuivre", { bague: "#8d4a9e", elite: o.elite ? "laiton" : null }) },
  { id: "tete", svg: poseTete(piece(cercle(30, -140, 38), CH, 8) + spirale(30, -140, 33, 3, 8, sombre(CH, 0.45)) + spirale(29, -141.5, 33, 3, 3, clair(CH, 0.7)) + piece(boite(-40, -8, 80, 13, 6), "laiton", 3).replace("<path", '<path transform="translate(12 -128) rotate(-46)"').replace("rotate(-46)", "rotate(44)") + calotte("coeur", sombre(CH, 0.35), { h: 110 }) +
      figure({ t, forme: "coeur", tour: -0.4, iris: "#4f8fe0", oeil: { haut: 0.24, bas: 0.3, biais: -3, regard: [-0.45, -0.1], s: 1.12, cils: 3, fard: "#f4b6cf" }, clin: [0, 0.2], sourcils: { c: "#a04e26", e: 7, a: [-4, -10], y: [-8, 4] }, levres: { type: "rire", w: 20, c: 1.1, biais: -0.7 }, nez: 0.75, joue: 1.3, rousseur: 1, trappe: { x: 50, y: 32, a: 25, b: 28, lueur: "#ffa95c" }, ouies: false, blesse: o.wounded }) +
      lames([[[[62, -74], [92, -54], [92, -14], [78, 14]], [9, 15, 12, 1]], [[[-62, -74], [-88, -54], [-86, -18], [-76, 8]], [9, 14, 11, 1]], [[[10, -112], [52, -104], [84, -78], [92, -40]], [14, 21, 17, 1]], [[[6, -112], [-38, -104], [-74, -78], [-82, -44]], [14, 21, 16, 1]]], CH) + g(lunettes(), { y: -26 }) + (o.wounded ? bandage(-34, 80) : o.elite ? laurier(-124, 56, ROSE) : ""), { x: 246, y: 206, r: -9, s: 1.02 }) },
  { id: "arme", svg: g(piece(fuseau([[0, 0], [8, 110], [-6, 230], [4, 420]], [7, 10, 9, 8]), "#9a6238", 4) + piece(fuseau([[4, 70], [30, 50], [40, 22]], [5, 5, 1]), "#9a6238", 2) + [18, 150, 270].map((y) => piece(boite(-12, y, 26, 14, 4), "laiton", 2.4)).join("") + halo(0, -22, 80, "#ffb3ea", 1) + g(gemme(EMBLEMES.etoile, "#ff7ccb", 3), { y: -22, s: 1.6 }) + eclat(-46, -48, 14, "#fff6c4") + eclat(40, -64, 17, "#fff6c4"), { x: 82, y: 150, r: -14 }) + foudre([[36, 78], [28, 104], [46, 112], [30, 138]], 4, "#ff9be2") },
  { id: "accessoire", svg: bras([156, 404], [92, 470], [140, 418], LIN, { r1: 18, j: "cuivre" }) + poing(146, 392, { t, s: 1.12, r: -14 }) + bras([356, 404], [438, 452], [408, 368], LIN, { r1: 18, j: "cuivre" }) + halo(416, 282, 50, "#ffd0f2", 1) + main(406, 338, { t, s: 1.15, r: 10, sens: -1 }) + eclat(418, 268, 22, "#fff") + eclat(446, 294, 10, "#ffe0f6") },
]);
