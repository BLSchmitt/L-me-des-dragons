// « Grande Machine » : la bibliothèque commune. Tout est fait de plaques à facettes ; la lumière est calculée
// arête par arête (une clé froide en haut à gauche, un retour de fournaise en bas à droite), si bien que chaque
// pièce, même tournée ou retournée, est éclairée par la même lampe et le même feu.

// --- Nombres, couleurs -----------------------------------------------------------------------------
export const n1 = (v) => Math.round(v * 10) / 10;
export const rad = (d) => (d * Math.PI) / 180;
/** Joint des morceaux de SVG, listes imbriquées comprises. */
export const j = (...m) => m.flat(9).filter((s) => typeof s === "string").join("");
export const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Hasard sans hasard : toujours le même nombre pour la même graine. */
export const alea = (g) => { const v = Math.sin(g * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const mel = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };

/** Aciers, cuivres, feux et lampes. */
export const M = {
  acier: "#7fa6c6", acierC: "#b9d3e6", acierS: "#4c7396", nuit: "#2b4a70", encre: "#13224a",
  cuivre: "#d9803f", cuivreS: "#a4532c", laiton: "#eeb546", or: "#ffd35c", blanc: "#eef6fc",
  feu: "#ff8a2a", feuC: "#ffd257", braise: "#ec4a1f", cyan: "#4fe6ff", cyanS: "#1296c4",
};

// --- État d'un dessin : lumière, blessure, dégradés -----------------------------------------------
const JOUR = { cle: [-0.55, -0.83], cleC: "#f4fbff", nuit: "#16204e", chaud: [0.62, 0.78], chaudC: "#ff9a3d", force: 1 };
let L = JOUR;
let E = {};
let defs = null, prefixe = "x";
export const etat = () => E;
/** Change la lumière le temps d'un dessin. */
export function lumiere(l, f) { const a = L; L = { ...L, ...l }; try { return j(f()); } finally { L = a; } }

/** Dernière main sur une couleur : un héros blessé a la tôle ternie. */
function fin(c) {
  if (!c || c[0] !== "#" || !E.wounded) return c;
  const [r, g, b] = rgb(c), y = r * 0.3 + g * 0.59 + b * 0.11;
  return hex([r, g, b].map((v) => (v + (y - v) * 0.26) * 0.95));
}

function def(corps) {
  if (!defs.has(corps)) defs.set(corps, `${prefixe}${defs.size}`);
  return `url(#${defs.get(corps)})`;
}
/** Dégradé droit ; angle en degrés (0 : de gauche à droite, 90 : de haut en bas). */
export function grad(arrets, a = 90) {
  const c = Math.cos(rad(a)) / 2, s = Math.sin(rad(a)) / 2;
  return def(`<linearGradient id="@" x1="${n1(50 - c * 100)}%" y1="${n1(50 - s * 100)}%" x2="${n1(50 + c * 100)}%" y2="${n1(50 + s * 100)}%">${stops(arrets)}</linearGradient>`);
}
export const gradR = (arrets, cx = 50, cy = 50, r = 50) => def(`<radialGradient id="@" cx="${cx}%" cy="${cy}%" r="${r}%">${stops(arrets)}</radialGradient>`);
const stops = (a) => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${fin(c)}"${op === undefined ? "" : ` stop-opacity="${op}"`}/>`).join("");
export const flou = (r) => def(`<filter id="@" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${r}"/></filter>`);

/** Ne garde que ce qui est hors du disque de rayon r (cadres). */
export const evide = (r, f) => { const m = def(`<mask id="@" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><circle cx="256" cy="256" r="${r}" fill="#000"/></mask>`); return `<g mask="${m}">${j(f())}</g>`; };
/** Un calque : ses dégradés voyagent avec lui. */
export function calque(id, f) {
  defs = new Map(); prefixe = `${id}-`;
  const svg = j(f());
  const d = [...defs].map(([corps, nom]) => corps.replace("@", nom)).join("");
  return { id, svg, defs: d };
}
/** Monte un dessin : liste de [nom, fonction]. Les calques vides disparaissent. */
export function dessin(calques, opts = {}, lum = {}) {
  const avant = [E, L]; E = opts; L = { ...JOUR, ...lum };
  try { return calques.filter((c) => c && c[1]).map(([id, f]) => calque(id, f)).filter((c) => c.svg); } finally { [E, L] = avant; }
}

// --- Repères : on déplace les points, pas les dessins (la lumière reste juste) ---------------------
const PILE = [{ f: (x, y) => [x, y], e: 1 }];
const haut = () => PILE[PILE.length - 1];
export const pt = (p) => haut().f(p[0], p[1]);
export const ech = () => haut().e;
export function avec(t, dedans) {
  const { x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, f } = t, c = Math.cos(rad(r)), n = Math.sin(rad(r)), p = haut();
  const g = f ?? ((u, v) => [x + u * s * sx * c - v * s * sy * n, y + u * s * sx * n + v * s * sy * c]);
  PILE.push({ f: (u, v) => p.f(...g(u, v)), e: f ? p.e : p.e * s * Math.sqrt(Math.abs(sx * sy)) });
  try { return j(dedans()); } finally { PILE.pop(); }
}
/** Le même dessin, puis son reflet autour de x = axe. */
export const paire = (dedans, axe = 256) => j(avec({ x: 2 * axe, sx: -1 }, () => dedans(-1)), avec({}, () => dedans(1)));

// --- Formes simples --------------------------------------------------------------------------------
const attr = (fill, o = {}) =>
  ` fill="${fin(fill ?? "none")}"` +
  (o.t ? ` stroke="${fin(o.t)}" stroke-width="${n1((o.w ?? 2) * ech())}" stroke-linejoin="${o.jo ?? "round"}" stroke-linecap="${o.cap ?? "round"}"` : "") +
  (o.tirets ? ` stroke-dasharray="${o.tirets}"` : "") +
  (o.op === undefined ? "" : ` opacity="${n1(o.op * 100) / 100}"`) + (o.flou ? ` filter="${flou(o.flou)}"` : "") +
  (o.ecran ? ' style="mix-blend-mode:screen"' : "");
const brut = (P, fill, o) => `<path d="M${P.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L")}${o?.ouvert ? "" : "Z"}"${attr(fill, o)}/>`;
export const poly = (pts, fill, o) => brut(pts.map(pt), fill, o);
export const ligne = (pts, coul, w = 2, o = {}) => brut(pts.map(pt), "none", { t: coul, w, ouvert: 1, ...o });
/** Tracé courbe (M, L, C, Q, Z en absolu) : chaque point passe par le repère. */
export function trace(d, fill, o) {
  const r = d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, x, y) => { const p = pt([+x, +y]); return `${n1(p[0])} ${n1(p[1])}`; });
  return `<path d="${r}"${attr(fill, o)}/>`;
}
const K = 0.5523;
export const rond = (x, y, rx, fill, o = {}) => {
  const ry = o.ry ?? rx, a = rx * K, b = ry * K;
  return trace(`M${x - rx} ${y}C${x - rx} ${y - b} ${x - a} ${y - ry} ${x} ${y - ry}C${x + a} ${y - ry} ${x + rx} ${y - b} ${x + rx} ${y}C${x + rx} ${y + b} ${x + a} ${y + ry} ${x} ${y + ry}C${x - a} ${y + ry} ${x - rx} ${y + b} ${x - rx} ${y}Z`.replace(/-?\d+\.\d{3,}/g, (v) => (+v).toFixed(2)), fill, o);
};
export const rect = (x, y, w, h, c = 0) => (c ? [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]] : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
export const ngone = (x, y, r, n = 8, a = 0, ry = r) => suite(n, (i) => [x + r * Math.cos(rad(a + (i * 360) / n)), y + ry * Math.sin(rad(a + (i * 360) / n))]);
/** Reflet d'une liste de points autour de x = 0 (ou axe). */
export const sym = (pts, axe = 0) => pts.map(([x, y]) => [2 * axe - x, y]).reverse();

// --- Lumière ---------------------------------------------------------------------------------------
/** Teinte d'une facette dont la normale est (nx, ny). */
export function teinte(c, nx, ny, f = 1) {
  const k = nx * L.cle[0] + ny * L.cle[1], w = nx * L.chaud[0] + ny * L.chaud[1];
  let r = k > 0 ? mel(c, L.cleC, k * 0.62 * f) : mel(c, L.nuit, -k * 0.55 * f);
  if (w > 0.42) r = mel(r, L.chaudC, (w - 0.42) * 1.28 * L.force);
  return r;
}
export const clair = (c, t = 0.3) => mel(c, L.cleC, t);
export const fonce = (c, t = 0.3) => mel(c, L.nuit, t);
/** Halo de lumière qui s'ajoute à ce qu'il touche. */
export const lueur = (x, y, r, c, op = 0.8) => rond(x, y, r, gradR([[0, c, op], [0.35, c, op * 0.42], [1, c, 0]]), { ecran: 1 });

const aire = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/** Rentre un contour de b vers l'intérieur. */
function rentre(P, b) {
  const g = aire(P) > 0 ? 1 : -1, n = P.length;
  const N = P.map((p, i) => { const q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [(g * dy) / l, (-g * dx) / l]; });
  const Q = P.map((p, i) => {
    const a = N[(i + n - 1) % n], c = N[i], d = Math.max(0.35, 1 + a[0] * c[0] + a[1] * c[1]);
    return [p[0] - (b * (a[0] + c[0])) / d, p[1] - (b * (a[1] + c[1])) / d];
  });
  return { N, Q };
}
/** Garde la partie d'un polygone où a·x + b·y > c. */
function garde(P, a, b, c) {
  const v = (p) => a * p[0] + b * p[1] - c, R = [];
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length], u = v(p), w = v(q);
    if (u >= 0) R.push(p);
    if (u * w < 0) { const t = u / (u - w); R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return R;
}
/** Deux bandes de reflet en travers d'une plaque polie. */
function reflets(P, op, d = 0.36) {
  const u = [0.82, 0.57], v = P.map((p) => p[0] * u[0] + p[1] * u[1]), a = Math.min(...v), l = Math.max(...v) - a;
  return [[d, 0.1], [d + 0.16, 0.035]].map(([o, w]) => {
    const B = garde(garde(P, u[0], u[1], a + l * o), -u[0], -u[1], -(a + l * (o + w)));
    return B.length > 2 && brut(B, "#ffffff", { op });
  });
}

// --- Tôlerie ---------------------------------------------------------------------------------------
/** Plaque à bords biseautés. b : largeur du biseau ; riv : rivets aux angles ; refl : force du reflet. */
export function plaque(pts, c, { b = 6, riv = 0, refl = 0, t = 1.6, contour, d, pente } = {}) {
  const P = pts.map(pt), { N, Q } = rentre(P, b * ech()), n = P.length;
  return j(
    brut(P, fonce(c, 0.3), t ? { t: contour ?? fonce(c, 0.78), w: t } : {}),
    N.map((m, i) => brut([P[i], P[(i + 1) % n], Q[(i + 1) % n], Q[i]], teinte(c, m[0], m[1]))),
    brut(Q, grad([[0, clair(c, 0.24)], [0.5, c], [1, fonce(c, 0.26)]], pente ?? 62)),
    refl && reflets(Q, refl, d),
    riv && rentre(P, (b + riv * 1.9) * ech()).Q.map(([x, y]) => rivetB(x, y, riv * ech(), c)),
  );
}
const rivetB = (x, y, r, c) => `<circle cx="${n1(x + r * 0.25)}" cy="${n1(y + r * 0.35)}" r="${n1(r)}" fill="${fin(fonce(c, 0.55))}"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * 0.86)}" fill="${fin(clair(c, 0.45))}"/>`;
export const rivet = (x, y, r = 3, c = M.laiton) => { const p = pt([x, y]); return rivetB(p[0], p[1], r * ech(), c); };
export const rivets = (a, b, n, r = 3, c = M.laiton) => suite(n, (i) => { const t = n > 1 ? i / (n - 1) : 0.5; return rivet(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, c); });

/** Barre à facettes entre deux points ; prof : bords des facettes de -1 à 1. */
function barre(x1, y1, x2, y2, w1, w2, c, prof, t = 1.4) {
  const [a, b] = [pt([x1, y1]), pt([x2, y2])], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = ech();
  const p = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], A = (u) => [a[0] + p[0] * u * w1 * e / 2, a[1] + p[1] * u * w1 * e / 2], B = (u) => [b[0] + p[0] * u * w2 * e / 2, b[1] + p[1] * u * w2 * e / 2];
  return j(
    brut([A(-1), B(-1), B(1), A(1)], c, { t: fonce(c, 0.78), w: t }),
    prof.slice(1).map((v, i) => { const u = prof[i], m = (u + v) / 2; return brut([A(u), B(u), B(v), A(v)], teinte(mel(c, L.cleC, 0.12 * (1 - m * m)), p[0] * m * 1.15, p[1] * m * 1.15)); }),
  );
}
/** Poutre à trois pans. */
export const poutre = (x1, y1, x2, y2, w1, c, w2 = w1) => barre(x1, y1, x2, y2, w1, w2, c, [-1, -0.42, 0.42, 1]);
/** Tube poli : pans plus serrés et un trait de lumière. */
export const tube = (x1, y1, x2, y2, w1, c, w2 = w1) => barre(x1, y1, x2, y2, w1, w2, c, [-1, -0.8, -0.5, -0.1, 0.35, 0.72, 1]);
/** Vérin : fourreau, bague, tige claire. */
export function piston(x1, y1, x2, y2, w, c = M.cuivre, k = 0.55) {
  const X = x1 + (x2 - x1) * k, Y = y1 + (y2 - y1) * k, u = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1), v = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1);
  return j(tube(X, Y, x2, y2, w * 0.5, M.acierC), tube(x1, y1, X, Y, w, c), tube(X - u * w * 0.35, Y - v * w * 0.35, X + u * w * 0.12, Y + v * w * 0.12, w * 1.25, M.laiton));
}
/** Tuyau souple ou coudé : liste de points ; bagues aux points nommés. */
export function tuyau(pts, w, c = M.cuivre, { bagues = [], courbe = 0 } = {}) {
  const d = courbe ? lisse(pts) : "M" + pts.map((p) => p.join(" ")).join("L"), e = ech();
  const dec = (o, t, k) => avec({ x: 0, y: 0 }, () => { const s = trace(d, "none", { t, w: k }); return `<g transform="translate(${n1(L.cle[0] * o * e)} ${n1(L.cle[1] * o * e)})">${s}</g>`; });
  return j(trace(d, "none", { t: fonce(c, 0.75), w: w + 3 }), trace(d, "none", { t: fonce(c, 0.32), w }), dec(w * 0.1, c, w * 0.68), dec(w * 0.2, clair(c, 0.32), w * 0.32), dec(w * 0.24, clair(c, 0.8), w * 0.09),
    bagues.map((i) => { const p = pts[i], q = pts[i + 1] ?? pts[i - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((q[0] - p[0]) / l) * w * 0.22, v = ((q[1] - p[1]) / l) * w * 0.22; return tube(p[0] - u, p[1] - v, p[0] + u, p[1] + v, w * 1.42, M.laiton); }));
}
export const lisse = (p) => { let d = `M${p[0].map(n1).join(" ")}`; for (let i = 1; i < p.length - 1; i++) { const m = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; d += `Q${p[i].map(n1).join(" ")} ${m.map(n1).join(" ")}`; } return d; };

/** Rouage : couronne dentée, moyeu, rayons. */
export function rouage(x, y, r, dents, c = M.laiton, { a = 0, rayons = 5, creux = "#1d3560", plein } = {}) {
  const pas = 360 / dents, D = [];
  for (let i = 0; i < dents; i++) for (const [o, k] of [[-0.27, 0.86], [-0.17, 1], [0.17, 1], [0.27, 0.86]]) D.push([x + r * k * Math.cos(rad(a + (i + o) * pas)), y + r * k * Math.sin(rad(a + (i + o) * pas))]);
  const n = Math.max(10, Math.min(20, dents));
  return j(
    poly(D, grad([[0, clair(c, 0.5)], [0.5, c], [1, fonce(c, 0.42)]], 55), { t: fonce(c, 0.75), w: 1.6 }),
    plein ? plaque(ngone(x, y, r * 0.72, n, a), c, { b: r * 0.07, t: 0 }) : [
      poly(ngone(x, y, r * 0.7, n, a), creux, { t: fonce(c, 0.6), w: 1.4 }),
      suite(rayons, (i) => { const q = rad(a + (i * 360) / rayons); return poutre(x, y, x + Math.cos(q) * r * 0.74, y + Math.sin(q) * r * 0.74, r * 0.17, c); }),
    ],
    plaque(ngone(x, y, r * 0.27, 8, a + 22), c, { b: r * 0.07 }),
    poly(ngone(x, y, r * 0.1, 8, a), creux),
  );
}
/** Lampe : douille à pans, verre qui brille, halo. */
export function lampe(x, y, r, c = M.cyan, { douille = M.laiton, halo = 2.6, n = 8, op = 0.75 } = {}) {
  const k = E.wounded ? 0.55 : 1;
  return j(douille && plaque(ngone(x, y, r * 1.42, n, 22.5), douille, { b: r * 0.24 }),
    poly(ngone(x, y, r, n, 22.5), gradR([[0, mel(c, "#ffffff", 0.9)], [0.45, mel(c, "#ffffff", 0.35)], [1, mel(c, "#0b2b66", 0.28)]], 42, 38, 62), { t: fonce(c, 0.6), w: 1.2 }),
    poly(ngone(x - r * 0.32, y - r * 0.36, r * 0.24, 6, 0), "#ffffff", { op: 0.9 }),
    halo && lueur(x, y, r * halo, c, op * k));
}
/** Fournaise : bouche de feu derrière des barreaux. */
export function fournaise(pts, { barres = 4, c = M.cuivre, cadre = 7, halo = 1.4, vert = 0, feu = [M.feuC, M.feu, M.braise] } = {}) {
  const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
  const P = pts.map(pt), k = E.wounded ? 0.6 : 1;
  const bande = (i) => { const o = (i + 1) / (barres + 1), q = Math.max(cadre * 0.42, (vert ? w : h) * 0.045); const B = vert ? [[x0 + w * o - q, y0], [x0 + w * o + q, y0], [x0 + w * o + q, y1], [x0 + w * o - q, y1]] : [[x0, y0 + h * o - q], [x1, y0 + h * o - q], [x1, y0 + h * o + q], [x0, y0 + h * o + q]]; return B; };
  const dans = (B) => { const l = vert ? [0, 1] : [1, 0]; // rogne le barreau aux pans du trou
    let R = B; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], g = aire(pts) > 0 ? 1 : -1, a = -g * (q[1] - p[1]), b = g * (q[0] - p[0]); R = garde(R, a, b, a * p[0] + b * p[1]); }); return R; };
  return j(cadre && plaque(rentre(pts, -cadre).Q, c, { b: cadre * 0.45 }),
    brut(P, gradR([[0, "#fffbe0"], [0.3, feu[0]], [0.68, feu[1]], [1, feu[2]]], 50, 62, 66)),
    suite(barres, (i) => { const B = dans(bande(i)); return B.length > 2 && poly(B, grad([[0, fonce(c, 0.2)], [1, fonce(c, 0.66)]], vert ? 0 : 90)); }),
    halo && lueur(cx, cy, Math.max(w, h) * halo, feu[1], 0.62 * k));
}
/** Cadran sans chiffres. */
export const cadran = (x, y, r, a = -40, { c = M.laiton, fond = "#f6f0dc", aig = "#d8402c" } = {}) => j(
  plaque(ngone(x, y, r, 12, 15), c, { b: r * 0.17 }), poly(ngone(x, y, r * 0.76, 12, 15), gradR([[0, "#ffffff"], [1, fond]], 40, 35, 75)),
  suite(8, (i) => { const q = rad(-210 + i * 34.3), u = Math.cos(q), v = Math.sin(q); return ligne([[x + u * r * 0.55, y + v * r * 0.55], [x + u * r * 0.67, y + v * r * 0.67]], "#33507a", r * 0.06); }),
  ligne([[x - Math.cos(rad(a)) * r * 0.16, y - Math.sin(rad(a)) * r * 0.16], [x + Math.cos(rad(a)) * r * 0.54, y + Math.sin(rad(a)) * r * 0.54]], aig, r * 0.1), rivet(x, y, r * 0.1, c));
/** Cheminée courte avec bague. */
export const cheminee = (x, y, l, w, c = M.cuivre, a = -90, feu = 1) => avec({ x, y, r: a + 90 }, () => j(tube(0, 0, 0, -l, w * 0.82, c, w), tube(0, -l * 0.42, 0, -l * 0.58, w * 1.05, M.laiton), tube(0, -l, 0, -l - w * 0.26, w * 1.3, c), feu && [poly(ngone(0, -l - w * 0.26, w * 0.5, 8, 22, w * 0.13), M.feuC), lueur(0, -l - w * 0.3, w * 1.1, M.feu, 0.6)]));
/** Vapeur : boules à pans, du bleu au blanc. liste : [x, y, r]. */
export const vapeur = (boules, { c = "#ffffff", o = "#a9c8e8", op = 0.92 } = {}) => `<g opacity="${op}">${j(boules.map(([x, y, r], i) => poly(ngone(x + r * 0.08, y + r * 0.12, r * 1.02, 9, i * 17), mel(c, o, 0.75))), boules.map(([x, y, r], i) => poly(ngone(x - r * 0.05, y - r * 0.05, r * 0.88, 8, i * 23), mel(c, o, 0.34))), boules.map(([x, y, r], i) => poly(ngone(x - r * 0.2, y - r * 0.26, r * 0.55, 7, i * 31), c)))}</g>`;
/** Éclair : cœur blanc, bord coloré, halo. */
export const eclair = (pts, w = 5, c = M.cyan) => j(ligne(pts, c, w * 3.4, { op: 0.28, ecran: 1, jo: "miter" }), ligne(pts, c, w * 1.5, { jo: "miter" }), ligne(pts, "#ffffff", w * 0.65, { jo: "miter" }));
/** Chenille : semelles, bande, galets. */
export function chenille(x, y, w, h, c = M.acierS, galets = 4, coul = M.cuivre) {
  const r = h / 2, B = [...suite(5, (i) => [x + r + r * Math.cos(rad(90 + i * 45)), y + r + r * Math.sin(rad(90 + i * 45))]), ...suite(5, (i) => [x + w - r + r * Math.cos(rad(-90 + i * 45)), y + r + r * Math.sin(rad(-90 + i * 45))])];
  const pas = w / Math.round(w / (h * 0.27)), q = pas * 0.3;
  return j(suite(Math.round((w - r) / pas), (i) => { const u = x + r * 0.6 + i * pas; return [poly(rect(u, y - h * 0.07, q * 2, h * 0.1), fonce(c, 0.35)), poly(rect(u, y + h * 0.97, q * 2, h * 0.1), fonce(c, 0.55))]; }),
    plaque(B, fonce(c, 0.42), { b: h * 0.1 }), poly(rentre(B, h * 0.17).Q, fonce(c, 0.78)),
    suite(galets, (i) => { const u = x + r + (i * (w - h)) / Math.max(1, galets - 1); return [plaque(ngone(u, y + r, r * 0.66, 10, 9), coul, { b: h * 0.06 }), plaque(ngone(u, y + r, r * 0.26, 6), M.acierC, { b: h * 0.04 })]; }));
}
/** Ressort ou soufflet : anneaux empilés. */
export const soufflet = (x1, y1, x2, y2, w, n, c = M.nuit) => suite(n, (i) => { const a = i / n, b = (i + 0.92) / n, m = (a + b) / 2, P = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; return j(tube(...P(a), ...P(m), w * 0.8, c, w), tube(...P(m), ...P(b), w, c, w * 0.8)); });
/** Fêlure claire et sombre dans la tôle. */
export const felure = (pts, w = 3) => j(ligne(pts.map(([x, y]) => [x + 1.6, y + 1.8]), "#dff1ff", w * 0.7, { jo: "miter", op: 0.8 }), ligne(pts, "#0e1a3c", w, { jo: "miter" }));
export const etoile = (x, y, r, c = "#ffffff", o = {}) => poly(suite(8, (i) => { const k = i % 2 ? r * 0.24 : r, a = rad(i * 45 - 90); return [x + k * Math.cos(a), y + k * Math.sin(a)]; }), c, o);

/** Mèche, plume ou flamme à deux pans : racine, passage, pointe, largeur. */
export function meche(x0, y0, x1, y1, x2, y2, w, c, { n = 5, fin: bout = 0, t = 0, eclat, feu = "#ff9a4a" } = {}) {
  const garde0 = L; if (eclat) L = { ...L, cleC: eclat, chaudC: feu, force: L.force * 0.6 };
  try {
  const S = suite(n + 1, (i) => { const u = i / n, v = 1 - u; return [v * v * x0 + 2 * v * u * x1 + u * u * x2, v * v * y0 + 2 * v * u * y1 + u * u * y2]; }).map(pt);
  const e = ech(), G = [], D = [];
  S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, k = ((w * e) / 2) * (0.72 + 0.9 * u) * (1 - u ** 1.7) + (bout * e) / 2; const m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; G.push([p[0] + m[0] * k, p[1] + m[1] * k, m]); D.push([p[0] - m[0] * k, p[1] - m[1] * k]); });
  const pan = (B, s) => suite(n, (i) => { const m = G[i][2]; return brut([S[i], S[i + 1], B[i + 1], B[i]], teinte(c, m[0] * s, m[1] * s, 0.8), { t: teinte(c, m[0] * s, m[1] * s, 0.8), w: 0.7 / e }); });
  return j(t && brut([...G, ...D.slice().reverse()], c, { t: fonce(c, 0.7), w: t }), pan(G, 1), pan(D, -1));
  } finally { L = garde0; }
}
/** Étoffe ou aile : bandes de tôle souple entre deux bords (listes de même longueur). */
export const pans = (A, B, c, { ouvre = 0.35, t = 1.2 } = {}) => suite(A.length - 1, (i) => { const k = i % 2 ? -ouvre : ouvre * 0.55; const f = k > 0 ? clair(c, k) : fonce(c, -k); return poly([A[i], A[i + 1], B[i + 1], B[i]], grad([[0, clair(f, 0.12)], [1, fonce(f, 0.3)]]), { t: fonce(c, 0.62), w: t }); });
