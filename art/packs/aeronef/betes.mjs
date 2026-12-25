// Outils communs des adversaires (640 × 640, sol vers y = 600, tournés vers la gauche).
import * as S from "./style.mjs";
const { M, T, forme, trait, traits, place, aplat, g, rond, decoupe, cercle, courbe } = S;

export const sol = (x, y, rx, ry = rx * 0.13) => rond(x, y, rx, "#1b2150", 0.3, ry);
/** Œil de bête : globe, iris, pupille, paupière (0 ouvert → 1 fermé), sourcil incliné. */
export function oeil(x, y, r, { iris = ["#ffc845", "#d8742a"], m, vers = [-0.35, 0.1], paup = 0.2, bas = 0, incl = 0, pupille = 0.42, fente = false, blanc = "#fffdf2" } = {}) {
  const ix = x + vers[0] * r * 0.6, iy = y + vers[1] * r * 0.6, d = `M${x - r},${y}A${r},${r} 0 1 1 ${x + r},${y}A${r},${r} 0 1 1 ${x - r},${y}Z`;
  const lid = (h, s) => `${x - r * 1.3},${y - s * r * 1.4}! ${x + r * 1.3},${y - s * r * 1.4}! ${x + r * 1.3},${y - s * r * (1 - 2 * h) + incl * r}! ${x - r * 1.3},${y - s * r * (1 - 2 * h) - incl * r}!`;
  const bord = (h, s) => trait(`${x - r},${y - s * r * (1 - 2 * h) - incl * r * 0.77} ${x + r},${y - s * r * (1 - 2 * h) + incl * r * 0.77}`, m.t, 3);
  return rond(x, y, r + 2.6, m.t) + `<path d="${d}" fill="${blanc}"/>` + decoupe(d, rond(ix, iy, r * 0.66, iris[1]) + rond(ix, iy + r * 0.1, r * 0.52, iris[0]) + rond(ix, iy, r * pupille * (fente ? 0.4 : 1), "#24122e", 1, r * pupille * (fente ? 1.4 : 1)) + rond(ix + r * 0.22, iy - r * 0.26, r * 0.17, "#fff") + (paup ? aplat(lid(paup, 1), m.b) + bord(paup, 1) : "") + (bas ? aplat(lid(bas, -1), m.b) + bord(bas, -1) : ""));
}
/** Crocs le long d'une ligne : [x, y, largeur, hauteur (négative vers le haut)]. */
export const crocs = (l, m = M.toile) => l.map(([x, y, w, h]) => forme(`${x - w / 2},${y}! ${x + w / 2},${y}! ${x},${y + h}!`, m, { o: 2, w: 2 })).join("");
export const griffes = (l, m = M.toile) => l.map(([x, y, s, r = 0]) => place(forme("-7,0 0,-7 7,0! 0,15! ", m, { o: 3, w: 2.2 }), x, y, r, s)).join("");
/** Patte ou pied griffu posé au sol, orteils vers la gauche. */
export const pied = (x, y, s, m, f = M.toile) => place(forme("-46,0! -50,-18 -36,-32 -6,-40 26,-38 40,-18 38,0!", m, { o: 8, w: 3 }) + traits(["-34,-2 -32,-16", "-16,-2 -13,-18"], m.t, 2.6) + [-46, -26, -8].map((q) => forme(`${q - 7},-8 ${q},-13 ${q + 8},-6 ${q + 5},0! ${q - 9},0!`, f, { o: 3, w: 2.2 })).join(""), x, y, 0, s);
/** Gros poing vu de face, pour les brutes. */
export const patte = (x, y, s, m, { r = 0, flip = false } = {}) => place(g(forme("-40,-30 -8,-42 30,-34 44,-4 36,30 0,42 -36,32 -48,0", m, { o: 13, r: 4, w: 3 }) + [-28, -8, 12, 30].map((q, i) => forme(`${q - 11},-2 ${q - 9},-16 ${q},-20 ${q + 9},-15 ${q + 10},4 ${q + 6},20 ${q - 4},22 ${q - 11},14`, m, { o: 5, w: 2.6 })).join("") + forme("-46,-8 -30,-20 -4,-14 2,-2 -8,8 -34,8", m, { o: 5, w: 2.6 }), flip ? "scale(-1 1)" : ""), x, y, r, s);
export const calque = (...paires) => paires.filter(([, s]) => s).map(([id, svg]) => ({ id, svg }));
export { courbe, cercle };
