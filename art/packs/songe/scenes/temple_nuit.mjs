// Le temple de la Nuit : une nef sans fin, sous une voûte où les étoiles sont vraies. Des veilleuses de pierre tiennent
// chacune une phase de la lune ; au fond, la grande rosace tourne d'un cran par siècle. L'une des statues a ouvert un œil.
import { MAT, alea, calque, constellation, dragon, ellipse, etoile, fil, forme, halo, lineaire, lueur, nuage, pave, place, poussiere, radial, relief, rouage, ruban, touche, trace } from "../style.mjs";
import { H, W, clairiere, voile } from "./atelier.mjs";

const MARBRE = ["#2E2C8C", "#4F50B4", "#8488DC", "#C8CCFA", "#FFEFC0"];
const LOINTAIN = ["#4A48AC", "#6A6CCC", "#9CA0EC", "#D4D8FF", "#FFF4D0"];
const OR = ["#8A4A6C", "#D8923F", "#FFCB5C", "#FFEFA8", "#FFFFFF"];

export function temple_nuit() {
  const a = alea(6);
  /** Veilleuse de pierre : robe droite, voile, mains en coupe. Pieds en (0, 0), haute de 200. */
  const veilleuse = (mat, oeil) =>
    relief(trace([[-38, 0, 1], [-30, -70], [-34, -120], [-26, -166], [-14, -192], [0, -200], [15, -191], [27, -164], [34, -120], [30, -70], [40, 0, 1]]), mat, { rond: 14, contre: 4.5, dedans: fil("M-20 0Q-14 -60 -20 -110M-6 0Q-4 -60 -6 -100M9 0Q8 -60 10 -100M24 0Q16 -60 22 -110", mat[1], 4, 0.6, 1) + forme(trace([[-14, -148], [-15, -170], [0, -184], [14, -170], [13, -148], [0, -134]]), mat[3], 0.95, 1) + forme(ruban([[-26, -130], [0, -112], [26, -130]], [5, 10, 5]), mat[1], 0.7, 2) }) +
    fil("M-9 -160q4 3 8 0", mat[0], 2.2, 0.8) + (oeil ? forme(ellipse(6, -161, 3.6, 2.8), "#FFE98A") + forme(ellipse(5.4, -161, 1.3, 2.4), "#2A1E66") + lueur(6, -161, 9, "#FFE98A", 0.8) : fil("M3 -160q4 3 8 0", mat[0], 2.2, 0.8)) + fil("M-3 -144q4 2 8 0", mat[0], 1.8, 0.6) +
    touche(trace([[-22, -114], [-8, -100], [8, -100], [22, -114], [16, -92], [0, -86], [-16, -92]]), mat);
  /** Lune à la phase k, posée dans les mains : k = 0 pleine, ± croissant. */
  const lune = (x, y, r, k) => lueur(x, y, r * 2.8, "#FFE9A8", 0.95) + forme(ellipse(x, y, r), "#7A70D0") + forme(`M${x} ${y - r}A${r} ${r} 0 0 ${k < 0 ? 0 : 1} ${x} ${y + r}A${(Math.abs(1 - Math.abs(k)) * r).toFixed(1)} ${r} 0 0 ${k < 0 ? 0 : 1} ${x} ${y - r}Z`, "#FFF6CC");
  // un pilier de la nef : (x, bas, haut, largeur)
  const pilier = (x, bas, haut, l, mat) =>
    relief(trace([[x - l * 0.5, bas, 1], [x - l * 0.46, haut, 1], [x + l * 0.46, haut, 1], [x + l * 0.5, bas, 1]]), mat, { rond: l * 0.24, contre: l * 0.07, dedans: fil([-0.28, -0.1, 0.1, 0.28].map((k) => `M${Math.round(x + l * k)} ${haut}V${bas}`).join(""), mat[1], l * 0.06, 0.7, l * 0.02) }) +
    touche(pave(x - l * 0.64, bas - l * 0.26, l * 1.28, l * 0.28, 2) + pave(x - l * 0.58, bas - l * 0.42, l * 1.16, l * 0.18, 2), mat) + touche(pave(x - l * 0.56, bas - l * 0.5, l * 1.12, l * 0.08, 1) + pave(x - l * 0.56, bas - (bas - haut) * 0.62, l * 1.12, l * 0.08, 1), OR);
  // paires de piliers, des plus lointains aux plus proches
  const travees = [[96, 360, 22], [136, 374, 32], [204, 398, 50], [322, 440, 84]];
  return [
    calque(
      "fond",
      `<rect width="${W}" height="${H}" fill="${lineaire(480, 0, 480, 540, ["#262A9C", [0.3, "#4A48C4"], [0.6, "#8E7CEC"], [1, "#5A54C4"]])}"/>`,
      lueur(480, 210, 380, "#C8B4FF", 0.8), poussiere(150, 5, (h) => [h() * W, h() * 260], "#FFFFFF", 1),
      constellation([[384, 40, 1.4], [420, 74, 1], [470, 56, 1.6], [520, 82, 1], [566, 46, 1.4], [600, 88, 1]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], "#FFF0B4"), constellation([[180, 60, 1.4], [236, 96, 1], [286, 60, 1.2]], [[0, 1], [1, 2]], "#FFF0B4"), constellation([[690, 70, 1.2], [736, 40, 1], [786, 84, 1.4]], [[0, 1], [1, 2]], "#FFF0B4"),
      // le dragon-constellation de la voûte
      dragon(300, 128, 0.5, { couleur: "#FFF0C8", ombre: "#A89AF0", o: 0.5, angle: -10 }),
    ),
    calque(
      "rosace",
      lueur(480, 220, 210, "#FFE9A8", 0.95), halo(480, 214, 128, { dents: 40, o: 0.9 }),
      forme(ellipse(480, 214, 84), radial(480, 214, 84, ["#FFFFFF", [0.3, "#FFF4C8"], [0.7, "#B4A0F8"], [1, "#6A5CD4"]])),
      // pétales de vitrail
      Array.from({ length: 8 }, (_, i) => place(480, 214, forme("M0 -28C16 -46 14 -66 0 -78C-14 -66 -16 -46 0 -28Z", ["#7FE4F0", "#FFD070", "#FF9EC4", "#A8F0C8"][i % 4], 0.85), i * 45)).join(""), rouage(480, 214, 92, 24, { mat: OR, trou: 0.88 }), rouage(480, 214, 26, 10, { mat: OR, trou: 0.5 }), forme(ellipse(480, 214, 9), "#FFFFFF"),
      // mur du fond et porte
      forme(trace([[404, 372, 1], [404, 316, 1], [556, 316, 1], [556, 372, 1]]), lineaire(480, 316, 480, 372, ["#6A64CC", [1, "#A89AF4"]]), 0.8) + relief(trace([[442, 372, 1], [442, 336], [480, 306], [518, 336], [518, 372, 1]]), OR, { rond: 6, contre: 2.4 }) + forme(trace([[450, 372, 1], [450, 340], [480, 316], [510, 340], [510, 372, 1]]), radial(480, 356, 50, ["#FFFFFF", [0.5, "#FFF0B4"], [1, "#FFC25E"]])),
    ),
    calque(
      "nef",
      // sol poli, veine de lumière et reflets
      forme(trace([[-20, 560, 1], [-20, 452, 1], [380, 368, 1], [580, 368, 1], [980, 452, 1], [980, 560, 1]]), lineaire(480, 366, 480, 540, ["#D8CCFF", [0.2, "#9488EC"], [0.6, "#5F58CC"], [1, "#3F3CAC"]])),
      forme(trace([[446, 370, 1], [514, 370, 1], [700, 560, 1], [260, 560, 1]]), lineaire(480, 370, 480, 540, [[0, "#FFF6D0", 0.95], [0.5, "#FFE9B0", 0.45], [1, "#FFE9B0", 0.05]]), 0.9, 6),
      // joints en perspective
      fil([-560, -330, -180, -70, 70, 180, 330, 560].map((d) => `M${480 + d * 0.16} 370L${480 + d * 1.5} 560`).join("") + [382, 398, 420, 450, 490].map((y) => `M${480 - (y - 330) * 5} ${y}H${480 + (y - 330) * 5}`).join(""), "#E8E0FF", 1.6, 0.35), clairiere(480, 432, 300, "#FFF6D8", 0.8),
      // cadran incrusté dans le dallage
      `<g opacity=".7">${place(480, 436, `<g transform="scale(1 .2)">${rouage(0, 0, 190, 40, { mat: OR, trou: 0.9, creux: 0.95 })}${fil(ellipse(0, 0, 150), "#FFEFA8", 6, 0.7)}</g>`)}</g>`,
      travees.slice(0, 2).map(([d, bas, l]) => pilier(480 - d, bas, -20, l, LOINTAIN) + pilier(480 + d, bas, -20, l, LOINTAIN)).join(""),
      // arcs de la voûte
      [[96, 118], [136, 74], [204, 8]].map(([d, y], i) => fil(`M${480 - d} ${y + 70}Q${480 - d} ${y - 24} 480 ${y - 34}Q${480 + d} ${y - 24} ${480 + d} ${y + 70}`, lineaire(480 + d, 0, 480 - d, 0, [OR[3], [0.5, LOINTAIN[3]], [1, LOINTAIN[1]]]), [6, 9, 14][i], 0.8)).join(""),
      nuage(480, 372, 420, 24, { graine: 4, o: 0.6, s: 7 }),
    ),
    calque(
      "statues",
      // veilleuses entre les piliers
      [[-168, 386, 0.62, -0.5], [168, 386, 0.62, 0.5], [-262, 416, 0.98, -0.8], [262, 416, 0.98, 0.8]].map(([d, y, k, p]) => forme(ellipse(480 + d, y, 44 * k, 8 * k), "#1E1C6C", 0.5, 4) + relief(pave(480 + d - 42 * k, y - 24 * k, 84 * k, 26 * k, 3), MARBRE, { rond: 5, contre: 2.6 }) + touche(pave(480 + d - 44 * k, y - 26 * k, 88 * k, 5 * k, 1), OR) + place(480 + d, y - 26 * k, veilleuse(k > 0.8 ? MARBRE : LOINTAIN, d === 262), 0, k) + lune(480 + d, y - 26 * k - 116 * k, 14 * k, p)).join(""),
      travees.slice(2).map(([d, bas, l]) => pilier(480 - d, bas, -20, l, MARBRE) + pilier(480 + d, bas, -20, l, MARBRE)).join(""),
    ),
    calque(
      "avant",
      // grandes figures dans l'ombre des bas-côtés et lampes suspendues
      place(48, 500, relief(pave(-76, -40, 152, 60, 4), MARBRE, { rond: 9, contre: 4 }) + touche(pave(-80, -44, 160, 9, 2), OR) + place(0, -44, veilleuse(MARBRE), 0, 1.66)) + lune(48, 264, 25, -0.25) + place(912, 500, relief(pave(-76, -40, 152, 60, 4), MARBRE, { rond: 9, contre: 4 }) + touche(pave(-80, -44, 160, 9, 2), OR) + place(0, -44, veilleuse(MARBRE), 0, 1.66)) + lune(912, 264, 25, 0.25),
      [[330, 150], [630, 150], [408, 186], [552, 186]].map(([x, y], i) => { const k = i < 2 ? 1 : 0.66; return fil(`M${x} -10V${y - 18 * k}`, OR[1], 2.4 * k) + lueur(x, y, 60 * k, "#FFD98A", 0.95) + place(x, y, touche(trace([[-12, 14, 1], [-15, -8], [0, -20, 1], [15, -8], [12, 14, 1], [0, 20]]), OR) + forme(ellipse(0, 0, 8, 10), "#FFFBE0"), 0, k); }).join(""),
      voile("#26248C", 0.6, 430), poussiere(80, 21, (h) => [h() * W, 120 + 390 * h(), 1.5], "#FFE9A0", 1), etoile(a.entre(470, 490), 356, 9, "#FFFFFF"),
    ),
  ];
}
