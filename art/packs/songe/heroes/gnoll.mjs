// Grands-Yeux, petit gnoll : une tête de hyène, deux oreilles qui n'en finissent pas (l'une est déchirée), et des yeux
// ronds que tout étonne. Sa massue est trop grande pour lui ; son jambon, juste à la bonne taille.
import {
  CIELS, MAT, PAL, accroc, amas, bandage, chaine, chevelure, constellation, decoupe, ellipse, etoile, fil, forme, gelule, grosOeil, lineaire, meche, montre,
  orbite, place, pli, poing, portrait, poussiere, rivets, rouet, ruban, trace, volume,
} from "../style.mjs";

const FAUVE = ["#7A3560", "#C2683F", "#F2A052", "#FFD08A", "#FFF3C4"];
const CREME = ["#A0688A", "#DDA688", "#FFE2B4", "#FFF6DC", "#FFFFFF"];
const BRUN = ["#331D4E", "#5C3450", "#8A5148", "#C98B5C", "#FFDFA0"];
const ROSE = ["#8C3A72", "#CE6880", "#F6A0A4", "#FFD0C4", "#FFF0DC"];

/** Taches de hyène : [x, y, rx, ry, angle]. */
const taches = (liste, o = 0.7) => liste.map(([x, y, rx, ry, a]) => place(x, y, forme(ellipse(0, 0, rx, ry), BRUN[1], o, 1.4), a)).join("");

/** Une oreille, racine en (0,0), dressée vers le haut ; `dechiree` : il en manque un bout. */
function oreille(dechiree) {
  const d = dechiree
    ? trace([[-30, 14], [-50, -34], [-56, -92], [-36, -136], [-14, -152], [-4, -128, 1], [10, -138, 1], [8, -104, 1], [24, -112, 1], [40, -84], [40, -34], [30, 12]])
    : trace([[-30, 14], [-48, -34], [-54, -92], [-36, -140], [0, -162], [34, -138], [52, -90], [46, -32], [30, 12]]);
  const creux = trace([[-14, 0], [-30, -40], [-34, -90], [-18, -124], [2, -134], [dechiree ? 2 : 22, -108], [30, -80], [28, -36], [14, 0]]);
  return (
    volume(d, FAUVE, { rond: 14, contre: 5 }) + volume(creux, ROSE, { rond: 12, contre: 0, reflet: 0, dedans: forme(trace([[-14, 6], [-24, -40], [-16, -90], [0, -60], [12, 6]]), ROSE[0], 0.5, 8) }) +
    amas([[[-14, 4], [-20, -24], [-10, -44], [-20, -70], 13], [[0, 6], [-2, -22], [10, -36], [2, -58], 12], [[14, 4], [22, -20], [18, -36], [26, -56], 10]].map((m) => meche(...m)).join(""), CREME[2], 0.95, 0.5) +
    (dechiree ? fil(ellipse(-44, -106, 8), MAT.laiton[1], 5) + fil(ellipse(-43, -107, 8), MAT.laiton[3], 2.4) : "")
  );
}

const CRINIERE = [
  [[34, -96], [56, -118], [48, -146], [70, -164]],
  [[18, -102], [30, -136], [12, -160], [30, -186]],
  [[-2, -104], [-4, -140], [-26, -158], [-18, -186]],
  [[-22, -100], [-34, -130], [-60, -140], [-62, -166]],
  [[-44, -88], [-66, -106], [-90, -106], [-104, -124]],
];

function tete({ wounded, elite }) {
  const crane = trace([[-92, 6], [-98, -36], [-76, -82], [-30, -106], [26, -106], [70, -84], [92, -40], [90, 4], [78, 40], [58, 66], [20, 84], [-28, 80], [-68, 58]]);
  const museau = trace([[-32, 26], [-20, 0], [18, -10], [60, -2], [82, 22], [82, 52], [62, 80], [22, 94], [-14, 84], [-34, 58]]);
  return (
    place(-62, -68, oreille(true), -36, 1.2) + place(64, -72, oreille(false), 38, 1.14) +
    // joues ébouriffées
    volume(trace([[-84, -20], [-100, 0], [-120, 14, 1], [-104, 20], [-124, 40, 1], [-102, 42], [-114, 66, 1], [-90, 62], [-94, 88, 1], [-66, 78], [-30, 92], [0, 60], [40, 92], [66, 78], [88, 90, 1], [84, 64], [106, 66, 1], [96, 42], [116, 38, 1], [98, 20], [110, 8, 1], [90, -6], [84, -30]]), FAUVE, { rond: 12, contre: 4 }) +
    volume(crane, FAUVE, {
      rond: 20,
      contre: 5,
      dedans: forme(trace([[-110, -30], [-70, -20], [-62, 40], [-20, 100], [-110, 100]]), FAUVE[1], 0.75, 14) + taches([[-66, -58, 10, 7, -30], [-80, -24, 7, 9, 10], [-48, -80, 7, 5, 20], [60, -72, 8, 6, 30], [78, -34, 6, 8, -10], [-66, 44, 8, 6, 30], [-50, 62, 6, 5, 0]]) +
        forme(trace([[-14, -106], [28, -108], [22, -60], [10, -34], [-2, -60]]), BRUN[1], 0.55, 5),
    }) +
    // museau sombre, truffe luisante, sourire bouche bée avec deux crocs
    volume(museau, ["#4A2A5C", "#8A5464", "#C48C78", "#EFC09A", "#FFF0D0"], { rond: 16, contre: 4, dedans: forme(trace([[-36, 40], [-10, 62], [24, 66], [60, 56], [90, 30], [90, 100], [-40, 100]]), CREME[1], 0.5, 8) }) +
    (wounded
      ? forme(ruban([[-10, 66], [10, 60], [30, 64], [52, 58]], [0, 4, 4, 0]), BRUN[0], 0.95, 0.5) + volume(trace([[38, 60, 1], [48, 58, 1], [44, 74, 1]]), MAT.lin, { rond: 2 })
      : forme(trace([[-14, 50, 1], [10, 58], [28, 57], [48, 56], [66, 46, 1], [58, 74], [32, 88], [6, 80]]), "#4A1840") + decoupe(trace([[-14, 50, 1], [10, 58], [28, 57], [48, 56], [66, 46, 1], [58, 74], [32, 88], [6, 80]]), forme(ellipse(32, 88, 24, 15), "#F07C8A", 1, 1)) +
        volume(trace([[-2, 54, 1], [12, 57, 1], [5, 74, 1]]), MAT.lin, { rond: 2 }) + volume(trace([[46, 56, 1], [58, 51, 1], [54, 69, 1]]), MAT.lin, { rond: 2 }) + forme(ruban([[-22, 44], [-12, 51]], [0, 4]) + ruban([[64, 47], [73, 38]], [4, 0]), BRUN[0], 0.7, 0.8)) +
    fil("M28 28Q29 44 28 56", BRUN[0], 3, 0.6, 0.6) +
    volume(trace([[4, 12], [28, 2], [52, 10], [50, 26], [30, 36], [8, 28]]), ["#1E1440", "#33234E", "#54406A", "#9C88AC", "#FFE6D0"], { rond: 8, contre: 2.4 }) + forme(ellipse(38, 11, 8, 4), "#FFFFFF", 0.8, 1) +
    forme(ellipse(-14, 38, 1.8) + ellipse(-8, 47, 1.8) + ellipse(-18, 50, 1.6) + ellipse(66, 34, 1.7) + ellipse(72, 26, 1.6), BRUN[0], 0.7) +
    // les yeux : énormes, l'un un peu plus grand que l'autre
    grosOeil(-36, -26, 40, { peau: FAUVE, iris: "#F2B71E", ouvert: wounded ? 0.42 : 1.04, regard: [0.2, -0.04], pupille: elite ? 0.5 : 0.46, cerne: wounded ? 0.9 : 0 }) +
    grosOeil(47, -30, 36, { peau: FAUVE, iris: "#F2B71E", ouvert: wounded ? 0.9 : 1.06, regard: [0.16, -0.02], pupille: elite ? 0.5 : 0.46 }) +
    // sourcils en touffes, l'un tout en haut
    amas([[[-66, -72], [-52, -88], [-32, -92], [-14, -80], 12], [[-60, -70], [-44, -80], [-30, -82], [-18, -74], 7], [[30, -80], [46, -98], [64, -96], [80, -80], 11], [[36, -78], [50, -88], [62, -88], [72, -80], 6]].map((m) => meche(...m)).join(""), BRUN[1], 1, 0.6)
  );
}

/** La massue : un tronc clouté cerclé de fer, bien trop grand. Poing en (0,0). */
const massue = (elite) =>
  volume(ruban([[0, 100], [0, 0], [-2, -70]], [20, 20, 26]), MAT.bois, { rond: 5 }) +
  volume(trace([[-20, -60], [-32, -120], [-42, -190], [-34, -240], [0, -256], [34, -240], [42, -190], [32, -120], [20, -60]]), MAT.bois, { rond: 15, contre: 5, dedans: fil("M-14 -80Q-22 -150 -16 -230M10 -70Q16 -140 14 -240", MAT.bois[0], 2.4, 0.4) }) +
  volume(ruban([[-37, -136], [0, -126], [37, -138]], [17, 19, 17]), elite ? MAT.laiton : MAT.acier, { rond: 4, contre: 2.6 }) + volume(ruban([[-42, -204], [0, -194], [42, -206]], [17, 19, 17]), elite ? MAT.laiton : MAT.acier, { rond: 4, contre: 2.6 }) +
  [[-52, -170, -80], [50, -172, 78], [-44, -232, -52], [42, -234, 48], [0, -266, 0], [-46, -106, -100]].map(([x, y, a]) => place(x, y, volume(trace([[-9, 12, 1], [0, -18, 1], [9, 12, 1]]), MAT.acier, { rond: 3, contre: 1.6 }), a)).join("") + rivets([[-14, -166], [14, -168], [0, -226]], 6, MAT.acier) + rivets([[0, -127], [0, -195]], 5, MAT.cuivre);

export function gnoll({ wounded = false, elite = false } = {}) {
  const gilet = MAT.cuir;
  return portrait(
    {
      ciel: CIELS.fauve,
      graine: 71,
      centre: [244, 246],
      angle: -5,
      ech: 0.94,
      rayon: 190,
      decor: orbite(256, 262, 240, 80, -14, [[196, 13, 10], [150, -7]], { couleur: "#FFF0B0" }) + constellation([[236, 40, 0.9], [270, 26, 1], [300, 48, 0.8]], [[0, 1], [1, 2]], "#FFFFFF"),
      corps:
        // petit corps trapu
        volume(trace([[176, 330], [126, 360], [96, 420], [90, 540], [404, 540], [396, 420], [366, 358], [314, 330]]), FAUVE, { rond: 24, contre: 5, dedans: taches([[126, 410, 11, 8, 20], [112, 456, 8, 10, 0], [150, 380, 7, 6, 0], [372, 420, 9, 7, 20]]) + forme(trace([[206, 330], [288, 330], [306, 420], [296, 540], [200, 540], [190, 420]]), CREME[2], 0.95, 7) }) +
        amas([[[214, 336], [208, 366], [222, 384], [208, 410], 20], [[236, 340], [238, 374], [250, 394], [242, 424], 22], [[262, 338], [272, 368], [262, 388], [276, 412], 20]].map((m) => meche(...m)).join(""), CREME[3], 0.9, 0.6),
      tenue:
        // gilet sans manches, trop court, rapiécé
        volume(trace([[180, 334, 1], [156, 350], [146, 420], [150, 540, 1], [204, 540, 1], [196, 460], [204, 390]]), gilet, { rond: 12, contre: 4, dedans: pli([[168, 372], [166, 440], [174, 540]], 12, gilet) }) + volume(trace([[306, 334, 1], [332, 350], [346, 420], [344, 540, 1], [290, 540, 1], [298, 460], [290, 390]]), gilet, { rond: 12, contre: 4, dedans: pli([[322, 372], [326, 440], [320, 540]], 12, gilet) }) +
        volume(trace([[302, 440, 1], [334, 434, 1], [338, 470, 1], [306, 474, 1]]), ["#27407E", "#3C7E9C", "#5FBEBE", "#B4F0DC", "#FFF3CF"], { rond: 4 }) + fil("M298 450l9 -2M300 464l9 -1M333 446l9 -3M334 460l9 -2M316 432l1 9M326 430l1 9", "#FFF0C8", 2.2) +
        amas([[[104, 420], [92, 436], [96, 450], [84, 470], 15], [[116, 384], [100, 394], [100, 408], [86, 424], 15], [[136, 358], [118, 362], [112, 374], [98, 384], 13], [[372, 372], [386, 384], [386, 396], [398, 410], 13]].map((m) => meche(...m)).join(""), lineaire(400, 330, 90, 470, [FAUVE[3], [1, FAUVE[1]]]), 1, 0.5) +
        // au bout d'une chaîne, une montre qu'il croit magique
        chaine([[196, 350], [214, 400], [248, 422], [286, 398], [304, 350]], 4) + montre(248, 456, elite ? 30 : 26, { heure: [10, 9], angle: 6 }) +
        (elite ? volume(trace([[106, 400], [118, 364], [154, 342], [186, 352], [190, 382], [150, 404], [112, 420]]), MAT.laiton, { rond: 12, contre: 4 }) + rouet(150, 376, 15, 10, { mat: MAT.cuivre }) + rivets([[120, 404], [180, 384]], 3.4) : "") +
        (wounded ? accroc(142, 452, 14, "#FFE0B0", 3) : "") +
        // la ceinture et le jambon
        place(136, 496, volume(trace([[-40, 14], [-46, -14], [-20, -38], [16, -30], [30, -6], [16, 20], [-14, 28]]), ["#8A2F5C", "#C8505A", "#F08A6C", "#FFC29A", "#FFF0CC"], { rond: 11, contre: 3, dedans: forme(ellipse(-24, -6, 11, 14), "#FFD9C0", 0.8, 1.4) + forme(ellipse(-24, -6, 5, 6), CREME[3]) }) + volume(gelule(24, -14, 52, -34, 12), MAT.lin, { rond: 3 }) + volume(ellipse(56, -42, 8) + ellipse(62, -32, 8), MAT.lin, { rond: 3 }), -6),
      tete: tete({ wounded, elite }),
      cheveux: chevelure(CRINIERE, BRUN, { n: 4, w: [10, 24], graine: 17, desordre: 6, touffe: 0.7, foyer: [40, -150, 130], fils: 0.35, racine: 0.6 }),
      arme:
        place(414, 420, massue(elite), 9) + volume(ruban([[430, 590], [450, 520], [424, 456]], [76, 66, 46]), FAUVE, { rond: 13, contre: 4, dedans: taches([[446, 500, 9, 7, 10]]) }) +
        volume(ruban([[402, 484], [430, 472], [456, 478]], [17, 19, 17]), MAT.cuir, { rond: 4 }) + place(414, 428, poing(0, 0, FAUVE, { cote: -1, ech: 0.98 }), 9),
      eclat: etoile(300, 128, 10, "#FFFFFF") + (elite ? poussiere(10, 4, (h) => [390 + 100 * h(), 90 + 200 * h(), 1.4], PAL.or, 1) : ""),
      // un pansement sur l'oreille déchirée, un autre sur le museau
      blessure: place(-62, -68, forme(ruban([[-46, -62], [-66, -40], [-62, -14]], [8, 14, 7]) + ruban([[-48, -66], [-78, -56], [-90, -32]], [8, 14, 7]), "#E4DCEC") + volume(ruban([[-55, -74], [-2, -58], [43, -72]], [26, 29, 26]), ["#8E82BE", "#C3B8DC", "#F1EAF2", "#FFFFFF", "#FFFFFF"], { rond: 6, contre: 2, dedans: forme(ruban([[-52, -70], [0, -56], [44, -76]], [2, 3, 2]), "#8E82BE", 0.5, 1) }), -36, 1.2) + `<g transform="translate(0 62)">${bandage({ pansement: [-10, -28] }).replace(/^.*?(?=<g transform="translate\(-10)/, "")}</g>`,
    },
    { wounded, elite },
  );
}
