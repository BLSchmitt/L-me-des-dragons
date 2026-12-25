// Colin, le braconnier : à son chapeau, la plume du premier tombé. Il se lève toujours avant l'aube.
import {
  poing, vitrail, rosace, felures, tete, lisse, nuance, pose, ruban, rond, plis, rivets, plume, meche, fil, buste,
  polaire, poly, secteur,
} from "./style.mjs";

const POIL = ["#D8A878", "#96643F", "#5F3B28"];
const FEUTRE = ["#C2B27C", "#7F7143", "#524728"];
const VESTE = ["#B9C48C", "#71824C", "#455632"];

/** Piège à mâchoires, ouvert : deux arcs dentés, la palette au milieu. */
function piege(L, { x, y, r = 40 }) {
  for (const a of [0, 180]) {
    const crocs = Array.from({ length: 7 }, (_, i) => a - 78 + i * 26);
    for (const t of crocs) L.verre(poly([polaire(x, y, r * 0.84, t - 9), polaire(x, y, r * 0.52, t), polaire(x, y, r * 0.84, t + 9)]), "givre", { plomb: 3, v: 0 });
    L.verre(secteur(x, y, r * 0.8, r, a - 88, a + 88), "acier", { plomb: 4.5, v: a ? 1 : 0 });
  }
  for (const k of [-1, 1]) L.cercle(x + k * r * 0.94, y, r * 0.17, "laiton", { plomb: 4, v: 0 });
  L.cercle(x, y, r * 0.26, "cuivre", { plomb: 4, v: 0 });
}

export function colin({ wounded = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#FFF4D2", "#E2CF92", "#B7A05A"], soleil: "#FFE2C4", dehors: ["#D9C888", "#A08B48", "#66582E"], heure: [-122, -88] });
  const T = tete({ x: 254, y: 222, s: 0.94, r: wounded ? 7 : 5, tourne: 0.2, large: 0.87, haut: 1.04, machoire: 0.86, nez: "pointu", peau: "halee", miroir: true });

  const corps = d.calque("corps");
  buste(corps, { x: 256, y: 370, large: 128, couleur: "lin" });
  T.cou(corps, { large: 33 });

  const tenue = d.calque("tenue");
  for (const k of [-1, 1]) {
    const q = (pts) => lisse(pts.map(([a, b, c]) => [256 + k * a, b, c]));
    plis(tenue, q([[46, 366, 1], [98, 384], [136, 424], [150, 540, 1], [34, 540, 1], [30, 440]]), [[[256 + k * 84, 360], [256 + k * 96, 440], [256 + k * 88, 540]]], k < 0 ? [nuance(VESTE, 0.1), VESTE] : [nuance(VESTE, -0.08), nuance(VESTE, -0.24)], { sens: "droite" });
  }
  tenue.verre(ruban([356, 398], [270, 470], [176, 540], 24), "cuir", { plomb: 5, v: 0 });
  // Le collet : une boucle de laiton, prête, sur l'épaule
  fil(tenue, [[150, 398], [126, 440], [140, 484], [176, 482], [186, 440], [160, 408], [128, 424], [134, 470], [120, 520]], { l: 4.5, couleur: "laiton" });
  piege(tenue, { x: 342, y: 472, r: 42 });
  for (const [x, y, r] of [[306, 444, -50], [294, 432, 40], [282, 424, -60]]) tenue.verre(pose(rond(0, 0, 10, 6.5) + rond(0, 0, 5.5, 2.5), { x, y, r }), "acier", { plomb: 2.5, v: 0, troue: true });
  if (wounded) {
    // Le bras en écharpe : une grande tache de lin, visible à 40 px, et la main qui en sort
    poing(tenue, { x: 356, y: 486, r: 78, s: 0.8 });
    plis(tenue, lisse([[206, 408, 1], [310, 408, 1], [330, 444], [352, 470, 1], [340, 506], [250, 530], [172, 526, 1], [150, 500], [176, 452]]), [[[226, 400], [196, 460], [150, 520]], [[256, 400], [246, 470], [220, 540]], [[288, 400], [300, 460], [300, 530]]], [nuance("lin", -0.1), "lin", nuance("lin", 0.4), nuance("lin", -0.14)], { sens: "droite", plomb: 6 });
    // l'avant-bras se devine sous la toile
    for (const [y, l] of [[462, 4], [508, 3]]) tenue.trait(`M178 ${y + 8}Q250 ${y + 20} 338 ${y - 6}`, { l });
  }
  // Foulard à pois, noué de côté
  const F = ["#FFB59C", "#EA5F48", "#A93839"];
  tenue.verre(meche([316, 396], [338, 410], [336, 436], 30, 1.2), nuance(F, -0.2), { plomb: 5, v: 1 });
  tenue.verre(meche([314, 390], [360, 384], [392, 408], 28, 1.2), F, { plomb: 5, v: 0 });
  plis(tenue, lisse([[186, 352, 1], [214, 372], [256, 382], [298, 368], [324, 344, 1], [342, 378], [320, 414], [262, 434], [206, 418], [174, 384]]), [[[180, 372], [250, 400], [336, 362]], [[176, 394], [250, 420], [334, 390]]], [nuance(F, 0.22), F, nuance(F, -0.16)], { sens: "bas" });
  for (const [x, y] of [[214, 384], [252, 396], [292, 386], [230, 410], [272, 414], [306, 402]]) tenue.verre(rond(x, y, 5), "lin", { plomb: 0, v: 0 });

  const L = d.calque("tete");
  T.nuque(L, nuance(POIL, -0.25));
  T.oreilles(L);
  T.visage(L);
  T.chaume(L, { couleur: "#8A5B3C", op: 0.24 });
  T.rides(L);
  T.yeux(L, { iris: "#8C9A34", taille: 0.98, regard: [-0.75, 0.05], ouverture: wounded ? [0.72, 0.38] : 0.68, cernes: wounded, sourcil: { couleur: "#6E4429", epais: 1, colere: wounded ? -0.4 : 0.35, haut: 0.4 } });
  T.bouche(L, { type: wounded ? "douleur" : "narquois", large: 1.02, y: 9 });
  // Bouc en pointe
  L.verre(T.G(lisse([[-8, 96, 1], [9, 92], [27, 95, 1], [24, 116], [11, 142, 1], [-4, 118]])), POIL, { plomb: 4, v: 0 });

  const h = d.calque("cheveux");
  for (const [a, b, c, l, t] of [[[-70, -50], [-98, -4], [-78, 50], 26, -0.15], [[-60, -52], [-84, -10], [-92, 28], 20, 0.1], [[68, -50], [96, -6], [80, 44], 26, -0.1], [[-20, -60], [-40, -36], [-30, -16], 18, 0.15]]) h.verre(T.G(meche(a, b, c, l)), nuance(POIL, t), { plomb: 3.5, v: 0 });

  // Chapeau de feutre à large bord, plume cassée
  const acc = d.calque("accessoire");
  const g = (a, b) => T.g(a, b);
  acc.verre(T.G(lisse([[-70, -66, 1], [-76, -118], [-52, -168], [-16, -160, 1], [22, -178], [62, -150], [76, -64, 1]])), FEUTRE, { plomb: 7, v: 0 });
  acc.verre(T.G(lisse([[-16, -160, 1], [22, -178], [62, -150], [76, -64, 1], [20, -72], [6, -120]])), nuance(FEUTRE, -0.18), { plomb: 4, v: 1 });
  acc.verre(T.G(lisse([[-75, -100, 1], [0, -86], [73, -98, 1], [77, -64, 1], [0, -56], [-73, -64, 1]])), "cuir", { plomb: 5, v: 0 });
  plis(acc, T.G(lisse([[-176, -44, 1], [-120, -72], [-60, -80], [0, -76], [70, -82], [130, -98], [168, -122, 1], [150, -72], [96, -42], [20, -34], [-60, -30], [-130, -28]])), [[g(-90, -140), g(-70, -50), g(-90, 0)], [g(20, -140), g(10, -50), g(30, 0)], [g(96, -140), g(84, -60), g(110, 0)]].reverse(), [nuance(FEUTRE, -0.1), nuance(FEUTRE, 0.12), nuance(FEUTRE, 0.3), nuance(FEUTRE, 0.14)], { sens: "droite" });
  plume(acc, g(66, -78), g(96, -130), g(98, -206), 34, "lin", { bout: null, plomb: 5 });
  plume(acc, g(98, -202), g(134, -200), g(160, -158), 30, "lin", { bout: "corail", plomb: 5 });
  rivets(acc, [g(66, -82)], { r: 9, couleur: "laiton" });

  if (wounded) {
    const b = d.calque("blessure");
    // Le chapeau reste ; le pansement et le bandeau passent sous le bord
    b.verre(T.F("M-60 34L-24 26L-21 42L-57 50Z"), "lin", { plomb: 3, v: 0 });
    b.verre(T.F("M-48 31L-34 28L-31 44L-45 47Z"), nuance("lin", 0.6), { plomb: 2, v: 0 });
    b.verre(T.G(lisse([[-80, -46, 1], [0, -36], [80, -44, 1], [82, -22, 1], [0, -14], [-82, -24, 1]])), "lin", { plomb: 5, v: 0 });
    for (const a of [-50, -10, 32]) b.trait(T.G(`M${a} -42L${a + 14} -16`), { l: 2.5 });
    b.verre(T.G(meche([-78, -34], [-108, -10], [-118, 36], 20)), nuance("lin", -0.1), { plomb: 4, v: 0 });
    felures(b, [[[0, 330], [46, 356], [70, 404], [110, 424], [124, 470], [160, 512]], [[70, 404], [52, 450], [76, 512]]]);
  }
  return d.calques();
}
