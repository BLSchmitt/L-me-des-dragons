// Les montagnes après l'averse : un arc-en-ciel d'argent, un moulin, et un sommet qui ressemble beaucoup à un dragon endormi.
// Il respire peut-être ; il a en tout cas de la neige sur le nez.
import { vitrail, ciel, nuee, nuage, oiseaux, lisse, poly, nuance, rocher, herbe, secteur, meche, pose, plaque, etoile, dents } from "../style.mjs";
import { terrain, chaine, sapin, pluie, lueurs, fenetre } from "./etabli.mjs";

const LOIN = ["#E4F1FF", "#A9C8EE", "#7294CE"];
const ROC = ["#D6E2FA", "#8FA5D8", "#5A6BAA"];
const NEIGE = ["#FFFFFF", "#EDF6FF", "#BCD2F0"];
const PRE = ["#E6F7B8", "#9BD48A", "#55A184"];
const SAPIN = ["#8AD6BC", "#3C9A90", "#276480"];

/** Un pic : flanc clair, flanc d'ombre, calotte de neige en dents. */
function pic(L, x, y, l, h, k = 0, plomb = 5) {
  const t = [x, y - h];
  L.verre(poly([[x - l * 0.56, y], t, [x + l * 0.5, y]]), nuance(ROC, k), { plomb, v: 0 });
  L.verre(poly([t, [x + l * 0.5, y], [x + l * 0.08, y], [x + l * 0.12, y - h * 0.4], [x - l * 0.02, y - h * 0.62]]), nuance(ROC, k - 0.24), { plomb: plomb * 0.6, v: 0 });
  L.verre(poly([t, [x + l * 0.2, y - h * 0.6], [x + l * 0.1, y - h * 0.56], [x + l * 0.05, y - h * 0.66], [x - l * 0.03, y - h * 0.52], [x - l * 0.1, y - h * 0.64], [x - l * 0.21, y - h * 0.625]]), NEIGE, { plomb: plomb * 0.8, v: 0 });
}

export function montagnes() {
  const d = vitrail({ w: 960, h: 540, lumiere: [400, 120, 1000], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 400, y: 104, r: 38, teintes: ["#FFF8CC", "#84C4F0", "#5B84CC"], arcs: [130, 280, 450], n: 16 });
  // l'arc-en-ciel
  const arc = [["rubis", 330], ["ambre", 314], ["soleil", 298], ["feuille", 282], ["azur", 266], ["amethyste", 250]];
  for (const [c, r] of arc) fond.verre(secteur(560, 372, r - 16, r, -90, 84), nuance(c, 0.42), { plomb: 3, v: 0, op: 0.82 });
  nuee(fond, 206, 70, 110, 28, ["#FFFFFF", "#D4E4F6", "#97B2DC"], { bosses: 9, plomb: 3.5 });
  nuee(fond, 760, 60, 130, 32, ["#FFFFFF", "#D4E4F6", "#97B2DC"], { bosses: 9, tour: 14, plomb: 3.5 });
  oiseaux(fond, [[476, 76, 30], [508, 62, 24]]);

  // ----- le dragon-montagne : l'échine au fond, l'aile repliée, la tête posée devant
  const loin = d.calque("lointain");
  pic(loin, 226, 330, 250, 190, 0.3, 4);
  pic(loin, 820, 330, 280, 200, 0.3, 4);
  // le dos et ses crêtes
  loin.verre(lisse([[440, 344, 1], [470, 268], [500, 224, 1], [512, 196, 1], [530, 206], [544, 170, 1], [566, 184], [586, 152, 1], [604, 180], [630, 164, 1], [640, 198], [668, 196, 1], [674, 232], [702, 244, 1], [716, 282], [752, 306, 1], [790, 344, 1]]), nuance(ROC, 0.1), { plomb: 5.5, v: 0 });
  loin.verre(lisse([[500, 224, 1], [512, 196, 1], [530, 206], [544, 170, 1], [566, 184], [586, 152, 1], [604, 180], [630, 164, 1], [640, 198], [668, 196, 1], [670, 216, 1], [650, 214], [636, 234, 1], [616, 208], [596, 226, 1], [576, 206], [552, 232, 1], [534, 220], [512, 242, 1]]), NEIGE, { plomb: 4, v: 0 });
  // l'aile repliée : trois doigts et leurs voiles
  loin.verre(lisse([[534, 344, 1], [548, 288], [588, 244, 1], [640, 262], [688, 300], [714, 344, 1]]), nuance(ROC, -0.2), { plomb: 5, v: 0 });
  loin.trait("M588 244Q596 300 582 344M588 244Q640 290 630 344M588 244Q672 286 674 344", { l: 3.5 });
  loin.verre(poly([[580, 252], [588, 226], [598, 252]]), NEIGE, { plomb: 3.5, v: 0 });
  // la tête : deux cornes, une paupière close, un long museau sur l'herbe
  for (const [x, y, k] of [[446, 262, 0], [480, 270, -0.1]]) loin.verre(meche([x, y + 14], [x + 14, y - 22], [x + 44, y - 40], 24, 1.1), nuance(NEIGE, k), { plomb: 4, v: 0 });
  loin.verre(lisse([[352, 344, 1], [346, 318], [362, 298], [390, 292], [410, 266], [444, 254], [486, 268], [508, 300], [516, 344, 1]]), nuance(ROC, 0.24), { plomb: 5.5, v: 0 });
  loin.verre(lisse([[352, 344, 1], [350, 330], [390, 326], [440, 332], [476, 316], [508, 300, 1], [516, 344, 1]]), nuance(ROC, -0.06), { plomb: 3.5, v: 0 });
  loin.verre(lisse([[346, 316, 1], [362, 298], [390, 292], [410, 266], [430, 258, 1], [432, 272], [418, 280, 1], [408, 298], [394, 302, 1], [380, 306], [366, 316, 1]]), NEIGE, { plomb: 3.5, v: 0 });
  loin.trait("M420 298Q438 314 460 300M424 304L418 310M438 309L436 316M452 306L455 313", { l: 4.5 });
  loin.trait("M362 320L370 322", { l: 5 });
  // il respire
  for (const [x, y, rx, ry] of [[326, 306, 22, 11], [300, 288, 15, 8]]) loin.verre(nuage(x, y, rx, ry, { bosses: 6, tour: x }), NEIGE, { plomb: 3, v: 0 });

  // ----- collines et sapins
  const m = d.calque("milieu");
  pic(m, 90, 390, 330, 250, 0, 6);
  pic(m, 900, 390, 330, 270, -0.04, 6);
  chaine(m, [[-20, 346], [150, 330], [330, 344], [480, 336], [640, 346], [800, 326], [980, 344]], [[220, 190], [420, 440], [600, 580], [760, 800]], [nuance(PRE, -0.16), nuance(PRE, 0), nuance(PRE, -0.28)], { bas: 430 });
  for (const [x, y, h, k] of [[250, 366, 120, 0], [292, 372, 90, 0.16], [204, 376, 150, -0.1], [664, 366, 96, 0.16], [706, 372, 140, -0.05]]) sapin(m, x, y, h, nuance(SAPIN, k), { plomb: 5 });

  // ----- le moulin à vent, sur son mamelon
  m.verre(lisse([[760, 390, 1], [778, 256], [830, 256], [852, 390, 1]]), "lin", { plomb: 6, v: 0 });
  m.verre(lisse([[814, 256, 1], [826, 320], [834, 390, 1], [852, 390, 1], [830, 256, 1]]), nuance("lin", -0.25), { plomb: 3.5, v: 0 });
  m.verre(lisse([[768, 260, 1], [804, 206], [842, 260, 1]]), "azur", { plomb: 5.5, v: 0 });
  for (let i = 0; i < 4; i += 1) {
    m.verre(pose(poly([[-3, 0], [3, 0], [3, -92], [-3, -92]]), { x: 802, y: 262, r: 24 + i * 90 }), "bois", { plomb: 3, v: 0 });
    m.verre(pose(poly([[3, -22], [25, -26], [25, -90], [3, -90]]), { x: 802, y: 262, r: 24 + i * 90 }), i % 2 ? "corail" : "lin", { plomb: 4, v: 0 });
    m.trait(pose("M3 -44L25 -46M3 -66L25 -68", { x: 802, y: 262, r: 24 + i * 90 }), { l: 2.4 });
  }
  m.verre(dents(802, 262, 16, 9, 5), "laiton", { plomb: 4, v: 0 });
  lueurs(m, [[804, 340, 40]], "#FFF0A0", 0.8);
  fenetre(m, 804, 340, 20, 30);

  // ----- l'alpage
  const sol = d.calque("sol");
  terrain(sol, [[-20, 390], [220, 376], [480, 364], [720, 374], [980, 386]], [PRE, nuance(PRE, 0.18), nuance(PRE, -0.12), nuance(PRE, -0.26)]);
  sol.verre("M470 366Q440 388 486 408Q548 436 470 470Q400 500 384 560L596 560Q590 506 636 470Q672 434 560 404Q510 386 512 366Z", ["#FFF6DC", "#E6D6C0", "#B9A6B4"], { plomb: 5, v: 2 });
  for (const [x, y, l] of [[508, 424, 34], [470, 486, 40]]) sol.verre(lisse([[x - l, y], [x - l * 0.2, y - 6], [x + l, y], [x, y + 7]]), ["#FFFFFF", "#CDE8F8", "#8DB8E4"], { plomb: 3, v: 0 });

  // ----- le cairn, les fleurs, la dernière pluie
  const a = d.calque("avant");
  for (const [x, y, l, h] of [[180, 462, 86, 30], [176, 438, 64, 24], [184, 418, 46, 20], [179, 401, 28, 16]]) a.verre(plaque(x, y, l, h, 10), nuance(ROC, (460 - y) / 200), { plomb: 5, v: 0 });
  rocher(a, 60, 460, 72, 48, ROC, { forme: 1 });
  rocher(a, 906, 462, 66, 46, ROC, { forme: 4 });
  for (const [x, y, h] of [[128, 480, 38], [250, 478, 32], [760, 470, 34], [836, 484, 40]]) herbe(a, x, y, h, "emeraude", 5, 3);
  for (const [x, y, c] of [[270, 444, "rose"], [300, 464, "soleil"], [726, 440, "rose"], [698, 462, "amethyste"], [790, 446, "soleil"], [232, 462, "amethyste"]]) {
    a.verre(meche([x, y + 22], [x + 2, y + 10], [x, y], 5), "feuille", { plomb: 2.6, v: 0 });
    a.verre(etoile(x, y - 2, 10, { branches: 5, creux: 0.55 }), c, { plomb: 3, v: 0 });
    a.cercle(x, y - 2, 3, "soleil", { plomb: 1.6, v: 0 });
  }
  pluie(a, 46, { x0: 0, x1: 330, y1: 330, pente: 0.24, op: 0.55 });
  pluie(a, 26, { x0: 620, x1: 960, y1: 260, pente: 0.24, op: 0.45, graine: 11 });
  return d.calques();
}
