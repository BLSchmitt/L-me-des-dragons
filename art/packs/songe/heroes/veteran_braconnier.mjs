// Colin, braconnier : maigre, malin, un brin d'herbe aux dents. Il salue d'un doigt au chapeau, sa plume est cassée
// depuis la dernière bataille et il refuse d'en changer. Piège à mâchoires et collet à la ceinture.
import {
  CIELS, MAT, accroc, amas, bandage, barbe, chevelure, constellation, cou, decoupe, ellipse, etoile, fil, forme, gelule, lineaire, meche, orbite, place, pli, plume, poing,
  portrait, rivets, rouet, ruban, trace, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauHalee;
const PAILLE = ["#6A3C5C", "#A66E50", "#DDAA5E", "#FFDC8E", "#FFF4C4"];
const FEUTRE = ["#2F2C4E", "#544A52", "#847A54", "#C2B678", "#FFF0B4"];
const KAKI = ["#36335A", "#5F5C56", "#94905A", "#CDC684", "#FFF4BC"];
const ROUILLE = ["#5E2050", "#A83C48", "#DE6644", "#FFA670", "#FFE6AC"];
const PLUME = ["#5A4A80", "#9A86A8", "#F2E2D0", "#FFFFFF"];

const MASSE = trace([[62, -40], [74, -20], [76, 26], [66, 60], [58, 30], [0, 0], [-62, 30], [-70, 84], [-88, 96], [-98, 40], [-96, -20], [-84, -70], [0, -96], [60, -70]]);
const MECHES = [
  [[-62, -40], [-80, -4], [-72, 44], [-80, 100]],
  [[-74, -44], [-98, 0], [-84, 50], [-106, 98]],
  [[-84, -46], [-116, -4], [-98, 44], [-128, 78]],
];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 0.45,
    machoire: 0.86,
    menton: 10,
    touches: 1,
    morpho: { lacet: 2.5, pommettes: 0.95, front: 0.98 },
    yeux: { iris: "#8A8A3A", w: 17.5, h: 8.6, ouvert: wounded ? [0.26, 0.76] : [0.62, 0.86], regard: [-4.4, 0.4], cils: 0.1, plisse: [0.6, 0.45], tombe: -1.2, cerne: wounded ? 0.8 : 0.4 },
    sourcils: { couleur: "#8A5440", epais: 6.6, leve: wounded ? [-2, 1.5] : [-2.4, 5], fronce: wounded ? [2.4, 1] : [1.4, -0.6], arque: [0.1, 0.8], poils: 1 },
    nez: { large: 0.94, long: 7, bosse: 5, rouge: 0.6 },
    bouche: { sourire: wounded ? 0 : 0.3, coins: wounded ? [-1, 1.6] : [-1, 7.4], levre: 0.25, y: 5, large: 1.08 },
    rire: wounded ? [0, 0.4] : [0.2, 1],
    joues: 0.55,
  });
  // joues creuses, barbiche mal rasée, brin d'herbe
  return (
    volume(MASSE, PAILLE, { rond: 13, contre: 3 }) + v.peau +
    forme(ruban([[-44, 30], [-34, 52], [-20, 66]], [2, 15, 2]), PEAU[0], 0.4, 5) + forme(ruban([[54, 32], [48, 50], [40, 62]], [2, 9, 2]), PEAU[0], 0.32, 4) +
    decoupe(v.chemin, barbe(["#6A3C5C", "#94604E", "#C08E58", "#ECC684", "#FFF0C0"], { long: 3, dense: 0.42, D: v.D, moustache: 0.7, graine: 12, depuis: 34 })) +
    amas([[[4, 92], [2, 104], [10, 114], [6, 132], 15], [[14, 94], [16, 108], [12, 118], [18, 138], 15], [[24, 92], [28, 104], [20, 112], [26, 128], 13]].map((m) => meche(...m)).join(""), lineaire(30, 92, 0, 136, [PAILLE[2], [1, PAILLE[0]]]), 1, 0.4) + v.traits +
    (wounded ? "" : fil("M33 66Q58 70 84 52", "#5F9A4E", 4) + fil("M33 65Q58 69 84 51", "#BCE27E", 1.8) + forme(trace([[78, 56, 1], [94, 34], [116, 30, 1], [102, 50]]), "#8CC864") + forme(trace([[62, 66, 1], [82, 72], [98, 84, 1], [78, 82]]), "#79B858"))
  );
}

/** Le chapeau : calotte bosselée, large bord qui plonge à gauche et se relève à droite, plume cassée. */
function chapeau({ wounded }) {
  const calotte = trace([[-78, -52], [-84, -104], [-66, -148], [-32, -160], [-4, -144], [24, -160], [56, -142], [68, -98], [66, -54], [0, -46]]);
  const bord = trace([[-156, -14, 1], [-140, -52], [-92, -76], [-30, -72], [30, -78], [86, -100], [136, -116, 1], [130, -82], [96, -56], [52, -40], [-6, -32], [-62, -26], [-112, -10]]);
  return (
    forme(trace([[-90, -44], [70, -60], [66, -28], [40, -20], [-6, -14], [-50, -6], [-80, 8]]), PEAU[0], 0.55, 6) +
    volume(calotte, FEUTRE, { rond: 16, contre: 5, dedans: pli([[-8, -146], [-4, -116], [-10, -84]], 20, FEUTRE) + forme(ellipse(-52, -112, 12, 16), FEUTRE[0], 0.35, 5) }) +
    volume(ruban([[-82, -66], [-30, -60], [20, -62], [68, -76]], [20, 21, 21, 20]), ROUILLE, { rond: 5 }) +
    // la plume : droite jusqu'à la cassure, puis elle pend
    plume(44, -68, 86, 22, PLUME) + place(80, -146, plume(0, 0, 66, 128, PLUME) + fil("M-6 -4L5 5M-4 5L6 -5", PLUME[0], 2)) + rouet(44, -72, 13, 9) +
    volume(bord, FEUTRE, { rond: 12, contre: 5, dedans: forme(ruban([[-140, -30], [-80, -54], [-10, -56], [60, -70], [126, -98]], [2, 8, 10, 8, 2]), FEUTRE[3], 0.5, 4) }) + (wounded ? accroc(-104, -44, 13, "#EBDDA0", 5) : "")
  );
}

/** Piège à mâchoires, ouvert : deux arcs dentés, un ressort, une chaîne. */
const piege = () => {
  const dents = Array.from({ length: 9 }, (_, i) => {
    const t = Math.PI * (1.08 + i * 0.105);
    const p = (q, e = 0) => [Math.cos(t + e) * q, Math.sin(t + e) * q * 0.82, 1];
    return trace([p(50, -0.12), p(28), p(50, 0.12)]);
  }).join("");
  const arcs = trace([[-58, 6, 1], [-54, -24], [-26, -48], [0, -54], [26, -48], [54, -24], [58, 6, 1], [47, 6, 1], [43, -18], [22, -37], [0, -42], [-22, -37], [-43, -18], [-47, 6, 1]]);
  return forme(dents, MAT.acier[3]) + volume(arcs, ["#3F4490", "#5F6CA8", "#8FA0CC", "#D2DEF4", "#FFFFFF"], { rond: 4, contre: 2.6 }) + volume(gelule(-64, 10, 64, 10, 15), MAT.acier, { rond: 5 }) + volume(ellipse(0, 10, 17), MAT.laiton, { rond: 5 }) + rouet(0, 10, 12, 9, { mat: MAT.cuivre }) + rivets([[-52, 10], [52, 10]], 4);
};

export function veteran_braconnier({ wounded = false } = {}) {
  return portrait(
    {
      ciel: CIELS.maquis,
      graine: 111,
      centre: [240, 236],
      angle: 5,
      ech: 0.92,
      rayon: 186,
      decor: orbite(256, 270, 240, 80, 14, [[196, 13, 10], [150, -7]], { couleur: "#FFF6C0" }) + constellation([[62, 226, 0.9], [44, 180, 1.1], [76, 148, 0.8]], [[0, 1], [1, 2]], "#FFFFFF"),
      corps:
        volume(trace([[202, 344], [160, 358], [122, 388], [102, 450], [96, 540], [420, 540], [410, 450], [388, 388], [336, 356], [286, 342]]), KAKI, { rond: 20, contre: 5, dedans: [[[156, 392], [140, 450], [138, 540]], [[346, 388], [362, 450], [356, 540]]].map((p) => pli(p, 17, KAKI)).join("") }) + place(240, 236, cou(PEAU, { large: 28, bas: 120 }), 2),
      tenue:
        // veste à revers, foulard rouille, baudrier, collet et piège
        volume(trace([[210, 372, 1], [250, 420], [290, 370, 1], [298, 540, 1], [206, 540, 1]]), MAT.lin, { rond: 10 }) +
        volume(trace([[198, 352, 1], [172, 388], [180, 420, 1], [196, 424, 1], [224, 540, 1], [234, 440]]), KAKI, { rond: 6, contre: 3 }) + volume(trace([[298, 350, 1], [326, 386], [320, 418, 1], [304, 424, 1], [276, 540, 1], [266, 440]]), KAKI, { rond: 6, contre: 3 }) +
        volume(ruban([[180, 372], [240, 450], [320, 540]], [18, 18, 18]), MAT.cuir, { rond: 5 }) +
        volume(trace([[186, 350, 1], [214, 334], [250, 344], [282, 332], [304, 346, 1], [300, 374], [270, 398], [246, 402], [212, 392], [190, 374]]), ROUILLE, { rond: 10, contre: 4, dedans: pli([[194, 360], [240, 384], [298, 356]], 11, ROUILLE) + pli([[206, 346], [244, 362], [286, 346]], 8, ROUILLE) }) +
        volume(trace([[240, 392, 1], [222, 430], [226, 470, 1], [244, 452, 1], [258, 474, 1], [266, 430], [262, 390, 1]]), ROUILLE, { rond: 8, dedans: pli([[250, 398], [242, 430], [240, 462]], 8, ROUILLE) }) +
        // collet : une boucle de corde à nœud coulant
        fil(ellipse(354, 452, 34, 40), MAT.bois[0], 9, 0.5, 2) + fil(ellipse(354, 450, 34, 40), MAT.bois[2], 7) + `<path d="${ellipse(354, 450, 34, 40)}" fill="none" stroke="${MAT.bois[4]}" stroke-width="3" stroke-dasharray="4 7"/>` + volume(gelule(346, 408, 364, 414, 13), MAT.bois, { rond: 3 }) +
        place(158, 478, piege(), -10, 1.02) + (wounded ? accroc(376, 420, 12, "#F6EBC0", 4) : ""),
      tete: tete({ wounded }),
      cheveux: chevelure(MECHES, PAILLE, { n: 4, w: [9, 18], graine: 19, desordre: 6, touffe: 0.6, foyer: [-40, -40, 150], fils: 0.3 }) + amas([[[62, -40], [78, -14], [68, 20], [78, 56], 13], [[58, -40], [70, -10], [60, 14], [66, 36], 8]].map((m) => meche(...m)).join(""), PAILLE[2], 1, 0.4) + chapeau({ wounded }),
      arme:
        // le salut : deux doigts au bord du chapeau
        volume(trace([[340, 366], [392, 376], [446, 420], [494, 470], [470, 520], [420, 510], [366, 462], [330, 420]]), KAKI, { rond: 14, contre: 4, dedans: pli([[372, 420], [410, 460], [440, 500]], 16, KAKI) }) +
        volume(ruban([[446, 506], [470, 452], [450, 344], [410, 226]], [52, 80, 62, 40]), KAKI, { rond: 13, contre: 5, dedans: pli([[440, 470], [462, 440], [470, 400]], 15, KAKI) + pli([[436, 400], [440, 340], [418, 270]], 12, KAKI) }) + volume(gelule(396, 246, 434, 230, 22), MAT.cuir, { rond: 6 }) +
        place(394, 196, poing(0, 0, PEAU, { cote: -1, ech: 0.9 }), -30),
      eclat: etoile(150, 430, 10, "#FFFFFF"),
      blessure: place(0, 26, bandage({ pansement: [-30, 16] }), 0) ,
    },
    { wounded },
  );
}
