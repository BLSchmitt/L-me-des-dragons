// Pierre, le charpentier : quatre armures-machines pour un même homme (bruns en bataille, barbe courte, yeux verts).
import * as S from "./style.mjs";
import * as A from "./armure.mjs";
import { visage, PEAUX, tourne } from "./visage.mjs";
const { M, plaque, poly, rect, ngone, tube, poutre, piston, rouage, lampe, fournaise, cadran, tuyau, lueur, avec, paire, suite, j, meche, rivets, clair, fonce } = S;
const BRUN = "#7a4a2c";
const T = { x: 252, y: 214, s: 1.07 };
const homme = (o = {}) => visage({ iris: "#3f9f5c", barbe: { c: "#6e4129", f: 0.45 }, sourcil: { c: "#53301f", a: 1.5, e: 8 }, bouche: { s: 0.45 }, joues: 0.4, ...o });
/** Mèches couchées par le vent, de la droite vers la gauche. */
const MECHES = [[56, -50, 92, -70, 100, -98, 30], [48, -78, 90, -104, 84, -140, 36], [22, -88, 46, -136, 14, -160, 44], [-8, -88, -14, -136, -62, -150, 46], [-34, -78, -62, -118, -108, -122, 42], [-50, -58, -92, -84, -122, -72, 34], [-56, -40, -88, -44, -104, -22, 24],
  [56, -84, 72, -50, 60, -14, 24], [44, -98, 52, -58, 30, -30, 34], [22, -102, 12, -60, -14, -34, 38], [-6, -100, -34, -70, -48, -30, 36], [-26, -92, -62, -64, -66, -8, 30]];
const tignasse = (L, c = BRUN) => j(poly([[-62, -20], [-70, -62], [-46, -104], [0, -118], [48, -106], [70, -66], [62, -20], [54, -52], [10, -66], [-38, -56]], fonce(c, 0.35)), L.map((m, i) => meche(...m, m[7] ?? (i % 3 === 1 ? S.mel(c, "#c07a44", 0.3) : c), { eclat: "#ffd9a0", t: 1 })));
/** Pluie qui ruisselle sur l'armure. */
const gouttes = (L, c = "#c9f1ff") => L.map(([x, y, r]) => j(S.trace(`M${x} ${y - r * 1.9}Q${x + r * 1.1} ${y - r * 0.3} ${x + r} ${y + r * 0.35}Q${x + r * 0.7} ${y + r * 1.2} ${x} ${y + r * 1.2}Q${x - r * 0.7} ${y + r * 1.2} ${x - r} ${y + r * 0.35}Q${x - r * 1.1} ${y - r * 0.3} ${x} ${y - r * 1.9}Z`, S.grad([[0, "#ffffff"], [1, "#58b8f0"]]), { t: "#2a7cc0", w: 1.2 }), poly(ngone(x - r * 0.3, y + r * 0.2, r * 0.26, 6), "#ffffff")));

/** Marteau-pilon, hampe verticale, tête vers le haut ; (0, 0) : la prise. */
const marteau = (c = "#4f9ee0") => j(
  tube(0, 190, 0, -170, 19, "#a06a40"), suite(5, (i) => tube(0, 60 - i * 9, 0, 55 - i * 9, 23, M.laiton)),
  tube(0, -120, 0, -152, 30, M.laiton),
  piston(-20, -205, -112, -205, 62, M.cuivre, 0.5), plaque(rect(-128, -248, 34, 86, 9), M.acierC, { b: 7, refl: 0.4 }),
  plaque([[-46, -254], [44, -254], [66, -236], [66, -172], [44, -154], [-46, -154]], c, { b: 9, riv: 3.6, refl: 0.28 }),
  plaque(rect(62, -240, 34, 72, 9), M.acier, { b: 7 }), fournaise(ngone(4, -204, 25, 8, 22.5), { barres: 2, cadre: 8, c: M.laiton, halo: 2 }),
  S.cheminee(34, -250, 26, 20, M.cuivre, -80));

function base() {
  const bleu = "#3f8ddb";
  return {
    fond: () => A.fond("turbine", ["#ffe9b8", "#f0994e", "#a8482f"], { n: 16, metal: M.laiton }),
    cape: () => j(S.pans([[150, 300], [96, 318], [40, 350], [-6, 372], [-46, 372]], [[190, 540], [120, 550], [40, 560], [-30, 540], [-64, 470]], "#7d97bd"), A.echappement(92, 300, -104, 2, M.cuivre, 104, 30)),
    
    corps: () => j(A.colDos(bleu), A.cou(PEAUX.claire, T)),
    tenue: () => j(A.plastron(bleu), A.sangle(160, 344, 238, 520, 24), paire(() => tuyau([[300, 440], [330, 440], [348, 420], [348, 372]], 17, M.cuivre, { bagues: [1] })), paire((cote) => A.epauliere(bleu, { cote, x: 404, y: 340, s: 1.06, lampeC: M.cyan })), A.colDevant(clair(bleu, 0.1)),
      lueur(256, 350, 130, M.feu, 0.45),
      // équerre et fil à plomb de laiton
      avec({ x: 178, y: 398, r: 12, s: 0.9 }, () => j(poly([[0, -26], [0, 26], [52, 26], [42, 16], [11, 16], [11, -26]], M.or, { t: "#8a5a1a", w: 2 })))),
    tete: () => A.surTete(T, () => homme()),
    cheveux: () => A.surTete(T, () => avec({ f: tourne(14, 3, 90, 170) }, () => j(paire(() => A.joue(bleu), 0), tignasse(MECHES), paire((k) => A.oreille(bleu, { x: 76 }), 0)))),
    dos: () => A.surTete(T, () => A.coque(fonce(bleu, 0.1))),
    main: () => avec({ x: 408, y: 326, r: 3, s: 0.9 }, () => [marteau("#6db4ee"), A.poing(bleu, { bras: 14 })]),
    accessoire: () => gouttes([[86, 268, 9], [142, 372, 7], [330, 452, 8], [70, 402, 6], [356, 168, 8], [152, 120, 9]]),
  };
}

/** Voie du marteau : colosse de laiton, visière lourde, marteau-pilon démesuré. */
function force() {
  const or = "#e6a53a", T2 = { x: 272, y: 226, s: 1.04 };
  return {
    lum: { chaudC: "#ff8a3a" },
    fond: () => A.fond("rouages", ["#d8fff4", "#45b9b5", "#1c6b86"], { x: 270, y: 220, metal: M.laiton }),
    cape: () => j(paire((k) => A.echappement(400, 262, -76, 3, M.cuivre, k > 0 ? 150 : 110, 34)), S.pans([[330, 330], [420, 330], [500, 350], [560, 380]], [[330, 540], [430, 540], [520, 540], [580, 520]], "#4a6f9e")),
    corps: () => j(A.colDos(or, { l: 104, h: 76 }), A.cou(PEAUX.claire, T2), A.surTete(T2, () => A.coque(fonce(or, 0.15), { l: 88, h: 122 }))),
    tenue: () => j(A.plastron(M.acier, { cy: 446, l: 130 }), paire(() => piston(330, 470, 372, 350, 30, M.cuivre)), lueur(262, 360, 130, M.feu, 0.45),
      paire((cote) => A.epauliere(or, { cote, x: 426, y: 330, s: 1.32, r: 4, lampeC: M.feu, bord: M.acierC, riv: 4 })), A.colDevant(or, { l: 122, y: 316, h: 46, bord: M.acierC })),
    tete: () => A.surTete(T2, () => homme({ lacet: -15, sourcil: { c: "#53301f", a: 6, e: 9 }, bouche: { s: 0.55, biais: 0.7 }, machoire: 1.15 })),
    cheveux: () => A.surTete(T2, () => avec({ f: tourne(-15, 3, 92, 170) }, () => j(paire(() => A.joue(or, { bas: 70 }), 0), [[-44, -64, -58, -38, -56, -10, 22], [-20, -66, -26, -46, -40, -30, 20], [40, -64, 54, -42, 54, -12, 20]].map((m) => meche(...m, BRUN, { eclat: "#ffd9a0", t: 1 })),
      plaque([[-78, -40], [-66, -92], [-30, -122], [30, -122], [66, -92], [78, -40], [52, -56], [16, -62], [0, -46], [-16, -62], [-52, -56]], or, { b: 8, riv: 3, refl: 0.3 }), plaque([[-12, -132], [12, -132], [15, -60], [0, -40], [-15, -60]], M.acierC, { b: 5, refl: 0.3 }), lampe(0, -86, 9, M.feu), paire(() => A.oreille(or, { x: 80, l: M.feu, r: 24, bord: M.acierC }), 0)))),
    accessoire: () => gouttes([[352, 296, 8], [444, 318, 7], [418, 410, 8], [196, 170, 7]]),
    main: () => avec({ x: 116, y: 366, r: -1, s: 1.12 }, () => [marteau("#4f97de"), avec({ s: 0.95 }, () => A.poing(or, { bras: 34 }))]),
  };
}
/** Voie de l'orage : bobines de cuivre, cheveux dressés, manteau de nuées à facettes. */
function tempete() {
  const v = "#5a4fc4", T3 = { x: 256, y: 216, s: 1.06 }, C = "#8ff4ff";
  const DRESSES = [[52, -44, 108, -52, 142, -86, 32], [-52, -44, -106, -50, -140, -80, 32], [44, -70, 98, -108, 118, -158, 38], [-40, -70, -94, -106, -116, -150, 38], [22, -84, 56, -140, 54, -196, 44], [-18, -84, -50, -138, -46, -190, 44], [2, -88, 4, -150, 8, -208, 40, "#f2f6ff"],
    [58, -74, 78, -44, 62, -8, 20], [-56, -74, -76, -42, -62, -6, 22], [34, -96, 58, -68, 52, -36, 28], [-30, -96, -54, -66, -46, -32, 30, "#f2f6ff"], [8, -100, 20, -70, 4, -44, 26]];
  const bobine = (cote) => avec({ x: 408, y: 300, r: 10 }, () => j(tube(0, 40, 0, -70, 26, M.acierS), suite(6, (i) => tube(0, 14 - i * 14, 0, 6 - i * 14, 46 - i * 3, M.cuivre)), plaque(ngone(0, -86, 24, 10), M.cuivre, { b: 6 }), lampe(0, -86, 12, C, { halo: 5 })));
  return {
    lum: { chaud: [0.2, 0.98], chaudC: "#7ff0ff" },
    fond: () => A.fond("iris", ["#f0e6ff", "#a184ec", "#4a3aa8"], { n: 9, metal: C }),
    cape: () => j(S.vapeur([[60, 420, 74], [452, 420, 78], [20, 340, 52], [494, 336, 54], [110, 330, 44], [404, 320, 44], [70, 500, 80], [440, 510, 80]], { c: "#b9b2ee", o: "#4a3f9c", op: 1 }), paire(bobine)),
    corps: () => j(A.colDos(v), A.cou(PEAUX.claire, T3)),
    tenue: () => j(A.plastron(v, { feu: ["#e6ffff", "#5fe8ff", "#2a7ae0"], bord: M.cuivre }), paire((cote) => A.epauliere(v, { cote, x: 404, y: 356, s: 0.98, bord: M.cuivre, lampeC: C })), A.colDevant(v, { bord: M.cuivre }),
      paire(() => S.vapeur([[478, 392, 44], [442, 352, 46], [396, 326, 42], [352, 322, 32], [418, 366, 34]], { c: "#e4dfff", o: "#7263cc", op: 1 }))),
    tete: () => A.surTete(T3, () => homme({ lacet: 8, tangage: 6, iris: "#2fd8ff", brille: C, sourcil: { c: "#53301f", a: 5, e: 8 }, bouche: { s: 0.2, o: 0.5, l: 13 } })),
    cheveux: () => A.surTete(T3, () => avec({ f: tourne(8, 6, 100, 220) }, () => j(tignasse(DRESSES), paire(() => A.oreille(v, { x: 72, l: C, bord: M.cuivre, r: 18 }), 0)))),
    accessoire: () => j(S.eclair([[106, 214], [128, 176], [116, 160], [150, 118], [140, 98], [176, 70]], 4, C), S.eclair([[420, 214], [446, 178], [430, 160], [452, 130]], 4, C)),
    main: () => j(
      avec({ x: 416, y: 342, r: 0, s: 0.94 }, () => j(tube(0, 190, 0, -190, 17, M.cuivre), suite(7, (i) => tube(0, -96 - i * 13, 0, -103 - i * 13, 36, i % 2 ? M.laiton : M.cuivre)),
        plaque([[-62, -238], [62, -238], [74, -222], [74, -198], [62, -182], [-62, -182], [-74, -198], [-74, -222]], M.cuivre, { b: 8, riv: 3, refl: 0.3 }), plaque([[-7, -238], [7, -238], [0, -304]], M.laiton, { b: 3 }), lampe(0, -210, 15, C, { halo: 4 }), A.poing(v, { bras: 10 }))),
      avec({ x: 92, y: 392, r: -10, s: 0.92 }, () => A.mainOuverte(v, { bras: -8, coeur: C })),
      S.eclair([[96, 300], [80, 276], [104, 262], [88, 232], [118, 214]], 5, C), S.eclair([[62, 320], [40, 300], [52, 280], [28, 262]], 4, C), lueur(92, 330, 110, C, 0.6)),
  };
}
/** Voie du bâtisseur : redingote de tôle claire, casque de chantier, grue dorsale, bannière à la goutte. */
function batisseur() {
  const b = "#2f6fb4", creme = "#f1e6cd", T4 = { x: 256, y: 222, s: 1.04 };
  const goutte = (x, y, r, c) => S.trace(`M${x} ${y - r * 1.5}Q${x + r * 1.1} ${y - r * 0.1} ${x + r * 0.9} ${y + r * 0.4}Q${x + r * 0.6} ${y + r * 1.1} ${x} ${y + r * 1.1}Q${x - r * 0.6} ${y + r * 1.1} ${x - r * 0.9} ${y + r * 0.4}Q${x - r * 1.1} ${y - r * 0.1} ${x} ${y - r * 1.5}Z`, c);
  return {
    fond: () => A.fond("radar", ["#fdfff0", "#9fe0b8", "#3f9c92"], { n: 24, metal: M.laiton }),
    cape: () => j(
      tube(96, 560, 74, 20, 13, M.laiton), S.pans([[72, 44], [36, 52], [4, 40], [-40, 52]], [[86, 268], [46, 280], [10, 262], [-40, 280]], "#4f9ee6", { ouvre: 0.2 }), goutte(32, 160, 27, "#ffffff"), plaque(ngone(73, 24, 15, 6), M.or, { b: 4 }),
      // grue dorsale et son crochet
      A.treillis(424, 420, 372, 60, 44, 8, M.laiton), A.treillis(340, 58, 510, 104, 30, 5, M.laiton), rouage(376, 66, 30, 12, M.cuivre), S.ligne([[478, 106], [478, 190]], "#33456e", 4), plaque([[466, 188], [490, 188], [490, 206], [466, 206]], M.acier, { b: 4 }), S.trace("M478 206Q478 232 462 226Q452 220 458 212", "none", { t: M.acierS, w: 8 }),
      avec({ x: 124, y: 330, r: -16 }, () => [tube(0, 20, 0, -96, 26, creme), tube(0, -40, 0, -52, 29, M.cuivre), poly(ngone(0, -96, 10, 8, 0, 4), "#b9a988")]), avec({ x: 150, y: 330, r: -6 }, () => [tube(0, 20, 0, -74, 24, "#dcebf6"), tube(0, -30, 0, -40, 27, M.cuivre)])),
    corps: () => j(A.colDos(b, { h: 50 }), A.cou(PEAUX.claire, T4), A.surTete(T4, () => A.coque(fonce(creme, 0.2), { l: 78, h: 104, bas: 40 }))),
    tenue: () => j(A.plastron(b, { foyer: false }), paire((cote) => A.epauliere(b, { cote, x: 396, y: 356, s: 0.94, lames: 3, bord: creme })),
      paire(() => plaque([[262, 372], [300, 312], [356, 326], [338, 392], [354, 408], [276, 540], [262, 540]], creme, { b: 6, refl: 0.2 })), suite(2, (i) => paire(() => S.rivet(282, 452 + i * 34, 7))), fournaise(ngone(256, 400, 22, 8, 22.5), { barres: 2, cadre: 6, c: M.laiton }), A.colDevant(creme, { l: 92, y: 304, h: 30 })),
    tete: () => A.surTete(T4, () => homme({ lacet: -8, bouche: { s: 0.8, o: 0.35, l: 16 }, sourcil: { c: "#53301f", a: -1, e: 7.5 } })),
    cheveux: () => A.surTete(T4, () => avec({ f: tourne(-8, 3, 92, 180) }, () => j(
      [[-52, -60, -70, -30, -60, 0, 24], [-34, -62, -46, -44, -58, -34, 22], [52, -60, 72, -34, 62, -4, 24], [20, -62, 34, -44, 50, -36, 24]].map((m) => meche(...m, BRUN, { eclat: "#ffd9a0", t: 1 })),
      plaque([[-74, -58], [-66, -104], [-34, -134], [34, -134], [66, -104], [74, -58]], creme, { b: 9, refl: 0.3 }), plaque([[-13, -142], [13, -142], [17, -60], [-17, -60]], b, { b: 5 }), plaque([[-92, -62], [-60, -72], [60, -72], [92, -62], [84, -46], [40, -54], [-40, -54], [-84, -46]], M.laiton, { b: 5, riv: 2.4 }),
      paire(() => [plaque(ngone(28, -88, 23, 8, 22.5), M.laiton, { b: 5 }), poly(ngone(28, -88, 15, 8, 22.5), S.grad([[0, "#eaffff"], [1, "#3aa6d6"]], 60))], 0)))),
    accessoire: () => gouttes([[118, 402, 7], [402, 330, 7]]),
    main: () => avec({ x: 404, y: 414, r: 14, s: 0.92 }, () => j( // grand compas
      [-10, 10].map((r) => avec({ y: -170, r }, () => plaque([[-7, 0], [7, 0], [6, 190], [0, 236], [-6, 190]], M.or, { b: 3 }))), S.trace("M-24 -76Q0 -94 26 -74", "none", { t: M.acierS, w: 8 }), tube(0, -170, 0, -212, 14, M.cuivre), rouage(0, -176, 25, 10, M.laiton, { plein: 1 }), A.poing(b, { bras: 8 }))),
  };
}

export const pierre = (opts = {}) => A.monte(opts, { base, marteau: force, tempete, batisseur }[opts.skin ?? "base"]());
