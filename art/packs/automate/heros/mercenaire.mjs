// Aldric : acier. L'espadon en travers des épaules, la tête un peu basse ; la joue ouverte sur le mouvement.
import { boite, dessin, g, piece, rivets, serie, sombre, trait } from "../style.mjs";
import { bandage, ecrin, laurier, poing, TEINTS } from "../visage.mjs";
import { sangle } from "../corps.mjs";
import { bras, coque, cou, epaule, grandeClef, moteur } from "../bustes.mjs";
import { calotte, figure, lames, poseTete } from "../figures.mjs";
import { epee } from "../objets.mjs";

const t = TEINTS.mat, GRIS = "#8d93a6", A = "#6f7f9c";
const chaume = `<path d="M-100 40Q-60 58 -30 44Q0 34 30 44Q60 58 100 40V120H-100Z" fill="#7f7a90" opacity=".42"/>` + serie(40, (i) => `<circle cx="${-66 + ((i * 37) % 133)}" cy="${50 + ((i * 23) % 46)}" r="1.7" fill="#575368" opacity=".6"/>`);
export const mercenaire = dessin((o) => [
  ecrin("#9fb6d0", "losanges", { elite: o.elite, velours: "#33425f", clairiere: 0.5 }),
  { id: "arme", svg: grandeClef(394, 108, 30, 1.3, "acier", 230) + g(epee(420, 32, { pommeau: "#c0504a" }), { x: 416, y: 376, r: -62, s: 1.04 }) },
  { id: "corps", svg: cou(236, 290, 256, 348, { r: 29, m: "acier" }) + coque(A, { l: 122, b: 104, y: 346, pente: -6 }) },
  { id: "tenue", svg: sangle("M150 372Q240 440 350 560", "#7c4a34", 22) + moteur(250, 456, 60, "#cfe0f7", "ecu", { forme: "ecu", fort: o.elite ? 1.4 : 0.9, m: "acier" }) + piece("M178 344Q256 384 330 344L344 376Q312 404 256 408Q200 404 164 376Z", "acier", 8) + trait("M206 372l10 12l-4 10M306 366l-8 12l6 8", "#4d5c80", 3, 0.8) + rivets([[186, 366], [324, 366], [222, 390], [290, 390], [256, 394]], 4.6, "laiton") + epaule(124, 396, 42, "acier", { bague: "#4d5c80", elite: o.elite ? "laiton" : null }) + epaule(386, 404, 42, "acier", { bague: "#4d5c80", elite: o.elite ? "laiton" : null }) + [["#d9534a", 0], ["#3f8fd0", 1], ["#e6b23a", 2]].map(([c, i]) => piece(`M${96 + i * 20} 424q-6 26 2 52q-6 16 0 30l9 -9l9 9q5 -36 0 -82Z`, c, 2.6)).join("") + piece(boite(88, 416, 72, 11, 4), "laiton", 2) },
  { id: "tete", svg: poseTete(calotte("bloc", sombre(GRIS, 0.3), { h: 106, bas: 6 }) + figure({ t, forme: "bloc", tour: -0.55, iris: "#5f8fb5", m: "acier", oeil: { haut: 0.44, bas: 0.12, biais: 6, regard: [-0.35, 0.35] }, sourcils: { c: "#6d7082", e: 10, a: [10, 8], y: [4, 3] }, levres: { w: 22, c: 0.12, biais: -0.15 }, rides: 1, joue: 0.5, nez: 1.2, dessous: chaume, trappe: { x: 56, y: 40, a: 29, b: 33, lueur: "#ffb040" }, ouies: false, blesse: o.wounded }) + trait("M-70 -58L-62 -42L-66 -26M-62 18L-58 30", "#8f5524", 6) + trait("M-70 -58L-62 -42L-66 -26M-62 18L-58 30", "#ffe9a6", 3) +
      lames([[[[-58, -76], [-80, -54], [-78, -28], [-70, -8]], [9, 13, 10, 1]], [[[62, -76], [86, -56], [88, -26], [78, 4]], [9, 15, 12, 1]], ...[[-60, -78], [-34, -90], [-6, -94], [24, -92], [52, -82]].map(([x, y], i) => [[[x - 6, y + 20], [x - 8, y - 4], [x + 4, y - 22], [x + 28, y - 30]], [15, 18, 13, 1], i % 2 ? "#a9afc0" : GRIS])], GRIS, "acier") + (o.wounded ? bandage(-52, 84, 4) : o.elite ? laurier(-84, 76, "#dfe9f7") : ""), { x: 232, y: 194, r: -7, s: 1.08 }) },
  { id: "accessoire", svg: bras([392, 416], [452, 490], [414, 420], A, { r1: 26, r2: 22, r3: 19, j: "acier" }) + poing(410, 384, { t, s: 1.42, r: -62, sens: -1, m: "acier" }) + bras([112, 410], [62, 462], [92, 340], A, { r1: 26, r2: 22, r3: 19, j: "acier" }) + poing(106, 304, { t, s: 1.3, r: -62, m: "acier" }) },
]);
