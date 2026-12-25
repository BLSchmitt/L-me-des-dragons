// Les soudards : trois épées à louer, un seul employeur, louche. Sa livrée est mi-moutarde, mi-prune, et il
// n'avait plus de tissu pour les manches. Une pièce par botte, et on ne discute pas.
import { vitrail, lisse, nuance, poly, plaque, ombreSol, ruban, epee, meche, dents } from "../style.mjs";
import { minois } from "../bataillon.mjs";
import { ici, taille, botte, membre, griffes } from "./etabli.mjs";

const MOUTARDE = ["#FFEFA8", "#E5B23C", "#AE7422"];
const PRUNE = ["#C9A8E8", "#84559F", "#553073"];
const FER = ["#EAF2FC", "#9DB2CE", "#62799D"];
const dense = (c) => nuance(c, -0.2);

/** Tunique mi-partie : une couleur de chaque côté du plomb, un rapiéçage, une ceinture. */
function livree(L, contour, x, { inverse = false, plomb = 7 } = {}) {
  const [g, dr] = inverse ? [PRUNE, MOUTARDE] : [MOUTARDE, PRUNE];
  return taille(L, contour, g, [[poly([[x, -20], [x - 8, 660], [660, 660], [660, -20]]), dr, { v: 1 }]], { plomb, pli: 5 });
}

export function soudards() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 80, 620], entier: true });
  ombreSol(d.calque("cape"), 330, 598, 316, 30);

  // ----- Le grand, derrière à droite : un œil de moins, une hallebarde de trop
  const a = d.calque("corps");
  membre(a, [[486, 420], [478, 500], [474, 560]], [62, 48, 40], PRUNE);
  membre(a, [[540, 420], [552, 500], [548, 560]], [62, 48, 40], dense(MOUTARDE), { v: 1 });
  botte(a, 478, 600, 74, "cuir", { l: 44, revers: nuance("cuir", 0.3) });
  botte(a, 552, 600, 74, dense("cuir"), { l: 44, revers: "cuir" });
  livree(a, lisse([[452, 280], [480, 232], [548, 226], [584, 280], [574, 370], [590, 466, 1], [556, 452, 1], [530, 478, 1], [500, 454, 1], [464, 474, 1], [464, 380]]), 516, { inverse: true });
  a.verre(ruban([460, 384], [520, 398], [580, 380], 18), "cuir", { plomb: 5, v: 0 });
  a.verre(plaque(552, 420, 34, 32, 3), nuance("lin", -0.1), { plomb: 3.5, v: 0 });
  // hallebarde
  a.verre(ruban([600, 600], [592, 340], [580, 96], 15, 14), "bois", { plomb: 6, v: 3 });
  a.verre(poly([[576, 2], [590, 58], [588, 106], [570, 106], [566, 58]]), nuance(FER, 0.3), { plomb: 5.5, v: 0 });
  a.verre(poly([[572, 70], [544, 84], [572, 102]]), FER, { plomb: 5, v: 1 });
  a.verre(lisse([[584, 66, 1], [606, 36], [630, 28, 1], [626, 80], [634, 132, 1], [606, 122], [586, 108, 1]]), FER, { plomb: 6, v: 0 });
  a.verre(poly([[572, 116], [596, 114], [592, 158], [582, 140], [572, 160]]), "rubis", { plomb: 4, v: 0 });
  membre(a, [[560, 264], [604, 336], [596, 300]], [46, 40, 34], "lin", { v: 1 });
  griffes(a, 592, 288, 50, FER, { doigts: 4, miroir: true });
  // la bourse pend à la ceinture
  a.verre(lisse([[472, 396, 1], [496, 396, 1], [512, 430], [500, 454], [470, 454], [456, 430]]), "cuir", { plomb: 5, v: 0 });
  a.verre(plaque(484, 400, 30, 9, 3), "laiton", { plomb: 3.5, v: 0 });
  const T1 = minois(a, { cle: "a", x: 496, y: 164, s: 0.6, r: -4, tourne: -0.4, haut: 1.12, large: 0.94, nez: "pointu", machoire: 0.94, menton: 1.06, peau: "claire", iris: "#5E9AC8", bouche: "narquois", ouverture: 0.62, regard: [-0.8, 0.2], cou: false, sourcil: { couleur: "#8E5431", epais: 1.5, colere: 0.9 } });
  T1.moustache(a, "noisette", { largeur: 1.15, leve: 12, epais: 0.5 });
  for (const k of [-1, 1]) a.verre(T1.G(meche([k * 62, -40], [k * 100, 10], [k * 84, 66], 30)), "noisette", { plomb: 4, v: 0 });
  a.verre(T1.F("M14 -14Q34 -24 56 -14Q58 10 36 18Q16 12 14 -14Z"), "jais", { plomb: 4, v: 0 });
  a.trait(T1.F("M-84 -62Q-10 -30 20 -12M54 -14L90 -40"), { l: 4 });
  // chapeau de fer cabossé, plume cassée
  a.verre(T1.G(meche([-10, -120], [-70, -210], [-120, -168], 30, 1.3)), "rubis", { plomb: 4, v: 0 });
  a.verre(T1.G(meche([-116, -172], [-150, -160], [-142, -112], 24, 1.2)), "rubis", { plomb: 4, v: 1 });
  taille(a, T1.G(lisse([[-82, -48, 1], [-78, -110], [-40, -150], [6, -146], [30, -156], [64, -130], [84, -48, 1]])), FER, [[T1.G("M20 -200L30 -40L140 -40L140 -200Z"), dense(FER)]], { plomb: 6 });
  a.verre(T1.G(lisse([[-126, -26, 1], [-70, -56], [0, -66], [70, -58], [126, -34, 1], [112, -18, 1], [60, -34], [0, -42], [-62, -32], [-112, -10, 1]])), nuance(FER, 0.2), { plomb: 5.5, v: 0 });

  // ----- Le gros, au milieu : deux mains sur le pommeau, il attend qu'on paie
  const g = d.calque("tenue");
  membre(g, [[270, 500], [254, 550], [256, 570]], [92, 70, 56], MOUTARDE);
  membre(g, [[384, 500], [398, 550], [396, 570]], [92, 70, 56], dense(PRUNE), { v: 1 });
  botte(g, 256, 600, 56, "cuir", { l: 60, revers: nuance("cuir", 0.3) });
  botte(g, 398, 600, 56, dense("cuir"), { l: 60, revers: "cuir" });
  livree(g, lisse([[202, 340], [252, 290], [330, 276], [404, 292], [448, 350], [462, 440], [440, 520, 1], [390, 534, 1], [360, 516, 1], [326, 538, 1], [288, 516, 1], [250, 532, 1], [204, 512, 1], [190, 420]]), 330, { plomb: 8 });
  // pièces cousues
  g.verre(poly([[384, 440], [424, 434], [430, 474], [390, 482]]), MOUTARDE, { plomb: 4, v: 0 });
  g.verre(poly([[214, 400], [246, 394], [250, 430], [220, 434]]), "lin", { plomb: 4, v: 0 });
  g.verre(lisse([[196, 454, 1], [330, 476], [460, 448, 1], [460, 474, 1], [330, 504], [198, 480, 1]]), "cuir", { plomb: 5.5, v: 0 });
  // gorgerin
  taille(g, lisse([[250, 292, 1], [290, 268], [366, 268], [410, 292, 1], [396, 330], [330, 352], [266, 330]]), FER, [[poly([[330, 240], [330, 380], [440, 380], [440, 240]]), dense(FER)]], { plomb: 6 });
  const T2 = minois(g, { cle: "b", x: 318, y: 200, s: 0.72, r: -2, tourne: -0.34, large: 1.2, machoire: 1.22, menton: 1.02, nez: "casse", peau: "halee", iris: "#8A5A2A", bouche: "decide", ouverture: 0.66, regard: [-0.7, 0.2], cou: false, sourcil: { couleur: "#8C3A1E", epais: 1.9, colere: 1 } });
  T2.oreilles(g, { loin: false });
  T2.barbe(g, "roux", { longueur: 26, moustache: false });
  T2.moustache(g, "carotte", { largeur: 1.5, leve: -14, epais: 1.5 });
  // casque trop petit, jugulaire
  taille(g, T2.G(lisse([[-58, -70, 1], [-56, -112], [-26, -140], [0, -146], [30, -140], [60, -112], [62, -70, 1], [0, -84]])), FER, [[T2.G("M10 -200L16 -40L140 -40L140 -200Z"), dense(FER)]], { plomb: 6 });
  g.verre(T2.G("M-66 -84Q0 -102 70 -84L70 -64Q0 -82 -66 -64Z"), "laiton", { plomb: 4.5, v: 0 });
  g.verre(T2.G("M-9 -146L0 -186L10 -146Z"), "laiton", { plomb: 4.5, v: 0 });
  // l'épée plantée, les bras, les poings
  const arme = d.calque("arme");
  epee(arme, { x: 318, y: 398, r: 180, long: 204, large: 42, metal: FER });
  membre(arme, [[222, 344], [206, 420], [286, 414]], [72, 58, 44], "lin");
  membre(arme, [[424, 352], [440, 428], [350, 420]], [72, 58, 44], dense("lin"), { v: 1 });
  griffes(arme, 344, 398, 56, "cuir", { r: 84, doigts: 4 });
  griffes(arme, 296, 392, 60, nuance("cuir", 0.2), { r: 96, doigts: 4, miroir: true });

  // ----- La petite, devant à gauche : l'arbalète, et le sourire de celle qui sait compter
  const b = d.calque("accessoire");
  membre(b, [[182, 480], [196, 540], [192, 570]], [52, 40, 34], dense(MOUTARDE), { v: 1 });
  membre(b, [[132, 480], [112, 540], [112, 570]], [52, 42, 34], PRUNE);
  botte(b, 112, 600, 54, "rubis", { l: 40, revers: "lin" });
  botte(b, 194, 600, 54, dense("rubis"), { l: 40, revers: "lin" });
  livree(b, lisse([[110, 400], [140, 372], [186, 372], [212, 404], [206, 450], [222, 512, 1], [192, 504, 1], [164, 524, 1], [136, 504, 1], [102, 516, 1], [114, 450]]), 164, { inverse: true });
  b.verre(ruban([112, 452], [160, 464], [208, 450], 15), "cuir", { plomb: 4.5, v: 0 });
  // queue de cheval et bandeau
  b.verre(meche([196, 270], [262, 280], [250, 380], 40, 1.2), "jais", { plomb: 5, v: 0 });
  b.verre(meche([196, 266], [272, 246], [284, 320], 32, 1.2), nuance("jais", 0.2), { plomb: 5, v: 0 });
  const T3 = minois(b, { cle: "c", x: 152, y: 306, s: 0.56, r: -4, genre: "f", tourne: -0.4, nez: "retrousse", peau: "brune", iris: "#3FBF86", bouche: "narquois", ouverture: 0.72, regard: [-0.8, 0.1], cou: false, sourcil: { couleur: "#2E2340", epais: 1.4, colere: 0.8 } });
  b.verre(T3.G(lisse([[-74, -30, 1], [-84, -84], [-46, -126], [0, -134], [46, -128], [84, -84], [78, -10, 1], [56, -50], [10, -76], [-40, -66]])), "jais", { plomb: 5, v: 0 });
  b.verre(T3.G(lisse([[-82, -58, 1], [-40, -92], [10, -98], [62, -84], [88, -46, 1], [86, -18, 1], [54, -56], [8, -72], [-40, -66], [-78, -32, 1]])), "rubis", { plomb: 4.5, v: 0 });
  // l'arbalète, pointée vers nous ou presque
  const q = ici({ x: 96, y: 436, r: -4 });
  b.verre(q(lisse([[-66, -92, 1], [-52, -96, 1], [-30, -50], [-22, 0], [-30, 50], [-52, 96, 1], [-66, 92, 1], [-48, 48], [-42, 0], [-48, -48]])), FER, { plomb: 6, v: 0 });
  b.trait(q("M-60 -92L36 0L-60 92"), { l: 3.5 });
  b.verre(q(poly([[-44, -11], [96, -13], [128, 16], [120, 34], [84, 14], [-44, 11]])), "bois", { plomb: 6, v: 0 });
  b.verre(q(poly([[-86, 0], [-62, -11], [-62, -4], [36, -4], [36, 4], [-62, 4], [-62, 11]])), "laiton", { plomb: 4, v: 0 });
  b.verre(dents(...q.c(52, 0), 15, 9, 5), "laiton", { plomb: 4, v: 0 });
  membre(b, [[196, 410], [190, 470], [150, 452]], [42, 36, 28], "lin");
  griffes(b, 140, 446, 40, "cuir", { r: 70, doigts: 4 });
  griffes(b, 72, 452, 38, "cuir", { r: 100, doigts: 4 });
  return d.calques();
}
