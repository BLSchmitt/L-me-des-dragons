// Les soudards : trois mercenaires d'employeur louche. Le sergent réclame sa pièce, la grande le laisse faire, et le
// maigre n'y voit rien sous un casque qui n'est pas à lui.
import {
  MAT, amas, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, meche, melange, motif, pave, place, pli, plume, poussiere, relief, rouet, ruban, touche, trace, tresse,
} from "../style.mjs";
import { botte, brume, griffe, gros, membre, recadre, sol, teteGauche } from "./atelier.mjs";

const VIN = ["#4A1E66", "#8A3466", "#C4546C", "#F29A90", "#FFE4BC"];
const MIEL = ["#8A4A62", "#D08A4A", "#F6C05E", "#FFE59A", "#FFFBE0"];
const PAON = ["#1E3A7C", "#2A7096", "#4DB0B4", "#A8EBD8", "#FFF6CF"];
const FER = ["#474A92", "#7580B4", "#A9B6D6", "#E0E8F6", "#FFFFFF"];
const FACE = -130; // dans une tête retournée, la lumière change de côté

/** Rayures d'une étoffe, à glisser dans `dedans` : lignes de points. */
const raies = (lignes, mat, w) => forme(lignes.map((l) => ruban(l, [w * 0.7, w, w * 0.7])).join(""), melange(mat[2], mat[3], 0.2));
/** Manche ou culotte bouffante, à crevés. */
const crevee = (mat, mat2) => motif(relief(ellipse(0, 0, 40, 46), mat, { rond: 12, contre: 3.4, dedans: raies([-0.62, 0, 0.62].map((k) => [[k * 28, -46], [k * 50, 0], [k * 28, 46]]), mat2, 12) }));
/** Pourpoint découpé en crevés dorés : chaque couleur n'est dessinée qu'une fois. */
const CREVES = new Map();
const bouffant = (x, y, rx, ry, a, mat, mat2) => {
  if (!CREVES.has(mat)) CREVES.set(mat, crevee(mat, mat2));
  return CREVES.get(mat)(x, y, a, [rx / 40, ry / 46]);
};
const piece = (x, y, r, a) => place(x, y, relief(ellipse(0, 0, r, r * 0.82), MAT.laiton, { rond: r * 0.24, contre: 1.8 }) + forme(ellipse(0, 0, r * 0.62, r * 0.5), MAT.laiton[1], 0.6) + forme(ellipse(1, 1, r * 0.55, r * 0.43), MAT.laiton[3]), a);

/** Hallebarde : pied en (0, 0), haute de 560. */
const hallebarde = () =>
  fil("M0 0V-500", MAT.bois[0], 13) + fil("M0 0V-500", MAT.bois[2], 9) + fil("M2.5 0V-500", MAT.bois[4], 2, 0.8) +
  relief(trace([[-8, -500, 1], [-7, -520, 1], [0, -584, 1], [7, -520, 1], [8, -500, 1], [34, -486, 1], [52, -472, 1], [24, -462, 1], [8, -466, 1], [8, -440, 1], [-8, -440, 1], [-10, -462, 1], [-44, -438], [-66, -470], [-50, -508], [-12, -494]]), FER, { rond: 7, contre: 3 }) + fil("M-6 -432h12M-6 -420h12", MAT.laiton[2], 6);

/** La grande : béret à plume, demi-sourire, tresse cuivrée. Pied en (0, 0). */
const grande = () =>
  place(96, 0, hallebarde(), 2) +
  botte(-30, 0, 92, 62, MAT.cuir) + botte(38, 0, 92, 62, MAT.cuir) +
  membre([[-24, -210], [-32, -150], [-30, -92]], [56, 48, 38], PAON, { rond: 9, contre: 3 }) + membre([[34, -210], [40, -150], [38, -92]], [58, 50, 40], VIN, { rond: 9, contre: 3 }) +
  // pourpoint, cuirasse courte
  relief(trace([[-54, -344], [0, -360], [58, -346], [66, -270], [62, -200], [78, -176, 1], [30, -166], [-20, -168], [-66, -178, 1], [-54, -230], [-62, -290]]), PAON, { rond: 16, contre: 4, dedans: raies([[[-30, -250], [-34, -210], [-42, -160]], [[8, -250], [8, -210], [8, -160]], [[44, -250], [48, -210], [56, -160]]], MIEL, 13) }) +
  relief(trace([[-58, -340], [0, -356], [60, -342], [68, -286], [50, -240], [4, -226], [-46, -242], [-66, -288]]), FER, { rond: 16, contre: 4.5, dedans: forme(ruban([[-8, -350], [-16, -290], [-4, -230]], [3, 10, 3]), "#FFFFFF", 0.6, 3) }) + rouet(6, -296, 17, 10) +
  touche(ruban([[-56, -222], [2, -208], [64, -220]], [15, 17, 15]), MAT.cuir) + touche(pave(-14, -224, 24, 25, 5), MAT.laiton) +
  // cou et col de chemise
  touche(trace([[-26, -392, 1], [18, -392, 1], [22, -350], [34, -336, 1], [-36, -336, 1], [-26, -354]]), MAT.peauHalee) + forme(ellipse(-6, -374, 30, 14), MAT.peauHalee[0], 0.5, 5) + touche(ruban([[-40, -346], [-4, -334], [38, -348]], [12, 15, 12]), MAT.lin) +
  // bras : le fond sur la hanche, l'autre sur la hampe
  bouffant(-64, -302, 32, 42, 14, PAON, MIEL) + membre([[-72, -270], [-96, -228], [-58, -204]], [32, 28, 22], PAON, { rond: 6, contre: 2.4 }) + griffe(-46, -204, MAT.cuirClair, { ech: 0.6, angle: 180 }) +
  tresse([[36, -360], [62, -330], [58, -280], [68, -226]], 24, MAT.cheveuxRoux, { perles: [0.9] }) +
  teteGauche(-8, -412, 0.6, { peau: MAT.peauHalee, machoire: 0.86, yeux: { iris: "#5FBF8A", ouvert: [0.62, 0.7], regard: [4, 1], cils: 0.8, tombe: -2 }, sourcils: { couleur: "#A8452F", leve: [7, 0], fronce: [0, 1.5], arque: [1.2, 0.4] }, bouche: { sourire: 0.4, coins: [-1, 6], levre: 0.8, couleur: "#C2485C" }, rire: 0 }, {
    avant: amas([[[-40, -90], [-86, -60], [-84, 0], [-70, 60], 60], [[0, -96], [70, -90], [74, -40], [66, 0], 34]].map((m) => meche(...m)).join(""), "#A8402F"),
    entre: fil("M44 14L56 44M42 28L58 24M46 38L60 34", "#C46A6A", 2.6, 0.8),
    apres: amas([[[-20, -96], [-50, -70], [-60, -40], [-66, 10], 28], [[10, -98], [40, -80], [54, -60], [60, -20], 26], [[-6, -98], [16, -84], [20, -66], [44, -52], 24]].map((m) => meche(...m)).join(""), lineaire(-60, -90, 60, 0, ["#FFB06A", [0.5, "#E2693F"], [1, "#A83A40"]]), 1, 0.7) +
      relief(trace([[-104, -58], [-96, -108], [-30, -140], [50, -132], [104, -92], [96, -62], [40, -72], [-30, -66]]), VIN, { angle: FACE, rond: 13, contre: 4, dedans: raies([[[-60, -140], [-58, -100], [-64, -50]], [[0, -146], [2, -104], [-2, -50]], [[56, -140], [58, -100], [54, -50]]], MIEL, 12) }) +
      plume(-52, -112, 118, -66, ["#C4688A", "#F2A8B4", "#FFE4E0", "#FFFFFF"]) + plume(-46, -116, 96, -34, ["#2A7096", "#5CC0BC", "#C8F4E4", "#FFFFFF"]),
    angle: -3,
  }) +
  membre([[62, -318], [92, -276], [96, -236]], [30, 30, 24], PAON, { rond: 6, contre: 2.6 }) + bouffant(68, -310, 34, 44, -14, PAON, MIEL) + griffe(99, -240, MAT.cuirClair, { ech: 0.72 });

/** Le sergent : une moustache, un ventre, une cuirasse qui ne fermera plus. */
const sergent = () =>
  // la masse, posée sur l'épaule
  place(122, -196, touche(ruban([[0, 60], [0, -40], [0, -130]], [13, 12, 11]), MAT.bois) + [0, 45, 90, 135].map((a) => place(0, -158, touche(trace([[-9, -30, 1], [0, -50, 1], [9, -30, 1], [9, 30, 1], [0, 50, 1], [-9, 30, 1]]), FER), a)).join("") + relief(ellipse(0, -158, 30), FER, { rond: 9, contre: 3 }) + rouet(0, -158, 15, 8), 24) +
  botte(-44, 0, 84, 76, MAT.cuir) + botte(50, 0, 84, 76, MAT.cuir) +
  bouffant(48, -124, 54, 50, 0, VIN, MIEL) + bouffant(-42, -124, 54, 50, 0, VIN, MIEL) +
  relief(trace([[-74, -302], [0, -322], [80, -300], [118, -232], [104, -158], [50, -124], [-10, -118], [-70, -128], [-112, -166], [-114, -236]]), VIN, { rond: 26, contre: 5, dedans: raies([[[-52, -310], [-84, -220], [-52, -110]], [[2, -320], [-14, -220], [2, -110]], [[56, -310], [62, -220], [50, -110]]], MIEL, 24) }) +
  // cuirasse trop courte
  relief(trace([[-82, -300], [0, -322], [86, -298], [108, -240], [84, -214], [0, -198], [-92, -218], [-104, -250]]), FER, { rond: 18, contre: 5, dedans: forme(ruban([[-20, -316], [-34, -260], [-22, -204]], [4, 16, 5]), "#FFFFFF", 0.7, 4) + forme(ellipse(40, -250, 13, 10), FER[1], 0.8, 3) }) +
  touche(ellipse(-84, -278, 6) + ellipse(86, -276, 6) + ellipse(-84, -230, 6) + ellipse(88, -228, 6), MAT.laiton) +
  // ceinture sous le ventre, bourse vide, chope
  touche(ruban([[-104, -152], [-6, -122], [106, -150]], [18, 20, 18]), MAT.cuir) + relief(pave(-34, -142, 36, 34, 7), MAT.laiton, { rond: 5, contre: 2.4 }) + forme(pave(-26, -134, 20, 18, 4), VIN[0]) +
  place(78, -108, relief(pave(-20, -24, 40, 46, 6), MAT.bois, { rond: 6, contre: 2.4 }) + touche(ruban([[-22, -12], [0, -8], [22, -12]], [6, 7, 6]) + ruban([[-22, 12], [0, 16], [22, 12]], [6, 7, 6]), MAT.laiton) + fil("M20 -12Q40 -6 36 6T20 12", MAT.bois[1], 7) + forme(ellipse(-10, -27, 12, 8) + ellipse(6, -30, 14, 10) + ellipse(16, -24, 9, 7), "#FFFFFF"), 10) +
  // bras tendu : « une pièce par botte »
  bouffant(-92, -272, 40, 46, 30, VIN, MIEL) + membre([[-104, -244], [-150, -222], [-182, -246]], [42, 38, 30], VIN, { rond: 8, contre: 3 }) +
  touche(gelule(-190, -254, -236, -268, 15) + gelule(-192, -248, -242, -252, 15) + gelule(-190, -240, -236, -238, 15), MAT.peauClaire) + relief(trace([[-170, -264], [-200, -268], [-212, -252], [-204, -236], [-174, -228]]), MAT.peauClaire, { rond: 6, contre: 2.4 }) + touche(gelule(-186, -266, -200, -286, 14), MAT.peauClaire) + touche(gelule(-160, -266, -168, -222, 16), MAT.cuir) +
  lueur(-218, -318, 46, "#FFE28A", 0.9) + piece(-218, -318, 21, -24) +
  // tête
  forme(ellipse(0, -314, 70, 20), VIN[0], 0.55, 8) +
  teteGauche(-6, -372, 0.66, { peau: MAT.peauClaire, machoire: 1.24, menton: -6, morpho: { pommettes: 1.12 }, joues: 1, yeux: { iris: "#6A7AD0", ouvert: [0.72, 0.5], regard: [5, 1], }, sourcils: { couleur: "#A84A26", epais: 13, leve: [8, -2], fronce: [0, 3] }, nez: { large: 1.4, rouge: 1, bosse: 2 }, bouche: { sourire: 0.5, coins: [0, 4], y: 4 }, rire: 0 }, {
    apres: // favoris et moustache en croc
      amas([[[-62, -30], [-76, 10], [-62, 50], [-40, 80], 30], [[58, -20], [70, 10], [60, 44], [52, 62], 16]].map((m) => meche(...m)).join(""), "#B8502A", 1, 0.7) +
      amas([[[18, 50], [-10, 46], [-40, 62], [-74, 40], 26], [[18, 50], [40, 46], [60, 60], [88, 38], 22], [[16, 54], [-4, 58], [-26, 70], [-50, 66], 16], [[20, 54], [36, 58], [50, 68], [66, 62], 14]].map((m) => meche(...m)).join(""), lineaire(-60, 30, 60, 70, ["#FFB05E", [0.4, "#E8743A"], [1, "#B8452F"]]), 1, 0.5) +
      // chapel de fer
      relief(trace([[-74, -50], [-70, -100], [-30, -132], [10, -140], [50, -130], [78, -92], [78, -50]]), FER, { angle: FACE, rond: 13, contre: 4, dedans: forme(ruban([[6, -140], [12, -96], [8, -50]], [6, 9, 6]), FER[1], 0.8, 1.6) }) +
      relief(trace([[-120, -30, 1], [-78, -58], [6, -66], [84, -58], [122, -32, 1], [60, -34], [4, -40], [-60, -32]]), FER, { angle: FACE, rond: 7, contre: 3.4 }) + touche(ellipse(-52, -58, 5) + ellipse(-20, -63, 5) + ellipse(20, -64, 5) + ellipse(58, -59, 5), MAT.laiton),
    angle: 3,
  }) +
  // bras proche, main sur le manche
  membre([[96, -258], [136, -206], [128, -176]], [44, 40, 30], VIN, { rond: 8, contre: 3 }) + bouffant(94, -270, 42, 48, -26, VIN, MIEL) + griffe(116, -172, MAT.cuirClair, { ech: 0.78, angle: 24 });

/** Le maigre : le casque du voisin, l'arbalète d'un autre. */
const maigre = () =>
  botte(-24, 0, 74, 56, MAT.cuirClair) + botte(30, 0, 74, 56, MAT.cuirClair) +
  membre([[-20, -160], [-26, -110], [-24, -72]], [40, 34, 28], MAT.cheveuxGris, { rond: 7, contre: 2.6 }) + membre([[26, -160], [30, -110], [30, -72]], [42, 36, 28], MAT.cheveuxGris, { rond: 7, contre: 2.6 }) +
  relief(trace([[-46, -262], [0, -276], [50, -262], [58, -200], [66, -132, 1], [40, -116, 1], [20, -130, 1], [-6, -112, 1], [-30, -128, 1], [-58, -118, 1], [-54, -190]]), MAT.vert, { rond: 14, contre: 4, dedans: pli([[-14, -270], [-10, -200], [-18, -110]], 14, MAT.vert) + place(30, -170, touche(pave(-14, -13, 28, 26, 3), MIEL) + fil("M-18 -7h9M-18 5h9M9 -7h9M9 5h9", "#FFFFFF", 2.4), 9) }) +
  touche(ruban([[-52, -192], [2, -182], [58, -192]], [13, 14, 13]), MAT.cuir) +
  // on ne voit que son nez et un sourire inquiet
  touche(trace([[-24, -290, 1], [16, -290, 1], [22, -256, 1], [-28, -256, 1]]), MAT.peauMate) +
  place(-6, -322, gros(
    relief(trace([[-46, -10], [-50, 40], [-34, 86], [-4, 104], [34, 88], [56, 40], [56, -10]]), MAT.peauMate, { rond: 12, contre: 3, dedans: forme(ellipse(6, -2, 60, 16), MAT.peauMate[0], 0.7, 7) + forme(trace([[-40, 70], [0, 84], [40, 66], [30, 110], [-30, 110]]), "#6B4A78", 0.4, 6) }) +
      forme(trace([[-36, 54, 1], [-10, 58], [18, 50, 1], [10, 72], [-12, 78], [-30, 70]]), "#4A1640") + touche("M-32 55L-22 57V66H-31ZM-20 57L-8 58V67H-20ZM4 56L14 52L11 63H4Z", MAT.lin) + forme(ruban([[-42, 50], [-34, 54], [-10, 58], [20, 49], [28, 42]], [1, 3, 3, 3, 1]), MAT.peauMate[0]) +
      relief(trace([[-8, -14], [-26, 8], [-44, 30], [-34, 44], [-10, 42], [8, 34], [12, -10]]), MAT.peauMate, { rond: 7, contre: 3, dedans: lueur(-30, 34, 22, "#FF6A70", 0.6) }) +
      relief(trace([[92, 30], [98, -40], [74, -110], [20, -146], [-40, -140], [-84, -98], [-92, -30], [-84, 16], [-46, 10], [-20, 20], [20, 14], [60, 36]]), FER, { rond: 17, contre: 5, dedans: forme(ruban([[-10, -146], [-26, -90], [-28, 14]], [5, 10, 6]), FER[1], 0.7, 2) + forme(ellipse(44, -70, 13, 16), FER[1], 0.7, 4) }) +
      forme(trace([[52, -16, 1], [-20, -26], [-80, -20, 1], [-80, -8, 1], [-20, -12], [52, -2, 1]]), "#1E1646") + forme(ellipse(-52, -14, 7, 5) + ellipse(-2, -15, 7, 5), "#FFFFFF") + forme(ellipse(-55, -14, 3, 3.6) + ellipse(-5, -15, 3, 3.6), "#1E1646") +
      touche(ellipse(76, 6, 7) + ellipse(-74, -2, 6), MAT.laiton) + touche(trace([[10, -142, 1], [4, -176, 1], [-10, -186], [-22, -174, 1], [-22, -142, 1]]), MAT.laiton),
  ), 4, 0.56) +
  // l'arbalète
  place(-8, -196, relief(trace([[-92, -9, 1], [40, -10, 1], [78, -2, 1], [84, 22, 1], [58, 22, 1], [34, 10, 1], [-92, 8, 1]]), MAT.bois, { rond: 5, contre: 2.4 }) + fil("M-74 -56L-30 -4L-74 54", "#FFF6E0", 2.4) + relief(ruban([[-62, -64], [-88, -34], [-94, 0], [-88, 34], [-62, 62]], [6, 11, 14, 11, 6]), FER, { rond: 4, contre: 2 }) + touche("M-30 -12L-118 -11L-134 -5L-118 1L-30 2Z", FER) + rouet(4, 0, 14, 9), 5) +
  membre([[-40, -246], [-62, -212], [-46, -190]], [30, 26, 22], MAT.vert, { rond: 6, contre: 2.4 }) + griffe(-36, -186, MAT.peauMate, { ech: 0.56, angle: 90 }) + membre([[46, -246], [66, -206], [44, -184]], [34, 28, 22], MAT.vert, { rond: 6, contre: 2.8 }) + griffe(38, -186, MAT.peauMate, { ech: 0.56, angle: 70 });

export function soudards() {
  const trio = (...svg) => recadre(gros(svg.join("")), 0.95, 12);
  return ensemble([
    ["aura", lueur(330, 330, 310, "#FFE6C0", 0.35, 0.95), sol(330, 280)],
    ["corps", trio(place(372, 600, grande()))],
    ["tenue", trio(place(536, 602, maigre(), 0, 1.02))],
    ["tete", trio(place(238, 604, sergent()))],
    ["eclat", etoile(36, 274, 11, "#FFFFFF"), brume([[180, 604, 150], [470, 604, 160]]), poussiere(24, 14, (h) => [40 + 560 * h(), 60 + 520 * h(), 1.3], "#FFF1C0", 0.9)],
  ]);
}
