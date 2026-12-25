// Aldric, le mercenaire : la cinquantaine, large et las, honnête. Cheveux gris ras, sourcil fendu, barbe de trois
// jours, gorgerin d'acier cabossé, trois rubans de trois drapeaux, l'espadon sur l'épaule.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = P.peauMate;
const GRIS = "#8f95a8";
const MANTEAU = "#8d6a58";
const TETE = { y: 200, e: 0.9 };

// Coupe en brosse, taillée au couteau : un bloc dru à crête inégale, clair aux tempes, dégarni au front.
const BROSSE = [[-98, 26, 1], [-105, -24], [-104, -66], [-96, -98, 1], [-82, -96], [-76, -118, 1], [-60, -113], [-48, -132, 1], [-32, -122], [-16, -140, 1], [2, -127], [20, -141, 1], [36, -124], [54, -133, 1], [64, -113], [82, -118, 1], [86, -94], [102, -94, 1], [106, -62], [105, -24], [98, 26, 1], [92, -4], [88, -46], [72, -74], [44, -90], [18, -78], [0, -66], [-20, -78], [-46, -92], [-72, -74], [-88, -46], [-92, -4]];
const EPIS = "M-88 -92L-80 -66M-66 -112L-58 -84M-42 -126L-36 -90M-12 -132L-12 -84M22 -134L20 -84M50 -126L44 -92M74 -110L66 -82M94 -90L86 -62M-98 -40L-92 -8M98 -40L92 -8M4 -120L4 -74M-28 -116L-26 -86M36 -118L32 -88";

export function mercenaire({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const tete = { ...TETE, rot: wounded ? -4 : 1 };
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#a9bfdc" : "#c3cfdd", chaud: "#fffaf0", terne: wounded ? 0.45 : 0, rouageFond: !elite })),
    S.calque("aura", () => (elite ? S.aureole({ y: 186, accent: "#ffe1a0" }) : "") + S.socle({ r: 112, plateau: "#8295ad" })),
    S.calque("cape", () => manteau(c, wounded, elite)),
    S.calque("corps", () =>
      S.jambes({ ecart: 32, l: 23, couleur: c("#5d5f78"), bottes: c("#5c3f38") }) +
      S.bras({ points: [[186, 336], [146, 370], [178, 402]], r: 24, couleur: c(P.lin), peau }) +
      S.bras({ points: [[326, 336], [366, 374], [326, 388]], r: 24, couleur: c(P.lin), peau }) +
      S.torse({ l: 80, t: 62, haut: 306, bas: 418, couleur: c("#a87853") })),
    S.calque("tenue", () => gambison(c, elite, wounded)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#6f8fae", tour: 4, forme: S.VISAGES.carre, oreilles: { x: 95, y: 18 },
        yeux: { w: 22, h: 22, y: 20, ecart: 41, cils: 5.5, ouvertG: 0.62, ouvertD: wounded ? 0.32 : 0.62, rire: 0.2, regard: [0, 1] },
        sourcils: { couleur: S.ombre(GRIS, 0.35), e: 11, l: 46, y: -15, humeur: wounded ? 6 : elite ? -2 : 1 },
        nez: { t: 1.2, y: 46 },
        bouche: { sorte: wounded ? "serre" : "coin", l: 19, y: 80 },
        dessous: S.barbeNaissante({ peau, tour: 4, forme: S.VISAGES.carre }) + S.rides({ peau, tour: 4, front: 2, yF: -46, ecart: 41, w: 22, force: 0.75 }),
        dessus: S.ligne("M-60 -40L-46 -20L-49 -6M-46 42L-41 58", S.ombre(peau, 0.3), 7, 'opacity=".55"') + S.ligne("M-60 -41L-46 -21L-49 -7M-46 41L-41 57", "#ffe0cd", 4.6),
        joues: 0.28,
      })),
    S.calque("cheveux", () => S.chevelure({ ...tete, couleur: wounded ? S.terni(GRIS, 0.3) : GRIS, masse: BROSSE, sillons: EPIS, f: 8, eclat: 0.6, matiere: { ...S.CHEVEUX_BLANCS, o: "#3c3a66" } })),
    S.calque("accessoire", () => rubans(c, wounded)),
    S.calque("arme", () => espadon(elite) + S.poing({ x: 324, y: 388, t: 1.02, couleur: peau, rot: 26 })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -50, noeud: -1 }) + S.pansement(306, 258, { rot: -14 })),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[92, 156, 13], [436, 220, 11], [120, 92, 9]])),
  ].filter(Boolean);
}

/** Manteau de route court, lourd, à col de fourrure. */
function manteau(c, dechire, elite) {
  const pts = dechire
    ? [[176, 314], [256, 304], [322, 328], [372, 372], [398, 410, 1], [374, 402, 1], [360, 432, 1], [320, 414, 1], [256, 436, 1], [196, 414, 1], [166, 438, 1], [140, 408, 1], [112, 416, 1], [126, 360]]
    : [[176, 314], [256, 304], [322, 328], [376, 370], [404, 414], [368, 432], [310, 436], [256, 430], [200, 438], [142, 434], [106, 416], [128, 356]];
  return S.cape(pts, [[330, 330, 366, 376, 384, 424, 10], [182, 330, 146, 376, 128, 424, 10]], c(MANTEAU), { or: elite });
}

/** Gambison matelassé, large ceinture, gorgerin cabossé. */
function gambison(c, elite, use) {
  const cuir = c(P.cuirSombre);
  const jupe = S.courbe([[196, 392, 1], [256, 398], [316, 392, 1], [324, 430], [256, 438], [188, 430]]);
  const gorgerin = S.courbe(S.symetrique([[256, 290], [292, 286], [322, 300], [348, 326], [340, 344], [306, 352], [256, 366]], 256));
  const cou = S.courbe(S.symetrique([[256, 284], [290, 278], [300, 292], [292, 308], [256, 316]], 256));
  return (
    S.etoffe(jupe, c("#94664a"), { ...R.tissu, f: 8 }) +
    S.couture("M222 352V390M256 366V392M290 352V390M204 404L200 428M230 408V432M282 408V432M308 404L312 428", S.clair(c("#a87853"), 0.4), 2) +
    S.etoffe(S.cadre(192, 386, 128, 16, 6), cuir, { ...R.cuir, f: 5 }) +
    S.metal(S.cadre(242, 382, 28, 24, 6) + S.cadre(249, 389, 14, 10, 2), { plus: 'fill-rule="evenodd"', f: 3 }) +
    S.etoffe(S.cadre(200, 398, 26, 26, 8), S.clair(cuir, 0.12), { ...R.cuir, f: 5 }) + S.rivet(213, 408, 3) +
    S.trace(gorgerin, "#2a1f52", `opacity=".4" filter="${S.flou(4)}" transform="translate(2 7)"`) +
    S.metal(gorgerin, { couleur: elite ? "#cfd9ea" : c(P.acier), f: 8, axe: [0.1, 0, 0.6, 1] }) +
    // bosses et rayures d'une vieille pièce qui a servi
    S.dans(gorgerin, S.ovale(212, 330, 15, 9, S.ombre(P.acier, 0.45), `opacity=".55" filter="${S.flou(3.4)}" transform="rotate(-24 212 330)"`) + S.ligne("M203 337Q214 341 224 332", "#ffffff", 2.4, 'opacity=".8"') + S.ligne("M286 344L304 326M294 346L306 334", S.ombre(P.acier, 0.4), 1.8, 'opacity=".7"') + (use ? S.ligne("M238 300L246 320L236 332L244 352", "#3a2350", 2.6) : "")) +
    S.relief(S.ligne("M178 340Q206 352 256 362Q306 352 334 340", elite ? P.laiton : S.clair(P.acier, 0.3), 6), { ...R.acier, f: 3 }) +
    S.metal(cou, { couleur: elite ? P.laiton : P.acier, f: 5 }) +
    [[188, 322], [324, 322], [256, 346]].map(([x, y]) => S.rivet(x, y, 4)).join("") +
    (elite ? S.epauliere({ x: 178, y: 334, s: -1, t: 1.15, couleur: P.acier, bord: P.laiton }) : "")
  );
}

/** Trois rubans, trois employeurs, noués au bras gauche. */
function rubans(c, use) {
  return (
    S.ruban([[138, 366], [116, 366], [98, 382], [70, 378]], 9, c("#e0584f")) +
    S.ruban([[136, 370], [118, 384], [106, 408], [80, 416]], 9, c("#f3c14b")) +
    (use ? "" : S.ruban([[140, 374], [130, 398], [128, 424], [108, 446]], 9, c("#4a86d0"))) +
    S.relief(S.ligne("M134 350L160 380", c("#e0584f"), 9) + S.ligne("M128 358L153 387", c("#f3c14b"), 8) + S.ligne("M124 366L146 393", c("#4a86d0"), 7), { ...R.tissu, f: 3 })
  );
}

const espadon = (elite) =>
  S.epee({
    x: 324, y: 388, rot: 25, l: 312, w: 17, base: 34, poignee: 36, pommeau: 10, couleur: "#c3cede",
    garde: S.metal(S.courbe([[-46, -44, 1], [-20, -46], [0, -52], [20, -46], [46, -44, 1], [48, -32], [18, -34], [0, -28], [-18, -34], [-48, -32]]), { couleur: elite ? P.laiton : "#9aa6bb", f: 3 }) + S.metal(S.rond(0, -40, 8), { f: 3 }),
  });
