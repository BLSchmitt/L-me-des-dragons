// Isaure, l'œil de faucon : trente ans, les cheveux déjà blancs, une tresse jusqu'à la ceinture. À l'œil droit, une
// lunette de laiton à trois lentilles ; au poing, un grand arc. Elle a déjà choisi sa cible.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#dd9e72";
const NEIGE = "#eef0fb";
const SARCELLE = "#2f9a94";
const TETE = { y: 208, e: 0.92 };
const VISAGE = [[0, -106], [56, -94], [91, -50], [95, 0], [85, 42], [62, 80], [28, 106], [0, 112]];

const MASSE = [[-92, 34, 1], [-108, -4], [-114, -52], [-94, -102], [-50, -132], [4, -138], [58, -128], [98, -98], [115, -50], [109, -2], [94, 40, 1], [93, 0], [84, -36], [58, -62], [34, -80], [12, -66], [-14, -52], [-50, -44], [-78, -30], [-92, 0]];
const SILLONS = "M34 -84Q0 -110 -92 -76M30 -84Q-30 -90 -98 -36M26 -78Q-20 -66 -86 -20M38 -88Q30 -120 -30 -130M42 -84Q84 -96 108 -44M40 -80Q76 -70 94 -20M40 -92Q66 -118 84 -104";

export function veteran_oeil_de_faucon({ wounded = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const neige = wounded ? S.ombre(NEIGE, 0.08) : NEIGE;
  const tete = { ...TETE, rot: wounded ? 4 : -2 };
  return [
    S.calque("fond", () => S.studio({ teinte: "#8fdaca", chaud: "#fbfff4", terne: wounded ? 0.45 : 0 })),
    S.calque("aura", () => S.socle({ plateau: "#3f9f94", r: 100 })),
    S.calque("cape", () => S.carquois({ x: 184, y: 296, rot: -32, e: 1.1, couleur: c(P.cuir), plumes: [c("#f2704f"), "#ffffff", c("#f2704f")] }) + demiCape(c, wounded)),
    S.calque("corps", () =>
      S.jambes({ ecart: 21, l: 15, couleur: c("#5b5470"), bottes: c("#6d4a3a"), revers: c("#d9c39a") }) +
      S.bras({ points: [[212, 342], [176, 378], [204, 402]], r: 15, couleur: c("#f3ead6"), peau }) +
      S.bras({ points: [[300, 342], [342, 374], [382, 356]], r: 15, couleur: c("#f3ead6"), peau }) +
      S.relief(S.trace(S.cadre(240, 298, 32, 42, 10), peau), { ...R.peau, f: 8 }) + S.dans(S.cadre(240, 298, 32, 42, 10), S.occlusion("M230 292H282V324Q256 334 230 324Z", { s: 5, force: 0.6, couleur: "#7a2a3a" })) +
      S.torse({ l: 50, t: 38, haut: 326, bas: 414, couleur: c("#f3ead6") })),
    S.calque("tenue", () => gilet(c)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#2fa59b", tour: 3, forme: VISAGE, oreilles: { x: 93, y: 18 },
        yeux: { w: 25, h: 26, y: 20, ecart: 43, femme: true, cils: 6.5, ouvertG: 1, ouvertD: wounded ? 0.4 : 0.8, rire: 0.35, regard: [2, 0] },
        sourcils: { couleur: "#b9bcd6", e: 8, l: 44, y: -20, humeur: wounded ? 6 : -5 },
        nez: { t: 0.92, y: 47 },
        bouche: { sorte: wounded ? "neutre" : "coin", l: wounded ? 15 : 20, y: 75, levre: c("#c25a50") },
        ombreCheveux: "M-110 -120H110V10L92 0L84 -26L56 -52L34 -70L12 -56L-14 -42L-50 -34L-78 -20L-92 10H-110Z",
        dessous: S.rides({ peau, tour: 3, front: 0, poches: false, pattes: true, sillons: false, ecart: 43, w: 25, force: 0.4 }),
        joues: wounded ? 0.2 : 0.4,
      })),
    S.calque("cheveux", () =>
      S.natte([[336, 244], [352, 296], [336, 350], [332, 404]], { couleur: S.ombre(neige, 0.1), r: 24, brins: 6, matiere: S.CHEVEUX_BLANCS, perle: P.laiton, bout: 36 }) +
      S.chevelure({ ...tete, couleur: neige, masse: MASSE, sillons: SILLONS, matiere: S.CHEVEUX_BLANCS, creux: 0.38 }) +
      S.cheveux({ ...tete, couleur: neige, meches: [[-94, -10, -112, 20, -96, 58, 11, 0], [30, -96, 6, -70, 18, -30, 11, 0]], matiere: S.CHEVEUX_BLANCS })),
    S.calque("accessoire", () => lunette(tete, wounded)),
    S.calque("arme", () => S.arcDeBois({ x: 404, y: 344, h: 150, s: -1, creux: 52, rot: 6, couleur: c("#8a4f3c"), corde: "#ffffff" }) + S.poing({ x: 402, y: 346, t: 0.86, couleur: peau, rot: 6 })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -62, noeud: 1 }) + S.pansement(300, 262, { rot: -16 })),
  ].filter(Boolean);
}

/** La lunette : une sangle, un cadre, la grande lentille sur l'œil, deux petites relevées sur leur bras. */
function lunette({ x = 256, y, e, rot }, felee) {
  const lentille = (cx, cy, r, verre, plein = 0.5) =>
    S.metal(S.dentsDeRouage(cx, cy, r + 5, 3.4, Math.round(r * 0.55) + 4) + S.rond(cx, cy, r - 1), { f: 3, plus: 'fill-rule="evenodd"' }) +
    S.trace(S.rond(cx, cy, r), S.radial({ x: 0.7, y: 0.8, r: 0.9 }, [0, "#ffffff", plein + 0.2], [0.5, verre, plein], [1, S.ombre(verre, 0.3), plein + 0.25])) +
    S.reflet(cx - r * 0.4, cy - r * 0.45, r * 0.32, r * 0.18, { rot: -36, force: 0.95, s: 0.8 });
  return S.place(x, y,
    S.ligne("M-10 6Q4 -2 18 4", S.ombre(P.laiton, 0.2), 6) + S.ligne("M-10 5Q4 -3 18 3", S.clair(P.laiton, 0.3), 3) +
    S.relief(S.ligne("M-78 -4L-100 -44M-70 -12L-66 -58", P.laiton, 7), { ...R.metal, f: 3 }) +
    lentille(-104, -50, 17, "#ffb44a", 0.7) + lentille(-64, -66, 14, "#ff7a8a", 0.7) +
    S.trace(S.rond(-40, 22, 39), "#4a2338", `opacity=".35" filter="${S.flou(3.4)}" transform="translate(2 5)"`) +
    lentille(-40, 19, 33, "#5fd6cc", 0.22) +
    S.rivet(-78, -8, 5) +
    (felee ? S.ligne("M-58 0L-44 14L-50 26L-34 40", "#ffffff", 2.4) : ""),
    { e, rot });
}

/** Demi-cape sarcelle, sur l'épaule gauche. */
const demiCape = (c, dechire) =>
  S.cape(dechire ? [[200, 330], [250, 322], [306, 332], [318, 400, 1], [290, 424, 1], [250, 408, 1], [220, 440, 1], [186, 412, 1], [160, 434, 1], [146, 402, 1], [168, 360]] : [[200, 330], [250, 322], [306, 332], [330, 400], [300, 436], [236, 442], [176, 438], [122, 430], [146, 380], [170, 350]], [[206, 340, 172, 390, 152, 436, 9], [230, 340, 212, 390, 206, 440, 8]], c("#2b8580"));

/** Gilet de cuir de chasseuse, foulard sarcelle, brassard. */
function gilet(c) {
  const cuir = c("#8a5a40");
  const d = S.courbe(S.symetrique([[256, 350], [276, 334], [298, 338], [296, 386], [306, 424], [280, 430], [256, 420]], 256));
  return (
    S.etoffe(d, cuir, { ...R.cuir, f: 8 }) +
    S.ligne("M256 352V420", S.ombre(cuir, 0.4), 2.4) + S.ligne("M248 362L264 370M264 362L248 370M248 378L264 386M264 378L248 386", "#f3dcae", 2.6) +
    S.etoffe(S.cadre(212, 392, 88, 12, 5), c(P.cuirSombre), { ...R.cuir, f: 3 }) + S.metal(S.cadre(246, 389, 20, 18, 5) + S.cadre(251, 394, 10, 8, 2), { plus: 'fill-rule="evenodd"', f: 3 }) +
    S.etoffe(S.courbe(S.symetrique([[256, 322], [288, 318], [306, 332], [296, 348], [270, 352], [256, 360]], 256)), c(SARCELLE), { ...R.tissu, f: 8 }) +
    S.etoffe(S.courbe([[244, 350], [262, 350], [258, 372], [246, 388, 1], [236, 374]]), c(SARCELLE), { ...R.tissu, f: 5 }) +
    S.place(286, 372, S.plume(0, 0, { l: 26, rot: 160, pointe: c("#f2704f") }) + S.rivet(0, 0, 3.4))
  );
}
