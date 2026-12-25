// Le cadre : un joint de sas en douze tôles. Il s'use avec le héros : lampes cyan, ambre, orange, puis rouges.
import * as S from "./style.mjs";
const { M, plaque, poly, ngone, tube, rouage, lampe, lueur, avec, suite, j, rivet, felure, ligne, fonce, clair, rad } = S;

const P = (r, a) => [256 + r * Math.cos(rad(a)), 256 + r * Math.sin(rad(a))];
const arc = (r1, r2, a, b, n = 5) => [...suite(n, (i) => P(r2, a + ((b - a) * i) / (n - 1))), ...suite(n, (i) => P(r1, b - ((b - a) * i) / (n - 1)))];
const ETATS = {
  intact: { tole: "#6fb0e0", lampe: "#4fe6ff", manque: [], travers: {} },
  raye: { tole: "#a9afb6", lampe: "#ffcf4a", manque: [], travers: {} },
  brise: { tole: "#8f7a78", lampe: "#ff8a2a", manque: [10], travers: { 3: [3, 5] } },
  grave: { tole: "#5c6a8c", lampe: "#ff3b2f", manque: [1, 6, 10], travers: { 3: [7, 5], 8: [-8, 5], 11: [6, 6] } },
};
export const frame = ({ band, tier }) => {
  const e = ETATS[band], orne = tier === "orne", grave = band === "grave", bord = grave ? M.cuivreS : band === "brise" ? M.cuivre : M.laiton;
  const seg = (i) => { const a = i * 30 - 90 + 2, b = a + 26, m = (a + b) / 2, [r, dx] = e.travers[i] ?? [0, 0], [cx, cy] = P(230, m);
    return avec({ x: cx + dx * Math.cos(rad(m)), y: cy + dx * Math.sin(rad(m)), r }, () => avec({ x: -cx, y: -cy }, () => j(plaque(arc(215, 244, a, b), e.tole, { b: 6, t: 2 }), rivet(...P(229, a + 3.4), 3, bord), rivet(...P(229, b - 3.4), 3, bord), plaque(arc(225, 234, a + 7, b - 7, 4), fonce(e.tole, 0.28), { b: 2.4, t: 1 })))); };
  return S.dessin([
    ["fond2", () => S.evide(212, () => j(
      orne && suite(48, (i) => plaque([P(240, i * 7.5 - 2.4), P(254.5, i * 7.5 - 1.5), P(254.5, i * 7.5 + 1.5), P(240, i * 7.5 + 2.4)], bord, { b: 1.6, t: 1 })),
      poly(arc(213, 240, 0, 359.9, 60), grave ? "#7a1f2c" : "#24345e"), poly(ngone(256, 256, 227, 48), "none", { t: grave ? "#ff5a3c" : M.cuivreS, w: grave ? 7 : 5 }), poly(ngone(256, 256, 213.5, 60), "none", { t: bord, w: 3 }),
      grave && suite(12, (i) => lueur(...P(229, i * 30 - 75), 40, "#ff3b2f", 0.6))))],
    ["corps", () => S.evide(212, () => j(
      // dessous des pièces manquantes : rouage, câbles
      e.manque.map((i) => { const m = i * 30 - 75; return j(rouage(...P(229, m), 15, 9, M.laiton, { creux: "#1a2348" }), ligne([P(236, m - 13), P(222, m - 6), P(238, m + 2), P(224, m + 12)], M.cuivre, 4)); }),
      suite(12, (i) => !e.manque.includes(i) && seg(i)),
      // douze lampes aux joints
      suite(12, (i) => { const eteinte = (band === "brise" && i % 3 === 1) || (grave && i % 2 === 1); return j(plaque(ngone(...P(229, i * 30 - 90), 12.5, 8, i * 30), bord, { b: 3 }), lampe(...P(229, i * 30 - 90), 6.6, eteinte ? "#5a6480" : e.lampe, { douille: null, halo: eteinte ? 0 : grave ? 5 : 3.6 })); })))],
    ["blessure", () => S.evide(212, () => j(
      band !== "intact" && [[-52, 0], [22, 1], [118, 0], [201, 1], [262, 0]].slice(0, band === "raye" ? 5 : 3).map(([a, k]) => suite(3, (i) => ligne([P(218 + i * 3, a + i * 3), P(240 - i * 2, a + 8 + i * 3)], i % 2 ? "#24345e" : "#ffffff", 2.4))),
      band === "raye" && poly([P(246, 62), P(232, 66), P(238, 70), P(246, 73)], "#24345e", { t: "#ffffff", w: 1.6 }),
      (band === "brise" || grave) && [[34, 1], [146, -1], [248, 1], ...(grave ? [[86, 1], [186, -1], [318, 1]] : [])].map(([a, k]) => felure([P(246, a), P(236, a + 4 * k), P(229, a - 2 * k), P(221, a + 5 * k), P(213, a + 1 * k)], grave ? 5 : 4.4)),
      grave && [[52, 251], [128, 250], [215, 251], [296, 250]].map(([a, r], i) => plaque(ngone(...P(r, a), 6, 5, i * 30), "#8a97b4", { b: 2 }))))],
    orne && ["accessoire", () => S.evide(212, () => j( // couronne et aiguilles de cadran
      plaque([[196, 30], [190, 8], [214, 18], [232, 2], [256, 14], [280, 2], [298, 18], [322, 8], [316, 30], [300, 40], [256, 34], [212, 40]], grave ? M.cuivre : M.or, { b: 4 }), lampe(256, 24, 7, e.lampe, { douille: null, halo: 4 }), rivet(218, 28, 3.4, "#ffffff"), rivet(294, 28, 3.4, "#ffffff"),
      [0, 90, 180].map((a) => avec({ x: 256, y: 256, r: a }, () => plaque([[214, 0], [229, -13], [255, 0], [229, 13]], grave ? M.cuivre : M.or, { b: 4 }))), [0, 90, 180].map((a) => lampe(...P(230, a), 5, e.lampe, { douille: null, halo: 3 })))) ],
  ]);
};
