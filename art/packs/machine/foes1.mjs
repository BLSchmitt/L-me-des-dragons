// Gnolls, golem, troll, soudards, loups.
import * as S from "./style.mjs";
import * as A from "./armure.mjs";
import { visage, tourne } from "./visage.mjs";
import { sol, oeil, patte, griffes, dents, bloc, cadre } from "./engins.mjs";
const { M, plaque, poly, rect, ngone, tube, poutre, piston, rouage, lampe, fournaise, cadran, tuyau, lueur, avec, paire, suite, j, clair, fonce, mel, ligne, cheminee, soufflet, chenille, vapeur, meche } = S;

/** Marcheur-hyène : une cuve à deux pattes, crinière de tuyères, rire de fer. */
const hyene = (c, { arme, oreille = 0, br = "#8a4526", ventre = "#ffd9a0", a = 12 } = {}) => j(
  patte([[52, 60], [96, 140], [58, 214], [70, 262]], 40, fonce(c, 0.28), { rot: M.cuivreS, bout: griffes(46) }),
  tuyau([[110, 10], [168, -10], [182, -60]], 15, M.cuivre, { bagues: [1] }), plaque(ngone(182, -68, 15, 6), br, { b: 4 }),
  suite(6, (i) => avec({ x: -10 + i * 23, y: -92 + i * 15, r: -8 + i * 17 }, () => plaque([[-13, 12], [-9, -52 + i * 3], [4, -72 + i * 5], [14, 10]], i % 2 ? br : M.cuivre, { b: 4 }))),
  plaque([[-62, -40], [-20, -86], [60, -84], [118, -36], [122, 40], [70, 98], [-20, 94], [-66, 40]], c, { b: 10, riv: 3.2, refl: 0.2 }), [[40, -50], [84, -14], [92, 36], [52, 8]].map(([x, y], i) => poly(ngone(x, y, 9 + (i % 2) * 3, 6, i * 20), br, { op: 0.8 })),
  plaque([[-60, 10], [-6, 24], [10, 88], [-20, 92], [-62, 40]], ventre, { b: 6 }), fournaise(ngone(36, 52, 25, 8, 22.5), { barres: 3, cadre: 8, c: M.laiton, halo: 1.8 }),
  patte([[4, 74], [44, 146], [-14, 212], [-4, 262]], 44, c, { rot: M.laiton, bout: griffes(50) }),
  // tête
  avec({ x: -54, y: -62 }, () => j(plaque([[8, -46], [30, -112 - oreille], [62, -122 - oreille], [66, -60], [44, -26]], c, { b: 6 }), plaque([[26, -54], [38, -96 - oreille], [52, -100 - oreille], [52, -58], [40, -38]], "#e8918c", { b: 3 }),
    plaque([[-120, 34], [-20, 40], [14, 62], [-10, 80], [-100, 66], [-124, 48]], fonce(c, 0.2), { b: 6 }), poly([[-114, 22], [-10, 20], [6, 52], [-100, 46]], "#5a2038"), dents(-112, 24, -14, 24, 6, 17), dents(-104, 48, -20, 52, 6, -14),
    plaque([[-42, -52], [30, -56], [56, -10], [44, 40], [4, 34], [-38, 20], [-128, 22], [-136, -4], [-116, -18], [-56, -24]], c, { b: 8, refl: 0.2 }), plaque([[-128, 22], [-136, -4], [-116, -18], [-62, -20], [-46, 18]], ventre, { b: 5 }), plaque([[-142, -10], [-118, -24], [-100, -16], [-106, 2], [-134, 6]], "#3b2342", { b: 4 }), poly(ngone(18, 8, 8, 6), br), poly(ngone(34, -12, 6, 6), br),
    oeil(-18, -20, 17, "#ffd23c", c, { a, f: 0.22 }))),
  // bras et ce qu'il porte
  patte([[6, -14], [-26, 62], [-82, 72]], 28, c, { rot: M.cuivre }), arme?.(), plaque(ngone(-88, 72, 20, 7), br, { b: 5 }));
export const gnolls = () => S.dessin([
  ["fond2", () => j(sol(320, 290, 20), avec({ x: 470, y: 372, s: 0.86 }, () => hyene("#d98a4a", { oreille: 16, a: -8, arme: () => avec({ x: -88, y: 72, r: 14 }, () => j(tube(0, 60, 0, -372, 15, M.cuivreS), S.pans([[2, -370], [54, -356], [116, -374]], [[2, -280], [54, -260], [106, -286]], "#e2483c"), rouage(50, -318, 26, 10, M.laiton))) })))],
  ["corps", () => avec({ x: 296, y: 318, s: 1.06 }, () => hyene("#f0a24e", { arme: () => avec({ x: -88, y: 72, r: -82 }, () => j(tube(0, 66, 0, -70, 17, "#9a6038"), plaque([[-24, -64], [24, -64], [38, -104], [34, -162], [-34, -162], [-38, -104]], M.acier, { b: 8, refl: 0.3 }), [-90, -122, -148].map((y) => [-1, 1].map((k) => plaque([[k * 36, y + 9], [k * 58, y], [k * 36, y - 9]], M.acierC, { b: 2 }))))) }))],
  ["tenue", () => avec({ x: 138, y: 468, s: 0.5 }, () => hyene("#c97a50", { oreille: 30, a: -14, br: "#6a3a3a", arme: () => avec({ x: -88, y: 72, r: -80 }, () => [tube(0, 40, 0, -50, 26, M.laiton), tube(0, -44, 0, -84, 36, M.cuivre), poly(ngone(0, -84, 17, 9, 0, 6), "#bff4ff")]) }))],
]);

/** Golem de sable : excavatrice à godets, sablier au cœur, tourelle crénelée. */
export const golem = () => { const s = "#edc36c", o = "#c98d45"; return S.dessin(cadre({ x: 22, y: 34, s: 0.945 }, [
  ["corps", () => j(sol(320, 300, 20), chenille(130, 500, 380, 104, "#b07a4a", 5, M.laiton),
    piston(470, 300, 540, 420, 40, M.cuivre), patte([[470, 240], [560, 320], [540, 450]], 74, o, { rot: M.cuivre, bout: (x, y) => [plaque([[x - 50, y - 30], [x + 44, y - 34], [x + 54, y + 40], [x + 30, y + 84], [x - 40, y + 84], [x - 58, y + 40]], s, { b: 9, riv: 3 }), suite(3, (i) => plaque([[x - 52 + i * 34, y + 66], [x - 24 + i * 34, y + 66], [x - 30 + i * 34, y + 118], [x - 48 + i * 34, y + 118]], o, { b: 5 }))] }),
    plaque([[178, 210], [262, 170], [430, 172], [510, 226], [500, 380], [440, 512], [212, 512], [150, 380]], s, { b: 14, riv: 4.6, refl: 0.2 }), plaque([[196, 226], [262, 196], [300, 300], [240, 498], [218, 498], [166, 380]], clair(s, 0.1), { b: 7 }),
    // strates de sable compacté
    [[170, 400, 262, 412], [410, 214, 500, 236], [420, 420, 474, 408]].map(([a, b, c, d]) => ligne([[a, b], [(a + c) / 2, b + 9], [c, d]], fonce(s, 0.35), 5, { op: 0.5 })))],
  ["tenue", () => j( // le sablier
    plaque(rect(262, 246, 156, 220, 24), M.cuivre, { b: 10, riv: 4 }), poly(rect(276, 260, 128, 192, 18), "#2b4a70"), tube(284, 276, 396, 276, 20, M.laiton), tube(284, 436, 396, 436, 20, M.laiton),
    poly([[292, 286], [388, 286], [346, 356], [388, 426], [292, 426], [334, 356]], "#c4f4ff", { op: 0.55 }), poly([[306, 312], [374, 312], [344, 354], [336, 354]], M.feuC), poly([[338, 354], [342, 354], [343, 420], [337, 420]], "#ffe9a0"), poly([[300, 424], [340, 384], [380, 424]], M.feu), poly([[300, 424], [340, 384], [340, 424]], M.feuC), poly([[298, 290], [312, 290], [334, 346], [328, 350]], "#ffffff", { op: 0.8 }), lueur(340, 380, 120, M.feuC, 0.7))],
  ["tete", () => j( // tourelle
    soufflet(336, 186, 336, 150, 130, 2, o), plaque([[238, 74], [430, 74], [446, 118], [430, 168], [250, 168], [226, 122]], s, { b: 10, riv: 3.4, refl: 0.24 }), suite(4, (i) => plaque(rect(238 + i * 51, 40, 36, 42, 5), i % 2 ? o : s, { b: 5 })), plaque([[228, 122], [446, 118], [434, 144], [240, 148]], o, { b: 5 }),
    oeil(276, 110, 20, M.cyan, s, { a: 10, f: 0.2, pupille: false }), oeil(346, 108, 20, M.cyan, s, { a: -10, f: 0.2, pupille: false }), dents(258, 154, 372, 152, 5, 14, "#fff2cc"), tube(420, 46, 420, -2, 7, M.laiton), S.pans([[420, 0], [452, 6], [482, -2]], [[420, 26], [452, 34], [478, 26]], "#e2483c"))],
  ["arme", () => j( // roue à godets
    A.treillis(196, 262, 92, 300, 56, 3, M.cuivre), plaque(ngone(196, 258, 42, 10), M.laiton, { b: 9, riv: 3 }),
    suite(9, (i) => avec({ x: 96, y: 300, r: i * 40 + 6 }, () => plaque([[-20, -66], [18, -70], [24, -100], [-6, -108], [-26, -92]], i % 2 ? M.acierC : M.acier, { b: 5 }))), rouage(96, 300, 78, 18, M.cuivre, { creux: "#4a2a3a", rayons: 6 }), lampe(96, 300, 15, M.feu),
    S.trace("M40 392C30 450 52 520 34 598L98 598C84 520 74 450 80 398Z", S.grad([[0, "#ffe6a0", 0.95], [1, "#e0ac52", 0.95]])), poly([[0, 604], [28, 560], [64, 540], [108, 566], [140, 604]], "#edc36c"), poly([[0, 604], [28, 560], [64, 540], [58, 604]], "#ffe2a0"))],
])); };

/** Le troll : une carrière en marche, mal réveillée, coiffée de son temple. */
export const troll = () => { const v = "#4fae9c", p = "#8fa3b8", V = "#7ccfae"; return S.dessin(cadre({ x: 48, y: 72, s: 0.88 }, [
  ["corps", () => j(sol(330, 310, 22),
    patte([[430, 430], [476, 500], [452, 570]], 92, fonce(v, 0.2), { rot: M.cuivreS, bout: griffes(94, p) }), patte([[236, 440], [196, 508], [212, 572]], 96, v, { rot: M.cuivre, bout: griffes(98, p) }),
    // dos de roche et ses sapins
    paire((k) => j(cheminee(330 + 176, 210, 70, 44, M.cuivre, -74)), 330), plaque([[126, 250], [210, 172], [456, 170], [552, 252], [566, 400], [480, 510], [180, 512], [106, 400]], v, { b: 16, riv: 5, refl: 0.18 }), plaque([[156, 356], [330, 330], [506, 356], [470, 494], [330, 516], [194, 496]], V, { b: 9, refl: 0.2 }), fournaise([[256, 398], [404, 398], [424, 430], [392, 474], [268, 474], [236, 430]], { barres: 4, cadre: 13, c: M.cuivre, vert: 1, halo: 1.3 }),
    paire(() => tuyau([[424, 440], [470, 440], [494, 400], [494, 350]], 20, M.cuivre, { bagues: [1, 2] }), 330))],
  ["tete", () => j(
    paire(() => j(plaque([[424, 130], [508, 92], [520, 128], [488, 172], [430, 186]], v, { b: 8 }), plaque([[440, 142], [494, 118], [480, 158], [440, 170]], "#e8a59c", { b: 4 })), 330),
    plaque([[222, 110], [260, 72], [400, 72], [438, 110], [456, 210], [430, 292], [380, 322], [280, 322], [230, 292], [204, 210]], v, { b: 14, refl: 0.2 }), plaque([[214, 238], [446, 238], [430, 296], [382, 326], [278, 326], [230, 296]], V, { b: 8 }),
    // énormes yeux gris, paupières lourdes
    [[-1, 0.3], [1, 0.52]].map(([k, f]) => oeil(330 + k * 58, 164, 43, "#b9cbe0", v, { a: -k * 7, f, d: [-0.2, 0.34], halo: 1.4 })), paire(() => ligne([[358, 212], [388, 222], [420, 210]], fonce(v, 0.5), 4, { op: 0.6 }), 330),
    // nez-robinet, bouche qui bâille à moitié
    plaque([[300, 176], [360, 176], [378, 226], [362, 252], [298, 252], [282, 226]], clair(v, 0.16), { b: 9 }), paire(() => poly(ngone(346, 238, 8, 7), "#1f4a5a"), 330), poly([[268, 266], [392, 266], [376, 302], [284, 302]], "#4a2846"), dents(276, 266, 384, 266, 5, 12), plaque([[272, 304], [296, 304], [290, 262], [280, 256]], "#fff6e0", { b: 4 }), plaque([[388, 304], [364, 304], [370, 262], [380, 256]], "#fff6e0", { b: 4 }))],
  ["cheveux", () => j( // le toit du temple
    suite(6, (i) => tube(238 + i * 37, 84, 238 + i * 37, 52, 17, "#d9e0ee")), plaque(rect(208, 74, 244, 20, 4), "#e6ebf5", { b: 5 }), plaque([[186, 54], [330, -26], [474, 54], [462, 62], [198, 62]], "#d9764a", { b: 8 }), plaque([[232, 48], [330, -4], [428, 48]], "#f0f3fa", { b: 6 }), rouage(330, 30, 17, 9, M.or, { plein: 1 }), plaque(ngone(330, -28, 13, 6), M.or, { b: 4 }), avec({ x: 470, y: 44, r: 16 }, () => suite(3, (i) => plaque([[-18 + i * 4, -i * 15], [18 - i * 4, -i * 15], [0, -28 - i * 15]], "#4fae6a", { b: 4 }))))],
  ["arme", () => j( // deux bras-grues
    patte([[522, 270], [606, 380], [574, 500]], 84, v, { rot: M.cuivre }), plaque([[522, 484], [610, 478], [630, 540], [606, 598], [540, 602], [514, 556]], p, { b: 10, riv: 3.4 }), suite(3, (i) => plaque(rect(520 + i * 35, 552, 32, 48, 6), clair(p, 0.15), { b: 5 })),
    patte([[138, 270], [54, 370], [84, 490]], 88, v, { rot: M.cuivre }), plaque([[36, 476], [128, 470], [146, 530], [126, 592], [52, 596], [22, 548]], p, { b: 10, riv: 3.4 }), suite(3, (i) => plaque(rect(26 + i * 38, 540, 35, 54, 6), clair(p, 0.15), { b: 5 })))],
])); };

/** Les soudards : trois mercenaires dans un char rapiécé dont le canon a des dents. */
export const soudards = () => {
  const tete = (x, y, s, v, casque, c) => avec({ x, y, s }, () => j(A.coque(fonce(c, 0.2), { l: 78, h: 106, bas: 60 }), plaque([[-66, 78], [66, 78], [96, 150], [-96, 150]], c, { b: 8, riv: 3 }), visage(v), avec({ f: tourne(v.lacet, 2, 92, 175) }, casque)));
  const cr = "#8a6a4a";
  return S.dessin(cadre({ x: 16, y: 0, s: 0.98 }, [
    ["tete", () => j(sol(320, 306, 20), cheminee(520, 330, 120, 44, M.cuivre, -80), cheminee(570, 350, 84, 36, M.cuivre, -72),
      tete(424, 236, 0.76, { peau: "mate", iris: "#5a7a3a", lacet: -18, age: 0.5, barbe: { t: 1, c: "#4a4456" }, sourcil: { c: "#2c2434", a: 6, e: 8 }, bouche: { s: 0.3, biais: 1 }, ouvre: [0.8, 0.8] }, () => j(plaque([[-84, -44], [-70, -96], [-30, -122], [30, -122], [70, -96], [84, -44], [0, -56]], "#7a5ab0", { b: 8 }), plaque([[-116, -40], [0, -62], [116, -40], [0, -36]], "#7a5ab0", { b: 5 }), meche(40, -86, 100, -150, 136, -90, 34, "#ff8a5a"), rouage(38, -78, 16, 8, M.laiton, { plein: 1 })), "#a86a4a"),
      tete(290, 206, 0.9, { peau: "claire", iris: "#4a78b0", lacet: -14, nez: 1.3, machoire: 1.4, barbe: { c: "#d0642c", f: 1.3 }, sourcil: { c: "#a84a22", a: 6, e: 10 }, bouche: { s: 0.4, o: 0.5 }, joues: 0.6 }, () => j(plaque([[-86, -36], [-76, -94], [-34, -128], [34, -128], [76, -94], [86, -36], [22, -50], [16, -10], [-10, -10], [-18, -50]], M.acier, { b: 9, riv: 3, refl: 0.3 }), paire(() => plaque([[66, -84], [112, -118], [120, -160], [84, -128]], "#fff2d8", { b: 5 }), 0)), M.acierS),
      tete(160, 246, 0.72, { peau: "hale", iris: "#8a5a22", lacet: -20, machoire: 0.6, sourcil: { c: "#2a2036", a: 5, e: 6 }, bouche: { s: 0.7, biais: -0.6 }, ouvre: [0.8, 0.9] }, () => j(plaque([[-82, -36], [-74, -90], [-34, -118], [34, -118], [74, -90], [82, -36], [40, -52], [-40, -52]], "#3f9a86", { b: 8 }), paire(() => [plaque(ngone(28, -66, 26, 8, 22), M.laiton, { b: 6 }), poly(ngone(28, -66, 16, 8, 22), "#ffd070")], 0)), "#3f8a7a"))],
    ["corps", () => j(chenille(84, 470, 476, 130, "#6a7a96", 5, M.cuivre),
      plaque([[66, 388], [118, 322], [560, 322], [600, 400], [580, 482], [96, 482]], "#c0503c", { b: 13, riv: 4.6, refl: 0.2 }), plaque([[330, 342], [444, 338], [452, 402], [336, 410]], "#d9b04a", { b: 6, riv: 3 }), plaque([[470, 380], [560, 372], [568, 440], [478, 448]], "#4f8ab8", { b: 6, riv: 3 }), S.felure([[250, 330], [262, 352], [246, 372], [258, 394]], 3.4),
      // bourse peinte : ils sont payés par quelqu'un
      plaque(ngone(390, 374, 20, 9), M.or, { b: 5 }), oeil(142, 372, 22, M.feu, "#c0503c", { a: 16, f: 0.25 }), oeil(228, 368, 22, M.feu, "#c0503c", { a: -4, f: 0.25 }))],
    ["arme", () => j( // la gueule-canon
      tube(170, 436, 96, 436, 100, M.cuivre, 90), tube(150, 436, 134, 436, 116, M.laiton), plaque([[20, 380], [110, 372], [118, 494], [26, 500], [-4, 470], [-4, 410]], M.acier, { b: 10, riv: 3.6 }), fournaise(ngone(28, 440, 34, 8, 22.5), { barres: 0, cadre: 9, c: M.laiton, halo: 2 }), dents(0, 408, 62, 404, 4, 18), dents(0, 474, 62, 476, 4, -18), cadran(300, 440, 26, 30), tuyau([[330, 446], [400, 446], [430, 462], [540, 462]], 16, M.cuivre, { bagues: [1, 2] }))],
    ["accessoire", () => avec({ x: 508, y: 330, r: 8 }, () => j(tube(0, 0, 0, -208, 11, "#7a4a34"), plaque([[-34, -204], [-10, -262], [10, -262], [34, -204], [0, -188]], M.acierC, { b: 6 }), S.pans([[4, -186], [44, -180], [84, -190]], [[4, -118], [44, -106], [76, -122]], "#d9b04a")))],
  ]));
};

/** Loup d'acier, de profil vers la gauche. hurle : museau levé. */
const loup = (c, { hurle = 0, lum = M.cyan, a = 14 } = {}) => j(
  // queue-flamme, pattes du fond
  suite(3, (i) => meche(150, -30, 214, -70 - i * 6, 250 - i * 10, -8 - i * 40, 32 - i * 5, [fonce(c, 0.2), c, clair(c, 0.35)][i], { eclat: "#ffffff" })),
  patte([[118, 10], [166, 70], [128, 122], [142, 172]], 40, fonce(c, 0.32), { rot: M.acierS, bout: griffes(38, M.acier) }), patte([[-62, 30], [-40, 88], [-70, 134], [-64, 172]], 36, fonce(c, 0.32), { rot: M.acierS, bout: griffes(36, M.acier) }),
  plaque([[-100, -40], [-40, -78], [70, -66], [150, -52], [162, 4], [120, 44], [30, 34], [-60, 62], [-104, 20]], c, { b: 11, riv: 3, refl: 0.24 }), poly([[-96, 20], [-60, 56], [28, 30], [40, 14], [-50, 28]], mel(c, "#ffffff", 0.45)),
  fournaise([[0, -30], [60, -26], [56, 8], [4, 12]], { barres: 4, vert: 1, cadre: 7, c: M.acierS, halo: 1.5, feu: ["#e6ffff", lum, M.cyanS] }),
  patte([[104, 0], [140, 74], [92, 126], [104, 176]], 46, c, { rot: M.laiton, bout: griffes(42) }), patte([[-70, 14], [-52, 86], [-92, 130], [-84, 176]], 42, clair(c, 0.08), { rot: M.laiton, bout: griffes(42) }),
  // crinière de tuyères
  suite(7, (i) => avec({ x: -92 + i * 20, y: -66 - (i < 3 ? i * 5 : 12 - i * 2), r: -34 + i * 17 + hurle * 0.4 }, () => plaque([[-13, 16], [-8, -46], [6, -70 + i * 3], [15, 14]], i % 2 ? clair(c, 0.35) : fonce(c, 0.18), { b: 4 }))),
  avec({ x: -112, y: -54, r: hurle }, () => j(
    plaque([[2, -34], [18, -92], [40, -40]], fonce(c, 0.2), { b: 5 }), plaque([[-112, 28], [-20, 30], [20, 44], [-14, 60], [-96, 46]], fonce(c, 0.25), { b: 5 }), poly([[-106, 14], [-14, 14], [4, 38], [-92, 34]], "#3a2048"), dents(-108, 16, -22, 20, 6, 15), dents(-96, 36, -26, 40, 5, -11),
    plaque([[-36, -48], [14, -56], [48, -26], [44, 28], [4, 34], [-28, 18], [-118, 18], [-126, -4], [-52, -22]], c, { b: 8, refl: 0.24 }), plaque([[-118, 18], [-126, -4], [-54, -19], [-34, 16]], clair(c, 0.42), { b: 4 }), plaque([[-132, -8], [-112, -14], [-106, 0], [-124, 8]], "#24284e", { b: 3 }), plaque([[-20, -44], [-10, -108], [22, -52]], clair(c, 0.12), { b: 6 }), plaque([[-11, -54], [-7, -84], [8, -56]], "#f0a7b4", { b: 2.4 }),
    oeil(-20, -14, 14, lum, c, { a, f: 0.26, pupille: false }))));
export const loups = () => S.dessin(cadre({ x: 24, y: 48, s: 0.92 }, [
  ["fond2", () => j(sol(320, 300, 20), avec({ x: 420, y: 250, s: 0.92 }, () => loup("#8a9cc8", { hurle: 46, lum: "#ffd35c" })), bloc(322, 412, 130, 60, "#8593b0"), bloc(440, 404, 150, 70, "#9aa8c2"), bloc(300, 466, 170, 80, "#7484a4"), bloc(468, 470, 140, 80, "#8593b0"), bloc(340, 540, 260, 62, "#7484a4"))],
  ["corps", () => avec({ x: 292, y: 372, s: 1.2 }, () => loup("#5f82b8"))],
  ["tenue", () => avec({ x: 508, y: 512, s: 0.5 }, () => loup("#b9cbe6", { a: -10, lum: "#ff9ad8" }))],
]));
