// Le Prince : jeune, fin, trop élégant pour être honnête. Grand col rouge dressé, cheveux noirs tirés en arrière,
// un demi-sourire et des yeux qui reviennent vers nous. Au cou : une clef, un engrenage, une boussole.
import {
  CIELS, MAT, PAL, RAD, accroc, amas, cape, chevelure, constellation, cou, ellipse, etoile, fil, fiole, forme, gelule, lame, lineaire, lueur, meche, motif, orbite,
  place, pli, poing, portrait, poussiere, rivets, rouet, ruban, teinter, trace, visage, volume,
} from "../style.mjs";

const PEAU = teinter(MAT.peauClaire, "#FFF0EC", 0.2);
const NOIR = ["#15133C", "#232152", "#393874", "#7278BE", "#FFD2C4"];
const ROUGE = ["#5A1450", "#B2244E", "#EF485C", "#FF8D84", "#FFE6C0"];
const DOUBLURE = ["#3E0F48", "#741A4A", "#A82C52", "#DE5A64", "#FFC9A8"];
const VELOURS = ["#1E1848", "#332B68", "#4E4790", "#8C88CE", "#FFDCCB"];

const MASSE = trace([[60, -30], [72, -64], [54, -106], [4, -130], [-56, -124], [-100, -86], [-112, -26], [-104, 24], [-92, 48], [-70, 34], [-62, 10], [0, -30]]);
/** Le front reste net : une calotte lisse sous les mèches tirées. */
const CALOTTE = trace([[62, -34], [52, -62], [32, -74], [8, -75], [-14, -68], [-34, -52], [-50, -32], [-60, -14], [-72, -30], [-64, -86], [0, -116], [64, -88]]);
const MECHES = [
  [[60, -34], [78, -60], [76, -90], [54, -112]],
  [[46, -66], [70, -104], [38, -136], [-20, -130]],
  [[26, -78], [38, -130], [-34, -154], [-92, -108]],
  [[4, -80], [0, -130], [-84, -140], [-126, -60]],
  [[-20, -72], [-36, -112], [-110, -98], [-124, 8]],
  [[-40, -56], [-64, -82], [-114, -50], [-104, 62]],
  [[-54, -36], [-80, -46], [-104, 6], [-134, 84]],
];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    machoire: 0.95,
    menton: 4,
    touches: 1,
    morpho: { lacet: 3, front: 0.98, pommettes: 0.97 },
    yeux: { iris: "#5A4A9A", w: 19, h: 9.4, ouvert: wounded ? [0.3, 0.85] : [0.8, 0.94], regard: wounded ? [2, 0.6] : [-4.4, 0.3], cils: 0.5, plisse: [0.3, 0.4], tombe: -1.8, cerne: wounded ? 0.8 : 0.12 },
    sourcils: { couleur: "#262250", epais: 6.6, leve: wounded ? [-2, 2] : [-1.5, 5], fronce: wounded ? [3, 2] : [2, 0], arque: [0.2, 0.9], poils: 0.8 },
    nez: { large: 0.9, long: 1, bosse: 1.6 },
    bouche: wounded ? { sourire: -0.2, coins: [-1, 2.4], levre: 0.55, couleur: "#D9708A" } : { sourire: 0.1, coins: [-0.6, 6.4], levre: 0.6, couleur: "#D9607A", decale: 1 },
    rire: wounded ? 0 : [0, 1],
    joues: 0.55,
    maquillage: forme(ellipse(45, 41, 1.9), "#5A2A50", 0.9),
  });
  return volume(MASSE, NOIR, { rond: 14, contre: 3 }) + v.peau + forme(meche([-54, -44], [-64, -24], [-64, 4], [-55, 26], 11), NOIR[1], 1, 0.6) + v.traits;
}

function cheveux({ elite }) {
  const foyer = [40, -118, 190];
  const boucle = [[[4, -100], [62, -104], [66, -62], [30, -26], 17], [[22, -100], [74, -96], [80, -54], [54, -18], 13], [[-8, -100], [34, -100], [40, -70], [8, -46], 8]];
  return (
    amas(CALOTTE, NOIR[1], 1, 1.2) +
    chevelure(MECHES, NOIR, { n: 5, w: [9, 22], graine: 12, desordre: 3, touffe: 0.35, foyer, fils: 0.22 }) +
    (elite ? volume(ruban([[-92, -44], [-62, -78], [-10, -98], [38, -94], [68, -66]], [6, 9, 11, 10, 7]), MAT.laiton, { rond: 3, contre: 2 }) + volume(trace([[-2, -98, 1], [10, -122, 1], [22, -98, 1], [10, -84, 1]]), ["#6A1450", "#C82A58", "#FF5A6E", "#FFB0A8", "#FFFFFF"], { rond: 4 }) : "") +
    // la mèche rebelle, la seule chose qu'il ne maîtrise pas
    amas(boucle.map((m) => meche(...m)).join(""), lineaire(60, -96, 20, -30, [NOIR[3], [0.4, NOIR[2]], [1, NOIR[0]]]), 1, 0.4) + forme(meche([10, -102], [66, -102], [69, -62], [33, -29], 3) + meche([28, -100], [78, -92], [83, -52], [57, -20], 2.6), NOIR[4], 0.7, 0.4)
  );
}

/** L'épée fine : garde en demi-engrenage, deux tuyaux de cuivre, deux fioles. Poing en (0,0). */
function epee(elite) {
  const dent = motif(volume(gelule(0, 7, 0, -7, 11), MAT.laiton, { rond: 2.4, contre: 1.4 }));
  const garde = Array.from({ length: 7 }, (_, i) => {
    const t = Math.PI * (1.04 + (i / 6) * 0.92);
    return dent(Math.cos(t) * 46, -30 + Math.sin(t) * 30, t / RAD + 90);
  }).join("");
  return [
    lueur(0, -210, 150, elite ? "#FFE9A0" : "#FFF0E4", elite ? 0.75 : 0.22, 1.5),
    place(0, -46, lame(330, 15, { gouttiere: 0.7 })),
    ...[-1, 1].map((s) => fil(`M${s * 20} -44C${s * 24} -86 ${s * 17} -96 ${s * 7} -122`, MAT.cuivre[1], 7) + fil(`M${s * 20.6} -45C${s * 24.6} -86 ${s * 17.6} -96 ${s * 7.6} -122`, MAT.cuivre[3], 2.6)),
    fiole(-28, -52, 44, "#FF6F8E", { angle: -16 }) + fiole(28, -52, 44, "#FFC24A", { angle: 16 }),
    garde + volume(trace([[-46, -28, 1], [-34, -48], [0, -58], [34, -48], [46, -28, 1], [30, -32], [0, -38], [-30, -32]]), MAT.laiton, { rond: 5, contre: 2.4 }),
    volume(gelule(0, 30, 0, 58, 12), MAT.cuir, { rond: 3 }) + rouet(0, 66, 15, 9),
  ].join("");
}

/** Clef, engrenage, boussole : les trois breloques du collier. */
const breloques = () =>
  fil(trace([[206, 352], [222, 398], [258, 420], [296, 398], [314, 348]], false), MAT.laiton[1], 4.2) + fil(trace([[206, 351], [222, 397], [258, 419], [296, 397], [314, 347]], false), MAT.laiton[4], 1.5) +
  place(224, 404, fil(ellipse(0, 9, 8), MAT.laiton[2], 5) + volume(gelule(0, 18, 0, 46, 5.5), MAT.laiton, { rond: 1.6 }) + fil("M1 36h9M1 44h11", MAT.laiton[2], 4.6), 10) +
  rouet(259, 442, 22, 11, { mat: MAT.cuivre }) +
  place(297, 420, volume(ellipse(0, 0, 18), MAT.laiton, { rond: 4 }) + forme(ellipse(0, 0, 12.5), "#FFF9EA") + forme("M0 -11L4 0H-4Z", "#E8405A") + forme("M0 11L4 0H-4Z", "#4A4C96"));

export function prince({ wounded = false, elite = false } = {}) {
  const R = elite ? teinter(ROUGE, "#FF3050", 0.22) : ROUGE;
  const plis = (l) => l.map((p) => [p, 20]);
  const aile = (pts, bord) => volume(trace(pts), R, { rond: 13, contre: 5 }) + volume(ruban(bord, [3, 8, 9, 5]), MAT.laiton, { rond: 2.6, contre: 1.6 });
  return portrait(
    {
      ciel: CIELS.guerre,
      graine: 21,
      centre: [254, 216],
      angle: -3,
      decor: orbite(256, 262, 240, 82, -12, [[202, 14, 10], [330, -8], [28, 11, 9]], { couleur: "#FFE2B0" }) + constellation([[78, 84, 1.1], [122, 52, 0.9]], [[0, 1]], "#FFE9C4"),
      cape:
        // l'intérieur du grand col, derrière la nuque, puis la cape qui s'envole
        cape(trace([[180, 350], [110, 352], [40, 380], [-30, 372], [-40, 470], [-10, 540], [250, 540]]), R, { plis: plis([[[150, 360], [80, 400], [20, 480]], [[110, 356], [40, 392], [-10, 430]]]), fuite: [128, 420, 14, 392], vapeur: "#FFE0D0", grains: [40, 6, (h) => [130 * h() - 4, 350 + 170 * h(), 1.2], "#FFF0D8", 1] }) +
        volume(trace([[80, 176, 1], [132, 252], [190, 292], [262, 300], [336, 288], [392, 246], [438, 178, 1], [434, 270], [396, 350], [320, 396], [190, 396], [116, 350], [82, 268]]), DOUBLURE, { rond: 24, contre: 0, dedans: forme(ellipse(256, 330, 120, 70), DOUBLURE[0], 0.8, 18) + pli([[104, 230], [150, 310], [190, 380]], 12, DOUBLURE) + pli([[416, 230], [368, 310], [330, 380]], 12, DOUBLURE) }),
      corps: volume(trace([[212, 334], [170, 366], [150, 540], [372, 540], [350, 366], [306, 334]]), VELOURS, { rond: 18 }) + place(254, 216, cou(PEAU, { large: 34, bas: 140 }), 0),
      tenue:
        // jabot blanc, pourpoint de velours, breloques
        volume(trace([[216, 336, 1], [258, 362], [304, 334, 1], [308, 356], [286, 384], [262, 398], [236, 386], [212, 360]]), MAT.lin, { rond: 7, dedans: pli([[250, 362], [246, 380], [256, 398]], 8, MAT.lin) + pli([[276, 360], [276, 376], [264, 396]], 8, MAT.lin) }) +
        fil("M259 400V540", VELOURS[3], 1.6, 0.8) + rivets([[259, 490]], 5) + breloques() +
        // les deux pans de la cape et les ailes du col
        volume(trace([[196, 356], [138, 372], [84, 408], [52, 470], [42, 540], [222, 540], [206, 470], [204, 400]]), R, { rond: 20, contre: 4, dedans: [[[176, 376], [130, 440], [116, 540]], [[140, 384], [90, 440], [74, 540]], [[198, 390], [176, 460], [180, 540]]].map((p) => pli(p, 19, R)).join("") + (wounded ? accroc(110, 456, 15, "#FFC8B0", 3) : "") }) +
        volume(trace([[318, 354], [380, 372], [432, 404], [462, 470], [470, 540], [306, 540], [314, 470], [312, 400]]), R, { rond: 20, contre: 5, dedans: [[[340, 378], [372, 440], [380, 540]], [[384, 386], [424, 440], [436, 540]]].map((p) => pli(p, 19, R)).join("") }) +
        aile([[80, 176, 1], [92, 262], [122, 322], [170, 368], [216, 392, 1], [224, 362], [190, 318], [140, 256]], [[82, 180], [138, 256], [188, 318], [224, 366]]) +
        aile([[438, 178, 1], [430, 262], [398, 322], [350, 366], [302, 392, 1], [296, 360], [330, 316], [382, 254]], [[436, 182], [384, 254], [332, 316], [297, 364]]) +
        rouet(218, 382, 15, 10, { coeur: ROUGE[2] }) + rouet(302, 382, 15, 10, { coeur: ROUGE[2] }) +
        (elite ? fil("M62 470Q96 408 150 384M452 462Q424 404 376 384", "#FFE08E", 4) + fil("M62 470Q96 408 150 384M452 462Q424 404 376 384", "#FFFBE0", 1.4) : ""),
      tete: tete({ wounded }),
      cheveux: cheveux({ elite }),
      arme:
        place(420, 442, epee(elite), 9) +
        volume(ruban([[508, 590], [470, 530], [434, 474]], [76, 60, 42]), VELOURS, { rond: 12, contre: 4 }) + volume(gelule(424, 506, 462, 468, 22), MAT.laiton, { rond: 5 }) +
        place(420, 448, poing(0, 0, MAT.lin, { cote: -1, ech: 0.98 }), 9),
      eclat: etoile(464, 108, 12, "#FFFFFF") + (elite ? poussiere(10, 4, (h) => [380 + 100 * h(), 90 + 240 * h(), 1.3], PAL.or, 1) : ""),
    },
    { wounded, elite },
  );
}
