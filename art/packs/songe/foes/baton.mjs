// Le bâton affamé : le bâton de Faustine, planté sur la place, qui avale tous les feux du bourg. Il a pris racine, des
// bras, un ventre de braises, et ne compte pas en rester là.
import { MAT, amas, constellation, decoupe, ellipse, ensemble, etoile, fil, flamme, forme, gelule, lineaire, lueur, meche, montre, motif, orbite, pierre, place, poussiere, radial, relief, rouet, ruban, touche, trace, vapeur } from "../style.mjs";
import { brume, croc, griffe, membre, sol } from "./atelier.mjs";

const BOIS = ["#3E2160", "#75415A", "#AE7258", "#E4AE7C", "#FFEBBE"];
const FEU = ["#E2483E", "#FF8A3C", "#FFC24E", "#FFF0A8", "#FFFFFF"];
/** Une veine de bois : trait sombre doublé d'une arête claire. */
const veines = (liste) => fil(liste.join(""), BOIS[0], 3.4, 0.42) + `<g transform="translate(2.4 .6)">${fil(liste.join(""), BOIS[3], 1.8, 0.6)}</g>`;
/** Coulée de flammes le long de points : trois rubans, du rouge au blanc. */
const coulee = (pts, w) => lueur(...pts[1], w * 2.6, FEU[1], 0.4) + [[1, FEU[0], 0.9], [0.68, FEU[1], 1], [0.4, FEU[2], 1], [0.18, FEU[3], 1]].map(([k, c, o]) => forme(ruban(pts, [0, w * 0.6 * k, w * k, w * 0.75 * k, w * 0.3 * k]), c, o, 0.8)).join("");
const fissure = (pts, w = 7) => forme(ruban(pts, [0, w * 1.9, w * 1.6, 0], 1), FEU[1], 0.7, 4) + forme(ruban(pts, [0, w, w * 0.8, 0], 1), lineaire(pts[0][0], pts[0][1], pts.at(-1)[0], pts.at(-1)[1], [FEU[2], [0.5, FEU[3]], [1, FEU[1]]]));

export function baton() {
  const racine = (pts, l) => membre(pts, l, BOIS, { rond: 9, contre: 3.4 });
  const branche = (d, o = {}) => relief(d, BOIS, { rond: 5, contre: 2.6, ...o });
  const tronc = trace([[256, 566], [234, 500], [244, 430], [268, 376], [262, 300], [270, 226], [292, 160], [330, 108], [384, 92], [424, 118], [426, 162], [398, 184], [372, 170], [374, 146, 1], [390, 152], [402, 138], [386, 122], [358, 138], [346, 180], [360, 232], [382, 296], [378, 366], [404, 430], [414, 500], [392, 566]]);
  const gueule = trace([[262, 316], [282, 286], [318, 276], [352, 290], [366, 322], [354, 360], [320, 378], [282, 366]]);
  return ensemble([
    [
      "aura",
      lueur(320, 340, 310, "#FFB86A", 0.5, 0.95),
      orbite(322, 330, 286, 92, -16, [[204, 12, 10], [336, -8]], { couleur: "#FFDE8A", o: 0.75 }),
      sol(320, 230),
      // les pavés soulevés
      pierre([[120, 574], [186, 566], [194, 600], [112, 604]], { graine: 3 }) + pierre([[452, 566], [520, 574], [530, 606], [446, 602]], { graine: 8 }) + place(206, 588, pierre([[-26, -14], [26, -16], [30, 14], [-28, 16]], { graine: 5 }), -14),
    ],
    [
      "cape",
      // les feux du bourg, happés de toutes parts
      coulee([[36, 172], [90, 236], [168, 246], [232, 282], [300, 322]], 54),
      coulee([[56, 452], [98, 396], [156, 386], [222, 352], [296, 330]], 42),
      coulee([[600, 178], [560, 252], [480, 262], [420, 296], [340, 324]], 50),
      // une branche basse, avec la lanterne qu'il vient de vider
      branche(ruban([[300, 424], [206, 424], [168, 402], [140, 414]], [26, 19, 13, 8])) + place(140, 416, fil("M0 0V14", MAT.laiton[1], 4) + touche(trace([[-16, 22, 1], [0, 10], [16, 22, 1]]), MAT.laiton) + forme("M-14 22H14L18 62H-18Z", "#DCEBFF", 0.5) + fil("M-14 22L-18 62M14 22L18 62M0 22V62", MAT.laiton[2], 3.4) + touche(gelule(-18, 64, 18, 64, 9), MAT.laiton) + vapeur(2, 50, 46, { graine: 3, o: 0.7 }), 6),
      // branches du fond
      branche(ruban([[300, 236], [240, 208], [196, 164], [150, 150]], [34, 26, 19, 12])),
    ],
    [
      "corps",
      racine([[276, 540], [214, 566], [158, 586], [104, 600]], [54, 38, 24, 8]), racine([[372, 540], [434, 562], [486, 588], [548, 600]], [56, 40, 24, 8]), racine([[330, 550], [346, 590], [392, 602]], [58, 34, 8]), racine([[300, 550], [280, 588], [236, 604]], [56, 32, 8]),
      relief(tronc, BOIS, {
        rond: 24, contre: 6,
        dedans:
          // le ventre rougeoie
          forme(ellipse(326, 474, 62, 60), FEU[1], 0.75, 18) + forme(ellipse(326, 482, 36, 38), FEU[3], 0.8, 14) +
          veines(["M284 200Q268 260 276 280", "M340 190Q356 240 362 280", "M282 390Q258 440 262 500T280 560", "M372 386Q392 440 392 500T376 560", "M318 390Q308 410 310 424", "M300 172Q316 140 350 118", "M344 392Q356 416 356 436"]),
      }),
      fissure([[290, 440], [312, 462], [300, 492], [326, 526]], 9), fissure([[360, 436], [340, 470], [358, 498], [344, 536]], 8), fissure([[310, 420], [330, 444], [346, 438]], 6),
      // la bague de laiton de Faustine, trop étroite
      relief(ruban([[258, 566], [324, 584], [396, 564]], [20, 23, 20]), MAT.laiton, { rond: 6, contre: 3 }) + rouet(326, 584, 21, 11, { mat: MAT.cuivre }),
    ],
    [
      "tete",
      // gueule grande ouverte
      forme(ellipse(314, 326, 72, 66), BOIS[0], 0.6, 8) + forme(gueule, radial(320, 330, 60, [FEU[3], [0.35, FEU[2]], [0.7, FEU[0]], [1, "#5A1840"]])),
      decoupe(gueule, coulee([[180, 300], [240, 306], [290, 320], [320, 330], [360, 340]], 40)),
      relief(trace([[252, 322], [270, 284], [316, 262], [362, 280], [380, 324], [362, 322, 1], [346, 296], [316, 286], [284, 298], [270, 326, 1]]), BOIS, { rond: 6, contre: 3 }) + relief(trace([[254, 334], [276, 380], [320, 396], [366, 374], [380, 330], [362, 340, 1], [350, 360], [320, 372], [288, 360], [270, 332, 1]]), BOIS, { rond: 7, contre: 3 }),
      [[280, 300, 24, 82], [302, 290, 20, 86], [326, 288, 22, 92], [348, 298, 24, 98], [290, 362, 22, 276], [316, 372, 20, 272], [344, 362, 22, 264]].map(([x, y, l, a]) => croc(x, y, l, 14, a, MAT.lin)).join(""),
      // deux nœuds de bois pour yeux, la braise dedans
      [[286, 226, 24, 10], [342, 222, 29, -10]].map(([x, y, r, a]) => place(x, y, relief(ellipse(0, 0, r * 1.24, r * 1.12), BOIS, { rond: r * 0.24, contre: 2.8 }) + forme(ellipse(0, 1, r * 0.86, r * 0.78), "#3A1448") + lueur(0, 2, r * 1.5, FEU[1], 0.9) + forme(ellipse(-2, 2, r * 0.62, r * 0.58), radial(-2, 2, r * 0.62, [FEU[3], [0.5, FEU[2]], [1, FEU[0]]])) + forme(ellipse(-5, 3, r * 0.17, r * 0.34), "#3A1448") + forme(ellipse(4, -4, r * 0.13), "#FFFFFF") + touche(trace([[-r * 1.2, -r * 0.1, 1], [-r * 0.8, -r * 0.9], [0, -r * 1.12], [r * 0.8, -r * 0.9], [r * 1.2, -r * 0.1, 1], [0, -r * 0.36]]), BOIS), a)).join(""),
      // la volute, et l'étoile qu'il garde pour la fin
      lueur(400, 128, 60, FEU[2], 0.9) + etoile(400, 134, 20, "#FFFFFF"),
      // rameaux et deux feuilles qui n'ont pas compris
      branche(ruban([[300, 158], [272, 124], [276, 88], [258, 56]], [16, 12, 8, 1]) + ruban([[274, 104], [246, 92], [232, 68]], [9, 7, 1])) + place(262, 58, touche(trace([[0, 0, 1], [-20, -14], [-22, -40, 1], [2, -26]]), MAT.mousse), 0) + place(236, 74, touche(trace([[0, 0, 1], [-22, -4], [-36, -22, 1], [-10, -22]]), MAT.mousse), 0),
    ],
    [
      "arme",
      // bras gauche : il tient une lanterne vide, pour voir
      branche(ruban([[156, 152], [124, 124], [118, 96]], [13, 10, 2]) + ruban([[160, 152], [122, 152], [98, 132]], [12, 9, 2]) + ruban([[162, 156], [128, 172], [100, 168]], [11, 9, 2])),
      flamme(98, 134, 62, { couleurs: [FEU[0], FEU[1], FEU[3]], penche: 16 }),
      // bras droit, coudé, qui agrippe un feu
      branche(trace([[360, 252], [420, 236], [476, 262], [520, 240], [540, 206], [554, 212], [538, 262], [484, 294], [424, 274], [376, 292]]), { rond: 9, contre: 4 }),
      branche(ruban([[544, 214], [536, 176], [548, 146]], [14, 11, 2]) + ruban([[548, 212], [568, 180], [590, 168]], [13, 10, 2]) + ruban([[548, 218], [580, 210], [604, 222]], [12, 9, 2])),
      flamme(576, 204, 76, { couleurs: [FEU[0], FEU[1], FEU[3]], penche: -14 }),
    ],
    ["eclat", poussiere(40, 14, (h) => [60 + 520 * h(), 90 + 460 * h(), 1.7], "#FFD070", 1), brume([[250, 604, 170], [430, 604, 130]], "#FFE4C0")],
  ]);
}
