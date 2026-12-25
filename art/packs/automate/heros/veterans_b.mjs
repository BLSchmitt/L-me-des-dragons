// Colin (braconnier), Octavie (horlogère), Anselme (souffleur de brume).
import { aplat, bille, boite, cercle, courbe, dessin, ellipse, flou, fuseau, g, halo, piece, polaire, rad, ressort, rouage, serie, sombre, spirale, trait, vis } from "../style.mjs";
import { bandage, ecrin, main, poing, TEINTS } from "../visage.mjs";
import { sangle } from "../corps.mjs";
import { bras, coque, cou, devant, epaule, grandeClef, moteur } from "../bustes.mjs";
import { calotte, chaineTresse, figure, lames, poseTete, trappe } from "../figures.mjs";
import { fiole, montre, plume } from "../objets.mjs";

const chaine = (pts) => trait(courbe(pts), "#8f5524", 6) + trait(courbe(pts), "#ffe9a6", 3, 1, 'stroke-dasharray="7 4"');
/** Piège à mâchoires, ouvert et souriant. */
const piege = () => piece("M-44 6A44 40 0 0 1 44 6L34 6A34 31 0 0 0 -34 6Z", "acier", 3) + serie(7, (i) => { const [x, y] = polaire(0, 6, 35, 198 + i * 24); return g(piece("M-6 0L0 13L6 0Z", "acier", 1.4), { x, y: y + 1, r: 198 + i * 24 + 90 }); }) + piece(boite(-50, 2, 100, 14, 6), "cuivre", 3) + ressort([-46, 24], [46, 24], 7, 10, 3) + vis(-42, 9, 6) + vis(42, 9, 6);

// Colin soulève le bord de son chapeau ; le piège pend au bout de sa chaîne.
export const colin = dessin((o) => { const t = TEINTS.mat, C = "#B7A05A", CH = "#7d5430"; return [
  ecrin("#dcc77c", "losanges", { velours: "#3e5a3a", clairiere: 0.5 }),
  { id: "cape", svg: grandeClef(92, 150, -40, 1.25, "laiton", 230) },
  { id: "corps", svg: cou(250, 280, 262, 344, { r: 21 }) + coque("#8a7a46", { x: 262, l: 84, b: 68, y: 342, pente: 8 }) },
  { id: "tenue", svg: moteur(262, 460, 52, C, "plume", { forme: "ecu", fort: 1.1 }) + epaule(174, 404, 28, "laiton", { bague: "#5c5230" }) + epaule(352, 390, 28, "laiton", { bague: "#5c5230" }) + piece("M190 350Q262 316 330 340Q346 370 314 388Q262 410 206 394Q176 376 190 350Z", "#d2573f", 8) + trait("M204 366Q262 400 322 358M214 384Q262 402 308 380", "#7a2430", 3.4, 0.5) + piece("M210 384Q196 430 158 456L190 468Q228 432 238 392Z", "#d2573f", 5) + [[208, 366], [238, 382], [272, 384], [306, 368]].map(([x, y]) => aplat(cercle(x, y, 5), "#ffe1b0", 0.85)).join("") },
  { id: "tete", svg: poseTete(calotte("longue", sombre(CH, 0.3), { h: 100, bas: 34 }) + figure({ t, forme: "longue", tour: 0.65, iris: "#8aa032", oeil: { haut: 0.42, bas: 0.26, biais: -5, regard: [-0.6, 0.1], s: 0.95 }, sourcils: { c: "#54371f", e: 8, a: [10, -14], y: [6, -6] }, levres: { w: 22, c: 0.7, biais: 0.95 }, nez: 1.35, joue: 0.7, trappe: { x: -46, y: 28, a: 23, b: 31 }, ouies: false, blesse: o.wounded, dessus: piece(courbe([[8, 98], [18, 94], [28, 98], [26, 116], [18, 126], [10, 114]], true), CH, 3) }) +
    lames([[[[54, -70], [74, -46], [76, -14], [90, 10]], [9, 14, 10, 1]], [[[-54, -70], [-78, -44], [-78, -6], [-92, 26]], [10, 16, 12, 1]], [[[-52, -60], [-66, -30], [-58, -8], [-66, 14]], [8, 12, 9, 1]]], CH) + (o.wounded ? bandage(-44, 72) : "") +
    piece(courbe([[-64, -60], [-60, -116], [-20, -150], [32, -146], [64, -114], [66, -60], [0, -76]], true), "#7f8f46", 9) + piece("M-70 -76Q0 -102 72 -76L74 -56Q0 -84 -72 -56Z", "#7c4a34", 3) + piece("M-128 -44C-90 -74 -44 -72 0 -70C50 -70 92 -92 136 -86C116 -50 64 -46 0 -46C-64 -44 -104 -26 -128 -44Z", "#8f9f52", 6) + rouage(-30, -84, 21, { dents: 10, bras: 0 }) + g(plume(108, "#e2573f", true), { x: -28, y: -92, r: -22 }), { x: 246, y: 206, r: -8, s: 1.02 }) },
  { id: "accessoire", svg: bras([362, 398], [446, 350], [396, 184], "#8a7a46", { r1: 18, r3: 13 }) + poing(374, 138, { t, s: 1.12, r: -40, sens: -1 }) + bras([164, 412], [84, 418], [98, 344], "#8a7a46", { r1: 18, r3: 13 }) + devant(chaine([[108, 324], [122, 370], [128, 408]]) + g(piege(), { x: 132, y: 444, s: 1.05, r: 5 })) + poing(102, 316, { t, s: 1.12, r: 12 }) },
]; });

// Octavie tient sa grande montre au bout de sa chaîne et vous regarde par-dessus son monocle.
export const octavie = dessin((o) => { const t = TEINTS.clair, C = "#D9A7FF", G = "#cbc6dc", V = "#7d57b4";
  const m = (x, y, r, a, b, rot, c) => g(montre(r, { a, b, c }), { x, y, r: rot });
  return [
    ecrin("#dcb6ff", "vagues", { velours: "#54307c", clairiere: 0.5 }),
    { id: "aura", svg: m(76, 132, 34, 50, 300, -14, "#fff3dd") + m(452, 56, 27, 200, 80, 12, "#e4f4ff") + grandeClef(428, 158, 42, 1.25, "laiton", 130) },
    { id: "corps", svg: cou(254, 280, 252, 340, { r: 23 }) + coque(V, { x: 252, l: 98, b: 88, y: 340 }) },
    { id: "tenue", svg: piece("M206 346L252 372L298 346L322 590H182Z", "#fff6ef", 5) + moteur(252, 468, 58, C, "rond", { fort: 1.1 }) + trait("M252 468V446M252 468L267 476", "#54307c", 5) + [0, 1].map((i) => piece(`M${212 - i * 4} ${352 + i * 22}q40 26 ${80 + i * 8} 0l5 14q-45 28 ${-90 - i * 8} 0z`, "#ffffff", 3, { ombre: "#b99ac8" })).join("") + epaule(152, 398, 32, "laiton", { bague: "#54307c" }) + epaule(352, 398, 32, "laiton", { bague: "#54307c" }) },
    { id: "tete", svg: poseTete(bille(-6, -134, 38, G) + spirale(-6, -134, 31, 3, 7, sombre(G, 0.35)) + g(piece(boite(-5, -74, 10, 148, 4), "laiton", 2) + bille(0, -78, 9, C), { x: -6, y: -134, r: 64 }) + calotte("ronde", sombre(G, 0.25), { h: 112 }) + figure({ t, forme: "ronde", tour: 0.3, iris: "#8a5fc0", oeil: { haut: 0.26, bas: 0.34, biais: 4, regard: [0.1, 0.05], fard: "#d9b8ec", cils: 2 }, sourcils: { c: "#9a93ae", e: 5, a: [6, 6], y: [-1, -3] }, levres: { w: 22, c: 1.15, levre: 0.5 }, joue: 1.3, rides: 1, trappe: { x: -58, y: 34, a: 21, b: 27, lueur: "#e0a4ff" }, ouies: false, blesse: o.wounded }) +
      lames([[[[60, -76], [88, -48], [90, -10], [76, 22]], [10, 17, 13, 1]], [[[-60, -76], [-88, -48], [-90, -14], [-82, 6]], [10, 17, 13, 1]], [[[-2, -112], [-46, -106], [-80, -78], [-86, -36]], [12, 22, 18, 1]], [[[2, -112], [46, -106], [80, -78], [86, -36]], [12, 22, 18, 1]], [[[0, -112], [-22, -92], [-46, -74], [-66, -54]], [10, 16, 13, 1]], [[[0, -112], [22, -92], [46, -74], [66, -54]], [10, 16, 13, 1]]], G) + (o.wounded ? bandage(-56, 80) : "") +
      piece(cercle(41, 6, 35) + cercle(41, 6, 29), "laiton", 3.4) + aplat("M18 -2A25 25 0 0 1 40 -19Q28 -6 25 12Z", "#fff", 0.55) + chaine([[75, 14], [94, 50], [90, 96]]), { x: 254, y: 196, r: 6, s: 1.04 }) },
    { id: "accessoire", svg: bras([360, 408], [436, 446], [372, 492], V, { r1: 21 }) + poing(344, 500, { t, s: 1.1, r: 84, sens: -1 }) + bras([142, 408], [62, 420], [86, 322], V, { r1: 21 }) + devant(chaine([[100, 294], [128, 330], [130, 352]]) + g(montre(50, { a: 60, b: 300 }), { x: 132, y: 424, r: 5 })) + poing(96, 288, { t, s: 1.18, r: 18 }) },
  ]; });

// Anselme rêve devant sa bulle de verre soufflé.
export const anselme = dessin((o) => { const t = TEINTS.clair, C = "#9AD8E8", B = "#f0e2c8", R = "#4f8fa8";
  const vap = (pts, w, op) => `<path d="${fuseau(pts, w, 20)}" fill="#ffffff" opacity="${op}" filter="${flou(5)}"/>` + trait(courbe(pts), "#ffffff", 3, 0.7);
  return [
    ecrin("#a9e4f0", "tourbillon", { velours: "#25597a", clairiere: 0.55 }),
    { id: "aura", svg: vap([[404, 176], [380, 134], [430, 96], [398, 56], [424, 14]], [4, 15, 18, 13, 2], 0.7) },
    { id: "cape", svg: grandeClef(82, 146, -38, 1.25, "cuivre", 230) },
    { id: "corps", svg: cou(238, 280, 246, 342, { r: 30, m: "cuivre" }) + coque(R, { x: 246, l: 114, b: 104, y: 342, pente: -6 }) },
    { id: "tenue", svg: piece("M184 366Q246 402 308 366L330 590H166Z", "#8a5236", 7) + moteur(200, 470, 54, C, "goutte", { m: "cuivre", fort: 1.1 }) + sangle("M146 372L300 540", "#b9743f", 16) + epaule(122, 396, 37, "cuivre", { bague: "#2f6078" }) + epaule(364, 402, 37, "cuivre", { bague: "#2f6078" }) + g(fiole("#c6b2ff", 1.05), { x: 316, y: 484, r: -8 }) },
    { id: "tete", svg: poseTete(calotte("poire", sombre(B, 0.25), { h: 102 }) + figure({ t, forme: "poire", tour: 0.7, iris: "#4aa3c4", m: "cuivre", oeil: { haut: 0.36, bas: 0.12, biais: 6, regard: [0.6, -0.55], fard: "#e6c3b4" }, sourcils: { c: "#d9c6a4", e: 12, a: [10, 8], y: [-4, -7] }, levres: { w: 17, c: 0.8 }, nez: 1.4, nezc: "#f2a998", joue: 1.5, rides: 1, trappe: { a: 0 }, barbe: { c: B, l: 20 }, ouies: false, blesse: o.wounded }) +
      lames([[[[-50, -78], [-82, -54], [-90, -12], [-80, 26]], [11, 18, 14, 1]], [[[-26, -98], [-66, -90], [-92, -60], [-104, -26]], [11, 18, 13, 1]], [[[58, -78], [80, -58], [84, -26], [80, 2]], [9, 14, 11, 1]], [[[-28, -100], [10, -108], [50, -96], [72, -66]], [9, 16, 13, 1]]], B, "cuivre") + trappe(-58, 6, 27, 33, { m: "cuivre" }) + (o.wounded ? bandage(-52, 80) : "") + chaineTresse([[14, 126], [14, 156], [8, 186], [-2, 214], [-10, 240]], 28, B, "cuivre"), { x: 226, y: 178, r: -7, s: 1.06 }) },
    { id: "accessoire", svg: bras([112, 408], [70, 480], [148, 500], R, { r1: 23, r3: 17, j: "cuivre" }) + poing(172, 504, { t, s: 1.15, r: 96, m: "cuivre" }) + bras([374, 412], [444, 458], [416, 380], R, { r1: 23, r3: 17, j: "cuivre" }) + main(394, 346, { t, s: 1.25, r: -4, sens: -1, m: "cuivre" }) + g(halo(0, 0, 92, "#d8fbff", 0.9) + `<circle r="58" fill="${rad([[0, "#ffffff", 0.25], [0.6, "#9fe6f4", 0.5], [0.9, "#8fb4f4", 0.85], [1, "#ffffff", 0.95]])}"/>` + rouage(-6, 12, 22, { dents: 10 }) + rouage(20, -10, 16, { dents: 9, m: "orrose" }) + trait(cercle(0, 0, 57), "#ffffff", 2.6, 0.9) + aplat("M-42 -6A43 43 0 0 1 2 -43Q-24 -26 -32 4Z", "#fff", 0.95) + aplat(ellipse(28, 34, 9, 5), "#fff", 0.7), { x: 392, y: 222 }) },
  ]; });
