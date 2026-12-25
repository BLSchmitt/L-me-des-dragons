// L'incendie : il s'est assis sur l'atelier du vieux maître et il lit ses livres, à sa façon. Il en a déjà gardé un pour la route.
import { vitrail, lisse, nuance, poly, rond, ombreSol, meche, lueur, etoile, plis, pose, plaque, rouage } from "../style.mjs";
import { ici, halo, membre } from "./etabli.mjs";

const RUBIS = ["#FF9A78", "#E8433F", "#A3264F"];
const ORANGE = ["#FFD08A", "#FF8B32", "#DC4F32"];
const MIEL = ["#FFF1B0", "#FFC845", "#F28E2C"];
const COEUR = ["#FFFFFF", "#FFF6C2", "#FFDB66"];
const BRAISE = ["#8E2F4E", "#5C1F48", "#3A1740"];
const TUILE = ["#C98BA6", "#86527F", "#533468"];
const MUR = ["#FFE7B8", "#E8B47C", "#A8705E"];

/** Un livre ouvert qui vole, pages battantes. */
function livre(L, o, couleur) {
  const p = ici(o);
  L.verre(p(poly([[-50, -14], [0, 12], [50, -14], [46, 12], [0, 38], [-46, 12]])), couleur, { plomb: 5, v: 0 });
  L.verre(p(lisse([[0, 24, 1], [-22, -2], [-54, -20, 1], [-48, -46, 1], [-18, -30], [0, -6, 1]])), "lin", { plomb: 4.5, v: 0 });
  L.verre(p(lisse([[0, 24, 1], [22, -2], [54, -20, 1], [48, -46, 1], [18, -30], [0, -6, 1]])), nuance("lin", -0.15), { plomb: 4.5, v: 0 });
  L.trait(p("M-40 -30Q-20 -20 -8 -4M40 -30Q20 -20 8 -4"), { l: 2.6 });
  L.verre(p(meche([48, -30], [66, -48], [52, -76], 26, 1.3)), ORANGE, { plomb: 4, v: 0 });
}
/** Main de flamme : quatre doigts qui lèchent, vers l'angle r. */
function doigts(L, x, y, l, r, couleur) {
  const p = ici({ x, y, r, s: l / 100 });
  for (const [a, b, c, w] of [[[-6, -26], [-50, -64], [-104, -62], 32], [[-14, -8], [-70, -22], [-124, -14], 34], [[-10, 14], [-62, 20], [-112, 34], 32], [[4, 30], [-22, 64], [-60, 78], 30]]) L.verre(p(meche(a, b, c, w, 1.35)), couleur, { plomb: 5, v: 0 });
  L.verre(p(rond(2, 2, 36, 38)), couleur, { plomb: 0, v: 0 });
}

export function incendie() {
  const d = vitrail({ w: 640, h: 640, lumiere: [260, 260, 560], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 604, 300, 26);
  halo(f, 316, 300, 306, 300, "#FFB64A", 0.62);

  // ----- les langues du fond
  const a = d.calque("aura");
  for (const [b, c, e, l] of [[[190, 470], [96, 380], [140, 262], 104], [[470, 470], [580, 380], [530, 236], 116], [[260, 300], [190, 160], [250, 40], 116], [[410, 300], [500, 190], [446, 62], 118]]) a.verre(meche(b, c, e, l, 1.35), RUBIS, { plomb: 7, v: 0 });

  // ----- le corps : une grande flamme à trois pointes
  const c = d.calque("corps");
  c.verre(lisse([[150, 520, 1], [118, 430], [150, 350], [176, 290, 1], [190, 330], [196, 230], [240, 150], [300, 96], [326, 14, 1], [368, 92], [372, 146], [410, 110, 1], [446, 190], [440, 270], [462, 310], [486, 270, 1], [520, 360], [512, 450], [480, 520, 1]]), ORANGE, { plomb: 8, v: 0 });
  c.verre(lisse([[186, 520, 1], [164, 440], [190, 370], [214, 330, 1], [222, 250], [262, 188], [312, 130], [330, 84, 1], [354, 146], [362, 200], [396, 176, 1], [416, 250], [412, 320], [452, 350, 1], [472, 430], [444, 520, 1]]), MIEL, { plomb: 5, v: 0 });
  c.verre(lisse([[214, 520, 1], [200, 446], [230, 390, 1], [290, 420], [352, 420], [414, 384, 1], [434, 450], [412, 520, 1]]), COEUR, { plomb: 4.5, v: 0 });

  // ----- le visage
  const v = d.calque("tete");
  for (const [x, y, l, k] of [[258, 262, 32, -1], [344, 262, 38, 1]]) {
    v.verre(lisse([[x - l, y - (k > 0 ? -8 : 24), 1], [x, y - 14], [x + l, y - (k > 0 ? 28 : -8), 1], [x + l * 0.44, y + 26], [x - l * 0.44, y + 26]]), BRAISE, { plomb: 5, v: 0 });
    v.cercle(x - 7, y + 6, l * 0.36, COEUR, { plomb: 0 });
    v.cercle(x - 11, y + 8, l * 0.15, BRAISE, { plomb: 0 });
  }
  v.verre(meche([286, 250], [252, 212], [206, 222], 25, 1.2), RUBIS, { plomb: 5, v: 0 });
  v.verre(meche([310, 250], [350, 206], [402, 218], 28, 1.2), RUBIS, { plomb: 5, v: 0 });
  v.decoupe(lisse([[204, 324, 1], [250, 342], [308, 344], [366, 334], [410, 308, 1], [396, 372], [350, 414], [292, 418], [238, 390]]), (k) => {
    k.verre(poly([[190, 290], [430, 290], [430, 430], [190, 430]]), lueur(300, 410, 100, [[0, "#FFF0A0"], [0.45, "#F0662E"], [1, "#6E1F48"]]), { plomb: 0 });
    for (const [x, y, h] of [[232, 330, 26], [264, 338, 22], [340, 336, 22], [374, 326, 28]]) k.verre(poly([[x - 15, y - 8], [x + 16, y - 8], [x, y + h]]), COEUR, { plomb: 3.5, v: 0 });
  }, { plomb: 6 });

  // ----- l'atelier : pignon, cheminée, enseigne
  const t = d.calque("fondation");
  t.verre(poly([[446, 392], [510, 392], [510, 520], [446, 520]]), MUR, { plomb: 6.5, v: 1 });
  t.verre(plaque(478, 388, 82, 20, 4), nuance(MUR, 0.2), { plomb: 6, v: 0 });
  for (const [x, y] of [[462, 420], [492, 444], [466, 468]]) t.verre(plaque(x, y, 26, 14, 3), "corail", { plomb: 3, v: 0 });
  t.verre(poly([[112, 540], [528, 540], [528, 602], [112, 602]]), MUR, { plomb: 7, v: 0 });
  plis(t, poly([[148, 476], [500, 476], [564, 556], [78, 556]]), [[[60, 504], [320, 510], [580, 504]], [[60, 530], [320, 536], [580, 530]]], [TUILE, nuance(TUILE, 0.18), nuance(TUILE, -0.16)], { sens: "bas", plomb: 7.5, pli: 4 });
  t.trait("M190 480L176 506M250 480L242 508M316 480L316 508M386 480L392 508M450 480L462 506M146 508L130 532M212 510L202 534M282 510L278 536M352 510L356 536M424 510L434 534M496 506L512 530M176 536L166 554M244 538L238 554M318 538L318 554M390 538L396 554M464 536L476 554", { l: 3 });
  // la lucarne : une fenêtre qui rougeoie
  t.verre(poly([[238, 520], [300, 462], [362, 520]]), nuance(TUILE, 0.2), { plomb: 6.5, v: 0 });
  t.verre(poly([[256, 516], [344, 516], [344, 584], [256, 584]]), MUR, { plomb: 6, v: 0 });
  t.verre(poly([[270, 526], [330, 526], [330, 574], [270, 574]]), lueur(300, 556, 46, [[0, "#FFFFE0"], [0.5, "#FFD257"], [1, "#F0702E"]]), { plomb: 4.5 });
  t.trait("M300 526L300 574M270 550L330 550", { l: 4 });
  for (const x of [168, 446]) {
    t.verre(poly([[x - 20, 564], [x + 20, 564], [x + 20, 602], [x - 20, 602]]), "soleil", { plomb: 4.5, v: 0 });
    t.trait(`M${x} 566L${x} 600`, { l: 3.5 });
  }
  t.verre(poly([[520, 546], [582, 546], [582, 554], [520, 554]]), "bois", { plomb: 4, v: 0 });
  t.trait("M566 552L566 562", { l: 4 });
  rouage(t, { x: 566, y: 580, r: 22, nombre: 10, couleur: "laiton", plomb: 4 });

  // ----- le bras droit, accoudé à la cheminée ; le gauche tend un livre
  const b = d.calque("arme");
  membre(b, [[430, 346], [520, 312], [574, 360], [530, 404]], [72, 66, 54, 40], ORANGE, { plomb: 6.5, pas: 6 });
  doigts(b, 512, 400, 50, -52, ORANGE);
  membre(b, [[200, 390], [116, 420], [92, 330]], [74, 60, 40], ORANGE, { plomb: 6.5 });
  doigts(b, 90, 312, 58, 50, ORANGE);
  livre(b, { x: 92, y: 210, r: -10, s: 1.08 }, "azur");
  livre(b, { x: 560, y: 160, r: 16, s: 0.84 }, "emeraude");
  // pages et étincelles
  for (const [x, y, r, s] of [[196, 90, -20, 1], [512, 64, 24, 0.8], [36, 420, 30, 0.8]]) b.verre(pose("M-16 -20Q0 -26 16 -18L14 20Q0 12 -14 18Z", { x, y, r, s }), "lin", { plomb: 4, v: 0 });
  for (const [x, y, r] of [[150, 140, 13], [420, 34, 12], [600, 260, 13], [44, 290, 9], [232, 30, 10], [600, 440, 11], [70, 480, 12]]) b.verre(etoile(x, y, r, { creux: 0.4 }), "soleil", { plomb: 3, v: 0 });
  return d.calques();
}
