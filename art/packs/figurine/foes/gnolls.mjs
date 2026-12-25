// Les gnolls : trois pillards. Le chef et sa hache taillée dans un rouage volé, la grande perche qui porte le sac, le
// petit casqué d'une casserole. Tous très contents d'eux.
import * as S from "../style.mjs";
import { canide } from "./canide.mjs";

const { PALETTE: P, RELIEF: R } = S;
const CREME = "#f6e0bd";
const NOIR = "#43283a";
const TACHE = "#7d4636";
const O = "#6a2440";

export const gnolls = () => [
  S.calque("aura", () => S.socleAcier("#b98a5e")),
  S.calque("corps", () => S.leger(perche() + chef() + petit())),
];

const taches = (liste) => S.trace(liste.map(([x, y, r]) => S.rond(x, y, r)).join(""), TACHE, 'opacity=".72"');
/** Crinière en brosse, du front à la nuque : trois rangs de mèches, du plus sombre au plus clair. */
const criniere = (couleur = "#5a3038", k = 1) =>
  [
    [[[70, -40, 118, -30, 142, 6, 20], [62, -58, 116, -66, 150, -42, 20], [84, 0, 116, 20, 126, 52, 17]], S.ombre(couleur, 0.2)],
    [[[44, -70, 92, -106, 132, -98, 22], [22, -76, 58, -128, 96, -142, 23]], couleur],
    [[[0, -78, 18, -132, 44, -164, 22], [-18, -76, -20, -122, -6, -152, 18]], S.clair(couleur, 0.12)],
  ].map(([l, c]) => S.relief(S.trace(l.map(([a, b, c1, d, e, g, w]) => S.meche([a, b, a + (c1 - a) * k, d, a + (e - a) * k, g, w])).join(""), c), { ...R.cheveux, f: 5 })).join("");
const pied = (peau, x, y = 582) =>
  peau(S.courbe([[x - 40, y + 4], [x - 28, y - 16], [x + 4, y - 24], [x + 26, y - 6], [x + 24, y + 9], [x - 32, y + 10]]), 5, TACHE) + [-34, -20, -6].map((d) => S.croc(x + d, y + 8, 9, -30, 4)).join("");

/** Le chef : épaules de buffle, épaulière en couvercle, sourire en coin. */
function chef() {
  const peau = S.chair("#d98f4a", { o: O });
  const tronc = S.courbe([[262, 372], [310, 330], [396, 330], [448, 380], [458, 460], [440, 530], [360, 552], [286, 536], [256, 460]]);
  const gilet = S.courbe([[330, 336], [396, 328], [450, 376], [464, 470], [450, 520], [404, 528], [390, 440], [356, 384]]);
  const pagne = S.courbe([[262, 486, 1], [350, 508], [456, 482, 1], [460, 540], [430, 562, 1], [402, 540, 1], [370, 572, 1], [336, 544, 1], [304, 566, 1], [282, 540, 1], [256, 548, 1]]);
  return `<g transform="translate(-34)">${
    peau(S.boudin([[402, 510], [418, 566]], 30, 24), 12) + pied(peau, 418) +
    peau(tronc, 18) + S.dans(tronc, S.ovale(312, 440, 56, 76, CREME, `opacity=".9" filter="${S.flou(8)}"`) + S.occlusion("M240 320H460V372Q340 420 240 372Z", { s: 13, force: 0.5, couleur: O })) +
    S.etoffe(gilet, "#8a4f4a", { ...R.cuir, f: 8 }) +
    peau(S.boudin([[300, 510], [292, 566]], 30, 24), 12) + pied(peau, 290) +
    S.etoffe(pagne, "#4f7d86", { ...R.tissu, f: 8 }) +
    S.etoffe(S.courbe([[254, 470], [350, 496], [460, 466], [462, 492], [350, 522], [256, 498]]), P.cuirSombre, { ...R.cuir, f: 5 }) +
    S.montre({ x: 408, y: 540, r: 17, h: 160, m: 40, rot: -8 }) +
    // le bras arrière, poing sur la hanche
    peau(S.boudin([[438, 384], [498, 434], [446, 482]], 32, 24, 27), 12) + taches([[472, 404, 7], [484, 432, 6], [462, 424, 5]]) +
    couvercle()}</g>` +
    canide({
      long: 0.84, x: 312, y: 258, e: 1.02, rot: -2, peau, couleur: "#d98f4a", clair: CREME, noir: NOIR, dedans: "#e79a8c", oreilles: "rondes", fourrure: false, gueule: "ouverte",
      yeux: { iris: "#9fc54a", g: 0.62, d: 0.62, w: 28, h: 30 }, humeur: -14,
      sur: taches([[70, 10, 9], [82, -14, 6], [58, 34, 7], [74, 38, 5], [38, -66, 8]]) + S.ligne("M8 -92Q-8 -60 -20 -20", TACHE, 18, `opacity=".45" filter="${S.flou(5)}"`),
      derriere: criniere("#5a3038", 0.8),
    }) +
    hache(peau);
}

/** Une épaulière en couvercle de marmite. */
const couvercle = () => S.place(446, 372, S.metal(S.courbe([[-46, 16], [-36, -16], [0, -32], [36, -16], [46, 16], [0, 28]]), { couleur: P.cuivre, f: 8, axe: [0.1, 0, 0.6, 1] }) + S.reflet(-18, -10, 10, 5, { rot: -30 }) + S.metal(S.rond(0, -34, 9), { couleur: P.cuivre, f: 3 }), { rot: 24 });

/** Un rouage scié, emmanché : la hache. */
function hache(peau) {
  return (
    peau(S.boudin([[256, 372], [196, 420], [140, 438]], 32, 23, 27), 12) +
    S.place(122, 440,
      S.hampe(180, 128, 19, "#8f5c40") +
      S.metal(`${S.dentsDeRouage(-14, -136, 58, 17, 13, 0.56)}${S.rond(-14, -136, 21)}`, { couleur: P.acier, f: 5, plus: 'fill-rule="evenodd"', axe: [0.1, 0, 0.7, 1] }) +
      S.ligne("M-52 -156A42 42 0 0 1 -26 -176", "#ffffff", 5, 'opacity=".8"') + S.metal(S.cadre(-14, -176, 28, 78, 9), { f: 3, axe: [0, 0, 1, 0.1] }) + S.rivet(0, -164, 5) + S.rivet(0, -110, 5), { rot: -9 }) +
    S.poing({ x: 124, y: 440, t: 1.75, rot: -9, couleur: "#c47c40", matiere: { ...R.peau, o: O, fc: 0 } })
  );
}

/** La grande perche, tout en cou, et son sac trop plein. */
function perche() {
  const peau = S.chair("#c9a06a", { o: O });
  const sac = S.courbe([[530, 306], [570, 280], [612, 306], [630, 372], [610, 440], [552, 452], [512, 410], [508, 352]]);
  return (
    // ce qui dépasse du sac : un chandelier, un cadran
    S.metal("M578 288V216H588V288ZM566 220Q583 232 600 220L596 208Q583 214 570 208Z", { f: 3 }) + S.metal(S.rond(548, 262, 25), { f: 3 }) + S.trace(S.rond(548, 262, 19), "#fff8e6") + S.ligne("M548 262L548 249M548 262L557 267", NOIR, 3) +
    S.etoffe(sac, "#b98f66", { ...R.tissu, f: 12 }) + S.ligne("M526 300Q560 286 600 304", "#7a4a3a", 7) +
    peau(S.courbe([[446, 350], [478, 330], [530, 340], [552, 400], [546, 520], [500, 548], [450, 520]]), 12) +
    peau(S.boudin([[500, 510], [512, 568]], 22, 17), 8) + pied(peau, 516, 578) +
    peau(S.boudin([[506, 200], [500, 280], [494, 352]], 28, 38, 29), 12) +
    S.etoffe(S.courbe([[444, 344], [488, 366], [536, 340], [544, 362], [490, 392], [444, 368]]), "#d8574f", { ...R.tissu, f: 5 }) +
    canide({
      long: 0.84, x: 522, y: 158, e: 0.76, rot: 6, peau, couleur: "#c9a06a", clair: CREME, noir: NOIR, dedans: "#e79a8c", oreilles: "rondes", fourrure: false,
      yeux: { iris: "#e8a72c", g: 0.5, d: 0.86, w: 29, h: 31 }, humeur: -4,
      sur: taches([[70, 10, 9], [82, -14, 6], [58, 34, 7]]), derriere: criniere("#6d4038"),
    }) +
    peau(S.boudin([[540, 380], [578, 372], [590, 330]], 17, 13), 8) + S.poing({ x: 588, y: 318, t: 1.05, rot: -20, couleur: "#b98a58", matiere: { ...R.peau, o: O, fc: 0 } })
  );
}

/** Le petit : une casserole sur la tête, une louche au poing. */
function petit() {
  const peau = S.chair("#e8ac62", { o: O });
  return (
    peau(S.courbe([[452, 520], [486, 496], [540, 500], [560, 540], [548, 580], [470, 584], [446, 556]]), 12) + S.dans(S.courbe([[452, 520], [486, 496], [540, 500], [560, 540], [548, 580], [470, 584], [446, 556]]), S.ovale(484, 552, 26, 30, CREME, `opacity=".9" filter="${S.flou(5)}"`)) +
    S.ligne("M470 512Q510 540 552 556", P.cuirSombre, 9) +
    // un lance-pierres, prêt
    S.relief(S.ligne("M432 556V520M432 522Q414 512 412 486M432 522Q450 512 452 490", "#94613f", 9), { ...R.cuir, f: 3 }) + S.ligne("M412 488Q440 512 452 490", "#f0d9b0", 3) + pied(peau, 482, 588) + pied(peau, 540, 590) +
    canide({
      long: 0.84, x: 512, y: 456, e: 0.62, rot: -3, peau, couleur: "#e8ac62", clair: CREME, noir: NOIR, dedans: "#e79a8c", oreilles: "rondes", fourrure: false, gueule: "ouverte",
      yeux: { iris: "#5fb6c9", g: 1, d: 1, w: 31, h: 34, regard: [-5, -2] }, humeur: 2,
      sur: taches([[70, 10, 9], [82, -14, 6], [58, 34, 7]]),
      dessus:
        S.metal(S.cadre(66, -88, 92, 13, 6), { couleur: P.cuirSombre, f: 3 }) +
        S.metal(S.courbe([[-82, -52, 1], [-84, -96], [-74, -130, 1], [0, -142], [72, -132, 1], [84, -98], [84, -54, 1], [0, -72]]), { couleur: P.acier, f: 8, axe: [0.1, 0, 0.7, 1] }) + S.metal(S.courbe([[-92, -60], [0, -80], [92, -62], [92, -48], [0, -64], [-92, -46]]), { couleur: P.acier, f: 3 }) + S.reflet(-48, -108, 15, 8, { rot: -20 }),
    }) +
    peau(S.boudin([[474, 526], [454, 552], [436, 546]], 13, 11), 5) + S.poing({ x: 432, y: 544, t: 0.72, couleur: "#d0934e", matiere: { ...R.peau, o: O, fc: 0 } })
  );
}
