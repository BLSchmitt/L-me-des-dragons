// Le grand cerf blanc : presque irréel. Une constellation s'est prise dans ses bois ; à son cou, le collier brisé des
// braconniers. On ne le combat pas, on le délivre.
import {
  MAT, PAL, amas, chaine, constellation, ellipse, ensemble, etoile, fil, forme, halo, lineaire, lueur, meche, orbite, place, poussiere, relief, rouet, ruban, touche, trace,
} from "../style.mjs";
import { brume, fourrure, membre, recadre, sol } from "./atelier.mjs";

const BLANC = ["#6A68C0", "#AEB2EA", "#E6E6FA", "#FFFDF8", "#FFFFFF"];
const LOIN = ["#5A5CB8", "#8F98DC", "#C2C8F2", "#E4E8FC", "#FFFFFF"];
const BOIS = ["#B478A0", "#EDB57E", "#FFE2A4", "#FFF8DA", "#FFFFFF"];
const SABOT = ["#3A2E7C", "#5E55A8", "#8C84D2", "#C8C2F4", "#FFFFFF"];

/** Une jambe fine : points de la hanche au boulet, puis le sabot. */
const jambe = (pts, l, mat) => {
  const [x, y] = pts.at(-1);
  return membre(pts, l, mat, { rond: 7, contre: 2.6 }) + touche(trace([[x - 9, y - 3, 1], [x + 9, y - 5, 1], [x + 12, y + 20, 1], [x - 17, y + 20, 1]]), SABOT) + forme(ellipse(x, y - 4, 12, 6), mat[3], 1, 1.4);
};

/** Un bois : la perche et ses andouillers, des rameaux de lumière peints du plus fin au plus gros. Racine en (0, 0). */
const ramure = (mat) =>
  touche(
    ruban([[-3, -24], [-32, -44], [-60, -50], [-82, -80]], [17, 15, 10, 1]) + ruban([[10, -72], [-14, -102], [-18, -138], [-40, -168]], [16, 14, 10, 1]) + ruban([[56, -124], [36, -156], [44, -190], [28, -216]], [15, 12, 9, 1]) +
      ruban([[80, -168], [110, -182], [124, -214]], [13, 10, 1]) + ruban([[36, -108], [74, -112], [106, -136]], [14, 10, 1]),
    mat,
  ) + touche(ruban([[0, 8], [-4, -36], [16, -84], [58, -128], [84, -178], [72, -228]], [24, 21, 19, 17, 12, 1]), mat) + fil("M6 -30Q8 -66 32 -96T72 -146", mat[4], 2.6, 0.9, 0.6);
/** Une traînée de lumière : crinière et queue s'effacent en aurore. */
const trainee = (pts, w, teintes) => forme(ruban(pts, pts.map((_, i) => w * Math.sin((Math.PI * (i + 0.7)) / pts.length))), lineaire(...pts[0], ...pts.at(-1), teintes), 0.9, 2.4);
const AURORE = [[0, "#FFFFFF", 0.95], [0.35, "#FFE9A8", 0.85], [0.7, "#8FF0E4", 0.6], [1, "#C9A8FF", 0]];
/** Le jabot : des rangs de mèches qui tombent, du plus sombre au plus clair. */
const jabot = [[0, LOIN[2]], [1, BLANC[2]], [2, "#FFFFFF"]].map(([r, c]) =>
  amas(Array.from({ length: 8 - r }, (_, i) => {
    const t = i / (7 - r);
    const [x, y] = [232 + 26 * r * 0.5 + t * (62 - r * 6), 300 + 58 * Math.sin(Math.PI * (0.1 + t * 0.62)) * 0.5 - r * 26 + t * 8];
    const [a, l] = [(118 - 46 * t) * (Math.PI / 180), 84 - r * 12 + 10 * Math.sin(i * 2.3)];
    const q = (k, d) => [x + Math.cos(a) * l * k - Math.sin(a) * d, y + Math.sin(a) * l * k + Math.cos(a) * d];
    return meche([x, y - 14], q(0.35, 9), q(0.7, 7), q(1, -7), 26);
  }).join(""), lineaire(300, 270, 230, 400, r === 2 ? ["#FFFFFF", [0.6, "#F4F2FF"], [1, "#CFD2F6"]] : [c, [1, LOIN[1]]]), 1, 0.7)).join("");
const POINTES = [[72, -226], [-80, -78], [-40, -166], [28, -214], [122, -212], [104, -134]];

export function cerf() {
  // tout le cerf, un peu réduit : ses bois tiennent dans le cadre
  const c = (...svg) => recadre(svg.join(""), 0.895, 6);
  const poser = ([x, y], ox, oy, a, sx) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return [ox + (x * c - y * s) * sx, oy + x * s + y * c]; };
  const proches = POINTES.map((p) => poser(p, 262, 168, 4, 1));
  return ensemble([
    [
      "aura",
      lueur(330, 300, 330, "#E2ECFF", 0.65, 0.95),
      halo(262, 170, 150, { dents: 34, o: 0.42, couleur: "#FFE9B0" }),
      sol(360, 210, { couleur: "#4A4AA8" }),
    ],
    [
      "cape", c(
      // crinière et queue de lumière
      trainee([[296, 190], [350, 214], [410, 262], [480, 250], [548, 196], [640, 190]], 44, AURORE), trainee([[300, 232], [366, 270], [440, 288], [520, 262], [600, 268], [670, 240]], 34, AURORE), trainee([[290, 170], [344, 180], [400, 214], [470, 200], [530, 150], [600, 130]], 26, AURORE),
      trainee([[548, 344], [600, 350], [626, 400], [600, 460], [636, 520], [690, 530]], 46, AURORE), trainee([[548, 350], [584, 390], [580, 440], [610, 490], [600, 560]], 26, AURORE),
      // le bois du fond
      place(232, 164, lueur(-10, -120, 120, "#FFE9B0", 0.4) + ramure(["#8A78BC", "#B8A2CC", "#E2CDC8", "#FFF0D4", "#FFFFFF"]), -12, [-0.92, 0.94]),
      // jambes du fond : l'une se lève
      jambe([[286, 400], [238, 446], [226, 470], [250, 520], [252, 542]], [46, 26, 22, 14, 13], LOIN),
      jambe([[474, 396], [462, 452], [492, 508], [482, 552], [478, 580]], [66, 40, 20, 15, 14], LOIN),
      // oreille du fond
      touche(trace([[232, 176], [204, 160], [172, 162, 1], [190, 184], [226, 196]]), LOIN),
      ),
    ],
    [
      "corps", c(
      // queue
      relief(fourrure([[534, 336, 0], [566, 334, 1], [582, 368, 1.4], [562, 398, 1.4], [544, 376, 0]], 12, { graine: 2, pas: 12 }), BLANC, { rond: 7, contre: 3 }),
      jambe([[532, 392], [506, 452], [548, 506], [536, 552], [532, 580]], [104, 58, 23, 17, 15], BLANC),
      jambe([[326, 404], [322, 456], [318, 500], [324, 548], [320, 580]], [62, 34, 23, 16, 15], BLANC),
      // corps et encolure d'un seul tenant
      relief(trace([[244, 186], [282, 176], [306, 220], [336, 276], [392, 304], [462, 302], [522, 306], [566, 344], [572, 402], [540, 444], [486, 424], [412, 432], [342, 450], [292, 436], [256, 396], [236, 340], [226, 280], [222, 232]]), BLANC, {
        rond: 30, contre: 6,
        dedans: forme(ellipse(410, 446, 120, 26), LOIN[1], 0.75, 14) + forme(ellipse(516, 372, 44, 52), "#FFFFFF", 0.85, 14) + forme(trace([[470, 330], [486, 380], [476, 430], [450, 440], [460, 380]]), LOIN[1], 0.45, 9) + forme(trace([[330, 300], [352, 350], [346, 410], [318, 430], [330, 360]]), LOIN[1], 0.5, 9) + forme(ellipse(296, 250, 16, 50), "#FFFFFF", 0.7, 9),
      }),
      jabot,
      // poussière d'étoiles sur la croupe : ses taches de faon
      [[430, 334, 7], [462, 326, 5], [494, 338, 8], [476, 356, 5], [520, 360, 6], [446, 360, 6], [408, 342, 5]].map(([x, y, r]) => etoile(x, y, r, "#FFD98A")).join(""),
      ),
    ],
    [
      "tenue", c(
      // le collier des braconniers, ouvert, et ce qui reste de la chaîne
      relief(ruban([[222, 262], [250, 284], [288, 278], [318, 250]], [17, 20, 20, 16]), MAT.cuir, { rond: 5, contre: 2.4 }), rouet(262, 284, 19, 11), chaine([[262, 302], [268, 326], [256, 346], [264, 368]], 7, MAT.laiton),
      ),
    ],
    [
      "tete", c(
      // tête de profil, un peu tournée vers nous
      relief(trace([[268, 162], [286, 190], [280, 224], [252, 240], [222, 246], [190, 262], [164, 270], [142, 262], [138, 244], [156, 226], [180, 204], [204, 172], [234, 152]]), BLANC, {
        rond: 13, contre: 4,
        dedans: forme(ellipse(250, 240, 40, 14), LOIN[1], 0.7, 8) + forme(trace([[136, 236], [152, 232], [164, 250], [152, 272], [134, 266]]), "#B98CC4", 0.75, 5) + forme(ellipse(204, 236, 22, 9), "#F6C6DC", 0.6, 7) + forme(ruban([[228, 160], [196, 196], [160, 236]], [6, 11, 5]), "#FFFFFF", 0.9, 4),
      }),
      forme(ellipse(147, 247, 5, 3.6), "#4A2E72") + fil("M144 259Q162 266 182 256", "#7A5AA0", 3, 0.85),
      // l'œil : grand, doux, un peu triste
      forme(ellipse(214, 200, 19, 16), LOIN[1], 0.7, 4) + forme(trace([[196, 202, 1], [206, 189], [222, 188], [232, 200, 1], [222, 211], [206, 211]]), "#2A1E5C") + forme(ellipse(215, 205, 9, 5.5), "#7A6AE0", 0.9, 1) + forme(ellipse(219, 195, 4.4) + ellipse(207, 205, 2), "#FFFFFF") + forme(ruban([[190, 200], [206, 187], [222, 186], [236, 198]], [1, 4.6, 4.6, 2]), "#2A1E5C"),
      forme(ruban([[196, 180], [210, 173], [226, 175]], [0, 5, 0]), LOIN[1], 0.8, 1),
      // oreille proche
      relief(trace([[264, 184], [290, 158], [334, 150, 1], [322, 180], [290, 202]]), BLANC, { rond: 7, contre: 3 }) + forme(trace([[276, 186], [298, 168], [322, 158, 1], [308, 180], [288, 194]]), "#F2B4D4", 0.8, 3),
      // le bois proche
      place(262, 168, lueur(20, -120, 150, "#FFE9B0", 0.6) + ramure(BOIS), 4),
      amas([[[246, 176], [240, 156], [252, 146], [244, 132], 16], [[262, 172], [262, 152], [274, 146], [272, 130], 16]].map((m) => meche(...m)).join(""), "#FFFFFF", 0.95, 0.6),
      ),
    ],
    [
      "eclat",
      c(constellation(proches.map(([x, y], i) => [x, y, i % 2 ? 1.2 : 1.5]), [[1, 2], [2, 3], [3, 0], [0, 4], [4, 5]], "#FFE08A", 1)),
      orbite(300, 170, 236, 62, -12, [[196, 11, 10], [330, -7]], { couleur: "#FFE7A0", o: 0.8 }),
      // l'herbe pousse sous ses pas
      [[262, 566, 0.8], [300, 602, 1], [452, 602, 1], [500, 604, 1]].map(([x, y, k]) => fil(ellipse(x, y, 30 * k, 6 * k), "#FFF0B0", 2.4, 0.9, 0.6) + lueur(x, y, 34 * k, "#FFF0B0", 0.7, 0.3)).join(""),
      [[226, 600, 1], [340, 606, 0.8], [404, 602, 1.1], [540, 604, 1]].map(([x, y, k]) => place(x, y, fil("M0 0Q-2 -14 -10 -22M0 0Q2 -18 2 -30M0 0Q4 -12 12 -18", "#6FD8B8", 3.4) + etoile(2, -32, 7, "#FFF0B0") + etoile(-11, -24, 5, "#FFFFFF"), 0, k)).join(""),
      brume([[270, 602, 150], [480, 604, 140]], "#EAF2FF", 0.65), poussiere(44, 6, (r) => [60 + 540 * r(), 40 + 550 * r(), 1.5], "#FFFFFF", 0.95),
    ],
  ]);
}
