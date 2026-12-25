// Pierre, le jeune charpentier. Un seul homme (visage, barbe, carrure), quatre tenues qui se distinguent par la
// couleur du studio, la silhouette de la cape et l'objet tenu : bleu pluie, abricot de forge, lavande d'orage, menthe.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = P.peauClaire;
const BRUN = "#8a5232";
const IRIS = "#3fae62";
const CAPE = "#6b92c0";
const TETE = { y: 207, e: 1.01 };

const FONDS = { base: "#a4cdf2", marteau: "#f6c69c", tempete: "#c0b4f4", batisseur: "#a9dfcb" };
const PLATEAUX = { base: "#6fa9dc", marteau: "#d9825a", tempete: "#8f7fe0", batisseur: "#5fb89c" };

/** Mèches poussées vers la gauche par le vent : [racine, passage, pointe, largeur, teinte]. */
const MECHES = [
  // arrière, côté du vent
  [74, -70, 118, -86, 140, -76, 20, -0.16],
  [84, -40, 124, -40, 138, -18, 19, -0.2],
  [92, -14, 116, 6, 112, 38, 16, -0.24],
  [-94, -26, -118, -4, -132, 26, 18, -0.2],
  // couronne : grosses pointes couchées
  [66, -84, 84, -128, 72, -158, 27, -0.08],
  [40, -84, 38, -136, 8, -168, 32, 0],
  [0, -80, -34, -132, -74, -152, 34, 0.02],
  [-36, -66, -96, -104, -132, -104, 33, 0],
  [-76, -52, -122, -56, -152, -34, 27, -0.05],
  // frange balayée
  [88, -80, 96, -40, 92, 4, 17, -0.1],
  [66, -108, 86, -62, 62, -22, 22, 0.02],
  [44, -116, 42, -66, 8, -24, 26, 0.06],
  [18, -120, -20, -74, -54, -20, 30, 0.1],
  [-14, -118, -78, -74, -112, 0, 30, 0.06],
];
/** Cheveux dressés par la foudre, avec des mèches blanches. */
const MECHES_TEMPETE = [
  [74, -60, 124, -78, 152, -108, 21, -0.14],
  [86, -26, 126, -28, 150, -44, 18, -0.2],
  [-88, -26, -128, -30, -152, -48, 18, -0.2],
  [-74, -60, -124, -82, -150, -114, 22, -0.1],
  [60, -84, 104, -124, 112, -162, 27, -0.04],
  [-56, -84, -100, -128, -106, -168, 28, 0],
  [30, -90, 58, -146, 48, -186, 31, 0.03],
  [-26, -90, -54, -150, -40, -190, 31, 0.05],
  [2, -92, 8, -154, -4, -198, 28, "#eef3ff"],
  // frange relevée, deux mèches retombent
  [84, -84, 98, -44, 94, 0, 16, -0.12],
  [-84, -84, -100, -44, -96, 4, 17, -0.06],
  [46, -112, 76, -74, 66, -30, 20, 0.02],
  [-24, -118, -66, -82, -74, -26, 24, "#eef3ff"],
  [16, -120, 6, -80, -28, -40, 20, 0.06],
];
const CALOTTE = [[-102, 4], [-112, -44], [-88, -98], [-40, -126], [14, -130], [66, -114], [102, -72], [110, -20], [102, 8], [92, -8], [86, -46], [44, -74], [-20, -76], [-70, -56], [-92, -8]];
const OMBRE_FRANGE = "M-110 -120H110V-16C96 -10 88 -30 78 -12C66 -30 52 -8 38 -8C22 -34 4 -12 -14 -10C-30 -30 -48 -14 -64 -8C-80 -20 -92 -6 -110 6Z";

export function pierre({ skin = "base", wounded = false, elite = false } = {}) {
  /** Couleur d'étoffe selon l'état : un peu éteinte s'il est blessé, plus riche s'il est aguerri. */
  const c = (couleur) => (wounded ? S.terni(couleur, 0.3) : elite ? S.melange(couleur, "#2f63d8", 0.08) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.16) : PEAU;
  const o = { c, peau, wounded, elite, force: skin === "marteau" };
  const T = { base: tenueDeBase, marteau: tenueMarteau, tempete: tenueTempete, batisseur: tenueBatisseur }[skin](o);
  const tete = { ...TETE, rot: wounded ? 4 : elite ? -2 : 0 };
  const brun = wounded ? S.terni(BRUN, 0.15) : BRUN;
  return [
    S.calque("fond", () => S.studio({ teinte: FONDS[skin], terne: wounded ? 0.45 : 0, rouageFond: !elite }) + (elite ? "" : T.fond?.() ?? "")),
    S.calque("aura", () => (elite ? S.aureole() : "") + S.socle({ plateau: PLATEAUX[skin] })),
    S.calque("cape", T.cape),
    S.calque("corps", T.corps),
    S.calque("tenue", T.tenue),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: IRIS, tour: -4, machoire: 0.6,
        yeux: { ouvertG: 0.94, ouvertD: wounded ? 0.42 : 0.94, rire: wounded ? 0.2 : 0.55, ...T.yeux },
        sourcils: { couleur: S.ombre(brun, 0.16), e: 10, l: 46, humeur: wounded ? 6 : elite ? -5 : -2 },
        bouche: { sorte: wounded ? "serre" : "franc", l: 19, y: 76, ...(wounded ? {} : T.bouche) },
        ombreCheveux: OMBRE_FRANGE,
        dessous: S.barbe({ couleur: brun, tour: -4 }),
        joues: wounded ? 0.25 : 0.5,
      })),
    S.calque("cheveux", () => S.cheveux({ ...tete, couleur: brun, masse: S.courbe(CALOTTE), meches: T.meches ?? MECHES })),
    T.accessoire && S.calque("accessoire", T.accessoire),
    S.calque("arme", T.arme),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -55 }) + S.pansement(318, 268)),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[92, 176, 15], [420, 98, 12], [398, 330, 10]])),
  ].filter(Boolean);
}

// ---------------------------------------------------------------------------------------------------
// Pièces communes
// ---------------------------------------------------------------------------------------------------

const { cape, CAPE_ENTIERE, CAPE_DECHIREE, PLIS_CAPE: PLIS } = S;

/** Fermoir de cape : la goutte de pluie sertie de laiton. */
const fermoir = (y = 354, t = 1) => S.place(256, y + 1, S.metal(S.rond(0, 0, 15), { f: 3 }) + S.trace(S.rond(0, 0, 11), S.ombre("#4a7fb8", 0.25)) + S.goutte(0, 0, 7.6), { e: t });
/** Fil à plomb de laiton, pendu à la ceinture. */
const filAPlomb = (x, y, h = 20) => S.ligne(`M${x} ${y}v${h}`, "#fff1cf", 1.8) + S.metal(`M${x - 4} ${y + h}h8l3.5 7l-7.5 16l-7.5 -16z`, { f: 3 }) + S.rivet(x, y, 3.4);

const GAUCHE = [[204, 344], [168, 378], [196, 404]]; // poing sur la hanche
const DROIT = [[308, 344], [343, 380], [374, 386]]; // tient l'arme

function corpsDeBase({ c, peau }, { l = 62, r = 19, couleur = P.lin, jambes = "#59678c", gauche = GAUCHE } = {}) {
  return () =>
    S.jambes({ couleur: c(jambes) }) +
    S.bras({ points: gauche, r, couleur: c(couleur), peau }) +
    S.bras({ points: DROIT, r, couleur: c(couleur), peau }) +
    S.torse({ couleur: c(couleur), l });
}

function tablier({ c }) {
  const cuir = c(P.cuir);
  const d = S.courbe([[226, 346, 1], [286, 346, 1], [292, 374], [308, 392], [312, 424], [296, 429], [256, 431], [216, 429], [200, 424], [204, 392], [220, 374]]);
  return (
    S.ligne("M226 344L206 330M286 344L306 330", S.ombre(cuir, 0.2), 9) +
    S.etoffe(d, cuir, { ...R.cuir, f: 9 }) +
    S.couture("M232 352H280M208 420Q256 428 304 420", S.clair(cuir, 0.55)) +
    S.etoffe(S.cadre(202, 388, 108, 13, 5), c(P.cuirSombre), { ...R.cuir, f: 3 }) +
    S.metal(S.cadre(245, 385, 22, 19, 5) + S.cadre(250, 390, 12, 9, 2), { plus: 'fill-rule="evenodd"', f: 3 })
  );
}

/** Manche tenu droit devant la main : le haut du dessin est à -y. */
const manche = (haut, bas = 72, l = 14) => S.relief(S.trace(S.cadre(-l / 2, -haut, l, haut + bas, 6), S.droit([0, 0, 1, 0], S.clair(P.bois, 0.3), P.bois, S.ombre(P.bois, 0.35))), { ...R.cuir, f: 3 });
const enMain = (contenu, { peau, rot = 9, gant = null }) =>
  S.place(385, 386, contenu, { rot }) + S.poing({ x: 384, y: 388, couleur: gant ?? peau, rot, matiere: gant ? R.metal : R.peau });

// ---------------------------------------------------------------------------------------------------
// Les quatre tenues
// ---------------------------------------------------------------------------------------------------

function tenueDeBase(o) {
  const { c, wounded, elite } = o;
  return {
    fond: () => S.goutte(84, 150, 9) + S.goutte(420, 380, 8) + S.goutte(106, 330, 6) + S.goutte(330, 44, 7) + S.goutte(452, 262, 6),
    cape: () => cape(wounded ? CAPE_DECHIREE : CAPE_ENTIERE, PLIS, c(CAPE), { or: elite }),
    corps: corpsDeBase(o),
    tenue: () => tablier(o) + (wounded ? "" : filAPlomb(294, 398)) + S.col({ couleur: c(CAPE), fermoir: fermoir(354, elite ? 1.25 : 1) }),
    accessoire: elite ? () => S.epauliere({ x: 188, y: 346, s: -1, t: 0.82 }) + S.epauliere({ x: 324, y: 346, s: 1, t: 0.82 }) : null,
    arme: () =>
      enMain(
        manche(190) +
          S.metal(S.cadre(-12, -168, 24, 16, 4), { f: 3 }) +
          S.metal(S.cadre(-46, -226, 92, 60, 12), { couleur: P.acier, f: 5 }) +
          S.metal(S.cadre(-56, -231, 23, 70, 9) + S.cadre(33, -231, 23, 70, 9), { f: 3, axe: [0, 0, 0.02, 1] }) +
          S.goutte(0, -195, 13),
        o,
      ),
  };
}

function tenueMarteau(o) {
  const { c, peau, wounded, elite } = o;
  const bleu = c("#4f7fbd");
  return {
    yeux: { regard: [0, 0], rire: wounded ? 0.2 : 0.7 },
    cape: () => cape(wounded ? CAPE_DECHIREE.map(([x, y, k]) => (k ? [x, y - 26, k] : [x, y - 14])) : [[190, 330], [256, 318], [322, 330], [352, 366], [368, 398], [344, 404], [312, 396], [256, 408], [200, 398], [160, 410], [116, 398], [134, 366], [160, 340]], PLIS, bleu, { or: elite }),
    corps: corpsDeBase(o, { l: 72, r: 23, gauche: [[196, 346], [156, 380], [192, 406]] }),
    tenue: () => tablier(o) + S.col({ couleur: bleu, fermoir: fermoir(354), l: 86 }),
    accessoire: () => S.epauliere({ x: 330, y: 348, s: 1, t: 1.2, bord: P.cuivre }) + (elite && !wounded ? S.epauliere({ x: 180, y: 348, s: -1, t: 1.2, bord: P.cuivre }) : ""),
    arme: () => {
      const gantelet = S.place(356, 384, S.metal(S.cadre(-16, -18, 30, 36, 8), { f: 3 }) + S.metal(S.cadre(-20, -21, 11, 42, 5), { f: 3 }) + S.rivet(2, -8, 3) + S.rivet(2, 8, 3), { rot: 10 });
      return gantelet + enMain(marteauAPiston(), { peau, rot: 8, gant: S.clair(P.laiton, 0.1) });
    },
  };
}

/** L'énorme marteau à piston : enclume d'acier, cylindre de cuivre, manomètre. */
function marteauAPiston() {
  return (
    manche(150, 72, 17) +
    S.metal(S.cadre(-15, -152, 30, 22, 5), { f: 3 }) +
    S.ligne("M-30 -146C-30 -122 0 -128 0 -108", P.cuivre, 7) +
    S.metal(S.cadre(46, -232, 16, 64, 5), { couleur: P.acier, f: 8 }) +
    S.metal(S.cadre(-52, -250, 92, 100, 16), { couleur: P.acier, f: 8 }) +
    S.metal(S.cadre(-78, -260, 36, 120, 12), { f: 3 }) +
    S.metal(S.cadre(32, -244, 16, 88, 6) + S.cadre(56, -254, 26, 108, 11), { couleur: P.cuivre, f: 5 }) +
    [-244, -156].map((y) => S.rivet(-60, y, 5)).join("") +
    S.metal(S.rond(-5, -200, 28), { f: 3 }) +
    S.trace(S.rond(-5, -200, 20), S.radial({}, "#ffffff", "#e4ecf5")) +
    S.trace("M-5 -200L-25 -200A20 20 0 0 1 -5 -220Z", "#8ed0a4", 'opacity="0.55"') +
    S.trace("M-5 -200L-5 -220A20 20 0 0 1 15 -200Z", "#f0785a", 'opacity="0.75"') +
    S.ligne("M-5 -200L6 -212", "#3a2350", 3.4) + S.rivet(-5, -200, 4)
  );
}

function tenueTempete(o) {
  const { c, peau, wounded, elite } = o;
  // La cape est un vrai nuage d'orage ; le col, un nuage plus clair.
  const orage = c("#8f89cf");
  return {
    meches: MECHES_TEMPETE,
    yeux: { lueur: wounded ? "#8fd0e8" : "#5fe0ff" },
    bouche: { l: 17 },
    cape: () =>
      S.nuage([[176, 344, 34], [336, 344, 34], [148, 366, 24], [366, 366, 24], [116, 392, 27], [398, 392, 27], [92, 418, 18], [424, 418, 17], [148, 398, 40], [366, 400, 40], [120, 428, 24], [396, 430, 23], [168, 432, 26], [346, 432, 26], [204, 424, 34], [310, 426, 34]], orage) +
      S.eclair({ x: 122, y: 448, t: 0.55, rot: 14, halo: 0.5, couleur: "#6fdcff", tranche: "#3f7fe0" }) + S.eclair({ x: 410, y: 446, t: 0.45, rot: -8, halo: 0.5, couleur: "#6fdcff", tranche: "#3f7fe0" }),
    corps: corpsDeBase(o, { gauche: [[204, 346], [164, 374], [134, 336]], jambes: "#4e4c86" }),
    tenue: () =>
      tablier(o) +
      S.nuage([[172, 344, 15], [340, 344, 15], [190, 332, 24], [322, 332, 24], [222, 344, 21], [290, 344, 21], [204, 354, 13], [308, 354, 13], [256, 348, 25], [238, 360, 12], [276, 360, 12]], S.clair(orage, 0.2), { f: 5 }) +
      fermoir(358, elite ? 1.2 : 1),
    accessoire: () =>
      S.main({ x: 126, y: 326, rot: -12, s: 1, couleur: peau }) +
      S.ovale(122, 256, 46, 46, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffffff", 1], [0.3, "#b9f0ff", 0.9], [1, "#62cfff", 0])) +
      S.arc([[122, 256], [102, 256], [100, 236], [78, 226]]) + S.arc([[122, 256], [140, 240], [134, 220], [150, 204]]) + S.arc([[122, 256], [100, 280], [84, 272], [66, 288]], { e: 2.6 }),
    arme: () => enMain(paratonnerre(), { peau, rot: 9 }),
  };
}

/** Le marteau devenu paratonnerre : bobine de cuivre, fourche, étincelle. */
function paratonnerre() {
  const bobine = [0, 1, 2, 3, 4].map((i) => S.cadre(-20 + i * 1.6, -176 - i * 13, 40 - i * 3.2, 11, 5.5)).join("");
  return (
    manche(170) +
    S.metal(S.cadre(-5, -256, 10, 92, 4), { couleur: P.cuivre, f: 3 }) +
    S.metal(bobine, { couleur: P.cuivre, f: 3, axe: [0, 0, 1, 0.02] }) +
    S.metal(S.courbe([[-34, -286, 1], [-28, -252], [0, -236], [28, -252], [34, -286, 1], [20, -262], [0, -252], [-20, -262]]), { couleur: P.cuivre, f: 3 }) +
    S.metal(S.rond(0, -262, 11), { f: 3 }) +
    S.arc([[-34, -288], [-14, -296], [-6, -280], [12, -298], [34, -288]])
  );
}

function tenueBatisseur(o) {
  const { c, peau, wounded, elite } = o;
  const drap = c("#3f6f9e");
  return {
    bouche: { sorte: "franc", l: 18 },
    cape: () => cape(wounded ? CAPE_DECHIREE : [[196, 332], [256, 320], [316, 332], [338, 380], [350, 440], [318, 446], [256, 436], [194, 446], [160, 440], [172, 380]], [[204, 340, 184, 390, 176, 440, 9], [308, 340, 328, 390, 336, 440, 9]], c("#7fa8cf"), { or: elite }),
    corps: () => S.jambes({ couleur: c("#efe2c8"), bottes: c("#5b3a30") }) + S.bras({ points: GAUCHE, r: 19, couleur: drap }) + S.bras({ points: DROIT, r: 19, couleur: drap }) + S.torse({ couleur: c(P.lin) }),
    tenue: () => redingote(drap, o),
    accessoire: () => S.lunettes({ ...TETE, rot: wounded ? 4 : elite ? -2 : 0, y0: wounded ? -94 : -74 }) + plans(c) + (wounded ? "" : compas()),
    arme: () => banniere(c, elite) + S.poing({ x: 384, y: 388, couleur: peau, rot: 1 }),
  };
}

function redingote(drap, { elite, wounded }) {
  const pan = (s) => {
    const X = (v) => 256 + s * v;
    return S.etoffe(S.courbe([[X(18), 330], [X(52), 326], [X(63), 346], [X(56), 392], [X(66), 436], [X(40), 442], [X(16), 432], [X(12), 392, 1], [X(30), 362, 1]]), drap, { ...R.tissu, f: 8 });
  };
  const revers = (s) => {
    const X = (v) => 256 + s * v;
    return S.etoffe(S.courbe([[X(16), 326], [X(48), 324], [X(54), 344, 1], [X(40), 348, 1], [X(44), 358, 1], [X(13), 392, 1], [X(24), 356]]), S.clair(drap, 0.22), { ...R.tissu, f: 3 });
  };
  return (
    S.etoffe(S.courbe([[226, 336], [286, 336], [276, 392], [256, 404], [236, 392]]), "#e7c37a", { ...R.tissu, f: 5 }) +
    pan(-1) + pan(1) + revers(-1) + revers(1) +
    S.etoffe(S.courbe([[238, 326], [274, 326], [270, 344], [280, 366], [256, 374], [232, 366], [242, 344]]), "#fdf8ee", { ...R.tissu, f: 4 }) +
    fermoir(342, 0.7) +
    [[-22, 404], [22, 404], [-24, 420], [24, 420]].map(([x, y]) => S.rivet(256 + x, y, 4)).join("") +
    (elite ? S.epauliere({ x: 324, y: 346, s: 1, t: 0.8 }) + (wounded ? "" : S.epauliere({ x: 188, y: 346, s: -1, t: 0.8 })) : "")
  );
}

/** Trois plans roulés, sous le bras. */
const plans = (c) =>
  S.place(172, 392, [[-10, -4, "#eaf3ff"], [8, 2, "#fbf1dc"], [-2, 12, "#cfe4fb"]].map(([x, y, t]) => S.relief(S.trace(S.cadre(x - 46, y - 8, 92, 16, 7), c(t)), { ...R.tissu, f: 4 }) + S.trace(S.rond(x - 41, y, 5), S.ombre(t, 0.35)) + S.ovale(x + 6, y, 3.5, 8, "#e0585f")).join(""), { rot: -38 });

/** Compas de laiton, pendu à la ceinture. */
const compas = () =>
  S.place(300, 398, S.metal("M-2 0L-13 38L-15 44L-9 38L2 6Z", { f: 3 }) + S.metal("M2 0L13 38L15 44L9 38L-2 6Z", { f: 3 }) + S.ligne("M-8 22Q0 27 8 22", P.laiton, 3) + S.rivet(0, 0, 7), { rot: -8 });

function banniere(c, elite) {
  const d = S.courbe([[5, -262, 1], [50, -254], [96, -264, 1], [91, -200], [98, -132, 1], [52, -152, 1], [5, -130, 1], [9, -200]]);
  return S.place(
    385, 386,
    manche(270, 68, 11) +
      S.etoffe(d, c(elite ? "#2f6fd0" : "#4a90d6"), { ...R.tissu, f: 8 }) +
      S.dans(d, S.trace(S.meche([32, -270, 26, -210, 34, -130, 9]) + S.meche([76, -270, 70, -210, 80, -130, 8]), "#1f3f8a", `opacity="0.35" filter="${S.flou(4)}"`) + S.ligne("M5 -139L52 -161L98 -141", "#f2bf55", 7)) +
      S.goutte(51, -204, 24) +
      S.metal(S.cadre(-3, -268, 106, 9, 4), { f: 3 }) + S.metal(S.rond(0, -276, 11), { f: 3 }),
    { rot: 1 },
  );
}
