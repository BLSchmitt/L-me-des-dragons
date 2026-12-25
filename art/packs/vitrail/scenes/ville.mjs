// La ville au crépuscule : les lampes s'allument, la grande horloge sonne, un dirigeable rentre. Sur un toit, une girouette
// en forme de dragon ; ce n'est peut-être pas une girouette.
import { vitrail, ciel, nuee, dragon, lisse, poly, plaque, nuance, dents, rond, pose, rivets, etoile, meche } from "../style.mjs";
import { terrain, chaine, fenetre, croisees, lueurs } from "./etabli.mjs";

const PIERRE = ["#FFDCC4", "#D99C9A", "#8E648E"];
const CREPI = ["#FFE3B4", "#EDB088", "#AC6C78"];
const ROSE = ["#FFCFD0", "#E08E9E", "#99597F"];
const TOIT = ["#A9A2EC", "#6A60BC", "#40397F"];
const TOIT2 = ["#8FC3E8", "#4C84BE", "#2F4F8C"];
const LOIN = ["#E6BFEA", "#B383C8", "#7C5AA6"];
const PAVE = ["#F2CBD8", "#BC92BC", "#80649E"];

/** Une maison à pignon : x = milieu, y = sol. */
function maison(L, x, y, l, h, mur, toit, { pointe = l * 0.62, plomb = 6 } = {}) {
  const [g, dr] = [x - l / 2, x + l / 2];
  L.verre(poly([[g, y], [g, y - h], [x, y - h - pointe], [dr, y - h], [dr, y]]), mur, { plomb, v: 0 });
  L.verre(poly([[x, y - h - pointe - 14], [dr + 14, y - h + 6], [dr + 4, y - h + 16], [x, y - h - pointe + 8], [g - 4, y - h + 16], [g - 14, y - h + 6]]), toit, { plomb, v: 0 });
}

export function ville() {
  const d = vitrail({ w: 960, h: 540, lumiere: [470, 230, 900], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 470, y: 270, r: 30, teintes: ["#FFE3A2", "#F79AA6", "#6C5AC4"], arcs: [130, 260, 420], n: 16, soleil: null });
  for (const [x, y, r] of [[420, 54, 8], [360, 110, 6], [610, 60, 7], [290, 40, 7], [690, 110, 6], [586, 128, 5]]) fond.verre(etoile(x, y, r, { creux: 0.34 }), "soleil", { plomb: 2, v: 0 });
  nuee(fond, 690, 142, 78, 17, ["#FFE6D8", "#F7B0B4", "#B684C6"], { bosses: 8, plomb: 3.5 });

  // ----- le dirigeable qui rentre
  const loin = d.calque("lointain");
  loin.verre(lisse([[352, 116], [372, 92], [414, 84], [452, 94], [470, 114], [450, 134], [410, 142], [372, 136]]), "ambre", { plomb: 5, v: 0 });
  loin.trait("M392 87Q378 114 394 140M430 88Q442 114 430 139", { l: 3 });
  loin.verre(poly([[352, 116], [334, 96], [330, 116], [334, 136]]), "rubis", { plomb: 4, v: 0 });
  loin.verre(poly([[394, 148], [436, 148], [430, 164], [400, 164]]), "bois", { plomb: 4, v: 0 });
  loin.trait("M400 141L400 148M430 140L430 148", { l: 2.6 });
  // les toits au loin
  chaine(loin, [[-20, 270], [150, 262], [170, 236], [190, 262], [300, 258], [320, 222], [340, 256], [392, 254], [392, 226], [410, 206], [428, 226], [428, 262], [470, 258], [486, 236], [502, 258], [604, 262], [618, 226], [634, 262], [700, 256], [980, 262]], [[260, 260], [430, 430], [560, 560], [650, 650]], [LOIN, nuance(LOIN, 0.16), nuance(LOIN, -0.1)], { anguleux: true, plomb: 4.5 });

  // ----- la tour de l'horloge
  const t = d.calque("fondation");
  t.verre(poly([[506, 372], [510, 150], [594, 150], [598, 372]]), PIERRE, { plomb: 6.5, v: 0 });
  t.verre(poly([[570, 372], [570, 150], [594, 150], [598, 372]]), nuance(PIERRE, -0.22), { plomb: 4, v: 0 });
  t.verre(plaque(552, 238, 108, 14, 3), nuance(PIERRE, 0.2), { plomb: 5, v: 0 });
  t.verre(lisse([[552, 18, 1], [566, 62], [612, 112, 1], [492, 112, 1], [538, 62]]), TOIT, { plomb: 6.5, v: 0 });
  t.verre(poly([[498, 112], [606, 112], [600, 132], [504, 132]]), "laiton", { plomb: 5, v: 0 });
  lueurs(t, [[552, 186, 74]], "#FFF3B0", 0.85, "h");
  t.verre(dents(552, 186, 44, 16, 9), "laiton", { plomb: 5, v: 0 });
  t.cercle(552, 186, 33, ["#FFFFFF", "#FFF6CE", "#FFDE8C"], { plomb: 4, v: 0 });
  t.trait("M552 160L552 165M552 207L552 212M526 186L531 186M573 186L578 186", { l: 4 });
  t.verre(pose("M-3.4 4L-4 -12L0 -19L4 -12L3.4 4Z", { x: 552, y: 186, r: -58 }), "nuit", { plomb: 1.5, v: 0 });
  t.verre(pose("M-2.6 4L-3 -20L0 -27L3 -20L2.6 4Z", { x: 552, y: 186, r: 28 }), "nuit", { plomb: 1.5, v: 0 });
  fenetre(t, 536, 276, 20, 34);
  fenetre(t, 536, 328, 20, 34);
  t.verre(poly([[549, 18], [555, 18], [554, -2], [550, -2]]), "laiton", { plomb: 3, v: 0 });

  // ----- les maisons, à gauche puis à droite
  const m = d.calque("milieu");
  maison(m, 404, 372, 92, 78, ROSE, TOIT2, { plomb: 5.5 });
  maison(m, 660, 376, 96, 92, CREPI, TOIT2, { plomb: 5.5 });
  maison(m, 296, 384, 128, 150, CREPI, TOIT);
  maison(m, 780, 388, 144, 156, ROSE, TOIT);
  m.verre(poly([[-20, 400], [-20, 96], [196, 104], [214, 138], [214, 400]]), PIERRE, { plomb: 7, v: 0 });
  m.verre(poly([[-20, 46], [180, 58], [234, 138], [-20, 128]]), TOIT, { plomb: 7, v: 0 });
  m.verre(poly([[980, 400], [980, 82], [870, 92], [858, 130], [858, 400]]), CREPI, { plomb: 7, v: 1 });
  m.verre(poly([[980, 28], [886, 42], [836, 130], [980, 118]]), TOIT2, { plomb: 7, v: 0 });
  // colombages
  m.trait("M238 300L354 300M238 260L296 220L354 260M716 300L844 300M716 252L780 204L844 252M-20 250L212 250M-20 180L212 184M860 240L980 240", { l: 5 });
  // cheminées et leur fumée
  for (const [x, y, h] of [[258, 152, 46], [818, 138, 46], [120, 30, 40]]) {
    m.verre(poly([[x - 11, y + h], [x - 11, y], [x + 11, y], [x + 11, y + h]]), "corail", { plomb: 4.5, v: 0 });
    m.verre(plaque(x, y, 30, 10, 3), nuance("corail", 0.2), { plomb: 4, v: 0 });
  }
  // le dragon girouette
  dragon(m, { x: 790, y: 96, s: 0.17, couleur: "laiton", aile: "cuivre", ventre: "soleil", plomb: 2.6 });
  // les fenêtres
  const f = [[268, 336, 26, 40], [324, 336, 26, 40], [296, 276, 24, 34], [388, 336, 20, 32], [422, 336, 20, 32], [642, 336, 22, 34], [680, 336, 22, 34], [748, 340, 28, 42], [810, 340, 28, 42], [780, 270, 26, 36], [40, 214, 40, 46], [118, 214, 40, 46], [40, 316, 42, 54], [900, 190, 36, 50], [930, 320, 44, 60]];
  lueurs(m, f.map(([x, y, w]) => [x, y, w * 1.7]), "#FFF0A0", 0.75);
  for (const [x, y, w, h] of f) fenetre(m, x, y, w, h);
  croisees(m, f);
  // l'enseigne de l'horloger
  m.verre(poly([[214, 226], [262, 222], [262, 230], [214, 234]]), "bois", { plomb: 4, v: 0 });
  m.verre(dents(246, 256, 20, 9, 6) + rond(246, 256, 7), "laiton", { plomb: 4, v: 0, troue: true });

  // ----- la place
  const sol = d.calque("sol");
  terrain(sol, [[-20, 392], [240, 378], [480, 366], [700, 372], [980, 392]], [PAVE, nuance(PAVE, 0.14), nuance(PAVE, -0.1), nuance(PAVE, -0.24)], { bas: [396, 432, 484] });
  sol.trait("M120 384L60 400M300 376L272 394M420 370L410 396M540 368L552 396M660 372L690 398M840 382L890 398M200 392L156 424M350 390L326 422M476 394L472 428M610 396L632 430M760 390L806 424M260 420L212 476M424 424L408 480M560 432L576 486M720 430L764 478M340 484L306 540M500 488L500 540M668 488L704 540", { l: 3.2 });

  // ----- premier plan : un réverbère, une fontaine, des caisses
  const a = d.calque("avant");
  for (const [x, y, h] of [[172, 456, 210], [736, 444, 190]]) {
    lueurs(a, [[x, y - h - 8, 62]], "#FFF3B0", 0.9, `r${x}`);
    a.verre(poly([[x - 5, y], [x - 4, y - h + 16], [x + 4, y - h + 16], [x + 5, y]]), "acier", { plomb: 4.5, v: 1 });
    a.verre(plaque(x, y - 6, 30, 14, 4), "acier", { plomb: 4.5, v: 0 });
    a.verre(poly([[x - 13, y - h - 24], [x + 13, y - h - 24], [x + 9, y - h + 14], [x - 9, y - h + 14]]), "soleil", { plomb: 4.5, v: 0 });
    a.verre(poly([[x - 19, y - h - 22], [x, y - h - 42], [x + 19, y - h - 22]]), "acier", { plomb: 4.5, v: 0 });
  }
  for (const [x, y, s] of [[60, 470, 62], [112, 476, 46], [890, 470, 66]]) {
    a.verre(poly([[x - s / 2, y - s * 0.8], [x + s / 2, y - s * 0.8], [x + s / 2, y], [x - s / 2, y]]), "bois", { plomb: 5.5, v: 0 });
    a.trait(`M${x - s / 2} ${y - s * 0.56}L${x + s / 2} ${y - s * 0.56}M${x - s / 2} ${y - s * 0.24}L${x + s / 2} ${y - s * 0.24}`, { l: 3 });
  }
  for (const [dx, h, c] of [[-14, 30, "feuille"], [0, 38, "emeraude"], [14, 30, "feuille"]]) a.verre(meche([890 + dx, 418], [890 + dx * 1.8, 418 - h * 0.6], [890 + dx * 2, 418 - h], 16, 1.3), c, { plomb: 3.5, v: 0 });
  rivets(a, [[36, 428], [84, 428]], { r: 4 });
  return d.calques();
}
