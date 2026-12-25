// ENCRE VIVE — le trait. Tout le paquet repose sur ces quelques fonctions :
//   pts()      une courbe écrite à la main : "x,y x,y x,y!"  (« ! » = angle vif, sinon la courbe est lisse)
//   forme()    une surface en aplat, son ombre nette et son contour d'encre d'épaisseur variable
//   trait()    un coup de plume : fin, plein, délié
// On n'utilise jamais stroke pour l'encre : chaque trait est une surface pleine, plus grasse du côté de l'ombre.

/** L'encre : un indigo presque noir, jamais du noir pur. */
export const ENCRE = "#1c1436";

/** La lumière vient d'en haut à droite (les héros regardent vers elle). Vecteur unitaire, y vers le bas. */
export const LUMIERE = [0.62, -0.78];

const arrondi = (n) => {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? 0 : v;
};
export const n1 = (n) => String(arrondi(n)).replace(/^(-?)0\./, "$1.");
export const borne = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;

/** Hasard reproductible : la même graine donne toujours le même dessin. */
export function alea(graine) {
  let a = (graine * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let compteur = 0;
/** Identifiant unique (dégradés, découpes). Déterministe : remis à zéro au début de chaque dessin par `dessin()`. */
export const uid = (p = "k") => {
  // forme() dérive « …c » et « …i » de ses identifiants : les numéros qui finissent ainsi sont sautés (k1c = la découpe de k1).
  do compteur += 1;
  while (/[ci]$/.test(compteur.toString(36)));
  return `${p}${compteur.toString(36)}`;
};
/** À appeler au début de chaque dessin (portrait() et calque() ne le font pas). */
export const dessin = () => {
  compteur = 0;
};

// ---------------------------------------------------------------------------------------------------
// Courbes
// ---------------------------------------------------------------------------------------------------

/** "x,y x,y! …" → [{x, y, c}] ; accepte aussi [[x, y, c?], …] ou une liste déjà lue. */
export function pts(source) {
  if (typeof source === "string") {
    return source
      .trim()
      .split(/\s+/)
      .map((mot) => {
        const c = mot.endsWith("!");
        const [x, y] = (c ? mot.slice(0, -1) : mot).split(",").map(Number);
        if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`Point illisible : « ${mot} »`);
        return { x, y, c };
      });
  }
  return source.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1], c: Boolean(p[2]) } : p));
}

const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

/** Morceaux de Bézier passant par tous les points. */
function beziers(liste, ferme) {
  const n = liste.length;
  const tangente = (i) => {
    const p = liste[i];
    if (p.c || (!ferme && (i === 0 || i === n - 1))) return null;
    const a = liste[(i - 1 + n) % n];
    const b = liste[(i + 1) % n];
    const d1 = dist(a, p) || 1e-6;
    const d2 = dist(p, b) || 1e-6;
    // La tangente penche vers le voisin le plus proche : pas de boucle quand les points sont inégalement espacés.
    const x = (d2 * (p.x - a.x)) / d1 + (d1 * (b.x - p.x)) / d2;
    const y = (d2 * (p.y - a.y)) / d1 + (d1 * (b.y - p.y)) / d2;
    const l = Math.hypot(x, y) || 1;
    return { x: x / l, y: y / l };
  };
  const t = liste.map((_, i) => tangente(i));
  const morceaux = [];
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const a = liste[i];
    const b = liste[(i + 1) % n];
    const d = dist(a, b) * 0.36;
    const ta = t[i];
    const tb = t[(i + 1) % n];
    if (!ta && !tb) {
      morceaux.push({ a, b, droit: true });
      continue;
    }
    let c1 = ta && { x: a.x + ta.x * d, y: a.y + ta.y * d };
    let c2 = tb && { x: b.x - tb.x * d, y: b.y - tb.y * d };
    if (!c1) c1 = { x: mix(a.x, c2.x, 0.5), y: mix(a.y, c2.y, 0.5) };
    if (!c2) c2 = { x: mix(b.x, c1.x, 0.5), y: mix(b.y, c1.y, 0.5) };
    morceaux.push({ a, b, c1, c2 });
  }
  return morceaux;
}

// Un portrait doit tenir en 60 Ko : les tracés sont écrits en dixièmes d'unité (entiers), relatifs et serrés ;
// la classe « e » les ramène à l'échelle, la classe « i » y ajoute la couleur de l'encre (voir calque()).
const STYLE = `<style>.e,.i{transform:scale(.1)}.i{fill:${ENCRE}}</style>`;
const dix = (n) => Math.round(n * 10);
/** Enfile des entiers relatifs avec le moins de caractères possible. */
const serrer = (v, colle) => v.map((n, k) => ((k === 0 && colle) || n < 0 ? n : ` ${n}`)).join("");

function ecrire(morceaux, ferme) {
  let liste = morceaux;
  if (ferme) {
    // Tous les tracés tournent dans le même sens : on peut les souder sans trouer leurs croisements.
    let aire = 0;
    for (const { a, b } of liste) aire += a.x * b.y - b.x * a.y;
    if (aire < 0) liste = [...liste].reverse().map((s) => ({ a: s.b, b: s.a, c1: s.c2, c2: s.c1, droit: s.droit }));
  }
  let x = dix(liste[0].a.x);
  let y = dix(liste[0].a.y);
  let d = `M${x}${y < 0 ? y : ` ${y}`}`;
  let lettre = "";
  const suite = (l, ...p) => {
    const v = p.flatMap((q) => [dix(q.x) - x, dix(q.y) - y]);
    x = dix(p[p.length - 1].x);
    y = dix(p[p.length - 1].y);
    const neuf = l !== lettre;
    lettre = l;
    return (neuf ? l : "") + serrer(v, neuf);
  };
  for (const s of liste) d += s.droit ? suite("l", s.b) : suite("c", s.c1, s.c2, s.b);
  return ferme ? `${d}z` : d;
}

/** Attribut d (en dixièmes) d'une surface : points écrits à la main, ou { poly } venu de ruban(). */
const tracer = (source, tolerance) => (source.poly ? polygone(source.poly, tolerance) : ecrire(beziers(pts(source), true), true));
/** Balise d'une surface pleine. */
const plein = (d, couleur, attr = "") => (couleur === ENCRE && !attr ? `<path class="i" d="${d}"/>` : `<path class="e" d="${d}" fill="${couleur}"${attr && ` ${attr}`}/>`);

/** L'attribut d d'une courbe, en unités du dessin, pour un usage libre (stroke, tirets…). */
export function chemin(source, ferme = true) {
  const co = (q) => `${n1(q.x)} ${n1(q.y)}`;
  const m = beziers(source.poly ?? pts(source), ferme);
  return `M${co(m[0].a)}${m.map((s) => (s.droit ? `L${co(s.b)}` : `C${co(s.c1)} ${co(s.c2)} ${co(s.b)}`)).join("")}${ferme ? "Z" : ""}`;
}

/** Suite de points rapprochés le long de la courbe. */
export function jalons(source, ferme = false, pas = 7) {
  if (source.poly) return source.poly.map((p) => ({ ...p }));
  const liste = pts(source);
  const sortie = [{ x: liste[0].x, y: liste[0].y, c: liste[0].c }];
  for (const s of beziers(liste, ferme)) {
    if (s.droit) {
      const n = borne(Math.ceil(dist(s.a, s.b) / 40), 1, 6);
      for (let k = 1; k <= n; k += 1) sortie.push({ x: mix(s.a.x, s.b.x, k / n), y: mix(s.a.y, s.b.y, k / n), c: k === n });
      continue;
    }
    const n = borne(Math.ceil(dist(s.a, s.b) / pas), 3, 12);
    for (let k = 1; k <= n; k += 1) {
      const t = k / n;
      const u = 1 - t;
      const q = (i) => u * u * u * s.a[i] + 3 * u * u * t * s.c1[i] + 3 * u * t * t * s.c2[i] + t * t * t * s.b[i];
      sortie.push({ x: q("x"), y: q("y"), c: k === n && s.b.c });
    }
  }
  if (ferme) sortie.pop();
  return sortie;
}

/** Retire les points inutiles (Douglas-Peucker) : le trait reste le même, le fichier maigrit. */
function alleger(liste, tolerance = 0.2) {
  if (liste.length < 3) return liste;
  const garde = new Uint8Array(liste.length);
  garde[0] = garde[liste.length - 1] = 1;
  const pile = [[0, liste.length - 1]];
  while (pile.length > 0) {
    const [i, j] = pile.pop();
    const a = liste[i];
    const b = liste[j];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    let pire = 0;
    let k = -1;
    for (let m = i + 1; m < j; m += 1) {
      const p = liste[m];
      const e = l < 1e-6 ? Math.hypot(p.x - a.x, p.y - a.y) : Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / l;
      if (e > pire) {
        pire = e;
        k = m;
      }
    }
    if (pire > tolerance) {
      garde[k] = 1;
      pile.push([i, k], [k, j]);
    }
  }
  return liste.filter((_, i) => garde[i]);
}

/** Polygone compact, toujours tourné dans le même sens. */
function polygone(liste, tolerance) {
  let p = alleger(liste, tolerance);
  let aire = 0;
  for (let i = 0; i < p.length; i += 1) {
    const q = p[(i + 1) % p.length];
    aire += p[i].x * q.y - q.x * p[i].y;
  }
  if (aire < 0) p = [...p].reverse();
  let x = dix(p[0].x);
  let y = dix(p[0].y);
  const v = [];
  for (let i = 1; i < p.length; i += 1) {
    const nx = dix(p[i].x);
    const ny = dix(p[i].y);
    if (nx !== x || ny !== y) v.push(nx - x, ny - y);
    x = nx;
    y = ny;
  }
  const y0 = dix(p[0].y);
  return `M${dix(p[0].x)}${y0 < 0 ? y0 : ` ${y0}`}l${serrer(v, true)}z`;
}

// ---------------------------------------------------------------------------------------------------
// Encre
// ---------------------------------------------------------------------------------------------------

/**
 * Contour d'encre d'une forme fermée, posé DEHORS (la couleur garde sa place exacte).
 * w = épaisseur moyenne ; mod = 0 (uniforme) à 0.8 (très contrasté) : gras côté ombre, fin côté lumière.
 */
export function contour(source, { w = 5, mod = 0.5, encre = ENCRE, lumiere = LUMIERE, vie = 0.12, tolerance = 0.32 } = {}) {
  // Une surface écrite à la main garde ses courbes ; un ruban (déjà découpé en petits segments) reste un polygone.
  const segments = source.poly ? source.poly.map((a, i, p) => ({ a, b: p[(i + 1) % p.length], droit: true })) : beziers(pts(source), true);
  const n = segments.length;
  let aire = 0;
  for (const { a, b } of segments) aire += a.x * b.y - b.x * a.y;
  const sens = aire > 0 ? 1 : -1; // normale vers l'extérieur
  const normale = (p, q) => {
    const d = dist(p, q) || 1e-6;
    return [(sens * (q.y - p.y)) / d, (-sens * (q.x - p.x)) / d];
  };
  let s = 0;
  const dehors = segments.map((g, i) => {
    const av = segments[(i - 1 + n) % n];
    s += dist(av.a, av.b);
    const m1 = normale(av.droit ? av.a : av.c2, av.b);
    const m2 = normale(g.a, g.droit ? g.b : g.c1);
    const k = 1 + m1[0] * m2[0] + m1[1] * m2[1];
    let mx = m1[0] + m2[0];
    let my = m1[1] + m2[1];
    // Onglet limité : une pointe de mèche reste pointue sans partir à l'infini.
    const lim = k < 0.35 ? 2.2 / (Math.hypot(mx, my) || 1) : 1 / k;
    mx *= lim;
    my *= lim;
    const versLumiere = (mx * lumiere[0] + my * lumiere[1]) / (Math.hypot(mx, my) || 1);
    const e = w * (1 - mod * versLumiere) * (1 + vie * Math.sin(s / 17 + i * 0.01));
    return { x: g.a.x + mx * e, y: g.a.y + my * e };
  });
  if (source.poly) return plein(polygone([...dehors, dehors[0]], tolerance), encre);
  const decales = segments.map((g, i) => {
    const a = dehors[i];
    const b = dehors[(i + 1) % n];
    if (g.droit) return { a, b, droit: true };
    const k = dist(a, b) / (dist(g.a, g.b) || 1);
    return { a, b, c1: { x: a.x + (g.c1.x - g.a.x) * k, y: a.y + (g.c1.y - g.a.y) * k }, c2: { x: b.x + (g.c2.x - g.b.x) * k, y: b.y + (g.c2.y - g.b.y) * k } };
  });
  return plein(ecrire(decales, true), encre);
}

/**
 * Coup de plume le long d'une courbe ouverte.
 * w : épaisseur maximale, ou liste d'épaisseurs réparties du début à la fin ([0, 4, 1]).
 */
export function trait(source, w = 3, couleur = ENCRE, { pas = 7 } = {}) {
  return plein(polygone(ruban(source, w, pas).poly, 0.26), couleur);
}

/** La surface d'un coup de plume, à passer à forme() ou contour() : une mèche, un ruban, une langue de fumée. */
export function ruban(source, w = 3, pas = 7) {
  const profil = Array.isArray(w) ? w : [w * 0.12, w * 0.8, w, w * 0.75, w * 0.08];
  const p = jalons(source, false, pas);
  const n = p.length;
  let total = 0;
  const cumul = p.map((a, i) => (i === 0 ? 0 : (total += dist(p[i - 1], a))));
  const g = [];
  const d = [];
  for (let i = 0; i < n; i += 1) {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(n - 1, i + 1)];
    const l = dist(a, b) || 1;
    const nx = -(b.y - a.y) / l;
    const ny = (b.x - a.x) / l;
    const u = (cumul[i] / (total || 1)) * (profil.length - 1);
    const k = Math.min(profil.length - 2, Math.floor(u));
    const f = u - k;
    const e = mix(profil[k], profil[k + 1], f) / 2;
    g.push({ x: p[i].x + nx * e, y: p[i].y + ny * e });
    if (e > 0.05) d.push({ x: p[i].x - nx * e, y: p[i].y - ny * e });
  }
  return { poly: [...g, ...[...d].reverse()], g, d };
}

/** Plusieurs traits d'un coup : traits(3, "…", "…"). */
export const traits = (w, ...sources) => sources.map((s) => trait(s, w)).join("");
/** Idem, d'une autre couleur (reflets, coutures). */
export const traitsC = (couleur, w, ...sources) => sources.map((s) => trait(s, w, couleur)).join("");

/** Aplat sans contour. attributs : opacity, stroke… (pas de transform : utiliser place()). */
export const aplat = (source, couleur, attributs = "", tolerance) => plein(tracer(source, tolerance), couleur, attributs);

const IMMENSE = "M-9999-9999h3e4v3e4h-3e4z";
const decoupe = (id, d) => `<clipPath id="${id}c"><path class="e" id="${id}" d="${d}"/></clipPath>`;

/** Découpe `contenu` à l'intérieur d'une forme. */
export function dedans(source, contenu) {
  if (!contenu) return "";
  const id = uid();
  return `${decoupe(id, tracer(source))}<g clip-path="url(#${id}c)">${contenu}</g>`;
}

/**
 * LA fonction du style : une surface en aplat, son ombre franche, son liseré de lumière et son contour.
 *   forme("10,10 90,20 60,80", "#5f86ac", { ombre: "#34507c", lumiere: "#9cc4e4", w: 5, dedans: "…" })
 * ombre   : couleur de l'ombre ; elle apparaît toute seule du côté opposé à la lumière, large de `decal`.
 * lumiere : couleur du liseré côté lumière, large de `liseré`.
 * dedans  : SVG découpé dans la forme (plis, taches, trame), peint par-dessus l'ombre automatique.
 * w: 0    : pas de contour.
 */
export function forme(source, couleur, { ombre, decal = 12, lumiere, lisere = 4, dedans: contenu = "", w = 5, mod, encre, attributs = "" } = {}) {
  const d = tracer(source);
  const bord = w > 0 ? contour(source, { w, mod, encre }) : "";
  if (!ombre && !lumiere && !contenu) return bord + plein(d, couleur, attributs);
  // Le tracé n'est écrit qu'une fois (deux s'il faut un liseré), puis repris par <use>.
  const id = uid();
  const reprise = (ref, c, k) => `<use href="#${ref}" fill="${c}"${k ? ` x="${n1(LUMIERE[0] * k)}" y="${n1(LUMIERE[1] * k)}"` : ""}/>`;
  let interieur = "";
  let envers = "";
  if (lumiere) {
    envers = `<defs><path class="e" id="${id}i" d="${IMMENSE}${d}" fill-rule="evenodd"/></defs>`;
    interieur = `${reprise(id, couleur, 0)}${ombre ? reprise(`${id}i`, ombre, decal) : ""}${reprise(`${id}i`, lumiere, -lisere)}`;
  } else if (ombre) interieur = `${reprise(id, ombre, 0)}${reprise(id, couleur, decal)}`;
  else interieur = reprise(id, couleur, 0);
  return `${bord}${decoupe(id, d)}${envers}<g clip-path="url(#${id}c)"${attributs && ` ${attributs}`}>${interieur}${contenu}</g>`;
}

/** Plusieurs formes soudées : un seul contour autour de l'ensemble, pas de trait entre elles. */
export function soudees(formes, { w = 5, mod, encre } = {}) {
  return formes.map(([s]) => contour(s, { w, mod, encre })).join("") + formes.map(([s, c, o]) => forme(s, c, { ...o, w: 0 })).join("");
}

/** Finit un calque : ajoute le style des tracés et soude les surfaces voisines de même couleur. TOUT calque passe par ici. */
export function calque(id, svg) {
  const soudure = /(<path class="([ei])" d="[^"]*)"( fill="[^"]*")?\/><path class="\2" d="([^"]*)"( fill="[^"]*")?\/>/g;
  let texte = svg;
  for (let avant = ""; avant !== texte; ) {
    avant = texte;
    texte = texte.replace(soudure, (tout, debut, _c, f1 = "", d, f2 = "") => (f1 === f2 ? `${debut}${d}"${f1}/>` : tout));
  }
  return { id, svg: STYLE + texte };
}

// ---------------------------------------------------------------------------------------------------
// Placement
// ---------------------------------------------------------------------------------------------------

/** Déplace, tourne (degrés, autour de cx;cy) et agrandit un bout de dessin. */
export const place = (svg, { x = 0, y = 0, r = 0, e = 1, ex = e, ey = e, cx = 0, cy = 0 } = {}) =>
  `<g transform="translate(${n1(x + cx)} ${n1(y + cy)})${r ? ` rotate(${n1(r)})` : ""}${ex !== 1 || ey !== 1 ? ` scale(${Math.round(ex * 1000) / 1000} ${Math.round(ey * 1000) / 1000})` : ""}${cx || cy ? ` translate(${n1(-cx)} ${n1(-cy)})` : ""}">${svg}</g>`;

/**
 * Répète un même dessin sans le réécrire (colonnes, touffes, rivets…) : le premier reste où il est,
 * chaque pose { x, y, e } en ajoute un, décalé de (x;y) et mis à l'échelle e.
 */
export function repete(svg, ...poses) {
  const id = uid("r");
  return `<g id="${id}">${svg}</g>${poses.map(({ x = 0, y = 0, e = 1 }) => `<use href="#${id}" transform="translate(${n1(x)} ${n1(y)})${e === 1 ? "" : ` scale(${Math.round(e * 100) / 100})`}"/>`).join("")}`;
}

export const cercle = (x, y, r, couleur, attributs = "") => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${couleur}"${attributs && ` ${attributs}`}/>`;

export const ellipse = (x, y, rx, ry, couleur, rot = 0) => `<ellipse ${rot ? `transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})"` : `cx="${n1(x)}" cy="${n1(y)}"`} rx="${n1(rx)}" ry="${n1(ry)}" fill="${couleur}"/>`;

/** Points d'une ellipse, pour forme() ou contour(). */
export function ovale(cx, cy, rx, ry = rx, rot = 0, n = 10) {
  const a = (rot * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const x = Math.cos(t) * rx;
    const y = Math.sin(t) * ry;
    return { x: cx + x * Math.cos(a) - y * Math.sin(a), y: cy + x * Math.sin(a) + y * Math.cos(a) };
  });
}

// ---------------------------------------------------------------------------------------------------
// Dégradés et trames
// ---------------------------------------------------------------------------------------------------

const arrets = (liste) => liste.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("");
/** Dégradés en unités du dessin. Rendent { def, url }. */
export function lineaire(x1, y1, x2, y2, liste) {
  const id = uid("l");
  return { def: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${arrets(liste)}</linearGradient>`, url: `url(#${id})` };
}
export function radial(cx, cy, r, liste) {
  const id = uid("r");
  return { def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${arrets(liste)}</radialGradient>`, url: `url(#${id})` };
}

/** Trame de points régulière, à 45°. Rend { def, url }. */
export function trame(couleur, pas = 8, r = 1.8) {
  const id = uid("t");
  return {
    def: `<pattern id="${id}" width="${pas}" height="${pas}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${pas / 2}" cy="${pas / 2}" r="${r}" fill="${couleur}"/></pattern>`,
    url: `url(#${id})`,
  };
}

/**
 * Trame dégradée : les points grossissent selon grain(x, y) de 0 à 1, comme sur une planche imprimée.
 * boite = [x0, y0, x1, y1].
 */
export function trameDegradee(boite, couleur, grain, { pas = 12, max = 5.4 } = {}) {
  const [x0, y0, x1, y1] = boite;
  const tailles = new Map();
  let rang = 0;
  for (let y = y0; y <= y1; y += pas * 0.707) {
    const dernier = new Map();
    for (let x = x0 + (rang % 2 ? pas * 0.707 : 0); x <= x1; x += pas * 1.414) {
      const g = Math.round(borne(grain(x, y), 0, 1) * 5);
      if (g === 0) continue;
      const px = Math.round(x);
      tailles.set(g, `${tailles.get(g) ?? ""}${dernier.has(g) ? `m${px - dernier.get(g)} 0` : `M${px} ${Math.round(y)}`}h0`);
      dernier.set(g, px);
    }
    rang += 1;
  }
  return [...tailles].map(([g, d]) => `<path d="${d}" stroke="${couleur}" stroke-width="${n1((g / 5) * max * 2)}" stroke-linecap="round" fill="none"/>`).join("");
}

/** Hachures de plume, parallèles, en fuseau : ombre légère sur une joue, un tissu. */
export function hachures(x, y, { n = 5, long = 18, angle = 60, ecart = 5, w = 1.8, couleur = ENCRE, decroit = 0.12 } = {}) {
  const a = (angle * Math.PI) / 180;
  let s = "";
  for (let i = 0; i < n; i += 1) {
    const l = long * (1 - decroit * Math.abs(i - (n - 1) / 2));
    const px = x + i * ecart;
    s += trait([[px - (Math.cos(a) * l) / 2, y - (Math.sin(a) * l) / 2], [px + 1, y], [px + (Math.cos(a) * l) / 2, y + (Math.sin(a) * l) / 2]], [w * 0.3, w, 0.2], couleur);
  }
  return s;
}
