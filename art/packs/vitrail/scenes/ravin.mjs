// Le ravin des gnolls : fin d'après-midi dorée au fond d'une gorge. Un pont de cordes, des tentes rapiécées, une odeur de cuisine.
// Quelque chose de long, et d'ailé, passe devant le soleil.
import { vitrail, ciel, dragon, nuee, rocher, herbe, lisse, poly, nuance, meche, fil } from "../style.mjs";
import { terrain, chaine, tente, lueurs } from "./etabli.mjs";

const OCRE = ["#FFC58A", "#DD8150", "#A24A50"];
const TERRE = ["#F2996E", "#BE5A4C", "#7A3354"];
const LILAS = ["#FFD3C4", "#E4A0B4", "#A8749E"];
const SABLE = ["#FFF3C6", "#FBD88E", "#EBAE68"];

/** Une falaise : son contour, puis ses strates ondulées, de haut en bas. */
function falaise(L, contour, strates, teintes, plomb = 7) {
  L.decoupe(contour, (c) => {
    c.verre("M-100 -100L1100 -100L1100 700L-100 700Z", teintes[0], { plomb: 0, v: 0 });
    strates.forEach((pts, i) => c.verre(`${lisse(pts, false)}L${pts[pts.length - 1][0]} 700L${pts[0][0]} 700Z`, teintes[(i + 1) % teintes.length], { plomb: 4, v: i % 3 }));
  }, { plomb });
}

export function ravin() {
  const d = vitrail({ w: 960, h: 540, lumiere: [480, 170, 900], entier: true });
  const fond = d.calque("fond");
  ciel(fond, { x: 484, y: 150, r: 54, teintes: ["#FFF6BE", "#FFC766", "#F0808A"], arcs: [150, 300], n: 16 });
  dragon(fond, { x: 520, y: 128, s: 0.17, r: -8, couleur: "rubis", aile: "prune", ventre: "ambre", plomb: 2.4 });
  nuee(fond, 640, 74, 84, 20, ["#FFF3DC", "#FFCDA8", "#EE9A9A"], { bosses: 8, plomb: 3.5 });
  nuee(fond, 350, 60, 70, 18, ["#FFF3DC", "#FFCDA8", "#EE9A9A"], { bosses: 8, tour: 12, plomb: 3.5 });

  // ----- la gorge, au loin : deux rideaux de falaises, une cascade au milieu
  const loin = d.calque("lointain");
  chaine(loin, [[-20, 170], [330, 176], [372, 214], [420, 222], [440, 262], [530, 262], [552, 216], [604, 206], [640, 170], [980, 168]], [[300, 340], [386, 380], [430, 440], [560, 530], [614, 590], [680, 660]], [LILAS, nuance(LILAS, 0.18), nuance(LILAS, -0.12)], { anguleux: true });
  loin.verre(lisse([[470, 262, 1], [502, 262, 1], [506, 300], [514, 352, 1], [458, 352, 1], [466, 300]]), "givre", { plomb: 4, v: 2 });
  loin.trait("M482 268L480 344M494 270L498 344", { l: 2 });
  loin.verre(lisse([[340, 352], [420, 342], [540, 344], [640, 350], [660, 372], [320, 374]]), "turquoise", { plomb: 4, v: 2 });

  // ----- les deux parois
  const m = d.calque("milieu");
  falaise(m, lisse([[-20, 20, 1], [120, 14, 1], [170, 40], [214, 36, 1], [236, 92, 1], [290, 108, 1], [300, 178], [322, 196, 1], [326, 268], [352, 296, 1], [356, 372, 1], [370, 392, 1], [-20, 440, 1]]), [
    [[-20, 84], [120, 70], [260, 96], [400, 80]], [[-20, 150], [140, 160], [300, 146], [400, 160]], [[-20, 214], [120, 204], [260, 226], [400, 214]], [[-20, 282], [160, 296], [300, 276], [400, 290]], [[-20, 340], [180, 330], [400, 350]],
  ], [OCRE, TERRE, nuance(OCRE, 0.24), TERRE, nuance(TERRE, -0.2)]);
  falaise(m, lisse([[980, 0, 1], [850, 10, 1], [800, 46], [752, 50, 1], [730, 112, 1], [688, 128, 1], [676, 190], [646, 204, 1], [640, 276], [612, 302, 1], [606, 372, 1], [590, 392, 1], [980, 440, 1]]), [
    [[560, 70], [720, 92], [860, 66], [980, 84]], [[560, 160], [700, 142], [860, 164], [980, 146]], [[560, 214], [720, 230], [880, 208], [980, 224]], [[560, 290], [700, 274], [860, 296], [980, 280]], [[560, 346], [760, 332], [980, 352]],
  ], [OCRE, nuance(TERRE, -0.2), nuance(OCRE, 0.24), TERRE, nuance(TERRE, -0.2)]);
  // corniches et tentes
  tente(m, 214, 206, 108, 78, "miel");
  tente(m, 118, 214, 90, 66, "corail");
  tente(m, 766, 216, 112, 82, "turquoise");
  for (const [x0, x1, y] of [[60, 306, 210], [676, 860, 220]]) m.verre(lisse([[x0, y - 4, 1], [(x0 + x1) / 2, y - 10], [x1, y - 2, 1], [x1 - 22, y + 22, 1], [(x0 + x1) / 2, y + 14], [x0 + 26, y + 24, 1]]), SABLE, { plomb: 5, v: 0 });
  // le pont de cordes et ses planches
  const fleche = (t) => [306 + t * 368, 212 + Math.sin(t * Math.PI) * 52 + t * 8];
  for (let i = 0; i < 15; i += 1) {
    const [x, y] = fleche((i + 0.5) / 15);
    const [xa, ya] = fleche(i / 15);
    const [xb, yb] = fleche((i + 1) / 15);
    m.verre(poly([[xa + 1.5, ya - 5], [xb - 1.5, yb - 5], [xb - 1.5, yb + 5], [xa + 1.5, ya + 5]]), i % 4 === 1 ? nuance("bois", 0.35) : "bois", { plomb: 3, v: x > y ? 0 : 1 });
  }
  const main = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [fleche(t)[0], fleche(t)[1] - 34 + Math.sin(t * Math.PI) * 6]);
  m.trait([1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const [x, y] = fleche(i / 10); return `M${Math.round(x)} ${Math.round(y - 32 + Math.sin((i / 10) * Math.PI) * 6)}L${Math.round(x)} ${Math.round(y - 4)}`; }).join(""), { l: 2.6 });
  fil(m, main, { l: 5, couleur: "cuir" });
  // des fanions sous le tablier
  for (const [t, c] of [[0.2, "rubis"], [0.32, "soleil"], [0.44, "turquoise"], [0.56, "rubis"], [0.68, "soleil"], [0.8, "turquoise"]]) {
    const [x, y] = fleche(t);
    m.verre(poly([[x - 8, y + 6], [x + 8, y + 6], [x, y + 25]]), c, { plomb: 3, v: 0 });
  }
  for (const [x, y] of [[300, 170], [680, 184]]) m.verre(poly([[x - 7, y - 26], [x + 7, y - 26], [x + 7, y + 34], [x - 7, y + 34]]), "bois", { plomb: 4.5, v: 1 });
  // ----- le fond du ravin
  const sol = d.calque("sol");
  terrain(sol, [[-20, 386], [200, 370], [420, 362], [560, 364], [760, 374], [980, 388]], [SABLE, nuance(SABLE, -0.14), ["#FFD596", "#EBA45E", "#C5704E"], ["#F7B67E", "#D5804F", "#A2524C"]]);

  // ----- le feu de camp et sa marmite, des blocs, un cactus
  const a = d.calque("avant");
  rocher(a, 80, 430, 96, 74, TERRE, { forme: 1 });
  rocher(a, 900, 428, 104, 84, nuance(TERRE, -0.1), { forme: 3 });
  rocher(a, 800, 446, 44, 32, OCRE, { forme: 2 });
  rocher(a, 178, 452, 36, 26, OCRE, { forme: 4 });
  lueurs(a, [[258, 420, 74, 56]], "#FFF0A0", 0.9);
  for (const [x, l, h, c] of [[-14, 24, 42, "corail"], [14, 24, 46, "corail"], [0, 26, 54, "soleil"]]) a.verre(meche([258 + x * 0.6, 440], [258 + x * 1.7, 440 - h * 0.5], [258 + x * 0.5, 440 - h], l, 1.3), c, { plomb: 3.5, v: 0 });
  a.verre(poly([[222, 440], [292, 446], [292, 454], [222, 448]]), "bois", { plomb: 4, v: 0 });
  a.verre(poly([[226, 450], [288, 436], [290, 444], [228, 458]]), "bois", { plomb: 4, v: 0 });
  a.verre(poly([[212, 452], [252, 352], [260, 352], [220, 454]]), "bois", { plomb: 4, v: 0 });
  a.verre(poly([[304, 452], [264, 352], [256, 352], [296, 454]]), "bois", { plomb: 4, v: 1 });
  a.verre(lisse([[232, 378, 1], [228, 400], [244, 416], [272, 416], [288, 400], [284, 378, 1]]), "acier", { plomb: 5, v: 0 });
  a.verre(poly([[226, 370], [290, 370], [290, 380], [226, 380]]), nuance("acier", 0.3), { plomb: 4.5, v: 0 });
  for (const [x, y, h] of [[132, 470, 34], [842, 476, 36], [700, 440, 24]]) herbe(a, x, y, h, "miel", 4, 3);
  return d.calques();
}
