// La tempête : un nuage qui a pris du caractère. Il souffle vers la gauche, une tornade en guise de jambes, un
// baromètre bloqué sur « gros temps », un parapluie retourné qui n'a rien pu faire.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const ORAGE = "#6f68c8";
const SOMBRE = "#463f9c";
const NUIT = "#2a2468";
const RN = { o: "#2c2478", fo: 0.65, l: "#f2ecff", fl: 0.7 };

export const tempete = () => [
  S.calque("aura", () => S.socleAcier("#6f8fc9") + flaque()),
  S.calque("corps", () => tornade() + corps()),
  S.calque("arme", bras),
  S.calque("tete", visage),
  S.calque("eclat", souffle),
];

const flaque = () => S.ovale(330, 582, 150, 17, "#a9d4f4", 'opacity=".7"') + S.ligne("M230 582A100 9 0 0 1 430 582M262 588A70 6 0 0 0 398 588", "#ffffff", 3, 'opacity=".7"');

/** Des anneaux de vent de plus en plus petits, un peu décalés : ça tourne. */
function tornade() {
  const anneau = (x, y, rx, ry, c) => S.relief(S.trace(S.courbe([[x - rx, y], [x - rx * 0.7, y - ry], [x, y - ry * 1.25], [x + rx * 0.7, y - ry], [x + rx, y], [x + rx * 0.62, y + ry * 0.92], [x, y + ry * 1.2], [x - rx * 0.62, y + ry * 0.92]]), S.droit([0, 0, 1, 0.4], S.clair(c, 0.45), c, S.ombre(c, 0.25))), { ...R.tissu, f: 8, ...RN });
  return anneau(322, 572, 38, 12, "#c3c4f2") + anneau(340, 546, 58, 17, ORAGE) + anneau(326, 512, 80, 21, "#a9a4e2") + anneau(350, 470, 108, 27, ORAGE) + anneau(334, 420, 138, 34, "#a9a4e2") +
    S.ligne("M250 512Q300 534 372 522M262 474Q340 502 436 480M214 424Q300 458 440 436M296 548Q330 562 380 554", "#ffffff", 5, `opacity=".6" filter="${S.flou(1.4)}"`);
}

const corps = () =>
  S.nuage([[330, 250, 140], [212, 206, 74], [450, 214, 84], [270, 138, 68], [372, 126, 76], [180, 280, 62], [494, 286, 62], [240, 350, 62], [430, 352, 70], [334, 376, 66], [448, 138, 44], [204, 136, 34]], ORAGE, { f: 18, haut: "#e6dcff", reglage: { ...RN } }) +
  // le baromètre
  S.place(414, 366, S.metal(S.dentsDeRouage(0, 0, 32, 5, 16), { f: 3 }) + S.trace(S.rond(0, 0, 25), S.radial({ x: 0.4, y: 0.3, r: 0.8 }, "#fffef8", "#f6ead4", "#d3bfb8")) + S.ligne("M-19 5A20 20 0 0 1 -8 -18", "#7fb8e8", 6) + S.ligne("M2 -20A20 20 0 0 1 19 5", "#e8584f", 6) + S.ligne("M0 0L14 -8", "#3a2350", 4) + S.rivet(0, 0, 4.4), { rot: 10 }) +
  S.trace([[262, 440], [300, 456], [404, 452], [452, 430], [226, 418]].map(([x, y]) => S.boudin([[x, y], [x - 7, y + 20]], 2.2, 4)).join(""), "#a9dcff", 'opacity=".85"');

function bras() {
  const main = (x, y, e) => S.nuage([[x, y, 34 * e], [x - 26 * e, y - 14 * e, 18 * e], [x + 2 * e, y - 32 * e, 17 * e], [x + 26 * e, y - 18 * e, 17 * e], [x - 22 * e, y + 18 * e, 18 * e]], ORAGE, { f: 8, haut: "#e6dcff", reglage: { ...RN } });
  return (
    S.vapeur([[478, 296], [552, 296], [566, 214]], 42, 26, ORAGE, 1) +
    S.eclair({ x: 576, y: 108, t: 1.5, rot: 14, tranche: "#f08a2c" }) + main(566, 190, 1.05) +
    // le parapluie retourné, emporté
    S.place(552, 470, S.ligne("M0 0L22 74Q26 88 40 82", "#8a5c4a", 6) + S.relief(S.trace("M-52 -34Q-30 14 0 6Q30 12 50 -38Q34 -18 20 -44Q2 -16 -16 -46Q-32 -16 -52 -34Z", "#f0685a"), { ...R.tissu, f: 5 }) + S.ligne("M0 6L-16 -44M0 6L20 -42", "#8a2c4a", 2.6, 'opacity=".5"'), { rot: 24 })
  );
}

function visage() {
  // des yeux d'éclair : un zigzag pour pupille
  const oeil = (x, y, w, h, s) => {
    const d = S.courbe([[x - w, y + 2], [x - w * 0.62, y - h * (s < 0 ? 0.86 : 0.5)], [x + w * 0.1, y - h * 0.78], [x + w * 0.8, y - h * (s < 0 ? 0.4 : 0.9)], [x + w, y + h * 0.2], [x + w * 0.5, y + h * 0.86], [x - w * 0.4, y + h * 0.86]]);
    return S.trace(d, NUIT, `stroke="${NUIT}" stroke-width="13"`) + S.ovale(x, y, w * 2.1, h * 2.1, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffe46a", 0.6], [1, "#ffd23c", 0])) + S.trace(d, S.radial({ x: 0.4, y: 0.4, r: 0.75 }, "#fffef0", [0.5, "#ffec7a"], "#ffb52e")) + S.trace("M5 -20L-11 3L-1 2L-6 20L11 -4L2 -3L10 -20Z", "#6a2f8a", `transform="translate(${x - 5} ${y + 2}) scale(${(h / 26).toFixed(2)})"`) + S.ovale(x - w * 0.42, y - h * 0.3, 6, 6.6, "#ffffff");
  };
  const sourcil = (boules) => S.nuage(boules, SOMBRE, { f: 5, haut: "#b9b0ee", reglage: { ...RN } });
  return (
    oeil(230, 236, 31, 31, -1) + oeil(338, 232, 40, 36, 1) +
    sourcil([[186, 184, 15], [208, 188, 19], [234, 198, 19], [258, 208, 13]]) + sourcil([[300, 204, 14], [326, 190, 21], [356, 176, 22], [384, 170, 15]]) +
    // la bouche en cul de poule, les joues pleines d'air
    S.ovale(286, 330, 60, 44, S.clair(ORAGE, 0.3), `opacity=".75" filter="${S.flou(13)}"`) + S.ovale(292, 336, 26, 17, "#f0a0d8", `opacity=".55" filter="${S.flou(8)}"`) +
    S.relief(S.trace(S.courbe([[164, 300], [188, 286], [222, 292], [240, 318], [224, 346], [190, 352], [166, 340], [154, 320]]), S.droit([0, 0, 1, 0.4], "#d8cffa", S.clair(ORAGE, 0.1))), { ...R.peau, f: 8, ...RN }) + S.ovale(176, 320, 16, 20, NUIT) + S.ovale(181, 323, 10, 14, "#6a5fc0") + S.ligne("M232 288Q256 304 250 336", SOMBRE, 6, `opacity=".5" filter="${S.flou(2.2)}"`)
  );
}

/** Le vent, en rubans qui bouclent. */
const souffle = () => {
  const d = "M150 316Q90 300 60 322Q34 344 56 362Q78 370 80 350M152 326Q104 336 84 392Q70 430 40 418M148 308Q110 270 70 270Q36 270 30 246";
  return S.ligne(d, "#6f78c8", 15, `opacity=".35" transform="translate(3 6)" filter="${S.flou(3.4)}"`) + S.relief(S.ligne(d, "#eaf4ff", 12), { ...R.tissu, f: 3, o: "#6f78d8" }) +
    S.relief(S.trace(S.meche([96, 230, 74, 222, 60, 200, 9]) + S.meche([118, 408, 106, 430, 112, 456, 8]), "#a9cf6c"), { ...R.petit, f: 3 }) + S.goutte(120, 246, 9, { rot: 60 }) + S.goutte(46, 300, 7, { rot: 70 }) + S.goutte(130, 372, 8, { rot: 50 });
};
