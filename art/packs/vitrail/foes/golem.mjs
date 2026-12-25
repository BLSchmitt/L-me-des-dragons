// Le golem de sable : la plaine s'est levée. Un cactus en fleur sur le crâne, un chapiteau dans l'épaule, et dans
// la poitrine le sablier qui le fait tenir debout. L'eau le ramollit : il n'aime pas la pluie.
import { vitrail, lisse, nuance, poly, plaque, ombreSol, plis, fuseau, lueur, colonne, meche, etoile } from "../style.mjs";
import { ici } from "./etabli.mjs";

const SABLE = ["#FFDF9C", "#E6A24E", "#A25F2E"];
const OCRE = ["#FFBC80", "#C9703C", "#82402E"];
const CREME = ["#FFF4CC", "#F3CF8C", "#C8944F"];
const OMBRE = ["#9C5E48", "#70403F", "#4E2B3A"];
const dense = (c) => nuance(c, -0.2);

/** Un bloc de grès : trois strates ondulées, coupées par le contour. */
function strates(L, contour, y, pas, { plomb = 8, tours = [SABLE, OCRE, CREME], n = 4, x = [0, 640], pente = 0 } = {}) {
  const lignes = Array.from({ length: n }, (_, i) => {
    const h = y + i * pas;
    const m = (x[0] + x[1]) / 2;
    return [[x[0], h + 8 - pente], [(x[0] + m) / 2, h - 10 + (i % 2) * 14 - pente / 2], [m, h + 6], [(m + x[1]) / 2, h - 8 + (i % 2) * 12 + pente / 2], [x[1], h + 6 + pente]];
  });
  return plis(L, contour, lignes, tours, { sens: "bas", plomb, pli: 4, v: 0 });
}

export function golem() {
  const d = vitrail({ w: 640, h: 640, lumiere: [200, 90, 620], entier: true });
  const L = d.calque("corps");
  ombreSol(L, 320, 600, 316, 30);

  // ----- bras levé, derrière : la main va s'abattre
  strates(L, lisse([[430, 230], [490, 206], [530, 214], [534, 170], [576, 152], [612, 186], [616, 270], [566, 322], [480, 330]]), 196, 36, { tours: [SABLE, dense(OCRE), dense(SABLE)], x: [420, 640] });
  const m = ici({ x: 548, y: 100, r: -14, s: 1.06 });
  L.verre(m(lisse([[-52, 24], [-46, -34], [0, -52], [50, -36], [58, 22], [36, 66], [-30, 68]])), SABLE, { plomb: 8, v: 1 });
  for (const [i, [x, y, r, h]] of [[-66, 22, 24, 76], [-38, 32, 12, 88], [-6, 36, 2, 86]].entries()) L.verre(ici({ x: m.c(x, y)[0], y: m.c(x, y)[1], r: r - 14, s: 1.06 })(plaque(0, 0, 34, h, 12)), i % 2 ? CREME : OCRE, { plomb: 6, v: 0 });
  L.verre(m(lisse([[40, -10], [66, 8], [62, 52], [40, 60], [30, 30]])), dense(OCRE), { plomb: 6, v: 1 });

  // ----- le torse : un pan de falaise, les épaules plus larges que tout
  strates(L, lisse([[196, 560, 1], [206, 470], [160, 390], [126, 320], [134, 236], [196, 180], [310, 158], [430, 176], [508, 232], [520, 320], [478, 400], [452, 470], [470, 560, 1]]), 226, 64, { plomb: 9, n: 5, tours: [SABLE, OCRE, CREME], x: [100, 540] });
  L.decoupe(lisse([[400, 176], [430, 176], [508, 232], [520, 320], [478, 400], [452, 470], [470, 560, 1], [400, 560, 1], [420, 420], [440, 300]]), (c) => c.verre("M380 150L560 150L560 580L380 580Z", OMBRE, { plomb: 0, op: 0.28 }), { plomb: 4 });

  // chapiteau pris dans l'épaule, un peu de lierre sec
  colonne(L, { x: 440, y: 226, h: 104, l: 50, r: 10, couleur: ["#FFF4DC", "#E6CFA8", "#AC8F86"], plomb: 6 });
  L.verre(lisse([[392, 226, 1], [408, 198], [450, 202], [492, 222], [510, 258, 1], [464, 262], [420, 250]]), SABLE, { plomb: 6, v: 0 });

  // ----- le sablier, serti dans la poitrine
  L.verre(plaque(330, 400, 116, 156, 20), OMBRE, { plomb: 7, v: 2 });
  L.verre(plaque(330, 400, 96, 136, 14), lueur(330, 400, 90, [[0, "#C8FFF4"], [0.6, "#3FB7B8"], [1, "#1F6E86"]]), { plomb: 3 });
  L.decoupe(lisse([[296, 344, 1], [364, 344, 1], [362, 368], [336, 398, 1], [362, 428], [364, 456, 1], [296, 456, 1], [298, 428], [324, 398, 1], [298, 368]]), (c) => {
    c.verre("M280 330L380 330L380 470L280 470Z", "givre", { plomb: 0, v: 0 });
    c.verre("M280 366L380 366L380 384L332 402L328 402L280 384Z", "miel", { plomb: 2.5, v: 0 });
    c.verre("M326 396L334 396L334 430L326 430Z", "or", { plomb: 0 });
    c.verre("M280 470L280 448Q330 414 380 448L380 470Z", "miel", { plomb: 2.5, v: 2 });
  }, { plomb: 5 });
  for (const y of [340, 460]) L.verre(plaque(330, y, 92, 18, 5), "laiton", { plomb: 5, v: 0 });
  for (const x of [288, 372]) L.verre(plaque(x, 400, 9, 108, 3), "laiton", { plomb: 3.5, v: 0 });

  // ----- la tête, petite, enfoncée entre les épaules
  const t = d.calque("tete");
  strates(t, lisse([[152, 210], [160, 128], [206, 84], [286, 74], [344, 104], [360, 176], [348, 250], [300, 292], [226, 296], [172, 266]]), 118, 48, { plomb: 9, n: 3, tours: [CREME, SABLE, OCRE], x: [130, 380], pente: -14 });
  // orbites et braises d'eau : deux lueurs turquoise
  t.verre(lisse([[166, 180, 1], [220, 176, 1], [222, 210], [196, 222], [170, 210]]), OMBRE, { plomb: 5, v: 2 });
  t.verre(lisse([[244, 176, 1], [320, 166, 1], [318, 208], [282, 224], [248, 210]]), OMBRE, { plomb: 5, v: 2 });
  const feu = (x, y, r) => {
    t.cercle(x, y, r, lueur(x, y, r, [[0, "#FFFFFF"], [0.45, "#B8FFF2"], [1, "#34C6C4"]]), { plomb: 3 });
  };
  feu(194, 200, 14);
  feu(276, 200, 18);
  // l'arcade : une seule dalle, de mauvaise humeur
  t.verre(poly([[146, 166], [176, 140], [232, 164], [330, 126], [346, 162], [286, 184], [232, 192], [164, 188]]), CREME, { plomb: 7, v: 0 });
  // la bouche : une faille d'où coule une barbe de sable
  t.verre(poly([[172, 246], [200, 238], [220, 248], [246, 236], [272, 246], [310, 232], [302, 262], [272, 274], [244, 264], [218, 276], [190, 264]]), OMBRE, { plomb: 5, v: 0 });
  for (const [x, y, l, w] of [[198, 262, 44, 11], [218, 266, 86, 13], [240, 262, 122, 16], [263, 268, 76, 13], [284, 262, 40, 10]]) t.verre(fuseau([[x, y], [x + 3, y + l * 0.5], [x - 2, y + l]], [w, w * 0.9, 4], 3), l > 80 ? CREME : SABLE, { plomb: 3.5, v: 2 });
  // cactus en fleur
  t.verre(lisse([[258, 96, 1], [252, 52], [274, 32], [296, 50], [294, 98, 1]]), "emeraude", { plomb: 6, v: 0 });
  t.verre(lisse([[290, 80, 1], [314, 80], [318, 56], [332, 56], [334, 86], [314, 100], [292, 98, 1]]), "emeraude", { plomb: 5, v: 1 });
  for (const x of [266, 282]) t.trait(`M${x} 50L${x + 2} 88`, { l: 2.5 });
  for (let i = 0; i < 5; i += 1) t.verre(meche([274, 36], [274 + (i - 2) * 13, 26], [274 + (i - 2) * 18, 8 + Math.abs(i - 2) * 9], 17, 1.2), "rose", { plomb: 3, v: 0 });

  // ----- bras proche : il tend la main, le sable file entre les doigts
  const b = d.calque("arme");
  strates(b, lisse([[196, 236], [214, 300], [190, 372], [156, 430], [92, 436], [50, 420], [58, 360], [88, 300], [112, 240], [150, 206]]), 268, 52, { plomb: 9, n: 3, tours: [SABLE, OCRE, CREME], x: [40, 220] });
  for (const [x, y, l, w] of [[52, 520, 78, 15], [84, 530, 68, 18], [122, 520, 76, 14]]) b.verre(fuseau([[x, y - 20], [x + 2, y + l * 0.5], [x, y + l]], [w, w * 0.8, w * 1.4], 3), CREME, { plomb: 4, v: 2 });
  b.verre(lisse([[34, 440], [44, 410], [100, 402], [158, 412], [172, 446], [152, 482], [90, 492], [42, 478]]), SABLE, { plomb: 8, v: 0 });
  for (const [i, [x, y, h]] of [[40, 500, 66], [74, 512, 78], [110, 510, 74], [143, 494, 60]].entries()) b.verre(plaque(x, y, 32, h, 12), i % 2 ? CREME : SABLE, { plomb: 6, v: 0 });

  // ----- la dune d'où il sort
  const s = d.calque("eclat");
  strates(s, lisse([[20, 602, 1], [76, 578], [150, 566], [214, 528], [300, 546], [390, 520], [470, 544], [540, 568], [600, 580], [630, 602, 1]]), 556, 24, { plomb: 7, n: 2, tours: [CREME, SABLE, OCRE], x: [0, 640] });
  s.verre(lisse([[214, 528, 1], [250, 552], [246, 580], [196, 602, 1], [170, 602, 1], [214, 570], [204, 548]]), nuance(OCRE, 0.2), { plomb: 4, v: 1 });
  s.verre(lisse([[390, 520, 1], [430, 548], [420, 578], [470, 602, 1], [436, 602, 1], [384, 574], [396, 548]]), nuance(OCRE, 0.2), { plomb: 4, v: 1 });
  for (const [x, y, r] of [[186, 344, 7], [500, 420, 8], [520, 380, 5], [172, 392, 5]]) s.verre(etoile(x, y, r, { creux: 0.7 }), CREME, { plomb: 2.5, v: 0 });
  return d.calques();
}
