// Paquet « Belle Époque » : la boîte à outils. Contour d'encre prune souple, aplats frais, courbes en coup de fouet.
// Toutes les formes s'écrivent « x,y x,y! x,y » : une courbe souple passe par les points, « ! » marque un angle.

export const ENCRE = "#33294F";
export const OR = "#E9B959";
export const OR_CLAIR = "#FBE3A1";
export const OR_SOMBRE = "#B27C34";
export const IVOIRE = "#FFF6E3";
export const TURQUOISE = "#3FB8B0";
export const CORAIL = "#F1806C";
export const LILAS = "#B9A3E3";

// ─── Géométrie ──────────────────────────────────────────────────────────────────────────────────

let seq = 0;
/** Identifiant unique dans un dessin (le compteur ne sert qu'aux noms : l'image reste la même). */
export const nom = (p = "a") => `${p}${(seq = (seq + 1) % 1e7)}`;
export const r1 = (n) => Math.round(n * 10) / 10;
export const lerp = (a, b, t) => a + (b - a) * t;
/** Hasard reproductible. */
export const hasard = (graine) => () => {
  graine = (graine * 16807) % 2147483647;
  return (graine - 1) / 2147483646;
};
export const pts = (s) =>
  typeof s !== "string"
    ? s
    : s.trim().split(/\s+/).map((q) => {
        const [x, y] = q.replace("!", "").split(",").map(Number);
        return q.endsWith("!") ? [x, y, 1] : [x, y];
      });

function segments(P, ferme) {
  const n = P.length;
  const at = (i) => (ferme ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  const dir = (a, b) => {
    const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  const out = [];
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const a = at(i), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.8;
    const ta = a[2] ? dir(a, b) : dir(at(i - 1), b), tb = b[2] ? dir(a, b) : dir(a, at(i + 2));
    out.push([a, [a[0] + ta[0] * l, a[1] + ta[1] * l], [b[0] - tb[0] * l, b[1] - tb[1] * l], b]);
  }
  return out;
}
/** Chemin SVG souple par des points. */
export const d = (s, ferme = true) => {
  const S = segments(pts(s), ferme);
  return `M${r1(S[0][0][0])} ${r1(S[0][0][1])}${S.map(([, b, c, e]) => `C${r1(b[0])} ${r1(b[1])} ${r1(c[0])} ${r1(c[1])} ${r1(e[0])} ${r1(e[1])}`).join("")}${ferme ? "Z" : ""}`;
};
/** Points régulièrement tirés sur la courbe. */
export const echantillon = (s, ferme = false, n = 12) => {
  const S = segments(pts(s), ferme), out = [];
  S.forEach(([a, b, c, e], i) => {
    for (let k = 0; k < n + (i === S.length - 1 ? 1 : 0); k += 1) {
      const t = k / n, u = 1 - t;
      out.push([0, 1].map((j) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * e[j]));
    }
  });
  return out;
};
/** Points d'une spirale : le bout enroulé d'un coup de fouet (angles en degrés). */
export const spirale = (cx, cy, r0, r1_, a0, a1, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, a = (lerp(a0, a1, t) * Math.PI) / 180, r = lerp(r0, r1_, t ** 0.85);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
export const polaire = (cx, cy, r, a) => [cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r];

const PROFILS = {
  meche: (u) => (u < 0.3 ? 0.5 + 0.5 * Math.sin(((u / 0.3) * Math.PI) / 2) : Math.cos((((u - 0.3) / 0.7) * Math.PI) / 2) ** 0.75),
  dresse: (u) => (u < 0.35 ? 0.12 + 0.88 * Math.sin(((u / 0.35) * Math.PI) / 2) : Math.cos((((u - 0.35) / 0.65) * Math.PI) / 2) ** 0.75),
  fuseau: (u) => Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.65,
  queue: (u) => (1 - u) ** 0.7,
  plein: () => 1,
  flamme: (u) => (u < 0.4 ? 0.75 + 0.25 * Math.sin(((u / 0.4) * Math.PI) / 2) : (1 - (u - 0.4) / 0.6) ** 0.8),
};
/** Ruban de largeur variable le long d'une courbe ; para(k) : ligne parallèle, k de −1 (un bord) à 1 (l'autre). */
export function ruban(s, w, profil = "meche", n = 12) {
  const E = echantillon(s, false, n), prof = typeof profil === "function" ? profil : PROFILS[profil];
  const L = [0];
  for (let i = 1; i < E.length; i += 1) L.push(L[i - 1] + Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]));
  const N = E.map((_, i) => {
    const a = E[Math.max(0, i - 1)], b = E[Math.min(E.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
    return [-y / l, x / l];
  });
  const total = L[L.length - 1] || 1;
  const para = (k, u0 = 0, u1 = 1) =>
    E.map((p, i) => {
      const u = L[i] / total, h = (w / 2) * prof(u) * k;
      return [p[0] + N[i][0] * h, p[1] + N[i][1] * h, u];
    }).filter((p) => p[2] >= u0 && p[2] <= u1);
  const poly = (A) => `M${A.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}`;
  const bande = (a, b) => `${poly([...para(a), ...para(b).reverse()])}Z`;
  return { para, bande, d: bande(-1, 1), points: E };
}

// ─── Traits et masses ───────────────────────────────────────────────────────────────────────────

/** Trait de plume : plein au milieu, délié aux bouts. */
export const trait = (s, w = 3, c = ENCRE, profil = "fuseau", o = 1) =>
  `<path d="${ruban(s, w, profil, 9).d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
export const traits = (liste, w, c, profil, o) => liste.map((s) => trait(s, w, c, profil, o)).join("");
export const aplat = (s, c, o = 1) => `<path d="${typeof s === "string" && s[0] === "M" ? s : d(s)}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
/** Masse : aplat + ombres découpées dans sa forme + contour. */
export function masse(s, c, dedans = "", w = 2.4, encre = ENCRE) {
  const p = typeof s === "string" && s[0] === "M" ? s : d(s), id = nom("k");
  return (
    `<path d="${p}" fill="${c}"/>` +
    (dedans ? `<clipPath id="${id}"><path d="${p}"/></clipPath><g clip-path="url(#${id})">${dedans}</g>` : "") +
    (w ? `<path d="${p}" fill="none" stroke="${encre}" stroke-width="${w}" stroke-linejoin="round"/>` : "")
  );
}
export const rond = (x, y, r, c, w = 0, encre = ENCRE) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${c}"${w ? ` stroke="${encre}" stroke-width="${w}"` : ""}/>`;
export const cercle = (x, y, r, c, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
export const ellipse = (x, y, a, b, c, w = 0, encre = ENCRE, rot = 0) =>
  `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${c}"${w ? ` stroke="${encre}" stroke-width="${w}"` : ""}${rot ? ` transform="rotate(${rot} ${r1(x)} ${r1(y)})"` : ""}/>`;
/** Groupe déplacé, tourné, mis à l'échelle (sx négatif : miroir). */
export const g = (svg, x = 0, y = 0, rot = 0, sx = 1, sy = Math.abs(sx)) =>
  `<g transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx} ${sy})` : ""}">${svg}</g>`;
export const opacite = (svg, o) => `<g opacity="${o}">${svg}</g>`;
/** Tourner autour d'un point. */
export const pivot = (svg, a, x, y) => `<g transform="rotate(${a} ${x} ${y})">${svg}</g>`;

/** Mèche de cheveux, flamme, volute, étoffe : ruban à deux tons, strié de fils fins. */
export function meche(s, w, c, { o, clair, n = 2, profil = "meche", e = ENCRE, ew = 2.2, cote = 1 } = {}) {
  const r = ruban(s, w, profil);
  const fil = (k, a, b, l, col) => {
    const q = r.para(k, a, b);
    return q.length > 2 ? trait(q.filter((_, i) => i % 3 === 0 || i === q.length - 1), l, col) : "";
  };
  let svg = `<path d="${r.d}" fill="${c}" stroke="${e}" stroke-width="${ew}" stroke-linejoin="round"/>`;
  if (o) svg += `<path d="${r.bande(0.12 * cote, 0.94 * cote)}" fill="${o}"/>`;
  if (clair) svg += fil(-0.5 * cote, 0.12, 0.72, w * 0.16, clair);
  for (let i = 0; i < n; i += 1) svg += fil(((i + 1) / (n + 1)) * 1.5 - 0.75, 0.05 + 0.08 * i, 0.94 - 0.1 * i, 1.7, e);
  return svg;
}

/** Contour extérieur épais, plus gras en bas à droite ; option : filet de lumière autour. */
export function contour(svg, { e = 2.1, c = ENCRE, filet, fe = 1.4, boite = [-80, -80, 800, 800] } = {}) {
  const id = nom("c"), [x, y, w, h] = boite;
  const etale = (src, s, res) => `<feGaussianBlur in="${src}" stdDeviation="${s}"/><feComponentTransfer result="${res}"><feFuncA type="linear" slope="16" intercept="-1.4"/></feComponentTransfer>`;
  return (
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}" color-interpolation-filters="sRGB">` +
    etale("SourceAlpha", e, "g") +
    `<feOffset in="g" dx="1.1" dy="1.7" result="t"/><feFlood flood-color="${c}"/><feComposite in2="t" operator="in" result="encre"/>` +
    (filet ? `${etale("t", fe, "l")}<feFlood flood-color="${filet}"/><feComposite in2="l" operator="in" result="lum"/>` : "") +
    `<feMerge>${filet ? '<feMergeNode in="lum"/>' : ""}<feMergeNode in="encre"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`
  );
}
/** Couleurs un peu éteintes (blessé). */
export const eteint = (svg, s = 0.62) => {
  const id = nom("s");
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="800" height="800" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${s}"/></filter><g filter="url(#${id})">${svg}</g>`;
};
export const degrade = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}>${stops.map(([a, c, o = 1]) => `<stop offset="${a}" stop-color="${c}" stop-opacity="${o}"/>`).join("")}</linearGradient>`;
export function lueur(x, y, r, c, o = 0.7) {
  const id = nom("l");
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
}

// ─── Mécanique discrète ─────────────────────────────────────────────────────────────────────────

/** Rouage : dents arrondies, bras courbes comme des tiges. */
export function rouage(x, y, r, { dents = 12, c = OR, o = OR_SOMBRE, bras = 5, w = 2, rot = 0, moyeu = IVOIRE, creux } = {}) {
  let p = "";
  for (let i = 0; i < dents; i += 1) {
    const a = (i * 360) / dents + rot, q = 360 / dents;
    [[-0.27, 0.84], [-0.17, 1], [0.17, 1], [0.27, 0.84]].forEach(([k, m], j) => {
      const [px, py] = polaire(x, y, r * m, a + q * k);
      p += `${i + j === 0 ? "M" : j === 0 ? `A${r1(r * 0.84)} ${r1(r * 0.84)} 0 0 1 ` : "L"}${r1(px)} ${r1(py)}`;
    });
  }
  let svg = `<path d="${p}Z" fill="${c}" stroke="${ENCRE}" stroke-width="${w}" stroke-linejoin="round"/>`;
  if (r > 9) {
    svg += rond(x, y, r * 0.62, creux ?? o, w * 0.7);
    for (let i = 0; i < bras; i += 1) {
      const a = (i * 360) / bras + rot;
      svg += trait([polaire(x, y, r * 0.15, a), polaire(x, y, r * 0.4, a + 14), polaire(x, y, r * 0.68, a + 6)], r * 0.17, c, "plein");
    }
    svg += rond(x, y, r * 0.22, c, w * 0.7);
  }
  return svg + rond(x, y, r * (r > 9 ? 0.1 : 0.3), moyeu);
}
/** Montre à gousset, sans chiffres. */
export const montre = (x, y, r, { c = OR, cadran = IVOIRE, rot = 0, h = 50 } = {}) =>
  g(
    cercle(0, -r * 1.42, r * 0.2, c, r * 0.13) + rond(0, -r * 1.1, r * 0.17, c, 1.6) + rond(0, 0, r, c, 2) + rond(0, 0, r * 0.78, cadran, 1.4) +
      Array.from({ length: 12 }, (_, i) => rond(...polaire(0, 0, r * 0.62, i * 30), r * (i % 3 ? 0.04 : 0.075), OR_SOMBRE)).join("") +
      trait([[0, 0], polaire(0, 0, r * 0.38, h)], r * 0.14, ENCRE, "plein") + trait([[0, 0], polaire(0, 0, r * 0.55, h - 130)], r * 0.1, ENCRE, "plein") + rond(0, 0, r * 0.1, c),
    x, y, rot,
  );
/** Broche : un petit rouage serti d'un cabochon. */
export const broche = (x, y, r, pierre = CORAIL, dents = 10) =>
  rouage(x, y, r, { dents, creux: OR_CLAIR, bras: 0 }) + rond(x, y, r * 0.5, pierre, 1.6) + ellipse(x - r * 0.15, y - r * 0.18, r * 0.16, r * 0.1, "#fff", 0, ENCRE, -30);
export const rivet = (x, y, r = 3) => rond(x, y, r, OR_CLAIR, 1.2);
/** Perles régulières sur une courbe : galon, collier, broderie. */
export function perles(s, pas, r, c = OR, w = 1.2) {
  const E = echantillon(s, false, 24);
  let reste = 0, svg = "";
  for (let i = 1; i < E.length; i += 1) {
    reste += Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]);
    if (reste >= pas) (svg += rond(E[i][0], E[i][1], r, c, w)), (reste = 0);
  }
  return svg;
}
/** Galon doré le long d'un bord d'étoffe. */
export const galon = (s, w = 8, c = OR) => `<path d="${d(s, false)}" fill="none" stroke="${ENCRE}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${d(s, false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
/** Étincelle à quatre branches. */
export const etoile = (x, y, r, c = IVOIRE, w = 0) => {
  const k = r * 0.16;
  return `<path d="M${r1(x)} ${r1(y - r)}Q${r1(x + k)} ${r1(y - k)} ${r1(x + r)} ${r1(y)}Q${r1(x + k)} ${r1(y + k)} ${r1(x)} ${r1(y + r)}Q${r1(x - k)} ${r1(y + k)} ${r1(x - r)} ${r1(y)}Q${r1(x - k)} ${r1(y - k)} ${r1(x)} ${r1(y - r)}Z" fill="${c}"${w ? ` stroke="${ENCRE}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
};
export const goutte = (x, y, r, c = "#9ED9F5", rot = 0, w = 1.8) =>
  g(`<path d="${d(`0,${-r * 1.7}! ${r * 0.75},${-r * 0.1} ${r * 0.62},${r * 0.75} 0,${r} ${-r * 0.62},${r * 0.75} ${-r * 0.75},${-r * 0.1}`)}" fill="${c}" stroke="${ENCRE}" stroke-width="${w}"/>` + ellipse(-r * 0.25, r * 0.25, r * 0.16, r * 0.32, "#fff", 0, ENCRE, 20), x, y, rot);

// ─── Fleurs ─────────────────────────────────────────────────────────────────────────────────────

const PETALES = {
  rond: (r) => `0,0! ${-r * 0.36},${-r * 0.55} ${-r * 0.2},${-r * 0.95} ${r * 0.2},${-r * 0.95} ${r * 0.36},${-r * 0.55}`,
  pointu: (r) => `0,0! ${-r * 0.27},${-r * 0.45} 0,${-r}! ${r * 0.27},${-r * 0.45}`,
  coeur: (r) => `0,0! ${-r * 0.42},${-r * 0.6} ${-r * 0.24},${-r * 0.98} 0,${-r * 0.82}! ${r * 0.24},${-r * 0.98} ${r * 0.42},${-r * 0.6}`,
  fin: (r) => `0,0! ${-r * 0.11},${-r * 0.55} 0,${-r}! ${r * 0.11},${-r * 0.55}`,
};
/** Fleur régulière vue de face ; dessous : rang de pétales décalé. */
export function fleur(x, y, r, { n = 5, p = "rond", c = CORAIL, o, coeur = OR, rc = 0.24, rot = 0, dessous, w = 1.6 } = {}) {
  const rang = (k, col, dec, ombre) =>
    Array.from({ length: n }, (_, i) => {
      const f = PETALES[p](r * k);
      return `<g transform="rotate(${r1((i * 360) / n + dec)})"><path d="${d(f)}" fill="${col}" stroke="${ENCRE}" stroke-width="${w}" stroke-linejoin="round"/>${ombre ? trait([[0, -r * k * 0.2], [0, -r * k * 0.72]], r * 0.12, ombre) : ""}</g>`;
    }).join("");
  return g((dessous ? rang(1.02, dessous, 180 / n) : "") + rang(1, c, 0, o) + rond(0, 0, r * rc, coeur, w), x, y, rot);
}
/** Rose vue de trois quarts : pétales enroulés. */
export const rose = (x, y, r, c = CORAIL, o = "#C9535A", clair = "#FFB7A4", rot = 0) =>
  g(
    [0, 72, 144, 216, 288].map((a) => pivot(masse(`0,${-r * 0.2} ${-r * 0.62},${-r * 0.55} ${-r * 0.3},${-r * 1.02} ${r * 0.34},${-r * 1.0} ${r * 0.62},${-r * 0.5}`, c, "", 1.7), a, 0, 0)).join("") +
      rond(0, 0, r * 0.62, o, 1.6) + masse(`${-r * 0.55},${-r * 0.05} ${-r * 0.2},${-r * 0.5} ${r * 0.38},${-r * 0.36} ${r * 0.5},${r * 0.12} ${r * 0.1},${r * 0.1} ${-r * 0.2},${r * 0.2}`, clair, "", 1.5) +
      trait([...spirale(0, r * 0.02, r * 0.34, r * 0.05, 200, 640)], r * 0.12, ENCRE),
    x, y, rot,
  );
/** Feuille nervurée. */
export const feuille = (x, y, l, rot = 0, c = "#7DBE8B", o = "#4F9A7C", w = 1.6) =>
  g(masse(`0,0! ${-l * 0.24},${-l * 0.42} 0,${-l}! ${l * 0.26},${-l * 0.45}`, c, aplat(`0,0! 0,${-l}! ${l * 0.3},${-l * 0.45}`, o), w) + trait([[0, 0], [0, -l * 0.9]], 1.6, ENCRE), x, y, rot);
/** Tige en coup de fouet garnie de feuilles. */
export function tige(s, { w = 4, c = "#4F9A7C", feuilles = 4, l = 20, cf = "#7DBE8B", of = "#4F9A7C" } = {}) {
  const r = ruban(s, w, "queue"), n = r.points.length;
  let svg = `<path d="${r.d}" fill="${c}" stroke="${ENCRE}" stroke-width="1.4"/>`;
  for (let i = 1; i <= feuilles; i += 1) {
    const k = Math.floor((i / (feuilles + 1)) * n), [x, y] = r.points[k], q = r.points[Math.min(n - 1, k + 2)];
    const a = (Math.atan2(q[1] - y, q[0] - x) * 180) / Math.PI + 90;
    svg += feuille(x, y, l * (1.15 - (0.5 * i) / feuilles), a + (i % 2 ? 48 : -48), cf, of, 1.4);
  }
  return svg;
}

// ─── L'auréole-rosace, derrière chaque portrait ─────────────────────────────────────────────────

/**
 * champ : couleur autour ; disque : derrière la tête ; anneau : bande ; motif(i) : dessin tourné vers l'extérieur, posé sur la bande ;
 * bord : "dents" | "festons" | "rayons" | "ecailles".
 */
export function rosace({ champ, champ2, disque, disque2, anneau, motif, n = 12, rouages = 3, bord = "festons", cx = 256, cy = 226, R = 206, r = 150, trame = 24, elite, feston, angle = 0, tr = 21 }) {
  const id = nom("r");
  let s = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${disque2 ?? "#FFFDF4"}"/><stop offset=".62" stop-color="${elite ? "#FFF3C4" : disque}"/><stop offset="1" stop-color="${elite ? "#FFD97A" : disque}"/></radialGradient>`;
  s += `<rect x="-10" y="-10" width="532" height="532" fill="${champ}"/>`;
  // Longues lianes ton sur ton, de part et d'autre.
  for (const k of [1, -1])
    s += g(
      traits(["-250,300 -190,150 -232,20 -170,-120 -60,-196", "-262,230 -214,100 -250,-30 -205,-160"], 9, champ2, "queue") +
        [[-222, 60, 30], [-205, 160, 26], [-236, -60, 26], [-160, -190, 22]].map(([x, y, l], i) => aplat(ruban([[x, y], [x + 14, y - l * 0.6], [x + 4, y - l * 1.4]], l * 0.55, "fuseau").d, champ2) + (i % 2 ? rond(x - 14, y - 12, 6, champ2) : "")).join(""),
      cx, cy + 20, 0, k, 1,
    );
  // Élite : grands rayons d'or qui débordent de l'auréole.
  if (elite) s += Array.from({ length: 32 }, (_, i) => `<g transform="translate(${cx} ${cy}) rotate(${i * 11.25 + 5.6})">${masse(`-13,${-R}! 0,${-R - (i % 2 ? 44 : 78)}! 13,${-R}!`, i % 2 ? OR_CLAIR : OR, "", 2)}</g>`).join("");
  // Bord extérieur.
  if (bord === "dents") s += rouage(cx, cy, R + 17, { dents: 36, c: OR, w: 2.4, bras: 0 });
  if (bord === "festons") s += Array.from({ length: 28 }, (_, i) => rond(...polaire(cx, cy, R + 1, (i * 360) / 28), 17, feston ?? OR, 2.2)).join("");
  if (bord === "rayons") s += Array.from({ length: 36 }, (_, i) => `<g transform="translate(${cx} ${cy}) rotate(${i * 10})">${masse(`-11,${-R + 6}! 0,${-R - (i % 2 ? 16 : 34)}! 11,${-R + 6}!`, i % 2 ? feston ?? OR_CLAIR : OR, "", 2)}</g>`).join("");
  if (bord === "ecailles") s += Array.from({ length: 24 }, (_, i) => `<g transform="translate(${cx} ${cy}) rotate(${i * 15})">${masse(`-27,${-R + 8} -18,${-R - 12} 0,${-R - 22} 18,${-R - 12} 27,${-R + 8}`, i % 2 ? feston ?? OR_CLAIR : OR, "", 2)}</g>`).join("");
  s += rond(cx, cy, R, OR, 2.6) + rond(cx, cy, R - 7, anneau, 2) + rond(cx, cy, r + 7, OR, 2);
  // Motifs et rouages sur la bande.
  const m = (R - 7 + r + 7) / 2;
  for (let i = 0; i < n; i += 1) {
    const a = (i * 360) / n + angle, roue = rouages && i % rouages === rouages - 1;
    s += `<g transform="translate(${cx} ${cy}) rotate(${r1(a)}) translate(0 ${-m})">${roue ? rouage(0, 0, tr, { dents: 12, rot: a }) : motif(i)}</g>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})" stroke="${ENCRE}" stroke-width="2.4"/>`;
  // Trame du disque : pétales de lumière très pâles.
  for (let i = 0; i < trame; i += 1) s += `<g transform="translate(${cx} ${cy}) rotate(${(i * 360) / trame})" opacity="${elite ? 0.75 : 0.5}">${aplat(`0,-40! ${-r * 0.1},${-r * 0.8} 0,${-r + 5}! ${r * 0.1},${-r * 0.8}`, i % 2 ? "#fff" : elite ? "#FFE8A6" : disque)}</g>`;
  return s + cercle(cx, cy, r - 7, elite ? OR : anneau, 1.6);
}
/** Lumière d'élite : grande gloire dorée, posée devant la rosace. */
export const gloire = (cx = 256, cy = 226, r = 150) =>
  Array.from({ length: 24 }, (_, i) => `<g transform="translate(${cx} ${cy}) rotate(${i * 15 + 7.5})">${aplat(`-4,${-r + 34}! 0,${-r - (i % 2 ? 30 : 52)}! 4,${-r + 34}!`, i % 2 ? OR_CLAIR : "#FFF8DC", 0.95)}</g>`).join("");
