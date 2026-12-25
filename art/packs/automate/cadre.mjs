// Cadre rond : bague d'émail guilloché entre deux joncs de laiton ; elle se raye, se brise, puis rougeoie.
import { aplat, bille, cercle, clair, dessin, EMBLEMES, eclat, g, gemme, lin, piece, poly, portee, rivets, serie, sombre, trait } from "./style.mjs";

const pt = (r, a) => [256 + r * Math.sin((a * Math.PI) / 180), 256 - r * Math.cos((a * Math.PI) / 180)].map((v) => +v.toFixed(1));
/** Portion d'anneau, de l'angle a à b (0 = en haut), bords cassés si `dents`. */
const arc = (r1, r2, a, b, dents = 0) => {
  if (b - a >= 360) return cercle(256, 256, r2) + cercle(256, 256, r1);
  const L = b - a > 180 ? 1 : 0, m = (r1 + r2) / 2;
  return `M${pt(r2, a)}A${r2} ${r2} 0 ${L} 1 ${pt(r2, b)}L${pt(m + 3, b + dents)}L${pt(m - 4, b - dents * 0.5)}L${pt(r1, b + dents * 0.4)}A${r1} ${r1} 0 ${L} 0 ${pt(r1, a)}L${pt(m - 5, a - dents)}L${pt(m + 4, a + dents * 0.6)}Z`;
};
const fente = (a, s = 1) => { const d = poly([pt(247, a), pt(238, a + 2.6 * s), pt(231, a - 1.6 * s), pt(222, a + 2.2 * s), pt(212, a - 0.6 * s)], false); return trait(d, "#240c2c", 6) + trait(d, "#fff3d0", 1.6, 0.7, 'transform="translate(2 2)"') + trait(poly([pt(231, a - 1.6 * s), pt(234, a - 6 * s), pt(229, a - 9 * s)], false), "#240c2c", 3.4); };

export const frame = dessin(({ band = "intact", tier = "simple" } = {}) => {
  const orne = tier === "orne", grave = band === "grave", casse = grave || band === "brise";
  const email = grave ? "#a32a3c" : band === "brise" ? "#6d6a9c" : band === "raye" ? (orne ? "#7f66a4" : "#4f8796") : orne ? "#7a4fc0" : "#2f8fb0", metal = grave ? "cuivre" : "laiton";
  // Morceaux de la bague : [début, fin, glissement]
  const bouts = grave ? [[14, 62, [3, -1], 2], [70, 122, [4, 2], 1.8], [152, 208, [0, 5], -1.2], [217, 262, [-5, 2], -2.4], [270, 318, [-4, -3], 1.6], [327, 366, [0, -3], 1.4]] : casse ? [[58, 394, [0, 0], 0]] : band === "raye" ? [[214, 554, [0, 0], 0]] : [[0, 360, [0, 0], 0]];
  const morceau = ([a, b, [dx, dy], r]) => {
    const dts = casse || band === "raye" ? 1.6 : 0, n = Math.round((b - a) / 6);
    return `<g transform="translate(${dx} ${dy}) rotate(${r} ${pt(229, (a + b) / 2)})">` +
      (orne ? serie(Math.floor((b - a) / 15), (i) => { const c = a + 7.5 + i * 15 + (b - a - Math.floor((b - a) / 15) * 15) / 2, h = Math.min(c % 360, 360 - (c % 360)); return h < 14 ? "" : piece(poly([pt(243, c - 4.6), pt(254.5, c - 3), pt(254.5, c + 3), pt(243, c + 4.6)]), metal, 2); }) : "") +
      piece(arc(213, 246, a, b, dts), metal, 5) + `<path d="${arc(219.5, 239.5, a, b, dts)}" fill="${lin([clair(email, 0.35), email, sombre(email, 0.35)], 0.1, 0, 0.8, 1)}" fill-rule="evenodd"/>` +
      serie(n, (i) => { const c = a + ((i + 0.5) * (b - a)) / n; return trait(`M${pt(221.5, c - 1.6)}Q${pt(231, c + 2.4)} ${pt(237.5, c - 1.2)}`, "#fff0c8", 1.7, grave ? 0.28 : 0.55); }) +
      trait(b - a >= 360 ? cercle(256, 256, 219.5) + cercle(256, 256, 239.5) : arc(219.5, 239.5, a, b, dts), "#5a2a20", 1.4, 0.55) + "</g>";
  };
  const clous = (orne ? [45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270]).filter((a) => (!casse && band !== "raye") || bouts.some(([p, q]) => (a > p + 5 && a < q - 5) || (a + 360 > p + 5 && a + 360 < q - 5)));
  const reflet = `M${pt(232, 292)}A232 232 0 0 1 ${pt(232, 338)}`;
  const couronne = g(piece("M-46 20L-52 -14L-28 2L-15 -22L0 -1L15 -22L28 2L52 -14L46 20Q0 32 -46 20Z", metal, 4) + [[-52, -15], [-15, -22], [15, -22], [52, -15]].map(([x, y]) => bille(x, y + 1, 4.6, grave ? "cuivre" : "perle")).join("") + g(gemme(EMBLEMES.rond, grave ? "#ff5a4a" : "#e2453f", 2), { y: 12, s: 0.62 }) + [-26, 26].map((x) => bille(x, 13, 4.6, "cuivre")).join(""), { x: 256, y: 27, r: grave ? -9 : 0 });
  const aiguilles = [[-1, 128], [1, 232]].map(([q, a]) => { const [x, y] = pt(229, a); return g(`<g filter="${portee(1, 2, 1.5, "#1c0a30", 0.7)}">` + piece("M-4.5 4L-4 -26L-13 -38L0 -62L13 -38L4 -26L4.5 4Z", "nacre", 2) + "</g>" + bille(0, 0, 11), { x, y, r: a + q * -90 + q * 8 + (grave ? 9 : 0) }); }).join("");
  return [
    { id: "aura", svg: grave ? `<g filter="${portee(0, 0, 5, "#ff3a2a", 1)}">` + trait(cercle(256, 256, 229), "#ff5a34", 9) + trait(cercle(256, 256, 229), "#ffd27a", 3.4) + "</g>" : "" },
    { id: "corps", svg: `<g filter="${portee(0, 2, 2, "#12082a", 0.5)}">` + bouts.map(morceau).join("") + "</g>" + (band === "raye" ? piece(arc(213, 229, 192, 216, 1), "#5a4668", 3) + trait(poly([pt(229, 194), pt(233, 199), pt(228, 205), pt(232, 211), pt(229, 215)], false), "#ffe9a6", 3) : "") + (casse ? "" : trait(reflet, "#ffffff", 6, 0.6)) },
    { id: "accessoire", svg: clous.map((a) => { const [x, y] = pt(229, a); return a % 90 ? bille(x, y, 7) : bille(x, y, 11.5) + g(gemme(EMBLEMES.rond, grave ? "#ff6a4a" : orne ? "#ff9a3c" : "#ffcf5c", 2), { x, y, s: 0.5 }); }).join("") + (orne ? aiguilles + couronne : "") },
    { id: "blessure", svg: band === "raye" ? [[22, 11], [32, 10], [42, 7], [98, 10], [107, 8], [150, 10], [160, 8], [262, 9], [272, 10], [316, 8]].map(([a, k]) => { const d = `M${pt(246, a)}L${pt(213, a + k)}`; return trait(d, "#2a1238", 8, 0.9) + trait(d, "#fff6e0", 3); }).join("") : casse ? (grave ? [98, 184, 240, 296] : [84, 138, 206, 262, 322]).map((a, i) => fente(a, i % 2 ? -1 : 1)).join("") + (grave ? [[137, 230, 9, 20], [131, 238, 5, 60], [143, 222, 5, 10], [6, 233, 5, 40]] : [[42, 230, 10, 15], [48, 238, 5, 50], [51, 221, 5, 5]]).filter(([a]) => !(orne && a < 20)).map(([a, r, s, t]) => { const [x, y] = pt(r, a); return g(piece(poly([[-s, -s * 0.5], [s * 0.3, -s], [s, s * 0.3], [-s * 0.4, s]]), grave ? email : metal, 2), { x, y, r: t }); }).join("") : orne ? [[250, 60], [30, 250]].map(([a]) => { const [x, y] = pt(236, a); return eclat(x, y, 11, "#ffffff"); }).join("") : "" },
  ];
});
