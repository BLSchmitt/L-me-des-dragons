// Faustine, apprentie : dix-neuf ans, un chignon qui fume, des sourcils roussis, et toujours une excuse prête.
// Grosses lunettes d'atelier sur le front, tablier brûlé, bâton de noisetier qui crache des étincelles.
import {
  CIELS, MAT, PAL, accroc, amas, chevelure, constellation, cou, ellipse, etoile, fil, forme, gelule, lineaire, lueur, meche, motif, orbite,
  place, pli, poing, portrait, poussiere, rivets, ronde, rouet, ruban, teinter, trace, visage, volume,
} from "../style.mjs";

const PEAU = teinter(MAT.peauClaire, "#FFE0C8", 0.2);
const CHATAIN = ["#4A2450", "#7E4350", "#B8704E", "#EBAC72", "#FFE8B4"];
const ROSE = ["#5E2A86", "#A9479E", "#EE86C8", "#FFC0E0", "#FFF0DC"];

const MASSE = trace([[62, -20], [74, -60], [56, -104], [6, -124], [-50, -116], [-90, -78], [-98, -22], [-88, 34], [-70, 40], [-62, 0], [0, -30]]);
/** Tout remonte vers le chignon, en haut à gauche. */
const MECHES = [
  [[60, -28], [80, -64], [52, -112], [-6, -128]],
  [[44, -62], [56, -98], [20, -126], [-26, -132]],
  [[20, -76], [18, -108], [-10, -126], [-40, -130]],
  [[-8, -76], [-18, -104], [-34, -120], [-48, -126]],
  [[-34, -60], [-52, -84], [-58, -104], [-54, -124]],
  [[-54, -34], [-84, -54], [-84, -94], [-58, -122]],
  [[-62, -4], [-102, -26], [-104, -84], [-62, -118]],
];
const FOLLES = [
  [[-60, -10], [-76, 10], [-66, 40], [-84, 66], 12], [[-58, 0], [-62, 22], [-54, 44], [-62, 74], 8], [[62, -24], [78, -4], [68, 28], [80, 48], 9],
  [[-64, -110], [-104, -116], [-126, -100], [-140, -112], 9], [[-70, -96], [-110, -90], [-122, -70], [-142, -72], 7],
];

function tete({ wounded }) {
  const rousseurs = [[-40, 20, 1.7], [-32, 26, 2], [-25, 19, 1.5], [-20, 28, 1.7], [-36, 33, 1.5], [-12, 22, 1.4], [-28, 35, 1.3], [38, 22, 1.7], [45, 27, 1.8], [51, 20, 1.4], [42, 33, 1.3], [12, 19, 1.4], [20, 22, 1.5], [-6, 29, 1.3]];
  const v = visage({
    peau: PEAU,
    machoire: 0.95,
    menton: -7,
    touches: 1,
    morpho: { lacet: 0.5, hoche: 1.5, front: 1.03, pommettes: 1.06 },
    yeux: { iris: "#5E9FE0", w: 21.5, h: 13.6, ouvert: wounded ? [0.36, 0.95] : [1, 1], regard: wounded ? [3, 0] : [-4.6, -1.6], cils: 0.65, plisse: [0.2, 0.26], tombe: 0.6, cerne: wounded ? 0.7 : 0.12 },
    // sourcils roussis : clairs, en bataille, levés au milieu — « ce n'est pas moi »
    sourcils: { couleur: "#B0683E", epais: 5.4, leve: wounded ? [-2, 1] : [-0.5, 4], fronce: wounded ? [1.4, 0.6] : [-2.4, -2.2], arque: [0, 0.2], poils: 1 },
    nez: { large: 0.88, long: -8, bosse: -3, rouge: 0.7 },
    // un grand sourire contrit, dents serrées
    bouche: wounded ? { sourire: -0.1, coins: [-1, 2], levre: 0.5, couleur: "#D9687C", y: -6 } : { sourire: 1, coins: [2.4, 4], levre: 0.4, couleur: "#D9687C", y: -6, ouverte: 0.36, dents: 1, large: 1.14 },
    rire: wounded ? 0.3 : [0.8, 1],
    joues: 1,
    maquillage: forme(rousseurs.map(([x, y, r]) => ellipse(x, y, r)).join(""), "#C46A4E", 0.75, 0.3) + forme(ruban([[-50, 40], [-38, 48], [-22, 49]], [2, 11, 1]) + ruban([[30, -50], [42, -44], [54, -46]], [1, 8, 2]), "#4A3560", 0.5, 2.6),
  });
  return volume(MASSE, CHATAIN, { rond: 14, contre: 3 }) + v.peau + v.traits;
}

function lunettes() {
  const verre = (x, y, rx, ry) =>
    volume(ellipse(x, y, rx, ry), MAT.cuivre, { rond: 6, contre: 2.6 }) + volume(ellipse(x, y, rx * 0.84, ry * 0.84), MAT.laiton, { rond: 3, contre: 1.4 }) + forme(ellipse(x, y, rx * 0.68, ry * 0.68), VERRE) +
    forme(ruban([[x - rx * 0.42, y + ry * 0.06], [x - rx * 0.12, y - ry * 0.42], [x + rx * 0.32, y - ry * 0.46]], [0, 5.5, 0]), "#FFFFFF", 0.95, 0.4) + forme(ellipse(x + rx * 0.24, y + ry * 0.3, 3), "#FFFFFF", 0.7, 0.6);
  return volume(ruban([[-94, -34], [-76, -54], [-46, -70], [6, -78], [50, -74], [68, -54]], [8, 14, 16, 16, 16, 12]), MAT.cuir, { rond: 4 }) + verre(-24, -72, 33, 27) + verre(39, -75, 26, 25) + volume(gelule(6, -76, 14, -76, 10), MAT.laiton, { rond: 2 });
}
const VERRE = ronde(0.7, 0.25, 0.9, ["#FFF4FF", [0.4, "#FFA6E0"], [1, "#7A3FC4"]]);

function cheveux({ elite, wounded }) {
  const foyer = [36, -128, 170];
  // le chignon : trois anneaux de mèches roulées, traversé d'un tournevis de laiton
  const boule = trace([[-96, -150], [-78, -184], [-42, -196], [-10, -178], [-2, -146], [-22, -118], [-58, -110], [-88, -122]]);
  const roule = [[[-88, -140], [-64, -180], [-20, -176], [-10, -140]], [[-84, -126], [-70, -160], [-30, -160], [-22, -128]], [[-70, -118], [-62, -144], [-38, -146], [-34, -122]]];
  return (
    place(-50, -150, volume(gelule(-58, 16, 58, -20, 7), MAT.acier, { rond: 2, contre: 1.6 }) + volume(gelule(48, -17, 76, -26, 15), elite ? MAT.laiton : MAT.bois, { rond: 4 })) +
    volume(boule, CHATAIN, { rond: 14, contre: 4, dedans: roule.map((r, i) => forme(ruban(r, [3, 15, 15, 3]), CHATAIN[[1, 2, 2][i]], 0.9, 1) + forme(ruban(r.map(([x, y]) => [x + 3, y - 3]), [0, 4, 4, 0]), CHATAIN[3], 0.8, 0.8)).join("") }) +
    chevelure(MECHES, CHATAIN, { n: 4, w: [9, 22], graine: 33, desordre: 4, touffe: 0.35, foyer, fils: 0.3 }) +
    volume(ruban([[-84, -122], [-52, -112], [-18, -122]], [8, 11, 8]), ROSE, { rond: 3 }) +
    (wounded ? "" : lunettes()) +
    amas(FOLLES.map((m) => meche(...m)).join(""), lineaire(70, -100, -110, 40, [CHATAIN[3], [0.45, CHATAIN[2]], [1, CHATAIN[1]]]), 1, 0.4)
  );
}

/** Bâton de noisetier : une branche tordue, deux rameaux, un cœur de rouage qui crache des étincelles. Poing en (0,0). */
function baton(elite) {
  const trait = motif(`<path d="M0 0L2.4 -26L0 -34L-2.4 -26Z" fill="#FFF6C0"/>`);
  const gerbe = Array.from({ length: 12 }, (_, i) => trait(Math.cos(i * 0.5236) * 20, -262 + Math.sin(i * 0.5236) * 20, i * 30 + 90, i % 2 ? 1.15 : 0.7)).join("");
  return [
    volume(ruban([[-6, 110], [2, 40], [-4, -30], [6, -100], [-2, -170], [6, -224]], [15, 15, 14, 14, 13, 12]), MAT.bois, { rond: 4, contre: 2.4 }),
    volume(ruban([[2, -196], [-20, -222], [-30, -254], [-14, -282]], [10, 9, 7, 2]), MAT.bois, { rond: 3 }) + volume(ruban([[2, -200], [26, -224], [32, -256], [18, -284]], [10, 9, 7, 2]), MAT.bois, { rond: 3 }),
    volume(trace([[2, -120, 1], [14, -142], [36, -148, 1], [28, -124]]), MAT.vert, { rond: 3 }) + volume(trace([[-4, -40, 1], [-22, -50], [-36, -44, 1], [-22, -32]]), MAT.vert, { rond: 3 }),
    lueur(0, -262, elite ? 130 : 92, "#FF9AE0", 0.9) + lueur(0, -262, 60, "#FFE27A", 1) + gerbe + rouet(0, -262, 17, 9, { coeur: "#FFFFFF" }) + lueur(0, -262, 20, "#FFFFFF", 1),
  ].join("");
}

export function apprentie({ wounded = false, elite = false } = {}) {
  const LIN = elite ? teinter(MAT.lin, "#FFD0F0", 0.3) : MAT.lin;
  return portrait(
    {
      ciel: CIELS.etincelle,
      graine: 61,
      centre: [246, 228],
      angle: -6,
      ech: 0.95,
      rayon: 176,
      decor: orbite(256, 262, 240, 82, 14, [[196, 14, 10], [150, -7]], { couleur: "#FFE6B0" }) + constellation([[70, 196, 0.9], [52, 150, 1.1]], [[0, 1]], "#FFF0D0"),
      corps:
        volume(trace([[206, 338], [160, 356], [112, 386], [82, 450], [74, 540], [436, 540], [422, 446], [394, 386], [340, 354], [296, 338]]), LIN, { rond: 22, contre: 5, dedans: [[[150, 380], [130, 440], [126, 540]], [[352, 376], [372, 440], [366, 540]]].map((p) => pli(p, 18, LIN)).join("") }) +
        place(246, 228, cou(PEAU, { large: 32, bas: 128 }), 0) + volume(trace([[196, 344, 1], [246, 392, 1], [304, 340, 1], [320, 352], [286, 398, 1], [250, 408], [214, 402, 1], [180, 356]]), LIN, { rond: 6 }),
      tenue:
        // nœud rose, tablier de cuir criblé de brûlures, outils dans la poche
        volume(trace([[170, 404, 1], [246, 416], [326, 402, 1], [344, 540, 1], [152, 540, 1]]), MAT.cuir, { rond: 13, contre: 4, dedans: fil("M180 418Q246 430 316 416L330 520M180 418L166 520", MAT.cuir[3], 1.8, 0.8) }) +
        volume(ruban([[176, 412], [168, 380], [178, 352]], [15, 15, 13]), MAT.cuir, { rond: 4 }) + volume(ruban([[320, 410], [330, 380], [322, 350]], [15, 15, 13]), MAT.cuir, { rond: 4 }) + rivets([[178, 416], [318, 414]], 5) +
        accroc(212, 462, 14, elite ? "#FFD9F0" : "#FFF1E4", 2) + accroc(288, 448, 9, "#FFF1E4", 5) + (wounded ? accroc(120, 446, 14, "#FFD0E4", 7) : "") +
        volume(trace([[246, 392], [216, 376], [202, 388], [208, 412], [242, 402]]), ROSE, { rond: 5 }) + volume(trace([[250, 392], [280, 374], [296, 384], [290, 410], [254, 402]]), ROSE, { rond: 5 }) + rouet(248, 398, 13, 9) +
        (elite ? fil("M96 440Q118 396 158 372M416 440Q396 394 350 370", "#FFD98A", 4) : ""),
      tete: tete({ wounded }),
      cheveux: cheveux({ elite, wounded }),
      arme:
        place(394, 424, baton(elite), 8) +
        volume(ruban([[486, 590], [456, 520], [412, 456]], [84, 70, 44]), LIN, { rond: 13, contre: 4, dedans: pli([[462, 560], [440, 510], [414, 480]], 12, LIN) }) + volume(gelule(396, 484, 436, 446, 22), LIN, { rond: 6 }) +
        place(394, 428, poing(0, 0, PEAU, { cote: -1, ech: 0.95 }), 8),
      // la fumée du chignon, et les étincelles
      eclat: amas(ruban([[170, 62], [150, 44], [178, 26], [160, 4]], [8, 17, 22, 26]), "#FFFFFF", 0.55, 6) + amas(ruban([[172, 64], [154, 46], [180, 28], [166, 10]], [3, 9, 11, 9]), "#FFFFFF", 0.95, 2.6) + poussiere(26, 8, (h) => [430 + 110 * (h() - 0.5), 164 + 150 * (h() - 0.4), 1.7], "#FFF3A8", 1) + etoile(470, 112, 11, "#FFFFFF") + etoile(384, 120, 8, "#FFFFFF") + (elite ? etoile(474, 230, 9, "#FFFFFF") + etoile(376, 206, 7, PAL.or) : ""),
    },
    { wounded, elite },
  );
}
