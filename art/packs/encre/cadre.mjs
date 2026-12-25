// Les cadres : un anneau (trou de rayon 212, matière 212 → 246, ornements → 256) qui raconte les points de vie.
import * as S from "./style.mjs";
const { M, ENCRE, forme, trait, aplat, place, contour, rivet, teinter } = S;

const RAD = Math.PI / 180;
const C = 256;
const sur = (a, r, vif) => [C + Math.cos(a * RAD) * r, C + Math.sin(a * RAD) * r, vif ? 1 : 0];

/** Morceau d'anneau de a0 à a1 (degrés). casse0 / casse1 : bouts brisés en zigzag. crans : dents de rouage dehors. */
function morceau(a0, a1, { r0 = 216, r1 = 242, casse0, casse1, crans } = {}) {
  const p = [];
  const bout = (a, sens, casse) => (casse ? [0, 0.25, 0.5, 0.75, 1].map((t, i) => sur(a + sens * [0, 3.4, 0.4, 4.2, 1][i], r1 + (r0 - r1) * t, 1)) : [sur(a, r1, 1), sur(a, r0, 1)]);
  const debut = bout(a0, 1, casse0).reverse();
  p.push(...debut);
  if (crans) {
    for (let a = Math.ceil((a0 + 6) / 10) * 10; a <= a1 - 6; a += 10) p.push(sur(a - 2.9, r1, 1), sur(a - 2, r1 + 9, 1), sur(a + 2, r1 + 9, 1), sur(a + 2.9, r1, 1));
  } else for (let a = a0 + 15; a < a1 - 8; a += 15) p.push(sur(a, r1));
  p.push(...bout(a1, -1, casse1));
  for (let a = a1 - 15; a > a0 + 8; a -= 15) p.push(sur(a, r0));
  return p;
}
const arc = (a0, a1, r) => Array.from({ length: 7 }, (_, i) => sur(a0 + ((a1 - a0) * i) / 6, r));

// Pour chaque bande : les morceaux [début, fin, bout de gauche cassé, bout de droite cassé, écart, rotation].
const MORCEAUX = {
  intact: [[-88, 2], [2, 92], [92, 182], [182, 272]],
  raye: [[-88, 2], [2, 92], [92, 182], [182, 272]],
  brise: [[-88, 20, 0, 1], [55, 92, 1, 0, 3, 2], [92, 182], [182, 232, 0, 1], [244, 272, 1, 0]],
  grave: [[-88, -36, 0, 1], [-14, 24, 1, 1, 5, 2], [58, 112, 1, 1, 3, -2], [126, 196, 1, 1], [212, 272, 1, 0]],
};
const USURE = { intact: ["#ffffff", 0], raye: ["#6a5060", 0.26], brise: ["#5e4250", 0.4], grave: ["#4a2440", 0.52] };

export function frame({ band = "intact", tier = "simple" } = {}) {
  S.dessin();
  const orne = tier === "orne";
  const use = (m) => teinter(m, ...USURE[band]);
  const metal = use(orne ? M.laiton : M.acier);
  const plaque = use(orne ? M.cuivre : M.laiton);
  let s = "";
  if (band === "grave") {
    const g = S.radial(C, C, 256, [[0.8, "#ff3b2e", 0], [0.86, "#ff4a30", 0.85], [0.93, "#ff7a3a", 0.95], [1, "#ff3b2e", 0]]);
    s += `<defs>${g.def}</defs><path d="M256 0a256 256 0 1 0 .1 0zM256 48a208 208 0 1 1-.1 0z" fill="${g.url}"/>`;
  }
  for (const [a0, a1, c0, c1, ecart = 0, tourne = 0] of MORCEAUX[band]) {
    const milieu = (a0 + a1) / 2;
    const m =
      forme(morceau(a0, a1, { casse0: c0, casse1: c1, crans: orne }), metal.base, { w: 4, ombre: metal.ombre, decal: 9, lumiere: metal.vif, lisere: 3.4 }) +
      trait(arc(a0 + 5, a1 - 5, 229), [2.6, 2.6], metal.ombre) + trait(arc(a0 + 6, a1 - 6, 226.6), [1.4, 1.4], metal.clair);
    s += ecart || tourne ? place(m, { x: Math.cos(milieu * RAD) * ecart, y: Math.sin(milieu * RAD) * ecart, r: tourne, cx: C, cy: C }) : m;
  }
  // Reflets francs, en haut à droite : le métal reste vivant tant que le héros tient.
  if (band === "intact" || band === "raye") s += trait(arc(-72, -48, 235), [0, 6, 6, 0], "#fff") + trait(arc(-44, -38, 235), [0, 5, 0], "#fff") + trait(arc(120, 136, 222), [0, 4, 0], metal.vif);

  // Attaches rivetées aux quatre points cardinaux.
  const attaches = { intact: [2, 92, 182, 272], raye: [2, 92, 182, 272], brise: [92, 182, 272], grave: [92, 272] }[band];
  for (const a of attaches) {
    if (orne && (a === 272 || a === 92)) continue;
    s += place(forme("-15,-17! 15,-17! 12,17! -12,17!", plaque.base, { w: 4, ombre: plaque.ombre, decal: 6, lumiere: plaque.clair, lisere: 3 }) + rivet(0, 0, 6, metal), { x: sur(a - 2, 229)[0], y: sur(a - 2, 229)[1], r: a + 88 });
  }

  // Dégâts.
  const entaille = (a, l = 26, w = 6, dr = 0) => {
    const d = [sur(a - l * 0.16, 247 + dr), sur(a, 231 + dr), sur(a + l * 0.16, 213 + dr)];
    return trait(d, [0.5, w + 4, w + 4, 0.5]) + trait(d, [0, w, w * 0.8, 0], "#fffdf2");
  };
  const fele = (a, sens = 1, couleur = ENCRE) =>
    trait([sur(a, 248, 1), sur(a + 3 * sens, 239, 1), sur(a - 0.5 * sens, 231, 1), sur(a + 4.5 * sens, 223, 1), sur(a + 3 * sens, 211, 1)], [11, 8, 6, 5, 3], couleur) + S.fissure([sur(a - 0.5 * sens, 231), sur(a - 6 * sens, 228), sur(a - 9 * sens, 220)], 6, couleur) + S.fissure([sur(a + 3 * sens, 239), sur(a + 8 * sens, 235), sur(a + 11 * sens, 238)], 5, couleur);
  if (band === "raye") s += entaille(32, 46, 9) + entaille(40, 36, 8) + entaille(49, 44, 9) + entaille(212, 44, 9) + entaille(220, 34, 7) + entaille(300, 44, 9) + entaille(308, 36, 8) + ecaille(336, metal, 1.9) + ecaille(142, metal) + ecaille(243, metal);
  if (band === "brise") {
    s += fele(-34) + fele(134, -1) + fele(206) + fele(76, -1) + entaille(162, 40, 7) + entaille(-58, 36, 7) + ecaille(296, metal);
    s += place(forme("-10,-9! 4,-12! 12,2! 2,11! -11,6!", metal.base, { w: 3.6, ombre: metal.ombre, decal: 5, lumiere: metal.vif, lisere: 2.4 }), { x: sur(33, 234)[0], y: sur(33, 234)[1], r: 24, e: 1.1 }) + place(forme("-8,-7! 5,-9! 9,3! -4,9!", metal.base, { w: 3.4, ombre: metal.ombre, decal: 4, lumiere: metal.vif, lisere: 2 }), { x: sur(44, 243)[0], y: sur(44, 243)[1], r: 50, e: 0.8 });
  }
  if (band === "grave") {
    const braise = "#ffb347";
    for (const [a, k] of [[-62, 1], [4, -1], [84, 1], [160, -1], [240, 1]]) s += fele(a, k) + S.fissure([sur(a + 0.6, 243), sur(a + 3 * k, 237), sur(a, 231), sur(a + 4 * k, 224)], 2.6, braise);
    for (const [a, r, t, e] of [[-25, 238, 10, 0.8], [41, 230, 60, 1], [49, 242, 20, 0.6], [119, 236, 0, 0.7], [204, 234, 40, 0.8]]) s += place(forme("-10,-9! 4,-12! 12,2! 2,11! -11,6!", metal.base, { w: 3.6, ombre: metal.ombre, decal: 5, lumiere: "#ff9a5a", lisere: 3 }), { x: sur(a, r)[0], y: sur(a, r)[1], r: t, e });
  }
  if (orne) s += cadranBas(band, metal, plaque) + couronne(band, metal, plaque);
  return [S.calque("cadre", s)];
}

/** Un éclat de métal parti du bord : facette sombre et arête claire. */
function ecaille(a, m, k = 1) {
  const p = (d, r, bas = 0) => sur(a + d * k, 250 - (250 - r) * (0.6 + 0.4 * k) - bas, 1);
  return aplat([p(-7, 250), p(-3, 235), p(1, 238), p(3, 233), p(7, 250)], ENCRE) + trait([p(-6.4, 245), p(-3, 233), p(1, 236), p(3, 231), p(6.4, 245)], [1, 4, 4, 4, 1], m.vif);
}

/** En bas : un petit cadran et ses deux aiguilles, arrêtées quand tout va mal. */
function cadranBas(band, metal, plaque) {
  const x = C;
  const y = 485;
  const heure = { intact: [10, 9], raye: [9, 20], brise: [7, 40], grave: [6, 32] }[band];
  const aile = (k) => trait([[x + k * 18, y - 2], [x + k * 44, y - 4], [x + k * 70, y - 18]], [16, 13, 0]) + trait([[x + k * 18, y - 2], [x + k * 44, y - 4], [x + k * 66, y - 16]], [9, 7, 0], plaque.base) + trait([[x + k * 24, y - 4], [x + k * 44, y - 6], [x + k * 58, y - 12]], [0, 2.6, 0], plaque.vif);
  const aiguille = (t, l, w) => trait([[x, y], [x + Math.sin(t * 2 * Math.PI) * l, y - Math.cos(t * 2 * Math.PI) * l]], [w, 0.6]);
  return (
    aile(-1) + aile(1) + forme(S.ovale(x, y, 21), metal.base, { w: 4, ombre: metal.ombre, decal: 5, lumiere: metal.vif, lisere: 2.6 }) + S.cercle(x, y, 15.5, ENCRE) + S.cercle(x, y, 13.5, band === "grave" ? "#ffb08a" : "#fff8e2") +
    aiguille((heure[0] + heure[1] / 60) / 12, 8.5, 5) + aiguille(heure[1] / 60, 12, 4) + S.cercle(x, y, 2.6, "#c0392b") + (band === "brise" || band === "grave" ? S.fissure([[x - 12, y - 8], [x - 3, y - 4], [x + 2, y + 5], [x + 11, y + 7]], 3) : "")
  );
}

/** En haut : une petite couronne de laiton. Elle perd une pointe, puis penche. */
function couronne(band, metal, plaque) {
  const entiere = "-40,20! -44,-8! -25,3! -18,-16! -7,0! 0,-24! 7,0! 18,-16! 25,3! 44,-8! 40,20! 0,13";
  const cassee = "-40,20! -44,-8! -25,3! -18,-16! -7,0! 0,-24! 6,-1! 11,-4! 15,3! 20,-2! 25,5! 44,-8! 40,20! 0,13";
  const abimee = band === "brise" || band === "grave";
  const c =
    forme(abimee ? cassee : entiere, metal.base, { w: 4, ombre: metal.ombre, decal: 7, lumiere: metal.vif, lisere: 3 }) +
    [[-44, -9, 4.4], [0, -23, 5], [44, -9, 4.4], ...(abimee ? [[-18, -16, 4]] : [[-18, -16, 4], [18, -16, 4]])].map(([x, y, r]) => rivet(x, y, r, plaque)).join("") +
    S.contour("0,-4! 7,5 0,13! -7,5", { w: 2.6 }) + aplat("0,-4! 7,5 0,13! -7,5", band === "grave" ? "#ff5a45" : "#5fd8ff") + S.cercle(2, 3, 1.8, "#fff");
  return place(c, { x: C, y: 32, e: 1.08, r: band === "grave" ? 9 : band === "brise" ? -4 : 0 });
}
