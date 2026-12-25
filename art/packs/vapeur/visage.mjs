// Têtes de trois quarts, peintes par plans : un côté dans l'or, l'autre dans l'ombre sarcelle.
// Repère : centre (0,0) entre les yeux et le nez, tournée vers la droite ; crâne vers -108, menton vers 94.
import { G, aplat, boulon, cercle, coup, dans, flou, ligne, lisse, lueur, masse, mele, borne } from "./style.mjs";

let n = 0;
const clip = (pts, svg) => {
  n += 1;
  return `<clipPath id="v${n}"><path d="${lisse(pts).d}"/></clipPath><g clip-path="url(#v${n})">${svg}</g>`;
};

/** Contour du visage ; m : mâchoire (1 = moyenne), c : menton, j : pommette. */
const contour = ({ m = 1, c = 1, j = 1 }) => [
  [6, -92], [44, -78], [61, -50], [63.5, -26], [57.5, -9], [61 + 3 * j, 8], [57 + 2 * j, 32], [48 + 4 * m, 54], [40 + 3 * m, 72 + 4 * c], [27 + 4 * m, 86 + 7 * c], [10, 90 + 7 * c], [-9 - 5 * m, 82 + 6 * c], [-33 - 9 * m, 58 + 3 * c], [-48 - 9 * m, 30], [-60, 2], [-64, -34], [-50, -72], [-24, -90],
];

/** Un œil. cote : 1 = proche (grand), 0 = lointain (raccourci). */
function oeil(x, y, L, H, { iris, ouvert = 1, regard = [2, 0], cils = 0, g, brille = 0, lourd = 0, fard = "", trait = "#3b2436", pente = 2 }, loin) {
  const h = H * ouvert;
  const [a, b] = [[x - L / 2, y + (loin ? 0 : 1)], [x + L / 2, y + (loin ? pente * 0.5 : -pente * 0.2)]];
  const haut = [[x - L * 0.2, y - h * 0.86], [x + L * 0.18, y - h * 0.84]];
  const bas = [[x + L * 0.22, y + h * 0.56], [x - L * 0.18, y + h * 0.6]];
  const am = [[...a, 1], haut[0], haut[1], [...b, 1], bas[0], bas[1]];
  const R = H * 0.86;
  const [ix, iy] = [x + regard[0] * (loin ? 0.8 : 1), y - h * 0.12 + regard[1]];
  const clos = ouvert < 0.24;
  const blanc = clos
    ? ""
    : clip(am, aplat(cercle(x, y, L), mele("#fff5e2", g[2], 0.12)) + (brille ? lueur(ix, iy, R * 2.4, iris, 0.8) : "") +
        `<circle cx="${ix}" cy="${iy}" r="${R}" fill="${mele(iris, "#14233c", 0.55)}"/><circle cx="${ix}" cy="${iy + 0.4}" r="${R * 0.82}" fill="${iris}"/><ellipse cx="${ix - R * 0.1}" cy="${iy + R * 0.42}" rx="${R * 0.52}" ry="${R * 0.34}" fill="${mele(iris, "#fff3b0", 0.6)}"/>` +
        (brille ? `<circle cx="${ix}" cy="${iy}" r="${R * 0.95}" fill="${iris}"/><circle cx="${ix}" cy="${iy}" r="${R * 0.55}" fill="${mele(iris, "#ffffff", 0.75)}"/><circle cx="${ix}" cy="${iy}" r="${R * 0.26}" fill="#ffffff"/>` : `<circle cx="${ix}" cy="${iy}" r="${R * 0.43}" fill="#1c1a2e"/>`) +
        aplat([[a[0], a[1] - H], [b[0], b[1] - H], [b[0], y - h * 0.3], [x, y - h * 0.62], [a[0], y - h * 0.2]], mele(g[0], "#2c3f66", 0.4), 0.5) +
        `<circle cx="${ix + R * 0.36}" cy="${iy - R * 0.4}" r="${R * 0.27}" fill="#fff"/><circle cx="${ix - R * 0.4}" cy="${iy + R * 0.38}" r="${R * 0.12}" fill="#fff" opacity=".8"/>`);
  const pli = [[a[0] + 1, a[1] - h * 0.55 - 2], [x - L * 0.12, y - h * 0.9 - H * (0.42 - lourd * 0.2)], [x + L * 0.22, y - h * 0.84 - H * (0.38 - lourd * 0.2)], [b[0] - 1, b[1] - h * 0.35 - 2]];
  const cil = clos ? [a, [x - L * 0.15, y + H * 0.4], [x + L * 0.2, y + H * 0.42], b] : [[a[0] - 1.5, a[1] + 0.5], haut[0], haut[1], [b[0] + (loin ? 1 : 2), b[1] - (loin ? 0 : 0.6)]];
  let s = (fard ? aplat([a, ...pli, b, haut[1], haut[0]], fard, 0.75) : "") + coup(pli, H * 0.26, g[0], 0.6) + blanc;
  s += coup(cil, H * (0.4 + cils * 0.12), trait, 1, { debut: loin ? 0.5 : 0.35, fin: loin ? 0.35 : 0.5 });
  if (cils) {
    const s1 = loin ? 1 : -1;
    const [cx, cy] = loin ? b : a;
    s += coup([[cx - s1 * L * 0.16, cy - h * 0.5], [cx + s1 * 1.5, cy - h * 0.45], [cx + s1 * L * 0.17, cy - h * 0.75 - 1.5]], H * 0.3 * cils, trait);
  }
  if (!clos) s += coup([[a[0] + L * 0.12, y + h * 0.5], [x, y + h * 0.72], [b[0] - L * 0.1, y + h * 0.42]], H * 0.13, g[0], 0.65) + coup([[a[0] + L * 0.18, y + h * 0.62 + 2], [x, y + h * 0.8 + 2.6], [b[0] - L * 0.1, y + h * 0.5 + 2]], H * 0.18, g[3], 0.75);
  return s;
}

/**
 * Le visage entier (sans cheveux). Options : g (peau), forme {m,c,j}, yeux {iris, ouvert:[proche, loin], taille, regard,
 * cils, brille}, sourcils {c, ep, haut:[proche, loin], fronce:[…], arc}, nez {l, w, bosse}, bouche {sourire, ouvre, c, w},
 * joue (rose), age (0..1), rousseur, oreille, bas (dessin posé sous les traits : barbe, peintures).
 */
export function visage({ g = G.peauClaire, forme = {}, yeux = {}, sourcils = {}, nez = {}, bouche = {}, joue = 0.5, age = 0, rousseur = 0, oreille = 1, bas = "", fatigue = 0, sale = "" } = {}) {
  const f = contour(forme);
  const Y = { iris: "#4c9a63", ouvert: [1, 1], taille: 1, regard: [2, 0], cils: 0, ...yeux };
  const S = { c: "#4a2f35", ep: 8, haut: [0, 0], fronce: [0, 0], arc: 2, ...sourcils };
  const N = { l: 1, w: 1, bosse: 0, ...nez };
  const B = { sourire: 0.4, ouvre: 0, c: mele(g[1], "#b8404c", 0.45), w: 1, moue: 0, x: 0, ...bouche };
  const ny = 30 * N.l;
  let s = "";
  if (oreille) s += masse([[-56, -12], [-68, -20], [-78, -10], [-75, 12], [-65, 26], [-56, 18]], g, { val: -0.12, w: 5 }) + coup([[-60, -8], [-70, -10], [-70, 6], [-63, 14]], 4, g[0], 0.7);
  s += masse(f, g, { r: 62, w: 9, l: 22, contraste: 0.66, val: 0.02, jeu: 0.045, n: 2 });
  // Grand plan d'ombre : tempe, joue, mâchoire.
  s += clip(f,
    flou(aplat([[-80, -90], [-40, -78], [-46, -40], [-40, -8], [-46, 14], [-30, 36], [-20, 58], [0, 78], [10, 110], [-80, 110]], g[1], 0.8), 4) +
    flou(aplat([[-80, -60], [-60, -40], [-58, 10], [-50, 40], [-26, 72], [0, 108], [-90, 110]], g[0], 0.6), 6) +
    lueur(-24, 24, 27, "#e8695a", 0.42 * joue, 20) + lueur(47, 22, 17, "#e8695a", 0.42 * joue, 18) +
    // Orbites, fosse sous la pommette, reflet d'or sur le front et la joue.
    flou(aplat([[-46, -20], [-18, -28], [4, -20], [8, -6], [-14, 3], [-42, 2]], g[1], 0.5) + aplat([[22, -20], [44, -27], [60, -18], [56, 0], [32, 2]], g[1], 0.42), 4) +
    flou(aplat([[4, -78], [40, -70], [54, -44], [28, -38], [4, -46]], g[4], 0.4) + aplat([[40, 4], [59, 6], [55, 24], [42, 20]], g[4], 0.5), 5) +
    (age ? flou(aplat([[-44, 30], [-24, 38], [-16, 60], [-32, 56]], g[0], 0.32 * age) + aplat([[50, 32], [56, 34], [48, 56]], g[0], 0.25 * age), 3) : ""));
  s += clip(f, bas);
  if (rousseur) [[-34, 14], [-26, 19], [-18, 13], [-40, 20], [-30, 25], [-12, 20], [-22, 27], [2, 14], [42, 14], [48, 19], [52, 12], [44, 24], [10, 20], [-5, 12]].forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3) * 0.4}" fill="${mele(g[1], "#a8502f", 0.5)}" opacity=".75"/>`; });
  // Nez : plan d'ombre côté proche, dessous, narine, arête de lumière.
  const [w, bo] = [N.w, N.bosse];
  s += aplat([[13, -22], [18 + bo, -4], [23 + bo, 12], [28, ny - 5], [24, ny + 1], [13, ny + 3], [4 - 2 * w, ny + 1], [2 - 3 * w, ny - 6], [7 - w, ny - 13], [12, 4], [8, -12]], g[1], 0.6) +
    aplat([[3 - 2 * w, ny - 1], [12, ny - 2], [25, ny - 4], [31 + w, ny - 1], [22, ny + 5], [10, ny + 6]], g[0], 0.55) +
    coup([[8 - w, ny + 0.5], [13, ny - 1.5], [17, ny + 1.5]], 3.8, g[0], 0.95) + coup([[26, ny + 0.5], [30, ny - 1.5], [32 + w, ny + 0.5]], 3, g[0], 0.8) +
    coup([[1 - 3 * w, ny + 1], [-1 - 3 * w, ny - 6], [4 - 2 * w, ny - 11]], 2.6, g[0], 0.55) +
    coup([[20, -16], [24 + bo, 0], [28 + bo * 0.5, 14], [31, ny - 9]], 6.5, g[4], 0.75, { debut: 0.4, fin: 0.7 }) + `<ellipse cx="29" cy="${ny - 9}" rx="3.2" ry="2.8" fill="${mele(g[4], "#fffaf0", 0.5)}" opacity=".6"/>`;
  // Bouche.
  const [q, ou, by] = [B.sourire, B.ouvre, 53 + B.moue + (N.l - 1) * 16];
  const [x1, x2, xm] = [17 + B.x - 24 * B.w, 17 + B.x + 21 * B.w, 19 + B.x];
  const [g1, g2] = [[x1, by - q * 6], [x2, by - q * 6.5 + (B.coin ?? 0)]];
  const mil = [[x1 + 10, by + q * 1.6], [xm, by + q * 2.4 + 0.5], [x2 - 8, by + q * 1.2]];
  if (ou) {
    s += aplat([[...g1, 1], ...mil, [...g2, 1], [x2 - 7, by + 5 + ou * 9], [xm - 1, by + 8 + ou * 12], [x1 + 9, by + 5 + ou * 9]], "#6d2b3c") +
      aplat([[g1[0] + 3, g1[1] + 1, 1], ...mil.map(([x, y]) => [x, y + 0.5]), [g2[0] - 3, g2[1] + 1, 1], [x2 - 8, by + 3 + ou * 4], [xm, by + 4.5 + ou * 5], [x1 + 10, by + 3 + ou * 4]], "#fff6e4") +
      coup([[x1 + 9, by + 7 + ou * 11], [xm, by + 12 + ou * 12], [x2 - 8, by + 7 + ou * 11]], 6 * (B.levre ?? 1), B.c, 0.9);
  } else {
    s += aplat([[...g1, 1], [xm - 8, by - 5.5 * (B.levre ?? 1)], [xm + 1, by - 4 * (B.levre ?? 1)], [xm + 7, by - 5.5 * (B.levre ?? 1)], [...g2, 1], ...mil.slice().reverse()], mele(B.c, g[0], 0.4), 0.85) +
      aplat([[g1[0] + 5, g1[1] + 2], ...mil, [g2[0] - 4, g2[1] + 2], [x2 - 9, by + 7 * (B.levre ?? 1)], [xm, by + 9.5 * (B.levre ?? 1)], [x1 + 11, by + 7 * (B.levre ?? 1)]], B.c, 0.8) +
      coup([[xm - 3, by + 5.5], [xm + 6, by + 6], [xm + 12, by + 4.5]], 3 * (B.levre ?? 1), g[4], 0.6);
  }
  s += coup([g1, ...mil, g2], 3.6, mele(g[0], "#4a1c33", 0.55), 1, { debut: 0.7, fin: 0.7 }) + coup([[g1[0] - 1, g1[1] - 3.5], [g1[0] - 2.5, g1[1]], [g1[0] - 1, g1[1] + 3.5]], 2.6, g[0], 0.5) +
    coup([[xm - 10, by + 15 + ou * 12], [xm, by + 17.5 + ou * 12], [xm + 10, by + 15 + ou * 12]], 5, g[1], 0.7);
  if (q > 0.6 || age) s += coup([[-5, ny - 4], [-13, 40], [x1 - 6, by + 1]], 3.4, g[0], 0.22 + 0.4 * age) + coup([[36, ny - 2], [44, 42], [x2 + 4, by]], 2.8, g[0], 0.2 + 0.35 * age);
  // Yeux et sourcils.
  const T = Y.taille;
  s += oeil(-19, -7, 33 * T, 12.5 * T, { ...Y, ouvert: Y.ouvert[0], g }, 0) + oeil(41, -8, 25 * T, 12 * T, { ...Y, ouvert: Y.ouvert[1], g }, 1);
  if (age || fatigue) s += coup([[-36, 6], [-20, 12], [-6, 6]], 3, g[0], 0.4 * Math.max(age, fatigue)) + coup([[32, 6], [42, 10], [52, 5]], 2.6, g[0], 0.4 * Math.max(age, fatigue));
  if (age) s += coup([[-44, -8], [-52, -12]], 2, g[0], 0.5 * age) + coup([[-44, -3], [-53, 0]], 2, g[0], 0.5 * age) + coup([[-24, -56], [6, -60], [40, -54]], 2.6, g[0], 0.35 * age) + coup([[-18, -66], [10, -70], [38, -64]], 2.2, g[0], 0.25 * age);
  const [h1, h2] = S.haut;
  const [k1, k2] = S.fronce;
  s += coup([[-41, -24 - h1], [-26, -30 - h1 - S.arc], [-10, -28 - h1 + k1 * 0.6], [2, -22 - h1 + k1]], S.ep, S.c, 1, { debut: 0.3, fin: 0.55, ventre: 0.6 }) +
    coup([[25, -22 - h2 + k2], [36, -28 - h2 + k2 * 0.6], [48, -30 - h2 - S.arc * 0.8], [59, -23 - h2]], S.ep * 0.92, S.c, 1, { debut: 0.6, fin: 0.15, ventre: 0.35 }) +
    coup([[-30, -31 - h1 - S.arc * 0.8], [-14, -29 - h1 + k1 * 0.5]], S.ep * 0.3, mele(S.c, g[3], 0.45), 0.8);
  if (k1 + k2 > 6) s += coup([[11, -30], [12, -20]], 2.4, g[0], 0.5) + coup([[20, -30], [19.5, -21]], 2, g[0], 0.4);
  return s + sale;
}

/** Cou, avec l'ombre du menton. */
export const cou = (g, { w = 1, y = 128, x = 0 } = {}) =>
{
  const f = [[-40 * w + x, 30, 1], [38 * w + x, 34, 1], [36 * w + x, 80], [46 * w + x, y], [0 + x, y + 26], [-58 * w + x, y], [-42 * w + x, 78]];
  return masse(f, g, { r: 40, contraste: 0.8, val: -0.08, w: 9 }) + clip(f, flou(aplat([[-60 * w, 30], [50 * w, 50], [38 * w, 100], [6, 112], [-24, 106], [-60 * w, 84]], g[0], 0.8), 4)) + coup([[24 * w, 104], [18, 124], [8, 142]], 4, g[0], 0.4);
};

/** Pansement et bandage du blessé (repère de la tête). */
export const pansement = (x = -27, y = 26, r = -18) => `<g transform="translate(${x} ${y}) rotate(${r})">${aplat([[-15, -6], [15, -6], [18, 0], [15, 6], [-15, 6], [-18, 0]], "#f6e3bd")}${aplat([[-5, -5], [5, -5], [5, 5], [-5, 5]], "#fff6dd")}${[[-11, -2], [-11, 2], [11, -2], [11, 2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1" fill="#c99a6a"/>`).join("")}</g>`;
export const bandeau = (haut = -62, bas = -38, noeud = 1) => {
  const p = [[-66, haut + 8], [-20, haut - 4], [30, haut - 3], [62, haut + 6], [65, bas - 2], [30, bas - 6], [-20, bas - 7], [-67, bas + 4]];
  return masse(p, G.lin, { sens: 4, w: 5, contraste: 0.9 }) + ligne([[-66, haut + 17], [-10, haut + 5], [40, haut + 10], [64, haut + 14]], G.lin[0], 1.6, 0.6) + ligne([[-60, bas], [-30, haut + 2]], G.lin[0], 1.6, 0.5) + ligne([[10, bas - 6], [44, haut]], G.lin[0], 1.6, 0.5) +
    (noeud ? masse([[-64, haut + 10], [-84, haut + 4], [-104, haut + 22], [-96, haut + 34], [-78, haut + 26]], G.lin, { w: 4 }) + masse([[-64, haut + 18], [-80, haut + 34], [-90, haut + 58], [-76, haut + 60], [-62, haut + 34]], G.lin, { w: 4 }) : "");
};
export const cicatrice = (pts, g) => coup(pts, 4.5, g[4], 0.9) + coup(pts.map(([x, y]) => [x - 1.6, y + 1]), 2, g[0], 0.5);
/** Plaque de prothèse au visage : œil-lentille ou tempe rivetée. */
export const tempe = (g = G.laiton) => masse([[-66, -36], [-48, -44], [-40, -26], [-46, -6], [-50, 16], [-62, 12]], g, { plat: 0.6, contraste: 1.3, biseau: 2, w: 5 }) + [[-54, -34], [-48, -18], [-56, 4]].map(([x, y]) => boulon(x, y, 2.6, g)).join("");
export { dans, borne };
