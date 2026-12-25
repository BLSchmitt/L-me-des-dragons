// Faustine, apprentie sans maître : trois ateliers, trois incendies, et toujours une explication toute prête.
import {
  vitrail, rosace, aura, blesser, tete, crins, lunettes, meche, lisse, nuance, pose, fuseau, rond, poing,
  mainOuverte, etoile, foudre, nuee, buste, plaque, rouage, dents, ruban,
} from "./style.mjs";

const BLEU = ["#F4FAFF", "#C4DAF6", "#8FAEDC"];
const CHATAIN = ["#E0A36C", "#A5683E", "#6E4029"];

export function apprentie({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#FFE8F6", "#FFB7E2", "#F08FD0"], soleil: "#FFF8DC", dehors: ["#FFB0DE", "#EC7CC4", "#B04E92"], heure: [96, 50] });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 256, y: elite ? 222 : 228, s: 0.93, r: wounded ? -6 : elite ? 2 : 6, tourne: 0.14, haut: 0.97, genre: "f", nez: "retrousse", peau: "claire" });
  const g = (pts) => pts.map(([a, b]) => T.g(a, b));

  // La fumée du chignon
  const cape = d.calque("cape");
  const fumee = ["#FFFFFF", "#E8DDF4", "#BBA8D6"];
  nuee(cape, 408, 82, 46, 34, nuance(fumee, -0.12), { bosses: 7, plomb: 6 });
  nuee(cape, 346, 52, 44, 32, fumee, { bosses: 7, tour: 20, plomb: 6 });
  cape.verre(rond(450, 134, 14), fumee, { plomb: 5, v: 0 });
  // Chignon, traversé par une clef d'horloger
  cape.verre(T.G(ruban([-58, -196], [0, -160], [64, -124], 9)), "laiton", { plomb: 4, v: 0 });
  cape.verre(T.G(dents(-64, -200, 13, 8, 4)), "laiton", { plomb: 4, v: 0 });
  // un gros chignon enroulé en coquille
  cape.verre(T.G(rond(2, -152, 56, 50)), nuance(CHATAIN, -0.08), { plomb: 7, v: 0 });
  cape.verre(T.G(lisse([[-50, -164], [-30, -194], [10, -200], [44, -182], [52, -152], [38, -160], [10, -172], [-24, -160], [-40, -134]])), nuance(CHATAIN, 0.24), { plomb: 4, v: 0 });
  cape.verre(T.G(lisse([[-36, -136], [-20, -162], [12, -168], [36, -150], [30, -126], [14, -142], [-8, -142], [-18, -122]])), CHATAIN, { plomb: 4, v: 1 });
  cape.verre(T.G(rond(6, -138, 15, 12)), nuance(CHATAIN, 0.3), { plomb: 3.5, v: 0 });
  for (const [a, b, e] of [[[-44, -164], [-78, -186], [-86, -150]], [[46, -170], [78, -196], [90, -170]]]) cape.verre(T.G(meche(a, b, e, 13)), nuance(CHATAIN, -0.1), { plomb: 3.5, v: 0 });

  const corps = d.calque("corps");
  buste(corps, { x: 258, y: 362, large: 146, couleur: BLEU });
  T.cou(corps, { large: 30 });
  const tenue = d.calque("tenue");
  // Tablier de cuir, un peu brûlé
  tenue.verre("M204 384L222 380L232 446L212 450Z", "cuir", { plomb: 5, v: 1 });
  tenue.verre("M306 380L326 384L318 450L298 446Z", nuance("cuir", -0.15), { plomb: 5, v: 1 });
  tenue.verre(lisse([[206, 440, 1], [262, 448], [324, 440, 1], [344, 540, 1], [186, 540, 1]]), elite ? nuance("cuir", 0.2) : "cuir", { plomb: 6, v: 2 });
  tenue.verre(lisse([[286, 474, 1], [302, 462], [318, 472], [326, 494], [310, 506, 1], [298, 494], [284, 498, 1]]), ["#7A5648", "#4E342E", "#382420"], { plomb: 3.5, v: 0 });
  tenue.verre(lisse([[204, 494, 1], [218, 484], [228, 498], [222, 540, 1], [192, 540, 1]]), ["#7A5648", "#4E342E", "#382420"], { plomb: 3.5, v: 0 });
  rouage(tenue, { x: 254, y: 482, r: elite ? 24 : 18, nombre: 9, bras: 0, couleur: elite ? "or" : "laiton", trou: "rose" });
  // Foulard rose
  tenue.verre(lisse([[200, 356, 1], [226, 376], [262, 386], [298, 374], [318, 354, 1], [326, 376, 1], [300, 402], [260, 412], [222, 402], [194, 380, 1]]), "rose", { plomb: 6, v: 0 });
  tenue.verre(meche([286, 398], [306, 430], [294, 464], 26), nuance("rose", 0.25), { plomb: 4, v: 1 });

  const L = d.calque("tete");
  T.nuque(L, nuance(CHATAIN, -0.25));
  T.oreilles(L);
  T.visage(L, { jeune: true });
  T.taches(L);
  // Suie
  L.peint(`<g fill="#5A4468" opacity=".42"><path d="${T.F(lisse([[-58, 40], [-40, 34], [-28, 44], [-36, 54], [-54, 54]]))}"/><path d="${T.F(lisse([[30, -52], [46, -50], [50, -38], [36, -36]]))}"/><path d="${T.F(rond(4, 48, 6, 4))}"/></g>`);
  T.yeux(L, { iris: "#4F95DC", taille: 1.14, regard: [0.55, -0.35], ouverture: wounded ? [0.42, 0.9] : 1, cernes: wounded, sourcil: { couleur: "#B9733F", epais: 0.72, colere: wounded ? -0.9 : -0.55, haut: 0.9 } });
  T.bouche(L, { type: wounded ? "douleur" : "gene", large: 0.94, y: 2 });

  // Cheveux relevés vers le chignon
  const h = d.calque("cheveux");
  crins(
    h, T,
    [[-76, 22, 1], [-92, -20], [-92, -74], [-62, -118], [-16, -136], [36, -132], [78, -102], [94, -56], [90, -10], [76, 20, 1], [71, -20, 1], [58, -46], [44, -64, 1], [20, -56], [2, -68, 1], [-24, -54], [-44, -62, 1], [-60, -42], [-70, -16, 1]],
    [[[-130, -40], [-90, -56], [-40, -44]], [[-90, -130], [-66, -100], [-34, -56]], [[-24, -160], [-26, -110], [-10, -56]], [[24, -160], [20, -110], [16, -56]], [[70, -140], [54, -100], [38, -50]], [[130, -60], [86, -62], [50, -40]]],
    [nuance(CHATAIN, -0.18), CHATAIN, nuance(CHATAIN, 0.24), CHATAIN, nuance(CHATAIN, 0.18), CHATAIN, nuance(CHATAIN, -0.18)],
  );
  // Mèches échappées, aux pointes roussies
  for (const [a, b, e, l, t] of [[[-72, -10], [-100, 20], [-86, 62], 15, 0], [[72, -10], [98, 22], [90, 66], 15, 0], [[-18, -78], [-34, -48], [-12, -34], 13, 0.25], [[-88, -56], [-124, -70], [-132, -38], 14, 0], [[88, -70], [122, -92], [134, -66], 14, 0.1]]) h.verre(T.G(meche(a, b, e, l)), nuance(CHATAIN, t), { plomb: 3.5, v: 1 });
  if (wounded) T.bandage(h, { noeud: -1 });
  else lunettes(d.calque("accessoire"), T.G, { y: -92, r: 29, ecart: 36, verre: "turquoise" });

  // Bâton de noisetier
  const arme = d.calque("arme");
  arme.verre(fuseau([[128, 540], [118, 420], [98, 290], [104, 150]], [19, 18, 17, 13], 10), "bois", { plomb: 7, v: 3 });
  arme.verre(fuseau([[102, 214], [80, 190], [72, 152]], [11, 10, 4], 5), "bois", { plomb: 5, v: 0 });
  for (const [k, y] of [[1, 276], [-1, 318]]) arme.verre(lisse([[102 + k * 7, y, 1], [102 + k * 20, y - 20], [102 + k * 44, y - 34, 1], [102 + k * 38, y - 8]]), nuance("feuille", k > 0 ? 0.1 : -0.15), { plomb: 4, v: 0 });
  if (elite) for (const y of [186, 250]) arme.verre(pose(plaque(0, 0, 26, 13, 4), { x: 102, y, r: 2 }), "or", { plomb: 4, v: 0 });
  arme.verre(lisse([[150, 420, 1], [106, 414, 1], [62, 478], [56, 540, 1], [152, 540, 1], [160, 470]]), BLEU, { plomb: 7, v: 1 });
  arme.verre(lisse([[158, 414, 1], [98, 404, 1], [88, 434, 1], [152, 448, 1]]), nuance(BLEU, 0.3), { plomb: 5, v: 0 });
  poing(arme, { x: 115, y: 386, r: -6, s: 0.92, miroir: true });
  // « Ce n'est pas moi »
  arme.verre(lisse([[374, 440, 1], [430, 432, 1], [462, 540, 1], [362, 540, 1]]), BLEU, { plomb: 7, v: 1 });
  arme.verre(lisse([[366, 436, 1], [436, 424, 1], [444, 452, 1], [370, 464, 1]]), nuance(BLEU, 0.3), { plomb: 5, v: 0 });
  mainOuverte(arme, { x: 400, y: 386, r: 12, s: 1, miroir: true, ecart: 1.5 });

  const e = d.calque("eclat");
  foudre(e, [etoile(104, 122, elite ? 62 : 52, { branches: 8, creux: 0.42, tour: 8 })], { halo: "#FF8FDC", plomb: 4.5 });
  e.verre(etoile(104, 122, 25, { branches: 8, creux: 0.5 }), "givre", { plomb: 2.5, v: 0 });
  for (const [x, y, r, t] of [[166, 84, 17, "rose"], [46, 178, 14, "miel"], [168, 160, 11, "soleil"], [64, 60, 12, "rose"]]) e.verre(etoile(x, y, r), t, { plomb: 3, v: 0 });
  if (wounded) blesser(d, null, [[[512, 350], [470, 366], [444, 410], [410, 424], [396, 470], [360, 512]], [[444, 410], [452, 456], [430, 512]]]);
  return d.calques();
}
