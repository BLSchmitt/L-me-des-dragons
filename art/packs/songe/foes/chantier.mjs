// L'autel à relever : le tas de pierres a une tête de pioche et fait la moue. Un palan à rouages, bras compris, attend
// qu'on s'y mette ; un oiseau a déjà pris le chantier pour un nid.
import { MAT, chaine, ellipse, ensemble, etoile, fil, forme, gelule, goutte, halo, lineaire, lueur, pave, pierre, place, poussiere, radial, relief, rouet, ruban, touche, trace } from "../style.mjs";
import { corde, sol } from "./atelier.mjs";

const CLAIRE = ["#4F4A92", "#8784BC", "#C4C0DC", "#F2EEF4", "#FFF6D8"];
const CREUX = "#2E2668";

/** Poutre équarrie d'un point à un autre. */
const poutre = (x1, y1, x2, y2, w) => { const [l, a] = [Math.hypot(x2 - x1, y2 - y1), (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI]; return place(x1, y1, relief(pave(0, -w / 2, l, w, 3), MAT.bois, { rond: w * 0.2, contre: w * 0.13, angle: -50 - a, dedans: fil(`M6 ${-w * 0.12}H${Math.round(l * 0.7)}M${Math.round(l * 0.3)} ${w * 0.2}H${Math.round(l - 8)}`, MAT.bois[1], 2.4, 0.6) }) + forme(ellipse(9, 0, 3) + ellipse(l - 9, 0, 3), MAT.laiton[3]), a); };
/** Goutte gravée : l'emblème de l'autel. */
const embleme = (x, y, k) => place(x, y, lueur(0, 4, 44, "#6FE3FF", 0.6) + fil("M0 -30Q24 2 0 24Q-24 2 0 -30Z", "#5C7FD0", 7, 0.8) + fil("M0 -30Q24 2 0 24Q-24 2 0 -30Z", "#C4F6FF", 3.4), 0, k);

export function chantier() {
  const bloc = (coins, g, o = {}) => pierre(coins, { mat: CLAIRE, graine: g, ...o });
  return ensemble([
    ["aura", lueur(330, 330, 320, "#FFE6B8", 0.45, 0.95), halo(330, 270, 236, { dents: 34, o: 0.5 }), sol(330, 290)],
    [
      "cape",
      // la chèvre de levage
      poutre(560, 604, 452, 66, 25), poutre(338, 470, 474, 62, 22), poutre(604, 604, 470, 60, 25), poutre(496, 372, 566, 366, 17), poutre(476, 262, 536, 258, 15),
      corde([[448, 86], [466, 96], [484, 84]], 13), corde([[452, 72], [468, 80], [484, 70]], 11),
      // la flèche et son contrepoids
      poutre(596, 88, 116, 34, 24), corde([[450, 60], [466, 74], [482, 66]], 12),
      chaine([[584, 92], [586, 130], [582, 168]], 5) + relief(trace([[552, 172, 1], [612, 172, 1], [622, 236, 1], [544, 236, 1]]), MAT.cuivre, { rond: 9, contre: 4 }) + rouet(583, 206, 18, 10),
    ],
    [
      "corps",
      // le fond, dans l'ombre
      forme(trace([[204, 336, 1], [416, 330, 1], [420, 478, 1], [206, 480, 1]]), lineaire(320, 330, 300, 480, [CREUX, [0.6, "#54489C"], [1, "#7C72B8"]])),
      // les assises : un socle, puis le tas
      bloc([[52, 546], [330, 550], [334, 606], [46, 604]], 4, { mousse: 0.5 }), bloc([[338, 552], [588, 546], [598, 604], [342, 606]], 11),
      bloc([[78, 454], [214, 440], [222, 548], [70, 548]], 7), bloc([[420, 446], [562, 456], [568, 548], [416, 550]], 13, { mousse: 0.7 }), bloc([[222, 474], [414, 474], [416, 550], [226, 550]], 17),
      bloc([[106, 356], [204, 344], [212, 442], [92, 452]], 21), bloc([[410, 352], [528, 364], [530, 452], [414, 448]], 23),
      // le front : le grand linteau gravé
      place(0, 0, bloc([[92, 262], [514, 240], [522, 330], [88, 352]], 29, { mousse: 0.35 }), 0), embleme(306, 292, 1.05), fil("M130 318Q170 300 214 318M400 306Q440 288 484 304", "#8F8CC0", 4, 0.7),
      bloc([[206, 188], [338, 176], [346, 246], [200, 256]], 31), bloc([[352, 206], [430, 212], [430, 244], [350, 246]], 35),
    ],
    [
      "tete",
      // orbites, yeux de lanterne, moue
      [[252, 392, 33, 1], [362, 390, 39, -1]].map(([x, y, r, s]) => forme(trace([[x - r * 1.3, y - r * 0.9, 1], [x + r * 1.25, y - r * 0.9, 1], [x + r * 1.2, y + r * 0.8], [x, y + r * 1.2], [x - r * 1.2, y + r * 0.8]]), CREUX, 0.92, 2) + lueur(x - 3, y + 2, r * 1.8, "#FFC24E", 0.8) + forme(ellipse(x - 3, y + 3, r * 0.66), radial(x - 1, y, r * 0.7, ["#FFFFFF", [0.35, "#FFF0A8"], [0.75, "#FFB43E"], [1, "#D8584C"]])) + forme(ellipse(x - 9, y + 5, r * 0.2, r * 0.32), "#5A1E4A") + relief(trace([[x - r * 1.44, y - r * (s > 0 ? 1 : 0.5), 1], [x + r * 1.4, y - r * (s > 0 ? 0.5 : 1), 1], [x + r * 1.3, y - r * (s > 0 ? 0.06 : 0.5), 1], [x - r * 1.34, y - r * (s > 0 ? 0.5 : 0.06), 1]]), CLAIRE, { rond: 5, contre: 3 })).join(""),
      // un nez : la pierre d'angle
      bloc([[284, 398], [326, 396], [336, 458], [270, 462]], 41),
      // la bouche boudeuse, entre deux assises, et une pierre qui dépasse
      forme(ruban([[214, 526], [252, 502], [318, 494], [386, 500], [420, 524]], [4, 13, 16, 13, 4]), CREUX, 0.95, 0.8) + bloc([[296, 487], [326, 486], [324, 508], [298, 508]], 43),
      // la mousse en barbiche
      forme([[250, 552, 18, 9], [286, 556, 24, 11], [326, 556, 26, 12], [366, 554, 20, 10]].map(([x, y, a, b]) => ellipse(x, y, a, b)).join(""), MAT.mousse[2], 0.95, 1.4) + forme(ellipse(300, 551, 26, 4) + ellipse(350, 550, 16, 3), MAT.mousse[3], 0.9, 1.6),
    ],
    [
      "arme",
      // le palan : moufle, corde, bloc suspendu
      rouet(136, 40, 30, 12, { bras: 5 }), corde([[136, 60], [138, 96], [134, 126]], 8), rouet(134, 134, 21, 10, { mat: MAT.cuivre }),
      corde([[134, 150], [100, 172], [74, 206]], 7), corde([[134, 150], [168, 172], [192, 202]], 7),
      place(134, 226, pierre([[-68, -26], [66, -30], [70, 32], [-70, 36]], { mat: CLAIRE, graine: 51 }) + fil("M-34 8Q-18 -8 0 8T34 6", "#8F8CC0", 4, 0.8), 3), corde([[70, 206], [66, 236], [72, 262]], 7) + corde([[196, 200], [202, 228], [196, 256]], 7),
      // le treuil au pied de la chèvre
      rouet(560, 440, 44, 14, { bras: 5, coeur: "#8A3A66" }), rouet(514, 482, 25, 10, { mat: MAT.cuivre }), corde([[560, 396], [540, 250], [508, 82]], 6), touche(gelule(560, 440, 604, 404, 10) + ellipse(606, 402, 10), MAT.bois),
    ],
    [
      "accessoire",
      // l'oiseau sur le front, son nid de paille
      place(394, 206, touche(trace([[-34, 0, 1], [-24, 16], [0, 22], [26, 16], [36, 0, 1], [0, 8]]), MAT.cuirClair) + touche(trace([[-22, 2], [-26, -20], [-12, -34], [6, -32], [16, -18], [40, -26, 1], [26, 0], [4, 8]]), MAT.turquoise ?? ["#1E5A8C", "#2F8FB0", "#5FD0CC", "#C0F8E4", "#FFFFFF"]) + forme(trace([[-24, -26, 1], [-38, -20, 1], [-24, -16, 1]]), "#FFB43E") + forme(ellipse(-14, -23, 3), "#1E1648"), 0, 1.05),
      // maillet, ciseau, plan d'architecte
      place(100, 598, touche(gelule(0, 0, 40, -62, 9), MAT.bois) + place(42, -64, relief(pave(-27, -17, 54, 34, 6), MAT.bois, { rond: 6, contre: 3 }) + touche(pave(-29, -9, 58, 8, 2), MAT.laiton), 32)), 
      place(30, 588, touche(pave(-22, -14, 62, 28, 3), ["#2A4FA0", "#3F74C8", "#6FA4EC", "#B4D4FF", "#FFFFFF"]) + fil("M-14 -6h22M-14 2h34M18 -8v12", "#FFFFFF", 2, 0.9), -9),
      goutte(208, 412, 7) + goutte(212, 440, 5),
    ],
    ["eclat", etoile(134, 176, 11, "#FFFFFF") + etoile(520, 34, 8, "#FFFFFF"), poussiere(36, 14, (h) => [40 + 560 * h(), 40 + 540 * h(), 1.6], "#FFF1C0", 0.95)],
  ]);
}
