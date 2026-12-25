// Le Prince : fin, élancé, sûr de plaire. Cheveux d'encre rejetés en arrière, grand col et cape rouge guerre, trois
// breloques au cou (clef, engrenage, boussole), longue épée à garde en demi-engrenage, tuyaux et fioles.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#fbd3b6";
const ENCRE = "#2e2c4c";
const ROUGE = "#d5344a";
const POURPOINT = "#3b355c";
const TETE = { y: 192, e: 0.88 };
const VISAGE = [[0, -106], [56, -94], [91, -50], [95, 0], [87, 46], [66, 84], [32, 108], [0, 115]];

// Une seule vague lissée depuis la raie, rejetée vers la droite ; la nuque est nouée court d'un ruban rouge.
const NUQUE = [[-94, -10], [-103, 24], [-97, 60], [-70, 84], [0, 90], [74, 84], [98, 58], [106, 22], [98, -10]];
const CATOGAN = [[84, 44], [104, 46], [122, 66], [134, 98], [158, 124, 1], [128, 126], [108, 146, 1], [94, 112], [84, 78]];
const VAGUE = [[-90, 40, 1], [-104, 2], [-111, -46], [-98, -96], [-66, -126], [-34, -134], [-12, -160], [38, -176], [92, -160], [128, -134], [156, -132, 1], [134, -100], [129, -56], [114, -8], [97, 42, 1], [91, 2], [84, -30], [60, -60], [22, -76], [-20, -90], [-44, -70], [-74, -42], [-88, -4]];
const SILLONS = "M-26 -106Q34 -150 122 -118M-24 -102Q40 -128 118 -70M-22 -98Q44 -104 100 -30M-30 -120Q10 -164 74 -156M-34 -108Q-82 -94 -100 -26M-32 -100Q-68 -82 -88 -24M-40 -120Q-84 -112 -104 -62";
const OMBRE = "M-110 -120H110V-4C92 -10 82 -34 58 -50C30 -66 6 -72 -18 -78C-40 -58 -66 -36 -78 0L-110 20Z";

export function prince({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.16) : PEAU;
  const tete = { ...TETE, rot: wounded ? 5 : elite ? -4 : -2 };
  const rouge = c(ROUGE);
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#ff9d94" : "#fbbfb8", chaud: "#fff6ee", terne: wounded ? 0.45 : 0, rouageFond: !elite })),
    S.calque("aura", () => (elite ? S.aureole({ y: 182, accent: "#ffd0b0" }) : "") + S.socle({ plateau: "#b8324a" })),
    S.calque("cape", () => cape(rouge, wounded, elite) + catogan(tete, rouge) + S.chevelure({ ...tete, couleur: S.ombre(ENCRE, 0.2), masse: NUQUE, matiere: S.CHEVEUX_NOIRS })),
    S.calque("corps", () =>
      S.jambes({ ecart: 21, l: 15, haut: 384, couleur: c("#efe4d6"), bottes: c("#3c2f4a"), revers: rouge }) +
      S.bras({ points: [[300, 326], [340, 358], [308, 388]], r: 15, couleur: c(POURPOINT) }) +
      S.bras({ points: [[212, 326], [176, 356], [150, 374]], r: 15, couleur: c(POURPOINT) }) +
      S.relief(S.trace(S.cadre(240, 270, 32, 48, 10), peau), { ...R.peau, f: 8 }) + S.dans(S.cadre(240, 270, 32, 48, 10), S.occlusion("M230 270H282V300Q256 310 230 300Z", { s: 5, force: 0.6, couleur: "#7a2a3a" }))),
    S.calque("tenue", () => pourpoint(c, rouge, elite)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#544a72", tour: 5, forme: VISAGE, oreilles: { x: 93 },
        yeux: { w: 25, h: 26, y: 20, ecart: 42, cils: 7, ouvertG: 0.76, ouvertD: wounded ? 0.38 : 0.82, rire: wounded ? 0.1 : 0.5, regard: [3, 0] },
        sourcils: { couleur: ENCRE, e: 9, l: 46, y: -17, humeur: wounded ? 6 : -6, humeurD: wounded ? 5 : 5 },
        nez: { t: 0.86, y: 47 },
        bouche: { sorte: wounded ? "serre" : "coin", l: wounded ? 14 : 23, y: 75 },
        ombreCheveux: OMBRE,
        joues: wounded ? 0.2 : 0.4,
      })),
    S.calque("cheveux", () => S.chevelure({ ...tete, couleur: ENCRE, masse: VAGUE, sillons: SILLONS, matiere: S.CHEVEUX_NOIRS, eclat: 0.28 }) + S.cheveux({ ...tete, couleur: ENCRE, meches: [[-22, -104, -52, -74, -26, -36, 13, 0.08]], matiere: S.CHEVEUX_NOIRS, brillant: 0.3 }) + (elite ? couronne(tete) : "")),
    S.calque("accessoire", () => breloques(wounded)),
    S.calque("arme", () => lame(wounded) + S.poing({ x: 146, y: 380, t: 0.86, couleur: c("#fdf6ec"), s: 1, rot: -14, matiere: R.tissu })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -52, noeud: 1 }) + S.pansement(212, 244, { rot: 14 })),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[88, 118, 14], [452, 200, 12], [404, 330, 10]])),
  ].filter(Boolean);
}

/** La queue nouée sur la nuque, qui dépasse à droite. */
const catogan = ({ x = 256, y, e, rot }, rouge) =>
  S.place(x, y,
    S.chevelure({ x: 0, y: 0, couleur: ENCRE, masse: CATOGAN, sillons: "M96 60Q112 90 140 118M92 70Q100 104 112 134", matiere: S.CHEVEUX_NOIRS, f: 8 }) +
    S.etoffe(S.courbe([[92, 60, 1], [118, 38], [142, 44, 1], [134, 62], [146, 80, 1], [118, 78]]), rouge, { ...R.tissu, f: 5 }) + S.etoffe(S.rond(100, 60, 10), rouge, { ...R.tissu, f: 5 }),
    { e, rot });

/** Couronne de prince : un bandeau droit, cinq fleurons, une pierre rouge (élite). */
const couronne = ({ x = 256, y, e, rot }) => {
  const haut = (v) => -72 + (v * v) / 520;
  const dents = [-76, -39, 0, 39, 76].map((v) => `L${v - 13} ${haut(v - 13) - 6}L${v} ${haut(v) - (v ? 32 : 40)}L${v + 13} ${haut(v + 13) - 6}`).join("");
  return S.place(x, y,
    S.metal(`M-101 -42L-98 -60${dents}L98 -60L101 -42Q50 -58 0 -58Q-50 -58 -101 -42Z${[-76, -39, 39, 76].map((v) => S.rond(v, haut(v) - 34, 5)).join("")}`, { f: 3 }) +
    S.ligne("M-97 -48Q-50 -65 0 -65Q50 -65 97 -48", "#a85f1c", 2, 'opacity=".6"') +
    S.metal(S.rond(0, -76, 11), { f: 3 }) + S.trace(S.rond(0, -76, 7.4), S.radial({}, "#ffb3b0", "#e2304a", "#7c1838")),
    { e, rot });
};

/** Grande cape : col dressé derrière la tête, long pan qui s'envole à droite, doublure claire. */
function cape(rouge, dechiree, elite) {
  const col = (s) => S.courbe([[256 + s * 6, 318], [256 + s * 50, 306], [256 + s * 78, 262], [256 + s * 98, 224, 1], [256 + s * 112, 268], [256 + s * 96, 312], [256 + s * 58, 340]]);
  const pan = dechiree
    ? [[196, 318], [256, 310], [316, 318], [362, 360], [404, 402, 1], [382, 404, 1], [388, 428, 1], [356, 414, 1], [340, 444, 1], [306, 422, 1], [250, 446, 1], [214, 424, 1], [190, 446, 1], [172, 414, 1], [150, 430, 1], [168, 372]]
    : [[196, 318], [256, 310], [316, 318], [366, 352], [416, 380], [466, 384, 1], [440, 418], [398, 436], [358, 430], [318, 448], [264, 438], [212, 450], [172, 438], [140, 444], [158, 390], [176, 344]];
  const doublure = S.clair(rouge, 0.12);
  return (
    S.cape(pan, [[300, 330, 350, 376, 420, 398, 9], [296, 340, 330, 390, 370, 430, 9], [214, 336, 186, 390, 172, 440, 9]], rouge, { or: elite }) +
    [-1, 1].map((s) => S.relief(S.trace(col(s), S.droit([0, 0, 0, 1], doublure, S.ombre(rouge, 0.35))) + S.dans(col(s), S.ligne(col(s), "#f2bd52", 6)), { ...R.tissu, f: 8 })).join("")
  );
}

/** Pourpoint sombre à brandebourgs d'or, col blanc, ceinture à boucle ronde. */
function pourpoint(c, rouge, elite) {
  const noir = c(POURPOINT);
  const buste = S.courbe(S.symetrique([[256, 308], [286, 308], [308, 322], [304, 356], [292, 384], [300, 412], [256, 418]], 256));
  const jabot = S.courbe(S.symetrique([[256, 300], [280, 300], [288, 312], [272, 326], [256, 344]], 256));
  return (
    S.etoffe(buste, noir, { ...R.tissu, f: 8 }) +
    S.dans(buste, S.ligne("M256 330V420", S.ombre(noir, 0.5), 2.4) + S.ligne("M206 408Q256 424 306 408", elite ? "#f4c04e" : rouge, 8)) +
    [366, 398].map((y) => S.rivet(248, y, 3.2) + S.rivet(264, y, 3.2)).join("") +
    S.etoffe(jabot, "#fffaf0", { ...R.tissu, f: 5, o: "#8a7ab0" }) +
    S.etoffe(S.cadre(217, 379, 78, 11, 5), rouge, { ...R.cuir, f: 3 }) +
    S.metal(S.rond(256, 384, 10) + S.rond(256, 384, 5), { f: 3, plus: 'fill-rule="evenodd"' }) +
    (elite ? S.epauliere({ x: 206, y: 324, s: -1, t: 0.72 }) + S.epauliere({ x: 306, y: 324, s: 1, t: 0.72 }) : "")
  );
}

/** Le collier : la clef, l'engrenage, la boussole. */
const breloques = (casse) =>
  S.ligne("M222 312Q232 350 256 352Q280 350 290 312", "#b9742c", 4.4) + S.ligne("M222 312Q232 350 256 352Q280 350 290 312", "#ffe39a", 2, 'stroke-dasharray="3 3.4"') +
  S.place(229, 334, S.metal(`${S.rond(0, 8, 8.5)}${S.rond(0, 8, 4)}M-2.4 15.5H2.4V40H-2.4ZM2 31H10V35H2ZM2 37H8V41H2Z`, { f: 1.5, plus: 'fill-rule="evenodd"' }), { rot: 10 }) +
  S.rouage({ x: 256, y: 361, r: 11, dents: 8, h: 4 }) +
  (casse ? "" : S.metal(S.rond(283, 350, 11), { f: 3 }) + S.trace(S.rond(283, 350, 7.6), "#fffaf0") + S.trace("M283 343.5L285.4 350H280.6Z", "#d5344a") + S.trace("M283 356.5L285.4 350H280.6Z", "#3b355c"));

/** L'épée fine : garde en demi-engrenage, deux tuyaux de cuivre le long du talon, deux fioles rouges. */
const lame = () =>
  S.epee({
    x: 146, y: 380, rot: -15, l: 262, w: 7, base: 30, poignee: 26, pommeau: 7,
    garde:
      S.ligne("M-8 -40V-104Q-8 -112 0 -112M8 -40V-88Q8 -96 1 -96", P.cuivre, 4) +
      S.metal(`${S.dentsDeRouage(0, -30, 25, 7, 14)}${S.rond(0, -30, 13)}`, { f: 3, plus: 'fill-rule="evenodd" clip-path="' + S.def('<clipPath id="@"><path d="M-50 -80H50V-27H-50Z"/></clipPath>') + '"' }) +
      S.fiole({ x: -25, y: -36, r: 8, rot: -16, couleur: "#ff5a68" }) + S.fiole({ x: 25, y: -36, r: 8, rot: 16, couleur: "#ffb03c" }),
  });
