// Faustine, l'apprentie mage : dix-neuf ans, le chignon qui fume, les sourcils roussis, des taches de rousseur et de
// suie, un tablier brûlé, un bâton de noisetier qui crache des étincelles. « Ce n'est pas ce que vous croyez. »
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#fbcdb0";
const CHATAIN = "#9c5a35";
const ROSE = "#ee7fbd";
const TETE = { y: 228, e: 0.92 };

// cheveux tirés vers le chignon, une houppe rebelle de chaque côté
const TIRES = [[-94, 44, 1], [-108, 4], [-114, -44], [-94, -92], [-52, -122], [0, -130], [52, -122], [94, -92], [114, -44], [108, 4], [94, 46, 1], [92, 6], [82, -34], [52, -62], [10, -72], [-20, -74], [-56, -60], [-84, -32], [-92, 6]];
const SILLONS = "M-86 -30Q-80 -92 -12 -128M-56 -58Q-50 -100 -6 -130M-18 -72Q-16 -104 0 -132M20 -72Q22 -104 4 -132M56 -58Q52 -100 8 -130M88 -30Q84 -92 14 -128";
const FOLLES = [
  [-96, -30, -120, 6, -102, 66, 17, 0.04], [-88, 4, -112, 40, -132, 52, 9, -0.05],
  [96, -30, 118, 10, 100, 68, 17, -0.08], [88, 6, 110, 44, 130, 58, 9, -0.1],
  [-26, -104, -58, -70, -40, -34, 13, 0.12], [22, -106, 44, -76, 26, -44, 10, 0.08],
];

export function apprentie({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.16) : PEAU;
  const brun = wounded ? S.terni(CHATAIN, 0.2) : CHATAIN;
  const tete = { ...TETE, rot: wounded ? -5 : elite ? 2 : 4 };
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#ff9ed8" : "#fdc3e4", chaud: "#fff9f2", terne: wounded ? 0.45 : 0, rouageFond: !elite })),
    S.calque("aura", () => (elite ? S.aureole({ y: 200, r: 148, accent: "#ffe3a8" }) : "") + S.socle({ plateau: "#d765a8", r: 100 })),
    S.calque("cape", () => fumee(c, wounded && elite) + chignon(tete, brun, elite)),
    S.calque("corps", () =>
      S.jambes({ ecart: 22, l: 15, couleur: c("#8a5b86"), bottes: c("#6d4436"), revers: c("#f5d9b0") }) +
      S.bras({ points: [[216, 352], [180, 384], [150, 380]], r: 15, couleur: c(ROSE), peau }) +
      S.bras({ points: [[296, 352], [340, 376], [366, 346]], r: 15, couleur: c(ROSE), peau }) +
      S.main({ x: 374, y: 324, t: 0.98, rot: 14, s: -1, couleur: peau }) +
      S.torse({ l: 50, t: 42, haut: 332, bas: 420, couleur: c(ROSE) })),
    S.calque("tenue", () => tablier(c, elite)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#3f8f9c", tour: -4, oreilles: { x: 96, y: 18 },
        yeux: { w: 28, h: 30, y: 20, ecart: 44, femme: true, cils: 5.5, ouvertG: 1, ouvertD: wounded ? 0.4 : 1, rire: 0.2, regard: wounded ? [0, 0] : [-7, -3] },
        sourcils: null,
        nez: { t: 0.82, y: 48 },
        bouche: { sorte: wounded ? "serre" : "franc", l: wounded ? 15 : 21, y: 74 },
        ombreCheveux: "M-110 -120H110V-20C84 -30 60 -52 10 -58C-30 -60 -70 -40 -110 -14Z",
        dessous: S.rousseur([[-72, 46], [-62, 54, 2], [-52, 44, 2.2], [-60, 38, 1.8], [-44, 53, 1.8], [-80, 56, 1.8], [-16, 44, 1.8]], peau, -4) + S.trace(S.courbe([[52, 60], [70, 54], [88, 62], [80, 74], [62, 76]]), "#5a4a5e", `opacity=".5" filter="${S.flou(2.2)}"`) + S.ligne("M58 60L78 72", "#5a4a5e", 5, `opacity=".35" filter="${S.flou(1.4)}"`),
        dessus: sourcilsRoussis(brun, wounded),
        joues: wounded ? 0.25 : 0.6,
      })),
    S.calque("cheveux", () =>
      S.chevelure({ ...tete, couleur: brun, masse: TIRES, sillons: SILLONS }) +
      S.cheveux({ ...tete, couleur: brun, meches: FOLLES })),
    S.calque("accessoire", () => S.lunettes({ ...tete, y0: wounded ? -92 : -82, ecart: 36, r: 31, verre: elite ? "#ffd05a" : "#7fd6e8" })),
    S.calque("arme", () => baton(c, wounded, elite) + S.poing({ x: 142, y: 382, t: 0.86, couleur: peau, s: 1, rot: -8 })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -54, noeud: 1 }) + S.pansement(196, 274, { rot: 18 })),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[430, 190, 13], [82, 306, 10], [404, 100, 10]])),
  ].filter(Boolean);
}

/** Des sourcils à moitié partis en fumée : une touffe, un trou, une touffe. */
function sourcilsRoussis(brun, blesse) {
  const b = S.ombre(brun, 0.25);
  const h = blesse ? -14 : -26;
  const t = (l) => S.relief(S.trace(l.map(S.meche).join(""), b), { ...R.cheveux, f: 1.5, fc: 0 });
  return t([[-28, h + 2, -42, h - 6, -56, h - 3, 5], [-60, h - 2, -68, h, -74, h + 7, 4]]) + t([[18, h - 4, 32, h - 15, 46, h - 12, 5.4], [54, h - 10, 60, h - 9, 65, h - 2, 3.6]]) + S.trace(S.rond(-59, h - 9, 1.8) + S.rond(51, h - 18, 1.8), "#ff8a3a");
}

/** Le chignon, piqué d'un tournevis, bout roussi et braises. */
const chignon = (tete, brun, elite) =>
  S.place(256, tete.y,
    S.relief(S.ligne("M-54 -186L50 -130", "#e4a63f", 8), { ...R.metal, f: 3 }) + S.etoffe(S.cadre(-14, -8, 28, 16, 6), "#d8465a", { ...R.cuir, f: 3 }).replace("<path", `<path transform="translate(-60 -189) rotate(28)"`) +
    [[-34, -160, -58, -176, -76, -170, 8], [30, -178, 52, -200, 48, -218, 8], [-10, -190, -18, -212, -36, -218, 8]].map((m) => S.relief(S.trace(S.meche(m), S.ombre(brun, 0.3)), { ...R.cheveux, f: 1.5 })).join("") +
    S.chevelure({ x: 0, y: 0, couleur: brun, f: 12, masse: [[-40, -136], [-52, -160], [-36, -188], [0, -200], [36, -190], [52, -162], [40, -136], [0, -122]], sillons: "M-40 -146Q-16 -190 30 -186M-28 -134Q4 -170 46 -164M-46 -164Q-30 -188 2 -194M-10 -128Q16 -150 46 -146" }) +
    S.relief(S.ligne("M-32 -131Q0 -120 32 -131", elite ? "#f4bd4a" : "#e05a9c", 9), { ...R.tissu, f: 3 }) +
    S.trace(S.rond(-34, -216, 2.6) + S.rond(48, -214, 2.6) + S.rond(-74, -170, 2.4), "#ff9a3a"),
    { e: tete.e, rot: tete.rot });

/** Fumée du chignon : un ruban gris-lilas et deux ronds. */
const fumee = (c, maigre) =>
  S.vapeur([[270, 70], [312, 64], [342, 42], [326, 16]], 8, 20, c("#bda9d2"), 0.92) + (maigre ? "" : S.vapeur([[244, 66], [214, 56], [196, 38], [206, 18]], 6, 14, c("#bda9d2"), 0.92));

/** Tablier de cuir, trois trous de brûlure au bord encore rouge. */
function tablier(c, elite) {
  const cuir = c("#8d5f46");
  const d = S.courbe([[226, 350, 1], [286, 350, 1], [290, 374], [306, 392], [312, 426], [290, 434, 1], [278, 426, 1], [262, 438, 1], [226, 432], [200, 426], [206, 392], [222, 374]]);
  // un trou : contour mou et inégal, liseré de braise
  const trou = (x, y, r, k) => {
    const d = (q) => S.courbe([0, 1, 2, 3, 4, 5, 6].map((i) => [x + Math.cos(i * 0.9 + k) * r * q * (0.8 + ((i * k) % 3) * 0.16), y + Math.sin(i * 0.9 + k) * r * q * (0.8 + ((i * k) % 3) * 0.16)]), { fin: true });
    return S.trace(d(1.1), "#3c1c28", 'stroke="#d9682e" stroke-width="1.8"');
  };
  return (
    S.ligne("M226 350L210 336M286 350L302 336", S.ombre(cuir, 0.2), 8) +
    S.etoffe(d, cuir, { ...R.cuir, f: 9 }) +
    S.dans(d, S.trace(S.courbe([[270, 440], [276, 404], [300, 396], [320, 420], [312, 446]]), "#3a2030", `opacity=".5" filter="${S.flou(5)}"`)) +
    trou(286, 416, 11, 6) + trou(228, 412, 6, 5) + trou(270, 366, 5, 5) +
    S.etoffe(S.cadre(204, 386, 104, 12, 5), c(P.cuirSombre), { ...R.cuir, f: 3 }) +
    S.metal(S.cadre(246, 383, 20, 18, 5) + S.cadre(251, 388, 10, 8, 2), { plus: 'fill-rule="evenodd"', f: 3 }) +
    S.fiole({ x: 222, y: 404, r: 9, rot: -8, couleur: "#9affc8" }) +
    S.etoffe(S.courbe(S.symetrique([[256, 326], [282, 322], [298, 334], [284, 348], [256, 344]], 256)), c("#fff3e2"), { ...R.tissu, f: 5 }) +
    S.metal(S.etoile(256, 344, elite ? 13 : 9, 5, 0.5), { f: 3 })
  );
}

/** Bâton de noisetier, fourche tordue ; le bout grésille. */
function baton(c, casse, elite) {
  const bois = c("#b07a48");
  const ecorce = S.boudin([[0, 66], [-3, 0], [3, -70], [-4, -132]], 6.5, 6, 7) + S.boudin([[-3, -124], [-20, -146], [-14, -172]], 5.5, 3) + S.boudin([[-3, -124], [16, -142], [16, -168]], 5.5, 3) + S.boudin([[2, -60], [16, -72], [18, -84]], 4, 2.4);
  return S.place(142, 382,
    S.relief(S.trace(ecorce, S.droit([0, 0, 1, 0.1], S.clair(bois, 0.35), bois, S.ombre(bois, 0.3))), { ...R.cuir, f: 3 }) +
    S.relief(S.trace(S.courbe([[18, -84, 1], [30, -96], [44, -94, 1], [34, -82]]), c("#8fc65a")), { ...R.petit, f: 1.5 }) +
    S.relief(S.ligne("M-10 -116L4 -110M-9 -108L5 -102", P.cuivre, 5), { ...R.metal, f: 1.5 }) +
    (casse ? "" : S.ovale(0, -176, 52, 52, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffffff", 1], [0.25, "#fff0a0", 0.9], [0.6, "#ffa63a", 0.4], [1, "#ff7ac0", 0]))) +
    S.trace(S.etoile(0, -176, elite ? 30 : 25, 8, 0.32, 0.2), "#fff6c0") + S.trace(S.etoile(0, -176, 14, 8, 0.5), "#ffb52e") +
    S.etincelles([[-34, -198, 9], [28, -214, 8], [38, -178, 6], [-28, -226, 6]], "#ffd34a"),
    { rot: -8 });
}
