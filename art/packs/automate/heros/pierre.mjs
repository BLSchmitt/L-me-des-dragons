// Pierre, charpentier d'horlogerie : bleu pluie, gouttes de verre, long marteau. Quatre apparences.
import { aplat, bille, boite, cercle, courbe, dessin, EMBLEMES, ellipse, filet, foudre, g, gemme, halo, mouvement, nuage, piece, rivets, sombre, trait } from "../style.mjs";
import { bandage, ecrin, laurier, main, poing, TEINTS } from "../visage.mjs";
import { sangle } from "../corps.mjs";
import { bras, coque, cou, drape, epaule, grandeClef, moteur } from "../bustes.mjs";
import { calotte, figure, lames, poseTete, trappe } from "../figures.mjs";

const BLEU = "#5FAEEA", CHEV = "#9a4f24", CUIR = "#96592f", LIN = "#f4eae2", BARBE = "#8a4522";
const t = TEINTS.clair;
const pluie = (l) => l.map(([x, y, s]) => trait(`M${x} -10V${y - 20 * s}`, "#ffe9b0", 1.4, 0.75) + g(gemme(EMBLEMES.goutte, "#8fd0ff", 2), { x, y, s })).join("");

/** Tignasse en lames d'émail brun, plaquée par le vent vers la droite. */
const tignasse = (k = 0) => lames([
  [[[-60, -66], [-86, -44], [-88, -8], [-78, 20]], [9, 14, 11, 1]],
  [[[-34, -100], [-76, -88], [-94, -54], [-98, -26]], [14, 19, 14, 1]],
  [[[60, -80], [84, -56], [86, -22], [78, 8]], [10, 15, 11, 1]],
  [[[40, -104], [80, -98], [104, -76], [124, -84]], [15, 19, 12, 1]],
  [[[-4, -112], [-40, -92], [-62, -60], [-86, -46]], [16, 21, 14, 1]],
  [[[46, -100], [70, -74], [66, -48], [80, -34]], [14, 18, 12, 1]],
  [[[18, -112], [2, -86], [-20, -60], [-48, -44]], [17, 22, 14, 1]],
  [[[24, -114], [44, -84], [30, -56], [6, -42]], [16, 20, 13, 1]],
  [[[-46, -104], [0, -132], [54, -128], [104, -112]], [8, 19, 17, 1]],
], CHEV);
const visagePierre = (o, p = {}) => figure({ t, forme: "carree", tour: 0.5, iris: "#4fa06a", oeil: { haut: 0.22, bas: 0.22, biais: 3, regard: [0.25, -0.05] }, sourcils: { c: "#5d3020", e: 9, a: [5, 5], y: [-1, -3] }, levres: { w: 22, c: 1.05 }, joue: 1.1, trappe: { a: 0 }, barbe: { c: BARBE, l: 8 }, blesse: o.wounded, elite: o.elite, ...p });
const coiffe = (o, y = -94, l = 74) => (o.wounded ? bandage(-52, 84) : o.elite ? laurier(y, l, BLEU) : "");

const marteau = (l = 330) => piece(boite(-9, 10, 18, l, 7), "#a86a3c", 4) + [70, 150, 230].map((y) => piece(boite(-12, y, 24, 11, 4), "laiton", 2)).join("") +
  piece("M-66 -34L-48 -38H42L62 -27V27L42 38H-48L-66 34Z", "acier", 8) + piece(boite(-23, -45, 46, 90, 8), "laiton", 5) + piece(boite(-80, -41, 20, 82, 7), "laiton", 4) + g(gemme(EMBLEMES.goutte, BLEU, 2), { y: 1, s: 1.05 }) + rivets([[-15, -36], [15, -36], [-15, 36], [15, 36]], 3.4);

// Il salue de la main, le marteau sur l'autre épaule.
const base = (o) => [
  ecrin(BLEU, "vagues", { elite: o.elite, velours: "#27407f" }),
  { id: "aura", svg: pluie([[60, 96, 0.95], [150, 60, 0.7]]) },
  { id: "arme", svg: g(marteau(380), { x: 420, y: 118, r: 13, s: 1.06 }) },
  { id: "cape", svg: grandeClef(116, 140, -34, 1.3, "laiton", 220) + drape([[256, 330], [170, 340], [104, 392], [70, 480], [52, 580], [470, 580], [452, 480], [410, 392], [340, 340]], "#5d7fae", [[[120, 420], [98, 490], [100, 570]], [[394, 420], [414, 490], [412, 570]]], o.elite ? [[84, 420], [62, 490], [50, 580]] : null) },
  { id: "corps", svg: cou(262, 268, 258, 338, { r: 27 }) + coque(LIN, { l: 106, b: 92 }) },
  { id: "tenue", svg: piece(courbe([[172, 372], [192, 352], [210, 366], [256, 372], [302, 366], [320, 352], [340, 372], [350, 470], [352, 590], [160, 590], [162, 470]], true), CUIR, 7) + sangle("M190 346L200 384", CUIR, 19) + sangle("M322 346L312 384", CUIR, 19) + moteur(256, 442, 60, BLEU, "goutte", { fort: o.elite ? 1.5 : 1.05 }) + epaule(140, 392, 36, "laiton", { bague: o.elite ? null : "#5d7fae", elite: o.elite ? "laiton" : null }) + epaule(372, 392, 36, "laiton", { bague: o.elite ? null : "#5d7fae", elite: o.elite ? "laiton" : null }) },
  { id: "tete", svg: poseTete(calotte("carree", sombre(CHEV, 0.35)) + visagePierre(o) + tignasse() + trappe(-64, -36, 31, 37) + coiffe(o), { x: 262, y: 176, r: 5 }) },
  { id: "accessoire", svg: bras([132, 400], [82, 440], [98, 336], LIN, { r1: 20 }) + main(98, 304, { t, s: 1.24, r: -14 }) + bras([380, 402], [436, 470], [392, 424], LIN, { r1: 20 }) + poing(368, 396, { t, s: 1.24, r: 13, sens: -1 }) },
];

/** Voie du Marteau : le marteau à piston en travers des épaules. */
const pilon = () => piece(boite(-250, -13, 420, 26, 9), "#7d3f2c", 5) + [-160, -20, 90].map((x) => piece(boite(x, -17, 16, 34, 5), "laiton", 2.4)).join("") + piece(boite(140, -13, 22, 26, 5), "laiton", 2) + bille(172, 0, 17, "cuivre") +
  g(piece(boite(-36, -70, 72, 140, 14), "laiton", 8) + piece(boite(-48, -132, 96, 70, 12), "acier", 9) + piece(boite(-34, -78, 68, 20, 5), "cuivre", 4) + piece(boite(-44, 62, 88, 58, 12), "acier", 9) + piece(boite(-34, 56, 68, 18, 5), "cuivre", 4) + mouvement(cercle(0, -2, 27), [[-9, -8, 18, 8], [13, 12, 15, 0, "orrose"]], "#ff8a3c", 6) + rivets([[-25, -46], [25, -46], [-25, 44], [25, 44]], 5), { x: -196 });
const forgeron = (o) => [
  ecrin("#ee8a4e", "soleil", { elite: o.elite, velours: "#7c2f3c", clairiere: 0.42 }),
  { id: "cape", svg: grandeClef(420, 130, 34, 1.35, "laiton", 220) + drape([[256, 340], [150, 346], [84, 400], [70, 500], [120, 548], [392, 548], [442, 500], [428, 400], [362, 346]], "#4d74ad", [[[112, 430], [104, 490], [112, 540]], [[400, 430], [408, 490], [400, 540]]]) },
  { id: "arme", svg: g(pilon(), { x: 286, y: 306, r: 13, s: 1.06 }) },
  { id: "corps", svg: cou(252, 276, 256, 346, { r: 32, m: "cuivre" }) + coque(LIN, { l: 128, b: 108, y: 344 }) },
  { id: "tenue", svg: piece(courbe([[152, 384], [176, 360], [200, 376], [256, 384], [312, 376], [336, 360], [360, 384], [372, 480], [374, 590], [138, 590], [140, 480]], true), "#6d3a32", 8) + sangle("M170 354L188 394", CUIR, 24) + sangle("M342 354L324 394", CUIR, 24) + moteur(256, 450, 64, "#ff9a3c", "goutte", { forme: "hexa", fort: o.elite ? 1.5 : 1.1, m: "cuivre" }) + epaule(114, 404, 44, "laiton", { bague: "acier", elite: o.elite ? "cuivre" : null }) + epaule(398, 404, 44, "laiton", { bague: "acier", elite: o.elite ? "cuivre" : null }) },
  { id: "tete", svg: poseTete(calotte("bloc", sombre(CHEV, 0.35)) + visagePierre(o, { forme: "bloc", tour: -0.45, oeil: { haut: 0.3, bas: 0.12, biais: -3, regard: [-0.2, 0] }, sourcils: { c: "#5d3020", e: 12, a: [-9, -9], y: [3, 2] }, levres: { type: "rire", w: 24, c: 0.7, biais: 0.3 }, barbe: { c: BARBE, l: 26 } }) + g(tignasse(), { s: -1, sy: 1 }) + trappe(62, -34, 32, 38, { lueur: "#ff8a3c" }) + coiffe(o), { x: 250, y: 180, r: -4, s: 1.12 }) },
  { id: "accessoire", svg: bras([106, 416], [66, 484], [148, 356], LIN, { r1: 28, r2: 26, r3: 21, j: "cuivre" }) + poing(172, 318, { t, s: 1.4, r: 98, gant: "laiton", m: "cuivre" }) + bras([406, 416], [452, 488], [400, 374], LIN, { r1: 28, r2: 26, r3: 21, j: "cuivre" }) + poing(388, 338, { t, s: 1.45, r: 100, sens: 1, gant: "laiton", m: "cuivre" }) },
];

/** Voie de la Tempête : bras ouverts, cheveux de laiton et de nacre dressés, paratonnerre. */
const cheveuxOrage = () => lames([
  [[[-60, -60], [-88, -48], [-92, -14], [-80, 16]], [9, 14, 11, 1]], [[[60, -60], [88, -48], [92, -14], [80, 16]], [9, 14, 11, 1]],
  [[[62, -76], [98, -76], [122, -104], [128, -138]], [13, 19, 12, 1]], [[[-60, -76], [-96, -74], [-122, -100], [-134, -132]], [13, 19, 12, 1]],
  [[[44, -92], [74, -110], [78, -146], [66, -172]], [17, 22, 13, 1], "nacre"], [[[-44, -92], [-76, -106], [-86, -142], [-80, -168]], [17, 22, 13, 1]],
  [[[-20, -98], [-40, -126], [-38, -160], [-20, -186]], [18, 23, 14, 1], "nacre"], [[[22, -98], [34, -128], [22, -162], [26, -190]], [18, 23, 14, 1]],
  [[[4, -104], [34, -90], [44, -66], [38, -46]], [15, 17, 11, 1]], [[[0, -104], [-32, -92], [-52, -70], [-56, -46]], [15, 17, 11, 1]],
], CHEV);
const orage = (o) => [
  ecrin("#8f86f2", "tourbillon", { elite: o.elite, velours: "#33307f", clairiere: 0.36 }),
  { id: "aura", svg: foudre([[160, 40], [132, 76], [150, 92], [116, 136]], 5) + foudre([[356, 60], [384, 90], [366, 104], [398, 146]], 5) },
  { id: "arme", svg: g(piece(boite(-7, -20, 14, 460, 5), "cuivre", 3) + [0, 1, 2, 3].map((i) => piece(boite(-26 + i * 2, 26 + i * 17, 52 - i * 4, 11, 5), "cuivre", 2.4)).join("") + piece("M0 -112L10 -44Q34 -40 38 -72Q48 -28 9 -16H-9Q-48 -28 -38 -72Q-34 -40 -10 -44Z", "cuivre", 5) + bille(0, -20, 15, "#8fe3ff") + halo(0, -92, 54, "#bff3ff", 1), { x: 446, y: 142, r: 7 }) },
  { id: "cape", svg: nuage(112, 470, 1.55, "#aeb6f0", 9) + nuage(404, 474, 1.55, "#aeb6f0", 9) },
  { id: "corps", svg: cou(256, 288, 256, 356, { r: 26, m: "cuivre" }) + coque("#ece7fa", { l: 100, b: 84, y: 350 }) },
  { id: "tenue", svg: piece(courbe([[178, 392], [200, 372], [256, 388], [312, 372], [334, 392], [344, 480], [346, 590], [166, 590], [168, 480]], true), "#5a4a92", 7) + moteur(256, 456, 58, "#7fdcff", "eclair", { fort: 1.7, m: "cuivre" }) + epaule(150, 404, 34, "cuivre", { bague: "#5a4a92", elite: o.elite ? "laiton" : null }) + epaule(362, 404, 34, "cuivre", { bague: "#5a4a92", elite: o.elite ? "laiton" : null }) + nuage(190, 372, 0.8) + nuage(322, 374, 0.8) },
  { id: "tete", svg: poseTete(calotte("carree", sombre(CHEV, 0.35), { h: 106 }) + visagePierre(o, { tour: 0.1, iris: "#38c6ff", lueur: 1, oeil: { haut: 0.1, bas: 0.1, biais: -2, regard: [0, -0.3] }, sourcils: { c: "#5d3020", e: 9, a: [-8, -8], y: [0, 0] }, levres: { w: 19, c: 0.75 }, m: "cuivre" }) + cheveuxOrage() + trappe(-68, -36, 30, 36, { lueur: "#6fdcff", m: "cuivre" }) + (o.wounded ? bandage(-52, 82) : o.elite ? laurier(-78, 74, "#7fdcff") : ""), { x: 256, y: 202, s: 1.04, r: -3 }) },
  { id: "accessoire", svg: bras([142, 410], [80, 404], [82, 292], "#ece7fa", { r1: 20, j: "cuivre" }) + halo(86, 236, 84, "#8fe3ff", 1) + main(86, 260, { t, s: 1.35, r: -14, m: "cuivre" }) + foudre([[30, 160], [56, 186], [38, 204], [66, 226]], 6) + foudre([[112, 158], [92, 188], [114, 204], [88, 234]], 5) + bras([370, 410], [440, 414], [432, 330], "#ece7fa", { r1: 20, j: "cuivre" }) + poing(434, 296, { t, s: 1.25, r: 7, sens: -1, m: "cuivre" }) },
];

/** Voie du Bâtisseur : redingote, casque de laiton ; il montre l'horizon, compas en main. */
const casque = () => piece("M-88 -44C-90 -118 -50 -146 0 -146C50 -146 90 -118 88 -44Q0 -74 -88 -44Z", "laiton", 9) + piece("M-15 -148Q0 -158 15 -148L18 -62Q0 -68 -18 -62Z", "cuivre", 4) + piece("M-112 -32Q-92 -60 0 -64Q92 -60 112 -32Q64 -46 0 -48Q-64 -46 -112 -32Z", "laiton", 4) + piece(cercle(0, -88, 25), "acier", 4) + g(gemme(EMBLEMES.goutte, BLEU, 2), { y: -88, s: 0.9 }) + rivets([[-66, -66], [66, -66], [-42, -74], [42, -74]], 4, "cuivre");
const plan = (l, h, c = "#f6ead2") => piece(boite(-l / 2, 0, l, h, 8), c, 5) + piece(ellipse(0, 3, l / 2, 8), sombre(c, 0.12), 2) + aplat(ellipse(0, 3, l / 5, 3.4), "#7a5a4c") + piece(boite(-l / 2 - 2, 44, l + 4, 13, 4), "laiton", 2);
const compas = () => piece("M-6 -8L-48 96L-37 99L8 0Z", "laiton", 3) + piece("M6 -8L48 96L37 99L-8 0Z", "acier", 3) + trait("M-26 50Q0 66 26 50", "#8f5524", 7) + trait("M-26 50Q0 66 26 50", "#ffe9a6", 3) + piece(cercle(0, -10, 18) + cercle(0, -10, 6), "laiton", 3) + piece(boite(-5, -44, 10, 20, 3), "cuivre", 2);
const batisseur = (o) => { const N = "#3a70b4"; return [
  ecrin("#4fc0a4", "losanges", { elite: o.elite, velours: "#1d5a68" }),
  { id: "cape", svg: piece(boite(420, 40, 12, 520, 5), "laiton", 3) + bille(426, 36, 13) + piece("M414 62Q360 46 318 66Q334 116 324 176Q346 210 368 176Q392 168 414 186Z", "#3d7fd6", 7) + filet("M322 70Q338 120 328 172Q348 200 368 168Q392 160 412 178", 3.4) + g(gemme(EMBLEMES.goutte, "#d8f0ff", 2), { x: 376, y: 116, s: 1.3 }) + grandeClef(104, 96, -34, 1.15, "laiton", 270) },
  { id: "corps", svg: cou(248, 278, 254, 340, { r: 25 }) + coque("#2f5f9e", { l: 108, b: 96 }) },
  { id: "tenue", svg: piece("M206 344L256 372L306 344L330 590H182Z", "#fbf3ea", 5) + moteur(256, 440, 56, BLEU, "goutte", { forme: "arche", fort: o.elite ? 1.5 : 1.05 }) + piece("M214 336L160 352L188 420L176 590H132L134 380L176 340Z", N, 7) + piece("M298 336L352 352L324 420L336 590H380L378 380L336 340Z", N, 7) + filet("M212 340L163 354L190 420L178 580", 4) + filet("M300 340L349 354L322 420L334 580", 4) + piece("M218 344L256 358L294 344L286 374L256 366L226 374Z", "#e9574f", 3) + bille(256, 360, 8) + epaule(140, 394, 34, "laiton", { bague: N, elite: o.elite ? "cuivre" : null }) + epaule(372, 394, 34, "laiton", { bague: N, elite: o.elite ? "cuivre" : null }) },
  { id: "tete", svg: poseTete(calotte("carree", sombre(CHEV, 0.35), { h: 100 }) + visagePierre(o, { tour: -0.6, oeil: { haut: 0.26, bas: 0.16, biais: 0, regard: [-0.45, -0.15] }, sourcils: { c: "#5d3020", e: 9, a: [-2, 2], y: [-2, 1] }, levres: { w: 22, c: 0.9, biais: -0.2 }, }) + lames([[[[62, -54], [88, -36], [88, -4], [80, 22]], [9, 14, 11, 1]], [[[-62, -54], [-80, -36], [-82, -10], [-74, 14]], [8, 11, 9, 1]]], CHEV) + (o.wounded ? bandage(-34, 84) : "") + casque() + (o.elite && !o.wounded ? laurier(-112, 80, BLEU, "", "nacre") : "") + trappe(64, 6, 25, 31), { x: 240, y: 186, r: -5, s: 1.06 }) },
  { id: "accessoire", svg: g(g(plan(34, 200), { r: -18 }) + g(plan(28, 190, "#cfe6ff"), { x: 40, y: 6, r: -6 }), { x: 372, y: 356 }) + bras([380, 404], [436, 482], [380, 502], N, { r1: 22, av: "plein" }) + poing(364, 500, { t, s: 1.2, r: 80, sens: -1 }) + bras([132, 402], [70, 446], [96, 346], N, { r1: 22, av: "plein" }) + g(compas(), { x: 92, y: 236, r: -8, s: 1.2 }) + poing(98, 312, { t, s: 1.22, r: -6 }) },
]; };

const heros = { base, marteau: forgeron, tempete: orage, batisseur };
export const pierre = dessin((o) => (heros[o.skin] ?? base)(o));
