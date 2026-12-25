// Les grolls : des montagnes de poil avec un nez au milieu. L'un flaire la visite, l'autre tient à son mouton,
// que rien n'étonne plus.
import { vitrail, lisse, nuance, poly, rond, ombreSol, nuage, meche, dents } from "../style.mjs";
import { ici, taille, membre, touffes, traits, toison, oeil } from "./etabli.mjs";

const PRUNE = ["#D9B9DA", "#8F6A9E", "#573E78"];
const ROUILLE = ["#FFD09A", "#D8814A", "#914743"];
const PEAU = ["#FFE1DC", "#EDA2A4", "#B3627F"];
const NEZ = ["#FFE0DE", "#F3859A", "#B24A78"];
const GUEULE = ["#C25A72", "#8E3558", "#5E2448"];
const dense = (c) => nuance(c, -0.2);

/** Main de groll, posée à plat ou serrée : quatre gros doigts vers la gauche ; 0;0 = la paume. */
function main(L, x, y, l, { r = 0, miroir = false } = {}) {
  const q = ici({ x, y, r, s: l / 100, miroir });
  L.verre(q(lisse([[-34, -34], [10, -46], [44, -26], [48, 16], [20, 38], [-30, 32]])), PEAU, { plomb: 5.5, v: 0 });
  for (const [dx, dy] of [[-46, -26], [-54, -4], [-48, 18], [-30, 36]]) L.verre(q(rond(dx, dy, 21, 12.5)), nuance(PEAU, dy > 0 ? 0.2 : 0.05), { plomb: 4, v: 0 });
}
/** Pied : une grosse pantoufle de poil et trois orteils. */
function pied(L, x, l, poil) {
  const q = ici({ x, y: 600, s: l / 100 });
  L.verre(q(lisse([[-52, 0, 1], [-54, -28], [-20, -54], [34, -50], [52, -24], [52, 0, 1]])), poil, { plomb: 6, v: 0 });
  for (const dx of [-46, -20, 6]) L.verre(q(rond(dx, -12, 15, 13)), PEAU, { plomb: 4, v: 0 });
}
/** Le visage, posé au milieu du poil : 0;0 entre les yeux, le nez vers la gauche. */
function face(L, o, { poil, paupieres = [0.3, 0.26], regard = [-0.6, 0.2], ouvre = 1, nez = 1, pente = 0.2 }) {
  const p = ici(o);
  // la bouche, une grande fente sous le nez, et les dents du bas qui dépassent
  if (ouvre > 0) L.verre(p(lisse([[-96, 92, 1], [-40, 112], [30, 104], [76, 74, 1], [62, 112 + 26 * ouvre], [0, 134 + 34 * ouvre], [-70, 122 + 20 * ouvre]])), GUEULE, { plomb: 5, v: 0 });
  else traits(L, [p("M-88 104Q-20 132 74 88")], 6 * p.s);
  for (const [x, y, h] of [[-52, 124, 24], [38, 122, 27]]) L.verre(p(poly([[x - 12, y + 8 * ouvre], [x - 7, y - h], [x + 7, y - h - 2], [x + 13, y + 8 * ouvre]])), "lin", { plomb: 4, v: 0 });
  // les yeux, petits et rapprochés
  const [x1, y1] = p.c(-34, -4);
  const [x2, y2] = p.c(22, -4);
  oeil(L, x1, y1, 19 * p.s, { peau: poil, paupiere: paupieres[0], pente: -pente, regard, plomb: 4 });
  oeil(L, x2, y2, 23 * p.s, { peau: poil, paupiere: paupieres[1], pente, regard, plomb: 4 });
  // le nez : un tiers du visage, et fier de l'être
  L.verre(p(lisse([[-28 * nez, 6], [14 * nez, 16], [46 * nez, 52], [34 * nez, 92], [-20, 104], [-78 * nez, 94], [-104 * nez, 62], [-88 * nez, 26]])), NEZ, { plomb: 6, v: 0 });
  for (const [x, rx] of [[-70, 13], [-22, 15]]) L.verre(p(rond(x * nez, 82, rx, 10)), GUEULE, { plomb: 3.5, v: 0 });
  // la frange : une seule mèche large, coupée à la serpe
  L.verre(p(lisse([[-84, -52, 1], [-40, -76], [20, -78], [72, -48, 1], [70, -8, 1], [48, -30, 1], [34, -4, 1], [10, -28, 1], [-8, 2, 1], [-28, -26, 1], [-50, 0, 1], [-60, -26, 1], [-86, -8, 1]], true, 0.1)), nuance(poil, 0.16), { plomb: 5, v: 0 });
  return p;
}

export function grolls() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 60, 640], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 326, 598, 316, 32);

  // ----- Le grand, derrière à droite, couleur rouille : il serre son mouton
  const a = d.calque("corps");
  membre(a, [[530, 230], [580, 330], [572, 430]], [90, 74, 58], dense(ROUILLE), { v: 1 });
  pied(a, 540, 100, dense(ROUILLE));
  pied(a, 430, 104, ROUILLE);
  taille(a, toison([[448, 44], [522, 60], [566, 130], [590, 240], [606, 370], [600, 480], [560, 566], [470, 572], [386, 560], [350, 470], [346, 340], [360, 210], [386, 94]], 26, 24), ROUILLE, [
    [lisse([[320, 330], [420, 320], [480, 400], [476, 520], [440, 610], [320, 610]]), nuance(ROUILLE, 0.3), { v: 2 }],
    [poly([[540, 20], [532, 200], [566, 380], [536, 620], [660, 620], [660, 20]]), dense(ROUILLE), { v: 1 }],
  ], { plomb: 8 });
  // oreilles
  for (const [x, y, r] of [[380, 92, -50], [548, 100, 48]]) {
    const q = ici({ x, y, r });
    a.verre(q(lisse([[-22, 16, 1], [-26, -22], [0, -44], [26, -22], [22, 16, 1]])), ROUILLE, { plomb: 6, v: 0 });
    a.verre(q(lisse([[-10, 10, 1], [-13, -14], [0, -27], [13, -14], [10, 10, 1]])), NEZ, { plomb: 3.5, v: 0 });
  }
  face(a, { x: 460, y: 150, s: 0.92, r: 3 }, { poil: ROUILLE, ouvre: 0.1, paupieres: [0.34, 0.32], regard: [-0.7, 0.1], pente: 0.36 });

  // le mouton, blasé, sa cloche au cou
  const m = d.calque("accessoire");
  for (const x of [530, 558]) m.verre(poly([[x - 9, 430], [x + 9, 430], [x + 7, 498], [x - 7, 498]]), GUEULE, { plomb: 4.5, v: 0 });
  m.verre(nuage(522, 382, 88, 66, { bosses: 10, tour: 10 }), "givre", { plomb: 6.5, v: 0 });
  m.verre(nuage(556, 408, 40, 32, { bosses: 7, tour: 30 }), nuance("givre", -0.18), { plomb: 3.5, v: 1 });
  const M = ici({ x: 446, y: 366, s: 1.12 });
  m.verre(M(lisse([[16, -26], [44, -36], [66, -26, 1], [44, -8], [20, -10]])), PRUNE, { plomb: 4.5, v: 0 });
  m.verre(M(lisse([[-34, -24], [-6, -38], [20, -28], [28, 12], [14, 50], [-16, 58], [-38, 34]])), PRUNE, { plomb: 6, v: 0 });
  m.verre(M(nuage(2, -36, 34, 19, { bosses: 6, tour: 20 })), "givre", { plomb: 4.5, v: 0 });
  oeil(m, ...M.c(-22, 0), 12, { peau: PRUNE, paupiere: 0.46, regard: [-0.6, 0.1], plomb: 3 });
  oeil(m, ...M.c(8, 0), 13, { peau: PRUNE, paupiere: 0.46, regard: [-0.6, 0.1], plomb: 3 });
  traits(m, [M("M-30 40Q-20 44 -8 40M-28 26L-24 29M-14 26L-17 29")], 3.5, "#2E1F45");
  m.verre(lisse([[464, 424, 1], [488, 424, 1], [494, 454, 1], [458, 454, 1]]), "laiton", { plomb: 4.5, v: 0 });
  m.cercle(476, 458, 6, "cuivre", { plomb: 3 });
  // le bras par-dessus
  membre(m, [[572, 320], [598, 430], [546, 456]], [72, 68, 54], ROUILLE, { v: 0 });
  touffes(m, [[596, 462, 76, 46, 42], [566, 478, 90, 38, 38]], [ROUILLE, dense(ROUILLE)], { plomb: 5 });
  main(m, 536, 456, 66, { r: 14 });

  // ----- Le trapu, devant à gauche, couleur prune : il flaire
  const b = d.calque("tete");
  membre(b, [[318, 330], [366, 430], [352, 540]], [96, 78, 60], dense(PRUNE), { v: 1 });
  main(b, 350, 566, 80);
  pied(b, 302, 108, dense(PRUNE));
  pied(b, 168, 112, PRUNE);
  taille(b, toison([[176, 196], [262, 180], [330, 226], [364, 310], [378, 420], [370, 520], [312, 574], [220, 580], [122, 566], [84, 490], [80, 380], [94, 280], [122, 226]], 24, 27), PRUNE, [
    [lisse([[60, 440], [150, 450], [250, 470], [300, 530], [290, 620], [60, 620]]), nuance(PRUNE, 0.32), { v: 2 }],
    [poly([[310, 160], [318, 300], [356, 420], [320, 620], [440, 620], [440, 160]]), dense(PRUNE), { v: 1 }],
  ], { plomb: 8.5 });
  for (const [x, y, r] of [[116, 226, -46], [326, 220, 44]]) {
    const q = ici({ x, y, r, s: 1.1 });
    b.verre(q(lisse([[-22, 16, 1], [-26, -22], [0, -44], [26, -22], [22, 16, 1]])), PRUNE, { plomb: 6, v: 0 });
    b.verre(q(lisse([[-10, 10, 1], [-13, -14], [0, -27], [13, -14], [10, 10, 1]])), NEZ, { plomb: 3.5, v: 0 });
  }
  face(b, { x: 212, y: 268, s: 1.12, r: -4 }, { poil: PRUNE, ouvre: 0.9, nez: 1.12, paupieres: [0.16, 0.14], regard: [-0.8, 0.1], pente: 0.24 });
  // un os dans le toupet
  const o = ici({ x: 236, y: 172, r: -16 });
  b.verre(o(lisse([[-44, -9], [-60, -18], [-70, -4], [-60, 2], [-68, 12], [-52, 18], [-42, 8], [42, 8], [52, 18], [68, 12], [60, 2], [70, -4], [60, -18], [44, -9]])), "lin", { plomb: 5, v: 0 });
  touffes(b, [[208, 178, -112, 50, 40], [240, 176, -84, 60, 42], [272, 184, -54, 48, 38]], [PRUNE, nuance(PRUNE, 0.2)], { plomb: 5, courbe: 0.2 });
  // le bras de devant, planté au sol
  const c = d.calque("arme");
  membre(c, [[118, 440], [44, 470], [76, 544]], [84, 76, 58], PRUNE, { plomb: 7.5 });
  touffes(c, [[34, 492, 112, 40, 40], [66, 512, 92, 36, 40], [98, 508, 72, 36, 36]], [PRUNE, nuance(PRUNE, 0.2)], { plomb: 5 });
  main(c, 78, 566, 86);
  // un collier de rouages glanés
  c.verre(dents(262, 532, 21, 9, 7) + rond(262, 532, 8), "laiton", { plomb: 4, v: 0, troue: true });
  c.verre(dents(300, 516, 16, 8, 6) + rond(300, 516, 6), "cuivre", { plomb: 4, v: 0, troue: true });
  c.verre(meche([232, 540], [222, 556], [228, 574], 14, 1.2), "lin", { plomb: 3.5, v: 0 });
  return d.calques();
}
