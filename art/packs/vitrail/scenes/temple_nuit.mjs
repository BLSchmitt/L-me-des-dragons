// Le temple de la nuit : une nef couleur de ciel, une rosace d'or qui fait le clair de lune, et des étoiles sous la voûte.
// Dans la rosace, si l'on regarde bien, un dragon dort en rond autour de la lune.
import { vitrail, ciel, lisse, poly, plaque, nuance, dents, rond, etoile, secteur, goutte, pose, polaire } from "../style.mjs";
import { terrain, lueurs } from "./etabli.mjs";

const MUR = ["#A9A6EE", "#6A66C8", "#403C92"];
const PIERRE = ["#DDD4FA", "#9A8EDA", "#5C52A6"];
const OR = ["#FFF7C8", "#FFD166", "#DE9438"];
const DALLE = ["#C9C4F6", "#8480D2", "#4F4A9C"];
const LUNE = ["#FFFFFF", "#FFF9DC", "#F9E2A2"];

export function temple_nuit() {
  const d = vitrail({ w: 960, h: 540, lumiere: [480, 160, 950], entier: true });
  const fond = d.calque("fond");
  // la nef : des rayons de pierre bleue autour de la rosace
  ciel(fond, { x: 480, y: 158, r: 60, teintes: ["#D9CCFF", "#6F7BE0", "#38349A"], arcs: [150, 270, 410], n: 20, soleil: null });

  // ----- la rosace
  const r = d.calque("lointain");
  lueurs(r, [[480, 158, 250]], "#FFE9A6", 0.75);
  r.verre(dents(480, 158, 124, 24, 9), OR, { plomb: 6, v: 0 });
  r.cercle(480, 158, 112, "nuit", { plomb: 4.5, v: 0 });
  for (let i = 0; i < 12; i += 1) {
    const a = i * 30;
    r.verre(secteur(480, 158, 64, 106, a + 2, a + 28), i % 3 === 0 ? "azur" : i % 3 === 1 ? "amethyste" : "rose", { plomb: 3.5, v: 0 });
    r.verre(etoile(...polaire(480, 158, 85, a + 15), 9, { creux: 0.42 }), "soleil", { plomb: 2.2, v: 0 });
  }
  r.cercle(480, 158, 58, "nuit", { plomb: 5, v: 0 });
  // le dragon lové : un anneau qui s'affine, et sa tête posée sur sa queue
  r.verre(lisse([[446, 122, 1], [470, 106], [506, 110], [530, 138], [532, 172], [512, 202], [476, 210], [444, 194], [428, 164], [434, 140, 1], [446, 160], [458, 182], [482, 192], [504, 182], [514, 160], [508, 138], [488, 126], [468, 130, 1]]), "turquoise", { plomb: 4, v: 0 });
  r.verre(lisse([[462, 134], [446, 144], [426, 146], [420, 136], [432, 126], [440, 112, 1], [450, 118], [466, 116]]), "turquoise", { plomb: 4, v: 0 });
  r.trait("M438 134Q444 138 450 133M516 128L526 118M530 156L542 154M522 186L534 192M492 204L496 216", { l: 3 });
  r.cercle(482, 160, 23, LUNE, { plomb: 4, v: 0 });

  // ----- les arcs de la nef
  const m = d.calque("milieu");
  const arche = (x, l, h, y, k, plomb) => {
    // une travée : le mur, l'ogive ouverte sur les étoiles, une statue ou une vasque
    m.verre(lisse([[x - l / 2, y, 1], [x - l / 2, h + 60, 1], [x - l * 0.3, h + 14], [x, h - 10, 1], [x + l * 0.3, h + 14], [x + l / 2, h + 60, 1], [x + l / 2, y, 1]]), nuance("nuit", k), { plomb, v: 0 });
  };
  m.verre(poly([[-20, -20], [330, -20], [352, 60], [352, 372], [-20, 410]]), MUR, { plomb: 6, v: 0 });
  m.verre(poly([[980, -20], [630, -20], [608, 60], [608, 372], [980, 410]]), MUR, { plomb: 6, v: 1 });
  arche(300, 58, 120, 372, 0.2, 5);
  arche(660, 58, 120, 372, 0.2, 5);
  arche(188, 104, 70, 384, 0.1, 6);
  arche(772, 104, 70, 384, 0.1, 6);
  for (const [x, y, t] of [[166, 150, 8], [206, 122, 7], [292, 168, 6], [310, 200, 5], [750, 136, 7], [792, 160, 8], [650, 190, 6], [668, 160, 5], [180, 220, 5], [784, 230, 5]]) m.verre(etoile(x, y, t, { creux: 0.36 }), "soleil", { plomb: 2, v: 0 });
  // les gardiennes voilées, une étoile entre les mains
  for (const [x, y, s, k] of [[188, 384, 1, 1], [772, 384, 1, -1], [300, 372, 0.6, 1], [660, 372, 0.6, -1]]) {
    const p = (c) => pose(c, { x, y, s, miroir: k < 0 });
    m.verre(p(poly([[-40, 0], [-34, -24], [34, -24], [40, 0]])), PIERRE, { plomb: 5 * s + 1, v: 0 });
    m.verre(p(lisse([[-26, -24, 1], [-30, -90], [-22, -140], [0, -166], [22, -140], [30, -90], [28, -24, 1]])), nuance(PIERRE, 0.3), { plomb: 5 * s + 1, v: 0 });
    m.verre(p(lisse([[8, -160, 1], [22, -140], [30, -90], [28, -24, 1], [10, -24, 1], [14, -90]])), nuance(PIERRE, -0.12), { plomb: 3, v: 0 });
    m.verre(p(lisse([[-14, -138, 1], [0, -150], [12, -138, 1], [10, -118], [0, -108], [-10, -118]])), "nuit", { plomb: 3, v: 0 });
    lueurs(m, [[x - 6 * s * k, y - 76 * s, 40 * s]], "#FFF3B0", 1, `g${x}`);
    m.verre(etoile(x - 6 * s * k, y - 76 * s, 15 * s, { creux: 0.45 }), OR, { plomb: 3, v: 0 });
  }
  // les colonnes, de la plus loin à la plus près
  const fut = (x, y, h, l, plomb) => {
    m.verre(poly([[x - l / 2, y], [x - l / 2, h], [x + l / 2, h], [x + l / 2, y]]), PIERRE, { plomb, v: 0 });
    m.verre(poly([[x + l * 0.12, y], [x + l * 0.12, h], [x + l / 2, h], [x + l / 2, y]]), nuance(PIERRE, -0.22), { plomb: plomb * 0.6, v: 0 });
    m.verre(plaque(x, y - l * 0.14, l * 1.5, l * 0.34, 4), OR, { plomb: plomb * 0.8, v: 0 });
    m.verre(plaque(x, h, l * 1.6, l * 0.36, 4), OR, { plomb: plomb * 0.8, v: 0 });
  };
  fut(346, 374, 74, 26, 5);
  fut(614, 374, 74, 26, 5);
  fut(250, 388, 44, 38, 6);
  fut(710, 388, 44, 38, 6);

  // ----- le dallage, et le clair de lune qui traverse
  const sol = d.calque("sol");
  terrain(sol, [[-20, 404], [240, 384], [480, 366], [720, 384], [980, 404]], [DALLE, nuance(DALLE, 0.16), nuance(DALLE, -0.1), nuance(DALLE, -0.24)], { bas: [396, 434, 486] });
  sol.trait("M360 376L322 398M440 370L426 396M520 370L534 396M600 376L638 398M250 396L186 432M370 398L334 434M480 398L480 434M590 398L626 434M710 396L774 432M280 434L212 486M410 434L386 486M550 434L574 486M680 434L748 486M480 488L480 540M330 488L290 540M630 488L670 540", { l: 3 });
  sol.verre(rond(480, 420, 112, 30) + rond(480, 420, 92, 23), OR, { plomb: 4, v: 0, troue: true, op: 0.92 });
  sol.verre(rond(480, 420, 88, 21), ["#FFFDF0", "#DCD2FF", "#A79DEB"], { plomb: 3, v: 0 });
  sol.verre("M506 405C470 398 428 408 428 420C428 432 470 442 506 435C478 432 462 427 462 420C462 413 478 408 506 405Z", OR, { plomb: 3, v: 0 });

  // ----- premier plan : deux grosses colonnes, des cierges
  const a = d.calque("avant");
  for (const [x, k] of [[70, 0], [890, 1]]) {
    a.verre(poly([[x - 46, 440], [x - 40, -20], [x + 40, -20], [x + 46, 440]]), PIERRE, { plomb: 7, v: 0 });
    a.verre(poly([[x + (k ? -46 : 12), 440], [x + (k ? -40 : 12), -20], [x + (k ? -14 : 40), -20], [x + (k ? -14 : 46), 440]]), nuance(PIERRE, k ? 0.25 : -0.2), { plomb: 4, v: 0 });
    for (const [y, h] of [[430, 34], [396, 14], [60, 16]]) a.verre(plaque(x, y, 118 - h * 0.3, h, 5), h === 34 ? nuance(PIERRE, 0.15) : OR, { plomb: 5.5, v: 0 });
  }
  const cierges = [[152, 462, 46], [176, 470, 32], [130, 472, 28], [806, 462, 44], [784, 470, 30], [830, 472, 34]];
  lueurs(a, cierges.map(([x, y, h]) => [x, y - h - 12, 34]), "#FFE9A0", 0.9);
  for (const [x, y, h] of cierges) {
    a.verre(plaque(x, y - h / 2, 15, h, 3), "lin", { plomb: 4, v: 0 });
    a.verre(goutte(x, y - h - 13, 24), OR, { plomb: 3, v: 0 });
  }
  return d.calques();
}
