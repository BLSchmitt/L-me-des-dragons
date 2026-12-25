// La piste perdue : une brume qui balaie les traces derrière la caravane, et qui en est très fière. Le poteau
// indique toutes les directions, la boussole n'a plus d'avis.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const BRUME = "#c3cdf0";
const NUIT = "#4a4690";

export const brume = () => [
  S.calque("aura", () => S.socleAcier("#d9c398") + traces()),
  S.calque("accessoire", poteau),
  S.calque("corps", corps),
  S.calque("tete", visage),
  S.calque("arme", balai),
];

const semelle = (x, y, e, rot, o) => S.place(x, y, S.trace(S.courbe([[-9, 12], [-11, -4], [-5, -18], [6, -18], [10, -4], [8, 12]]) + S.cadre(-8, 15, 16, 11, 5), "#8a6440", `opacity="${o}"`), { e, rot });
/** Des pas nets à droite, à demi effacés sous le balai. */
const traces = () => `<g transform="translate(0 576) scale(1 .42) translate(0 -576)">${semelle(452, 622, 1.5, -78, 0.85) + semelle(396, 568, 1.5, -84, 0.85) + semelle(336, 626, 1.5, -80, 0.75) + semelle(278, 570, 1.5, -84, 0.5) + semelle(214, 622, 1.5, -80, 0.24)}</g>`;

function poteau() {
  const fleche = (y, s, c, rot, l = 74) => S.place(520, y, S.relief(S.trace(s < 0 ? `M${l * 0.5} -15H${-l * 0.7}L${-l} 0L${-l * 0.7} 15H${l * 0.5}Z` : `M${-l * 0.5} -15H${l * 0.7}L${l} 0L${l * 0.7} 15H${-l * 0.5}Z`, S.droit([0, 0, 0, 1], S.clair(c, 0.35), c, S.ombre(c, 0.2)), `stroke="${c}" stroke-width="5"`), { ...R.cuir, f: 3 }) + S.ligne(`M${-l * 0.3} -5H${l * 0.4}M${-l * 0.36} 6H${l * 0.3}`, S.ombre(c, 0.45), 2.6, 'opacity=".5"') + S.rivet(0, 0, 4.4), { rot });
  return S.place(0, 0, S.place(522, 420, S.hampe(276, 162, 20), { rot: 3 }) + fleche(178, -1, "#c98a5c", -9) + fleche(222, 1, "#b9785a", 12, 66) + fleche(266, -1, "#d8a06c", 8, 62) + fleche(308, 1, "#c98a5c", -22, 58), {});
}

function corps() {
  // une grosse tête de ouate, un corps qui s'effile et traîne derrière lui comme une écharpe
  return (
    S.vapeur([[338, 380], [366, 462], [434, 516], [520, 552], [578, 530], [566, 498]], 74, 9, BRUME, 1) +
    S.nuage([[322, 218, 108], [236, 196, 54], [406, 186, 62], [286, 122, 52], [362, 128, 54], [222, 262, 50], [430, 254, 50], [388, 312, 66], [272, 322, 62], [330, 370, 82], [448, 214, 34]], BRUME, { f: 18, reglage: { o: "#5a52b0", fo: 0.6 } }) +
    // une mèche rebelle, des filets que le vent emporte
    S.vapeur([[344, 96], [366, 52], [410, 44]], 20, 6, BRUME, 1) + S.vapeur([[448, 300], [492, 312], [530, 296]], 18, 5, BRUME, 0.95) +
    S.ligne("M470 344Q520 356 560 338M452 392Q488 404 512 394", S.clair(BRUME, 0.4), 9, 'opacity=".8"')
  );
}

function visage() {
  const oeil = (x, y, w, s) => {
    const d = S.courbe([[x - w, y + 6], [x - w * 0.7, y - 20], [x + w * 0.1, y - 27], [x + w * 0.8, y - 16], [x + w, y + 8], [x + w * 0.4, y + 24], [x - w * 0.5, y + 24]]);
    return S.trace(d, S.droit([0, 0, 0, 1], "#322c78", "#5c55b4")) + S.dans(d, S.ovale(x - 5, y + 12, w * 0.7, 14, "#a9b8ff", `opacity=".8" filter="${S.flou(3.4)}"`) + S.trace(`M${x - 60} ${y - 40}H${x + 60}V${y - (s < 0 ? 4 : 12)}Q${x} ${y - 14} ${x - 60} ${y - (s < 0 ? 12 : 2)}Z`, S.clair(BRUME, 0.3))) + S.ovale(x - 10, y - 2, 7, 8, "#ffffff") + S.ovale(x + 8, y + 12, 3.4, 3.8, "#ffffff", 'opacity=".85"') +
      S.ligne(`M${x - w - 4} ${y - (s < 0 ? 12 : 0)}Q${x} ${y - 16} ${x + w + 4} ${y - (s < 0 ? 2 : 12)}`, NUIT, 6);
  };
  return (
    oeil(268, 216, 29, -1) + oeil(362, 214, 34, 1) +
    S.ovale(222, 270, 28, 16, "#f3a9c8", `opacity=".55" filter="${S.flou(8)}"`) + S.ovale(410, 266, 30, 17, "#f3a9c8", `opacity=".55" filter="${S.flou(8)}"`) +
    S.trace("M240 268Q310 312 392 262Q376 320 312 322Q258 320 240 268Z", S.droit([0, 0, 0, 1], "#322c78", "#6a5fc0")) + S.dans("M240 268Q310 312 392 262Q376 320 312 322Q258 320 240 268Z", S.ovale(316, 324, 36, 16, "#c9b6f4")) + S.ligne("M232 262Q310 312 400 256", NUIT, 6) +
    S.ligne("M226 176Q254 158 284 176M338 172Q372 152 404 166", NUIT, 8, 'opacity=".75"')
  );
}

/** Le balai, tenu à deux mains de brume ; la paille chasse le dernier pas. */
function balai() {
  const paille = S.courbe([[-26, 0, 1], [26, 0, 1], [44, 62], [62, 112, 1], [32, 102], [14, 120, 1], [-6, 104], [-28, 120, 1], [-42, 102], [-66, 108, 1], [-46, 60]]);
  const manche = (pts, r1, r2) => S.vapeur(pts, r1, r2, S.clair(BRUME, 0.12), 1);
  // des moufles de ouate, le pouce par-dessus
  const main = (x, y) => S.nuage([[x, y, 30], [x + 16, y - 20, 17], [x - 18, y + 16, 18], [x + 22, y + 8, 17], [x - 20, y - 12, 15]], S.clair(BRUME, 0.22), { f: 8, reglage: { o: "#5a52b0", fo: 0.65 } });
  return (
    manche([[404, 330], [430, 392], [376, 416]], 36, 26) +
    S.place(150, 490,
      S.hampe(300, 10, 16) + S.relief(S.trace(paille, S.droit([0, 0, 0, 1], "#e8b45c", "#f6d488")), { ...R.cheveux, o: "#8a4a3a", f: 5 }) +
      S.dans(paille, S.ligne("M-14 10L-30 110M-4 10L-8 110M8 10L12 110M18 10L36 104", "#a8653c", 3, 'opacity=".5"')) + S.relief(S.ligne("M-26 8Q0 14 26 8M-30 23Q0 29 30 23", "#d8574f", 7), { ...R.tissu, f: 3 }), { rot: 60 }) +
    main(364, 370) +
    manche([[246, 330], [204, 372], [222, 424]], 32, 25) + main(238, 442) +
    // la poussière soulevée
    S.nuage([[62, 574, 16], [40, 556, 21], [22, 578, 12], [84, 588, 11], [58, 540, 9]], "#f0dcb4", { f: 5, reglage: { o: "#a87a5a", fo: 0.4 } }) +
    boussole()
  );
}

/** La boussole tourne en rond, au bout de sa chaîne. */
const boussole = () =>
  S.ligne("M420 330Q452 392 474 388", P.laiton, 4, 'stroke-dasharray="5 4"') +
  S.place(486, 412, S.metal(S.rond(0, 0, 28), { f: 3 }) + S.trace(S.rond(0, 0, 21), S.radial({ x: 0.4, y: 0.3, r: 0.8 }, "#fffef8", "#f6ead4", "#d3bfb8")) + S.ligne("M0 -17V-14M17 0H14M0 17V14M-17 0H-14", "#7d5a72", 2.6) + S.trace("M-3.6 0L0 -15L3.6 0Z", "#e8584f", 'transform="rotate(48)"') + S.trace("M-3.6 0L0 15L3.6 0Z", "#6f86c4", 'transform="rotate(48)"') + S.ligne("M-11 -9A14 14 0 0 1 0 -14", "#ffffff", 3) + S.rivet(0, 0, 3), { rot: 12 }) +
  S.ligne("M448 440Q442 424 448 408M524 440Q530 424 524 408", NUIT, 3.4, 'opacity=".55"');
