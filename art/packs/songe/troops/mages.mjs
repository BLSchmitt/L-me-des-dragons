// Les mages : trois apprentis dans des robes taillées pour plus grand, des bâtons où une étoile a bien voulu se poser,
// et un étendard couvert d'astres. Celui du milieu a pris le chapeau du maître.
import { MAT, amas, cou, ellipse, etoile, fil, forme, gelule, lineaire, lueur, meche, motif, place, pli, poussiere, rouet, ruban, trace, volume } from "../style.mjs";
import { buste, figure, hampe, manche, medaillon, ombrePortee, sceau, visageDeTroupe } from "./medaillon.mjs";

const TON = { haut: "#241A6E", milieu: "#6A3EC0", bas: "#D888DE", sol: "#FFD6C4", halo: "#FFF4FF", halo2: "#E8BEFA", halo3: "#9A66DC", aurore: ["#8FE6F0", "#FF9FD8"] };
const NUIT = ["#1C1660", "#35309C", "#5D59D6", "#A6A0FA", "#FFE6CC"];
const PRUNE = ["#3E1E70", "#7A3AA0", "#B866CC", "#EDA8EE", "#FFEBD4"];
const AZUR = ["#23307E", "#3A62B4", "#62A0E0", "#ACDCFA", "#FFF0CC"];
const astre = (x, y, r) => etoile(x, y, r, "#FFE59A");

/** Le chapeau du maître : immense, mou, semé d'étoiles, enfoncé jusqu'aux sourcils. Repère du visage. */
const chapeau = () =>
  volume(trace([[-84, -44], [-70, -120], [-34, -196], [10, -248], [70, -262], [112, -232, 1], [74, -226], [56, -196], [72, -120], [80, -50], [0, -34]]), NUIT, { rond: 22, contre: 7, dedans: pli([[-34, -186], [20, -176], [56, -190]], 16, NUIT) + pli([[-52, -140], [10, -124], [64, -140]], 16, NUIT) + astre(-22, -92, 20) + astre(36, -150, 15) + astre(22, -218, 11) + astre(46, -82, 9) }) +
  volume(trace([[-146, -14], [-120, -50], [-60, -62], [10, -62], [84, -64], [130, -44], [140, -20], [90, -34], [10, -26], [-60, -20], [-106, -2]]), NUIT, { rond: 12, contre: 6 }) + volume(ruban([[-82, -58], [-20, -48], [40, -48], [82, -62]], [18, 20, 20, 18]), MAT.laiton, { rond: 5, contre: 2 }) + rouet(20, -48, 18, 10, { mat: MAT.cuivre });

/** Une robe trop longue : le col bâille, tout tombe en plis. */
const robe = (mat) =>
  buste(mat, [[[-90, 170], [-120, 280], [-110, 440]], [[96, 170], [124, 280], [112, 440]], [[-30, 200], [-36, 300], [-30, 440]]].map((p) => pli(p, 26, mat)).join("")) +
  volume(trace([[-78, 92, 1], [-40, 140], [4, 158], [48, 138], [82, 88, 1], [112, 110], [70, 178], [4, 206], [-64, 180], [-110, 116]]), mat, { rond: 14, contre: 5 });

export function mages() {
  // l'étoile au bout du bâton
  const feu = motif(lueur(0, 0, 54, "#BFF4FF", 1) + lueur(0, 0, 34, "#FFFFFF", 1) + etoile(0, 0, 36, "#FFFFFF") + etoile(0, 0, 20, "#FFF0A8"));
  const baton = motif(volume(ruban([[1, 84], [-3, 40], [3, -30], [0, -96]], [12, 12, 11, 10]), MAT.bois, { rond: 3.4 }) + volume(trace([[0, -90], [-22, -104], [-26, -132], [-10, -150], [-14, -130], [0, -112], [14, -130], [10, -150], [26, -132], [22, -104]]), MAT.laiton, { rond: 5, contre: 2 }));
  // la manche avale la main : il n'en sort que le bout des doigts
  const bout = (x, y, mat) => volume(trace([[x - 25, y - 16], [x, y - 24], [x + 25, y - 16], [x + 30, y + 22], [x, y + 32], [x - 30, y + 22]]), mat, { rond: 8, contre: 3 }) + [-13, 0, 13].map((d) => volume(gelule(x + d, y - 18, x + d, y - 25, 12), MAT.peauClaire, { rond: 3, contre: 1 })).join("");
  const gauche =
    amas(trace([[-70, -90], [0, -126], [64, -100], [88, -40], [84, 60], [60, 110], [-70, 120], [-100, 60], [-100, -20]]), "#2A1A48", 1, 1.6) + robe(PRUNE) + cou(MAT.peauBrune, { large: 30, bas: 130 }) +
    visageDeTroupe({ peau: MAT.peauBrune, machoire: 0.94, menton: -6, yeux: { iris: "#8A5A2C", regard: [5, -3], h: 15, w: 23, cils: 0.7 }, sourcils: { couleur: "#241638", leve: [3, 4], fronce: [-1, -1] }, nez: { long: -5 }, bouche: { sourire: 0.8, coins: [1, 2], levre: 0.8, couleur: "#C25A6C", ouverte: 0.25 }, joues: 0.8 }) +
    amas([[[6, -122], [-50, -124], [-62, -60], [-86, 60], 44], [[0, -122], [60, -120], [62, -70], [80, 30], 38], [[10, -122], [-20, -112], [-30, -70], [-60, -40], 34]].map((m) => meche(...m)).join(""), lineaire(80, -120, -80, 60, ["#7A5C9C", [0.4, "#46306E"], [1, "#2A1A48"]]), 1, 0.8) + place(-46, -92, etoile(0, 0, 26, "#FFE08A"));
  const droite =
    robe(AZUR) + cou(MAT.peauClaire, { large: 28, bas: 130 }) +
    visageDeTroupe({ peau: MAT.peauClaire, machoire: 0.9, menton: 2, yeux: { iris: "#5A8AC8", regard: [-5, -2], h: 12 }, sourcils: { couleur: "#C08A48", leve: [0, 4], fronce: [0, 0] }, nez: { long: 3, bosse: 2, rouge: 0.4 }, bouche: { sourire: -0.2, coins: [0, 1], levre: 0.5 } }) +
    // lunettes rondes, cheveux en épis
    fil(ellipse(-24, 2, 27) + ellipse(37, 2, 22) + "M3 0L15 0M-51 -2L-72 -8", MAT.laiton[1], 6) + fil(ellipse(-24, 1, 27) + ellipse(37, 1, 22), MAT.laiton[3], 2.6) +
    amas([[[-60, 0], [-104, -30], [-92, -80], [-118, -96], 40], [[-56, -60], [-90, -90], [-66, -130], [-84, -150], 44], [[-30, -90], [-40, -130], [-10, -150], [-20, -176], 44], [[10, -96], [16, -132], [44, -144], [44, -170], 42], [[40, -84], [70, -112], [86, -108], [106, -128], 36], [[20, -110], [-30, -116], [-40, -70], [-66, -44], 44], [[10, -110], [50, -112], [60, -74], [66, -30], 36], [[0, -110], [10, -90], [-8, -70], [10, -50], 30]].map((m) => meche(...m)).join(""), lineaire(80, -150, -70, 0, ["#FFF0B8", [0.4, "#F0BE62"], [1, "#B8744E"]]), 1, 0.7);
  const milieu =
    ombrePortee("#24126A", 140, 160) + robe(NUIT) + cou(MAT.peauHalee, { large: 30, bas: 126 }) +
    visageDeTroupe({ peau: MAT.peauHalee, machoire: 1.04, menton: -10, yeux: { iris: "#4FA86A", regard: [0, -4.5], h: 16, w: 24 }, sourcils: { couleur: "#5A2E3C", epais: 9, leve: [1, 2], fronce: [-2, -2] }, nez: { long: -7, large: 0.95, rouge: 0.6 }, bouche: { sourire: 1, ouverte: 0.6, dents: 1, coins: [2, 2], large: 0.95 }, rire: 0.9, joues: 1 }) +
    amas([[[-60, -30], [-86, 0], [-68, 24], [-92, 48], 22], [[-58, -30], [-70, 0], [-56, 16], [-66, 40], 16], [[62, -30], [82, -4], [70, 18], [86, 40], 17]].map((m) => meche(...m)).join(""), "#7E4350", 1, 0.6) + chapeau();
  // l'étendard : un long pan qui pend d'une traverse, la lune et ses astres
  const pan = trace([[316, 52, 1], [444, 52, 1], [440, 130], [446, 210, 1], [412, 194], [380, 232, 1], [348, 194], [314, 210, 1], [320, 130]]);
  const etoffe = volume(pan, PRUNE, { rond: 12, contre: 4, dedans: pli([[340, 60], [346, 130], [338, 200]], 14, PRUNE) + pli([[420, 60], [414, 130], [424, 200]], 14, PRUNE) + forme("M384 78A34 34 0 1 0 410 126A28 28 0 1 1 384 78Z", "#FFE59A") + astre(404, 96, 15) + astre(344, 164, 10) + astre(416, 160, 9) });
  return medaillon({
    ton: TON,
    graine: 9,
    decor: poussiere(40, 21, (h) => [512 * h(), 260 * h(), 1.5], "#FFFFFF", 1),
    banniere: hampe(380, 24, 330) + volume(gelule(308, 50, 452, 50, 10), MAT.laiton, { rond: 3, contre: 2 }) + etoffe + astre(380, 22, 24),
    rang: manche(66, 270, PRUNE) + manche(446, 280, AZUR) + figure(144, 262, 0.62, gauche, -5) + figure(370, 270, 0.62, droite, 6),
    armes: baton(66, 262, -4) + baton(448, 272, 4) + feu(58, 134) + feu(456, 144, 0, 0.9) + bout(66, 276, PRUNE) + bout(446, 286, AZUR),
    devant: figure(254, 318, 0.7, milieu, -3),
    sceau: sceau("#5B3FC0", etoile(0, 0, 24, "#FFFFFF")),
    eclat: poussiere(12, 12, (h) => [120 + 260 * h(), 60 + 130 * h(), 1.4], "#FFF3B0", 1) + etoile(120, 84, 10, "#FFFFFF"),
  });
}
