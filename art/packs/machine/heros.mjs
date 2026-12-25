// La Chamane, le Prince, Aldric et Ysaline.
import * as S from "./style.mjs";
import * as A from "./armure.mjs";
import { visage, PEAUX, tourne } from "./visage.mjs";
const { M, plaque, poly, rect, ngone, tube, poutre, piston, rouage, lampe, fournaise, cadran, tuyau, lueur, avec, paire, suite, j, clair, fonce, mel, ligne } = S;
const devant = (l, t, f) => avec({ f: tourne(l, t, 92, 175) }, f);

export const chamane = (opts) => {
  const or = "#f9c62e", roux = "#d2552a", T = { x: 258, y: 222, s: 1.05 }, vert = "#1f9a94", E = "#fff27a";
  // chouette-totem : un casque à bec, deux lampes rondes, une crête de plumes de tôle
  const totem = () => j(
    suite(9, (i) => avec({ x: 0, y: -84, r: -64 + i * 16 }, () => plaque([[-13, 0], [-17, -58 - (4 - Math.abs(i - 4)) * 8], [0, -92 - (4 - Math.abs(i - 4)) * 10], [17, -58 - (4 - Math.abs(i - 4)) * 8], [13, 0]], [or, vert, M.cuivre][i % 3], { b: 5 }))),
    plaque([[-82, -46], [-74, -96], [-40, -124], [40, -124], [74, -96], [82, -46], [48, -62], [16, -58], [0, -30], [-16, -58], [-48, -62]], or, { b: 8, riv: 2.6, refl: 0.26 }),
    plaque([[-15, -100], [15, -100], [17, -64], [0, -28], [-17, -64]], M.cuivre, { b: 5, refl: 0.3 }), paire(() => lampe(42, -90, 17, M.cyan, { douille: M.cuivre }), 0));
  return A.monte(opts, {
    fond: () => A.fond("ruche", ["#e2fbff", "#4fb4d8", "#1f5a9c"], { metal: M.laiton }),
    cape: () => j(paire(() => S.pans([[300, 300], [360, 306], [430, 340], [520, 380]], [[330, 540], [430, 540], [520, 540], [590, 500]], vert)),
      // petit totem dorsal
      avec({ x: 92, y: 300 }, () => j(tube(0, 220, 0, -60, 20, M.cuivre), [0, 1, 2].map((i) => avec({ y: -10 - i * 54, s: 1 - i * 0.1 }, () => j(plaque(rect(-32, -26, 64, 50, 10), [vert, or, M.cuivre][i], { b: 6 }), paire(() => lampe(13, -6, 7, [E, M.cyan, E][i], { halo: 2 }), 0), plaque([[-7, 2], [7, 2], [0, 16]], M.blanc, { b: 2 })))), paire(() => plaque([[28, -126], [62, -160], [46, -112]], or, { b: 4 }), 0)))),
    corps: () => j(A.colDos(M.cuivre, { l: 82, h: 52 }), A.cou(PEAUX.hale, { ...T, l: 27 })),
    dos: () => avec(T, () => j(A.coque(M.cuivre, { l: 78, h: 112, bas: 40 }), A.meches([[-50, -50, -84, -10, -78, 60, 40], [50, -50, 84, -10, 80, 56, 40]], roux))),
    tenue: () => j(A.plastron(or, { bord: M.cuivre, cy: 436 }), S.pans([[150, 330], [200, 340], [250, 372], [300, 420]], [[130, 540], [180, 540], [226, 540], [272, 540]], vert), lueur(256, 360, 120, M.feu, 0.35),
      paire((cote) => A.epauliere(or, { cote, x: 396, y: 350, s: 0.92, lames: 3, bord: M.cuivre, lampeC: M.cyan })), A.colDevant(M.cuivre, { l: 92, y: 306, h: 28 }),
      suite(5, (i) => S.rivet(200 + i * 28, 338 + (2 - Math.abs(i - 2)) * 13, 9, [E, M.blanc, vert, M.blanc, E][i]))),
    tete: () => avec(T, () => visage({ femme: true, jeune: 0.7, peau: "hale", iris: "#9a5a22", lacet: 15, sourcil: { c: "#a8431c", a: 4, e: 5.5 }, bouche: { s: 0.55, biais: 0.3 }, joues: 0.35,
      sous: () => [-1, 1].map((k) => suite(3, (i) => poly([[k * 20, 19 + i * 7], [k * (48 - i * 4), 13 + i * 8], [k * (48 - i * 4), 17 + i * 8], [k * 20, 22.5 + i * 7]], "#fff8e0"))), sur: () => poly([[-3, -62], [4, -62], [2, -36], [-1, -36]], "#fff8e0") })),
    cheveux: () => j(avec(T, () => devant(15, 3, () => j(A.meches([[-34, -64, -60, -40, -60, 4, 26], [34, -64, 60, -40, 60, 6, 26], [-14, -64, -34, -48, -48, -28, 20], [16, -64, 36, -48, 50, -28, 20]], roux), totem()))),
      A.tresse(A.courbe([192, 250], [168, 330], [196, 448], 11), 38, roux), A.tresse(A.courbe([330, 252], [352, 320], [332, 440], 10), 38, roux)),
    main: () => j(tuyau([[300, 520], [350, 480], [404, 500], [424, 440]], 11, M.cuivre, { courbe: 1 }), avec({ x: 418, y: 352, r: 9, s: 1 }, () => A.mainOuverte(M.cuivre, { bras: 6, coeur: E, doigts: "#f0a868" })),
      S.eclair([[398, 262], [380, 236], [402, 220], [384, 188], [410, 160]], 5, E), S.eclair([[446, 262], [468, 236], [452, 214], [474, 186]], 4, E), lueur(420, 250, 110, E, 0.6)),
  });
};

export const prince = (opts) => {
  const r = "#e0364c", noir = "#262545", T = { x: 262, y: 220, s: 1.04 };
  const eventail = () => suite(9, (i) => { const k = i - 4; return avec({ x: 256, y: 352, r: k * 19 }, () => j(plaque([[-17, -60], [-27, -210 + Math.abs(k) * 9], [0, -262 + Math.abs(k) * 13], [27, -210 + Math.abs(k) * 9], [17, -60]], i % 2 ? r : fonce(r, 0.22), { b: 6, refl: 0.22 }), plaque([[-7, -206 + Math.abs(k) * 9], [0, -240 + Math.abs(k) * 13], [7, -206 + Math.abs(k) * 9], [0, -180]], M.or, { b: 2.5 }))); });
  return A.monte(opts, {
    fond: () => A.fond("soleil", ["#ffffff", "#8fdcd8", "#2c7f98"], { n: 18, metal: M.or }),
    cape: () => j(paire(() => S.pans([[330, 320], [410, 330], [480, 350], [560, 372]], [[360, 540], [450, 540], [530, 540], [600, 500]], fonce(r, 0.12))), eventail()),
    corps: () => j(A.cou(PEAUX.pale, { ...T, l: 28 })),
    dos: () => avec(T, () => A.coque(noir, { l: 72, h: 96, bas: 26 })),
    tenue: () => j(A.plastron(noir, { bord: M.or, foyer: false, l: 104 }), paire(() => plaque([[262, 372], [288, 322], [352, 332], [330, 400], [288, 540], [262, 540]], r, { b: 6, refl: 0.3 })), lueur(256, 380, 110, M.feu, 0.35),
      paire((cote) => A.epauliere(r, { cote, x: 394, y: 352, s: 0.86, lames: 3, r: -6, bord: M.or, lampeC: M.feuC })), A.colDevant(noir, { l: 84, y: 300, h: 26, bord: M.or }),
      // collier : clef, engrenage, boussole
      S.trace("M186 326Q256 420 326 326", "none", { t: "#8a5a1a", w: 6 }), S.trace("M186 326Q256 420 326 326", "none", { t: M.or, w: 3.4 }),
      avec({ x: 216, y: 374, r: 14 }, () => j(tube(0, 8, 0, 44, 6, M.or), poly(ngone(0, 0, 10, 8), "none", { t: M.or, w: 6 }), poly(rect(2, 32, 11, 5), M.or), poly(rect(2, 40, 9, 5), M.or))), rouage(256, 394, 20, 9, M.cuivre, { plein: 1 }), cadran(300, 378, 17, 60)),
    tete: () => avec(T, () => visage({ peau: "pale", jeune: 0.5, iris: "#3a3f66", lacet: 20, tangage: 5, machoire: 0.75, nez: 0.9, sourcil: { c: "#1d1b38", a: 3, e: 6.5, d: 4 }, bouche: { s: 0.5, biais: 0.9, l: 15 }, ouvre: [0.92, 0.88], joues: 0.25, regard: [1, 0] })),
    cheveux: () => avec(T, () => devant(20, 4, () => A.meches([[42, -78, 84, -92, 92, -40, 34], [56, -54, 86, -40, 78, 10, 26], [-52, -56, -78, -30, -66, 18, 24], [-48, -74, -86, -84, -92, -52, 28], [6, -92, 50, -138, 96, -104, 44], [-20, -92, 4, -150, 62, -140, 46], [-44, -80, -48, -136, 4, -146, 42], [-30, -98, -66, -78, -60, -24, 30], [0, -104, -40, -76, -34, -34, 30], [26, -104, 26, -66, 58, -20, 40]], "#2b2a52", "#a9b4ff", 0.16, "#7a5ab0"))),
    main: () => avec({ x: 92, y: 392, r: -7, s: 0.92 }, () => j(
      plaque([[-9, -50], [-9, -312], [0, -346], [9, -312], [9, -50]], M.acierC, { b: 4 }), poly([[-1, -56], [-1, -312], [1, -312], [1, -56]], "#ffffff"),
      suite(7, (i) => avec({ y: -50, r: -90 + i * 30 }, () => plaque(rect(-7, -48, 14, 18), M.or, { b: 3 }))), plaque([[-40, -46], [-36, -66], [-18, -84], [18, -84], [36, -66], [40, -46]], M.or, { b: 5 }), lampe(0, -62, 8, "#ff5a78"),
      paire(() => [tuyau([[20, -84], [26, -112], [14, -130]], 7, M.cuivre), plaque(rect(25, -46, 14, 34, 4), "#9ff0e0", { b: 3 })], 0), A.poing(r, { bras: 14, articul: M.or }))),
  });
};

export const mercenaire = (opts) => {
  const g = "#9db2c8", T = { x: 250, y: 214, s: 1.07 };
  return A.monte(opts, {
    fond: () => A.fond("orgue", ["#ffe9cf", "#ef9a6c", "#93424a"], { metal: M.laiton }),
    cape: () => j(paire((k) => A.echappement(404, 268, -80, 2, "#8593a8", 96, 34)),
      // espadon couché derrière l'épaule
      avec({ x: 372, y: 330, r: -54 }, () => j(plaque([[-27, -20], [-27, -400], [0, -446], [27, -400], [27, -20]], M.acierC, { b: 11, refl: 0.3 }), plaque([[-6, -30], [-6, -330], [6, -330], [6, -30]], M.acierS, { b: 3 }), suite(3, (i) => S.rivet(0, -60 - i * 90, 5))))),
    corps: () => j(A.colDos(g, { l: 104, h: 60 }), A.cou(PEAUX.mate, { ...T, l: 38 })),
    dos: () => avec(T, () => A.coque(fonce(g, 0.2), { l: 80, h: 104, bas: 44 })),
    tenue: () => j(A.plastron(g, { bord: "#77879d", cy: 446, l: 132 }), paire(() => piston(338, 480, 364, 372, 28, "#8a97a8")), lueur(256, 370, 130, M.feu, 0.4),
      paire((cote) => A.epauliere(g, { cote, x: 416, y: 338, s: 1.2, bord: "#c65a3e", lampeC: M.feu, riv: 4.4 })),
      A.colDevant(g, { l: 116, y: 306, h: 58, v: 18, bord: "#77879d" }), A.colDevant(clair(g, 0.1), { l: 98, y: 296, h: 34, v: 20, bord: "#c65a3e" }), poly([[290, 352], [312, 346], [316, 358], [298, 366]], fonce(g, 0.3)),
      // trois rubans, trois employeurs
      [["#2f8fd8", "#ffffff"], ["#f2c230", "#d8402c"], ["#3faa6a", "#ffffff"]].map(([a, b], i) => avec({ x: 60 + i * 27, y: 372 + i * 6, r: 6 - i * 5 }, () => j(plaque([[-11, 0], [11, 0], [13, 96 - i * 8], [0, 82 - i * 8], [-13, 96 - i * 8]], a, { b: 2.5 }), poly([[-3.5, 3], [3.5, 3], [4, 84 - i * 8], [-4, 84 - i * 8]], b), S.rivet(0, 4, 5))))),
    tete: () => avec(T, () => visage({ peau: "mate", iris: "#6f93b4", lacet: -14, tangage: 2, age: 0.6, machoire: 1.15, nez: 1.12, ouvre: [0.74, 0.74], sourcil: { c: "#8d93a4", a: -2, e: 8 }, bouche: { s: 0.12, biais: 0.4, l: 16 }, joues: 0.2, barbe: { t: 1, c: "#6b6f86" },
      sur: ({ H }) => [poly([[36, -34], [40, -34], [47, -4], [43, -4]], H), poly([[44, 4], [47, 4], [48, 18], [46, 18]], H)] })),
    cheveux: () => avec(T, () => devant(-14, 3, () => j(poly([[-60, -22], [-66, -66], [-42, -102], [0, -112], [44, -102], [68, -66], [60, -22], [54, -58], [30, -76], [-30, -76], [-54, -58]], "#767d92"), A.meches([[-50, -50, -66, -44, -62, -12, 20], [52, -50, 68, -44, 62, -10, 20], [-46, -74, -76, -88, -70, -56, 26], [44, -78, 74, -92, 74, -58, 26], [-34, -88, -60, -118, -34, -124, 28], [-12, -96, -30, -130, 2, -134, 30], [14, -96, 4, -130, 36, -128, 30], [36, -90, 40, -118, 62, -106, 26], [-24, -92, -46, -84, -50, -60, 22], [2, -98, -22, -82, -24, -66, 24], [28, -96, 6, -82, 6, -66, 24], [46, -84, 32, -76, 34, -60, 20]], "#a3aabd", "#ffffff", 0.3)), paire(() => A.oreille(g, { x: 76, bord: "#77879d", l: M.feu }), 0))),
    main: () => avec({ x: 392, y: 348, r: -54, s: 1 }, () => j(tube(0, 100, 0, -10, 18, "#7a4a34"), plaque(ngone(0, 112, 17, 8), M.laiton, { b: 4 }), plaque([[-74, -56], [-64, -72], [64, -72], [74, -56], [60, -44], [-60, -44]], "#77879d", { b: 5, riv: 2.4 }), A.poing(g, { bras: 62, articul: "#c65a3e" }))),
  });
};

export const eclaireuse = (opts) => {
  const v = "#5cb947", T = { x: 256, y: 222, s: 1.04 }, noir = "#2c2440";
  return A.monte(opts, {
    fond: () => A.fond("iris", ["#fff4e6", "#f5a79c", "#a84a74"], { n: 11, metal: M.laiton }),
    cape: () => j(paire(() => S.pans([[320, 300], [390, 320], [460, 350], [550, 390]], [[340, 540], [430, 540], [520, 540], [600, 520]], fonce(v, 0.1))),
      // arc à poulies
      avec({ x: 432, y: 280, r: 8 }, () => j(ligne([[-28, -196], [-46, 0], [-28, 196]], "#eafcff", 3), S.trace("M-28 -196Q50 -150 28 -40L28 40Q50 150 -28 196", "none", { t: fonce(M.laiton, 0.7), w: 21 }), S.trace("M-28 -196Q50 -150 28 -40L28 40Q50 150 -28 196", "none", { t: M.laiton, w: 16 }), S.trace("M-30 -194Q44 -150 24 -40L24 40Q44 150 -30 194", "none", { t: "#ffe9a8", w: 4 }), rouage(-28, -192, 24, 10, M.cuivre), rouage(-28, 192, 24, 10, M.cuivre), lampe(20, -92, 8, "#b8ff7a"), lampe(20, 92, 8, "#b8ff7a")))),
    corps: () => j(A.cou(PEAUX.brune, { ...T, l: 27 })),
    dos: () => avec(T, () => plaque([[-94, 96], [-104, -10], [-88, -86], [-40, -134], [10, -172], [44, -134], [92, -84], [104, -10], [94, 96]], fonce(v, 0.3), { b: 8 })),
    tenue: () => j(A.plastron(fonce(v, 0.12), { cy: 440, feu: ["#f6ffd0", "#a8f060", "#3aa050"] }), A.sangle(340, 344, 250, 540, 22), paire((cote) => A.epauliere(v, { cote, x: 392, y: 356, s: 0.88, lames: 3, lampeC: "#b8ff7a" })), A.colDevant(v, { l: 98, y: 306, h: 30 })),
    tete: () => avec(T, () => visage({ femme: true, jeune: 0.8, peau: "brune", iris: "#7a5a24", lacet: -16, tangage: 1, machoire: 0.62, sourcil: { c: "#221a34", a: 4, e: 5.5 }, bouche: { s: -0.12 }, joues: 0.25, regard: [-1.5, 0] })),
    cheveux: () => avec(T, () => devant(-16, 2, () => j(A.meches([[-46, -62, -72, -36, -62, 0, 26], [46, -62, 72, -36, 62, 4, 26], [-22, -84, -52, -66, -52, -24, 30], [4, -88, -26, -66, -30, -38, 28], [18, -88, 24, -60, 4, -36, 28], [36, -84, 50, -60, 38, -28, 28]], noir, "#8a7ad8", 0.2, "#7a4a8a"),
      // capuche de tôle : lames emboîtées et arête
      paire(() => [plaque([[50, 96], [66, 40], [66, -30], [42, -80], [0, -96], [0, -176], [46, -138], [94, -86], [106, -8], [98, 98]], v, { b: 8, refl: 0.2, riv: 2.4 }), plaque([[50, 96], [66, 40], [66, -30], [42, -80], [0, -96], [0, -106], [48, -90], [76, -32], [76, 42], [60, 98]], M.laiton, { b: 3 })], 0), plaque([[-9, -178], [9, -178], [8, -96], [0, -84], [-8, -96]], M.laiton, { b: 4 }),
      // plume-antenne
      avec({ x: 82, y: -70, r: 34 }, () => j(poly([[-2, 0], [2, 0], [2, -110], [-2, -110]], M.laiton), suite(6, (i) => [plaque([[1, -16 - i * 15], [20 - i * 2, -34 - i * 15], [18 - i * 2, -46 - i * 15], [1, -30 - i * 15]], i % 2 ? "#ff8a5a" : "#ffd35c", { b: 2.4 }), plaque([[-1, -16 - i * 15], [-20 + i * 2, -34 - i * 15], [-18 + i * 2, -46 - i * 15], [-1, -30 - i * 15]], i % 2 ? "#e8603a" : "#f4b53c", { b: 2.4 })]))), rouage(82, -66, 17, 9, M.cuivre, { plein: 1 })))),
    main: () => avec({ x: 112, y: 398, r: -24, s: 0.92 }, () => j( // longue-vue
      avec({ r: 0 }, () => j(tube(0, 60, 0, -60, 34, M.laiton), tube(0, -50, 0, -120, 46, M.cuivre), tube(0, -112, 0, -128, 56, M.laiton), poly(ngone(0, -129, 25, 10, 0, 9), S.grad([[0, "#ffffff"], [1, "#58c8ee"]])), tube(0, 58, 0, 74, 42, M.cuivre))), A.poing(v, { bras: 40 }))),
  });
};
