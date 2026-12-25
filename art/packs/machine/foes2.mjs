// Brume, chantier, assassins, cerf, cultistes, bâton vivant.
import * as S from "./style.mjs";
import { sol, oeil, patte, griffes, dents, bloc, flamme, cadre } from "./engins.mjs";
import * as A from "./armure.mjs";
const { M, plaque, poly, rect, ngone, tube, poutre, piston, rouage, lampe, fournaise, cadran, tuyau, lueur, avec, paire, suite, j, clair, fonce, mel, ligne, cheminee, soufflet, chenille, vapeur, meche, etoile, eclair } = S;

/** La brume : une machine à perdre les gens. Des évents crachent un visage de vapeur. */
export const brume = () => { const V = { c: "#ffffff", o: "#9cc4ea" }; return S.dessin([
  ["fond2", () => j(sol(320, 300, 20), lueur(300, 240, 300, "#bfe6ff", 0.5), vapeur([[470, 300, 70], [520, 230, 58], [486, 158, 52], [430, 100, 50], [540, 330, 52], [420, 380, 80]], { ...V, op: 0.8 }))],
  ["corps", () => j(vapeur([[300, 90, 66], [210, 130, 74], [380, 140, 74], [150, 210, 68], [430, 230, 70], [180, 300, 76], [400, 320, 78], [290, 350, 92], [300, 210, 130], [250, 400, 60], [350, 410, 56]], { ...V, op: 0.97 }),
    // un grand souffle qui désigne la mauvaise route
    vapeur([[128, 330, 46], [86, 348, 38], [50, 340, 30], [22, 326, 22]], { ...V, op: 0.95 }))],
  ["tete", () => j( // le masque flotte dans la vapeur
    plaque([[196, 150], [274, 118], [366, 130], [414, 186], [404, 270], [350, 336], [262, 340], [204, 282], [184, 214]], "#cfe2f6", { b: 12, refl: 0.4, riv: 4 }), plaque([[292, 126], [306, 126], [312, 236], [292, 262], [276, 236]], "#eef7ff", { b: 5 }),
    [[240, 206, -10], [350, 210, 12]].map(([x, y, a]) => avec({ x, y, r: a }, () => j(poly([[-42, -4], [-20, -24], [24, -22], [42, 2], [20, 22], [-22, 22]], "#17345f", { t: "#7fa6d0", w: 4 }), lampe(-6, 0, 11, M.cyan, { douille: null, halo: 5 })))),
    poly([[232, 276], [272, 284], [326, 284], [360, 272], [330, 308], [268, 308]], "#17345f", { t: "#7fa6d0", w: 4 }), suite(4, (i) => poly(rect(262 + i * 20, 284, 5, 23), "#cfe2f6")), rouage(300, 146, 17, 9, M.laiton, { plein: 1 }))],
  ["tenue", () => j( // la batterie d'évents, boussole folle au centre
    suite(5, (i) => { const x = 180 + i * 62, h = 440 + Math.abs(i - 2) * 14; return [tube(x, 560, x, h, 40, M.cuivre), tube(x, h + 6, x, h - 12, 54, M.laiton), vapeur([[x - 8, h - 24, 20], [x + 12, h - 34, 18]], { ...V, op: 0.9 })]; }),
    plaque([[134, 512], [476, 512], [510, 600], [100, 600]], "#6f8fb8", { b: 12, riv: 4.4, refl: 0.2 }), plaque(ngone(306, 536, 56, 12, 15), M.laiton, { b: 9 }), poly(ngone(306, 536, 41, 12, 15), "#f3f8ff"), poly([[306, 502], [317, 536], [306, 570], [295, 536]], "#d8402c", {}), poly([[272, 536], [306, 525], [340, 536], [306, 547]], "#5f82b8"), rouage(306, 536, 9, 8, M.laiton, { plein: 1 }))],
  ["accessoire", () => j( // le panneau de travers et les empreintes allumées
    avec({ x: 540, y: 600, r: 9 }, () => j(tube(0, 0, 0, -220, 16, "#8a5a3a"), plaque([[-70, -206], [44, -212], [44, -174], [-70, -168], [-92, -188]], "#c98d5a", { b: 5, riv: 2.6 }), avec({ y: -128, r: -14 }, () => plaque([[-40, -20], [62, -20], [84, 0], [62, 20], [-40, 20]], "#b0764a", { b: 5, riv: 2.6 })))),
    // empreintes de pas lumineuses : semelle, talon, orteils
    [[96, 586, -8, 1], [52, 566, 10, 0.86], [92, 540, -6, 0.72], [58, 522, 10, 0.6]].map(([x, y, r, s]) => avec({ x, y, r, s }, () => j(lueur(0, 0, 40, M.cyan, 0.6), poly([[-13, -6], [-5, -13], [7, -12], [12, -4], [6, 5], [-9, 5]], "#dff8ff"), poly([[-8, 9], [6, 9], [7, 16], [-1, 20], [-9, 16]], "#dff8ff"), [-12, -4, 4, 12].map((d) => poly(ngone(d, -18 + Math.abs(d + 2) * 0.25, 3, 6), "#dff8ff"))))))],
]); };

/** Le chantier : une grue-héron relève l'autel. */
export const chantier = () => { const p = "#a9b7cf", g = "#eeb546"; return S.dessin(cadre({ x: 12, y: 40, s: 0.935 }, [
  ["fond2", () => j(sol(320, 306, 20), A.treillis(62, 600, 62, 236, 44, 8, M.cuivre), A.treillis(300, 600, 300, 236, 44, 8, M.cuivre))],
  ["corps", () => j( // l'autel à moitié remonté, éclair endormi
    bloc(20, 542, 330, 60, fonce(p, 0.14), { riv: 3 }), bloc(48, 488, 130, 54, p), bloc(184, 492, 140, 50, clair(p, 0.1)), bloc(70, 430, 226, 58, p, { refl: 0.2 }), fournaise([[132, 446], [236, 446], [246, 459], [236, 474], [132, 474], [122, 459]], { barres: 3, vert: 1, cadre: 6, c: M.laiton, feu: ["#eaffff", M.cyan, M.cyanS] }), bloc(60, 372, 58, 58, clair(p, 0.14)), bloc(240, 380, 62, 50, fonce(p, 0.1)), rouage(88, 516, 20, 9, M.laiton), avec({ x: 338, y: 582, r: -34 }, () => bloc(-20, -30, 74, 44, p)), piston(150, 430, 150, 352, 26, M.cuivre), piston(212, 430, 212, 352, 26, M.cuivre),
    // la pierre suspendue
    ligne([[190, 176], [112, 262]], "#5a4030", 5), ligne([[190, 176], [262, 256]], "#5a4030", 5), avec({ x: 186, y: 300, r: -4 }, () => j(bloc(-106, -44, 212, 88, clair(p, 0.2), { b: 9, riv: 3.4, refl: 0.3 }), poly([[8, -34], [-24, 6], [-4, 6], [-14, 36], [26, -8], [4, -8], [16, -34]], "#ffdd3c", { t: "#8a5a1a", w: 2 }), lueur(0, 0, 90, "#ffdd3c", 0.5))))],
  ["tenue", () => j( // la grue-héron : chenilles, cabine, long cou
    chenille(350, 520, 276, 84, "#7f92b4", 4, M.cuivre), tube(486, 524, 486, 486, 96, M.laiton), plaque([[386, 346], [470, 316], [582, 330], [620, 410], [592, 492], [404, 492], [370, 420]], "#3f9fd0", { b: 13, riv: 4.4, refl: 0.24 }), S.pans([[590, 350], [614, 330], [636, 336]], [[600, 450], [628, 440], [640, 420]], "#2f7fb4"), plaque([[392, 372], [452, 352], [470, 414], [392, 424]], "#e6fbff", { b: 6, refl: 0.6 }), rouage(534, 410, 42, 13, g, { creux: "#1f4f7a" }), cheminee(566, 330, 50, 32, M.cuivre, -76),
    piston(420, 350, 452, 226, 26, M.cuivre), A.treillis(500, 340, 452, 160, 52, 5, g), A.treillis(456, 176, 320, 78, 44, 4, g), rouage(454, 166, 38, 13, M.cuivre), ligne([[454, 128], [292, 44], [190, 176]], "#5a4030", 4.5))],
  ["tete", () => j( // bec-crochet et huppe
    suite(3, (i) => avec({ x: 338, y: 48, r: 34 + i * 20 }, () => plaque([[-9, 0], [-6, -62 + i * 8], [4, -76 + i * 10], [10, 0]], i % 2 ? g : "#2f7fb4", { b: 3.4 }))), plaque([[254, 46], [296, 20], [346, 30], [364, 70], [334, 104], [276, 98], [250, 78]], "#3f9fd0", { b: 9, refl: 0.24 }), plaque([[262, 50], [262, 74], [206, 84], [152, 76]], g, { b: 5 }), plaque([[262, 80], [286, 92], [216, 98], [170, 88]], fonce(g, 0.15), { b: 4 }), oeil(306, 58, 15, "#fff0a8", "#3f9fd0", { a: 6, f: 0.2 }),
    S.trace("M190 92L190 140Q190 172 172 172Q158 170 162 156", "none", { t: M.acierS, w: 13 }), S.trace("M190 92L190 140Q190 170 173 169", "none", { t: M.acierC, w: 6 }), plaque(ngone(190, 104, 15, 8, 22), M.laiton, { b: 4 }))],
  ["accessoire", () => j(S.vapeur([[570, 262, 18], [586, 238, 23], [570, 210, 26]], { op: 0.9 }))],
])); };

/** Les assassins de la secte : deux capuches sur pattes de lames. */
export const assassins = () => {
  const lame = (pts, w, c) => j(pts.slice(0, -1).map((p, i) => i < pts.length - 2 ? poutre(...p, ...pts[i + 1], w * (1 - i * 0.15), c, w * 0.7) : S.avec({}, () => { const q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; return plaque([[p[0] + u[0] * w * 0.55, p[1] + u[1] * w * 0.55], [p[0] * 0.5 + q[0] * 0.5 + u[0] * w * 0.42, p[1] * 0.5 + q[1] * 0.5 + u[1] * w * 0.42], q, [p[0] - u[0] * w * 0.4, p[1] - u[1] * w * 0.4]], M.acierC, { b: w * 0.18 }); })), pts.slice(0, -1).map((p, i) => plaque(ngone(...p, w * (0.6 - i * 0.08), 8, 22), "#c0405a", { b: w * 0.12 })));
  const capuche = (c, l) => j(plaque([[-70, 84], [-86, 0], [-70, -66], [-10, -128], [44, -86], [78, -10], [76, 86], [0, 110]], fonce(c, 0.1), { b: 9, refl: 0.18 }), poly([[-62, 66], [-70, 0], [-54, -48], [-16, -84], [22, -46], [32, 10], [22, 70], [-18, 84]], "#1a1238"), plaque([[-64, 72], [-74, 0], [-58, -52], [-16, -92], [26, -50], [36, 10], [26, 76], [20, 70], [28, 10], [18, -44], [-16, -80], [-50, -44], [-64, 0], [-56, 66]], "#c0405a", { b: 3 }),
    plaque([[-58, 22], [-20, 30], [24, 22], [20, 66], [-18, 82], [-52, 62]], "#8a2f56", { b: 5 }), [[-42, -2, 10], [2, -4, -12]].map(([x, y, a]) => avec({ x, y, r: a }, () => j(poly([[-17, -2], [0, -10], [17, -4], [8, 8], [-10, 8]], l), poly([[-8, -1], [2, -6], [8, -1], [2, 4]], "#ffffff"), lueur(0, 0, 46, l, 0.8)))));
  const V = "#6dffc0"; return S.dessin([
    ["fond2", () => j(sol(330, 296, 18), // le grand, en embuscade
      lame([[480, 330], [590, 300], [626, 430], [612, 600]], 34, "#3f3a78"), lame([[380, 330], [300, 280], [270, 420], [300, 600]], 34, "#3f3a78"), S.pans([[340, 250], [420, 240], [500, 250], [560, 280]], [[330, 560], [410, 590], [500, 586], [586, 550]], "#4a4390"), lame([[450, 400], [540, 440], [520, 520], [536, 602]], 30, "#4a4390"),
      plaque([[352, 230], [512, 230], [550, 330], [500, 440], [382, 440], [326, 330]], "#4a4390", { b: 11, riv: 3.6 }), rouage(432, 354, 34, 12, "#c0405a", { creux: "#1a1238" }), lampe(432, 354, 12, V), avec({ x: 432, y: 160, s: 1.12 }, () => capuche("#4a4390", V)),
      // encensoir-horloge au bout d'une chaîne
      lame([[352, 262], [270, 200], [240, 126]], 28, "#3f3a78"), S.trace("M240 126Q190 60 132 104", "none", { t: "#8f9ac0", w: 5, tirets: "9 5" }), cadran(126, 134, 30, 40, { c: "#c0405a" }), lueur(126, 134, 70, V, 0.6))],
    ["corps", () => j( // le petit, ramassé, prêt à bondir
      lame([[300, 470], [392, 430], [420, 520], [398, 604]], 32, "#2f6f7a"), lame([[180, 470], [90, 420], [48, 510], [66, 604]], 32, "#2f6f7a"), lame([[270, 500], [330, 520], [318, 604]], 28, "#3f8a92"), lame([[210, 500], [160, 530], [172, 604]], 28, "#3f8a92"),
      S.pans([[176, 412], [232, 400], [300, 410], [350, 436]], [[150, 520], [226, 548], [300, 540], [372, 506]], "#3f8a92"), plaque([[176, 412], [312, 412], [342, 470], [300, 530], [190, 530], [148, 470]], "#3f8a92", { b: 9, riv: 3 }), avec({ x: 236, y: 380, s: 0.92, r: -8 }, () => capuche("#3f8a92", "#ffd35c")),
      lame([[160, 440], [104, 380], [18, 336]], 26, "#2f6f7a"), lame([[312, 440], [356, 366], [330, 286]], 26, "#2f6f7a"))],
  ]);
};

/** Le cerf blanc : acier de nacre, ramure de paratonnerres où dorment des lampes. */
export const cerf = () => { const b = "#e6eefb", o = M.or, P = "#c3d2f2";
  const bois = (k) => { const R = [[0, 0], [22, -58], [10, -118], [42, -178]], br = [[1, -44, -40], [2, -62, -20], [2, 40, -46], [3, -34, -38], [3, 24, -44]]; return j(R.slice(1).map((q, i) => poutre(...R[i], ...q, 17 - i * 3.4, o, 13 - i * 3.4)), br.map(([i, dx, dy], n) => { const [x, y] = R[i]; return [poutre(x, y, x + dx, y + dy, 10, o, 4), lampe(x + dx, y + dy, 6.5, M.cyan, { halo: 4, douille: null })]; }), R.slice(1, 3).map(([x, y]) => rouage(x, y, 13, 8, "#ffe9a8", { plein: 1 }))); };
  return S.dessin(cadre({ x: 62, y: 112, s: 0.815 }, [
    ["aura", () => j(lueur(300, 300, 320, "#d6f0ff", 0.6), poly(ngone(236, 170, 178, 28), "none", { t: "#fff6cf", w: 3, op: 0.6 }), suite(14, (i) => etoile(236 + 178 * Math.cos(S.rad(i * 25.7)), 170 + 178 * Math.sin(S.rad(i * 25.7)), i % 2 ? 6 : 10, "#ffffff", { op: 0.8 })), sol(330, 230, 16))],
    ["corps", () => j(
      patte([[470, 372], [524, 448], [480, 520], [496, 590]], 44, P, { rot: o, bout: sabot }), patte([[290, 388], [300, 470], [262, 520], [270, 590]], 40, P, { rot: o, bout: sabot }),
      meche(520, 300, 566, 270, 580, 330, 40, b, { eclat: "#ffffff", t: 1 }),
      plaque([[232, 268], [300, 262], [420, 284], [514, 288], [548, 344], [520, 402], [420, 398], [330, 424], [262, 412], [220, 346]], b, { b: 15, refl: 0.5, riv: 3.6 }), plaque([[330, 300], [430, 304], [448, 346], [420, 380], [344, 388], [316, 344]], o, { b: 7 }), poly([[342, 312], [424, 314], [436, 346], [414, 370], [350, 376], [330, 344]], "#2f4f86"), rouage(362, 346, 26, 11, o, { creux: "#2f4f86" }), rouage(404, 340, 21, 9, M.acierC, { creux: "#2f4f86" }), lueur(384, 344, 100, M.cyan, 0.6),
      patte([[490, 356], [560, 440], [522, 514], [544, 592]], 50, b, { rot: o, bout: sabot }), patte([[272, 378], [252, 456], [178, 470], [172, 540]], 44, b, { rot: o, bout: sabot }))],
    ["tete", () => j(
      avec({ x: 236, y: 122, r: 14 }, () => S.lumiere({ cleC: "#fff6cf" }, () => bois())),
      // cou en écailles, collier
      suite(6, (i) => { const t = i / 5, x = 290 - t * 62, y = 330 - t * 166, w = 74 - t * 28; return plaque([[x - w, y - 8], [x - w * 0.2, y - 36], [x + w * 0.9, y - 16], [x + w * 0.94, y + 26], [x - w * 0.1, y + 18], [x - w * 0.92, y + 36]], i % 2 ? P : b, { b: 6, refl: 0.3 }); }), S.trace("M206 246Q250 290 306 246", "none", { t: "#8a5a1a", w: 9 }), S.trace("M206 246Q250 290 306 246", "none", { t: o, w: 6 }), cadran(254, 286, 20, -40),
      plaque([[252, 130], [300, 104], [330, 108], [292, 146]], b, { b: 5 }), plaque([[272, 128], [300, 114], [314, 114], [286, 138]], "#f0b8c4", { b: 2.6 }),
      plaque([[180, 104], [230, 92], [272, 122], [266, 172], [216, 186], [158, 214], [112, 212], [104, 188], [146, 152]], b, { b: 10, refl: 0.5 }), plaque([[112, 212], [104, 188], [126, 170], [146, 196], [142, 213]], "#aebfe6", { b: 5 }), poly(ngone(118, 192, 5, 6), "#2f3f76"), plaque([[186, 108], [228, 98], [214, 128], [170, 156], [152, 154]], "#ffffff", { b: 4 }),
      plaque(ngone(208, 146, 17, 10), o, { b: 4 }), poly(ngone(208, 146, 11.5, 10), S.grad([[0, "#1a2a6a"], [1, "#4fe6ff"]])), poly(ngone(204, 141, 4, 6), "#ffffff"), ligne([[186, 141], [206, 128], [230, 136]], "#24305e", 3.4), avec({ x: 208, y: 122, r: 6 }, () => S.lumiere({ cleC: "#fff6cf" }, () => bois())), etoile(206, 114, 16, "#ffe27a"))],
  ])); };
const sabot = (x, y) => plaque([[x - 18, y - 16], [x + 14, y - 16], [x + 20, y + 14], [x - 26, y + 14]], M.or, { b: 5 });

/** Les cultistes : trois cloches à capuche autour d'un réacteur vert. */
export const cultistes = () => { const V = "#5dffa0"; const vert = ["#f2fff0", "#7dffae", "#1f9a6a"];
  const fidele = (c, { l = V, bras = 1 } = {}) => j(
    plaque([[-64, -60], [64, -60], [118, 236], [96, 262], [-96, 262], [-118, 236]], c, { b: 12, refl: 0.16, riv: 3.4 }), suite(3, (i) => plaque([[-74 - i * 16, 40 + i * 76], [74 + i * 16, 40 + i * 76], [77 + i * 16, 56 + i * 76], [-77 - i * 16, 56 + i * 76]], M.laiton, { b: 4 })), rouage(0, -8, 27, 11, M.laiton, { creux: "#1d1840" }), lampe(0, -8, 9, l),
    bras && paire((k) => j(patte([[66, -40], [118, -76], [112, -150]], 34, fonce(c, 0.06), { rot: M.laiton }), avec({ x: 112, y: -166, s: 0.5, r: 12 }, () => A.mainOuverte(M.laiton, { manche: false, coeur: l }))), 0),
    plaque([[-74, -40], [-82, -110], [-56, -166], [0, -226], [56, -166], [82, -110], [74, -40], [0, -14]], c, { b: 11, refl: 0.2 }), poly([[-50, -54], [-56, -108], [-36, -146], [0, -174], [36, -146], [56, -108], [50, -54], [0, -34]], "#17143a"), plaque([[-34, -128], [34, -128], [38, -92], [20, -56], [-20, -56], [-38, -92]], M.laiton, { b: 6 }), poly([[-24, -100], [0, -116], [24, -100], [0, -84]], S.gradR([[0, "#ffffff"], [0.5, l], [1, "#1f7a5a"]])), poly([[-3, -110], [3, -110], [3, -90], [-3, -90]], "#17143a"), suite(3, (i) => ligne([[-12 + i * 12, -76], [-12 + i * 12, -62]], "#6a4a1a", 3)), lueur(0, -100, 80, l, 0.6));
  return S.dessin([
    ["fond2", () => j(sol(320, 304, 20), lueur(320, 330, 320, V, 0.55), avec({ x: 320, y: 336, s: 0.98 }, () => fidele("#6a4aa8")))],
    ["corps", () => j(avec({ x: 122, y: 404, s: 0.76, r: -3 }, () => fidele("#3f5fa8", { bras: 0 })), avec({ x: 518, y: 404, s: 0.76, r: 3 }, () => fidele("#8a3f8a", { bras: 0 })), patte([[176, 390], [226, 420], [246, 470]], 26, "#3f5fa8", { rot: M.laiton }), patte([[464, 390], [414, 420], [394, 470]], 26, "#8a3f8a", { rot: M.laiton }))],
    ["tenue", () => j( // le réacteur
      flamme(320, 480, 138, 118, -10, ["#1f9a6a", "#3fd88a", "#a6ffc4", "#f6fff2"]), lueur(320, 420, 200, V, 0.9), paire(() => tuyau([[380, 540], [440, 560], [500, 560], [540, 590]], 18, M.cuivre, { bagues: [1, 2] }), 320), plaque([[228, 470], [412, 470], [436, 500], [396, 570], [404, 602], [236, 602], [244, 570], [204, 500]], M.laiton, { b: 11, riv: 4, refl: 0.24 }), fournaise([[270, 512], [370, 512], [380, 532], [360, 560], [280, 560], [260, 532]], { barres: 5, vert: 1, cadre: 7, c: M.cuivre, feu: vert }))],
  ]); };

/** Le bâton vivant : un serpent de cuivre à gueule de forge, qui gobe les flammes. */
export const baton = () => { const c = "#b8683a", v = "#5fae5a";
  const L = suite(22, (i) => { const t = i / 21; return [330 + Math.sin(t * 5.4 + 0.5) * (96 - t * 22), 566 - t * 372]; });
  return S.dessin([
    ["aura", () => j(sol(330, 250, 18), lueur(170, 200, 240, M.feu, 0.55))],
    ["corps", () => j( // racines-serres
      [[330, 560, 220, 540, 150, 604], [330, 560, 270, 580, 250, 606], [350, 560, 450, 530, 540, 604], [350, 560, 420, 580, 430, 606], [340, 540, 520, 480, 566, 540]].map((m) => meche(...m, 52, fonce(c, 0.1), { eclat: "#ffd9a0", t: 1, bout: 5 })),
      L.slice(1).map((q, i) => { const p = L[i], w = 74 - i * 0.9; return i % 4 === 3 ? tube(...p, ...q, w * 1.18, M.laiton) : poutre(...p, ...q, w, i % 2 ? c : clair(c, 0.1)); }),
      fournaise(ngone(L[6][0], L[6][1], 21, 8, 22), { barres: 2, cadre: 7, c: M.laiton, halo: 2.4 }), fournaise(ngone(L[11][0], L[11][1], 18, 8, 22), { barres: 2, cadre: 6, c: M.laiton, halo: 2.4 }), lampe(L[15][0], L[15][1], 9, M.feu),
      // un bras-rameau qui tient une torche, feuilles de tôle
      patte([[410, 392], [500, 356], [520, 276]], 30, c, { rot: M.laiton }), tube(520, 290, 526, 214, 17, M.cuivreS), tube(526, 224, 528, 206, 34, M.laiton), flamme(528, 206, 104, 52, 12), lueur(528, 160, 100, M.feu, 0.6), [[470, 360, 40], [448, 372, 150], [534, 300, 80]].map(([x, y, r]) => avec({ x, y, r }, () => plaque([[0, 0], [14, -18], [6, -46], [-10, -20]], v, { b: 3.4 }))))],
    ["eclat", () => j( // le fleuve de feu avalé
      [["#ec4a1f", 62], ["#ff8a2a", 44], ["#ffd257", 26], ["#fff6c8", 11]].map(([k, w]) => S.trace("M76 566C10 500 120 430 66 350C20 270 40 206 104 196C140 188 160 210 214 188", "none", { t: k, w, cap: "round" })), [[104, 470, 60, 30], [96, 330, 56, 26], [26, 330, 50, 26], [134, 226, 40, 22]].map(([x, y, h, w]) => flamme(x, y, h, w, -10)), lueur(80, 300, 190, M.feu, 0.6), plaque([[24, 552], [128, 552], [108, 590], [118, 604], [34, 604], [44, 590]], M.cuivre, { b: 7, riv: 2.6 }))],
    ["tete", () => j( // tête de crosse, mâchoires ouvertes
      suite(5, (i) => avec({ x: 330 + i * 14, y: 120 + i * 20, r: 20 + i * 22 }, () => plaque([[-14, 10], [-9, -54 + i * 5], [5, -74 + i * 7], [15, 8]], i % 2 ? M.laiton : c, { b: 4 }))),
      plaque([[196, 216], [300, 212], [378, 196], [372, 244], [300, 264], [214, 252]], fonce(c, 0.16), { b: 8 }), poly([[206, 176], [310, 170], [330, 206], [300, 222], [208, 222]], S.gradR([[0, "#fff6c8"], [0.5, M.feu], [1, "#8a2a2a"]], 20, 50, 80)), dents(206, 216, 296, 214, 5, -20), plaque([[182, 164], [196, 120], [250, 86], [330, 80], [392, 122], [396, 190], [360, 216], [322, 194], [300, 172], [212, 182]], c, { b: 12, riv: 3.6, refl: 0.24 }), dents(200, 178, 298, 172, 5, 22), plaque([[182, 164], [196, 120], [226, 104], [232, 150], [212, 182]], M.laiton, { b: 6 }), poly(ngone(204, 142, 6, 6), "#5a2a2a"), oeil(294, 128, 23, "#ffd35c", c, { a: 16, f: 0.24 }), avec({ x: 368, y: 96, r: 30 }, () => [poutre(0, 0, 4, -54, 9, c, 5), plaque([[4, -46], [28, -68], [18, -98], [-4, -72]], v, { b: 4 })]))],
  ]); };
