// La meute : le vieux chef, tout en crocs ; un grand blanc coiffé du chapeau d'un archer ; un jeune qui a gardé la flèche.
import { vitrail, lisse, nuance, poly, ombreSol, plume, rocher } from "../style.mjs";
import { ici, taille, patte, oeil, touffes, membre, boudin } from "./etabli.mjs";

const ARDOISE = ["#CBDCF2", "#7E9AC6", "#48618F"];
const BLANC = ["#FFFFFF", "#DCE6F4", "#9DB0D0"];
const BISTRE = ["#EBCBA4", "#B58A66", "#7A5546"];
const CREME = ["#FFFDF4", "#F4E8D2", "#CDB9A4"];
const TRUFFE = ["#6C6A9A", "#3E3B66", "#292548"];
const GUEULE = ["#C25A72", "#8E3558", "#5E2448"];
const dense = (c) => nuance(c, -0.2);

/** Tête de loup, trois quarts gauche : oreilles droites, collerette en pointes, long museau. */
function tete(L, o, { poil, clair = CREME, iris = "miel", paupieres = [0.34, 0.32], pente = 0.34, regard = [-0.6, 0.1], gueule = 1, chapeau = null, masque = dense(poil), grand = 1 }) {
  const p = ici(o);
  L.verre(p(lisse([[-50, -58, 1], [-56, -112], [-40, -156, 1], [-14, -120], [4, -74, 1]])), dense(poil), { plomb: 6, v: 1 });
  // collerette
  L.verre(p(lisse([[20, -80], [74, -78], [92, -40], [128, -34, 1], [112, 2], [138, 24, 1], [108, 42], [120, 78, 1], [80, 78], [74, 118, 1], [40, 96], [20, 128, 1], [-2, 92], [-30, 96, 1], [-24, 40]])), clair, { plomb: 6.5, v: 1 });
  if (!chapeau) {
    L.verre(p(lisse([[14, -70, 1], [22, -122], [48, -166, 1], [76, -122], [84, -44, 1]])), poil, { plomb: 6.5, v: 0 });
    L.verre(p(lisse([[30, -70, 1], [34, -112], [48, -140, 1], [62, -110], [68, -54, 1]])), ["#F2D3D6", "#C9929F", "#8C5C78"], { plomb: 3.5, v: 0 });
  }
  if (gueule > 0) {
    L.verre(p(lisse([[-10, 42, 1], [-70, 52 + 14 * gueule], [-122, 44 + 18 * gueule, 1], [-116, 66 + 20 * gueule], [-70, 76 + 20 * gueule], [-16, 78, 1]])), clair, { plomb: 6, v: 2 });
    L.verre(p(poly([[4, 26], [-134, 26], [-118, 48 + 16 * gueule], [-66, 58 + 16 * gueule], [-8, 60]])), GUEULE, { plomb: 4, v: 0 });
    for (const [x, h] of [[-108, 24], [-84, 15], [-62, 13]]) L.verre(p(poly([[x - 8, 50 + 15 * gueule], [x, 50 + 15 * gueule - h], [x + 9, 52 + 15 * gueule]])), "givre", { plomb: 2.5, v: 0 });
  }
  taille(
    L,
    p(lisse([[14, -84], [-34, -76], [-64, -44], [-104, -28], [-150, -22], [-160, 0], [-148, 26], [-110, 36], [-60, 34], [-16, 46], [18, 72], [50, 62], [76, 20], [80, -34], [54, -72]])),
    poil,
    [
      [p(lisse([[-180, 8, 1], [-100, 2], [-56, 8], [-22, 14], [12, 6], [40, -20], [100, -30, 1], [100, 100, 1], [-180, 100, 1]])), clair, { v: 2 }],
      [p(poly([[2, -110], [14, -40], [-6, -8], [50, -10], [110, -40], [100, -110]])), masque, { v: 1 }],
    ],
    { plomb: 6.5, pli: 3.5 },
  );
  for (const [x, h] of gueule > 0 ? [[-134, 26], [-104, 15], [-78, 13], [-50, 18]] : [[-124, 17]]) L.verre(p(poly([[x - 8, 28], [x, 30 + h], [x + 9, 30]])), "givre", { plomb: 2.5, v: 0 });
  L.verre(p(lisse([[-134, -30], [-154, -32], [-170, -18], [-164, 2], [-148, 8], [-132, -6]])), TRUFFE, { plomb: 4.5, v: 0 });
  const [x1, y1] = p.c(-66, -24);
  const [x2, y2] = p.c(-18, -22);
  oeil(L, x1, y1, 14 * grand * p.s, { iris, peau: masque, paupiere: paupieres[0], pente: -pente, regard, plomb: 3.5 });
  oeil(L, x2, y2, 20 * grand * p.s, { iris, peau: masque, paupiere: paupieres[1], pente, regard, plomb: 4 });
  if (chapeau) chapeau(p);
  return p;
}

export function loups() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 80, 620], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 598, 316, 30);

  // ----- Le grand blanc, derrière, monté sur un rocher
  const a = d.calque("corps");
  rocher(a, 420, 500, 150, 130, ["#D9DCEB", "#9FA6C6", "#666B98"], { forme: 2, plomb: 7 });
  a.verre(boudin([[520, 330], [586, 300], [606, 220], [580, 170]], [44, 66, 56, 16], 6), BLANC, { plomb: 7, v: 1 });
  membre(a, [[508, 330], [530, 390], [506, 430]], [84, 50, 32], dense(BLANC), { v: 1 });
  membre(a, [[376, 320], [372, 390], [372, 424]], [64, 40, 32], dense(BLANC), { v: 1 });
  taille(a, lisse([[330, 220], [390, 200], [470, 232], [536, 270], [552, 330], [510, 380], [420, 372], [350, 350], [322, 290]]), BLANC, [
    [lisse([[300, 300], [380, 330], [470, 336], [570, 340], [560, 420], [300, 420]]), dense(BLANC), { v: 1 }],
    [poly([[440, 180], [456, 260], [500, 330], [600, 330], [600, 180]]), nuance(BLANC, -0.1), { v: 1 }],
  ]);
  patte(a, 500, 446, 60, dense(BLANC));
  tete(a, { x: 360, y: 176, s: 0.84, r: 3 }, {
    poil: BLANC, clair: ["#FFFFFF", "#EEF3FA", "#BCCBE2"], masque: ["#C3D0EA", "#8EA2CC", "#5C6FA2"], iris: "turquoise", gueule: 0, paupieres: [0.42, 0.4], pente: 0.2,
    chapeau: (p) => {
      // le chapeau de l'archer, une oreille dehors
      a.verre(p(lisse([[-34, -76, 1], [-14, -150], [36, -172], [84, -132], [96, -60, 1]])), "emeraude", { plomb: 6.5, v: 0 });
      a.verre(p(lisse([[-116, -46, 1], [-60, -84], [20, -98], [100, -76], [140, -20, 1], [70, -52], [0, -66], [-60, -56]])), nuance("emeraude", 0.2), { plomb: 6, v: 0 });
      a.verre(p("M-32 -86Q24 -110 92 -78L94 -94Q26 -126 -28 -102Z"), "cuir", { plomb: 4.5, v: 0 });
      plume(a, p.c(74, -96), p.c(140, -190), p.c(210, -156), 34, "rubis", { bout: "miel" });
    },
  });

  // ----- Le chef, devant : bas sur pattes, l'échine en brosse
  const b = d.calque("tete");
  b.verre(boudin([[396, 440], [450, 452], [470, 520], [440, 560]], [40, 58, 50, 14], 6), dense(ARDOISE), { plomb: 7, v: 1 });
  membre(b, [[372, 470], [398, 520], [366, 552], [374, 586]], [88, 58, 32, 32], dense(ARDOISE), { v: 1 });
  patte(b, 362, 600, 70, dense(ARDOISE));
  membre(b, [[204, 480], [218, 540], [214, 584]], [60, 42, 34], dense(ARDOISE), { v: 1 });
  patte(b, 206, 600, 68, dense(ARDOISE));
  touffes(b, [[250, 350, -64, 58, 46], [286, 352, -52, 54, 44], [320, 366, -44, 48, 42], [352, 384, -34, 42, 40]], [dense(ARDOISE), ARDOISE]);
  taille(b, lisse([[180, 380], [240, 340], [320, 352], [390, 390], [420, 450], [404, 510], [340, 520], [260, 520], [190, 500], [166, 440]]), ARDOISE, [
    [lisse([[150, 470], [230, 468], [310, 486], [430, 500], [430, 560], [150, 560]]), CREME, { v: 2 }],
    [poly([[300, 330], [316, 400], [380, 470], [450, 500], [450, 330]]), dense(ARDOISE), { v: 1 }],
  ]);
  membre(b, [[166, 470], [146, 530], [148, 584]], [68, 46, 36], ARDOISE);
  patte(b, 140, 600, 76, ARDOISE);
  tete(b, { x: 190, y: 372, s: 1.06, r: -4 }, { poil: ARDOISE, gueule: 1.1, paupieres: [0.4, 0.36], pente: 0.42 });
  // une vieille balafre
  b.trait(lisse([[214, 316], [204, 334], [208, 352]], false), { l: 3 });
  // ----- Le jeune, assis devant à droite : fier de sa flèche
  const g = d.calque("cheveux");
  g.verre(boudin([[556, 570], [598, 560], [606, 500], [590, 470]], [34, 46, 38, 12], 5), dense(BISTRE), { plomb: 6, v: 1 });
  taille(g, lisse([[462, 440], [506, 420], [552, 450], [580, 520], [572, 584], [520, 596], [470, 580], [452, 520]]), BISTRE, [
    [lisse([[430, 440], [480, 450], [498, 510], [486, 610], [430, 610]]), CREME, { v: 2 }],
  ]);
  membre(g, [[546, 530], [530, 566], [552, 580]], [76, 60, 34], BISTRE, { v: 1 });
  patte(g, 530, 600, 66, BISTRE);
  membre(g, [[480, 500], [470, 550], [470, 584]], [42, 34, 30], BISTRE);
  patte(g, 464, 600, 54, BISTRE);
  tete(g, { x: 508, y: 408, s: 0.74, r: -5 }, { poil: BISTRE, iris: "miel", gueule: 0, paupieres: [0, 0], regard: [-0.3, -0.2], grand: 1.35 });
  // la flèche dans la gueule
  const q = ici({ x: 424, y: 434, r: -10 });
  g.verre(q("M-84 -4L70 -4L70 4L-84 4Z"), "bois", { plomb: 4, v: 0 });
  g.verre(q("M-80 -12L-112 0L-80 12Z"), "acier", { plomb: 4, v: 0 });
  for (const k of [-1, 1]) g.verre(q(poly([[44, 0], [58, k * 15], [92, k * 15], [78, 0]])), "rubis", { plomb: 3.5, v: 0 });

  return d.calques();
}
