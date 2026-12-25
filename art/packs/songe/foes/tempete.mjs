// La tempête : un nuage colossal qui a trouvé un œil dans un cadran d'éclairs, gonfle les joues et souffle vers les
// marcheurs. Il a déjà gagné un parapluie et une girouette.
import { MAT, eclair, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, motif, orbite, place, poussiere, radial, relief, rouage, rouet, ruban, touche, trace } from "../style.mjs";
import { contour, recadre, sol } from "./atelier.mjs";

const ORAGE = ["#3E2E8C", "#6550B8", "#9B86DC", "#D2C4F8", "#FFF0D0"];
const CLAIR = ["#5C4AAE", "#8E7CD4", "#C0B2F0", "#EEE8FF", "#FFFFFF"];
const VENT = ["#7FA2E8", "#A9C8F6", "#D6EAFF", "#FFFFFF", "#FFFFFF"];
const ECLAIR = "#7FF0FF";

/** Amas de boules : une seule matière, une seule lumière. */
const boules = (liste, mat, o = {}) => {
  const [cx, cy] = [0, 1].map((k) => liste.reduce((t, b) => t + b[k], 0) / liste.length);
  return relief(contour(liste, cx, cy, liste.length > 7 ? 120 : 60), mat, { rond: 22, contre: 6, ...o });
};
const spire = (x, y, r, sens, w, mat, depart = 0, tours = 1.5) => {
  const n = Math.round(tours * 7);
  const pts = Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(depart + (sens * i * Math.PI * 2) / 7) * r * (1 - i / (n + 2)), y + Math.sin(depart + (sens * i * Math.PI * 2) / 7) * r * (1 - i / (n + 2))]);
  return touche(ruban(pts, pts.map((_, i) => w * Math.sin((Math.PI * (i + 1)) / (n + 2)) + 1)), mat);
};
/** Rafale : une traînée de vent finie par une boucle. */
const rafale = (pts, w) => touche(ruban(pts, pts.map((_, i) => w * Math.sin((Math.PI * (i + 0.6)) / pts.length) + 0.6)), VENT, 0.95);

export function tempete() {
  const goutte = motif(forme("M0 -12Q6 -1 0 6Q-6 -1 0 -12Z", "#BFE6FF", 0.95));
  const c = (...svg) => recadre(svg.join(""), 0.92, 8);
  return ensemble([
    [
      "aura",
      c(
      lueur(340, 260, 330, "#C9B8FF", 0.55, 0.9), lueur(300, 520, 190, ECLAIR, 0.35, 0.6),
      `<g opacity=".7">${rouage(352, 250, 268, 40, { trou: 0.9, creux: 0.94, o: 0.6 })}</g>`,
      sol(330, 230),
      ),
    ],
    [
      "cape",
      c(
      // la colonne de vent sur laquelle il se dresse
      [[334, 588, 74, 34], [322, 556, 130, 50], [338, 516, 192, 62], [322, 470, 262, 74], [334, 420, 330, 84]].map(([x, y, l, h], i) => relief(trace([[x - l / 2, y - h * 0.1], [x - l * 0.3, y + h * 0.42], [x + l * 0.1, y + h * 0.5], [x + l * 0.44, y + h * 0.2], [x + l / 2, y - h * 0.24], [x + l * 0.2, y - h * 0.46], [x - l * 0.3, y - h * 0.44]]), i % 2 ? CLAIR : ORAGE, { rond: 12, contre: 5, dedans: forme(ruban([[x - l * 0.44, y], [x, y + h * 0.24], [x + l * 0.42, y - h * 0.06]], [2, h * 0.22, 2]), "#FFFFFF", 0.55, 3) })).join(""),
      // éclair qui tombe
      eclair(250, 420, 214, 600, { w: 9, graine: 5, couleur: ECLAIR, branches: 2 }), lueur(212, 596, 60, ECLAIR, 0.8, 0.4),
      eclair(440, 430, 474, 592, { w: 6, graine: 9, couleur: ECLAIR, branches: 1 }),
      // ce que le vent a pris : un parapluie, une tuile, des feuilles
      place(520, 500, fil("M0 0V62Q0 74 10 72T16 62", MAT.bois[1], 5) + relief(trace([[-62, 6, 1], [-50, -32], [0, -54], [50, -32], [62, 6, 1], [42, -4], [22, 6, 1], [0, -5], [-22, 6, 1], [-42, -4]]), MAT.rouge ?? ["#7A2458", "#C2485C", "#F0746A", "#FFC0A0", "#FFF0D0"], { rond: 9, contre: 4, dedans: fil("M0 -54Q-24 -30 -22 6M0 -54Q24 -30 22 6", "#7A2458", 3, 0.5) }) + touche(ellipse(0, -56, 5), MAT.laiton), 38),
      [[104, 470, 20], [150, 540, 80], [430, 566, -30], [590, 420, 60]].map(([x, y, a]) => place(x, y, touche(trace([[0, -14, 1], [10, 0], [0, 14, 1], [-9, 0]]), MAT.mousse), a)).join(""),
      ),
    ],
    [
      "corps",
      c(
      // bras : deux poings de nuage
      boules([[520, 330, 44], [566, 290, 40], [588, 236, 38]], ORAGE), boules([[586, 186, 38], [556, 170, 20], [612, 164, 20], [584, 148, 20]], CLAIR, { rond: 12, contre: 5 }),
      boules([[196, 154, 62], [276, 96, 74], [376, 76, 78], [470, 120, 72], [528, 200, 74], [520, 292, 70], [440, 356, 74], [340, 372, 70], [240, 344, 64], [180, 268, 70], [340, 230, 150]], ORAGE, {
        rond: 40, contre: 9,
        dedans:
          // chaque bosse prend sa lumière en haut à droite et son ombre en bas à gauche
          [[210, 150, 62], [296, 96, 70], [392, 82, 72], [478, 126, 66], [528, 206, 66], [516, 296, 62], [184, 262, 60]].map(([x, y, r]) => forme(ellipse(x + r * 0.16, y - r * 0.2, r * 0.74), radial(x + r * 0.36, y - r * 0.46, r, [[0, "#F4ECFF", 0.95], [0.5, ORAGE[3], 0.6], [1, ORAGE[3], 0]]), 1, 5)).join("") +
          forme([[240, 366, 60], [330, 410, 76], [440, 404, 60]].map(([x, y, r]) => ellipse(x, y, r, r * 0.6)).join(""), ORAGE[0], 0.55, 16) + lueur(300, 388, 90, ECLAIR, 0.5) + lueur(480, 350, 70, ECLAIR, 0.45),
      }),
      // boucles du nuage
      spire(470, 130, 46, 1, 17, CLAIR, 2.4), spire(500, 288, 40, 1, 15, CLAIR, 3), spire(330, 372, 34, -1, 13, CLAIR, 0.4), spire(262, 98, 34, -1, 13, CLAIR, 0.8),
      // la girouette prise dans sa tignasse
      place(398, 40, fil("M0 60V-14", MAT.laiton[0], 7) + fil("M0 60V-14", MAT.laiton[2], 4.4) + touche("M-46 -8H26V-16L48 -4L26 8V0H-46L-56 10V-18Z", MAT.laiton) + touche(ellipse(0, -18, 7), MAT.cuivre) + rouet(0, 24, 13, 9), 14),
      ),
    ],
    [
      "tete",
      c(
      // l'œil : un cadran dont l'aiguille est un éclair
      lueur(372, 218, 120, ECLAIR, 0.7),
      relief(ellipse(372, 218, 68, 66), MAT.laiton, { rond: 13, contre: 5 }) + forme(ellipse(372, 218, 53, 51), radial(380, 206, 62, ["#FFFFFF", [0.45, "#D8F8FF"], [1, "#6FC4F0"]])) +
        fil(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `M${Math.round(372 + 45 * Math.cos(a))} ${Math.round(218 + 43 * Math.sin(a))}L${Math.round(372 + 51 * Math.cos(a))} ${Math.round(218 + 49 * Math.sin(a))}`; }).join(""), "#5C4AAE", 3.4, 0.8) +
        forme(ellipse(352, 220, 25, 26), radial(352, 222, 26, ["#FFE98A", [0.5, "#FFB43E"], [1, "#C2508A"]])) + forme(trace([[354, 194, 1], [342, 222, 1], [351, 222, 1], [345, 246, 1], [364, 214, 1], [354, 214, 1], [362, 194, 1]]), "#2A1E66") + forme(ellipse(364, 204, 7, 6), "#FFFFFF"),
      // l'autre œil, plissé par l'effort
      fil("M236 206Q258 186 286 204M240 218Q262 206 284 214", "#2A1E66", 8, 0.85) + forme(ruban([[230, 226], [260, 222], [290, 226]], [1, 6, 1]), CLAIR[3], 0.7, 2),
      // sourcils de cumulus
      place(0, 0, boules([[318, 152, 20], [346, 136, 24], [380, 128, 26], [416, 138, 24], [442, 156, 18]], CLAIR, { rond: 8, contre: 4 }), 0), boules([[222, 176, 15], [244, 164, 18], [268, 164, 18], [292, 176, 14]], CLAIR, { rond: 7, contre: 3.4 }),
      // joue gonflée, bouche en O
      forme(ellipse(278, 312, 86, 60), radial(300, 290, 96, [[0, "#FFFFFF"], [0.5, CLAIR[3]], [1, CLAIR[2]]]), 0.95, 9), forme(ellipse(306, 314, 34, 26), "#FF8FB8", 0.6, 11), forme(ruban([[352, 268], [370, 312], [340, 356]], [2, 9, 2]), ORAGE[1], 0.75, 3), forme(ruban([[226, 366], [280, 382], [336, 366]], [2, 9, 2]), ORAGE[0], 0.45, 5),
      relief(ellipse(204, 308, 30, 35), CLAIR, { rond: 9, contre: 3.4 }) + forme(ellipse(196, 308, 16, 21), radial(194, 308, 22, ["#8FE8FF", [0.4, "#4B5FC8"], [1, "#2A1E66"]])),
      ),
    ],
    [
      "arme",
      c(
      // le souffle
      forme(trace([[194, 292, 1], [110, 270], [10, 236, 1], [6, 390, 1], [100, 346], [194, 326, 1]]), lineaire(190, 306, 0, 306, [[0, "#FFFFFF", 0.75], [1, "#D6EAFF", 0]]), 0.9, 8),
      rafale([[186, 298], [120, 286], [60, 258], [22, 218], [34, 184], [64, 190], [58, 212]], 13), rafale([[186, 308], [110, 312], [50, 304], [6, 306]], 12), rafale([[188, 318], [130, 340], [84, 380], [36, 392], [18, 364], [44, 352]], 12),
      // la main du premier plan, prête à frapper dans ses paumes
      boules([[190, 420, 38], [148, 446, 34]], ORAGE, { rond: 14, contre: 5 }), boules([[108, 442, 36], [76, 424, 17], [70, 450, 17], [84, 474, 17], [112, 482, 16], [118, 404, 16]], CLAIR, { rond: 12, contre: 4.5 }),
      ),
    ],
    [
      "eclat",
      [[60, 560, 1.4], [120, 584, 1], [300, 590, 1.1], [420, 520, 1], [560, 590, 1.3], [604, 540, 1], [380, 596, 0.8], [40, 500, 1], [620, 470, 0.9], [170, 590, 0.8]].map(([x, y, k]) => goutte(x, y, 24, k)).join(""),
      orbite(352, 250, 296, 70, -14, [[208, 10, 9], [332, -7]], { couleur: "#FFE29A", o: 0.8 }), etoile(604, 90, 11, "#FFFFFF") + etoile(96, 110, 8, "#FFFFFF"), poussiere(26, 14, (h) => [30 + 580 * h(), 40 + 540 * h(), 1.5], "#D6F6FF", 0.95),
    ],
  ]);
}
