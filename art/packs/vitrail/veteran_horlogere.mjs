// Octavie, l'horlogère : chaque montre appartenait à un apprenti de son cercle. Elle les remonte tous les soirs.
import {
  vitrail, rosace, blesser, tete, crins, lisse, nuance, pose, rond, plis, montre, fil, buste, mainOuverte,
  rouage, goutte,
} from "./style.mjs";

const ARGENT = ["#FFFFFF", "#D9DEEC", "#9BA5C2"];
const ROBE = ["#A9A0EE", "#6157B8", "#3D3684"];

export function octavie({ wounded = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#F9EBFF", "#E6C6FF", "#D9A7FF"], soleil: "#FFF9E6", dehors: ["#F0D4FF", "#CB9CF2", "#9466C4"], heure: null });
  const T = tete({ x: 256, y: 218, s: 0.9, r: wounded ? -5 : -3, tourne: 0.16, genre: "f", large: 1.02, haut: 0.98, nez: "fin", peau: "brune" });

  // Chignon, épinglé de deux aiguilles d'horloge
  const cape = d.calque("cape");
  const ep = (r, dd) => T.G(pose(dd, { x: 0, y: -146, r }));
  cape.verre(ep(-58, "M-4 96L4 96L4 -70L13 -84L0 -112L-13 -84L-4 -70Z"), "or", { plomb: 4, v: 0 });
  cape.verre(ep(48, "M-3.5 96L3.5 96L3.5 -84L0 -108L-3.5 -84Z"), "or", { plomb: 4, v: 0 });
  cape.verre(ep(48, rond(0, -72, 11) + rond(0, -72, 5)), "or", { plomb: 3.5, v: 0, troue: true });
  cape.verre(T.G(rond(0, -146, 62, 50)), nuance(ARGENT, -0.18), { plomb: 7, v: 0 });
  cape.verre(T.G(lisse([[-56, -156], [-30, -190], [12, -194], [50, -174], [58, -142], [40, -154], [8, -168], [-28, -154], [-46, -126]])), ARGENT, { plomb: 4, v: 0 });
  cape.verre(T.G(lisse([[-38, -126], [-20, -156], [12, -162], [38, -144], [32, -118], [14, -136], [-8, -136], [-20, -112]])), nuance(ARGENT, -0.08), { plomb: 4, v: 1 });

  const corps = d.calque("corps");
  buste(corps, { x: 260, y: 362, large: 138, couleur: ROBE });
  T.cou(corps, { large: 28 });
  const tenue = d.calque("tenue");
  // Col montant de dentelle, châle, boutons-rouages
  for (const k of [-1, 1]) {
    const q = (pts) => lisse(pts.map(([a, b, c]) => [260 + k * a, b, c]));
    plis(tenue, q([[28, 356, 1], [84, 366], [130, 398], [152, 460], [158, 540, 1], [70, 540, 1], [58, 470], [6, 424, 1]]), [[[260 + k * 40, 350], [260 + k * 104, 440], [260 + k * 112, 540]]], k < 0 ? [nuance("prune", 0.14), "prune"] : ["prune", nuance("prune", -0.2)], { sens: "droite" });
    tenue.verre(q([[30, 318, 1], [48, 332, 1], [54, 366, 1], [30, 392], [2, 410, 1], [4, 384], [24, 362]]), nuance("lin", 0.5), { plomb: 5, v: k < 0 ? 0 : 1 });
  }
  rouage(tenue, { x: 260, y: 414, r: 17, nombre: 9, bras: 0, couleur: "or", trou: "amethyste" });
  for (const y of [456, 492]) tenue.verre(rond(260, y, 8), "or", { plomb: 3.5, v: 0 });

  const L = d.calque("tete");
  T.nuque(L, nuance(ARGENT, -0.35));
  T.oreilles(L);
  T.visage(L);
  T.rides(L, { age: 2 });
  T.yeux(L, { iris: "#7A4F9E", taille: 1.02, regard: [-0.5, 0.15], ouverture: wounded ? [0.42, 0.8] : 0.84, cernes: wounded, sourcil: { couleur: "#A9AEC4", epais: 0.75, colere: wounded ? -0.6 : -0.1, haut: 0.4 } });
  T.bouche(L, { type: wounded ? "douleur" : "coin", large: 0.96 });
  for (const k of [-1, 1]) L.verre(T.G(goutte(k * 77, 50, 24)), "amethyste", { plomb: 3.5, v: 0 });

  const h = d.calque("cheveux");
  crins(
    h, T,
    [[-76, 14, 1], [-92, -24], [-90, -76], [-60, -116], [-14, -132], [34, -128], [74, -102], [92, -60], [90, -14], [76, 14, 1], [70, -22, 1], [58, -52], [30, -74], [0, -82, 1], [-30, -72], [-58, -46], [-70, -18, 1]],
    [[[-130, -40], [-92, -56], [-44, -36]], [[-90, -130], [-68, -100], [-38, -50]], [[-32, -160], [-32, -112], [-18, -60]], [[4, -160], [4, -110], [2, -60]], [[40, -150], [38, -108], [20, -60]], [[92, -130], [68, -96], [40, -50]], [[130, -50], [92, -54], [50, -40]]],
    [nuance(ARGENT, -0.2), ARGENT, nuance(ARGENT, -0.12), ARGENT, nuance(ARGENT, -0.06), nuance(ARGENT, -0.16), ARGENT, nuance(ARGENT, -0.24)],
  );

  // Monocle et sa chaînette
  const acc = d.calque("accessoire");
  const [ox, oy] = T.f(35, 0);
  fil(acc, [[ox + 20, oy + 16], [ox + 40, oy + 70], [ox + 22, oy + 130], [ox - 6, oy + 176]], { l: 3, couleur: "or" });
  acc.verre(rond(ox, oy, 31) + rond(ox, oy, 24.5), "or", { plomb: 3.5, v: 0, troue: true });
  acc.peint(`<circle cx="${ox}" cy="${oy}" r="24" fill="#E9F6FF" opacity=".22"/><path d="M${ox - 17} ${oy + 3}L${ox - 1} ${oy - 19}L${ox + 6} ${oy - 18}L${ox - 13} ${oy + 10}Z" fill="#fff" opacity=".7"/>`);

  // Les montres flottent, chacune arrêtée à son heure
  const arme = d.calque("arme");
  const chaine = (pts) => fil(arme, pts, { l: 3.5, couleur: "laiton" });
  chaine([[84, 214], [52, 196], [44, 156], [74, 142], [104, 150], [96, 116], [112, 74]]);
  chaine([[424, 80], [462, 78], [474, 128], [452, 180], [404, 196], [396, 226], [424, 256]]);
  montre(arme, { x: 92, y: 268, r: 40, tour: -10, heure: [150, 20] });
  montre(arme, { x: 408, y: 124, r: 34, tour: 14, heure: [-70, 200], boitier: "cuivre" });
  montre(arme, { x: 436, y: 306, r: 37, tour: -14, heure: [60, -110], boitier: "or" });
  montre(arme, { x: 122, y: 108, r: 26, tour: -22, heure: [210, 80], boitier: "acier" });
  // La main qui les appelle
  arme.verre(lisse([[88, 452, 1], [146, 460, 1], [168, 540, 1], [68, 540, 1]]), ROBE, { plomb: 7, v: 1 });
  arme.verre(lisse([[78, 446, 1], [112, 452], [154, 456, 1], [156, 482, 1], [112, 476], [74, 470, 1]]), nuance("lin", 0.5), { plomb: 5, v: 0 });
  mainOuverte(arme, { x: 116, y: 408, r: -8, s: 0.92, peau: "brune", ecart: 1.25, miroir: true });
  if (wounded) {
    blesser(d, T, [[[512, 350], [470, 366], [444, 410], [410, 424], [396, 470], [360, 512]], [[444, 410], [452, 456], [430, 512]], [[424, 280], [434, 300], [428, 316], [446, 336]]], { toile: ["#FFE7B4", "#E2BA78", "#B48648"] });
  }
  return d.calques();
}
