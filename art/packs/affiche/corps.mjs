// Mains, cou, étoffes et petites pièces communes aux personnages.
import { ENCRE, contour, eteint, etoile, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, d, g, masse, rivet, rond, ruban, trait, traits } from "./style.mjs";

/** Poing serré sur un manche vertical (doigts face à nous). Repère : le manche passe en x = 0 ; poignet en bas à droite. */
export function poing(T, { gant, e = 1 } = {}) {
  const c = gant?.c ?? T.c, o = gant?.o ?? T.o, l = gant ? ENCRE : T.l;
  let s = masse("-14,-34 12,-42 34,-30 44,-4 46,30 38,48 16,44 2,36 -12,30", c, aplat("30,-40 60,-20 60,60 10,60 24,34 34,10", o), 2.2);
  [[-27, 20, 15], [-11, 23, 16], [5, 22, 16], [20, 18, 14]].forEach(([y, x, h], i) => {
    s += masse(`${-x},${y} ${-x + 3},${y - h / 2} ${6},${y - h / 2 - 1} ${19},${y - h / 2 + 3} ${20},${y + h / 2 - 1} ${4},${y + h / 2} ${-x + 3},${y + h / 2}`, c, aplat(`${-x - 3},${y + 2} 4,${y + 3} 22,${y + 1} 22,${y + 12} ${-x - 3},${y + 12}`, o, 0.8), 2);
    if (i < 4) s += trait([[7, y - 3], [8, y + 3]], 1.3, l, "fuseau", 0.7);
  });
  s += masse("38,-18 26,-36 4,-46 -14,-46 -20,-40 -12,-34 4,-33 16,-24 26,-10", c, aplat("-22,-38 4,-38 24,-18 20,-8 -10,-30", o, 0.8), 2.1) + (gant ? "" : trait("-17,-43 -12,-41 -11,-37", 1.4, l));
  return g(s, 0, 0, 0, e);
}
/** Main ouverte, paume vers le haut ou offerte : le poignet est en 0,0 et les doigts montent. */
export function mainOuverte(T, { gant, e = 1 } = {}) {
  const c = gant?.c ?? T.c, o = gant?.o ?? T.o, l = gant ? ENCRE : T.l;
  const doigt = (x, y, L, a, w) => g(masse(`${-w},6 ${-w * 0.95},${-L * 0.55} ${-w * 0.7},${-L + 3} 0,${-L} ${w * 0.7},${-L + 3} ${w * 0.95},${-L * 0.55} ${w},6`, c, aplat(`${w * 0.2},8 ${w * 0.3},${-L} ${w * 2},${-L} ${w * 2},8`, o, 0.7), 2) + trait([[-w * 0.5, -L * 0.46], [w * 0.5, -L * 0.46]], 1.3, l, "fuseau", 0.7), x, y, a);
  return g(
    doigt(-19, -46, 38, -20, 6) + doigt(-7, -54, 47, -7, 6.6) + doigt(7, -54, 46, 5, 6.6) + doigt(19, -46, 36, 20, 5.8) +
      masse("-13,6! -15,-10 -27,-34 -26,-52 -8,-60 12,-60 26,-50 27,-30 16,-10 13,6!", c, aplat("8,10 14,-20 18,-62 40,-50 30,10", o, 0.7), 2) +
      masse("-15,-8 -28,-22 -44,-36 -50,-48 -44,-54 -34,-48 -20,-34 -8,-28 -6,-16", c, "", 2) + aplat("-16,-10 -6,-28 2,-22 -4,-6", c) + trait("-6,-14 0,-28 -8,-42", 1.6, l, "fuseau", 0.7),
    0, 0, 0, e,
  );
}
/** Cou, ombré sous le menton. */
export const cou = (T, s, ombre) => masse(s, T.c, aplat(ombre, T.o), 2.2);
/** Plis d'étoffe : traits effilés. */
export const plis = (liste, w = 3, c = ENCRE, o = 1) => traits(liste, w, c, "queue", o);
/** Sangle de cuir cousue, avec sa boucle. */
export function sangle(s, w = 20, c = "#B9744A", { o = "#8E5238", boucle } = {}) {
  const r = ruban(s, w, "plein");
  const pointille = [-0.62, 0.62].map((k) => `<path d="${d(r.para(k).filter((_, i) => i % 6 === 0), false)}" fill="none" stroke="${OR_CLAIR}" stroke-width="1.5" stroke-dasharray="5 4"/>`).join("");
  return `<path d="${r.d}" fill="${c}" stroke="${ENCRE}" stroke-width="2.2"/><path d="${r.bande(0.4, 1)}" fill="${o}" opacity=".6"/>${pointille}` + (boucle ? g(`<rect x="${-w * 0.72}" y="${-w * 0.55}" width="${w * 1.44}" height="${w * 1.1}" rx="4" fill="${OR}" stroke="${ENCRE}" stroke-width="2"/><rect x="${-w * 0.42}" y="${-w * 0.28}" width="${w * 0.84}" height="${w * 0.56}" rx="2" fill="${o}" stroke="${ENCRE}" stroke-width="1.5"/>`, ...boucle) : "");
}
/** Manche de bois veiné, vertical, de y0 à y1. */
export const manche = (y0, y1, w = 18, c = "#C98A55", o = "#9A5F3C") =>
  masse([[-w / 2, y0, 1], [w / 2, y0, 1], [w / 2, y1, 1], [-w / 2, y1, 1]], c, `<rect x="${w * 0.08}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${o}" opacity=".75"/>`, 2.2) + trait([[-w * 0.2, y0 + 20], [-w * 0.28, (y0 + y1) / 2], [-w * 0.14, y1 - 20]], 1.6, OR_CLAIR, "fuseau", 0.8);
export const virole = (y, w = 26, h = 14, c = OR) => `<rect x="${-w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="${ENCRE}" stroke-width="2"/><rect x="${w * 0.1}" y="${y - h / 2 + 1.5}" width="${w * 0.34}" height="${h - 3}" fill="${OR_SOMBRE}" opacity=".6"/>` + trait([[-w * 0.3, y - h * 0.25], [-w * 0.3, y + h * 0.25]], 2, IVOIRE);
export { rivet, rond };
/** Lunettes d'atelier relevées ; w : écart, k : écrasement du verre lointain (trois quarts). */
export function lunettes({ e = 1, verre = "#8FDDE0", k = 0.82, cuir = "#9A5B40", pont = 44 } = {}) {
  const v = (x, a) => `<ellipse cx="${x}" cy="0" rx="${25 * a}" ry="25" fill="${OR}" stroke="${ENCRE}" stroke-width="2.4"/><ellipse cx="${x}" cy="0" rx="${18 * a}" ry="18" fill="${verre}" stroke="${ENCRE}" stroke-width="2"/>` + aplat([[x - 12 * a, 4], [x - 6 * a, -12], [x + 4 * a, -13], [x - 6 * a, 10]], "#fff", 0.75) + [45, 135, 225, 315].map((q) => rond(x + Math.cos(q / 57.3) * 21.5 * a, Math.sin(q / 57.3) * 21.5, 1.7, OR_SOMBRE)).join("");
  return g(masse("-96,-2 -40,-12 40,-12 100,-6 100,10 40,10 -40,10 -96,12", cuir, "", 2.2) + masse(`${-pont / 2 + 14},-6 ${pont / 2 - 14},-6 ${pont / 2 - 14},5 ${-pont / 2 + 14},5`, OR_SOMBRE, "", 2) + v(-pont / 2 - 5, k) + v(pont / 2 + 3, 1), 0, 0, 0, e);
}
/** Éclair en ruban brisé à deux tons, de point en point. */
export const foudre = (liste, w = 9, c = "#FFF3B0", bord = "#7FD9FF") => {
  const P = liste.map((p) => [...p, 1]), r = (l, col) => `<path d="${ruban(P, l, "queue", 3).d}" fill="${col}" stroke="${col}" stroke-width="${l * 0.3}" stroke-linejoin="round"/>`;
  return r(w * 1.9, bord) + r(w, c);
};
/** Pièce recousue sur une étoffe abîmée. */
export const piece = (x, y, a = 0, c = "#E9A76B", e = 1) =>
  g(masse("-20,-18! 18,-22! 22,16! -16,20!", c, "", 2) + [[-20, -8, -28, -8], [-19, 6, -27, 7], [20, -10, 28, -11], [21, 5, 29, 5], [-6, -20, -7, -28], [8, -21, 8, -29], [-4, 19, -4, 27], [10, 17, 11, 25]].map(([a1, b, c1, d1]) => trait([[a1, b], [c1, d1]], 2.6, ENCRE, "plein")).join(""), x, y, a, e);
/** Un portrait : couleurs éteintes s'il est blessé, étincelles s'il est d'élite. eclats : [x, y, r]. */
export const portrait = (dessin, eclats = [[108, 128, 15], [408, 118, 12], [430, 330, 10]]) => (opts = {}) => {
  let L = dessin(opts).filter(Boolean);
  if (opts.elite) L = [...L, { id: "eclat", svg: eclats.map(([x, y, r]) => etoile(x, y, r, "#FFFBE6", 1.4)).join("") }];
  return opts.wounded ? L.map((l) => ({ ...l, svg: eteint(l.svg, 0.74) })) : L;
};
/** Calque cerné. */
export const calque = (id, svg, o) => ({ id, svg: contour(svg, o) });
/** Miroir gauche-droite dans le carré de 512. */
export const miroir = (s) => g(s, 512, 0, 0, -1, 1);
