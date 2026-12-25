// La clairière sous la lune : un cercle de pierres levées, des lucioles, et entre les troncs des yeux qui ne dorment pas.
import { vitrail, ciel, nuee, lisse, poly, nuance, herbe, etoile, rond, polaire, nuage, rocher } from "../style.mjs";
import { terrain, chaine, sapin, lueurs } from "./etabli.mjs";

const LUNE = ["#FFFFFF", "#FFFBE0", "#F7E3A8"];
const LOIN = ["#8FD3DC", "#4590B8", "#2F5C9C"];
const TRONC = ["#A79AD0", "#6A5AA0", "#41386F"];
const FEUILLE = ["#63CDB8", "#23877F", "#1B4F6E"];
const PRE = ["#A6E8B8", "#48AE96", "#2A7488"];
const PIERRE = ["#F0F2FF", "#AEB6E2", "#6A70AE"];

/** Un vieux tronc de premier plan et son feuillage. */
function geant(L, x, sens) {
  const p = (pts) => pts.map(([a, b, c]) => [x + a * sens, b, c]);
  L.decoupe(lisse(p([[-70, -20, 1], [66, -20, 1], [52, 120], [44, 250], [62, 350], [112, 416, 1], [60, 410], [30, 424, 1], [-10, 410], [-70, 430, 1]])), (c) => {
    c.verre("M-200 -100L1200 -100L1200 600L-200 600Z", TRONC, { plomb: 0, v: sens > 0 ? 0 : 1 });
    c.verre(lisse(p([[-90, -20, 1], [-16, -20, 1], [-22, 140], [-30, 260], [-14, 360], [-20, 440, 1], [-90, 440, 1]])), nuance(TRONC, -0.2), { plomb: 4, v: 0 });
    c.verre(lisse(p([[36, -20, 1], [24, 130], [16, 260], [30, 350], [70, 440, 1], [140, 440, 1], [140, -20, 1]])), nuance(TRONC, 0.25), { plomb: 4, v: 0 });
  }, { plomb: 7 });
  L.verre(lisse(p([[40, 150, 1], [90, 130], [130, 86], [138, 92, 1], [104, 146], [48, 186, 1]])), TRONC, { plomb: 5.5, v: 0 });
}

export function clairiere() {
  const d = vitrail({ w: 960, h: 540, lumiere: [480, 130, 1000], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 480, y: 128, r: 62, teintes: ["#B4ECE8", "#3E8FC6", "#2B3A9A"], arcs: [140, 280, 440], n: 16, soleil: LUNE });
  // les mers de la lune, qui font un croissant
  fond.verre(lisse([[506, 86, 1], [530, 110], [530, 148], [502, 176, 1], [514, 132]]), ["#F6EBC4", "#EED9A0", "#D9BC86"], { plomb: 3, v: 0 });
  for (const [x, y, r] of [[380, 54, 9], [588, 62, 8], [412, 200, 6], [600, 190, 7], [330, 130, 7], [650, 120, 7]]) fond.verre(etoile(x, y, r, { creux: 0.34 }), "soleil", { plomb: 2, v: 0 });
  nuee(fond, 590, 226, 74, 15, ["#FFFFFF", "#C9EFF0", "#86BEDC"], { bosses: 8, plomb: 3 });

  const loin = d.calque("lointain");
  chaine(loin, [[-20, 270], [140, 240], [300, 262], [420, 280], [560, 282], [680, 256], [820, 238], [980, 268]], [[200, 220], [420, 400], [600, 630], [760, 740]], [LOIN, nuance(LOIN, 0.18), nuance(LOIN, -0.12)]);
  for (const [x, y, h, k] of [[330, 340, 130, 0], [390, 338, 96, 0.2], [622, 342, 116, 0.1], [570, 338, 84, 0.25], [690, 346, 160, -0.05], [264, 350, 170, -0.08]]) sapin(loin, x, y, h, nuance(FEUILLE, k), { plomb: 4.5 });

  // ----- le cercle de pierres, une gravure qui luit sur chacune
  const m = d.calque("milieu");
  const sol = d.calque("sol");
  terrain(sol, [[-20, 384], [200, 366], [420, 346], [560, 346], [760, 364], [980, 382]], [PRE, nuance(PRE, 0.18), nuance(PRE, -0.1), nuance(PRE, -0.24)], { bas: [386, 432, 488] });
  const c = d.calque("fondation");
  // la dalle au centre du cercle, un vieux cadran
  c.verre(rond(480, 386, 128, 26), nuance(PIERRE, 0.1), { plomb: 5, v: 0 });
  c.verre(rond(480, 385, 96, 18), PIERRE, { plomb: 3.5, v: 0 });
  c.trait([0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [x1, y1] = polaire(0, 0, 1, a + 10); return `M${Math.round(480 + x1 * 98)} ${Math.round(385 + y1 * 18.4)}L${Math.round(480 + x1 * 124)} ${Math.round(386 + y1 * 25)}`; }).join(""), { l: 3 });
  const levee = (x, y, l, h, p) => {
    c.verre(lisse([[x - l / 2, y, 1], [x - l * 0.44, y - h * 0.8, 1], [x - l * 0.1 + p, y - h], [x + l * 0.4 + p, y - h * 0.86, 1], [x + l / 2, y, 1]]), PIERRE, { plomb: 5.5, v: 0 });
    c.verre(lisse([[x + l * 0.2, y, 1], [x + l * 0.16 + p * 0.6, y - h * 0.9, 1], [x + l * 0.4 + p, y - h * 0.86, 1], [x + l / 2, y, 1]]), nuance(PIERRE, -0.3), { plomb: 3.5, v: 0 });
  };
  levee(414, 362, 34, 84, 2);
  levee(480, 356, 36, 66, 0);
  levee(546, 362, 34, 88, -3);
  c.verre(poly([[394, 272], [566, 266], [568, 284], [396, 290]]), nuance(PIERRE, 0.15), { plomb: 5.5, v: 0 });
  levee(340, 386, 46, 116, 4);
  levee(626, 388, 46, 108, -4);
  // gravures
  const signes = [[410, 322], [478, 324], [540, 322], [334, 330], [618, 332]];
  lueurs(c, signes.map(([x, y]) => [x, y, 26]), "#D9FF9A", 0.95);
  for (const [x, y] of signes) c.verre(etoile(x, y, 9, { creux: 0.45 }), ["#FFFFE8", "#DDF99A", "#9ADB7C"], { plomb: 2.2, v: 0 });

  // ----- la lisière : deux géants, et qui veille derrière
  for (const [x, y, h, k] of [[196, 372, 230, -0.12], [776, 376, 236, -0.12], [270, 380, 150, 0], [716, 384, 150, 0]]) sapin(m, x, y, h, nuance(FEUILLE, k), { plomb: 5.5, etages: 4 });
  const a = d.calque("avant");
  geant(a, 50, 1);
  geant(a, 912, -1);
  for (const [x, y, rx, ry, k, t] of [[30, 30, 170, 74, -0.1, 0], [190, 12, 120, 54, 0.14, 20], [930, 30, 170, 78, -0.1, 10], [776, 8, 120, 52, 0.14, 30]]) a.verre(nuage(x, y, rx, ry, { bosses: 9, tour: t }), nuance(FEUILLE, k), { plomb: 6.5, v: 0 });
  // les yeux
  for (const [x, y, r] of [[196, 300, 6], [214, 299, 6], [752, 268, 5], [767, 268, 5], [236, 352, 4], [247, 352, 4]]) a.verre(rond(x, y, r, r * 1.2), "soleil", { plomb: 2.2, v: 0 });
  // champignons, herbes, rochers moussus
  for (const [x, y, s, v] of [[150, 452, 1, "corail"], [184, 462, 0.7, "corail"], [796, 456, 1.05, "amethyste"], [826, 466, 0.72, "amethyste"], [764, 466, 0.6, "amethyste"]]) {
    a.verre(lisse([[x - 7 * s, y - 24 * s, 1], [x + 7 * s, y - 24 * s, 1], [x + 10 * s, y, 1], [x - 10 * s, y, 1]]), "lin", { plomb: 3.5, v: 0 });
    a.verre(lisse([[x - 30 * s, y - 20 * s, 1], [x - 20 * s, y - 46 * s], [x + 20 * s, y - 46 * s], [x + 30 * s, y - 20 * s, 1], [x, y - 14 * s]]), v, { plomb: 4.5, v: 0 });
    a.verre(rond(x - 9 * s, y - 34 * s, 5 * s, 4 * s) + rond(x + 9 * s, y - 32 * s, 6 * s, 5 * s), "lin", { plomb: 0, v: 0 });
  }
  rocher(a, 56, 478, 56, 36, PIERRE, { forme: 2 });
  rocher(a, 912, 480, 50, 34, PIERRE, { forme: 5 });
  for (const [x, y, h] of [[112, 480, 40], [246, 452, 30], [712, 452, 32], [868, 484, 42]]) herbe(a, x, y, h, "emeraude", 5, 3);
  // lucioles
  const l = [[300, 250, 16], [372, 220, 14], [450, 236, 13], [520, 214, 15], [586, 250, 14], [664, 226, 16], [392, 420, 16], [560, 426, 15], [250, 410, 14], [700, 410, 15], [440, 180, 11], [640, 300, 12]];
  lueurs(a, l.map(([x, y, r]) => [x, y, r * 1.7]), "#FFFFB0", 1, "lc");
  a.peint(l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${Math.round(r * 0.24 * 10) / 10}" fill="#fff"/>`).join(""));
  return d.calques();
}
