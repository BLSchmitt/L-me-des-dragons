// Le cadre des portraits : une lunette de montre en laiton, incrustée d'un cercle d'émail qui dit l'état.
// Émail turquoise (intact), ambre (rayé), orange (brisé), rouge (grave) : la bande se lit à 64 px avant même les dégâts.
// Trou de rayon 212, matière de 212 à 246, ornements jusqu'à 256.
import * as S from "./style.mjs";

const C = 256;
const pt = (a, r) => [C + Math.cos((a * Math.PI) / 180) * r, C + Math.sin((a * Math.PI) / 180) * r]; // 0° à droite, -90° en haut
const xy = ([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`;
const arcDe = (a, b, r) => `M${xy(pt(a, r))}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${xy(pt(b, r))}`;

const ETATS = {
  intact: { metal: "#f0b648", email: "#2fd0b4", morceaux: [[-90, 270]] },
  raye: { metal: "#dea548", email: "#f7c62e", morceaux: [[-90, 270]] },
  brise: { metal: "#c98d4a", email: "#ff8a2a", morceaux: [[-24, 306, 0, 0, 0]] },
  grave: { metal: "#a06d56", email: "#ff3d36", morceaux: [[-66, 28, 3, -2, 2], [36, 118, -1, 3, -1.5], [124, 200, -3, 1, 2], [214, 286, -1, -3, -2.5]] },
};

/** Un morceau d'anneau, aux bouts cassés s'il n'est pas entier. */
function segment(a, b) {
  if (b - a >= 360) return `${S.rond(C, C, 246)}${S.rond(C, C, 212)}`;
  const casse = (ang, sens) => [246, 238, 231, 222, 212].map((r, i) => xy(pt(ang + sens * [0, 2.6, -0.8, 2.2, 0.4][i], r)));
  const [fin, debut] = [casse(b, -1), casse(a, 1).reverse()];
  return `M${xy(pt(a, 246))}A246 246 0 ${b - a > 180 ? 1 : 0} 1 ${fin[0]}L${fin.slice(1).join("L")}A212 212 0 ${b - a > 180 ? 1 : 0} 0 ${debut[0]}L${debut.slice(1).join("L")}Z`;
}

/** Profil bombé de la lunette, puis lumière du studio (clair en haut à gauche, ombre en bas à droite). */
function anneau(d, metal, entier) {
  const k = (r) => r / 246;
  const O = S.ombre(S.melange(metal, "#a5401c", 0.3), 0.34);
  const profil = S.radial({ x: C, y: C, r: 246, ici: true }, [k(212), O], [k(215), S.clair(metal, 0.75)], [k(219), metal], [k(221), O], [k(237), O], [k(238.5), S.clair(metal, 0.5)], [k(241), S.clair(metal, 0.2)], [k(244), metal], [1, O]);
  const plus = entier ? 'fill-rule="evenodd"' : "";
  return (
    S.relief(S.trace(d, profil, plus), { ...S.RELIEF.metal, f: 1.5, fl: 0.7 }) +
    S.trace(d, S.droit([70, 60, 440, 460], [0, "#fff8dc", 0.62], [0.36, "#fff8dc", 0], [0.6, "#8a2f3c", 0], [1, "#6a2348", 0.36]), plus)
  );
}

export function frame({ band = "intact", tier = "simple" } = {}) {
  const E = ETATS[band];
  const orne = tier === "orne";
  const entier = E.morceaux.length === 1 && E.morceaux[0][1] - E.morceaux[0][0] >= 360;
  const grave = band === "grave";
  const morceau = ([a, b, dx = 0, dy = 0, rot = 0]) => {
    const d = segment(a, b);
    const [r1, r2] = entier ? [0, 359.9] : [a + 2.5, b - 2.5];
    const email = arcDe(r1, r2, 229);
    const contenu =
      (orne ? dents(a, b, E.metal) : "") +
      anneau(d, E.metal, entier) +
      S.ligne(email, S.ombre(E.email, 0.4), 14, 'stroke-linecap="butt"') +
      S.ligne(email, S.droit([90, 70, 420, 440], S.clair(E.email, 0.55), [0.4, E.email], S.ombre(E.email, 0.22)), 11, 'stroke-linecap="butt"') +
      S.ligne(arcDe(r1, r2, 232), "#ffffff", 2, 'opacity=".45" stroke-linecap="butt"') +
      (orne ? reperes(a, b) : clous(a, b, E.metal));
    return dx || dy || rot ? `<g transform="translate(${dx} ${dy}) rotate(${rot} ${C} ${C})">${contenu}</g>` : contenu;
  };
  return [
    grave &&
      S.calque("aura", () =>
        S.dans(`${S.rond(C, C, 256)}M44 256a212 212 0 1 1 424 0a212 212 0 1 1 -424 0Z`, S.ligne(S.rond(C, C, 232), "#ff4a30", 34, `filter="${S.flou(5, 0.1)}" opacity=".95"`) + S.ligne(S.rond(C, C, 230), "#ffb347", 8, `filter="${S.flou(3.4, 0.1)}" opacity=".9"`))),
    S.calque("corps", () => E.morceaux.map(morceau).join("") + reflets(band)),
    orne && S.calque("accessoire", () => cadran(E, band) + couronne(E.metal, grave)),
    band !== "intact" && S.calque("blessure", () => degats(band)),
  ].filter(Boolean);
}

/** Dents de rouage au bord extérieur. */
function dents(a, b, metal) {
  let d = "";
  for (let t = Math.ceil(a / 10) * 10 + 5; t < b - 3; t += 10) d += `M${xy(pt(t - 2.7, 243))}L${xy(pt(t - 2, 255))}L${xy(pt(t + 2, 255))}L${xy(pt(t + 2.7, 243))}Z`;
  return S.relief(S.trace(d, S.droit([70, 60, 440, 460], S.clair(metal, 0.6), [0.5, metal], S.ombre(metal, 0.4))), { ...S.RELIEF.metal, f: 1.5 });
}
/** Rivets du cadre simple, repères d'heures du cadre orné. */
const clous = (a, b, metal) => [-90, -45, 0, 45, 90, 135, 180, 225].filter((t) => t > a + 5 && t < b - 5 || (t + 360 > a + 5 && t + 360 < b - 5) || b - a >= 360).map((t) => S.rivet(...pt(t, 229), 8.5, S.clair(metal, 0.12))).join("");
const reperes = (a, b) => {
  let d = "";
  for (let t = 0; t < 360; t += 30) for (const u of [t - 90, t + 270]) if ((u > a + 4 && u < b - 4) && t !== 0 && t !== 180) d += `M${xy(pt(u, 224.5))}L${xy(pt(u, 233.5))}`;
  return S.ligne(d, "#fffbe8", 5);
};

const reflets = (band) =>
  S.ligne(arcDe(-152, -118, 241.5), "#ffffff", 4, `opacity="${band === "grave" ? 0.5 : 0.95}" filter="${S.flou(1.4, 0.1)}"`) +
  S.ligne(arcDe(200, 206, 241.5), "#ffffff", 4, `opacity=".7" filter="${S.flou(1.4, 0.4)}"`) +
  S.ligne(arcDe(24, 58, 243), "#dcecff", 2.4, `opacity=".7" filter="${S.flou(0.8, 0.1)}"`);

/** Petit cadran de montre au pied du cadre. */
function cadran(E, band) {
  const y = 488;
  const casse = band === "brise" || band === "grave";
  return (
    S.ovale(C + 2, y + 3, 24, 24, "#3a1a40", `opacity=".4" filter="${S.flou(2.2)}"`) +
    S.metal(S.rond(C, y, 23) + S.rond(C, y, 16.5), { couleur: E.metal, f: 3, plus: 'fill-rule="evenodd"' }) +
    S.trace(S.rond(C, y, 17), S.radial({ x: 0.4, y: 0.3, r: 0.8 }, "#fffef8", "#f3e6cf", "#d3bfb8")) +
    S.ligne(`M${C} ${y - 13}v2.5M${C} ${y + 13}v-2.5M${C - 13} ${y}h2.5M${C + 13} ${y}h-2.5`, "#6b4a5e", 2) +
    S.ligne({ intact: `M${C} ${y}L${C - 6} ${y - 7}M${C} ${y}L${C + 7} ${y - 9}`, raye: `M${C} ${y}L${C + 8} ${y - 2}M${C} ${y}L${C + 2} ${y - 11}`, brise: `M${C} ${y}L${C + 5} ${y + 6}M${C} ${y}L${C + 10} ${y - 4}`, grave: `M${C} ${y}L${C - 3} ${y + 8}M${C} ${y}L${C - 1} ${y + 11}` }[band], "#3a2350", 3) +
    S.rivet(C, y, 2.6) +
    (casse ? S.ligne(`M${C - 12} ${y - 10}L${C - 4} ${y - 4}L${C - 7} ${y + 3}L${C + 2} ${y + 14}M${C - 4} ${y - 4}L${C + 11} ${y - 9}`, "#7d5a72", 1.4) : "") +
    S.reflet(C - 6, y - 8, 6, 3.4, { rot: -35, force: 0.9, s: 0.8 })
  );
}

/** Petite couronne de laiton, au sommet. */
function couronne(metal, cassee) {
  const m = S.clair(S.melange(metal, "#ffc23a", 0.35), 0.1);
  const d = cassee
    ? "M206 45L196 14L224 30L234 12L246 25L258 24L264 30L280 4L290 29L316 14L306 45Q256 60 206 45Z"
    : "M206 45L196 14L224 29L236 3L256 24L276 3L288 29L316 14L306 45Q256 60 206 45Z";
  return (
    S.trace(d, "#3a1a40", `opacity=".45" filter="${S.flou(3.4)}" transform="translate(3 6)"`) +
    S.metal(d, { couleur: m, f: 3, plus: `stroke="${m}" stroke-width="4"` }) +
    S.metal("M204 37Q256 51 308 37L306 48Q256 63 206 48Z", { couleur: metal, f: 3 }) +
    (cassee ? "" : S.rivet(236, 6, 5, "#5ee0ff")) + S.rivet(276, 6, 5, "#5ee0ff") + S.rivet(197, 15, 4.5, "#5ee0ff") + S.rivet(315, 15, 4.5, "#5ee0ff") +
    S.trace("M256 29L264 38L256 48L248 38Z", S.radial({}, "#ffd9d2", "#ff5f6a", "#c22a5a")) + S.reflet(222, 36, 7, 3, { rot: 20, s: 1.4 })
  );
}

/** Rayures, fissures, éclats. Une entaille = un trait sombre et son arête claire. */
function degats(band) {
  const entaille = (d, e) => S.ligne(d, "#fff3cf", e, 'opacity=".75" transform="translate(-1.4 -1.4)"') + S.ligne(d, band === "grave" ? "#5a1626" : "#5a2c3c", e);
  // Fissure : large au bord extérieur, elle se perd vers le trou.
  const fissure = (a, s = 1) => {
    const axe = [0, 0.9, -0.5, 0.7, -0.2, 0.5];
    const bord = (k) => axe.map((p, i) => xy(pt(a + s * p + k * (1.05 - i * 0.19), 246 - i * 6.6)));
    return `M${bord(-1).join("L")}L${bord(1).reverse().join("L")}Z`;
  };
  const fendre = (l) => {
    const d = l.map(([a, s]) => fissure(a, s)).join("");
    const branches = l.map(([a, s]) => `M${xy(pt(a - s * 0.4, 233))}L${xy(pt(a + s * 2.6, 226))}L${xy(pt(a + s * 3, 219))}`).join("");
    const noir = band === "grave" ? "#5a1626" : "#5a2c3c";
    return S.trace(d, "#fff3cf", `opacity=".8" transform="translate(-1.6 -1.6)"`) + S.ligne(branches, noir, 1.8) + S.trace(d, noir, `stroke="${noir}" stroke-width="1"`) + (band === "grave" ? S.trace(d, "#ff9a4a", `opacity=".9" transform="translate(.8 .8)"`) + S.ligne(d, noir, 1.2) : "");
  };
  const trait = (a, b, r1, r2) => `M${xy(pt(a, r1))}L${xy(pt(b, r2))}`;
  if (band === "raye") {
    return entaille(trait(-38, -30, 246, 216) + trait(-33, -26, 244, 218) + trait(150, 159, 244, 214) + trait(155, 163, 245, 220) + trait(62, 70, 216, 243), 3.2) + S.trace(`M${xy(pt(-62, 248))}L${xy(pt(-60, 238))}L${xy(pt(-56, 233))}L${xy(pt(-52, 240))}L${xy(pt(-49, 248))}Z`, S.droit([360, 40, 390, 70], "#7a4a3c", "#c98d4a"));
  }
  if (band === "brise") {
    const eclat = (x, y, rot, t) => S.place(x, y, S.metal("M-9 -7L4 -10L10 1L1 9L-8 5Z", { couleur: "#c98d4a", f: 3 }), { rot, e: t });
    return fendre([[40, 1], [68, -1], [138, 1], [167, -1], [202, 1], [248, -1]]) + eclat(...pt(-37, 236), 20, 1.3) + eclat(...pt(-47, 226), -40, 0.85) + eclat(...pt(-30, 224), 80, 0.6);
  }
  return fendre([[-48, 1], [-14, -1], [14, 1], [58, 1], [110, -1], [146, 1], [172, -1], [236, 1], [256, -1]]);
}
