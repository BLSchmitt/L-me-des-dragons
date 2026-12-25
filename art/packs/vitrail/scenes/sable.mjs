// La plaine de sable, plein midi. Le squelette d'un dragon y sert d'horizon, et une roue d'horloge grande comme un moulin affleure.
import { vitrail, ciel, nuee, oiseaux, dents, rond, lisse, poly, nuance, rocher, meche, pose, polaire, fuseau } from "../style.mjs";
import { terrain, chaine } from "./etabli.mjs";

const DUNE = ["#FFF3C2", "#FBD27E", "#E89F58"];
const OMBRE = ["#FBD08C", "#E79C62", "#BE6C5C"];
const LOIN = ["#FFE8C8", "#F3BE94", "#D08C8E"];
const OS = ["#FFFFFF", "#FFF2D6", "#DDBF9E"];
const PIERRE = ["#FFE7C4", "#E9B98A", "#B27D6C"];

export function sable() {
  const d = vitrail({ w: 960, h: 540, lumiere: [470, 90, 1000], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 470, y: 96, r: 50, teintes: ["#FFF6B4", "#4FD0E2", "#1C93C6"], arcs: [130, 270, 440], n: 18, crans: 16 });
  nuee(fond, 214, 80, 76, 18, "givre", { bosses: 8, plomb: 3.5 });
  oiseaux(fond, [[610, 120, 34], [646, 104, 26], [590, 92, 20]]);

  const loin = d.calque("lointain");
  chaine(loin, [[-20, 280], [120, 252], [250, 282], [380, 262], [520, 290], [660, 258], [800, 280], [980, 246]], [[120, 60], [250, 310], [390, 330], [520, 560], [670, 610], [800, 850]], [LOIN, nuance(LOIN, 0.22), nuance(LOIN, -0.1)]);

  // ----- le grand squelette : l'échine, les côtes, le crâne qui regarde passer les gens
  const m = d.calque("milieu");
  const cotes = [[420, 300, 96, -22], [456, 290, 118, -12], [496, 284, 130, -3], [538, 286, 124, 7], [578, 294, 104, 16]];
  for (const [x, y, h, k] of cotes) m.verre(meche([x + 10, 352], [x - 34 + k, y - h * 0.5], [x + 30 + k, y - h * 0.72], 20, 1.1), nuance(OS, k > 0 ? -0.08 : 0.05), { plomb: 4.5, v: 0 });
  m.verre(fuseau([[374, 330], [440, 232], [530, 206], [630, 246], [700, 330]], [12, 22, 24, 20, 8], 12), OS, { plomb: 5, v: 0 });
  for (const [x, y, r] of [[404, 280, -44], [440, 236, -34], [486, 214, -14], [534, 206, 4], [582, 216, 20], [628, 242, 36], [664, 282, 48]]) m.verre(pose("M-9 0Q-4 -22 2 -30Q8 -16 10 0Z", { x, y, r }), nuance(OS, -0.06), { plomb: 3.5, v: 0 });
  // crâne
  m.verre(lisse([[300, 352, 1], [286, 326], [300, 304], [334, 294], [352, 270, 1], [362, 292], [394, 298], [404, 326], [388, 348], [350, 356]]), OS, { plomb: 5.5, v: 0 });
  m.verre(lisse([[344, 316, 1], [360, 306], [376, 316], [362, 328]]), OMBRE, { plomb: 3.5, v: 0 });
  m.verre(rond(304, 326, 5, 4), OMBRE, { plomb: 2.5, v: 0 });
  m.trait("M292 338L340 334M306 336L308 344M320 335L322 343", { l: 2.6 });

  // ----- dunes
  const du = (pts, c, v) => m.verre(lisse([...pts, [pts[pts.length - 1][0], 460, 1], [pts[0][0], 460, 1]]), c, { plomb: 5, v });
  du([[-20, 330, 1], [110, 300], [210, 306, 1], [330, 352], [470, 372, 1]], DUNE, 0);
  m.verre(lisse([[210, 306, 1], [232, 340], [200, 380], [250, 420, 1], [470, 420, 1], [470, 372, 1], [330, 352]]), OMBRE, { plomb: 4.5, v: 0 });
  du([[540, 372, 1], [660, 340], [790, 296], [840, 294, 1], [980, 336, 1]], DUNE, 0);
  m.verre(lisse([[840, 294, 1], [812, 330], [850, 372], [800, 430, 1], [980, 430, 1], [980, 336, 1]]), OMBRE, { plomb: 4.5, v: 1 });

  // ----- la roue, à demi avalée, et une main de pierre
  const g = d.calque("fondation");
  g.decoupe("M0 60L330 60L330 420Q240 404 150 418Q70 408 0 420Z", (c) => {
    c.verre(dents(168, 366, 132, 16, 22, 5) + rond(168, 366, 82), "laiton", { plomb: 7, v: 0, troue: true });
    c.verre(rond(168, 366, 108) + rond(168, 366, 97), "cuivre", { plomb: 3.5, v: 0, troue: true });
    for (const a of [-82, -22, 38]) {
      const [p, q] = [polaire(168, 366, 86, a - 7), polaire(168, 366, 86, a + 7)];
      c.verre(poly([p, q, polaire(168, 366, 20, a + 60), polaire(168, 366, 20, a - 60)]), nuance("laiton", -0.1), { plomb: 5, v: 0 });
    }
    c.cercle(168, 366, 30, "laiton", { plomb: 5, v: 0 });
    c.cercle(168, 366, 14, "turquoise", { plomb: 4, v: 0 });
  }, { plomb: 0 });
  // la main d'une statue oubliée : elle fait signe
  for (const [x, y, w, h, r] of [[776, 300, 24, 86, -12], [806, 282, 26, 104, -3], [838, 288, 25, 98, 6], [868, 306, 22, 76, 15]]) {
    g.verre(pose(lisse([[-w / 2, h / 2, 1], [-w / 2, -h * 0.34], [0, -h / 2], [w / 2, -h * 0.34], [w / 2, h / 2, 1]]), { x, y, r }), PIERRE, { plomb: 5.5, v: 0 });
    g.trait(pose(`M${-w / 2} 0L${w / 2} 0`, { x, y, r }), { l: 3 });
  }
  g.verre(lisse([[772, 400, 1], [764, 350], [790, 334], [870, 336], [886, 356], [880, 400, 1]]), nuance(PIERRE, -0.08), { plomb: 6, v: 0 });
  g.verre(lisse([[770, 376, 1], [738, 352], [722, 320], [738, 312], [764, 334], [790, 348, 1]]), PIERRE, { plomb: 5.5, v: 0 });

  // ----- le sable, en grandes vagues
  const sol = d.calque("sol");
  terrain(sol, [[-20, 402], [160, 396], [330, 376], [500, 368], [680, 380], [830, 394], [980, 384]], [DUNE, ["#FFE9AC", "#F5C06C", "#DE8F54"], ["#FFDD9C", "#EDAD62", "#CD7C54"], ["#F9CB8C", "#DD955C", "#B56C5A"]]);

  const a = d.calque("avant");
  rocher(a, 64, 462, 48, 34, PIERRE, { forme: 2 });
  rocher(a, 912, 454, 52, 40, PIERRE, { forme: 4 });
  // un lézard bien au chaud, un cactus
  for (const [x, y, l, h] of [[700, 446, 22, 62]]) {
    a.verre(lisse([[x - l / 2, y, 1], [x - l / 2, y - h + 10], [x, y - h], [x + l / 2, y - h + 10], [x + l / 2, y, 1]]), "emeraude", { plomb: 5, v: 0 });
    a.verre(lisse([[x + 10, y - 22, 1], [x + 26, y - 22], [x + 26, y - 44], [x + 36, y - 44], [x + 38, y - 16], [x + 10, y - 10, 1]]), "emeraude", { plomb: 4.5, v: 0 });
    for (const r of [-40, 0, 40]) a.verre(pose("M0 0Q-8 -10 0 -18Q8 -10 0 0Z", { x, y: y - h + 2, r }), "rose", { plomb: 3, v: 0 });
  }
  a.verre(fuseau([[236, 452], [262, 446], [292, 450], [318, 442], [340, 450]], [12, 15, 10, 6, 2], 10), "turquoise", { plomb: 4, v: 0 });
  a.verre(lisse([[240, 444], [222, 440], [208, 450], [220, 460], [240, 458]]), "turquoise", { plomb: 4, v: 0 });
  a.trait("M254 456L250 466M276 455L282 464", { l: 4 });
  return d.calques();
}
