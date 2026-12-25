// La Chamane : rousse, sauvage et mécano. Un gant de cuivre à la main gauche, un fil qui court à la ceinture,
// des draps plissés couleur d'éclair, un petit totem au cou.
import {
  CIELS, MAT, PAL, cape, chevelure, constellation, cou, eclair, ellipse, etoile, fil, forme, gelule, lueur, mainOuverte, 
  orbite, place, pli, plume, portrait, poussiere, rivets, rouet, ruban, teinter, trace, tresse, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauHalee;
const CHEVEUX = MAT.cheveuxRoux;
const SOLEIL = ["#8A3F6B", "#CC7A3E", "#FFC43E", "#FFE98A", "#FFFBD8"];
const SARCELLE = ["#27407E", "#2F7E9C", "#4CC3C2", "#A5F0DC", "#FFF3CF"];

/** Longs cheveux de derrière : la masse, puis des mèches qui descendent sur les épaules et partent au vent. */
const MASSE = trace([[70, -20], [80, -76], [44, -120], [-10, -134], [-70, -122], [-116, -76], [-138, -10], [-132, 60], [-110, 120], [-60, 140], [0, 80], [50, 130], [84, 100], [90, 30]]);
const ARRIERE = [
  [[78, -50], [116, 10], [80, 70], [112, 132]],
  [[60, -20], [92, 50], [64, 100], [84, 160]],
  [[30, 20], [50, 80], [34, 110], [40, 150]],
  [[-40, 20], [-50, 90], [-40, 130], [-48, 180]],
  [[-66, -20], [-96, 60], [-70, 120], [-108, 176]],
  [[-90, -60], [-136, 30], [-106, 90], [-160, 150]],
  [[-104, -80], [-168, -10], [-140, 60], [-206, 92]],
];
/** De la raie vers la gauche : la crinière, soulevée par le vent. Puis de la raie vers la droite. */
const GAUCHE = [
  [[24, -100], [-22, -102], [-62, -66], [-68, 26]],
  [[22, -104], [-40, -114], [-92, -58], [-78, 62]],
  [[16, -112], [-58, -134], [-122, -66], [-112, 74]],
  [[16, -120], [-66, -156], [-150, -84], [-158, 58]],
  [[34, -128], [-60, -182], [-172, -120], [-196, 8]],
];
const DROITE = [
  [[24, -100], [50, -102], [66, -68], [64, 12]],
  [[24, -104], [70, -112], [90, -62], [78, 54]],
  [[22, -112], [84, -132], [118, -72], [104, 62]],
  [[4, -126], [84, -162], [138, -90], [134, 30]],
];

function tete({ wounded }) {
  const craie = "#FFF4D0";
  const peintures =
    forme(ruban([[-52, 20], [-38, 28], [-20, 27]], [2, 6, 2.5]) + ruban([[-50, 31], [-36, 38], [-22, 37]], [2, 5, 2]) + ruban([[34, 25], [46, 26], [57, 18]], [2.5, 6, 2]) + ruban([[36, 35], [46, 36], [54, 30]], [2, 5, 2]), craie, 0.95, 0.5) +
    forme(ellipse(16, -47, 3.4) + ellipse(17, -36, 2.6) + ellipse(16, 84, 2.8), craie, 0.95, 0.4);
  const v = visage({
    peau: PEAU,
    machoire: 0.86,
    menton: -6,
    touches: 1,
    morpho: { lacet: 2.5, pommettes: 1.03 },
    // un œil malin posé sur l'étincelle au bout de ses doigts, un sourcil en l'air, un sourire de travers
    yeux: { iris: "#B8662E", w: 20.5, h: 12, ouvert: wounded ? [0.34, 0.9] : [0.9, 1], regard: [6, 0.8], cils: 1, plisse: wounded ? [0.4, 0.1] : [0.42, 0.34], tombe: -1.6, cerne: wounded ? 0.7 : 0 },
    sourcils: { couleur: "#8E3440", epais: 6, leve: wounded ? [-1, 3] : [0, 6], fronce: wounded ? [3, 1.4] : [1.8, 0], arque: [0.6, 1.4], poils: 0.8 },
    nez: { large: 0.82, long: -4, bosse: -0.8 },
    bouche: wounded ? { sourire: -0.2, levre: 0.85, couleur: "#D8606A", y: -3, coins: [-1, 1.6] } : { sourire: 0.75, levre: 0.85, couleur: "#D8606A", y: -3, coins: [0.4, 4.6], ouverte: 0.26, decale: 1.5 },
    rire: wounded ? 0 : [0.35, 0.95],
    joues: 0.8,
    maquillage: peintures,
  });
  return volume(MASSE, CHEVEUX, { rond: 20, contre: 3 }) + chevelure(ARRIERE, CHEVEUX, { n: 2, w: [12, 26], graine: 3, desordre: 8, touffe: 0.45, foyer: [60, -90, 280], fils: 0 }) + v.peau + v.traits;
}

function cheveux({ wounded }) {
  const foyer = [44, -116, 210];
  return (
    // bandeau de cuir et rouage, nattes : les mèches de devant passent par-dessus
    volume(ruban([[-70, -30], [-40, -58], [4, -73], [44, -68], [66, -44]], [9, 10, 10, 9]), MAT.cuir, { rond: 3 }) + rivets([[-4, -72], [36, -70]], 3.2, MAT.cuivre) + rouet(16, -73, 13, 9) +
    tresse([[-72, 0], [-92, 66], [-84, 130], [-98, 196], [-92, 240]], 27, CHEVEUX, { perles: [0.5, 0.93] }) +
    tresse([[70, 0], [86, 60], [78, 112], [84, 156]], 23, CHEVEUX, { perles: [0.92], metal: MAT.cuivre }) +
    chevelure(GAUCHE, CHEVEUX, { n: 4, w: [7, 26], graine: 5, desordre: 8, touffe: 0.45, foyer, fils: 0.28 }) +
    plume(-78, 8, 78, -48, [SARCELLE[0], SARCELLE[2], SARCELLE[3], "#FFE25A"]) + (wounded ? "" : plume(-82, 14, 62, -76, ["#8A3F6B", "#FF9A5A", "#FFE9B0", "#FFFFFF"])) +
    chevelure(DROITE, CHEVEUX, { n: 3, w: [8, 24], graine: 9, desordre: 7, touffe: 0.45, foyer, fils: 0.36 })
  );
}

/** Petit totem de bois : une tête d'oiseau-dragon, deux yeux de laiton. */
function totem(x, y) {
  return place(
    x,
    y,
      volume(trace([[-20, -26], [0, -32], [20, -26], [24, 0], [18, 34], [0, 48], [-18, 34], [-24, 0]]), MAT.bois, { rond: 8, contre: 3 }) +
      forme(ruban([[-22, -12], [0, -20], [22, -12]], [4, 6, 4]) + ruban([[-16, 34], [0, 40], [16, 34]], [2, 5, 2]), SOLEIL[2]) +
      volume(trace([[-7, 2, 1], [0, -6], [7, 2, 1], [0, 26, 1]]), MAT.cuivre, { rond: 3 }) + rivets([[-11, 0], [11, 0]], 6) + forme(ellipse(-11, 0, 2.4) + ellipse(11, 0, 2.4), PAL.ombre),
  );
}

export function chamane({ wounded = false, elite = false } = {}) {
  const drap = elite ? ["#8A3F6B", "#D88A2E", "#FFCF3A", "#FFF2A0", "#FFFFFF"] : SOLEIL;
  const plis = (l, w) => l.map((p) => [p, w]);
  const poignet = [404, 398];
  return portrait(
    {
      ciel: CIELS.soleil,
      graine: 8,
      centre: [256, 220],
      rayon: 192,
      decor:
        orbite(256, 258, 240, 84, 16, [[196, 13, 10], [232, -7]], { couleur: "#FFE47A" }) +
        constellation([[58, 112, 0.9], [112, 66, 1.3]], [[0, 1]], "#FFE76A"),
      cape: cape(trace([[270, 340], [196, 346], [130, 340], [66, 366], [0, 350], [-40, 440], [-10, 540], [260, 540]]), drap, {
        plis: plis([[[190, 356], [120, 390], [50, 470]], [[130, 350], [70, 380], [10, 430]]], 20),
        fuite: [140, 420, 14, 380],
        vapeur: "#FFF3BE",
        grains: [70, 6, (h) => [140 * h() - 6, 340 + 180 * h(), 1.2], "#FFF3B8", 1],
      }),
      corps:
        volume(trace([[222, 336], [178, 356], [134, 384], [116, 440], [112, 540], [404, 540], [396, 446], [380, 392], [334, 360], [292, 336]]), PEAU, { rond: 20, contre: 5 }) +
        place(256, 220, cou(PEAU, { large: 32, bas: 150 }), 2),
      tenue:
        // brassière sarcelle, grand drap plissé en travers, ceinture
        volume(trace([[176, 440, 1], [230, 424], [300, 428], [372, 420, 1], [388, 540, 1], [150, 540, 1]]), SARCELLE, { rond: 14, dedans: plis([[[330, 430], [336, 480], [330, 540]]], 12).map(([p, w]) => pli(p, w, SARCELLE)).join("") }) +
        volume(trace([[226, 334], [182, 346], [130, 368], [98, 416], [86, 540], [300, 540], [262, 470], [240, 410], [240, 362]]), drap, {
          rond: 14,
          contre: 5,
          dedans: [[[204, 350], [170, 430], [176, 540]], [[172, 362], [134, 430], [126, 540]], [[232, 366], [236, 440], [272, 540]]].map((p) => pli(p, 17, drap)).join(""),
        }) +
        forme(ruban([[240, 362], [240, 410], [262, 470], [300, 540]], [7, 8, 8, 7]), MAT.cuivre[1]) +
        volume(ruban([[322, 356], [350, 392], [356, 430]], [13, 13, 13]), MAT.cuir, { rond: 4 }) +
        // collier de perles et totem
        fil(trace([[222, 352], [240, 396], [276, 418], [310, 392], [318, 352]], false), MAT.cuir[0], 2.4) + rivets([[232, 380], [250, 407], [304, 400], [315, 374]], 4.4, MAT.cuivre) + totem(277, 444),
      tete: tete({ wounded }),
      cheveux: cheveux({ wounded }),
      arme:
        // le bras, le long gant de cuivre, le fil qui redescend à la ceinture
        volume(ruban([[438, 580], [430, 500], [406, 420]], [74, 60, 44]), PEAU, { rond: 12, contre: 4 }) +
        ["M402 484C380 440 352 446 340 470S320 520 300 516", "M402 483C380 439 352 445 340 469S320 519 300 515"].map((d, i) => fil(d, MAT.cuivre[i ? 4 : 1], i ? 1.3 : 4.4)).join("") +
        volume(trace([[378, 404, 1], [404, 396], [430, 402, 1], [454, 476, 1], [426, 488], [398, 482, 1]]), MAT.cuivre, { rond: 9, contre: 4 }) + volume(gelule(394, 478, 454, 470, 13), MAT.laiton, { rond: 4 }) + rivets([[402, 420], [424, 418], [410, 452], [436, 448]], 3.4) +
        lueur(396, 260, 110, "#FFE45C", 0.6) +
        mainOuverte(poignet[0], poignet[1], teinter(MAT.cuivre, "#FFC08A", 0.18), { angle: -5, ech: 1.12, articule: 1, eventail: 0.7, plie: 0.3, dos: rouet(0, -36, 17, 10) }) +
        [[338, 334, 374, 270, 5, 3], [404, 262, 372, 176, 7, 12], [434, 284, 470, 200, 6.5, 7]].map(([x1, y1, x2, y2, w, graine], i) => eclair(x1, y1, x2, y2, { w, graine, couleur: "#FFA81F", branches: i % 3 ? 2 : 0 })).join(""),
      eclat: poussiere(7, 4, (h) => [350 + 120 * h(), 150 + 180 * h(), 1.3], "#FFF3A0", 1) + etoile(372, 172, 13, "#FFFFFF"),
    },
    { wounded, elite },
  );
}
