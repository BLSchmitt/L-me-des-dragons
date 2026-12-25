// Le temple de la tempête, au bord de la falaise. Le ciel se déchire juste au-dessus : une trouée d'or dans la pluie.
// Dans le grand nuage de droite, l'éclair dessine une aile.
import { vitrail, ciel, nuage, dragon, eclair, foudre, colonne, lisse, poly, plaque, nuance, rocher, herbe, dents, rond, banniere, felures } from "../style.mjs";
import { terrain, chaine, pluie, lueurs } from "./etabli.mjs";

const NUEE = ["#E6EEF8", "#9FB4D2", "#5E77A6"];
const ORAGE = ["#B7C6E6", "#6F88BC", "#43568F"];
const MARBRE = ["#FFFFFF", "#DCE4F0", "#96A5C6"];
const DALLE = ["#D6E8EC", "#8FB2C2", "#52778F"];
const MER = ["#A9D8DA", "#4F92A6", "#2F6386"];
const ROC = ["#CBD9E2", "#8298B2", "#4F6288"];

export function temple_tempete() {
  const d = vitrail({ w: 960, h: 540, lumiere: [470, 120, 950], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 474, y: 128, r: 40, teintes: ["#FFEC9A", "#74A6BE", "#3C558F"], arcs: [110, 230, 380], n: 16 });
  // le dragon, en ombre dans le nuage
  dragon(fond, { x: 762, y: 120, sx: 0.5, s: 0.46, r: -10, couleur: nuance(NUEE, -0.1), aile: nuance(NUEE, 0.3), ventre: NUEE, plomb: 3.2 });
  for (const [x, y, rx, ry, c, t] of [[120, 34, 250, 70, ORAGE, 0], [336, 24, 170, 62, NUEE, 20], [860, 20, 230, 64, ORAGE, 10], [624, 18, 150, 60, NUEE, 30], [900, 190, 130, 44, NUEE, 0], [392, 196, 60, 16, NUEE, 12]]) fond.verre(nuage(x, y, rx, ry, { bosses: 9, tour: t }), c, { plomb: 5, v: 2 });
  foudre(fond, [eclair([590, 72], [556, 262], { l: 22, amp: 24, crans: 5 })], { couleur: "soleil" });
  // ----- la mer en contrebas, un phare qui tient bon
  const loin = d.calque("lointain");
  chaine(loin, [[-20, 268], [200, 262], [400, 270], [560, 262], [760, 272], [980, 260]], [], [MER]);
  for (const [x, y] of [[400, 292], [470, 306], [548, 290], [612, 308], [690, 294], [430, 326], [520, 330], [590, 332]]) loin.trait(`M${x - 18} ${y}Q${x - 6} ${y - 9} ${x + 4} ${y}Q${x + 14} ${y - 7} ${x + 22} ${y + 1}`, { l: 3 });
  loin.verre(lisse([[386, 278, 1], [406, 258], [438, 254], [464, 280, 1]]), ROC, { plomb: 4, v: 0 });
  loin.verre(poly([[414, 256], [418, 206], [432, 206], [436, 256]]), MARBRE, { plomb: 4, v: 0 });
  loin.verre(poly([[417, 226], [433, 226], [434, 238], [416, 238]]), "rubis", { plomb: 2.6, v: 0 });
  lueurs(loin, [[425, 197, 46]], "#FFF6B0", 1);
  loin.verre(plaque(425, 197, 18, 16, 3), "soleil", { plomb: 3, v: 0 });
  loin.verre(poly([[412, 190], [425, 176], [438, 190]]), "rubis", { plomb: 3, v: 0 });

  // ----- le temple, sur son éperon à gauche
  const m = d.calque("milieu");
  m.verre(lisse([[-20, 330, 1], [180, 322], [352, 330, 1], [372, 352], [356, 376], [380, 420, 1], [-20, 440, 1]]), ROC, { plomb: 6, v: 0 });
  m.verre(poly([[-20, 196], [330, 196], [330, 330], [-20, 330]]), nuance(ORAGE, -0.2), { plomb: 5, v: 0 });
  lueurs(m, [[166, 290, 130, 90]], "#FFE9A0", 0.7, "p");
  m.verre(lisse([[132, 330, 1], [132, 262], [166, 230], [200, 262], [200, 330, 1]]), ["#FFFBE0", "#FFE08A", "#F2A65A"], { plomb: 5, v: 0 });
  for (const x of [30, 98, 234, 302]) colonne(m, { x, y: 332, h: 134, l: 30, couleur: MARBRE, plomb: 5 });
  m.verre(plaque(166, 188, 372, 22, 4), nuance(MARBRE, -0.1), { plomb: 6, v: 0 });
  m.verre(poly([[-20, 178], [166, 92], [352, 178]]), MARBRE, { plomb: 6.5, v: 0 });
  m.verre(poly([[40, 168], [166, 110], [292, 168]]), nuance(ORAGE, 0.1), { plomb: 4.5, v: 0 });
  m.verre(dents(166, 148, 21, 10, 7) + rond(166, 148, 8), "laiton", { plomb: 4, v: 0, troue: true });
  for (const [y, l, k] of [[338, 380, 0.1], [352, 410, -0.08]]) m.verre(plaque(166, y, l, 15, 3), nuance(MARBRE, k), { plomb: 5, v: 0 });
  felures(m, [[[262, 178], [270, 190], [264, 202]], [[86, 134], [96, 146], [92, 160]]], { l: 2.4 });

  // ----- à droite, une colonne debout, une cassée, un étendard qui claque
  colonne(m, { x: 726, y: 380, h: 156, l: 42, couleur: MARBRE, cassee: true });
  colonne(m, { x: 880, y: 390, h: 250, l: 50, couleur: nuance(MARBRE, -0.05) });
  banniere(m, { bas: [806, 392], haut: [798, 196], l: 92, h: 66, sens: -1, couleur: "turquoise" });

  // ----- le parvis mouillé
  const sol = d.calque("sol");
  terrain(sol, [[-20, 384], [240, 372], [480, 360], [700, 368], [980, 386]], [DALLE, nuance(DALLE, 0.18), nuance(DALLE, -0.1), nuance(DALLE, -0.24)], { bas: [396, 438, 492] });
  sol.trait("M300 370L262 396M420 364L402 398M540 364L556 398M660 368L696 396M260 394L200 434M384 398L352 438M500 400L500 440M624 398L654 442M760 392L816 434M320 438L270 494M470 440L460 496M620 442L650 498M790 434L850 490M400 494L380 540M580 498L600 540", { l: 3 });
  for (const [x, y, l] of [[452, 418, 60], [610, 470, 74], [330, 466, 50]]) sol.verre(lisse([[x - l, y], [x - l * 0.3, y - 9], [x + l * 0.6, y - 7], [x + l, y + 2], [x + l * 0.2, y + 10], [x - l * 0.6, y + 8]]), ["#FFFBE0", "#CFEBE8", "#8CC0D2"], { plomb: 3, v: 0 });

  const a = d.calque("avant");
  rocher(a, 60, 458, 84, 54, ROC, { forme: 1 });
  rocher(a, 914, 456, 74, 50, ROC, { forme: 3 });
  rocher(a, 786, 460, 38, 26, MARBRE, { forme: 2 });
  // la girouette du parvis, qui ne sait plus où donner de la tête
  a.verre(poly([[246, 474], [250, 372], [258, 372], [262, 474]]), "acier", { plomb: 4.5, v: 1 });
  a.verre(poly([[200, 366], [226, 352], [226, 360], [288, 360], [282, 346], [312, 346], [300, 366], [312, 386], [282, 386], [288, 372], [226, 372], [226, 380]]), "laiton", { plomb: 4.5, v: 0 });
  a.verre(dents(254, 366, 13, 8, 5), "cuivre", { plomb: 4, v: 0 });
  a.verre(plaque(254, 474, 46, 14, 4), nuance(MARBRE, -0.1), { plomb: 5, v: 0 });
  for (const [x, y, h] of [[140, 470, 36], [846, 474, 38]]) herbe(a, x, y, h, "emeraude", 5, 3);
  pluie(a, 90, { y1: 470, pente: 0.4, op: 0.5 });
  return d.calques();
}
