// La ville au crépuscule : les fenêtres s'allument, la grande horloge veille, un chat surveille la place. Le ciel est rose,
// les cheminées fument droit : il fera beau demain.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { PALETTE: P, RELIEF: R } = S;

export const ville = () => [S.calque("fond", ciel), S.calque("lointain", lointain), S.calque("place", place), S.calque("maisons", maisons), S.calque("premier", premier)];

const ciel = () =>
  C.ciel([[0, "#6a62c8"], [0.35, "#b078d4"], [0.62, "#f79bb4"], [0.85, "#ffcf9c"], [1, "#ffe6b4"]], 360) + C.halo(480, 330, 420, 190, "#ffd9a0", 0.9, "#fff6d0") +
  C.etoiles([[60, 40, 1.8], [130, 96, 1.4], [300, 34, 1.8], [380, 70, 1.4], [600, 40, 1.6], [860, 60, 1.6], [720, 30, 1.4]], [[212, 62, 9], [640, 86, 8], [806, 34, 10]]) +
  C.cumulus(330, 176, 0.7, "#f2a4c8", "#ffe0d0", "#9a5cc0", 0.8) + C.cumulus(664, 146, 0.85, "#e898cc", "#ffd6d0", "#8a54bc", 0.8) + dirigeable();

/** Un dirigeable rentre au port. */
const dirigeable = () =>
  S.place(384, 112, S.relief(S.trace(S.courbe([[-46, 0], [-26, -16], [10, -19], [38, -8], [50, 0], [38, 8], [10, 17], [-26, 15]]), S.droit([0, 0, 0, 1], "#ffe6c0", "#f0a08c", "#b86a9c")), { ...R.tissu, f: 5 }) + S.trace("M40 -4L60 -16V14L40 6Z", "#d9708c") + S.ligne("M-22 -15Q-12 0 -22 14M8 -18Q18 0 8 16", "#c9707c", 2.4, 'opacity=".7"') + S.relief(S.trace(S.cadre(-14, 22, 30, 9, 4), "#8a5a7c"), { ...R.petit, f: 1.5 }) + S.ligne("M-10 15V22M12 15V22", "#8a5a7c", 1.8) + S.ovale(-7, 27, 2, 2, "#ffe08a") + S.ovale(2, 27, 2, 2, "#ffe08a") + S.ovale(10, 27, 2, 2, "#ffe08a"), { e: 0.9, rot: -4 });

function lointain() {
  // toits en silhouettes : deux rangs
  const toits = (liste) => liste.map(([x, l, h, t]) => (t ? `M${x} 380V${h + 26}L${x + l / 2} ${h - 16}L${x + l} ${h + 26}V380Z` : `M${x} 380V${h}H${x + l}V380Z`)).join("");
  const t1 = toits([[250, 46, 266, 1], [292, 38, 282, 0], [326, 50, 250, 1], [372, 40, 278, 1], [540, 44, 270, 1], [580, 52, 252, 1], [628, 40, 280, 0], [664, 56, 262, 1]]) + S.cadre(344, 232, 9, 30, 2) + S.cadre(606, 226, 9, 34, 2) + "M438 380V270Q438 236 450 214Q462 236 462 270V380Z";
  return (
    `<g filter="${S.flou(1.4, 0.1)}">` + C.argile(t1, "#d490c8", "#e8a0b8", 5, "#8a4cb0") + "</g>" + S.trace([[268, 312], [348, 296], [354, 318], [392, 316], [560, 308], [602, 292], [598, 316], [646, 306], [690, 302]].map(([x, y]) => S.cadre(x - 3, y, 6, 9, 2)).join(""), "#fff0b0", 'opacity=".9"') +
    horloge()
  );
}

/** La grande horloge : pâle, haute, dans l'axe. */
function horloge() {
  const mur = (d, f = 8) => S.relief(S.trace(d, S.droit([0, 0, 1, 0.15], "#fff0e0", "#f0c0c8", "#c08cc4")), { ...S.RELIEF_PIERRE, f, o: "#7a3f94" });
  return (
    mur("M452 380V134H532V380Z") + S.ligne("M452 246H532M452 316H532", "#b87ab8", 4, 'opacity=".5"') + S.relief(S.trace("M438 138L492 30L546 138Z", S.droit([0, 0, 1, 0.3], "#8a78d8", "#5a4aa8")), { ...R.cuir, f: 8 }) + S.metal("M488 36L492 2L496 36Z", { f: 1.5 }) + mur(S.cadre(440, 132, 104, 14, 5), 3) +
    C.lueurs([[492, 194, 46]], "#ffe49a", 0.7) + S.metal(S.rond(492, 194, 37), { f: 5 }) + S.ovale(492, 194, 29, 29, S.radial({ x: 0.45, y: 0.4, r: 0.7 }, "#fffef0", [0.6, "#fff0b8"], "#ffcf6a")) + S.ligne([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return `M${(492 + c * 25).toFixed(1)} ${(194 + s * 25).toFixed(1)}L${(492 + c * 21).toFixed(1)} ${(194 + s * 21).toFixed(1)}`; }).join(""), "#8a4a6c", 2.4) + S.ligne("M492 194L504 182M492 194L478 180", "#5a2f5c", 4) + S.rivet(492, 194, 3.4) +
    S.trace(["M474 300V280A8 8 0 0 1 490 280V300Z", "M496 300V280A8 8 0 0 1 512 280V300Z"].join(""), "#ffd98a") + S.trace("M480 380V352A12 12 0 0 1 504 352V380Z", "#8a5a94")
  );
}

function maison({ x, y, l, h, toit, mur, tuile, fen = [], porte = null, bois = "#8a5470" }) {
  const corps = `M${x} ${y}V${y - h}H${x + l}V${y}Z`;
  const pan = S.courbe([[x - 22, y - h + 12, 1], [x + 14, y - h - toit * 0.62], [x + 26, y - h - toit, 1], [x + l - 26, y - h - toit, 1], [x + l - 14, y - h - toit * 0.62], [x + l + 22, y - h + 12, 1]], { souplesse: 0.5 });
  let tuiles = "";
  for (let r = 1; r < 5; r += 1) for (let i = 0; i < l / 26 + 2; i += 1) tuiles += `M${x - 20 + i * 27 + (r % 2) * 13} ${Math.round(y - h - toit + (r * toit) / 4.6)}q13 11 26 0`;
  return (
    S.relief(S.trace(corps, S.droit([0, 0, 1, 0.3], S.clair(mur, 0.35), mur, S.ombre(mur, 0.2))), { ...R.tissu, f: 8, o: "#5a2f7c" }) +
    S.dans(corps, S.ligne(`M${x + 5} ${y - h}V${y}M${x + l - 5} ${y - h}V${y}M${x} ${y - h * 0.5}H${x + l}M${x + l * 0.36} ${y - h}V${y - h * 0.5}M${x + l * 0.68} ${y - h}V${y - h * 0.5}`, bois, 9) + S.trace(`M${x} ${y - h}h${l}v22h-${l}z`, "#4a2468", `opacity=".45" filter="${S.flou(5)}"`)) +
    fen.map(([a, b, w = 20, k = 26]) => C.fenetre(x + a, y - b, w, k, bois)).join("") + (porte ? S.relief(S.trace(`M${x + porte - 17} ${y}V${y - 38}A17 17 0 0 1 ${x + porte + 17} ${y - 38}V${y}Z`, "#b0605c"), { ...R.cuir, f: 5 }) + S.rivet(x + porte + 9, y - 22, 3) : "") +
    S.relief(S.trace(pan, S.droit([0, 0, 0, 1], S.clair(tuile, 0.25), S.ombre(tuile, 0.1))), { ...R.cuir, f: 8, o: "#4a1f64" }) + S.dans(pan, S.ligne(tuiles, S.ombre(tuile, 0.42), 3, 'opacity=".55"'))
  );
}
const cheminee = (x, y, h, c = "#c9788a") => S.relief(S.trace(S.cadre(x - 11, y - h, 22, h, 3) + S.cadre(x - 15, y - h - 6, 30, 11, 4), c), { ...S.RELIEF_PIERRE, f: 5, o: "#5a2468" });
function maisons() {
  return (
    cheminee(66, 116, 52) + cheminee(202, 172, 40) + S.vapeur([[66, 54], [76, 24], [62, -10]], 9, 16, "#ffd9dc", 0.7) + S.vapeur([[202, 124], [212, 98], [200, 72], [208, 48]], 7, 14, "#ffd9dc", 0.7) +
    maison({ x: 168, y: 396, l: 118, h: 160, toit: 74, mur: "#f6c9b4", tuile: "#8a62c0", fen: [[34, 124], [84, 124], [82, 56]], porte: 34 }) + maison({ x: -30, y: 408, l: 184, h: 210, toit: 92, mur: "#ffdcb8", tuile: "#e0685f", fen: [[62, 164, 24, 30], [104, 164, 24, 30], [148, 164, 20, 30], [142, 62, 34, 38]], porte: 78 }) +
    cheminee(760, 182, 46) + cheminee(912, 118, 54) + S.vapeur([[912, 56], [902, 30], [914, -6]], 9, 16, "#ffd9dc", 0.7) +
    maison({ x: 676, y: 396, l: 122, h: 150, toit: 76, mur: "#f2c0c8", tuile: "#4f8fa8", fen: [[36, 116], [36, 52]], porte: 86 }) + maison({ x: 812, y: 408, l: 190, h: 208, toit: 90, mur: "#ffe0c4", tuile: "#d9608c", fen: [[42, 162, 24, 30], [84, 162, 24, 30], [128, 162, 20, 30], [48, 62, 34, 38]], porte: 112 }) +
    enseigne() + chat()
  );
}
/** L'enseigne de l'horloger. */
const enseigne = () => S.ligne("M812 268H758M776 268V282", "#6a3f74", 5) + S.rouage({ x: 776, y: 297, r: 20, dents: 11, trou: 7, rayons: 5 });
const chat = () => S.trace(S.courbe([[222, 160], [218, 142], [224, 128], [222, 114, 1], [230, 120], [238, 113, 1], [240, 128], [246, 144], [246, 160]]) + S.boudin([[244, 156], [262, 152], [262, 136]], 3.4, 2.4), "#3a2468") + S.ovale(227, 126, 1.8, 2.2, "#ffe08a") + S.ovale(235, 126, 1.8, 2.2, "#ffe08a");

function place() {
  let paves = "";
  for (let r = 0; r < 7; r += 1) { const y = 392 + r * r * 2.2 + r * 9; for (let i = -7; i <= 7; i += 1) { const w = 40 + r * 13; paves += `M${Math.round(480 + (i + (r % 2) * 0.5) * w - w * 0.44)} ${Math.round(y)}q${Math.round(w * 0.44)} -${5 + r} ${Math.round(w * 0.88)} 0`; } }
  return `<rect y="372" width="960" height="170" fill="${S.droit([0, 372, 0, 540], "#f2b4b0", [0.4, "#c98cc0"], "#8a68b8")}"/>` + S.ligne(paves, "#ffe0d0", 4, 'opacity=".38"') + S.ligne(paves, "#6a3f9c", 4, 'opacity=".22" transform="translate(0 5)"') + C.arene("#ffe6b8", 0.75, 410);
}

/** Deux réverbères, une guirlande de fanions. */
const reverbere = (x, y) => S.auSol(x, y + 2, 26, 6) + C.lueurs([[x, y - 146, 32]], "#ffdf8a", 0.75) + S.relief(S.trace(`M${x - 5} ${y}L${x - 3} ${y - 126}H${x + 3}L${x + 5} ${y}ZM${x - 13} ${y + 3}Q${x} ${y - 16} ${x + 13} ${y + 3}Z`, "#5a4a94"), { ...R.acier, f: 3 }) + S.trace(`M${x - 12} ${y - 164}H${x + 12}L${x + 8} ${y - 128}H${x - 8}Z`, S.droit([0, 0, 0, 1], "#fffbe0", "#ffcf5a")) + S.metal(`M${x - 16} ${y - 162}L${x} ${y - 180}L${x + 16} ${y - 162}Z` + S.cadre(x - 10, y - 130, 20, 7, 3), { couleur: "#6a5aa8", f: 3 });
const premier = () => {
  const fils = "M286 214Q380 272 452 206M532 206Q620 276 690 214";
  const fanions = [[312, 229, 10], [340, 240, 6], [370, 243, 0], [400, 238, -14], [428, 224, -30], [556, 224, 30], [584, 238, 14], [614, 243, 0], [644, 238, -10], [670, 226, -16]].map(([x, y, r], i) => `<path d="M-8 0H8L0 17Z" fill="${["#ffd34d", "#5fc4c0", "#ff7f6a", "#fff0d8"][i % 4]}" transform="translate(${x} ${y}) rotate(${r})"/>`).join("");
  return S.ligne(fils, "#8a5a9c", 2.4) + S.relief(fanions, { ...R.petit, f: 1.5 }) + reverbere(322, 420) + reverbere(652, 420) + C.pied("#5a3f9c", 0.5);
};
