// Octavie, l'horlogère : soixante ans, petite et ronde, chignon piqué d'aiguilles d'horloge, monocle. Ses montres à
// gousset lui tournent autour ; toutes retardent un peu, exprès : « cela laisse du temps aux jeunes ».
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#d29a70";
const ARGENT = "#c6c3d8";
const PRUNE = "#7d5aa8";
const TETE = { y: 226, e: 0.92 };

const MASSE = [[-98, 40], [-116, 4], [-120, -46], [-96, -96], [-48, -122], [0, -128], [48, -122], [96, -96], [120, -46], [116, 4], [98, 40], [96, 6], [92, -30], [66, -56], [32, -72], [0, -58], [-32, -72], [-66, -56], [-92, -30], [-96, 6]];
const SILLONS = "M-4 -62Q-40 -110 -106 -50M-6 -66Q-20 -116 -72 -108M4 -62Q40 -110 106 -50M6 -66Q20 -116 72 -108M-34 -74Q-90 -60 -106 10M34 -74Q90 -60 106 10";

export function veteran_horlogere({ wounded = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const argent = wounded ? S.ombre(ARGENT, 0.1) : ARGENT;
  const tete = { ...TETE, rot: wounded ? 5 : -3 };
  return [
    S.calque("fond", () => S.studio({ teinte: "#e3c4fb", chaud: "#fffaf6", terne: wounded ? 0.45 : 0 })),
    S.calque("aura", () => S.socle({ plateau: "#a27fd0", r: 108 }) + orbite(false)),
    S.calque("cape", () => chignon(tete, argent, wounded)),
    S.calque("corps", () => S.jambes({ ecart: 24, l: 14, couleur: c("#e8dcea"), bottes: c("#5b3f58") }) + S.bras({ points: [[204, 356], [166, 388], [146, 362]], r: 18, couleur: c(PRUNE), peau }) + S.bras({ points: [[308, 356], [350, 386], [322, 404]], r: 18, couleur: c(PRUNE), peau })),
    S.calque("tenue", () => robe(c)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#7a5fb0", tour: 3, forme: S.VISAGES.rond, oreilles: { x: 104, y: 24 },
        yeux: { w: 24, h: 24, y: 20, ecart: 44, femme: true, cils: 5, ouvertG: 0.88, ouvertD: wounded ? 0.4 : 1, rire: 0.6, regard: wounded ? [0, 0] : [-2, -1] },
        sourcils: { couleur: "#9d98b6", e: 8, l: 40, y: -20, humeur: wounded ? 7 : 3, humeurD: wounded ? 7 : -4 },
        nez: { t: 1.18, y: 47 },
        bouche: { sorte: wounded ? "neutre" : "sourire", l: wounded ? 15 : 21, y: 76, levre: c("#b9525c") },
        ombreCheveux: "M-120 -120H120V20L96 10L88 -20L64 -44L32 -60L0 -46L-32 -60L-64 -44L-88 -20L-96 10L-120 20Z",
        dessous: S.rides({ peau, tour: 3, front: 2, yF: -40, ecart: 44, w: 24, force: 0.95 }),
        joues: wounded ? 0.3 : 0.7,
      })),
    S.calque("cheveux", () => S.chevelure({ ...tete, couleur: argent, masse: MASSE, sillons: SILLONS, matiere: S.CHEVEUX_BLANCS, creux: 0.42 })),
    S.calque("accessoire", () => monocle(tete, wounded) + (wounded ? "" : cle() + S.poing({ x: 316, y: 402, t: 0.84, couleur: peau, rot: -24, s: -1 })) + S.main({ x: 142, y: 342, t: 0.95, rot: -10, s: 1, couleur: peau })),
    S.calque("arme", () => orbite(true, wounded)),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -50, l: 106, noeud: -1 }) + S.pansement(204, 288, { rot: 16 })),
  ].filter(Boolean);
}

/** Le chignon : une grosse pelote d'argent, traversée de deux aiguilles d'horloge. */
const chignon = (tete, argent, penche) =>
  S.place(256, tete.y,
    S.metal("M-74 -206L-60 -214L-52 -200L40 -132L34 -124L-58 -190Z", { f: 3 }) + S.metal(S.rond(-66, -206, 11) + S.rond(-66, -206, 5), { f: 3, plus: 'fill-rule="evenodd"' }) +
    S.metal("M78 -196L84 -222L62 -208L-30 -132L-24 -124L66 -196Z", { couleur: P.cuivre, f: 3 }) +
    S.chevelure({ x: 0, y: 0, couleur: argent, f: 12, matiere: S.CHEVEUX_BLANCS, creux: 0.42, masse: [[-50, -128], [-66, -156], [-48, -190], [0, -204], [48, -190], [66, -156], [50, -128], [0, -112]], sillons: "M-50 -136Q-30 -186 34 -188M-34 -124Q-8 -166 56 -166M-58 -160Q-40 -190 4 -196M-12 -118Q22 -140 60 -146" }) +
    S.relief(S.ligne("M-44 -122Q0 -108 44 -122", PRUNE, 9), { ...R.tissu, f: 3 }),
    { e: tete.e, rot: tete.rot + (penche ? 4 : 0) });

/** Monocle à chaînette, sur l'œil droit de l'image. */
const monocle = ({ x = 256, y, e, rot }, fele) =>
  S.place(x, y,
    S.metal(S.rond(47, 21, 36) + S.rond(47, 21, 29), { f: 3, plus: 'fill-rule="evenodd"' }) +
    S.trace(S.rond(47, 21, 29.5), S.radial({ x: 0.7, y: 0.8, r: 0.9 }, [0, "#ffffff", 0.35], [0.6, "#cfe9ff", 0.12], [1, "#9fc4ff", 0.4])) +
    S.trace("M28 14Q32 2 44 -2L38 14Z", "#ffffff", 'opacity=".75"') +
    S.ligne("M83 26Q112 62 96 100Q84 126 60 142", S.ombre(P.laiton, 0.25), 3.6) + S.ligne("M83 26Q112 62 96 100Q84 126 60 142", "#ffe39a", 2, 'stroke-dasharray="2.6 3.6"') +
    (fele ? S.ligne("M58 -4L48 14L62 26L54 46", "#ffffff", 2.4) : ""),
    { e, rot });

/** Robe d'atelier en cloche, châle, rangée de boutons-engrenages. */
function robe(c) {
  const prune = c(PRUNE);
  const d = S.courbe([[212, 344], [256, 334], [300, 344], [322, 372], [338, 412], [344, 438], [300, 446], [256, 442], [212, 446], [168, 438], [174, 412], [190, 372]]);
  const tablier = S.courbe([[226, 382, 1], [286, 382, 1], [300, 432], [256, 438], [212, 432]]);
  const chale = S.courbe(S.symetrique([[256, 330], [296, 326], [330, 346], [340, 372], [314, 376], [284, 372], [256, 396, 1]], 256));
  return (
    S.etoffe(d, prune, { ...R.tissu, f: 12 }) +
    S.dans(d, S.trace([[196, 380, 186, 410, 182, 450, 6], [316, 380, 326, 410, 330, 450, 6]].map(S.meche).join(""), S.ombre(prune, 0.55), `opacity=".5" filter="${S.flou(3.4, 0.2)}"`) + S.ligne("M168 436Q212 442 256 438Q300 442 344 436", c("#f2d9a0"), 7)) +
    S.etoffe(tablier, c("#f3e6da"), { ...R.tissu, f: 8, o: "#8a6a9a" }) + S.couture("M222 426Q256 432 290 426", "#a27fd0") +
    S.etoffe(S.cadre(240, 404, 32, 20, 5), c("#e4d2cc"), { ...R.tissu, f: 3 }) + S.metal(S.cadre(247, 392, 4, 20, 2) + S.cadre(256, 396, 4, 16, 2), { couleur: P.acier, f: 1.5 }) +
    S.trace(chale, "#2a1f52", `opacity=".35" filter="${S.flou(4)}" transform="translate(2 6)"`) +
    S.etoffe(chale, c("#cfa9ee"), { ...R.tissu, f: 8 }) + S.dans(chale, S.ligne("M178 372Q206 378 228 372L256 392L284 372Q306 378 334 372", c("#fff0d0"), 4, 'stroke-dasharray="2 5"') + S.ovale(256, 326, 66, 16, "#2a1f52", `opacity=".5" filter="${S.flou(5)}"`)) +
    S.rouage({ x: 256, y: 358, r: 14, dents: 10 }) + S.rivet(256, 358, 5, "#b58af0")
  );
}

/** Petite clef de remontoir. */
const cle = () => S.place(314, 400, S.metal(S.cadre(-3, -30, 6, 34, 2) + S.rond(-9, -36, 8) + S.rond(9, -36, 8) + S.rond(-9, -36, 3.6) + S.rond(9, -36, 3.6), { f: 1.5, plus: 'fill-rule="evenodd"' }), { rot: -24 });

/** L'orbite : un fil d'or incliné et cinq montres ; `devant` = celles qui passent au premier plan. */
function orbite(devant, blesse = false) {
  const arc = devant ? "M54 236C36 320 200 360 330 330C420 308 470 254 462 214" : "M54 236C64 150 200 70 340 96C420 110 460 150 462 214";
  const fil = S.ligne(arc, "#f0b84e", 3.4, 'opacity=".55" stroke-dasharray="1 9"');
  return devant
    ? S.montre({ x: 72, y: 268, r: 27, rot: -14, h: 120, m: 0 }) + S.montre({ x: 436, y: 292, r: 31, rot: 12, h: -60, m: 60 }) + (blesse ? "" : S.montre({ x: 88, y: 152, r: 20, rot: -24, h: 40, m: 200, couleur: P.cuivre }) + S.montre({ x: 424, y: 138, r: 24, rot: 18, h: 90, m: -20 }))
    : fil;
}
