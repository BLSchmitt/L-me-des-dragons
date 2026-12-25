// Les ogres : le gros a la massue, le long a la relique, et ils ont soif tous les deux.
import { vitrail, lisse, nuance, poly, rond, plaque, ombreSol, ruban, meche, lueur, dents, rivets } from "../style.mjs";
import { ici, taille, traits, oeil, griffes, membre, halo, feuille } from "./etabli.mjs";

const BRIQUE = ["#FFD0B4", "#E08A6C", "#A3525A"];
const OLIVE = ["#EEF2AE", "#B4BF62", "#748644"];
const GUEULE = ["#C25A72", "#8E3558", "#5E2448"];
const dense = (c) => nuance(c, -0.2);

/** Tête d'ogre, trois quarts gauche : petit crâne, grosse mâchoire en tiroir, deux défenses. */
function tete(L, o, { peau, clair, corne = "lin", paupieres = [0.36, 0.34], pente = 0.36, regard = [-0.7, 0.1], bouche = "grogne", nez = 1 }) {
  const p = ici(o);
  // oreille proche, corne du fond
  L.verre(p(lisse([[62, -16, 1], [106, -52], [146, -58, 1], [128, -14], [92, 20], [66, 24, 1]])), peau, { plomb: 6.5, v: 1 });
  L.verre(p(lisse([[78, -8, 1], [106, -34], [126, -40, 1], [112, -10], [84, 10, 1]])), "corail", { plomb: 3.5, v: 1 });
  L.cercle(...p.c(112, 12), 9 * p.s, "laiton", { plomb: 3.5, v: 0 });
  taille(L, p(lisse([[-34, -92], [14, -102], [58, -76], [78, -20], [86, 40], [66, 92], [10, 114], [-52, 108], [-98, 84], [-104, 50], [-82, 24], [-84, -10], [-70, -54]])), peau, [
    [p(lisse([[-120, 40, 1], [-70, 34], [0, 44], [46, 18], [100, 40, 1], [100, 140, 1], [-120, 140, 1]])), clair, { v: 2 }],
    [p(poly([[34, -120], [42, -30], [70, 30], [44, 130], [130, 130], [130, -120]])), dense(peau), { v: 1 }],
  ], { plomb: 7.5 });
  // bouche
  if (bouche === "grogne") {
    L.verre(p(lisse([[-98, 58, 1], [-50, 48], [0, 54], [40, 44, 1], [26, 76], [-30, 86], [-84, 80, 1]])), GUEULE, { plomb: 5, v: 0 });
    for (const [x, y, h] of [[-62, 52, 12], [-34, 51, 12], [-6, 54, 12]]) L.verre(p(plaque(x, y + 5, 17, h, 3)), "lin", { plomb: 2.5, v: 0 });
  } else L.trait(p("M-92 62Q-40 78 10 62Q26 58 36 48"), { l: 5 });
  for (const [x, h] of [[-80, 48], [18, 42]]) L.verre(p(lisse([[x - 11, 74, 1], [x - 9, 74 - h * 0.6], [x - 2, 74 - h, 1], [x + 9, 74 - h * 0.5], [x + 11, 72, 1]])), "lin", { plomb: 4.5, v: 0 });
  // yeux sous une seule arcade
  const [x1, y1] = p.c(-60, -16);
  const [x2, y2] = p.c(-6, -14);
  oeil(L, x1, y1, 14 * p.s, { peau, paupiere: paupieres[0], pente: -pente, regard, plomb: 3.5 });
  oeil(L, x2, y2, 18 * p.s, { peau, paupiere: paupieres[1], pente, regard, plomb: 4 });
  L.verre(p(lisse([[-86, -32, 1], [-62, -48], [-34, -30], [0, -50], [30, -40, 1], [28, -26, 1], [2, -32], [-32, -14], [-62, -30], [-84, -18, 1]])), nuance(peau, 0.2), { plomb: 5, v: 0 });
  // nez en patate
  L.verre(p(lisse([[-42, -24], [-30, -2], [-18, 22], [-34, 42], [-66 * nez, 44], [-86 * nez, 26], [-74 * nez, 4], [-54, -14]])), nuance(peau, 0.1), { plomb: 5.5, v: 0 });
  traits(L, [p("M-70 32Q-62 24 -56 32M-44 34Q-36 26 -28 32")], 4.5 * p.s);
  // cornes courtes
  for (const [x, y, k] of [[-40, -84, -1], [36, -88, 1]]) L.verre(p(lisse([[x - 15, y + 4, 1], [x - 12 + k * 6, y - 22], [x + k * 22, y - 44, 1], [x + 14 + k * 2, y - 18], [x + 16, y + 6, 1]])), corne, { plomb: 5, v: 0 });
  return p;
}
/** Gros pied nu, trois orteils vers la gauche. */
function pied(L, x, l, couleur) {
  const q = ici({ x, y: 600, s: l / 100 });
  L.verre(q(lisse([[-56, 0, 1], [-60, -26], [-30, -50], [30, -54], [48, -24], [48, 0, 1]])), couleur, { plomb: 6.5, v: 0 });
  for (const [i, dx] of [-46, -22, 0].entries()) {
    L.verre(q(rond(dx, -12, 14, 13)), nuance(couleur, 0.2), { plomb: 4.5, v: 0 });
    L.verre(q(rond(dx - 4, -9, 6, 5)), "lin", { plomb: 2.5, v: i });
  }
}

export function ogres() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 80, 620], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 598, 316, 32);

  // ----- Le long, derrière à droite : il serre la relique contre lui
  const a = d.calque("corps");
  membre(a, [[546, 420], [572, 500], [556, 570]], [80, 62, 46], dense(OLIVE), { v: 1 });
  pied(a, 552, 88, dense(OLIVE));
  membre(a, [[470, 420], [470, 500], [468, 570]], [84, 62, 46], OLIVE);
  pied(a, 460, 92, OLIVE);
  membre(a, [[554, 234], [604, 300], [580, 372]], [62, 54, 42], dense(OLIVE), { v: 1 });
  taille(a, lisse([[424, 250], [470, 200], [540, 196], [582, 240], [586, 330], [578, 430], [510, 456], [440, 440], [420, 340]]), OLIVE, [
    [lisse([[400, 280], [460, 270], [506, 320], [512, 400], [490, 480], [400, 480]]), nuance(OLIVE, 0.35), { v: 2 }],
    [poly([[556, 190], [548, 300], [566, 460], [640, 460], [640, 190]]), dense(OLIVE), { v: 1 }],
  ], { plomb: 7.5 });
  taille(a, lisse([[426, 416, 1], [510, 436], [596, 410, 1], [604, 500, 1], [570, 476, 1], [540, 520, 1], [508, 482, 1], [470, 520, 1], [450, 478, 1], [420, 494, 1]]), "azur", [[poly([[500, 400], [508, 540], [560, 540], [548, 400]]), nuance("azur", 0.25)], [poly([[548, 400], [560, 540], [640, 540], [640, 400]]), dense("azur"), { v: 1 }]], { plomb: 6.5 });
  // la gourde vide, à l'envers, à la ceinture
  tete(a, { x: 498, y: 132, s: 0.8, r: 3 }, { peau: OLIVE, clair: nuance(OLIVE, 0.35), paupieres: [0.2, 0.16], pente: -0.1, regard: [-0.6, 0.3], bouche: "ferme", nez: 1.1 });
  a.verre(meche([500, 58], [518, 16], [564, 30], 26, 1.4), "roux", { plomb: 5, v: 0 });
  a.verre(meche([498, 60], [486, 22], [514, 10], 24, 1.3), nuance("roux", 0.2), { plomb: 5, v: 0 });

  // la relique : une lanterne de laiton, et la lueur du rituel dedans
  const r = d.calque("tenue");
  halo(r, 470, 340, 110, 110, "#C6FF9E", 0.7);
  r.verre(lisse([[446, 262, 1], [470, 240], [494, 262, 1], [482, 270, 1], [470, 256], [458, 270, 1]]), "laiton", { plomb: 4.5, v: 0 });
  r.verre(poly([[430, 292], [470, 264], [510, 292]]), "laiton", { plomb: 5.5, v: 0 });
  r.verre(plaque(470, 340, 66, 90, 8), lueur(470, 340, 56, [[0, "#FFFFF0"], [0.45, "#C9F99A"], [1, "#35A872"]]), { plomb: 5.5 });
  r.verre(lisse([[448, 340, 1], [470, 324], [492, 340, 1], [470, 356]]), "emeraude", { plomb: 3.5, v: 0 });
  r.verre(rond(467, 340, 6, 8), ["#5A3E7A", "#3A2A58", "#2C2148"], { plomb: 0 });
  for (const y of [292, 388]) r.verre(plaque(470, y, 88, 16, 4), "laiton", { plomb: 5, v: 0 });
  griffes(r, 520, 330, 56, OLIVE, { r: 6, doigts: 4 });
  griffes(r, 452, 398, 54, OLIVE, { r: 84, doigts: 4 });

  // ----- Le gros, devant à gauche : la massue est un tronc, avec un rouage planté dedans
  const g = d.calque("tete");
  membre(g, [[330, 480], [362, 530], [350, 572]], [104, 80, 56], dense(BRIQUE), { v: 1 });
  pied(g, 344, 106, dense(BRIQUE));
  membre(g, [[216, 490], [196, 540], [202, 572]], [108, 82, 58], BRIQUE);
  pied(g, 194, 110, BRIQUE);
  taille(g, lisse([[150, 330], [200, 274], [290, 256], [366, 286], [410, 360], [418, 440], [376, 510], [290, 536], [200, 526], [144, 470], [132, 396]]), BRIQUE, [
    [lisse([[110, 380], [180, 350], [260, 374], [310, 440], [296, 520], [250, 570], [110, 570]]), nuance(BRIQUE, 0.4), { v: 2 }],
    [poly([[340, 240], [330, 350], [376, 440], [340, 560], [460, 560], [460, 240]]), dense(BRIQUE), { v: 1 }],
  ], { plomb: 8.5 });
  traits(g, ["M206 452Q216 460 226 452", "M330 330Q346 344 366 340"], 5, "#4A2A1C", 0.55);
  // peau de bête à pois et ceinture-chaîne
  taille(g, lisse([[142, 478, 1], [240, 516], [340, 508], [414, 452, 1], [420, 540, 1], [384, 526, 1], [356, 566, 1], [312, 534, 1], [264, 574, 1], [226, 536, 1], [180, 556, 1], [148, 520, 1]]), "miel", [[poly([[310, 440], [320, 590], [440, 590], [440, 440]]), dense("miel"), { v: 1 }]], { plomb: 7 });
  for (const [x, y, k] of [[176, 522, 9], [226, 530, 7], [268, 546, 10], [322, 528, 8], [364, 520, 10], [398, 498, 8]]) g.verre(rond(x, y, k * 1.2, k), "cuir", { plomb: 2.5, v: 0 });
  g.verre(ruban([140, 478], [274, 540], [416, 450], 17), "cuir", { plomb: 5, v: 0 });
  g.verre(dents(272, 512, 22, 10, 7), "laiton", { plomb: 4.5, v: 0 });
  g.cercle(272, 512, 9, "cuivre", { plomb: 3 });
  // la massue, sur l'épaule
  const m = d.calque("arme");
  const q = ici({ x: 104, y: 380, r: -6 });
  taille(m, q(lisse([[-16, 90, 1], [-22, 0], [-40, -110], [-52, -210], [-46, -286, 1], [-10, -306], [34, -292, 1], [48, -210], [34, -110], [18, 0], [16, 90, 1]])), "bois", [
    [q(poly([[4, -330], [10, -180], [2, 100], [80, 100], [80, -330]])), dense("bois"), { v: 1 }],
    [q(poly([[-70, -330], [-28, -330], [-30, -180], [-14, 100], [-70, 100]])), nuance("bois", 0.2)],
  ], { plomb: 7.5 });
  m.verre(q(rond(-6, -292, 40, 14)), nuance("bois", 0.45), { plomb: 5, v: 0 });
  m.verre(q(rond(-6, -292, 20, 7)), "bois", { plomb: 3, v: 0 });
  m.verre(q(lisse([[40, -170, 1], [72, -196], [84, -188, 1], [70, -160], [38, -136, 1]])), "bois", { plomb: 5, v: 1 });
  feuille(m, ...q.c(78, -188), -50, 52, "feuille");
  feuille(m, ...q.c(80, -184), 10, 40, nuance("feuille", 0.2));
  const [rx, ry] = q.c(-34, -196);
  m.verre(dents(rx, ry, 32, 11, 10, 6), "laiton", { plomb: 5, v: 0 });
  m.cercle(rx, ry, 13, "cuivre", { plomb: 4 });
  rivets(m, [q.c(6, -90), q.c(-14, -70)], { r: 6, couleur: "acier" });
  membre(m, [[190, 330], [112, 420], [100, 396]], [86, 74, 54], BRIQUE, { plomb: 7.5 });
  griffes(m, 104, 390, 78, BRIQUE, { r: -6, doigts: 4, plomb: 6 });
  // l'autre poing sur la hanche
  membre(m, [[380, 338], [444, 410], [392, 456]], [80, 66, 48], dense(BRIQUE), { plomb: 7, v: 1 });
  griffes(m, 384, 460, 62, BRIQUE, { r: 40, doigts: 4, miroir: true });
  tete(d.calque("cheveux"), { x: 262, y: 226, s: 1.02, r: -4 }, { peau: BRIQUE, clair: nuance(BRIQUE, 0.4) });
  return d.calques();
}
