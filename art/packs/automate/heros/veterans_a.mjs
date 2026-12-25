// Hermance (étendard), Gaspard (bouclier aux neuf encoches), Isaure (œil de faucon).
import { aplat, bille, boite, cercle, clair, courbe, dessin, fuseau, g, lin, piece, polaire, rivets, serie, sombre, trait } from "../style.mjs";
import { bandage, ecrin, poing, TEINTS } from "../visage.mjs";
import { sangle } from "../corps.mjs";
import { bras, coque, cou, devant, drape, epaule, grandeClef, moteur } from "../bustes.mjs";
import { calotte, chaineTresse, figure, lame, lames, poseTete } from "../figures.mjs";
import { bouclier, etendard } from "../objets.mjs";

// La hampe en travers des épaules, l'étoffe rouge qui claque derrière elle.
export const hermance = dessin((o) => { const t = TEINTS.noir, C = "#E8B25A", CH = "#3d3158"; return [
  ecrin("#f3cd7f", "soleil", { velours: "#2b4c74", clairiere: 0.5 }),
  { id: "arme", svg: g(etendard("#d9483f", "etoile"), { x: 452, y: 34, s: 2.5, r: 13 }) + g(piece(boite(-8, -40, 16, 560, 6), "#8a5434", 4) + bille(0, -44, 16) + [120, 300].map((y) => piece(boite(-13, y, 26, 14, 4), "laiton", 2.4)).join(""), { x: 452, y: 40, r: 22 }) },
  { id: "corps", svg: grandeClef(114, 326, -64, 1.05, "laiton", 130) + cou(252, 278, 256, 342, { r: 26 }) + coque("#46628f", { l: 110, b: 90, y: 342 }) },
  { id: "tenue", svg: piece(courbe([[176, 368], [216, 372], [256, 380], [296, 372], [336, 368], [350, 430], [336, 510], [330, 590], [182, 590], [176, 510], [162, 430]], true), "laiton", 9) + moteur(256, 456, 58, "#ff7a5c", "etoile", { fort: 1.1, m: "cuivre" }) + piece("M168 350Q212 388 256 374Q300 388 344 350L350 380Q302 418 256 402Q210 418 162 380Z", "#d9483f", 6) + epaule(136, 396, 37, "laiton", { bague: "#46628f" }) + epaule(376, 396, 37, "laiton", { bague: "#46628f" }) },
  { id: "tete", svg: poseTete(calotte("coeur", CH, { h: 112, l: 2, bas: -4 }) + figure({ t, forme: "coeur", tour: -0.5, iris: "#a8662c", oeil: { haut: 0.26, bas: 0.14, biais: 2, regard: [-0.45, -0.15], cils: 2, fard: "#8f5270" }, sourcils: { c: "#231836", e: 8, a: [-6, -6], y: [2, -1] }, levres: { w: 20, c: 0.45, biais: 0.3, levre: 0.9 }, trappe: { x: 56, y: 14, a: 25, b: 32 }, ouies: false, rides: 1, blesse: o.wounded }) +
    [[-66, -62], [-46, -82], [-22, -96], [4, -100], [30, -95], [54, -80], [72, -58]].map(([x, y]) => bille(x, y, 15, CH)).join("") + [[-54, -98], [-28, -113], [0, -118], [28, -113], [56, -98], [76, -76]].map(([x, y]) => bille(x, y, 14, clair(CH, 0.12))).join("") + (o.wounded ? bandage(-50, 78) : piece("M-80 -44Q0 -82 82 -44L80 -30Q0 -68 -78 -30Z", "laiton", 3) + bille(-8, -62, 9, "#ff7a5c")) + bille(74, 56, 8, C), { x: 246, y: 190, r: 5, s: 1.08 }) },
  { id: "accessoire", svg: bras([386, 408], [442, 470], [388, 400], "#46628f", { r1: 23, r3: 17 }) + poing(362, 366, { t, s: 1.3, r: 18, sens: -1 }) + bras([126, 408], [66, 446], [136, 494], "#46628f", { r1: 23, r3: 17 }) + poing(162, 500, { t, s: 1.2, r: 104 }) },
]; });

// Colosse hilare : le poing en l'air, le bouclier bas devant lui.
export const gaspard = dessin((o) => { const t = TEINTS.clair, R = "#cf5a28"; return [
  ecrin("#c3d3e4", "vagues", { velours: "#7a3b34", clairiere: 0.55 }),
  { id: "cape", svg: grandeClef(412, 118, 34, 1.4, "laiton", 180) },
  { id: "corps", svg: cou(250, 280, 256, 342, { r: 38, m: "acier" }) + coque("#5f7694", { l: 144, b: 126, y: 334 }) },
  { id: "tenue", svg: piece("M160 346Q256 400 352 346L380 386Q256 452 132 386Z", "#b9793f", 8) + serie(11, (i) => trait(`M${150 + i * 21} ${370 + 18 * Math.sin((i / 10) * Math.PI)}l-4 24`, "#7c4a24", 3.4, 0.6)) + moteur(212, 466, 60, "#8fc4ff", "ecu", { forme: "hexa", m: "acier" }) + epaule(106, 400, 46, "acier", { bague: "#4d6280" }) + epaule(404, 400, 46, "acier", { bague: "#4d6280" }) },
  { id: "tete", svg: poseTete(figure({ t, forme: "large", tour: -0.3, iris: "#4a86b8", m: "acier", oeil: { haut: 0.34, bas: 0.5, biais: 2, regard: [-0.15, 0], s: 0.92 }, sourcils: { c: R, e: 14, a: [-10, -10], y: [-3, -5] }, levres: { type: "rire", w: 32, c: 1.1 }, nez: 1.45, nezc: "#f2a08c", joue: 1.5, trappe: { x: 58, y: -46, a: 30, b: 33 }, blesse: o.wounded }) + aplat("M-58 -76C-36 -98 6 -102 22 -94C0 -92 -30 -84 -46 -62Z", "#ffffff", 0.8) +
    [-1, 1].map((q) => lame([[q * 3 - 7, 44], [q * 34 - 7, 44], [q * 62 - 6, 60], [q * 76 - 4, 94], [q * 66 - 4, 128]], [9, 17, 17, 12, 2], R, "cuivre") + piece(boite(q * 73 - 15, 96, 21, 12, 4), "laiton", 2.2)).join("") + (o.wounded ? bandage(-56, 96) : ""), { x: 244, y: 190, s: 1.12, r: -5 }) },
  { id: "arme", svg: bras([96, 412], [52, 440], [66, 330], "#5f7694", { r1: 30, r2: 25, r3: 21, j: "acier" }) + poing(72, 292, { t, s: 1.5, r: -4, m: "acier" }) + devant(g(bouclier(116, "#7d99b8", { n: 9, embleme: "ecu", ec: "#e8894a" }), { x: 376, y: 432, r: -8 })) + poing(262, 476, { t, s: 1.2, r: 80, sens: -1, m: "acier" }) },
]; });

// Isaure bande son arc : la corde contre la joue, la flèche à l'horizontale.
export const isaure = dessin((o) => { const t = TEINTS.clair, C = "#7FD1C1", B = "#dfe0f6", H = 340, X = 118;
  const lunette = piece(cercle(0, 0, 36), "laiton", 5) + `<circle r="26" fill="${lin(["#eafffb", "#6fd8c8", "#23848c"], 0.1, 0, 0.8, 1)}"/>` + piece(cercle(0, 0, 15) + cercle(0, 0, 11), "cuivre", 1.6) + aplat("M-19 -3A20 20 0 0 1 4 -19Q-9 -12 -13 5Z", "#fff", 0.9) + rivets([0, 60, 120, 180, 240, 300].map((a) => polaire(0, 0, 31, a)), 3, "cuivre") + g(piece(cercle(0, 0, 20) + cercle(0, 0, 14), "laiton", 2.4) + aplat(cercle(0, 0, 14), "#ffb0c8", 0.75), { x: 36, y: -32 }) + g(piece(cercle(0, 0, 17) + cercle(0, 0, 11.5), "laiton", 2.4) + aplat(cercle(0, 0, 11.5), "#ffe27a", 0.8), { x: 48, y: 6 }) + bille(26, -14, 5, "cuivre");
  return [
    ecrin("#8fdccf", "rosace", { velours: "#1f4a6e", clairiere: 0.45 }),
    { id: "cape", svg: grandeClef(424, 122, 36, 1.3, "laiton", 170) + drape([[250, 330], [180, 344], [130, 400], [110, 590], [470, 590], [452, 480], [420, 390], [340, 340]], "#3c8f94", [[[400, 420], [424, 500], [424, 580]]]) },
    { id: "corps", svg: cou(268, 276, 262, 340, { r: 21 }) + coque("#f4efe6", { x: 262, l: 92, b: 76, y: 340 }) },
    { id: "tenue", svg: piece(courbe([[186, 376], [224, 362], [262, 392], [300, 362], [338, 376], [336, 460], [342, 590], [184, 590], [190, 460]], true), "#2f7f88", 7) + sangle("M182 370Q254 440 344 540", "#b9793f", 16) + moteur(262, 464, 54, C, "oeil", { forme: "ovale", fort: 1.15 }) + epaule(166, 398, 30, "laiton", { bague: "#175064" }) + epaule(362, 398, 30, "laiton", { bague: "#175064" }) },
    { id: "arme", svg: trait(`M${X + 22} ${H - 160}L318 ${H}L${X + 22} ${H + 160}`, "#fff6df", 2.8) + piece(fuseau([[X + 26, H - 168], [X - 4, H - 130], [X - 30, H - 60], [X - 22, H], [X - 30, H + 60], [X - 4, H + 130], [X + 26, H + 168]], [4, 11, 12, 10, 12, 11, 4], 30), "#2f8f8a", 4) + [-1, 1].map((q) => bille(X + 22, H + q * 160, 11, "laiton")).join("") + piece(boite(66, H - 4, 258, 8, 3), "#a8683c", 2) + piece(`M52 ${H}L84 ${H - 14}L77 ${H}L84 ${H + 14}Z`, "acier", 3) + piece(`M296 ${H - 3}l16 -14h20l-12 14zM296 ${H + 3}l16 14h20l-12 -14z`, "#ff9d8a", 2) },
    { id: "tete", svg: poseTete(calotte("oeuf", sombre(B, 0.25), { h: 112 }) + figure({ t, forme: "oeuf", tour: -0.55, iris: "#3f9f98", oeil: { haut: 0.34, bas: 0.22, biais: 3, regard: [-0.6, 0.15], cils: 2, fard: "#c9d6ea" }, sourcils: { c: "#a9a4c4", e: 6, a: [6, -6], y: [3, -3] }, levres: { w: 16, c: 0.3, biais: 0.2, levre: 0.8 }, nez: 0.9, trappe: { x: 60, y: 44, a: 20, b: 25, lueur: "#7ff0d8" }, ouies: false, blesse: o.wounded }) +
      lames([[[[60, -76], [90, -48], [92, -8], [80, 22]], [10, 17, 13, 1]], [[[-56, -76], [-78, -52], [-76, -24], [-68, -6]], [9, 13, 10, 1]], [[[24, -112], [60, -100], [86, -70], [90, -34]], [13, 21, 17, 1]], [[[26, -114], [-20, -110], [-62, -84], [-80, -44]], [13, 22, 18, 1]], [[[26, -112], [4, -88], [-28, -68], [-62, -52]], [11, 18, 14, 1]]], B) + chaineTresse([[86, 34], [100, 60], [108, 90], [106, 120], [94, 146]], 23, B) + bille(84, 166, 9, C) + trait("M-84 -34Q-30 -50 0 -20M36 -14L88 -30", "#6d3a32", 8) + g(lunette, { x: 19, y: 4 }) + (o.wounded ? bandage(-56, 80) : ""), { x: 272, y: 192, r: 5, s: 1.04 }) },
    { id: "accessoire", svg: bras([158, 402], [128, 436], [116, 374], "#f4efe6", { r1: 19 }) + poing(112, 344, { t, s: 1.2, r: -90 }) + bras([372, 404], [436, 420], [366, 352], "#f4efe6", { r1: 19 }) + poing(334, 342, { t, s: 1.18, r: -84, sens: -1 }) },
  ]; });
