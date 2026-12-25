// Morceaux de créatures : yeux, gueules, membres, têtes de hyène, corps de loup.
import { G, aplat, boulons, cercle, coup, flou, gouache, lentille, lisse, lueur, lumiere, masse, meches, mele, pose, rouage, tuyau } from "./style.mjs";

let n = 0;
/** Les adversaires regardent à gauche : la lumière leur vient de face, haut-gauche. */
export const adversaire = (fn, { tremble = 5, strie = 0.14, s = 1, x = 0 } = {}) => () => [{
  id: "corps",
  // Les panaches se fondent avant le bord de l'image.
  defs: `<linearGradient id="b-x"><stop offset="0" stop-color="#000"/><stop offset=".045" stop-color="#fff"/><stop offset=".955" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="b-y" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".045" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="b-m" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="640"><rect width="640" height="640" fill="url(#b-x)"/><rect width="640" height="640" fill="url(#b-y)"/></mask>`,
  svg: `<g mask="url(#b-m)"><g transform="translate(${x} ${600 - 600 * s}) scale(${s})">${gouache("g-corps", lumiere(fn, [-0.4, -0.6, 0.69]), { tremble, strie })}</g></g>`,
}];
export const ombre = (x, y, w, h = 20, o = 0.4) => flou(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#1a2f4a" opacity="${o}"/>`, 7);

/** Gros œil rond. paupiere : 0 ouvert → 1 fermé ; sourcil : inclinaison. */
export function oeil(x, y, r, { iris = "#e8a02c", paupiere = 0, bas = 0, regard = [-0.3, 0.1], g = G.cuir, sourcil = null, fente = 0, blanc = "#fff8e6", pupille = 0.4 } = {}) {
  n += 1;
  const [dx, dy] = [regard[0] * r, regard[1] * r];
  const R = r * 0.62;
  const pente = (sourcil ?? 0) * r;
  return (
    `<circle cx="${x}" cy="${y}" r="${r * 1.16}" fill="${g[0]}" opacity=".7"/><clipPath id="oe${n}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#oe${n})"><rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" fill="${blanc}"/>` +
    aplat([[x - r, y - r], [x + r, y - r], [x + r, y - r * 0.3], [x, y - r * 0.55], [x - r, y - r * 0.3]], mele(blanc, "#4a6a88", 0.45), 0.7) +
    `<circle cx="${x + dx}" cy="${y + dy}" r="${R}" fill="${mele(iris, "#26203a", 0.5)}"/><circle cx="${x + dx}" cy="${y + dy}" r="${R * 0.84}" fill="${iris}"/><ellipse cx="${x + dx}" cy="${y + dy + R * 0.42}" rx="${R * 0.5}" ry="${R * 0.3}" fill="${mele(iris, "#fff6c0", 0.6)}"/><ellipse cx="${x + dx}" cy="${y + dy}" rx="${R * (fente ? 0.2 : pupille)}" ry="${R * (fente ? 0.7 : pupille)}" fill="#1c1830"/><circle cx="${x + dx - R * 0.32}" cy="${y + dy - R * 0.38}" r="${R * 0.25}" fill="#fff"/>` +
    (paupiere ? aplat([[x - r * 1.1, y - r * 1.2, 1], [x + r * 1.1, y - r * 1.2, 1], [x + r * 1.1, y - r + paupiere * 2 * r + pente, 1], [x, y - r + paupiere * 2.1 * r], [x - r * 1.1, y - r + paupiere * 2 * r - pente, 1]], g[2]) + coup([[x - r * 1.05, y - r + paupiere * 2 * r - pente], [x, y - r + paupiere * 2.1 * r], [x + r * 1.05, y - r + paupiere * 2 * r + pente]], r * 0.17, g[0], 1, { debut: 0.8, fin: 0.8 }) : "") +
    (bas ? aplat([[x - r * 1.1, y + r * 1.2, 1], [x + r * 1.1, y + r * 1.2, 1], [x + r * 1.1, y + r - bas * 2 * r], [x, y + r - bas * 1.6 * r], [x - r * 1.1, y + r - bas * 2 * r]], g[1]) : "") + "</g>"
  );
}
/** Dent ou griffe : triangle courbe. */
export const croc = (x, y, l, w, r = 0, g = ["#8a8070", "#c9b896", "#f3e6c4", "#fff8e4", "#ffffff"]) => pose(() => masse([[-w / 2, 0, 1], [w / 2, 0, 1], [w * 0.28, l * 0.55], [w * 0.05, l, 1], [-w * 0.35, l * 0.5]], g, { w: 2.4 }), { x, y, r });
/** Membre organique : bras ou jambe, par points et demi-largeurs. */
export function membre(pts, w, g, o = {}) {
  const { poly } = lisse(pts, false);
  const [a, b] = [[], []];
  poly.forEach(([x, y], i) => {
    if (i % 2 && i !== poly.length - 1) return;
    const [p, q] = [poly[Math.max(0, i - 1)], poly[Math.min(poly.length - 1, i + 1)]];
    const m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const t = (i / (poly.length - 1)) * (w.length - 1);
    const k = Math.min(w.length - 2, Math.floor(t));
    const e = w[k] + (w[k + 1] - w[k]) * (t - k);
    a.push([x - ((q[1] - p[1]) / m) * e, y + ((q[0] - p[0]) / m) * e]);
    b.unshift([x + ((q[1] - p[1]) / m) * e, y - ((q[0] - p[0]) / m) * e]);
  });
  return masse([...a, ...b], g, o);
}
/** Patte posée au sol, à trois doigts, tournée vers la gauche. */
export const pied = (x, y, s, g, ongle = 1) => pose(() => masse([[26, -34], [34, 0], [28, 10], [-34, 10], [-48, 0], [-40, -14], [-16, -26], [0, -40]], g, { w: 7 }) + [[-40, 2], [-22, 5], [-3, 6]].map(([a, b]) => masse(cercle(a, b, 12, 9), g, { w: 4 }) + (ongle ? croc(a - 9, b, 11, 9, 60) : "")).join(""), { x, y, s });
/** Gros poing de créature (vers la gauche). */
export const poingBrute = (x, y, s, g, r = 0) => pose(() => masse([[-34, -26], [-10, -38], [26, -32], [38, 0], [28, 32], [-6, 38], [-34, 24]], g, { w: 8, val: -0.06 }) + [[-26, -22], [-33, -4], [-30, 14], [-20, 30]].map(([a, b], i) => masse(cercle(a, b, 15 - i, 11.5 - i * 0.6), g, { w: 4.5, val: 0.04 })).join("") + masse([[-24, -34], [2, -42], [16, -30], [4, -20], [-18, -18]], g, { w: 5 }), { x, y, s, r });
/** Rangée de rivets sur une plaque de réparation. */
export const plaque = (pts, g = G.cuivre, riv = 3.4) => masse(pts, g, { plat: 0.5, contraste: 1.3, biseau: 2 }) + boulons(pts.filter((_, i) => i % 2 === 0).map(([x, y]) => { const [cx, cy] = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]; return [x + (cx - x) * 0.24, y + (cy - y) * 0.24]; }), riv, G.laiton);

// ------------------------------------------------------------------------------------------- hyènes
export const HYENE = ["#5d3a34", "#94603a", "#cf9650", "#efc580", "#fff0c4"];
export const TACHE = ["#2f2230", "#4d3339", "#764b41", "#a07252", "#dcb688"];
const MUSEAU = ["#4a3238", "#6f4c46", "#9a7058", "#c9a07a", "#f3dcb0"];
/** Tête de hyène de profil trois quarts, museau vers la gauche. */
export function hyene({ g = HYENE, lunette = 0, gueule = 0.6, machoire = 0, casque = 0, iris = "#e2c23c" } = {}) {
  const or = (x, y, r, s) => pose(() => masse([[-20, 14], [-32, -24], [-22, -62], [2, -78], [24, -54], [28, -14], [18, 16]], g, { w: 6 }) + masse([[-10, 8], [-20, -22], [-12, -50], [4, -60], [16, -40], [16, -8]], ["#7a3a44", "#a8605a", "#d8917a", "#f2bd9c", "#ffe6cc"], { w: 5 }), { x, y, r, s });
  let s = or(46, -44, 28, 0.9) + meches([[[10, -44], [16, -70], [34, -84], [38, -104]], [[34, -40], [46, -64], [66, -70], [80, -88]], [[52, -20], [72, -34], [92, -30], [110, -40]], [[56, 10], [80, 8], [98, 20], [116, 20]]], TACHE, { n: 4, w: 13, val: (t) => 0.3 + 0.2 * t }) + or(-6, -46, -16, 1);
  s += masse([[6, -60], [44, -46], [64, -8], [56, 34], [22, 54], [-16, 46], [-40, 20], [-44, -20], [-26, -50]], g, { w: 8 }) + [[40, -22, 7], [50, 4, 6], [30, 24, 6], [18, -44, 5], [36, 40, 5]].map(([x, y, r]) => masse(cercle(x, y, r, r * 0.8), TACHE, { w: 3 })).join("");
  if (gueule) s += aplat([[-108, 26, 1], [-60, 24], [-14, 20], [4, 30, 1], [-20, 42 + gueule * 20], [-60, 44 + gueule * 26], [-96, 38 + gueule * 20]], "#6d2438") + masse([[-90, 42 + gueule * 14], [-60, 46 + gueule * 18], [-20, 38 + gueule * 12], [8, 28], [14, 48], [-20, 58 + gueule * 18], [-66, 62 + gueule * 22], [-96, 50 + gueule * 18]], machoire ? G.cuivre : MUSEAU, { w: 6 }) + [[-84, 44], [-68, 47], [-50, 47]].map(([x, y]) => croc(x, y + gueule * 14, -14, 9)).join("") + (machoire ? boulons([[-60, 54 + gueule * 18], [-24, 48 + gueule * 14], [4, 40]], 3.4) : "");
  s += masse([[-14, -26], [-54, -16], [-100, -8], [-118, 8], [-108, 26], [-60, 30], [-14, 28], [8, 8]], MUSEAU, { w: 7 }) + [[-96, 24], [-78, 27], [-56, 28], [-34, 26]].map(([x, y], i) => croc(x, y, i ? 12 : 17, 9)).join("") + masse([[-122, -10], [-104, -18], [-92, -6], [-100, 8], [-116, 8]], ["#17121f", "#2a2133", "#443649", "#75657a", "#cbbfd0"], { w: 4 }) + coup([[-104, 26], [-60, 31], [-14, 28], [8, 14]], 3, MUSEAU[0], 0.8);
  s += lunette ? coup([[-34, -30], [10, -30], [60, -20]], 11, G.cuir[1], 1, { debut: 0.9, fin: 0.9 }) + lentille(-20, -24, 22, { verre: ["#8a4a1c", "#f2a52e", "#fff0a0"] }) : oeil(-18, -22, 15, { iris, paupiere: 0.26, sourcil: -0.35, g: TACHE });
  if (!lunette) s += coup([[-42, -44], [-20, -44], [2, -34]], 9, TACHE[0], 1, { debut: 0.4 });
  if (casque) s += masse([[-34, -36], [-26, -70], [8, -84], [44, -70], [60, -36], [10, -46]], G.cuivre, { contraste: 1.3 }) + coup([[-40, -36], [10, -48], [64, -34]], 10, G.laiton[2], 1, { debut: 0.8, fin: 0.8 }) + boulons([[-22, -44], [10, -50], [42, -44]], 3.4);
  return s;
}

// ------------------------------------------------------------------------------------------- loups
export const LOUP = ["#2c3f5c", "#4b6684", "#7f9db0", "#bfd2d2", "#fbf8e8"];
/** Loup au galop vers la gauche, à demi réparé de cuivre. */
export function loup({ g = LOUP, phase = 0, gueule = 1, meca = 1 } = {}) {
  const j = phase
    ? [[[-70, 20], [-120, 66], [-168, 70]], [[-50, 26], [-86, 84], [-128, 104]], [[92, 6], [120, 60], [92, 104]], [[112, 0], [160, 46], [150, 102]]]
    : [[[-64, 24], [-90, 80], [-58, 116]], [[-50, 24], [-40, 86], [-6, 104]], [[96, 6], [146, 30], [196, 30]], [[104, 0], [170, 10], [214, -8]]];
  const patte = (p, devant, m) => (m ? tuyau([p[0], p[1]], 8, G.acier, { droit: 1 }) + tuyau([p[1], p[2]], 6.5, G.cuivre, { droit: 1, brides: [0.1, 0.9] }) + masse(cercle(p[1][0], p[1][1], 11), G.laiton) : membre(p, [20, 11, 7], g, { w: 6, val: devant ? 0 : -0.16 })) + masse([[p[2][0] + 8, p[2][1] - 9], [p[2][0] - 14, p[2][1] - 5], [p[2][0] - 22, p[2][1] + 6], [p[2][0] + 8, p[2][1] + 9]], m ? G.cuivre : g, { w: 4 });
  let s = patte(j[1], 0, 0) + patte(j[3], 0, 0);
  s += meches([[[120, -20], [160, -52], [210, -56], [256, -84]], [[124, -4], [168, -26], [216, -26], [262, -50]], [[120, 8], [160, 2], [204, 2], [244, -18]]], g, { n: 4, w: 19, val: (t) => 0.6 - 0.35 * t });
  s += masse([[-84, -34], [-40, -56], [20, -52], [84, -46], [128, -26], [130, 10], [100, 30], [50, 18], [0, 30], [-40, 46], [-78, 30], [-96, 0]], g, { w: 12, sens: (x, y) => 6 + y * 0.3, contraste: 1.15 });
  s += meches([[[-60, -50], [-30, -72], [6, -70], [34, -58]], [[-40, -46], [-10, -58], [30, -56], [60, -44]], [[-10, -44], [24, -50], [60, -46], [92, -34]]], g, { n: 3, w: 13, val: () => 0.18 }) + meches([[[-90, -10], [-84, 26], [-70, 46], [-74, 66]], [[-70, 0], [-58, 34], [-44, 48], [-42, 66]], [[-46, 4], [-34, 30], [-20, 38], [-12, 52]]], g, { n: 3, w: 12, val: () => 0.85 });
  if (meca) s += plaque([[20, -48], [84, -44], [92, -10], [60, 14], [16, 14], [6, -16]], G.cuivre, 3.6) + rouage(48, -16, 19, { dents: 9 }) + tuyau([[74, -40], [84, -66], [100, -74]], 6, G.cuivre, { brides: [0.9] });
  s += patte(j[0], 1, meca) + patte(j[2], 1, 0);
  // Tête tendue vers l'avant.
  s += pose(() =>
    masse([[34, -30], [26, -72], [50, -92], [66, -50], [62, -26]], g, { w: 6 }) + masse([[6, -34], [-2, -80], [22, -98], [40, -54], [36, -30]], g, { w: 6 }) + masse([[10, -40], [8, -72], [20, -84], [30, -54]], ["#4a3348", "#7a5060", "#ab7a7c", "#d8aa9c", "#f5dcc8"], { w: 4 }) +
    aplat([[-66, 20, 1], [-30, 18], [8, 14, 1], [0, 30 + gueule * 8], [-34, 34 + gueule * 14], [-62, 30 + gueule * 14]], "#7a2a40") + masse([[-62, 34 + gueule * 10], [-30, 34 + gueule * 12], [10, 20], [24, 30], [-4, 46 + gueule * 6], [-40, 48 + gueule * 12], [-64, 42 + gueule * 12]], meca ? G.acier : g, { w: 5 }) + [[-56, 38], [-42, 39], [-26, 37]].map(([x, y]) => croc(x, y + gueule * 9, -12, 7)).join("") +
    masse([[8, -44], [48, -38], [72, 0], [66, 40], [30, 44], [0, 28], [-34, 24], [-74, 20], [-82, 4], [-66, -8], [-36, -14], [-14, -34]], g, { w: 8, contraste: 1.1 }) + masse([[-80, 2], [-68, -6], [-58, 2], [-66, 12], [-78, 12]], ["#17121f", "#2a2133", "#443649", "#75657a", "#cbbfd0"], { w: 3 }) + [[-66, 20], [-50, 21], [-32, 21], [-16, 20]].map(([x, y], i) => croc(x, y, i ? 9 : 14, 7)).join("") +
    meches([[[40, 0], [52, 22], [48, 44], [60, 60]], [[56, -20], [74, 4], [78, 30], [90, 48]], [[60, -36], [84, -20], [96, 6], [110, 20]]], g, { n: 3, w: 12, val: (t) => 0.75 - 0.4 * t }) + coup([[-20, -22], [0, -20], [14, -10]], 8, g[0], 1, { debut: 0.3 }) + aplat([[-14, -10, 1], [0, -16], [12, -6, 1], [-2, -3]], "#ffe07a") + `<circle cx="-2" cy="-9" r="3.4" fill="#2a1a34"/>` + lueur(-2, -9, 20, "#ffd44a", 0.5) + (meca ? masse(cercle(34, 24, 10), G.laiton) : ""), { x: -112, y: -44 + phase * 6, r: phase ? 6 : -4 });
  return s;
}

