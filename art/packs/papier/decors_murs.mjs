// Les décors bâtis ou couverts : la ville (coucher du soleil), la clairière (matin), le temple sous l'orage, le temple de la nuit.
import {
  P, alea, bourrelet, clair, collage, colonne, courbe, croissant, dans, degrade, disque, eclair, eclat, feuille, fil, flamme, fuseau, halo, herbe, lame, meches, nuage, plaque, poser, rocher, rouage, ruban, sombre, tissu, traceRouage, volume, volute,
} from "./style.mjs";
import { finir, lueur, plis } from "./bestiaire.mjs";
import { ciel, colline } from "./decors.mjs";
import { fanions, oiseaux } from "./decors_dehors.mjs";
import { dragonLointain } from "./fond.mjs";

const monter = (liste) => finir(liste, { w: 960, h: 540 });

// ---------------------------------------------------------------------------------------------------
/** La ville au coucher du soleil : l'horloge, les cheminées, un dirigeable qui rentre. */
export function ville() {
  const VITRE = "#ffe08a";
  const vitres = (liste, l = 9, h = 13) => feuille(liste.map(([x, y]) => plaque(x, y, l, h, 2)).join(""), VITRE, 0);
  // une maison : pignon vers nous ; (x, y) = le milieu du bas
  const maison = (x, y, l, h, c, toit, { f = [], chem = 0, ht = 2 } = {}) =>
    (chem ? feuille(plaque(x + chem - 7, y - h - l * 0.52, 14, l * 0.4, 1) + plaque(x + chem - 10, y - h - l * 0.54, 20, 7, 2), sombre(toit, 0.12), 1) : "") + volume(plaque(x - l / 2, y - h, l, h + 6, 1), c, { h: ht, dx: -5, dy: 0, t: 0.18 }) + volume(`M${x - l * 0.6} ${y - h + 5}L${x} ${y - h - l * 0.5}L${x + l * 0.6} ${y - h + 5}Z`, toit, { h: ht, dx: -4, dy: -5, t: 0.24 }) + vitres(f.map(([a, b]) => [x + a - 5, y - h + b]), 10, 15);
  const fume = (x, y, r, m = 1) => volute(x + 22 * m, y - 44, r, { sens: m, depart: 100, suite: [[x + 8 * m, y - 22], [x, y]], couleur: "#f3d3dc", e: r * 0.5 });
  const silhouettes = feuille("M-20 400V318H20V300L34 282L48 300V330H90V296H104V272L112 252L120 272V296H140V322H196V300L226 276L256 300V326H300V288H312V268H322V288H334V318H380V400ZM540 400V320H572V296L596 276L620 296V318H650V272L660 246L670 272V312H716V292H746V312H780V280L800 262L820 280V306H860V266L870 240L880 266V300H980V400Z", "#c98bb0", 1) + vitres([[60, 312], [112, 290], [220, 304], [318, 298], [592, 300], [656, 288], [796, 290], [866, 280], [730, 304]], 6, 9);
  // la tour de l'horloge
  const tour =
    volume(plaque(424, 172, 92, 250, 2), "#a884b8", { h: 2, dx: -7, dy: 0, t: 0.2 }) + feuille(plaque(424, 256, 92, 9, 1) + plaque(424, 340, 92, 9, 1), clair("#a884b8", 0.3), 1) + volume("M412 176L432 128H508L528 176Z", "#63609f", { h: 2, dx: -4, dy: -5 }) + volume("M438 132L470 44L502 132Z", "#63609f", { h: 2, dx: -5, dy: -5, t: 0.26 }) + feuille(plaque(468.5, 14, 3, 32, 1), P.laiton, 0) + poser(feuille("M-24 0C-14 -10 0 -8 8 -2L22 -12L20 2L30 8L12 8C2 14 -8 8 -24 8L-14 4Z", P.laiton, 1), 470, 22, 0, 0.9) +
    lueur(470, 212, 76, "#fff0a8", 0.7) + rouage(470, 212, 42, { dents: 20, creux: 5, moyeu: 0, h: 2 }) + feuille(disque(470, 212, 33), "#fff6d8", 0) + feuille(Array.from({ length: 12 }, (_, i) => disque(Math.round(470 + Math.cos((i * Math.PI) / 6) * 27), Math.round(212 + Math.sin((i * Math.PI) / 6) * 27), i % 3 ? 1.6 : 3)).join(""), "#a97b45", 0) + feuille(lame(470, 215, 470, 188, 6) + lame(468, 212, 488, 222, 6), P.nuit, 0) + vitres([[448, 284], [482, 284], [448, 306], [482, 306], [465, 364]], 11, 16);
  const quartier =
    maison(332, 418, 74, 72, "#b786a8", "#7a5f9f", { f: [[-14, 20], [14, 20], [-14, 46]], chem: 18 }) + maison(388, 422, 62, 50, "#c993a4", "#8c5f94", { f: [[-10, 16], [12, 16]] }) + maison(566, 420, 78, 78, "#b98bb4", "#6c5fa2", { f: [[-16, 22], [14, 22], [14, 50]], chem: -20 }) + maison(636, 422, 70, 54, "#cf98a2", "#94618f", { f: [[-12, 18], [12, 18]] }) +
    maison(256, 426, 92, 104, "#a87aa6", "#5f5a9c", { f: [[-22, 24], [6, 24], [-22, 58], [6, 58]], chem: 24 }) + maison(716, 426, 96, 110, "#a97ca9", "#5f5a9c", { f: [[-22, 26], [10, 26], [10, 62]], chem: -26 }) + fume(349, 306, 10) + fume(282, 268, 13, -1) + fume(546, 298, 10, 1) + fume(690, 262, 13, 1);
  // le dirigeable
  const dirigeable = poser(volume("M-92 0C-84 -36 -30 -44 10 -42C56 -40 92 -20 100 0C92 20 56 38 10 40C-30 42 -84 34 -92 0Z", "#f0a78c", { h: 2, dx: -5, dy: -7, t: 0.24 }) + feuille(fuseau(-90, 0, 98, 0, 26, -30) + fuseau(-90, 0, 98, 0, 20, 26), clair("#f0a78c", 0.3), 0) + feuille("M84 -10L120 -34L116 0L120 34L84 10Z", "#d97c7c", 1) + volume("M-30 52H34L26 72H-20Z", "#8c5f94", { h: 1, dx: -3, dy: -3 }) + `<path d="M-24 52L-30 36M28 52L36 36" stroke="#8c5f94" stroke-width="2.5"/>` + vitres([[-18, 56], [-3, 56], [12, 56]], 8, 7) + rouage(-40, 62, 10, { dents: 8, h: 1 }), 622, 118, -5, 0.78);
  const r = alea(3);
  const etoiles = Array.from({ length: 26 }, () => disque(r() * 960, r() * 130, 1 + r() * 1.3)).join("");
  const paves = Array.from({ length: 50 }, (_, i) => { const x = (i % 10) * 100 + (Math.floor(i / 10) % 2) * 50 + r() * 26 - 30; const y = 428 + Math.floor(i / 10) * 19; return plaque(Math.round(x), y, Math.round(34 + r() * 16), 9, 4); }).join("");
  const reverbere = (x, m) => lueur(x + 30 * m, 306, 78, "#ffe39a", 0.75) + feuille(plaque(x - 5, 296, 10, 166, 3) + plaque(x - 13, 450, 26, 14, 3), "#54508e", 2) + feuille(ruban([[x, 304], [x + 4 * m, 282], [x + 28 * m, 280]], 6), "#54508e", 1) + poser(feuille("M-13 -10H13L10 22H-10Z", "#fff0b8", 1) + feuille("M-17 -10L0 -24L17 -10Z", "#54508e", 1) + feuille(plaque(-12, 20, 24, 6, 2), "#54508e", 1), x + 30 * m, 302);
  return monter([
    ["ciel", ciel(["#5254a4", "#8f69b4", "#e58ea0", "#ffbe8c", "#ffe4ac"], { x: 556, y: 296, r: 58, couleur: "#fff3cc", anneau: "#f7c06e", lueur: "#ffeab0" }) + `<path d="${etoiles}" fill="#fff0e0" opacity=".8"/>` + croissant(326, 88, 24, "#fff0c4") + eclat(388, 52, 9) + eclat(262, 128, 8) + nuage(210, 176, 1.0, { couleur: "#c98cba" }) + nuage(800, 158, 1.1, { couleur: "#d98fb0" }) + nuage(380, 246, 0.6, { couleur: "#f7b7a4" }) + oiseaux([[398, 150, 0.5], [420, 138, 0.4]], "#6a5a9c")],
    ["lointain", silhouettes + dirigeable],
    ["ville", tour + quartier],
    ["place", feuille(plaque(-20, 390, 340, 22, 3) + plaque(648, 390, 340, 22, 3), "#8f78b4", 1) + colline([[60, 402], [300, 404], [500, 400], [720, 404], [900, 402]], "#b492c0") + feuille(paves, clair("#b492c0", 0.2), 0) + reverbere(232, -1) + reverbere(742, 1) + colline([[80, 520], [300, 524], [520, 522], [760, 526], [900, 518]], "#8f78b4", 3)],
    // les coulisses : deux façades de la rue
    ["coulisses", volume("M-20 -20H112V20L132 34H112V560H-20Z", "#6f5fa6", { h: 3, dx: -6, dy: 0 }) + volume("M980 -20H852V26L830 40H852V560H980Z", "#6f5fa6", { h: 3, dx: -4, dy: 0 }) + [[22, 96], [22, 300], [896, 120], [896, 324]].map(([x, y]) => feuille(plaque(x - 8, y - 8, 56, 84, 6), "#54508e", 1) + feuille(plaque(x, y, 40, 68, 4), VITRE, 0) + feuille(plaque(x + 18, y, 4, 68, 1) + plaque(x, y + 30, 40, 4, 1), "#54508e", 0)).join("") + fil(152, 0, 0) + feuille(plaque(108, 220, 58, 6, 2), P.fer, 1) + fil(148, 226, 240) + rouage(148, 262, 24, { dents: 12, h: 2 }) + bourrelet([[16, 180], [40, 176], [62, 182]], [10, 13], "#7fae8c", { h: 1, graine: 2 }) + feuille(disque(24, 172, 5) + disque(48, 168, 5) + disque(62, 176, 5), "#f2a0a8", 1) + fanions(126, 60, 420, -16, 24, ["#f2a0a8", "#ffd98a", "#8fb8d8"], 8) + fanions(836, 66, 560, -16, 24, ["#8fb8d8", "#f2a0a8", "#ffd98a"], 7)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** La clairière au matin : un cercle de pierres levées, des rais de soleil, et deux yeux dorés dans le feuillage. */
export function clairiere() {
  // un tunnel de feuillage : des feuilles trouées, de la plus claire à la plus sombre
  const trou = (rx, ry, c, graine, n, h) => {
    const g = alea(graine);
    const bosses = Array.from({ length: n }, (_, i) => { const a = ((i + (g() - 0.5) * 0.5) / n) * Math.PI * 2; return disque(480 + Math.cos(a) * (rx + 26), 236 + Math.sin(a) * (ry + 26), 28 + g() * 22); }).join("");
    return collage(`<path fill-rule="evenodd" d="M-40 -40H1000V580H-40Z${disque(480, 236, rx + 14, ry + 14)}" fill="${c}"/><path d="${bosses}" fill="${c}"/>`, h);
  };
  const tronc = (x, l, c, m = 1) => volume(`M${x - l * 0.5} 470C${x - l * 0.36} 330 ${x - l * 0.42} 160 ${x - l * 0.56} -20H${x + l * 0.5}C${x + l * 0.36} 160 ${x + l * 0.36} 330 ${x + l * 0.62} 470Z`, c, { h: 2, dx: -l * 0.14, dy: 0, t: 0.24 }) + feuille(lame(x + m * l * 0.3, 170, x + m * l * 1.9, 96, l * 0.36, -8 * m), c, 1);
  // une pierre levée : bosselée, penchée, moussue, chacune la sienne (forme : [[x, y] en demi-largeur et hauteur])
  const FORMES_P = [[[-1, 0], [-1.05, 0.4], [-0.7, 0.78], [-0.5, 1], [0.1, 0.94], [0.56, 0.72], [0.8, 0.36], [1, 0]], [[-1, 0], [-0.8, 0.5], [-0.86, 0.8], [-0.2, 0.92], [0.5, 1], [0.86, 0.66], [0.8, 0.3], [1.06, 0]], [[-1, 0], [-0.9, 0.36], [-0.56, 0.7], [0.1, 1], [0.5, 0.86], [0.72, 0.5], [0.96, 0.24], [1, 0]]];
  const menhir = (x, y, l, h, c, a, forme, signe = "") => {
    const pts = FORMES_P[forme].map(([u, v]) => [Math.round(u * l * 0.5), Math.round(-v * h)]);
    const d = courbe(pts, true, 0.42);
    return poser(volume(d, c, { h: 2, dx: -6, dy: -5, t: 0.26 }) + dans(d, feuille(disque(pts[3][0], -h, l * 0.5, h * 0.16) + disque(l * 0.42, -h * 0.02, l * 0.3, h * 0.12), "#93c47e", 0) + plis([[-l * 0.3, -h * 0.3, l * 0.02, -h * 0.24, 4, 3], [l * 0.05, -h * 0.72, l * 0.3, -h * 0.66, 4, 3]], sombre(c, 0.2))) + signe, x, y, a);
  };
  const PIERRE = "#b9b7cf";
  const gravure = "#eef6c8";
  const cercle_ =
    menhir(424, 372, 30, 92, clair(PIERRE, 0.34), -3, 0) + menhir(542, 372, 34, 86, clair(PIERRE, 0.34), 3, 1) + volume(courbe([[396, 296], [404, 276], [470, 270], [552, 268], [574, 280], [566, 300], [484, 298], [420, 304]], true, 0.4), clair(PIERRE, 0.38), { h: 2, dx: -3, dy: -5 }) + menhir(338, 390, 52, 132, clair(PIERRE, 0.14), -7, 2, croissant(0, -62, 11, gravure, 0)) + menhir(630, 392, 58, 92, clair(PIERRE, 0.14), 9, 1) + menhir(598, 400, 26, 40, clair(PIERRE, 0.2), -8, 0) + menhir(248, 424, 74, 104, PIERRE, 5, 0, eclair(-2, -48, 0.32, { couleur: gravure, h: 0 })) + menhir(724, 426, 72, 176, PIERRE, 7, 2, feuille(traceRouage(0, -84, 15, { dents: 9, moyeu: 5 }), gravure, 0)) + poser(menhir(0, 0, 40, 84, PIERRE, 0, 1), 300, 434, 82);
  const rayons = [[300, -20, 420, -20, 560, 430, 380, 430], [470, -20, 540, -20, 700, 420, 600, 420], [180, -20, 230, -20, 320, 430, 230, 430]].map(([a, b, c, d, e, f, g, h]) => `<path d="M${a} ${b}L${c} ${d}L${e} ${f}L${g} ${h}Z" fill="${degrade([["#fffbd8", 0.75], ["#fffbd8", 0]], 90)}"/>`).join("");
  const champignon = (x, y, t, c) => poser(feuille("M-6 0C-4 -12 -5 -18 -5 -24H6C6 -18 5 -10 8 0Z", "#fbeedb", 1) + volume("M-22 -20C-20 -40 20 -42 23 -21C10 -14 -10 -14 -22 -20Z", c, { h: 1, dx: -3, dy: -3 }) + feuille(disque(-7, -28, 3.4) + disque(6, -31, 2.8) + disque(12, -24, 2.4), "#fff6e4", 0), x, y, 0, t);
  const fougere = (x, y, t, m, c) => poser(feuille([[0, 0, 60, -56, 12, -16], [0, 0, 82, -22, 12, -14], [0, 0, 28, -74, 12, -8], [0, 0, -18, -66, 11, 6]].map((l) => lame(...l)).join(""), c, 1), x, y, 0, [t * m, t]);
  const papillon = (x, y, t, c, a) => poser(feuille("M0 0C-10 -20 -28 -20 -26 -4C-25 6 -10 6 0 2C10 6 25 6 26 -4C28 -20 10 -20 0 0ZM0 2C-8 6 -16 14 -10 18C-4 20 0 12 0 4C0 12 4 20 10 18C16 14 8 6 0 2Z", c, 1) + feuille(plaque(-1.5, -6, 3, 20, 1), "#5d4f7a", 0), x, y, a, t);
  const guetteur = poser(feuille(fuseau(-26, 0, 10, 4, 20, -2), "#2f6b66", 0) + feuille("M-24 0Q-8 -14 6 2Q-10 10 -24 0ZM30 0Q46 -14 58 0Q44 12 30 0Z", "#ffd96a", 0) + feuille(fuseau(-9, -8, -8, 7, 5, 0) + fuseau(44, -8, 43, 7, 5, 0), "#2c3f4a", 0), 0, 0);
  const r = alea(14);
  const fleurs = (n, y0, e) => Array.from({ length: n }, () => disque(r() * 960, y0 + r() * e, 2.2 + r() * 1.8)).join("");
  return monter([
    ["ciel", `<rect width="960" height="540" fill="${halo([["#fffce0", 1, 0], ["#f4f7c0", 1, 0.5], ["#cfe6a8", 1, 1]], 0.5, 0.42, 0.55)}"/>` + feuille(traceRouage(480, 196, 74, { dents: 26, creux: 7, moyeu: 60 }), "#f5dc8a", 1) + feuille(disque(480, 196, 56), "#fff3b8", 1)],
    ["lointain", trou(250, 176, "#c5e2a2", 3, 22, 1) + [[330, 22], [392, 15], [588, 17], [646, 24]].map(([x, l]) => tronc(x, l, "#a9c79a")).join("") + trou(330, 214, "#9fce98", 5, 22, 2)],
    ["pierres", colline([[80, 378], [300, 366], [480, 362], [660, 366], [880, 376]], "#cbe59c", 1) + cercle_],
    ["plaine", colline([[60, 430], [260, 424], [480, 416], [700, 424], [900, 430]], "#b2d98f") + rayons + `<path d="${fleurs(22, 432, 40)}" fill="#fffbe6"/><path d="${fleurs(12, 436, 40)}" fill="#f7b9c6"/>` + feuille(courbe([[396, 432], [480, 424], [566, 432], [552, 446], [480, 452], [408, 446]]), "#dff0b4", 0) + champignon(296, 462, 0.9, "#ee8f7c") + champignon(322, 468, 0.6, "#ee8f7c") + champignon(664, 464, 0.8, "#c99be0") + fougere(206, 470, 0.8, -1, "#6fb084") + fougere(766, 468, 0.86, 1, "#6fb084") + colline([[80, 502], [300, 512], [520, 506], [760, 514], [900, 498]], "#8cc389", 3) + herbe(360, 512, 0.6, "#6fb084") + herbe(610, 514, 0.6, "#6fb084")],
    // les coulisses : grands troncs, feuillage, et quelqu'un qui regarde
    ["coulisses", trou(430, 262, "#6fb48d", 8, 26, 3) + [[108, 60], [852, 64]].map(([x, l], i) => tronc(x, l, "#7c8f8c", i ? -1 : 1)).join("") + trou(500, 300, "#4f9a86", 11, 26, 3) + poser(guetteur, 838, 92, -8, 0.95) + `<path d="M-20 560V470C40 480 70 500 120 520C180 530 200 540 230 560ZM980 560V466C930 478 890 502 850 518C800 530 770 540 740 560Z" fill="#4f9a86"/>` + papillon(300, 190, 0.8, "#f6b6c4", -14) + papillon(660, 168, 0.66, "#ffe08a", 18) + fil(404, -10, 70, "#fffbe0") + rouage(404, 84, 14, { dents: 10, h: 1 }) + fil(566, -10, 44, "#fffbe0") + eclat(566, 54, 11, "#fffdf0") + champignon(120, 526, 1.1, "#ee8f7c") + champignon(156, 534, 0.8, "#ee8f7c") + fougere(870, 540, 1.2, -1, "#7cc09a")],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** Le temple oublié, contre la falaise : la tempête arrive de la mer, une bande de lumière tient encore. */
export function temple_tempete() {
  const MARBRE = "#f0dcc8";
  // des nuées qui pendent du ciel
  const plafond = (y, c, graine, bosse, h = 2) => { const g = alea(graine); let d = ""; for (let x = -30; x < 1000; x += bosse * (0.8 + g() * 0.5)) d += disque(x, y + bosse * (g() - 0.3) * 0.7, bosse * (0.7 + g() * 0.6)); return collage(`<path d="M-30 -40H990V${y + 4}H-30Z" fill="${c}"/><path d="${d}" fill="${c}"/>`, h); };
  const mer =
    feuille("M-30 344H990V480H-30Z", "#6fb0bc", 0) + feuille("M330 344H760L700 352H400Z", "#fff3c4", 0, 'opacity=".9"') +
    [[362, "#84c0c6", 4], [384, "#68a9b8", 9], [408, "#5698ae", 15]].map(([y, c, g]) => { const k = alea(g); let d = `M-30 ${y + 90}V${y}`; for (let x = -30; x < 990; x += 46) d += `Q${x + 14} ${Math.round(y - 12 - k() * 9)} ${x + 30} ${y - 2}T${x + 46} ${y}`; return feuille(`${d}V${y + 90}Z`, c, 1); }).join("") + feuille([[600, 372, 40], [700, 396, 50], [800, 376, 36], [640, 418, 46], [880, 404, 40]].map(([x, y, l]) => fuseau(x, y, x + l, y - 3, 5, -4)).join(""), "#eafaf4", 0);
  // le temple : cinq colonnes, un fronton fendu, l'éclair de Zékrom
  const temple =
    volume("M250 398L262 380H596L610 398Z", clair(MARBRE, 0.1), { h: 2, dx: -3, dy: -4 }) + volume(plaque(274, 366, 312, 18, 3), MARBRE, { h: 1, dx: -3, dy: -4 }) + feuille(plaque(306, 236, 200, 134, 2), "#56679c", 0) + lueur(430, 330, 90, "#ffe39a", 0.8) + flamme(430, 368, 0.42, { h: 1 }) + feuille(plaque(410, 352, 40, 16, 3), "#c9a98c", 1) +
    [[300, 126, false], [362, 126, false], [498, 126, false], [560, 84, true]].map(([x, h, casse]) => colonne(x, 368, h, 27, { couleur: MARBRE, casse })).join("") +
    volume("M276 238H520L530 226L522 214L532 206H276Z", MARBRE, { h: 2, dx: -3, dy: -5 }) + volume("M264 208L402 132L470 170L462 184L492 180L520 200L514 208Z", "#d9806c", { h: 2, dx: -4, dy: -6, t: 0.24 }) + feuille("M306 200L402 148L452 176L446 188L470 200Z", sombre(MARBRE, 0.12), 0) + eclair(398, 180, 0.32, { couleur: "#ffd95c", h: 1 }) + feuille(Array.from({ length: 10 }, (_, i) => plaque(282 + i * 24, 232, 12, 10, 2)).join(""), clair(MARBRE, 0.25), 1) + poser(volume("M0 0L96 -16L108 -4L100 12L6 22Z", MARBRE, { h: 2, dx: -3, dy: -4 }), 566, 392, 14) + bourrelet([[270, 372], [284, 364], [300, 372]], [7, 10], "#7fae98", { h: 1, graine: 3 });
  const falaise = volume("M-30 398H640L652 412L636 428L650 452L628 470L640 560H-30Z", "#8f93b8", { h: 3, dx: -6, dy: -5, t: 0.22, dessus: feuille(ruban([[-30, 440], [300, 446], [660, 436]], 9) + ruban([[-30, 476], [300, 470], [660, 480]], 7), sombre("#8f93b8", 0.16), 0) }) + volume("M-30 396C120 386 300 396 460 390C540 388 610 392 646 400C650 414 634 418 624 410C612 402 604 424 588 420C574 416 572 406 556 410C538 416 534 430 514 424C496 418 492 408 470 412C444 418 440 434 414 426C392 420 386 410 360 414C330 420 326 432 298 426C272 420 268 408 240 412C208 418 200 430 172 424C146 418 140 408 104 412C72 418 66 428 40 422L-30 414Z", "#9fc7a4", { h: 2, dx: 0, dy: -4 });
  const foudre = (x, y, t, a) => lueur(x, y, 110 * t, "#fff3b0", 0.8) + eclair(x, y, t, { couleur: "#ffe26a", angle: a, h: 1, trait: "M14 -90L-22 -20L-2 -24L-26 34L-10 32L-30 90L30 12L10 14L32 -34L12 -30L34 -90Z" });
  const vent = [[676, 292, 20, 1, [[620, 318], [560, 312]]], [250, 262, 17, 1, [[200, 286], [140, 280]]], [812, 330, 15, 1, [[770, 348], [720, 344]]]].map(([x, y, r, s, suite]) => volute(x, y, r, { sens: s, depart: 100, suite, couleur: "#eef6fa", e: r * 0.44 })).join("");
  const feuilles_ = [[610, 344, 30], [660, 250, -20], [226, 330, 60], [350, 100, 20], [560, 268, -50]].map(([x, y, a]) => poser(feuille(lame(-11, 0, 11, 0, 11, 2), "#e0a868", 1), x, y, a)).join("");
  const r = alea(8);
  const herbesVent = Array.from({ length: 22 }, () => { const x = r() * 960; const y = 430 + r() * 74; return (x > 340 && x < 620) || (x > 620 && y < 470) ? "" : poser(meches([[-6, 0, 18, -22, 8, -5], [0, 0, 32, -26, 8, -6], [6, 0, 40, -14, 7, -5]], "#5f9c8a", 1), x, y, 0, 0.7 + r() * 0.4); }).join("");
  return monter([
    ["ciel", ciel(["#4c639c", "#6f97bc", "#b5d5c8", "#fff0b4"]) + lueur(560, 330, 330, "#fff5c4", 0.9, 130) + plafond(150, "#9db4cf", 4, 40, 1) + foudre(748, 222, 0.92, 6) + foudre(664, 236, 0.5, -10) + plafond(104, "#7f97c0", 9, 46) + poser(dragonLointain("#6478ae"), 556, 178, -4, 0.62) + plafond(52, "#5f75a8", 15, 52)],
    ["mer", mer],
    ["temple", falaise + temple + vent],
    ["plaine", colline([[60, 408], [300, 410], [540, 404], [680, 436], [790, 462], [900, 452]], "#a5cda6") + rocher(690, 474, 60, 34, { couleur: "#b3b6d2", graine: 4 }) + rocher(744, 480, 40, 22, { couleur: "#b3b6d2", graine: 7 }) + rocher(240, 426, 36, 20, { couleur: "#b3b6d2", graine: 2 }) + herbesVent + feuilles_ + colline([[80, 514], [300, 522], [520, 516], [760, 524], [900, 508]], "#76ab98", 3)],
    ["coulisses", feuille("M-20 -20H70C54 30 80 70 48 116C72 168 34 220 52 276C26 330 56 390 32 440C54 488 36 520 48 560H-20Z", "#54659c", 3) + feuille("M980 -20H892C912 34 880 76 914 126C890 176 926 230 908 290C932 346 902 400 928 452C908 494 924 526 914 560H980Z", "#54659c", 3) + tissu("M66 -20H128L120 120L104 96L92 138L78 104L62 128Z", "#7f97d0", [[96, -10, 92, 110, 9, 4]], { h: 2 }) + eclair(96, 44, 0.44, { h: 1 }) + tissu("M894 -20H834L842 112L856 92L868 130L884 100L900 122Z", "#7f97d0", [[866, -10, 868, 104, 9, -4]], { h: 2 }) + eclair(866, 40, 0.44, { h: 1 }) + fil(392, -10, 48) + eclair(392, 74, 0.44, { h: 1 }) + fil(604, -10, 26) + rouage(604, 40, 14, { dents: 10, h: 1 })],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** Le temple de la nuit : une nef immense, une rosace de lune, des bougies qui flottent. */
export function temple_nuit() {
  const OR = "#f3c766";
  // une arche ogivale, percée dans une feuille : demi-largeur l, sommet y, pied à 430
  const ogive = (l, y, bas = 600) => `M${480 - l} ${bas}V${y + l * 1.15}C${480 - l} ${y + l * 0.5} ${480 - l * 0.5} ${y + l * 0.16} 480 ${y}C${480 + l * 0.5} ${y + l * 0.16} ${480 + l} ${y + l * 0.5} ${480 + l} ${y + l * 1.15}V${bas}Z`;
  const arche = (l, y, c, h) => feuille(`M-40 -40H1000V600H-40Z${ogive(l, y)}`, c, h) + `<path d="${ogive(l + 5, y - 6)}" fill="none" stroke="${OR}" stroke-width="3.500" opacity=".85"/>`;
  // la rosace : un grand rouage de verre
  const verres = ["#ffd98a", "#f2a6b4", "#a5d8e8", "#c5b0f2"];
  const rosace =
    lueur(480, 176, 220, "#fff0c4", 0.85) + rouage(480, 176, 96, { dents: 24, creux: 9, moyeu: 0, h: 2, couleur: OR }) + feuille(disque(480, 176, 80), "#4b51a4", 0) +
    verres.map((c, k) => feuille(Array.from({ length: 12 }, (_, i) => i).filter((i) => i % 4 === k).map((i) => { const a = (i * Math.PI) / 6; const p = (rr, b) => `${Math.round((480 + Math.cos(a + b) * rr) * 10) / 10} ${Math.round((176 + Math.sin(a + b) * rr) * 10) / 10}`; return `M${p(40, -0.2)}L${p(66, -0.2)}Q${p(84, 0)} ${p(66, 0.2)}L${p(40, 0.2)}Z`; }).join(""), c, 0)).join("") + feuille(disque(480, 176, 34), "#fff8e0", 1) + croissant(482, 176, 24, OR, 1, -24);
  // une statue voilée dans sa niche
  const statue_ = (x, y, t, m) =>
    poser(
      feuille("M-46 0V-150C-46 -192 -20 -206 0 -216C20 -206 46 -192 46 -150V0Z", "#3f4590", 1) + lueur(0, -110, 80, "#ffe2a0", 0.5) + volume("M-34 0C-36 -50 -30 -96 -20 -118C-24 -150 -14 -172 0 -174C16 -172 24 -150 20 -118C32 -96 38 -50 36 0Z", "#c9c6ec", { h: 2, dx: -4, dy: -3, t: 0.24 }) + plis([[-8, -110, -18, -4, 7, 4], [10, -110, 14, -4, 7, -3], [24, -80, 28, -4, 5, -2]], sombre("#c9c6ec", 0.2)) + feuille("M-10 -150C-2 -158 8 -156 12 -146C12 -132 6 -124 0 -124C-8 -126 -12 -138 -10 -150Z", "#efe9f6", 1) + feuille(fuseau(-6, -141, -1, -141, 3, 1.5) + fuseau(4, -141, 9, -141, 3, 1.5), OR, 0) + volume(plaque(-44, -4, 88, 18, 3), "#7d82cc", { h: 1, dx: -2, dy: -4 }),
      x, y, 0, [t * m, t]);
  const pilier = (x, l, c) => volume(plaque(x - l / 2, -20, l, 470, 2), c, { h: 3, dx: -l * 0.12, dy: 0, t: 0.24 }) + feuille([-0.24, 0.08].map((k) => plaque(Math.round(x + k * l), 40, Math.round(l * 0.12), 370, 3)).join(""), sombre(c, 0.16), 0) + feuille(plaque(x - l * 0.66, 404, l * 1.32, 22, 3) + plaque(x - l * 0.6, 60, l * 1.2, 12, 3), OR, 1) + volume(plaque(x - l * 0.72, 424, l * 1.44, 34, 4), clair(c, 0.1), { h: 2, dx: -3, dy: -5 });
  // le sol : un cadran incrusté, la lumière de la rosace
  const sol = feuille("M-30 392H990V570H-30Z", "#7177c4", 1) + feuille([408, 430, 456, 486, 522].map((y, i) => plaque(-30, y, 1020, 2 + i * 0.7, 1)).join(""), clair("#7177c4", 0.2), 0) + feuille([-520, -330, -190, -90, 90, 190, 330, 520].map((d) => `M${480 + d * 0.62} 392L${480 + d * 1.5} 560H${480 + d * 1.5 + 5}L${480 + d * 0.62 + 2} 392Z`).join(""), clair("#7177c4", 0.14), 0) + `<ellipse cx="480" cy="452" rx="250" ry="44" fill="${halo([["#fff3cc", 0.85], ["#fff3cc", 0]])}"/><g transform="translate(480 456) scale(1 .22)" opacity=".75">${feuille(traceRouage(0, 0, 190, { dents: 24, creux: 16, moyeu: 150 }), OR, 0)}${feuille(traceRouage(0, 0, 118, { dents: 12, creux: 40, moyeu: 40 }), OR, 0)}</g>`;
  const rai = `<path d="M420 200L540 200L690 470L270 470Z" fill="${degrade([["#fff3cc", 0.42], ["#fff3cc", 0]], 90)}"/>`;
  const bougie = (x, y, t) => lueur(x, y - 14 * t, 40 * t, "#ffe09a", 0.9) + poser(feuille("M-6 0H6V26C2 32 -2 28 -6 30Z", "#fff6e4", 1) + feuille(lame(0, 0, 1, -20, 11, 1.5), "#ffc65c", 0) + feuille(lame(0, 0, 0, -11, 6, 0), "#fffbe0", 0), x, y, 0, t);
  const bougies = [[372, 250, 0.7], [414, 316, 0.55], [566, 300, 0.6], [606, 236, 0.75], [330, 338, 0.8], [640, 344, 0.8], [286, 224, 0.95], [690, 262, 0.95], [452, 344, 0.42], [520, 352, 0.42], [250, 318, 0.9], [728, 180, 0.8]].map((b) => bougie(...b)).join("");
  const r = alea(6);
  const poussiere = Array.from({ length: 26 }, () => disque(280 + r() * 400, 120 + r() * 300, 1 + r() * 1.5)).join("");
  const banniere = (x, m) => fil(x, -10, 20) + tissu(`M${x - 34} 14H${x + 34}V176L${x} 206L${x - 34} 176Z`, "#7a58ae", [[x + 14 * m, 20, x + 12 * m, 176, 8, 3]], { h: 2 }) + feuille(plaque(x - 40, 8, 80, 9, 4), OR, 1) + croissant(x, 88, 20, OR, 1) + feuille(`M${x - 34} 164L${x} 194L${x + 34} 164V176L${x} 206L${x - 34} 176Z`, OR, 0);
  return monter([
    ["fond", `<rect width="960" height="540" fill="${degrade(["#5f66bf", "#8d90dc", "#b9aee4"], 90)}"/>`],
    ["rosace", feuille(ogive(200, -10), "#8a90dc", 0) + rosace + feuille([[404, 330], [444, 318], [484, 312], [524, 318], [564, 330]].map(([x, y]) => `M${x - 14} 420V${y + 16}Q${x - 14} ${y + 4} ${x - 0} ${y - 8}Q${x + 14} ${y + 4} ${x + 14} ${y + 16}V420Z`).join(""), "#ffe9b4", 0, 'opacity=".9"')],
    ["nef", arche(206, 30, "#7a80d0", 2) + arche(262, 2, "#6b70c2", 2) + statue_(200, 402, 0.92, 1) + statue_(760, 402, 0.92, -1) + sol + rai + `<path d="${poussiere}" fill="#fff6dc" opacity=".8"/>`],
    ["piliers", pilier(300, 34, "#8388d6") + pilier(660, 34, "#8388d6") + pilier(106, 62, "#6a6fc4") + pilier(854, 62, "#6a6fc4") + bougies],
    ["coulisses", collage(`<path fill-rule="evenodd" d="M-40 -40H1000V600H-40Z${ogive(430, -130)}" fill="#4a4f9e"/>`, 3) + `<path d="${ogive(424, -124)}" fill="none" stroke="${OR}" stroke-width="4" opacity=".9"/>` + banniere(190, 1) + banniere(770, -1) + [[28, 90], [44, 200], [24, 320], [48, 430], [930, 80], [914, 210], [936, 330], [910, 440]].map(([x, y], i) => eclat(x, y, i % 2 ? 7 : 10, "#fff0c0", 0)).join("") + fil(420, -10, 30) + eclat(420, 40, 11, "#fff3cc") + fil(556, -10, 16) + rouage(556, 30, 14, { dents: 10, h: 1 }) + colline([[80, 520], [300, 526], [520, 522], [760, 528], [900, 518]], "#565cae", 3)],
  ]);
}
