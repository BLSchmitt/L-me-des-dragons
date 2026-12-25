// Les gnolls : trois pillards de la route des Messagers. Le chef porte un cadran d'horloge volé en guise de plastron et
// une casserole pour casque ; la grande perche ricane sous sa lance ; le petit file avec le jambon et le courrier.
import {
  MAT, amas, ellipse, ensemble, fil, forme, gelule, lineaire, lueur, meche, montre, motif, place, pli, poussiere, relief, rouet, ruban, touche, trace,
} from "../style.mjs";
import { brume, corde, croc, dents, fourrure, griffe, gros, membre, oeil, patte, recadre, sol } from "./atelier.mjs";

const ROUX = ["#6E2F60", "#B4583F", "#EC944C", "#FFCB85", "#FFF1C0"];
const GRIS = ["#43306C", "#7A5C78", "#B08E90", "#E2C6B4", "#FFF0CC"];
const SABLE = ["#74406A", "#B98062", "#EBBE82", "#FFE7B4", "#FFF9DC"];
const MUSEAU = ["#36204E", "#6B4358", "#A0746C", "#D9AC90", "#FFE8C8"];
const CRIN = ["#26174A", "#4A2C52", "#75454E", "#B57C5C", "#FFD79A"];
const ROSE = ["#7E3468", "#C46078", "#F09AA0", "#FFCFC2", "#FFF0DC"];
const JAMBON = ["#8A2F5C", "#C8505A", "#F08A6C", "#FFC29A", "#FFF0CC"];
const NOIR = "#22143F";

const taches = (liste, c = CRIN[1], o = 0.6) => forme(liste.map(([x, y, r]) => ellipse(x, y, r, r * 0.78)).join(""), c, o, 1.2);
const clous = (liste, r) => { const un = motif(forme(ellipse(0, 1, 11), MAT.laiton[0], 0.6) + touche(ellipse(0, 0, 9), MAT.laiton)); return liste.map(([x, y]) => un(x, y, 0, r / 9)).join(""); };
const mechesDe = (liste, c, s = 0.6) => amas(liste.map((m) => meche(...m)).join(""), c, 1, s);

/** Oreille ronde de hyène, racine en (0, 0), dressée vers le haut. */
const creuxOreille = motif(touche(trace([[-14, 6], [-24, -28], [-18, -58], [-2, -66], [18, -52], [22, -24], [14, 6]]), ROSE) + forme(trace([[-14, 6], [-20, -30], [-6, -44], [6, -20], [12, 6]]), ROSE[0], 0.4, 5));
const oreille = (mat, dechiree) =>
  relief(trace(dechiree ? [[-26, 12], [-38, -30], [-32, -72], [-14, -86], [4, -64, 1], [12, -78, 1], [32, -56], [34, -26], [24, 12]] : [[-26, 12], [-40, -30], [-32, -72], [0, -90], [30, -70], [36, -28], [24, 12]]), mat, { rond: 9, contre: 4 }) + creuxOreille(0, dechiree ? 4 : 0, 0, dechiree ? 0.88 : 1);

/** Gueule et museau, communs à toute la bande : dessinés une fois, copiés. */
const unMuseau = (rire) => {
  const gorge = rire ? trace([[-90, 46, 1], [-50, 52], [-6, 46], [38, 26, 1], [26, 58], [-14, 82], [-58, 90], [-82, 78]]) : trace([[-92, 50, 1], [-48, 52], [-4, 44], [42, 24, 1], [22, 50], [-18, 63], [-62, 68], [-86, 62]]);
  return motif(
    // gueule
    forme(gorge, "#4A1640") + (rire ? forme(trace([[-78, 80], [-50, 66], [-10, 62], [10, 60], [-14, 80], [-52, 90]]), "#F0788A", 1, 0.8) : "") +
    dents(rire ? [[-80, 76], [-50, 84], [-12, 76], [16, 56]] : [[-84, 64], [-50, 67], [-14, 61], [14, 50]], rire ? -13 : -9) +
    // museau sombre
    relief(trace([[-22, -14], [-54, -4], [-96, 10], [-112, 30], [-100, 50], [-60, 56], [-14, 50], [26, 30], [20, 2]]), MUSEAU, { rond: 12, contre: 3, dedans: forme(trace([[-20, -14], [20, -4], [40, 20], [20, 36], [-6, 20]]), ROUX[1], 0.6, 8) + forme(ellipse(-44, 34, 2.4) + ellipse(-34, 42, 2.2) + ellipse(-52, 43, 2.2), NOIR, 0.6) }) +
    dents([[-88, 50], [-52, 55], [-10, 49], [26, 33]], rire ? 13 : 10) + croc(-78, 48, rire ? 24 : 19, 12, 96) + croc(6, 44, rire ? 22 : 17, 12, 88) +
    forme(ruban([[24, 34], [40, 24], [50, 8]], [6, 6, 0]), NOIR, 0.55, 1.4) +
    relief(trace([[-88, 2], [-108, 2], [-124, 16], [-118, 34], [-100, 38], [-84, 26]]), ["#170E33", "#2C1E4A", "#4C3A66", "#9A88B0", "#FFE6D0"], { rond: 6, contre: 2.2 }) + forme(ellipse(-101, 10, 8, 4), "#FFFFFF", 0.85, 0.8),
  );
};
const museau = { rire: () => unMuseau(true)(0, 0), rictus: () => unMuseau(false)(0, 0) };

/**
 * Tête de gnoll de trois quarts, tournée vers la gauche ; (0, 0) entre les yeux, large d'environ 210.
 * gueule : « rire » (grande ouverte) ou « rictus » (dents serrées). oeil : { iris, ouvert: [loin, près] }.
 */
function tete(mat, { gueule = "rire", iris = "#F4C63A", ouvert = [0.56, 0.62], dechiree = false, crins = CRIN, graine = 1, points = [] } = {}) {
  const rire = gueule === "rire";
  const machoire = rire ? [[52, 58], [18, 84], [-24, 104], [-70, 104], [-88, 86], [-58, 62]] : [[56, 52], [20, 72], [-34, 82], [-84, 76], [-92, 58], [-50, 50]];
  return (
    // crinière en brosse, de l'arrière du crâne à la nuque
    mechesDe([[[-20, -70], [-30, -104], [-14, -122], [-30, -146], 30], [[2, -74], [0, -112], [22, -124], [16, -156], 32], [[26, -74], [34, -110], [58, -114], [62, -144], 32], [[48, -62], [66, -92], [92, -90], [104, -114], 32], [[64, -42], [92, -62], [116, -52], [136, -70], 32], [[74, -14], [104, -24], [124, -8], [150, -18], 32], [[74, 18], [106, 18], [120, 36], [146, 34], 30], [[66, 46], [94, 54], [102, 74], [126, 80], 28]], lineaire(120, -150, -30, 60, [crins[3], [0.35, crins[2]], [1, crins[0]]])) +
    place(-46, -58, oreille(mat, false), -30, 0.92) +
    // mâchoire du bas
    relief(trace(machoire), mat, { rond: 9, contre: 3 }) +
    relief(fourrure([[-58, -40, 0], [-34, -74, 0.4], [14, -86, 0.3], [62, -66, 0.6], [86, -20, 1], [84, 30, 1.6], [58, 62, 1.6], [16, 56, 0], [-30, 46, 0], [-62, 10, 0]], 15, { pas: 21, graine }), mat, { rond: 18, contre: 5, dedans: forme(ellipse(-6, 52, 70, 22), mat[0], 0.45, 9) + taches(points) }) +
    place(54, -58, oreille(mat, dechiree), 24, 1.08) +
    museau[gueule]() +
    // yeux plissés de filou, sourcils en pente
    oeil(-38, -20, 21, mat, { iris, ouvert: ouvert[0], pente: 10 }) + oeil(14, -22, 26, mat, { iris, ouvert: ouvert[1], pente: -12 }) +
    mechesDe([[[-16, -34], [-34, -48], [-48, -46], [-68, -52], 13], [[-10, -34], [10, -60], [32, -62], [54, -52], 16]], crins[1])
  );
}

const jambe = (x, haut, w, l, mat) => relief(trace([[x - w * 0.5, haut, 1], [x + w * 0.6, haut, 1], [x + w * 0.62, haut + (600 - haut) * 0.45], [x + w * 0.3, 594, 1], [x - w * 0.34, 594, 1], [x - w * 0.5, haut + (600 - haut) * 0.5]]), mat, { rond: w * 0.2, contre: 3 }) + patte(x + w * 0.1, 602, l, mat);

/** La grande perche : lance, lunettes de messager remontées, rire de travers. */
function perche() {
  return (
    fil("M604 598L586 66", MAT.bois[0], 12) + fil("M604 598L586 66", MAT.bois[2], 8.5) + fil("M606 590L588 70", MAT.bois[4], 2, 0.8) +
    place(585, 60, relief(trace([[0, -48, 1], [14, -12], [7, 12, 1], [-7, 12, 1], [-14, -12]]), MAT.acier, { rond: 4, contre: 2.4 }), -2) +
    relief(trace([[588, 76, 1], [556, 70], [524, 86], [486, 74, 1], [500, 96], [480, 114, 1], [522, 120], [552, 108], [590, 118, 1]]), MAT.rouge, { rond: 6, contre: 2.6, dedans: pli([[556, 70], [560, 94], [552, 116]], 9, MAT.rouge) + pli([[520, 82], [522, 100], [516, 122]], 8, MAT.rouge) }) +
    jambe(548, 440, 46, 74, GRIS) + jambe(488, 440, 44, 70, GRIS) +
    relief(fourrure([[446, 256, 0], [520, 250, 0.6], [580, 300, 1], [590, 390, 1], [576, 480, 0.6], [466, 486, 0], [444, 380, 0]], 14, { graine: 5 }), GRIS, { rond: 22, contre: 5, dedans: forme(ellipse(488, 360, 34, 90), GRIS[3], 0.8, 12) + touche(ruban([[470, 262], [520, 330], [592, 372]], [17, 17, 17]), MAT.cuir) + taches([[566, 330, 9], [572, 366, 7], [554, 300, 6], [570, 420, 8]]) }) +
    relief(trace([[440, 390], [516, 404], [588, 388], [598, 446], [578, 486, 1], [556, 468, 1], [532, 496, 1], [506, 470, 1], [480, 492, 1], [456, 462, 1]]), MAT.vert, { rond: 9, contre: 3, dedans: pli([[516, 410], [520, 440], [512, 480]], 12, MAT.vert) }) +
    relief(ruban([[444, 392], [516, 408], [590, 390]], [15, 16, 15]), MAT.cuir, { rond: 4, contre: 2 }) +
    place(536, 178, tete(GRIS, { gueule: "rire", iris: "#8FE0C8", ouvert: [0.5, 0.7], graine: 9, points: [[60, -10, 8], [68, 14, 6]] }) +
      // lunettes de cuivre remontées sur le front
      touche(ruban([[-60, -46], [-10, -66], [44, -64], [80, -40]], [10, 12, 12, 10]), MAT.cuir) + [[-30, -64, 17], [16, -70, 20]].map(([a, b, r]) => relief(ellipse(a, b, r, r), MAT.cuivre, { rond: 4, contre: 2 }) + forme(ellipse(a, b, r * 0.66), lineaire(a + r, b - r, a - r, b + r, ["#FFFFFF", [0.35, "#A8F0EC"], [1, "#3E86C0"]]))).join(""), 4, 0.74)
  );
}
const brasPerche = () => membre([[560, 290], [594, 320], [608, 350], [598, 374]], [46, 42, 32, 24], GRIS, { rond: 10, contre: 4 }) + griffe(596, 384, GRIS, { ech: 0.72, angle: -4 });

const bande = (svg) => recadre(gros(svg), 0.94, -4);

/** Le chef : casserole, cadran volé, gourdin à engrenage brandi vers les héros. */
const gourdin = () =>
  touche(ruban([[0, 78], [0, 0], [-1, -60]], [19, 19, 23]), MAT.bois) +
  relief(trace([[-17, -46], [-27, -96], [-36, -146], [-26, -184], [0, -194], [28, -184], [37, -146], [27, -96], [17, -46]]), MAT.bois, { rond: 13, contre: 4.5, dedans: fil("M-10 -60Q-18 -120 -12 -180M10 -56Q16 -110 13 -184", MAT.bois[0], 2.4, 0.4) }) +
  forme(ellipse(-3, -128, 40), MAT.bois[0], 0.5, 4) + rouet(0, -134, 46, 11, { bras: 5 }) + touche(ruban([[-26, -84], [0, -76], [26, -86]], [13, 14, 13]), MAT.acier);

const chef = () =>
  jambe(258, 470, 66, 96, ROUX) + jambe(388, 470, 72, 100, ROUX) +
  relief(fourrure([[206, 300, 0], [290, 262, 0], [386, 258, 0.6], [452, 312, 1], [474, 408, 1], [452, 508, 0.8], [340, 530, 0], [216, 512, 0.8], [176, 420, 1]], 18, { graine: 3, pas: 24 }), ROUX, { rond: 32, contre: 6, dedans: forme(ellipse(310, 400, 96, 110), ROUX[3], 0.6, 20) + taches([[442, 350, 13], [454, 392, 9], [430, 322, 8], [196, 420, 10], [204, 452, 8], [446, 440, 11]]) }) +
  relief(trace([[196, 470, 1], [320, 492], [458, 466, 1], [464, 520], [430, 556, 1], [398, 532, 1], [362, 564, 1], [326, 538, 1], [288, 566, 1], [252, 534, 1], [216, 552, 1], [194, 514]]), MAT.cuir, { rond: 12, contre: 3, dedans: pli([[280, 490], [282, 520], [274, 560]], 15, MAT.cuir) + pli([[382, 490], [388, 520], [380, 556]], 16, MAT.cuir) }) +
  relief(ruban([[190, 468], [320, 494], [462, 464]], [22, 25, 22]), MAT.cuirClair, { rond: 6, contre: 3 }) + clous([[222, 478], [254, 486], [392, 486], [428, 476]], 5.5) +
  // sangles et cadran d'horloge volé
  touche(ruban([[230, 290], [260, 330], [280, 370]], [20, 20, 20]), MAT.cuir) + touche(ruban([[420, 288], [392, 330], [366, 364]], [20, 20, 20]), MAT.cuir) +
  forme(ellipse(320, 412, 74, 70), ROUX[0], 0.55, 10) + montre(324, 402, 66, { heure: [4, 47], angle: -8 });

/** Le petit : casquette de facteur trop grande, jambon sous le bras, courrier qui s'envole du sac. */
function petit() {
  const lettre = motif(touche("M-20 -13H20V13H-20Z", MAT.lin) + fil("M-19 -12L0 3L19 -12", MAT.lin[0], 2, 0.7) + forme(ellipse(0, 3, 4.4), "#E2586A"));
  return (
    // sac de courrier dans le dos
    lettre(204, 372, 18) + lettre(226, 398, -26, 0.9) + lettre(176, 366, -12, 0.95) +
    relief(trace([[142, 402], [186, 384], [234, 398], [256, 452], [252, 522], [212, 552], [158, 540], [132, 476]]), MAT.cuirClair, { rond: 18, contre: 4, dedans: pli([[186, 390], [196, 450], [186, 530]], 14, MAT.cuirClair) }) + rouet(214, 470, 20, 10) + corde([[146, 406], [186, 394], [232, 404]], 7) +
    jambe(148, 510, 34, 56, SABLE) + jambe(98, 512, 34, 56, SABLE) +
    relief(fourrure([[74, 436, 0], [124, 418, 0], [172, 432, 0.7], [186, 488, 1], [174, 544, 0], [86, 548, 0], [60, 494, 0.8]], 11, { graine: 12, pas: 17 }), SABLE, { rond: 16, contre: 4, dedans: forme(ellipse(110, 480, 30, 46), "#FFF3D4", 0.8, 9) + taches([[166, 470, 6], [172, 492, 5]]) }) +
    relief(trace([[60, 498], [122, 512], [184, 498], [186, 528], [170, 548, 1], [150, 536, 1], [130, 554, 1], [104, 538, 1], [82, 552, 1], [62, 530]]), MAT.bleuPluie, { rond: 7, contre: 2.4 }) +
    // le jambon, serré contre lui
    place(74, 494, touche(gelule(22, -12, 48, -28, 11) + ellipse(51, -36, 7.5) + ellipse(56, -26, 7.5), MAT.lin) + relief(trace([[-36, 10], [-42, -14], [-20, -36], [14, -30], [28, -8], [16, 18], [-12, 26]]), JAMBON, { rond: 10, contre: 3, dedans: forme(ellipse(-22, -6, 10, 13), "#FFE4CC", 0.9, 1.2) + forme(ellipse(-22, -6, 4.5, 5.5), "#FFFFFF") }), 6) +
    membre([[162, 452], [172, 488], [138, 514], [98, 512]], [32, 30, 25, 20], SABLE, { rond: 8, contre: 3 }) + touche([0, 1, 2].map((i) => gelule(90 - i * 2, 500 + i * 9, 72 - i * 2, 497 + i * 9, 10)).join(""), SABLE) +
    place(118, 372, tete(SABLE, { gueule: "rictus", iris: "#FF9A5A", ouvert: [0.86, 0.9], dechiree: true, graine: 21, points: [[58, -4, 7], [64, 18, 6]] }) +
      // casquette de messager
      relief(trace([[-66, -52], [-52, -96], [-4, -116], [50, -104], [74, -62], [40, -56], [-10, -50]]), MAT.nuitBleue, { rond: 14, contre: 4, dedans: pli([[10, -114], [16, -84], [10, -54]], 12, MAT.nuitBleue) }) + touche(trace([[-86, -40, 1], [-60, -58], [0, -60], [30, -58, 1], [-6, -44], [-52, -36]]), MAT.cuir) + rouet(-28, -78, 15, 9), -4, 0.72)
  );
}

export function gnolls() {
  return ensemble([
    ["aura", lueur(330, 330, 310, "#FFE0A8", 0.3, 0.9), sol(330, 270), sol(120, 90)],
    ["cape", bande(perche() + brasPerche())],
    [
      "corps",
      // le bras du fond, levé : la massue menace
      bande(place(196, 170, gourdin(), -16, 0.92) + membre([[236, 326], [180, 312], [162, 262], [188, 206]], [62, 56, 46, 34], ROUX, { rond: 14, contre: 4, dedans: taches([[176, 296, 8], [168, 268, 6]]) }) + chef()),
    ],
    [
      "tete",
      bande(
        place(310, 212, tete(ROUX, { gueule: "rire", ouvert: [0.6, 0.7], graine: 4, dechiree: true, points: [[62, -8, 9], [70, 16, 7], [52, 36, 6]] }) +
          // la casserole : queue en arrière, un peu cabossée
          touche(gelule(60, -84, 126, -126, 13), MAT.acier) + relief(trace([[-68, -46, 1], [-64, -84], [-50, -112], [4, -122], [56, -114], [74, -86], [76, -48, 1], [4, -38]]), MAT.acier, { rond: 14, contre: 5, dedans: forme(ellipse(-20, -90, 16, 11), MAT.acier[1], 0.6, 4) + forme(ruban([[20, -112], [40, -96], [46, -64]], [0, 9, 0]), "#FFFFFF", 0.6, 3) }) + relief(ruban([[-76, -46], [4, -36], [84, -48]], [14, 15, 14]), MAT.acier, { rond: 4, contre: 2.4 }), -3, 1.06) +
          griffe(192, 184, ROUX, { ech: 0.95, angle: -14 }) +
          // l'autre poing sur la hanche
          membre([[428, 316], [478, 364], [486, 420], [436, 452]], [66, 58, 46, 32], ROUX, { rond: 14, contre: 5, dedans: taches([[482, 372, 9], [482, 402, 7]]) }) + griffe(424, 456, ROUX, { ech: 0.8, angle: 60 }),
      ),
    ],
    ["accessoire", bande(petit())],
    ["eclat", brume([[140, 602, 120], [430, 604, 170, 12]]), poussiere(20, 14, (h) => [40 + 560 * h(), 60 + 520 * h(), 1.3], "#FFF1C0", 0.9)],
  ]);
}
