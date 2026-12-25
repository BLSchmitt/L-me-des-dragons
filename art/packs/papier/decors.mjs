// Les décors : 960 × 540. Un théâtre de papier vu de face : ciel, lointains, plan du milieu, coulisses.
// Le centre reste libre (l'adversaire s'y tient) et le tiers bas est calme (un titre s'y pose).
import {
  P, alea, arbre, calques, clair, colonne, courbe, degrade, disque, eclat, feuille, fil, halo, herbe, lame, nappe, nuage, plaque, poser, rocher, rouage, sapin, sombre, traceRouage, volume,
} from "./style.mjs";

const [L, H] = [960, 540];
const monter = (liste) => calques(liste, { w: L, h: H });
/** Le ciel : trois ou quatre couleurs du haut vers l'horizon, et un astre denté. */
export const ciel = (couleurs, astre) =>
  `<rect width="${L}" height="${H}" fill="${degrade(couleurs, 90)}"/>` +
  (astre
    ? `<circle cx="${astre.x}" cy="${astre.y}" r="${astre.r * 3.4}" fill="${halo([[astre.lueur ?? "#fff3cf", 0.85], [astre.lueur ?? "#fff3cf", 0]])}"/>` +
      feuille(traceRouage(astre.x, astre.y, astre.r * 1.32, { dents: 26, creux: astre.r * 0.13, moyeu: astre.r * 1.06 }), astre.anneau ?? P.laiton, 1) + feuille(disque(astre.x, astre.y, astre.r), astre.couleur ?? "#fff4da", 1)
    : "");
/** Un relief : une colline souple (points de crête), pleine jusqu'en bas. */
export const colline = (crete, couleur, h = 2) => feuille(`${courbe([[-40, crete[0][1]], ...crete, [L + 40, crete.at(-1)[1]]], false)}V${H + 30}H-40Z`, couleur, h);
/** Une chaîne de montagnes : des pics [x, y, demi-largeur], arêtes cassées, versant clair à gauche, neige au sommet. */
export const pics = (liste, couleur, bas = 420, neige = "#fff3e6") =>
  liste.map(([x, y, l], i) => {
    const h = bas - y;
    const m = i % 2 ? -1 : 1; // un pic sur deux est retourné, pour que rien ne se répète
    const q = (a, b) => `${Math.round(x + a * l * m)} ${Math.round(y + b * h)}`;
    const contour = `M${q(-1.05, 1)}L${q(-0.72, 0.62)}L${q(-0.56, 0.6)}L${q(-0.3, 0.24)}L${q(-0.2, 0.25)}L${q(0, 0)}L${q(0.16, 0.2)}L${q(0.3, 0.26)}L${q(0.44, 0.52)}L${q(0.66, 0.6)}L${q(1.05, 1)}Z`;
    const versant = m > 0 ? `M${q(-1.05, 1)}L${q(-0.72, 0.62)}L${q(-0.56, 0.6)}L${q(-0.3, 0.24)}L${q(-0.2, 0.25)}L${q(0, 0)}L${q(0.05, 0.3)}L${q(-0.1, 0.48)}L${q(-0.02, 0.7)}L${q(-0.22, 1)}Z` : `M${q(1.05, 1)}L${q(0.66, 0.6)}L${q(0.44, 0.52)}L${q(0.3, 0.26)}L${q(0.16, 0.2)}L${q(0, 0)}L${q(-0.04, 0.3)}L${q(0.1, 0.5)}L${q(0, 0.72)}L${q(0.2, 1)}Z`;
    return feuille(contour, couleur, 2) + feuille(versant, clair(couleur, 0.24), 0) + (neige ? feuille(`M${q(0, 0)}L${q(0.16, 0.2)}L${q(0.08, 0.17)}L${q(0.04, 0.27)}L${q(-0.04, 0.18)}L${q(-0.12, 0.26)}L${q(-0.14, 0.18)}Z`, neige, 0) : "");
  }).join("");

/** Le temple écroulé dans la plaine, à l'aube. */
export function ruines() {
  const marbre = "#f7dcc2";
  const tuile = "#dd8a68";
  const oiseaux = [[610, 92, 1], [652, 74, 0.7], [574, 120, 0.6]].map(([x, y, t]) => poser(feuille("M-20 -6Q-8 -12 0 0Q8 -12 20 -8Q8 -4 0 8Q-8 -2 -20 -6Z", "#7b74ab", 1), x, y, -8, t)).join("");
  // à gauche : trois colonnes, un reste d'entablement
  const gauche =
    colonne(92, 398, 214, 42, { couleur: marbre }) + colonne(178, 402, 210, 42, { couleur: marbre }) + colonne(262, 408, 128, 42, { couleur: marbre, casse: true }) +
    volume("M50 148H216L228 160L218 170L230 186H50Z", marbre, { h: 2, dx: -4, dy: -6 }) + feuille([0, 1, 2, 3, 4, 5, 6].map((i) => plaque(56 + i * 23, 178, 12, 14, 2)).join(""), clair(marbre, 0.25), 1) +
    volume("M40 148L52 128L128 78L168 104L160 116L196 122L214 148Z", tuile, { h: 2, dx: -4, dy: -6, t: 0.22 }) + feuille("M76 142L128 104L158 124L176 142Z", sombre(marbre, 0.14), 0) + rouage(128, 130, 13, { dents: 9, h: 1 });
  // à droite : un portique brisé et sa grande horloge tombée dans l'herbe
  const droite =
    colonne(742, 396, 150, 38, { couleur: marbre, casse: true }) + colonne(818, 398, 204, 38, { couleur: marbre }) + colonne(894, 400, 200, 38, { couleur: marbre }) +
    volume("M790 158H924V192H796L786 180L798 170Z", marbre, { h: 2, dx: -4, dy: -6 }) + feuille([0, 1, 2, 3, 4].map((i) => plaque(804 + i * 24, 186, 12, 13, 2)).join(""), clair(marbre, 0.25), 1);
  const horloge = poser(
    rouage(0, 0, 84, { dents: 22, creux: 13, moyeu: 0, h: 3 }) + volume(disque(0, 0, 64), marbre, { h: 1, dx: -4, dy: -5 }) +
      feuille(Array.from({ length: 12 }, (_, i) => disque(Math.cos((i * Math.PI) / 6) * 50, Math.sin((i * Math.PI) / 6) * 50, i % 3 ? 3 : 5.5)).join(""), P.laiton, 0) + feuille(lame(0, 8, -14, -40, 11), P.nuit, 1) + feuille(lame(-4, 4, 30, -20, 11), P.nuit, 1) + feuille(disque(0, 0, 7), P.laiton, 1),
    690, 408, 16,
  );
  const tambour = (x, y, a, t) => poser(volume(plaque(-34, -20, 68, 40, 6), marbre, { h: 2, dx: -5, dy: -5 }) + `<path d="${[-10, 0, 10].map((v) => plaque(-30, v - 2, 58, 3.5, 2)).join("")}" fill="${sombre(marbre, 0.26)}" opacity=".7"/>` + volume(disque(-34, 0, 9, 20), clair(marbre, 0.2), { h: 1, dx: -1, dy: -2 }), x, y, a, t);
  const r = alea(12);
  const herbes = (n, y, e, c, t) => Array.from({ length: n }, () => { const x = r() * L; return x > 330 && x < 640 && y > 470 ? "" : herbe(x, y + r() * e, t * (0.7 + r() * 0.6), c); }).join("");
  const fleurs = Array.from({ length: 16 }, () => disque(r() * L, 440 + r() * 50, 2.2 + r() * 1.6)).join("");

  return monter([
    ["ciel", ciel(["#a9a6d8", "#d9b3cf", "#f9c8b0", "#ffe3bd"], { x: 470, y: 232, r: 58 }) + nuage(246, 92, 1.15, { couleur: "#f3cfd2" }) + nuage(760, 66, 0.9, { couleur: "#d9bfdc" }) + nuage(420, 50, 0.6, { couleur: "#e6c6da" }) + oiseaux],
    ["lointain", nappe({ y: 300, bas: 420, bosse: 36, couleur: "#f6c9bd", graine: 3 }) + pics([[60, 236, 190], [336, 262, 160], [214, 208, 200], [622, 268, 150], [904, 220, 200], [752, 236, 190]], "#ab9dcd") + nappe({ y: 344, bas: 430, bosse: 24, couleur: "#dcb9d0", graine: 8, h: 1 }) + colline([[120, 356], [360, 366], [620, 352], [860, 360]], "#a9b3cf") + sapin(330, 372, 0.5, { couleur: "#8fa9b8" }) + sapin(356, 374, 0.38, { couleur: "#8fa9b8" }) + sapin(604, 366, 0.44, { couleur: "#8fa9b8" })],
    ["plaine", colline([[80, 392], [320, 398], [560, 388], [820, 394]], "#a3c0a8")],
    ["ruines", gauche + droite + arbre(24, 410, 1.15, { couleur: "#8cb491", graine: 4 }) + colline([[60, 414], [260, 424], [480, 416], [700, 428], [900, 412]], "#b9cfa2") + horloge + tambour(322, 428, -14, 0.95) + tambour(206, 448, 12, 0.8) + rocher(386, 432, 40, 22, { couleur: marbre, graine: 6 }) + rocher(586, 436, 34, 20, { couleur: marbre, graine: 9 }) + herbes(12, 426, 20, "#7fa987", 0.62)],
    ["devant", colline([[60, 458], [260, 470], [480, 462], [700, 474], [900, 456]], "#cfd6a4") + `<path d="${fleurs}" fill="#fff6e0"/>` + herbes(12, 476, 30, "#8fb088", 0.8) + colline([[80, 512], [300, 524], [520, 520], [760, 526], [900, 508]], "#93b18f", 3)],
    // les coulisses : deux pans sombres qui cadrent la scène
    ["coulisses", feuille("M-20 -20H56C40 30 62 70 34 120C52 170 20 230 30 290C14 340 40 400 22 450C44 490 30 520 40 560H-20Z", "#7f7fb6", 3) + feuille("M980 -20H908C924 34 900 76 926 130C908 180 940 240 930 300C948 350 922 410 938 456C918 496 930 520 922 560H980Z", "#7f7fb6", 3) + fil(300, -10, 34, "#fff3df") + eclat(300, 44, 11) + fil(690, -10, 116, "#fff3df") + rouage(690, 130, 15, { dents: 10, h: 1 })],
  ]);
}
