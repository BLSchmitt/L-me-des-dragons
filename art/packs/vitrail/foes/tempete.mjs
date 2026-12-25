// La tempête : elle suit la compagnie comme un gros chien, et elle a encore soufflé trop fort. Elle garde ce qu'elle trouve.
import { vitrail, lisse, nuance, rond, ombreSol, nuage, meche, eclair, foudre, dents, gouttes } from "../style.mjs";
import { ici, taille, volute, halo, membre, griffes, traits, feuille } from "./etabli.mjs";

const ORAGE = ["#C6CBF6", "#7079C8", "#3F438F"];
const NUEE = ["#F6F4FF", "#C2C4EC", "#8486C6"];
const VENT = ["#EAFBFF", "#9BD6EC", "#4F93C8"];
const VIOLET = ["#E0C4F6", "#9A74CE", "#5B4396"];
const dense = (c) => nuance(c, -0.2);

export function tempete() {
  const d = vitrail({ w: 640, h: 640, lumiere: [180, 80, 640], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 352, 600, 210, 26);
  halo(f, 330, 280, 306, 280, "#B9A6FF", 0.4);

  // ----- la trombe : des anneaux de vent, de plus en plus serrés vers le sol
  const t = d.calque("corps");
  t.verre(volute(520, 520, 60, { de: 176, tours: 1.3, sens: -1, l: 40, queue: [350, 590] }), VENT, { plomb: 6, v: 0 });
  t.verre(volute(188, 536, 46, { de: 184, tours: 1.3, sens: 1, l: 32, queue: [340, 596] }), NUEE, { plomb: 6, v: 0 });
  const etages = [[372, 596, 34, 26], [350, 562, 62, 34], [372, 520, 92, 40], [344, 472, 124, 46], [376, 416, 160, 54], [350, 354, 196, 62]];
  etages.forEach(([x, y, l, h], i) => {
    const v = [VENT, ORAGE, NUEE, VIOLET, VENT, ORAGE][i];
    taille(t, lisse([[x - l, y + l * 0.12 - h * 0.34, 1], [x - l * 0.5, y + h * 0.42], [x + l * 0.3, y + h * 0.4], [x + l, y - l * 0.14 - h * 0.1, 1], [x + l * 1.02, y - l * 0.14 - h * 0.6], [x + l * 0.4, y - h * 0.94], [x - l * 0.5, y - h * 0.8]]), v, [[lisse([[x + l * 0.1, y - h, 1], [x + l * 0.36, y], [x + l * 0.2, y + h, 1], [x + l * 1.4, y + h, 1], [x + l * 1.4, y - h, 1]]), dense(v), { v: 1 }]], { plomb: 6.5, pli: 3.5 });
  });
  // les trouvailles : un parapluie retourné, un rouage, une feuille
  const q = ici({ x: 520, y: 430, r: 38, s: 0.86 });
  t.verre(q("M-4 -10L4 -10L4 76Q4 96 -14 94Q-30 92 -28 76L-19 76Q-18 86 -11 85Q-4 84 -4 76Z"), "bois", { plomb: 4, v: 0 });
  t.verre(q(lisse([[-66, -52, 1], [-48, -18], [0, -2], [48, -18], [66, -52, 1], [34, -38], [22, -56, 1], [0, -36], [-22, -56, 1], [-34, -38]])), "rubis", { plomb: 5.5, v: 0 });
  t.trait(q("M0 -2L-22 -56M0 -2L22 -56"), { l: 3 });
  t.verre(dents(214, 414, 27, 9, 9, 8) + rond(214, 414, 10), "laiton", { plomb: 4.5, v: 0, troue: true });
  feuille(t, 246, 548, 200, 38, "feuille");
  feuille(t, 470, 580, -20, 36, "corail");

  // ----- le bras du fond, dressé
  const a = d.calque("tenue");
  membre(a, [[500, 260], [590, 220], [572, 120]], [96, 84, 60], dense(ORAGE), { v: 1 });
  a.verre(nuage(574, 150, 46, 30, { bosses: 7, tour: 10 }), NUEE, { plomb: 6, v: 0 });
  griffes(a, 566, 98, 74, ORAGE, { r: 8, doigts: 4, miroir: true });

  // ----- le torse et la tête : une seule masse de nuages
  taille(a, nuage(372, 268, 206, 104, { bosses: 9, tour: 14 }), ORAGE, [
    [nuage(300, 330, 150, 70, { bosses: 7, tour: 30 }), VIOLET, { v: 2 }],
    [nuage(510, 300, 110, 90, { bosses: 6, tour: 0 }), dense(ORAGE), { v: 1 }],
  ], { plomb: 8 });
  const h = d.calque("tete");
  h.verre(volute(446, 62, 54, { de: 236, tours: 1.25, sens: 1, l: 44, queue: [360, 130], base: 80 }), VIOLET, { plomb: 6.5, v: 0 });
  h.verre(volute(300, 48, 44, { de: 250, tours: 1.25, sens: 1, l: 40, queue: [256, 120], base: 70 }), ORAGE, { plomb: 6.5, v: 0 });
  taille(h, nuage(298, 180, 158, 118, { bosses: 9, tour: 6 }), NUEE, [
    [nuage(250, 268, 150, 64, { bosses: 8, tour: 10 }), nuance(NUEE, 0.3), { v: 2 }],
    [nuage(424, 200, 84, 120, { bosses: 6, tour: 20 }), dense(NUEE), { v: 1 }],
  ], { plomb: 8 });
  // les yeux : deux éclats d'orage
  for (const [x, y, l, k] of [[204, 152, 36, -1], [306, 156, 46, 1]]) {
    halo(h, x, y, l * 1.6, l * 1.2, "#FFF3A0", 0.8);
    h.verre(lisse([[x - l, y - (k > 0 ? -2 : 20), 1], [x, y - 14], [x + l, y - (k > 0 ? 24 : -2), 1], [x + l * 0.4, y + 24], [x - l * 0.4, y + 24]]), ["#FFFFF0", "#FFE873", "#FFB53C"], { plomb: 5.5, v: 0 });
    h.verre(rond(x - 8, y + 4, 7, 12), VIOLET.map(() => "#3B2A6E"), { plomb: 0 });
  }
  // sourcils de nuage
  h.verre(lisse([[158, 118, 1], [186, 108], [216, 122], [246, 146, 1], [214, 144], [176, 134]]), ORAGE, { plomb: 5, v: 0 });
  h.verre(lisse([[262, 148, 1], [290, 116], [332, 96], [376, 104, 1], [336, 124], [300, 140]]), ORAGE, { plomb: 5, v: 0 });
  // joue gonflée, nez en boule, bouche qui souffle
  h.verre(rond(300, 232, 46, 38), ["#F9DCF4", "#D9A4DC", "#9C78C0"], { plomb: 5, v: 0 });
  h.verre(lisse([[230, 168], [252, 186], [246, 212], [214, 218], [194, 202], [206, 180]]), VIOLET, { plomb: 5, v: 0 });
  h.verre(lisse([[186, 226], [214, 232], [226, 250], [214, 270], [186, 274], [166, 250]]), VIOLET, { plomb: 5.5, v: 0 });
  h.verre(rond(188, 251, 16, 14), ["#5A3E7A", "#3A2A58", "#2C2148"], { plomb: 4, v: 0 });
  traits(h, ["M344 214Q362 232 348 254"], 4.5, "#4A3F88", 0.8);

  // ----- le souffle
  const s = d.calque("eclat");
  s.verre(volute(70, 200, 52, { de: 160, tours: 1.3, sens: 1, l: 30, queue: [184, 246] }), VENT, { plomb: 5.5, v: 0 });
  s.verre(volute(62, 332, 44, { de: 20, tours: 1.3, sens: -1, l: 28, queue: [184, 256] }), NUEE, { plomb: 5.5, v: 0 });
  s.verre(meche([182, 251], [110, 262], [24, 262], 24, 1.1), "givre", { plomb: 5, v: 0 });
  // ----- le poing de devant, un éclair en main
  const e = d.calque("arme");
  membre(e, [[420, 330], [340, 400], [230, 380]], [100, 84, 58], ORAGE, { plomb: 7.5 });
  e.verre(nuage(266, 388, 44, 34, { bosses: 7, tour: 10 }), NUEE, { plomb: 6, v: 0 });
  foudre(e, [eclair([238, 300], [196, 396], { l: 30, amp: 16, crans: 3 }), eclair([190, 380], [88, 548], { l: 42, amp: 26, crans: 4, sens: -1 })], { couleur: "soleil" });
  griffes(e, 206, 380, 84, ORAGE, { r: 26, doigts: 4, plomb: 6 });
  gouttes(e, [[140, 420, 30], [66, 440, 26], [116, 580, 24], [44, 520, 22], [600, 330, 28], [606, 420, 22]], { couleur: "pluie", r: 24 });
  return d.calques();
}
