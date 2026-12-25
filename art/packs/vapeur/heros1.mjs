// La Chamane, le Prince, Aldric, Ysaline.
import { G, angles, aplat, boulon, boulons, calque, cercle, chaudiere, coup, cylindre, eclair, flou, fuseau, lentille, ligne, lueur, manometre, masse, meches, mele, panache, plis, pose, rouage, surCourbe, tuyau, vers } from "./style.mjs";
import { atelier, automail, cheminee, main, poing, pont, quartier, verriere } from "./machines.mjs";
import { aura, boucle, capuche, eclats, epauliere, sangle } from "./tenues.mjs";
import { bandeau, cicatrice, cou, pansement, visage } from "./visage.mjs";

const use = (g, w, t = 0.2) => vers(g, "#94979c", w ? t : 0);
export const reprise = (l, c) => l.map(([x, y, a]) => pose(() => aplat(angles([[-22, -3], [-6, -8], [4, -2], [20, -6], [10, 4], [-4, 8], [-12, 3]]), c, 0.85) + [-10, 0, 10].map((k) => ligne([[k, -10], [k + 4, 10]], "#f3dfb4", 2.6)).join(""), { x, y, r: a })).join("");
/** Tresse le long d'une courbe, avec perles et bagues. */
export const tresse = (pts, w, g, { perles = [], n = 9, bout = 0.45 } = {}) => {
  let s = "";
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.4) / n;
    const [x, y, a] = surCourbe(pts, t);
    const k = w * (1 - (1 - bout) * t);
    s += pose(() => masse([[-k * 0.95, -k * 0.2], [-k * 0.2, -k * 0.85], [k * 0.8, -k * 0.5], [k * 0.95, k * 0.25], [k * 0.1, k * 0.8], [-k * 0.8, k * 0.55]], g, { w: Math.max(2.4, k * 0.3), sens: i % 2 ? 40 : -40, contraste: 1.15 }), { x, y, r: (a * 180) / Math.PI + (i % 2 ? 24 : -24) });
  }
  return s + perles.map(([t, c]) => { const [x, y, a] = surCourbe(pts, t); const k = w * (1 - (1 - bout) * t) * 0.9; return pose(() => cylindre(-k * 0.6, -k, k * 1.2, k * 2, c, 1), { x, y, r: (a * 180) / Math.PI }); }).join("");
};
const plume = (x, y, r, l, g) => pose(() => masse([[0, 0], [-l * 0.13, -l * 0.4], [-l * 0.08, -l * 0.82], [l * 0.06, -l], [l * 0.13, -l * 0.6], [l * 0.09, -l * 0.2]], g, { w: 4, sens: -60 }) + coup([[0, 4], [0, -l * 0.5], [l * 0.05, -l * 0.95]], 3, g[4]) + coup([[-l * 0.1, -l * 0.45], [0, -l * 0.36]], 2.4, g[0], 0.8), { x, y, r });

// ------------------------------------------------------------------------------------------- la Chamane
const ROUX = ["#6a2a34", "#a53f2c", "#dd6c2f", "#f7a24b", "#ffe3a0"];
export function chamane({ wounded, elite }) {
  const P = G.peauHalee;
  const drap = use(["#a35a2e", "#d08a2e", "#f2bd45", "#fbdd7c", "#fff6cb"], wounded);
  const bleu = use(G.sarcelle, wounded);
  const peintures = [[-46, 14], [-44, 22], [-41, 30]].map(([x, y], i) => coup([[x, y], [x + 14, y + 4], [x + 28 - i * 4, y + 3]], 4.6, "#fff6e0", 0.95)).join("") + [[41, 14], [42, 22]].map(([x, y]) => coup([[x, y + 2], [x + 8, y + 2], [x + 16, y - 1]], 4, "#fff6e0", 0.95)).join("") + coup([[21, -64], [22, -52], [22, -40]], 5, "#fff6e0", 0.95);
  const tete = () =>
    masse([[54, -70], [20, -124], [-40, -128], [-92, -90], [-112, -20], [-108, 60], [-92, 130], [-40, 140], [-30, 60], [40, 60], [66, 20]], ROUX, { w: 13, l: 40, sens: (x, y) => 92 + x * 0.25, val: -0.16 }) + cou(P, { w: 0.86 }) +
    visage({ g: P, forme: { m: 0.35, c: 0.6, j: 1.4 }, bas: peintures, yeux: { iris: "#a8632c", taille: 1.1, cils: 0.7, ouvert: wounded ? [0.95, 0.4] : [1, 1], regard: [2.6, 0] }, sourcils: { c: ROUX[0], ep: 7, haut: wounded ? [0, -2] : [1, 2], fronce: wounded ? [2, 5] : [2, 2], arc: 3 }, nez: { w: 0.85 }, bouche: { sourire: wounded ? -0.2 : 0.8, w: 0.9, levre: 1.15, c: "#c0584a" }, fatigue: wounded ? 0.8 : 0, sale: wounded ? pansement(44, 24, 12) : "" }) +
    meches([[[-54, -10], [-70, 0], [-84, 40], [-80, 96]], [[-52, -40], [-88, -40], [-116, 10], [-122, 70]], [[-34, -66], [-86, -90], [-130, -40], [-142, 20]], [[-6, -82], [-52, -128], [-116, -98], [-140, -44]], [[26, -86], [0, -138], [-60, -146], [-104, -118]], [[50, -72], [40, -124], [0, -146], [-44, -146]], [[60, -52], [72, -90], [52, -124], [20, -138]]], ROUX, { n: 5, w: 15, jeu: 9, val: (t) => 0.22 + 0.5 * t }) +
    meches([[[14, -92], [-12, -84], [-36, -62], [-50, -26]], [[40, -88], [20, -84], [-4, -72], [-20, -50]], [[44, -86], [62, -70], [68, -44], [66, -14]]], ROUX, { n: 3, w: 11, graine: 8, val: (t) => 0.35 + 0.4 * t }) +
    (wounded ? bandeau(-66, -44, 0) : coup([[-60, -38], [-20, -62], [30, -64], [62, -50]], 9, G.cuir[1], 1, { debut: 0.9, fin: 0.9 }) + [[-40, -52], [-8, -62], [50, -56]].map(([x, y], i) => boulon(x, y, 5, i % 2 ? G.sarcelle : G.laiton)).join("") + rouage(22, -64, 14, { dents: 9, g: G.cuivre, trous: 0 })) +
    tresse([[-66, 14], [-84, 60], [-74, 118], [-88, 178]], 15, ROUX, { perles: [[0.3, G.sarcelle], [0.72, G.laiton]], n: 11 }) + tresse([[60, 2], [72, 44], [66, 90], [74, 128]], 11, ROUX, { perles: [[0.35, G.laiton], [0.75, G.sarcelle]], n: 9 }) +
    plume(-84, -44, -58, 86, ["#1b6a72", "#2f9d9a", "#7fd0bb", "#d8f2d6", "#ffffff"]) + plume(-90, -28, -84, 70, ["#a5542c", "#dc8a34", "#f8c65a", "#ffedab", "#ffffff"]) + rouage(-80, -36, 15, { dents: 9, g: G.laiton });
  const totem = () => tuyau([[0, 260], [0, 0]], 8, G.bois, { droit: 1 }) + masse([[-32, 6], [-40, -34], [-30, -66], [0, -72], [30, -66], [40, -34], [32, 6], [0, 18]], G.cuivre) + masse([[-28, -60], [-38, -88], [-12, -72]], G.cuivre) + masse([[28, -60], [38, -88], [12, -72]], G.cuivre) + lentille(-14, -40, 17, { verre: ["#8a4a1c", "#f2a52e", "#fff0a0"] }) + lentille(14, -40, 17, { verre: ["#8a4a1c", "#f2a52e", "#fff0a0"] }) + aplat([[-5, -30], [5, -30], [0, -16]], G.laiton[3]) + ligne([[-16, -6], [-8, 0], [0, -6], [8, 0], [16, -6]], G.cuivre[0], 3) + plume(-30, 20, 200, 44, G.sarcelle) + plume(28, 20, 164, 44, ROUX);
  return [
    quartier("#f2bd3a", ({ A, B, C }) => atelier(-20, 250, 130, 280, A, { toit: "scie", vitre: "#fff2b8", o: 0.7 }) + cheminee(150, 190, 26, 330, B, { fume: 4 }) + tuyau([[520, 330], [400, 330], [380, 420], [250, 420]], 16, C, { brides: [0.2, 0.5, 0.8] }) + rouage(452, 236, 60, { g: C, dents: 13 }), { nuit: "#a5562e", soleil: [130, 90] }),
    ...(elite ? [calque("aura", aura("#FFDD3C", { y: 206 }))] : []),
    calque("cape", pose(totem, { x: 446, y: 190, r: 8, s: 1.05 }) + masse([[120, 370], [200, 330], [320, 330], [400, 370], [440, 470], [440, 560], [70, 560], [76, 460]], drap, { w: 14, sens: 70 })),
    calque("corps", pose(tete, { x: 262, y: 214, s: 1.02, flip: 1, r: 3 }), { tremble: 3, strie: 0.13 }),
    calque("tenue",
      masse([[196, 344], [262, 368], [330, 344], [370, 400], [380, 560], [150, 560], [160, 400]], bleu, { w: 12, sens: 75 }) +
      masse([[322, 332], [380, 356], [430, 430], [444, 560], [200, 560], [150, 510], [236, 440], [300, 380]], drap, { w: 13, sens: (x, y) => 130 - (y - 330) * 0.12, contraste: 1.15 }) + plis([[[[330, 352], [280, 430], [180, 510]], 9, 0.12], [[[366, 368], [330, 450], [230, 548]], 9, 0.15], [[[404, 410], [380, 480], [310, 556]], 8, 0.2], [[[348, 356], [306, 436], [206, 528]], 6, 0.85]], drap) +
      coup([[192, 350], [232, 392], [270, 398], [326, 352]], 5, G.cuir[1], 1, { fin: 0.9, debut: 0.9 }) + [[206, 368, 0], [222, 384, 1], [244, 396, 2], [288, 394, 2], [306, 380, 1], [318, 364, 0]].map(([x, y, i]) => boulon(x, y, 7, [G.sarcelle, G.laiton, ["#7a2c34", "#b9463c", "#e87650", "#ffb383", "#fff0d0"]][i])).join("") + manometre(266, 412, 21, { aiguille: 60 }) +
      (elite ? pose(() => epauliere(G.laiton, { orne: 1, s: 1 }), { x: 408, y: 396, r: 22 }) : "") + (wounded ? reprise([[360, 470, 120], [210, 460, 40]], "#8a4a3a") : "")),
    calque("arme", tuyau([[96, 452], [60, 520], [140, 560], [240, 520]], 4.5, G.cuivre) + automail([[40, 600], [70, 590], [104, 462]], { w: 32, epaule: 0 }) + Array.from({ length: 5 }, (_, i) => pose(() => cylindre(-29 + i, -4.5, 58 - i * 2, 8, i % 2 ? G.laiton : G.cuivre, 1), { x: 90 + i * 3.6, y: 520 - i * 15, r: 14 })).join("") + pose(() => main(G.cuivre, { meca: 1, s: 1.26, ecart: 1.1 }), { x: 112, y: 398, r: -4 })),
    calque("eclat", eclair([[62, 326], [50, 292], [76, 276], [60, 236]], 4) + eclair([[104, 314], [92, 270], [118, 258], [104, 208]], 4.6) + eclair([[148, 324], [160, 292], [146, 276], [170, 244]], 3.6) + lueur(112, 400, 52, "#fff08a", 0.7) + (elite ? eclats([[400, 80, 14], [180, 60, 14], [330, 470, 12]]) : ""), { brut: 1 }),
  ];
}

// ------------------------------------------------------------------------------------------- le Prince
const NOIR = ["#17182f", "#242747", "#3a4168", "#6675a0", "#c9d6ea"];
export function prince({ wounded, elite }) {
  const P = G.peauClaire.map((c) => mele(c, "#fbe6dc", 0.25));
  const R = use(["#6d1e3c", "#a52a40", "#de4a4d", "#f5876b", "#ffdcae"], wounded);
  const tete = () =>
    masse([[46, -74], [20, -112], [-30, -116], [-72, -86], [-84, -40], [-78, 0], [-64, 26], [-54, 20], [-52, -20], [0, -70]], NOIR, { w: 9, val: -0.05 }) + cou(P, { w: 1.02 }) + coup([[22, 104], [27, 111], [23, 119]], 4, P[0], 0.45) +
    visage({ g: P, forme: { m: 1, c: 1.15, j: 0.5 }, joue: 0.12, bas: flou(aplat([[-60, 24], [-34, 44], [-14, 74], [12, 88], [40, 72], [54, 40], [58, 70], [20, 110], [-40, 90]], mele(P[1], "#7f86a0", 0.35), 0.5), 6), yeux: { iris: "#46507e", taille: 0.92, cils: 0, ouvert: wounded ? [0.42, 0.78] : [0.74, 0.76], regard: [2.2, 0.2], lourd: 0.7 }, sourcils: { c: NOIR[0], ep: 8.6, haut: wounded ? [-5, -2] : [-4, -2], fronce: wounded ? [4, 1] : [0.5, 0.5], arc: -1.5 }, nez: { w: 1, bosse: 2.5, l: 1.05 }, bouche: { sourire: wounded ? 0 : 0.45, coin: wounded ? 0 : -3.5, w: 0.94, levre: 0.5, c: "#b9766a" }, fatigue: wounded ? 0.8 : 0, sale: wounded ? pansement(-28, 28, -14) : "" }) +
    // Coupe courte, ramenée en arrière ; patte nette devant l'oreille.
    meches([[[-46, -30], [-60, -26], [-70, -8], [-74, 14]], [[-48, -50], [-70, -50], [-84, -26], [-88, 0]], [[-36, -68], [-68, -84], [-94, -58], [-104, -28]], [[-14, -80], [-48, -110], [-88, -96], [-112, -66]], [[14, -84], [-12, -122], [-60, -126], [-98, -104]], [[38, -80], [24, -122], [-18, -140], [-64, -132]], [[56, -66], [58, -104], [30, -132], [-10, -142]]], NOIR, { n: 5, w: 11.5, jeu: 5, val: (t) => 0.12 + 0.44 * t }) +
    meches([[[-50, -36], [-53, -22], [-52, -8], [-49, 5]], [[-58, -34], [-62, -20], [-61, -4], [-56, 10]]], NOIR, { n: 3, w: 7, val: () => 0.2 }) + coup([[44, -82], [60, -76], [66, -58]], 5, NOIR[1]) + (wounded ? bandeau(-62, -42) : "");
  const epee = () => masse(angles([[-8, 0], [-5.5, -330], [0, -356], [5.5, -330], [8, 0]]), G.acier, { plat: 0.5, contraste: 1.5, w: 5, sens: 90 }) + ligne([[0, -4], [0, -320]], "#ffffff", 2, 0.9) +
    tuyau([[-26, 6], [-40, -30], [-16, -62], [-9, -90]], 5, G.cuivre) + tuyau([[26, 6], [42, -26], [18, -54], [9, -76]], 5, G.laiton) + rouage(0, 4, 38, { dents: 14, trous: 6 }) + cylindre(-44, 2, 88, 12, G.laiton, 1) +
    [[-31, "#f2727a"], [31, "#5fd0c0"]].map(([x, c]) => masse(fuseau([x, -4], [x, 34], 9, 9), [mele(c, "#23385a", 0.5), c, mele(c, "#fff0c0", 0.4), "#fff5d8", "#ffffff"], { contraste: 1.2 }) + cylindre(x - 10, -12, 20, 9, G.laiton)).join("") + tuyau([[0, 10], [0, 84]], 9, G.cuir, { droit: 1 }) + masse(cercle(0, 94, 13), G.laiton);
  return [
    quartier("#e2636a", ({ A, C, L }) => verriere(-60, 40, 330, 480, { fer: A, verre: ["#c96a80", "#f0a08a", "#ffe6b0"], n: 7, o: 0.85 }) + atelier(400, 300, 130, 240, C, { toit: "dome", vitre: "#fff0b0", fenetres: [3, 3] }) + rouage(466, 250, 26, { g: L, dents: 10 }) + panache(20, 450, 4, 40, { dx: 34, dy: -10 }), { nuit: "#4e2a5c" }),
    ...(elite ? [calque("aura", aura("#F2727A"))] : []),
    calque("cape", masse([[176, 300], [120, 250], [84, 240], [110, 330], [60, 390], [20, 480], [10, 570], [500, 570], [486, 460], [440, 380], [394, 326], [420, 236], [382, 252], [330, 300], [256, 340]], R, { w: 15, contraste: 1.15, sens: (x) => 90 + (256 - x) * 0.16, val: -0.08 })),
    calque("corps", pose(tete, { x: 254, y: 208, s: 1.04, r: -5 }), { tremble: 3, strie: 0.13 }),
    calque("tenue",
      masse([[196, 340], [256, 366], [316, 340], [350, 390], [356, 560], [150, 560], [160, 390]], NOIR, { w: 11, contraste: 1.1, val: 0.04 }) + masse([[222, 338], [256, 356], [292, 338], [286, 366], [298, 408], [258, 438], [220, 408], [230, 368]], G.lin, { w: 7, sens: 80 }) + plis([[[[236, 360], [246, 392], [256, 430]], 5, 0.1], [[[278, 360], [270, 392], [260, 428]], 5, 0.15]], G.lin) +
      masse([[190, 306], [150, 268], [104, 246], [128, 322], [172, 372], [226, 410], [214, 370], [200, 340]], R, { w: 10, contraste: 1.25, liser: 3 }) + masse([[320, 304], [364, 262], [402, 244], [384, 318], [348, 366], [292, 412], [302, 370], [314, 340]], R, { w: 10, contraste: 1.25, liser: 3 }) +
      masse([[150, 350], [90, 380], [46, 450], [24, 570], [170, 570], [204, 480], [214, 414]], R, { w: 14, contraste: 1.15, sens: 105 }) + plis([[[[170, 390], [120, 460], [96, 560]], 11, 0.08], [[[196, 424], [166, 490], [150, 566]], 8, 0.8], [[[120, 384], [74, 460], [54, 560]], 9, 0.12]], R) +
      coup([[204, 398], [230, 432], [262, 446], [290, 432], [310, 398]], 4, G.laiton[2], 1, { debut: 0.9, fin: 0.9 }) + pose(() => masse(cercle(0, 0, 8), G.laiton, { trou: "M3 0a3 3 0 1 0 -6 0a3 3 0 1 0 6 0Z" }) + cylindre(-2.5, 7, 5, 26, G.laiton) + cylindre(2, 24, 8, 4, G.laiton) + cylindre(2, 30, 6, 4, G.laiton), { x: 222, y: 430, r: 10 }) + rouage(256, 462, 17, { dents: 10, g: G.cuivre }) + manometre(293, 446, 15, { aiguille: 20 }) +
      (elite ? pose(() => epauliere(G.laiton, { orne: 1, lames: 2 }), { x: 118, y: 412, r: -26, flip: 1 }) : "") + (wounded ? reprise([[110, 470, -60], [170, 520, 40]], "#5a1c38") : "")),
    calque("arme", pose(epee, { x: 356, y: 428, r: 17 }) + automail([[470, 540], [462, 610], [386, 502]], { w: 28, g: G.laiton, or: G.cuivre, epaule: 0 }) + pose(() => poing(G.laiton, { meca: 1, s: 1.05 }), { x: 344, y: 476, r: 20, flip: 1 })),
    calque("eclat", lueur(446, 116, 34, "#ffffff", 0.9) + eclats(elite ? [[448, 112, 24], [96, 150, 13], [200, 60, 14], [470, 330, 12]] : [[448, 112, 18]]), { brut: 1 }),
  ];
}

// ------------------------------------------------------------------------------------------- Aldric
const GRIS = ["#3f4658", "#6b7280", "#9ba0a4", "#ccccc0", "#f8f2dc"];
export const barbeRase = (c, o = 0.5) => flou(aplat([[-64, 0], [-50, 10], [-42, 34], [-24, 42], [-6, 38], [16, 36], [38, 38], [52, 32], [64, 30], [56, 80], [26, 106], [-20, 100], [-62, 60]], c, o), 3) + aplat([[-2, 60], [16, 64], [36, 60], [30, 68], [16, 70], [4, 68]], "#fff", 0.06);
export function mercenaire({ wounded, elite }) {
  const P = G.peauMate;
  const A = use(G.acier, wounded, 0.15);
  const manteau = use(["#22344e", "#3a5270", "#5d7993", "#93adb8", "#e4ecdc"], wounded);
  const tete = () =>
    masse([[50, -78], [26, -112], [-26, -116], [-66, -86], [-74, -40], [-66, -6], [-56, -8], [-46, -50], [10, -80]], GRIS, { w: 8 }) + cou(P, { w: 1.16 }) +
    visage({ g: P, forme: { m: 1.7, c: 1.25, j: 1.2 }, age: 0.9, joue: 0.3, bas: barbeRase("#6d6a70", 0.4), yeux: { iris: "#5b86a8", taille: 0.9, ouvert: wounded ? [0.75, 0.3] : [0.74, 0.76], regard: [2.6, 0.5], lourd: 0.8 }, sourcils: { c: GRIS[1], ep: 10, haut: [-3, -2], fronce: wounded ? [2, 5] : [1, 1], arc: 0 }, nez: { w: 1.3, bosse: 4 }, bouche: { sourire: wounded ? -0.5 : 0.1, w: 0.95, levre: 0.65 }, sale: cicatrice([[34, -46], [42, -30], [47, -12], [50, 8]], P) + (wounded ? pansement(-32, 24, -16) : "") }) +
    meches([[[-54, -14], [-62, -20], [-68, -14], [-70, 0]], [[-52, -44], [-66, -52], [-78, -40], [-82, -20]], [[-36, -68], [-58, -88], [-80, -78], [-88, -56]], [[-8, -80], [-30, -110], [-60, -110], [-80, -96]], [[24, -84], [10, -116], [-20, -122], [-46, -120]], [[50, -72], [46, -104], [20, -120], [-6, -124]]], GRIS, { n: 5, w: 10, jeu: 5, val: (t) => 0.25 + 0.5 * t }) + (wounded ? bandeau(-64, -44) : "");
  const espadon = () => masse(angles([[-19, 0], [-17, -300], [0, -334], [17, -300], [19, 0]]), A, { plat: 0.55, contraste: 1.4, w: 9, sens: 90, biseau: 3 }) + ligne([[0, -8], [0, -270]], G.acier[1], 6, 0.8) + ligne([[3, -8], [3, -270]], "#fff", 2, 0.7) + cylindre(-62, -8, 124, 17, G.laiton, 1) + masse(cercle(-62, 0, 12), G.laiton) + masse(cercle(62, 0, 12), G.laiton) + rouage(0, 0, 19, { dents: 9, g: G.cuivre }) + tuyau([[0, 12], [0, 130]], 10, G.cuir, { droit: 1 }) + masse(cercle(0, 140, 16), G.laiton);
  const ruban = (x, y, g, r, l = 92) => pose(() => masse([[-10, 0, 1], [10, 0, 1], [14, l * 0.4], [5, l * 0.75], [13, l, 1], [0, l * 0.92, 1], [-11, l, 1], [-12, l * 0.7], [-5, l * 0.4]], g, { w: 6, sens: 80 }), { x, y, r });
  return [
    quartier("#a9bccb", ({ A: a, B, C }) => pont(-30, 250, 580, 130, a, { n: 14 }) + atelier(-20, 330, 150, 220, B, { toit: "scie", fenetres: [4, 3] }) + cheminee(130, 160, 30, 370, B, { fume: 5 }) + cheminee(470, 210, 40, 330, C, { fume: 3 }) + panache(350, 470, 4, 44, { dx: 40, dy: -8 }), { nuit: "#3d5878", or: "#ffe3b0" }),
    ...(elite ? [calque("aura", aura("#C6D0DE"))] : []),
    calque("cape", chaudiere(392, 220, 92, 230, { cheminees: [[0.3, 50, 0.24], [0.72, 74, 0.24]], g: G.fonte }) + panache(422, 160, 4, 15, { graine: 3 }) + panache(460, 136, 4, 15, { graine: 7 }) + pose(espadon, { x: 372, y: 358, r: -67, s: 1.12 }) + masse([[130, 344], [256, 310], [384, 344], [462, 420], [490, 560], [20, 560], [54, 420]], manteau, { w: 16 })),
    calque("corps", pose(tete, { x: 250, y: 206, s: 1.08, flip: 1, r: -2 }), { tremble: 3, strie: 0.13 }),
    calque("tenue",
      masse([[140, 380], [256, 350], [370, 380], [410, 570], [100, 570]], manteau, { w: 14, sens: 85 }) + masse([[176, 400], [256, 384], [338, 400], [356, 500], [256, 550], [156, 500]], A, { contraste: 1.3, biseau: 3 }) + coup([[256, 392], [258, 470], [256, 540]], 5, G.acier[0], 0.5) +
      masse([[178, 332], [206, 306], [256, 326], [306, 306], [334, 332], [358, 376], [300, 408], [256, 416], [212, 408], [154, 376]], A, { r: 30, contraste: 1.35, biseau: 3 }) + coup([[186, 340], [220, 330], [256, 344], [294, 330], [326, 340]], 5, G.acier[0], 0.7, { fin: 0.3 }) + coup([[210, 372], [226, 382], [234, 374]], 5, G.acier[1], 0.8) + boulons([[178, 374], [212, 394], [300, 394], [334, 374]], 5) +
      pose(() => epauliere(A, { s: 1.25, lames: 3, or: G.laiton, orne: elite }), { x: 108, y: 404, r: -16, flip: 1 }) +
      ruban(92, 430, ["#7a2436", "#b33a44", "#e4675a", "#f7a585", "#ffe5c4"], 14) + ruban(116, 440, ["#1f4f7a", "#2f7cb0", "#62b0dc", "#b0dcf0", "#ffffff"], 2) + ruban(140, 432, ["#8a6a2c", "#c79a34", "#f0c84e", "#fbe593", "#fffbe0"], -10) + boulon(116, 432, 9) + (elite ? rouage(256, 452, 28, { dents: 12 }) : "") + (wounded ? reprise([[196, 520, 20]], "#1f3148") + coup([[284, 440], [300, 470], [292, 496]], 6, G.acier[0], 0.8) : "")),
    calque("arme", automail([[402, 424], [470, 560], [404, 506]], { w: 40, g: A, os: G.fonte }) + pose(() => tuyau([[0, 14], [0, 130]], 10, G.cuir, { droit: 1 }) + masse(cercle(0, 140, 16), G.laiton) + pose(() => poing(A, { meca: 1, s: 1.12 }), { y: 62 }), { x: 372, y: 358, r: -67, s: 1.12 })),
    ...(elite ? [calque("eclat", eclats([[70, 120, 14], [180, 60, 13], [450, 90, 16], [200, 330, 12]]), { brut: 1 })] : []),
  ];
}

// ------------------------------------------------------------------------------------------- Ysaline
const JAIS = ["#1a1830", "#2c2742", "#46405e", "#75718e", "#cfcfe0"];
export function eclaireuse({ wounded, elite }) {
  const P = G.peauBrune;
  const V = use(["#1d4a44", "#2f7249", "#5da650", "#a4cf6b", "#effbc0"], wounded);
  const C = capuche(V, { pointe: [-58, -150] });
  const tete = () => C.derriere + cou(P, { w: 0.84 }) +
    visage({ g: P, forme: { m: 0.55, c: 0.7, j: 1.3 }, joue: 0.35, oreille: 0, yeux: { iris: "#7a9a3c", taille: 1.08, cils: 0.6, ouvert: wounded ? [0.4, 0.95] : [0.96, 0.96], regard: [4, -1] }, sourcils: { c: JAIS[0], ep: 7.4, haut: wounded ? [-3, 0] : [0, 0], fronce: wounded ? [5, 2] : [3, 3], arc: 2 }, nez: { w: 1.05 }, bouche: { sourire: wounded ? -0.4 : 0, w: 0.84, levre: 1.2, c: "#a85650" }, fatigue: wounded ? 0.8 : 0, sale: wounded ? pansement(-30, 26, -14) : "" }) +
    meches([[[-46, -84], [-60, -60], [-52, -34], [-62, 0]], [[-10, -98], [-34, -76], [-36, -52], [-48, -28]], [[20, -100], [2, -78], [2, -60], [-12, -44]], [[44, -92], [36, -74], [42, -58], [34, -44]], [[60, -76], [66, -56], [58, -40], [66, -18]]], JAIS, { n: 3, w: 13, val: (t) => 0.2 + 0.4 * t }) + (wounded ? bandeau(-62, -44, 0) : "") + C.devant +
    // Longue-vue de casque : trois lentilles repliées sur la capuche.
    pose(() => tuyau([[-44, 16], [-10, 4], [20, 2]], 5, G.cuivre) + cylindre(8, -14, 22, 28, G.laiton, 1) + cylindre(28, -18, 16, 36, G.cuivre, 1) + lentille(46, 0, 19, {}), { x: 0, y: -104, r: -18 });
  const arc = () => { const b = [[-30, -190], [26, -128], [36, -40], [30, 0], [36, 40], [26, 128], [-30, 190]]; return ligne([[-24, -186], [-34, 0], [-24, 186]], "#fff6dc", 2.6, 0.95) + ligne([[-18, -180], [10, 0], [-18, 180]], "#e8d6a4", 1.6, 0.8) + tuyau(b, 8, G.bois, { brides: [0.3, 0.7] }) + tuyau([[33, -30], [33, 30]], 11, G.cuir, { droit: 1, brides: [0, 1] }) + rouage(-26, -188, 18, { dents: 10 }) + rouage(-26, 188, 18, { dents: 10 }); };
  const longueVue = () => cylindre(-86, -17, 60, 34, G.cuivre, 1) + cylindre(-92, -21, 14, 42, G.laiton, 1) + cylindre(-30, -21, 12, 42, G.laiton, 1) + cylindre(-20, -14, 58, 28, G.laiton, 1) + cylindre(34, -17, 10, 34, G.cuivre, 1) + cylindre(42, -11, 48, 22, G.laiton, 1) + cylindre(86, -15, 12, 30, G.cuivre, 1);
  return [
    quartier("#93c95a", ({ A, B, C: c }) => verriere(250, 120, 300, 410, { fer: A, verre: ["#7cc08a", "#c3e39a", "#fff2b4"], n: 6, o: 0.9 }) + pont(-40, 330, 300, 90, B) + cheminee(40, 200, 28, 320, c, { fume: 4 }) + [[90, 440, 60], [30, 480, 70], [150, 500, 60]].map(([x, y, r]) => masse(cercle(x, y, r, r * 0.8), ["#2f6a55", "#4a8f58", "#7cbc62", "#b8da7e", "#f2f8bc"], { w: 13 })).join(""), { nuit: "#2a5a5e", soleil: [396, 80] }),
    ...(elite ? [calque("aura", aura("#8FCF5F"))] : []),
    calque("cape", pose(arc, { x: 414, y: 280, r: 20, s: 1.06 }) + masse([[150, 350], [256, 310], [360, 350], [430, 430], [450, 560], [50, 560], [80, 430]], V, { w: 15 })),
    calque("corps", pose(tete, { x: 246, y: 216, s: 1.05, flip: 1, r: 2 }), { tremble: 3, strie: 0.13 }),
    calque("tenue",
      masse([[190, 370], [256, 350], [322, 370], [350, 560], [160, 560]], G.cuir, { w: 11, sens: 80 }) + sangle([190, 370], [320, 520], 11, G.cuir.map((c) => mele(c, "#2c2742", 0.3))) + boucle(262, 450, 14) +
      masse([[180, 330], [214, 350], [256, 356], [300, 350], [334, 328], [392, 366], [440, 450], [452, 560], [330, 560], [320, 460], [262, 400], [196, 460], [180, 560], [44, 560], [66, 440], [118, 364]], V, { w: 13, contraste: 1.15, sens: (x) => 90 + (256 - x) * 0.2 }) + plis([[[[150, 376], [104, 450], [90, 550]], 10, 0.1], [[[352, 374], [394, 450], [400, 550]], 10, 0.12], [[[190, 372], [160, 440], [150, 540]], 8, 0.8]], V) + masse(cercle(256, 372, 22), G.laiton, { plat: 0.8, biseau: 2 }) + rouage(256, 372, 15, { dents: 9, g: G.cuivre, trous: 0 }) +
      (elite ? pose(() => epauliere(G.laiton, { orne: 1, lames: 2 }), { x: 394, y: 404, r: 22 }) + pose(() => epauliere(G.laiton, { orne: 1, lames: 2 }), { x: 116, y: 404, r: -22, flip: 1 }) : "") + (wounded ? reprise([[380, 470, 70], [116, 500, -50]], "#1d4a44") : "")),
    calque("arme", pose(longueVue, { x: 128, y: 400, r: -128, s: 1.12, flip: 1 }) + automail([[40, 520], [30, 640], [104, 520]], { w: 27, epaule: 0 }) + pose(() => poing(G.cuivre, { meca: 1, s: 1.08 }), { x: 122, y: 440, r: 40 })),
    calque("eclat", plumeCapuche() + (elite ? eclats([[80, 130, 14], [450, 70, 14], [330, 60, 12], [470, 420, 13]]) : ""), { tremble: 3 }),
  ];
}
const plumeCapuche = () => plume(334, 176, 38, 104, ["#8a2f3c", "#cf5340", "#f48a52", "#ffc98a", "#fff3d6"]);
export { plume, use, GRIS };
