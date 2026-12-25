// Paquet « Automates » : l'atelier. Porcelaine lisse, laiton poli, émail guilloché, yeux de verre.
// Lumière en haut à gauche ; chaque pièce passe par un filtre « lustre » qui lui donne son volume et son reflet.

// ------------------------------------------------------------------ établi : dégradés et filtres d'un dessin
let defs = [];
let memo = new Map();

const depose = (cle, ecrire) => {
  if (!memo.has(cle)) {
    const id = `z${memo.size}`;
    memo.set(cle, id);
    defs.push(ecrire(id));
  }
  return `url(#${memo.get(cle)})`;
};

/** Enveloppe un dessin : ids uniques, définitions rangées dans le dernier calque ; `terne` éteint les couleurs. */
export const dessin = (fn) => (opts = {}) => {
  defs = [];
  memo = new Map();
  let calques = fn(opts).filter((l) => l && l.svg);
  let d = defs.join("");
  if (opts.wounded) {
    d = eteindre(d, 0.3);
    calques = calques.map((l) => ({ ...l, svg: eteindre(l.svg, 0.3) }));
  }
  calques[calques.length - 1].defs = d;
  return calques;
};

// ------------------------------------------------------------------ couleurs
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => "#" + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, t) => { const [p, q] = [rgb(a), rgb(b)]; return hex(p.map((x, i) => x + (q[i] - x) * t)); };
export const clair = (c, t = 0.3) => mix(c, "#fffaf0", t);
/** L'ombre garde de la couleur : elle tire vers un violet profond, jamais vers le gris. */
export const sombre = (c, t = 0.3) => mix(c, "#2a1440", t);
const eteindre = (s, t) => s.replace(/#[0-9a-fA-F]{6}\b/g, (c) => { const [r, g, b] = rgb(c); const l = 0.3 * r + 0.55 * g + 0.15 * b; return hex([r + (l + 6 - r) * t, g + (l + 2 - g) * t, b + (l + 8 - b) * t]); });

export const f1 = (x) => Math.round(x * 10) / 10;
const arrets = (stops) => stops.map((s, i) => { const [o, c, a = 1] = Array.isArray(s) ? s : [i / (stops.length - 1), s]; return `<stop offset="${f1(o * 100) / 100}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`; }).join("");
export const lin = (stops, x1 = 0, y1 = 0, x2 = 0.6, y2 = 1) => depose(`l${stops}|${x1},${y1},${x2},${y2}`, (id) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${arrets(stops)}</linearGradient>`);
export const rad = (stops, cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy) => depose(`r${stops}|${cx},${cy},${r},${fx},${fy}`, (id) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${arrets(stops)}</radialGradient>`);
/** Dégradé radial en unités du dessin. */
export const radU = (stops, cx, cy, r) => depose(`u${stops}|${cx},${cy},${r}`, (id) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${arrets(stops)}</radialGradient>`);
export const clip = (forme) => depose(`c${forme}`, (id) => `<clipPath id="${id}">${forme}</clipPath>`);

// ------------------------------------------------------------------ matières
const METAUX = {
  laiton: ["#fff6cf", "#f3c968", "#c98a36", "#ffe9a6", "#d99b40", "#8f5524"],
  orrose: ["#fff0e2", "#f7b79a", "#c97560", "#ffd9c0", "#d98a70", "#8d4440"],
  cuivre: ["#ffe2c4", "#f09a62", "#b85a34", "#ffc08c", "#c96a3c", "#7c3426"],
  acier: ["#f8fcff", "#b9c9dc", "#7387a6", "#e6eefa", "#93a7c4", "#4d5c80"],
  argent: ["#ffffff", "#dfe6f2", "#a3b0ca", "#ffffff", "#c3cde0", "#7f8cae"],
};
/** Remplissage d'une matière : un métal nommé, ou une laque de la couleur donnée. */
export const mat = (m) => {
  if (METAUX[m]) { const c = METAUX[m]; return lin([[0, c[0]], [0.22, c[1]], [0.46, c[2]], [0.58, c[3]], [0.76, c[4]], [1, c[5]]], 0.05, 0, 0.75, 1); }
  if (m === "nacre") return lin(["#ffffff", "#ffe6f1", "#dff3ff", "#f3e6ff", "#dffbf0", "#cfd6f5"], 0, 0, 1, 1);
  if (m.startsWith("url")) return m;
  return lin([[0, clair(m, 0.38)], [0.35, m], [0.75, sombre(m, 0.2)], [1, sombre(m, 0.42)]], 0.1, 0, 0.7, 1);
};
export const estMetal = (m) => !!METAUX[m];

// ------------------------------------------------------------------ lumière
/** Le lustre : ombre propre en bas à droite, jour en haut à gauche, éclat net, fin reflet de bord. */
export const lustre = (r = 5, { ombre = "#3a1648", o = 0.5, h = 0.55, sp = 0.9, reflet = "#cfe0ff" } = {}) =>
  depose(`f${r}|${ombre}|${o}|${h}|${sp}|${reflet}`, (id) => `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="${r}" result="b"/>` +
    `<feOffset in="b" dx="${f1(-r * 0.75)}" dy="${f1(-r)}" result="b1"/><feComposite in="SourceAlpha" in2="b1" operator="out" result="s1"/><feFlood flood-color="${ombre}" flood-opacity="${o}"/><feComposite in2="s1" operator="in" result="sh"/>` +
    `<feOffset in="b" dx="${f1(r * 0.6)}" dy="${f1(r * 0.8)}" result="b2"/><feComposite in="SourceAlpha" in2="b2" operator="out" result="s2"/><feFlood flood-color="#fff8ea" flood-opacity="${h}"/><feComposite in2="s2" operator="in" result="hi"/>` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="${f1(r * 0.28)}" result="c"/><feOffset in="c" dx="${f1(-r * 0.28)}" dy="${f1(-r * 0.34)}" result="c1"/><feComposite in="SourceAlpha" in2="c1" operator="out" result="s3"/><feFlood flood-color="${reflet}" flood-opacity="0.42"/><feComposite in2="s3" operator="in" result="re"/>` +
    `<feSpecularLighting in="b" surfaceScale="${f1(r * 0.9)}" specularConstant="${sp}" specularExponent="38" lighting-color="#ffffff" result="l"><feDistantLight azimuth="232" elevation="39"/></feSpecularLighting><feGaussianBlur in="l" stdDeviation="${f1(Math.max(0.3, r * 0.1))}" result="l1"/><feComposite in="l1" in2="SourceAlpha" operator="in" result="sp"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh"/><feMergeNode in="re"/><feMergeNode in="hi"/><feMergeNode in="sp"/></feMerge></filter>`);
export const flou = (s) => depose(`b${s}`, (id) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${s}"/></filter>`);
/** Plafond de clarté : écrase les hautes lumières (fond d'écran sous l'interface). */
export const plafond = () => depose("plafond", (id) => `<filter id="${id}" x="0" y="0" width="720" height="1440" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues="0 .1 .2 .29 .345 .37 .385 .395 .4 .4 .4"/><feFuncG type="table" tableValues="0 .1 .2 .3 .38 .41 .425 .435 .44 .44 .44"/><feFuncB type="table" tableValues="0 .1 .2 .3 .4 .5 .58 .62 .64 .645 .645"/></feComponentTransfer></filter>`);
export const portee = (dx = 3, dy = 6, s = 5, c = "#2a1040", o = 0.45) => depose(`p${dx}|${dy}|${s}|${c}|${o}`, (id) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${s}" flood-color="${c}" flood-opacity="${o}"/></filter>`);

// ------------------------------------------------------------------ géométrie
const P = ([x, y]) => `${f1(x)} ${f1(y)}`;
/** Courbe lisse passant par des points (Catmull-Rom). */
export const courbe = (pts, ferme = false, k = 1 / 6) => {
  const n = pts.length;
  const at = (i) => (ferme ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${P([b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k])} ${P([c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k])} ${P(c)}`;
  }
  return d + (ferme ? "Z" : "");
};
const surCourbe = (pts, t) => {
  const n = pts.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  const u = t * n - i;
  const at = (j) => pts[Math.max(0, Math.min(n, j))];
  const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u * u * u));
};
/** Bande d'épaisseur variable le long d'une courbe : mèches, cornes, queues, tubes. w = demi-épaisseurs réparties. */
export const fuseau = (pts, w, n = 12) => {
  const g = [], d = [];
  const larg = (t) => { const x = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(x)); const u = x - i; const s = u * u * (3 - 2 * u); return w[i] + (w[i + 1] - w[i]) * s; };
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = surCourbe(pts, t), q = surCourbe(pts, Math.min(1, t + 0.01)), q0 = surCourbe(pts, Math.max(0, t - 0.01));
    const [dx, dy] = [q[0] - q0[0], q[1] - q0[1]], l = Math.hypot(dx, dy) || 1, r = larg(t);
    g.push([p[0] - (dy / l) * r, p[1] + (dx / l) * r]);
    d.push([p[0] + (dy / l) * r, p[1] - (dx / l) * r]);
  }
  return courbe([...g, ...d.reverse()], true);
};
export const polaire = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
export const poly = (pts, ferme = true) => "M" + pts.map(P).join("L") + (ferme ? "Z" : "");
/** Suite déterministe entre 0 et 1. */
export const alea = (g) => { let s = (g * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).join("");

// ------------------------------------------------------------------ pièces de base
export const g = (contenu, { x = 0, y = 0, r = 0, s = 1, sy = s, attr = "" } = {}) => `<g transform="translate(${f1(x)} ${f1(y)})${r ? ` rotate(${r})` : ""}${s !== 1 || sy !== 1 ? ` scale(${s} ${sy})` : ""}"${attr ? " " + attr : ""}>${contenu}</g>`;
/** Une pièce lustrée : tracé + matière + rayon de lumière. */
export const piece = (d, m, r = 5, o = {}) => `<path d="${d}" fill="${mat(m)}" fill-rule="evenodd" filter="${lustre(r, o)}"/>`;
export const aplat = (d, fill, o = 1, attr = "") => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ""} ${attr}/>`;
export const trait = (d, c, w = 2, o = 1, attr = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""} ${attr}/>`;
/** Filet de laiton : fil d'or avec son ombre et son éclat. */
export const filet = (d, w = 3, m = "laiton") => { const c = METAUX[m]; return trait(d, c[5], w + 0.8, 0.85) + trait(d, c[1], w * 0.8) + `<g transform="translate(${-w * 0.14} ${-w * 0.18})">${trait(d, c[0], w * 0.28)}</g>`; };
export const cercle = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`;
export const ellipse = (x, y, a, b) => `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 1 ${f1(2 * a)} 0a${f1(a)} ${f1(b)} 0 1 1 ${f1(-2 * a)} 0Z`;
export const boite = (x, y, w, h, r = 6) => `M${f1(x + r)} ${f1(y)}h${f1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${f1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${f1(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${f1(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
/** Bille polie (rotule, perle, rivet). */
export const bille = (x, y, r, m = "laiton") => {
  const c = METAUX[m] ?? (m === "perle" ? ["#ffffff", "#fff6f4", "#e6d9ee", "#cdbfe0", "#b3a5cf", "#8f82b4"] : [clair(m, 0.75), clair(m, 0.2), m, sombre(m, 0.15), sombre(m, 0.35), sombre(m, 0.55)]);
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${rad([[0, c[0]], [0.3, c[1]], [0.68, c[2]], [0.9, c[5]], [1, c[4]]], 0.5, 0.5, 0.56, 0.34, 0.28)}"/>` + (r > 5 ? `<ellipse cx="${f1(x - r * 0.33)}" cy="${f1(y - r * 0.42)}" rx="${f1(r * 0.24)}" ry="${f1(r * 0.15)}" fill="#fff" opacity=".9" transform="rotate(-35 ${f1(x - r * 0.33)} ${f1(y - r * 0.42)})"/>` : "");
};
/** Rotule : bille dans sa bague. */
export const rotule = (x, y, r, m = "laiton") => `<circle cx="${f1(x)}" cy="${f1(y + r * 0.12)}" r="${f1(r * 1.1)}" fill="#2a1040" opacity=".3"/>` + bille(x, y, r, m) + `<path d="M${f1(x - r * 0.96)} ${f1(y + r * 0.1)}Q${f1(x)} ${f1(y + r * 0.5)} ${f1(x + r * 0.96)} ${f1(y + r * 0.1)}" fill="none" stroke="#5b2c1c" stroke-width="${f1(Math.max(0.8, r * 0.09))}" opacity=".6"/>`;
/** Segment de membre entre deux points. */
export const membre = ([x1, y1], [x2, y2], r1, r2, m, l = Math.min(r1, r2) * 0.45, ventre = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1), n = [-Math.sin(a), Math.cos(a)], u = [Math.cos(a), Math.sin(a)];
  const L = Math.hypot(x2 - x1, y2 - y1), p = (t, e) => [x1 + u[0] * t + n[0] * e, y1 + u[1] * t + n[1] * e], rm = (r1 + r2) / 2 + ventre;
  return piece(courbe([p(-r1 * 0.35, 0), p(0, r1 * 0.8), p(L * 0.25, (r1 + rm) / 2), p(L * 0.6, rm), p(L * 0.95, r2), p(L + r2 * 0.3, 0), p(L * 0.95, -r2), p(L * 0.6, -rm), p(L * 0.25, -(r1 + rm) / 2), p(0, -r1 * 0.8)], true), m, l);
};

// ------------------------------------------------------------------ mécanique
/** Tracé d'une roue dentée (avec bras ajourés si `bras`). */
export const roue = (x, y, r, dents = 12, bras = 5, h = r * 0.16, a0 = 0) => {
  const pts = [], pas = 360 / dents;
  for (let i = 0; i < dents; i++) { const a = a0 + i * pas; pts.push(polaire(x, y, r - h, a - pas * 0.3), polaire(x, y, r, a - pas * 0.17), polaire(x, y, r, a + pas * 0.17), polaire(x, y, r - h, a + pas * 0.3)); }
  let d = poly(pts);
  if (bras) {
    const [ri, re] = [r * 0.28, r * 0.68], e = 360 / bras;
    for (let i = 0; i < bras; i++) {
      const a = a0 + i * e, m = 9 + 40 / r, m2 = m * 1.9;
      const [p1, p2, p3, p4] = [polaire(x, y, re, a + m), polaire(x, y, re, a + e - m), polaire(x, y, ri, a + e - m2), polaire(x, y, ri, a + m2)];
      d += `M${P(p1)}A${f1(re)} ${f1(re)} 0 0 1 ${P(p2)}L${P(p3)}A${f1(ri)} ${f1(ri)} 0 0 0 ${P(p4)}Z`;
    }
  }
  return d + cercle(x, y, r * 0.1);
};
export const rouage = (x, y, r, { dents = Math.max(8, Math.round(r / 2.6)), bras = r > 12 ? 5 : 0, m = "laiton", a = 0, axe = true } = {}) =>
  piece(roue(x, y, r, dents, bras, Math.max(2, r * 0.15), a), m, Math.max(0.8, Math.min(3, r * 0.07))) + (r > 12 ? trait(cercle(x, y, r * 0.76), "#7a4420", 0.8, 0.5) : "") + (axe ? bille(x, y, Math.max(1.6, r * 0.16), m === "laiton" ? "cuivre" : "laiton") : "");
export const rivets = (pts, r = 3, m = "laiton") => pts.map(([x, y]) => bille(x, y, r, m)).join("");
export const perles = (x, y, r, n, t = 3, a0 = 0, a1 = 360) => serie(n, (i) => bille(...polaire(x, y, r, a0 + ((a1 - a0) * i) / (a1 - a0 === 360 ? n : n - 1)), t, "perle"));
/** Clef de remontoir : deux ailes de papillon ajourées, tige vers le bas. */
export const clef = (x, y, s = 1, r = 0, m = "laiton", tige = 60) => g(
  piece(`M-7 0H7V${tige}H-7Z`, m, 2) + piece("M0 10C-10 26 -58 24 -62 -6C-66 -40 -24 -46 0 -14C24 -46 66 -40 62 -6C58 24 10 26 0 10Z" + cercle(-36, -10, 13) + cercle(36, -10, 13), m, 4.5) + bille(0, -2, 10, "cuivre") + piece(boite(-12, 22, 24, 9, 3), m, 1.8), { x, y, r, s });
/** Nuage de nacre bombée. */
export const nuage = (x, y, s = 1, m = "nacre", r = 6) => g(piece("M-70 24C-96 22 -98 -8 -72 -12C-74 -38 -40 -48 -26 -32C-14 -58 30 -56 36 -28C58 -42 84 -24 76 -4C98 0 96 22 74 26C62 38 40 38 28 30C14 42 -12 42 -24 31C-38 40 -60 38 -70 24Z", m, r) + trait("M-60 2C-56 -10 -44 -12 -36 -6M2 -26C10 -34 22 -30 24 -20", "#ffffff", 3, 0.7), { x, y, s });
/** Éclair en verre, qui luit. */
export const foudre = (pts, w = 5, c = "#8fe3ff") => trait(poly(pts, false), c, w * 3.4, 0.35, `filter="${flou(4)}"`) + trait(poly(pts, false), c, w) + trait(poly(pts, false), "#ffffff", w * 0.45);
/** Ressort à boudin entre deux points. */
export const ressort = ([x1, y1], [x2, y2], r = 10, tours = 6, w = 3, m = "laiton") => {
  const c = METAUX[m], a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), pas = L / tours;
  let dos = "", face = "";
  for (let i = 0; i < tours; i++) { const o = i * pas; dos += trait(`M${f1(o + pas / 2)} ${r}Q${f1(o + pas * 0.9)} 0 ${f1(o + pas)} ${-r}`, c[5], w); face += trait(`M${f1(o)} ${-r}Q${f1(o + pas * 0.1)} 0 ${f1(o + pas / 2)} ${r}`, c[2], w) + trait(`M${f1(o + 0.5)} ${f1(-r * 0.75)}Q${f1(o + pas * 0.1)} ${f1(-r * 0.2)} ${f1(o + pas * 0.32)} ${f1(r * 0.4)}`, c[0], w * 0.4); }
  return `<g transform="translate(${f1(x1)} ${f1(y1)}) rotate(${f1((a * 180) / Math.PI)})">${dos}${face}</g>`;
};
export const spirale = (x, y, r, tours = 3, w = 2, c = "#f3c968") => { const pts = []; for (let i = 0; i <= tours * 10; i++) pts.push(polaire(x, y, (r * i) / (tours * 10), i * 36)); return trait(courbe(pts), c, w); };
/** Vis à fente. */
export const vis = (x, y, r = 4, a = 30, m = "laiton") => bille(x, y, r, m) + trait(poly([polaire(x, y, r * 0.6, a), polaire(x, y, r * 0.6, a + 180)], false), "#5b2c1c", r * 0.28);
export const engrenages = (l, m) => l.map(([x, y, r, a = 0, mm = m ?? "laiton"]) => rouage(x, y, r, { a, m: mm })).join("");

export const halo = (x, y, r, c, o = 0.8) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${rad([[0, c, o], [0.4, c, o * 0.45], [1, c, 0]])}"/>`;
/** Étincelle à quatre branches. */
export const eclat = (x, y, r, c = "#fff", o = 1) => `<path d="M${f1(x)} ${f1(y - r)}Q${f1(x + r * 0.1)} ${f1(y - r * 0.1)} ${f1(x + r)} ${f1(y)}Q${f1(x + r * 0.1)} ${f1(y + r * 0.1)} ${f1(x)} ${f1(y + r)}Q${f1(x - r * 0.1)} ${f1(y + r * 0.1)} ${f1(x - r)} ${f1(y)}Q${f1(x - r * 0.1)} ${f1(y - r * 0.1)} ${f1(x)} ${f1(y - r)}Z" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
/** Pierre taillée ou emblème de verre coloré. */
export const gemme = (d, c, r = 2.5) => `<path d="${d}" fill="${lin([clair(c, 0.7), c, sombre(c, 0.25), clair(c, 0.35)], 0.1, 0, 0.7, 1)}" filter="${lustre(r, { sp: 1.2, reflet: "#ffffff" })}"/>`;

/** Emblèmes (autour de 0;0, rayon 20 environ). */
export const EMBLEMES = {
  goutte: "M0 -22C8 -8 15 0 15 8A15 14 0 0 1 -15 8C-15 0 -8 -8 0 -22Z",
  eclair: "M6 -24L-13 4H-2L-7 24L14 -5H3Z",
  coeur: "M0 20C-26 2 -20 -18 -8 -18C-3 -18 0 -14 0 -10C0 -14 3 -18 8 -18C20 -18 26 2 0 20Z",
  ecu: "M0 -21Q10 -15 18 -16C19 4 13 15 0 22C-13 15 -19 4 -18 -16Q-10 -15 0 -21Z",
  feuille: "M0 -23C18 -12 18 10 0 22C-18 10 -18 -12 0 -23Z",
  lune: "M8 -20A21 21 0 1 0 19 8A17 17 0 0 1 8 -20Z",
  etoile: poly(Array.from({ length: 10 }, (_, i) => polaire(0, 1, i % 2 ? 10 : 23, -90 + i * 36))),
  os: "M-13 -17A7 7 0 0 1 -3 -9L9 3A7 7 0 1 1 13 13A7 7 0 1 1 3 9L-9 -3A7 7 0 1 1 -13 -17Z",
  flamme: "M2 -24C4 -10 17 -4 15 9A15 14 0 0 1 -15 9C-15 0 -9 -2 -8 -11C-3 -9 -2 -5 -1 -3C3 -9 3 -16 2 -24Z",
  oeil: "M-23 0Q0 -24 23 0Q0 24 -23 0Z",
  plume: "M-11 21C-18 2 -4 -20 14 -23C17 -6 8 10 -6 13Z",
  rond: cercle(0, 0, 17),
};
/** Le cœur : hublot dans la poitrine, rouages dorés, joyau qui luit. */
export const coeur = (x, y, r, accent, embleme = "coeur", { fort = 1, m = "laiton" } = {}) =>
  halo(x, y, r * 2, accent, 0.45 * fort) +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${rad([[0, clair(accent, 0.2)], [0.5, sombre(accent, 0.6)], [1, sombre(accent, 0.86)]])}"/>` +
  `<g clip-path="${clip(`<circle cx="${x}" cy="${y}" r="${r}"/>`)}">` + rouage(x - r * 0.62, y - r * 0.4, r * 0.6, { a: 10 }) + rouage(x + r * 0.62, y + r * 0.42, r * 0.62, { a: 4, m: "orrose" }) + rouage(x + r * 0.55, y - r * 0.58, r * 0.4, { m: "argent" }) + rouage(x - r * 0.55, y + r * 0.62, r * 0.42, { m: "cuivre" }) + `</g>` +
  halo(x, y, r * 0.9, "#fff2c4", 0.8 * fort) + g(gemme(EMBLEMES[embleme], accent, 2.4), { x, y, s: f1((r / 32) * 10) / 10 }) +
  piece(cercle(x, y, r * 1.2) + cercle(x, y, r * 0.96), m, 2.2) + serie(8, (i) => bille(...polaire(x, y, r * 1.08, 22 + i * 45), r * 0.07, "cuivre")) +
  `<path d="M${f1(x - r * 0.78)} ${f1(y - r * 0.2)}A${f1(r * 0.82)} ${f1(r * 0.82)} 0 0 1 ${f1(x + r * 0.1)} ${f1(y - r * 0.8)}Q${f1(x - r * 0.42)} ${f1(y - r * 0.5)} ${f1(x - r * 0.78)} ${f1(y - r * 0.2)}Z" fill="#fff" opacity=".5"/>`;
/** Fenêtre ajourée quelconque laissant voir le mouvement : clip = tracé, roues = liste [x,y,r,a,m]. */
export const mouvement = (d, roues, lueur = "#ffb347", bord = 4, m = "laiton") => {
  const [x, y, r] = roues[0];
  return `<path d="${d}" fill="${sombre(lueur, 0.72)}"/><g clip-path="${clip(`<path d="${d}"/>`)}">${halo(x, y, r * 3.2, lueur, 0.95)}${engrenages(roues)}${halo(x, y, r * 1.5, clair(lueur, 0.6), 0.35)}</g>` + filet(d, bord, m);
};
/** Volute gravée (rinceau), pour décorer l'émail. */
export const volute = (x, y, s = 1, r = 0, c = "#ffe4a0", w = 2) => g(trait("M0 0C10 -22 38 -24 40 -4C41 10 22 12 22 0C22 -6 30 -7 31 -2M12 -14C6 -26 -6 -26 -8 -16", c, w), { x, y, r, s });
