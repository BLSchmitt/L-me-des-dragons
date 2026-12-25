// Les deux grolls : deux brutes des cavernes, deux nez énormes. Une chauve-souris loge sous le plus long ; l'autre a soulevé
// un rocher et ne sait plus très bien pourquoi.
import { MAT, amas, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, meche, motif, place, pli, poussiere, relief, rouet, ruban, touche, trace } from "../style.mjs";
import { brume, corde, croc, fourrure, griffe, membre, oeil, recadre, sol } from "./atelier.mjs";

const MAUVE = ["#33286E", "#66549A", "#9C8AC0", "#D6C8E2", "#FFF0D6"];
const GALET = ["#2E3870", "#53708A", "#8AA8A2", "#CBDCC0", "#FFF8D6"];
const NEZ = ["#8A3270", "#CC5A7E", "#F2929E", "#FFCDC0", "#FFF4E4"];
const FAUVE = ["#4A2A58", "#8A5450", "#C48E5E", "#F0C88C", "#FFF2C8"];
const ENCRE = "#241448";

/** Stalactites de cheveux : des pointes de pierre qui pendent autour du crâne. */
const stalactites = (liste, mat) => liste.map(([x, y, l, w, a = 90]) => croc(x, y, l, w, a, mat)).join("");
const pied = (x, y, l, mat) => {
  const orteil = motif(relief(ellipse(0, 0, 19, 15), mat, { rond: 5, contre: 2 }) + touche(ellipse(-7, 3, 9, 7), MAT.lin));
  return relief(trace([[x + l * 0.34, y, 1], [x + l * 0.38, y - l * 0.34], [x, y - l * 0.46], [x - l * 0.46, y - l * 0.3], [x - l * 0.58, y, 1]]), mat, { rond: l * 0.1, contre: 4 }) + [-0.5, -0.2].map((k) => orteil(x + l * k, y - 13, 0, l / 100)).join("");
};

/** Le petit large, nez en pomme de terre, rocher à bout de bras. */
function trapu() {
  const m = MAUVE;
  return (
    pied(130, 602, 112, m) + pied(266, 604, 118, m) +
    // le rocher et les bras qui le portent
    membre([[116, 372], [56, 300], [66, 218], [104, 172]], [84, 70, 58, 44], m, { rond: 14, contre: 4 }) +
    relief(trace([[62, 150], [52, 104], [80, 56], [132, 26], [196, 18], [262, 32], [314, 74], [330, 128], [312, 160], [200, 172], [92, 170]]), MAT.pierre, { rond: 24, contre: 6, dedans: forme(trace([[96, 62, 1], [150, 96, 1], [120, 180, 1], [40, 180, 1], [40, 100, 1]]) + trace([[250, 40, 1], [228, 100, 1], [262, 180, 1], [340, 180, 1], [340, 90, 1]]), MAT.pierre[1], 0.35, 1) + forme(ellipse(210, 40, 90, 20), MAT.pierre[4], 0.6, 9) + fil("M150 96L228 100M196 100L186 128L204 146", MAT.pierre[0], 3.4, 0.4) }) +
    // un petit sapin y pousse toujours
    touche(trace([[150, 34, 1], [168, 10, 1], [160, 10, 1], [176, -14, 1], [192, 10, 1], [184, 10, 1], [204, 34, 1]]), MAT.mousse) + amas([[110, 48, 22, 9], [240, 34, 26, 9], [176, 32, 34, 8]].map(([x, y, a, b]) => ellipse(x, y, a, b)).join(""), MAT.mousse[2], 0.9, 1.4) + rouet(262, 104, 22, 11, { bras: 5 }) +
    touche(trace([[92, 168], [84, 132], [96, 118], [108, 134], [112, 168]]) + trace([[116, 170], [112, 130], [124, 116], [136, 132], [136, 170]]) + trace([[64, 170], [58, 142], [70, 126], [82, 144], [88, 170]]), m) +
    // corps
    relief(trace([[96, 380], [150, 324], [240, 316], [316, 360], [344, 450], [326, 540], [260, 580], [150, 580], [88, 530], [74, 450]]), m, { rond: 34, contre: 6, dedans: forme(ellipse(192, 480, 84, 74), m[3], 0.55, 16) + fil("M180 508Q188 518 198 508", m[0], 5, 0.6, 0.8) }) +
    // peau de bête en travers
    relief(fourrure([[104, 366, 0], [170, 392, 0], [250, 440, 0], [346, 470, 0], [342, 548, 1], [290, 570, 1.2], [200, 574, 1.2], [110, 558, 1.2], [76, 510, 0.6], [150, 500, 0], [130, 430, 0]], 20, { graine: 4, pas: 26, couche: 0.2 }), FAUVE, { rond: 15, contre: 4, dedans: forme([[180, 470, 14], [240, 500, 18], [300, 520, 13], [160, 540, 15], [226, 556, 11], [120, 520, 10]].map(([x, y, r]) => ellipse(x, y, r, r * 0.75)).join(""), FAUVE[0], 0.5, 1.4) }) +
    touche(ellipse(126, 396, 17), MAT.lin) + forme(ellipse(122, 396, 4, 5) + ellipse(133, 395, 4, 5), ENCRE, 0.8) +
    // tête enfoncée dans les épaules
    place(
      180,
      330,
      stalactites([[86, -30, 58, 24, 74], [68, -58, 50, 24, 50], [96, 0, 50, 22, 92]], m) +
        relief(trace([[-86, -10], [-70, -58], [-20, -84], [40, -80], [84, -46], [98, 6], [88, 54], [40, 84], [-30, 84], [-80, 50]]), m, { rond: 20, contre: 5, dedans: forme(ellipse(0, -6, 90, 24), m[0], 0.4, 9) }) +
        stalactites([[-62, -58, 40, 20, 96], [-36, -74, 34, 20, 92], [-6, -82, 42, 22, 88], [28, -82, 34, 20, 84], [56, -70, 44, 22, 78]], m) +
        // oreille en feuille de chou
        relief(trace([[78, -18], [112, -44], [138, -24], [132, 14], [100, 32], [80, 18]]), m, { rond: 8, contre: 3.6 }) + forme(ellipse(108, -6, 14, 17), NEZ[1], 0.6, 4) +
        // bouche molle, une dent de travers
        forme(trace([[-72, 50, 1], [-20, 62], [40, 58], [80, 36, 1], [64, 72], [10, 84], [-48, 76]]), "#4A1640") + touche("M22 60L44 57L41 76L26 78ZM-46 57L-28 60L-31 70L-43 69Z", MAT.lin) + croc(60, 66, 26, 15, 268) +
        oeil(-34, -22, 16, m, { iris: "#FFC94A", ouvert: 0.86, regard: [-0.2, -0.5], pente: -8 }) + oeil(26, -24, 18, m, { iris: "#FFC94A", ouvert: 0.8, regard: [-0.2, -0.5], pente: 8 }) +
        // LE nez
        forme(ellipse(-20, 46, 60, 20), m[0], 0.5, 8) + relief(trace([[-14, -34], [12, -30], [32, 4], [42, 30], [24, 56], [-20, 64], [-70, 58], [-92, 30], [-80, 2], [-44, -12]]), NEZ, { rond: 17, contre: 5, dedans: forme(ellipse(-56, 44, 12, 8) + ellipse(-6, 48, 13, 8), "#6A1F58", 0.85, 1.6) + forme(ellipse(8, 0, 13, 9), "#FFFFFF", 0.8, 4) }) + touche(ellipse(-60, 8, 8, 7), NEZ),
      2,
      1.02,
    ) +
    membre([[312, 380], [366, 310], [344, 218], [300, 164]], [92, 76, 60, 44], m, { rond: 16, contre: 5.5 }) +
    touche(trace([[272, 158], [266, 122], [280, 106], [292, 122], [298, 158]]) + trace([[298, 160], [296, 124], [308, 110], [320, 128], [322, 162]]) + trace([[322, 164], [322, 138], [334, 124], [344, 142], [340, 170]]), m)
  );
}

/** Le grand voûté, nez en concombre, gourdin de pierre. */
function echalas() {
  const m = GALET;
  return (
    pied(420, 600, 110, m) + pied(544, 602, 114, m) +
    membre([[436, 470], [424, 540], [422, 580]], [74, 60, 52], m, { rond: 13, contre: 4 }) + membre([[534, 470], [548, 540], [544, 580]], [80, 64, 54], m, { rond: 13, contre: 4.5 }) +
    relief(trace([[398, 250], [462, 190], [548, 196], [604, 268], [602, 390], [566, 490], [470, 508], [408, 460], [384, 350]]), m, { rond: 34, contre: 6, dedans: forme(ellipse(456, 380, 58, 92), m[3], 0.6, 16) + forme([[580, 330, 9], [586, 360, 6], [566, 306, 6]].map(([x, y, r]) => ellipse(x, y, r)).join(""), m[1], 0.7, 1) }) +
    relief(fourrure([[392, 430, 0], [470, 456, 0], [598, 420, 0], [600, 500, 0.8], [560, 530, 1.3], [480, 540, 1.3], [410, 526, 1.2], [386, 480, 0.4]], 22, { graine: 9, pas: 25, couche: 0.1 }), FAUVE, { rond: 13, contre: 4 }) + corde([[388, 432], [470, 458], [602, 420]], 14, MAT.cuirClair) + place(446, 462, touche(gelule(-20, 0, 20, 0, 11) + ellipse(-22, -6, 7) + ellipse(-22, 6, 7) + ellipse(22, -6, 7) + ellipse(22, 6, 7), MAT.lin), -8) +
    // tête penchée en avant, le nez jusqu'au ventre
    place(
      446,
      196,
      stalactites([[70, -46, 62, 25, 60], [84, -16, 64, 25, 80], [46, -72, 50, 24, 40]], m) +
        relief(trace([[-70, 0], [-62, -52], [-22, -84], [32, -84], [72, -50], [84, 4], [72, 58], [24, 92], [-34, 88], [-68, 48]]), m, { rond: 18, contre: 5, dedans: forme(ellipse(0, -2, 80, 22), m[0], 0.42, 9) }) +
        stalactites([[-48, -62, 36, 19, 98], [-24, -78, 40, 20, 92], [4, -86, 34, 20, 88], [32, -82, 42, 21, 82]], m) +
        relief(trace([[62, -14], [96, -46], [126, -32], [122, 8], [90, 28], [66, 20]]), m, { rond: 8, contre: 3.6 }) + forme(ellipse(94, -6, 13, 16), NEZ[1], 0.6, 4) + rouet(116, 22, 13, 9) +
        forme(trace([[-14, 60, 1], [20, 62], [62, 44, 1], [50, 70], [18, 78]]), "#4A1640") + touche("M6 62L24 62L22 73H9Z", MAT.lin) + croc(46, 62, 25, 14, 270) +
        oeil(-34, -20, 15, m, { iris: "#F28A5A", ouvert: 0.55, regard: [-0.3, 0.3], pente: 12 }) + oeil(20, -22, 18, m, { iris: "#F28A5A", ouvert: 0.62, regard: [-0.4, 0.3], pente: -12 }) +
        amas([[[-12, -34], [-30, -50], [-46, -48], [-62, -38], 14], [[-6, -36], [12, -54], [34, -52], [50, -40], 16]].map((g) => meche(...g)).join(""), m[0], 1, 0.6) +
        relief(trace([[-24, -30], [2, -28], [10, 10], [2, 50], [-14, 92], [-32, 128], [-62, 138], [-86, 118], [-84, 84], [-62, 50], [-44, 14]]), NEZ, { rond: 15, contre: 5, dedans: forme(ellipse(-70, 116, 9, 7), "#6A1F58", 0.8, 1.4) + forme(ruban([[-8, -10], [-14, 30], [-36, 80]], [4, 12, 5]), "#FFFFFF", 0.45, 4) + fil("M-52 40Q-34 48 -12 42M-66 70Q-46 80 -22 72", NEZ[0], 3, 0.35, 1) }) +
        // sa locataire
        place(-44, 140, touche(trace([[-4, 0], [-30, 6], [-50, -4, 1], [-44, 22], [-34, 18, 1], [-24, 34], [-12, 24, 1], [0, 40], [12, 24, 1], [24, 34], [34, 18, 1], [44, 22], [50, -4, 1], [30, 6], [4, 0]]), ["#2A1E5C", "#4A3A8A", "#7464B8", "#B4A8E8", "#FFE8D0"]) + relief(ellipse(0, 26, 15, 19), ["#2A1E5C", "#4A3A8A", "#7464B8", "#B4A8E8", "#FFE8D0"], { rond: 5, contre: 2 }) + touche(trace([[-12, 38, 1], [-16, 58, 1], [-2, 44, 1]]) + trace([[12, 38, 1], [16, 58, 1], [2, 44, 1]]), ["#2A1E5C", "#4A3A8A", "#7464B8", "#B4A8E8", "#FFE8D0"]) + forme(ellipse(-6, 32, 4) + ellipse(6, 32, 4), "#FFE98A") + forme(ellipse(-6, 33, 1.8) + ellipse(6, 33, 1.8), ENCRE), 0, 0.9),
      -3,
      1.06,
    ) +
    // bras long, gourdin de pierre traîné
    place(566, 604, relief(trace([[-30, -8], [-42, -70], [-30, -130], [-12, -176], [12, -176], [24, -130], [44, -70], [34, -6], [0, 4]]), MAT.pierre, { rond: 16, contre: 5, dedans: forme(trace([[-40, -90, 1], [0, -70, 1], [10, -10, 1], [-40, 0, 1]]), MAT.pierre[1], 0.55, 1) }) + corde([[-26, -130], [0, -122], [22, -132]], 9) + corde([[-22, -146], [0, -138], [20, -148]], 9), 4) +
    membre([[570, 262], [622, 340], [606, 420], [578, 440]], [94, 76, 58, 42], m, { rond: 16, contre: 5.5 }) + griffe(568, 444, m, { ech: 1.02, angle: 4 })
  );
}

export function grolls() {
  const duo = (...svg) => recadre(svg.join(""), 0.94, -2);
  return ensemble([
    ["aura", lueur(330, 320, 310, "#FFE6D0", 0.3, 0.95), sol(200, 170), sol(490, 160)],
    ["cape", duo(echalas())],
    ["corps", duo(trapu())],
    [
      "eclat",
      duo([[70, 196, 12, 1], [330, 186, 40, 0.8], [40, 120, 0, 0.7]].map(([x, y, a, e]) => place(x, y, touche(trace([[-9, 5, 1], [-6, -7, 1], [5, -8, 1], [10, 2, 1], [3, 8, 1]]), MAT.pierre), a, e)).join("")),
      etoile(300, 40, 9, "#FFFFFF"), brume([[190, 604, 160], [490, 604, 150]]), poussiere(26, 14, (h) => [40 + 560 * h(), 60 + 520 * h(), 1.3], "#FFF1C0", 0.9),
    ],
  ]);
}
