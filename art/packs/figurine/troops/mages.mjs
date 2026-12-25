// Les apprentis mages : des robes trop longues, des chapeaux trop grands, deux bâtons étoilés qui brillent trop fort.
// Le plus petit a mis la robe de son frère ; on ne lui voit plus les mains.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const AZUR = "#4a6fd4";
const OR = "#ffd257";

export const mages = () => [
  S.calque("fond", () => S.medaillon({ email: "#d987c4", teinte: "#c9c0f4" })),
  S.calque("aura", () => S.socle({ y: 440, r: 164, plat: 0.17, dents: 20, plateau: "#5b56b8" }) + banniere()),
  S.calque("corps", () =>
    S.reduit(robe(AZUR) + lunettee(), 150, 246, 0.58, -4) + S.reduit(robe("#3f9fb8") + reveur(), 364, 246, 0.58, 4) +
    baton(88, 340, -4) + baton(426, 340, 4) +
    S.reduit(robe("#7a4fc4", true), 256, 292, 0.64) + S.reduit(petit(), 256, 288, 0.64)),
];

function banniere() {
  const d = [[184, 40, 1], [256, 50], [328, 40, 1], [324, 104], [330, 172, 1], [256, 146, 1], [182, 172, 1], [188, 104]];
  return (
    S.place(256, 300, S.hampe(276, 60, 12)) +
    S.drapeau(d, AZUR, { plis: [[210, 40, 204, 100, 210, 170, 9], [302, 40, 308, 100, 302, 170, 9]], bande: S.ligne("M182 158L256 132L330 158", OR, 8), motif: S.trace(S.etoile(256, 90, 30, 5, 0.46), OR) }) +
    S.metal(S.cadre(176, 32, 160, 11, 5), { f: 3 }) + S.metal(S.rond(256, 22, 10), { f: 3 })
  );
}

/** Robe en cloche, plis au sol, étoiles d'or ; `manches` : bras croisés dans des manches trop longues. */
function robe(couleur, manches = false) {
  const d = S.courbe([[204, 324], [256, 310], [308, 324], [340, 380], [370, 456], [396, 504], [330, 520], [256, 510], [182, 520], [116, 504], [142, 456], [172, 380]]);
  // la manche pend bien plus bas que la main, bout ourlé d'or
  const manche = (s) => {
    const m = S.courbe([[256 + s * 40, 330], [256 + s * 74, 352], [256 + s * 98, 420], [256 + s * 104, 470, 1], [256 + s * 58, 478, 1], [256 + s * 50, 420], [256 + s * 34, 372]]);
    return S.etoffe(m, S.clair(couleur, 0.1), { ...R.tissu, f: 8 }) + S.dans(m, S.ligne(`M${256 + s * 108} 468L${256 + s * 54} 477`, OR, 13));
  };
  return (
    S.etoffe(d, couleur, { ...R.tissu, f: 12 }) +
    S.dans(d, S.trace([[214, 350, 196, 420, 180, 500, 9], [298, 350, 316, 420, 332, 500, 9], [256, 400, 252, 440, 258, 500, 7]].map(S.meche).join(""), S.ombre(couleur, 0.55), `opacity=".45" filter="${S.flou(5, 0.2)}"`) + S.trace(S.etoile(196, 430, 11) + S.etoile(318, 436, 11) + S.etoile(228, 462, 8) + S.etoile(286, 400, 8), OR) + S.ligne(d, OR, 9)) +
    (manches ? manche(1) + manche(-1)  : "")
  );
}

/** Chapeau pointu à bord mou. pli = côté où tombe la pointe. */
function chapeau(couleur, { pli = 1, y0 = -34, e = 1, rot = 0 } = {}) {
  const X = (v) => v * pli;
  const pts = [[-92, y0 - 6, 1], [-74, y0 - 60], [-40, y0 - 108], [6, y0 - 150], [70, y0 - 156], [104, y0 - 118, 1], [66, y0 - 116], [70, y0 - 70], [92, y0 - 6, 1], [0, y0 + 10]];
  const cone = S.courbe(pli > 0 ? pts : pts.map(([x, y, k]) => (k ? [X(x), y, k] : [X(x), y])));
  const bord = S.courbe([[-142, y0 + 14], [-100, y0 - 16], [0, y0 - 26], [100, y0 - 16], [142, y0 + 14], [100, y0 + 18], [0, y0 + 4], [-100, y0 + 18]]);
  return S.place(256, 214,
    S.trace(bord, "#4a1c33", `opacity=".45" filter="${S.flou(5)}" transform="translate(0 12)"`) +
    S.etoffe(cone, couleur, { ...R.tissu, f: 12 }) + S.dans(cone, S.ligne(`M-110 ${y0 - 26}Q0 ${y0 - 46} 110 ${y0 - 26}`, OR, 15) + S.trace(S.etoile(X(-14), y0 - 88, 16) + S.etoile(X(34), y0 - 122, 10), OR)) +
    S.etoffe(bord, S.clair(couleur, 0.1), { ...R.tissu, f: 8 }),
    { e, rot });
}

function lunettee() {
  const peau = "#7d4c33";
  const rond = (s) => S.metal(S.rond(s * 44 + 6, 22, 35) + S.rond(s * 44 + 6, 22, 28), { f: 3, plus: 'fill-rule="evenodd"' });
  return (
    S.nuage([[166, 190, 34], [150, 228, 30], [158, 266, 26], [346, 190, 34], [362, 228, 30], [354, 266, 26]], "#3a2740", { haut: "#7a5a88", f: 8, reglage: { l: "#c9a8e0", fl: 0.4, fc: 0 } }) +
    S.tete({
      peau, iris: "#6b3a1e", tour: 6, oreilles: false,
      yeux: { w: 24, h: 25, y: 22, ecart: 44, femme: true, cils: 5 },
      sourcils: { couleur: "#2a1a26", e: 7, l: 40, y: -20, humeur: 3 },
      nez: { t: 0.95, y: 52 }, bouche: { sorte: "franc", l: 20, y: 76 }, joues: 0.3,
      dessus: rond(-1) + rond(1) + S.ligne("M-2 18Q6 12 14 18", P.laiton, 5),
    }) + chapeau(AZUR, { pli: -1 })
  );
}

function reveur() {
  const peau = "#fbd3b6";
  return (
    S.tete({
      peau, iris: "#4f9fc0", tour: -6, forme: S.VISAGES.coeur, oreilles: { x: 94 },
      yeux: { w: 27, h: 29, y: 20, ecart: 43, regard: [2, -7], cils: 5 },
      sourcils: { couleur: "#c9a04a", e: 7, l: 40, y: -22, humeur: 5 },
      nez: { t: 0.8, y: 48 }, bouche: { sorte: "neutre", l: 14, y: 76 }, joues: 0.6,
    }) +
    S.cheveux({ couleur: "#f0c65a", meches: [[-70, -50, -112, -10, -98, 60, 20, 0], [70, -50, 112, -10, 98, 60, 20, -0.08], [10, -84, -40, -70, -62, -24, 18, 0.06], [0, -84, 46, -70, 64, -26, 18, 0]] }) +
    chapeau("#3f9fb8", { pli: 1 })
  );
}

/** Le petit : le chapeau lui mange le front. */
function petit() {
  const peau = "#e3a273";
  return (
    S.tete({
      peau, iris: "#7a4fc4", oreilles: { x: 97, y: 24 },
      yeux: { w: 29, h: 31, y: 26, ecart: 44, cils: 5, rire: 0.15 },
      sourcils: null, nez: { t: 0.78, y: 54 }, bouche: { sorte: "franc", l: 17, y: 80 }, joues: 0.65,
    }) +
    S.cheveux({ couleur: "#8a4a2c", meches: [[-80, -20, -110, 10, -100, 54, 15, 0], [80, -20, 110, 10, 100, 54, 15, -0.08], [-10, -40, -30, -22, -36, 0, 11, 0.05], [12, -40, 26, -24, 24, -4, 11, 0]] }) +
    chapeau("#7a4fc4", { pli: 1, y0: -22, e: 1.06 })
  );
}

/** Bâton à grosse étoile de laiton qui éclaire. */
const baton = (x, y, rot, bois = "#8a5a3c") =>
  S.place(x, y,
    S.hampe(150, 96, 11, bois) +
    S.ovale(0, -176, 62, 62, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffffff", 0.95], [0.4, "#fff0a0", 0.6], [1, "#ffd257", 0])) +
    S.relief(S.trace(S.etoile(0, -176, 38, 5, 0.5), S.radial({}, "#fffbe0", OR, "#f09a2e"), `stroke="${OR}" stroke-width="5"`), { ...R.metal, f: 5 }) +
    S.metal(S.cadre(-9, -146, 18, 12, 4), { f: 3 }),
    { rot }) +
  S.poing({ x, y, t: 0.68, couleur: "#e9c09a", rot, s: x < 256 ? 1 : -1 });
