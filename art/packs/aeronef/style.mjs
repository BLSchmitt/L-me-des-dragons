// Paquet « Aéronefs » : animé d'aventure en plein ciel. Aplats francs, une ombre nette, un liseré de soleil,
// contour coloré fin. Dans tout le paquet, la lumière vient d'EN HAUT À DROITE ; pour l'inverse, on retourne (miroir).

// ---------------------------------------------------------------------------------------------------
// Couleurs
// ---------------------------------------------------------------------------------------------------

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
export const melange = (a, b, k) => { const [p, q] = [rgb(a), rgb(b)]; return hex(p.map((v, i) => v + (q[i] - v) * k)); };
const produit = (a, b) => { const [p, q] = [rgb(a), rgb(b)]; return hex(p.map((v, i) => (v * q[i]) / 255)); };

/** Une matière : base, ombre franche tirant vers le violet, lumière dorée, trait coloré sombre. */
export const T = (b, x = {}) => ({
  b,
  o: x.o ?? melange(produit(b, "#a99ad8"), b, 0.12),
  l: x.l ?? melange(b, "#fff6d2", 0.55),
  t: x.t ?? melange(produit(b, "#5a4a80"), "#2b1846", 0.55),
});
/** La même matière vue au loin, mêlée à la couleur de l'air. */
export const loin = (m, air, k) => ({ b: melange(m.b, air, k), o: melange(m.o, air, k), l: melange(m.l, air, k), t: melange(m.t, air, Math.min(1, k * 1.15)) });

export const M = {
  cuir: T("#b06a3a"), cuirSombre: T("#7c4a34"), cuirClair: T("#d79a5c"),
  laiton: T("#f2b63c", { o: "#c0762c", l: "#fff0b0", t: "#6a3420" }), cuivre: T("#e08a52", { o: "#ab5236", l: "#ffd9ac", t: "#5c2630" }),
  acier: T("#b9c8dc", { o: "#7f8db8", l: "#ffffff", t: "#3b3f6b" }), fer: T("#7f8cab", { o: "#565f88", l: "#cfdcf0", t: "#2c2c54" }),
  bois: T("#b9793f", { o: "#87502f", l: "#eebb78", t: "#4a2632" }), toile: T("#fbf1da", { o: "#c9bfda", l: "#ffffff", t: "#6b5a82" }),
  blanc: T("#fdfdff", { o: "#bccbee", l: "#ffffff", t: "#5a6aa0" }), corde: T("#d9b277"), encre: "#2b1846",
};
export const PEAUX = {
  claire: T("#ffd9ba", { o: "#e79f8c", l: "#fff1dc", t: "#83404a" }), rosee: T("#ffdcc6", { o: "#ea9f98", l: "#fff3e6", t: "#84404e" }),
  halee: T("#f3b98a", { o: "#cd8064", l: "#ffe2b8", t: "#6e333c" }), mate: T("#e3aa7e", { o: "#b87560", l: "#ffdcb0", t: "#63303a" }),
  brune: T("#b97a52", { o: "#8a4f46", l: "#eab07c", t: "#4a2234" }), noire: T("#8a5540", { o: "#5f3540", l: "#cc8c62", t: "#351a30" }),
};

// ---------------------------------------------------------------------------------------------------
// Tracés
// ---------------------------------------------------------------------------------------------------

const n1 = (v) => Math.round(v * 10) / 10;
export const lire = (s) => s.trim().split(/\s+/).map((p) => { const [x, y] = p.replace("!", "").split(",").map(Number); return { x, y, coin: p.endsWith("!") }; });

/** Courbe souple passant par des points « x,y » ; « x,y! » fait un angle vif. Un tracé « M… » passe tel quel. */
export function courbe(points, ferme = true) {
  if (typeof points === "string" && points.trimStart().startsWith("M")) return points;
  const p = typeof points === "string" ? lire(points) : points;
  const n = p.length;
  const at = (i) => (ferme ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  const tangente = (i) => { const a = at(i - 1), b = at(i + 1), d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / d, (b.y - a.y) / d]; };
  let d = `M${n1(p[0].x)},${n1(p[0].y)}`;
  for (let i = 0; i < (ferme ? n : n - 1); i++) {
    const a = at(i), b = at(i + 1), l = Math.hypot(b.x - a.x, b.y - a.y) * 0.36;
    const ta = a.coin ? [0, 0] : tangente(i), tb = b.coin ? [0, 0] : tangente(i + 1);
    if (a.coin && b.coin) d += `L${n1(b.x)},${n1(b.y)}`;
    else d += `C${n1(a.x + ta[0] * l)},${n1(a.y + ta[1] * l)} ${n1(b.x - tb[0] * l)},${n1(b.y - tb[1] * l)} ${n1(b.x)},${n1(b.y)}`;
  }
  return ferme ? `${d}Z` : d;
}

/** Points d'une ligne souple, régulièrement échantillonnés, avec leur normale. */
export function pas(points, n = 12) {
  const p = typeof points === "string" ? lire(points) : points;
  const out = [];
  const seg = p.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * seg, i = Math.min(seg - 1, Math.floor(u)), t = u - i;
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(seg, i + 2)]];
    const f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
    out.push({ x: f("x"), y: f("y") });
  }
  return out.map((q, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { ...q, nx: -(b.y - a.y) / l, ny: (b.x - a.x) / l }; });
}
const PROFILS = {
  meche: (t) => (t < 0.35 ? 0.62 + 0.38 * Math.sin((t / 0.35) * 1.571) : Math.cos(((t - 0.35) / 0.65) * 1.571) ** 0.8),
  feuille: (t) => Math.sin(Math.PI * t) ** 0.75,
  bande: () => 1,
  queue: (t) => 1 - t * 0.98,
  evase: (t) => 0.5 + 0.5 * t,
};
/** Mèche, ruban, queue : une ligne qui a de l'épaisseur. */
export function ruban(points, w, profil = "meche", n = 12) {
  const f = typeof profil === "function" ? profil : PROFILS[profil];
  const q = pas(points, n);
  const cote = (s) => q.map((p, i) => ({ x: p.x + p.nx * s * w * 0.5 * f(i / n), y: p.y + p.ny * s * w * 0.5 * f(i / n) }));
  const a = cote(1), b = cote(-1).reverse();
  a[0].coin = a[n].coin = b[0].coin = b[n].coin = true;
  return courbe([...a, ...b]);
}

let suite = 0;
export const ident = (p = "a") => `${p}${(suite = (suite + 1) % 1e6)}`;
/** Remet les numéros à zéro : chaque dessin sort identique d'une fois sur l'autre. */
export const repartir = () => { suite = 0; };

export const g = (svg, t = "", x = "") => `<g${t ? ` transform="${t}"` : ""}${x ? ` ${x}` : ""}>${svg}</g>`;
export const place = (svg, x, y, r = 0, s = 1, sy = s) => g(svg, `translate(${x} ${y})${r ? ` rotate(${r})` : ""}${s !== 1 || sy !== 1 ? ` scale(${s} ${sy})` : ""}`);
export const miroir = (svg, l = 512) => g(svg, `matrix(-1 0 0 1 ${l} 0)`);
export const aplat = (d, c, o = 1) => `<path d="${courbe(d)}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
export const trait = (d, c, w = 2.6, o = 1) => `<path d="${courbe(d, false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;
export const traits = (l, c, w, o) => l.map((d) => trait(d, c, w, o)).join("");
export const rond = (x, y, r, c, o = 1, ry = r) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(r)}" ry="${n1(ry)}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
export const cercle = (x, y, r, c, w, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
export const decoupe = (d, svg) => { const id = ident("c"); return `<clipPath id="${id}">${[].concat(d).map((p) => `<path d="${courbe(p)}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${svg}</g>`; };
export const degrade = (stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1, radial = null } = {}) => {
  const id = ident("d");
  const s = stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`).join("");
  return [radial !== null ? `<radialGradient id="${id}" ${radial}>${s}</radialGradient>` : `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`, `url(#${id})`];
};
export const halo = (x, y, r, c, a = 1, ry = r) => { const [d, u] = degrade([[0, c, a], [0.45, c, a * 0.45], [1, c, 0]], { radial: "" }); return d + rond(x, y, r, u, 1, ry); };

const PLEIN = "M-900,-900H1900V2300H-900Z";
/**
 * La forme de base du paquet : aplat, ombre franche en bas à gauche, liseré de soleil en haut à droite, contour fin.
 * o : décalage de l'ombre (nombre ou [x, y]), r : largeur du liseré, w : contour, dedans : détails coupés par la forme.
 */
export function forme(d, m, { o = 10, r = 0, w = 2.8, dedans = "", dessus = "", trait: tr } = {}) {
  const p = courbe(d);
  const [ox, oy] = Array.isArray(o) ? o : [o, -o * 0.75];
  const hors = (x, y, c) => `<path d="${PLEIN}${p}" clip-rule="evenodd" fill-rule="evenodd" fill="${c}" transform="translate(${x} ${y})"/>`;
  const inner = (r ? hors(-r, r * 0.8, m.l) : "") + (o ? hors(ox, oy, m.o) : "") + dedans;
  return `<path d="${p}" fill="${m.b}"/>${inner ? decoupe(p, inner) : ""}${w ? `<path d="${p}" fill="none" stroke="${tr ?? m.t}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : ""}${dessus}`;
}
/** Plusieurs morceaux d'une même matière, un seul contour autour de l'ensemble (chevelure, fumée, feuillage). */
export function masse(liste, m, { o = 6, r = 0, w = 2.8 } = {}) {
  const ps = liste.map((d) => courbe(d));
  return (
    ps.map((p) => `<path d="${p}" fill="${m.t}" stroke="${m.t}" stroke-width="${w * 2}" stroke-linejoin="round"/>`).join("") +
    ps.map((p) => forme(p, m, { o, r, w: 0 })).join("")
  );
}

/** Boules soudées sous un même contour (nuée, vapeur, laine, frondaison) : [[x, y, r], …]. */
export function boules(liste, m, { o = 0.3, w = 2.8, r = 0, sans = "" } = {}) {
  const c = (k, dx, dy) => liste.map(([x, y, q]) => `<circle cx="${n1(x + dx * q)}" cy="${n1(y + dy * q)}" r="${n1(q * k)}"/>`).join("");
  const id = ident("b");
  return `<clipPath id="${id}">${c(1, 0, 0)}</clipPath>` + (w ? `<g fill="${m.t}">${liste.map(([x, y, q]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(q + w)}"/>`).join("")}</g>` : "") + `<g clip-path="url(#${id})"><g fill="${m.o}">${c(1.02, 0, 0)}</g><g fill="${m.b}">${c(0.92, o * 0.8, -o * 0.75)}</g>${r ? `<g fill="${m.l}">${c(r, 0.34, -0.42)}</g>` : ""}${sans}</g>`;
}
/** Hasard reproductible. */
export const hasard = (graine) => { let a = graine * 7919 + 13; return (min = 0, max = 1) => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min); }; };

// ---------------------------------------------------------------------------------------------------
// Mécanique
// ---------------------------------------------------------------------------------------------------

export function dRouage(x, y, r, n = 10, creux = 0.8) {
  let d = "";
  const pas_ = (Math.PI * 2) / n;
  const pt = (a, q) => `${n1(x + Math.cos(a) * q)},${n1(y + Math.sin(a) * q)}`;
  for (let i = 0; i < n; i++) { const a = i * pas_; d += `${i ? "L" : "M"}${pt(a, r * creux)}L${pt(a + pas_ * 0.14, r)}L${pt(a + pas_ * 0.42, r)}L${pt(a + pas_ * 0.56, r * creux)}`; }
  return `${d}Z`;
}
export const rouage = (x, y, r, m = M.laiton, { n = 10, w = 2.2, trou = 0.36, fond = m.t } = {}) =>
  forme(dRouage(x, y, r, n), m, { o: r * 0.22, w }) + rond(x, y, r * trou, fond) + cercle(x, y, r * 0.58, m.o, Math.max(1, r * 0.08));
export const rivet = (x, y, r = 3.4, m = M.laiton) => rond(x, y, r, m.t) + rond(x, y, r * 0.72, m.b) + rond(x + r * 0.2, y - r * 0.25, r * 0.3, m.l);
export const rivets = (l, r, m) => lire(l).map((p) => rivet(p.x, p.y, r, m)).join("");
export const goutte = (x, y, s = 1, c = "#8fd8ff") => place(aplat("0,-11! 6,1 4,8 0,10 -4,8 -6,1", c) + aplat("2,1 4,4 1,8 3,4", "#fff"), x, y, 0, s);
export const etincelle = (x, y, r, c = "#fff", o = 1) => `<path d="M${x},${y - r}Q${x},${y} ${x + r},${y}Q${x},${y} ${x},${y + r}Q${x},${y} ${x - r},${y}Q${x},${y} ${x},${y - r}Z" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
/** Éclair : lueur, corps coloré, cœur blanc. */
export const eclair = (pts, w = 6, c = "#8fe6ff", coeur = "#ffffff") => {
  const d = `M${pts.trim().split(/\s+/).join("L")}`;
  const l = (cc, ww, o) => `<path d="${d}" fill="none" stroke="${cc}" stroke-width="${ww}" stroke-linejoin="miter" stroke-linecap="round" opacity="${o}"/>`;
  return l(c, w * 3.4, 0.28) + l(c, w * 1.7, 0.95) + l(coeur, w * 0.75, 1);
};
export const montre = (x, y, r, { m = M.laiton, a1 = -60, a2 = 40, fond = "#fffbe8" } = {}) => {
  const aig = (a, l, w) => `<line x1="0" y1="0" x2="${n1(Math.sin((a * Math.PI) / 180) * l)}" y2="${n1(-Math.cos((a * Math.PI) / 180) * l)}" stroke="${m.t}" stroke-width="${w}" stroke-linecap="round"/>`;
  let marques = "";
  for (let i = 0; i < 12; i++) marques += `<line x1="0" y1="${n1(-r * 0.72)}" x2="0" y2="${n1(-r * (i % 3 ? 0.62 : 0.54))}" stroke="${m.t}" stroke-width="${n1(r * 0.05)}" transform="rotate(${i * 30})"/>`;
  return place(cercle(0, -r * 1.28, r * 0.2, m.t, r * 0.2) + cercle(0, -r * 1.28, r * 0.2, m.b, r * 0.09) + forme(`M${-r},0A${r},${r} 0 1 1 ${r},0A${r},${r} 0 1 1 ${-r},0Z`, m, { o: r * 0.18, w: 2.2 }) + rond(0, 0, r * 0.76, m.o) + rond(0, r * 0.02, r * 0.72, fond) + marques + aig(a1, r * 0.4, r * 0.1) + aig(a2, r * 0.58, r * 0.07) + rond(0, 0, r * 0.08, m.t) + `<path d="M${n1(r * 0.1)},${n1(-r * 0.62)}A${n1(r * 0.63)},${n1(r * 0.63)} 0 0 1 ${n1(r * 0.6)},${n1(-r * 0.18)}Z" fill="#fff" opacity=".75"/>`, x, y);
};
/** Lunettes d'aviateur, au repos sur un front ou un casque. Centre entre les verres, écart e. */
export function lunettes(x, y, { r = 0, s = 1, verre = ["#7fd6f2", "#2f86c8"], m = M.laiton, sangle = M.cuirSombre, tour = 0.6, bandeau = true } = {}) {
  const oeil = (cx, rx) => {
    const e = (k, dx = 0) => `M${n1(cx - rx * k + dx)},0A${n1(rx * k)},${n1(17 * k)} 0 1 1 ${n1(cx + rx * k + dx)},0A${n1(rx * k)},${n1(17 * k)} 0 1 1 ${n1(cx - rx * k + dx)},0Z`;
    return forme(e(1.12), m, { o: 4, w: 2.6 }) + `<path d="${e(0.78)}" fill="${verre[1]}"/>` + decoupe(e(0.78), aplat(`${cx - rx},-20 ${cx + rx},-20 ${cx + rx},-2 ${cx - rx},8`, verre[0]) + `<path d="M${n1(cx + rx * 0.05)},-20L${n1(cx + rx * 0.5)},-20L${n1(cx - rx * 0.1)},20L${n1(cx - rx * 0.55)},20Z" fill="#fff" opacity=".7"/><path d="M${n1(cx + rx * 0.68)},-20L${n1(cx + rx * 0.82)},-20L${n1(cx + rx * 0.22)},20L${n1(cx + rx * 0.08)},20Z" fill="#fff" opacity=".6"/>`) + `<path d="${e(0.78)}" fill="none" stroke="${m.t}" stroke-width="2"/>`;
  };
  return place((bandeau ? forme("-78,-6 -40,-9 0,-8 52,-7! 52,7! 0,9 -40,9 -80,8", sangle, { o: [0, -8], w: 2.4 }) : "") + forme("-10,-5! 18,-5! 18,5! -10,5!", m, { o: 0, w: 2.2 }) + oeil(-20, 21) + oeil(24 + (1 - tour) * 4, 19 - tour * 3), x, y, r, s);
}
/** Hélice à n pales, vue presque de face. */
export function helice(x, y, r, { n = 3, a = 20, m = M.bois, sy = 1, flou = false } = {}) {
  let p = flou ? `<circle r="${r}" fill="#fff" opacity=".22"/><circle r="${n1(r * 0.96)}" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>` : "";
  for (let i = 0; i < n; i++) p += g(forme(`0,${-r * 0.1} ${r * 0.12},${-r * 0.4} ${r * 0.13},${-r * 0.85} 0,${-r} ${-r * 0.1},${-r * 0.8} ${-r * 0.05},${-r * 0.4}`, m, { o: r * 0.08, w: 2.2, dedans: aplat(`${-r * 0.3},${-r}! ${r * 0.3},${-r}! ${r * 0.3},${-r * 0.84}! ${-r * 0.3},${-r * 0.84}!`, M.laiton.b) }), `rotate(${a + (i * 360) / n})`);
  return g(p + rond(0, 0, r * 0.15, M.laiton.t) + rond(0, 0, r * 0.12, M.laiton.b) + rond(r * 0.03, -r * 0.03, r * 0.05, M.laiton.l), `translate(${x} ${y}) scale(1 ${sy})`);
}
export const corde = (d, w = 5, m = M.corde) => trait(d, m.t, w + 3.6) + trait(d, m.b, w) + `<path d="${courbe(d, false)}" fill="none" stroke="${m.o}" stroke-width="${w * 0.8}" stroke-dasharray="2.4 5"/>`;
/** Tuyau : contour, corps, reflet. */
export const tuyau = (d, w = 12, m = M.cuivre) => trait(d, m.t, w + 5) + trait(d, m.b, w) + g(trait(d, m.o, w * 0.34), `translate(${-w * 0.24} ${w * 0.22})`) + g(trait(d, m.l, w * 0.16), `translate(${w * 0.18} ${-w * 0.2})`);
/** Sangle de cuir avec boucle(s) de laiton placées à la main. */
export const sangle = (d, w = 18, m = M.cuir) => trait(d, m.t, w + 5) + trait(d, m.b, w) + g(trait(d, m.o, w * 0.3), `translate(${-w * 0.26} ${w * 0.26})`);
export const boucle = (x, y, r = 0, s = 1) => place(`<rect x="-13" y="-11" width="26" height="22" rx="5" fill="none" stroke="${M.laiton.t}" stroke-width="9"/><rect x="-13" y="-11" width="26" height="22" rx="5" fill="none" stroke="${M.laiton.b}" stroke-width="4.6"/><path d="M-13,-6V-7Q-13,-11 -8,-11H8Q13,-11 13,-7" fill="none" stroke="${M.laiton.l}" stroke-width="2"/><line x1="-10" x2="11" stroke="${M.laiton.t}" stroke-width="3.4"/>`, x, y, r, s);

// ---------------------------------------------------------------------------------------------------
// Mains
// ---------------------------------------------------------------------------------------------------

const doigt = (x1, y1, x2, y2, w, m) => `<path d="M${x1},${y1}L${x2},${y2}" stroke="${m.t}" stroke-width="${w + 5}" stroke-linecap="round"/><path d="M${x1},${y1}L${x2},${y2}" stroke="${m.b}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x1},${y1 + w * 0.28}L${x2},${y2 + w * 0.28}" stroke="${m.o}" stroke-width="${w * 0.42}" stroke-linecap="round"/>`;
/** Poing serré sur un manche vertical (le manche passe derrière les doigts, en x = 4). */
export const poing = (x, y, m, { r = 0, s = 1, manchette = null, flip = false } = {}) =>
  g(
    (manchette ? forme("-24,14 -30,40 -40,74 10,82 16,50 14,24", manchette, { o: 9 }) : "") +
      forme("-26,-14 -14,-28 6,-30 16,-22 16,24 2,32 -16,28 -28,12", m, { o: 8 }) +
      doigt(0, -18, 20, -18, 11, m) + doigt(-1, -5, 23, -5, 11.5, m) + doigt(-1, 8, 22, 8, 11, m) + doigt(1, 20, 18, 20, 9.5, m) +
      doigt(-16, -10, 6, -25, 11, m),
    `translate(${x} ${y})${r ? ` rotate(${r})` : ""} scale(${flip ? -s : s} ${s})`,
  );
/** Main ouverte, paume vers nous, doigts en l'air. */
export const paume = (x, y, m, { r = 0, s = 1, flip = false, ecart = 1, dessus = "", rotule = null } = {}) => {
  const D = [[-17, -22, -30 * ecart, -52, 11], [-6, -27, -10 * ecart, -64, 12], [6, -27, 10 * ecart, -63, 12], [17, -22, 27 * ecart, -53, 11]];
  const pouce = [-20, 6, -44, -14, 12];
  const cap = (d, c, k) => `<path d="M${d[0]},${d[1]}L${d[2]},${d[3]}" stroke="${c}" stroke-width="${d[4] + k}" stroke-linecap="round" fill="none"/>`;
  const pal = "-24,-24 0,-30 24,-24 26,0 16,24 -14,24 -25,6";
  return g(
    [...D, pouce].map((d) => cap(d, m.t, 5.4)).join("") + `<path d="${courbe(pal)}" fill="${m.b}" stroke="${m.t}" stroke-width="5.4"/>` + [...D, pouce].map((d) => cap(d, m.b, 0) + g(cap([...d.slice(0, 4), d[4] * 0.3], m.o, 0), `translate(${-d[4] * 0.3} 1)`)).join("") +
      forme(pal, m, { o: 7, w: 0 }) + traits(["-12,-8 2,-12 18,-10", "-10,14 -10,2 0,-4"], m.o, 2.4) +
      (rotule ? D.map((d) => rond((d[0] + d[2]) / 2, (d[1] + d[3]) / 2, 5.4, rotule.t) + rond((d[0] + d[2]) / 2, (d[1] + d[3]) / 2, 3.6, rotule.b)).join("") : "") + dessus,
    `translate(${x} ${y})${r ? ` rotate(${r})` : ""} scale(${flip ? -s : s} ${s})`,
  );
};

// ---------------------------------------------------------------------------------------------------
// Étoffes au vent
// ---------------------------------------------------------------------------------------------------

/** Bande d'étoffe qui flotte (écharpe, ruban) : plis d'ombre alternés. */
export function echarpe(points, w, m, { profil = (t) => 0.72 + 0.28 * Math.sin(t * 3), franges = 0, w0 = 2.8, raies = null, n = 16 } = {}) {
  const f = typeof profil === "function" ? profil : PROFILS[profil];
  const q = pas(points, n);
  const pt = (i, s) => `${n1(q[i].x + q[i].nx * s * w * 0.5 * f(i / n))},${n1(q[i].y + q[i].ny * s * w * 0.5 * f(i / n))}`;
  let dedans = "";
  for (let i = 1; i < n - 1; i += 4) dedans += aplat(`${pt(i, 1.1)}! ${pt(i + 1, 0.1)} ${pt(Math.min(n, i + 3), -0.35)}! ${pt(Math.min(n, i + 2), 1.1)}!`, m.o);
  if (raies) dedans += [n - 2, n - 4].map((i) => aplat(`${pt(i, 1.2)}! ${pt(i, -1.2)}! ${pt(i + 1, -1.2)}! ${pt(i + 1, 1.2)}!`, raies)).join("");
  let fr = "";
  for (let i = 0; i < franges; i++) { const s = -0.85 + (1.7 * i) / (franges - 1), a = q[n], b = q[n - 1], l = Math.hypot(a.x - b.x, a.y - b.y) || 1; const [px, py] = pt(n, s).split(",").map(Number); fr += trait(`${px},${py} ${n1(px + ((a.x - b.x) / l) * 14)},${n1(py + ((a.y - b.y) / l) * 14 + (i % 2) * 4)}`, m.t, 5) + trait(`${px},${py} ${n1(px + ((a.x - b.x) / l) * 13)},${n1(py + ((a.y - b.y) / l) * 13 + (i % 2) * 4)}`, m.b, 2.2); }
  return fr + forme(ruban(points, w, f, n), m, { o: [w * 0.16, -w * 0.12], w: w0, dedans });
}
