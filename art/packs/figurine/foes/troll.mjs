// Le gros troll des montagnes : mal réveillé, un toit de temple en guise de chapeau, une colonne pour gourdin.
// 640 × 640, détouré, tourné vers la gauche. Socle d'acier : le laiton est réservé aux héros.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#86b3a4";
const VENTRE = "#b9d6bf";
const MOUSSE = "#8cc45c";
const MARBRE = "#f3e6d6";
const CUIR_TROLL = { ...R.peau, o: "#2f3f7c", fo: 0.55, l: "#f6ffe6", fl: 0.5, c: "#e4f4ff", fc: 0.6, ec: 3, f: 18 };
const TETE = { e: 1.5, rot: -5 };

export const troll = () => [
  S.calque("aura", () => S.socle({ x: 330, y: 576, r: 218, plat: 0.14, h: 18, dents: 30, dent: 13, couleur: "#9aa2cc", plateau: "#7fae7c" })),
  S.calque("corps", corps),
  S.calque("arme", gourdin),
  S.calque("tete", () => S.place(286, 292, visage(), TETE)),
  S.calque("accessoire", () => S.place(292, 176, toit(), { rot: -7 })),
];

const peau = (d, f = 18) => S.relief(S.trace(d, S.radial({ x: 0.32, y: 0.2, r: 0.95 }, S.clair(PEAU, 0.32), PEAU, S.ombre(PEAU, 0.3))), { ...CUIR_TROLL, f });
const mousse = (liste) => S.mousse(liste, MOUSSE);

function corps() {
  const pied = (x) =>
    peau(S.courbe([[x - 50, 560], [x - 20, 540], [x + 30, 544], [x + 52, 566], [x + 46, 590], [x - 46, 592], [x - 62, 580]]), 12) +
    [-44, -22, 2].map((d) => S.relief(S.ovale(x + d, 584, 10, 8.5, "#f2ead2"), { ...R.petit, f: 3 })).join("");
  const tronc = S.courbe([[190, 420], [236, 366], [350, 344], [460, 368], [516, 446], [512, 530], [450, 574], [330, 584], [226, 574], [176, 520]]);
  const pagne = S.courbe([[196, 512, 1], [330, 536], [494, 508, 1], [486, 552], [440, 566, 1], [414, 588, 1], [380, 568, 1], [330, 596, 1], [290, 572, 1], [250, 588, 1], [220, 566, 1]]);
  return (
    pied(420) +
    peau(S.boudin([[470, 408], [548, 446], [560, 384]], 40, 30, 34), 12) +
    peau(tronc, 26) +
    S.dans(tronc, S.reflet(236, 398, 34, 14, { rot: -34, force: 0.35, s: 8 }) + S.ovale(310, 480, 118, 92, VENTRE, `opacity=".75" filter="${S.flou(13)}"`) + S.occlusion("M150 330H480V400Q310 470 150 410Z", { s: 13, force: 0.5, couleur: "#27386e" }) + S.ligne("M300 486q8 8 16 0", S.ombre(PEAU, 0.5), 5, 'opacity=".6"') + S.trace(S.rond(462, 430, 9) + S.rond(484, 452, 6) + S.rond(470, 470, 4), S.ombre(PEAU, 0.25), 'opacity=".6"')) +
    S.etoffe(pagne, "#b9694c", { ...R.tissu, f: 8 }) +
    S.dans(pagne, S.ligne("M250 528L240 590M330 540V600M410 530L424 590", "#6d2f3c", 8, `opacity=".4" filter="${S.flou(3.4)}"`)) +
    S.dans(tronc, S.etoffe(S.courbe([[166, 500], [250, 520], [340, 526], [440, 516], [514, 494], [514, 516], [440, 540], [340, 550], [250, 542], [166, 522]]), P.cuirSombre, { ...R.cuir, f: 5 })) +
    S.place(276, 560, S.trace(S.cadre(-20, -16, 40, 32, 5), "#e7b45a") + S.couture("M-16 -12H16V12H-16Z", "#6d2f3c", 2.4), { rot: 8 }) +
    pied(238) +
    peau(S.boudin([[212, 412], [128, 458], [112, 540]], 42, 40, 36), 18) +
    // main posée au sol
    peau(S.courbe([[76, 540], [112, 520], [150, 544], [150, 580], [118, 596], [80, 588], [66, 564]]), 12) +
    S.relief(S.ligne("M84 560V586M107 562V592M130 562V588", S.clair(PEAU, 0.12), 20), { ...CUIR_TROLL, f: 5, fc: 0 }) +
    [84, 107, 130].map((x, i) => S.relief(S.ovale(x, 591 + (i === 1 ? 6 : 0), 6.5, 6, "#f2ead2"), { ...R.petit, f: 3 })).join("") +
    mousse([[196, 392, 17], [218, 378, 22], [246, 366, 16], [178, 408, 11], [232, 392, 13]]) +
    S.montre({ x: 372, y: 560, r: 25, h: 200, m: 130, rot: 10, chaine: "M330 530Q340 556 366 532" })
  );
}

/** Une colonne arrachée au temple, posée sur l'épaule. */
const gourdin = () =>
  S.place(562, 372, S.colonne({ x: 0, y: 66, h: 312, r: 31, couleur: MARBRE, cassee: true, base: false }) + S.colonne({ x: 0, y: 66, h: 14, r: 31, couleur: MARBRE }), { rot: 9 }) +
  S.poing({ x: 560, y: 378, t: 2.15, rot: 9, couleur: PEAU, matiere: { ...CUIR_TROLL, fc: 0 } });

/** Tête, repère local : 0;0 entre les yeux et le nez, demi-largeur 118. */
function visage() {
  const forme = S.courbe([[0, -96], [66, -90], [112, -52], [124, 8], [112, 58], [72, 92], [0, 102], [-74, 94], [-116, 60], [-126, 8], [-112, -52], [-66, -90]]);
  const oreille = (pts) => peau(S.courbe(pts), 8) + S.dans(S.courbe(pts), S.trace(S.courbe(pts.map(([x, y]) => [x * 0.88 - Math.sign(x) * -4, y * 0.8 + 6])), "#c98f97", `opacity=".6" filter="${S.flou(5)}"`));
  const levre = S.courbe([[-74, 60], [-30, 72], [14, 68], [58, 56], [66, 66], [44, 90], [-20, 98], [-66, 86]]);
  const croc = (x, y, h, r) => S.place(x, y, S.relief(S.trace(`M-8 4Q-7 ${-h * 0.6} 1 ${-h}Q8 ${-h * 0.5} 8 4Q0 8 -8 4Z`, S.droit([0, 0, 0, 1], "#fffdf2", "#e8d5b4")), { ...R.petit, f: 3 }), { rot: r });
  return (
    oreille([[104, -20], [140, -40], [176, -26], [192, 14], [172, 34], [134, 34], [108, 30]]) +
    oreille([[-104, -20], [-140, -42], [-172, -30], [-186, 10], [-166, 32], [-134, 32], [-108, 30]]) +
    S.metal(S.rond(-164, 34, 11) + S.rond(-164, 34, 6), { f: 3, plus: 'fill-rule="evenodd"' }) +
    peau(forme, 18) +
    S.dans(forme, S.ovale(-86, 46, 30, 20, "#e59a92", `opacity=".5" filter="${S.flou(8)}"`) + S.ovale(66, 46, 30, 20, "#e59a92", `opacity=".5" filter="${S.flou(8)}"`) + S.trace("M-130 -110H130V-52Q0 -78 -130 -44Z", "#27386e", `opacity=".45" filter="${S.flou(8)}"`)) +
    // bouche molle, encore pleine de sommeil
    S.trace(levre, "#2f3f7c", `opacity=".35" filter="${S.flou(5)}" transform="translate(2 5)"`) +
    croc(-48, 66, 25, -8) + croc(36, 64, 21, 10) +
    S.relief(S.trace(levre, S.melange(PEAU, "#d9a0a0", 0.32)), { ...CUIR_TROLL, f: 5 }) +
    S.ligne("M-76 58Q-34 76 12 69Q44 64 62 52", "#3c3560", 5) +
    // grands yeux gris, l'un plus réveillé que l'autre
    S.oeil({ x: -66, y: -8, s: -1, w: 43, h: 45, iris: "#8d9bbd", ouvert: 0.8, regard: [-5, 3], cils: 7, peau: PEAU, cil: "#3c3560" }) +
    S.oeil({ x: 46, y: -8, s: 1, w: 43, h: 45, iris: "#8d9bbd", ouvert: 0.5, regard: [-6, 6], cils: 7, peau: PEAU, cil: "#3c3560" }) +
    S.ligne("M-102 38Q-74 54 -44 42M22 42Q50 54 82 36", S.ombre(PEAU, 0.45), 5, `opacity=".5" filter="${S.flou(1.4)}"`) +
    // sourcils de mousse
    mousse([[-104, -46, 11], [-86, -54, 14], [-64, -56, 15], [-42, -52, 13], [-24, -44, 9]]) + mousse([[12, -42, 9], [30, -48, 13], [52, -52, 15], [74, -49, 13], [92, -40, 9]]) +
    S.nez({ x: -14, y: 30, t: 2.7, peau: S.melange(PEAU, "#d98f8c", 0.45), tour: -10 }) +
    S.ovale(-26, 46, 5, 3.6, "#5a3a5e", 'opacity=".6"') + S.ovale(0, 47, 5, 3.6, "#5a3a5e", 'opacity=".6"') +
    S.bulle(-62, 58, 24)
  );
}

/** Le fronton d'un temple, tuiles, mousse, et un oiseau qui s'y plaît. */
function toit() {
  const pente = (s) => {
    let d = "";
    for (let i = 0; i < 6; i += 1) d += S.cadre(-196 + i * 33, -15, 30, 23, 8);
    return s < 0
      ? `<g transform="rotate(-27 -190 0)">${S.relief(S.trace(d, "#e2805c"), { ...R.cuir, f: 5, o: "#7a2348" })}</g>`
      : `<g transform="translate(0 0) rotate(27 190 0) translate(0 0)">${S.relief(S.trace(d.replace(/M(-?[\d.]+)/g, (_, x) => `M${+x + 196 - 6}`), "#d9704f"), { ...R.cuir, f: 5, o: "#7a2348" })}</g>`;
  };
  const marbre = S.droit([0, 0, 0.2, 1], S.clair(MARBRE, 0.6), MARBRE, S.ombre(MARBRE, 0.22));
  const pierre = (d, f = 5) => S.relief(S.trace(d, marbre), { ...S.RELIEF_PIERRE, f });
  return (
    S.trace("M-172 24H172L150 52Q0 24 -150 60Z", "#27386e", `opacity=".5" filter="${S.flou(8)}"`) +
    pierre("M-184 -2L0 -98L184 -2Z") +
    S.trace("M-132 -10L0 -78L132 -10Z", S.droit([0, 0, 0, 1], "#b79ab4", "#dcc6c4")) +
    S.rouage({ x: 0, y: -33, r: 22, dents: 12, trou: 8 }) +
    pierre(S.cadre(-192, -6, 384, 24, 6)) +
    pierre(S.cadre(-176, 17, 352, 17, 5)) +
    S.ligne("M-150 25H150", S.ombre(MARBRE, 0.35), 6, 'stroke-dasharray="1 19" opacity=".6"') +
    pente(-1) + pente(1) +
    S.ligne("M96 -4L106 6L100 14L112 26L108 34", "#8a6a86", 3) +
    mousse([[-176, 2, 10], [-160, -8, 15], [-140, 4, 11], [-126, 12, 8], [-168, 16, 9]]) + mousse([[128, 20, 9], [144, 14, 13], [160, 22, 9]]) +
    // l'oiseau
    S.relief(S.trace(S.courbe([[-20, -112], [-6, -132], [14, -130], [24, -114], [36, -112, 1], [22, -98], [0, -94], [-16, -100]]), "#ffd34d"), { ...R.petit, f: 5, o: "#c2561f" }) +
    S.metal("M-19 -116L-31 -111L-18 -106Z", { couleur: "#f08a3c", f: 1.5 }) + S.trace(S.rond(-8, -117, 3.4), "#2a1840") + S.trace(S.rond(-9, -118, 1.2), "#ffffff")
  );
}
