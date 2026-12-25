// Le cerf blanc : on ne le combat pas, on le délivre. Une corde rompue pend à son cou ; entre ses bois, un soleil qui tourne.
import { vitrail, lisse, nuance, poly, ombreSol, meche, dents, etoile, fil, lueur, fuseau, TRAIT } from "../style.mjs";
import { taille, touffes, halo, membre } from "./etabli.mjs";

const BLANC = ["#FFFFFF", "#EAF2FC", "#B4C8EC"];
const LILAS = ["#F6F0FF", "#D3CDF2", "#9C9CD8"];
const BLEUTE = ["#E4F2FF", "#B4CDF0", "#7E9CD6"];
const BOIS = ["#FFF9D8", "#F6CF6C", "#C98A36"];

/** Un bois : la perche puis ses andouillers. m : miroir de profondeur (celui du fond est plus petit et plus dense). */
function bois(L, perche, larges, cors, couleur, plomb) {
  for (const [a, b, c, l] of cors) L.verre(meche(a, b, c, l, 1), couleur, { plomb, v: 0 });
  L.verre(fuseau(perche, larges, 8), couleur, { plomb, v: 0 });
}
/** Une patte fine : cuisse ou épaule, genou, canon, sabot. */
function jambe(L, pts, larges, sabot, couleur, v = 0) {
  membre(L, pts, larges, couleur, { plomb: 6, pas: 7, v });
  const [x, y, r] = sabot;
  const c = Math.cos((r * Math.PI) / 180);
  const s = Math.sin((r * Math.PI) / 180);
  L.verre(poly([[-12, -20], [12, -20], [16, 4], [-22, 4]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c])), "laiton", { plomb: 4.5, v: 0 });
}

export function cerf() {
  const d = vitrail({ w: 640, h: 640, lumiere: [220, 90, 660], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 360, 598, 250, 24, 0.3);
  halo(f, 310, 316, 300, 300, "#F4FBFF", 0.62);

  // ----- le soleil entre les bois
  const s = d.calque("aura");
  s.verre(dents(212, 92, 44, 16, 11), lueur(212, 92, 58, [[0, "#FFFFFF"], [0.6, "#FFF3B4"], [1, "#FFD56B"]]), { plomb: 4 });
  s.cercle(212, 92, 29, ["#FFFFFF", "#FFF9DC", "#FFE79A"], { plomb: 3, v: 0 });

  const a = d.calque("corps");
  // bois du fond
  bois(a, [[190, 176], [150, 140], [118, 88], [128, 24]], [18, 14, 11, 3], [
    [[160, 150], [120, 150], [86, 116], 14], [[128, 108], [92, 98], [66, 54], 13], [[120, 76], [146, 60], [152, 18], 11],
  ], nuance(BOIS, -0.2), 4.5);
  // pattes du fond : l'antérieur se lève
  jambe(a, [[290, 390], [236, 430], [198, 470], [222, 528], [224, 548]], [70, 48, 26, 17, 18], [218, 560, 24], BLEUTE, 1);
  jambe(a, [[520, 370], [520, 430], [560, 494], [548, 556], [544, 576]], [88, 60, 26, 17, 18], [540, 594, 0], BLEUTE, 1);
  // queue
  a.verre(meche([548, 316], [600, 316], [594, 388], 34, 1.3), BLANC, { plomb: 6, v: 0 });
  // corps et encolure d'un seul tenant
  taille(a, lisse([[190, 236], [226, 190], [276, 198], [316, 248], [368, 290], [440, 294], [516, 296], [560, 330], [566, 384], [530, 420], [470, 424], [400, 440], [330, 440], [270, 424], [226, 380], [208, 326], [196, 276]]), BLANC, [
    [lisse([[180, 330, 1], [250, 330], [290, 380], [360, 404], [450, 390], [530, 396], [600, 420, 1], [600, 480, 1], [180, 480, 1]]), LILAS, { v: 2 }],
    [poly([[262, 170], [262, 280], [304, 360], [392, 404], [424, 330], [360, 262], [330, 170]]), nuance(BLANC, 0.3), { v: 1 }],
    [lisse([[470, 280, 1], [452, 340], [476, 400], [470, 450, 1], [600, 450, 1], [600, 280, 1]]), BLEUTE, { v: 0 }],
  ], { plomb: 7 });
  // pattes proches
  jambe(a, [[486, 352], [462, 420], [506, 494], [492, 556], [490, 576]], [104, 74, 28, 19, 20], [484, 594, 0], BLANC, 0);
  jambe(a, [[298, 380], [292, 440], [284, 500], [286, 556], [284, 576]], [84, 50, 28, 19, 20], [278, 594, 0], BLANC, 0);
  // poitrail en flammes de neige
  touffes(a, [[226, 286, 124, 84, 34], [282, 384, 84, 70, 36], [240, 320, 112, 92, 38], [262, 356, 98, 88, 38]], [BLANC, LILAS], { plomb: 5, courbe: -0.12 });
  // étoiles sur la robe
  for (const [x, y, r] of [[340, 322, 9], [384, 344, 12], [430, 322, 8], [476, 346, 10], [520, 330, 8], [414, 376, 7], [502, 380, 7]]) a.verre(etoile(x, y, r, { creux: 0.4 }), "or", { plomb: 2.5, v: 0 });

  // ----- la tête
  const t = d.calque("tete");
  t.verre(lisse([[222, 184, 1], [250, 156], [296, 150, 1], [282, 182], [244, 204, 1]]), BLANC, { plomb: 6, v: 0 });
  t.verre(lisse([[234, 184, 1], [256, 166], [282, 160, 1], [270, 178], [246, 194, 1]]), "rose", { plomb: 3, v: 0 });
  taille(t, lisse([[232, 172], [196, 166], [164, 186], [136, 222], [108, 252], [104, 274], [120, 288], [148, 286], [184, 272], [222, 262], [250, 234], [252, 198]]), BLANC, [
    [poly([[90, 280], [140, 262], [196, 240], [260, 230], [260, 300], [90, 300]]), LILAS, { v: 2 }],
    [poly([[216, 160], [204, 200], [222, 270], [280, 270], [280, 160]]), BLEUTE, { v: 1 }],
  ], { plomb: 6.5 });
  t.verre(lisse([[104, 252], [122, 248], [128, 262], [114, 276], [102, 268]]), ["#7D7AB4", "#524F8C", "#393667"], { plomb: 4, v: 0 });
  // l'œil : grand, calme, un reflet d'or
  t.verre(lisse([[164, 214, 1], [182, 200], [202, 206, 1], [196, 224], [176, 226]]), ["#5B62A8", "#383C7C", "#2A2A5C"], { plomb: 4, v: 0 });
  t.peint(`<circle cx="180" cy="209" r="4.5" fill="#fff"/><circle cx="189" cy="218" r="2.6" fill="#FFE79A"/><path d="M160 212Q180 190 206 202L215 199" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/><path d="M116 282Q138 278 152 268" fill="none" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`);
  // bois proche, plus grand
  bois(t, [[222, 178], [276, 146], [316, 92], [302, 18]], [22, 18, 14, 3], [
    [[238, 168], [232, 134], [252, 98], 16], [[284, 138], [334, 138], [372, 100], 17], [[306, 106], [356, 86], [376, 36], 16], [[312, 70], [288, 50], [278, 8], 13],
  ], BOIS, 5);
  // la meule du bois, prise dans une touffe
  touffes(t, [[212, 176, -146, 34, 26], [226, 190, 168, 40, 28], [240, 186, 118, 38, 28]], [BLANC, BLEUTE], { plomb: 4.5, courbe: 0.2 });
  // feuilles de lumière
  for (const [x, y, r, c] of [[372, 98, 10, "turquoise"], [376, 34, 12, "soleil"], [302, 18, 9, "turquoise"], [66, 52, 10, "soleil"], [128, 24, 8, "turquoise"]]) t.verre(etoile(x, y, r, { creux: 0.36 }), c, { plomb: 2.5, v: 0 });

  // ----- la corde rompue
  const b = d.calque("accessoire");
  fil(b, [[206, 270], [236, 280], [270, 262], [284, 246]], { l: 10, couleur: "cuir" });
  fil(b, [[240, 278], [250, 316], [236, 352], [250, 384]], { l: 8, couleur: "cuir" });
  b.cercle(240, 280, 10, "laiton", { plomb: 4, v: 0 });
  for (const [x, y] of [[236, 408], [250, 412], [264, 404]]) b.verre(meche([250, 380], [250, 394], [x, y], 7), "cuir", { plomb: 2.5, v: 0 });
  return d.calques();
}
