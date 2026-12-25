// Octavie, horlogère : soixante ans, un monocle, un sourcil toujours levé. Les montres des disparus flottent autour
// d'elle, chacune arrêtée à son heure ; deux aiguilles d'horloge tiennent son chignon.
import {
  CIELS, MAT, accroc, amas, bandage, chaine, chevelure, cou, ellipse, etoile, fil, forme, lueur, lineaire, meche, montre, motif, orbite, place,
  pli, portrait, poussiere, RAD, rivets, rouet, ruban, teinter, trace, visage, volume,
} from "../style.mjs";

const PEAU = teinter(MAT.peauClaire, "#FFDCC8", 0.25);
const GRIS = ["#54508E", "#8986BA", "#C4C4DE", "#F2F0FA", "#FFFFFF"];
const MAUVE = ["#38236E", "#6A48A8", "#A67CDC", "#DDBBFF", "#FFEBD4"];
const DENTELLE = ["#8A78BE", "#C6B6E0", "#FFF4EC", "#FFFFFF", "#FFFFFF"];

const MASSE = trace([[64, -20], [84, -58], [70, -108], [14, -132], [-50, -126], [-98, -88], [-108, -30], [-92, 20], [-70, 34], [-62, 0], [0, -30]]);
/** Des bandeaux gonflés, relevés vers le chignon. */
const MECHES = [
  [[62, -22], [92, -52], [78, -106], [14, -134]],
  [[52, -56], [74, -84], [50, -120], [0, -136]],
  [[30, -72], [44, -100], [18, -128], [-12, -138]],
  [[4, -76], [6, -104], [-4, -124], [-20, -138]],
  [[-22, -70], [-38, -98], [-34, -122], [-28, -138]],
  [[-44, -54], [-78, -78], [-74, -116], [-34, -138]],
  [[-58, -28], [-100, -46], [-104, -104], [-40, -134]],
  [[-64, 6], [-114, -8], [-122, -88], [-52, -130]],
];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 1,
    machoire: 0.96,
    menton: -4,
    touches: 1,
    morpho: { lacet: 1.5, hoche: 1, pommettes: 1.05, front: 1.02 },
    yeux: { iris: "#7A6AD8", w: 18.5, h: 10, ouvert: wounded ? [0.3, 0.9] : [0.74, 1], regard: [5, -0.8], cils: 0.55, plisse: [0.5, 0.1], tombe: [2, 0.4], cerne: wounded ? 1 : 0.6 },
    sourcils: { couleur: "#8A86B4", epais: 5.4, leve: wounded ? [-1, 3] : [-0.6, 6], fronce: wounded ? [2.4, 0.4] : [1.4, -0.6], arque: [0.6, 1.2], poils: 0.6 },
    nez: { large: 0.96, long: 2, bosse: 3.4, rouge: 0.35 },
    bouche: { sourire: wounded ? -0.2 : 0.4, coins: wounded ? [-1, 0.6] : [3, 1.4], levre: 0.5, couleur: "#B4508A", y: -1, large: 0.86, decale: -0.5 },
    rire: [0.8, 0.6],
    joues: 0.75,
  });
  return volume(MASSE, GRIS, { rond: 15, contre: 3 }) + v.peau + v.traits + fil("M-70 26v7", MAT.laiton[3], 2.4) + volume(ellipse(-70, 40, 7), ["#6A48A8", "#A67CDC", "#E4C8FF", "#FFFFFF", "#FFFFFF"], { rond: 3 });
}

function cheveux() {
  const boule = trace([[-78, -156], [-66, -194], [-28, -212], [12, -202], [30, -170], [18, -138], [-18, -126], [-60, -134]]);
  const spirale = [[[-70, -150], [-46, -196], [4, -196], [18, -158]], [[-62, -140], [-40, -176], [0, -176], [4, -146]], [[-44, -134], [-34, -156], [-12, -156], [-12, -138]]];
  // les épingles : grande et petite aiguille
  const aiguille = (l, w) => volume(trace([[-w * 0.4, 0, 1], [-w * 0.55, -l * 0.5], [-w * 1.5, -l * 0.66], [0, -l, 1], [w * 1.5, -l * 0.66], [w * 0.55, -l * 0.5], [w * 0.4, 0, 1]]), MAT.laiton, { rond: w * 0.5, contre: 1.6 });
  return (
    place(-24, -168, aiguille(112, 7), 52) + place(-24, -168, aiguille(82, 8), -40) +
    volume(boule, GRIS, { rond: 15, contre: 4, dedans: spirale.map((r, i) => forme(ruban(r, [3, 16, 16, 3]), GRIS[[1, 2, 2][i]], 0.85, 1) + forme(ruban(r.map(([x, y]) => [x + 3, y - 3]), [0, 5, 5, 0]), "#FFFFFF", 0.85, 0.8)).join("") }) +
    chevelure(MECHES, GRIS, { n: 3, w: [11, 24], graine: 53, desordre: 3, touffe: 0.3, foyer: [44, -120, 190], fils: 0.2 }) + volume(ruban([[-62, -132], [-22, -122], [20, -134]], [8, 11, 8]), MAUVE, { rond: 3 }) + rouet(-22, -124, 11, 9) +
    amas([[[-62, 0], [-78, 18], [-68, 34], [-82, 54], 8], [[64, -16], [78, 4], [68, 20], [78, 40], 7]].map((m) => meche(...m)).join(""), "#A9A8D0", 1, 0.4) +
    // le monocle et sa chaîne
    forme(ellipse(37.5, 1, 24, 25), "#E8DCFF", 0.32) + `<g fill="none"><ellipse cx="37.5" cy="2.5" rx="25" ry="26" stroke="${MAT.laiton[0]}" stroke-width="6" opacity=".45"/><ellipse cx="37.5" cy="1" rx="25" ry="26" stroke="${OR}" stroke-width="5.4"/></g>` + forme(ruban([[24, 8], [28, -12], [42, -19]], [0, 5, 0]), "#FFFFFF", 0.9, 0.4) + chaine([[60, 12], [76, 50], [70, 104], [40, 142]], 2.8)
  );
}
const OR = lineaire(60, -26, 14, 28, [MAT.laiton[4], [0.35, MAT.laiton[3]], [0.7, MAT.laiton[2]], [1, MAT.laiton[1]]]);

export function veteran_horlogere({ wounded = false } = {}) {
  const boitier = motif(montre(0, 0, 40, { aiguilles: false }));
  const flottante = (x, y, r, [h, m], angle, eteinte) => {
    const t = (a, l, w) => fil(`M0 0L${Math.round(Math.cos(a) * l * 10) / 10} ${Math.round(Math.sin(a) * l * 10) / 10}`, "#4A3A86", w);
    return (
      lueur(x, y, r * 2.1, "#FFE9B0", eteinte ? 0.3 : 0.85) +
      place(x, y, boitier(0, 0) + t((h * 30 + m / 2 - 90) * RAD, 17, 4) + t((m * 6 - 90) * RAD, 25, 2.8) + forme(ellipse(0, 0, 3.4), MAT.cuivre[1]) + (eteinte ? fil("M-14 -26L-2 -8L-10 4L4 24", "#4A3A86", 1.8, 0.8) : ""), angle, r / 40)
    );
  };
  return portrait(
    {
      ciel: CIELS.horloge,
      graine: 121,
      centre: [254, 234],
      angle: -2,
      ech: 0.92,
      rayon: 188,
      decor: orbite(256, 262, 226, 96, -14, [], { couleur: "#FFE6B0", w: 2.2 }),
      cape: chaine([[84, 176], [96, 222], [80, 268], [70, 296]], 3) + flottante(82, 142, 37, [4, 40], -14, wounded) + flottante(60, 318, 27, [7, 5], 16) + chaine([[440, 200], [452, 240], [446, 268]], 3),
      corps:
        volume(trace([[206, 342], [160, 350], [112, 370], [84, 420], [96, 470], [110, 540], [404, 540], [416, 470], [428, 420], [398, 370], [350, 350], [302, 342]]), MAUVE, {
          rond: 22, contre: 5,
          dedans: [[[126, 392], [112, 430], [128, 480]], [[386, 392], [402, 430], [388, 480]], [[160, 380], [176, 450], [180, 540]], [[352, 380], [336, 450], [332, 540]]].map((p) => pli(p, 17, MAUVE)).join(""),
        }) + place(254, 234, cou(PEAU, { large: 29, bas: 124 }), 0, 0.92),
      tenue:
        // plastron de dentelle, haut col, broche à rouage, gousset
        volume(trace([[206, 372, 1], [254, 390], [302, 370, 1], [294, 440], [272, 540, 1], [236, 540, 1], [214, 440]]), DENTELLE, { rond: 10, dedans: [-22, -8, 8, 22].map((k) => pli([[254 + k, 392], [254 + k * 0.8, 450], [254 + k * 0.5, 540]], 7, DENTELLE, 0.7)).join("") }) +
        volume(trace([[214, 312, 1], [254, 330], [296, 310, 1], [306, 356], [292, 382], [254, 392], [216, 384], [204, 358]]), DENTELLE, { rond: 9, contre: 3, dedans: [-34, -18, 0, 18, 34].map((k) => pli([[254 + k, 318], [254 + k * 1.15, 350], [254 + k * 1.1, 388]], 7, DENTELLE, 0.7)).join("") }) +
        volume(ruban([[204, 358], [160, 366], [186, 440], [222, 540]], [14, 20, 20, 18]), MAUVE, { rond: 6, contre: 3 }) + volume(ruban([[306, 356], [350, 364], [324, 440], [290, 540]], [14, 20, 20, 18]), MAUVE, { rond: 6, contre: 3 }) +
        rouet(254, 374, 23, 13, { coeur: "#7A3FC4" }) + lueur(258, 368, 9, "#FFFFFF", 0.9) + rivets([[254, 424], [254, 456], [254, 488]], 4.6) +
        fil("M166 452Q196 494 238 470", MAT.laiton[1], 4.4) + fil("M166 451Q196 493 238 469", MAT.laiton[4], 1.6) + (wounded ? accroc(372, 428, 13, "#F0DCFF", 4) : ""),
      tete: place(0, 0, tete({ wounded })),
      cheveux: cheveux(),
      accessoire: flottante(434, 158, 41, [10, 9], 12) + flottante(446, 304, 30, [1, 50], -10) + flottante(112, 452, 28, [11, 25], -8) + flottante(402, 442, 25, [6, 0], 14),
      eclat: poussiere(14, 9, (h) => [40 + 430 * h(), 100 + 360 * h(), 1.3], "#FFF3C8", 1) + etoile(462, 122, 13, "#FFFFFF") + etoile(56, 116, 9, "#FFFFFF"),
      blessure: bandage({ pansement: [-34, 40] }),
    },
    { wounded },
  );
}
