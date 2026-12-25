// Ysaline, l'éclaireuse : vingt ans, tout en regard. Capuche feuille à longue pointe, boucles noires courtes, plume,
// longue-vue de laiton, arc dans le dos. Elle ne sourit pas : elle écoute.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#b5764a";
const NOIR = "#2b2038";
const FEUILLE = "#6fa83f";
const TETE = { y: 214, e: 0.9 };

const DEHORS = [[-112, 78], [-128, 10], [-118, -66], [-86, -122], [-108, -156], [-150, -172, 1], [-92, -186], [-20, -166], [50, -142], [102, -92], [126, -12], [116, 74], [78, 120], [0, 132], [-76, 120]];
const DEDANS = [[-92, 40], [-99, -14], [-78, -72], [-30, -104], [26, -106], [76, -76], [98, -16], [92, 42], [62, 92], [0, 116], [-62, 92]];
// Frange de grosses vagues, d'un bloc, avec deux accroche-cœurs.
const FRANGE = [[-104, 60, 1], [-112, -20], [-80, -110], [0, -126], [84, -104], [114, -20], [104, 62, 1], [88, 40], [96, 14], [84, -8], [88, -34], [66, -36], [58, -56], [36, -46], [16, -64], [-4, -48], [-26, -62], [-44, -40], [-66, -48], [-72, -22], [-92, -14], [-86, 14], [-98, 34]];
const VAGUES = "M-60 -118Q-26 -92 -4 -52M0 -122Q30 -96 36 -50M40 -116Q74 -88 66 -40M-90 -92Q-60 -78 -44 -44M80 -96Q108 -60 86 -10M-100 -60Q-84 -40 -90 -12M-20 -120Q14 -100 16 -66";

export function eclaireuse({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const vert = c(elite ? "#5fa53a" : FEUILLE);
  const tete = { ...TETE, rot: wounded ? 4 : -3 };
  const cap = () => S.capuche({ ...tete, dehors: DEHORS, dedans: DEDANS, couleur: vert, lisere: elite ? "#f4c04e" : null, plis: [[-92, -118, -106, -60, -112, 20, 7], [-60, -150, -10, -140, 40, -124, 6], [96, -80, 112, -30, 106, 50, 6]] });
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#a9dd74" : "#c3e2a0", chaud: "#fffde8", terne: wounded ? 0.45 : 0, rouageFond: !elite })),
    S.calque("aura", () => (elite ? S.aureole({ y: 200, r: 152, accent: "#fff0a0" }) : "") + S.socle({ plateau: "#5d8f4a", r: 98 })),
    S.calque("cape", () => S.arcDeBois({ x: 98, y: 318, h: 124, s: 1, creux: 46, rot: -14, couleur: c("#a4633c") }) + cape(vert, wounded, elite) + cap().fond),
    S.calque("corps", () =>
      S.jambes({ ecart: 20, l: 14, couleur: c("#6d5a48"), bottes: c("#7a4f35"), revers: c("#e8d6a8") }) +
      S.bras({ points: [[218, 346], [186, 376], [208, 402]], r: 14, couleur: c("#f0e2c0"), peau }) +
      S.bras({ points: [[294, 346], [334, 376], [362, 358]], r: 14, couleur: c("#f0e2c0"), peau }) +
      S.torse({ l: 48, t: 38, haut: 326, bas: 414, couleur: c("#f0e2c0") })),
    S.calque("tenue", () => tunique(c, vert, elite)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#b98a2e", tour: 6, forme: S.VISAGES.coeur, oreilles: false,
        yeux: { w: 27, h: 30, y: 18, ecart: 43, femme: true, cils: 6.5, ouvertG: wounded ? 0.42 : 1, regard: wounded ? [0, 0] : [6, -1] },
        sourcils: { couleur: NOIR, e: 8, l: 42, y: -24, humeur: wounded ? 6 : -5 },
        nez: { t: 0.92, y: 48 },
        bouche: { sorte: wounded ? "serre" : "neutre", l: wounded ? 14 : 16, y: 77, levre: c("#a4503f") },
        ombreCheveux: "M-110 -120H110V60L86 40L84 -20L60 -44L36 -34L14 -52L-6 -36L-26 -50L-46 -28L-66 -34L-80 0L-90 40L-110 60Z",
        joues: wounded ? 0.15 : 0.32,
      })),
    S.calque("cheveux", () => S.chevelure({ ...tete, couleur: NOIR, masse: FRANGE, sillons: VAGUES, matiere: S.CHEVEUX_NOIRS, eclat: 0.4, f: 8 }) + cap().bord + S.plume(346, 128, { l: 86, rot: 42, couleur: "#fff6e0", pointe: c("#e8703c") }) + S.rivet(344, 132, 6)),
    S.calque("arme", () => longueVue(wounded) + S.poing({ x: 368, y: 352, t: 0.84, couleur: peau, rot: 40 })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -46, l: 92, noeud: -1 }) + S.pansement(306, 268, { rot: -16 })),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[74, 150, 12], [432, 212, 12], [120, 88, 9]])),
  ].filter(Boolean);
}

function cape(vert, dechiree, elite) {
  const pts = dechiree
    ? [[204, 334], [256, 324], [308, 334], [340, 380], [352, 420, 1], [330, 412, 1], [316, 440, 1], [280, 420, 1], [236, 440, 1], [202, 416, 1], [178, 438, 1], [162, 406, 1], [172, 372]]
    : [[204, 334], [256, 324], [308, 334], [344, 376], [366, 430], [330, 440], [290, 434], [236, 446], [190, 436], [150, 440], [166, 384]];
  return S.cape(pts, [[210, 344, 186, 390, 174, 436, 8], [304, 344, 326, 390, 340, 432, 8]], vert, { or: elite });
}

function tunique(c, vert, elite) {
  const cuir = c(P.cuir);
  const buste = S.courbe(S.symetrique([[256, 336], [286, 332], [300, 346], [296, 386], [310, 424], [282, 430], [256, 424]], 256));
  return (
    S.etoffe(buste, S.ombre(vert, 0.18), { ...R.tissu, f: 8 }) +
    S.ligne("M224 340L286 392", S.ombre(cuir, 0.15), 10) + S.ligne("M224 338L286 390", S.clair(cuir, 0.2), 6) +
    S.etoffe(S.cadre(216, 386, 80, 12, 5), cuir, { ...R.cuir, f: 3 }) + S.metal(S.cadre(247, 383, 18, 17, 4), { f: 3 }) +
    S.etoffe(S.courbe(S.symetrique([[256, 318], [294, 316], [318, 330], [314, 346], [284, 348], [256, 356]], 256)), S.clair(vert, 0.06), { ...R.tissu, f: 8 }) +
    S.metal(S.etoile(256, 342, elite ? 15 : 12, 8, 0.6), { f: 3 }) + S.rivet(256, 342, 4, "#8fd45f")
  );
}

/** Longue-vue à trois tirages. */
const longueVue = (fendue) =>
  S.place(368, 352,
    S.metal(S.cadre(-9, -58, 18, 84, 4), { axe: [0, 0, 1, 0.02], f: 3 }) +
    S.metal(S.cadre(-12.5, -96, 25, 46, 5), { couleur: P.cuivre, axe: [0, 0, 1, 0.02], f: 3 }) +
    S.metal(S.cadre(-17, -134, 34, 44, 6), { axe: [0, 0, 1, 0.02], f: 5 }) +
    S.metal(S.cadre(-20, -142, 40, 12, 5) + S.cadre(-15, -56, 30, 8, 3) + S.cadre(-11, 22, 22, 8, 3), { f: 3 }) +
    S.ovale(0, -141, 16, 5, S.droit([0, 0, 1, 1], "#ffffff", "#8fd8ee", "#4a78b8")) + (fendue ? S.ligne("M-6 -145L2 -140L-2 -137", "#3a2350", 1.6) : ""),
    { rot: 40 });
