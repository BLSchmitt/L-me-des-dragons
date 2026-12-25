// La Chamane : rousse, sauvage et mécano. Gant de cuivre, long fil, petit totem.
import {
  vitrail, rosace, aura, felures, eclair, foudre, tete, coiffure, meche, lisse, nuance, pose, goutte, ruban, rond, plis, poing, rivets,
  rouage, tresse, perles, fil, plume, dents,
} from "./style.mjs";

const ROUX = "roux";
const ROUX2 = "carotte";

/** Petit totem : une chouette de bois aux yeux de rouage, plantée sur sa hampe. */
function totem(L, { x, y, s = 1, r = 0 }) {
  const p = (d) => pose(d, { x, y, s, r });
  L.verre(p(ruban([0, 50], [2, 220], [0, 420], 15, 17)), "bois", { plomb: 6, v: 3 });
  plume(L, pt(p, -30, 30), pt(p, -62, 60), pt(p, -66, 112), 20 * s, "corail", { bout: "lin" });
  plume(L, pt(p, 30, 30), pt(p, 58, 62), pt(p, 56, 112), 20 * s, "turquoise", { bout: "lin" });
  L.verre(p(lisse([[-34, -38], [-46, -72, 1], [-14, -52], [14, -52], [46, -72, 1], [34, -38], [44, 0], [34, 44], [0, 58], [-34, 44], [-44, 0]])), "bois", { plomb: 7, v: 0 });
  L.verre(p(lisse([[-34, 12, 1], [0, 26], [34, 12, 1], [30, 42], [0, 54], [-30, 42]])), "ambre", { plomb: 4, v: 2 });
  for (const k of [-1, 1]) {
    L.verre(p(dents(k * 18, -14, 17, 9, 4)), "laiton", { plomb: 4, v: 0 });
    L.verre(p(rond(k * 18, -14, 10)), "soleil", { plomb: 3, v: 0 });
    L.verre(p(rond(k * 18, -14, 3.6)), "nuit", { plomb: 0, v: 0 });
  }
  L.verre(p("M-7 -4L7 -4L0 14Z"), "miel", { plomb: 3.5, v: 0 });
}
const pt = (q, x, y) => q(`M${x} ${y}`).slice(1).split(" ").map(Number);

export function chamane({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#FFF6B0", "#FFE04A", "#F2B22E"], soleil: "#FFFDE4", dehors: "cobalt", petales: elite ? 8 : 12, heure: null });
  if (elite) aura(d.calque("aura"), { couleur: "turquoise" });
  const T = tete({ x: 250, y: elite ? 204 : 210, r: wounded ? -5 : elite ? 3 : 2, tourne: 0.17, peau: "halee", genre: "f", miroir: true });

  // Crinière dans le dos
  const cape = d.calque("cape");
  // Élite : une coiffe de plumes s'ouvre en éventail
  if (elite) for (const [a, c] of [[-52, "corail"], [-30, "miel"], [-8, "turquoise"], [14, "miel"], [36, "corail"]]) {
    const q = (px, py) => pt((x) => T.G(pose(x, { y: -70, r: a + 8 })), px, py);
    plume(cape, q(0, -20), q(6, -80), q(0, -146), 30, "lin", { bout: c, plomb: 4.5 });
  }
  const m = (a, b, c, l, t, v) => cape.verre(T.G(meche(a, b, c, l)), t, { plomb: 4, v });
  m([-50, -60], [-150, -30], [-150, 120], 80, nuance(ROUX, -0.2), 0);
  m([50, -60], [150, -30], [158, 110], 80, nuance(ROUX, -0.2), 1);
  m([-60, -30], [-120, 40], [-104, 190], 70, ROUX, 0);
  m([60, -30], [122, 40], [112, 190], 70, ROUX, 1);

  const corps = d.calque("corps");
  corps.verre(lisse([[104, 540, 1], [110, 450], [140, 400], [204, 364], [298, 364], [364, 400], [394, 450], [400, 540, 1]]), ["#FFDDB0", "#EBAE78", "#C98556"], { plomb: 7, v: 0 });
  T.cou(corps, { large: 31, bas: 178 });

  const tenue = d.calque("tenue");
  // Drapé plissé, croisé
  const t = "emeraude";
  plis(tenue, lisse([[330, 372, 1], [376, 396], [404, 448], [412, 540, 1], [150, 540, 1], [196, 470], [262, 424]]), [[[318, 372], [240, 450], [170, 540]], [[336, 376], [286, 460], [232, 540]], [[354, 384], [330, 460], [300, 540]], [[374, 396], [372, 460], [360, 540]]], [nuance("lin", -0.1), "lin", nuance("lin", 0.3), "lin", nuance("lin", -0.16)], { sens: "droite" });
  plis(tenue, lisse([[176, 370, 1], [130, 394], [98, 446], [88, 540, 1], [360, 540, 1], [320, 486], [240, 430]]), [[[134, 388], [126, 470], [134, 540]], [[152, 378], [166, 470], [196, 540]], [[168, 370], [214, 466], [262, 540]], [[180, 368], [262, 460], [326, 540]]], [nuance(t, -0.2), t, nuance(t, 0.24), t, nuance(t, 0.12)], { sens: "droite" });
  // Collier de perles, de dents et de rouages
  perles(tenue, [[196, 366], [212, 398], [250, 414], [290, 398], [306, 366]], 8, ["lin", "cuivre", "turquoise"], [7, 8.5, 7]);
  rouage(tenue, { x: 250, y: 432, r: 22, nombre: 10, bras: 0, trou: "soleil" });

  const L = d.calque("tete");
  T.nuque(L, nuance(ROUX, -0.25));
  T.oreilles(L);
  T.visage(L);
  // Peintures claires sur les pommettes
  for (const k of [-1, 1]) {
    L.verre(T.F(`M${k * 62} 14Q${k * 40} 31 ${k * 19} 25L${k * 21} 32Q${k * 42} 39 ${k * 64} 21Z`), "givre", { plomb: 2, v: 2, doux: true });
    L.verre(T.F(`M${k * 60} 29Q${k * 44} 42 ${k * 27} 40L${k * 30} 46Q${k * 46} 48 ${k * 58} 37Z`), "givre", { plomb: 2, v: 2, doux: true });
  }
  T.yeux(L, { iris: "#A8602A", taille: 1.1, ouverture: wounded ? [0.9, 0.45] : 0.98, cernes: wounded, sourcil: { couleur: "#A8431F", epais: 0.72, colere: wounded ? -0.5 : 0.3 } });
  T.bouche(L, { type: wounded ? "douleur" : "coin", large: 0.86 });

  const h = d.calque("cheveux");
  coiffure(h, T, "longs", [ROUX, ROUX2, nuance(ROUX, -0.16)]);
  tresse(h, [pt(T.G, 78, 6), pt(T.G, 104, 90), pt(T.G, 86, 180), pt(T.G, 96, 250)], 40, ROUX, { perles: ["laiton", "turquoise", "lin"] });
  tresse(h, [pt(T.G, -80, 6), pt(T.G, -104, 90), pt(T.G, -88, 170), pt(T.G, -96, 240)], 40, ROUX2, { perles: ["turquoise", "laiton", "lin"] });
  // Serre-tête : fil de cuivre et goutte de soleil
  fil(h, [pt(T.G, -88, -44), pt(T.G, -40, -66), pt(T.G, 0, -70), pt(T.G, 40, -66), pt(T.G, 88, -44)], { l: 6 });
  if (!wounded) h.verre(T.G(goutte(6, -62, elite ? 34 : 26)), elite ? "turquoise" : "soleil", { plomb: 3.5, v: 0 });

  totem(d.calque("accessoire"), { x: 98, y: 178, s: 1.02, r: -6 });

  const arme = d.calque("arme");
  fil(arme, [[398, 380], [452, 420], [424, 470], [360, 462], [340, 500], [380, 540]], { l: 6 });
  arme.verre(lisse([[376, 436, 1], [424, 428, 1], [470, 540, 1], [372, 540, 1]]), "cuivreRouge", { plomb: 7, v: 1 });
  arme.verre(lisse([[366, 424, 1], [426, 412, 1], [438, 446, 1], [372, 460, 1]]), "laiton", { plomb: 6, v: 0 });
  poing(arme, { x: 390, y: 386, r: -6, verre: "cuivreRouge", s: 1.06, rivets: true });
  rivets(arme, [[382, 440], [404, 436], [426, 430]], { r: 4, couleur: "soleil" });
  foudre(d.calque("eclat"), [eclair([396, 340], [448, 172], { l: 28, amp: 18, crans: 4 }), eclair([380, 336], [352, 250], { l: 18, amp: 12, crans: 3 })]);
  if (wounded) {
    const b = d.calque("blessure");
    T.bandage(b);
    felures(b, [[[0, 320], [50, 350], [76, 402], [120, 424], [136, 470], [180, 512]], [[76, 402], [60, 450], [90, 512]]]);
  }
  return d.calques();
}
