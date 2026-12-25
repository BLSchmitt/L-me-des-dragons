// Ce que partagent les adversaires : ombre au sol, regards, pattes, dents, gravats.
import * as S from "./style.mjs";
const { M, plaque, poly, ngone, tube, poutre, piston, rouage, lampe, lueur, avec, suite, j, clair, fonce, rond, rad } = S;

/** Range tout le dessin d'un calque à l'autre dans le cadre : décalage et échelle communs. */
export const cadre = (t, L) => L.map(([id, f]) => [id, () => avec(t, f)]);
export const sol = (x, l, h = 16, y = 602) => rond(x, y, l, S.gradR([[0, "#0f1b3f", 0.6], [0.6, "#0f1b3f", 0.38], [1, "#0f1b3f", 0]]), { ry: h });
/** Œil-phare sous une paupière de tôle. a : pente du sourcil (positif : fâché, le nez est à gauche) ; f : fermeture 0 à 1. */
export const oeil = (x, y, r, c, tole, { a = 14, f = 0.3, d = [-0.2, 0.1], pupille = true, halo = 2.6 } = {}) => j(
  plaque(ngone(x, y, r * 1.34, 10, 18), fonce(tole, 0.35), { b: r * 0.2 }), poly(ngone(x, y, r, 12), S.gradR([[0, "#ffffff"], [0.5, clair(c, 0.45)], [1, c]], 45, 45, 60)),
  pupille && [poly(ngone(x + r * d[0], y + r * d[1], r * 0.4, 9), "#1a1a40"), poly(ngone(x + r * (d[0] - 0.16), y + r * (d[1] - 0.18), r * 0.15, 6), "#ffffff")], lueur(x, y, r * halo, c, 0.6),
  avec({ x, y, r: a }, () => plaque([[-r * 0.95, -r * 1.42], [r * 0.95, -r * 1.42], [r * 1.5, -r * 0.85], [r * 1.42, -r * (1 - 2 * f)], [-r * 1.42, -r * (1 - 2 * f)], [-r * 1.5, -r * 0.85]], tole, { b: r * 0.18 })));
/** Patte articulée : points de la hanche au sol, largeur dégressive, rotules. */
export const patte = (pts, w, c, { rot = M.laiton, bout } = {}) => j(pts.slice(1).map((q, i) => { const p = pts[i], k = w * (1 - i * 0.2); return poutre(...p, ...q, k, i % 2 ? clair(c, 0.06) : c, k * 0.72); }), pts.slice(0, -1).map((p, i) => plaque(ngone(...p, w * (0.62 - i * 0.1), 8, 22), rot, { b: w * 0.13 })), bout?.(...pts[pts.length - 1]));
/** Pied griffu tourné vers la gauche. */
export const griffes = (w, c = M.acierC, n = 3) => (x, y) => j(plaque([[x - w * 0.4, y - w * 0.4], [x + w * 0.5, y - w * 0.4], [x + w * 0.7, y + w * 0.12], [x - w * 0.6, y + w * 0.12]], fonce(c, 0.4), { b: w * 0.1 }), suite(n, (i) => plaque([[x - w * 0.78 + i * w * 0.42, y - w * 0.22], [x - w * 0.42 + i * w * 0.42, y - w * 0.26], [x - w * 0.4 + i * w * 0.42, y + w * 0.14], [x - w * 1.02 + i * w * 0.42, y + w * 0.14]], c, { b: w * 0.08 })));
/** Rangée de dents pointues le long d'une ligne ; h négatif : vers le haut. */
export const dents = (x1, y1, x2, y2, n, h, c = "#f6fbff") => suite(n, (i) => { const P = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t], a = P(i / n), b = P((i + 0.94) / n); return plaque([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h]], c, { b: Math.abs(h) * 0.13, t: 1.2 }); });
/** Bloc de pierre taillée. */
export const bloc = (x, y, w, h, c = "#a9b4c8", o = {}) => plaque([[x + 6, y], [x + w - 4, y + 2], [x + w, y + h - 5], [x + w - 7, y + h], [x + 3, y + h - 1], [x, y + 8]], c, { b: 6, ...o });
/** Flamme à pans. */
export const flamme = (x, y, h, w, p = 0, c = [M.braise, M.feu, M.feuC, "#fff6c8"]) => c.map((k, i) => { const q = 1 - i * 0.24; return S.meche(x, y, x - p * 0.5 * q, y - h * 0.55 * q, x + p * q, y - h * q, w * q, k, { eclat: "#fff0a0", feu: "#ffb02a", bout: 0 }); });
