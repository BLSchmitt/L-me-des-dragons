// Hermance, la porte-étendard : la quarantaine, le crâne ras, un sourire de grande sœur. L'étendard déchiré du
// bataillon des fantassins claque derrière elle ; elle ne l'a jamais lâché.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#8a563c";
const BRIQUE = "#c94f3d";
const TETE = { y: 208, e: 0.92 };
const VISAGE = [[0, -108], [52, -98], [87, -58], [94, -4], [88, 42], [68, 82], [34, 107], [0, 113]];

export function veteran_porte_etendard({ wounded = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.2) : PEAU;
  const tete = { ...TETE, rot: wounded ? 5 : -3 };
  return [
    S.calque("fond", () => S.studio({ teinte: "#f3cd8c", chaud: "#fffbee", terne: wounded ? 0.45 : 0 })),
    S.calque("aura", () => S.socle({ plateau: "#c98a3c", r: 106 })),
    S.calque("cape", () => etendard(c, wounded)),
    S.calque("corps", () =>
      S.jambes({ ecart: 27, l: 18, couleur: c("#6a5568"), bottes: c("#5a3a36") }) +
      S.bras({ points: [[200, 344], [162, 376], [194, 404]], r: 18, couleur: c(BRIQUE), peau }) +
      S.bras({ points: [[312, 344], [352, 380], [350, 350]], r: 18, couleur: c(BRIQUE), peau }) +
      S.relief(S.trace(S.cadre(237, 296, 38, 42, 12), peau), { ...S.PEAU_SOMBRE, f: 8 }) + S.dans(S.cadre(237, 296, 38, 42, 12), S.occlusion("M230 290H282V322Q256 332 230 322Z", { s: 5, force: 0.6, couleur: "#33122e" })) +
      S.torse({ l: 62, t: 46, haut: 326, couleur: c(BRIQUE) })),
    S.calque("tenue", () => armure(c)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#6b3a1e", tour: 4, forme: VISAGE, oreilles: { x: 93, y: 20 },
        yeux: { w: 25, h: 25, y: 20, ecart: 42, femme: true, cils: 6, ouvertG: 0.86, ouvertD: wounded ? 0.36 : 0.86, rire: 0.5 },
        sourcils: { couleur: "#2a1a26", e: 7, l: 42, y: -20, humeur: wounded ? 6 : -2 },
        nez: { t: 1.12, y: 46 },
        bouche: { sorte: wounded ? "neutre" : "sourire", l: wounded ? 16 : 24, y: 75, levre: c("#a8483f") },
        dessous: crane(tete) + S.rides({ peau, tour: 4, front: 0, poches: true, sillons: false, ecart: 42, w: 25, force: 0.42 }),
        joues: wounded ? 0.12 : 0.3,
      }) + anneaux(tete, wounded)),
    S.calque("arme", () => S.poing({ x: 350, y: 348, t: 0.98, couleur: peau, rot: 12, matiere: S.PEAU_SOMBRE })),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -56, l: 94, noeud: -1 }) + S.pansement(302, 268, { rot: -16 })),
  ].filter(Boolean);
}

/** Cheveux ras : une ombre veloutée au front net, dégradée aux tempes, une raie rasée. */
function crane() {
  const d = S.courbe(S.symetrique(VISAGE));
  const ras = S.courbe([[-104, 6, 1], [-110, -60], [-60, -120], [0, -126], [60, -120], [110, -60], [104, 6, 1], [84, -14], [76, -48], [52, -66], [0, -70], [-52, -66], [-76, -48], [-84, -14]]);
  let grain = "";
  for (let i = 0; i < 46; i += 1) {
    const a = Math.PI + ((i * 0.618) % 1) * Math.PI;
    const r = 82 + ((i * 29) % 22);
    grain += S.rond(Math.cos(a) * r * 0.92, Math.sin(a) * r * 1.0 + 2, 1.3);
  }
  return S.dans(d, S.trace(ras, "#24162a", `opacity=".78" filter="${S.flou(2.2)}"`) + S.ovale(-34, -88, 30, 11, "#b9a6d8", `opacity=".4" filter="${S.flou(5)}" transform="rotate(-18 -34 -88)"`) + S.dans(ras, S.trace(grain, "#cbb6e0", 'opacity=".3"')) + S.ligne("M50 -100L74 -52", S.clair(PEAU, 0.1), 3.4, 'opacity=".8"'));
}

/** Grands anneaux de laiton. */
const anneaux = ({ x = 256, y, e, rot }) =>
  S.place(x, y, [-1, 1].map((s) => S.metal(S.rond(s * 104, 58, 19) + S.rond(s * 104, 58, 12.5), { f: 3, plus: 'fill-rule="evenodd"' })).join(""), { e, rot });

/** L'étendard : hampe sur l'épaule, drap déchiré qui passe derrière la tête, rouage d'or du bataillon. */
function etendard(c, dechire) {
  const drap = [[411, 70, 1], [366, 76], [310, 50], [240, 34], [168, 52], [106, 48], [56, 74, 1], [84, 98, 1], [46, 124, 1], [84, 150, 1], [40, 182, 1], [86, 202, 1], [60, 238, 1], [116, 240], [180, 226], [260, 244], [330, 244], [372, 236, 1]];
  const rouge = c(BRIQUE);
  const or = c("#f4bf55");
  return (
    S.place(350, 350, S.hampe(300, 92, 13, c("#a86f45")), { rot: 13 }) +
    S.drapeau(drap, rouge, {
      plis: [[360, 40, 340, 130, 350, 250, 14], [262, 20, 280, 120, 262, 256, 15], [170, 30, 150, 120, 166, 240, 14], [100, 40, 92, 120, 108, 240, 10]],
      bande: S.ligne("M424 96Q370 104 310 78Q240 62 168 80Q104 76 40 100", or, 9) + S.ligne("M384 212Q330 220 260 220Q180 202 116 216Q90 216 50 220", or, 9),
      motif: S.trace(S.dentsDeRouage(120, 142, 27, 7, 10) + S.rond(120, 142, 13), or, 'fill-rule="evenodd"') + S.trace(S.courbe([[196, 60], [212, 74], [206, 92], [190, 82]]) + S.courbe([[352, 182], [368, 178], [372, 194], [358, 200]]) + (dechire ? S.courbe([[170, 190], [196, 172], [214, 196], [190, 214]]) + S.courbe([[330, 90], [352, 84], [356, 112], [336, 118]]) : ""), "#4a1c33", 'opacity=".75"'),
    }) +
    S.place(350, 350, S.metal("M-11 -304L0 -340L11 -304L0 -292Z", { f: 3 }) + S.metal(S.cadre(-11, -298, 22, 12, 4), { f: 3 }), { rot: 13 })
  );
}

/** Plastron de fantassin, cabossé et bien entretenu ; écharpe sur l'épaule. */
const armure = (c) =>
  S.etoffe(S.courbe([[204, 398, 1], [256, 404], [308, 398, 1], [314, 430, 1], [286, 424, 1], [256, 436, 1], [226, 424, 1], [198, 430, 1]]), c(BRIQUE), { ...R.tissu, f: 8 }) +
  S.plastron({ haut: 334, bas: 410, l: 55, couleur: c("#bcc8da") }) +
  S.dans(S.cadre(200, 330, 112, 66, 10), S.ovale(284, 362, 9, 6, "#5b6890", `opacity=".5" filter="${S.flou(2.2)}"`) + S.ligne("M226 376L240 360", "#5b6890", 1.8, 'opacity=".6"')) +
  S.etoffe(S.cadre(208, 400, 96, 12, 5), c(P.cuirSombre), { ...R.cuir, f: 3 }) + S.metal(S.cadre(247, 397, 18, 18, 4), { f: 3 }) +
  S.epauliere({ x: 202, y: 346, s: -1, t: 0.78, couleur: "#bcc8da", bord: P.laiton }) + S.epauliere({ x: 310, y: 346, s: 1, t: 0.78, couleur: "#bcc8da", bord: P.laiton });
