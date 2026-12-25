// Bustes articulés : col, plastron, épaules à rotule, bras.
import { aplat, bille, boite, cercle, coeur, courbe, f1, filet, g, membre, mix, piece, poly, ressort, rivets, rotule, serie, sombre, trait, vis, volute } from "./style.mjs";
import { peau, TEINTS } from "./visage.mjs";

/** Cou : porcelaine entre deux bagues de laiton. */
export const cou = (t = TEINTS.clair, { x = 256, y = 296, w = 25, h = 46, m = "laiton" } = {}) =>
  peau(`M${x - w} ${y - 16}Q${x - w + 5} ${y + h * 0.5} ${x - w - 5} ${y + h}H${x + w + 5}Q${x + w - 5} ${y + h * 0.5} ${x + w} ${y - 16}Z`, t, 5) +
  aplat(`M${x - w} ${y - 14}Q${x} ${y + 26} ${x + w} ${y - 14}L${x + w} ${y + 2}Q${x} ${y + 34} ${x - w} ${y + 2}Z`, t.c, 0.3) +
  [0, 1].map((i) => piece(`M${x - w - 3 - i * 4} ${y + 16 + i * 13}Q${x} ${y + 28 + i * 13} ${x + w + 3 + i * 4} ${y + 16 + i * 13}V${y + 24 + i * 13}Q${x} ${y + 37 + i * 13} ${x - w - 3 - i * 4} ${y + 24 + i * 13}Z`, m, 1.8)).join("");

/** Torse : une coque d'émail. l = demi-largeur aux épaules, b = demi-largeur en bas. */
export const torse = (m, { x = 256, y = 330, l = 108, b = 86, r = 9, col = 34 } = {}) =>
  piece(courbe([[x - col, y], [x - l * 0.72, y + 16], [x - l, y + 42], [x - l * 0.96, y + 90], [x - b, y + 150], [x - b, y + 236], [x + b, y + 236], [x + b, y + 150], [x + l * 0.96, y + 90], [x + l, y + 42], [x + l * 0.72, y + 16], [x + col, y], [x, y + 9]], true), m, r);

/** Bras : épaule, coude, poignet ; rotules visibles. */
export const bras = (e, c, p, m, { m2 = m, r1 = 24, r2 = 19, r3 = 13, j = "laiton", manchette = "laiton" } = {}) => {
  const a = (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;
  return membre(e, c, r1, r2, m, 6) + membre(c, p, r2 * 0.94, r3, m2, 5, 1) + rotule(...c, r2 * 0.78, j) + (manchette ? g(piece(boite(-9, -r3 * 1.3, 17, r3 * 2.6, 5), manchette, 2.4) + bille(-1, 0, 2.6, "cuivre"), { x: p[0], y: p[1], r: f1(a) }) : "");
};
/** Avant-bras mécanique : deux tiges, un ressort, une bague à chaque bout. */
export const verin = (c, p, r = 13, m = "laiton") => {
  const [dx, dy] = [p[0] - c[0], p[1] - c[1]], L = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI;
  return g(aplat(boite(6, -r * 0.8, L - 12, r * 1.6, 5), "#4a2440", 0.92) + ressort([12, 0], [L - 10, 0], r * 0.56, Math.max(4, Math.round(L / 11)), 3, "orrose") + piece(boite(4, -r, L - 8, r * 0.42, 2) + boite(4, r * 0.58, L - 8, r * 0.42, 2), m, 1.6) + piece(boite(L - 16, -r * 1.25, 16, r * 2.5, 5), m, 2.4) + bille(L - 8, 0, 2.6, "cuivre"), { x: c[0], y: c[1], r: f1(a) }) + rotule(...c, r * 1.12, m);
};
/** Épaulière en coquille, posée sur la rotule. sens −1 gauche, 1 droite. */
export const epauliere = (x, y, sens, m, { s = 1, n = 3, bord = "laiton" } = {}) => g(
  serie(n, (i) => { const k = n - 1 - i, o = k * 13; return piece(`M-34 ${8 + o}C-34 ${-30 + o * 0.7} 26 ${-38 + o * 0.7} ${40 - k * 2} ${10 + o}C24 ${2 + o} -14 ${2 + o} -34 ${8 + o}Z`, i % 2 ? bord : m, 4); }) + rivets([[-22, -4], [0, -13], [22, -7]], 2.8), { x, y, s: s * sens, sy: s });
/** Cape : drapé d'émail souple derrière les épaules. */
export const cape = (c, pts, plis, doublure = sombre(c, 0.4), bord = null) => piece(courbe(pts, true), c, 9) + plis.map((p) => trait(p, doublure, 7, 0.45) + trait(p, "#ffffff", 2, 0.25, 'transform="translate(-5 0)"')).join("") + (bord ? filet(bord, 4) : "");
/** Sangle à boucle. */
export const sangle = (d, c = "#8a5434", w = 15) => trait(d, sombre(c, 0.5), w + 3, 0.7) + trait(d, c, w) + trait(d, "#ffe1b8", w * 0.16, 0.5, 'transform="translate(-1 -4)"') + trait(d, "#ffd98a", 1.6, 0.8, 'stroke-dasharray="4 5" transform="translate(1 4)"');
export const boucle = (x, y, s = 1, r = 0) => g(piece(boite(-13, -11, 26, 22, 5) + boite(-7, -5, 14, 10, 2), "laiton", 2.2) + piece(boite(-2, -5, 13, 3.4, 1), "laiton", 1), { x, y, s, r });
export { coeur, mix, poly, cercle, vis, volute };
