// Le fond d'écran : le puits d'une machine immense au crépuscule. Tout reste sous #6A74A8, haut et bas calmes.
import * as S from "./style.mjs";
const { plaque, poly, rect, ngone, tube, rouage, tuyau, avec, suite, j, ligne, grad, gradR, alea, meche } = S;

/** Dragon de tôle, au loin, ailes ouvertes. */
const dragon = (c, C) => j(
  [[0, 0, -60, -40, -150, -96], [0, 0, -84, -6, -190, -30], [0, 0, -70, 26, -150, 40]].map((m, i, L) => i < 2 && poly([[0, 0], [m[4], m[5]], [(m[4] + L[i + 1][4]) / 2 + 34, (m[5] + L[i + 1][5]) / 2 + 8], [L[i + 1][4], L[i + 1][5]]], i ? c : C, { t: C, w: 1.4 })),
  [[20, -4, 60, -60, 120, -130], [20, -4, 96, -40, 180, -80], [20, -4, 90, 6, 160, -14]].map((m, i, L) => i < 2 && poly([[20, -4], [m[4], m[5]], [(m[4] + L[i + 1][4]) / 2 - 30, (m[5] + L[i + 1][5]) / 2 + 14], [L[i + 1][4], L[i + 1][5]]], i ? c : C, { t: C, w: 1.4 })),
  meche(4, 4, 70, 60, 170, 44, 34, C), meche(10, 0, -46, 44, -78, -8, 34, C, { bout: 10 }), plaque([[-122, -10], [-86, -28], [-64, -18], [-70, 2], [-98, 4]], C, { b: 3, t: 1 }), poly([[-76, -24], [-50, -44], [-62, -16]], C), poly(ngone(-88, -14, 3, 6), "#6a74a8"));

export const backdrop = () => S.dessin([
  ["ciel", () => j(poly(rect(-4, -4, 728, 1448), grad([[0, "#232c58"], [0.3, "#343f76"], [0.5, "#434e8a"], [0.68, "#37427a"], [1, "#212a54"]])), S.rond(360, 690, 470, gradR([[0, "#5a659e", 0.75], [1, "#5a659e", 0]])),
    suite(22, (i) => S.etoile(20 + alea(i) * 680, 60 + alea(i + 9) * 480, 3 + alea(i + 3) * 3, "#6a74a8", { op: 0.7 })))],
  ["loin", () => j(rouage(360, 700, 296, 36, "#47528e", { creux: "#3c4680", rayons: 8, a: 3 }), rouage(360, 700, 150, 22, "#4c5894", { creux: "#414c88", rayons: 6 }),
    // le puits : piliers et conduites dans la brume
    suite(7, (i) => { const x = [-4, 58, 112, 604, 660, 716, 150][i], w = [70, 44, 26, 26, 44, 70, 0][i]; return w && tube(x, 1440, x, 420 + (i % 3) * 60, w, "#313b70"); }), avec({ x: 470, y: 560, s: 0.72, r: -6 }, () => dragon("#36407a", "#2e3870")))],
  ["pres", () => j([0, 1].map((k) => avec(k ? { x: 720, sx: -1 } : {}, () => j(
    tuyau([[-20, 520 + k * 90], [58, 520 + k * 90], [92, 556 + k * 90], [92, 900], [50, 950], [50, 1460]], 30, "#333d74", { bagues: [] }), rouage(8, 860 + k * 70, 92, 16, "#3b457e", { creux: "#262f5c", a: k * 8 }), plaque([[-20, 1010 + k * 40], [64, 1000 + k * 40], [118, 1060 + k * 40], [118, 1180], [84, 1230], [84, 1460], [-20, 1460]], "#2a3464", { b: 9 }), suite(4, (i) => S.rivet(20, 1060 + k * 40 + i * 90, 4, "#38427a")), [[92, 640], [50, 1000]].map(([x, y]) => poly(ngone(x, y, 5, 8, 22), "#4f7694"))))),
    // nappe de vapeur, très sourde
    S.vapeur(suite(12, (i) => [i * 68 - 10, 1010 + alea(i) * 46, 62 + alea(i + 5) * 24]), { c: "#3f4a84", o: "#343e76", op: 0.7 }), poly(rect(-4, 960, 728, 490), grad([[0, "#212a54", 0], [0.45, "#222b56", 0.86], [1, "#1f2850", 0.96]])))],
], {}, { cleC: "#5c68a4", nuit: "#1b2349", chaudC: "#5a5a94", force: 0.5 });
