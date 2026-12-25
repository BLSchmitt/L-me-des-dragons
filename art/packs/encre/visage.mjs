// ENCRE VIVE — têtes : visage, regard, sourcils, nez, bouche, barbe, cheveux.
import { M, PEAUX } from "./couleurs.mjs";
import { ENCRE, LUMIERE, aplat, borne, cercle, contour, dedans, ellipse, forme, jalons, mix, place, pts, ruban, trait, traits, traitsC } from "./trait.mjs";

const melange = (a, b, t) => {
  const A = pts(a);
  const B = pts(b);
  return A.map((p, i) => ({ x: mix(p.x, B[i].x, t), y: mix(p.y, B[i].y, t), c: p.c }));
};

// Ovale du visage, de trois quarts vers la droite. 18 points, dans l'ordre : front, tempe, arcade, orbite,
// pommette, joue, menton, mâchoire, angle de la mâchoire, oreille.
const FACE_H = "196,172 216,132 260,116 304,136 321,170 321,195 315,212 320,230 318,252 312,276 298,300 283,317 264,321 243,313 217,297 201,279 194,250 191,210";
const FACE_F = "198,172 216,132 260,116 304,136 320,170 320,195 313,213 318,231 314,253 305,275 291,296 277,311 266,313 249,305 225,286 206,264 197,242 193,210";

/** Contour du visage. f = 0 (homme) à 1 (femme) ; carrure de mâchoire -1 à 1 ; long = menton plus bas. */
export function ovaleVisage({ f = 0, machoire = 0, long = 0 } = {}) {
  return melange(FACE_H, FACE_F, f).map((p) => {
    const bas = borne((p.y - 235) / 80, 0, 1);
    const cote = p.x < 262 ? -1 : 1;
    return { ...p, x: p.x + cote * machoire * 7 * bas, y: p.y + long * bas };
  });
}

export function oeil(cx, cy, { loin = false, e = 1, iris = ["#2f9a52", "#0f4a37", "#a6f28c"], ouvert = 1, regard = [0, 0], cils = 0, f = 0, peau = PEAUX.claire, lueur, incline = 0 } = {}) {
  const sx = (loin ? -0.76 : 1) * e;
  const p = (x, y) => [cx + x * sx, cy + (y - (x * incline) / 18) * e];
  const rond = mix(0, 1, f);
  const haut = [[-20, 0], [-14, -7.4 - rond], [-3, -9.8 - 2.6 * rond], [9, -7.4 - 1.4 * rond], [18, 5]];
  const bas = [[10, 9 + rond], [-3, 10 + rond], [-14, 6.5 + rond]];
  const yBas = (x) => mix(3, 9, 1 - Math.min(1, Math.abs(x + 1) / 20));
  const h = haut.map(([x, y]) => p(x, mix(yBas(x), y, ouvert)));
  h[0][2] = h[4][2] = true;
  const fente = [...h, ...bas.map(([x, y]) => p(x, y))];
  const ix = cx + regard[0] * Math.abs(sx);
  const iy = cy + (regard[1] - 0.5) * e;
  const rx = (9.8 + rond) * e * (loin ? 0.85 : 1);
  const ry = (11 + rond) * e;
  let s = aplat(fente, lueur ? lueur[0] : "#fffaf2");
  if (lueur) s += dedans(fente, ellipse(ix, iy, rx, ry, lueur[1]) + ellipse(ix, iy + 0.8, rx * 0.78, ry * 0.78, lueur[2] ?? "#fff") + ellipse(ix, iy + 1.4, rx * 0.42, ry * 0.44, "#fff") + ellipse(ix + rx * 0.5, iy - ry * 0.45, 3 * e, 3.4 * e, "#fff"));
  else {
    s += dedans(
      fente,
      aplat([p(-24, -16), p(24, -16), p(24, -2), p(2, -5), p(-24, 2)], "#b4aed4") +
        ellipse(ix, iy, rx, ry, iris[1]) +
        ellipse(ix, iy + ry * 0.3, rx * 0.82, ry * 0.66, iris[0]) +
        ellipse(ix - rx * 0.12, iy + ry * 0.62, rx * 0.5, ry * 0.3, iris[2]) +
        ellipse(ix, iy - 0.4 * e, rx * 0.45, ry * 0.48, ENCRE) +
        ellipse(ix + rx * 0.42, iy - ry * 0.42, 3.4 * e, 3.8 * e, "#fff") +
        cercle(ix - rx * 0.5, iy + ry * 0.36, 1.5 * e, "#fff"),
    );
  }
  // Pli de la paupière, cil gras, coin tombant, paupière du bas interrompue : c'est ce qui fait le regard manga.
  s += trait(haut.slice(0, 4).map(([x, y]) => p(x * 0.95, mix(yBas(x) - 6, y - 5.5, mix(0.55, 1, ouvert)))), [0.3, 1.8 * e, 0.4], peau.creux);
  s += trait([[h[0][0] - 5.5 * sx, h[0][1] + 2.2 * e], ...h.map(([x, y]) => [x, y - 1 * e])], [0.4, 5 * e, 6.4 * e, 5.6 * e, 4 * e, 1.4 * e]);
  s += trait([p(-13, 7), p(-3, 10.3 + rond), p(8, 9.6 + rond)], [0.3, 1.9 * e, 0.3]);
  for (let i = 0; i < cils; i += 1) s += trait([p(-13 - i * 3, -6 + i * 3), p(-19 - i * 3, -9 + i * 3), p(-25 - i * 2, -13 + i * 5)], [3.4 * e, 1.8 * e, 0.2]);
  return s;
}

/**
 * Cheveux en mèches. masse = le volume du crâne ; meches = [ligne de vent "racine … pointe", largeur, { reflet, base, w }].
 * L'ordre compte : les premières mèches passent derrière. Un seul gros contour autour de l'ensemble, des traits fins entre les mèches.
 */
const PROFIL_MECHE = [0, 0.62, 0.95, 1, 0.86, 0.58, 0.28, 0];
const lameDeMeche = ([ligne, l, o = {}]) => ruban(ligne, (o.profil ?? PROFIL_MECHE).map((k) => k * l), 6);
/** Le côté à l'ombre d'un ruban : une bande qui s'élargit vers la pointe. part = largeur de l'ombre (0 à 1). */
export function ombreDeRuban(r, part = 0.36) {
  const n = r.d.length;
  const m = Math.floor(n / 2);
  const cote = (r.g[m].x - r.d[m].x) * LUMIERE[0] + (r.g[m].y - r.d[m].y) * LUMIERE[1];
  const [clair, noir] = cote > 0 ? [r.g, r.d] : [r.d, r.g];
  const bord = noir.slice(0, n);
  const milieu = bord.map((p, i) => {
    const k = part + 0.4 * (i / (n - 1)) ** 2;
    return { x: mix(p.x, clair[Math.min(i, clair.length - 1)].x, k), y: mix(p.y, clair[Math.min(i, clair.length - 1)].y, k) };
  });
  return { poly: [...bord, r.g[r.g.length - 1], ...milieu.reverse()] };
}
export function chevelure({ masse, meches = [], couleurs: c, w = 5, fin = 1.6 }) {
  const lots = meches.map((m) => ({ ligne: m[0], l: m[1], o: m[2] ?? {}, r: lameDeMeche(m) }));
  let s = "";
  if (masse) s += contour(masse, { w });
  for (const m of lots) s += contour(m.r, { w: m.o.w ?? w, tolerance: 0.75 });
  if (masse) s += aplat(masse, c.ombre);
  for (const m of lots) {
    s += aplat(m.r, m.o.base ?? c.base, `stroke="${ENCRE}" stroke-width="${fin * 10}"`) + aplat(ombreDeRuban(m.r), m.o.ombre ?? c.ombre, "", 0.35);
    if (m.o.reflet === 0 || m.l < 14) continue;
    const j = jalons(m.ligne, false, 6);
    const [a, b] = m.o.reflet ?? [0.22, 0.6];
    const bout = j.slice(Math.floor(a * (j.length - 1)), Math.ceil(b * (j.length - 1)) + 1).map((p) => [p.x + 0.14 * m.l, p.y - 0.12 * m.l]);
    if (bout.length > 2) s += trait(bout.filter((_, i) => i % 3 === 0 || i === bout.length - 1), [0, m.l * 0.15, m.l * 0.18, 0], m.o.clair ?? c.clair);
  }
  return s;
}
/** Ombre des mèches sur le front, à mettre dans visage({ sousLesCheveux }). */
export const ombreDeMeches = (meches, couleur, dx = -7, dy = 11) => place(meches.map((m) => aplat(lameDeMeche(m), couleur, "", 0.9)).join(""), { x: dx, y: dy });

/** Sourcil : une virgule d'encre colorée. dir = -1 froncé … 1 inquiet ; epais. */
export function sourcil(cx, cy, { loin = false, couleur = ENCRE, epais = 1, froncer = 0, lever = 0, l = 1 } = {}) {
  const sx = (loin ? -0.7 : 1) * l;
  const p = (x, y, c) => [cx + x * sx, cy + y - lever + (x > 0 ? froncer * x * 0.2 : 0), c];
  const h = 5 * epais;
  return aplat([p(27, 5, 1), p(25, -h + 3), p(8, -h - 2), p(-12, -h), p(-30, 5, 1), p(-12, 1), p(8, 1.5), p(24, 8, 1)], couleur);
}

/** Les deux sourcils. À poser APRÈS les cheveux (visage({ sourcils: false })) : comme dans un manga, on les voit à travers la frange. */
export const sourcils = (o = {}) => sourcil(237, 194, o) + sourcil(300, 193, { ...o, loin: true });

/** Nez de trois quarts. type : droit, fin, fort. */
export function nez(peau, { type = "droit" } = {}) {
  const g = { droit: [0, 0, 1], fin: [-3, -3, 0.8], fort: [3, 3, 1.25] }[type];
  const [a, b, k] = g;
  return (
    aplat([[284, 214], [289 + a, 230], [300 + a, 247 + b, 1], [291, 256 + b], [277, 257 + b], [271 - a * 0.5, 252 + b], [280, 249 + b], [284, 236]], peau.ombre) +
    aplat([[291 + a * 0.7, 232], [296 + a, 241 + b], [293 + a, 245 + b], [289 + a * 0.7, 238]], peau.clair) +
    trait([[288, 219], [291 + a * 0.6, 231], [300 + a, 246 + b], [298 + a, 253 + b], [289, 256 + b]], [0.2, 1.4, 2.4 * k, 3.4 * k, 1]) +
    trait([[271 - a * 0.4, 246 + b], [267 - a * 0.6, 252 + b], [272, 257 + b], [278, 256.5 + b]], [0.4, 2.4 * k, 2.6 * k, 0.4])
  );
}

/** Bouche. type : sourire, demi, serree, dents (sourire large), ouverte, moue. */
export function bouche(peau, { type = "sourire", y = 0 } = {}) {
  const t = (d, w) => trait(pts(d).map((p) => ({ ...p, y: p.y + y })), w);
  const a = (d, c) => aplat(pts(d).map((p) => ({ ...p, y: p.y + y })), c);
  switch (type) {
    case "dents":
      return (
        a("252,272! 266,275 282,274 306,267! 301,283 288,291 270,289 257,281", ENCRE) + a("256,274! 268,277 284,276 302,270! 298,279 286,283 268,282 259,278", "#fffaf0") + t("249,269 252,273 266,276 282,275 304,268 308,264", [1.6, 3, 2.6, 2.6, 2.6, 1.4])
      );
    case "ouverte":
      return a("258,272! 280,270 300,271! 297,286 284,293 268,289", "#5b1e35") + a("264,284 280,281 294,284 284,292 270,289", "#e8705f") + t("254,272 268,271 282,270 303,270", [1, 3.4, 3, 1]);
    case "serree":
      return t("256,277 270,275 284,276 302,274", [0.8, 3.2, 2.8, 1]) + traitsC(peau.creux, [0.2, 2, 0.2], pts("270,287 280,288 291,286").map((p) => ({ ...p, y: p.y + y })));
    case "demi":
      return t("255,277 268,278 284,276 303,268", [0.8, 3, 3, 1.4]) + t("303,265 306,269 304,273", [0.4, 1.8, 0.3]) + traitsC(peau.creux, [0.2, 2, 0.2], pts("270,288 280,289 291,286").map((p) => ({ ...p, y: p.y + y })));
    case "moue":
      return t("258,279 270,274 284,274 299,278", [0.8, 3.2, 3, 1]) + traitsC(peau.creux, [0.2, 2, 0.2], pts("270,285 280,286 291,285").map((p) => ({ ...p, y: p.y + y })));
    default:
      return t("251,270 254,275 268,278 284,277 300,271 305,266", [1, 2.6, 3, 2.6, 2.6, 0.8]) + traitsC(peau.creux, [0.2, 2.2, 0.2], pts("269,287 279,289 291,286").map((p) => ({ ...p, y: p.y + y })));
  }
}

const OREILLE = "200,206 188,198 177,205 177,226 184,245 195,254 203,248";

/**
 * Un visage de trois quarts, tourné vers la droite, dans le repère du portrait (centre 256;215, 116 → 320).
 * Pour l'incliner ou le déplacer : place(visage(…), { r, cx: 250, cy: 300 }).
 */
export function visage({
  peau = PEAUX.claire,
  f = 0,
  machoire = 0,
  long = 0,
  iris,
  ouvert = [1, 1],
  regard = [0, 0],
  cils = 0,
  lueur,
  incline = 0,
  sourcils: s0 = {},
  nez: typeNez,
  bouche: typeBouche = "sourire",
  joues = 0.35,
  oreille = true,
  sousLesCheveux = "",
  sousLesTraits = "",
  barbe = "",
  w = 5,
} = {}) {
  const contourFace = ovaleVisage({ f, machoire, long });
  let s = "";
  if (oreille) s += forme(OREILLE, peau.base, { w: w * 0.9, dedans: aplat("204,212 192,206 183,212 183,226 190,242 200,246", peau.ombre) + trait("200,212 190,206 183,213 186,228", 2) + trait("186,228 192,232 190,241", 1.8) });
  s += forme(contourFace, peau.base, {
    w,
    dedans:
      // Un seul grand plan d'ombre, à l'arrière de la joue : il donne le volume et la mâchoire.
      aplat("170,130 206,150 208,190 203,216 211,246 226,268 238,300 262,330 180,330", peau.ombre) +
      aplat("217,207 232,197 252,198 268,214! 254,205 236,204", peau.ombre) +
      aplat("285,206 298,197 320,198 317,212 300,204", peau.ombre) +
      (joues ? `<g opacity="${joues}">${ellipse(243, 248, 17, 7, peau.joue, -6)}${ellipse(309, 243, 8, 6, peau.joue, 10)}</g>` : "") +
      sousLesTraits +
      sousLesCheveux,
  });
  s += nez(peau, { type: typeNez ?? (f > 0.5 ? "fin" : "droit") });
  s += barbe;
  const yeux = { iris, f, peau, lueur, incline, cils, regard };
  s += oeil(238, 217, { ...yeux, ouvert: ouvert[0] });
  s += oeil(301, 216, { ...yeux, ouvert: ouvert[1], loin: true });
  if (s0) s += sourcils(s0);
  s += bouche(peau, { type: typeBouche, y: long * 0.5 });
  return s;
}

/** Barbe courte bien taillée : favoris, moustache, collier. La bouche garde sa peau. */
export function barbeCourte(c, { peau, machoire = 0, long = 0 } = {}) {
  const o = ovaleVisage({ machoire, long });
  const bas = [10, 11, 12, 13, 14, 15, 16].map((i) => ({ ...o[i] }));
  const haut = pts("190,222! 200,236! 201,247 208,254! 212,263 222,267! 229,272 241,270! 250,266! 262,262! 270,264 279,266! 289,262! 302,263! 308,266 318,250!");
  const p = [...haut, { ...o[9], x: o[9].x + 0.4 }, ...bas];
  return (
    forme(p, c.base, {
      w: 0,
      dedans:
        aplat("180,214 200,250 218,280 240,300 270,308 296,298 318,272 316,330 180,330", c.ombre) +
        traitsC(c.clair, 3, "222,273 232,282 246,288", "296,270 303,274 306,268", "246,274 252,270 260,268") +
        traits(1.5, "210,262 216,272 218,282", "226,274 232,286 240,294", "300,280 298,290 290,300", "310,266 309,276 305,284", "250,298 256,306 264,310", "274,300 279,307 284,308"),
    }) + aplat("252,272! 262,271 279,273! 296,270 304,267! 300,279 290,286 272,287 258,281", peau.base)
  );
}


/**
 * Tresse : des boucles alternées le long d'une ligne, puis une touffe. Perles : liste de positions (0 à 1).
 * tresse("x,y … x,y", largeur, CHEVEUX.roux, { perles: [0.5, 0.95] })
 */
export function tresse(ligne, l, c, { perles = [], perle = M.laiton, touffe = 1.5, pas = 0.62 } = {}) {
  const j = jalons(ligne, false, 4);
  const cumul = [0];
  for (let i = 1; i < j.length; i += 1) cumul.push(cumul[i - 1] + Math.hypot(j[i].x - j[i - 1].x, j[i].y - j[i - 1].y));
  const total = cumul[cumul.length - 1];
  const sur = (t) => {
    const v = borne(t, 0, 1) * total;
    let i = cumul.findIndex((k) => k >= v);
    i = borne(i, 1, j.length - 1);
    const k = (v - cumul[i - 1]) / (cumul[i] - cumul[i - 1] || 1);
    return { x: mix(j[i - 1].x, j[i].x, k), y: mix(j[i - 1].y, j[i].y, k), a: Math.atan2(j[i].y - j[i - 1].y, j[i].x - j[i - 1].x) };
  };
  const n = Math.max(3, Math.round(total / (l * pas)));
  const dans = (p, u, v) => [p.x + Math.cos(p.a) * u - Math.sin(p.a) * v, p.y + Math.sin(p.a) * u + Math.cos(p.a) * v];
  const boucles = [];
  for (let i = 0; i < n; i += 1) {
    const p = sur((i + 0.5) / n);
    const k = (i % 2 ? 1 : -1) * (1 - 0.25 * (i / n));
    const f = [dans(p, -l * 0.62, k * l * 0.1), dans(p, -l * 0.3, k * l * 0.52), dans(p, l * 0.3, k * l * 0.5), dans(p, l * 0.72, k * -l * 0.12), dans(p, l * 0.2, k * -l * 0.24)];
    f[3][2] = 1;
    boucles.push([f]);
  }
  const fin = sur(1);
  const bout = (d, r) => ruban([dans(fin, -l * 0.1, 0), dans(fin, l * touffe * 0.5, d * 0.4), dans(fin, l * touffe, d)], [l * 0.5 * r, l * 0.62 * r, l * 0.3 * r, 0], 5);
  const pinceau = [bout(-l * 0.3, 1), bout(l * 0.34, 1), bout(0, 0.9)];
  let s = boucles.map(([f]) => contour(f, { w: 4.5 })).join("") + pinceau.map((r) => contour(r, { w: 4.5 })).join("");
  s += pinceau.map((r, i) => aplat(r, i === 1 ? c.ombre : c.base)).join("");
  for (const [f] of boucles) {
    // Le côté de la lumière reste clair, l'autre passe à l'ombre.
    const cote = (f[1][0] - f[4][0]) * LUMIERE[0] + (f[1][1] - f[4][1]) * LUMIERE[1];
    s += aplat(f, cote > 0 ? c.base : c.ombre, `stroke="${ENCRE}" stroke-width="18"`);
    if (cote > 0) s += trait([[mix(f[0][0], f[1][0], 0.7), mix(f[0][1], f[1][1], 0.7)], [mix(f[1][0], f[2][0], 0.5), mix(f[1][1], f[2][1], 0.5)], [mix(f[2][0], f[3][0], 0.4), mix(f[2][1], f[3][1], 0.4)]].map(([x, y]) => [mix(x, f[4][0], 0.3), mix(y, f[4][1], 0.3)]), [0, l * 0.12, 0], c.clair);
  }
  for (const t of [...perles, 1]) {
    const p = sur(t);
    const r = [dans(p, -l * 0.2, -l * 0.46), dans(p, l * 0.2, -l * 0.46), dans(p, l * 0.2, l * 0.46), dans(p, -l * 0.2, l * 0.46)].map((q) => [...q, 1]);
    s += forme(r, perle.base, { w: 3, ombre: perle.ombre, decal: l * 0.18 });
  }
  return s;
}
