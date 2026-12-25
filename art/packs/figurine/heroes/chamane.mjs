// La Chamane : rousse, sauvage et mécano. Tresses à perles, peintures claires, drapés plissés, gant de cuivre
// d'où sort l'éclair, long fil jusqu'à la ceinture, petit totem de bois.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = P.peauHalee;
const ROUX = "#e8622a";
const DRAP = "#2fa79c";
const TETE = { y: 212, e: 0.98 };

const CALOTTE = [[-104, 34], [-121, -26], [-102, -92], [-54, -130], [0, -138], [54, -130], [102, -92], [121, -26], [104, 34], [95, 8], [90, -34], [58, -66], [0, -86], [-58, -66], [-90, -34], [-95, 8]];
const MECHES = [
  // crinière : de grandes mèches qui suivent le crâne et rebiquent au bout
  [-34, -108, -106, -84, -134, 14, 30, -0.16],
  [44, -108, 106, -84, 134, 18, 30, -0.2],
  [0, -114, -74, -132, -146, -72, 25, -0.04],
  [14, -114, 80, -132, 146, -66, 25, -0.1],
  [14, -122, 10, -160, 58, -170, 15, 0.04],
  [2, -122, -20, -154, -58, -152, 14, 0.02],
  // joues
  [-96, -46, -122, 6, -92, 60, 15, -0.08],
  [96, -46, 122, 6, 92, 60, 15, -0.14],
  // frange, raie au milieu
  [28, -122, 80, -92, 96, -8, 28, 0],
  [2, -124, -62, -96, -92, -6, 30, 0.08],
  [22, -120, 54, -84, 60, -30, 21, 0.05],
  [8, -122, -16, -86, -40, -20, 25, 0.12],
];
const OMBRE_FRANGE = "M-110 -120H110V-6C96 -4 88 -30 70 -22C58 -40 42 -26 26 -34C10 -60 -10 -30 -30 -20C-46 -34 -60 -14 -74 -12C-88 -14 -96 0 -110 6Z";

export function chamane({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.3) : couleur);
  const peau = c(PEAU);
  const roux = wounded ? S.terni(ROUX, 0.18) : ROUX;
  const tete = { ...TETE, rot: wounded ? -4 : elite ? 2 : 0 };
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#ffc65e" : "#ffe193", chaud: "#fffdf2", terne: wounded ? 0.45 : 0, rouageFond: !elite })),
    S.calque("aura", () => (elite ? S.aureole({ metal: "#e07a3c", accent: "#fff0b4", r: 154 }) : "") + S.socle({ plateau: "#f0a63c" })),
    S.calque("cape", () => traine(c, wounded, elite)),
    S.calque("corps", () =>
      S.jambes({ ecart: 21, l: 14, couleur: peau, bottes: c(P.cuir), revers: c("#f2dcb4") }) +
      S.bras({ points: [[216, 344], [186, 380], [150, 382]], r: 13, peau, nu: true }) +
      S.bras({ points: [[296, 344], [340, 384], [372, 362]], r: 13, peau, nu: true }) +
      S.relief(S.trace(S.cadre(240, 306, 32, 42, 10), peau), { ...R.peau, f: 8 }) + S.dans(S.cadre(240, 306, 32, 42, 10), S.occlusion("M230 300H282V332Q256 342 230 332Z", { s: 5, force: 0.6, couleur: "#7a2a3a" }))),
    S.calque("tenue", () => drape(c, elite)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#a5622c", tour: 4, machoire: -1,
        yeux: { w: 27, h: 30, y: 19, ecart: 43, femme: true, cils: 6.5, rire: wounded ? 0.1 : 0.35, ouvertG: wounded ? 0.42 : 1 },
        sourcils: { couleur: S.ombre(roux, 0.3), e: 7, l: 42, y: -23, humeur: wounded ? 6 : elite ? -4 : -2 },
        nez: { t: 0.8, y: 49 },
        bouche: { sorte: wounded ? "serre" : "coin", l: wounded ? 15 : 17, y: 76, levre: c("#cf6350") },
        ombreCheveux: OMBRE_FRANGE,
        dessous: peintures(c),
        joues: wounded ? 0.2 : 0.45,
      })),
    S.calque("cheveux", () =>
      S.plume(352, 118, { l: 74, rot: 40, pointe: c("#2fa79c") }) + (wounded ? "" : S.plume(362, 138, { l: 62, rot: 64, pointe: "#ffcf3a" })) +
      S.cheveux({ ...tete, couleur: roux, masse: S.courbe(CALOTTE), meches: MECHES }) +
      S.tresse([[166, 262], [160, 316], [184, 372]], { couleur: roux, r: 17 }) +
      S.tresse([[346, 262], [352, 316], [328, 372]], { couleur: roux, r: 17 }) +
      (wounded ? "" : elite ? diademe(tete) : S.ovale(347, 148, 20, 19, "#5c1f3a", `opacity=".55" filter="${S.flou(3)}"`) + S.rouage({ x: 344, y: 143, r: 17, dents: 9, couleur: "#f2c25a" }))),
    S.calque("accessoire", () =>
      S.cable("M378 366C396 420 352 446 326 430C304 416 312 398 296 396", P.cuivre, 5) +
      S.gantelet({ x: 380, y: 344, rot: 20, s: -1 }) +
      S.eclair({ x: 404, y: 240, t: 0.95, rot: 12, couleur: "#ffc81e" })),
    S.calque("arme", () => totem(c, wounded) + S.poing({ x: 146, y: 384, t: 0.86, couleur: peau, s: 1, rot: -5 })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -50, noeud: 1 }) + S.pansement(206, 274, { rot: 20 })),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[92, 150, 13], [430, 168, 13], [116, 96, 9], [320, 46, 9]])),
  ].filter(Boolean);
}

/** Diadème de laiton à pierre d'éclair (élite). */
const diademe = ({ x = 256, y, e, rot }) =>
  S.place(x, y, S.relief(S.ligne("M-93 -22Q-50 -50 0 -52Q50 -50 93 -22", "#f4bd4a", 7), { ...R.metal, f: 3 }) + S.metal("M-15 -56L0 -74L15 -56L0 -34Z", { f: 3 }) + S.trace("M-8 -56L0 -66L8 -56L0 -43Z", "#ffe45c"), { e, rot });

/** Deux traits clairs sur chaque pommette, un semis de points sur le front. */
const peintures = (c) =>
  S.ligne("M-88 44L-62 54M-82 58L-60 65M92 44L66 54M86 58L64 65", c("#fff6d6"), 6) + S.trace(S.rond(4, -42, 4) + S.rond(4, -28, 3), c("#fff6d6"));

/** Pan de drap clair qui flotte derrière elle. */
function traine(c, dechire, elite) {
  const lin = c("#f7e2b8");
  const d = S.courbe(dechire
    ? [[210, 332], [256, 322], [302, 332], [338, 380], [362, 424, 1], [336, 416, 1], [322, 442, 1], [296, 424, 1], [230, 440, 1], [206, 418, 1], [180, 444, 1], [168, 412, 1], [138, 430, 1], [160, 372]]
    : [[210, 332], [256, 322], [302, 332], [344, 376], [380, 432], [350, 438], [318, 430], [286, 444], [236, 438], [196, 446], [160, 434], [122, 444], [144, 396], [170, 356]]);
  return S.relief(S.trace(d, S.droit([0, 0, 0.3, 1], S.ombre(lin, 0.25), lin)) + S.dans(d, S.ligne(d, elite ? "#f0b545" : c("#e2604a"), 13)), { ...R.tissu, f: 8, o: "#8a5a3a" }) +
    S.dans(d, S.trace([[204, 340, 170, 390, 146, 446, 8], [222, 344, 206, 400, 196, 446, 7], [304, 340, 330, 390, 346, 440, 8]].map(S.meche).join(""), "#a06a3c", `opacity=".4" filter="${S.flou(4, 0.1)}"`));
}

/** Tunique drapée à plis, écharpe sur une épaule, ceinture d'atelier. */
function drape(c, elite) {
  const [drap, lin, cuir] = [c(DRAP), c("#fdf3d8"), c(P.cuir)];
  const buste = S.courbe([[214, 336, 1], [236, 344], [256, 346], [276, 344], [298, 336, 1], [302, 362], [294, 396], [256, 402], [218, 396], [210, 362]]);
  const echarpe = S.courbe([[204, 336], [226, 326], [252, 342], [296, 372], [306, 392], [288, 398], [252, 384], [210, 354]]);
  return (
    S.jupe({ y0: 388, y1: 428, l0: 40, l1: 62, couleur: drap, ourlet: c("#ffd24a") }) +
    S.etoffe(buste, drap, { ...R.tissu, f: 8 }) +
    S.trace(echarpe, "#1d3a5e", `opacity=".4" filter="${S.flou(3)}" transform="translate(2 6)"`) +
    S.etoffe(echarpe, lin, { ...R.tissu, f: 8, o: "#9a6a5a" }) +
    S.dans(echarpe, S.ligne("M206 344C236 346 262 374 300 388M216 332C246 342 270 362 304 380", "#c99a6a", 3, `opacity=".6" filter="${S.flou(1.4)}"`)) +
    S.etoffe(S.cadre(212, 386, 88, 14, 6), cuir, { ...R.cuir, f: 5 }) +
    S.rouage({ x: 256, y: 393, r: 12, dents: 9 }) +
    S.etoffe(S.cadre(214, 394, 22, 24, 7), S.ombre(cuir, 0.1), { ...R.cuir, f: 5 }) + S.rivet(225, 402, 3) +
    [[222, 352, "#ffd24a"], [234, 360, "#e8622a"], [247, 365, "#ffd24a"], [261, 365, "#e8622a"], [274, 360, "#ffd24a"]].map(([x, y, t]) => S.rivet(x, y - 16, elite ? 6 : 5, c(t))).join("")
  );
}

/** Petit totem : une chouette de bois aux yeux de laiton, sur un bâton. */
function totem(c, nu) {
  const bois = c(P.bois);
  const corps = S.courbe([[-24, -178, 1], [-12, -170], [0, -168], [12, -170], [24, -178, 1], [27, -150], [25, -122], [0, -114], [-25, -122], [-27, -150]]);
  return S.place(146, 384,
    S.relief(S.trace(S.cadre(-5.5, -124, 11, 186, 5), S.droit([0, 0, 1, 0], S.clair(bois, 0.3), bois, S.ombre(bois, 0.35))), { ...R.cuir, f: 3 }) +
    (nu ? "" : S.plume(-7, -104, { l: 40, rot: 194, pointe: "#2fa79c" })) +
    S.etoffe(corps, bois, { ...R.cuir, f: 8 }) +
    S.etoffe(S.cadre(-14, -112, 28, 9, 4), c("#e0585f"), { ...R.cuir, f: 8 }) +
    [-1, 1].map((s) => S.metal(S.rond(s * 11.5, -148, 11), { f: 3 }) + S.trace(S.rond(s * 11.5, -148, 7.6), "#fffbe8") + S.trace(S.rond(s * 11.5 + 1, -147, 4.4), "#2a1840") + S.ovale(s * 11.5 - 1, -149.5, 1.7, 1.7, "#ffffff")).join("") +
    S.metal("M-5 -142H5L0 -131Z", { couleur: P.cuivre, f: 3 }) +
    S.ligne("M-15 -126Q0 -119 15 -126", S.ombre(bois, 0.45), 2.6),
    { rot: -5 });
}
