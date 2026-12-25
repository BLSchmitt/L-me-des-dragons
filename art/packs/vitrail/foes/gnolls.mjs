// Les gnolls : trois pillards hyènes sortis d'une cuisine. Le chef porte la marmite, le petit s'abrite derrière le
// couvercle, le gros ramène le butin. Ils attaquent à toute heure, sauf celles des repas.
import { vitrail, lisse, nuance, poly, rond, plaque, ombreSol, pose, ruban, montre, dents, felures } from "../style.mjs";
import { ici, taille, traits, patte, griffes, oeil, touffes, membre, boudin } from "./etabli.mjs";

const FAUVE = ["#FFD79C", "#EE9A4D", "#B8632F"];
const SABLE = ["#FFEBC2", "#E2BC80", "#A87E50"];
const ROUX = ["#FFBF93", "#D9703F", "#97412A"];
const CREME = ["#FFF6DE", "#F9DDAE", "#DDAE78"];
const BRUN = ["#A8755A", "#6E4636", "#4C2D28"];
const ROSE = ["#FFDCCB", "#F4A992", "#CC7468"];
const TRUFFE = ["#8A5E6A", "#573647", "#3C2436"];
const GUEULE = ["#C25A72", "#8E3558", "#5E2448"];
const dense = (c) => nuance(c, -0.2);

/** Tête de hyène, de trois quarts vers la gauche, gueule ouverte sur un rire. */
function tete(L, o, { poil, regard = [-0.5, 0.2], paupieres = [0.36, 0.3], pente = 0.3, rire = 1, langue = false, coiffe = null }) {
  const p = ici(o);
  // oreille lointaine, crinière, oreille proche
  L.verre(p(lisse([[-52, -66, 1], [-74, -120], [-60, -168], [-22, -160], [2, -82, 1]])), dense(poil), { plomb: 6, v: 1 });
  L.verre(p(lisse([[-44, -78, 1], [-58, -118], [-48, -146], [-26, -138], [-14, -84, 1]])), ROSE, { plomb: 3.5, v: 1 });
  touffes(L, [[-14, -72, -96, 62, 44], [20, -74, -72, 66, 46], [84, -20, 0, 52, 44], [74, -52, -28, 58, 46]].map(([x, y, a, h, l]) => [...p.c(x, y), a + (o.r ?? 0), h * p.s, l * p.s]), [nuance(BRUN, 0.12), BRUN]);
  const oreille = () => {
    L.verre(p(lisse(coiffe ? [[16, -74, 1], [36, -132], [74, -168], [92, -146, 1], [110, -172, 1], [128, -140], [118, -112, 1], [136, -98, 1], [104, -52], [72, -30, 1]] : [[16, -74, 1], [36, -132], [78, -170], [118, -160], [132, -116], [106, -56], [72, -30, 1]])), poil, { plomb: 6.5, v: 0 });
    L.verre(p(lisse([[36, -74, 1], [54, -124], [84, -142], [106, -128], [108, -104], [92, -66], [70, -46, 1]])), ROSE, { plomb: 3.5, v: 0 });
  };
  if (!coiffe) oreille();
  // mâchoire du bas, fond de gueule
  L.verre(p(lisse([[-10, 40, 1], [-62, 58 + 20 * rire], [-104, 62 + 22 * rire], [-122, 48 + 20 * rire], [-114, 74 + 26 * rire], [-70, 92 + 24 * rire], [-14, 98], [30, 78, 1]])), CREME, { plomb: 6, v: 2 });
  L.verre(p(poly([[6, 30], [-120, 34], [-112, 54 + 20 * rire], [-60, 66 + 22 * rire], [-4, 74]])), GUEULE, { plomb: 4, v: 0 });
  if (langue) L.verre(p(lisse([[-20, 62, 1], [-60, 60], [-98, 78], [-112, 118], [-94, 136], [-74, 120], [-66, 94], [-28, 86, 1]])), "corail", { plomb: 4.5, v: 0 });
  else L.verre(p(lisse([[-10, 66, 1], [-46, 54], [-90, 62], [-104, 60 + 18 * rire, 1], [-60, 70 + 20 * rire, 1]])), "corail", { plomb: 3.5, v: 0 });
  for (const [x, h] of [[-104, 26], [-78, 17]]) L.verre(p(poly([[x - 9, 58 + 18 * rire], [x, 58 + 18 * rire - h], [x + 9, 60 + 19 * rire]])), "lin", { plomb: 3, v: 0 });
  // crâne et museau
  taille(
    L,
    p(lisse([[14, -92], [-34, -86], [-66, -58], [-84, -26], [-116, -14], [-140, 4], [-142, 28], [-126, 46], [-86, 46], [-40, 44], [-4, 58], [14, 84], [52, 78], [84, 40], [96, -10], [74, -64]])),
    poil,
    [
      [p(lisse([[-160, 0, 1], [-96, 2], [-46, 22], [2, 30], [40, 60], [60, 110, 1], [-160, 110, 1]])), CREME, { v: 2 }],
      [p(poly([[30, -110], [58, -40], [48, 20], [70, 100], [140, 40], [120, -100]])), dense(poil), { v: 1 }],
      [p(lisse([[-100, -30], [-74, -58], [-34, -62], [0, -40], [2, -10], [-28, 8], [-66, 2], [-92, -8]])), nuance(BRUN, 0.12), { plomb: 3 }],
    ],
    { plomb: 6.5, pli: 3.5 },
  );
  L.verre([[42, -34, 10], [62, -8, 8], [56, 24, 9], [28, 8, 6], [22, -66, 7]].map(([x, y, r]) => p(rond(x, y, r, r * 0.8))).join(""), BRUN, { plomb: 0, v: 0 });
  // crocs du haut, truffe
  for (const [x, h] of [[-122, 24], [-92, 16], [-58, 20]]) L.verre(p(poly([[x - 9, 42], [x, 42 + h], [x + 10, 42]])), "lin", { plomb: 3, v: 0 });
  L.verre(p(lisse([[-118, -14], [-138, -14], [-156, 0], [-152, 20], [-136, 24], [-116, 8]])), TRUFFE, { plomb: 4.5, v: 0 });
  // yeux
  const [x1, y1] = p.c(-76, -30);
  const [x2, y2] = p.c(-30, -26);
  oeil(L, x1, y1, 17 * p.s, { peau: BRUN, paupiere: paupieres[0], pente: -pente, regard, plomb: 3.5 });
  oeil(L, x2, y2, 24 * p.s, { peau: BRUN, paupiere: paupieres[1], pente, regard, plomb: 4 });
  if (coiffe) {
    coiffe(p);
    oreille();
  }
  return p;
}

export function gnolls() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 80, 620], entier: true });
  const fond = d.calque("cape");
  ombreSol(fond, 330, 598, 320, 30);
  const [F, S, R] = [dense(FAUVE), dense(SABLE), dense(ROUX)];

  // ----- Le chef, au milieu, derrière : grand, voûté, une marmite sur le crâne, une fourchette à rôtir
  const a = d.calque("corps");
  a.verre(boudin([[410, 440], [462, 440], [474, 390]], [28, 24, 26]), BRUN, { plomb: 6, v: 1 });
  membre(a, [[378, 430], [404, 500], [372, 548], [386, 586]], [74, 58, 32, 32], F, { v: 1 });
  patte(a, 376, 600, 74, F);
  membre(a, [[316, 440], [284, 506], [320, 552], [300, 586]], [78, 60, 34, 34], FAUVE);
  patte(a, 288, 600, 80, FAUVE);
  // crinière le long du dos voûté
  touffes(a, [[392, 210, -30, 62, 46], [412, 246, -8, 60, 46], [420, 288, 12, 56, 44], [418, 330, 24, 48, 40]], [nuance(BRUN, 0.12), BRUN]);
  taille(a, lisse([[272, 256], [320, 208], [392, 214], [428, 290], [408, 380], [410, 450], [350, 474], [290, 456], [280, 380], [262, 310]]), FAUVE, [
    [lisse([[250, 250], [296, 262], [324, 320], [322, 400], [338, 480], [260, 480]]), CREME, { v: 2 }],
    [poly([[406, 200], [380, 290], [390, 380], [374, 480], [440, 480], [440, 220]]), F, { v: 1 }],
  ]);
  a.verre([[352, 280, 10], [366, 318, 8], [348, 352, 9], [362, 392, 7]].map(([x, y, r]) => rond(x, y, r, r * 0.8)).join(""), BRUN, { plomb: 0, v: 0 });
  // torchon à carreaux en guise de pagne
  taille(a, lisse([[278, 430, 1], [350, 446], [414, 428, 1], [420, 506, 1], [386, 486, 1], [364, 528, 1], [334, 494, 1], [306, 524, 1], [278, 494, 1]]), "rubis", [
    [poly([[304, 420], [330, 420], [332, 540], [308, 540]]), "lin"], [poly([[362, 420], [386, 420], [392, 540], [368, 540]]), "lin"],
    [poly([[260, 472], [430, 468], [430, 486], [260, 490]]), "lin", { op: 0.6 }],
  ], { plomb: 6, pli: 3 });
  a.verre(ruban([276, 432], [346, 452], [416, 430], 18), "cuir", { plomb: 5, v: 0 });
  // la fourchette à rôtir
  a.verre(ruban([232, 600], [224, 360], [214, 150], 17, 15), "bois", { plomb: 6, v: 3 });
  a.verre(lisse([[166, 34, 1], [176, 40, 1], [184, 104], [204, 118, 1], [206, 24, 1], [217, 24, 1], [221, 118, 1], [240, 102], [244, 34, 1], [255, 34, 1], [254, 112], [234, 146], [226, 172, 1], [204, 172, 1], [196, 146], [170, 118]]), "acier", { plomb: 6, v: 0 });
  a.verre(plaque(215, 176, 32, 20, 4), "laiton", { plomb: 5, v: 0 });

  const t = d.calque("tete");
  membre(t, [[318, 272], [282, 346], [232, 318]], [60, 50, 36], FAUVE);
  griffes(t, 222, 300, 62, FAUVE);
  tete(t, { x: 326, y: 190, s: 0.84, r: -4 }, {
    poil: FAUVE, paupieres: [0.34, 0.3],
    // la marmite, de travers ; une oreille déchirée est passée par le trou
    coiffe: () => {
      const q = ici({ x: 322, y: 104, r: -9, s: 0.9 });
      taille(t, q(lisse([[-86, 4, 1], [-88, -44], [-62, -78], [0, -88], [62, -78], [88, -44], [86, 4, 1], [0, 16]])), "acier", [
        [q(poly([[-40, -120], [-24, -30], [-34, 40], [-120, 40], [-120, -120]])), nuance("acier", 0.4)],
        [q(poly([[26, -120], [34, -30], [28, 40], [130, 40], [130, -120]])), dense("acier"), { v: 1 }],
      ]);
      t.verre(q(plaque(0, 6, 190, 20, 8)), "acier", { plomb: 6, v: 0 });
      t.verre(q("M-14 -84Q-26 -116 0 -118Q26 -116 14 -84L4 -84Q12 -106 0 -106Q-12 -106 -4 -84Z"), "laiton", { plomb: 4.5, v: 0 });
    },
  });

  // ----- Le gros, à droite : le sac du butin sur le dos, un jambon dans le poing
  const g = d.calque("tenue");
  taille(g, lisse([[486, 236, 1], [470, 180], [500, 140], [560, 132], [618, 170], [630, 260], [620, 370], [570, 410], [510, 380]]), "lin", [
    [poly([[596, 120], [590, 240], [604, 420], [660, 420], [660, 120]]), nuance("lin", -0.25), { v: 1 }],
  ]);
  g.verre(pose(dents(0, 0, 32, 10, 8), { x: 590, y: 142, r: 10 }), "laiton", { plomb: 4.5, v: 0 });
  g.cercle(590, 142, 14, "ambre", { plomb: 3 });
  g.verre(lisse([[500, 158, 1], [520, 140], [560, 130], [600, 150], [622, 184, 1], [580, 190], [530, 186]]), nuance("lin", 0.35), { plomb: 5, v: 0 });
  montre(g, { x: 590, y: 318, r: 26, tour: 14, heure: [120, 0] });
  membre(g, [[540, 480], [566, 530], [560, 580]], [90, 66, 46], S, { v: 1 });
  patte(g, 550, 600, 88, S);
  membre(g, [[466, 490], [454, 540], [456, 580]], [92, 68, 48], SABLE);
  patte(g, 444, 600, 92, SABLE);
  taille(g, lisse([[420, 388], [470, 340], [544, 350], [592, 410], [600, 480], [560, 544], [490, 558], [430, 530], [404, 464]]), SABLE, [
    [lisse([[380, 420], [440, 400], [500, 430], [516, 490], [490, 580], [380, 580]]), CREME, { v: 2 }],
    [poly([[560, 330], [546, 420], [572, 500], [540, 580], [640, 580], [640, 330]]), S, { v: 1 }],
  ], { plomb: 7.5 });
  g.verre(ruban([420, 420], [470, 424], [570, 372], 20), "cuir", { plomb: 5, v: 0 });
  traits(g, ["M462 506Q470 512 478 506"], 5, "#4A2A1C", 0.6);
  const t2 = d.calque("cheveux");
  tete(t2, { x: 496, y: 318, s: 0.78, r: 4 }, { poil: SABLE, paupieres: [0.5, 0.46], pente: 0.16, rire: 0.7, langue: true });
  const j = ici({ x: 384, y: 428, r: -28, s: 1.06 });
  t2.verre(j(plaque(0, 74, 15, 74, 4)), "lin", { plomb: 4, v: 0 });
  t2.verre(j(lisse([[0, -52], [34, -38], [48, 0], [28, 40], [0, 56], [-28, 40], [-48, 0], [-34, -38]])), ["#F2B06A", "#C26F38", "#8A4527"], { plomb: 6.5, v: 0 });
  t2.verre(j(rond(-4, -10, 37, 33)), "lin", { plomb: 4, v: 0 });
  t2.verre(j(rond(-4, -10, 28, 24)), ["#FFB8AE", "#F0807C", "#C9505C"], { plomb: 0, v: 0 });
  t2.verre(j(rond(0, -10, 9, 8)), "lin", { plomb: 3, v: 0 });
  membre(t2, [[562, 424], [532, 494], [440, 500]], [60, 54, 38], SABLE);
  griffes(t2, 418, 492, 60, SABLE, { r: -28 });

  // ----- Le petit, devant à gauche : il charge, caché derrière son couvercle, la louche haute
  const b = d.calque("accessoire");
  b.verre(ruban([66, 440], [54, 380], [50, 300], 13, 12), "acier", { plomb: 5, v: 3 });
  b.verre(lisse([[14, 264, 1], [84, 256, 1], [82, 292], [54, 310], [24, 298]]), "acier", { plomb: 6, v: 0 });
  b.verre(pose(rond(0, 0, 35, 9), { x: 49, y: 260, r: -6 }), dense("acier"), { plomb: 4.5, v: 0 });
  membre(b, [[150, 450], [104, 440], [76, 412]], [46, 38, 30], R);
  griffes(b, 64, 398, 50, ROUX, { r: 6 });
  b.verre(boudin([[222, 510], [258, 510], [264, 470]], [26, 22, 26]), BRUN, { plomb: 5.5, v: 1 });
  membre(b, [[196, 520], [224, 556], [206, 586]], [62, 44, 30], R, { v: 1 });
  patte(b, 200, 600, 64, R);
  membre(b, [[150, 530], [128, 560], [128, 586]], [60, 44, 32], ROUX);
  patte(b, 118, 600, 66, ROUX);
  taille(b, lisse([[122, 446], [166, 428], [214, 446], [230, 500], [212, 548], [160, 562], [116, 538], [108, 490]]), ROUX, [
    [poly([[200, 420], [190, 490], [204, 570], [250, 570], [250, 420]]), R, { v: 1 }],
  ]);
  tete(b, { x: 164, y: 400, s: 0.72, r: -6 }, { poil: ROUX, paupieres: [0.16, 0.12], pente: 0.26, regard: [-0.6, 0], rire: 0.9 });
  b.cercle(92, 520, 62, "cuivreRouge", { plomb: 7, v: 0 });
  b.cercle(92, 520, 47, "cuivre", { plomb: 4, v: 2 });
  b.verre(plaque(92, 520, 40, 14, 6), "laiton", { plomb: 4.5, v: 0 });
  felures(b, [[[122, 480], [112, 494], [124, 504]]], { l: 2.4 });
  return d.calques();
}
