// Les assassins de la secte : on ne voit que des yeux. L'un est perché sur une cheminée, l'autre s'avance sur la
// pointe des pieds, un doigt devant la bouche. Une tuile glisse, évidemment.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const ENCRE = "#4a4f86";
const SANG = "#d9455e";
const NUIT = "#1f1a48";
const GANT = "#7a4a5c";

export const assassins = () => [
  S.calque("aura", () => S.socleAcier("#8f7fb0") + toit()),
  S.calque("corps", () => S.leger(`<g transform="translate(8)">${perche()}</g><g transform="translate(-22 14) scale(.98)">${furtif()}</g>`)),
];

/** Un pan de toit, et la cheminée où l'on se poste. */
function toit() {
  let tuiles = "";
  for (let r = 0; r < 3; r += 1) for (let i = 0; i < 8 - r; i += 1) tuiles += S.cadre(176 + r * 22 + i * 47 + (r % 2) * 10, 572 - r * 17, 45, 24, 9);
  return (
    S.relief(S.trace(tuiles, "#d9705a"), { ...R.cuir, f: 5, o: "#6a1f4c" }) +
    S.relief(S.trace(S.cadre(400, 410, 132, 160, 6), S.droit([0, 0, 1, 0.2], "#d99a86", "#b56a64", "#7f4458")), { ...S.RELIEF_PIERRE, f: 8 }) + S.ligne("M404 442H528M404 474H528M404 506H528M404 538H528M444 414V442M490 414V442M422 442V474M468 442V474M512 442V474M444 474V506M490 474V506M422 506V538M468 506V538M512 506V538M444 538V568M490 538V568", "#6a3050", 2.6, 'opacity=".45"') +
    S.relief(S.trace(S.cadre(386, 392, 160, 28, 7), "#cf8a78"), { ...S.RELIEF_PIERRE, f: 5 }) +
    // la tuile qui trahit
    S.place(112, 588, S.relief(S.trace(S.cadre(-22, -12, 45, 24, 9), "#d9705a"), { ...R.cuir, f: 5, o: "#6a1f4c" }), { rot: 24 }) + S.ligne("M80 566l-10 -8M92 556l-5 -11M136 566l9 -9", "#ffffff", 4, 'opacity=".7"')
  );
}

/** Une capuche, du noir, deux fentes de lumière, une écharpe qui monte jusqu'au nez. */
function tete({ x, y, e, rot, lueur, lentille = false, plein = 1 }) {
  const cap = S.capuche({
    x: 0, y: 0, couleur: ENCRE, doublure: NUIT, lisere: "#8a90d0",
    dehors: [[-112, 78], [-124, 8], [-112, -66], [-66, -122], [-2, -150], [58, -146], [120, -176, 1], [122, -92], [130, -22], [120, 60], [84, 118], [6, 132], [-74, 118]],
    dedans: [[-92, 36], [-98, -18], [-76, -70], [-28, -96], [30, -94], [74, -62], [92, -10], [88, 42], [54, 82], [-4, 94], [-62, 80]],
    plis: [[60, -140, 100, -110, 118, -20, 8], [40, -146, 6, -130, -50, -118, 7]],
  });
  const oeil = (px, py, w, s) => {
    const d = S.courbe([[px - w, py + (s < 0 ? -6 : 4), 1], [px - w * 0.2, py - 13 * plein + (s < 0 ? 2 : 0)], [px + w, py + (s < 0 ? 4 : -8), 1], [px + w * 0.4, py + 15 * plein], [px - w * 0.5, py + 14 * plein]]);
    return S.ovale(px, py, w * 2, 34, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, lueur, 0.6], [1, lueur, 0])) + S.trace(d, S.radial({ x: 0.4, y: 0.4, r: 0.7 }, "#ffffff", [0.5, S.clair(lueur, 0.5)], lueur)) + S.ovale(px - 5, py + 1, 6, 8.5 * plein, NUIT) + S.ovale(px - 8, py - 3, 2.4, 2.8, "#ffffff");
  };
  const echarpe = S.courbe([[-104, 34], [-60, 26], [-14, 32], [44, 26], [96, 34], [112, 70], [92, 116], [30, 138], [-46, 136], [-100, 108], [-116, 68]]);
  return S.place(x, y,
    cap.fond + S.trace(S.crane(0), S.droit([0, 0, 0, 1], "#2a2460", NUIT)) + oeil(-48, -4, 30, -1) + oeil(28, -4, 35, 1) +
    (lentille ? S.metal(S.rond(28, -4, 36) + S.rond(28, -4, 26), { f: 3, plus: 'fill-rule="evenodd"' }) + S.metal(S.dentsDeRouage(62, -28, 11, 4, 8), { f: 1.5 }) + S.ligne("M10 -16Q18 -26 30 -27", "#ffffff", 5, 'opacity=".75"') : "") +
    cap.bord + S.etoffe(echarpe, SANG, { ...R.tissu, o: "#5a1040", f: 8 }) + S.dans(echarpe, S.trace([[-96, 52, -30, 78, 40, 62, 7], [-90, 86, -20, 112, 60, 96, 7], [90, 46, 60, 76, 10, 88, 6]].map(S.meche).join(""), "#6a1040", `opacity=".45" filter="${S.flou(3.4)}"`)), { e, rot });
}
const pans = (liste) => S.relief(S.trace(liste.map(S.meche).join(""), S.droit([0, 0, 1, 0.3], S.clair(SANG, 0.12), SANG, S.ombre(SANG, 0.2))), { ...R.tissu, o: "#5a1040", f: 5 });
const manche = (pts, r1, r2) => S.etoffe(S.boudin(pts, r1, r2), ENCRE, { ...R.tissu, o: "#17123f", f: 8 });
const botte = (x, y, s = 1) => S.etoffe(S.courbe([[x - s * 40, y + 8], [x - s * 30, y - 10], [x - s * 6, y - 22], [x + s * 18, y - 20], [x + s * 22, y + 2], [x + s * 16, y + 10], [x - s * 34, y + 11]]), GANT, { ...R.cuir, f: 5 });
/** Dague courte et courbe. */
const dague = (x, y, rot, e = 1) => S.epee({ x, y, rot, e, l: 128, w: 9, courbure: 20, base: 18, poignee: 16, couleur: "#cfd6f0", cuir: SANG, pommeau: 6, garde: S.metal(S.cadre(-18, -23, 36, 9, 4), { f: 3 }) });

/** Devant : sur la pointe des pieds. */
function furtif() {
  const corps = S.courbe([[172, 380], [216, 352], [276, 356], [318, 398], [326, 470], [300, 520], [236, 530], [186, 506], [166, 440]]);
  return (
    pans([[290, 366, 372, 366, 430, 316, 19], [288, 380, 360, 400, 402, 376, 15]]) +
    manche([[284, 500], [330, 528], [340, 566]], 27, 17) + botte(344, 578) + manche([[216, 496], [190, 540], [194, 566]], 28, 17) + botte(196, 584) +
    manche([[298, 396], [356, 430], [366, 486]], 25, 17) + dague(370, 500, 118) + S.poing({ x: 368, y: 498, t: 1.1, rot: 28, couleur: GANT, matiere: R.cuir }) +
    S.etoffe(corps, ENCRE, { ...R.tissu, o: "#17123f", f: 12 }) + S.dans(corps, S.ligne("M190 372L322 500M316 392L176 484", S.ombre(GANT, 0.1), 15) + S.ligne("M190 368L322 496M316 388L176 480", S.clair(GANT, 0.25), 6)) +
    S.etoffe(S.courbe([[172, 484], [246, 502], [322, 480], [324, 502], [246, 526], [176, 508]]), SANG, { ...R.tissu, o: "#5a1040", f: 5 }) + S.fiole({ x: 288, y: 528, r: 15, rot: -8, couleur: "#8fe070" }) + S.metal(S.rond(250, 436, 17), { f: 3 }) + S.trace(S.croissant(252, 436, 9), NUIT) +
    tete({ x: 238, y: 276, e: 1.02, rot: -5, lueur: "#ffd84a" }) +
    // « chut »
    manche([[186, 396], [120, 428], [128, 372]], 25, 16) + S.place(140, 352, S.relief(S.trace(S.boudin([[4, -8], [16, -54]], 10, 8), GANT) + S.trace(S.courbe([[-24, -16], [-4, -26], [20, -18], [26, 6], [16, 26], [-12, 28], [-28, 10]]), GANT), { ...R.cuir, f: 5 }) + S.ligne("M-22 -8Q-8 -14 2 -8M-24 4Q-10 -2 0 4M-20 15Q-8 10 0 15", "#3a1f38", 2.6, 'opacity=".6"') + S.relief(S.trace(S.boudin([[20, 10], [6, -4], [-10, -4]], 9, 7), S.clair(GANT, 0.08)), { ...R.cuir, f: 3 }), { rot: 12 })
  );
}

/** Sur la cheminée, accroupi, l'arbalète à remontoir sur le genou. */
function perche() {
  const corps = S.courbe([[404, 296], [446, 268], [506, 274], [540, 316], [544, 372], [508, 396], [436, 396], [402, 364]]);
  return (
    pans([[506, 268, 574, 246, 616, 176, 18], [512, 282, 586, 280, 630, 244, 15]]) +
    manche([[518, 356], [560, 348], [540, 392]], 25, 18) + botte(526, 394) + S.etoffe(corps, ENCRE, { ...R.tissu, o: "#17123f", f: 12 }) + manche([[440, 366], [400, 344], [412, 390]], 25, 18) + botte(410, 394) +
    S.etoffe(S.courbe([[416, 352], [474, 366], [536, 350], [538, 368], [474, 386], [414, 370]]), SANG, { ...R.tissu, o: "#5a1040", f: 5 }) +
    tete({ x: 462, y: 192, e: 0.86, rot: 6, lueur: "#8ff06a", lentille: true, plein: 0.85 }) + arbalete() +
    manche([[520, 310], [552, 344], [500, 344]], 21, 14) + S.poing({ x: 494, y: 342, t: 0.95, rot: 80, couleur: GANT, matiere: R.cuir }) + S.poing({ x: 420, y: 326, t: 0.9, rot: -80, couleur: GANT, matiere: R.cuir, s: 1 })
  );
}
const arbalete = () =>
  S.place(446, 336,
    S.ligne("M-52 -56L-6 0L-52 56", "#fff6dc", 2.6) + S.relief(S.ligne("M-52 -58Q-78 -26 -78 0T-52 58", "#8a5236", 12), { ...R.cuir, f: 3 }) +
    S.etoffe(S.cadre(-88, -9, 186, 18, 7), "#a5663c", { ...R.cuir, f: 5 }) + S.metal("M-120 0L-98 -9V9Z", { couleur: P.acier, f: 1.5 }) + S.ligne("M-98 0H-10", "#e8d5b4", 4) + S.rouage({ x: 14, y: -4, r: 17, dents: 9 }) + S.metal(S.cadre(-76, -13, 14, 26, 4), { f: 3 }), { rot: -8, e: 0.96 });
