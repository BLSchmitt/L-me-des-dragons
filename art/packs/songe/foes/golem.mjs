// Le golem de sable : une dune qui s'est levée du mauvais pied. Un sablier bat dans sa poitrine, des ruines lui tiennent
// lieu d'épaulette, et il perd son sable à chaque geste.
import {
  MAT, PAL, alea, amas, colonne, constellation, decoupe, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, motif, pave, pierre, place, poussiere, radial, relief, rouage, rouet, ruban, touche, trace, vaporeux,
} from "../style.mjs";
import { brume, croc, membre, sol } from "./atelier.mjs";

const SABLE = ["#8A467A", "#CC8668", "#EFC183", "#FFE8B4", "#FFFBE8"];
const CREUX = ["#6A2F66", "#A65C54", "#D8955C", "#F6C986", "#FFF0C8"];
const ROCHE = ["#5E4A86", "#9A86AE", "#D0BCC4", "#F6E8DC", "#FFFFFF"];

/** Rides du vent sur une dune : [x, y, demi-longueur, courbure, angle], trois traits parallèles et fins. */
const rides = (liste, o = 0.38) => {
  const d = liste.map(([x, y, l, h, a = 0]) => [0, 1, 2].map((k) => {
    const p = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
    const [m, e] = [l * (1 - k * 0.22), k * 9 - 9];
    return ruban([p(-m + k * 7, e + h * 0.3), p(-m * 0.3 + k * 7, e - h * 0.35), p(m * 0.35 + k * 7, e + h * 0.2), p(m + k * 7, e - h * 0.3)], [0, 4.4, 4, 0]);
  }).join("")).join("");
  return forme(d, SABLE[1], o, 0.8) + `<g transform="translate(1 3.4)">${forme(d, SABLE[4], o * 0.9, 0.6)}</g>`;
};
/** Grains sombres et clairs. */
const grains = (n, g, x0, y0, l, h) => poussiere(n, g, (r) => [x0 + l * r(), y0 + h * r(), 0.9], SABLE[1], 0.55) + poussiere(n, g + 1, (r) => [x0 + l * r(), y0 + h * r(), 0.9], "#FFFBE6", 0.75);
/** Filet de sable qui tombe de (x, y) sur h. */
const filet = (x, y, h, w) => forme(ruban([[x, y], [x + 1.5, y + h * 0.4], [x - 1, y + h * 0.8], [x, y + h]], [w, w * 0.6, w * 0.8, w * 2.2]), lineaire(0, y, 0, y + h, [[0, SABLE[2], 1], [0.6, SABLE[3], 0.85], [1, SABLE[3], 0]]), 1, 0.6);

/** Poing de sable : une masse et quatre grosses phalanges. (0, 0) = milieu ; doigts vers la gauche ou le bas. */
function poingSable(x, y, ech, angle) {
  const doigt = motif(relief(trace([[-20, -30], [16, -32], [26, -8], [24, 24], [6, 40], [-16, 36], [-26, 10]]), SABLE, { rond: 9, contre: 3 }));
  return place(
    x,
    y,
    relief(trace([[-66, -48], [-20, -72], [40, -68], [74, -34], [72, 18], [40, 44], [-40, 42], [-74, 6]]), SABLE, { rond: 18, contre: 5, dedans: rides([[14, -44, 40, 8, 0.1]]) }) +
      doigt(-58, 14, 8, 0.92) + doigt(-19, 22, 3, 1.02) + doigt(22, 21, -3, 1.02) + doigt(58, 10, -10, 0.9) +
      // pouce
      relief(trace([[-72, -34], [-40, -46], [-4, -30], [2, -12], [-24, -6], [-62, -12]]), SABLE, { rond: 8, contre: 3 }),
    angle,
    ech,
  );
}

/** Le sablier serti dans la poitrine. */
function sablier(x, y) {
  const verre = trace([[-40, -52, 1], [40, -52, 1], [34, -22], [6, 0], [34, 22], [40, 52, 1], [-40, 52, 1], [-34, 22], [-6, 0], [-34, -22]]);
  return place(
    x,
    y,
    forme(ellipse(0, 4, 74, 84), CREUX[0], 0.75, 11) + lueur(0, 0, 120, "#7FF0E8", 0.55) + forme(verre, lineaire(40, -50, -40, 50, ["#F2FFFE", [0.5, "#A6E8EA"], [1, "#5DB4D2"]])) +
      decoupe(verre, forme(trace([[-44, -24, 1], [-10, -30], [20, -26], [44, -34, 1], [30, -14], [3, 4, 1], [-3, 4, 1], [-34, -10]]), lineaire(30, -30, -30, 0, [SABLE[3], SABLE[1]])) + forme(trace([[-44, 56, 1], [-30, 38], [0, 16, 1], [30, 38], [44, 56, 1]]), lineaire(20, 16, -20, 56, [SABLE[4], SABLE[2]])) + fil("M0 0V30", SABLE[3], 4)) +
      forme(ruban([[-29, -46], [-28, -26], [-12, -8]], [0, 7, 0]) + ruban([[-14, 10], [-27, 26], [-29, 46]], [0, 6, 0]), "#FFFFFF", 0.85) +
      [-1, 1].map((s) => relief(pave(-52, s * 58 - 9, 104, 18, 7), MAT.laiton, { rond: 4, contre: 2.4 }) + touche(ellipse(-48, s * 58, 7) + ellipse(48, s * 58, 7), MAT.laiton)).join("") +
      touche(ruban([[-47, -50], [-49, 0], [-47, 50]], [6, 6, 6]) + ruban([[47, -50], [49, 0], [47, 50]], [6, 6, 6]), MAT.laiton),
    -7,
  );
}

function tete() {
  const gueule = trace([[-86, 32, 1], [-52, 26], [-6, 30], [40, 20, 1], [36, 52], [4, 72], [-46, 74], [-80, 58]]);
  return (
    forme(ellipse(10, 74, 104, 34), CREUX[0], 0.65, 13) +
    // mâchoire
    relief(trace([[-94, 30], [-88, 74], [-50, 102], [12, 100], [58, 70], [66, 20], [0, 30]]), SABLE, { rond: 14, contre: 4, dedans: "" }) +
    // crâne en pain de sucre
    relief(trace([[-92, 20], [-100, -20], [-80, -62], [-34, -86], [10, -108], [54, -84], [84, -44], [88, 6], [66, 36], [0, 44], [-60, 42]]), SABLE, { rond: 22, contre: 6, dedans: rides([[44, -72, 34, 9, 0.6]]) + grains(12, 5, -60, -90, 130, 70) }) +
    // gueule : des dents de galet, une en or
    forme(gueule, radial(-20, 50, 80, ["#7A2C5A", [1, "#42184C"]])) + forme(ellipse(-20, 70, 36, 9), "#7FF0E8", 0.5, 7) +
    touche(["-74 30 18 16", "-50 28 22 20", "-24 29 20 17", "0 28 22 21", "24 24 17 15"].map((t) => { const [x, y, w, h] = t.split(" ").map(Number); return pave(x, y - 3, w, h, 6); }).join(""), ROCHE) + touche(pave(-60, 54, 20, 20, 6) + pave(12, 48, 19, 19, 6), ROCHE) + touche(pave(-36, 58, 19, 19, 6), MAT.laiton) + etoile(-22, 60, 8, "#FFFFFF") +
    // orbites et braises turquoise
    forme(ellipse(-54, -14, 30, 22) + ellipse(20, -16, 34, 25), CREUX[0], 0.9, 4) +
    [[-55, -9, 15, 11], [18, -10, 19, 13]].map(([x, y, a, b]) => lueur(x, y, a * 3, "#7FF0E8", 0.85) + forme(ellipse(x, y, a, b), radial(x, y, a, ["#FFFFFF", [0.45, "#D2FFFA"], [1, "#45CFD8"]])) + forme(ellipse(x - a * 0.35, y + 1, a * 0.3, b * 0.5), "#1C5E86")).join("") +
    // l'arcade : un linteau de temple, posé de travers
    pierre([[-94, -44], [58, -58], [66, -30], [-90, -17]], { mat: ROCHE, graine: 4, mousse: 0 }) + rouet(-20, -36, 11, 9) +
    // nez : un caillou
    forme(ellipse(-32, 18, 20, 9), CREUX[0], 0.5, 4) + relief(trace([[-54, 10], [-40, -10], [-22, -8], [-10, 10], [-22, 22], [-46, 22]]), SABLE, { rond: 6, contre: 3 })
  );
}

export function golem() {
  const h = alea(5);
  const miettes = motif(touche(trace([[-9, 5, 1], [-6, -7, 1], [5, -8, 1], [10, 2, 1], [3, 8, 1]]), SABLE));
  // le sable s'effrite : les bords sont rongés par le vent
  const effrite = (...svg) => `<g ${vaporeux(9, 0.055, 0, 4)}>${svg.join("")}</g>`;
  return ensemble([
    [
      "aura",
      lueur(330, 300, 320, "#FFE6A0", 0.4, 0.95) + sol(320, 290, { ry: 20 }),
      // le vent de sable tourne derrière lui
      fil("M36 470C150 380 520 420 610 300M70 520C240 470 500 500 624 400", "#FFE9B4", 12, 0.35, 5) + fil("M50 440C170 350 480 380 590 250", "#FFF6DC", 3, 0.6, 0.8),
      amas([0, 1, 2, 3].map((i) => ellipse(470 + i * 34, 60 + i * 22 + h() * 12, 26 - i * 3, 14)).join(""), "#FFE9B4", 0.3, 8),
    ],
    [
      "corps",
      // bras du fond : planté au sol
      effrite(membre([[238, 290], [150, 330], [108, 414], [116, 514]], [130, 124, 104, 92], SABLE, { rond: 24, contre: 5, dedans: rides([[134, 350, 40, 10, -0.9], [110, 440, 36, 9, -1.4]]) + grains(12, 8, 80, 320, 110, 190) }),
      effrite(poingSable(120, 538, 1.02, 0)),
      // la dune d'où il sort
      relief(trace([[70, 606, 1], [150, 586], [214, 520], [300, 470], [400, 466], [480, 520], [540, 576], [616, 606, 1]]), SABLE, { rond: 26, contre: 6, dedans: rides([[220, 570, 60, 10, -0.15], [340, 584, 80, 10], [440, 556, 60, 10, 0.2], [336, 546, 60, 10]], 0.5) + grains(26, 21, 130, 500, 420, 100) }),
      // torse
      relief(trace([[176, 270], [230, 212], [340, 184], [452, 200], [520, 262], [516, 350], [470, 440], [444, 520], [350, 546], [262, 520], [232, 440], [186, 360]]), SABLE, {
        rond: 42, contre: 7,
        dedans: rides([[476, 330, 34, 11, 0.9], [450, 420, 40, 11, 0.5], [340, 500, 80, 11]]) + grains(34, 31, 200, 220, 310, 300) + forme(ellipse(240, 330, 60, 80), CREUX[0], 0.35, 22),
      }),
      ),
      sablier(344, 388),
    ],
    [
      "arme",
      // le bras levé
      effrite(membre([[470, 262], [548, 280], [588, 214], [552, 126]], [128, 108, 100, 84], SABLE, { rond: 26, contre: 7, dedans: rides([[536, 306, 40, 11, 0.3], [590, 214, 36, 10, -1.3]]) + grains(14, 41, 480, 160, 130, 150) })),
      filet(476, 128, 330, 9) + filet(500, 142, 220, 5) + filet(600, 150, 380, 8) + filet(96, 590, 12, 6),
      effrite(poingSable(526, 98, 0.98, 14)),
      // les ruines qu'il porte à l'épaule
      place(452, 214, colonne(-6, 6, 92, 30, { mat: ROCHE, cassee: 0.8, graine: 3 }), 16) + pierre([[398, 176], [452, 184], [446, 222], [390, 214]], { mat: ROCHE, graine: 7 }),
    ],
    ["tete", place(250, 222, tete(), -3, 1.06)],
    [
      "accessoire",
      // enfouis dans la dune
      decoupe("M380 440H640V588H380Z", place(520, 574, rouage(0, 0, 60, 14, { rayons: 5 }), 14)) + relief(trace([[404, 606, 1], [446, 584], [500, 572], [566, 582], [628, 606, 1]]), SABLE, { rond: 10, contre: 3, dedans: rides([[520, 594, 60, 6]]) }) + relief(trace([[20, 606, 1], [60, 588], [116, 580], [180, 590], [230, 606, 1]]), SABLE, { rond: 9, contre: 3 }),
    ],
    [
      "eclat",
      [[180, 150, 20, 1.2], [140, 196, 50, 0.8], [418, 96, 10, 1.3], [380, 130, 70, 0.8], [600, 330, 0, 1.1], [62, 440, 30, 0.9], [452, 44, 0, 0.9]].map((m) => miettes(...m)).join(""),
      constellation([[380, 268, 0.8], [420, 290, 1], [452, 278, 0.8], [474, 312, 0.9]], [[0, 1], [1, 2], [2, 3]], "#FFFFFF", 0.8),
      brume([[150, 602, 130], [480, 604, 150]], "#FFE9BE", 0.6), poussiere(34, 14, (r) => [40 + 560 * r(), 60 + 530 * r(), 1.3], "#FFF1C0", 0.95),
    ],
  ]);
}
