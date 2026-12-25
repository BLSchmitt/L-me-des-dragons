// Les neuf décors : la Cité-vapeur a gagné partout, du désert aux cimes. Grande lumière, premiers plans calmes.
import { G, aplat, angles, boulons, cercle, chaudiere, coup, cylindre, eclair, gouache, groupe, lavis, lentille, ligne, lueur, masse, meches, panache, pose, rais, rouage, tuyau, vapeur, vers } from "./style.mjs";
import { atelier, cheminee, grue, pont, verriere } from "./machines.mjs";
import { membre } from "./betes.mjs";

const W = 960;
/** Un décor : ciel, plans, puis lumière ; le tiers bas s'apaise tout seul. */
const scene = (ciel, plans, lum = "") => () => [
  { id: "fond", svg: gouache("g-fond", ciel, { tremble: 7, strie: 0.1 }) },
  { id: "corps", svg: gouache("g-corps", plans, { tremble: 5, strie: 0.12, graine: 5 }) },
  { id: "eclat", svg: lum },
];
/** Ciel : dégradé peint autour du soleil. */
const ciel = (g, [sx, sy], { rx = 620, ry = 420, graine = 1, h = 540 } = {}) => lavis({ x: -8, y: -8, w: 976, h: h + 16 }, (u, v) => 1 - Math.hypot((u * W - sx) / rx, (v * h - sy) / ry), g, { t: 26, l: 100, graine, sens: (u, v) => (Math.atan2(v * h - sy, u * W - sx) * 180) / Math.PI + 90, jeu: 0.05 });
const brume = (g, c, t) => vers(g, c, t);
const mont = (pts, g, o = {}) => masse([[-30, 580, 1], ...pts, [990, 580, 1]], g, { w: 16, l: 64, n: 1.3, r: 90, sens: 8, contraste: 0.9, ...o });
const sol = (pts, g, o = {}) => mont(pts, g, { sens: 3, r: 60, contraste: 0.7, jeu: 0.06, ...o });
/** Un nuage : chaque boule bourgeonne, pour ne pas lire des billes. */
const nuages = (l, g = G.vapeur, o = 1) => vapeur(l.flatMap(([x, y, r], i) => (r < 22 ? [[x, y, r]] : [...[2.6, 3.5, 4.3, 5.2, 0.1].map((a, k) => { const b = a + ((i * 7 + k * 3) % 5) * 0.14; const q = r * (0.42 + ((i * 3 + k * 5) % 4) * 0.06); return [x + Math.cos(b) * r * 0.78, y + Math.sin(b) * r * 0.62, q]; }), [x, y + r * 0.1, r * 0.8]])), { g, o });
const touffe = (x, y, r, g, k = 0.8) => masse(cercle(x, y, r, r * k, 9), g, { w: Math.max(4, r * 0.2), contraste: 1.1 });
const herbes = (l, g) => l.map(([x, y, h]) => meches([[[x, y], [x - 5, y - h * 0.6], [x - 14, y - h]], [[x + 12, y], [x + 14, y - h * 0.7], [x + 18, y - h * 1.1]], [[x + 24, y], [x + 30, y - h * 0.5], [x + 42, y - h * 0.8]]], g, { n: 3, w: 6 })).join("");
const colonne = (x, y, w, h, g, casse = 0) => masse(angles(casse ? [[x - w / 2, y + 8], [x - w * 0.1, y - 6], [x + w * 0.2, y + 10], [x + w / 2, y - 2], [x + w / 2, y + h], [x - w / 2, y + h]] : [[x - w / 2, y], [x + w / 2, y], [x + w * 0.54, y + h], [x - w * 0.54, y + h]]), g, { sens: 88, r: w * 0.5, contraste: 1.15, w: Math.max(4, w * 0.16) }) + [-0.24, 0, 0.24].map((k) => ligne([[x + w * k, y + 12], [x + w * k, y + h]], g[1], Math.max(1.5, w * 0.05), 0.5)).join("") + (casse ? "" : masse(angles([[x - w * 0.8, y - w * 0.36], [x + w * 0.8, y - w * 0.36], [x + w * 0.6, y], [x - w * 0.6, y]]), g, { biseau: 2 })) + masse(angles([[x - w * 0.66, y + h - w * 0.2], [x + w * 0.66, y + h - w * 0.2], [x + w * 0.72, y + h + w * 0.14], [x - w * 0.72, y + h + w * 0.14]]), g, { biseau: 2 });

// ------------------------------------------------------------------------------------------- ravin
export const ravin = scene(
  ciel(["#2f7391", "#58a2b4", "#9ecfc4", "#fbe0a4", "#fff6d6"], [660, 110]) + nuages([[120, 90, 46], [180, 70, 56], [250, 96, 42], [820, 60, 34], [870, 78, 44], [930, 64, 40]], undefined, 0.9),
  (() => {
    const L = "#cfd8bc";
    const R = ["#4c4a62", "#805f5a", "#bd8960", "#e8bd80", "#fdecc0"];
    const T = [["#6e2f3e", "#a84a45", "#dd7c57", "#f8b683", "#ffebc6"], ["#1f5463", "#33828a", "#66b4a8", "#aedcc0", "#f3fbdc"], ["#7a5a3a", "#b48a48", "#e2be6c", "#f8e2a0", "#fff8dc"]];
    const tente = (x, y, w, h, g, tu = 1) => (tu ? tuyau([[x + w * 0.24, y - h * 0.4], [x + w * 0.26, y - h * 1.02], [x + w * 0.4, y - h * 1.18]], w * 0.045, G.cuivre, { brides: [0.35, 0.95] }) : "") +
      masse([[x - w * 0.56, y, 1], [x - w * 0.3, y - h * 0.52], [x, y - h, 1], [x + w * 0.3, y - h * 0.52], [x + w * 0.56, y, 1]], g, { w: w * 0.075, sens: (a) => 90 + (x - a) * (46 / w), contraste: 1.1 }) + masse([[x - w * 0.18, y, 1], [x - w * 0.02, y - h * 0.66, 1], [x + w * 0.14, y, 1]], ["#3c2a3e", "#5c3a44", "#8c5444", "#e09a50", "#ffd680"], { plat: 1, w: w * 0.05 }) + coup([[x - w * 0.02, y - h * 0.7], [x - w * 0.14, y - h * 0.3], [x - w * 0.24, y]], w * 0.06, g[3]) + tuyau([[x, y - h * 0.94], [x, y - h * 1.1]], 2.4, G.laiton, { droit: 1 });
    return mont([[0, 230], [110, 180], [220, 230], [330, 200], [440, 260], [560, 230], [680, 280], [800, 210], [900, 240], [960, 210]], brume(G.sarcelle, L, 0.55)) + cheminee(330, 120, 18, 120, brume(G.cuivre, L, 0.4), { fume: 4 }) + cheminee(366, 150, 14, 90, brume(G.cuivre, L, 0.4), { fume: 3, s: 4 }) + pont(-20, 232, 1000, 74, brume(G.sarcelle, L, 0.35), { n: 22 }) + tuyau([[-10, 214], [980, 214]], 7, brume(G.cuivre, L, 0.25), { droit: 1, brides: [0.1, 0.25, 0.4, 0.55, 0.7, 0.85] }) +
      // Les deux bords du ravin, la brume au fond.
      nuages([[420, 420, 60], [500, 400, 64], [580, 424, 58], [500, 450, 70], [650, 440, 50]], G.vapeur, 0.95) + masse([[960, 560, 1], [660, 560, 1], [684, 470], [716, 400], [750, 350], [840, 330], [970, 320, 1]], R, { w: 17, sens: 84, contraste: 1.15 }) + tuyau([[980, 420], [790, 414], [760, 470], [764, 560]], 17, G.cuivre, { brides: [0.2, 0.5, 0.8] }) +
      masse([[-20, 560, 1], [-20, 330, 1], [120, 322], [280, 332], [370, 356], [400, 420], [372, 480], [392, 560, 1]], R, { w: 17, sens: (x) => (x > 330 ? 84 : 4), contraste: 1.1 }) + sol([[-30, 400], [150, 420], [330, 460], [520, 516], [700, 516], [860, 470], [990, 450]], ["#3a5058", "#5b7060", "#8c9a68", "#c0c07c", "#f0ecb4"]) +
      tente(110, 372, 190, 130, T[0]) + tente(290, 384, 130, 92, T[1]) + tente(866, 366, 170, 118, T[2]) + panache(196, 216, 5, 13, { dx: 12, dy: -18, graine: 4 }) + panache(346, 270, 3, 9, { graine: 2 }) + panache(938, 222, 3, 11, { dx: -10, graine: 6 }) + rouage(30, 372, 34, { dents: 11 }) + chaudiere(210, 330, 40, 60, { cheminees: [[0.5, 20, 0.3]], feu: 1 }) + herbes([[380, 480, 26], [40, 440, 24], [900, 470, 28], [620, 524, 20]], ["#35564c", "#54805a", "#8cb068", "#c8d888", "#f8fbc8"]);
  })(),
  rais(660, 100, [[120, 9, 620, 0.5], [142, 7, 640, 0.42], [98, 8, 560, 0.4], [74, 8, 560, 0.35], [160, 7, 600, 0.3]]));

// ------------------------------------------------------------------------------------------- sable
export const sable = scene(
  ciel(["#4c8fae", "#8dc0bc", "#f3cf94", "#ffe6a8", "#fffbe4"], [300, 130], { ry: 380 }) + `<circle cx="300" cy="130" r="52" fill="#fffdf0" opacity=".9"/>` + nuages([[700, 70, 30], [750, 58, 38], [806, 76, 30]], undefined, 0.8),
  (() => {
    const S = ["#8c5a50", "#c48658", "#ecb970", "#fbdc9c", "#fff6d6"];
    const L = "#f6d69c";
    const derrick = (x, y, h) => grue(x, y, h, h * 0.6, brume(G.fonte, L, 0.45)) + "";
    return mont([[0, 300], [140, 276], [300, 300], [460, 272], [640, 296], [800, 268], [960, 290]], brume(S, "#f8e2b4", 0.4), { sens: 2 }) + derrick(24, 304, 130) + derrick(268, 304, 84) + cheminee(640, 176, 20, 120, brume(G.cuivre, L, 0.45), { fume: 4 }) + verriere(690, 214, 150, 90, { fer: brume(G.sarcelle, L, 0.4), n: 6 }) +
      // Le grand rouage enseveli.
      rouage(800, 330, 168, { dents: 22, trous: 6, g: brume(G.cuivre, L, 0.12), tourne: 0.1 }) + rouage(620, 372, 70, { dents: 13, g: brume(G.laiton, L, 0.1) }) +
      mont([[0, 380], [120, 350], [270, 372], [420, 404], [560, 392], [700, 372], [860, 392], [960, 420]], S, { sens: (x, y) => 4 + Math.sin(x / 90) * 10, l: 80 }) + colonne(110, 214, 42, 170, G.pierre, 1) + colonne(200, 280, 40, 110, G.pierre, 1) + tuyau([[-10, 330], [60, 330], [80, 400], [180, 420], [300, 414]], 17, G.cuivre, { brides: [0.12, 0.5, 0.8] }) + panache(306, 404, 4, 13, { dx: 18, dy: -10, graine: 3 }) + pose(() => masse(angles([[-60, 60], [-46, -30], [-10, -60], [40, -30], [56, 60]]), G.acier, { biseau: 3, plat: 0.5 }) + lentille(0, 4, 26), { x: 470, y: 408, r: -16, s: 0.7 }) +
      sol([[-30, 440], [140, 418], [330, 440], [520, 486], [720, 470], [880, 436], [990, 446]], S, { l: 100, val: 0.02 }) + [[[40, 470], [260, 460], [480, 510]], [[560, 510], [740, 486], [930, 470]], [[180, 510], [360, 506], [520, 530]]].map((q) => coup(q, 9, S[1], 0.4)).join("") + herbes([[880, 446, 26], [64, 446, 22]], ["#6a6a48", "#94905a", "#c4b46c", "#e8d890", "#fff8cc"]);
  })(),
  rais(300, 120, [[60, 9, 640, 0.4], [84, 7, 520, 0.4], [106, 9, 520, 0.4], [38, 7, 760, 0.35]]));

// ------------------------------------------------------------------------------------------- ruines
export const ruines = scene(
  ciel(["#4a7fa0", "#82b4bc", "#c9dcb8", "#ffe7ac", "#fffae0"], [480, 150]) + nuages([[90, 110, 44], [150, 90, 54], [220, 112, 40], [760, 80, 40], [820, 66, 50], [890, 90, 44]], undefined, 0.92),
  (() => {
    const L = "#e2dcb4";
    const P = ["#5c6878", "#8d9490", "#c4bfa2", "#eadfb8", "#fff8dc"];
    const V = ["#3a6a58", "#5d9560", "#94bf70", "#cfdf90", "#f8fbcc"];
    return mont([[0, 300], [200, 270], [400, 296], [600, 276], [800, 300], [960, 270]], brume(V, L, 0.55), { sens: 2 }) + [80, 124, 820, 870].map((x, i) => cheminee(x, 190 + (i % 2) * 26, 18, 110, brume(G.cuivre, L, 0.4), { fume: 3, s: i })).join("") + verriere(560, 226, 120, 74, { fer: brume(G.sarcelle, L, 0.45) }) +
      // Le temple éventré, retenu par des étais de fer et des conduites.
      colonne(230, 170, 46, 230, P) + colonne(320, 170, 46, 230, P) + masse(angles([[186, 120], [366, 126], [362, 158], [190, 154]]), P, { biseau: 4, plat: 0.6 }) + pose(() => masse(angles([[-90, 0], [0, -56], [70, -14], [66, 4], [-90, 4]]), P, { biseau: 4, plat: 0.6 }) + rouage(-6, -18, 18, { dents: 9 }), { x: 276, y: 118 }) + colonne(690, 250, 46, 160, P, 1) + colonne(780, 200, 46, 210, P) + colonne(868, 290, 46, 120, P, 1) + pose(() => masse(angles([[-90, -16], [84, -16], [90, 16], [-84, 16]]), P, { biseau: 4, plat: 0.6 }), { x: 826, y: 196, r: 12 }) +
      tuyau([[-10, 250], [150, 250], [176, 330], [176, 430]], 19, G.cuivre, { brides: [0.2, 0.5, 0.9] }) + tuyau([[980, 340], [730, 340], [716, 300], [650, 290], [634, 400]], 15, G.cuivre, { brides: [0.15, 0.4, 0.62, 0.9] }) + grue(420, 410, 230, 110, G.fonte) +
      sol([[-30, 400], [160, 392], [360, 410], [560, 430], [760, 406], [990, 396]], V, { val: 0.02 }) + pose(() => colonne(0, -90, 44, 170, P, 1), { x: 560, y: 432, r: 84, s: 0.86 }) + [[130, 430, 40, 26], [700, 440, 50, 30], [890, 440, 60, 34], [390, 432, 34, 20]].map(([x, y, w, h]) => masse(angles([[x - w, y + h * 0.6], [x - w * 0.8, y - h * 0.5], [x + w * 0.6, y - h * 0.6], [x + w, y + h * 0.5]]), P, { biseau: 3, plat: 0.6 })).join("") + rouage(84, 432, 46, { dents: 12, g: G.laiton }) + panache(490, 432, 5, 16, { dx: 6, dy: -26, graine: 5 }) + panache(620, 440, 3, 12, { dx: 6, dy: -20, graine: 8 }) +
      sol([[-30, 470], [200, 456], [480, 480], [740, 462], [990, 470]], V) + herbes([[60, 480, 28], [250, 476, 22], [820, 480, 30], [690, 490, 22], [930, 490, 24]], V) + touffe(330, 122, 20, V) + touffe(210, 160, 14, V);
  })(),
  rais(480, 130, [[64, 8, 560, 0.45], [84, 7, 480, 0.45], [104, 8, 480, 0.45], [126, 8, 560, 0.4], [46, 7, 640, 0.3]]));

// ------------------------------------------------------------------------------------------- ville
export const ville = scene(
  ciel(["#3a4a86", "#6f70b0", "#cf93a8", "#ffc890", "#fff0c0"], [540, 270], { rx: 600, ry: 330 }) + nuages([[140, 80, 40], [200, 62, 50], [270, 84, 38], [860, 110, 36], [910, 96, 44]], ["#7f7fbc", "#b39cc8", "#e6bcc4", "#ffdcb4", "#fff4d8"], 0.9),
  (() => {
    const L = "#e8a8a4";
    const loin = [["#4c5a90", "#6a74a8", "#9592bc", "#d0aebc", "#ffdcb8"], ["#3a4c80", "#54689c", "#7c8ab4", "#b8a8bc", "#fad0a8"]];
    let s = "";
    [[20, 260, 70], [100, 240, 60], [190, 270, 80], [300, 250, 60], [640, 256, 70], [730, 236, 56], [800, 262, 80], [900, 246, 70]].forEach(([x, y, w], i) => { s += atelier(x, y, w, 200, loin[0], { toit: ["pignon", "scie", "dome"][i % 3], fenetres: [3, 5] }); });
    s += [[90, 150, 16, 260], [270, 170, 18, 260], [620, 160, 18, 260], [880, 140, 18, 260]].map(([x, y, w, h], i) => cheminee(x, y, w, h, loin[1], { fume: 5, s: i + 2, bague: vers(G.laiton, L, 0.4) })).join("");
    // La tour de l'horloge.
    const [hx, hy] = [430, 178];
    s += masse(angles([[hx - 46, 120], [hx + 46, 120], [hx + 54, 460], [hx - 54, 460]]), ["#3f4c80", "#64689a", "#a08ca4", "#e2b498", "#ffe6b4"], { plat: 0.7, sens: 88, contraste: 1.15 }) + masse(angles([[hx - 60, 122], [hx, 20], [hx + 60, 122]]), ["#1f5468", "#2f7f88", "#5caaa0", "#a8d4b4", "#f2f8d4"], { contraste: 1.2, biseau: 3 }) + tuyau([[hx, 26], [hx, 2]], 3, G.laiton, { droit: 1 }) + cylindre(hx - 62, 116, 124, 13, G.laiton, 1) + cylindre(hx - 56, 240, 112, 11, G.laiton, 1) + rouage(hx, hy, 52, { dents: 22, trous: 0, moyeu: 0 }) + lueur(hx, hy, 84, "#ffe7a0", 0.8) + `<circle cx="${hx}" cy="${hy}" r="40" fill="#fff4cc"/>` + Array.from({ length: 12 }, (_, i) => ligne([[hx + Math.cos(i * 0.5236) * 31, hy + Math.sin(i * 0.5236) * 31], [hx + Math.cos(i * 0.5236) * 36, hy + Math.sin(i * 0.5236) * 36]], "#4a4470", 3)).join("") + coup([[hx, hy], [hx - 14, hy - 16]], 6, "#4a4470", 1, { debut: 0.8 }) + coup([[hx, hy], [hx + 18, hy - 24]], 4.4, "#4a4470", 1, { debut: 0.8 }) + rouage(hx, 300, 26, { dents: 10, g: G.cuivre }) + rouage(hx + 24, 334, 17, { dents: 9 });
    // Téléphérique, passerelles et toits proches.
    s += ligne([[474, 140], [720, 196], [960, 180]], "#4a4470", 3) + pose(() => ligne([[0, -26], [0, 0]], "#4a4470", 3) + masse([[-26, 0], [26, 0], [30, 22], [22, 36], [-22, 36], [-30, 22]], G.cuivre, { biseau: 2 }) + aplat([[-20, 7], [-3, 7], [-3, 21], [-20, 21]], "#ffe6a0") + aplat([[3, 7], [20, 7], [20, 21], [3, 21]], "#ffe6a0"), { x: 700, y: 222 }) + pont(480, 330, 260, 54, G.cuivre, { n: 8 });
    s += atelier(-30, 330, 210, 240, ["#2f3f70", "#4c5688", "#806f94", "#c4988c", "#ffd8a0"], { toit: "pignon", fenetres: [4, 4] }) + atelier(180, 372, 150, 200, ["#2c4468", "#3f6684", "#6c8e98", "#b8b098", "#fbe0ac"], { toit: "scie", fenetres: [3, 3] }) + verriere(330, 392, 170, 130, { n: 6 }) + atelier(740, 350, 240, 240, ["#2f3f70", "#4c5688", "#806f94", "#c4988c", "#ffd8a0"], { toit: "pignon", fenetres: [5, 4] }) + atelier(600, 404, 150, 170, ["#2c4468", "#3f6684", "#6c8e98", "#b8b098", "#fbe0ac"], { toit: "dome", fenetres: [3, 2] }) + cheminee(60, 214, 34, 130, G.cuivre, { fume: 5 }) + cheminee(240, 300, 24, 90, G.cuivre, { fume: 4, s: 3 }) + cheminee(900, 240, 34, 130, G.cuivre, { fume: 4, s: 6 }) + tuyau([[170, 400], [340, 380], [500, 420], [620, 400]], 9, G.cuivre, { brides: [0.2, 0.5, 0.8] });
    return s + sol([[-30, 470], [200, 462], [480, 480], [760, 466], [990, 470]], ["#26345e", "#38497a", "#5a6394", "#94809c", "#dcb0a0"], { contraste: 0.6, val: -0.1 }) + nuages([[60, 500, 34], [120, 510, 28], [860, 506, 36], [920, 498, 30]], ["#7f7fbc", "#b39cc8", "#e6bcc4", "#ffdcb4", "#fff4d8"], 0.7);
  })(),
  rais(540, 260, [[60, 8, 420, 0.3], [122, 8, 420, 0.3], [90, 8, 340, 0.3]], "#ffdca0"));

// ------------------------------------------------------------------------------------------- clairière
export const clairiere = scene(
  ciel(["#2c6a5c", "#4f9868", "#9ccb7c", "#eee9a0", "#fffbdc"], [500, 140], { rx: 480, ry: 360 }),
  (() => {
    const V = ["#1f5250", "#347650", "#64a354", "#a8cd6c", "#eff8b8"];
    const L = "#cfe49a";
    const P = ["#52686c", "#7e9486", "#b2bc98", "#dedcb0", "#fbf8d8"];
    // Troncs où grimpent des conduites ; frondaisons par grosses touches.
    const arbre = (x, w, g, tu) => membre([[x - w * 0.2, 500], [x, 320], [x + w * 0.1, 120], [x + w * 0.4, -30]], [w * 0.8, w * 0.5, w * 0.42, w * 0.4], g, { w: 9, sens: 88 }) + (tu ? tuyau([[x + w * 0.5, 480], [x + w * 0.3, 340], [x - w * 0.36, 240], [x + w * 0.3, 130], [x + w * 0.2, 0]], w * 0.12, G.cuivre, { brides: [0.2, 0.5, 0.8] }) : "");
    const E = ["#3f3548", "#6b4e4a", "#a07a54", "#d2ac70", "#fbe6ac"];
    let s = [[250, 60], [380, 40], [600, 44], [720, 60]].map(([x, w]) => arbre(x, w, brume(E, L, 0.55))).join("") + [[200, 60, 70], [310, 40, 80], [430, 10, 70], [560, 6, 70], [660, 40, 84], [790, 60, 76], [120, 120, 70], [860, 130, 70]].map(([x, y, r]) => touffe(x, y, r, brume(V, L, 0.45))).join("");
    s += verriere(420, 170, 160, 170, { fer: brume(G.sarcelle, L, 0.4), verre: ["#7cc89a", "#c3e8a4", "#fff4bc"] }) + sol([[-30, 360], [200, 344], [480, 336], [760, 346], [990, 360]], brume(V, L, 0.3));
    s += arbre(90, 96, E, 1) + arbre(870, 100, E, 1) + [[40, 40, 100], [150, 20, 84], [230, -10, 70], [930, 40, 104], [820, 14, 84], [740, -14, 66], [-6, 150, 70], [970, 160, 70]].map(([x, y, r]) => touffe(x, y, r, V)).join("");
    // Le cercle de pierres, cerclé de laiton, un rouage de lumière au sol.
    const pierre = (x, y, w, h, r) => pose(() => masse([[-w / 2, 0, 1], [-w * 0.46, -h * 0.7], [-w * 0.2, -h], [w * 0.3, -h * 0.94], [w * 0.5, -h * 0.5], [w / 2, 0, 1]], P, { w: w * 0.13, contraste: 1.15 }) + cylindre(-w * 0.52, -h * 0.4, w * 1.04, 11, G.laiton, 0, { bombe: 4 }) + rouage(0, -h * 0.64, w * 0.2, { dents: 9, g: G.cuivre }), { x, y, r });
    s += pierre(330, 392, 54, 116, -3) + pierre(640, 392, 54, 120, 4) + `<ellipse cx="482" cy="430" rx="190" ry="34" fill="#fff2a8" opacity=".35"/>` + `<g transform="translate(482 430) scale(1 .2)">${rouage(0, 0, 180, { dents: 24, g: brume(G.laiton, "#fff2b8", 0.3) })}</g>` + pierre(196, 430, 72, 150, 4) + pierre(778, 432, 74, 156, -5) + sol([[-30, 446], [170, 436], [320, 470], [480, 486], [640, 470], [800, 440], [990, 446]], V, { val: -0.03 }) + panache(140, 440, 4, 14, { dx: 14, dy: -14, graine: 4 }) + panache(836, 440, 4, 14, { dx: -12, dy: -14, graine: 2 }) + tuyau([[-10, 470], [80, 452], [130, 466]], 13, G.cuivre, { brides: [0.4, 0.9] }) + tuyau([[970, 470], [880, 452], [842, 466]], 13, G.cuivre, { brides: [0.4, 0.9] });
    return s + herbes([[40, 500, 34], [260, 500, 24], [700, 500, 26], [900, 504, 34], [120, 520, 24]], V) + [[300, 498], [660, 500], [230, 516], [742, 520]].map(([x, y]) => touffe(x, y, 7, ["#8c5aa0", "#b88ac8", "#e4bce4", "#fbe4f0", "#ffffff"])).join("");
  })(),
  rais(500, 20, [[70, 9, 520, 0.55], [90, 9, 500, 0.55], [110, 9, 520, 0.55], [50, 7, 560, 0.35], [130, 7, 560, 0.35]]) + [[380, 260, 9], [590, 300, 8], [450, 360, 7], [540, 220, 7], [300, 300, 7]].map(([x, y, r]) => lueur(x, y, r * 2, "#fffbd0", 1)).join(""));

// ------------------------------------------------------------------------------------------- oasis
export const oasis = scene(
  ciel(["#3b9ab4", "#6cc4c0", "#b8e2bc", "#ffeab0", "#fffce8"], [720, 120]) + nuages([[90, 90, 36], [140, 72, 46], [200, 92, 36], [420, 60, 26], [462, 52, 30]], undefined, 0.9),
  (() => {
    const S = ["#96665a", "#cc9460", "#f0c47a", "#fde2a4", "#fff8dc"];
    const L = "#fbe6b8";
    const V = ["#1c5c58", "#2f8a5c", "#66b85e", "#b0dc74", "#f3fbbc"];
    const palmier = (x, y, h, p, meca) => {
      const t = [[x, y], [x + p * 0.3, y - h * 0.5], [x + p, y - h]];
      return (meca ? tuyau(t, h * 0.04, G.cuivre, { brides: [0.1, 0.3, 0.5, 0.7, 0.9] }) : membre(t, [h * 0.062, h * 0.044, h * 0.036], G.bois, { w: 6, sens: 8 })) + [[-0.52, 0.12], [-0.46, -0.16], [-0.24, -0.34], [0.12, -0.36], [0.4, -0.2], [0.5, 0.1], [0.28, 0.3], [-0.28, 0.3]].map(([a, b], i) => { const [cx, cy] = [x + p, y - h]; const e = [cx + a * h, cy + b * h + h * 0.16]; const m = [cx + a * h * 0.55, cy + b * h * 0.6 - h * 0.1]; return coup([[cx, cy], m, e], h * 0.13, V[1 + (i % 3)], 1, { debut: 0.3 }) + coup([[cx, cy], [m[0], m[1] - h * 0.01], e], h * 0.04, V[3 + (i % 2)], 0.8, { debut: 0.3 }); }).join("") + (meca ? masse(cercle(x + p, y - h, h * 0.06), G.laiton) : [[-0.03, 0.05], [0.04, 0.05]].map(([a, b]) => masse(cercle(x + p + a * h, y - h + b * h, h * 0.032), ["#7a3f2c", "#b06a34", "#e09c48", "#fbcf80", "#fff2cc"])).join(""));
    };
    const eolienne = (x, y, h) => ligne([[x - h * 0.13, y], [x, y - h]], G.fonte[2], 4) + ligne([[x + h * 0.13, y], [x, y - h]], G.fonte[1], 4) + [0.25, 0.5, 0.75].map((k) => ligne([[x - h * 0.13 * (1 - k), y - h * k], [x + h * 0.13 * (1 - k), y - h * k]], G.fonte[2], 3)).join("") + Array.from({ length: 10 }, (_, i) => pose(() => masse(angles([[-3, -8], [-h * 0.045, -h * 0.28], [h * 0.045, -h * 0.28], [3, -8]]), G.laiton, { plat: 1 }), { x, y: y - h, r: i * 36 })).join("") + masse(cercle(x, y - h, 8), G.cuivre);
    return mont([[0, 290], [180, 256], [380, 288], [560, 262], [760, 290], [960, 260]], brume(S, "#fdeecb", 0.45), { sens: 2 }) + verriere(400, 170, 200, 130, { fer: brume(G.sarcelle, L, 0.3), n: 7 }) + verriere(590, 220, 100, 80, { fer: brume(G.sarcelle, L, 0.3), n: 4 }) + cheminee(366, 190, 16, 110, brume(G.cuivre, L, 0.3), { fume: 4 }) + mont([[0, 330], [200, 312], [420, 320], [640, 312], [960, 330]], S, { sens: 2 }) +
      eolienne(720, 340, 180) + eolienne(296, 330, 110) +
      // Le bassin et ses reflets.
      masse([[180, 400], [300, 352], [500, 340], [700, 354], [800, 400], [720, 452], [500, 470], [280, 452]], ["#13606c", "#219098", "#4cc0b8", "#a4e6cc", "#f6ffe0"], { plat: 0.8, sens: 1, w: 13, l: 80, contraste: 1.1 }) + [[[260, 390], [360, 384], [460, 392]], [[520, 372], [610, 366], [700, 376]], [[380, 430], [480, 426], [600, 434]]].map((q) => coup(q, 7, "#f6ffe6", 0.8)).join("") + tuyau([[980, 330], [830, 330], [800, 370], [760, 384]], 16, G.cuivre, { brides: [0.2, 0.6, 0.95] }) + coup([[752, 388], [736, 400], [732, 420]], 20, "#d8fbf0", 0.95, { fin: 0.7 }) + nuages([[730, 424, 14], [748, 430, 12], [712, 430, 11]], G.vapeur) +
      palmier(150, 420, 270, 40, 0) + palmier(70, 440, 330, -30, 1) + palmier(850, 420, 280, -36, 0) + palmier(920, 450, 350, 20, 1) + palmier(220, 410, 170, 34, 0) + sol([[-30, 420], [120, 416], [240, 452], [420, 488], [600, 488], [780, 454], [900, 418], [990, 430]], S) + rouage(806, 470, 34, { dents: 11 }) + herbes([[786, 508, 28], [816, 508, 26], [170, 460, 40], [240, 470, 34], [760, 470, 36], [860, 456, 40], [60, 470, 34]], V) + panache(300, 318, 3, 9, { graine: 6 });
  })(),
  rais(720, 110, [[118, 8, 620, 0.45], [140, 8, 640, 0.4], [96, 8, 520, 0.4], [160, 7, 660, 0.3]]));

// ------------------------------------------------------------------------------------------- temple de la tempête
export const temple_tempete = scene(
  ciel(["#36477e", "#5a74a8", "#8fb0c4", "#f0d8b0", "#fff4d4"], [230, 190], { rx: 560, ry: 360 }) + nuages([[560, 70, 70], [660, 50, 84], [780, 70, 90], [890, 90, 84], [720, 120, 70], [840, 150, 70], [600, 130, 50], [940, 170, 60]], ["#3f4a80", "#5a68a0", "#8490be", "#bcbcd4", "#fbe8cc"], 1),
  (() => {
    const P = ["#4c5a7c", "#74829a", "#a8acae", "#dccfb4", "#fff2d2"];
    const R = ["#2f3f64", "#4c5c7c", "#7c8290", "#baa894", "#f6dcb0"];
    const bobine = (x, y, h) => tuyau([[x, y], [x, y - h]], 7, G.cuivre, { droit: 1 }) + Array.from({ length: 6 }, (_, i) => cylindre(x - 17 + i, y - h * 0.4 - i * 13, 34 - i * 2, 8, G.laiton, 1)).join("") + masse(cercle(x, y - h - 8, 13), G.laiton) + lueur(x, y - h - 8, 44, "#c8f0ff", 0.9);
    return masse([[-20, 330, 1], [300, 322], [600, 326], [980, 330, 1], [980, 560, 1], [-20, 560, 1]], ["#2c5478", "#3f7894", "#6ca4ac", "#b4ccb8", "#fff0c4"], { plat: 1, sens: 1, w: 13, l: 100, contraste: 1.1 }) + [[[60, 352], [160, 346], [270, 354]], [[140, 384], [260, 378], [380, 388]], [[40, 416], [150, 410], [250, 418]]].map((q) => coup(q, 7, "#fff4d0", 0.7)).join("") + eclair([[700, 150], [676, 200], [704, 214], [672, 262], [694, 274], [668, 326]], 5, "#fff", "#c8dcff") + eclair([[880, 180], [900, 226], [880, 240], [902, 296]], 3.6, "#fff", "#c8dcff") +
      // Un navire-phare, au large.
      cheminee(140, 250, 16, 80, brume(G.cuivre, "#cfc8b4", 0.4), { fume: 5, dx: 18 }) + masse(angles([[84, 322], [204, 322], [188, 342], [100, 342]]), brume(G.fonte, "#cfc8b4", 0.3), {}) +
      // La falaise et le temple, hérissé de bobines.
      masse([[980, 560, 1], [420, 560, 1], [452, 500], [430, 440], [480, 400], [560, 384], [760, 376], [980, 370, 1]], R, { w: 18, sens: (x, y) => (y > 410 ? 82 : 4), contraste: 1.15 }) + tuyau([[980, 440], [620, 440], [560, 470], [540, 560]], 18, G.cuivre, { brides: [0.15, 0.4, 0.62, 0.86] }) +
      bobine(560, 380, 170) + bobine(950, 376, 190) + masse(angles([[610, 360], [920, 360], [934, 390], [596, 390]]), P, { biseau: 4, plat: 0.6 }) + aplat([[640, 214, 1], [890, 214, 1], [890, 362, 1], [640, 362, 1]], "#3a4872", 0.8) + lueur(765, 310, 90, "#ffd98a", 0.9) + [640, 702, 828, 890].map((x) => colonne(x, 224, 34, 136, P)).join("") + masse(angles([[604, 176], [926, 176], [918, 210], [612, 210]]), P, { biseau: 4, plat: 0.6 }) + masse(angles([[592, 178], [765, 88], [938, 178]]), ["#285868", "#3c8088", "#74aca4", "#c0d0b4", "#fff2cc"], { biseau: 5, plat: 0.6, contraste: 1.2 }) + rouage(765, 144, 27, { dents: 11 }) + lentille(765, 144, 14) + rouage(765, 318, 40, { dents: 13, g: G.cuivre }) + eclair([[560, 200], [592, 170], [580, 154], [640, 112], [700, 92], [765, 84]], 3.4, "#fff", "#a8dcff") + eclair([[950, 178], [900, 140], [880, 146], [840, 104], [765, 84]], 3.4, "#fff", "#a8dcff") + panache(880, 372, 3, 11, { graine: 5, dx: 14 }) +
      sol([[-30, 520], [200, 500], [420, 470], [620, 460], [820, 452], [990, 440]], ["#2c4a5c", "#466a64", "#789270", "#b8b888", "#f4ecbc"], { val: -0.03 }) + herbes([[460, 480, 24], [640, 476, 26], [880, 470, 28], [330, 500, 22]], ["#35564c", "#54805a", "#8cb068", "#c8d888", "#f8fbc8"]);
  })(),
  rais(230, 180, [[62, 8, 460, 0.35], [84, 8, 400, 0.35], [40, 8, 560, 0.3], [18, 7, 560, 0.25]]));

// ------------------------------------------------------------------------------------------- montagnes
export const montagnes = scene(
  ciel(["#3f6fa4", "#76a8c8", "#b8d4d4", "#fbe8bc", "#fffae6"], [300, 100]) + nuages([[620, 90, 50], [700, 70, 64], [790, 90, 56], [880, 70, 60], [950, 100, 50]], ["#8ca8c4", "#b8cad6", "#e2e6e0", "#fdf2d8", "#ffffff"], 0.95),
  (() => {
    const M = ["#2f4c7c", "#4c72a0", "#84a8c4", "#c4d6d8", "#fff8e4"];
    const L = "#cddde0";
    const cime = (x, y, w, h, g) => masse([[x - w, y + h, 1], [x - w * 0.42, y + h * 0.4], [x - w * 0.16, y + h * 0.2], [x, y, 1], [x + w * 0.2, y + h * 0.24], [x + w * 0.5, y + h * 0.5], [x + w, y + h, 1]], g, { w: w * 0.09, l: w * 0.3, sens: (a) => (a < x ? 118 : 62), contraste: 1.25 }) + masse([[x, y, 1], [x - w * 0.13, y + h * 0.18], [x - w * 0.06, y + h * 0.26], [x - w * 0.01, y + h * 0.2], [x + w * 0.05, y + h * 0.32], [x + w * 0.1, y + h * 0.22], [x + w * 0.2, y + h * 0.26]], ["#a8c0d8", "#d8e4e8", "#f8f8ee", "#ffffff", "#ffffff"], { w: w * 0.05 });
    const viaduc = Array.from({ length: 8 }, (_, i) => { const x = -30 + i * 134; return masse(angles([[x, 300], [x + 26, 300], [x + 32, 460], [x - 6, 460]]), ["#46587c", "#6f8098", "#a4aeac", "#dcd4b4", "#fff4d4"], { sens: 88, contraste: 1.1 }) + `<path d="M${x + 26} 330q54 -58 108 0" fill="none" stroke="#6f8098" stroke-width="12"/>`; }).join("");
    const wagon = (x) => masse(angles([[x, 240], [x + 84, 240], [x + 88, 278], [x - 4, 278]]), G.sarcelle, { biseau: 3, contraste: 1.2 }) + [10, 34, 58].map((k) => aplat([[x + k, 247], [x + k + 16, 247], [x + k + 16, 262], [x + k, 262]], "#ffe6a0")).join("") + [16, 66].map((k) => rouage(x + k, 282, 10, { dents: 10, trous: 0 })).join("");
    return cime(180, 120, 230, 240, brume(M, L, 0.5)) + cime(820, 110, 260, 260, brume(M, L, 0.45)) + cime(500, 70, 300, 320, brume(M, L, 0.22)) + tuyau([[500, 360], [470, 270], [520, 200], [496, 150]], 6, brume(G.cuivre, L, 0.3), { brides: [0.3, 0.6, 0.95] }) + panache(498, 140, 3, 9, { graine: 2, dx: 12 }) + cime(60, 210, 200, 200, M) + cime(930, 200, 210, 210, M) + nuages([[300, 330, 40], [370, 320, 46], [640, 322, 44], [710, 334, 40], [500, 344, 46], [180, 344, 36], [820, 344, 40]], ["#8ca8c4", "#b8cad6", "#e2e6e0", "#fdf2d8", "#ffffff"], 0.95) +
      viaduc + cylindre(-20, 288, 1000, 16, G.cuivre, 1) + boulons(Array.from({ length: 16 }, (_, i) => [20 + i * 62, 296]), 3.4) +
      // Le train à crémaillère.
      wagon(560) + wagon(660) + cylindre(440, 238, 96, 40, G.cuivre, 1, { bombe: 5 }) + cylindre(462, 236, 9, 44, G.laiton, 1) + cylindre(494, 236, 9, 44, G.laiton, 1) + cylindre(458, 210, 17, 30, G.cuivre) + cylindre(452, 204, 29, 10, G.laiton) + masse(angles([[518, 216], [552, 216], [552, 280], [518, 280]]), G.sarcelle, { biseau: 2 }) + aplat([[525, 224], [545, 224], [545, 244], [525, 244]], "#ffe6a0") + lentille(436, 258, 11) + lueur(428, 258, 40, "#fff0b0", 0.9) + [456, 486, 530].map((x) => rouage(x, 282, 13, { dents: 11, g: G.laiton })).join("") + panache(466, 194, 7, 14, { dx: 34, dy: -9, croit: 1.16, graine: 3 }) +
      sol([[-30, 420], [150, 404], [340, 440], [520, 456], [720, 436], [860, 408], [990, 420]], ["#24485c", "#3c6c68", "#6c9870", "#b0c088", "#f4f0bc"]) + [[40, 420], [90, 412], [140, 424], [840, 424], [890, 412], [940, 422]].map(([x, y], i) => [0, 1, 2].map((k) => masse([[x - 26 + k * 6, y - k * 26, 1], [x, y - 46 - k * 26, 1], [x + 26 - k * 6, y - k * 26, 1]], ["#1c4450", "#2c6660", "#4c8c68", "#8cb87c", "#e4f0b0"], { w: 5, val: i % 2 ? 0.05 : -0.05 })).join("")).join("") + tuyau([[-10, 460], [120, 452], [180, 500], [180, 560]], 15, G.cuivre, { brides: [0.2, 0.6] }) + rouage(812, 440, 30, { dents: 11 }) + herbes([[782, 474, 26], [812, 478, 22], [840, 470, 24]], ["#24485c", "#3c6c68", "#6c9870", "#b0c088", "#f4f0bc"]);
  })(),
  groupe(Array.from({ length: 46 }, (_, i) => { const x = 380 + ((i * 137) % 600); const y = (i * 89) % 400; return ligne([[x, y], [x - 12, y + 34]], "#e8f6fa", 2.2); }).join(""), 0.5) + rais(300, 90, [[80, 8, 520, 0.4], [102, 8, 520, 0.4], [58, 8, 560, 0.35], [36, 7, 640, 0.3]]));

// ------------------------------------------------------------------------------------------- temple de la nuit
export const temple_nuit = scene(
  ciel(["#2c3470", "#454f98", "#6e78bc", "#e0b88c", "#ffeeb8"], [480, 210], { rx: 460, ry: 380 }),
  (() => {
    const P = ["#2c3870", "#47569a", "#7684bc", "#bcb8cc", "#fdeac4"];
    const L = "#9a9ac8";
    // Au fond : rosace-horloge et grand orgue à vapeur.
    let s = lueur(480, 190, 260, "#ffe6a0", 0.9) + rouage(480, 180, 118, { dents: 28, trous: 0, moyeu: 0 }) + Array.from({ length: 12 }, (_, i) => pose(() => masse([[0, -30, 1], [20, -62], [16, -94], [0, -102], [-16, -94], [-20, -62]], [["#3a5ab0", "#5a8ad8", "#8ec4f0", "#d0eef8", "#ffffff"], ["#7a4ab0", "#a878d8", "#d4b0f0", "#f4dcf8", "#ffffff"], ["#c07a2c", "#eeb040", "#ffd97a", "#fff2bc", "#ffffff"]][i % 3], { w: 5 }), { x: 480, y: 180, r: i * 30 })).join("") + rouage(480, 180, 32, { dents: 12, g: G.cuivre });
    [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].forEach((k) => { const x = 480 + k * 25 + Math.sign(k) * 24; const h = 150 - Math.abs(k) * 16; s += cylindre(x - 10, 400 - h, 20, h, brume(G.laiton, L, 0.12)) + aplat([[x - 6, 400 - h + 24], [x, 400 - h + 14], [x + 6, 400 - h + 24], [x, 400 - h + 32]], G.laiton[0]); });
    s += panache(350, 300, 3, 11, { dx: -12, graine: 3 }) + panache(610, 300, 3, 11, { dx: 12, graine: 4 }) + cylindre(320, 392, 320, 20, G.cuivre, 1);
    // Colonnades fuyantes et ogives.
    for (const [x, w, t] of [[300, 30, 0.35], [206, 42, 0.2], [82, 60, 0]]) for (const f of [0, 1]) {
      const X = f ? W - x : x;
      const g = brume(P, L, t);
      const h = 400 + w * 1.1;
      s += masse(angles([[X - w / 2, -10], [X + w / 2, -10], [X + w * 0.56, h], [X - w * 0.56, h]]), g, { sens: 88, r: w * 0.5, contraste: 1.2, w: w * 0.2 }) + [0.2, 0.55, 0.86].map((k) => cylindre(X - w * 0.6, h * k, w * 1.2, w * 0.24, brume(G.laiton, L, t), 0, { bombe: 4 })).join("") + tuyau([[X + (f ? -1 : 1) * w * 0.66, h], [X + (f ? -1 : 1) * w * 0.66, -10]], w * 0.12, brume(G.cuivre, L, t), { droit: 1, brides: [0.3, 0.7] });
    }
    for (const [a, b, y] of [[300, 660, 30], [206, 754, -20]]) s += `<path d="M${a} ${y + 90}Q${a + 20} ${y - 30} 480 ${y - 60}Q${b - 20} ${y - 30} ${b} ${y + 90}" fill="none" stroke="${brume(P, L, 0.25)[2]}" stroke-width="16"/><path d="M${a} ${y + 86}Q${a + 20} ${y - 36} 480 ${y - 66}Q${b - 20} ${y - 36} ${b} ${y + 86}" fill="none" stroke="${G.laiton[2]}" stroke-width="4"/>`;
    // Statues-gardiennes, une lampe au creux des mains.
    const statue = (x, flip) => pose(() => masse(angles([[-46, 0], [46, 0], [52, 44], [-52, 44]]), P, { biseau: 3 }) + rouage(0, 22, 14, { dents: 9 }) + rouage(0, -190, 44, { dents: 16, trous: 0, moyeu: 0 }) + masse([[-24, -160], [0, -178], [24, -160], [42, -90], [44, 0, 1], [-44, 0, 1], [-42, -90]], P, { w: 9, contraste: 1.2, sens: (a) => 90 - a * 0.2 }) + masse([[-24, -186], [0, -220], [24, -186], [20, -158], [-20, -158]], P, { w: 6 }) + aplat([[-13, -188], [0, -198], [13, -188], [9, -166], [-9, -166]], "#2c3870") + lueur(-5, -180, 9, "#ffe08a", 1) + lueur(5, -180, 9, "#ffe08a", 1) + lueur(0, -96, 60, "#ffd870", 1) + masse(cercle(0, -96, 13), ["#e8a83c", "#ffd35c", "#ffeb9c", "#fffbe0", "#ffffff"]) + coup([[-32, -110], [-22, -82], [0, -82], [22, -82], [32, -110]], 13, P[2], 1, { debut: 0.7, fin: 0.7 }), { x, y: 420, s: 1.05, flip });
    s += statue(212, 0) + statue(748, 1);
    // Dallage : rosace de rouage, reflets d'or.
    s += masse([[-20, 450, 1], [240, 432], [480, 412], [720, 432], [980, 450, 1], [980, 560, 1], [-20, 560, 1]], ["#28346c", "#3c4a8c", "#5a68a8", "#9894b8", "#f0cc9c"], { plat: 0.9, sens: 1, w: 13, l: 90, contraste: 0.8, val: -0.06 }) + `<ellipse cx="480" cy="462" rx="230" ry="36" fill="#ffd98a" opacity=".32"/><g transform="translate(480 466) scale(1 .17)">${rouage(0, 0, 210, { dents: 26, g: brume(G.laiton, "#6a6aa8", 0.35) })}</g>`;
    return s + nuages([[60, 500, 28], [110, 512, 24], [900, 500, 28], [850, 512, 24]], ["#6a74b4", "#9298c8", "#c4bcd8", "#f0dcd0", "#fff6e0"], 0.8);
  })(),
  rais(480, 170, [[64, 9, 420, 0.4], [90, 10, 380, 0.42], [116, 9, 420, 0.4], [40, 8, 460, 0.28], [140, 8, 460, 0.28]], "#ffe6a4") + [[300, 220, 6], [660, 240, 6], [400, 350, 5], [570, 330, 5], [480, 380, 6], [250, 130, 5], [700, 120, 5]].map(([x, y, r]) => lueur(x, y, r * 2.4, "#fff2b8", 1)).join(""));

