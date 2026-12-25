// Isaure, œil-de-faucon : trente ans et les cheveux déjà blancs, tressés en couronne. Son œil droit regarde à travers
// trois lentilles de laiton ; l'autre ne cligne jamais. Son arc a des poulies d'horloge.
import {
  CIELS, MAT, accroc, arc, bandage, cape, chevelure, cou, ellipse, etoile, fil, fleche, forme, orbite, place, pli, plume, poing,
  portrait, rivets, ronde, rouet, ruban, teinter, trace, tresse, visage, volume,
} from "../style.mjs";

const PEAU = teinter(MAT.peauMate, "#FFD9B8", 0.3);
const BLANC = ["#54709E", "#94AFD0", "#DDEAF4", "#FFFFFF", "#FFFFFF"];
const SARCELLE = ["#1C3F74", "#27788E", "#4FBDB4", "#ACF0DC", "#FFF6CF"];
const CUIR = ["#3A2A5C", "#654A66", "#967068", "#CFA486", "#FFE8C0"];

const MASSE = trace([[62, -26], [72, -62], [54, -102], [6, -118], [-46, -112], [-84, -78], [-94, -24], [-88, 24], [-70, 34], [-62, 0], [0, -30]]);
const MECHES = [
  [[60, -34], [74, -58], [72, -84], [52, -104]],
  [[46, -62], [58, -86], [40, -110], [10, -120]],
  [[24, -76], [26, -100], [0, -118], [-34, -116]],
  [[-4, -78], [-10, -102], [-40, -112], [-70, -90]],
  [[-32, -64], [-46, -84], [-74, -80], [-92, -44]],
  [[-54, -38], [-72, -46], [-90, -26], [-94, 10]],
  [[-62, -12], [-76, -12], [-88, 8], [-90, 34]],
];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 0.12,
    machoire: 0.94,
    menton: 0,
    touches: 1,
    morpho: { lacet: 1.5, hoche: 0, pommettes: 1.04 },
    yeux: { iris: "#2FB8B0", w: 19.5, h: 10, ouvert: wounded ? [0.8, 0.5] : [0.9, 0.82], regard: [5, 0], cils: 0.6, plisse: [0.1, 0.4], tombe: -1.8, cerne: wounded ? 0.6 : 0 },
    sourcils: { couleur: "#8EA4C4", epais: 6.4, leve: wounded ? [0, -2] : [1, -1.6], fronce: wounded ? [2, 3.2] : [1.6, 2.8], arque: [0.4, 0.5], poils: 0.9 },
    nez: { large: 0.94, long: 2, bosse: 2.4 },
    bouche: { sourire: wounded ? -0.4 : 0, coins: wounded ? [-1, 0.4] : [0.2, 2], levre: 0.6, couleur: "#C2616A", y: -1, large: 0.94 },
    joues: 0.45,
  });
  return volume(MASSE, BLANC, { rond: 14, contre: 3 }) + v.peau + v.traits;
}

/** La lunette : un cercle sur l'œil, deux lentilles de rechange relevées sur leurs bras. */
function lunette() {
  const verre = (c) => ronde(0.68, 0.25, 0.95, [["0", "#FFFFFF", 0.75], [0.35, c, 0.35], [1, c, 0.85]].map(([o, k, a]) => [Number(o), k, a]));
  const lentille = (x, y, r, c, o = 1) =>
    forme(ellipse(x, y, r * 0.84), verre(c), o) + `<circle cx="${x}" cy="${y}" r="${r * 0.92}" fill="none" stroke="${MAT.laiton[0]}" stroke-width="${r * 0.3}" opacity=".5"/>` + `<circle cx="${x}" cy="${y - 1}" r="${r * 0.92}" fill="none" stroke="${LAITON}" stroke-width="${r * 0.24}"/>` +
    forme(ruban([[x - r * 0.5, y + r * 0.05], [x - r * 0.2, y - r * 0.5], [x + r * 0.35, y - r * 0.55]], [0, r * 0.15, 0]), "#FFFFFF", 0.9, 0.3);
  return (
    volume(ruban([[-92, -26], [-60, -16], [-46, -8]], [12, 11, 9]), CUIR, { rond: 3 }) + volume(ruban([[0, -12], [30, -40], [64, -48]], [8, 9, 9]), CUIR, { rond: 3 }) +
    fil("M-44 -16L-66 -52M-22 -26L-16 -62", MAT.laiton[1], 6) + fil("M-44 -17L-66 -53M-21 -27L-15 -63", MAT.laiton[3], 2.4) +
    lentille(-70, -58, 19, "#FFA24A") + lentille(-15, -68, 16, "#FF7FA6") + lentille(-23, 2, 29, "#5FE8DC") + rouet(-48, -20, 9, 8, { mat: MAT.cuivre }) + rivets([[-23, 31], [6, 2]], 2.6)
  );
}
const LAITON = ronde(0.7, 0.2, 1, [MAT.laiton[4], [0.35, MAT.laiton[3]], [0.7, MAT.laiton[2]], [1, MAT.laiton[1]]]);

export function veteran_oeil_de_faucon({ wounded = false } = {}) {
  const S = SARCELLE;
  return portrait(
    {
      ciel: CIELS.faucon,
      graine: 101,
      centre: [250, 216],
      angle: 1,
      decor: orbite(256, 262, 240, 80, 14, [[196, 13, 10], [150, -7]], { couleur: "#FFF0B8" }),
      cape:
        cape(trace([[230, 334], [150, 344], [84, 376], [24, 372], [-30, 430], [-10, 540], [250, 540]]), S, { plis: [[[[140, 356], [86, 404], [40, 480]], 22]], fuite: [130, 420, 16, 396], vapeur: "#D8FFF4", grains: [10, 6, (h) => [130 * h() - 4, 350 + 170 * h(), 1.2], "#F0FFF8", 1] }) +
        // le carquois dépasse de l'épaule, trois pennes dehors
        [[98, 322, -27], [122, 322, -18], [142, 314, -9]].map(([x, y, a], i) => place(x, y, `<g transform="scale(1 -1)">${fleche(150 - i * 8, { w: 7, penne: i % 2 ? ["#C2553F", "#FFB46A"] : ["#2F7E9C", "#F4FFFA"] })}</g>`, a)).join("") +
        volume(ruban([[108, 296], [136, 366], [168, 460]], [70, 66, 58]), CUIR, { rond: 14, contre: 4 }) + volume(ruban([[74, 306], [108, 300], [142, 284]], [13, 15, 13]), MAT.laiton, { rond: 4 }),
      corps: volume(trace([[206, 334], [150, 356], [104, 388], [80, 450], [74, 540], [436, 540], [424, 450], [398, 386], [342, 354], [300, 334]]), S, { rond: 22, contre: 5, dedans: [[[140, 392], [120, 450], [116, 540]], [[366, 384], [384, 450], [378, 540]]].map((p) => pli(p, 18, S)).join("") }) + place(250, 216, cou(PEAU, { large: 34, bas: 136 }), 2),
      tenue:
        // plastron de cuir, col de plumes de faucon
        volume(trace([[176, 386, 1], [250, 404], [326, 384, 1], [346, 450], [340, 540, 1], [162, 540, 1], [158, 452]]), CUIR, { rond: 15, contre: 4, dedans: fil("M250 408V540", CUIR[0], 2, 0.5) }) + rivets([[250, 446], [250, 482]], 5) +
        volume(ruban([[322, 372], [262, 440], [180, 540]], [18, 18, 18]), MAT.cuir, { rond: 5 }) +
        [[188, 374, 194], [218, 394, 185], [250, 402, 178], [282, 396, 171], [312, 374, 160]].map(([x, y, a], i) => plume(x, y - 26, 70, a, i % 2 ? ["#5A4A6E", "#A08478", "#F2DCC0", "#FFFFFF"] : ["#46406A", "#7E6E80", "#D8BCA8", "#FFF6E4"])).join("") +
        volume(ruban([[196, 346], [250, 376], [306, 342]], [15, 17, 15]), S, { rond: 5, contre: 3 }) + rouet(250, 376, 15, 10) + (wounded ? accroc(112, 456, 14, "#D8FFF0", 3) : ""),
      tete: tete({ wounded }),
      cheveux:
        chevelure(MECHES, BLANC, { n: 4, w: [9, 20], graine: 43, desordre: 3, touffe: 0.35, foyer: [44, -112, 170], fils: 0.2 }) +
        tresse([[68, -40], [58, -84], [22, -112], [-28, -116], [-72, -90], [-94, -42]], 32, BLANC, { perles: [] }) +
        tresse([[-94, -30], [-106, 40], [-92, 104], [-106, 168], [-96, 226]], 34, BLANC, { perles: [0.06, 0.9] }) + lunette(),
      arme:
        place(420, 300, arc(400, { w: 17, mat: ["#54709E", "#8FA8CC", "#D4E2F0", "#FFFFFF", "#FFFFFF"], poignee: MAT.cuir }) + rouet(-42, -186, 17, 10) + rouet(-42, 186, 17, 10), 6) +
        volume(ruban([[490, 590], [470, 480], [430, 366]], [80, 64, 42]), S, { rond: 12, contre: 4 }) + volume(ruban([[458, 452], [444, 410], [434, 374]], [56, 50, 44]), CUIR, { rond: 9, contre: 3 }) + rivets([[444, 440], [436, 400]], 4) +
        place(420, 314, poing(0, 0, PEAU, { cote: -1, ech: 0.98 }), 5),
      eclat: etoile(222, 208, 9, "#FFFFFF") + etoile(398, 112, 11, "#FFFFFF"),
      blessure: bandage({ pansement: [44, 34] }),
    },
    { wounded },
  );
}
