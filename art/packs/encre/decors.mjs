// LES PIÈCES DES DÉCORS — ciel, nuées, rayons, arbres et tentes, partagés par les fichiers decor_<nom>.mjs.
// Trois plans : le lointain à l'encre colorée et fine, les côtés à l'encre noire, le sol calme (un titre s'y pose).
// Sur un téléphone, un combat ne montre que la bande x = 355 … 605 : le centre porte toujours un lointain qui vaut le détour.
import * as S from "./style.mjs";
const { M, ENCRE, forme, trait, aplat, lineaire, radial } = S;

/** Ciel : dégradé vertical opaque, sur tout le cadre. arrets = [[0 … 1, couleur, opacité], …]. */
export function ciel(arrets, bas = 400) {
  const g = lineaire(0, 0, 0, bas, arrets);
  return `<defs>${g.def}</defs><rect width="960" height="540" fill="${g.url}"/>`;
}
/** Voile vertical sur une bande : brume, contre-jour, profondeur. */
export function voile([x0, y0, x1, y1], arrets) {
  const g = lineaire(0, y0, 0, y1, arrets);
  return `<defs>${g.def}</defs><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${g.url}"/>`;
}
/** Halo de lumière. */
export function halo(x, y, r, arrets) {
  const g = radial(x, y, r, arrets);
  return `<defs>${g.def}</defs><circle cx="${x}" cy="${y}" r="${r}" fill="${g.url}"/>`;
}
/** Nuée festonnée, à l'encre de couleur. */
export const nuee = (d, c, { w = 3.2, encre = "#6f9fe0", decal = 26, g = 0.42 } = {}) => forme(S.festons(d, g), c.base, { w, encre, ombre: c.ombre, decal, lumiere: c.clair, lisere: 6 });
/** Rai de lumière : part de (x;y) avec une largeur l0, arrive en (x2;y2) avec une largeur l1. */
export const rai = (x, y, l0, x2, y2, l1, couleur, opacite) => aplat([[x - l0 / 2, y, 1], [x + l0 / 2, y, 1], [x2 + l1 / 2, y2, 1], [x2 - l1 / 2, y2, 1]], couleur, `opacity="${opacite}"`);
/** Étoiles : points de trois tailles. */
export function etoiles([x0, y0, x1, y1], n, graine = 1, couleur = "#fff") {
  const g = S.alea(graine);
  return [1.1, 1.7, 2.5].map((r, k) => `<path d="${Array.from({ length: Math.round(n / (k + 1)) }, () => `M${Math.round(x0 + g() * (x1 - x0))} ${Math.round(y0 + g() * (y1 - y0))}h0`).join("")}" stroke="${couleur}" stroke-width="${r * 2}" stroke-linecap="round" opacity="${0.55 + k * 0.2}"/>`).join("");
}
/** Sapin à l'encre : trois étages déchiquetés. */
export function sapin(x, y, h, m = M.feuille, { w = 4, encre = ENCRE } = {}) {
  const p = (dx, dy) => [x + dx * h, y - dy * h, 1];
  return trait([[x, y], [x, y - h * 0.3]], [h * 0.09, h * 0.07], encre) + forme([p(0, 1), p(0.12, 0.74), p(0.07, 0.75), p(0.2, 0.48), p(0.12, 0.5), p(0.27, 0.16), p(0.12, 0.2), p(0.05, 0.13), p(-0.04, 0.2), p(-0.14, 0.13), p(-0.27, 0.17), p(-0.13, 0.5), p(-0.21, 0.47), p(-0.07, 0.75), p(-0.13, 0.73)], m.base, { w, encre, ombre: m.ombre, decal: h * 0.09, lumiere: m.clair, lisere: h * 0.03 });
}
/** Palmier : (x;y) = pied, h = hauteur, vent < 0 penche vers la gauche. */
export function palmier(x, y, h, { vent = 0.2, m = M.feuille, bois = M.bois, w = 4.5, encre = ENCRE } = {}) {
  const tx = x + h * vent;
  const ty = y - h;
  const tronc = S.ruban([[x, y], [x + h * vent * 0.18, y - h * 0.4], [x + h * vent * 0.56, y - h * 0.76], [tx, ty]], [h * 0.13, h * 0.09, h * 0.075, h * 0.07], 14);
  let s = forme(tronc, bois.base, { w, encre, ombre: bois.ombre, decal: h * 0.03, lumiere: bois.clair, lisere: h * 0.012, dedans: [0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map((k) => trait([[x + h * vent * k * k - h * 0.06, y - h * k], [x + h * vent * k * k, y - h * k + h * 0.014], [x + h * vent * k * k + h * 0.06, y - h * k - h * 0.006]], [1, h * 0.016, 1], bois.ombre)).join("") });
  const palme = (a, l, c) => {
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const bout = [tx + ca * l * h, ty - sa * l * h + l * h * 0.36];
    const mi = [tx + ca * l * h * 0.55, ty - sa * l * h * 0.8 - h * 0.06];
    const dents = [];
    for (let i = 5; i >= 1; i -= 1) {
      const t = i / 6;
      const q = (u) => [(1 - u) ** 2 * tx + 2 * u * (1 - u) * mi[0] + u * u * bout[0], (1 - u) ** 2 * ty + 2 * u * (1 - u) * mi[1] + u * u * bout[1]];
      const [a1, b1] = q(t);
      const [a2, b2] = q(t - 0.1);
      dents.push([a1, b1 + h * 0.1, 1], [a2, b2 + h * 0.035, 1]);
    }
    return forme([[tx, ty, 1], [mi[0], mi[1]], [bout[0], bout[1], 1], ...dents], c.base, { w: w * 0.9, encre, ombre: c.ombre, decal: h * 0.035, lumiere: c.clair, lisere: h * 0.014 });
  };
  s += palme(2.9, 0.42, m) + palme(0.25, 0.42, m) + palme(2.2, 0.46, m) + palme(0.95, 0.46, m) + palme(1.62, 0.34, m);
  return s + [[-0.035, 0.03], [0.03, 0.035], [0, 0.055]].map(([dx, dy]) => S.cercle(tx + dx * h, ty + dy * h, h * 0.034, bois.ombre, `stroke="${encre}" stroke-width="${(w * 0.7).toFixed(1)}"`)).join("");
}
/** Copies pour S.repete, en [x, y, échelle]. Le modèle est déjà peint à sa place : la pose [0, 0] est ignorée. */
export const poses = (...l) => l.filter(([x, y]) => x !== 0 || y !== 0).map(([x, y, e = 1]) => ({ x, y, e }));
