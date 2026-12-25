// L'incendie : une créature de feu accoudée aux toits du bourg comme à un comptoir. Elle feuillette la bibliothèque, page
// après page, et ses petits font la course sur les faîtages.
import { MAT, decoupe, ellipse, ensemble, etoile, fil, flamme, forme, gelule, lineaire, lueur, motif, pave, place, poussiere, radial, relief, rouet, ruban, touche, trace, vapeur } from "../style.mjs";
import { croc, sol } from "./atelier.mjs";

const ROUGE = ["#8E1F5E", "#D83A4C", "#FF7040", "#FFB45A", "#FFF0A8"];
const ORANGE = ["#D83A4C", "#FF7A3C", "#FFAE48", "#FFE084", "#FFFFFF"];
const OR = ["#FF8A3C", "#FFB84C", "#FFE07A", "#FFF8C8", "#FFFFFF"];
const TUILE = ["#4A2470", "#8A3E72", "#C8607A", "#F49A88", "#FFE6B0"];
const MUR = ["#5E3F8C", "#A0708C", "#E6B08C", "#FFE2B0", "#FFF8DC"];
const ENCRE = "#3A1048";

/** Maisonnette : coin bas gauche (x, y), large l, haute h ; pignon de face, colombages, fenêtres allumées. */
function maison(x, y, l, h, { cheminee = 0.7, tuile = TUILE, porte = true } = {}) {
  const t = l * 0.52;
  const fen = (fx, fy, w, e) => touche(pave(fx - 3, fy - 3, w + 6, e + 6, 2), MAT.bois) + forme(pave(fx, fy, w, e, 1), radial(fx + w / 2, fy + e, e, ["#FFFFFF", [0.5, "#FFE58A"], [1, "#FF9A3E"]])) + fil(`M${fx + w / 2} ${fy}v${e}M${fx} ${fy + e * 0.45}h${w}`, MAT.bois[1], 2.6);
  return (
    relief(pave(x + l * cheminee, y - h - t * 0.86, l * 0.13, t * 0.7, 2), MAT.pierre, { rond: 4, contre: 2.4 }) + touche(pave(x + l * cheminee - 3, y - h - t * 0.9, l * 0.13 + 6, 8, 2), MAT.pierre) +
    relief(trace([[x, y, 1], [x + 3, y - h, 1], [x + l / 2, y - h - t, 1], [x + l - 3, y - h, 1], [x + l, y, 1]]), MUR, { rond: 9, contre: 3, dedans: fil(`M${x + l * 0.04} ${y - h * 0.5}H${x + l}M${x + l * 0.06} ${y - h}H${x + l}M${x + l * 0.32} ${y}V${y - h}M${x + l * 0.7} ${y}V${y - h}M${x + l * 0.32} ${y - h * 0.5}L${x + l * 0.05} ${y - h}`, MAT.bois[1], 6, 0.75) }) +
    fen(x + l * 0.41, y - h * 0.94, l * 0.19, h * 0.34) + (porte ? touche(trace([[x + l * 0.4, y, 1], [x + l * 0.4, y - h * 0.32], [x + l * 0.5, y - h * 0.44], [x + l * 0.61, y - h * 0.32], [x + l * 0.61, y, 1]]), MAT.bois) + touche(ellipse(x + l * 0.58, y - h * 0.18, 3), MAT.laiton) : "") +
    relief(trace([[x - l * 0.09, y - h + 10, 1], [x + l / 2, y - h - t - 12, 1], [x + l * 1.09, y - h + 10, 1], [x + l * 0.99, y - h + 16, 1], [x + l / 2, y - h - t + 12, 1], [x + l * 0.01, y - h + 16, 1]]), tuile, { rond: 5, contre: 3.4 })
  );
}
/** Petite flamme à frimousse. */
const petit = (x, y, e, { clin = false, angle = 0 } = {}) =>
  lueur(x, y - 26 * e, 54 * e, "#FFB04A", 0.6) + place(x, y, touche(trace([[0, 0], [-22, -8], [-24, -30], [-12, -46], [-16, -64, 1], [2, -54], [6, -82, 1], [18, -54], [26, -58, 1], [26, -26], [18, -6]]), ORANGE) + forme(trace([[0, -3], [-13, -12], [-12, -28], [2, -44, 1], [14, -28], [13, -10]]), OR[3], 0.95, 1.4) + (clin ? fil("M-11 -22Q-7 -27 -2 -22", ENCRE, 3.4) : forme(ellipse(-7, -22, 3.2, 4.6), ENCRE)) + forme(ellipse(7, -22, 3.2, 4.6), ENCRE) + forme(trace([[-7, -13, 1], [1, -11], [8, -14, 1], [2, -5]]), "#B8283E"), angle, e);
/** Livre ouvert qui s'envole. */
const livre = (x, y, a, e, mat) => place(x, y, touche(trace([[-34, 8, 1], [-30, -20, 1], [0, -10, 1], [30, -22, 1], [36, 6, 1], [2, 18, 1]]), mat) + touche(trace([[-28, 0], [-26, -24, 1], [-8, -26], [0, -13, 1], [0, 12, 1], [-12, 0]]) + trace([[28, -2], [26, -26, 1], [10, -27], [1, -13, 1], [1, 12, 1], [12, -1]]), MAT.lin) + fil("M-22 -16l14 -1M-22 -9l15 0M8 -17l13 -2M8 -10l14 -2", "#8A78B8", 2, 0.7), a, e);

export function incendie() {
  const corps = trace([[110, 430], [96, 350], [130, 270], [120, 200], [96, 160, 1], [156, 178], [176, 130], [168, 74, 1], [222, 116], [262, 78], [282, 6, 1], [322, 78], [360, 92], [410, 40, 1], [418, 118], [462, 146], [520, 118, 1], [504, 196], [530, 270], [560, 350], [540, 440], [440, 480], [220, 480]]);
  const interieur = trace([[160, 440], [146, 356], [178, 290], [170, 226, 1], [214, 214], [232, 150, 1], [274, 176], [306, 112, 1], [342, 176], [394, 142, 1], [412, 214], [458, 214, 1], [466, 292], [494, 360], [484, 440], [330, 470]]);
  return ensemble([
    ["aura", lueur(325, 300, 330, "#FFA04A", 0.7, 0.95), sol(330, 280), vapeur(480, 120, 110, { graine: 4, o: 0.35, couleur: "#D8C4F0" }) + vapeur(196, 90, 80, { graine: 7, o: 0.3, couleur: "#D8C4F0" })],
    [
      "corps",
      relief(corps, ROUGE, { rond: 26, contre: 8, reflet: 0, dedans: forme(interieur, ORANGE[2], 0.95, 9) + forme(trace([[210, 440], [196, 360], [230, 300], [262, 250], [310, 216], [362, 240], [410, 300], [440, 370], [420, 450]]), OR[2], 0.95, 18) + forme(ellipse(320, 400, 90, 80), OR[3], 0.8, 24) }),
      // flammèches détachées
      [[70, 210, 26, -16], [560, 190, 30, 14], [226, 50, 20, -8], [474, 70, 22, 10], [590, 280, 20, 12], [46, 300, 18, -12]].map(([x, y, h, a]) => flamme(x, y + h * 0.5, h * 1.7, { couleurs: [ROUGE[2], ORANGE[2], OR[3]], penche: a * 0.9 })).join(""),
    ],
    [
      "tete",
      // yeux de braise, sourcils de flamme
      [[258, 268, 34, 8, 0.8], [362, 262, 41, -8, 1]].map(([x, y, r, a, k]) => forme(ellipse(x, y, r * 1.24, r * 1.12), "#D83A4C", 0.55, 7) + place(x, y, decoupe(trace([[-r, 0], [-r * 0.6, -r * 0.8 * k], [r * 0.3, -r * 0.84 * k], [r, -r * 0.1], [r * 0.5, r * 0.72], [-r * 0.5, r * 0.72]]), forme(pave(-r, -r, 2 * r, 2 * r), "#FFFDF0") + forme(ellipse(0, -r, r * 1.2, r * 0.5), "#FFB45A", 0.7, 5) + forme(ellipse(-r * 0.3, r * 0.06, r * 0.54), radial(-r * 0.3, r * 0.14, r * 0.54, ["#FFD25E", [0.55, "#F2683E"], [1, "#8E1F5E"]])) + forme(ellipse(-r * 0.34, r * 0.06, r * 0.18, r * 0.4), ENCRE) + forme(ellipse(-r * 0.12, -r * 0.2, r * 0.13), "#FFFFFF")), a)).join(""),
      touche(trace([[206, 246, 1], [220, 212], [212, 184, 1], [252, 204], [292, 236, 1], [252, 230]]) + trace([[318, 232, 1], [352, 198], [398, 190], [424, 156, 1], [420, 208], [408, 236, 1], [366, 220]]), ROUGE),
      // grand sourire gourmand
      forme(trace([[214, 330, 1], [262, 348], [330, 350], [398, 330], [430, 300, 1], [424, 356], [376, 400], [310, 412], [250, 392], [222, 360]]), lineaire(320, 330, 320, 412, ["#8E1F5E", [1, "#3A1048"]])) + forme(trace([[262, 392], [300, 372], [356, 370], [388, 386], [360, 402], [310, 412]]), "#FF8A5A", 1, 2),
      touche("M236 340L262 348L252 372ZM276 350L304 352L292 376ZM320 351L350 347L338 374ZM366 342L392 332L386 362Z", MAT.lin) + croc(300, 408, 20, 15, 272) + croc(354, 402, 20, 15, 268),
      fil("M204 326Q210 336 222 338M424 298Q434 296 440 288", ROUGE[1], 6, 0.8),
      forme(ellipse(208, 306, 20, 13) + ellipse(434, 280, 22, 14), "#FF6A6E", 0.6, 7),
    ],
    [
      "accessoire",
      // les toits du bourg
      maison(34, 604, 150, 96, { cheminee: 0.72 }), maison(424, 606, 172, 108, { cheminee: 0.16, tuile: ["#33307E", "#54569E", "#8288C4", "#BCC4EE", "#FFE9C0"] }),
      relief(pave(200, 512, 210, 92, 3), MUR, { rond: 9, contre: 3, dedans: fil("M200 552H410M236 512V604M374 512V604", MAT.bois[1], 6, 0.75) }) + relief(trace([[182, 520, 1], [206, 452, 1], [404, 450, 1], [430, 520, 1]]), TUILE, { rond: 10, contre: 4, dedans: fil("M190 500Q204 508 218 500T246 500T274 500T302 500T330 500T358 500T386 500T414 500M196 478Q210 486 224 478T252 478T280 478T308 478T336 478T364 478T392 478T420 478", TUILE[0], 3, 0.45) }),
      // l'enseigne de la bibliothèque : une horloge et deux vitrines
      [[256, 548], [334, 548]].map(([x, y]) => touche(pave(x - 24, y - 4, 48, 40, 3), MAT.bois) + forme(pave(x - 20, y, 40, 32, 2), radial(x, y + 30, 36, ["#FFFFFF", [0.5, "#FFE58A"], [1, "#FF9A3E"]])) + fil(`M${x} ${y}v32M${x - 20} ${y + 15}h40`, MAT.bois[1], 3)).join("") + rouet(306, 484, 22, 12) ,
    ],
    [
      "arme",
      // les bras accoudés
      relief(trace([[116, 340], [84, 380], [70, 424], [84, 456], [120, 462], [170, 458], [212, 446], [220, 424], [190, 414], [150, 420], [146, 392], [160, 360]]), ORANGE, { rond: 15, contre: 5, reflet: 0 }), relief(trace([[520, 330], [566, 376], [574, 420], [546, 446], [490, 446], [424, 440], [414, 418], [440, 406], [494, 408], [502, 384], [484, 352]]), ORANGE, { rond: 15, contre: 5, reflet: 0 }),
      // le livre qu'elle dévore
      livre(300, 432, -4, 1.7, MAT.cuir) + touche(gelule(222, 428, 254, 420, 17) + gelule(222, 444, 256, 440, 17) + gelule(412, 420, 374, 412, 17) + gelule(414, 436, 374, 430, 17), OR),
      livre(72, 104, -24, 0.95, ["#1E3A7C", "#2A7096", "#4DB0B4", "#A8EBD8", "#FFF6CF"]), livre(572, 96, 22, 0.8, MAT.cuir),
    ],
    [
      "eclat",
      petit(108, 432, 0.86, { clin: true, angle: -6 }), petit(556, 438, 0.94, { angle: 8 }), petit(30, 604, 0.72, { angle: -4 }), petit(616, 606, 0.66, { clin: true }),
      etoile(480, 40, 9, "#FFFFFF"), poussiere(46, 14, (h) => [30 + 580 * h(), 20 + 460 * h(), 2], "#FFD070", 1),
    ],
  ]);
}
