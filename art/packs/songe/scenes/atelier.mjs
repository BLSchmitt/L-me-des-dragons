// L'atelier des décors : ce que plusieurs paysages partagent. Le plan de tous les décors : horizon vers y = 340-390, le sol
// de l'adversaire vers y = 410 (il se tient au centre, x 355 à 605 : c'est ce qu'un téléphone montre), le bas calme.
import { MAT, alea, ellipse, fil, forme, lineaire, motif, radial, relief, ruban, teinter, touche, trace } from "../style.mjs";

export const [W, H] = [960, 540];

/** Relief de terrain, du bord gauche au bord droit, rempli jusqu'en bas. */
export const colline = (points, haut, bas, o = 1, s = 0) =>
  forme(trace([[-30, H + 20, 1], ...points, [W + 30, H + 20, 1]]), lineaire(W * 0.62, Math.min(...points.map((p) => p[1])), W * 0.45, H, [haut, bas].flat()), o, s);

/** Voile du bas : le titre s'y pose. */
export const voile = (couleur, o = 0.6, y = 410) => `<rect y="${y}" width="${W}" height="${H - y}" fill="${lineaire(0, y, 0, H, [[0, couleur, 0], [1, couleur, o]])}"/>`;

/** Flaque de lumière au sol, sous l'adversaire. */
export const clairiere = (x, y, rx, couleur, o = 0.8, aplati = 0.18) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${Math.round(rx * aplati)}" fill="${radial(x, y, rx, [[0, couleur, o], [0.5, couleur, o * 0.45], [1, couleur, 0]], aplati)}"/>`;

/** Brins d'herbe : n brins entre y0 et y1. */
export function herbe(n, y0, y1, graine, couleur, o = 0.6, haut = 1) {
  const a = alea(graine);
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const [x, y] = [a() * W, a.entre(y0, y1)];
    const t = a.entre(7, 15) * (y / 480) * haut;
    d += `M${Math.round(x)} ${Math.round(y)}Q${Math.round(x + 1)} ${Math.round(y - t * 0.6)} ${Math.round(x + a.entre(-6, 4))} ${Math.round(y - t)}`;
  }
  return fil(d, couleur, 1.8, o);
}

/** Dalles en perspective vers (cx, y0). */
export function dalles(cx, y0, rangs, couleurs, o = 0.6, { large = 26, graine = 7, trous = 5 } = {}) {
  const h = alea(graine);
  const d = Array.from({ length: rangs }, (_, i) => {
    const y = y0 + 5 * i + 3.1 * i * i;
    const l = large + (y - y0) * 1.15;
    const e = 3 + i * 2.1;
    return [-2, -1, 0, 1, 2].filter((k) => (i * 3 + k + 5) % trous !== 2).map((k) => {
      const [x, q] = [cx + k * l * 0.98 + h.entre(-4, 4), l * 0.45];
      return trace([[x - q, y], [x - q * 0.88, y - e], [x + q * 0.86, y - e], [x + q, y], [x + q * 0.8, y + e * 0.9], [x - q * 0.84, y + e]]);
    }).join("");
  }).join("");
  return forme(d, lineaire(cx, y0, cx - 30, H, couleurs), o, 0.8);
}

/** Sapin, pied en (0, 0), haut de 100 : à passer dans `motif`. */
export const sapin = (mat = MAT.mousse) =>
  motif(touche("M-3 0L-2 -14H3L4 0Z", MAT.bois) + touche(trace([[0, -100, 1], [10, -78], [18, -68, 1], [9, -70], [20, -50], [28, -40, 1], [14, -44], [26, -22], [36, -10, 1], [0, -16], [-36, -10, 1], [-26, -24], [-14, -44], [-28, -40, 1], [-20, -52], [-9, -70], [-18, -68, 1], [-9, -80]]), mat));

/** Palmier, pied en (0, 0), haut de h, penché de p. */
export function palmier(h, p = 0.2, mat = MAT.mousse, graine = 1) {
  const a = alea(graine);
  const [x, y] = [h * p, -h];
  const palme = (ang, l) => {
    const [dx, dy] = [Math.cos(ang), Math.sin(ang)];
    const q = (t, chute) => [x + dx * l * t, y + dy * l * t + chute * l];
    const [m, b] = [q(0.5, -0.02), q(1, 0.34)];
    return trace([[x, y, 1], q(0.24, -0.13), [m[0], m[1] - l * 0.09], [b[0], b[1], 1], [m[0] - dx * 4, m[1] + l * 0.08], q(0.2, 0.05)]);
  };
  const tronc = ruban([[0, 4], [h * p * 0.25, -h * 0.34], [h * p * 0.66, -h * 0.7], [x, y]], [h * 0.09, h * 0.056, h * 0.046, h * 0.05]);
  const anneaux = [0.16, 0.3, 0.44, 0.58, 0.72, 0.86].map((t) => { const cx = h * p * t * (0.55 + 0.45 * t); return `M${Math.round(cx - h * 0.024)} ${Math.round(-h * t)}q${Math.round(h * 0.024)} ${Math.round(h * 0.016)} ${Math.round(h * 0.05)} -2`; }).join("");
  return (
    [[-2.9, 0.46], [-0.2, 0.46], [-2.2, 0.4], [-1, 0.42]].map(([g, l]) => forme(palme(g + a.entre(-0.1, 0.1), h * l), mat[1])).join("") +
    relief(tronc, MAT.bois, { rond: h * 0.014, contre: h * 0.012, dedans: fil(anneaux, MAT.bois[0], h * 0.012, 0.45) }) +
    [[-3.3, 0.44], [0.2, 0.46], [-2.55, 0.5], [-0.6, 0.5], [-1.6, 0.36]].map(([g, l]) => touche(palme(g + a.entre(-0.1, 0.1), h * l), mat)).join("") +
    touche(ellipse(x - h * 0.02, y + h * 0.03, h * 0.028) + ellipse(x + h * 0.035, y + h * 0.035, h * 0.028), MAT.cuivre)
  );
}

/** Une matière vue de loin : elle tire vers la couleur de l'air. */
export const loin = (mat, air, t = 0.5) => teinter(mat, air, t);
