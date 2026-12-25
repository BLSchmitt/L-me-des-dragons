// Le Champion de la Nuit : personne n'a vu son visage. Une capuche profonde, un masque lisse où dort un croissant
// de lune, deux lueurs dorées. La lune est derrière lui à la place du rouage ; le ciel est cousu dans son manteau.
import {
  CIELS, MAT, PAL, accroc, cape, capuche, constellation, decoupe, ellipse, etoile, fil, forme, gelule, lameCourbe, lineaire, lueur, orbite,
  place, pli, poing, portrait, poussiere, radial, rivets, rouet, ruban, trace, volume,
} from "../style.mjs";

const NUIT = ["#100F40", "#211F6C", "#3D38A4", "#8480EA", "#E2CCFF"];
const MASQUE = ["#5A4EAE", "#A39DE2", "#E4DFFA", "#FFFFFF", "#FFFFFF"];
const LUNE = ["#9A6A5E", "#E0A24E", "#FFD777", "#FFF3BC", "#FFFFFF"];

/** Croissant de rayon r, ventre à droite ; e : creux 0..1. */
const croissant = (r, e) => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r * (1 + e * 0.35)} ${r * (1 + e * 0.35)} 0 0 0 0 ${-r}Z`;

function tete({ wounded, bord }) {
  const contour = trace([[-62, -44], [-48, -80], [4, -98], [52, -78], [62, -38], [62, 8], [52, 52], [30, 86], [12, 99], [-12, 90], [-44, 58], [-60, 14]]);
  // l'incrustation d'or : un croissant qui suit le bord gauche du masque
  const inlay = trace([[8, -88, 1], [-34, -72], [-54, -34], [-54, 14], [-34, 58], [8, 88, 1], [-18, 56], [-31, 12], [-28, -36], [-14, -66]]);
  const oeil = (cx, l, k, eteint) => {
    // une fente de nuit, douce comme un œil qui sourit, et toute la lumière dedans
    const d = trace([[cx - l, 5 + 2 * k, 1], [cx - l * 0.62, -8], [cx, -13], [cx + l * 0.62, -9], [cx + l, 4 - 2 * k, 1], [cx + l * 0.5, 5], [cx - l * 0.5, 7]]);
    return (
      forme(d, "#2A1D66", 0.9, 3.4) + forme(d, "#1A1246") +
      decoupe(d, forme(ellipse(cx + 2, eteint ? 5 : -1, l * 0.86, eteint ? 4 : 11), radial(cx + 2, 0, l, ["#FFFFFF", [0.45, "#FFF3AE"], [1, "#FFB52E"]]), 1, 1.6)) +
      lueur(cx + 2, -2, 40, "#FFCB4A", eteint ? 0.4 : 0.95)
    );
  };
  return (
    bord.fond + forme(ellipse(4, 8, 90, 118), "#0C0A30", 0.75, 9) + lueur(6, 60, 80, "#7B5CFF", 0.35) +
    volume(contour, MASQUE, {
      rond: 16,
      contre: 4,
      dedans:
        forme(trace([[-90, -40], [-44, -30], [-40, 20], [-20, 70], [4, 110], [-90, 110]]), MASQUE[1], 0.85, 10) +
        // l'arête du nez, les pommettes, un sourire à peine deviné
        forme(trace([[4, -20], [12, 0], [14, 30], [6, 42], [-2, 30], [2, 6]]), MASQUE[1], 0.9, 4) + forme(ruban([[18, -34], [22, 4], [25, 34]], [4, 9, 7]), "#FFFFFF", 0.95, 2.4) + forme(trace([[4, 38], [20, 46], [32, 38], [20, 52]]), MASQUE[0], 0.5, 2.4) +
        forme(trace([[34, 22], [56, 12], [52, 34], [40, 40]]), "#FFFFFF", 0.9, 4) + forme(ruban([[4, 67], [17, 69], [29, 66.5]], [0, 2.4, 0]), MASQUE[0], 0.45, 1),
    }) +
    volume(inlay, LUNE, { rond: 4, contre: 2 }) + rivets([[2, -80], [-46, -8], [2, 79]], 2.6) +
    oeil(-20, 18, 1, wounded) + oeil(38, 14.5, -0.6, false) +
    (wounded ? fil("M52 -72L38 -52L46 -36L36 -18M46 -36L58 -28M34 16L42 34L36 52", "#2A1C66", 2.4) + fil("M53 -71L39 -51L47 -35L37 -17", "#FFFFFF", 0.8, 0.8) : "")
  );
}

/** Bandage : une bande nouée en travers de la capuche. */
const pansement = () => {
  const lin = ["#8E82BE", "#C3B8DC", "#F1EAF2", "#FFFFFF", "#FFFFFF"];
  return (
    volume(ruban([[-128, 0], [-96, -52], [-30, -98], [50, -112], [92, -86]], [24, 22, 20, 20, 22]), lin, { rond: 6, contre: 2, dedans: forme(ruban([[-126, -6], [-60, -76], [80, -106]], [2, 3, 2]), lin[0], 0.5, 1) }) +
    forme(ruban([[-122, -2], [-142, 20], [-148, 48], [-170, 62]], [10, 15, 13, 8]) + ruban([[-122, -8], [-150, -2], [-168, 18], [-192, 16]], [10, 15, 13, 8]), lin[2])
  );
};

export function champion_nuit({ wounded = false, elite = false } = {}) {
  const bord = capuche(NUIT, { pointe: [-26, -196], ouvert: 1.02, doublure: "#0E0C36", bas: 132, galon: elite ? MAT.laiton : undefined });
  const semis = (graine, x0, y0, w, h, n = 26) => poussiere(n, graine, (r) => [x0 + w * r(), y0 + h * r(), 1.1], "#F4ECFF", 1);
  // élite : la lune est pleine, et l'auréole en fait le tour
  const lune = elite ? forme(ellipse(250, 208, 158), radial(300, 140, 260, ["#FFFFFF", [0.5, "#FFF2C0"], [1, "#FFC98A"]])) + forme(ellipse(356, 130, 15) + ellipse(372, 262, 12) + ellipse(120, 160, 12), "#F2B98A", 0.4, 2) : place(268, 204, forme(croissant(196, 0.9), "#FFE9A8", 0.9, 16) + forme(croissant(196, 0.9), lineaire(120, -190, 60, 190, ["#FFFFFF", [0.4, "#FFF2C0"], [1, "#FFC98A"]])) + forme(ellipse(150, -60, 14, 18) + ellipse(166, 24, 9, 12) + ellipse(120, 118, 13, 15), "#F2B98A", 0.4, 2), -38);
  return portrait(
    {
      ciel: CIELS.lune,
      graine: 51,
      centre: [250, 222],
      angle: -5,
      roue: false,
      decor: lune + orbite(256, 262, 242, 86, -16, [[198, 13, 10], [230, -8]], { couleur: "#E8D0FF" }) + poussiere(40, 13, (h) => [512 * h(), 300 * h(), 1.5], "#FFFFFF", 1),
      cape: cape(trace([[230, 330], [150, 340], [84, 366], [24, 356], [-36, 420], [-10, 540], [250, 540]]), NUIT, {
        plis: [[[[150, 350], [90, 400], [40, 480]], 22], [[[110, 352], [50, 386], [0, 440]], 16]],
        fuite: [130, 420, 16, 392], vapeur: "#C9B4FF", grains: [80, 6, (h) => [140 * h() - 4, 340 + 180 * h(), 1.3], "#F4E8FF", 1],
      }),
      corps: volume(trace([[200, 330], [150, 352], [96, 384], [60, 450], [46, 540], [466, 540], [452, 452], [414, 386], [360, 352], [306, 330]]), NUIT, {
        rond: 24,
        contre: 6,
        lueur: "#CDB6FF",
        dedans: [[[190, 370], [150, 440], [140, 540]], [[130, 380], [92, 450], [84, 540]], [[336, 372], [366, 440], [372, 540]], [[392, 390], [426, 450], [430, 540]], [[250, 410], [246, 470], [250, 540]]].map((p) => pli(p, 21, NUIT)).join(""),
        dessus: semis(8, 60, 360, 390, 180, 46) + constellation([[108, 430, 0.8], [140, 396, 1], [178, 424, 0.8], [168, 476, 0.9], [122, 486, 0.7]], [[0, 1], [1, 2], [2, 3], [3, 4]], elite ? "#FFD76A" : "#C9B8FF", 1) + (wounded ? accroc(346, 470, 14, "#A898F0", 4) : ""),
      }),
      tenue:
        // le col du manteau et son fermoir : une lune dans un rouage
        volume(trace([[182, 340, 1], [214, 380], [254, 396], [298, 378], [326, 338, 1], [350, 352], [322, 402], [256, 428], [190, 404], [160, 356]]), NUIT, { rond: 11, contre: 4, lueur: "#D9C2FF" }) +
        rouet(255, 414, 30, 14, { coeur: "#1A1450" }) + place(250, 414, forme(croissant(13, 0.8), "#FFF0B0"), -30) + lueur(255, 414, 40, "#FFD97A", 0.55),
      tete: tete({ wounded, bord }),
      cheveux: bord.bord + semis(5, -120, -140, 210, 190, 16),
      arme:
        place(414, 420, lueur(50, -190, 120, "#B49CFF", elite ? 0.7 : 0.4, 1.4) + lameCourbe(338, 28, { mat: ["#5A4CB8", "#9C94E8", "#DCD8FF", "#FFFFFF", "#FFFFFF"], ventre: 0.19 }) + forme(ruban([[8, -20], [42, -120], [50, -200], [16, -296]], [2, 5, 5, 0]), "#FFFFFF", 0.9, 1.2) +
          volume(trace([[-34, -4], [-14, -18], [24, -14], [44, -30, 1], [38, 2], [10, 10], [-20, 12]]), MAT.laiton, { rond: 5 }) + volume(gelule(4, 14, -2, 70, 15), NUIT, { rond: 4 }) + place(-4, 84, forme(croissant(12, 0.8), LUNE[2]), 60), 4) +
        volume(ruban([[506, 590], [466, 530], [424, 478]], [84, 68, 46]), NUIT, { rond: 13, contre: 4, lueur: "#CDB6FF" }) + volume(gelule(406, 504, 448, 466, 22), MAT.laiton, { rond: 5 }) +
        place(416, 446, poing(0, 0, ["#1A1650", "#322C84", "#5850BC", "#A09AF0", "#E8D8FF"], { cote: -1, ech: 1 }), 6),
      eclat: etoile(476, 196, 15, "#FFFFFF") + etoile(444, 116, 8, "#FFFFFF") + (elite ? poussiere(12, 4, (h) => [390 + 90 * h(), 90 + 260 * h(), 1.4], PAL.or, 1) : ""),
      blessure: pansement(),
    },
    { wounded, elite },
  );
}
