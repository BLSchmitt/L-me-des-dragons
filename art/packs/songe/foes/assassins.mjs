// Les assassins de la secte : l'un au ras du sol, deux croissants d'acier dehors ; l'autre debout derrière, un doigt sur
// la bouche. Sous les capuches, on ne voit que leurs yeux verts.
import { MAT, amas, ellipse, ensemble, fil, fiole, forme, gelule, lameCourbe, lineaire, lueur, place, pli, poussiere, relief, rouet, ruban, touche, trace } from "../style.mjs";
import { brume, capuchon, corde, griffe, membre, recadre, sol, yeuxLuisants } from "./atelier.mjs";

const PRUNE = ["#2C1858", "#572C7C", "#8A4AA0", "#C78CD4", "#FFE2EE"];
const NOCTURNE = ["#1B2360", "#2F4A8E", "#4B78B8", "#92C0E6", "#FFF0D2"];
const SOMBRE = ["#1E1648", "#362A6C", "#52438E", "#8274BC", "#FFE2D0"];
const ACIDE = "#7CF29A";

/** Dague en croissant, garde dentée : poignée en (0, 0), pointe en haut. */
const dague = (sens) =>
  lueur(0, -60, 70, ACIDE, 0.35) + lameCourbe(118, 17, { sens, ventre: 0.34 }) + touche(gelule(0, 2, 0, 34, 11), MAT.cuir) + rouet(0, 0, 15, 9) + touche(ellipse(0, 38, 7), MAT.laiton);
/** Le bas d'une cape, en lambeaux. */
const lambeaux = (d, mat, plis, o = {}) => relief(trace(d), mat, { rond: 22, contre: 5, dedans: plis.map(([p, w]) => pli(p, w, mat)).join(""), ...o });

/** Celui qui se tait. */
const debout = () =>
  lambeaux([[396, 214], [470, 206], [528, 250], [562, 330], [592, 430], [606, 520], [624, 594, 1], [590, 574, 1], [572, 602, 1], [540, 578, 1], [512, 604, 1], [478, 580, 1], [446, 604, 1], [416, 582, 1], [380, 602, 1], [372, 500], [366, 380], [372, 270]], NOCTURNE, [[[[470, 240], [500, 380], [498, 600]], 26], [[[524, 280], [560, 420], [580, 580]], 22], [[[404, 320], [410, 460], [398, 600]], 22]]) +
  // la doublure et ce que la cape cache : ceinture, montre arrêtée
  forme(trace([[398, 250], [430, 262], [446, 380], [452, 590, 1], [418, 580, 1], [390, 596, 1], [380, 420]]), SOMBRE[0], 0.85, 1) +
  relief(trace([[396, 262], [428, 268], [438, 340], [436, 400], [384, 398], [380, 330]]), SOMBRE, { rond: 10, contre: 2.4 }) + touche(ruban([[378, 392], [410, 402], [440, 394]], [17, 18, 17]), MAT.cuir) + touche(ellipse(410, 399, 11), MAT.laiton) + touche(ruban([[384, 280], [410, 330], [438, 386]], [12, 12, 12]), MAT.cuir) +
  relief(trace([[388, 402], [438, 402], [436, 500], [430, 590, 1], [392, 590, 1], [388, 500]]), SOMBRE, { rond: 10, contre: 2 }) + touche(trace([[434, 588], [436, 602, 1], [366, 602, 1], [368, 592], [392, 582]]), MAT.cuir) +
  // la fiole, à bout de bras derrière la cape
  membre([[522, 292], [566, 330], [584, 300], [576, 262]], [58, 48, 40, 28], NOCTURNE, { rond: 11, contre: 4, dedans: pli([[540, 290], [566, 320], [590, 326]], 12, NOCTURNE) }) + fiole(576, 232, 66, ACIDE) + griffe(577, 248, SOMBRE, { ech: 0.62, angle: 3 }) +
  // tête
  forme(ellipse(446, 232, 72, 22), NOCTURNE[0], 0.7, 9) +
  place(436, 158, capuchon(NOCTURNE, { bec: [132, -58], dedans: yeuxLuisants([[-36, 4, 15, 8, 8], [8, 2, 18, 9, -8]], ACIDE) + forme(ruban([[-46, 44], [-16, 52], [20, 42]], [40, 46, 36]), SOMBRE[1], 1, 2) + forme(ruban([[-48, 32], [-16, 38], [26, 28]], [2, 4, 2]), SOMBRE[3], 0.8, 1) }), 0, 0.92) +
  // « chut »
  membre([[398, 300], [352, 318], [346, 268], [384, 232]], [52, 46, 38, 26], NOCTURNE, { rond: 11, contre: 3 }) + touche(ruban([[364, 254], [378, 246], [392, 250]], [8, 30, 8]), MAT.cuir) +
  touche(gelule(402, 214, 402, 176, 12), SOMBRE) + relief(trace([[380, 236], [386, 214], [404, 204], [420, 214], [420, 234], [400, 246]]), SOMBRE, { rond: 6, contre: 2.4 }) + forme(gelule(388, 222, 408, 218, 2) + gelule(388, 230, 408, 227, 2), SOMBRE[0], 0.8);

/** Celui qui bondit. */
const tapi = () =>
  // la cape file derrière lui
  lambeaux([[176, 300], [250, 280], [336, 306], [420, 352], [500, 372], [560, 356, 1], [528, 396], [560, 420, 1], [500, 440], [520, 482, 1], [456, 478], [452, 520, 1], [400, 500], [340, 500], [260, 480], [190, 420]], PRUNE, [[[[250, 300], [360, 360], [540, 376]], 24], [[[240, 340], [340, 420], [500, 450]], 24]]) +
  // jambe arrière tendue, jambe avant pliée
  membre([[300, 462], [372, 490], [424, 540], [446, 580]], [74, 56, 42, 34], SOMBRE, { rond: 13, contre: 4 }) + relief(trace([[424, 560], [468, 566], [480, 602, 1], [400, 602, 1], [396, 592], [420, 586]]), MAT.cuir, { rond: 6, contre: 2.6 }) +
  membre([[270, 460], [180, 454], [136, 480], [142, 570]], [82, 66, 54, 36], SOMBRE, { rond: 14, contre: 4 }) + relief(trace([[122, 536], [164, 536], [166, 602, 1], [88, 602, 1], [90, 588], [118, 580]]), MAT.cuir, { rond: 7, contre: 2.8 }) + touche(ruban([[118, 542], [142, 550], [168, 540]], [9, 10, 9]), MAT.cuirClair) +
  // torse ramassé, sangles
  relief(trace([[150, 330], [220, 300], [300, 330], [334, 400], [318, 470], [256, 492], [204, 468], [160, 410]]), PRUNE, { rond: 22, contre: 5, dedans: pli([[250, 320], [280, 400], [262, 480]], 18, PRUNE) }) + touche(ruban([[182, 336], [236, 400], [306, 446]], [17, 18, 17]), MAT.cuir) + touche(ruban([[196, 462], [256, 478], [322, 452]], [18, 20, 18]), MAT.cuir) + rouet(240, 402, 19, 10) + corde([[322, 456], [350, 470], [344, 498]], 6) +
  // bras arrière : la seconde lame, haut levée
  place(392, 316, dague(1), 74) + membre([[288, 352], [334, 372], [366, 350], [384, 326]], [58, 50, 40, 28], PRUNE, { rond: 12, contre: 4 }) + touche(ruban([[356, 330], [374, 342], [392, 354]], [8, 32, 8]), MAT.cuir) + griffe(388, 316, SOMBRE, { ech: 0.74, angle: 66 }) +
  // tête
  forme(ellipse(196, 356, 78, 24), PRUNE[0], 0.7, 9) +
  place(176, 282, capuchon(PRUNE, { bec: [150, -100], dedans: yeuxLuisants([[-38, 2, 17, 9, 14], [8, 0, 20, 10, -14]], ACIDE) + forme(ruban([[-46, 46], [-16, 54], [20, 44]], [40, 46, 36]), SOMBRE[1], 1, 2) + forme(ruban([[-48, 34], [-16, 40], [26, 30]], [2, 4, 2]), SOMBRE[3], 0.8, 1) }), -8, 1.06) +
  // bras avant : la lame pointée
  membre([[190, 398], [134, 402], [92, 382]], [54, 46, 30], PRUNE, { rond: 12, contre: 4 }) + touche(ruban([[104, 366], [98, 388], [108, 408]], [8, 30, 8]), MAT.cuir) + place(76, 376, dague(-1), -104) + griffe(80, 376, SOMBRE, { ech: 0.74, angle: -96 });

export function assassins() {
  const duo = (...svg) => recadre(svg.join(""), 0.93, 34);
  return ensemble([
    ["aura", lueur(330, 330, 310, "#C9F5D2", 0.3, 0.95), sol(480, 150), sol(270, 220)],
    ["cape", duo(debout())],
    ["corps", duo(tapi())],
    ["eclat", brume([[180, 604, 150], [470, 604, 160]], "#D8F5E0"), poussiere(22, 14, (h) => [40 + 560 * h(), 60 + 520 * h(), 1.3], ACIDE, 0.9)],
  ]);
}
