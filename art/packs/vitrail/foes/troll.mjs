// Le troll des montagnes : énorme, mal réveillé, un toit de temple en guise de bonnet.
import { vitrail, lisse, nuance, poly, pose, plaque, rond, fuseau, oeilRond, ombreSol, fil, felures, rouage, plis, meche, TRAIT } from "../style.mjs";

const PEAU = ["#CBEDE2", "#79B8B2", "#477F8C"];
const VENTRE = ["#EAF6DC", "#A9CFB4", "#6B9F9A"];

/** Grosse main posée au sol, vue de face : dos de la main et quatre doigts. */
function patte(L, x, y, s, k, couleur) {
  const p = (d) => pose(d, { x, y, s, miroir: k < 0 });
  L.verre(p(lisse([[-40, -46], [0, -62], [42, -44], [50, 0], [34, 26], [-36, 26], [-52, -4]])), couleur, { plomb: 7, v: 0 });
  [[-38, 20, 26, 40], [-12, 26, 27, 44], [15, 25, 26, 42], [39, 17, 22, 36]].forEach(([fx, fy, l, h], i) => L.verre(p(plaque(fx, fy, l, h, 11)), nuance(couleur, i % 2 ? 0.05 : 0.22), { plomb: 5, v: 2 }));
  [[-38, 33], [-12, 41], [15, 39], [39, 29]].forEach(([fx, fy]) => L.verre(p(plaque(fx, fy, 14, 10, 4)), "lin", { plomb: 3, v: 0 }));
}

function pied(L, x, k, couleur) {
  const p = (d) => pose(d, { x, y: 600, miroir: k < 0 });
  L.verre(p(lisse([[-74, 0, 1], [-76, -30], [-44, -52], [40, -56], [58, -20], [56, 0, 1]])), couleur, { plomb: 7, v: 0 });
  for (const [i, tx] of [-58, -30, -3].entries()) {
    L.verre(p(rond(tx, -13, 16, 14)), nuance(couleur, 0.24), { plomb: 5, v: 0 });
    L.verre(p(rond(tx - 5, -8, 7, 6)), "lin", { plomb: 3, v: i });
  }
}

export function troll() {
  const d = vitrail({ w: 640, h: 640, lumiere: [220, 90, 620] });

  const dos = d.calque("cape");
  ombreSol(dos, 330, 598, 330, 34);
  // bras lointain
  dos.verre(fuseau([[500, 270], [578, 360], [582, 470], [566, 540]], [96, 92, 70, 62], 8), nuance(PEAU, -0.2), { plomb: 8, v: 1 });
  dos.trait(lisse([[560, 330], [586, 392], [560, 440]], false), { l: 4 });
  patte(dos, 566, 556, 0.96, -1, nuance(PEAU, -0.12));

  const corps = d.calque("corps");
  // jambes
  corps.verre(lisse([[222, 470, 1], [340, 480, 1], [336, 560], [322, 590, 1], [212, 590, 1], [206, 540]]), nuance(PEAU, -0.12), { plomb: 8, v: 1 });
  corps.verre(lisse([[388, 480, 1], [520, 450, 1], [522, 550], [508, 590, 1], [398, 590, 1], [388, 540]]), nuance(PEAU, -0.24), { plomb: 8, v: 1 });
  pied(corps, 280, 1, PEAU);
  pied(corps, 470, 1, nuance(PEAU, -0.1));
  // torse : un bloc de montagne taillé à facettes
  corps.decoupe(
    lisse([[176, 330], [240, 220], [360, 160], [480, 186], [560, 280], [566, 400], [520, 492], [400, 530], [260, 522], [184, 450]]),
    (c) => {
      c.verre("M0 0L640 0L640 640L0 640Z", PEAU, { plomb: 0, v: 0 });
      c.verre(poly([[640, 100], [470, 150], [500, 290], [470, 420], [540, 560], [640, 560]]), nuance(PEAU, -0.2), { plomb: 5, v: 1 });
      c.verre(poly([[640, 90], [470, 150], [500, 290], [640, 330]]), nuance(PEAU, 0.05), { plomb: 5, v: 0 });
      c.verre(lisse([[236, 370], [330, 340], [440, 372], [462, 450], [420, 560], [220, 560], [206, 450]]), VENTRE, { plomb: 5, v: 2 });
      // mousse sur l'épaule
      c.verre(lisse([[400, 150], [430, 214], [470, 196], [496, 250], [536, 238], [580, 300], [620, 200], [500, 120]]), "feuille", { plomb: 5, v: 0 });
    },
    { plomb: 9 },
  );
  corps.peint(`<path d="M322 418Q332 424 342 418" fill="none" stroke="${TRAIT}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`);

  const tenue = d.calque("tenue");
  plis(tenue, lisse([[196, 470, 1], [330, 496], [532, 452, 1], [526, 520, 1], [488, 540, 1], [470, 516, 1], [436, 566, 1], [398, 532, 1], [352, 580, 1], [318, 540, 1], [270, 560, 1], [246, 528, 1], [212, 534, 1]]), [[[262, 460], [256, 600]], [[330, 460], [338, 600]], [[408, 460], [420, 600]], [[476, 440], [494, 600]]], ["cuir", nuance("cuir", 0.2), nuance("cuir", -0.15)], { sens: "droite", plomb: 7 });
  fil(tenue, [[192, 468], [330, 494], [536, 450]], { l: 9, couleur: "lin" });
  rouage(tenue, { x: 330, y: 494, r: 30, nombre: 11, bras: 0, trou: "cuivre", plomb: 5 });

  // bras proche : il pend jusqu'au sol
  const bras = d.calque("arme");
  bras.verre(fuseau([[214, 330], [128, 392], [104, 480], [112, 540]], [104, 104, 76, 68], 8), PEAU, { plomb: 8, v: 0 });
  bras.trait(lisse([[92, 400], [112, 440], [146, 446]], false), { l: 4 });
  bras.verre(lisse([[150, 300], [214, 270], [262, 300], [236, 352], [196, 338], [176, 372], [146, 352]]), "feuille", { plomb: 6, v: 0 });
  patte(bras, 112, 556, 1.02, 1, PEAU);

  const t = d.calque("tete");
  // oreilles tombantes
  t.verre(lisse([[386, 232, 1], [440, 226], [500, 268, 1], [448, 290], [384, 288, 1]]), nuance(PEAU, -0.1), { plomb: 7, v: 1 });
  t.verre(lisse([[396, 246, 1], [436, 242], [474, 266, 1], [436, 274], [396, 272, 1]]), "corail", { plomb: 4, v: 1 });
  t.verre(lisse([[152, 246, 1], [104, 242], [70, 284, 1], [112, 296], [152, 292, 1]]), PEAU, { plomb: 7, v: 0 });
  t.decoupe(
    lisse([[156, 200], [206, 150], [290, 140], [368, 164], [402, 230], [400, 316], [352, 378], [262, 398], [176, 376], [138, 312], [138, 250]]),
    (c) => {
      c.verre("M0 0L640 0L640 640L0 640Z", nuance(PEAU, 0.12), { plomb: 0, v: 0 });
      c.verre(poly([[420, 120], [340, 190], [360, 300], [330, 400], [430, 420]]), nuance(PEAU, -0.14), { plomb: 5, v: 1 });
      c.verre(lisse([[120, 330, 1], [180, 326], [250, 340], [330, 322], [380, 300], [430, 330, 1], [400, 430, 1], [120, 430, 1]]), VENTRE, { plomb: 5, v: 2 });
    },
    { plomb: 9 },
  );
  // bouche qui bâille à demi, deux défenses
  t.decoupe(
    lisse([[170, 340, 1], [214, 334], [262, 344], [320, 328], [362, 318, 1], [350, 352], [270, 374], [196, 366]]),
    (c) => {
      c.verre("M0 0L640 0L640 640L0 640Z", ["#C25A72", "#8E3558", "#5E2448"], { plomb: 0, v: 2 });
      c.verre(lisse([[210, 380], [230, 354], [276, 350], [310, 360], [330, 386]]), "corail", { plomb: 4, v: 0 });
    },
    { plomb: 6 },
  );
  t.verre("M186 366L194 322Q200 312 206 324L216 370Z", "lin", { plomb: 5, v: 0 });
  t.verre("M318 366L330 310Q337 300 343 312L348 352Z", "lin", { plomb: 5, v: 0 });
  // yeux gris énormes, lourds de sommeil
  const y = { iris: ["#EEF4FB", "#A9BACF", "#66799A"], peau: PEAU, blanc: "lin", plomb: 5 };
  oeilRond(t, { ...y, x: 196, y: 252, r: 37, paupiere: 0.5, bas: 0.1, pente: 0.12, regard: [-0.35, 0.1] });
  oeilRond(t, { ...y, x: 312, y: 248, r: 44, paupiere: 0.28, bas: 0.06, pente: -0.1, regard: [-0.45, 0.1] });
  // nez, arcades de mousse
  t.verre(lisse([[240, 236], [262, 238], [280, 280], [286, 316], [250, 332], [214, 318], [222, 278]]), nuance(PEAU, 0.05), { plomb: 6, v: 0 });
  t.verre(lisse([[228, 302], [252, 296], [276, 304], [270, 324], [250, 330], [226, 322]]), ["#F6CDBE", "#D9998F", "#A96C74"], { plomb: 4, v: 0 });
  t.peint(`<path d="M232 320Q240 312 246 321M256 321Q264 312 271 319" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>`);
  t.verre(meche([236, 206], [186, 196], [140, 236], 30, 1.1), "feuille", { plomb: 5, v: 0 });
  t.verre(meche([252, 200], [324, 172], [384, 214], 32, 1.1), nuance("feuille", -0.1), { plomb: 5, v: 1 });

  // Le toit du temple, posé de travers
  const toit = d.calque("accessoire");
  const q = (x) => pose(x, { x: 270, y: 164, r: -7, s: 0.94 });
  toit.verre(q("M130 -4L128 -34L206 -52L216 -20Z"), nuance("pierre", -0.3), { plomb: 7, v: 1 });
  plis(toit, q("M0 -136L70 -150L216 -52L136 -34Z"), [[[40, -150], [160, -30]], [[62, -150], [188, -44]]].map((l) => l.map(([a, b]) => q(`M${a} ${b}`).slice(1).split(" ").map(Number))), ["corail", nuance("corail", 0.2), nuance("corail", -0.15)], { sens: "bas", plomb: 7 });
  toit.verre(q("M-142 -30L0 -142L142 -30Z"), "pierre", { plomb: 8, v: 0 });
  toit.verre(q("M-100 -38L0 -116L100 -38Z"), nuance("pierre", -0.2), { plomb: 5, v: 2 });
  toit.verre(q("M-152 -34L136 -34L150 -34L146 -4L96 -4L84 8L66 -4L-110 -4L-122 6L-138 -4L-152 -4Z"), nuance("pierre", 0.2), { plomb: 8, v: 0 });
  for (const x of [-92, -30, 32, 94]) toit.trait(q(`M${x} -32L${x} -6`), { l: 4 });
  // une horloge arrêtée au fronton
  toit.verre(q(rond(0, -66, 26)), "laiton", { plomb: 5, v: 0 });
  toit.verre(q(rond(0, -66, 18)), "lin", { plomb: 3, v: 2 });
  toit.peint(`<path d="${q("M0 -66L0 -78M0 -66L10 -60")}" stroke="#3A4A8C" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  toit.verre(q("M-152 -6L-142 -40Q-128 -50 -118 -36L-104 -44L-96 -26L-108 -12L-118 10L-128 -4L-138 14Z"), "feuille", { plomb: 5, v: 0 });
  felures(toit, [[[62, -112], [48, -92], [58, -76], [40, -56], [52, -40]].map(([a, b]) => q(`M${a} ${b}`).slice(1).split(" ").map(Number))], { l: 2.6 });
  // un oiseau y a fait son nid et n'a rien remarqué
  const o = (x) => pose(x, { x: 206, y: 74, r: -14 });
  toit.verre(o("M22 -2L48 -14L42 6Z"), "azur", { plomb: 4, v: 0 });
  toit.verre(o(lisse([[-26, -14], [-14, -30], [4, -26], [14, -10], [28, 0], [10, 18], [-12, 16], [-22, 0]])), "azur", { plomb: 5, v: 0 });
  toit.verre(o("M-24 -18L-40 -10L-24 -6Z"), "miel", { plomb: 3, v: 0 });
  toit.verre(o("M0 -6Q18 -6 24 4Q8 12 -2 4Z"), "nuit", { plomb: 3, v: 0 });
  toit.peint(`<path d="${o("M-18 -16Q-14 -12 -10 -16")}" stroke="${TRAIT}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  return d.calques();
}
