// Le temple de la nuit : une nef immense, un vitrail de lune, des lanternes qui brûlent depuis mille ans. Deux dragons de
// pierre gardent l'allée ; celui de gauche a ouvert un œil.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { RELIEF: R } = S;
const NUIT = "#5a5cc0";
const OR = "#f4c45c";

export const temple_nuit = () => [S.calque("fond", mur), S.calque("vitrail", vitrail), S.calque("nef", nef), S.calque("sol", sol), S.calque("dragons", dragons), S.calque("premier", premier)];

const mur = () =>
  `<rect width="960" height="540" fill="${S.radial({ x: 480, y: 210, r: 560, ici: true }, [0, "#a9b4ff"], [0.35, "#7f86e8"], [0.7, "#4f50b4"], [1, "#373690"])}"/>` +
  // le chevet : des arcs l'un derrière l'autre
  [[250, 30, "#6f74d8"], [200, 60, "#8289e6"], [156, 86, "#969ef2"]].map(([l, y, c]) => S.trace(`M${480 - l} 400V${y + l * 0.62}Q${480 - l} ${y + 30} 480 ${y - 22}Q${480 + l} ${y + 30} ${480 + l} ${y + l * 0.62}V400Z`, c, 'opacity=".75"')).join("");

/** La rosace : une lune, douze rayons, des étoiles ; elle éclaire tout. */
function vitrail() {
  const [x, y] = [480, 158];
  const rad = (a) => (a * Math.PI) / 180;
  let petales = "";
  for (let a = 0; a < 360; a += 30) petales += `<path d="M0 -58Q15 -72 11 -92Q0 -101 -11 -92Q-15 -72 0 -58Z" fill="${["#fff0b4", "#a4e8f4", "#d8c4ff"][(a / 30) % 3]}" transform="rotate(${a + 15})"/>`;
  return (
    C.halo(x, y, 270, 250, "#c4d0ff", 0.95, "#ffffff") + S.metal(S.rond(x, y, 112) + S.rond(x, y, 102), { couleur: OR, f: 5, plus: 'fill-rule="evenodd"' }) + S.ovale(x, y, 102, 102, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, "#8f9cf8", [0.6, "#6a74e0"], "#4f56c0")) + S.place(x, y, petales) + S.metal(S.rond(x, y, 55) + S.rond(x, y, 49), { couleur: OR, f: 3, plus: 'fill-rule="evenodd"' }) + S.ovale(x, y, 49, 49, "#4a52c0") +
    S.relief(S.trace(S.croissant(x + 2, y, 36), S.droit([0, 0, 0, 1], "#fffef0", "#ffe59a")), { ...R.metal, f: 3 }) + S.trace(S.etoile(x + 20, y - 8, 9) + S.etoile(x + 8, y + 16, 6) + S.etoile(x + 30, y + 14, 5), "#fffbe0") + S.trace([0, 90, 180, 270].map((a) => S.etoile(x + 107 * Math.cos(rad(a)), y + 107 * Math.sin(rad(a)), 12, 4, 0.42)).join(""), "#fff6cc") +
    C.rayons(x, y, [[62, 5], [82, 4], [101, 4], [120, 5]], 420, "#f0f2ff", 0.5)
  );
}

/** Piliers en perspective : larges et hauts au premier plan, serrés au fond. */
function nef() {
  const pilier = (x, r, bas, c) => {
    const fut = `M${x - r} ${bas}V-10H${x + r}V${bas}Z`;
    return S.relief(S.trace(fut, S.droit([0, 0, 1, 0], ...(x < 480 ? [S.ombre(c, 0.2), c, S.clair(c, 0.45)] : [S.clair(c, 0.45), c, S.ombre(c, 0.2)]))), { ...S.RELIEF_PIERRE, f: 8, o: "#26246c" }) + S.dans(fut, S.ligne([-0.5, 0, 0.5].map((k) => `M${x + r * k} -10V${bas}`).join(""), S.ombre(c, 0.35), r * 0.13, 'opacity=".45"')) + S.metal(S.cadre(x - r * 1.16, bas - r * 0.5, r * 2.32, r * 0.5, r * 0.14) + S.cadre(x - r * 1.1, bas - r * 3.7, r * 2.2, r * 0.3, r * 0.12), { couleur: OR, f: 3 });
  };
  const lanterne = (x, y, e) => S.place(x, y, S.ligne("M0 -200V-30", OR, 3) + S.metal("M-15 -20L0 -34L15 -20Z" + S.cadre(-15, 20, 30, 7, 3), { couleur: OR, f: 3 }) + S.trace("M-13 -20H13L10 20H-10Z", S.droit([0, 0, 0, 1], "#fffbe0", "#ffc24a")) + S.ligne("M-4 -20L-3 20M4 -20L3 20", "#c9803c", 2), { e });
  return (
    pilier(322, 15, 366, "#7f84dc") + pilier(638, 15, 366, "#7f84dc") + pilier(250, 23, 386, "#6f74d0") + pilier(710, 23, 386, "#6f74d0") +
    C.lueurs([[286, 214, 28], [674, 214, 28], [196, 176, 40], [764, 176, 40]], "#ffd87a", 0.6) + lanterne(286, 214, 0.62) + lanterne(674, 214, 0.62) + lanterne(196, 176, 0.95) + lanterne(764, 176, 0.95) +
    pilier(112, 44, 420, "#5f63c4") + pilier(848, 44, 420, "#5f63c4") +
    // tentures de nuit, brodées d'étoiles
    [[-10, 1], [970, -1]].map(([x, s]) => { const d = S.courbe([[x, -20, 1], [x + s * 78, -20, 1], [x + s * 70, 90], [x + s * 50, 170], [x + s * 64, 240, 1], [x + s * 20, 262], [x, 250, 1]]); return S.etoffe(d, "#8a62c8", { ...R.tissu, f: 12, o: "#2a1a64" }) + S.trace(S.etoile(x + s * 36, 60, 10) + S.etoile(x + s * 24, 130, 7) + S.etoile(x + s * 44, 196, 9), "#ffe08a"); }).join("")
  );
}

function sol() {
  const dalle = `<rect y="360" width="960" height="182" fill="${S.droit([0, 360, 0, 540], "#a4acf4", [0.4, "#7a7fdc"], "#4a4aa8")}"/>`;
  const fuites = [-900, -560, -330, -160, -40, 40, 160, 330, 560, 900].map((d) => `M${480 + d * 0.32} 360L${480 + d * 1.2} 545`).join("");
  const ell = (rx, ry) => `M${480 - rx} 424A${rx} ${ry} 0 1 0 ${480 + rx} 424A${rx} ${ry} 0 1 0 ${480 - rx} 424Z`;
  const heures = [...Array(12).keys()].map((i) => { const a = (i * Math.PI) / 6; return `M${Math.round(480 + Math.cos(a) * 212)} ${Math.round(424 + Math.sin(a) * 40)}L${Math.round(480 + Math.cos(a) * 188)} ${Math.round(424 + Math.sin(a) * 35)}`; }).join("");
  return (
    dalle + S.ligne(fuites + "M0 380H960M0 406H960M0 442H960M0 492H960", "#dfe4ff", 2.6, 'opacity=".3"') +
    // le grand cadran incrusté dans les dalles
    S.ovale(480, 424, 260, 54, "#f4f2ff", `opacity=".7" filter="${S.flou(13, 0.4)}"`) + S.ligne(ell(226, 43) + ell(178, 33), OR, 4, 'opacity=".9"') + S.ligne(heures, OR, 5, 'opacity=".9"') + S.trace(S.etoile(480, 424, 60, 8, 0.36), OR, 'opacity=".45" transform="translate(0 343) scale(1 .19)"') +
    S.trace("M0 366H960V360H0Z", "#fff0b4", 'opacity=".45"')
  );
}

/** Un dragon assis, en pierre bleue, ailes repliées, une lanterne entre les pattes. */
function dragons() {
  const dragon = (s, ouvert) => {
    const m = (pts) => (s > 0 ? pts : S.miroir(pts, 0));
    const X = (v) => s * v;
    const pierre = (pts, f = 8, c = "#a4aaf0") => S.relief(S.trace(S.courbe(m(pts)), S.droit([0, 0, 0.4, 1], S.clair(c, 0.5), c, S.ombre(c, 0.25))), { ...S.RELIEF_PIERRE, f, o: "#2a2878" });
    return (
      S.auSol(0, 6, 92, 14) + pierre([[-66, -150], [-84, -196], [-70, -246, 1], [-44, -214], [-18, -200, 1], [-20, -170], [4, -156, 1], [-10, -110], [-40, -90]], 8, "#8a90e0") +
      pierre([[-62, 0], [-72, -60], [-52, -124], [-14, -150], [22, -132], [34, -80], [30, -20], [42, 0, 1]], 12) + S.ligne(`M${X(6)} -118Q${X(20)} -70 ${X(12)} -14`, "#5a5cc0", 5, 'opacity=".5"') +
      pierre([[-8, -130], [-14, -176], [6, -214], [42, -222], [70, -204], [98, -190], [102, -172], [84, -160], [52, -160], [34, -144], [30, -120]], 12) +
      S.metal(S.courbe(m([[2, -206], [-20, -226], [-40, -262, 1], [-6, -246], [22, -218]])), { couleur: OR, f: 5 }) +
      (ouvert ? C.lueurs([[X(48), -192, 14]], "#ffe07a", 0.9) + S.ovale(X(48), -192, 9, 8, "#fff0a0") + S.ovale(X(50), -192, 2.6, 6.4, "#3a2a7c") : S.ligne(`M${X(38)} -192q${X(10)} 7 ${X(20)} 0`, "#4a4ab0", 4)) + S.ovale(X(92), -182, 3, 2.4, "#4a4ab0") + S.ligne(`M${X(100)} -172Q${X(76)} -168 ${X(56)} -174`, "#4a4ab0", 3, 'opacity=".7"') +
      pierre([[14, 2], [20, -50], [40, -62], [54, -46], [52, -4], [66, 4, 1], [40, 9]], 8) +
      S.relief(S.trace(S.cadre(-92, 0, 184, 22, 6), S.droit([0, 0, 0, 1], "#c4c9fa", "#7f84dc")), { ...S.RELIEF_PIERRE, f: 5, o: "#2a2878" }) + S.trace([-60, -30, 0, 30, 60].map((x) => S.etoile(x, 11, 6)).join(""), OR)
    );
  };
  return S.place(206, 416, dragon(1, true), { e: 0.98 }) + S.place(754, 416, dragon(-1, false), { e: 0.98 });
}

const premier = () => {
  const bougies = [[36, 470, 1], [60, 478, 0.7], [84, 474, 0.85], [896, 474, 0.85], [922, 470, 1], [944, 480, 0.7]];
  return C.lueurs(bougies.map(([x, y, t]) => [x, y - 44 * t, 16 * t]), "#ffd87a", 0.8) + S.relief(S.trace(bougies.map(([x, y, t]) => S.cadre(x - 8 * t, y - 34 * t, 16 * t, 36 * t, 4)).join(""), "#fff3dc"), { ...R.petit, f: 3, o: "#4a3a9c" }) + S.trace(bougies.map(([x, y, t]) => S.langue([x, y - 34 * t, 22 * t, 6 * t, 1])).join(""), "#ffd24a") + S.etincelles([[330, 90, 8], [600, 60, 9], [410, 320, 6], [566, 300, 7], [150, 60, 9], [812, 330, 7]], "#fff6cc") + C.pied("#2c2a80", 0.5);
};
