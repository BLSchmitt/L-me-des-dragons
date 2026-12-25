// Les deux grolls : des brutes de caverne, le nez le plus fin du pays et rien derrière. Le premier flaire une odeur de
// pluie, le second a déjà son goûter sous le bras ; le mouton, lui, attend que ça passe.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const ARDOISE = "#9a80c8";
const GRES = "#c08c9e";
const NUIT = "#332a5c";

export const grolls = () => [
  S.calque("aura", () => S.socleAcier("#8f93b8") + cailloux()),
  S.calque("corps", () => S.leger(`<g transform="translate(-12 2)">${second()}</g>` + premier())),
];

const cailloux = () => S.rocher([[90, 596], [100, 578], [128, 576], [140, 594], [120, 604]], "#aaa6c8", { f: 5 }) + S.rocher([[536, 598], [548, 576], [580, 580], [590, 600], [560, 606]], "#aaa6c8", { f: 5 });
const pied = (peau, x, y, e = 1) => S.place(x, y, peau(S.courbe([[-56, 8], [-46, -16], [-8, -32], [32, -26], [44, 2], [30, 16], [-46, 16]]), 8) + [-48, -26, -4].map((d) => S.croc(d, 12, 15, -40, 7)).join(""), { e });
const verrues = (liste, c) => S.trace(liste.map(([x, y, r]) => S.rond(x, y, r)).join(""), S.ombre(c, 0.3), 'opacity=".55"') + S.trace(liste.map(([x, y, r]) => S.rond(x - r * 0.3, y - r * 0.4, r * 0.4)).join(""), "#ffffff", 'opacity=".4"');

/** Tête de groll : un caillou autour d'un nez. 0;0 entre les yeux ; `nezD` dessine le nez. */
function tete({ x, y, e, rot, peau, couleur, nez, yeux, bouche, oreilles, dessus = "" }) {
  const forme = S.courbe([[-24, -84], [30, -90], [78, -62], [98, -8], [100, 48], [78, 96], [20, 116], [-44, 108], [-84, 72], [-92, 16], [-76, -46]]);
  const oreille = (pts) => peau(S.courbe(pts), 8) + S.trace(S.courbe(pts.map(([a, b]) => [a * 0.88 + (a > 0 ? 10 : -10), b * 0.8 - 2])), "#e09aa8", `opacity=".65" filter="${S.flou(5)}"`);
  return S.place(x, y,
    oreilles.map(oreille).join("") + peau(forme, 18) + bouche +
    S.oeil({ x: -46, y: -20, s: -1, w: 19, h: 21, cils: 7, peau: couleur, cil: NUIT, ...yeux, ouvert: yeux.g }) + S.oeil({ x: 34, y: -22, s: 1, w: 23, h: 24, cils: 7, peau: couleur, cil: NUIT, ...yeux, ouvert: yeux.d }) +
    peau(S.courbe([[-82, -36], [-56, -56], [-10, -44], [30, -60], [74, -46], [72, -30], [32, -42], [-10, -28], [-52, -38], [-76, -20]]), 5, S.ombre(couleur, 0.14)) +
    nez + dessus, { e, rot });
}
/** Le nez : une aubergine luisante. */
function gros_nez(pts, narines, couleur) {
  const d = S.courbe(pts);
  const c = S.melange(couleur, "#e0607a", 0.5);
  const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
  const [x0, y0, w, h] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  return S.trace(d, NUIT, `opacity=".4" filter="${S.flou(8)}" transform="translate(5 10)"`) + S.relief(S.trace(d, S.droit([0.7, 0, 0.2, 1], couleur, [0.5, S.melange(couleur, c, 0.6)], c)), { ...R.peau, o: "#4a2464", f: 18, fl: 0.65 }) + S.reflet(x0 + w * 0.32, y0 + h * 0.5, w * 0.13, h * 0.07, { rot: -28, force: 0.9, s: 3 }) + narines.map(([x, y, a, b, r]) => S.ovale(x, y, a, b, "#4a1f4c", `transform="rotate(${r} ${x} ${y})"`)).join("");
}

/** Devant, penché, le nez au ras du sol ou presque ; ses bras touchent terre. */
function premier() {
  const peau = S.chair(ARDOISE, { o: "#2f2468" });
  const dos = S.courbe([[196, 420], [226, 346], [300, 316], [384, 340], [428, 420], [430, 510], [390, 566], [300, 578], [220, 560], [194, 490]]);
  return (
    pied(peau, 386, 582) + peau(S.boudin([[400, 398], [452, 470], [440, 560]], 40, 30, 34), 12) + peau(S.courbe([[404, 570], [430, 548], [468, 556], [474, 584], [444, 598], [408, 594]]), 8) +
    peau(dos, 26) + S.dans(dos, S.ovale(300, 480, 76, 70, "#c9c2e8", `opacity=".7" filter="${S.flou(13)}"`) + verrues([[404, 420, 8], [416, 444, 5], [396, 448, 4]], ARDOISE)) +
    // une peau de bête en bandoulière, un os pour fermoir
    S.etoffe(S.courbe([[208, 382, 1], [256, 404], [330, 470], [428, 508, 1], [430, 560], [396, 574, 1], [372, 552, 1], [340, 584, 1], [306, 556, 1], [274, 584, 1], [246, 556, 1], [214, 566, 1], [190, 500]]), "#a8704a", { ...R.tissu, f: 8, o: "#4a1f3c" }) + [[232, 440, 9], [262, 498, 12], [226, 512, 7], [318, 516, 11], [366, 540, 8], [292, 546, 6]].map(([x, y, r]) => S.ovale(x, y, r, r * 0.8, "#6a3f3a", 'opacity=".6"')).join("") +
    pied(peau, 262, 590, 1.05) +
    tete({
      x: 250, y: 262, e: 1.04, rot: -5, peau, couleur: ARDOISE, yeux: { iris: "#e8b43c", g: 0.6, d: 0.6, regard: [-5, 6] },
      oreilles: [[[84, -20], [126, -52], [178, -52], [170, -4], [136, 34], [96, 34]], [[-74, -40], [-104, -84], [-150, -96], [-142, -46], [-112, -4], [-82, 4]]],
      nez: gros_nez([[-34, -26], [4, -22], [20, 14], [4, 60], [-38, 98], [-92, 106], [-128, 84], [-126, 48], [-88, 28], [-54, 4]], [[-104, 88, 13, 9, 24], [-66, 96, 13, 9, -6]], ARDOISE),
      bouche: S.ligne("M-20 98Q24 104 70 66", NUIT, 7) + S.croc(18, 98, 26, 4, 9) + S.croc(50, 86, 20, 14, 8),
      dessus: S.relief(S.trace([[10, -84, 4, -112, -16, -128, 11], [24, -86, 28, -120, 18, -146, 12], [40, -84, 54, -112, 58, -134, 11]].map(S.meche).join(""), "#4a3a7a"), { ...R.cheveux, f: 3 }) + S.metal(S.rond(160, -10, 14) + S.rond(160, -10, 8), { couleur: P.acier, f: 3, plus: 'fill-rule="evenodd"' }),
    }) +
    // ce qu'il renifle
    S.ligne("M58 372Q82 356 100 372T142 372M40 404Q62 390 82 404T122 404", "#dff2ff", 6, 'opacity=".75"') +
    peau(S.boudin([[214, 400], [142, 462], [138, 540]], 38, 32, 34), 18) + peau(S.courbe([[92, 556], [122, 526], [166, 530], [182, 562], [170, 592], [120, 600], [88, 586]]), 12) + [104, 128, 152].map((x, i) => S.croc(x, 596 + (i === 1 ? 4 : 0), 15, -160, 7)).join("")
  );
}

/** Derrière, plus grand, la bouche ouverte ; un mouton sous le bras. */
function second() {
  const peau = S.chair(GRES, { o: "#4a2460" });
  const tronc = S.courbe([[388, 350], [430, 296], [520, 296], [574, 350], [584, 450], [560, 552], [480, 572], [404, 552], [384, 450]]);
  return (
    S.place(384, 250, stalagmite(), { rot: -16, e: 0.98 }) +
    pied(peau, 542, 578, 0.94) + peau(tronc, 18) + S.dans(tronc, S.ovale(470, 440, 60, 70, "#f0ccc4", `opacity=".6" filter="${S.flou(13)}"`) + S.occlusion("M370 280H600V340Q480 400 370 340Z", { s: 13, force: 0.5, couleur: "#4a2460" })) +
    S.etoffe(S.courbe([[384, 486, 1], [480, 508], [582, 482, 1], [572, 546], [540, 566, 1], [506, 542, 1], [474, 572, 1], [440, 546, 1], [398, 558, 1]]), "#4f7f8c", { ...R.tissu, f: 8 }) + S.ligne("M386 490Q480 514 582 486", "#e8d5b4", 9) + pied(peau, 470, 582, 0.94) +
    peau(S.boudin([[404, 350], [360, 330], [384, 270]], 34, 26, 30), 12) + S.poing({ x: 390, y: 262, t: 1.5, rot: -16, couleur: GRES, matiere: { ...R.peau, o: "#4a2460", fc: 0 } }) +
    tete({
      x: 500, y: 176, e: 0.92, rot: 4, peau, couleur: GRES, yeux: { iris: "#9fc54a", g: 1, d: 0.7, regard: [-4, -2] },
      oreilles: [[[84, -30], [106, -90], [138, -126], [152, -74], [134, -6], [98, 24]], [[-74, -40], [-112, -80], [-160, -84], [-146, -38], [-112, 0], [-82, 6]]],
      nez: gros_nez([[-30, -30], [2, -28], [18, 10], [14, 54], [-10, 86], [-52, 92], [-84, 70], [-78, 34], [-50, 6]], [[-58, 76, 11, 8, 20], [-24, 78, 11, 8, -14]], GRES),
      bouche: S.trace("M-30 92Q30 104 76 66Q74 106 26 114Q-14 116 -30 92Z", NUIT) + S.croc(6, 98, -16, 0, 7) + S.croc(52, 84, -18, -8, 8) + S.croc(24, 114, 14, 0, 6),
      dessus: verrues([[70, 10, 6], [82, 26, 4]], GRES) + S.relief(S.trace([[0, -86, -14, -116, -40, -120, 13], [16, -88, 10, -128, -10, -146, 14], [34, -88, 44, -122, 36, -148, 13]].map(S.meche).join(""), "#7a3f64"), { ...R.cheveux, f: 3 }),
    }) +
    `<g transform="translate(62 -4)">${mouton()}</g>` + peau(S.boudin([[566, 352], [618, 412], [572, 470], [540, 474]], 36, 25, 30), 12) + S.poing({ x: 532, y: 470, t: 1.5, rot: -80, couleur: GRES, matiere: { ...R.peau, o: "#4a2460", fc: 0 } })
  );
}

const stalagmite = () => S.rocher([[-22, 120], [-26, 0], [-20, -90], [-6, -170], [8, -196], [20, -150], [28, -70], [26, 20], [22, 120]], "#b9b3d4", { f: 8 }) + S.ligne("M-24 -20Q0 -8 26 -24M-22 -80Q2 -66 24 -84", "#7a70a8", 5, 'opacity=".6"');

/** Le mouton, philosophe. */
const mouton = () =>
  S.nuage([[496, 420, 38], [456, 404, 28], [530, 440, 26], [470, 440, 28], [516, 396, 24], [444, 426, 20]], "#fbf3ea", { f: 8, reglage: { o: "#8a6aa8", fo: 0.45 } }) +
  S.relief(S.trace(S.courbe([[402, 398], [414, 376], [438, 374], [448, 394], [438, 424], [418, 432], [402, 420]]), "#5a4a6a"), { ...R.peau, o: "#2a1f42", f: 5 }) +
  S.relief(S.trace(S.courbe([[442, 384], [466, 376], [472, 388], [454, 398]]) + S.courbe([[406, 384], [390, 372], [382, 382], [396, 394]]), "#5a4a6a"), { ...R.peau, o: "#2a1f42", f: 3 }) +
  S.nuage([[416, 374, 11], [432, 368, 13], [446, 376, 10]], "#fbf3ea", { f: 3, reglage: { o: "#8a6aa8", fo: 0.45 } }) +
  [[414, 396], [432, 395]].map(([x, y]) => S.ovale(x, y, 6.4, 6.4, "#ffffff") + S.ovale(x - 1.6, y + 1, 3.2, 3.6, "#241a3c") + S.trace(`M${x - 8} ${y - 8}H${x + 8}V${y - 1}Q${x} ${y - 3} ${x - 8} ${y - 1}Z`, "#6a5a7c")).join("") + S.ligne("M412 418Q420 421 428 416", "#d8c8e0", 2.6);
