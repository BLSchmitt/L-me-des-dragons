// Ysaline, éclaireuse : vingt ans, elle a vu la poussière avant tout le monde. Capuche verte à longue pointe,
// une plume claire, l'arc debout dans la main, la longue-vue en travers du buste. Attentive : elle ne sourit pas.
import {
  CIELS, MAT, accroc, amas, arc, cape, capuche, chevelure, constellation, cou, etoile, fil, forme, gelule, lueur, orbite,
  place, pli, plume, poing, portrait, poussiere, rivets, rouet, ruban, trace, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauBrune;
const NOIR = ["#17143C", "#2A2350", "#46376A", "#8A6E9C", "#FFD9A6"];
const VERT = ["#1B3C62", "#2B7062", "#5DB25A", "#ACE07A", "#FFF8BE"];
const TUNIQUE = ["#43305E", "#74506A", "#A87E6C", "#DDB48C", "#FFEBC0"];
const PLUME = ["#C2553F", "#FFB46A", "#FFF3D6", "#FFFFFF"];

/** Cheveux courts et ondulés qui s'échappent de la capuche. */
const BOUCLES = [
  [[16, -118], [60, -112], [78, -66], [62, -14]],
  [[14, -118], [44, -98], [64, -66], [42, -42]],
  [[8, -118], [22, -94], [34, -68], [8, -50]],
  [[0, -118], [-14, -96], [6, -70], [-20, -46]],
  [[-10, -116], [-42, -98], [-26, -62], [-52, -34]],
  [[-20, -112], [-66, -88], [-46, -40], [-72, 6]],
  [[-26, -108], [-88, -74], [-58, -8], [-74, 48]],
];

function tete({ wounded, bord }) {
  const v = visage({
    peau: PEAU,
    machoire: 0.93,
    menton: -5,
    touches: 1,
    morpho: { lacet: 4.5, hoche: -2.5, pommettes: 1.05 },
    yeux: { iris: "#86B84A", w: 20.5, h: 11.6, ouvert: wounded ? [0.32, 0.92] : [0.96, 1], regard: [6.4, -1.4], cils: 0.7, plisse: [0.1, 0.22], tombe: -1.4, cerne: wounded ? 0.7 : 0 },
    sourcils: { couleur: "#241B40", epais: 7.6, leve: wounded ? [-1, 2] : [0, 2.4], fronce: wounded ? [3.4, 2] : [2.4, 1.6], arque: [0.3, 0.7], poils: 1, ride: 0.35 },
    nez: { large: 0.98, long: -3, bosse: -1 },
    bouche: { sourire: wounded ? -0.5 : -0.25, coins: wounded ? [-1.4, 0.6] : [-0.8, 0.8], levre: 0.7, couleur: "#B2585E", y: -3, large: 0.95 },
    joues: 0.6,
    // deux traits de terre verte : elle se fond dans les bois
    maquillage: forme(ruban([[-52, 22], [-38, 27], [-20, 25]], [2, 5.4, 1.6]) + ruban([[34, 25], [46, 26], [57, 19]], [1.6, 5, 2]), "#A9DC6E", 0.85, 0.6),
  });
  return bord.fond + amas(trace([[-70, -90], [0, -116], [72, -84], [78, -10], [66, 30], [-60, 80], [-82, 40], [-84, -30]]), NOIR[0], 1, 2) + v.peau + v.traits;
}

function cheveux({ bord, elite, wounded }) {
  return (
    chevelure(BOUCLES, NOIR, { n: 4, w: [8, 20], graine: 23, desordre: 6, touffe: 0.75, foyer: [48, -96, 150], fils: 0.3 }) +
    bord.bord +
    // la plume, piquée dans l'ourlet
    (wounded ? "" : plume(-98, -30, 92, -92, ["#3F7A5E", "#9ADB7C", "#F4FFD0", "#FFFFFF"])) + plume(-104, -30, 124, -68, PLUME) + rouet(-104, -30, elite ? 15 : 12, 9) +
    (elite ? volume(trace([[-2, -116, 1], [8, -136], [22, -116, 1], [9, -98, 1]]), MAT.laiton, { rond: 3 }) + lueur(9, -116, 20, "#E8FF9A", 0.9) : "")
  );
}

/** La longue-vue : trois tubes de laiton qui coulissent. Oculaire en (0,0), l'objectif part vers la droite. */
const longueVue = () =>
  volume(gelule(0, 0, 44, 0, 21), MAT.laiton, { rond: 6 }) + volume(gelule(40, 0, 88, 0, 28), MAT.cuir, { rond: 7 }) + volume(gelule(84, 0, 128, 0, 34), MAT.laiton, { rond: 9, contre: 3 }) +
  volume(ruban([[134, -20], [134, 20]], [11, 11]), MAT.cuivre, { rond: 3 }) + volume(ruban([[60, -15], [60, 15]], [8, 8]), MAT.laiton, { rond: 2 }) + rivets([[100, -9], [100, 9], [114, 0]], 2.6, MAT.cuivre);

export function eclaireuse({ wounded = false, elite = false } = {}) {
  const V = elite ? ["#1B3C62", "#23806A", "#56C45E", "#B8F07E", "#FFFFE0"] : VERT;
  const bord = capuche(V, { pointe: [-186, -108], molle: true, ouvert: 1.02, doublure: "#234A56", bas: 128, galon: elite ? MAT.laiton : undefined });
  return portrait(
    {
      ciel: CIELS.feuillage,
      graine: 41,
      centre: [250, 218],
      angle: 2,
      ech: 0.98,
      decor: orbite(256, 262, 240, 80, -18, [[196, 13, 10], [322, -8]], { couleur: "#FFF0A0" }) + constellation([[70, 86, 1], [112, 60, 0.8], [96, 128, 0.9]], [[0, 1], [0, 2]], "#FFFBC8"),
      cape: cape(trace([[230, 330], [150, 340], [84, 372], [20, 372], [-30, 430], [-10, 540], [250, 540]]), V, {
        plis: [[[[150, 350], [90, 400], [40, 480]], 22], [[[110, 356], [50, 390], [0, 440]], 16]],
        fuite: [130, 420, 16, 396], vapeur: "#F2FFC8", grains: [55, 6, (h) => [130 * h() - 4, 350 + 170 * h(), 1.2], "#F8FFD0", 1],
      }),
      corps: volume(trace([[206, 330], [160, 356], [130, 540], [390, 540], [372, 372], [310, 332]]), TUNIQUE, { rond: 18, dedans: pli([[270, 380], [276, 440], [268, 540]], 13, TUNIQUE) + pli([[318, 390], [324, 440], [316, 540]], 13, TUNIQUE) }) + place(250, 218, cou(PEAU, { large: 32, bas: 134 }), 2),
      tenue:
        volume(trace([[206, 344, 1], [254, 396, 1], [304, 342, 1], [318, 352], [262, 422, 1], [194, 356]]), V, { rond: 5 }) +
        // pans de la cape, baudrier, longue-vue
        volume(trace([[196, 340], [146, 360], [96, 398], [64, 466], [54, 540], [204, 540], [192, 470], [202, 400]]), V, { rond: 20, dedans: [[[176, 366], [134, 440], [122, 540]], [[146, 376], [96, 440], [84, 540]]].map((p) => pli(p, 19, V)).join("") + (wounded ? accroc(120, 454, 14, "#E8F6C0", 3) : "") }) +
        volume(trace([[310, 338], [366, 358], [412, 392], [440, 456], [450, 540], [330, 540], [336, 470], [322, 396]]), V, { rond: 18, contre: 5, dedans: pli([[352, 376], [386, 440], [392, 540]], 19, V) }) +
        volume(ruban([[212, 366], [262, 440], [330, 540]], [20, 20, 20]), MAT.cuir, { rond: 5 }) + place(156, 494, longueVue(), -27) +
        rouet(204, 356, 14, 9, { mat: MAT.cuivre }) + (elite ? fil("M74 462Q104 402 154 370M432 452Q408 398 364 370", "#FFE08E", 4) : ""),
      tete: tete({ wounded, bord }),
      cheveux: cheveux({ bord, elite, wounded }),
      arme:
        place(418, 318, (elite ? lueur(10, 0, 200, "#F4FF9E", 0.5, 1.2) : "") + arc(430, { w: 16, mat: elite ? MAT.laiton : MAT.bois }), 5) +
        volume(ruban([[496, 590], [470, 490], [428, 372]], [78, 62, 40]), TUNIQUE, { rond: 12, contre: 4 }) + volume(ruban([[462, 470], [446, 420], [432, 382]], [58, 50, 42]), MAT.cuir, { rond: 9, contre: 3, dedans: fil("M424 414L462 402M432 440L472 426", MAT.cuir[0], 2.4, 0.6) }) +
        place(420, 330, poing(0, 0, PEAU, { cote: -1, ech: 0.98 }), 4),
      eclat: etoile(392, 108, 11, "#FFFFFF") + (elite ? poussiere(10, 4, (h) => [380 + 90 * h(), 110 + 200 * h(), 1.3], "#FFFBC0", 1) : ""),
    },
    { wounded, elite },
  );
}
