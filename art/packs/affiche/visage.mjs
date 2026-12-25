// Visages adultes et fins. Repère : centre de la tête en 0,0 ; sommet du crâne y = −100 ; menton y = +100.
// t : 0 = de face, 1 = de trois quarts, tourné vers la gauche. Le miroir se fait avec g(…, −1).
import { ENCRE, aplat, d, lerp, lueur, masse, nom, pts, rond, ruban, trait, traits } from "./style.mjs";

export const PEAUX = {
  claire: { c: "#FFE3CC", o: "#F3BE9F", l: "#B5614F", j: "#FF9E86", b: "#D9736A", b2: "#EE9A8C" },
  rose: { c: "#FFE9DA", o: "#F6C7B2", l: "#B5655A", j: "#FF9C93", b: "#DB6A70", b2: "#F2989A" },
  hale: { c: "#F6C79B", o: "#DD9A6C", l: "#96492F", j: "#F58A5E", b: "#C75F4B", b2: "#E58A70" },
  mate: { c: "#EDBE95", o: "#CF9670", l: "#8A4A38", j: "#E88C6A", b: "#B8654F", b2: "#D58C73" },
  brune: { c: "#C98A5E", o: "#A5653F", l: "#5F2F2A", j: "#E0805A", b: "#9C4A40", b2: "#C46C58" },
  noire: { c: "#9A6246", o: "#744231", l: "#40222B", j: "#C9694F", b: "#7C3A3C", b2: "#A9574E" },
};

const mel = (a, b, t) => pts(a).map((p, i) => { const q = pts(b)[i]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), ...(p[2] ? [1] : [])]; });

/** Contour du visage, interpolé entre la face et le trois quarts ; mach : mâchoire (0 fine, 1 large). */
export function contourVisage(t, mach = 0.4, long = 0) {
  const P = mel(
    "0,-98 -44,-84 -65,-42 -66,-6 -63,22 -54,54 -34,84 -12,99 12,99 34,84 54,54 63,22 66,-6 65,-42 44,-84",
    "10,-98 -34,-88 -58,-50 -56,-10 -60,16 -51,50 -40,79 -25,97 -2,100 28,86 55,52 66,20 70,-6 72,-42 58,-84",
    t,
  );
  const k = (mach - 0.4) * 1;
  [[5, -7, 3], [6, -13, 5], [7, -9, 3], [8, 9, 3], [9, 15, 6], [10, 11, 7]].forEach(([i, x, y]) => ((P[i][0] += x * k * (i < 7 ? 1 - 0.35 * t : 1)), (P[i][1] += y * k)));
  for (let i = 5; i <= 10; i += 1) P[i][1] += long * (i === 7 || i === 8 ? 1 : 0.5);
  return P;
}

/** Un œil. Repère : centre de l'œil ; coin externe à droite. */
function oeil({ w, c, ouv, gx, gy, cils, l, blanc = "#FFFDF6", fatigue, age, lueur }) {
  const h = 10.5 * ouv, b = 6.5 * Math.min(1, 0.55 + ouv * 0.45);
  const haut = [[-w, 3.5], [-w * 0.42, -h * 0.82], [w * 0.28, -h], [w, -1.5]];
  const bas = [[w, -1.5], [w * 0.5, b * 0.9], [-w * 0.3, b], [-w, 3.5]];
  const id = nom("o"), f = d([[...haut[0], 1], haut[1], haut[2], [...haut[3], 1], bas[1], bas[2]]);
  const rx = Math.min(9.6, w * 0.56), ix = gx * w * 0.36, iy = -1.2 + gy * 3;
  return (
    (ouv > 0.12
      ? `<clipPath id="${id}"><path d="${f}"/></clipPath><path d="${f}" fill="${blanc}"/><g clip-path="url(#${id})">` +
        `<ellipse cx="${ix}" cy="${iy}" rx="${rx}" ry="10" fill="${ENCRE}"/><ellipse cx="${ix}" cy="${iy + 0.6}" rx="${rx - 1.6}" ry="8.4" fill="${c[0]}"/>` +
        `<ellipse cx="${ix}" cy="${iy + 4.4}" rx="${rx * 0.62}" ry="4" fill="${c[1]}"/>` + (lueur ? "" : `<ellipse cx="${ix}" cy="${iy}" rx="${rx * 0.4}" ry="4.1" fill="${ENCRE}"/>`) +
        aplat([[-w, -14], [w, -14], [w, -h + 4], [w * 0.2, -h + 5], [-w * 0.5, -h * 0.7 + 5], [-w, 6]], "#6B5A9A", 0.32) +
        `<circle cx="${ix - rx * 0.34}" cy="${iy - 3.6}" r="2.7" fill="#fff"/><circle cx="${ix + rx * 0.36}" cy="${iy + 3.4}" r="1.4" fill="#fff"/></g>`
      : "") +
    trait([[-w - 1, 4.5], ...haut.slice(1, 3), [w + 1, -1.5], [w + 3 + cils * 4, -4 - cils * 3]], 4.2 + cils * 1.2, ENCRE, (u) => (u < 0.25 ? 0.25 + u * 2.4 : u < 0.8 ? 0.9 + (u - 0.25) * 0.3 : ((1 - u) / 0.2) ** 0.8 * 1.05)) +
    trait([[w * 0.95, 0.5], [w * 0.4, b + 0.4], [-w * 0.35, b + 0.8]], 1.5, l) +
    trait([[-w * 0.7, -h * 0.75 - 5], [w * 0.1, -h - 6.4], [w * 1.02, -h * 0.5 - 4.5]], 1.7, l) +
    (fatigue || age ? trait([[-w * 0.8, 10], [-w * 0.1, 14], [w * 0.6, 11]], 1.6, l, "fuseau", 0.8) : "") +
    (age ? trait([[w + 5, -1], [w + 12, -4]], 1.5, l) + trait([[w + 5, 3], [w + 12, 4]], 1.5, l) : "")
  );
}

/**
 * Le visage : { peau, traits, C (contour), t }. Tout ce qui se pose dessus (barbe, cheveux) vient après.
 * yeux : { c:[iris, clair], ouv, gx, gy, cils, clin (ouverture de l'œil proche), lueur } ; sourcil : { c, e, inc, h }
 * bouche : { s: sourire, l: largeur, ouv: 0..1, fard } ; nez : { l, bosse } ; age 0..1 ; joue : opacité.
 */
export function visage({ t = 1, peau = "claire", mach = 0.4, long = 0, yeux = {}, sourcil = {}, bouche = {}, nez = {}, age = 0, joue = 0.42, blesse, ombreFront = 1 } = {}) {
  const T = PEAUX[peau], C = contourVisage(t, mach, long), y = { c: ["#5B8F6A", "#A9DDA0"], ouv: 1, gx: -0.2, gy: 0, cils: 0, ...yeux };
  const s = { c: "#5A3A35", e: 6, inc: 0, h: 0, ...sourcil }, b = { s: 0.4, l: 1, ouv: 0, fard: 0, ...bouche }, n = { l: 0, bosse: 0, ...nez };
  if (blesse) (y.ouv *= 0.86), (y.clin = 0.42), (s.inc -= 5), (b.s = Math.min(b.s, -0.25));
  const pX = lerp(31, 21, t), pW = lerp(17.5, 17.5, t), lX = lerp(-31, -41, t), lW = lerp(17.5, 12.5, t), eY = 2;
  const m = [lerp(0, -25, t), 65 + long * 0.35], gw = lerp(23, 15, t) * b.l, dw = lerp(23, 24, t) * b.l, u = -7 * b.s;
  // Modelé en aplats : côté du visage, dessous du nez et de la lèvre, orbites.
  const bord = C.slice(9, 14);
  let modele =
    aplat([...bord.map((p) => [p[0] + 14, p[1] + 6]), [C[13][0] - 8, C[13][1]], [C[12][0] - 13, 0], [C[11][0] - 15, 26], [C[10][0] - 17, 48], [C[9][0] - 12, 80], [C[8][0] - 6, 97 + long]], T.o, 0.85) +
    lueur(lerp(37, 28, t), 38, 27, T.j, joue * 1.7) + lueur(lerp(-37, -47, t), 38, lerp(27, 20, t), T.j, joue * 1.7) +
    aplat([[lX - lW * 0.6, -8], [lX + 4, -15], [lX + lW + 5, -8], [lX + lW + 2, 1], [lX, -7]], T.o, 0.6) + aplat([[pX - pW - 5, -8], [pX, -16], [pX + pW, -9], [pX + 4, -8], [pX - pW - 2, 1]], T.o, 0.6);
  if (ombreFront) modele += aplat([[-80, -110], [90, -110], [84, -40], [40, -58], [0, -52], [-40, -60], [-76, -36]], T.o, 0.55 * ombreFront);
  // Nez.
  const nx = lerp(0, -40, t), nb = lerp(0, -27, t), ny = 40 + n.l;
  const dessous = aplat([[nx + lerp(-11, 1, t), ny + 5], [nx + lerp(0, 6, t), ny + 10], [nb + lerp(12, 14, t), ny + 6], [nb + lerp(4, 4, t), ny + 3]], T.o);
  const aile = lerp(12, 11, t);
  let traitsNez = t < 0.35
    ? trait([[-9, ny + 2], [-4, ny + 6.5], [4, ny + 6.5], [9, ny + 2]], 2.4, T.l) + trait([[-13, ny - 5], [-14, ny + 1], [-10, ny + 3]], 1.8, T.l) + trait([[13, ny - 5], [14, ny + 1], [10, ny + 3]], 1.8, T.l) + trait([[lerp(8, 0, t), -4], [6 + n.bosse, 14], [6, 28]], 1.8, T.l, "fuseau", 0.7)
    : trait([[lerp(-10, -25, t), -9], [lerp(-7, -27, t) - n.bosse, 8], [nx + 4 - n.bosse * 0.4, ny - 16], [nx, ny - 4], [nx + 3, ny + 4], [nx + 11, ny + 6]], 2.6, T.l, (v) => (v < 0.5 ? 0.35 + v : 1) * (v > 0.92 ? (1 - v) / 0.08 : 1)) +
      trait([[nb + aile - 1, ny - 6], [nb + aile + 3, ny + 1], [nb + aile - 2, ny + 5]], 2, T.l) + trait([[nx + 7, ny + 5], [nb + 4, ny + 3.5]], 2.2, T.l);
  // Bouche.
  const G = [m[0] - gw, m[1] + u], D = [m[0] + dw, m[1] + u * 1.05], mi = m[1] + 1.5;
  const levreC = b.fard ? T.b : T.b, op = b.fard ? 1 : 0.42;
  let bou = "";
  if (b.ouv > 0.05) {
    const h = 15 * b.ouv;
    bou += masse([[...G, 1], [m[0] - gw * 0.3, mi - 1], [m[0] + dw * 0.4, mi - 1], [...D, 1], [m[0] + dw * 0.45, mi + h], [m[0] - gw * 0.4, mi + h]], "#7A2F45", aplat([[G[0], G[1] - 3], [D[0], D[1] - 3], [D[0] - 5, mi + 4], [G[0] + 4, mi + 4]], "#FFFBF0") + aplat([[m[0] - gw * 0.5, mi + h + 4], [m[0], mi + h * 0.55], [m[0] + dw * 0.5, mi + h + 4]], "#E8837E"), 1.6);
  }
  const hl = b.fard ? 8 : 5;
  bou =
    aplat([[...G, 1], [m[0] - gw * 0.42, mi - hl * 0.85], [m[0] - 1, mi - hl * 0.55], [m[0] + dw * 0.35, mi - hl * 0.9], [...D, 1], [m[0] + dw * 0.3, mi + 0.6], [m[0] - gw * 0.3, mi + 0.6]], levreC, op) +
    aplat([[G[0] + 3, G[1] + 1, 1], [m[0], mi + 1 + 15 * b.ouv * 0.9], [D[0] - 4, D[1] + 1, 1], [m[0] + dw * 0.4, mi + hl + 2 + 14 * b.ouv], [m[0] - gw * 0.35, mi + hl + 2 + 14 * b.ouv]], b.fard ? T.b2 : T.b, b.fard ? 1 : 0.3) +
    bou +
    (b.ouv > 0.05 ? "" : trait([[G[0] - 1, G[1] - u * 0.2], [m[0] - gw * 0.45, mi + u * 0.1], [m[0], mi + 1], [m[0] + dw * 0.5, mi + u * 0.1], [D[0] + 2, D[1] - u * 0.2]], 2.8, b.fard ? "#7A2F3F" : T.l)) +
    trait([[D[0] + 3, D[1] - 4], [D[0] + 5, D[1] + 1], [D[0] + 2, D[1] + 5]], 1.6, T.l) +
    trait([[m[0] - gw * 0.4, mi + hl + 9 + 13 * b.ouv], [m[0] + 1, mi + hl + 10.5 + 13 * b.ouv], [m[0] + dw * 0.42, mi + hl + 8.5 + 13 * b.ouv]], 1.9, T.l, "fuseau", 0.7);
  // Yeux et sourcils.
  const base = { c: y.c, gy: y.gy, cils: y.cils, l: T.l, fatigue: blesse || y.fatigue, age: age > 0.4, lueur: y.lueur, blanc: y.lueur ? "#F2FBFF" : undefined };
  const yp = oeil({ ...base, w: pW, ouv: y.clin ?? y.ouv, gx: y.gx }), yl = oeil({ ...base, w: lW, ouv: y.ouv, gx: -y.gx });
  const sy = -23 - s.h, sr = (x, w, sg, k) =>
    `<path d="${ruban([[x - sg * w * 1.0, sy + 5 + s.inc * 0.7], [x - sg * w * 0.1, sy - 2 + s.inc * 0.1], [x + sg * w * 0.7, sy - 3 - s.inc * 0.5], [x + sg * w * 1.35, sy + 5 - s.inc * 0.6]], s.e * k, (v) => (v < 0.15 ? 0.55 + v * 3 : (1 - (v - 0.15) / 0.85) ** 0.6)).d}" fill="${s.c}"/>`;
  let rides = "";
  if (age) {
    rides += trait([[lerp(17, 1, t) + 13, 40], [D[0] + 9, 55], [D[0] + 10, 66]], 2 * age + 0.6, T.l, "fuseau", 0.75) + trait([[nx - lerp(17, 4, t), 42], [G[0] - 6, 56]], 1.4 * age + 0.4, T.l, "fuseau", 0.7);
    if (age > 0.5) rides += traits([[[lerp(-24, -40, t), -52], [lerp(0, -16, t), -55], [lerp(26, 18, t), -52]], [[lerp(-18, -34, t), -42], [lerp(0, -14, t), -45], [lerp(20, 12, t), -42]]], 1.6, T.l, "fuseau", 0.6);
  }
  const oreille = (x, k) => masse([[x, -12], [x + 9 * k, -18], [x + 16 * k, -8], [x + 12 * k, 12], [x + 3 * k, 24], [x - 5 * k, 18]], T.c, aplat([[x + 2 * k, -8], [x + 10 * k, -10], [x + 7 * k, 8], [x + 2 * k, 14]], T.o), 2.2) ;
  return {
    t, C, T, m, D, G,
    d: d(C),
    oreilles: oreille(lerp(64, 67, t), 1) + (t < 0.6 ? oreille(lerp(-64, -58, t), -1) : ""),
    peau: masse(C, T.c, modele + dessous, 2.4),
    traits: traitsNez + bou + g2(yl, lX, eY, -1) + g2(yp, pX, eY, 1) + sr(pX, pW, 1, 1) + sr(lX, lW, -1, 0.92) + rides,
  };
}
const g2 = (s, x, y, k) => `<g transform="translate(${x} ${y})${k < 0 ? " scale(-1 1)" : ""}">${s}</g>`;

/** Barbe suivant la mâchoire : l = longueur sous le menton ; rase : ombre de barbe seulement. */
export function barbe(v, c, o, { l = 8, rase, moustache = true, fils = 1 } = {}) {
  const { t, m } = v, C = v.C;
  const ext = [[C[11][0] + 2, C[11][1] - 14, 1], [C[10][0] + 3, C[10][1] + 2], [C[9][0] + 3, C[9][1] + 3 + l * 0.5], [C[8][0] + 2, C[8][1] + 2 + l], [C[7][0] - 1, C[7][1] + 2 + l], [C[6][0] - 3, C[6][1] + 2 + l * 0.4], [C[5][0] - 2, C[5][1]], [C[4][0], C[4][1] + lerp(-14, 8, t), 1]];
  const int = mel("-55,16 -46,42 -31,54 -26,66 -13,75 13,75 26,66 31,54 46,42 55,16", "-56,36 -52,46 -48,54 -43,64 -35,74 -14,76 0,65 6,54 38,40 60,16", t).map((p, i) => [p[0], p[1] + (i > 2 && i < 7 ? (m[1] - 65) : 0)]);
  if (rase) return `<clipPath id="${(rase = nom("b"))}"><path d="${v.d}"/></clipPath><g clip-path="url(#${rase})">${aplat([...ext, ...int], c, 0.32)}${aplat([[m[0] - 24, 52], [m[0], 48], [m[0] + 26, 52], [m[0] + 20, 60], [m[0] - 18, 60]], c, 0.28)}</g>`;
  let s = masse([...ext, ...int], c, aplat([...ext.map((p) => [p[0] + 8, p[1] + 4]), [C[4][0], 60], [C[6][0] + 8, 84], [m[0] + 6, 94 + l * 0.5], [C[9][0] - 8, C[9][1] - 8], [C[10][0] - 10, C[10][1] - 12]], o), 2.2);
  for (let i = 0; i < 7 * fils; i += 1) {
    const u = i / (7 * fils - 1), x = lerp(C[6][0] + 6, C[10][0] - 5, u), yy = lerp(84, 58, u ** 1.6) + l * 0.3;
    s += trait([[x + 3, yy - 13], [x + 2, yy - 3], [x - 3, yy + 7 + l * 0.35]], 1.8, ENCRE, "fuseau", 0.75);
  }
  if (moustache) {
    const [x, yy] = [m[0] - lerp(0, 2, t), m[1] - 12], a = lerp(30, 19, t), b = lerp(30, 31, t);
    s += masse([[x, yy + 1], [x - a * 0.55, yy + 1], [x - a, yy + 14], [x - a * 0.9, yy + 17], [x - a * 0.4, yy + 9], [x, yy + 8], [x + b * 0.4, yy + 9], [x + b * 0.92, yy + 17], [x + b, yy + 13], [x + b * 0.55, yy + 1]], c, aplat([[x - a, yy + 8], [x, yy + 6], [x + b, yy + 8], [x + b, yy + 20], [x - a, yy + 20]], o, 0.7), 1.9);
  }
  return s;
}

/** Profil tourné vers la gauche : { peau, traits }. */
export function profil({ peau = "claire", yeux = {}, sourcil = {}, bouche = {}, age = 0, long = 0, nez = 0, joue = 0.42, blesse } = {}) {
  const T = PEAUX[peau], y = { c: ["#5B8F6A", "#A9DDA0"], ouv: 1, cils: 0, gy: 0, ...yeux }, s = { c: "#5A3A35", e: 6, inc: 0, ...sourcil }, b = { s: 0.2, fard: 0, souffle: 0, ...bouche };
  if (blesse) (y.ouv = 0.4), (s.inc -= 4), (b.s = -0.3);
  const L = long, sf = b.souffle * 7;
  const C = pts(`22,-98 -22,-92 -52,-66 -62,-36 -62,-20 -56,-8 -66,14 ${-80 - nez},34 ${-80 - nez},41 -73,46 -61,48! -64,56 ${-67 - sf},61 -58,${66 + L * 0.3}! ${-65 - sf},71 -61,${77 + L * 0.5} -58,${82 + L * 0.6} -61,${91 + L} -55,${103 + L} -40,${107 + L} -8,${97 + L * 0.7} 26,74 38,40 60,10 84,-20 78,-66`);
  const h = 11 * y.ouv, id = nom("o"), f = d([[-55, 3 - h * 0.7], [-50, 3 - h], [-38, -h + 3], [-22, 5, 1], [-36, 9], [-51, 9]]);
  const oeilP =
    (y.ouv > 0.15
      ? `<clipPath id="${id}"><path d="${f}"/></clipPath><path d="${f}" fill="${y.lueur ? "#F2FBFF" : "#FFFDF6"}"/><g clip-path="url(#${id})"><ellipse cx="-50" cy="${1 + y.gy * 3}" rx="6" ry="9.6" fill="${ENCRE}"/><ellipse cx="-50.6" cy="${1.6 + y.gy * 3}" rx="4.8" ry="8" fill="${y.c[0]}"/><ellipse cx="-51" cy="${5 + y.gy * 3}" rx="3" ry="3.6" fill="${y.c[1]}"/><ellipse cx="-52" cy="${1 + y.gy * 3}" rx="2.4" ry="4" fill="${ENCRE}"/><circle cx="-50" cy="-2.5" r="2" fill="#fff"/></g>`
      : "") +
    trait([[-20, 6], [-36, 2 - h], [-49, 1.6 - h], [-57, 3 - h * 0.6], [-61 - y.cils * 3, 1 - h * 0.7 - y.cils * 2]].reverse(), 4.4 + y.cils, ENCRE) + trait([[-50, 10], [-38, 10.5], [-24, 6]], 1.6, T.l) + trait([[-50, -h - 3], [-38, -h - 3.6], [-22, -3]], 1.7, T.l) +
    (age > 0.4 ? traits([[[-14, 2], [-5, -2]], [[-14, 7], [-5, 9]], [[-48, 15], [-36, 18], [-26, 14]]], 1.6, T.l) : "");
  return {
    T, C, d: d(C),
    peau: masse(C, T.c, aplat(`100,-120 100,120 -50,${118 + L} -30,${100 + L} 4,84 16,50 30,20 40,-40`, T.o, 0.85) + lueur(-20, 36, 28, T.j, joue * 1.7) + aplat("-66,48 -44,46 -40,42 -52,40 -74,44", T.o) + aplat(`-64,79 -46,82 -42,${88 + L} -58,86`, T.o) + aplat("-80,-110 100,-110 80,-50 10,-52 -40,-62 -66,-40", T.o, 0.5) + aplat("-60,-12 -44,-17 -24,-10 -30,-4 -48,-8", T.o, 0.6), 2.4),
    traits:
      oeilP + trait([[-52, 45], [-50, 38], [-45, 38], [-43, 44]], 2.2, T.l) + trait([[-67, 45], [-61, 42], [-56, 44]], 2.6, T.l) +
      aplat(`-60,${66 + L * 0.3}! ${-69 - sf},61 -64,56 -52,60 -42,${66 - b.s * 6}!`, T.b, b.fard ? 1 : 0.4) + aplat(`-60,${66 + L * 0.3}! ${-66 - sf},71 -62,76 -50,73 -42,${66 - b.s * 6}!`, b.fard ? T.b2 : T.b, b.fard ? 1 : 0.3) +
      trait([[-62, 66 + L * 0.3], [-51, 67], [-40, 66 - b.s * 7]], 2.6, b.fard ? "#7A2F3F" : T.l) +
      `<path d="${ruban([[-60, -22 + s.inc * 0.6], [-46, -29], [-30, -28 - s.inc * 0.3], [-14, -19 - s.inc * 0.5]], s.e, (v) => (v < 0.15 ? 0.6 + v * 2.6 : (1 - (v - 0.15) / 0.85) ** 0.6)).d}" fill="${s.c}"/>` +
      (age ? trait([[-42, 44], [-34, 54], [-34, 66]], 1 + age, T.l, "fuseau", 0.8) + (age > 0.5 ? traits([[[-54, -56], [-36, -58], [-18, -54]], [[-56, -46], [-38, -48], [-22, -45]]], 1.6, T.l, "fuseau", 0.6) : "") : ""),
    oreille: masse("30,-8 41,-19 53,-10 49,10 38,23 30,16", T.c, aplat("36,-5 47,-7 43,8 35,14", T.o), 2.2) + trait("37,-8 45,-6 41,8", 1.6, T.l),
  };
}

/** Bandage de tête pour les blessés ; croix : petit pansement de joue. */
export const bandage = (s = "-64,-36 -20,-54 30,-52 74,-30", w = 20) =>
  `<path d="${ruban(s, w, "plein").d}" fill="#FFF4DF" stroke="${ENCRE}" stroke-width="2.2"/>` + [-0.45, 0.35].map((k) => trait(ruban(s, w, "plein").para(k).filter((_, i) => i % 5 === 0), 1.5, "#C9A98A")).join("") + trait(ruban(s, w, "plein").para(0).slice(10, 24).filter((_, i) => i % 4 === 0).map(([x, y], i) => [x, y + (i % 2 ? 6 : -5)]), 1.6, "#C9A98A");
export const pansement = (x, y, a = -20) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-13" y="-5.5" width="26" height="11" rx="5" fill="#F7C9A0" stroke="${ENCRE}" stroke-width="1.8"/><rect x="-4.5" y="-5" width="9" height="10" fill="#FFF4DF"/>${rond(-9, 0, 0.9, "#B87B52")}${rond(9, 0, 0.9, "#B87B52")}</g>`;
