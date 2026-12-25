// Anselme, le souffleur de verre : grand vieillard aux sourcils de neige, une barbe tressée qui descend à la ceinture,
// des fioles de brume et une bulle de verre encore rouge au bout de sa canne. La vapeur le suit comme un chat.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#a56c49";
const NEIGE = "#f1efe8";
const BLEU = "#3f7f9c";
const TETE = { y: 192, e: 0.88 };

export function veteran_brumes({ wounded = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const neige = wounded ? S.ombre(NEIGE, 0.08) : NEIGE;
  const tete = { ...TETE, rot: wounded ? -5 : 4 };
  return [
    S.calque("fond", () => S.studio({ teinte: "#9fdcec", chaud: "#f8fffb", terne: wounded ? 0.45 : 0 })),
    S.calque("aura", () => S.socle({ plateau: "#4f9fb8", r: 102 }) + brume(false, c)),
    S.calque("corps", () =>
      S.jambes({ ecart: 23, l: 16, haut: 396, couleur: c("#5a5672"), bottes: c("#6a4a3a") }) +
      S.bras({ points: [[204, 326], [160, 356], [156, 316]], r: 17, couleur: c(BLEU), peau }) +
      S.bras({ points: [[308, 326], [352, 366], [316, 392]], r: 17, couleur: c(BLEU), peau }) +
      S.torse({ l: 58, t: 44, haut: 302, bas: 420, couleur: c(BLEU) })),
    S.calque("tenue", () => tablier(c)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#4a8fae", tour: -3, forme: S.VISAGES.vieux, oreilles: { x: 91, y: 20 },
        yeux: { w: 23, h: 23, y: 16, ecart: 41, cils: 5, ouvertG: 0.84, ouvertD: wounded ? 0.32 : 0.84, rire: 0.75, regard: [-2, 0] },
        sourcils: null,
        nez: { t: 1.5, y: 44 },
        bouche: { sorte: "neutre", l: 10, y: 82 },
        dessous: S.rides({ peau, tour: -3, front: 3, yF: -62, ecart: 41, w: 23, y: 16, sillons: false, force: 0.9 }) + S.dans(S.courbe(S.symetrique(S.VISAGES.vieux)), S.reflet(-26, -84, 24, 9, { rot: -20, force: 0.45, s: 3 })),
        dessus: barbeTressee(neige),
        joues: wounded ? 0.25 : 0.55,
      })),
    S.calque("cheveux", () => couronne(tete, neige) + calot(tete, c, wounded)),
    S.calque("accessoire", () => brume(true, c)),
    S.calque("arme", () => canne(wounded) + S.poing({ x: 152, y: 306, t: 0.92, couleur: peau, s: 1, rot: 20 })),
    wounded && S.calque("blessure", () => S.pansement(300, 232, { rot: -16 }) + S.bandage({ ...tete, y0: -52, l: 92, noeud: 1 })),
  ].filter(Boolean);
}

/** Barbe tressée : une nappe sous les joues, puis une seule grosse tresse baguée ; moustache et sourcils de neige. */
function barbeTressee(neige) {
  const M = { ...R.cheveux, ...S.CHEVEUX_BLANCS };
  const nappe = S.courbe([[-94, 6, 1], [-96, 50], [-80, 96], [-42, 130], [-3, 146], [36, 130], [74, 96], [90, 50], [88, 6, 1], [76, 44], [46, 62], [-3, 58], [-52, 62], [-82, 44]]);
  const blanc = S.droit([0, 0, 0.2, 1], "#ffffff", neige, S.ombre(neige, 0.2));
  return (
    S.trace(nappe, "#4a1c2a", `opacity=".4" filter="${S.flou(5)}" transform="translate(0 6)"`) +
    S.natte([[-3, 126], [3, 168], [-9, 206], [-3, 240]], { couleur: S.ombre(neige, 0.1), r: 34, brins: 4, matiere: S.CHEVEUX_BLANCS, perle: P.laiton, bout: 38 }) +
    S.relief(S.trace(nappe, blanc), { ...M, f: 8 }) +
    S.dans(nappe, S.ligne("M-78 44Q-66 92 -24 126M-56 58Q-46 96 -12 132M-28 74Q-22 108 -4 138M72 44Q60 92 18 126M50 58Q40 96 8 132M22 74Q16 108 0 138", "#9a92c0", 3.4, `opacity=".55" filter="${S.flou(0.8, 0.1)}"`)) +
    S.metal(S.cadre(-22, 126, 38, 13, 5), { f: 3 }) +
    S.relief(S.trace([[-6, 60, -36, 58, -74, 84, 13], [0, 60, 30, 58, 68, 84, 13]].map(S.meche).join(""), "#ffffff"), { ...M, f: 5 }) +
    S.relief(S.trace([[-20, -22, -46, -36, -84, -16, 12], [14, -22, 40, -36, 78, -16, 12]].map(S.meche).join(""), "#ffffff"), { ...M, f: 5 })
  );
}

/** Ce qui reste de cheveux : deux nuées sur les oreilles. */
const couronne = (tete, neige) =>
  S.cheveux({ ...tete, couleur: neige, matiere: S.CHEVEUX_BLANCS, meches: [[-78, -40, -118, -34, -132, 6, 17, 0], [-84, -20, -114, 8, -104, 44, 15, 0], [78, -40, 118, -34, 132, 6, 17, -0.04], [84, -20, 112, 8, 102, 44, 15, -0.06]] });

/** Calot de verrier, matelassé, un petit manomètre cousu dessus. */
const calot = ({ x = 256, y, e, rot }, c, troue) => {
  const d = S.courbe([[-90, -52], [-92, -92], [-62, -130], [0, -146], [62, -130], [92, -92], [90, -52], [46, -72], [0, -78], [-46, -72]]);
  const cuir = c("#8a5a44");
  return S.place(x, y,
    S.etoffe(d, cuir, { ...R.cuir, f: 12 }) +
    S.dans(d, S.ligne("M0 -150V-70M-44 -146Q-52 -110 -46 -66M44 -146Q52 -110 46 -66", S.ombre(cuir, 0.45), 3, 'opacity=".6"') + S.ligne("M4 -150V-70M-40 -146Q-48 -110 -42 -66M48 -146Q56 -110 50 -66", S.clair(cuir, 0.5), 2, 'stroke-dasharray="4 4" opacity=".7"')) +
    S.relief(S.ligne("M-90 -56Q-46 -78 0 -82Q46 -78 90 -56", S.clair(cuir, 0.2), 11), { ...R.cuir, f: 3 }) +
    S.montre({ x: 0, y: -98, r: 17, h: -40, m: -40 }) + (troue ? S.ligne("M50 -112L62 -96L56 -84", "#3a2030", 3.4) : ""),
    { e, rot });
};

/** Tablier de cuir et ceinture de fioles pleines de brume. */
function tablier(c) {
  const cuir = c("#a06a48");
  const d = S.courbe([[222, 330, 1], [290, 330, 1], [300, 372], [310, 424], [256, 434], [202, 424], [212, 372]]);
  return (
    S.ligne("M222 330L206 312M290 330L306 312", S.ombre(cuir, 0.2), 9) +
    S.etoffe(d, cuir, { ...R.cuir, f: 9 }) + S.couture("M210 418Q256 428 302 418", S.clair(cuir, 0.5)) +
    S.etoffe(S.cadre(202, 386, 108, 12, 5), c(P.cuirSombre), { ...R.cuir, f: 3 }) +
    S.fiole({ x: 216, y: 414, r: 13, rot: 8, couleur: "#bff3ff", niveau: 0.3 }) + S.fiole({ x: 296, y: 414, r: 13, rot: -8, couleur: "#8fe0ff", niveau: 0.1 })
  );
}

/** La canne de verrier et sa bulle de verre incandescente. */
const canne = (fele) =>
  S.place(152, 306,
    S.metal(S.cadre(-4, -96, 8, 214, 3), { couleur: "#a9b6cb", axe: [0, 0, 1, 0.02], f: 3 }) + S.etoffe(S.cadre(-7, 20, 14, 40, 5), P.cuirSombre, { ...R.cuir, f: 3 }) +
    S.ovale(0, -134, 70, 70, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffe07a", 0.9], [0.5, "#ff9a3a", 0.45], [1, "#ff8a3a", 0])) +
    S.trace(S.courbe([[0, -92], [22, -104], [40, -132], [30, -164], [0, -178], [-30, -164], [-40, -132], [-22, -104]]), S.radial({ x: 0.45, y: 0.55, r: 0.62 }, [0, "#fffbe0", 0.9], [0.45, "#ffc648", 0.85], [0.85, "#f5732e", 0.92], [1, "#ffd9a0", 1])) +
    S.reflet(-17, -152, 8, 14, { rot: 30, force: 0.95, s: 1.4 }) + S.reflet(16, -114, 4, 8, { rot: 40, force: 0.7, s: 0.8 }) + (fele ? S.ligne("M14 -174L6 -154L18 -142", "#8a2a1c", 2.6) : ""),
    { rot: -12 });

/** La vapeur : elle sort d'une fiole, passe derrière lui, s'enroule au-dessus de son épaule. */
const brume = (devant, c) =>
  devant
    ? S.vapeur([[300, 412], [340, 432], [392, 414]], 7, 22, c("#c4ebf7")) + S.vapeur([[212, 414], [176, 432], [118, 434]], 9, 22, c("#c4ebf7"))
    : S.vapeur([[388, 414], [424, 360], [400, 300], [436, 244], [420, 182], [376, 186], [388, 226]], 26, 9, c("#c4ebf7"));
