// L'oasis au couchant : le soleil trempe ses pieds dans l'eau. Une vieille noria de laiton tourne encore toute seule,
// et ce qui fait des bosses au milieu du bassin n'est pas un rocher.
import { vitrail, ciel, nuee, oiseaux, lisse, poly, nuance, dents, rond, rocher, herbe, fuseau, meche, polaire, pose } from "../style.mjs";
import { terrain, chaine, palme, tente, lueurs } from "./etabli.mjs";

const DUNE = ["#FFD9C0", "#EE9C98", "#B26A92"];
const EAU = ["#C9FBF0", "#4FCFCB", "#2B8FB4"];
const SABLE = ["#FFEFC6", "#FBCB90", "#E39570"];
const PALME = ["#C9F08C", "#4DB878", "#1F7A74"];
const TRONC = ["#F0B98C", "#B0705A", "#714260"];

/** Un palmier : pied x;y, cime cx;cy. */
function palmier(L, x, y, cx, cy, k, plomb = 6) {
  L.verre(fuseau([[x, y], [x + (cx - x) * 0.2, y + (cy - y) * 0.5], [cx, cy]], [38 * k, 24 * k, 19 * k], 8), TRONC, { plomb, v: 0 });
  for (let i = 1; i < 8; i += 1) {
    const t = i / 8;
    const px = (1 - t) ** 2 * x + 2 * t * (1 - t) * (x + (cx - x) * 0.2) + t * t * cx;
    const py = y + (cy - y) * t;
    L.trait(`M${Math.round(px - 13 * k)} ${Math.round(py)}Q${Math.round(px)} ${Math.round(py + 8 * k)} ${Math.round(px + 13 * k)} ${Math.round(py - 2)}`, { l: 3 * k + 0.6 });
  }
  const f = [[-168, 150, 0.2, -0.25], [-12, 150, 0.2, -0.25], [-205, 128, 0.25, -0.12], [25, 128, 0.25, -0.12], [-138, 128, 0.12, 0], [-42, 128, 0.12, 0], [-90, 104, 0, 0.2]];
  for (const [a, l, chute, c] of f) {
    const t = (a * Math.PI) / 180;
    const [bx, by] = [cx + Math.cos(t) * l * k, cy + Math.sin(t) * l * k * 0.8 + l * chute * k];
    palme(L, [cx, cy], [cx + Math.cos(t) * l * 0.55 * k, cy + Math.sin(t) * l * 0.8 * k - l * 0.26 * k], [bx, by], 40 * k, nuance(PALME, c), { plomb: plomb * 0.85 });
  }
  for (const [dx, dy] of [[-12, 8], [10, 10], [-1, 16]]) L.cercle(cx + dx * k, cy + dy * k, 9 * k, "ambre", { plomb: 3, v: 0 });
}

export function oasis() {
  const d = vitrail({ w: 960, h: 540, lumiere: [480, 250, 900], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 484, y: 236, r: 66, teintes: ["#FFF3B4", "#FF9E8A", "#A565C6"], arcs: [140, 270, 420], n: 18 });
  for (const [x, y, l, t] of [[610, 92, 88, 0], [388, 64, 66, 12], [566, 168, 58, 24]]) nuee(fond, x, y, l, l * 0.2, ["#FFF0E0", "#FFC0B4", "#DD8CB4"], { bosses: 8, tour: t, plomb: 3.5 });
  oiseaux(fond, [[424, 138, 32], [456, 122, 24], [400, 118, 20]]);

  const loin = d.calque("lointain");
  chaine(loin, [[-20, 250], [130, 230], [300, 268], [420, 284], [560, 282], [690, 252], [830, 236], [980, 262]], [[150, 110], [330, 300], [640, 660], [810, 850]], [DUNE, nuance(DUNE, -0.14), nuance(DUNE, 0.16)]);
  // la caravane, sur la crête
  tente(loin, 700, 266, 70, 44, "corail", { plomb: 4 });
  tente(loin, 762, 258, 56, 36, "miel", { plomb: 4 });

  // ----- le bassin et le chemin de soleil
  const m = d.calque("milieu");
  m.decoupe(lisse([[200, 312], [320, 292], [480, 286], [650, 290], [780, 312], [790, 350], [690, 384], [480, 394], [280, 386], [188, 352]]), (c) => {
    c.verre("M100 200L900 200L900 460L100 460Z", EAU, { plomb: 0, v: 2 });
    c.verre(lisse([[100, 330], [300, 324], [500, 334], [700, 322], [900, 332], [900, 460, 1], [100, 460, 1]]), nuance(EAU, -0.14), { plomb: 4, v: 2 });
    c.verre(lisse([[100, 360], [320, 354], [520, 364], [740, 350], [900, 360], [900, 460, 1], [100, 460, 1]]), nuance(EAU, -0.3), { plomb: 4, v: 2 });
    for (const [x, y, l] of [[484, 296, 58], [478, 316, 46], [492, 338, 56], [480, 362, 40]]) c.verre(lisse([[x - l, y, 1], [x, y - 7], [x + l, y, 1], [x, y + 7]]), ["#FFFFE6", "#FFE9A0", "#FFB47A"], { plomb: 3, v: 0 });
  }, { plomb: 6 });
  // les bosses du bassin : une échine, une tête qui prend le frais
  for (const [x, y, l, h] of [[588, 330, 36, 30], [634, 332, 28, 22], [668, 334, 20, 14]]) {
    m.verre(lisse([[x - l / 2, y, 1], [x - l * 0.3, y - h * 0.8], [x, y - h], [x + l * 0.3, y - h * 0.8], [x + l / 2, y, 1]]), "turquoise", { plomb: 4, v: 0 });
    m.verre(poly([[x - 5, y - h + 2], [x + 3, y - h - 10], [x + 7, y - h + 3]]), "ambre", { plomb: 2.6, v: 0 });
  }
  for (const [x, k] of [[556, -14], [566, 8]]) m.verre(meche([x, 256], [x + k * 0.3, 246], [x + 12 + k * 0.4, 236], 9, 1.2), "ambre", { plomb: 2.6, v: 0 });
  m.verre(lisse([[548, 332, 1], [546, 304], [556, 284], [544, 282], [524, 284], [514, 276], [520, 264], [540, 260], [554, 250], [572, 254], [580, 272], [574, 300], [576, 332, 1]]), "turquoise", { plomb: 4.5, v: 0 });
  m.verre(lisse([[552, 330, 1], [551, 306], [560, 286, 1], [564, 306], [563, 330, 1]]), "miel", { plomb: 2.6, v: 0 });
  m.cercle(552, 266, 5, "soleil", { plomb: 2.2, v: 0 });
  m.trait("M518 277Q530 280 540 275", { l: 2.6 });

  // ----- la rive
  const sol = d.calque("sol");
  terrain(sol, [[-20, 366], [150, 350], [260, 376], [480, 382], [700, 374], [810, 348], [980, 364]], [SABLE, nuance(SABLE, 0.12), nuance(SABLE, -0.14), nuance(SABLE, -0.28)], { bas: [410, 452, 502] });

  // ----- la noria
  const n = d.calque("fondation");
  n.verre(poly([[176, 412], [214, 270], [226, 270], [200, 412]]), "bois", { plomb: 5, v: 0 });
  n.verre(dents(232, 292, 92, 14, 15, 6) + rond(232, 292, 66), "laiton", { plomb: 6, v: 0, troue: true });
  for (let i = 0; i < 6; i += 1) {
    const [p, q] = [polaire(232, 292, 70, i * 60 + 8), polaire(232, 292, 14, i * 60 + 8)];
    n.verre(poly([[p[0] - 4, p[1]], [p[0] + 4, p[1]], [q[0] + 4, q[1]], [q[0] - 4, q[1]]]), "cuivre", { plomb: 3.5, v: 0 });
  }
  n.cercle(232, 292, 20, "laiton", { plomb: 5, v: 0 });
  n.cercle(232, 292, 9, "corail", { plomb: 3, v: 0 });
  n.verre(poly([[240, 414], [226, 270], [238, 270], [266, 414]]), "bois", { plomb: 5, v: 1 });
  // l'eau qui en tombe
  n.verre(lisse([[312, 250, 1], [334, 262], [344, 300], [346, 344, 1], [332, 344, 1], [328, 304], [308, 268, 1]]), "givre", { plomb: 4, v: 0 });

  // ----- les palmiers et les bords
  const a = d.calque("avant");
  palmier(a, 104, 420, 150, 130, 1.12);
  palmier(a, 860, 424, 806, 118, 1.16);
  palmier(a, 938, 440, 930, 200, 0.86, 5.5);
  rocher(a, 54, 446, 70, 48, ["#FFDCC4", "#D99A98", "#8E5F88"], { forme: 1 });
  rocher(a, 776, 440, 46, 32, ["#FFDCC4", "#D99A98", "#8E5F88"], { forme: 3 });
  for (const [x, y, h] of [[150, 446, 50], [820, 456, 54], [902, 474, 46], [30, 486, 46]]) herbe(a, x, y, h, PALME, 5, 3);
  // jarres oubliées
  for (const [x, y, s, c] of [[300, 446, 1, "corail"], [334, 452, 0.72, "azur"]]) {
    a.verre(pose(lisse([[-12, -52, 1], [12, -52, 1], [10, -42], [26, -24], [16, 0, 1], [-16, 0, 1], [-26, -24], [-10, -42]]), { x, y, s }), c, { plomb: 4.5, v: 0 });
    a.trait(pose("M-24 -28Q0 -18 24 -28", { x, y, s }), { l: 3 });
  }
  lueurs(a, [[484, 300, 200, 60]], "#FFE9A0", 0.4);
  return d.calques();
}
