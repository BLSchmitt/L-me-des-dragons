// Le bâton affamé : il a avalé la forge, le four et les pipes, et il a encore un petit creux. Une bague de laiton vient de sauter.
import { vitrail, lisse, nuance, poly, rond, ombreSol, meche, fuseau, lueur, ruban, pose, plaque, etoile, rivets } from "../style.mjs";
import { ici, taille, oeil, volute, halo, membre, traits, feuille } from "./etabli.mjs";

const NOISETIER = ["#F5CC92", "#B9773F", "#7A4530"];
const ECORCE = ["#C08A62", "#865238", "#583230"];
const GUEULE = ["#D85A4E", "#8E2F48", "#571F45"];
const FLAMME = [["#FFE79A", "#FF9A3C", "#E0503A"], ["#FFFBD6", "#FFD257", "#F59A34"], ["#FFFFFF", "#FFF3B0", "#FFD35C"]];

/** Main de brindilles : trois doigts maigres depuis x;y, vers l'angle a (degrés). */
function brindilles(L, x, y, a, l, couleur) {
  for (const k of [-34, 0, 32]) {
    const t = ((a + k) * Math.PI) / 180;
    L.verre(meche([x, y], [x + Math.cos(t - 0.2) * l * 0.6, y + Math.sin(t - 0.2) * l * 0.6], [x + Math.cos(t) * l, y + Math.sin(t) * l], 17), couleur, { plomb: 4.5, v: 0 });
  }
}

export function baton() {
  const d = vitrail({ w: 640, h: 640, lumiere: [160, 200, 640], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 350, 598, 280, 30);
  halo(f, 250, 300, 248, 300, "#FFB04A", 0.42);

  // ----- la crosse, qui s'enroule au-dessus de la tête, et ses dernières feuilles
  const a = d.calque("corps");
  a.verre(volute(424, 122, 112, { de: 214, tours: 1.12, sens: 1, l: 46, queue: [372, 262], base: 76, k: 0.36 }), NOISETIER, { plomb: 7.5, v: 0 });
  a.verre(etoile(428, 126, 34, { branches: 8, creux: 0.5 }), "soleil", { plomb: 4.5, v: 0 });
  feuille(a, 534, 118, -24, 64, "feuille");
  feuille(a, 530, 144, 26, 50, nuance("feuille", -0.2));
  feuille(a, 474, 24, -50, 40, nuance("feuille", 0.2));

  // ----- les racines : elles ont soulevé les pavés
  for (const [x, y, w, h, r, c] of [[150, 586, 74, 30, -8, 0], [238, 592, 66, 26, 5, -0.15], [486, 590, 72, 28, -5, -0.15], [574, 588, 70, 28, 9, 0]]) a.verre(pose(plaque(0, 0, w, h, 8), { x, y, r }), nuance("ardoise", c), { plomb: 6, v: 0 });
  a.verre(fuseau([[380, 540], [450, 556], [500, 540], [560, 584]], [52, 36, 28, 8], 7), ECORCE, { plomb: 6.5, v: 1 });
  a.verre(fuseau([[330, 540], [250, 548], [210, 534], [156, 578]], [52, 36, 28, 8], 7), ECORCE, { plomb: 6.5, v: 0 });
  a.verre(fuseau([[372, 540], [420, 580], [446, 600]], [54, 34, 10], 5), NOISETIER, { plomb: 6.5, v: 0 });
  a.verre(fuseau([[340, 540], [300, 580], [270, 602]], [54, 34, 10], 5), NOISETIER, { plomb: 6.5, v: 0 });

  // ----- le bras du fond tient une torche volée
  membre(a, [[404, 346], [496, 352], [532, 288]], [40, 28, 20], ECORCE, { v: 1 });
  a.verre(ruban([520, 346], [540, 280], [552, 236], 17, 20), "bois", { plomb: 5.5, v: 0 });
  for (const [dx, h, l, i] of [[-14, 62, 34, 0], [16, 74, 36, 0], [0, 54, 26, 1]]) a.verre(meche([554 + dx * 0.4, 236], [554 + dx * 1.6, 236 - h * 0.5], [550 + dx * 0.4, 236 - h], l, 1.3), FLAMME[i], { plomb: 4, v: 0 });
  a.verre(pose(plaque(0, 0, 34, 14, 4), { x: 552, y: 236, r: 14 }), "laiton", { plomb: 4.5, v: 0 });
  brindilles(a, 530, 296, -40, 36, ECORCE);

  // ----- la hampe, longue et noueuse, et son ventre plein de braises
  taille(a, lisse([[322, 250, 1], [412, 250, 1], [402, 306], [438, 344], [450, 396], [432, 442], [392, 470], [386, 520], [398, 570, 1], [326, 570, 1], [336, 520], [330, 470], [288, 442], [270, 394], [284, 342], [322, 304]]), NOISETIER, [
    [lisse([[396, 200, 1], [380, 310], [424, 392], [372, 480], [376, 600, 1], [540, 600, 1], [540, 200, 1]]), ECORCE, { v: 1 }],
  ], { plomb: 8 });
  a.verre(lisse([[290, 394], [306, 346], [360, 326], [412, 346], [430, 394], [410, 438], [360, 456], [308, 438]]), lueur(356, 400, 84, [[0, "#FFFFE8"], [0.35, "#FFE070"], [0.7, "#F88B3A"], [1, "#C23B45"]]), { plomb: 6 });
  // l'écorce tendue, comme les côtes d'un poêle
  for (const [x, l] of [[322, 12], [360, 14], [398, 12]]) {
    const [h, k] = [Math.abs(x - 360) * 0.24, (x - 360) * 0.26];
    a.verre(lisse([[x - l * 0.5, 328 + h], [x + l * 0.5, 328 + h], [x + k + l * 0.6, 392], [x + l * 0.5, 454 - h], [x - l * 0.5, 454 - h], [x + k - l * 0.6, 392]]), ECORCE, { plomb: 4.5, v: 0 });
  }
  a.verre(ruban([266, 396], [360, 424], [454, 394], 19), "laiton", { plomb: 5.5, v: 0 });
  rivets(a, [[292, 402], [336, 409], [384, 409], [428, 401]], { r: 4.5, couleur: "soleil" });
  for (const [y, l] of [[486, 78], [520, 68]]) a.verre(ruban([362 - l / 2, y], [362, y + 10], [362 + l / 2, y], 17), "laiton", { plomb: 5.5, v: 0 });

  // ----- la tête : un gros nœud de bois, une bouche en entonnoir
  const t = d.calque("tete");
  // le brasero renversé et la flamme qu'il aspire
  t.verre(poly([[30, 540], [116, 520], [112, 566], [92, 592], [50, 594], [32, 570]]), "acier", { plomb: 6.5, v: 0 });
  t.verre(pose(plaque(0, 0, 100, 16, 5), { x: 74, y: 530, r: -13 }), "laiton", { plomb: 5, v: 0 });
  const chemin = [[78, 530], [44, 462], [86, 404], [116, 350], [82, 288], [120, 244], [206, 232]];
  t.verre(meche([60, 480], [6, 420], [34, 352], 40, 1.2), FLAMME[0], { plomb: 5, v: 0 });
  t.verre(meche([112, 372], [176, 350], [166, 288], 38, 1.2), FLAMME[0], { plomb: 5, v: 0 });
  t.verre(meche([92, 300], [44, 262], [74, 206], 34, 1.2), FLAMME[0], { plomb: 5, v: 0 });
  t.verre(fuseau(chemin, [78, 70, 62, 54, 50, 44, 30], 16), FLAMME[0], { plomb: 6, v: 1 });
  t.verre(fuseau([[80, 522], [52, 462], [92, 404], [112, 350], [90, 290], [124, 252], [206, 236]], [42, 38, 32, 28, 26, 22, 12], 16), FLAMME[1], { plomb: 4, v: 1 });
  taille(t, lisse([[236, 116], [300, 82], [384, 96], [430, 160], [428, 232], [386, 290], [310, 312], [244, 296], [206, 250], [200, 176]]), NOISETIER, [
    [lisse([[380, 60, 1], [350, 150], [384, 220], [340, 340, 1], [480, 340, 1], [480, 60, 1]]), ECORCE, { v: 1 }],
    [poly([[190, 90], [290, 130], [330, 90], [330, 60], [190, 60]]), nuance(NOISETIER, 0.3)],
  ], { plomb: 8 });
  // la bouche
  t.verre(lisse([[214, 156], [246, 176], [266, 226], [252, 280], [218, 302], [186, 270], [174, 224], [186, 176]]), nuance(NOISETIER, 0.2), { plomb: 7, v: 0 });
  t.verre(lisse([[212, 172], [238, 192], [250, 228], [238, 270], [216, 286], [196, 262], [188, 226], [196, 188]]), GUEULE, { plomb: 5, v: 0 });
  t.verre(fuseau([[120, 250], [170, 236], [232, 236]], [46, 38, 6], 5), FLAMME[0], { plomb: 5, v: 1 });
  t.verre(fuseau([[116, 254], [170, 238], [222, 236]], [24, 20, 4], 5), FLAMME[1], { plomb: 0, v: 1 });
  // joue gonflée, yeux goulus
  t.verre(rond(330, 252, 42, 34), ["#FFC98A", "#EB8A50", "#B0523C"], { plomb: 4.5, v: 0 });
  oeil(t, 268, 142, 25, { iris: ["#FFF6B0", "#FFB23C", "#D8562E"], peau: ECORCE, paupiere: 0.22, pente: -0.16, regard: [-0.7, 0.5], plomb: 5 });
  oeil(t, 336, 156, 34, { iris: ["#FFF6B0", "#FFB23C", "#D8562E"], peau: ECORCE, paupiere: 0.24, pente: 0.2, regard: [-0.7, 0.4], plomb: 5.5 });
  t.verre(meche([288, 112], [264, 86], [228, 96], 22, 1.2), ECORCE, { plomb: 4.5, v: 0 });
  t.verre(meche([312, 110], [354, 82], [396, 122], 25, 1.2), ECORCE, { plomb: 4.5, v: 0 });
  traits(t, ["M396 190Q410 204 404 222M390 246Q400 252 410 246"], 4, "#5A3024", 0.7);

  // ----- le bras de devant se frotte le ventre
  const b = d.calque("arme");
  membre(b, [[312, 322], [230, 352], [264, 424]], [40, 28, 20], NOISETIER);
  feuille(b, 226, 352, 196, 40, "feuille");
  brindilles(b, 264, 420, 4, 56, NOISETIER);
  // la bague qui saute, des étincelles
  const q = ici({ x: 520, y: 446, r: 24 });
  b.verre(q(rond(0, 0, 40, 17) + rond(0, -1, 28, 8)), "laiton", { plomb: 5, v: 0, troue: true });
  for (const [x, y, r] of [[584, 410, 13], [566, 500, 10], [150, 470, 11], [176, 336, 9], [28, 282, 10]]) b.verre(etoile(x, y, r, { creux: 0.38 }), "soleil", { plomb: 3, v: 0 });
  return d.calques();
}
