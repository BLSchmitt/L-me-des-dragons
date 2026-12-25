// Le gros troll des montagnes : mal réveillé, d'énormes yeux gris, un toit de temple en guise de bonnet de nuit.
// Il regarde à GAUCHE, debout sur y = 600. La lumière vient toujours d'en haut à droite.
import {
  alea, calque, chaine, colonne, constellation, ellipse, etoile, fil, forme, grosOeil, lineaire, lueur, MAT, montre, motif, orbite, PAL, pave,
  place, pli, poing, poussiere, rouet, ruban, teinter, trace, volume,
} from "../style.mjs";

const PEAU = ["#38408F", "#4C78B8", "#6FB0C9", "#AEE0D6", "#FFF3CE"];
const VENTRE = ["#5A64A8", "#86AFCB", "#B4DAD2", "#E2F4DC", "#FFFBE6"];
const CORNE = ["#7A5F8C", "#C9B0B4", "#F2E4CC", "#FFFAEC", "#FFFFFF"];
const TUILE = ["#7A3565", "#C4566A", "#F08A6C", "#FFBE8C", "#FFEBC0"];
const MARBRE = teinter(MAT.pierre, "#F4EAF6", 0.35);

/** Peau : creux doux et taches claires, à poser dans un volume. */
const creux = (d, o = 0.5, s = 9) => forme(d, PEAU[0], o, s);
const bosse = (x, y, rx, ry, o = 0.75, s = 9) => forme(ellipse(x, y, rx, ry), PEAU[3], o, s);
const taches = (liste) => forme(liste.map(([x, y, r]) => ellipse(x, y, r, r * 0.8)).join(""), PEAU[1], 0.55, 1.2);

/** Touffe de mousse le long d'une ligne : un coussin frangé de brins, une fleur-étoile. `l` : longueur des brins. */
function mousse(ligne, graine, l = 24, fleur = 0.5) {
  const a = alea(graine);
  const n = Math.round(Math.hypot(ligne.at(-1)[0] - ligne[0][0], ligne.at(-1)[1] - ligne[0][1]) / 11);
  const sur = (t) => {
    const u = t * (ligne.length - 1);
    const i = Math.min(ligne.length - 2, Math.floor(u));
    return [ligne[i][0] + (ligne[i + 1][0] - ligne[i][0]) * (u - i), ligne[i][1] + (ligne[i + 1][1] - ligne[i][1]) * (u - i)];
  };
  const frange = [];
  for (let i = n; i >= 0; i -= 1) {
    const [x, y] = sur(i / n);
    const long = l * (0.5 + 0.5 * Math.sin((Math.PI * (i + 0.5)) / (n + 1))) * a.entre(0.7, 1.25);
    frange.push([x + a.entre(-3, 3) - 3, y + long, 1]);
    if (i) frange.push([(x + sur((i - 1) / n)[0]) / 2, (y + sur((i - 1) / n)[1]) / 2 + long * 0.42]);
  }
  const [fx, fy] = sur(fleur);
  return volume(trace([...ligne.map(([x, y], i) => (i && i < ligne.length - 1 ? [x, y - 11] : [x, y - 3])), ...frange]), MAT.mousse, { rond: 8, contre: 2.8 }) + lueur(fx, fy, 16, "#FFF6C8", 0.7) + etoile(fx, fy, 9, "#FFFFFF");
}

function toit() {
  // fronton de face, pan de tuiles qui fuit à droite : le tout penche comme un bonnet
  const pan = trace([[268, 34, 1], [420, 60, 1], [476, 150, 1], [408, 168, 1]]);
  const lignes = Array.from({ length: 5 }, (_, i) => {
    const t = (i + 0.8) / 5.4;
    const [x0, y0] = [268 + 140 * t, 34 + 134 * t];
    const [x1, y1] = [420 + 56 * t, 60 + 90 * t];
    return Array.from({ length: 4 }, (_, k) => {
      const [u, v] = [k / 4, (k + 1) / 4];
      const [ax, ay, bx, by] = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
      return `M${ax.toFixed(0)} ${ay.toFixed(0)}Q${((ax + bx) / 2 + 5).toFixed(0)} ${((ay + by) / 2 + 13).toFixed(0)} ${bx.toFixed(0)} ${by.toFixed(0)}`;
    }).join("");
  }).join("");
  return (
    volume(pan, TUILE, { rond: 12, contre: 4, dedans: fil(lignes, TUILE[0], 4, 0.6) + fil(lignes, TUILE[4], 1.8, 0.8).replace("<path", '<path transform="translate(1 3)"') }) +
    // corniche du dessous, puis fronton
    volume(trace([[118, 172, 1], [414, 168, 1], [482, 146, 1], [482, 160, 1], [418, 188, 1], [120, 192, 1]]), MARBRE, { rond: 5, contre: 2.6 }) +
    volume(trace([[108, 176, 1], [268, 30, 1], [418, 170, 1]]), MARBRE, { rond: 9, contre: 5 }) +
    forme(trace([[158, 163, 1], [267, 62, 1], [372, 160, 1]]), lineaire(330, 60, 200, 170, [MARBRE[1], MARBRE[0]]), 0.75, 1) +
    lueur(266, 126, 60, PAL.or, 0.55) + rouet(266, 124, 28, 12) +
    volume(trace([[258, 42, 1], [256, 30], [264, 24], [268, 8, 1], [272, 24], [281, 30], [278, 42, 1]]), MAT.laiton, { rond: 4, contre: 2 })
  );
}

export function troll() {
  const pied = (x, y, l) =>
    volume(trace([[x - l * 0.62, y], [x - l * 0.56, y - l * 0.3], [x - l * 0.2, y - l * 0.5], [x + l * 0.3, y - l * 0.52], [x + l * 0.5, y - l * 0.2], [x + l * 0.46, y]].map((p, i) => (i === 0 || i === 5 ? [...p, 1] : p))), PEAU, { rond: 12, contre: 4 }) +
    [-0.5, -0.28, -0.05].map((k, i) => volume(ellipse(x + l * k, y - 11, 17 - i, 13), PEAU, { rond: 4, contre: 2 }) + volume(ellipse(x + l * k - 5, y - 9, 9, 7), CORNE, { rond: 2.4, contre: 1.6 })).join("");
  const doigt = (x, y, w, t) => place(x, y, volume(trace([[-w * 0.5, -10], [-w * 0.56, 14], [-w * 0.42, 32], [0, 38], [w * 0.42, 32], [w * 0.56, 14], [w * 0.5, -10], [0, -18]]), PEAU, { rond: 7, contre: 2.8 }) + volume(ellipse(-1, 30, w * 0.28, 7), CORNE, { rond: 2.4, contre: 1.6 }), t);

  const tuile = motif(volume(trace([[-17, -13, 1], [17, -13, 1], [17, 6], [0, 15], [-17, 6]]), TUILE, { rond: 4, contre: 2.4 }));

  return [
    calque(
      "aura",
      lueur(340, 330, 300, "#BFF2FF", 0.35, 0.95),
      orbite(318, 250, 300, 92, -14, [[205, 13, 10], [342, -8], [28, -6]], { couleur: "#FFE7A0", o: 0.9 }),
      forme(ellipse(335, 598, 262, 20), PAL.ombre, 0.35, 9),
    ),
    calque(
      "corps",
      // bras du fond, poing posé au sol
      volume(trace([[250, 300], [176, 316], [106, 392], [78, 480], [84, 545], [150, 552], [168, 490], [214, 430], [270, 400]]), PEAU, { rond: 26, contre: 4, dedans: creux(ellipse(262, 366, 60, 80), 0.7, 16) + bosse(138, 408, 26, 40) + taches([[118, 470, 9], [136, 496, 6], [104, 500, 5], [180, 372, 8]]) }) +
        volume(trace([[70, 520], [112, 506], [160, 524], [168, 566], [120, 582], [66, 566]]), PEAU, { rond: 13, contre: 4 }) + doigt(166, 552, 26, -24) + doigt(78, 556, 32, 8) + doigt(108, 563, 33, 2) + doigt(138, 561, 32, -4),
      // jambes
      volume(trace([[196, 470], [186, 560], [206, 588], [292, 588], [316, 480]]), PEAU, { rond: 20, contre: 4, dedans: creux(ellipse(250, 484, 90, 38), 0.7, 14) }) + pied(246, 602, 116),
      volume(trace([[376, 480], [388, 588], [470, 588], [500, 560], [506, 460]]), PEAU, { rond: 20, contre: 4, dedans: creux(ellipse(440, 480, 100, 40), 0.7, 14) }) + pied(434, 604, 122),
      // torse voûté : la bosse du dos dépasse la tête à droite
      volume(trace([[236, 280], [330, 214], [430, 206], [512, 262], [544, 372], [528, 474], [452, 542], [330, 556], [226, 526], [182, 440], [190, 344]]), PEAU, {
        rond: 40, contre: 5,
        dedans:
          `${forme(trace([[214, 400], [290, 352], [400, 360], [446, 440], [400, 530], [300, 550], [220, 520], [196, 460]]), VENTRE[2], 0.95, 10)}${forme(ellipse(354, 424, 52, 44), VENTRE[3], 0.8, 16)}` +
          bosse(470, 286, 46, 38) + fil("M300 512Q316 524 332 512", VENTRE[0], 5, 0.7, 1) + fil("M232 432Q250 446 276 446M388 446Q414 446 430 430", VENTRE[1], 6, 0.8, 2) + taches([[498, 372, 11], [512, 402, 7], [484, 410, 6], [470, 340, 8]]),
      }),
    ),
    calque(
      "tenue",
      // pagne de toile rapiécée, corde, et le réveil qui n'a pas sonné
      volume(trace([[190, 484, 1], [300, 512], [430, 506], [534, 456, 1], [528, 520], [486, 566, 1], [452, 548, 1], [424, 580, 1], [384, 556, 1], [346, 586, 1], [310, 560, 1], [268, 582, 1], [236, 552, 1], [206, 562, 1], [186, 520]]), MAT.violet, {
        rond: 14, contre: 4,
        dedans: pli([[258, 500], [262, 540], [252, 584]], 20, MAT.violet) + pli([[372, 508], [380, 544], [368, 586]], 22, MAT.violet) + pli([[470, 490], [482, 530], [470, 570]], 20, MAT.violet) + place(424, 540, volume(pave(-20, -16, 40, 32, 4), MAT.cuivre, { rond: 4, contre: 2 }) + fil("M-26 -8h12M-26 6h12M14 -8h12M14 6h12", PAL.creme, 2.6), -8),
      }),
      volume(ruban([[186, 482], [300, 514], [430, 508], [538, 454]], [15, 17, 17, 14]), MAT.cuirClair, { rond: 4, contre: 2.6 }),
      chaine([[262, 508], [266, 522], [276, 528]], 4) + montre(292, 548, 30, { heure: [6, 9], angle: 9 }),
    ),
    calque(
      "arme",
      colonne(566, 598, 330, 54, { cassee: 0.9, mousse: 0.7, graine: 6 }),
      volume(trace([[446, 250], [520, 258], [580, 330], [604, 408], [590, 452], [530, 450], [506, 408], [452, 366], [420, 300]]), PEAU, { rond: 24, contre: 5, dedans: bosse(556, 352, 24, 40) + taches([[566, 398, 8], [548, 412, 5]]) }),
      mousse([[452, 262], [494, 250], [536, 262], [572, 304], [590, 346]], 9, 36, 0.5),
      constellation([[484, 330, 0.9], [510, 356, 0.8], [540, 350, 1.1], [566, 388, 0.8]], [[0, 1], [1, 2], [2, 3]], "#FFF3BE", 0.9),
      poing(562, 446, PEAU, { ech: 1.75, cote: 1 }),
    ),
    calque(
      "tete",
      // oreille du fond
      volume(trace([[196, 236], [140, 214], [84, 240, 1], [128, 276], [186, 292]]), PEAU, { rond: 10, contre: 3 }),
      forme(ellipse(310, 392, 120, 36), PEAU[0], 0.7, 14),
      volume(trace([[172, 214], [160, 280], [168, 344], [214, 396], [290, 410], [370, 390], [418, 336], [430, 256], [410, 176], [300, 144], [200, 160]]), PEAU, {
        rond: 26, contre: 5,
        dedans: bosse(372, 326, 44, 30, 0.8, 12) + bosse(196, 330, 20, 20, 0.7, 9) + creux(ellipse(280, 178, 150, 26), 0.75, 10) + taches([[392, 244, 8], [404, 268, 5], [388, 360, 7], [366, 372, 5]]),
      }),
      // oreille proche, tombante, anneau de laiton
      forme(ellipse(450, 282, 50, 16), PEAU[0], 0.6, 8),
      volume(trace([[404, 214], [440, 196], [482, 204], [522, 246, 1], [484, 262], [446, 270], [408, 272]]), PEAU, { rond: 9, contre: 4, dedans: forme(trace([[420, 230], [452, 218], [496, 238, 1], [458, 248], [424, 256]]), "#D58FB4", 0.95, 3) + forme(ellipse(420, 244, 10, 16), PEAU[0], 0.6, 5) }) + rouet(478, 268, 12, 9),
      // mâchoire et bouche boudeuse, deux défenses
      volume(trace([[176, 332], [230, 318], [300, 322], [366, 326], [386, 362], [350, 400], [284, 418], [216, 406], [180, 372]]), PEAU, { rond: 16, contre: 4, dedans: bosse(320, 384, 50, 16, 0.8, 9) }),
      forme(ruban([[184, 352], [222, 340], [276, 346], [330, 340], [374, 350]], [3, 9, 10, 9, 3]), "#3A2560", 0.95, 0.6) + fil("M206 368Q276 380 352 366", PEAU[3], 5, 0.55, 2),
      volume(trace([[206, 352, 1], [200, 326], [212, 306, 1], [226, 326], [230, 352, 1]]), CORNE, { rond: 4, contre: 2.4 }) + volume(trace([[322, 352, 1], [326, 322], [342, 298, 1], [352, 324], [350, 352, 1]]), CORNE, { rond: 4, contre: 2.4 }),
      // les yeux : énormes, gris, à moitié ouverts
      grosOeil(212, 246, 42, { peau: PEAU, iris: "#9AA6C4", ouvert: 0.52, regard: [-0.3, 0.14], cerne: 1, pente: 5 }) + grosOeil(326, 244, 50, { peau: PEAU, iris: "#9AA6C4", ouvert: 0.64, regard: [-0.3, 0.12], cerne: 1, pente: -4 }),
      // gros nez
      forme(ellipse(256, 312, 44, 16), PEAU[0], 0.6, 7),
      volume(trace([[256, 212], [270, 212], [288, 262], [308, 294], [288, 322], [252, 325], [214, 316], [208, 288], [238, 260]]), PEAU, { rond: 12, contre: 4, dedans: forme(ellipse(262, 300, 40, 18), "#E59AB0", 0.55, 10) + forme(ellipse(232, 312, 8, 5) + ellipse(272, 315, 9, 5), "#3A2560", 0.8, 1.4) + forme(ellipse(278, 282, 8, 6), "#FFFFFF", 0.8, 2.6) }),
      // sourcils de mousse, tombants
      mousse([[160, 218], [194, 196], [242, 204]], 3, 17, 0.4) + mousse([[278, 200], [330, 182], [392, 208]], 5, 20, 0.55),
    ),
    calque(
      "accessoire",
      `<g transform="rotate(-5 280 170)translate(14 10)scale(.95)">${toit()}</g>`,
      // deux tuiles que le temps a oubliées en l'air
      [[500, 92, 24, 1], [540, 148, -18, 0.75], [478, 44, -8, 0.6]].map(([x, y, t, e]) => lueur(x, y + 12, 34 * e, PAL.or, 0.75) + tuile(x, y, t, e)).join(""),
    ),
    calque("eclat", forme(ellipse(150, 598, 120, 12) + ellipse(470, 602, 150, 13), "#E6F2FF", 0.5, 11) + poussiere(40, 14, (h) => [70 + 520 * h(), 60 + 500 * h(), 1.4], "#FFF1C0", 0.95)),
  ];
}
