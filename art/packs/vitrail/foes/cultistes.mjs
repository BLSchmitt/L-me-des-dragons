// Les sectateurs : un cercle, une lueur verte qui les regarde tous. Le petit n'y voit rien sous sa capuche ; celui de
// droite relit la page des instructions.
import { vitrail, lisse, nuance, poly, rond, ombreSol, meche, lueur, melange, dents, goutte, plaque, TRAIT } from "../style.mjs";
import { ici, taille, halo, griffes, membre } from "./etabli.mjs";

const [FX, FY] = [286, 430]; // le cœur de la lueur
const OMBRE = ["#4B3F78", "#33295A", "#241D45"];
const OS = ["#FFFDF0", "#F0E3C4", "#C4AC94"];
/** Une robe : la même lueur verte la traverse, d'autant plus vive qu'elle est près du feu. */
const robe = (franc, dense) => lueur(FX, FY, 380, [[0.12, "#C9FFB8"], [0.36, melange("#5FD08A", franc, 0.45)], [0.62, franc], [1, dense]]);
const PRUNE = [robe("#8A5BB0", "#4E3380"), robe("#6E4696", "#40296C")];
const VERT = [robe("#3E8F86", "#1F5570"), robe("#2F7478", "#1A4562")];
const LIE = [robe("#A84A7C", "#642A62"), robe("#8A3A6E", "#502257")];

/**
 * Un fidèle en repère local : 0;0 entre les yeux, le sol à y = h. cape : [clair, dense] ; pointe : bout de la capuche.
 */
function fidele(L, o, { h, large, drap, pointe, visage, creux = 1 }) {
  const p = ici(o);
  taille(L, p(lisse([[-38, 44, 1], [-large * 0.62, 90], [-large * 0.8, h * 0.6], [-large, h, 1], [-large * 0.45, h - 10], [0, h, 1], [large * 0.5, h - 10], [large, h, 1], [large * 0.84, h * 0.55], [large * 0.66, 90], [48, 40, 1]])), drap[0], [
    [p(poly([[14, 0], [20, h * 0.5], [large * 0.34, h + 20], [large * 2, h + 20], [large * 2, 0]])), drap[1], { v: 1 }],
    [p(poly([[-14, 60], [-large * 0.2, h * 0.5], [-large * 0.36, h + 20], [large * 0.02, h + 20], [2, h * 0.5]])), drap[1], { v: 0 }],
  ], { plomb: 7, pli: 4 });
  L.verre(p(lisse([[-52, -14], [-30, -56], [16, -58], [42, -16], [38, 34], [0, 62], [-42, 46]])), OMBRE, { plomb: 5, v: 2 });
  visage?.(p);
  taille(L, p(lisse([[-66, 10, 1], [-66, -44], [-36, -88], ...pointe, [66, -50], [78, 10], [66, 72, 1], [22, 84, 1], [44, 34], [38, -18], [12, -48], [-28, -46], [-50, -10]])), drap[0], [
    [p(poly([[10, -200], [14, -46], [44, -10], [40, 110], [160, 110], [160, -200]])), drap[1], { v: 1 }],
  ], { plomb: 7, pli: 4 });
  return p;
}
const yeux = (L, p, { regard = -4, l = 10, ouvert = 1, couleur = ["#FFFFFF", "#D8FFB0", "#7BE08A"] } = {}) => {
  for (const [x, r] of [[-28, l * 0.86], [8, l]]) {
    L.verre(p(rond(x, -2, r, r * 1.1 * ouvert)), couleur, { plomb: 3, v: 0 });
    L.verre(p(rond(x + regard, -1, r * 0.36, r * 0.5 * ouvert)), OMBRE, { plomb: 0 });
  }
};
/** Manche large et main d'os. */
function manche(L, pts, larges, drap, main, { r = 0, v = 0 } = {}) {
  membre(L, pts, larges, drap, { plomb: 6.5, v });
  griffes(L, ...main, OS, { r, doigts: 4, plomb: 4.5 });
}

export function cultistes() {
  const d = vitrail({ w: 640, h: 640, lumiere: [FX, FY, 700], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 320, 598, 316, 32);
  halo(f, FX + 14, 330, 300, 300, "#B6FF9E", 0.5);

  const a = d.calque("corps");
  // ----- celui de gauche, le cierge haut
  const g = fidele(a, { x: 112, y: 236, s: 0.94 }, { h: 350, large: 92, drap: VERT, pointe: [[6, -136], [52, -150, 1], [44, -100]], visage: (p) => yeux(a, p, { regard: 3, l: 10 }) });
  manche(a, [[70, 336], [58, 414], [48, 376]], [44, 52, 34], VERT[0], [40, 350, 40], { r: 0 });
  a.verre(plaque(34, 296, 17, 66, 4), "lin", { plomb: 4.5, v: 0 });
  halo(a, 36, 236, 36, 44, "#FFF0A8", 0.8);
  a.verre(goutte(34, 238, 46), "or", { plomb: 4, v: 0 });
  a.trait(g("M-10 100L-6 180"), { l: 3.5 });

  // ----- celui de droite, le mode d'emploi à la main, des lunettes sur le nez
  fidele(a, { x: 512, y: 236, s: 0.96, r: 2 }, { h: 356, large: 98, drap: LIE, pointe: [[0, -120], [40, -126], [64, -96]], visage: (p) => {
    a.verre(p(lisse([[-18, 8], [-34, 26], [-20, 34], [-4, 26]])), OS, { plomb: 4, v: 0 });
    for (const [x, r] of [[-32, 14], [6, 17]]) {
      a.verre(p(rond(x, -2, r)), "laiton", { plomb: 3.5, v: 0 });
      a.verre(p(rond(x, -2, r * 0.7)), ["#FFFFFF", "#C9FFC0", "#66CF8A"], { plomb: 2.5, v: 0 });
    }
  } });
  a.verre(poly([[424, 296], [474, 306], [476, 366], [428, 354]]), "rubis", { plomb: 6, v: 0 });
  a.verre(poly([[474, 306], [526, 294], [526, 354], [476, 366]]), nuance("rubis", -0.2), { plomb: 6, v: 1 });
  a.verre(poly([[430, 286], [474, 298], [520, 284], [522, 296], [474, 310], [428, 298]]), "lin", { plomb: 4, v: 0 });
  a.verre(poly([[438, 318], [460, 323], [461, 343], [440, 338]]), "or", { plomb: 3.5, v: 0 });
  manche(a, [[574, 336], [580, 410], [524, 372]], [50, 54, 36], LIE[1], [514, 350, 40], { r: 80, v: 1 });

  // ----- le meneur, au fond, les bras ouverts au-dessus de la lueur
  const b = d.calque("tenue");
  for (const [k, c] of [[-1, 0], [1, 1]]) {
    membre(b, [[310 + k * 50, 230], [310 + k * 120, 250], [310 + k * 132, 168]], [70, 74, 46], PRUNE[c], { plomb: 7, v: c });
    griffes(b, 310 + k * 130, 134, 48, OS, { r: k * 14, doigts: 4, miroir: k > 0 });
    b.verre(ici({ x: 310 + k * 131, y: 172, r: k * 8 })(plaque(0, 0, 52, 15, 4)), "laiton", { plomb: 4.5, v: 0 });
  }
  const m = fidele(b, { x: 310, y: 150, s: 1.08 }, { h: 380, large: 106, drap: PRUNE, pointe: [[-44, -116, 1], [-16, -100, 1], [6, -126, 1], [30, -100, 1], [58, -114, 1]] });
  // son masque : une face d'os, un seul œil
  b.verre(m(lisse([[-50, -20, 1], [-4, -34], [34, -20, 1], [30, 26], [-6, 66, 1], [-40, 34]])), OS, { plomb: 5.5, v: 0 });
  b.verre(m(lisse([[-34, 4, 1], [-8, -16], [20, 2, 1], [-6, 18]])), "emeraude", { plomb: 4, v: 0 });
  b.verre(m(rond(-12, 2, 8, 9)), "soleil", { plomb: 2.5, v: 0 });
  b.verre(m(rond(-14, 2, 3, 5)), OMBRE, { plomb: 0 });
  b.trait(m("M-24 40Q-8 48 10 38"), { l: 3.5 });
  b.verre(dents(...m.c(0, 122), 22, 10, 7), "laiton", { plomb: 4.5, v: 0 });
  b.cercle(...m.c(0, 122), 11, "emeraude", { plomb: 3 });

  // ----- la lueur, qui a un œil elle aussi
  const e = d.calque("eclat");
  e.verre(lisse([[196, 560, 1], [180, 520, 1], [390, 520, 1], [374, 560], [340, 582], [230, 582]]), "laiton", { plomb: 7, v: 0 });
  for (const x of [214, 286, 356]) e.verre(poly([[x - 12, 578], [x + 12, 578], [x + 6, 602], [x - 6, 602]]), "cuivre", { plomb: 5, v: 0 });
  halo(e, FX, FY, 170, 170, "#D2FFB0", 0.85);
  const feu = (dx, dy, l, c, dir = 0) => e.verre(meche([FX + dx, 528], [FX + dx * 1.5 + dir, 528 + dy * 0.45], [FX + dx * 0.7 + dir * 1.6, 528 + dy], l, 1.4), c, { plomb: 4.5, v: 0 });
  feu(-58, -130, 60, "emeraude", -14);
  feu(56, -150, 62, "emeraude", 14);
  feu(-22, -224, 84, "emeraude", -20);
  feu(20, -190, 78, ["#E9FFC4", "#8FE08A", "#3FA86E"], 16);
  e.verre(lisse([[222, 520], [220, 470], [248, 424], [286, 396, 1], [326, 430], [350, 474], [348, 522]]), ["#FFFFE2", "#D3F7A0", "#74D08A"], { plomb: 4.5, v: 0 });
  e.verre(lisse([[240, 474, 1], [284, 446], [332, 474, 1], [286, 502]]), "givre", { plomb: 4.5, v: 0 });
  e.cercle(278, 474, 21, "emeraude", { plomb: 3.5, v: 0 });
  e.cercle(275, 474, 9, OMBRE, { plomb: 0 });
  e.cercle(269, 467, 4.5, "givre", { plomb: 0 });
  e.verre(plaque(286, 522, 232, 18, 7), nuance("laiton", 0.2), { plomb: 6, v: 0 });

  // ----- le petit, devant : la capuche lui tombe sur le nez, la robe est trop longue
  const c = d.calque("accessoire");
  const q = fidele(c, { x: 510, y: 462, s: 0.8 }, { h: 172, large: 92, drap: VERT, pointe: [[-10, -118], [40, -146], [92, -118], [122, -70, 1], [84, -92]] });
  c.verre(q(lisse([[-52, 22], [-20, 12], [30, 18], [34, 44], [4, 68], [-36, 58]])), OS, { plomb: 4.5, v: 0 });
  c.verre(q(lisse([[-34, 12], [-54, 22], [-52, 40], [-32, 42], [-20, 28]])), nuance(OS, -0.14), { plomb: 4.5, v: 0 });
  c.verre(q(rond(-6, 50, 9, 8)), OMBRE, { plomb: 3, v: 0 });
  c.verre(q(lisse([[-72, 6, 1], [-40, -20], [10, -26], [50, -10, 1], [52, 20, 1], [10, 6], [-34, 12], [-66, 28, 1]])), VERT[1], { plomb: 6, v: 0 });
  manche(c, [[482, 520], [440, 546], [420, 514]], [34, 36, 28], VERT[0], [416, 494, 34], { r: -8 });
  c.peint(`<path d="${q("M60 96Q70 130 62 160M-40 110Q-46 140 -40 166")}" fill="none" stroke="${TRAIT}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`);
  return d.calques();
}
