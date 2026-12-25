// Le Prince : fin, noir de cheveux, un demi-sourire. Cape rouge à haut col, collier à trois breloques, épée à fioles.
import {
  vitrail, rosace, aura, blesser, tete, meche, lisse, nuance, pose, poseur, rond, poing, rouage, fil, dents,
  poly, fiole, epee, capeEpaules, buste, goutte,
} from "./style.mjs";

const NOIR = ["#6A6EA6", "#2F3060", "#1F1F42"];

/** L'épée à fioles : garde en demi-engrenage, deux tuyaux de cuivre qui nourrissent la lame. */
function epeeFioles(L, { x, y, r, s = 1, elite }) {
  const q = (d) => pose(d, { x, y, r, s });
  const c = poseur({ x, y, r, s });
  epee(L, { x, y, r, s, long: 372, large: 27, garde: "rouage", metal: elite ? "givre" : "acier" });
  for (const [k, liquide] of [[-1, "turquoise"], [1, "miel"]]) {
    fil(L, [[k * 33, -82], [k * 30, -104], [k * 10, -112], [k * 7, -146]].map((p) => c(...p)), { l: 6, couleur: "cuivre" });
    const [fx, fy] = c(k * 33, -52);
    fiole(L, { x: fx, y: fy, h: 62 * s, r: r + k * 12, liquide });
  }
  L.verre(q(dents(0, -14, 17, 9, 5)), "laiton", { plomb: 4, v: 0 });
  L.verre(q(rond(0, -14, 9)), "rubis", { plomb: 3, v: 0 });
}

export function prince({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#FFE1D8", "#F58E90", "#D24A60"], soleil: "#FFF8E2", dehors: ["#FF9C9C", "#DE4A5E", "#9C2444"], heure: [-104, -58] });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 246, y: elite ? 198 : 204, s: 0.96, r: wounded ? 5 : elite ? -5 : -3, tourne: 0.17, large: 0.91, haut: 1.04, machoire: 0.9, nez: "fin", peau: "claire" });
  const cp = "rubis";

  // Le haut col, vu de l'intérieur
  const cape = d.calque("cape");
  cape.verre(lisse([[108, 246, 1], [150, 308], [200, 344], [256, 356], [312, 344], [360, 308], [400, 240, 1], [400, 330], [372, 400], [256, 440], [140, 400], [112, 330]]), nuance(cp, -0.42), { plomb: 7, v: 2 });

  const corps = d.calque("corps");
  buste(corps, { x: 254, y: 352, large: 150, couleur: "lin" });
  T.cou(corps, { large: 33 });

  const tenue = d.calque("tenue");
  // Pourpoint crème, col droit, boutons
  tenue.verre(lisse([[208, 352, 1], [252, 380], [300, 350, 1], [306, 374], [254, 408, 1], [202, 376]]), nuance("lin", 0.5), { plomb: 5, v: 0 });
  capeEpaules(tenue, { x: 256, y: 420, s: 1.02, couleur: cp });
  // Revers dorés de la cape, puis le col dressé
  for (const k of [-1, 1]) {
    const q = (pts) => lisse(pts.map(([a, b, c]) => [255 + k * a, b, c]));
    tenue.verre(q([[52, 352, 1], [72, 366], [12, 432, 1], [6, 414, 1]]), "miel", { plomb: 4, v: 0 });
    tenue.verre(q([[148, 236, 1], [128, 300], [92, 342], [46, 362, 1], [58, 394, 1], [116, 376], [152, 326], [160, 270]]), k < 0 ? nuance(cp, 0.22) : cp, { plomb: 7, v: k < 0 ? 0 : 1 });
    tenue.verre(q([[148, 236, 1], [128, 300], [92, 342], [46, 362, 1], [49, 372, 1], [98, 353], [136, 307], [153, 252]]), "miel", { plomb: 3, v: 0 });
  }
  // Collier : une chaîne, une clef, un engrenage, une boussole
  fil(tenue, [[206, 392], [220, 436], [256, 462], [292, 436], [306, 392]], { l: 4, couleur: "laiton" });
  const clef = (dd) => pose(dd, { x: 220, y: 452, r: 14, s: 1.05 });
  tenue.verre(clef(rond(0, 0, 11) + rond(0, 0, 5)), "or", { plomb: 3, v: 0, troue: true });
  tenue.verre(clef("M-3.5 10L3.5 10L3.5 42L14 42L14 35L9 35L9 30L3.5 30L3.5 50L-3.5 50Z"), "or", { plomb: 3, v: 0 });
  rouage(tenue, { x: 256, y: 482, r: 21, nombre: 10, bras: 0, trou: "rubis" });
  tenue.verre(rond(294, 456, 17), "laiton", { plomb: 4, v: 0 });
  tenue.verre(rond(294, 456, 12), "givre", { plomb: 2.5, v: 0 });
  tenue.peint('<path d="M294 445L298 456L290 456Z" fill="#D8354A"/><path d="M294 467L298 456L290 456Z" fill="#3A4A8C"/>');
  if (elite) for (const k of [-1, 1]) tenue.verre(goutte(255 + k * 118, 356, 30), "or", { plomb: 4, v: 0 });

  const L = d.calque("tete");
  T.nuque(L, nuance(NOIR, -0.25));
  T.oreilles(L);
  T.visage(L, { jeune: true });
  T.yeux(L, { iris: "#3B3466", regard: [0.3, 0], ouverture: wounded ? [0.42, 0.74] : 0.8, cernes: wounded, sourcil: { couleur: "#2C2D5C", epais: 0.85, colere: wounded ? -0.4 : 0.3 } });
  T.bouche(L, { type: wounded ? "douleur" : "narquois", large: 0.82 });

  // Cheveux lissés en arrière, une mèche rebelle
  const h = d.calque("cheveux");
  const m = (a, b, c, l, t, v) => h.verre(T.G(meche(a, b, c, l)), t, { plomb: 3.5, v });
  m([-66, -62], [-104, -20], [-88, 62], 34, nuance(NOIR, -0.2), 0);
  m([62, -62], [98, -24], [86, 46], 32, nuance(NOIR, -0.2), 1);
  m([-50, -84], [-104, -70], [-106, 26], 42, NOIR, 0);
  m([-26, -90], [-92, -128], [-116, -26], 44, nuance(NOIR, 0.22), 0);
  m([46, -86], [100, -78], [104, 10], 40, NOIR, 1);
  m([20, -88], [94, -128], [118, -34], 44, nuance(NOIR, 0.18), 1);
  m([-18, -84], [-58, -168], [-110, -78], 48, NOIR, 0);
  m([-14, -80], [44, -178], [116, -84], 52, nuance(NOIR, 0.1), 3);
  m([-22, -76], [-10, -170], [70, -142], 40, nuance(NOIR, 0.34), 0);
  m([4, -92], [44, -84], [34, -22], 15, nuance(NOIR, 0.3), 1);
  if (elite) {
    // Un cercle d'or au front
    h.decoupe(T.G(lisse([[-82, -58, 1], [-40, -76], [0, -80], [40, -76], [82, -58, 1], [83, -44, 1], [40, -61], [0, -65], [-40, -61], [-83, -44, 1]])), (c) => c.verre(T.G("M-140 -140L140 -140L140 0L-140 0Z"), "or", { plomb: 0, v: 0 }), { plomb: 4 });
    h.verre(T.F(poly([[0, -96], [13, -74], [0, -52], [-13, -74]])), "rubis", { plomb: 4, v: 0 });
  }

  const arme = d.calque("arme");
  epeeFioles(arme, { x: 406, y: 402, r: 7, s: 1.04, elite });
  arme.verre(lisse([[378, 468, 1], [428, 472, 1], [462, 540, 1], [368, 540, 1]]), nuance(cp, -0.1), { plomb: 7, v: 1 });
  arme.verre(lisse([[372, 462, 1], [430, 468, 1], [432, 492, 1], [368, 486, 1]]), "miel", { plomb: 5, v: 0 });
  poing(arme, { x: 401, y: 440, r: 7, s: 0.92, verre: "lin" });
  if (wounded) blesser(d, T, [[[0, 306], [50, 340], [78, 396], [122, 420], [140, 470], [184, 512]], [[78, 396], [60, 446], [88, 512]]], { noeud: -1 });
  return d.calques();
}
