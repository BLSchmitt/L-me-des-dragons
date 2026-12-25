// La meute : une chef de meute au collier de piège brisé, un hurleur, un rôdeur dont on voit surtout les yeux, et un
// louveteau qui fait très exactement ce qu'il peut pour avoir l'air méchant.
import { MAT, amas, decoupe, ellipse, ensemble, etoile, fil, forme, lineaire, lueur, meche, motif, pierre, place, poussiere, relief, rouet, ruban, touche, trace } from "../style.mjs";
import { brume, croc, dents, fourrure, membre, oeil, recadre, sol } from "./atelier.mjs";

const ARGENT = ["#3E3E94", "#7480C2", "#AFBEE6", "#E6EEFC", "#FFFFFF"];
const NUIT = ["#1E1C5E", "#353A88", "#5560B2", "#8F9EDC", "#FFE9C8"];
const FEUILLE = ["#4E3472", "#8A6488", "#C49A9C", "#F0D2BC", "#FFF4D8"];
const PETIT = ["#5A4A90", "#98889C", "#D4C2B4", "#F8ECD8", "#FFFFFF"];
const NEIGE = ["#8A8CCC", "#C6CCF0", "#F4F4FF", "#FFFFFF", "#FFFFFF"];
const ROCHE = ["#4B4A9A", "#7C7FC4", "#A9AEDF", "#DADDF4", "#FFFFFF"];
const ENCRE = "#1C1444";
const TRUFFE = ["#120C2E", "#261E4C", "#463C72", "#9A92C4", "#FFFFFF"];

/**
 * Tête de loup de trois quarts vers la gauche ; (0, 0) entre les yeux, large d'environ 200.
 * gueule : « crocs » (babines retroussées), « ouverte » (hurle), « moue » (louveteau).
 */
function tete(mat, { gueule = "crocs", iris = "#FFC23A", ouvert = [0.5, 0.56], graine = 1, oreilles = 1, colere = 1 } = {}) {
  const pavillon = (a) => relief(trace([[-30, 14], [-32, -30], [-8, -92, 1], [22, -40], [30, 12]]), mat, { rond: 9, contre: 4 }) + touche(trace([[-15, 8], [-17, -26], [-6, -68, 1], [11, -34], [15, 8]]), a);
  const rose = ["#5A2E7A", "#8E5A9E", "#C894BC", "#EEC4D4", "#FFE4E4"];
  const babine = gueule === "crocs";
  return (
    place(-34, -52, pavillon(rose), -22, 0.94 * oreilles) +
    // mâchoire
    (gueule === "ouverte"
      ? relief(trace([[40, 34], [10, 66], [-36, 92], [-76, 100], [-84, 84], [-50, 60], [0, 30]]), mat, { rond: 8, contre: 3 })
      : relief(trace([[44, 40], [8, 66], [-46, 74], [-92, 66], [-96, 52], [-50, 44]]), NEIGE, { rond: 7, contre: 2 })) +
    // crâne et joues hirsutes
    relief(fourrure([[-52, -34, 0], [-28, -66, 0], [20, -76, 0.2], [62, -56, 0.5], [84, -14, 1.2], [84, 30, 1.8], [56, 66, 2], [14, 58, 0], [-30, 40, 0], [-56, 4, 0]], 15, { pas: 21, graine }), mat, {
      rond: 16, contre: 5,
      dedans: forme(trace([[14, 60], [34, 12], [66, -4], [110, 20], [80, 90], [20, 90]]), NEIGE[2], 0.95, 6) + forme(trace([[-50, -40], [-14, -10], [10, -74], [-20, -80]]), mat[0], 0.4, 8),
    }) +
    place(46, -54, pavillon(rose), 16, 1.06 * oreilles) +
    // gueule
    (gueule === "moue"
      ? ""
      : gueule === "ouverte"
        ? forme(trace([[-104, 26, 1], [-50, 34], [34, 14, 1], [24, 44], [-20, 74], [-74, 90], [-84, 76], [-60, 56]]), "#4A1640") + forme(trace([[-72, 80], [-40, 58], [6, 44], [-14, 70]]), "#F0788A") + dents([[-76, 80], [-42, 66], [-4, 50]], -11) + dents([[-98, 30], [-50, 36], [6, 26]], 12) + croc(-88, 30, 22, 11, 96)
        : forme(trace([[-100, 40, 1], [-52, 44], [2, 36], [44, 16, 1], [30, 44], [-14, 60], [-66, 64], [-92, 56]]), "#4A1640") + dents([[-92, 58], [-52, 62], [-10, 56], [20, 42]], -11) + dents([[-94, 40], [-52, 46], [-4, 40], [30, 26]], 12) + croc(-82, 40, 22, 12, 94) + croc(2, 38, 18, 11, 88)) +
    // museau : le dessus de la couleur du pelage, les babines blanches
    relief(trace([[-16, -16], [-48, -6], [-92, 6], [-112, 22], [-102, 42], [-60, 48], [-10, 44], [34, 22], [22, -4]]), NEIGE, { rond: 10, contre: 2.4, dedans: forme(trace([[-120, 4], [-60, 14], [-14, 24], [20, 40], [50, 10], [20, -30], [-60, -30]]), mat[2], 1, 5) + (babine ? fil("M-54 12Q-46 4 -36 8M-46 20Q-38 12 -28 16", mat[0], 3, 0.6, 0.6) : "") }) +
    relief(trace([[-94, 0], [-112, 0], [-126, 12], [-120, 28], [-102, 32], [-88, 20]]), TRUFFE, { rond: 6, contre: 2 }) + forme(ellipse(-106, 7, 7, 3.4), "#FFFFFF", 0.85, 0.8) +
    (gueule === "moue" ? fil("M-96 40Q-70 56 -40 48T10 38", ENCRE, 4, 0.8) + croc(-34, 46, 13, 9, 92) : forme(ruban([[24, 28], [42, 18], [52, 4]], [5, 5, 0]), ENCRE, 0.5, 1.2)) +
    // yeux
    (gueule === "ouverte"
      ? fil("M-52 -14Q-38 -4 -22 -14M2 -16Q18 -4 38 -18", ENCRE, 6, 0.9)
      : oeil(-36, -16, 17 * oreilles, mat, { iris, ouvert: ouvert[0], pente: 14 * colere, pupille: 0.36 }) + oeil(14, -18, 21 * oreilles, mat, { iris, ouvert: ouvert[1], pente: -16 * colere, pupille: 0.36 })) +
    amas([[[-14, -26 - 6 * (1 - colere)], [-30, -44], [-44, -42], [-62, -44], 12], [[-8, -26 - 6 * (1 - colere)], [10, -50], [30, -50], [52, -40], 14]].map((m) => meche(...m)).join(""), NEIGE[3], 0.95, 0.6)
  );
}

/** Patte de loup : longue, coudée, posée sur y. */
const jambe = (pts, l, mat) => { const [x, y] = pts.at(-1); return membre(pts, l, mat, { rond: 8, contre: 3 }) + touche(trace([[x + l.at(-1) * 0.6, y - 12], [x + l.at(-1) * 0.62, y + 10, 1], [x - l.at(-1) * 1.35, y + 10, 1], [x - l.at(-1) * 1.4, y - 2], [x - l.at(-1) * 0.6, y - 15]]), mat) + fil(`M${x - l.at(-1) * 0.9} ${y - 3}v11M${x - l.at(-1) * 0.4} ${y - 5}v13`, mat[0], 2.4, 0.6); };
const queue = (pts, mat) => relief(fourrure(pts, 16, { graine: 8, pas: 19, couche: 0.9 }), mat, { rond: 12, contre: 4, dedans: forme(ellipse(pts[2][0], pts[2][1], 30, 26), NEIGE[2], 0.8, 9) });

/** La louve : debout, tête basse, une patte en avant. */
function louve() {
  return (
    queue([[520, 356, 0], [566, 340, 0.8], [612, 372, 1], [622, 436, 1.2], [596, 470, 1.3], [572, 430, 0.8], [540, 400, 0]], ARGENT) +
    jambe([[300, 420], [262, 480], [246, 540], [238, 590]], [60, 40, 28, 24], NUIT) + jambe([[482, 420], [460, 490], [488, 540], [476, 590]], [76, 48, 28, 24], NUIT) +
    relief(fourrure([[236, 300, 0], [292, 262, 0.9], [362, 270, 1], [440, 300, 0.5], [520, 316, 0.4], [560, 372, 0.5], [546, 440, 0.4], [480, 452, 0], [400, 466, 0.7], [330, 486, 1.2], [272, 470, 1.4], [238, 400, 1]], 19, { graine: 6, pas: 25 }), ARGENT, { rond: 30, contre: 6, dedans: forme(trace([[230, 340], [300, 380], [330, 440], [320, 500], [230, 500]]), NEIGE[2], 0.95, 12) + forme(ruban([[330, 286], [430, 312], [540, 334]], [10, 44, 16]), ARGENT[1], 0.75, 9) + forme(ellipse(410, 460, 110, 22), ARGENT[0], 0.35, 12) }) +
    jambe([[352, 420], [350, 486], [344, 540], [336, 590]], [72, 46, 32, 27], ARGENT) + jambe([[522, 410], [500, 480], [536, 534], [522, 590]], [96, 58, 30, 27], ARGENT)
  );
}

/** Le hurleur, assis sur un rocher derrière. */
const hurleur = () =>
  pierre([[414, 396], [630, 404], [646, 604], [398, 604]], { mat: ROCHE, graine: 5 }) + pierre([[438, 254], [606, 244], [628, 420], [420, 420]], { mat: ROCHE, graine: 9 }) +
  relief(trace([[430, 262, 1], [476, 238], [560, 234], [612, 250, 1], [618, 280], [588, 274], [560, 296], [520, 276], [480, 300], [440, 284]]), NEIGE, { rond: 8, contre: 3 }) +
  queue([[560, 210, 0], [604, 198, 0.8], [628, 214, 1], [622, 244, 1], [590, 252, 0.8], [558, 240, 0]], FEUILLE) +
  relief(fourrure([[446, 118, 0], [486, 96, 0.8], [532, 126, 0.9], [570, 180, 0.6], [586, 236, 0.4], [548, 256, 0], [470, 256, 0], [452, 210, 1.2], [436, 160, 1.4]], 15, { graine: 13, pas: 20 }), FEUILLE, { rond: 18, contre: 5, dedans: forme(trace([[436, 130], [470, 150], [486, 210], [476, 260], [430, 250]]), NEIGE[2], 0.95, 8) }) +
  membre([[478, 190], [474, 224], [470, 250]], [34, 26, 22], FEUILLE, { rond: 6, contre: 2.4 }) + touche(ellipse(464, 256, 17, 9), FEUILLE) +
  place(478, 92, tete(FEUILLE, { gueule: "ouverte", graine: 15 }), 48, 0.66);

/** Le rôdeur : ventre à terre, presque une ombre. */
const rodeur = () =>
  relief(fourrure([[96, 420, 0], [150, 388, 1], [214, 408, 0.8], [272, 420, 0.6], [304, 480, 0.5], [300, 560, 0.3], [262, 594, 0], [190, 586, 0], [170, 560, 0.4], [120, 556, 1], [88, 500, 1.2]], 17, { graine: 19, pas: 23 }), NUIT, { rond: 22, contre: 5, dedans: forme(ellipse(268, 520, 34, 60), NUIT[3], 0.35, 14) + forme(trace([[216, 420], [234, 480], [222, 560], [200, 590], [196, 500]]), NUIT[0], 0.6, 8) + forme(ellipse(110, 510, 28, 50), NUIT[2], 0.9, 9) }) +
  jambe([[128, 520], [106, 560], [92, 588]], [40, 30, 25], NUIT) + jambe([[184, 510], [172, 556], [156, 590]], [52, 36, 28], NUIT) + touche(trace([[226, 592], [232, 572], [262, 566], [292, 574], [296, 598, 1], [222, 598, 1]]), NUIT) +
  lueur(92, 424, 90, "#FFC23A", 0.35) + place(112, 434, tete(NUIT, { gueule: "crocs", iris: "#8FF0C8", ouvert: [0.62, 0.66], graine: 23 }), -4, 0.86);

/** Le louveteau : tout en oreilles. */
const louveteau = () =>
  touche(trace([[420, 560], [452, 536], [470, 548, 1], [456, 572], [426, 580]]), PETIT) +
  relief(fourrure([[352, 512, 0], [396, 504, 0.6], [430, 540, 0.7], [434, 592, 0.4], [350, 596, 0], [340, 560, 1]], 11, { graine: 27, pas: 16 }), PETIT, { rond: 14, contre: 4, dedans: forme(ellipse(352, 560, 18, 32), "#FFFFFF", 0.8, 6) }) +
  jambe([[362, 560], [354, 590]], [24, 19], PETIT) + jambe([[402, 562], [396, 592]], [28, 20], PETIT) +
  place(372, 476, tete(PETIT, { gueule: "moue", iris: "#7FC8F0", ouvert: [0.94, 1], graine: 29, oreilles: 1.32, colere: 0.7 }), -8, 0.58);

export function loups() {
  const meute = (...svg) => recadre(svg.join(""), 0.93, -4);
  return ensemble([
    ["aura", lueur(330, 320, 310, "#CFE0FF", 0.4, 0.95), sol(360, 270), sol(180, 130)],
    ["cape", meute(hurleur())],
    ["corps", meute(louve(), relief(ruban([[246, 306], [268, 352], [318, 372], [352, 350]], [18, 22, 22, 16]), MAT.cuir, { rond: 5, contre: 2.4 }), rouet(288, 370, 22, 11, { mat: MAT.laiton }))],
    ["tete", meute(place(238, 282, tete(ARGENT, { gueule: "crocs", graine: 3 }), -2, 1.12))],
    ["accessoire", meute(rodeur(), louveteau())],
    [
      "eclat",
      // l'haleine froide
      forme(ellipse(92, 350, 26, 12) + ellipse(66, 340, 18, 9) + ellipse(424, 66, 24, 12) + ellipse(402, 52, 16, 8), "#FFFFFF", 0.5, 7),
      brume([[160, 602, 150], [450, 604, 180]], "#E6F0FF", 0.6), poussiere(36, 6, (r) => [30 + 580 * r(), 40 + 550 * r(), 1.4], "#FFFFFF", 0.95), etoile(600, 90, 9, "#FFFFFF"),
    ],
  ]);
}
