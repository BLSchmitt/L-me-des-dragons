// ENCRE VIVE — pièces d'adversaires, tournées vers la gauche : yeux de bête, crocs, pieds, mains, bras.
//   oeilBete(x, y, r, { peau, ouvert, penche, iris, … })   croc("x,y …")   pied(x, y, l, peau)   membre(ligne, largeurs, peau)

import { ENCRE, aplat, calque as calqueNu, contour, dedans, ellipse, forme, jalons, ovale, place, repete, ruban, trait } from "./trait.mjs";

export const IVOIRE = { base: "#fffbe6", ombre: "#d3b98e", clair: "#ffffff" };

/**
 * Œil de créature. r = rayon, k = aplatissement ; ouvert = 0 à 1 ; penche = pente de la paupière (+ : plus basse à droite) ;
 * bas = paupière du dessous (0 à 1, l'air rusé) ; vers = où il regarde ; fente = pupille verticale ; peau = { base, ombre }.
 */
export function oeilBete(x, y, r, { k = 1, peau = { base: "#888", ombre: "#555" }, iris = ["#ffb52e", "#c9531f", "#ffe38a"], blanc = "#fffdf0", vers = [-0.26, 0.08], ouvert = 0.8, penche = 0, bas = 0, taille = 0.6, pupille = 0.24, fente = false, w = 5, cil = 1 } = {}) {
  const ry = r * k;
  const f = ovale(x, y, r, ry, 0, 10);
  const px = x + vers[0] * r;
  const py = y + vers[1] * ry;
  const yh = y - ry + (1 - ouvert) * ry * 2;
  const p = penche * r;
  const lid = (d, c) => aplat([[x - r * 1.4, y - ry * 2, 1], [x + r * 1.4, y - ry * 2, 1], [x + r * 1.4, yh + p * 1.2 + d, 1], [x, yh + d - r * 0.1], [x - r * 1.4, yh - p * 1.2 + d, 1]], c);
  const yb = y + ry - bas * ry * 2;
  return (
    contour(f, { w }) + ellipse(x, y, r, ry, blanc) +
    dedans(f,
      ellipse(px, py, r * taille, r * taille, iris[1]) + ellipse(px, py + r * taille * 0.24, r * taille * 0.82, r * taille * 0.72, iris[0]) + ellipse(px, py + r * taille * 0.56, r * taille * 0.5, r * taille * 0.32, iris[2]) +
        ellipse(px, py, fente ? r * pupille * 0.5 : r * pupille, fente ? r * taille * 0.86 : r * pupille * 1.08, ENCRE) + ellipse(px + r * taille * 0.42, py - r * taille * 0.42, r * 0.15, r * 0.16, "#fff") +
        (ouvert < 1 ? lid(r * 0.2, peau.ombre) + lid(0, peau.base) : aplat([[x - r * 1.2, y - ry * 1.2, 1], [x + r * 1.2, y - ry * 1.2, 1], [x + r * 1.2, y - ry * 0.5], [x, y - ry * 0.68], [x - r * 1.2, y - ry * 0.4]], "#c9b8dc")) +
        (bas ? aplat([[x - r * 1.4, y + ry * 2, 1], [x + r * 1.4, y + ry * 2, 1], [x + r * 1.4, yb + r * 0.3, 1], [x, yb], [x - r * 1.4, yb + r * 0.3, 1]], peau.base) + trait([[x - r * 1.1, yb + r * 0.24], [x, yb], [x + r * 1.1, yb + r * 0.24]], [1, w * 0.7, 1]) : "")) +
    (ouvert < 1 ? trait([[x - r * 1.12, yh - p * 0.95 + r * 0.24], [x - r * 0.3, yh - p * 0.3 + r * 0.02], [x + r * 0.4, yh + p * 0.4 + r * 0.02], [x + r * 1.12, yh + p * 0.95 + r * 0.24]], [w * 0.4, w * 1.6 * cil, w * 1.6 * cil, w * 0.4]) : "")
  );
}

/** Croc, dent, corne, griffe : un éclat d'ivoire. */
export const croc = (d, { m = IVOIRE, w = 4, decal = 5 } = {}) => forme(d, m.base, { w, ombre: m.ombre, decal });

/** Orteil ou gros doigt vu de face, l'ongle en bas. (x;y) = milieu de la racine. */
export const orteil = (x, y, l, h, peau, { r = 0, ongle = "#f4ead0", w = 5, pointu = false } = {}) =>
  place(
    forme([[-l / 2, 0], [-l * 0.52, h * 0.6], [-l * 0.2, h], [l * 0.24, h], [l * 0.52, h * 0.6], [l / 2, 0], [0, -h * 0.2]], peau.base, {
      w, ombre: peau.ombre, decal: l * 0.24,
      dedans: pointu ? "" : aplat([[-l * 0.26, h * 0.62], [l * 0.26, h * 0.62], [l * 0.2, h * 1.1], [-l * 0.2, h * 1.1]], ongle) + trait([[-l * 0.28, h * 0.64], [0, h * 0.54], [l * 0.28, h * 0.64]], w * 0.5),
    }) + (pointu ? forme([[-l * 0.2, h * 0.72, 1], [l * 0.2, h * 0.72, 1], [-l * 0.06, h * 1.16, 1]], ongle, { w: w * 0.7 }) : ""),
    { x, y, r },
  );

/** Pied de bête posé au sol, pointe à gauche. (x;y) = talon, l = longueur ; griffu : petites griffes. Un second pied : { x, y, e } dans `aussi`. */
export function pied(x, y, l, peau, { h = l * 0.46, w = 5.5, griffu = true, n = 3, aussi = [] } = {}) {
  const lo = (l * 0.84) / n;
  const s =
    forme([[l * 0.04, -h * 0.5], [l * 0.02, 0, 1], [-l * 0.86, 0, 1], [-l * 0.9, -h * 0.5], [-l * 0.6, -h * 0.95], [-l * 0.2, -h * 1.1]], peau.base, { w, ombre: peau.ombre, decal: l * 0.1 }) +
    repete(orteil(-l * 0.96 + lo * (n - 0.55), -h * 0.52, lo * 1.08, h * 0.52, peau, { w: w * 0.85, pointu: griffu }), ...Array.from({ length: n - 1 }, (_, i) => ({ x: -lo * (i + 1) })));
  return place(aussi.length ? repete(s, ...aussi) : s, { x, y });
}

/**
 * Bras, jambe, queue : un ruban charnu le long d'une ligne, bout de départ arrondi (l'épaule), avec son ombre et sa lumière.
 * Écrit en courbes : quelques points suffisent. rond : false = départ coupé net.
 */
export function membre(ligne, largeurs, peau, { w = 6, decal = 12, lisere = 4, dedans: d = "", rond = true, clair = true } = {}) {
  const r = ruban(ligne, largeurs, 30);
  const g = r.g.filter((_, i) => i % 3 === 0 || i === r.g.length - 1 || i % 3 === (r.g.length > 7 ? 9 : 1));
  const dr = r.d.filter((_, i) => i % 3 === 0 || i === r.d.length - 1 || i % 3 === (r.d.length > 7 ? 9 : 1));
  const net = (l, i) => ({ x: l[i].x, y: l[i].y, c: true });
  const [a, b] = [dr[0], g[0]];
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const [ux, uy] = [a.x - c.x, a.y - c.y];
  // Vers l'arrière du membre : la perpendiculaire qui s'éloigne du deuxième jalon.
  const k = (r.g[1].x - b.x) * uy - (r.g[1].y - b.y) * ux > 0 ? -1 : 1;
  const bout = rond ? [0.8, 1.57, 2.34].map((t) => ({ x: c.x + ux * Math.cos(t) + k * uy * Math.sin(t) * 0.9, y: c.y + uy * Math.cos(t) - k * ux * Math.sin(t) * 0.9 })) : [];
  const corps = [...(rond ? g : [net(g, 0), ...g.slice(1)]).slice(0, -1), net(g, g.length - 1), ...(dr.length === g.length ? [net(dr, dr.length - 1)] : []), ...[...dr].reverse().slice(1)];
  if (!rond) corps[corps.length - 1] = net(dr, 0);
  return forme([...corps, ...bout], peau.base, { w, ombre: peau.ombre, decal, lumiere: clair ? peau.clair : undefined, lisere, dedans: d });
}

/** Main refermée sur un manche vertical passant en x = 0, dos de la main à droite. e = taille. */
export function poigne(peau, { x = 0, y = 0, r = 0, e = 1, ex = e, n = 4, griffes = false, w = 5 } = {}) {
  const pas = 58 / n;
  const h = 30 / n + 1;
  const t = -24 + (n - 1) * pas;
  const doigt = forme([[-18, t], [-12, t - h], [8, t - h], [20, t - h * 0.6], [22, t + h * 0.4], [12, t + h], [-12, t + h]], peau.base, { w: w * 0.85, ombre: peau.ombre, decal: 4 }) + (griffes ? forme([[-14, t - h * 0.5, 1], [-28, t + h * 0.4, 1], [-13, t + h * 0.7, 1]], IVOIRE.base, { w: w * 0.6 }) : "");
  return place(forme("6,-30 26,-30 40,-8 40,20 26,36 6,34", peau.base, { w, ombre: peau.ombre, decal: 9 }) + repete(doigt, ...Array.from({ length: n - 1 }, (_, i) => ({ y: -pas * (i + 1) }))), { x, y, r, ex, ey: e });
}

/** Rangée de dents le long d'une ligne : triangles qui descendent (sens = 1) ou montent (-1). */
export function dents(ligne, n, h, { sens = 1, couleur = IVOIRE.base, large = 0.9 } = {}) {
  const j = jalons(ligne, false, 4);
  const a = (t) => j[Math.min(j.length - 1, Math.round(t * (j.length - 1)))];
  const p = [];
  for (let i = 0; i < n; i += 1) {
    const u = a((i + (1 - large) / 2) / n);
    const m = a((i + 0.5) / n);
    const v = a((i + (1 + large) / 2) / n);
    p.push([u.x, u.y, 1], [m.x, m.y + sens * h * (i % 2 ? 0.72 : 1), 1], [v.x, v.y, 1]);
  }
  const f = a(1);
  const d = a(0);
  return aplat([...p, [f.x, f.y - sens * 3, 1], [d.x, d.y - sens * 3, 1]], couleur, `stroke="${ENCRE}" stroke-width="22" stroke-linejoin="round"`);
}

/** Épi de fourrure : une masse dont le bord est en mèches. Écrire les pointes avec « ! ». */
export const fourrure = (d, m, { w = 6, decal = 12, lisere = 5, dedans: c = "" } = {}) => forme(d, m.base, { w, ombre: m.ombre, decal, lumiere: m.clair, lisere, dedans: c });

/**
 * calque() pour les dessins chargés : même rendu, mais le liseré de forme() est découpé sans réécrire le tracé (10 % de moins).
 */
export function calque(id, svg) {
  const envers = /<defs><path class="e" id="(\w+)i" d="[^"]*" fill-rule="evenodd"\/><\/defs>(<g clip-path="url\(#\1c\)"[^>]*>)<use href="#\1" fill="([^"]+)"\/>(?:<use href="#\1i" fill="([^"]+)" x="([-.\d]+)" y="([-.\d]+)"\/>)?<use href="#\1i" fill="([^"]+)" x="([-.\d]+)" y="([-.\d]+)"\/>/g;
  const n = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
  return calqueNu(id, svg.replace(envers, (_, k, g, base, ombre, ox, oy, clair, lx, ly) => `${g}<use href="#${k}" fill="${clair}"/><g clip-path="url(#${k}c)" transform="translate(${lx} ${ly})">${ombre ? `<use href="#${k}" fill="${ombre}"/><use href="#${k}" fill="${base}" x="${n(ox - lx)}" y="${n(oy - ly)}"/>` : `<use href="#${k}" fill="${base}"/>`}</g>`));
}
