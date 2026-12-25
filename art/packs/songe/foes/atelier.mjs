// L'atelier des adversaires : ce que plusieurs d'entre eux partagent (sol, fourrure, crocs, pattes, bottes, tuniques).
// Tous regardent vers la GAUCHE, posés sur y = 600 ; la lumière vient toujours d'en haut à droite.
import { MAT, PAL, alea, amas, ellipse, f, fil, forme, gelule, lueur, melange, motif, place, relief, ronde, ruban, touche, trace, visage } from "../style.mjs";

/** Ombre au sol et brume claire sous les pieds : l'adversaire est posé, jamais collé. */
export const sol = (x, rx, { o = 0.35, y = 599, ry = 18, couleur = PAL.ombre } = {}) => forme(ellipse(x, y, rx, ry), couleur, o, 8);
export const brume = (liste, couleur = "#E6F2FF", o = 0.45) => forme(liste.map(([x, y, rx, ry = 11]) => ellipse(x, y, rx, ry)).join(""), couleur, o, 10);

/** Points régulièrement espacés sur la courbe souple qui passe par `points`. Un 3e nombre est interpolé aussi. */
export function suivre(points, pas = 14, ferme = true) {
  const n = points.length;
  const p = (i) => (ferme ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const fin = [];
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / pas));
    for (let k = 0; k < m; k += 1) {
      const t = k / m;
      const q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      fin.push([q(0), q(1), (b[2] ?? 1) + ((c[2] ?? 1) - (b[2] ?? 1)) * t]);
    }
  }
  if (!ferme) fin.push([...points[n - 1].slice(0, 2), points[n - 1][2] ?? 1]);
  return fin;
}

/**
 * FOURRURE : un contour fermé (sens horaire) hérissé de touffes. Le 3e nombre d'un point règle la longueur des poils là
 * (0 = lisse). `couche` : penche les pointes le long du contour (> 0 : dans le sens du tracé).
 */
export function fourrure(points, l = 14, { pas = 18, graine = 1, couche = 0.7 } = {}) {
  const a = alea(graine);
  const pts = suivre(points, pas);
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const [x, y, k] = pts[i];
    const [av, ap] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const long = Math.hypot(ap[0] - av[0], ap[1] - av[1]) || 1;
    const [tx, ty] = [(ap[0] - av[0]) / long, (ap[1] - av[1]) / long];
    const [mx, my] = [(x + ap[0]) / 2, (y + ap[1]) / 2];
    if (k > 0.05) {
      // une touffe : le dos bombé, puis le creux qui revient sous la pointe
      const h = l * k * a.entre(0.65, 1.25);
      const [px, py] = [mx + ty * h + tx * h * couche, my - tx * h + ty * h * couche];
      d += `Q${f(x + ty * h * 0.75)} ${f(y - tx * h * 0.75)} ${f(px)} ${f(py)}Q${f(mx + ty * h * 0.15 + tx * h * couche * 0.6)} ${f(my - tx * h * 0.15 + ty * h * couche * 0.6)} ${f(ap[0])} ${f(ap[1])}`;
    } else d += `L${f(ap[0])} ${f(ap[1])}`;
  }
  return `${d}Z`;
}

/** Petites mèches posées sur un pelage : [x, y, angle, longueur]. Une seule teinte, presque gratuites. */
export const poils = (liste, couleur, o = 0.6, w = 5) =>
  forme(liste.map(([x, y, a, l]) => { const [c, s] = [Math.cos((a * Math.PI) / 180) * l, Math.sin((a * Math.PI) / 180) * l]; return ruban([[x, y], [x + c * 0.5 - s * 0.12, y + s * 0.5 + c * 0.12], [x + c, y + s]], [w * 0.3, w, 0]); }).join(""), couleur, o, 0.6);

/** MEMBRE : bras ou jambe le long de points, bouts arrondis. Mêmes réglages que `relief`. */
export function membre(points, largeurs, mat, options = {}) {
  const n = points.length;
  const l = (i) => { const u = (i / (n - 1)) * (largeurs.length - 1); const k = Math.min(largeurs.length - 2, Math.floor(u)); return (largeurs[k] + (largeurs[k + 1] - largeurs[k]) * (u - k)) / 2; };
  const [g, d] = [[], []];
  const bout = (i, j) => { const [a, b] = [points[i], points[j]]; const m = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + ((a[0] - b[0]) / m) * l(i) * 0.85, a[1] + ((a[1] - b[1]) / m) * l(i) * 0.85]; };
  points.forEach(([x, y], i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(n - 1, i + 1)]];
    const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [(-(b[1] - a[1]) / m) * l(i), ((b[0] - a[0]) / m) * l(i)];
    g.push([x + nx, y + ny]);
    d.unshift([x - nx, y - ny]);
  });
  return relief(trace([...g, bout(n - 1, n - 2), ...d, bout(0, 1)]), mat, options);
}

/** Tout le dessin réduit de k, les pieds toujours sur y = 602 ; dx : glissement. */
export const recadre = (svg, k, dx = 0) => place(320 * (1 - k) + dx, 602 * (1 - k), svg, 0, k);

/** Croc ou griffe : base en (x, y), pointe à la distance l dans la direction `angle` (90 = vers le bas). */
export const croc = (x, y, l, w, angle = 90, mat = MAT.lin) =>
  place(x, y, touche(`M${f(-w / 2)} -1H${f(w / 2)}Q${f(w * 0.45)} ${f(l * 0.5)} 0 ${f(l)}Q${f(-w * 0.5)} ${f(l * 0.5)} ${f(-w / 2)} -1Z`, mat), angle - 90);
/** Rangée de petites dents blanches d'un seul tenant : points de la gencive ; `h` : hauteur (négative : vers le haut). */
export const dents = (points, h, couleur = "#FFFDF4") => {
  const pts = suivre(points, 9, false);
  return amas(pts.slice(0, -1).map(([x, y], i) => trace([[x, y, 1], [(x + pts[i + 1][0]) / 2, (y + pts[i + 1][1]) / 2 + h * (i % 3 === 1 ? 1.15 : 0.9), 1], [...pts[i + 1].slice(0, 2), 1]])).join(""), couleur);
};

/** Patte griffue posée au sol, pointe à gauche ; talon en (x, y). l : longueur. Une seule par matière, copiée. */
export function patte(x, y, l, mat, { griffes = MAT.lin } = {}) {
  const doigt = relief(ellipse(0, 0, 17, 15), mat, { rond: 5, contre: 2 }) + touche("M-16 -5Q-26 -1 -31 9Q-20 11 -11 7Z", griffes);
  const un = motif(doigt);
  return motif(relief(trace([[14, 0, 1], [17, -46], [-20, -52], [-62, -31], [-88, -13], [-86, 0, 1]]), mat, { rond: 10, contre: 3 }) + un(-84, -13) + un(-60, -14) + un(-34, -14))(x, y, 0, l / 100);
}

/** Main ou patte refermée, vue de côté, doigts vers la gauche : `n` doigts épais. Tient un manche vertical en (0, 0). */
export function griffe(x, y, mat, { ech = 1, angle = 0, n = 4, ongles } = {}) {
  const un = motif(touche(gelule(-20, 0, 12, -1, 15), mat) + forme(ruban([[-20, 7], [0, 8], [14, 6]], [0, 2.4, 0]), mat[0], 0.5, 0.7) + (ongles ? touche("M-26 -5Q-35 -3 -38 3Q-30 7 -23 5Z", ongles) : ""));
  return place(x, y, relief(trace([[-4, -30], [22, -32], [38, -14], [38, 14], [24, 32], [-2, 30]]), mat, { rond: 8, contre: 3 }) + Array.from({ length: n }, (_, i) => un([1, -3, -1, 4][i % 4], -21 + i * (n === 4 ? 14 : 19))).join(""), angle, ech);
}

/** ŒIL de créature, léger : globe, iris, paupière de peau en pente. Pour les groupes ; un être seul mérite `grosOeil`. */
export function oeil(x, y, r, mat, { iris = "#F4C63A", ouvert = 0.6, regard = [-0.32, 0.1], pente = 0, pupille = 0.42 } = {}) {
  const [ix, iy, ri] = [regard[0] * r, regard[1] * r, r * 0.58];
  const bas = -r + 2 * r * (1 - ouvert);
  const k = Math.sqrt(Math.max(0, 1 - (bas / r) ** 2)) * r;
  return place(
    x,
    y,
    forme(ellipse(0, r * 0.1, r * 1.25, r * 1.18), mat[0], 0.6, r * 0.14) +
      forme(ellipse(0, 0, r), ronde(0.62, 0.6, 0.72, ["#FFFFFF", [0.55, "#F4F0FF"], [1, "#A79FD6"]])) +
      forme(ellipse(ix, iy, ri), ronde(0.5, 0.78, 0.8, [melange(iris, "#FFFFFF", 0.7), [0.45, iris], [0.9, melange(iris, PAL.ombre, 0.6)]])) +
      forme(ellipse(ix, iy, ri * pupille), "#241A4C") + forme(ellipse(ix + ri * 0.36, iy - ri * 0.3, ri * 0.26), "#FFFFFF") +
      touche(`M${f(-k - r * 0.12)} ${f(bas)}A${f(r * 1.1)} ${f(r * 1.12)} 0 ${bas > 0 ? 1 : 0} 1 ${f(k + r * 0.12)} ${f(bas)}Q0 ${f(bas - r * 0.12)} ${f(-k - r * 0.12)} ${f(bas)}Z`, mat) +
      forme(ruban([[-k - r * 0.12, bas], [0, bas - r * 0.04], [k + r * 0.12, bas]], [1, r * 0.13, 1]), PAL.ombre, 0.85, 0.4),
    pente,
  );
}

/** Botte de cuir, tournée à gauche : cheville en (x, y - h), semelle sur y. */
export function botte(x, y, h, l, mat = MAT.cuir, { revers = true } = {}) {
  const w = l * 0.46;
  return (
    relief(trace([[x - w * 0.62, y - h, 1], [x + w * 0.62, y - h, 1], [x + w * 0.66, y - h * 0.4], [x + w * 0.74, y - 3, 1], [x - l * 0.7, y - 3, 1], [x - l * 0.74, y - h * 0.24], [x - l * 0.46, y - h * 0.44], [x - w * 0.58, y - h * 0.56]]), mat, { rond: l * 0.12, contre: l * 0.035 }) +
    forme(trace([[x - l * 0.75, y - 5, 1], [x + w * 0.78, y - 5, 1], [x + w * 0.78, y + 2, 1], [x - l * 0.73, y + 2, 1]]), mat[0]) +
    (revers ? touche(gelule(x - w * 0.66, y - h, x + w * 0.68, y - h - 2, h * 0.24), mat) : "")
  );
}

/**
 * Tête humaine tournée vers la GAUCHE : le visage des héros en miroir, éclairé du bon côté. (x, y) = entre les yeux.
 * `apres` : cheveux, barbe, casque… peints par-dessus dans le même repère retourné. `entre` : entre peau et traits.
 */
export function teteGauche(x, y, ech, o = {}, { avant = "", entre = "", apres = "", angle = 0 } = {}) {
  const v = visage({ touches: 0, simple: true, lumiere: -130, ...o, sourcils: { poils: 0, epais: 9, ...o.sourcils }, yeux: { w: 22, h: 13, cils: 0.3, ...o.yeux } });
  return place(x, y, gros(avant + v.peau + (typeof entre === "function" ? entre(v.D) : entre) + v.traits + apres), angle, [-ech, ech]);
}

/** Coordonnées entières : un tiers du poids en moins, invisible quand le dessin est réduit de moitié. */
export const gros = (svg) => svg.replaceAll('<path d="', '<path data-gros d="');

/** Deux yeux qui luisent dans l'ombre d'une capuche : [x, y, l, h, angle]. */
export const yeuxLuisants = (liste, couleur) =>
  liste.map(([x, y, l, h, a = 0]) => lueur(x, y, l * 2.6, couleur, 0.75) + place(x, y, forme(trace([[-l, h * 0.2, 1], [-l * 0.2, -h], [l, -h * 0.5, 1], [l * 0.3, h]]), melange(couleur, "#FFFFFF", 0.55)) + forme(ellipse(-l * 0.1, 0, h * 0.62), "#FFFFFF"), a)).join("");

/** Cordage : deux tons torsadés. */
export const corde = (points, w = 6, mat = MAT.cuirClair) => {
  const d = trace(points, false);
  return fil(d, mat[0], w) + fil(d, mat[2], w * 0.72) + `<path d="${d}" fill="none" stroke="${mat[3]}" stroke-width="${w * 0.62}" stroke-dasharray="${w * 0.4} ${w * 0.95}"/>`;
};

/**
 * CAPUCHON vu de trois quarts, ouvert vers la gauche ; (0, 0) entre les yeux, large d'environ 180. `dedans` : ce qu'on voit
 * dans l'ombre (yeux, menton). `bec` : [x, y] de la pointe, qui retombe en arrière. Options de lumière : celles de `relief`.
 */
export function capuchon(mat, { bec = [122, -84], dedans = "", ombre = "#1C1444", galon = "", ...lumiere } = {}) {
  const ouverture = [[-52, 78], [-64, 10], [-52, -44], [-14, -70], [26, -50], [40, 4], [26, 60], [-10, 92]];
  const [bx, by] = bec;
  const dehors = [[-60, 96, 1], [-84, 46], [-86, -14], [-66, -74], [-18, -108], [34, -112], [bx * 0.72, by - 22], [bx, by, 1], [bx * 0.86, by + 48], [94, 8], [98, 58], [74, 104, 1]];
  const rebord = [...ouverture].reverse().map(([x, y], i) => (i === 0 || i === 7 ? [x, y, 1] : [x, y]));
  return (
    forme(trace(ouverture.map(([x, y]) => [x * 1.1, y * 1.08])), ombre) + dedans +
    relief(trace([...dehors, ...rebord]), mat, { rond: 14, contre: 4.5, ...lumiere, dedans: forme(ruban([[52, 96], [70, 30], [60, -40], [30, -92]], [4, 16, 14, 4]), mat[0], 0.5, 5) + forme(ruban([[84, 90], [84, 20], [bx * 0.8, by + 30]], [3, 10, 3]), mat[0], 0.4, 4) }) +
    (galon ? forme(ruban([...ouverture, ouverture[0]], [4, 6, 6, 6, 6, 6, 6, 6, 4]), galon, 0.9) : "")
  );
}

/** Contour commun de plusieurs boules [x, y, r] vues d'un centre : un nuage d'un seul tenant, sans traits intérieurs. */
export function contour(boules, cx, cy, n = 96) {
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const [ux, uy] = [Math.cos((i * 2 * Math.PI) / n), Math.sin((i * 2 * Math.PI) / n)];
    const loin = Math.max(...boules.map(([x, y, r]) => { const [dx, dy] = [x - cx, y - cy]; const p = dx * ux + dy * uy; const e = r * r - (dx * dx + dy * dy - p * p); return e < 0 ? 0 : p + Math.sqrt(e); }));
    d += `${i ? "L" : "M"}${Math.round((cx + ux * loin) * 10) / 10} ${Math.round((cy + uy * loin) * 10) / 10}`;
  }
  return `${d}Z`;
}
