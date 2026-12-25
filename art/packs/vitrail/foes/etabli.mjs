// L'établi des adversaires : ce que les quinze dessins de foes/ partagent. Tout regarde vers la GAUCHE.
//   const p = ici({ x, y, s, r });   un repère local ; p(chemin) le pose, p.c(x, y) pose un point
//   taille(L, contour, verre, pans)  une forme et ses facettes : c'est le geste de base
//   patte(), botte(), poings()       les extrémités, toujours plus grosses que nature : lisibles à 96 px
import { pose, poseur, lisse, rond, poly, nuance, meche, jalons, plaque, TRAIT } from "../style.mjs";

/** Repère local : p(d) place un chemin, p.c(x, y) un point, p.a(...) un repère posé dans celui-ci. */
export function ici(o = {}) {
  const p = (d) => pose(d, o);
  p.c = poseur(o);
  p.o = o;
  p.s = o.s ?? 1;
  return p;
}
const boite = (d) => {
  const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const [xs, ys] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2)];
  const [a, b, c, e] = [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2];
  return poly([[a, b], [c, b], [c, e], [a, e]]);
};
/**
 * Une forme taillée à facettes : le contour, son verre, puis des pans [chemin, verre, options] coupés net par le
 * contour. plomb : silhouette ; pli : lignes intérieures. Le dégradé du verre suit la forme, pas le dessin.
 */
export function taille(L, contour, verre, pans = [], { plomb = 7, pli = 4, v = 0 } = {}) {
  if (pans.length === 0) return L.verre(contour, verre, { plomb, v });
  return L.decoupe(
    contour,
    (c) => {
      c.verre(boite(contour), verre, { plomb: 0, v });
      for (const [d, couleur, o] of pans) c.verre(d, couleur, { plomb: pli, v: 0, ...o });
    },
    { plomb },
  );
}
/** Traits peints (bouche, narines, plis d'expression) : un seul appel par calque, à la fin, coûte moins cher. */
export const traits = (L, ds, l = 5, couleur = TRAIT, op = 1) =>
  L.peint(`<path d="${ds.join("")}" fill="none" stroke="${couleur}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`);

/** Patte de bête posée au sol : x = milieu, y = sol, l = largeur ; doigts vers la gauche. */
export function patte(L, x, y, l, couleur, { griffe = "lin", doigts = 3, plomb = 6 } = {}) {
  const k = l / 100;
  const q = ici({ x, y, s: k });
  L.verre(q(lisse([[-54, 0, 1], [-60, -26], [-34, -46], [24, -48], [48, -26], [50, 0, 1]])), couleur, { plomb, v: 0 });
  for (let i = 0; i < doigts; i += 1) {
    const dx = -44 + i * (76 / doigts);
    if (griffe) L.verre(q(poly([[dx - 16, 0], [dx - 4, -20], [dx + 7, 0]])), griffe, { plomb: 3, v: 0 });
    if (i) L.trait(q(`M${dx - 15} -34Q${dx - 21} -20 ${dx - 18} -4`), { l: 3 });
  }
  return L;
}
/** Botte : talon sous x, pointe vers la gauche, y = sol, h = hauteur de tige. */
export function botte(L, x, y, h, couleur, { l = 46, plomb = 6, revers = null } = {}) {
  const k = l / 46;
  L.verre(lisse([[x - 22 * k, y - h, 1], [x + 24 * k, y - h, 1], [x + 25 * k, y - 20], [x + 27 * k, y, 1], [x - 56 * k, y, 1], [x - 56 * k, y - 16], [x - 40 * k, y - 27], [x - 22 * k, y - 34]]), couleur, { plomb, v: 0 });
  L.verre(poly([[x - 58 * k, y - 9], [x + 28 * k, y - 9], [x + 28 * k, y + 1], [x - 58 * k, y + 1]]), nuance(couleur, -0.35), { plomb: plomb * 0.6, v: 0 });
  if (revers) L.verre(plaque(x + k, y - h, 56 * k, 18, 5), revers, { plomb: plomb * 0.8, v: 0 });
  return L;
}
/** Poing de bête, vu de côté, fermé sur un manche vertical (r l'incline) : quatre doigts vers la gauche. */
export function griffes(L, x, y, l, couleur, { r = 0, doigts = 3, plomb = 5.5, miroir = false } = {}) {
  const q = ici({ x, y, r, s: l / 100, miroir });
  L.verre(q(lisse([[-30, -44], [18, -52], [48, -26], [50, 20], [24, 48], [-28, 44]])), nuance(couleur, -0.12), { plomb, v: 1 });
  for (let i = 0; i < doigts; i += 1) L.verre(q(plaque(-18, -30 + (i * 74) / doigts + 5, 64, 72 / doigts, 11)), nuance(couleur, i % 2 ? 0 : 0.18), { plomb: plomb * 0.7, v: 2 });
  return L;
}
/** Petit œil de bande : blanc, iris, pupille, paupière lourde (0 à 1), pente > 0 = méchant pour un œil à droite. */
export function oeil(L, x, y, r, { iris = "miel", peau, paupiere = 0.35, pente = 0, regard = [-0.4, 0.1], blanc = "givre", plomb = 4 } = {}) {
  const [ix, iy] = [x + regard[0] * r * 0.5, y + regard[1] * r * 0.5];
  L.decoupe(
    rond(x, y, r),
    (c) => {
      c.verre(boite(rond(x, y, r)), blanc, { plomb: 0, v: 2 });
      c.cercle(ix, iy, r * 0.6, iris, { plomb: plomb * 0.5, v: 0 });
      c.cercle(ix, iy, r * 0.32, ["#5A3E7A", "#3A2A58", "#2C2148"], { plomb: 0, v: 0 });
      c.cercle(ix - r * 0.18, iy - r * 0.22, r * 0.14, "givre", { plomb: 0 });
      if (paupiere > 0) {
        const h = y - r + paupiere * 2 * r;
        c.verre(poly([[x - 2 * r, y - 2 * r], [x + 2 * r, y - 2 * r], [x + 1.2 * r, h - pente * r], [x - 1.2 * r, h + pente * r]]), peau, { plomb: plomb * 0.8, v: 2 });
      }
    },
    { plomb },
  );
  return L;
}
/** Rangée de touffes (crinière, poitrail, fourrure) : pts = [[x, y, direction°, longueur, largeur], …]. */
export function touffes(L, pts, couleurs, { plomb = 4.5, courbe = 0.25 } = {}) {
  pts.forEach(([x, y, a, h, l = h * 0.6], i) => {
    const t = (a * Math.PI) / 180;
    const [dx, dy] = [Math.cos(t), Math.sin(t)];
    L.verre(meche([x, y], [x + dx * h * 0.55 - dy * h * courbe, y + dy * h * 0.55 + dx * h * courbe], [x + dx * h, y + dy * h], l, 1.15), couleurs[i % couleurs.length], { plomb, v: i % 4 });
  });
  return L;
}
/** Comme fuseau(), mais les deux bouts sont ronds : bras, jambe, doigt, queue. */
export function boudin(pts, larges, pas = 5) {
  const js = jalons(pts, pas + 1);
  const l = (i) => {
    const t = (i / pas) * (larges.length - 1);
    const j = Math.min(larges.length - 2, Math.floor(t));
    return (larges[j] + (larges[j + 1] - larges[j]) * (t - j)) / 2;
  };
  const de = ({ x, y, r }, dir, k) => [x + Math.cos(((r + dir) * Math.PI) / 180) * k, y + Math.sin(((r + dir) * Math.PI) / 180) * k];
  const n = js.length - 1;
  return lisse([de(js[0], 180, l(0) * 0.8), ...js.map((j, i) => de(j, -90, l(i))), de(js[n], 0, l(n) * 0.8), ...js.map((j, i) => de(j, 90, l(i))).reverse()]);
}
/** Un membre, bouts ronds. */
export function membre(L, pts, larges, couleur, { plomb = 7, pas = 4, v = 0 } = {}) {
  return L.verre(boudin(pts, larges, pas), couleur, { plomb, v });
}
/**
 * Une volute : ruban qui s'enroule vers x;y, plein au dehors, pointu au cœur (vent, brume, fumée, vague).
 * r : rayon du dehors ; de : angle de l'attache (degrés, 0 = midi) ; tours : nombre de tours ; sens : 1 horaire ;
 * l : épaisseur à l'attache ; queue : [x, y] d'où vient le ruban ; base : largeur de cette attache (0 : pointe).
 */
export function volute(x, y, r, { de = 180, tours = 1.3, sens = 1, l = r * 0.42, queue = null, base = 0, k = 0.12 } = {}) {
  const n = Math.max(6, Math.round(tours * 7));
  const [dehors, dedans] = [[], []];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const a = ((de + sens * t * tours * 360 - 90) * Math.PI) / 180;
    const ray = r * (1 - t * (1 - k));
    const e = Math.min(l * (1 - t) ** 0.8, ray * 0.62);
    dehors.push([x + Math.cos(a) * ray, y + Math.sin(a) * ray]);
    dedans.push([x + Math.cos(a) * (ray - e), y + Math.sin(a) * (ray - e)]);
  }
  dehors[n] = [...dehors[n], 1];
  const corps = [...dehors, ...dedans.slice(0, -1).reverse()];
  if (!queue) return lisse([[...corps[0], 1], ...corps.slice(1, -1), [...corps[corps.length - 1], 1]]);
  if (!base) return lisse([[...queue, 1], ...corps]);
  // attache large : à cacher derrière une autre forme
  const [ax, ay] = [corps[0][0] - queue[0], corps[0][1] - queue[1]];
  const m = Math.hypot(ax, ay) || 1;
  const [nx, ny] = [(-ay / m) * base * 0.5 * sens, (ax / m) * base * 0.5 * sens];
  return lisse([[queue[0] + nx, queue[1] + ny, 1], [queue[0] - nx, queue[1] - ny, 1], ...corps]);
}
/** Lueur douce sans bord, posée derrière un être (peinte, un seul dégradé). */
export function halo(L, x, y, rx, ry, couleur, op = 0.6) {
  const id = `${L.id}ha${Math.round(x)}`;
  L.def(`<radialGradient id="${id}"><stop stop-color="${couleur}" stop-opacity="${op}"/><stop offset=".55" stop-color="${couleur}" stop-opacity="${Math.round(op * 55) / 100}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0"/></radialGradient>`);
  return L.peint(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`);
}
/** Une feuille, de sa queue (x;y) vers l'angle a (degrés), nervure comprise. */
export function feuille(L, x, y, a, l, couleur, { plomb = 4.5 } = {}) {
  const q = ici({ x, y, r: a, s: l / 100 });
  L.verre(q("M0 0Q36 -42 100 -6Q62 36 0 0Z"), couleur, { plomb, v: 0 });
  L.trait(q("M-16 4L66 -4"), { l: Math.max(2, plomb * 0.6) });
  return L;
}
/**
 * Contour de fourrure : pts, dans le sens des aiguilles d'une montre, décrit la masse ; n mèches de longueur h en
 * sortent, tirées vers le bas (tombe : 0 à 1). De quoi faire un ours, une perruque ou un mouton mouillé.
 */
export function toison(pts, n, h, { tombe = 0.7 } = {}) {
  const js = jalons([...pts, pts[0]], n + 1);
  const q = ([x, y]) => `${Math.round(x)} ${Math.round(y)}`;
  let d = `M${q([js[0].x, js[0].y])}`;
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [js[i], i === n - 1 ? js[0] : js[i + 1]];
    const t = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    const k = h * (i % 2 ? 1 : 0.78);
    const [nx, ny] = [Math.cos(t) * k, Math.sin(t) * k];
    const bout = [(a.x + b.x) / 2 + nx * 0.8 + (b.x - a.x) * 0.12, (a.y + b.y) / 2 + ny * 0.7 + h * tombe * 0.7];
    d += `Q${q([a.x + nx * 0.7, a.y + ny * 0.7 + h * tombe * 0.2])} ${q(bout)}Q${q([(a.x + b.x) / 2 + nx * 0.2, (a.y + b.y) / 2 + ny * 0.2 + h * tombe * 0.2])} ${q([b.x, b.y])}`;
  }
  return `${d}Z`;
}
