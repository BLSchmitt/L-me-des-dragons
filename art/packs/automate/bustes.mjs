// Corps d'automates : cou à ressort, coque d'émail, grand mécanisme éclairé, épaules à énorme rotule, clef géante.
import { aplat, bille, boite, cercle, clair, clef, clip, coeur, courbe, ellipse, EMBLEMES, f1, filet, g, gemme, halo, membre, piece, polaire, poly, portee, rad, ressort, rivets, rotule, rouage, roue, serie, sombre, trait, vis } from "./style.mjs";
import { verin } from "./corps.mjs";

/** Cou : gros ressort à boudin entre deux colliers. */
export const cou = (x1, y1, x2, y2, { r = 25, m = "laiton", tours = 4 } = {}) => {
  const a = (Math.atan2(x1 - x2, y2 - y1) * 180) / Math.PI, L = Math.hypot(x2 - x1, y2 - y1);
  return g(aplat(boite(-r * 0.62, 0, r * 1.24, L, 6), "#3a1c40", 0.95) + piece(boite(-r * 0.3, 0, r * 0.6, L, 4), "cuivre", 3) + ressort([0, 0], [0, L], r, tours, 9, m) + piece(boite(-r * 1.12, -10, r * 2.24, 15, 6), m, 3) + piece(boite(-r * 1.35, L - 8, r * 2.7, 17, 7), m, 3.4) + rivets([[-r, L], [0, L + 2], [r, L]], 3, "cuivre"), { x: x1, y: y1, r: f1(a) });
};
/** Coque du torse. l épaules, b bassin. */
export const coque = (c, { x = 256, y = 336, l = 104, b = 88, r = 11, pente = 0 } = {}) => piece(courbe([[x - 32, y], [x - l * 0.75, y + 12 + pente], [x - l, y + 44 + pente], [x - l * 0.98, y + 100], [x - b, y + 170], [x - b, y + 340], [x + b, y + 340], [x + b, y + 170], [x + l * 0.98, y + 100], [x + l, y + 44 - pente], [x + l * 0.75, y + 12 - pente], [x + 32, y]], true), c, r);

const BORDS = {
  rond: (r) => cercle(0, 0, r),
  ecu: (r) => courbe([[0, -r], [r * 0.62, -r * 0.86], [r, -r * 0.7], [r * 0.93, r * 0.1], [r * 0.5, r * 0.75], [0, r * 1.12], [-r * 0.5, r * 0.75], [-r * 0.93, r * 0.1], [-r, -r * 0.7], [-r * 0.62, -r * 0.86]], true, 1 / 9),
  coeur: (r) => `M0 ${f1(r * 1.1)}C${f1(-r * 1.55)} ${f1(r * 0.1)} ${f1(-r * 1.05)} ${f1(-r * 1.12)} ${f1(-r * 0.45)} ${f1(-r * 0.98)}C${f1(-r * 0.14)} ${f1(-r * 0.92)} 0 ${f1(-r * 0.66)} 0 ${f1(-r * 0.5)}C0 ${f1(-r * 0.66)} ${f1(r * 0.14)} ${f1(-r * 0.92)} ${f1(r * 0.45)} ${f1(-r * 0.98)}C${f1(r * 1.05)} ${f1(-r * 1.12)} ${f1(r * 1.55)} ${f1(r * 0.1)} 0 ${f1(r * 1.1)}Z`,
  ovale: (r) => ellipse(0, 0, r * 0.84, r * 1.12),
  large: (r) => ellipse(0, 0, r * 1.2, r * 0.86),
  arche: (r) => `M${f1(-r * 0.86)} ${f1(r)}V${f1(-r * 0.15)}A${f1(r * 0.86)} ${f1(r * 0.86)} 0 0 1 ${f1(r * 0.86)} ${f1(-r * 0.15)}V${f1(r)}Z`,
  hexa: (r) => poly(Array.from({ length: 6 }, (_, i) => polaire(0, 0, r * 1.06, i * 60))),
};
/** Grand mécanisme éclairé dans la poitrine. */
export const moteur = (x, y, r, accent, emb, { forme = "rond", fort = 1, m = "laiton", r0 = 0 } = {}) => {
  const d = BORDS[forme](r), k = r / 60;
  return g(halo(0, 0, r * 1.9, clair(accent, 0.2), 0.5 * fort) + `<path d="${d}" fill="${rad([[0, "#fff3c0"], [0.5, "#ffc24e"], [0.78, "#d9722e"], [1, "#6a2440"]])}"/><g clip-path="${clip(`<path d="${d}"/>`)}">` +
    rouage(-r * 0.74, -r * 0.66, r * 0.62, { a: 8, m: "orrose", dents: 11 }) + rouage(r * 0.86, r * 0.56, r * 0.62, { a: 12, m: "cuivre", dents: 11 }) + rouage(-r * 0.6, r * 0.82, r * 0.42, { a: 6, m: "argent", dents: 9 }) + piece(roue(0, 0, r * 0.72, 13, 0, r * 0.13, 4), "laiton", 4) + `<circle r="${f1(r * 0.5)}" fill="${rad([[0, clair(accent, 0.8)], [0.6, sombre(accent, 0.25)], [1, sombre(accent, 0.62)]])}"/>` + filet(cercle(0, 0, r * 0.5), 3.4) + `</g>` +
    halo(0, 0, r * 0.42, "#ffffff", 0.7 * Math.min(1, fort)) + g(gemme(EMBLEMES[emb], accent, 3), { s: f1(k * 1.2 * 10) / 10 }) + filet(d, 11 * k + 2, m) + (forme === "rond" ? serie(10, (i) => bille(...polaire(0, 0, r, i * 36 + 18), 3.4 * k + 0.8, m === "cuivre" ? "laiton" : "cuivre")) : "") +
    aplat(`M${f1(-r * 0.76)} ${f1(-r * 0.14)}A${f1(r * 0.8)} ${f1(r * 0.8)} 0 0 1 ${f1(r * 0.02)} ${f1(-r * 0.78)}Q${f1(-r * 0.46)} ${f1(-r * 0.52)} ${f1(-r * 0.76)} ${f1(-r * 0.14)}Z`, "#ffffff", 0.45), { x, y, r: r0 });
};
/** Énorme rotule d'épaule dans sa bague. */
export const epaule = (x, y, r = 38, m = "laiton", { bague = null, elite = null } = {}) => piece(cercle(x, y, r * 1.2), bague ?? sombre("#8f5524", 0.15), 4) + bille(x, y, r, m) + trait(`M${f1(x - r * 0.95)} ${f1(y + r * 0.12)}Q${f1(x)} ${f1(y + r * 0.62)} ${f1(x + r * 0.95)} ${f1(y + r * 0.12)}`, "#5b2c1c", 2.6, 0.55) + vis(x, y - r * 0.08, r * 0.2, 25, m === "cuivre" ? "laiton" : "cuivre") + (elite ? piece(roue(x, y, r * 1.42, 14, 0, r * 0.16) + cercle(x, y, r * 1.12), elite, 3) : "");
/** Bras : épaule → coude → poignet. av : "verin" (avant-bras mécanique) ou "plein". */
export const bras = (e, c, p, m, { r1 = 21, r2 = 18, r3 = 15, av = "verin", j = "laiton" } = {}) => membre(e, c, r1, r2, m, 6) + (av === "verin" ? verin(c, p, r3 * 1.15, j) : membre(c, p, r2 * 0.95, r3, m, 5) + g(piece(boite(-10, -r3 * 1.35, 18, r3 * 2.7, 6), j, 2.6), { x: p[0], y: p[1], r: f1((Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI) })) + rotule(...c, r2 * 1.08, j);
/** Clef de remontoir géante, dans le dos. */
export const grandeClef = (x, y, r, s = 1.45, m = "laiton", tige = 90) => clef(x, y, s, r, m, tige);
/** Cape qui tourne : grand drapé avec doublure. */
export const drape = (pts, c, plis = [], bord = null) => piece(courbe(pts, true), c, 10) + plis.map((p) => trait(courbe(p), sombre(c, 0.5), 9, 0.4) + trait(courbe(p), "#ffffff", 2.6, 0.3, 'transform="translate(-6 -1)"')).join("") + (bord ? filet(courbe(bord), 4.4) : "");
/** Rayons et ombre d'un accessoire devant le corps. */
export const devant = (s) => `<g filter="${portee(4, 8, 6, "#2a1040", 0.45)}">${s}</g>`;
export { coeur };
