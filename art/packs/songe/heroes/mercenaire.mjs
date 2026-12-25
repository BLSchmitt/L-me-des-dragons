// Aldric, mercenaire : la cinquantaine, trois drapeaux servis, plus aucun à croire. Las, solide, honnête.
// Ce qu'on voit de loin : la grande lame d'acier qui barre l'image derrière sa tête grise, et trois rubans de couleur.
import {
  CIELS, MAT, PAL, accroc, barbe, chevelure, constellation, cou, ellipse, etoile, fil, forme, gelule, lame, lueur, nuage, orbite, place, pli,
  poing, portrait, poussiere, rivets, rouet, ruban, trace, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauMate;
const GRIS = ["#45436C", "#6B6B94", "#9FA2C0", "#DCDEEC", "#FFF6E6"];
const GAMBISON = ["#3A2F5E", "#5E4E78", "#8E7C96", "#C4B4BC", "#FFE9CC"];
const USE = ["#39427E", "#5F6DA4", "#98A8CC", "#DDE6F6", "#FFFFFF"];

const MASSE = trace([[62, -34], [70, -62], [54, -100], [8, -118], [-44, -112], [-80, -78], [-90, -30], [-84, 10], [-70, 20], [-60, -8], [0, -36]]);
const MECHES = [
  [[60, -48], [72, -62], [70, -84], [56, -104]],
  [[50, -72], [62, -92], [42, -118], [12, -124]],
  [[26, -84], [28, -110], [-2, -130], [-38, -122]],
  [[-6, -82], [-12, -112], [-46, -122], [-80, -98]],
  [[-32, -68], [-46, -92], [-78, -92], [-98, -58]],
  [[-52, -46], [-68, -58], [-88, -44], [-94, -6]],
  [[-60, -28], [-72, -28], [-84, -6], [-78, 26]],
];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 0.85,
    machoire: 1.13,
    menton: 3,
    touches: 1,
    morpho: { lacet: -2.5, hoche: 1.5, front: 1.02 },
    yeux: { iris: "#7FA3C8", w: 17.5, h: 8.8, ouvert: wounded ? [0.28, 0.72] : [0.72, 0.8], regard: [4, 1.2], cils: 0, plisse: [0.25, 0.3], tombe: 2.6, cerne: 1 },
    sourcils: { couleur: "#6A6684", epais: 9.5, leve: wounded ? [-3, 0] : [-2, 1.5], fronce: wounded ? [2.4, 1] : [-0.6, -1.6], arque: 0, poils: 1, ride: 0.6 },
    nez: { large: 1.14, long: 2, devie: 3.4, rouge: 0.4 },
    bouche: wounded ? { sourire: -0.6, coins: [-2, 0], levre: 0.2 } : { sourire: -0.1, coins: [-1.4, 3], levre: 0.22 },
    rire: [0.6, 0.9],
    joues: 0.35,
  });
  // la vieille cicatrice coupe le sourcil et s'arrête sur la pommette
  const balafre = [[-39, -40], [-33, -26], [-35, -12]];
  const suite = [[-37, 17], [-34, 28], [-38, 40]];
  const cicatrice = [balafre, suite].map((p) => forme(ruban(p.map(([x, y]) => [x - 1.4, y]), [0, 5, 0]), PEAU[0], 0.55, 0.8) + forme(ruban(p, [0, 3.6, 0]), "#FFD9C0", 0.95, 0.3)).join("");
  return volume(MASSE, GRIS, { rond: 12, contre: 3 }) + v.peau + barbe(["#4C4668", "#6E688A", "#9C98B0", "#D4D0DA", "#FFF0DC"], { long: 3, dense: 0.6, D: v.D, moustache: 0.55, graine: 9, depuis: 22 }) + v.traits + cicatrice;
}

/** Un drapeau servi : un ruban noué, qui flotte vers la gauche. */
const drapeau = (pts, [a, b]) =>
  volume(ruban(pts, [13, 19, 21, 22, 20]), a, { rond: 4, contre: 1.8, dedans: forme(ruban(pts.map(([x, y]) => [x + 1, y + 5]), [4, 6, 7, 7, 6]), b, 0.95) });

/** Le grand espadon, garde en (0,0), pointe en haut. */
const espadon = (elite) =>
  lueur(0, -300, 130, "#FFFFFF", elite ? 0.45 : 0.25, 1.2) +
  volume(trace([[-29, -74, 1], [-60, -96, 1], [-29, -112, 1]]), USE, { rond: 4 }) + volume(trace([[29, -74, 1], [60, -96, 1], [29, -112, 1]]), USE, { rond: 4 }) +
  lame(438, 62, { gouttiere: 0.62, ebreche: [0.5, 0.68], mat: elite ? MAT.acier : USE }) +
  (elite ? fil("M0 -40V-330", "#FFE08E", 5) + fil("M0 -40V-330", "#FFFBE0", 1.6) : "");

export function mercenaire({ wounded = false, elite = false } = {}) {
  const A = elite ? MAT.acier : USE;
  const bord = elite ? MAT.laiton : A;
  const lamette = (y, x0, x1, h) => volume(trace([[x0 + 6, y - h * 0.4, 1], [x1 - 4, y - h * 0.6, 1], [x1, y + h * 0.3], [(x0 + x1) / 2, y + h * 0.66], [x0, y + h * 0.42]]), A, { rond: 8, contre: 0 }) + forme(ruban([[x0, y + h * 0.42], [(x0 + x1) / 2, y + h * 0.64], [x1, y + h * 0.3]], [3, 4.4, 3]), bord[3], 0.95, 0.4);
  const [ex, ey] = [404, 338];
  return portrait(
    {
      ciel: CIELS.acier,
      graine: 31,
      centre: [262, 218],
      angle: 5,
      ech: 1.02,
      decor: orbite(256, 262, 240, 78, 12, [[24, 13, 10], [196, -7]], { couleur: "#FFE0A8" }) + constellation([[424, 60, 1], [464, 104, 0.8], [440, 150, 0.9]], [[0, 1], [1, 2]], "#FFF2D0") + nuage(256, 452, 620, 90, { graine: 11, o: 0.45, s: 9 }),
      cape: place(ex, ey, espadon(elite), -58),
      corps:
        volume(trace([[206, 330], [150, 352], [84, 380], [48, 446], [40, 540], [480, 540], [466, 440], [430, 382], [362, 350], [310, 330]]), GAMBISON, {
          rond: 24,
          contre: 5,
          dedans: [[[176, 376], [178, 440], [168, 540]], [[352, 372], [362, 440], [356, 540]], [[222, 400], [224, 470], [218, 540]], [[306, 400], [310, 470], [308, 540]]].map((p) => pli(p, 13, GAMBISON)).join(""),
        }) + place(262, 218, cou(PEAU, { large: 46, bas: 130 }), 4),
      tenue:
        // baudrier, gorgerin cabossé et rapiécé, épaulière à lames, les trois rubans
        volume(ruban([[360, 372], [300, 450], [226, 560]], [26, 26, 26]), MAT.cuir, { rond: 5 }) + rouet(296, 456, 19, 10, { coeur: MAT.cuir[0] }) +
        volume(trace([[190, 316, 1], [222, 344], [266, 354], [312, 340], [338, 312, 1], [360, 346], [338, 396], [268, 428], [198, 400], [168, 350]]), A, {
          rond: 13,
          contre: 4,
          dedans: forme(ellipse(306, 384, 17, 11), A[0], 0.45, 4) + forme(ellipse(300, 379, 11, 6), A[3], 0.9, 2.4) + forme(ellipse(220, 372, 11, 8), A[0], 0.4, 3) + fil("M242 398L254 376L250 362", A[0], 1.8, 0.7),
        }) + forme(ruban([[190, 318], [222, 346], [266, 356], [312, 342], [338, 314]], [3, 8, 9, 8, 3]), bord[3], 0.95, 0.5) + rivets([[186, 356], [214, 392], [268, 412], [326, 388], [346, 350]], 4.2, elite ? MAT.laiton : MAT.cuivre) +
        lamette(486, 52, 176, 48) + lamette(452, 44, 184, 48) +
        volume(trace([[44, 440], [50, 396], [84, 362], [134, 348], [176, 360], [190, 388], [180, 414], [120, 432], [70, 446]]), A, { rond: 18, contre: 5, dedans: forme(ellipse(112, 402, 16, 9), A[0], 0.4, 4) }) + forme(ruban([[78, 388], [106, 364], [142, 358]], [0, 8, 0]), "#FFFFFF", 0.75, 2) +
        forme(ruban([[44, 442], [72, 447], [120, 433], [180, 415]], [4, 6, 6, 4]), bord[3], 0.95, 0.5) +
        drapeau([[150, 384], [122, 398], [96, 432], [84, 474], [52, 504]], [["#5A1550", "#A8264E", "#E8485E", "#FF9A90", "#FFE4BC"], "#FFF3E4"]) +
        drapeau([[158, 388], [140, 416], [132, 456], [110, 490], [104, 536]], [["#1F4468", "#2F7A62", "#5DB36A", "#B0E08C", "#FFF6BC"], "#FFD873"]) +
        drapeau([[166, 388], [164, 424], [172, 462], [158, 500], [162, 540]], [["#28307E", "#3C55B4", "#5E8CE4", "#A6CCFF", "#FFEBC2"], "#FFB45A"]) +
        rouet(156, 382, 16, 10, { mat: elite ? MAT.laiton : MAT.cuivre }) + (wounded ? accroc(330, 460, 13, "#D8C4C8", 4) + accroc(388, 436, 10, "#D8C4C8", 2) : ""),
      tete: tete({ wounded }),
      cheveux: chevelure(MECHES, GRIS, { n: 5, w: [7, 15], graine: 14, desordre: 4, touffe: 0.5, foyer: [40, -112, 150], fils: 0.25 }),
      arme:
        // poignée longue et pommeau, tenus d'une seule main
        place(
          ex,
          ey,
          volume(gelule(-56, -4, 56, -4, 17), elite ? MAT.laiton : A, { rond: 5, contre: 2.6 }) + volume(ellipse(-60, -4, 11) + ellipse(60, -4, 11), elite ? MAT.laiton : A, { rond: 4 }) +
            volume(gelule(0, 8, 0, 96, 18), MAT.cuir, { rond: 5, dedans: fil("M-10 22L10 14M-10 36L10 28M-10 76L10 68M-10 90L10 82", MAT.cuir[0], 2, 0.6) }) + volume(ellipse(0, 108, 17), MAT.laiton, { rond: 5 }),
          -58,
        ) +
        volume(ruban([[470, 590], [482, 500], [452, 398]], [104, 84, 54]), GAMBISON, { rond: 14, contre: 4, dedans: pli([[474, 560], [470, 500], [446, 440]], 13, GAMBISON) }) + volume(gelule(430, 432, 482, 412, 27), A, { rond: 7 }) +
        place(440, 361, poing(0, 0, MAT.cuirClair, { cote: -1, ech: 1.08 }), -56),
      eclat: etoile(96, 134, 13, "#FFFFFF") + (elite ? poussiere(9, 7, (h) => [40 + 150 * h(), 60 + 160 * h(), 1.3], PAL.or, 1) : ""),
    },
    { wounded, elite },
  );
}
