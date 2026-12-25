// « Cité-vapeur » : gouache sans contour. Tout est peint par touches de pinceau plat : une forme donne ses points,
// `masse` calcule son volume et pose des coups de brosse dont la valeur suit la lumière (or, haut-droite ; ombres sarcelle).

// ------------------------------------------------------------------------------------------- outils
export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const f1 = (n) => String(Math.round(n * 10) / 10);
export const alea = (graine) => {
  let s = Math.floor(graine) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const empreinte = (pts) => pts.reduce((h, [x, y]) => (Math.imul(h, 31) + Math.round(x * 7 + y * 13)) | 0, 17);
let suite = 0;
const nom = (p) => `${p}${(suite += 1)}`;

// ------------------------------------------------------------------------------------------- couleurs
const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mele = (a, b, t) => {
  const [x, y] = [rvb(a), rvb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * borne(t)).toString(16).padStart(2, "0")).join("")}`;
};
/** Cinq valeurs d'une teinte : ombres tirées vers la sarcelle, lumières vers l'or. */
export const gamme = (base, { nuit = "#173f5c", or = "#ffdf96", fort = 1 } = {}) => [
  mele(base, nuit, 0.62 * fort), mele(base, nuit, 0.34 * fort), base, mele(base, or, 0.38 * fort), mele(mele(base, or, 0.6), "#fffbe8", 0.5 * fort),
];
export const dans = (g, t) => {
  const u = borne(t) * (g.length - 1);
  const i = Math.min(g.length - 2, Math.floor(u));
  return mele(g[i], g[i + 1], u - i);
};
/** Une gamme éteinte (blessé) ou ravivée. */
export const vers = (g, c, t) => g.map((x) => mele(x, c, t));

export const G = {
  cuivre: ["#5b2f3e", "#97483a", "#d3753f", "#f3ac5e", "#ffe9b4"],
  laiton: ["#6a4a37", "#a8763a", "#dfab4a", "#f8d679", "#fff6cf"],
  acier: ["#2f4a66", "#54788f", "#8fb0bd", "#cfe0dd", "#fffdf0"],
  fonte: ["#1f3850", "#33566d", "#4f7c8c", "#83aeb0", "#d5e8d5"],
  sarcelle: ["#114a5e", "#1b7381", "#33a09f", "#77cdb9", "#dcf5d6"],
  cuir: ["#45293a", "#74412f", "#a9683f", "#d39a5d", "#f6d69b"],
  bois: ["#4d3340", "#7f5138", "#b57f4b", "#dcae6c", "#f9e0a6"],
  lin: ["#7a8b9c", "#b3b9b4", "#ebdfc4", "#fbf2d8", "#fffdf2"],
  vapeur: ["#a9cbd2", "#cfe2df", "#f0f2e6", "#fff8e2", "#fffef6"],
  pierre: ["#4e6474", "#78898c", "#aeb0a0", "#d9d2b4", "#f8efcf"],
  peauClaire: ["#a25f62", "#d08f77", "#f0bd98", "#fcdab3", "#fff1d4"],
  peauHalee: ["#8a4b4e", "#bb7757", "#dfa172", "#f5c78f", "#ffe8bd"],
  peauMate: ["#74454c", "#a56c52", "#cb9569", "#e8bd88", "#fde3b4"],
  peauBrune: ["#54303f", "#80503f", "#a8714e", "#cd9a68", "#f1cd97"],
  peauNoire: ["#3f2a40", "#613f40", "#875844", "#b5835a", "#e7bd8a"],
};

/** Les métaux sont peints plus lisses, avec un éclat. */
const METAUX = new Set([G.cuivre, G.laiton, G.acier, G.fonte]);

// ------------------------------------------------------------------------------------------- lumière et pose
let LUM = [0.56, -0.56, 0.61];
export const lumiere = (fn, l) => {
  const avant = LUM;
  LUM = l;
  const r = fn();
  LUM = avant;
  return r;
};
/** Place un dessin ; la lumière reste celle de la scène même quand l'objet tourne ou se retourne. */
export const pose = (fn, { x = 0, y = 0, s = 1, r = 0, flip = 0 } = {}) => {
  const a = (-r * Math.PI) / 180;
  const [lx, ly, lz] = LUM;
  const v = [lx * Math.cos(a) - ly * Math.sin(a), lx * Math.sin(a) + ly * Math.cos(a), lz];
  const svg = lumiere(fn, [flip ? -v[0] : v[0], v[1], v[2]]);
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${flip ? -s : s} ${s})">${svg}</g>`;
};

// ------------------------------------------------------------------------------------------- courbes
/** Courbe lisse passant par les points ([x, y] ; [x, y, 1] = angle vif). Rend le tracé et des points serrés. */
export function lisse(pts, ferme = true) {
  const n = pts.length;
  const at = (i) => (ferme ? pts[(i + n) % n] : pts[borne(i, 0, n - 1)]);
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  const poly = [];
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    const pas = p1[2] && p2[2] ? 4 : 5;
    for (let k = 0; k < pas; k += 1) {
      const t = k / pas;
      const u = 1 - t;
      poly.push([0, 1].map((a) => u * u * u * p1[a] + 3 * u * u * t * c1[a] + 3 * u * t * t * c2[a] + t * t * t * p2[a]));
    }
  }
  if (!ferme) poly.push(pts[n - 1].slice(0, 2));
  return { d: ferme ? `${d}Z` : d, poly };
}
const dedans = (x, y, poly) => {
  let oui = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [a, b] = poly[i];
    const [c, e] = poly[j];
    if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) oui = !oui;
  }
  return oui;
};
/** Distance au bord, direction moyenne vers l'extérieur et tangente. */
const bord = (x, y, poly) => {
  let best = 1e9;
  let [ox, oy] = [0, 0];
  for (const [px, py] of poly) {
    const [dx, dy] = [px - x, py - y];
    const q = dx * dx + dy * dy + 0.5;
    if (q < best) best = q;
    const w = 1 / (q * q);
    ox += dx * w;
    oy += dy * w;
  }
  const m = Math.hypot(ox, oy) || 1;
  return [Math.sqrt(best), ox / m, oy / m];
};

export const cercle = (x, y, r, ry = r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + ry * Math.sin((i / n) * 2 * Math.PI)]);
export const boite = (x, y, w, h, c = 0) =>
  c ? [[x + c, y, 1], [x + w - c, y, 1], [x + w, y + c, 1], [x + w, y + h - c, 1], [x + w - c, y + h, 1], [x + c, y + h, 1], [x, y + h - c, 1], [x, y + c, 1]] : [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
export const angles = (pts) => pts.map(([x, y]) => [x, y, 1]);
/** Capsule effilée d'un point à l'autre. */
export const fuseau = ([x1, y1], [x2, y2], w1, w2 = w1, ventre = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const [nx, ny] = [-Math.sin(a), Math.cos(a)];
  const [tx, ty] = [Math.cos(a), Math.sin(a)];
  const m = (w1 + w2) / 2 + ventre;
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  return [[x1 + nx * w1, y1 + ny * w1], [mx + nx * m, my + ny * m], [x2 + nx * w2, y2 + ny * w2], [x2 + tx * w2 * 0.8, y2 + ty * w2 * 0.8], [x2 - nx * w2, y2 - ny * w2], [mx - nx * m, my - ny * m], [x1 - nx * w1, y1 - ny * w1], [x1 - tx * w1 * 0.8, y1 - ty * w1 * 0.8]];
};
/** Le long d'une courbe : [x, y, angle] à la fraction t. */
export const surCourbe = (pts, t) => {
  const { poly } = lisse(pts, false);
  const u = borne(t) * (poly.length - 1);
  const i = Math.min(poly.length - 2, Math.floor(u));
  const [a, b] = [poly[i], poly[i + 1]];
  return [a[0] + (b[0] - a[0]) * (u - i), a[1] + (b[1] - a[1]) * (u - i), Math.atan2(b[1] - a[1], b[0] - a[0])];
};

// ------------------------------------------------------------------------------------------- peinture
export const aplat = (pts, c, o = 1, extra = "") => `<path d="${typeof pts === "string" ? pts : lisse(pts).d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""} ${extra}/>`;
export const ligne = (pts, c, w, o = 1, cap = "round") => `<path d="${typeof pts === "string" ? pts : lisse(pts, false).d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;
export const flou = (svg, r) => {
  const id = nom("fl");
  return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r}"/></filter><g filter="url(#${id})">${svg}</g>`;
};
export const groupe = (svg, o = 1, mode = "") => `<g${o < 1 ? ` opacity="${o}"` : ""}${mode ? ` style="mix-blend-mode:${mode}"` : ""}>${svg}</g>`;
export const lueur = (x, y, r, c, o = 1, ry = r) => {
  const id = nom("lu");
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".45" stop-color="${c}" stop-opacity="${f1(o * 42) / 100}"/><stop offset=".72" stop-color="${c}" stop-opacity="${f1(o * 12) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${id})"/>`;
};
export const degrade = (x1, y1, x2, y2, stops) => {
  const id = nom("dg");
  return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`, `url(#${id})`];
};

/** Range des coups de brosse par couleur : beaucoup de touches, peu de balises. */
const tas = () => {
  const m = new Map();
  return {
    pose(c, w, d) {
      const k = `${c}|${w}`;
      m.set(k, (m.get(k) ?? "") + d);
    },
    svg: (ordre) => {
      const cles = [...m.keys()];
      if (ordre) cles.sort((a, b) => ordre(a.split("|")[0]) - ordre(b.split("|")[0]));
      return cles.map((k) => `<path d="${m.get(k)}" stroke="${k.split("|")[0]}" stroke-width="${k.split("|")[1]}"/>`).join("");
    },
  };
};

/**
 * Une masse peinte. g : gamme de 5 valeurs. Options : r (rondeur, en unités), plat (0..1 : plaque éclairée d'un
 * bloc), sens (angle en degrés, « bord », ou (x,y) → degrés), w/l (touche), n (densité), contraste, val (décalage de
 * valeur), liser (largeur du contre-jour doré), biseau (arête de métal), trou (tracés à évider), ombreY (assombrit le bas).
 */
export function masse(pts, g, o = {}) {
  const { d, poly } = lisse(pts);
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [L, H] = [x1 - x0, y1 - y0];
  const taille = Math.sqrt(L * H);
  const petit = Math.min(L, H);
  const { r = petit * 0.5, plat = 0, sens = "bord", w = borne(taille * 0.075, 2.2, 15), l = w * (METAUX.has(g) ? 4.4 : 3.4), n = METAUX.has(g) ? 2.1 : 1.5, contraste = 1, val = 0, liser = 0, biseau = 0, trou = "", ombreY = 0, graine = 0, jeu = 0.09, teinte = 0, net = METAUX.has(g) ? 1 : 0, lisere = "#ffe7a3" } = o;
  const h = alea(empreinte(poly) + graine * 977);
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const t = tas();
  const NIV = 9;
  const cols = Array.from({ length: NIV }, (_, i) => dans(g, i / (NIV - 1)));
  const chaud = cols.map((c) => mele(c, "#ffb46a", 0.09 + teinte));
  const froid = cols.map((c) => mele(c, "#4fb3b4", 0.09 + teinte));
  const rang = new Map();
  [cols, chaud, froid].forEach((s) => s.forEach((c, i) => rang.set(c, i)));
  const [lx, ly, lz] = LUM;
  const m2 = Math.hypot(lx, ly) || 1;
  const pas = Math.sqrt((w * l) / n);
  const nx = Math.max(1, Math.ceil(L / pas));
  const ny = Math.max(1, Math.ceil(H / pas));
  const valeur = (x, y, e, ox, oy) => {
    const k = borne(1 - e / r);
    const bosse = (ox * k * lx + oy * k * ly + Math.sqrt(1 - k * k) * lz) * 0.62 + 0.24;
    const bloc = 0.5 + 0.36 * (((x - cx) / (L / 2 + 1)) * lx + ((y - cy) / (H / 2 + 1)) * ly) / m2;
    const v = bosse * (1 - plat) + bloc * plat;
    return 0.5 + (v - 0.5) * contraste + val - ombreY * borne((y - y0) / H - 0.4);
  };
  for (let i = 0; i < nx * ny; i += 1) {
    const x = x0 + (((i % nx) + h()) / nx) * L;
    const y = y0 + ((Math.floor(i / nx) + h()) / ny) * H;
    const [e, ox, oy] = bord(x, y, poly);
    const [h1, h2, h3, h4] = [h(), h(), h(), h()];
    if (!dedans(x, y, poly) && e > w) continue;
    const v = valeur(x, y, e, ox, oy) + (h1 - 0.5) * 2 * jeu * (1 - net * 0.75);
    const c = (h2 < 0.6 + net * 0.28 ? cols : h2 < 0.8 + net * 0.14 ? chaud : froid)[Math.round(borne(v) * (NIV - 1))];
    let a = sens === "bord" ? Math.atan2(ox, -oy) : ((typeof sens === "function" ? sens(x, y) : sens) * Math.PI) / 180;
    a += (h3 - 0.5) * (0.5 - net * 0.38);
    const lg = l * (0.6 + 0.8 * h4);
    const [dx, dy] = [Math.cos(a) * lg, Math.sin(a) * lg];
    const cb = (h1 - 0.5) * lg * 0.22;
    t.pose(c, f1(w * (h2 < 0.45 ? 0.75 : 1.2)), `M${f1(x - dx / 2)} ${f1(y - dy / 2)}q${f1(dx / 2 - (dy / lg) * cb)} ${f1(dy / 2 + (dx / lg) * cb)} ${f1(dx)} ${f1(dy)}`);
  }
  const id = nom("c");
  const [ux, uy] = [lx / m2, ly / m2];
  const [def, fond] = degrade(f1(cx + (ux * L) / 2), f1(cy + (uy * H) / 2), f1(cx - (ux * L) / 2), f1(cy - (uy * H) / 2), [[0, dans(g, 0.5 + 0.28 * contraste + val)], [1, dans(g, 0.5 - 0.3 * contraste + val)]]);
  const arete = (c, b, s, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(b * 2)}" transform="translate(${f1(s * ux * b)} ${f1(s * uy * b)})" opacity="${op}"/>`;
  return (
    `<clipPath id="${id}"><path d="${d}${trou}" clip-rule="evenodd"/></clipPath>${def}<g clip-path="url(#${id})"><path d="${d}" fill="${fond}"/>` +
    `<g fill="none">${t.svg((c) => rang.get(c) ?? 0)}</g>` +
    (biseau ? arete(g[0], biseau, 1, 0.55) + arete(g[4], biseau * 0.8, -1, 0.85) : "") +
    (net && !plat && taille > 14 ? `<ellipse cx="${f1(cx + ux * L * 0.27)}" cy="${f1(cy + uy * H * 0.27)}" rx="${f1(petit * 0.17)}" ry="${f1(petit * 0.07)}" transform="rotate(${f1((Math.atan2(uy, ux) * 180) / Math.PI + 90)} ${f1(cx + ux * L * 0.27)} ${f1(cy + uy * H * 0.27)})" fill="#fffdf0" opacity=".8"/>` : "") +
    (liser ? arete(lisere, liser, -0.75, 0.9) : "") +
    "</g>"
  );
}

/** Fond peint : la couleur de chaque touche vient de val(u, v) dans la gamme. */
export function lavis({ x = 0, y = 0, w, h }, val, g, { t = 20, l = 60, sens = 0, n = 1.6, jeu = 0.05, graine = 1, niv = 22, clip = "" } = {}) {
  const r = alea(graine * 7919);
  const pinceau = tas();
  const pas = Math.sqrt((t * l) / n);
  const nx = Math.ceil(w / pas) + 1;
  const ny = Math.ceil(h / pas) + 1;
  const ordre = Array.from({ length: nx * ny }, (_, i) => i);
  for (let i = ordre.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
  }
  let fond = "";
  const N = 10;
  for (let i = 0; i < N * N; i += 1) {
    const [u, v] = [((i % N) + 0.5) / N, (Math.floor(i / N) + 0.5) / N];
    fond += `<rect x="${f1(x + ((i % N) / N) * w)}" y="${f1(y + (Math.floor(i / N) / N) * h)}" width="${f1(w / N + 1)}" height="${f1(h / N + 1)}" fill="${dans(g, val(u, v))}"/>`;
  }
  for (const i of ordre) {
    const px = x + (((i % nx) + r() - 0.5) / nx) * w * (nx / (nx - 1));
    const py = y + ((Math.floor(i / nx) + r() - 0.5) / ny) * h * (ny / (ny - 1));
    const [u, v] = [borne((px - x) / w), borne((py - y) / h)];
    const c = dans(g, Math.round(borne(val(u, v) + (r() - 0.5) * 2 * jeu) * niv) / niv);
    const a = (((typeof sens === "function" ? sens(u, v) : sens) + (r() - 0.5) * 26) * Math.PI) / 180;
    const lg = l * (0.5 + r());
    const [dx, dy] = [Math.cos(a) * lg, Math.sin(a) * lg];
    pinceau.pose(c, f1(t * (r() < 0.5 ? 0.7 : 1.15)), `M${f1(px - dx / 2)} ${f1(py - dy / 2)}q${f1(dx / 2 + dy * 0.06)} ${f1(dy / 2 - dx * 0.06)} ${f1(dx)} ${f1(dy)}`);
  }
  const corps = `${fond}<g fill="none">${pinceau.svg()}</g>`;
  if (!clip) return corps;
  const id = nom("cl");
  return `<clipPath id="${id}"><path d="${clip}"/></clipPath><g clip-path="url(#${id})">${corps}</g>`;
}

/** Coup de pinceau effilé : mèches, plis, cils. */
export const coup = (pts, w, c, o = 1, { debut = 0.25, fin = 0, ventre = 0.45 } = {}) => {
  const { poly } = lisse(pts, false);
  const n = poly.length;
  const [a, b] = [[], []];
  poly.forEach(([x, y], i) => {
    const [p, q] = [poly[Math.max(0, i - 1)], poly[Math.min(n - 1, i + 1)]];
    const m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const t = i / (n - 1);
    const e = (t < ventre ? debut + (1 - debut) * Math.sin((t / ventre) * Math.PI * 0.5) : fin + (1 - fin) * Math.cos(((t - ventre) / (1 - ventre)) * Math.PI * 0.5)) * w * 0.5;
    const [nx, ny] = [(-(q[1] - p[1]) / m) * e, ((q[0] - p[0]) / m) * e];
    a.push(`${f1(x + nx)} ${f1(y + ny)}`);
    b.unshift(`${f1(x - nx)} ${f1(y - ny)}`);
  });
  return `<path d="M${a.join("L")}L${b.join("L")}Z" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
};
/** Plis d'étoffe : [points, largeur, valeur]. */
export const plis = (liste, g, o = 0.85) => liste.map(([p, w, v = 0.12]) => coup(p, w, dans(g, v), o, { debut: 0.1 })).join("");

/** Mèches entre des guides (listes de points de même longueur) : chevelures, fourrures, barbes, flammes. */
export function meches(guides, g, { n = 4, w = 10, graine = 3, jeu = 5, val = (t) => 0.3 + 0.4 * t, bout = 0, racine = 0.5 } = {}) {
  const h = alea(graine * 131);
  const total = (guides.length - 1) * n + 1;
  let s = "";
  const ordre = Array.from({ length: total }, (_, i) => i).sort((a, b) => ((a * 7) % 5) - ((b * 7) % 5));
  for (const k of ordre) {
    const u = k / n;
    const i = Math.min(guides.length - 2, Math.floor(u));
    const p = guides[i].map((q, j) => [0, 1].map((c) => q[c] + (guides[i + 1][j][c] - q[c]) * (u - i) + (h() - 0.5) * jeu * (0.4 + j * 0.5)));
    s += coup(p, w * (0.7 + 0.7 * h()), dans(g, val(k / (total - 1)) + (h() - 0.5) * 0.36), 1, { debut: racine, fin: bout });
  }
  return s;
}

/** Filtres de gouache : bords tremblés et stries de brosse. À poser une fois par calque. */
export const gouache = (id, svg, { tremble = 5, strie = 0.2, graine = 3, freq = 0.03 } = {}) =>
  `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${graine}" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="${tremble}" xChannelSelector="R" yChannelSelector="G" result="b"/>` +
  `<feTurbulence type="fractalNoise" baseFrequency=".035 .13" numOctaves="2" seed="${graine + 4}"/><feColorMatrix values="1.6 0 0 0 -.1 1.6 0 0 0 -.1 1.6 0 0 0 -.1 0 0 0 0 1" result="n"/><feComposite in="b" in2="n" operator="arithmetic" k1="${strie}" k2="${f1((1.02 - strie * 0.62) * 100) / 100}" k3="0" k4="0"/></filter><g filter="url(#${id})">${svg}</g>`;
/** Un calque nommé, peint. */
export const calque = (id, svg, o = {}) => ({ id, svg: o.brut ? svg : gouache(`g-${id}`, svg, o) });

// ------------------------------------------------------------------------------------------- mécanique
export const rouage = (x, y, r, { dents = 12, g = G.laiton, trous = 5, moyeu = 0.24, prof = 0.17, tourne = 0, w } = {}) => {
  const p = [];
  for (let i = 0; i < dents; i += 1) for (const [a, k] of [[-0.3, 1 - prof], [-0.2, 1], [0.2, 1], [0.3, 1 - prof]]) {
    const t = ((i + a) / dents) * 2 * Math.PI + tourne;
    p.push([x + r * k * Math.cos(t), y + r * k * Math.sin(t), 1]);
  }
  let trou = "";
  const rond = (cx, cy, q) => `M${f1(cx + q)} ${f1(cy)}a${f1(q)} ${f1(q)} 0 1 0 ${f1(-2 * q)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(2 * q)} 0Z`;
  for (let i = 0; i < trous; i += 1) trou += rond(x + r * 0.53 * Math.cos((i / trous) * 6.283 + tourne + 0.3), y + r * 0.53 * Math.sin((i / trous) * 6.283 + tourne + 0.3), r * (trous > 5 ? 0.15 : 0.19));
  return masse(p, g, { plat: 1, contraste: 1.2, biseau: Math.max(1.2, r * 0.045), trou, w }) + (moyeu ? masse(cercle(x, y, r * moyeu), g, { contraste: 1.2 }) + `<circle cx="${x}" cy="${y}" r="${f1(r * moyeu * 0.4)}" fill="${g[0]}"/>` : "");
};
export const boulon = (x, y, r = 4, g = G.laiton) => `<circle cx="${f1(x)}" cy="${f1(y + r * 0.35)}" r="${f1(r * 1.1)}" fill="${g[0]}" opacity=".7"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${g[2]}"/><circle cx="${f1(x + r * 0.3)}" cy="${f1(y - r * 0.32)}" r="${f1(r * 0.45)}" fill="${g[4]}"/>`;
export const boulons = (pts, r, g) => pts.map(([x, y]) => boulon(x, y, r, g)).join("");
/** Tuyau : cylindre qui suit une courbe, brides posées aux fractions données. */
export const tuyau = (pts, r, g = G.cuivre, { brides = [], droit = 0 } = {}) => {
  const d = droit ? `M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}` : lisse(pts, false).d;
  const [lx, ly] = LUM;
  const m = Math.hypot(lx, ly) || 1;
  const T = (k, w, c, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(r * 2 * w)}" stroke-linejoin="round" transform="translate(${f1((lx / m) * r * k)} ${f1((ly / m) * r * k)})" opacity="${o}"/>`;
  return (
    T(0, 1, g[0]) + T(0.12, 0.84, g[1]) + T(0.24, 0.62, g[2]) + T(0.36, 0.36, g[3]) + T(0.42, 0.13, g[4], 0.95) + T(-0.72, 0.14, "#5fb7b4", 0.4) +
    brides.map((t) => {
      const [x, y, a] = droit && pts.length === 2 ? [pts[0][0] + (pts[1][0] - pts[0][0]) * t, pts[0][1] + (pts[1][1] - pts[0][1]) * t, Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0])] : surCourbe(pts, t);
      return pose(() => cylindre(-r * 0.38, -r * 1.34, r * 0.76, r * 2.68, g, 1), { x, y, r: (a * 180) / Math.PI });
    }).join("")
  );
};
/** Cylindre dressé (horizontal = 1 : couché). Les bandes de reflet font le métal. */
export const cylindre = (x, y, w, h, g = G.cuivre, couche = 0, { bombe = 0 } = {}) => {
  const [lx, ly] = LUM;
  const s = couche ? ly : lx;
  const at = (k) => borne(0.5 + k * 0.5);
  const st = [[0, g[1]], [at(-0.7), g[0]], [at(-0.25), g[1]], [at(0.12), g[2]], [at(0.4), g[3]], [at(0.52), g[4]], [at(0.66), g[3]], [at(0.88), g[2]], [1, g[1]]];
  const e = s >= 0 ? st : st.map(([o, c]) => [1 - o, c]).reverse();
  const [def, f] = couche ? degrade(0, y, 0, y + h, e) : degrade(x, 0, x + w, 0, e);
  const b = bombe;
  const d = couche ? `M${f1(x)} ${f1(y)}h${f1(w)}q${b} ${f1(h / 2)} 0 ${f1(h)}h${f1(-w)}q${-b} ${f1(-h / 2)} 0 ${f1(-h)}Z` : `M${f1(x)} ${f1(y)}q${f1(w / 2)} ${-b} ${f1(w)} 0v${f1(h)}q${f1(-w / 2)} ${b} ${f1(-w)} 0Z`;
  return `${def}<path d="${d}" fill="${f}"/>`;
};
export const manometre = (x, y, r, { aiguille = 40, g = G.laiton, zone = "#e2604a" } = {}) => {
  let t = "";
  for (let i = 0; i <= 8; i += 1) {
    const a = ((-225 + i * 33.75) * Math.PI) / 180;
    t += `<path d="M${f1(x + Math.cos(a) * r * 0.5)} ${f1(y + Math.sin(a) * r * 0.5)}L${f1(x + Math.cos(a) * r * 0.66)} ${f1(y + Math.sin(a) * r * 0.66)}" stroke="${i > 5 ? zone : "#3b5a6b"}" stroke-width="${f1(r * 0.09)}"/>`;
  }
  const a = ((-90 + aiguille) * Math.PI) / 180;
  return (
    masse(cercle(x, y, r), g, { plat: 0.7, contraste: 1.4, biseau: r * 0.06 }) + `<circle cx="${x}" cy="${y}" r="${f1(r * 0.76)}" fill="${g[0]}"/><circle cx="${x}" cy="${f1(y + r * 0.03)}" r="${f1(r * 0.71)}" fill="#fff3d3"/>${t}` +
    coup([[x - Math.cos(a) * r * 0.2, y - Math.sin(a) * r * 0.2], [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6]], r * 0.17, "#c33f3a") +
    `<circle cx="${x}" cy="${y}" r="${f1(r * 0.11)}" fill="${g[0]}"/><path d="M${f1(x - r * 0.5)} ${f1(y - r * 0.2)}a${f1(r * 0.54)} ${f1(r * 0.54)} 0 0 1 ${f1(r * 0.55)} ${f1(-r * 0.36)}" stroke="#fff" stroke-width="${f1(r * 0.12)}" fill="none" opacity=".75" stroke-linecap="round"/>`
  );
};
/** Lentille de verre cerclée. */
export const lentille = (x, y, r, { g = G.laiton, verre = ["#0f5a6b", "#2f9ea6", "#a6ecdf"], ry = r } = {}) => {
  const [def, f] = degrade(x + r * 0.5, y - ry * 0.7, x - r * 0.5, y + ry * 0.7, [[0, verre[2]], [0.45, verre[1]], [1, verre[0]]]);
  return masse(cercle(x, y, r, ry), g, { plat: 0.8, contraste: 1.4, biseau: r * 0.07 }) + `${def}<ellipse cx="${x}" cy="${y}" rx="${f1(r * 0.74)}" ry="${f1(ry * 0.74)}" fill="${g[0]}"/><ellipse cx="${x}" cy="${y}" rx="${f1(r * 0.68)}" ry="${f1(ry * 0.68)}" fill="${f}"/>` +
    `<path d="M${f1(x - r * 0.42)} ${f1(y + ry * 0.12)}L${f1(x + r * 0.16)} ${f1(y - ry * 0.52)}L${f1(x + r * 0.38)} ${f1(y - ry * 0.4)}L${f1(x - r * 0.28)} ${f1(y + ry * 0.34)}Z" fill="#fff" opacity=".62"/>`;
};
/** Piston : corps, tige brillante, embout. */
export const piston = (a, b, r, { g = G.laiton, tige = G.acier, part = 0.55 } = {}) => {
  const m = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part];
  return tuyau([a, b], r * 0.45, tige, { droit: 1 }) + tuyau([a, m], r, g, { droit: 1, brides: [0.06, 0.94] }) + boulon(b[0], b[1], r * 0.8, g);
};
/** Chaudière dorsale : cuve bombée cerclée, avec manomètre et cheminées. */
export const chaudiere = (x, y, w, h, { g = G.cuivre, cercles = [0.25, 0.75], cheminees = [[0.3, 40, 0.12]], cadran = 0, feu = 0 } = {}) =>
  cheminees.map(([u, ht, e]) => cylindre(x + w * (u - e / 2), y - ht, w * e, ht + 20, g) + cylindre(x + w * (u - e * 0.72), y - ht - 8, w * e * 1.44, 14, G.laiton)).join("") +
  masse([[x, y + h * 0.2], [x + w * 0.12, y + h * 0.04], [x + w * 0.5, y - h * 0.03], [x + w * 0.88, y + h * 0.04], [x + w, y + h * 0.2], [x + w, y + h * 0.8], [x + w * 0.88, y + h * 0.96], [x + w * 0.5, y + h * 1.03], [x + w * 0.12, y + h * 0.96], [x, y + h * 0.8]], g, { sens: 88, r: w * 0.55, contraste: 1.3 }) +
  coup([[x + w * 0.76, y + h * 0.1], [x + w * 0.8, y + h * 0.5], [x + w * 0.76, y + h * 0.88]], w * 0.09, g[4], 0.8) +
  cercles.map((c) => cylindre(x - w * 0.03, y + h * c - h * 0.035, w * 1.06, h * 0.07, G.laiton, 0, { bombe: 3 }) + boulons([0.12, 0.37, 0.63, 0.88].map((u) => [x + w * u, y + h * c]), Math.max(1.6, h * 0.018))).join("") +
  (feu ? lueur(x + w / 2, y + h * 0.62, w * 0.4, "#ffb347", 0.9) + masse(cercle(x + w / 2, y + h * 0.62, w * 0.2), G.laiton, { plat: 1, contraste: 1.3 }) + `<circle cx="${f1(x + w / 2)}" cy="${f1(y + h * 0.62)}" r="${f1(w * 0.145)}" fill="#ff8a3a"/><circle cx="${f1(x + w / 2)}" cy="${f1(y + h * 0.65)}" r="${f1(w * 0.09)}" fill="#ffe08a"/>` : "") +
  (cadran ? manometre(x + w / 2, y + h * (typeof cadran === "number" && cadran < 1 ? cadran : 0.5), w * 0.17) : "");

// ------------------------------------------------------------------------------------------- vapeur
/** Panaches de vapeur : boules [x, y, r]. */
export const vapeur = (boules, { g = G.vapeur, o = 0.95, voile = 1 } = {}) =>
  (voile ? boules.map(([x, y, r]) => lueur(x, y, r * 1.7, g[3], 0.35 * o)).join("") : "") +
  groupe(boules.map(([x, y, r]) => masse(cercle(x, y, r, r * 0.92, 9), g, { r: r * 1.1, w: borne(r * 0.24, 2.5, 26), l: r * 0.75, contraste: 0.95, val: 0.06, n: 1.8 })).join(""), o);
/** Panache qui monte depuis un point : boules de plus en plus larges, poussées par le vent. */
export const panache = (x, y, n, r, { dx = 14, dy = -26, croit = 1.22, graine = 1, ...o } = {}) => {
  const h = alea(graine * 53 + Math.round(x));
  const b = [];
  let [px, py, q] = [x, y, r];
  for (let i = 0; i < n; i += 1) {
    b.push([px, py, q], [px + q * (0.5 + h() * 0.5), py + q * (h() * 0.5), q * 0.68]);
    px += dx * (0.6 + h() * 0.8) * (q / r) ** 0.6;
    py += dy * (0.7 + h() * 0.5) * (q / r) ** 0.6;
    q *= croit;
  }
  return vapeur(b.reverse(), o);
};
/** Rais de lumière dorée depuis un point. */
export const rais = (x, y, liste, c = "#fff0b8") =>
  liste.map(([a, ouv, lg, o]) => {
    const A = (a * Math.PI) / 180;
    const e = (ouv * Math.PI) / 360;
    const p = (t, q) => `${f1(x + Math.cos(t) * q)} ${f1(y + Math.sin(t) * q)}`;
    const [def, f] = degrade(x, y, x + Math.cos(A) * lg, y + Math.sin(A) * lg, [[0, c, o], [0.55, c, o * 0.55], [1, c, 0]]);
    return `${def}<path d="M${x} ${y}L${p(A - e, lg)}L${p(A + e, lg)}Z" fill="${f}"/>`;
  }).join("");
export const etincelle = (x, y, r, c = "#fff6c4") => `${lueur(x, y, r * 1.6, c, 0.8)}<path d="M${x} ${f1(y - r)}Q${x} ${y} ${f1(x + r)} ${y}Q${x} ${y} ${x} ${f1(y + r)}Q${x} ${y} ${f1(x - r)} ${y}Q${x} ${y} ${x} ${f1(y - r)}Z" fill="#fffdf0"/>`;
export const eclair = (pts, w = 5, c = "#fff7b0", halo = "#ffd84a") => {
  const d = `M${pts.map((p) => p.map(f1).join(" ")).join("L")}`;
  const T = (e, k, o) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${e}" stroke-linejoin="miter" stroke-linecap="round" opacity="${o}"/>`;
  return flou(T(w * 3.6, halo, 0.75), w * 1.1) + T(w * 1.5, halo, 1) + T(w * 0.75, c, 1);
};
export const goutte = (x, y, r, c = "#7cc9ef") => `<path d="M${x} ${f1(y - r * 1.7)}C${f1(x + r * 0.5)} ${f1(y - r * 0.6)} ${f1(x + r)} ${f1(y - r * 0.2)} ${f1(x + r)} ${f1(y + r * 0.25)}A${r} ${r} 0 1 1 ${f1(x - r)} ${f1(y + r * 0.25)}C${f1(x - r)} ${f1(y - r * 0.2)} ${f1(x - r * 0.5)} ${f1(y - r * 0.6)} ${x} ${f1(y - r * 1.7)}Z" fill="${c}"/><ellipse cx="${f1(x + r * 0.3)}" cy="${f1(y)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.4)}" fill="#fff" opacity=".9"/>`;
