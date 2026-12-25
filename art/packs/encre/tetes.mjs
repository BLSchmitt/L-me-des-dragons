// ENCRE VIVE — têtes libres. visage() dessine un seul trois quarts ; ici, des pièces à placer où l'on veut :
// de face, tourné à gauche, en plongée… Chaque personnage écrit SON contour et SES traits, jamais ceux du voisin.
//   tetePeau(contour, peau, { ombres: ["…"], joues: [[x, y, rx, ry]], dedans })
//   oeilLibre(cx, cy, { dir: 1 (coin externe à gauche de l'image) ou -1, l, h, b, coin, … })
//   nezTourne(peau, { x, y, dir, type })   nezFace(peau, { x, y, l, h, type })
//   levres("x,y …", peau, …)               bande("x,y …", largeur) : bandage le long d'une ligne
import { M, PEAUX } from "./couleurs.mjs";
import { ENCRE, aplat, cercle, dedans, ellipse, forme, jalons, pts, ruban, trait } from "./trait.mjs";

/** Retourne un tracé autour d'un axe vertical (la lumière, elle, reste à droite). */
export const miroir = (source, axe = 256) => pts(source).map((p) => ({ ...p, x: 2 * axe - p.x }));
/** Décale (et étire autour de l'origine) un tracé. */
export const decale = (source, dx = 0, dy = 0, ex = 1, ey = ex) => pts(source).map((p) => ({ ...p, x: p.x * ex + dx, y: p.y * ey + dy }));

/** La peau d'une tête : contour, plans d'ombre nets, joues. */
export function tetePeau(contour, peau, { ombres = [], joues = [], rose = 0.35, dedans: contenu = "", w = 5 } = {}) {
  return forme(contour, peau.base, {
    w,
    dedans: ombres.map((d) => aplat(d, peau.ombre)).join("") + (joues.length ? `<g opacity="${rose}">${joues.map(([x, y, rx, ry, r = 0]) => ellipse(x, y, rx, ry, peau.joue, r)).join("")}</g>` : "") + contenu,
  });
}

/** Oreille ronde simple ; dir = 1 à gauche de l'image, -1 à droite. */
export function oreille(x, y, peau, { dir = 1, h = 52, l = 24, w = 4.5 } = {}) {
  const q = (s) => decale(s, x, y, (dir * l) / 24, h / 52);
  return forme(q("8,-22 -6,-27 -17,-18 -17,2 -11,18 0,27 9,20"), peau.base, { w, dedans: aplat(q("10,-16 -2,-20 -10,-14 -10,0 -4,14 6,18"), peau.ombre) }) + trait(q("6,-14 -4,-18 -11,-12 -9,2"), 2) + trait(q("-8,2 -2,6 -4,14"), 1.8);
}

/**
 * Un œil. u va du coin externe (-1) au coin interne (1). l = demi-largeur, h / b = hauteur des paupières,
 * coin / interne = hauteur des deux coins (négatif = remonté), lourd = part couverte par une paupière pesante (0 à 1),
 * poche = cerne, r = rayon de l'iris, cil = graisse du trait du haut.
 */
export function oeilLibre(cx, cy, { dir = 1, l = 20, h = 10, b = 9, coin = 1, interne = 3, iris = ["#7a4a2c", "#2c1430", "#d79a5c"], r = 10, regard = [0, 0], ouvert = 1, peau = PEAUX.claire, cil = 1, cils = 0, pli = 1, lourd = 0, poche = 0, blanc = "#fffaf2" } = {}) {
  const p = (u, y, c) => ({ x: cx + dir * u * l, y: cy + y, c });
  const yBas = (u) => (1 - u * u) * b * 0.9 + coin * 0.4 * (u < 0 ? -u : 0);
  const mi = (u, y) => yBas(u) * (1 - ouvert) + y * ouvert;
  const haut = [[-1, coin], [-0.66, -h * 0.78 + coin * 0.4], [-0.08, -h * 1.04], [0.5, -h * 0.74], [1, interne]];
  const H = haut.map(([u, y], i) => p(u, i === 0 || i === 4 ? y : mi(u, y), i === 0 || i === 4));
  const fente = [...H, p(0.55, b * 0.86), p(-0.12, b), p(-0.68, b * 0.66 + coin * 0.3)];
  const ix = cx + regard[0];
  const iy = cy + regard[1] - 0.5;
  const rx = r * 0.94;
  let s = aplat(fente, blanc);
  s += dedans(
    fente,
    aplat([p(-1.2, -h * 1.6), p(1.2, -h * 1.6), p(1.2, -h * 0.1), p(0.1, -h * 0.5), p(-1.2, h * 0.1)], "#b4aed4") +
      ellipse(ix, iy, rx, r, iris[1]) + ellipse(ix, iy + r * 0.3, rx * 0.82, r * 0.66, iris[0]) + ellipse(ix - rx * 0.12, iy + r * 0.62, rx * 0.5, r * 0.3, iris[2]) +
      ellipse(ix, iy - 0.4, rx * 0.45, r * 0.48, ENCRE) + ellipse(ix + rx * 0.42, iy - r * 0.42, r * 0.33, r * 0.36, "#fff") + cercle(ix - rx * 0.5, iy + r * 0.36, r * 0.15, "#fff") +
      (lourd ? aplat([p(-1.3, -h * 2), p(1.3, -h * 2), p(1.3, -h + lourd * (h + b)), p(0, -h * 1.05 + lourd * (h + b)), p(-1.3, -h * 0.6 + lourd * (h + b))], peau.ombre) : ""),
  );
  if (pli) s += trait(haut.slice(0, 4).map(([u, y]) => p(u * 0.95, mi(u, y) - 5.4)), [0.3, 1.8 * pli, 0.4], peau.creux);
  const g = cil * (l / 20);
  if (lourd) s += trait([p(-0.98, -h * 0.5 + lourd * (h + b)), p(0, -h * 1.05 + lourd * (h + b)), p(0.96, -h * 0.8 + lourd * (h + b))], [1.4, 4.4 * g, 1.4]);
  s += trait([p(-1.24, H[0].y - cy + 2.2), ...H.map((q) => ({ x: q.x, y: q.y - 1 }))], [0.4, 5 * g, 6.2 * g, 5.4 * g, 3.8 * g, 1.3 * g]);
  s += trait([p(-0.64, b * 0.72 + coin * 0.3), p(-0.1, b + 0.4), p(0.42, b * 0.92)], [0.3, 1.9, 0.3]);
  if (poche) s += trait([p(-0.7, b + 5), p(-0.05, b + 8.5), p(0.75, b + 5)], [0.2, 2.2 * poche, 0.2], peau.creux);
  for (let i = 0; i < cils; i += 1) s += trait([p(-0.7 - i * 0.16, -h * 0.6 + i * 3), p(-1.02 - i * 0.16, -h * 0.9 + i * 3), p(-1.32 - i * 0.12, -h * 1.25 + i * 5)], [3.4, 1.8, 0.2]);
  return s;
}
/** Œil fermé : un arc de plume. sens = 1 content (arc vers le haut), -1 endormi. */
export const oeilClos = (cx, cy, l = 19, sens = 1, w = 5) => trait([[cx - l, cy + 3 * sens], [cx, cy - 6 * sens], [cx + l, cy + 3 * sens]], [0.6, w, 0.6]);

/** Sourcil libre : une ligne, une épaisseur qui meurt à la fin. */
export const poil = (ligne, w = 9, couleur = ENCRE, profil = [0.35, 1, 0.92, 0.6, 0.05]) => trait(ligne, profil.map((k) => k * w), couleur);

const NEZ = {
  // arête, milieu, bout, dessous, narine (repère : base du nez en 0;0, regard vers la droite)
  droit: [[-2, -44], [4, -26], [16, -9], [7, 0], [-13, -4]],
  fin: [[-3, -46], [2, -28], [13, -11], [5, -1], [-10, -5]],
  aquilin: [[0, -46], [10, -31], [18, -6], [7, 1], [-13, -5]],
  retrousse: [[-4, -36], [-1, -24], [13, -15], [6, -1], [-10, -4]],
  fort: [[-1, -46], [8, -30], [21, -10], [9, 3], [-17, -4]],
  long: [[-3, -48], [9, -26], [25, -3], [12, 6], [-9, 0]],
};
/** Nez de trois quarts. dir = 1 vers la droite, -1 vers la gauche ; (x;y) = base ; e = taille. */
export function nezTourne(peau, { x = 285, y = 256, dir = 1, type = "droit", e = 1, w = 1 } = {}) {
  const [a, m, b, d, n] = NEZ[type].map(([u, v]) => [x + dir * u * e, y + v * e]);
  const q = (p, u, v) => [p[0] + dir * u * e, p[1] + v * e];
  const cote = dir > 0 ? aplat([a, m, [...b, 1], d, n, q(n, 8, -4), q(m, -5, 6)], peau.ombre) : aplat([[...a, 1], m, [...b, 1], d, n, q(n, 7, -5), q(b, -7, -4), q(m, -4, 4)], peau.ombre);
  return (
    cote + aplat([q(m, dir > 0 ? 2 : -5, 0), q(b, dir > 0 ? -3 : -8, -6), q(b, dir > 0 ? -6 : -10, -1), q(m, dir > 0 ? 0 : -7, 6)], peau.clair) +
    trait([q(a, 3, 4), m, b, q(b, -2, 6), d], [0.2, 1.5 * w, 2.4 * w, 3.4 * w, 1]) + trait([q(n, 1, -7), q(n, -3, 0), q(n, 2, 5), q(n, 8, 4.4)], [0.4, 2.4 * w, 2.6 * w, 0.4])
  );
}
/** Nez de face : (x;y) = dessous du nez, l = demi-largeur des ailes, h = hauteur de l'arête. type : droit, rond, casse. */
export function nezFace(peau, { x = 256, y = 256, l = 14, h = 42, type = "droit", w = 1 } = {}) {
  const k = { droit: 0, rond: 0, casse: 5 }[type];
  const rond = type === "rond" ? 1.25 : 1;
  return (
    aplat([[x - 5, y - h, 1], [x - 8 - k, y - h * 0.6], [x - 6 + k * 0.6, y - h * 0.36], [x - l * 1.02, y - 7], [x - l * 0.8, y + 1], [x, y + 4], [x + l * 0.8, y + 1], [x + l * 0.4, y - 4], [x - l * 0.35 * rond, y - 6], [x - 2 + k * 0.5, y - h * 0.4]], peau.ombre) +
    aplat([[x + 2 - k * 0.4, y - h * 0.56], [x + 5, y - h * 0.4], [x + l * 0.42, y - 11], [x + 1, y - 9]], peau.clair) +
    trait([[x - 5, y - h * 0.9], [x - 8 - k, y - h * 0.62], [x - 6 + k * 0.6, y - h * 0.38]], [0.2, 1.8 * w, 0.2], peau.creux) +
    trait([[x - l * 0.86, y - 11], [x - l * 1.12, y - 4], [x - l * 0.8, y + 1.5], [x - l * 0.34, y - 1]], [0.4, 2.8 * w, 2.8 * w, 0.4]) +
    trait([[x + l * 0.86, y - 11], [x + l * 1.1, y - 4], [x + l * 0.8, y + 1.5], [x + l * 0.34, y - 1]], [0.3, 2.2 * w, 2.4 * w, 0.4]) +
    trait([[x - l * 0.4, y + 1], [x, y + 3.6 * rond], [x + l * 0.4, y + 1]], [0.4, 2.8 * w, 0.4])
  );
}

/** Bouche fermée : la ligne, puis l'ombre sous la lèvre (dessous = décalage). */
export const levres = (ligne, peau = PEAUX.claire, { w = 3.2, dessous = 11, k = 0.45 } = {}) => {
  const j = jalons(ligne);
  const m = (t) => j[Math.round(t * (j.length - 1))];
  return trait(ligne, [0.8, w, w * 0.9, w * 0.9, 0.8]) + (dessous ? trait([[m(0.5 - k / 2).x, m(0.5 - k / 2).y + dessous - 1.5], [m(0.5).x, m(0.5).y + dessous], [m(0.5 + k / 2).x, m(0.5 + k / 2).y + dessous - 1.5]], [0.2, 2.2, 0.2], peau.creux) : "");
};
/** Lèvres pleines, fermées. (x;y) = milieu de la ligne, l = demi-largeur, h = épaisseur ; fuite = -1 à 1 : côté raccourci par la perspective. */
export function levresPleines(x, y, l, h, peau, { fuite = 0, coin = 0, couleur = peau.levre } = {}) {
  const X = (u) => x + (u < 0 ? u * (1 + fuite * 0.25) : u * (1 - fuite * 0.25)) * l;
  return (
    aplat([[X(-1), y + coin, 1], [X(-0.4), y - h * 0.62], [X(-0.08), y - h * 0.5], [X(0.3), y - h * 0.62], [X(1), y + coin, 1], [X(0.55), y + h * 0.75], [X(0), y + h], [X(-0.55), y + h * 0.75]], couleur) +
    trait([[X(-1.12), y + coin - 1], [X(-0.5), y + 1], [X(-0.05), y - 1], [X(0.5), y + 1], [X(1.12), y + coin - 1]], [0.6, 3, 2.4, 3, 0.6]) + trait([[X(-0.3), y + h * 0.42], [X(0.15), y + h * 0.5], [X(0.5), y + h * 0.36]], [0, h * 0.24, 0], peau.clair) + trait([[X(-0.5), y + h + 3], [X(0), y + h + 5], [X(0.5), y + h + 3]], [0.2, 2.2, 0.2], peau.creux)
  );
}
/** Bouche ouverte : contour, dents du haut, langue. */
export const boucheOuverte = (contour, { dents, langue, fond = "#5b1e35" } = {}) => aplat(contour, ENCRE, `stroke="${ENCRE}" stroke-width="26" stroke-linejoin="round"`) + dedans(contour, aplat(contour, fond) + (langue ? aplat(langue, "#e8705f") : "") + (dents ? aplat(dents, "#fffaf0") : ""));

/** Bandage le long d'une ligne ; tours = nombre de plis croisés. */
export function bande(ligne, l = 22, { m = M.bandage, w = 4.2, tours = 3 } = {}) {
  const r = ruban(ligne, [l * 0.86, l, l, l * 0.86]);
  const n = Math.min(r.g.length, r.d.length);
  let croix = "";
  for (let i = 0; i < tours; i += 1) {
    const a = Math.floor(((i + 0.35) / tours) * (n - 1));
    const b = Math.min(n - 1, a + Math.max(1, Math.round(n * 0.12)));
    croix += trait([r.g[a], { x: (r.g[a].x + r.d[b].x) / 2, y: (r.g[a].y + r.d[b].y) / 2 }, r.d[b]], [0.4, 2.2, 0.4]);
  }
  return forme(r, m.base, { w, ombre: m.ombre, decal: l * 0.34, dedans: croix });
}
/** Nœud du bandage : deux pans qui claquent, à (x;y), vers la gauche (dir = 1) ou la droite (-1). */
export function noeud(x, y, { dir = 1, e = 1, m = M.bandage } = {}) {
  const q = (s) => decale(s, x, y, dir * e, e);
  const o = { w: 4, ombre: m.ombre, decal: 6 * e };
  return forme(q("2,-6! -22,-18 -50,-12 -70,6! -46,2 -36,14! -16,4 4,8!"), m.base, o) + forme(q("0,0! -16,16 -26,40 -44,58! -20,56 -12,66! 0,42 8,12!"), m.base, o) + forme(q("6,-10 -6,-6 -8,6 4,14 14,6 14,-6"), m.base, { ...o, w: 3.4, decal: 4 });
}
/** Taches de rousseur, grains, clous : une même pastille à plusieurs endroits. */
export const semis = (points, r, couleur) => points.map(([x, y, k = 1]) => cercle(x, y, r * k, couleur)).join("");
