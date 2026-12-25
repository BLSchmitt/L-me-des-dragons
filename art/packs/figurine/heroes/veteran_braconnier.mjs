// Colin, le braconnier : tout en longueur, le nez pointu, un sourcil qui négocie. Chapeau à plume cassée, foulard,
// un collet qui tourne au doigt, un piège à mâchoires à la ceinture. Il connaît un raccourci. Toujours.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#dfa57c";
const PAILLE = "#b98a45";
const FEUTRE = "#94643b";
const TETE = { y: 208, e: 0.88 };
const VISAGE = [[0, -108], [44, -98], [73, -58], [80, -4], [76, 42], [58, 84], [26, 116], [0, 128]];

const MECHES = [
  [-72, -50, -96, -14, -84, 38, 14, -0.08], [-74, -24, -82, 18, -68, 54, 10, 0], [-76, -50, -106, -30, -110, 2, 11, -0.14],
  [72, -50, 96, -14, 84, 38, 14, -0.14], [74, -24, 82, 20, 70, 56, 10, -0.08], [76, -50, 104, -32, 110, 0, 11, -0.18],
  [-6, -84, -40, -66, -52, -34, 14, 0.08], [10, -84, 36, -68, 34, -40, 12, 0.04],
];

export function veteran_braconnier({ wounded = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const tete = { ...TETE, rot: wounded ? -5 : 5 };
  return [
    S.calque("fond", () => S.studio({ teinte: "#ddd596", chaud: "#fffdf0", terne: wounded ? 0.45 : 0 })),
    S.calque("aura", () => S.socle({ plateau: "#9a8a45", r: 96 })),
    S.calque("cape", () => besace(c, wounded)),
    S.calque("corps", () =>
      S.jambes({ ecart: 19, l: 11, haut: 392, couleur: c("#8a7350"), bottes: c("#6a4632"), revers: c("#c9b27a") }) +
      S.bras({ points: [[222, 342], [184, 372], [212, 398]], r: 12.5, couleur: c("#e9dcb6"), peau }) +
      S.bras({ points: [[290, 342], [338, 366], [366, 330]], r: 12.5, couleur: c("#e9dcb6"), peau }) +
      S.relief(S.trace(S.cadre(242, 300, 28, 44, 10), peau), { ...R.peau, f: 8 }) + S.dans(S.cadre(242, 300, 28, 44, 10), S.occlusion("M230 296H282V326Q256 336 230 326Z", { s: 5, force: 0.6, couleur: "#7a2a3a" })) +
      S.torse({ l: 42, t: 32, haut: 328, bas: 414, couleur: c("#e9dcb6") })),
    S.calque("tenue", () => veste(c)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#7f8f3a", tour: 7, forme: VISAGE, oreilles: { x: 80, y: 18 },
        yeux: { w: 23, h: 21, y: 16, ecart: 37, cils: 6, ouvertG: 0.72, ouvertD: wounded ? 0.3 : 0.8, rire: 0.7, regard: [5, -1] },
        sourcils: { couleur: S.ombre(PAILLE, 0.35), e: 8, l: 40, y: -16, humeur: wounded ? 6 : -7, humeurD: wounded ? 6 : 1 },
        nez: { t: 1.2, y: 48 },
        bouche: { sorte: wounded ? "serre" : "coin", l: 24, y: 80 },
        dessous: S.rides({ peau, tour: 7, front: 1, yF: -40, poches: true, ecart: 37, w: 23, y: 16, force: 0.6 }) + bouc(PAILLE),
        dessus: wounded ? "" : paille(),
        joues: wounded ? 0.2 : 0.4,
      })),
    S.calque("cheveux", () => S.cheveux({ ...tete, couleur: wounded ? S.terni(PAILLE, 0.2) : PAILLE, meches: MECHES })),
    S.calque("accessoire", () => chapeau(tete, c, wounded) + piege()),
    S.calque("arme", () => collet() + S.poing({ x: 368, y: 324, t: 0.8, couleur: peau, rot: -20 })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -40, l: 84, h: 25, noeud: -1 }) + S.pansement(300, 270, { rot: -20 })),
  ].filter(Boolean);
}

/** Bouc court sous la lèvre, moustache fine. */
const bouc = (couleur) => {
  const b = S.ombre(couleur, 0.28);
  return S.relief(S.trace(S.courbe([[-14, 104], [0, 98], [18, 98], [30, 106], [24, 124], [12, 144, 1], [-2, 130], [-12, 118]]), b), { ...R.cheveux, f: 5 }) + S.ligne("M2 106L8 132M14 104L13 134", S.clair(b, 0.35), 2, 'opacity=".5"') + S.relief(S.trace([[8, 64, 24, 60, 46, 72, 4.6], [6, 64, -8, 60, -28, 72, 4.6]].map(S.meche).join(""), b), { ...R.cheveux, f: 1.5, fc: 0 });
};
/** Le brin de paille qu'il mâche. */
const paille = () => S.ligne("M30 78Q52 84 74 76", "#8a6a2a", 4.6) + S.ligne("M30 77Q52 83 74 75", "#f2d978", 3) + S.relief(S.trace([[72, 76, 84, 72, 96, 60, 4], [70, 77, 84, 78, 98, 72, 4], [66, 78, 80, 84, 92, 84, 4]].map(S.meche).join(""), "#f2d978"), { ...R.petit, f: 1.5 });

/** Chapeau de feutre à large bord mou, ruban, plume cassée en deux. */
function chapeau({ x = 256, y, e, rot }, c, troue) {
  const feutre = c(FEUTRE);
  const calotte = S.courbe([[-70, -60, 1], [-66, -106], [-44, -150], [-8, -158], [14, -146], [40, -156], [62, -128], [70, -60, 1], [0, -44]]);
  const bord = S.courbe([[-150, -66, 1], [-116, -84], [-70, -84], [0, -74], [70, -84], [112, -86], [146, -52, 1], [120, -46], [70, -40], [0, -34], [-74, -42], [-122, -46]]);
  return S.place(x, y,
    S.trace(bord, "#5a2a30", `opacity=".45" filter="${S.flou(5)}" transform="translate(2 12)"`) +
    S.etoffe(calotte, feutre, { ...R.tissu, f: 12 }) + S.dans(calotte, S.trace(S.meche([8, -166, 4, -120, 2, -86, 12]), S.ombre(feutre, 0.55), `opacity=".5" filter="${S.flou(3.4)}"`)) +
    S.dans(calotte, S.ligne("M-80 -84Q0 -66 80 -84", c("#5f7a3c"), 15)) +
    // la plume : une moitié droite, l'autre qui pend
    S.place(56, -84, S.plume(0, 0, { l: 62, rot: 26, couleur: "#fff3dc", pointe: "#fff3dc" }) + S.place(30, -50, S.plume(0, 0, { l: 46, rot: 128, couleur: "#fff3dc", pointe: c("#c9643c") }))) +
    S.etoffe(bord, S.clair(feutre, 0.08), { ...R.tissu, f: 8 }) +
    S.ligne("M-134 -62Q-70 -72 0 -56Q70 -66 130 -54", S.clair(feutre, 0.5), 2.2, 'opacity=".5" stroke-dasharray="5 5"') +
    S.metal(S.rond(58, -78, 8) + S.rond(58, -78, 3.6), { f: 3, plus: 'fill-rule="evenodd"' }) +
    (troue ? S.trace(S.courbe([[-46, -132], [-32, -138], [-26, -124], [-40, -116]]), "#3a2a30") : ""),
    { e, rot });
}

/** Le collet : une boucle de fil de laiton qui tourne au doigt. */
const collet = () => {
  const d = "M372 316C404 300 404 262 432 246C462 230 470 268 446 284C424 298 398 280 410 254";
  return S.cable(d, P.laiton, 5) + S.metal(S.cadre(404, 246, 13, 11, 4), { f: 1.5 });
};

/** Le piège à mâchoires, pendu à la hanche : deux mâchoires dentées entrouvertes, un ressort entre les deux. */
function piege() {
  const machoire = (s) => {
    let dents = "";
    for (let i = 0; i < 5; i += 1) {
      const a = 0.15 + i * 0.42;
      const p = (q, da) => `${(s * (6 + Math.sin(a + da) * q)).toFixed(1)} ${(34 - 31 + Math.cos(a + da) * q).toFixed(1)}`;
      dents += `M${p(27, -0.17)}L${p(14, 0)}L${p(27, 0.17)}Z`;
    }
    const arc = s > 0 ? "M4 34A31 31 0 0 0 18 -25" : "M-4 34A31 31 0 0 1 -18 -25";
    return S.trace(dents, "#eef3fb", 'stroke="#6a7596" stroke-width="1.4"') + S.relief(S.ligne(arc, "#a5b1c8", 9), { ...R.acier, f: 3 });
  };
  return S.place(306, 412,
    S.cable("M-6 -30Q-14 -20 0 32", "#8a94ae", 3) +
    machoire(-1) + machoire(1) +
    S.metal(S.rond(0, 34, 10), { f: 3 }) + S.metal(S.rond(0, 34, 4), { couleur: P.cuivre, f: 1.5 }),
    { rot: 10, e: 0.94 });
}

/** Besace et corde dans le dos, un pan de cape courte. */
const besace = (c, dechire) =>
  S.cape(dechire ? [[214, 332], [256, 324], [298, 332], [318, 380, 1], [300, 372, 1], [286, 404, 1], [230, 404, 1], [208, 382, 1], [184, 410, 1], [176, 376, 1], [192, 354]] : [[214, 332], [256, 324], [298, 332], [326, 384], [340, 420], [300, 424], [240, 420], [186, 430], [158, 416], [184, 368]], [[220, 340, 198, 380, 184, 424, 7]], c("#8d8148")) +
  S.etoffe(S.courbe([[158, 388], [200, 384], [210, 424], [196, 440], [160, 440], [146, 420]]), c("#a8764a"), { ...R.cuir, f: 6 });

/** Veste élimée trop courte, foulard rouge, pièces cousues. */
function veste(c) {
  const vert = c("#7f8248");
  const pan = (s) => { const X = (v) => 256 + s * v; return S.etoffe(S.courbe([[X(12), 340], [X(36), 330], [X(46), 348], [X(40), 384], [X(48), 416], [X(28), 420], [X(8), 412, 1], [X(12), 372]]), vert, { ...R.tissu, f: 6 }); };
  return (
    pan(-1) + pan(1) +
    S.place(230, 372, S.etoffe(S.cadre(-9, -9, 18, 18, 3), c("#c9643c"), { ...R.tissu, f: 3 }) + S.couture("M-7 -7H7V7H-7Z", "#fff0c8", 1.6), { rot: 10 }) +
    S.etoffe(S.cadre(216, 390, 80, 10, 4), c(P.cuirSombre), { ...R.cuir, f: 3 }) + S.metal(S.cadre(242, 387, 16, 16, 4), { f: 3 }) +
    S.etoffe(S.courbe(S.symetrique([[256, 322], [282, 320], [298, 332], [286, 346], [256, 352]], 256)), c("#d85f45"), { ...R.tissu, f: 5 }) +
    S.etoffe(S.courbe([[240, 342], [272, 342], [266, 358], [250, 380, 1], [244, 360]]), c("#d85f45"), { ...R.tissu, f: 5 }) +
    S.trace(S.rond(236, 334, 2.6) + S.rond(256, 340, 2.6) + S.rond(276, 334, 2.6) + S.rond(254, 356, 2.6), "#fff0d8")
  );
}
