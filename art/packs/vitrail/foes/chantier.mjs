// Le chantier : l'autel n'est pas relevé qu'il fait déjà la tête. Deux cierges dans les niches lui font des yeux, le
// linteau pendu au palan lui fait un sourcil.
import { vitrail, lisse, nuance, poly, plaque, ombreSol, ruban, pose, rouage, fil, rocher, goutte, lueur, herbe, felures } from "../style.mjs";
import { ici, taille } from "./etabli.mjs";

const GRES = ["#FFF3DA", "#DCC5A8", "#A08793"];
const BLEU = ["#E9EFFA", "#AFB9D6", "#7480AC"];
const dense = (c) => nuance(c, -0.2);

/** Un bloc équarri : la face et une arête éclairée. */
function bloc(L, pts, couleur, { plomb = 6.5 } = {}) {
  const [a, b, c, d] = pts;
  const v = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  taille(L, poly(pts), couleur, [
    [poly([a, b, v(b, c, 0.2), v(a, d, 0.24)]), nuance(couleur, 0.35)],
    [poly([v(b, a, 0.12), b, c, v(c, d, 0.2)]), dense(couleur), { v: 1 }],
  ], { plomb, pli: 3 });
}

export function chantier() {
  const d = vitrail({ w: 640, h: 640, lumiere: [200, 80, 620], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 598, 316, 30);

  // ----- la chèvre : deux mâts, une flèche, un treuil à rouages
  f.verre(ruban([610, 600], [566, 330], [508, 60], 22, 18), dense("bois"), { plomb: 7, v: 1 });
  f.verre(ruban([470, 600], [492, 330], [516, 50], 24, 18), "bois", { plomb: 7, v: 3 });
  f.verre(ruban([478, 470], [536, 474], [590, 470], 18), "bois", { plomb: 6, v: 0 });
  f.verre(ruban([582, 170], [400, 74], [226, 40], 24, 18), nuance("bois", 0.15), { plomb: 7, v: 0 });
  f.verre(plaque(520, 116, 58, 40, 7), "laiton", { plomb: 5.5, v: 0 });
  f.cercle(520, 116, 8, "cuivre", { plomb: 3 });
  // contrepoids au bout de la flèche
  f.trait("M584 176L586 214", { l: 4 });
  f.verre(poly([[562, 212], [612, 210], [622, 270], [554, 272]]), "acier", { plomb: 6, v: 0 });

  // ----- l'autel : trois assises de guingois
  const a = d.calque("corps");
  bloc(a, [[58, 520], [240, 512], [244, 600], [48, 600]], GRES);
  bloc(a, [[240, 512], [420, 520], [432, 600], [244, 600]], dense(GRES));
  bloc(a, [[84, 330], [188, 322], [186, 420], [78, 424]], BLEU);
  bloc(a, [[292, 322], [404, 334], [410, 426], [290, 420]], GRES);
  bloc(a, [[186, 334], [294, 334], [292, 420], [184, 420]], nuance(GRES, 0.1));
  bloc(a, [[70, 420], [152, 420], [148, 522], [62, 520]], GRES);
  bloc(a, [[330, 422], [418, 426], [424, 522], [334, 516]], BLEU);
  a.verre(poly([[148, 418], [334, 420], [336, 520], [146, 520]]), dense(GRES), { plomb: 6, v: 1 });
  // la bouche : un joint qui s'est ouvert, trois pierres en guise de dents
  a.verre(lisse([[116, 480, 1], [180, 450], [250, 446], [326, 456], [376, 492, 1], [324, 510], [250, 498], [180, 504]]), ["#7A5A8A", "#543B6C", "#3B294F"], { plomb: 6, v: 2 });
  for (const [x, y, l, h, r] of [[160, 466, 26, 26, -10], [204, 456, 28, 30, 3], [308, 462, 30, 24, 8]]) a.verre(pose(plaque(0, 0, l, h, 4), { x, y: y + 4, r }), x > 200 && x < 220 ? BLEU : GRES, { plomb: 4, v: 0 });

  // ----- les niches et leurs cierges
  const oeil = (x, y, l, h) => {
    a.verre(`M${x - l} ${y + h}L${x - l} ${y - h * 0.3}Q${x} ${y - h * 1.35} ${x + l} ${y - h * 0.3}L${x + l} ${y + h}Z`, lueur(x - 6, y + 6, h * 1.9, [[0, "#FFF0A8"], [0.34, "#F08A48"], [0.72, "#8A3F72"], [1, "#432F66"]]), { plomb: 6 });
    a.verre(plaque(x - 7, y + h * 0.72, 15, h * 0.62, 3), "lin", { plomb: 3.5, v: 0 });
    a.verre(goutte(x - 7, y + h * 0.02, h * 0.86), "or", { plomb: 3, v: 0 });
    a.verre(plaque(x, y + h + 3, l * 2 + 18, 13, 3), nuance(GRES, 0.3), { plomb: 5, v: 0 });
  };
  oeil(136, 360, 36, 46);
  oeil(332, 362, 44, 50);
  // le nez : l'emblème, un petit rouage de travers
  rouage(a, { x: 236, y: 392, r: 26, nombre: 10, bras: 0, trou: "cuivre", plomb: 4.5 });
  a.verre(lisse([[60, 420, 1], [84, 408], [108, 424], [130, 416], [142, 430, 1], [110, 440], [100, 470], [86, 440]]), "feuille", { plomb: 4.5, v: 0 });

  // ----- le linteau, suspendu de travers : un sourcil
  const b = d.calque("accessoire");
  fil(b, [[226, 44], [232, 100], [236, 146]], { l: 7, couleur: "lin" });
  fil(b, [[236, 160], [150, 200], [106, 236]], { l: 5, couleur: "lin" });
  fil(b, [[238, 160], [320, 206], [372, 238]], { l: 5, couleur: "lin" });
  // moufle et crochet
  b.verre(lisse([[212, 96], [236, 82], [260, 96], [258, 134], [236, 148], [214, 134]]), "laiton", { plomb: 6, v: 0 });
  b.cercle(236, 114, 14, "cuivre", { plomb: 4 });
  b.trait("M236 148Q256 158 244 172Q230 180 224 166", { l: 6 });
  const q = ici({ x: 236, y: 262, r: 9 });
  taille(b, q(poly([[-196, -40], [-140, -34], [-120, -42], [190, -44], [200, 0], [188, 36], [60, 40], [34, 30], [-10, 40], [-190, 38], [-202, 4]])), BLEU, [
    [q(poly([[-220, -60], [220, -60], [220, -20], [-220, -16]])), nuance(BLEU, 0.35)],
    [q(poly([[80, -20], [70, 60], [220, 60], [220, -20]])), dense(BLEU), { v: 1 }],
    [q(poly([[-90, -18], [-80, 60], [-220, 60], [-220, -18]])), BLEU, { v: 0 }],
  ], { plomb: 8 });
  for (const x of [-128, 136]) b.verre(q(plaque(x, 0, 18, 92, 5)), "lin", { plomb: 5, v: 0 });
  b.verre(q(goutte(4, -2, 46)), "turquoise", { plomb: 5, v: 0 });
  felures(b, [[[-60, 38], [-52, 18], [-64, 4], [-50, -12]].map(([x, y]) => q.c(x, y))], { l: 2.4 });
  // un oiseau ? non : un fil à plomb, bien droit, lui
  b.trait("M430 296L430 366", { l: 3 });
  b.verre("M420 366L440 366L438 384L430 402L422 384Z", "laiton", { plomb: 4.5, v: 0 });
  b.verre(plaque(430, 290, 26, 12, 3), "bois", { plomb: 4, v: 0 });

  // ----- le treuil
  const e = d.calque("arme");
  fil(e, [[518, 120], [540, 300], [540, 430]], { l: 6, couleur: "lin" });
  rouage(e, { x: 540, y: 470, r: 60, nombre: 14, bras: 5, phase: 8, plomb: 5.5 });
  rouage(e, { x: 604, y: 522, r: 30, nombre: 9, couleur: "cuivre", trou: "laiton", bras: 0, phase: 12, plomb: 4.5 });
  e.verre(ruban([540, 470], [500, 496], [466, 530], 13), "acier", { plomb: 5, v: 0 });
  e.verre(ruban([446, 522], [464, 534], [484, 546], 17), "bois", { plomb: 5, v: 0 });
  // gravats, poutres, brins d'herbe
  e.verre(ruban([440, 590], [540, 582], [632, 560], 24), nuance("bois", 0.15), { plomb: 6.5, v: 0 });
  e.cercle(630, 561, 10, nuance("bois", 0.4), { plomb: 4 });
  rocher(e, 470, 590, 40, 30, GRES, { forme: 1, plomb: 6 });
  rocher(e, 30, 594, 28, 22, BLEU, { forme: 3, plomb: 5 });
  herbe(e, 520, 602, 34, "feuille", 4, 3);
  herbe(e, 66, 602, 30, "feuille", 4, 3);
  return d.calques();
}
