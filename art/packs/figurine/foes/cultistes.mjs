// Les sectateurs : quatre robes autour d'un chaudron à lueur verte. Le grand prêtre y croit beaucoup, la lectrice
// tient son grimoire à l'envers, le novice a une capuche trop grande, le quatrième fait griller une guimauve.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const VIOLET = "#7d56a6";
const PRUNE = "#5f4a94";
const VERT = "#6fe07a";
const NUIT = "#241a48";
const RT = { ...R.tissu, o: "#2a1650", c: "#b8ffc0", fc: 0.7, ec: 2.4 };

export const cultistes = () => [
  S.calque("aura", () => S.socleAcier("#5f8a6c") + cercle()),
  S.calque("corps", () => S.leger(pretre() + lectrice() + gourmand())),
  S.calque("accessoire", chaudron),
  S.calque("arme", () => S.leger(guimauve() + `<g transform="translate(-26 2)">${novice()}</g>`)),
];

/** Le cercle tracé au sol : un cadran à douze marques. */
const cercle = () => S.ligne("M150 578A180 22 0 1 0 510 578A180 22 0 1 0 150 578Z", "#b8ffb0", 4, 'opacity=".8"') + S.ligne("M190 566l16 5M470 566l-16 5M168 584l18 -2M492 584l-18 -2M330 554v6M260 557l6 6M400 557l-6 6", "#b8ffb0", 4, 'opacity=".8"');

/** Robe à capuche : le visage est dans le noir, il ne reste que les yeux. */
function encapuchonne({ x, y, e, rot, couleur, pointe = [-10, -196], yeux, bas = null, dessus = "" }) {
  const cap = S.capuche({
    x: 0, y: 0, couleur, doublure: NUIT, lisere: "#9ce89a",
    dehors: [[-106, 96], [-122, 22], [-112, -56], [-74, -116], [pointe[0] - 26, pointe[1] + 46], [...pointe, 1], [pointe[0] + 44, pointe[1] + 50], [88, -108], [120, -46], [126, 30], [106, 96], [60, 128], [0, 138], [-62, 128]],
    dedans: [[-86, 50], [-96, -8], [-78, -64], [-36, -94], [20, -96], [70, -68], [93, -10], [86, 50], [50, 92], [-2, 106], [-54, 92]],
    plis: [[pointe[0], pointe[1] + 20, -60, -110, -108, -10, 8], [pointe[0] + 8, pointe[1] + 20, 70, -120, 112, -10, 8]],
  });
  return S.place(x, y, (bas ?? "") + cap.fond + S.ovale(-10, 70, 90, 56, VERT, `opacity=".45" filter="${S.flou(13)}"`) + yeux + cap.bord + dessus, { e, rot });
}
/** Des yeux ronds dans l'ombre. o = ouverture. */
const billes = (dx, o = 1, regard = -4, r = 19) => [-1, 1].map((s) => {
  const x = dx + s * 38;
  const d = o >= 1 ? S.rond(x, 0, r) : S.courbe([[x - r, 2], [x - r * 0.6, -r * o], [x + r * 0.6, -r * o], [x + r, 2], [x + r * 0.5, r * 0.8], [x - r * 0.5, r * 0.8]]);
  return S.ovale(x, 0, r * 2, r * 2, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#d8ff9a", 0.55], [1, "#d8ff9a", 0])) + S.trace(d, "#f6ffd8") + S.dans(d, S.ovale(x + regard, 3, r * 0.5, r * 0.56, NUIT)) + S.ovale(x + regard - 3, -1, 3, 3.4, "#ffffff");
}).join("");
const robe = (pts, couleur, plis) => {
  const d = S.courbe(pts);
  return S.etoffe(d, couleur, { ...RT, f: 12 }) + S.dans(d, S.trace(plis.map(S.meche).join(""), NUIT, `opacity=".4" filter="${S.flou(5, 0.2)}"`));
};
const manche = (pts, r1, r2, c) => S.etoffe(S.boudin(pts, r1, r2), c, { ...RT, f: 8 });
const main = (x, y, rot, s, t = 1.1, c = "#e8b490") => S.main({ x, y, t, rot, s, couleur: c });

/** Au fond, les bras au ciel, un masque de lune cornu. */
function pretre() {
  const V = "#8a4a86";
  const manchePendante = (s) => {
    const X = (v) => 330 + s * v;
    return S.etoffe(S.courbe([[X(40), 330], [X(96), 250], [X(140), 178], [X(176), 192], [X(182), 250], [X(150), 330], [X(96), 390], [X(50), 400]]), V, { ...RT, f: 12 }) + S.ligne(S.courbe([[X(140), 178], [X(176), 192], [X(182), 250], [X(150), 330]], { ferme: false }), "#9ce89a", 7);
  };
  return (
    main(172, 158, -14, 1, 1.35) + main(488, 158, 14, -1, 1.35) + manchePendante(-1) + manchePendante(1) +
    robe([[330, 290], [400, 320], [430, 420], [450, 560], [330, 580], [210, 560], [230, 420], [260, 320]], V, [[296, 340, 280, 440, 272, 560, 12], [364, 340, 380, 440, 388, 560, 12]]) +
    encapuchonne({
      x: 326, y: 196, e: 0.92, rot: -2, couleur: V, pointe: [0, -168], yeux: "",
      dessus:
        // un masque en croissant, bricolé : cornes de laiton et boulons
        S.metal(S.courbe([[-44, -96], [-86, -132], [-98, -186, 1], [-62, -160], [-30, -128]]), { f: 5 }) + S.metal(S.courbe([[44, -96], [86, -132], [98, -186, 1], [62, -160], [30, -128]].reverse()), { f: 5 }) +
        S.relief(S.trace(S.courbe([[-66, -30], [-50, -74], [0, -90], [48, -74], [64, -30], [54, 30], [26, 66], [-4, 84], [-34, 66], [-58, 30]]), S.radial({ x: 0.36, y: 0.24, r: 0.85 }, "#ffffff", "#f6ecd8", "#c9b0c8")), { ...R.peau, o: "#5a3a78", f: 8 }) +
        S.ovale(-29, -6, 17, 19, NUIT) + S.ovale(29, -6, 17, 19, NUIT) + S.ovale(-33, -5, 9, 10, "#d8ff9a") + S.ovale(25, -5, 9, 10, "#d8ff9a") + S.ovale(-35, -5, 3.6, 4.4, NUIT) + S.ovale(23, -5, 3.6, 4.4, NUIT) + S.ligne("M-50 -34Q-34 -42 -18 -34M16 -36Q32 -46 48 -36", "#6fb85a", 5) +
        S.trace(S.croissant(2, -50, 13), "#6fb85a") + S.ligne("M-20 36Q-2 52 18 34", NUIT, 5) + S.ovale(-44, 26, 9, 6, "#f0a0a8", 'opacity=".6"') + S.ovale(42, 26, 9, 6, "#f0a0a8", 'opacity=".6"'),
    }) +
    S.ligne("M282 330Q330 376 378 330", P.laiton, 6, 'stroke-dasharray="1 9"') + S.metal(S.rond(330, 370, 17), { f: 3 }) + S.trace(S.etoile(330, 370, 11, 6, 0.4), "#2f8a5a")
  );
}

/** À droite, le grimoire à l'envers. */
function lectrice() {
  return (
    robe([[492, 372], [548, 396], [574, 470], [590, 584], [500, 596], [412, 580], [424, 470], [444, 396]], PRUNE, [[470, 410, 456, 490, 450, 580, 10], [530, 410, 546, 490, 552, 580, 10]]) +
    encapuchonne({ x: 494, y: 308, e: 0.74, rot: 5, couleur: PRUNE, pointe: [60, -180], yeux: billes(-12, 0.62, -5) + S.metal(S.rond(-50, 0, 27) + S.rond(-50, 0, 21) + S.rond(26, 0, 27) + S.rond(26, 0, 21), { f: 3, plus: 'fill-rule="evenodd"' }) + S.ligne("M-24 0H0", P.laiton, 5) }) +
    S.place(462, 466,
      S.relief(S.trace("M-66 -36L0 -22L66 -36V34L0 48L-66 34Z", "#3f8a6a"), { ...R.cuir, f: 5 }) + S.trace(S.rond(-34, 0, 15), "#f0d070") + S.trace(S.croissant(-34, 0, 9), "#3f8a6a", 'transform="rotate(180 -34 0)"') + S.trace(S.rond(34, 0, 6) + S.rond(18, -14, 3) + S.rond(50, 16, 3), "#f0d070") + S.ligne("M0 -22V48", NUIT, 4, 'opacity=".5"') +
      S.relief(S.trace("M-62 -44Q-30 -48 0 -28Q30 -48 62 -44V-36Q30 -40 0 -20Q-30 -40 -62 -36Z", "#fff6e2"), { ...R.petit, f: 1.5 }), { rot: -6 }) +
    manche([[546, 424], [560, 474], [524, 488]], 24, 17, PRUNE) + S.poing({ x: 520, y: 480, t: 0.95, rot: 20, couleur: "#a8693f", matiere: S.PEAU_SOMBRE }) + S.poing({ x: 402, y: 480, t: 0.95, rot: -10, couleur: "#a8693f", matiere: S.PEAU_SOMBRE, s: 1 })
  );
}

/** À gauche, il profite de la braise. */
function gourmand() {
  const C = "#5a6ab0";
  return (
    robe([[152, 390], [206, 410], [232, 480], [244, 586], [150, 598], [62, 584], [74, 480], [100, 410]], C, [[130, 420, 116, 500, 108, 586, 10], [180, 420, 196, 500, 200, 586, 10]]) +
    encapuchonne({ x: 152, y: 334, e: 0.7, rot: -4, couleur: C, pointe: [-64, -176], yeux: billes(14, 1, 7, 20) + S.ligne("M-8 46Q14 62 38 44", "#f6ffd8", 6) }) +
    manche([[206, 430], [226, 480], [188, 480]], 23, 17, C) + S.poing({ x: 178, y: 470, t: 0.95, rot: 60, couleur: "#f3c19a" })
  );
}

/** La guimauve, au bout de sa pique, dans la flamme sacrée. */
const guimauve = () =>
  S.ligne("M190 452L306 386", "#8a5a3c", 7) + S.relief(S.trace(S.cadre(-19, -16, 38, 32, 11), "#fff3e6", 'transform="translate(312 384) rotate(-28)"'), { ...R.tissu, f: 5, o: "#b87a5a" }) + S.ovale(320, 394, 11, 5, "#c98a4e", `opacity=".75" filter="${S.flou(2.2)}"`);

/** Le chaudron, sur trois pattes de griffon et un rouage. */
const chaudron = () =>
  S.ovale(330, 440, 180, 150, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#c8ff9a", 0.75], [0.5, "#7fe08a", 0.3], [1, "#7fe08a", 0])) +
  S.feu([[330, 492, 150, 46, -16], [290, 494, 90, 28, -20], [372, 494, 104, 30, 18]], { dehors: "#4fd07a", milieu: "#a4f07a", coeur: "#f6ffc0", tranche: "#1f8a7a" }) +
  S.metal("M270 548L252 590H270L292 556ZM390 548L408 590H390L368 556Z", { couleur: "#6f78a8", f: 3 }) +
  S.relief(S.trace(S.courbe([[238, 488], [330, 500], [422, 488], [418, 534], [386, 572], [330, 584], [274, 572], [242, 534]]), S.droit([0, 0, 1, 0.4], "#a9b0d8", "#6f78a8", "#454a80")), { ...R.acier, o: "#1f1a4c", f: 12 }) + S.metal(S.courbe([[226, 482], [330, 470], [434, 482], [434, 498], [330, 512], [226, 498]]), { couleur: "#8f98c8", f: 5 }) + S.rouage({ x: 330, y: 540, r: 21, dents: 10, couleur: "#7fd08a" }) +
  S.trace([[262, 430, 6], [398, 420, 7], [280, 380, 4], [386, 372, 5], [330, 326, 4]].map(([x, y, r]) => S.rond(x, y, r)).join(""), "#d8ffa0", 'opacity=".9"');

/** Devant, de dos ou presque : le novice, capuche jusqu'au nez. */
function novice() {
  const C = VIOLET;
  return (
    robe([[232, 500], [272, 512], [292, 560], [298, 602], [230, 612], [164, 602], [172, 556], [194, 512]], C, [[216, 520, 208, 560, 204, 604, 7], [252, 520, 260, 560, 266, 604, 7]]) +
    S.place(232, 458, petitVisage() + S.etoffe(S.courbe([[-104, 70], [-124, 6], [-104, -70], [-50, -124], [20, -150], [92, -190, 1], [96, -120], [122, -50], [124, 30], [100, 76], [54, 34], [-8, 22], [-64, 34]]), C, { ...RT, f: 12 }) + S.ligne(S.courbe([[-104, 70], [-64, 34], [-8, 22], [54, 34], [100, 76]], { ferme: false }), "#9ce89a", 9), { e: 0.6, rot: -3 }) +
    // une bougie qu'il tient de travers
    S.place(176, 560, S.relief(S.trace(S.cadre(-8, -40, 16, 44, 5), "#fff6e0"), { ...R.petit, f: 3 }) + S.trace(S.langue([0, -40, 26, 8, -4]), "#8ff07a") + S.trace(S.langue([0, -41, 14, 4, -2]), "#f6ffd0"), { rot: -14 }) + S.poing({ x: 178, y: 566, t: 0.72, rot: -14, couleur: "#f6cba8", s: 1 })
  );
}
const petitVisage = () => {
  const peau = "#f6cba8";
  return S.relief(S.trace(S.crane(0), S.radial({ x: 0.38, y: 0.5, r: 0.7 }, S.clair(peau, 0.3), peau, "#c98a8a")), { ...R.peau, f: 12 }) + S.ovale(-48, 66, 18, 11, "#f0786a", `opacity=".5" filter="${S.flou(5)}"`) + S.ovale(52, 66, 18, 11, "#f0786a", `opacity=".5" filter="${S.flou(5)}"`) + S.nez({ x: -8, y: 46, t: 1.2, peau }) + S.bouche({ x: -6, y: 78, l: 16, sorte: "neutre", peau });
};
