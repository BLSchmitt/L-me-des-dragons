// Les pièces d'armure-machine et les fonds : chaque héros les assemble à sa façon.
import * as S from "./style.mjs";
const { M, plaque, poly, rect, ngone, tube, poutre, piston, rouage, lampe, fournaise, cadran, tuyau, soufflet, lueur, avec, paire, suite, j, rivet, rivets, clair, fonce, mel, teinte, grad, gradR, rad } = S;

// --- Fonds de portrait : le ventre d'une machine, éclairé par derrière -----------------------------
/** motif : turbine, iris, rouages, radar, soleil, orgue, ruche. c : [cœur, milieu, bord]. */
export function fond(motif, [c0, c1, c2], { x = 256, y = 214, n = 14, a = 0, metal = c1 } = {}) {
  const w = S.etat().wounded, e = S.etat().elite;
  const lame = (r1, r2, q, d1, d2) => [q, q + d1, q + d1 + d2, q + d2].map((v, i) => { const r = i === 0 || i === 3 ? r1 : r2; return [x + r * Math.cos(rad(v)), y + r * Math.sin(rad(v))]; });
  const pas = 360 / n;
  const motifs = {
    turbine: () => suite(n, (i) => { const q = a + i * pas; return [poly(lame(70, 400, q, 16, pas * 0.5), grad([[0, clair(c1, 0.16)], [1, fonce(c1, 0.18)]], q)), poly(lame(70, 400, q + pas * 0.5, 16, pas * 0.5), grad([[0, fonce(c1, 0.12)], [1, fonce(c1, 0.38)]], q))]; }),
    iris: () => suite(n, (i) => { const q = a + i * pas; return poly([[x + 118 * Math.cos(rad(q)), y + 118 * Math.sin(rad(q))], [x + 430 * Math.cos(rad(q + 38)), y + 430 * Math.sin(rad(q + 38))], [x + 430 * Math.cos(rad(q + 38 + pas)), y + 430 * Math.sin(rad(q + 38 + pas))], [x + 118 * Math.cos(rad(q + pas)), y + 118 * Math.sin(rad(q + pas))]], teinte(mel(c1, c2, 0.35), Math.cos(rad(q + 100)), Math.sin(rad(q + 100)), 0.7), { t: fonce(c2, 0.4), w: 1.5 }); }),
    soleil: () => suite(n, (i) => poly([[x, y], [x + 420 * Math.cos(rad(a + i * pas)), y + 420 * Math.sin(rad(a + i * pas))], [x + 420 * Math.cos(rad(a + (i + 0.5) * pas)), y + 420 * Math.sin(rad(a + (i + 0.5) * pas))]], clair(c1, 0.22), { op: 0.7 })),
    radar: () => [suite(5, (i) => poly(ngone(x, y, 330 - i * 52, 24, 7), i % 2 ? mel(c1, c2, 0.5 - i * 0.08) : mel(c1, c2, 0.22), { t: fonce(c2, 0.3), w: 1.5 })), suite(n, (i) => S.ligne([[x + 130 * Math.cos(rad(a + i * pas)), y + 130 * Math.sin(rad(a + i * pas))], [x + 330 * Math.cos(rad(a + i * pas)), y + 330 * Math.sin(rad(a + i * pas))]], fonce(c2, 0.2), 3, { op: 0.6 }))],
    orgue: () => suite(13, (i) => { const u = i - 6, h = 60 + Math.abs(u) * 26; return [tube(256 + u * 42, 540, 256 + u * 42, h, 34, mel(c1, c2, 0.12 + Math.abs(u) * 0.07)), tube(256 + u * 42, h, 256 + u * 42, h - 14, 42, metal)]; }),
    ruche: () => suite(9, (l) => suite(8, (k) => { const u = k * 82 + (l % 2) * 41 - 40, v = l * 71 - 20, d = Math.hypot(u - x, v - y) / 330; return plaque(ngone(u, v, 45, 6, 30), mel(c1, c2, Math.min(1, d * 0.85)), { b: 5, t: 1.2 }); })),
    rouages: () => [rouage(x - 178, y - 120, 150, 18, mel(c1, c2, 0.35), { creux: mel(c1, c2, 0.75), a: 4 }), rouage(x + 176, y - 60, 126, 15, mel(c1, c2, 0.2), { creux: mel(c1, c2, 0.75), a: 9 }), rouage(x + 60, y + 214, 170, 20, mel(c1, c2, 0.45), { creux: mel(c1, c2, 0.8) })],
  };
  return j(
    poly(rect(-2, -2, 516, 516), gradR([[0, c0], [0.5, c1], [1, c2]], (x / 512) * 100, (y / 512) * 100, 66)),
    motifs[motif](),
    S.rond(x, y, 260, gradR([[0, c0, 1], [0.42, c0, 0.72], [1, c0, 0]])),
    // couronne de tôle qui borde le rond
    suite(16, (i) => { const q = i * 22.5 + 11.25, P = (r, v) => [256 + r * Math.cos(rad(v)), 256 + r * Math.sin(rad(v))]; return [plaque([P(238, q - 10.6), P(236, q), P(238, q + 10.6), P(292, q + 10.6), P(292, q - 10.6)], fonce(c2, 0.12), { b: 4 }), rivet(...P(247, q), 2.6, metal)]; }),
    poly(rect(-2, -2, 516, 516), gradR([[0, c2, 0], [0.72, c2, 0], [1, fonce(c2, 0.55), 0.6]])),
    w && poly(rect(-2, -2, 516, 516), "#5b6684", { op: 0.28 }),
    e && auraElite(x, y),
  );
}
/** Aguerri : une couronne d'or tourne derrière la tête et rayonne. */
export const auraElite = (x = 256, y = 214) => j(
  lueur(x, y, 250, "#ffe59a", 0.85),
  suite(24, (i) => { const q = rad(i * 15), k = i % 2 ? 196 : 226; return poly([[x + 158 * Math.cos(q - 0.07), y + 158 * Math.sin(q - 0.07)], [x + k * Math.cos(q), y + k * Math.sin(q)], [x + 158 * Math.cos(q + 0.07), y + 158 * Math.sin(q + 0.07)]], grad([[0, "#fff6cf"], [1, "#ffc93f"]])); }),
  poly(ngone(x, y, 166, 24), "none", { t: "#c98a1e", w: 15 }), poly(ngone(x, y, 166, 24), "none", { t: "#ffd968", w: 11 }), poly(ngone(x - 1, y - 2, 168, 24), "none", { t: "#fff6cf", w: 3 }),
  suite(12, (i) => rivet(x + 166 * Math.cos(rad(i * 30)), y + 166 * Math.sin(rad(i * 30)), 4, "#fff0b0")));

// --- Corps ------------------------------------------------------------------------------------------
/** Cou de peau, sombre sous le menton. */
export const cou = (peau, { x = 256, y = 214, l = 34 } = {}, h = 86) => ((y += 64), j(poly([[x - l, y - 24], [x + l, y - 24], [x + l + 8, y + h], [x - l - 8, y + h]], peau[3]), poly([[x - l, y + 8], [x - 8, y + 24], [x - 16, y + h], [x - l - 8, y + h]], peau[2]), poly([[x - 8, y + 24], [x + 12, y + 24], [x + 6, y + h], [x - 14, y + h]], mel(peau[2], peau[3], 0.5))));

/** Épaulière à écailles : coquille et lames ; dessinée à droite, retournée par `paire`. */
export function epauliere(c, { x = 400, y = 326, s = 1, r = 0, bord = M.laiton, lames = 2, lampeC, riv = 3.4, cote = 1 } = {}) {
  const { wounded: w, elite: e } = S.etat();
  return avec({ x, y, s, r }, () => j(
    e && suite(3, (i) => plaque([[24 + i * 17, -42 + i * 13], [58 + i * 26, -122 + i * 34], [60 + i * 17, -28 + i * 17]], M.or, { b: 4 })),
    suite(lames, (i) => { const k = lames - i; return plaque([[-66 + k * 7, 28 + k * 27], [70 - k * 5, 20 + k * 30], [84 - k * 6, 56 + k * 30], [30, 78 + k * 28], [-58 + k * 6, 62 + k * 26]], fonce(c, 0.1 + 0.06 * k), { b: 5 }); }),
    plaque([[-78, 34], [-70, -20], [-34, -58], [22, -62], [70, -30], [94, 28], [90, 62], [20, 74], [-62, 64]], c, { b: 9, riv, refl: 0.22 }),
    plaque([[-78, 34], [-62, 64], [20, 74], [90, 62], [94, 40], [20, 54], [-60, 46]], bord, { b: 4 }),
    lampeC && [rouage(10, 2, 36, 12, bord, { plein: 1 }), lampe(10, 2, 15, w && cote > 0 ? "#6d86a8" : lampeC, { halo: w && cote > 0 ? 0 : 2.8 })],
    w && cote > 0 && [S.felure([[-34, -58], [-26, -36], [-40, -20], [-22, 4], [-30, 30]], 4), S.felure([[-26, -36], [-6, -30], [2, -40]], 2.6), S.felure([[62, 50], [52, 30], [64, 14]], 3), plaque([[34, -52], [62, -36], [54, -20], [28, -36]], "#b9c4d0", { b: 3, riv: 1.8 })],
  ));
}
/** Plastron et foyer ; col montant autour du cou. */
export function plastron(c, { bord = M.laiton, foyer = true, feu, haut = 316, cy = 424, l = 118 } = {}) {
  return j(
    plaque([[256 - l, haut + 14], [208, haut], [304, haut], [256 + l, haut + 14], [256 + l + 14, 820], [256 - l - 14, 820]], c, { b: 9 }),
    plaque([[256 - l + 14, haut + 26], [206, haut + 14], [232, haut + 62], [222, 820], [256 - l + 6, 820]], clair(c, 0.08), { b: 7, refl: 0.2, riv: 2.6 }),
    plaque([[256 + l - 14, haut + 26], [306, haut + 14], [280, haut + 62], [290, 820], [256 + l - 6, 820]], fonce(c, 0.06), { b: 7, refl: 0.14, riv: 2.6 }),
    foyer && [plaque(ngone(256, cy, 50, 8, 22.5), bord, { b: 7, riv: 2.6 }), fournaise(ngone(256, cy, 34, 8, 22.5), { barres: 3, cadre: 0, c: M.cuivreS, halo: 2.2, feu })],
    S.etat().wounded && [S.felure([[176, 372], [190, 392], [178, 408], [196, 436]], 3.4), plaque([[292, 344], [330, 350], [326, 376], [288, 368]], "#aab7c6", { b: 3, riv: 2.2 })],
  );
}
export const colDos = (c, { y = 300, l = 92, h = 64, bord = M.laiton } = {}) => j(plaque([[256 - l, y + 34], [256 - l + 6, y - h + 10], [256 - l * 0.5, y - h], [256 + l * 0.5, y - h], [256 + l - 6, y - h + 10], [256 + l, y + 34]], fonce(c, 0.42), { b: 5 }), poly([[256 - l + 14, y + 34], [256 - l + 18, y - h + 20], [256 + l - 18, y - h + 20], [256 + l - 14, y + 34]], fonce(c, 0.7)));
export const colDevant = (c, { y = 306, l = 104, h = 40, bord = M.laiton, v = 24 } = {}) => j(
  plaque([[256 - l, y - 16], [256 - l * 0.52, y + 8], [256, y + v], [256 + l * 0.52, y + 8], [256 + l, y - 16], [256 + l + 6, y + h - 10], [256 + l * 0.5, y + h + 6], [256, y + h + v], [256 - l * 0.5, y + h + 6], [256 - l - 6, y + h - 10]], c, { b: 7, riv: 2.8, refl: 0.18 }),
  plaque([[256 - l, y - 16], [256 - l * 0.52, y + 8], [256, y + v], [256 + l * 0.52, y + 8], [256 + l, y - 16], [256 + l, y - 6], [256 + l * 0.52, y + 18], [256, y + v + 10], [256 - l * 0.52, y + 18], [256 - l, y - 6]], bord, { b: 3 }));

/** Coque arrière d'un casque ouvert, puis (devant) joues et tempes. Repère de la tête, déjà tournée. */
export const coque = (c, { l = 84, h = 118, bas = 62 } = {}) => j(plaque([[-l, bas], [-l - 6, -14], [-l + 8, -76], [-l * 0.5, -h], [l * 0.5, -h], [l - 8, -76], [l + 6, -14], [l, bas], [l * 0.6, bas + 26], [-l * 0.6, bas + 26]], c, { b: 9 }), poly([[-l + 14, bas - 4], [-l + 10, -14], [-l + 22, -66], [-l * 0.42, -h + 18], [l * 0.42, -h + 18], [l - 22, -66], [l - 10, -14], [l - 14, bas - 4], [l * 0.5, bas + 14], [-l * 0.5, bas + 14]], grad([[0, "#22345e"], [1, "#4a2c4c"]])));
export const oreille = (c, { x = 72, y = 6, r = 21, l = M.cyan, bord = M.laiton } = {}) => j(plaque(ngone(x, y, r, 8, 22.5), bord, { b: 5 }), plaque(ngone(x, y, r * 0.72, 8, 22.5), c, { b: 4 }), l && lampe(x, y, r * 0.3, l, { douille: null }));
/** Jugulaire : plaque qui borde la joue, dessinée à droite. */
export const joue = (c, { bas = 64 } = {}) => plaque([[56, -44], [74, -50], [82, -8], [76, 40], [44, bas + 22], [30, bas + 18], [50, bas - 12], [60, 14]], c, { b: 5 });

// --- Bras et mains de machine -----------------------------------------------------------------------
/** Poing fermé autour d'une hampe verticale (axe y local). Le poignet part vers (0, 1) tourné de `bras`. */
export function poing(c, { bras = 40, doigts = M.acierC, articul = M.laiton, manche = true } = {}) {
  return j(
    manche && avec({ r: bras }, () => j(soufflet(0, 22, 0, 52, 40, 3, M.acierS), plaque([[-30, 44], [30, 44], [42, 150], [-42, 150]], c, { b: 7, riv: 2.6, refl: 0.2 }), plaque([[-34, 40], [34, 40], [36, 60], [-36, 60]], articul, { b: 4 }))),
    plaque([[-24, -36], [14, -40], [28, -28], [30, 26], [16, 38], [-22, 34]], c, { b: 6 }),
    suite(4, (i) => { const y = -36 + i * 18.4; return [plaque([[-33, y + 2], [-26, y - 1], [2, y - 1], [2, y + 16], [-26, y + 16], [-33, y + 12]], doigts, { b: 3.4 }), plaque([[-2, y - 2], [15, y - 2], [21, y + 2], [21, y + 14], [15, y + 18], [-2, y + 18]], articul, { b: 3.4 })]; }),
    plaque([[-30, -47], [8, -54], [18, -46], [12, -36], [-26, -33]], doigts, { b: 3.6 }),
  );
}
/** Main ouverte, paume vers nous, doigts en l'air. */
export function mainOuverte(c, { doigts = M.acierC, articul = M.laiton, coeur, bras = 0, manche = true } = {}) {
  const D = [[-27, -26, -46, -78, 13], [-9, -32, -15, -96, 14], [10, -31, 16, -94, 14], [27, -24, 42, -72, 12]];
  return j(
    manche && avec({ r: bras }, () => j(soufflet(0, 26, 0, 54, 42, 3, M.acierS), plaque([[-30, 48], [30, 48], [44, 160], [-44, 160]], c, { b: 7, riv: 2.6, refl: 0.2 }), plaque([[-35, 44], [35, 44], [37, 64], [-37, 64]], articul, { b: 4 }))),
    D.map(([x, y, u, v, w]) => { const m = 0.5, X = x + (u - x) * m, Y = y + (v - y) * m; return [poutre(x, y, X, Y, w, doigts), poutre(X, Y, u, v, w * 0.92, doigts, w * 0.72), plaque(ngone(X, Y, w * 0.56, 6), articul, { b: 2.4 })]; }),
    poutre(-30, 14, -56, -8, 15, doigts), poutre(-56, -8, -62, -34, 13, doigts, 10), plaque(ngone(-56, -8, 8, 6), articul, { b: 2.4 }),
    plaque([[-36, -22], [-14, -36], [16, -36], [36, -20], [32, 22], [18, 36], [-20, 36], [-34, 18]], c, { b: 6 }),
    coeur && lampe(0, 0, 13, coeur),
  );
}
/** Cadre de rubans, sangle : bande de cuir rivetée. */
export const sangle = (x1, y1, x2, y2, w = 22, c = "#8a5638") => j(poutre(x1, y1, x2, y2, w, c), rivets([x1 + (x2 - x1) * 0.1, y1 + (y2 - y1) * 0.1], [x1 + (x2 - x1) * 0.9, y1 + (y2 - y1) * 0.9], 6, 2.4));
/** Tuyaux d'échappement dressés derrière l'épaule. */
export const echappement = (x, y, a, n = 2, c = M.cuivre, l = 90, w = 26) => suite(n, (i) => S.cheminee(x + i * w * 1.25, y + i * 10, l - i * 16, w, c, a));
/** Tête posée dans l'image : même repère pour coque, visage, cheveux, casque. */
export const TETE = { x: 256, y: 212, s: 1.06 };
export const surTete = (o, f) => avec({ ...TETE, ...o }, f);
/** Poutre en treillis : deux rails et des croisillons. */
export function treillis(x1, y1, x2, y2, w, n, c = M.laiton) {
  const l = Math.hypot(x2 - x1, y2 - y1), u = (-(y2 - y1) / l) * w / 2, v = ((x2 - x1) / l) * w / 2, P = (t, k) => [x1 + (x2 - x1) * t + u * k, y1 + (y2 - y1) * t + v * k];
  return j(suite(n, (i) => poutre(...P(i / n, i % 2 ? 0.8 : -0.8), ...P((i + 1) / n, i % 2 ? -0.8 : 0.8), w * 0.15, fonce(c, 0.2))), [-1, 1].map((k) => poutre(...P(0, k), ...P(1, k), w * 0.22, c)));
}
/** Tresse de câbles : maillons en chevron le long d'une ligne ; bagues toutes les `b` mailles. */
export const tresse = (pts, w, c, { b = 4, bague = M.laiton, eclat = "#ffd9a0" } = {}) => S.lumiere({ cleC: eclat }, () => pts.slice(1).map((q, i) => {
  const p = pts[i], a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI - 90, l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = w * (1 - (i / pts.length) * 0.35);
  return avec({ x: p[0], y: p[1], r: a }, () => i % b === b - 1 ? tube(0, -2, 0, l + 2, k * 0.86, bague) : j(plaque([[-k * 0.62, -l * 0.3], [0, l * 0.2], [0, l * 1.25], [-k * 0.55, l * 0.8]], c, { b: 3 }), plaque([[k * 0.62, -l * 0.3], [k * 0.55, l * 0.8], [0, l * 1.25], [0, l * 0.2]], fonce(c, 0.1), { b: 3 }))); }));
/** Points régulièrement espacés sur une courbe : racine, passage, bout. */
export const courbe = (a, b, c, n) => suite(n + 1, (i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
/** Mèches de cheveux, éclairées au chaud. */
export const meches = (L, c, eclat = "#ffd9a0", v = 0.12, feu) => L.map((m, i) => S.meche(...m, m[7] ?? (i % 3 === 1 ? mel(c, eclat, v) : c), { eclat, t: 1, feu }));
/** Calques d'un héros, dans l'ordre du README. */
export const monte = (opts, t) => S.dessin([["fond", t.fond], ["cape", t.cape], ["corps", () => j(t.corps(), t.dos?.())], ["tenue", t.tenue], ["tete", t.tete], ["cheveux", t.cheveux], ["accessoire", t.accessoire], ["arme", t.main]], opts, t.lum);
export { paire };
