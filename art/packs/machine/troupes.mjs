// Les bataillons : trois ou quatre petites armures-machines serrées, même atelier que les héros.
import * as S from "./style.mjs";
import * as A from "./armure.mjs";
import { visage, PEAUX, tourne } from "./visage.mjs";
const { M, plaque, poly, ngone, tube, poutre, rouage, lampe, fournaise, lueur, avec, paire, suite, j, clair, fonce, etoile, ligne, rect } = S;

/** Un soldat posé en (x, y) : même repère que les portraits, réduit. */
function soldat({ x, y, s, c, bord = M.laiton, v, tete, dos, devant, feu, sx = 1 }) {
  const T = { x: 256, y: 220, s: 1.02 };
  return avec({ x: x - 256 * s * sx, y: y - 220 * s, s, sx }, () => j(dos?.(), A.colDos(c, { l: 84, h: 44 }), A.cou(PEAUX[v.peau], { ...T, l: 28 }), A.plastron(c, { bord, feu, cy: 430 }), paire((k) => A.epauliere(c, { x: 392, y: 352, s: 0.9, bord, lampeC: M.cyan })), A.colDevant(c, { l: 88, y: 304, h: 30, bord }),
    avec(T, () => tete(() => visage(v), (f) => avec({ f: tourne(v.lacet, v.tangage ?? 2, 92, 175) }, f))), devant?.()));
}
/** Casque de fantassin : bombe à arête, garde-nuque, petite cheminée. */
const bombe = (c, l = M.feu) => (face, dev) => j(A.coque(fonce(c, 0.2), { l: 78, h: 108, bas: 46 }), face(), dev(() => j(paire(() => A.joue(c), 0), plaque([[-80, -40], [-70, -92], [-34, -124], [34, -124], [70, -92], [80, -40], [30, -54], [-30, -54]], c, { b: 8, riv: 2.6, refl: 0.3 }), plaque([[-92, -34], [-60, -52], [60, -52], [92, -34], [60, -36], [-60, -36]], M.laiton, { b: 3.4 }), plaque([[-10, -138], [10, -138], [13, -54], [-13, -54]], M.laiton, { b: 4 }), lampe(0, -84, 9, l))));
const bouclier = (x, y, r, c) => j(plaque(ngone(x, y, r, 14, 13), M.acierC, { b: r * 0.1, riv: r * 0.034 }), plaque(ngone(x, y, r * 0.78, 14, 13), c, { b: r * 0.07, refl: 0.3 }), rouage(x, y, r * 0.5, 10, M.laiton, { creux: fonce(c, 0.4) }), lampe(x, y, r * 0.15, M.feu, { halo: 4 }));
const epee = (x, y, r, l = 230) => avec({ x, y, r }, () => j(plaque([[-13, -20], [-13, -l], [0, -l - 34], [13, -l], [13, -20]], M.acierC, { b: 6 }), poly([[-1.5, -30], [-1.5, -l + 10], [1.5, -l + 10], [1.5, -30]], M.cyan), plaque([[-36, -14], [-28, -28], [28, -28], [36, -14]], M.laiton, { b: 4 }), A.poing(M.acier, { bras: -r, manche: true })));

export const fantassins = () => { const o = "#e8803a"; return S.dessin([
  ["fond", () => A.fond("turbine", ["#f2fbff", "#79b4e8", "#2c5ca0"], { n: 16, a: 5, y: 230, metal: M.laiton })],
  ["corps", () => j(
    soldat({ x: 118, y: 196, s: 0.62, c: o, v: { peau: "mate", iris: "#6a4a2a", lacet: -16, bouche: { s: 0.1 }, sourcil: { c: "#2e2030", a: 4 } }, tete: bombe(M.acier) }),
    soldat({ x: 392, y: 190, s: 0.62, c: o, v: { peau: "claire", femme: true, jeune: 0.6, iris: "#4a86b0", lacet: 16, bouche: { s: 0.2 }, sourcil: { c: "#b06a30", a: 4 } }, tete: bombe(M.acier) }))],
  ["arme", () => j(epee(52, 330, -10, 210), epee(462, 326, 10, 210))],
  ["tenue", () => soldat({ x: 256, y: 226, s: 0.8, c: o, v: { peau: "brune", iris: "#5a3a1e", lacet: 10, bouche: { s: 0.5, o: 0.4 }, sourcil: { c: "#241a2c", a: 5 } }, tete: bombe(M.acierC) })],
  ["accessoire", () => j(bouclier(256, 420, 104, "#d84a34"), bouclier(92, 420, 74, "#3f8ddb"), bouclier(422, 420, 74, "#3f8ddb"))],
]); };

export const archers_chasseurs = () => { const v = "#5cb947", t = "#2f9a86";
  const capuche = (c) => (face, dev) => j(plaque([[-92, 94], [-102, -10], [-86, -84], [0, -166], [86, -84], [102, -10], [92, 94]], fonce(c, 0.4), { b: 7 }), face(), dev(() => j(A.meches([[-30, -88, -56, -70, -54, -20, 34], [6, -92, -26, -68, -34, -40, 32], [24, -90, 44, -64, 46, -26, 32]], "#4a3040", "#c0906a", 0.2, "#a0604a"), paire(() => [plaque([[52, 94], [68, 40], [68, -30], [42, -80], [0, -96], [0, -174], [46, -136], [94, -84], [106, -8], [98, 96]], c, { b: 8, refl: 0.2 }), plaque([[52, 94], [68, 40], [68, -30], [42, -80], [0, -96], [0, -106], [48, -90], [78, -32], [78, 42], [62, 96]], M.laiton, { b: 3 })], 0))));
  const arc = (x, y, r, s, fl) => avec({ x, y, r, s, sx: fl }, () => j(ligne([[-34, -190], [-34, 190]], "#ffffff", 3), S.trace("M-34 -190Q44 -140 24 -40L24 40Q44 140 -34 190", "none", { t: "#6a3f1a", w: 23 }), S.trace("M-34 -190Q44 -140 24 -40L24 40Q44 140 -34 190", "none", { t: M.laiton, w: 17 }), S.trace("M-35 -188Q38 -140 20 -44", "none", { t: "#ffe9a8", w: 4 }), rouage(-34, -188, 22, 10, M.cuivre), rouage(-34, 188, 22, 10, M.cuivre)));
  return S.dessin([
    ["fond", () => A.fond("iris", ["#fff6ea", "#f8b48a", "#b0546a"], { n: 11, metal: M.laiton })],
    ["corps", () => j(arc(60, 250, -8, 0.95, -1), arc(452, 250, 8, 0.95, 1),
      soldat({ x: 150, y: 200, s: 0.76, c: v, v: { peau: "claire", iris: "#4f8a3a", lacet: -14, sourcil: { c: "#5a3524", a: 3 }, bouche: { s: 0.2 } }, tete: capuche(v), feu: ["#f6ffd0", "#a8f060", "#3aa050"] }),
      soldat({ x: 368, y: 196, s: 0.76, c: t, v: { peau: "noire", femme: true, jeune: 0.5, iris: "#7a4a22", lacet: 14, sourcil: { c: "#241528", a: 3 }, bouche: { s: 0.3 } }, tete: capuche(t), feu: ["#f0fff8", "#7df0d8", "#1f9a94"] }))],
    // le chien de bronze, assis devant
    ["accessoire", () => avec({ x: 256, y: 396, s: 1.02 }, () => j(
      plaque([[-46, 40], [46, 40], [66, 150], [-66, 150]], M.cuivre, { b: 7 }), plaque([[-22, 44], [22, 44], [16, 92], [0, 104], [-16, 92]], M.laiton, { b: 5 }),
      paire(() => plaque([[26, -44], [52, -96], [66, -40], [54, -14]], M.cuivre, { b: 6 }), 0), plaque([[-56, -30], [-28, -56], [28, -56], [56, -30], [50, 14], [26, 36], [-26, 36], [-50, 14]], "#eda05c", { b: 8, refl: 0.2 }), plaque([[-24, 0], [24, 0], [28, 34], [14, 50], [-14, 50], [-28, 34]], "#ffd2a0", { b: 6 }), plaque([[-14, -4], [14, -4], [9, 11], [-9, 11]], "#33284a", { b: 3 }), ligne([[0, 12], [0, 26]], "#6a3a30", 3), S.trace("M-15 28Q0 40 15 28", "none", { t: "#6a3a30", w: 3 }), paire(() => lampe(29, -18, 10, M.cyan, { douille: M.laiton, halo: 2.4 }), 0), tube(-46, 60, 46, 60, 15, "#d8402c"), rouage(0, 66, 13, 8, M.or, { plein: 1 })))],
  ]); };

export const mages = () => { const L = ["#7a5ae0", "#4a78e6", "#c45ad0"];
  const chapeau = (c, k) => (face, dev) => j(poly([[-58, 40], [-70, -20], [-60, -70], [60, -70], [70, -20], [58, 40]], "#4a3050"), face(), dev(() => j(A.meches([[-34, -70, -64, -40, -58, 8, 26], [34, -70, 64, -40, 58, 8, 26], [0, -70, -26, -56, -34, -36, 22]], ["#8a4a2c", "#3a2a44", "#d9a04a"][k]),
    // chapeau pointu : trois tronçons de cheminée, un peu de travers
    plaque([[-60, -62], [-46, -120], [46, -120], [60, -62]], c, { b: 8, refl: 0.24 }), avec({ y: -118, r: -7 }, () => j(plaque([[-46, 4], [-32, -52], [32, -52], [46, 4]], fonce(c, 0.08), { b: 6 }), tube(-46, 0, 46, 0, 9, M.or), avec({ y: -52, r: -13 }, () => j(plaque([[-32, 4], [-6, -72], [6, -72], [32, 4]], c, { b: 6 }), tube(-32, 0, 32, 0, 8, M.or), lampe(0, -78, 9, M.feuC, { halo: 4 }))))),
    plaque([[-104, -48], [-58, -74], [58, -74], [104, -48], [60, -50], [0, -44], [-60, -50]], c, { b: 6 }), etoile(0, -92, 20, M.or))));
  const baton = (x, y, r, c) => avec({ x, y, r }, () => j(tube(0, 220, 0, -110, 14, M.cuivre), poly(ngone(0, -150, 42, 5, -90), "none", { t: "#8a5a1a", w: 13 }), poly(ngone(0, -150, 42, 5, -90), "none", { t: M.or, w: 8 }), etoile(0, -150, 42, "#ffffff"), lueur(0, -150, 92, c, 0.95), A.poing("#cfd8f4", { bras: -r })));
  const mage = (o, k) => soldat({ ...o, c: L[k], bord: M.or, feu: ["#ffffff", "#9fe8ff", "#4a78e6"], tete: chapeau(L[k], k) });
  return S.dessin([
    ["fond", () => A.fond("radar", ["#fffbe8", "#ffc7a8", "#c25a86"], { n: 24, metal: M.or })],
    ["corps", () => j(mage({ x: 120, y: 236, s: 0.64, v: { peau: "claire", jeune: 1, iris: "#4a86c0", lacet: -12, sourcil: { c: "#7a4024", a: -4, dy: -3 }, bouche: { s: 0.3, o: 0.6, l: 9 } } }, 1), mage({ x: 392, y: 236, s: 0.64, v: { peau: "brune", femme: true, jeune: 1, iris: "#7a4a22", lacet: 12, sourcil: { c: "#2a1c30", a: -2 }, bouche: { s: 0.7 } } }, 2))],
    ["arme", () => j(baton(44, 344, -5, M.cyan), baton(468, 344, 5, "#ff9ad8"))],
    ["tenue", () => mage({ x: 256, y: 280, s: 0.8, v: { peau: "pale", jeune: 0.9, iris: "#5a9a5a", lacet: 6, sourcil: { c: "#c08a3a", a: 1 }, bouche: { s: 0.7, o: 0.5 }, joues: 0.6 } }, 0)],
    // les manches, bien trop longues
    ["accessoire", () => j(paire((k) => avec({ x: 384, y: 470, r: 8 }, () => plaque([[-52, -50], [34, -64], [56, 60], [-66, 60]], L[0], { b: 8, refl: 0.2 }))), paire(() => plaque([[326, 424], [416, 404], [420, 422], [330, 444]], M.or, { b: 4 })), etoile(172, 486, 13, M.or), etoile(340, 486, 13, M.or))],
  ]); };
