// Visages de porcelaine, chevelures laquées, mains articulées, écrin de velours et d'émail guilloché.
import { aplat, bille, cercle, clair, clip, coeur, courbe, eclat, ellipse, f1, filet, flou, fuseau, g, halo, lin, lustre, mix, perles, piece, polaire, portee, rad, rouage, roue, serie, sombre, trait, vis, volute } from "./style.mjs";

export const TEINTS = {
  clair: { b: "#fbe3d6", h: "#fffaf4", o: "#dba6a6", j: "#f2837f", l: "#d9655f", c: "#6b3340" },
  hale: { b: "#f0c19a", h: "#ffeedb", o: "#c07f6c", j: "#ee7a5a", l: "#cf5a48", c: "#5f2c30" },
  mat: { b: "#e9bf9d", h: "#fdeedd", o: "#b57e70", j: "#dc7f63", l: "#bb6456", c: "#57303a" },
  brun: { b: "#bd7d55", h: "#f0bd92", o: "#7b4440", j: "#d9623f", l: "#9c3f38", c: "#3b1c2a" },
  noir: { b: "#84503b", h: "#d39a78", o: "#472843", j: "#b9502f", l: "#8f3a36", c: "#26121f" },
};

/** Peau vernie : un tracé rempli de porcelaine. */
export const peau = (d, t, r = 6, o = {}) => `<path d="${d}" fill="${rad([[0, t.h], [0.45, t.b], [0.85, mix(t.b, t.o, 0.45)], [1, t.o]], 0.42, 0.38, 0.72, 0.36, 0.28)}" filter="${lustre(r, { ombre: t.o, o: 0.75, h: 0.35, sp: 0.55, reflet: "#e9e2ff", ...o })}"/>`;

/** Œil de verre. sens = -1 (à gauche de l'image) ou 1. */
export const oeil = (x, y, { s = 1, sens = 1, iris = "#4f9a63", ouvert = 1, regard = [0, 0], cils = 0, t = TEINTS.clair, penche = 0, lueur = 0 } = {}) => {
  const h = 15.5 * ouvert, b = 10.5 * (0.6 + 0.4 * ouvert), o = 5 * (1 - ouvert);
  const forme = `M-21 ${f1(2 + o)}C-14 ${f1(-h * 0.92 + o)} 6 ${f1(-h * 1.22 + o)} 20 ${f1(-1 + o)}C15 ${f1(b + 1)} -10 ${f1(b + 3)} -21 ${f1(2 + o)}Z`;
  const [rx, ry] = [regard[0] * 6 * sens, regard[1] * 5 - 0.5], R = 12.6;
  const fond = lueur ? "#ffffff" : "#fffdfb";
  const contenu = `<path d="${forme}" fill="${fond}"/><g clip-path="${clip(`<path d="${forme}"/>`)}">` +
    `<circle cx="${f1(rx)}" cy="${f1(ry)}" r="${R + 0.8}" fill="${sombre(iris, 0.62)}"/><circle cx="${f1(rx)}" cy="${f1(ry)}" r="${R - 0.6}" fill="${rad([[0, sombre(iris, 0.4)], [0.5, iris], [0.86, clair(iris, 0.42)], [1, sombre(iris, 0.3)]], 0.5, 0.5, 0.5)}"/>` +
    serie(16, (i) => { const [a, c] = [polaire(rx, ry, 6.5, i * 22.5), polaire(rx, ry, 11, i * 22.5 + 4)]; return trait(`M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`, i % 2 ? "#fff6d0" : sombre(iris, 0.3), 1, 0.5); }) +
    (lueur ? halo(rx, ry, 16, "#ffffff", 0.95) : `<circle cx="${f1(rx)}" cy="${f1(ry)}" r="5.6" fill="#1d0f24"/>`) +
    `<path d="M${f1(rx - 8)} ${f1(ry + 7)}A11 11 0 0 0 ${f1(rx + 8)} ${f1(ry + 7)}Q${f1(rx)} ${f1(ry + 9)} ${f1(rx - 8)} ${f1(ry + 7)}Z" fill="#fff" opacity=".55"/>` +
    `<path d="M-24 ${f1(-h - 8 + o)}H24V${f1(-3 + o)}C8 ${f1(-h * 0.72 + o)} -12 ${f1(-h * 0.5 + o)} -22 ${f1(6 + o)}Z" fill="${t.c}" opacity=".3"/></g>` +
    `<circle cx="${f1(rx - 4.6 * sens)}" cy="${f1(ry - 5)}" r="${ouvert > 0.6 ? 3.9 : 2.4}" fill="#fff"/><circle cx="${f1(rx + 4.5 * sens)}" cy="${f1(ry + 4)}" r="1.7" fill="#fff" opacity=".9"/>` +
    // paupière peinte
    `<path d="M-23 ${f1(3.5 + o)}C-15 ${f1(-h * 1.02 + o)} 6 ${f1(-h * 1.34 + o)} 23 ${f1(-3 + o)}C24 ${f1(-2 + o)} 21 ${f1(0 + o)} 20 ${f1(0 + o)}C6 ${f1(-h * 1.08 + o)} -13 ${f1(-h * 0.8 + o)} -21 ${f1(3.5 + o)}Z" fill="${t.c}"/>` +
    (cils ? trait(`M18 ${f1(-3 + o)}Q24 ${f1(-6 + o)} 27 ${f1(-10 + o)}M13 ${f1(-7.5 * ouvert + o)}Q19 ${f1(-11 * ouvert + o)} 21 ${f1(-15 * ouvert + o)}${cils > 1 ? `M7 ${f1(-10.6 * ouvert + o)}Q11 ${f1(-15 * ouvert + o)} 12 ${f1(-19 * ouvert + o)}` : ""}`, t.c, 2.1) : "") +
    trait(`M-16 ${f1(-h * 0.95 - 4 + o)}C-6 ${f1(-h * 1.3 - 5 + o)} 8 ${f1(-h * 1.3 - 5 + o)} 19 ${f1(-h * 0.6 - 4 + o)}`, t.o, 1.7, 0.85) +
    trait(`M-14 ${f1(b + 2.6)}Q2 ${f1(b + 6)} 15 ${f1(b - 0.6)}`, t.o, 1.4, 0.7);
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${penche * sens}) scale(${f1(s * 100) / 100 * sens} ${s})">${contenu}</g>`;
};

/** Oreille mécanique : un petit disque ajouré, rouage et pivot. */
export const ouie = (x, y, r = 15, m = "laiton") => piece(cercle(x, y, r) + cercle(x, y, r * 0.66), m, 2) + aplat(cercle(x, y, r * 0.68), "#4a2440") + rouage(x, y, r * 0.66, { dents: 9, bras: 0, m: "cuivre" }) + vis(x, y, r * 0.26);

/**
 * Tête de porcelaine centrée en 0;0 (menton vers y = 100, crâne vers y = -104).
 * tour : profil vers la droite (+) ou la gauche (−). bouche : [largeur, sourire, ouverture].
 */
export const visage = ({ t = TEINTS.clair, tour = 0, large = 1, machoire = 0.3, menton = 0, iris = "#4f9a63", oy = 4, ecart = 37, os = 1, ouvert = [1, 1], regard = [0, 0], cils = 0, penche = 0,
  sourcil = "#6a3d2a", sw = 5, sa = 0, sy = -31, bouche = [22, 0.5, 0], rides = 0, rousseur = 0, joue = 1, nez = 1, lueur = 0, blesse = false, elite = false, oreilles = true, mo = "laiton", accent = "#5FAEEA", peinture = "", barbe = "", mlevre = 1 } = {}) => {
  const L = (k) => k * large * (1 - 0.07 * tour), R = (k) => k * large * (1 + 0.07 * tour), j = machoire, dx = tour * 13;
  const cote = [[44, -94], [70, -56], [74, -8], [68 + 4 * j, 34], [47 + 11 * j, 72 + 3 * j], [19 + 9 * j, 97 + menton]];
  const d = courbe([[0, -105], ...cote.map(([x, y]) => [R(x), y]), [dx * 0.5, 101 + menton], ...cote.slice().reverse().map(([x, y]) => [-L(x), y])], true);
  const c = clip(`<path d="${d}"/>`);
  if (blesse) ouvert = [ouvert[0], 0.42];
  const [bl, bs, bo] = blesse ? [bouche[0] * 0.8, -0.12, 0] : elite ? [bouche[0], bouche[1] + 0.12, bouche[2]] : bouche;
  const by = 60 + menton * 0.5, bx = dx * 1.05, sm = bs * 11;
  const yeux = [-1, 1].map((q) => { const k = 1 - 0.1 * Math.max(0, tour * q); return oeil(dx + q * ecart * k, oy, { s: os * k, sens: q, iris, ouvert: ouvert[q < 0 ? 0 : 1], regard: [regard[0] * q, regard[1]], cils, t, penche, lueur }); }).join("");
  const sourcils = [-1, 1].map((q) => { const e = blesse && q > 0 ? 4 : 0, a = blesse ? sa * 0.4 - 5 : sa; return g(aplat(`M-20 ${f1(3 + a * 0.35)}C-10 ${f1(-5 - sw * 0.3)} 6 ${f1(-9 - sw * 0.4)} 23 ${f1(1 - a * 0.35)}C10 ${f1(-6 + sw * 0.45)} -6 ${f1(-2 + sw * 0.6)} -19 ${f1(3 + sw + a * 0.35)}Q-23 ${f1(6 + a * 0.35)} -20 ${f1(3 + a * 0.35)}Z`, sourcil), { x: dx + q * ecart, y: oy + sy + e, s: q, sy: 1 }); }).join("");
  const levre = bo > 0
    ? `<path d="M${-bl} ${-sm * 0.7}Q0 ${f1(sm * 0.45 - 1)} ${bl} ${-sm * 0.7}Q${f1(bl * 0.6)} ${f1(bo * 15 + sm)} 0 ${f1(bo * 16 + sm)}Q${f1(-bl * 0.6)} ${f1(bo * 15 + sm)} ${-bl} ${-sm * 0.7}Z" fill="#7c2c3a"/><path d="M${f1(-bl * 0.78)} ${f1(-sm * 0.35 + 1)}Q0 ${f1(sm * 0.45)} ${f1(bl * 0.78)} ${f1(-sm * 0.35 + 1)}Q${f1(bl * 0.5)} ${f1(sm * 0.45 + 6 * bo + 2)} 0 ${f1(sm * 0.45 + 6 * bo + 3)}Q${f1(-bl * 0.5)} ${f1(sm * 0.45 + 6 * bo + 2)} ${f1(-bl * 0.78)} ${f1(-sm * 0.35 + 1)}Z" fill="#fffaf2"/>` + trait(`M${-bl} ${-sm * 0.7}Q0 ${f1(sm * 0.45 - 1)} ${bl} ${-sm * 0.7}`, t.l, 2.6)
    : `<path d="M${-bl} ${f1(-sm * 0.7)}Q${f1(-bl * 0.45)} ${f1(-6 * mlevre - 1)} ${f1(-bl * 0.14)} ${f1(-6.5 * mlevre)}Q0 ${f1(-4 * mlevre)} ${f1(bl * 0.14)} ${f1(-6.5 * mlevre)}Q${f1(bl * 0.45)} ${f1(-6 * mlevre - 1)} ${bl} ${f1(-sm * 0.7)}Q0 ${f1(sm + 1)} ${-bl} ${f1(-sm * 0.7)}Z" fill="${sombre(t.l, 0.12)}"/><path d="M${f1(-bl * 0.92)} ${f1(-sm * 0.6)}Q0 ${f1(sm + 0.5)} ${f1(bl * 0.92)} ${f1(-sm * 0.6)}C${f1(bl * 0.62)} ${f1(sm * 0.7 + 9 * mlevre)} ${f1(-bl * 0.62)} ${f1(sm * 0.7 + 9 * mlevre)} ${f1(-bl * 0.92)} ${f1(-sm * 0.6)}Z" fill="${clair(t.l, 0.14)}"/>` +
      trait(`M${-bl - 1.5} ${f1(-sm * 0.75 - 0.5)}Q0 ${f1(sm + 1)} ${bl + 1.5} ${f1(-sm * 0.75 - 0.5)}`, t.c, 1.9, 0.9) + `<ellipse cx="-4" cy="${f1(sm * 0.6 + 4 * mlevre)}" rx="6" ry="1.6" fill="#fff" opacity=".75"/>`;
  return (oreilles ? ouie(-L(76), 14, 15, mo) + ouie(R(76), 14, 15, mo) : "") + peau(d, t, 9) +
    `<g clip-path="${c}"><g filter="${flou(9)}"><ellipse cx="${f1(-L(47) + dx * 0.6)}" cy="38" rx="21" ry="15" fill="${t.j}" opacity="${0.55 * joue}"/><ellipse cx="${f1(R(47) + dx * 0.6)}" cy="38" rx="21" ry="15" fill="${t.j}" opacity="${0.55 * joue}"/><ellipse cx="${f1(dx)}" cy="-78" rx="70" ry="26" fill="${t.o}" opacity=".45"/></g>` +
    // vernis : deux reflets francs
    `<path d="M${f1(-L(63))} -6C${f1(-L(66))} 22 ${f1(-L(60))} 40 ${f1(-L(50))} 56C${f1(-L(56))} 38 ${f1(-L(58))} 18 ${f1(-L(57))} -4Z" fill="#fff" opacity=".6"/>` +
    (rousseur ? serie(14, (i) => `<circle cx="${f1(dx + (i % 2 ? 1 : -1) * (24 + ((i * 7) % 26)))}" cy="${f1(30 + ((i * 11) % 15))}" r="1.7" fill="#c8704a" opacity=".6"/>`) : "") + peinture + `</g>` +
    (rides ? trait(`M${f1(dx - 62)} 24Q${f1(dx - 52)} 31 ${f1(dx - 42)} 30M${f1(dx + 62)} 24Q${f1(dx + 52)} 31 ${f1(dx + 42)} 30M${f1(dx - 31)} 44Q${f1(dx - 38)} 54 ${f1(dx - 35)} 64M${f1(dx + 31)} 44Q${f1(dx + 38)} 54 ${f1(dx + 35)} 64`, t.o, 2, 0.85) : "") +
    // nez : une ombre d'un côté, un éclat au bout
    barbe +
    `<path d="M${f1(dx * 0.7 + 4)} -6C${f1(dx * 1.3 + 6)} 14 ${f1(dx * 1.5 + 13 * nez)} 28 ${f1(dx * 1.4 + 10 * nez)} 35Q${f1(dx * 1.3 + 2)} 41 ${f1(dx * 1.3 - 6 * nez)} 36Q${f1(dx * 1.3 + 3)} 35 ${f1(dx * 1.3 + 4)} 27Z" fill="${t.o}" opacity=".7"/>` + trait(`M${f1(dx * 1.35 - 9 * nez)} 34Q${f1(dx * 1.35 - 5)} 39 ${f1(dx * 1.35)} 38.5Q${f1(dx * 1.35 + 6)} 39 ${f1(dx * 1.35 + 9 * nez)} 34`, mix(t.o, t.c, 0.35), 1.9, 0.75) + `<ellipse cx="${f1(dx * 1.3 - 2)}" cy="27" rx="${4 * nez}" ry="3.2" fill="#fff" opacity=".7"/><path d="M${f1(dx * 0.6 - 3)} -4Q${f1(dx * 0.9 - 5)} 10 ${f1(dx * 1.1 - 4)} 20Q${f1(dx - 1)} 8 ${f1(dx * 0.6 + 1)} -4Z" fill="#fff" opacity=".45"/>` +
    yeux + sourcils + g(levre, { x: bx, y: by }) +
    (elite ? g(volute(0, 0, 0.45, -20, "#e0a03c", 3), { x: dx + R(50), y: 22 }) + g(volute(0, 0, 0.45, -20, "#e0a03c", 3), { x: dx - L(50), y: 22, s: -1, sy: 1 }) : "") +
    (blesse ? blessure(dx, t) : "");
};

/** Fêlures de porcelaine, pastille de laiton vissée. */
const blessure = (dx, t) => {
  const f = "M-72 6L-58 14L-55 27L-44 33L-42 45M-55 27L-64 38M-44 33L-34 30";
  return trait(f, "#ffffff", 3.6, 0.8, 'transform="translate(1 1.4)"') + trait(f, t.c, 1.9, 0.85) + g(piece("M-15 -9Q0 -13 15 -9V9Q0 13 -15 9Z", "laiton", 2) + vis(-9, 0, 3) + vis(9, 0, 3, 70), { x: dx + 47, y: 47, r: -18 });
};
/** Barbe laquée : épouse la mâchoire, moustache, passage pour la bouche. l = longueur sous le menton. */
export const barbeCourte = (c, { l = 8, j = 0.5, tour = 0, haut = 24, bouche = 23, by = 62 } = {}) => {
  const dx = tour * 13, e = 69 + 4 * j;
  const d = courbe([[-e - 2, haut - 14], [-e - 2, 36], [-51 - 11 * j, 76], [-24 - 8 * j, 99 + l], [dx * 0.4, 104 + l], [24 + 8 * j, 99 + l], [51 + 11 * j, 76], [e + 2, 36], [e + 2, haut - 14], [e - 9, haut + 16], [dx + 36, 47], [dx + 17, 43], [dx, 46], [dx - 17, 43], [dx - 36, 47], [-e + 9, haut + 16]], true) + ellipse(dx, by + 0.5, bouche, 7.6);
  return piece(d, c, 4, { sp: 0.6 }) + serie(13, (i) => { const x = -60 + i * 10, y = 100 + l - (x * x) / 95; return trait(`M${f1(dx * 0.6 + x * 0.86)} ${f1(y - 25 + Math.abs(x) * 0.05)}Q${f1(x * 0.96)} ${f1(y - 12)} ${f1(x * 0.94)} ${f1(y - 5)}`, i % 2 ? clair(c, 0.35) : sombre(c, 0.4), 1.7, 0.6); }) + trait(`M${dx - 26} 50Q${dx - 10} 46 ${dx - 2} 51M${dx + 26} 50Q${dx + 10} 46 ${dx + 2} 51`, clair(c, 0.35), 1.7, 0.7);
};
/** Bandage noué autour du front (repère de la tête). */
export const bandage = (y = -58, w = 80, a = -5) => g(
  piece(`M${w - 6} -6Q${w + 22} -4 ${w + 30} 18Q${w + 18} 12 ${w + 8} 14Q${w + 14} 24 ${w + 6} 36Q${w - 4} 18 ${w - 8} 8Z`, "#e9dfe2", 2) +
  piece(`M${-w} 2Q0 -28 ${w} 0L${w + 1} 20Q0 -6 ${-w - 1} 22Z`, "#fbf4ee", 3, { ombre: "#a88aa8" }) + trait(`M${-w + 4} 12Q0 -18 ${w - 4} 9M${-w * 0.4} -13L${-w * 0.2} 8M${w * 0.25} -14L${w * 0.45} 5`, "#cbb6c6", 1.8, 0.8) + vis(w - 3, 9, 6), { y, r: a });

// ------------------------------------------------------------------ chevelure
/** Mèche laquée : fuseau lustré, rainure, éclat de vernis en amande. */
export const meche = (pts, w, c, r = 3) => {
  const dec = (k, e) => pts.map(([x, y], i) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = w[Math.min(i, w.length - 1)] * k; return [x + ((b[1] - a[1]) / l) * o * e, y - ((b[0] - a[0]) / l) * o * e]; });
  const e = pts[pts.length - 1][0] + pts[pts.length - 1][1] < pts[0][0] + pts[0][1] ? 1 : -1, m = Math.max(...w);
  return piece(fuseau(pts, w), c, r, { sp: 0.9, h: 0.35, o: 0.62 }) + (m > 5 ? trait(courbe(dec(0.45, e)), sombre(c, 0.45), 1.3, 0.4) + aplat(fuseau(dec(0.32, -e).slice(0, -1), [0.3, m * 0.13, 0.3], 8), clair(c, 0.7), 0.6) : "");
};
export const meches = (l, c, r = 3) => l.map(([pts, w, cc]) => meche(pts, w, cc ?? c, r)).join("");
/** Tresse : maillons de laque le long d'une courbe. */
export const tresse = (pts, w, c, bague = "laiton") => pts.map(([x, y], i) => { const n = pts[Math.min(pts.length - 1, i + 1)], p = pts[Math.max(0, i - 1)], a = (Math.atan2(n[1] - p[1], n[0] - p[0]) * 180) / Math.PI - 90, k = w * (1 - (0.35 * i) / pts.length); return g(piece(`M0 ${f1(-k * 0.7)}C${f1(k * 1.3)} ${f1(-k * 0.9)} ${f1(k * 1.1)} ${f1(k * 0.6)} 0 ${f1(k * 1.05)}C${f1(-k * 1.1)} ${f1(k * 0.6)} ${f1(-k * 1.3)} ${f1(-k * 0.9)} 0 ${f1(-k * 0.7)}Z`, i % 2 ? c : clair(c, 0.08), 2.4) + trait(`M${f1(-k * 0.6)} ${f1(-k * 0.3)}Q${f1(-k * 0.3)} ${f1(k * 0.3)} 0 ${f1(k * 0.8)}M${f1(k * 0.6)} ${f1(-k * 0.3)}Q${f1(k * 0.3)} ${f1(k * 0.3)} 0 ${f1(k * 0.8)}`, sombre(c, 0.5), 1.3, 0.6), { x, y, r: f1(a) }); }).join("") + (bague ? piece(cercle(...pts[pts.length - 1], w * 0.62), bague, 2) : "");

// ------------------------------------------------------------------ mains
const doigt = (x, y, l, w, r, t, m) => g(peau(`M${-w} 0C${-w} ${-l * 0.5} ${f1(-w * 0.8)} ${-l} 0 ${-l}C${f1(w * 0.8)} ${-l} ${w} ${f1(-l * 0.5)} ${w} 0Z`, t, 1.8) + (m ? piece(boite2(-w * 1.02, -l * 0.5, w * 2.04, 3.4), m, 0.8) : ""), { x, y, r });
const boite2 = (x, y, w, h) => `M${f1(x)} ${f1(y)}h${f1(w)}v${h}h${f1(-w)}Z`;
/** Poing refermé sur une hampe verticale qui passe en 0;0. sens : côté du pouce. */
export const poing = (x, y, { t = TEINTS.clair, s = 1, r = 0, sens = 1, m = "laiton", gant = null } = {}) => {
  const p = (d, q) => (gant ? piece(d, gant, q) : peau(d, t, q));
  return g(p("M-20 -20Q-26 0 -18 22Q0 30 14 22Q20 0 12 -22Q-4 -28 -20 -20Z", 4) +
    [-15, -4.5, 6, 16].map((k, i) => trait(`M-12 ${k + 1}H${16 - i}`, gant ? sombre("#c98a36", 0.4) : t.o, 12.6, 0.55) + p(`M-14 ${k - 6}H${15 - i}Q${23 - i} ${k - 6} ${23 - i} ${k}Q${23 - i} ${k + 6} ${15 - i} ${k + 6}H-14Q-20 ${k} -14 ${k - 6}Z`, 2) + bille(-9, k, 2.2, m)).join("") +
    p("M-18 -14C-16 -28 0 -31 13 -26Q21 -22 15 -16Q2 -18 -8 -8Q-18 -4 -18 -14Z", 2.4), { x, y, r, s: s * sens, sy: s });
};
/** Main ouverte, paume vers nous, doigts en haut. */
export const main = (x, y, { t = TEINTS.clair, s = 1, r = 0, sens = 1, m = "laiton", gant = null } = {}) => {
  const tt = gant ? null : t, D = (a, b, c, d, e) => (gant ? g(piece(`M${-d} 0C${-d} ${-c * 0.5} ${f1(-d * 0.8)} ${-c} 0 ${-c}C${f1(d * 0.8)} ${-c} ${d} ${f1(-c * 0.5)} ${d} 0Z`, gant, 1.8) + bille(0, -c * 0.45, 2.4, m), { x: a, y: b, r: e }) : doigt(a, b, c, d, e, tt, m));
  const paume = "M-19 -8Q-22 18 -12 27Q0 33 12 27Q21 14 19 -10Q0 -18 -19 -8Z";
  return g(D(-14, -8, 33, 5.6, -13) + D(-5, -11, 40, 5.8, -4) + D(5, -11, 38, 5.8, 5) + D(14, -8, 30, 5.2, 14) + D(17, 14, 30, 6, 52) + (gant ? piece(paume, gant, 4) : peau(paume, t, 4)) + trait("M-11 3Q0 10 12 0", gant ? "#7c3426" : t.o, 1.6, 0.7), { x, y, r, s: s * sens, sy: s });
};
/** Main fine tendue de profil, index levé ou objet posé : paume en coupe vers le haut. */
export const coupe = (x, y, { t = TEINTS.clair, s = 1, r = 0, sens = 1, m = "laiton", gant = null } = {}) => {
  const p = (d, q) => (gant ? piece(d, gant, q) : peau(d, t, q));
  return g(p("M-30 -6C-20 10 14 12 34 -10Q40 -17 34 -20C22 -14 6 -6 -8 -8Q-26 -14 -30 -6Z", 2.4) + p("M-34 2C-24 22 10 26 30 6Q38 -2 31 -5C18 0 4 6 -10 2Q-30 -8 -34 2Z", 3) + p("M-20 -4Q-30 -22 -22 -27Q-15 -27 -12 -8Z", 2) + bille(-33, 8, 6, m), { x, y, r, s: s * sens, sy: s });
};

// ------------------------------------------------------------------ écrin (fond des portraits)
/** Émail guilloché : motif gravé, propre au personnage. */
const MOTIFS = {
  soleil: () => serie(48, (i) => i % 2 ? "" : aplat(`M256 256L${polaire(256, 256, 210, i * 7.5).map(f1).join(" ")}L${polaire(256, 256, 210, i * 7.5 + 7.5).map(f1).join(" ")}Z`, "#fff", 0.15)),
  tourbillon: () => serie(36, (i) => { const a = i * 10, p = (r, b) => polaire(256, 256, r, b).map(f1).join(" "); return i % 2 ? "" : aplat(`M256 256Q${p(110, a + 34)} ${p(210, a + 10)}L${p(210, a + 20)}Q${p(110, a + 44)} 256 256Z`, "#fff", 0.17); }),
  vagues: () => serie(9, (i) => { const r = 34 + i * 20; return trait(courbe(Array.from({ length: 48 }, (_, k) => polaire(256, 256, r + (k % 2 ? 6 : -6), k * 7.5)), true), "#fff", 3.4, 0.2); }),
  ecailles: () => serie(9, (j) => serie(12, (i) => { const x = 46 + i * 40 + (j % 2) * 20, y = 60 + j * 46; return trait(`M${x - 20} ${y}A20 26 0 0 0 ${x + 20} ${y}M${x - 12} ${y}A12 16 0 0 0 ${x + 12} ${y}`, "#fff", 2.4, 0.2); })),
  losanges: () => serie(22, (i) => trait(`M${-140 + i * 36} 40L${260 + i * 36} 480M${-140 + i * 36} 480L${260 + i * 36} 40`, "#fff", 2.4, 0.16)),
  rosace: () => serie(24, (i) => `<ellipse cx="256" cy="156" rx="34" ry="100" fill="none" stroke="#fff" stroke-width="2.4" opacity=".2" transform="rotate(${i * 15} 256 256)"/>`),
};
/** Velours, roue de laiton, médaillon d'émail. elite : rayons d'or. */
export const ecrin = (accent, motif = "soleil", { elite = false, velours = sombre(accent, 0.55), clairiere = 0.3 } = {}) => ({
  id: "fond",
  svg: `<rect width="512" height="512" fill="${rad([[0, clair(velours, 0.18)], [0.62, velours], [1, sombre(velours, 0.45)]], 0.45, 0.4, 0.75)}"/>` +
    serie(16, (i) => { const [x, y] = polaire(256, 256, 238, i * 22.5 + 11); return trait(`M${polaire(256, 256, 205, i * 22.5).map(f1).join(" ")}L${polaire(256, 256, 300, i * 22.5).map(f1).join(" ")}`, sombre(velours, 0.5), 7, 0.4) + bille(x, y, 5, "laiton"); }) +
    piece(roue(256, 256, 214, elite ? 24 : 36, 0, elite ? 17 : 10) + cercle(256, 256, 189), "laiton", 4) +
    `<circle cx="256" cy="256" r="190" fill="${rad([[0, clair(accent, 0.72)], [0.45, clair(accent, clairiere)], [0.8, accent], [1, sombre(accent, 0.28)]], 0.5, 0.42, 0.56, 0.42, 0.32)}"/><g clip-path="${clip('<circle cx="256" cy="256" r="190"/>')}">${MOTIFS[motif]()}` +
    (elite ? serie(24, (i) => aplat(`M${polaire(256, 256, 96, i * 15 - 2.2).map(f1).join(" ")}L${polaire(256, 256, i % 2 ? 168 : 190, i * 15).map(f1).join(" ")}L${polaire(256, 256, 96, i * 15 + 2.2).map(f1).join(" ")}Z`, "#fff0b8", 0.95)) : "") +
    `<path d="M80 210C100 110 190 60 300 74C210 90 130 140 104 236Z" fill="#fff" opacity=".28"/><circle cx="256" cy="256" r="190" fill="${rad([[0, "#000000", 0], [0.86, "#2a1040", 0], [1, "#2a1040", 0.45]])}"/></g>` +
    filet(cercle(256, 256, 190), 5) + (elite ? perles(256, 256, 199, 60, 3.4) : ""),
});
export const tete = (contenu, { x = 256, y = 206, s = 1.04, r = 0 } = {}) => g(contenu, { x, y, s, r, attr: `filter="${portee(4, 9, 7, "#2a1040", 0.42)}"` });
/** Couronne de laurier de laiton (élite), au-dessus du front. */
export const laurier = (y = -92, w = 66, accent = "#5FAEEA", emb = "", m = "laiton") => g([-1, 1].map((q) => g(serie(6, (i) => { const a = (i / 6) * 1.25; return g(piece("M0 0C-8 -9 -7 -22 0 -30C7 -22 8 -9 0 0Z", m, 1.8), { x: f1(Math.sin(a) * w), y: f1((1 - Math.cos(a)) * w * 0.72 - 2), r: f1(18 + i * 15), s: 1 - i * 0.05 }); }), { s: q, sy: 1 })).join("") + bille(0, -8, 11, "laiton") + bille(0, -9, 7, accent) + emb, { y });
export { coeur, eclat };
