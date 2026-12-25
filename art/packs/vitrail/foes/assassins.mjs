// Les assassins de la secte : l'un regarde l'heure, l'autre est déjà en avance. Au front, l'œil vert de la secte.
import { vitrail, lisse, nuance, poly, rond, ombreSol, montre, fil, lueur, plis, ruban } from "../style.mjs";
import { ici, taille, griffes, membre } from "./etabli.mjs";

const NUIT = ["#9FB6EE", "#4C67B4", "#2C3F82"];
const SARCELLE = ["#A8E3E6", "#3F8FA3", "#23587A"];
const OMBRE = ["#4A4684", "#322E62", "#252148"];
const dense = (c) => nuance(c, -0.2);

/** Capuche vue de trois quarts gauche, creux d'ombre, deux yeux fendus, foulard rouge. */
function masque(L, o, { drap, clin = false }) {
  const p = ici(o);
  // le creux
  L.verre(p(lisse([[-74, -30], [-50, -78], [10, -84], [50, -40], [52, 40], [10, 84], [-50, 72], [-78, 20]])), OMBRE, { plomb: 5, v: 2 });
  // foulard
  taille(L, p(lisse([[-86, 18, 1], [-40, 26], [20, 18], [56, 6, 1], [64, 60], [20, 100], [-46, 90], [-80, 58]])), "rubis", [[p(poly([[-10, 0], [4, 120], [100, 120], [100, 0]])), dense("rubis"), { v: 1 }]], { plomb: 5.5 });
  // yeux
  const oeil = (x, y, l, k) => {
    L.verre(p(lisse([[x - l, y - (k > 0 ? 13 : -4), 1], [x + l, y + (k > 0 ? 4 : -13), 1], [x + l * 0.5, y + 9], [x - l * 0.5, y + 9]])), lueur(...p.c(x, y), l * p.s * 1.2, [[0, "#FFFFFF"], [0.5, "#FFF0A0"], [1, "#F2B83C"]]), { plomb: 3.5 });
    L.verre(p(rond(x - 4, y + 1, 5, 7)), OMBRE, { plomb: 0 });
  };
  oeil(-52, -8, 17, 1);
  if (clin) L.trait(p("M-22 -6Q0 6 24 -10"), { l: 4.5 });
  else oeil(0, -8, 23, -1);
  // capuche : le bord éclairé, la pointe qui retombe derrière
  taille(L, p(lisse([[-92, -6, 1], [-86, -62], [-52, -112], [4, -132], [60, -118], [104, -76], [128, -84, 1], [122, -20], [106, 50], [84, 104, 1], [40, 106, 1], [58, 40], [48, -28], [8, -66], [-44, -62], [-74, -28]])), drap, [
    [p(poly([[10, -160], [22, -58], [60, -20], [60, 130], [180, 130], [180, -160]])), dense(drap), { v: 1 }],
    [p(poly([[-110, -30], [-40, -80], [-20, -160], [-120, -160]])), nuance(drap, 0.2), { v: 0 }],
  ], { plomb: 7 });
  // l'œil de la secte
  L.verre(p(lisse([[-52, -88, 1], [-30, -106], [-4, -102, 1], [-22, -82]])), "emeraude", { plomb: 3.5, v: 0 });
  L.verre(p(rond(-29, -94, 6)), "soleil", { plomb: 0 });
  return p;
}
/** Dague courbe, garde en 0;0, pointe vers la gauche. */
function dague(L, x, y, r, s = 1) {
  const q = ici({ x, y, r, s });
  L.verre(q(lisse([[-4, -13, 1], [-60, -16], [-112, 8], [-138, 40, 1], [-96, 32], [-56, 16], [-4, 13, 1]])), "acier", { plomb: 5.5, v: 0 });
  L.trait(q("M-10 0Q-70 0 -124 30"), { l: 2.5 });
  L.verre(q("M-8 -24L4 -24L6 24L-6 24Z"), "laiton", { plomb: 4.5, v: 0 });
  L.verre(q("M4 -8L46 -9L46 9L4 8Z"), "cuir", { plomb: 4.5, v: 0 });
  L.verre(q(rond(50, 0, 9)), "emeraude", { plomb: 4, v: 0 });
}

export function assassins() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 80, 620], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 598, 310, 30);

  // ----- Le grand, debout derrière : la cape claque, la montre pend
  plis(f, lisse([[330, 230, 1], [420, 196], [520, 230], [580, 330], [604, 430], [636, 540, 1], [596, 530], [584, 590, 1], [540, 566], [510, 602, 1], [452, 580], [400, 602, 1], [340, 590, 1], [310, 420]]), [[[400, 180], [420, 400], [396, 640]], [[470, 180], [500, 400], [470, 640]], [[520, 200], [560, 400], [560, 640]]], ["rubis", dense("rubis"), "rubis", dense("rubis")], { sens: "droite", plomb: 7 });
  const a = d.calque("corps");
  membre(a, [[372, 440], [364, 520], [366, 580]], [70, 50, 40], OMBRE, { v: 1 });
  membre(a, [[430, 440], [442, 520], [444, 580]], [70, 50, 40], OMBRE, { v: 2 });
  for (const [x, c] of [[356, SARCELLE], [436, dense(SARCELLE)]]) a.verre(lisse([[x - 44, 600, 1], [x - 40, 580], [x - 14, 562], [x + 26, 556, 1], [x + 30, 600, 1]]), c, { plomb: 6, v: 0 });
  taille(a, lisse([[322, 280], [366, 236], [440, 232], [490, 274], [480, 360], [486, 450], [500, 520, 1], [462, 506, 1], [434, 540, 1], [404, 508, 1], [366, 538, 1], [340, 506, 1], [318, 516, 1], [330, 430], [326, 350]]), NUIT, [
    [poly([[424, 200], [410, 340], [430, 420], [420, 560], [540, 560], [540, 200]]), dense(NUIT), { v: 1 }],
    [poly([[300, 230], [372, 230], [400, 330], [330, 390], [290, 380]]), nuance(NUIT, 0.2)],
  ], { plomb: 7.5 });
  a.verre(ruban([322, 420], [400, 436], [486, 414], 20), "cuir", { plomb: 5, v: 0 });
  a.cercle(384, 430, 15, "emeraude", { plomb: 4.5, v: 0 });
  a.verre(ruban([344, 250], [420, 330], [482, 400], 17), "cuir", { plomb: 5, v: 0 });
  for (const [x, y] of [[388, 294], [416, 324], [444, 356]]) a.verre(ici({ x, y, r: -44 })("M-7 -16L7 -16L5 20L0 28L-5 20Z"), "acier", { plomb: 3.5, v: 0 });
  // bras lointain : la dague cachée le long du corps
  dague(a, 512, 446, -112, 0.94);
  membre(a, [[466, 270], [530, 350], [516, 424]], [62, 52, 40], dense(NUIT), { v: 1 });
  griffes(a, 514, 440, 46, "cuir", { r: -20, doigts: 4, miroir: true });
  // bras proche : il lève la montre
  membre(a, [[352, 280], [270, 262], [236, 150]], [64, 54, 40], NUIT);
  griffes(a, 230, 112, 52, "cuir", { r: 4, doigts: 4 });
  a.verre(ruban([212, 146], [234, 154], [260, 150], 19), "laiton", { plomb: 4.5, v: 0 });
  const t = d.calque("tete");
  masque(t, { x: 392, y: 164, s: 1, r: 2 }, { drap: NUIT });
  fil(t, [[216, 118], [206, 146], [208, 172]], { l: 4, couleur: "laiton" });
  montre(t, { x: 208, y: 222, r: 36, tour: -6, heure: [-4, 0] });

  // ----- L'autre, accroupi devant : la dague en avant, le bas de la cape au sol
  const b = d.calque("accessoire");
  plis(b, lisse([[180, 420, 1], [254, 408], [314, 440], [360, 510], [420, 566], [446, 602, 1], [390, 592], [340, 604, 1], [280, 590], [220, 604, 1], [170, 560]]), [[[240, 340], [262, 460], [240, 640]], [[290, 340], [330, 480], [320, 640]]], [dense("rubis"), "rubis", dense("rubis")], { sens: "droite", plomb: 7 });
  membre(b, [[230, 500], [270, 540], [230, 580]], [84, 64, 40], OMBRE, { v: 1 });
  b.verre(lisse([[184, 600, 1], [190, 580], [216, 562], [252, 560, 1], [258, 600, 1]]), dense(SARCELLE), { plomb: 6, v: 0 });
  taille(b, lisse([[122, 440], [170, 412], [232, 420], [272, 460], [274, 520], [230, 556], [160, 548], [120, 506]]), SARCELLE, [
    [poly([[200, 360], [186, 450], [210, 560], [300, 560], [300, 360]]), dense(SARCELLE), { v: 1 }],
  ], { plomb: 7.5 });
  membre(b, [[170, 510], [104, 500], [116, 580]], [80, 62, 40], OMBRE);
  b.verre(lisse([[62, 600, 1], [68, 580], [96, 562], [136, 558, 1], [140, 600, 1]]), SARCELLE, { plomb: 6, v: 0 });
  b.verre(ruban([84, 548], [112, 560], [142, 550], 16), "cuir", { plomb: 4.5, v: 0 });
  b.verre(ruban([128, 424], [180, 470], [262, 484], 17), "cuir", { plomb: 5, v: 0 });
  b.cercle(200, 502, 13, "emeraude", { plomb: 4.5, v: 0 });
  masque(b, { x: 186, y: 372, s: 0.9, r: -10 }, { drap: SARCELLE, clin: true });
  // mains et dagues
  dague(b, 110, 486, -4, 0.74);
  membre(b, [[240, 450], [228, 506], [160, 494]], [58, 48, 36], SARCELLE);
  griffes(b, 134, 487, 46, "cuir", { r: 88, doigts: 4 });
  return d.calques();
}
