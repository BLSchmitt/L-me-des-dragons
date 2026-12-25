// Grands-Yeux, le gnoll du ravin : il est remonté. Oreilles immenses, yeux tout ronds, massue trop grande, un jambon d'avance.
import {
  vitrail, rosace, aura, felures, meche, lisse, nuance, pose, poseur, fuseau, rond, plis, poing, rouage,
  oeilRond, ruban, epauliere, fil, TRAIT,
} from "./style.mjs";

const FAUVE = ["#FFD79C", "#EE9A4D", "#B8632F"];
const CREME = ["#FFF6DE", "#F9DDAE", "#DDAE78"];
const BRUN = ["#A8755A", "#6E4636", "#4C2D28"];
const ROSE = ["#FFDCCB", "#F4A992", "#CC7468"];

export function gnoll({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#DDFBF6", "#A2E2DC", "#5DB8BE"], soleil: "#FFFBE6", dehors: ["#FFC27A", "#F0913F", "#C25E2C"], heure: [-60, -118], petales: 10 });
  if (elite) aura(d.calque("aura"));
  const O = { x: 250, y: elite ? 232 : 238, r: wounded ? -6 : elite ? 2 : 4 };
  const p = (dd) => pose(dd, O);
  const c = poseur(O);

  // Les oreilles, dont une déchirée
  const cape = d.calque("cape");
  const oreille = (k, pts, dedans) => {
    const q = (l) => lisse(l.map(([a, b, v]) => [...c(k * a, b), v]));
    cape.verre(q(pts), k < 0 ? nuance(FAUVE, 0.1) : FAUVE, { plomb: 7, v: k < 0 ? 0 : 1 });
    cape.verre(q(dedans), ROSE, { plomb: 4, v: 2 });
  };
  oreille(-1, [[34, -88, 1], [78, -152], [134, -184], [176, -160], [184, -98], [154, -38], [98, 0, 1]], [[62, -84, 1], [98, -136], [138, -158], [160, -136], [160, -92], [134, -46], [98, -26, 1]]);
  oreille(1, [[34, -88, 1], [78, -152], [116, -178], [124, -142, 1], [142, -184, 1], [176, -160], [184, -118], [160, -104, 1], [182, -82, 1], [154, -38], [98, 0, 1]], [[62, -84, 1], [94, -132], [112, -148], [124, -120, 1], [142, -154], [160, -132], [148, -104, 1], [158, -80], [134, -46], [98, -26, 1]]);
  if (elite) for (const a of [0, 1]) cape.verre(rond(...c(-172 + a * 12, -92 + a * 26), 11) + rond(...c(-172 + a * 12, -92 + a * 26), 5.5), "or", { plomb: 3, v: 0, troue: true });

  const corps = d.calque("corps");
  plis(corps, lisse([[76, 540, 1], [92, 446], [138, 392], [210, 360], [292, 360], [366, 392], [410, 446], [424, 540, 1]]), [[[176, 360], [158, 440], [166, 540]], [[330, 360], [340, 440], [332, 540]]], [nuance(FAUVE, 0.05), CREME, nuance(FAUVE, -0.12)], { sens: "droite" });

  const tenue = d.calque("tenue");
  // Gilet de cuir, col de poils bruns, bandoulière et jambon
  for (const k of [-1, 1]) tenue.verre(lisse([[251 + k * 92, 376, 1], [251 + k * 142, 416], [251 + k * 164, 540, 1], [251 + k * 58, 540, 1], [251 + k * 50, 440]]), k < 0 ? "cuir" : nuance("cuir", -0.15), { plomb: 6, v: k < 0 ? 0 : 1 });
  for (const [a, l] of [[-104, 38], [104, 38], [-68, 44], [68, 44], [-30, 48], [30, 48], [0, 52]]) tenue.verre(meche([251 + a * 0.82, 356], [251 + a * 1.05, 396], [251 + a * 1.12, 384 + l], 44), Math.abs(a) > 60 ? BRUN : nuance(BRUN, 0.2), { plomb: 4, v: 2 });
  if (elite) {
    epauliere(tenue, { x: 128, y: 410, s: 0.78, r: -10 });
    fil(tenue, [[190, 392], [251, 452], [312, 392]], { l: 5, couleur: "laiton" });
    rouage(tenue, { x: 251, y: 458, r: 27, nombre: 10, bras: 5, couleur: "or", trou: "rubis" });
  } else {
    fil(tenue, [[190, 392], [251, 444], [312, 392]], { l: 4, couleur: "cuir" });
    rouage(tenue, { x: 251, y: 452, r: 19, nombre: 9, bras: 0, trou: "ambre" });
  }
  // Le jambon, pendu à la bandoulière : la couenne, la tranche rose, l'os
  const j = (dd) => pose(dd, { x: 140, y: 470, r: 26, s: 1.08 });
  tenue.verre(j("M-7 -70L7 -70L6 -34L-6 -34Z"), "lin", { plomb: 4, v: 0 });
  for (const k of [-1, 1]) tenue.verre(j(rond(k * 8, -72, 9.5)), "lin", { plomb: 4, v: 0 });
  tenue.verre(j(lisse([[0, -46], [15, -34], [34, -4], [42, 28], [24, 52], [-24, 52], [-42, 28], [-34, -4], [-15, -34]])), ["#F2B06A", "#C26F38", "#8A4527"], { plomb: 6, v: 0 });
  tenue.verre(j(rond(0, 26, 34, 24)), "lin", { plomb: 4, v: 0 });
  tenue.verre(j(rond(0, 26, 27, 17.5)), ["#FFB8AE", "#F0807C", "#C9505C"], { plomb: 0, v: 0 });
  tenue.verre(j(rond(3, 25, 8, 6.5)), "lin", { plomb: 3, v: 0 });

  // Crinière en brosse, puis la tête
  const L = d.calque("tete");
  for (const [a, b, e, t] of [[-46, -92, -34, 0], [46, -80, 26, 0], [-24, -124, -22, 1], [26, -112, 18, 1], [2, -140, 4, 2]]) L.verre(p(meche([a, -60], [a * 1.1 + e * 0.2, b - 10], [a + e - 16, b - 28], 44)), nuance(BRUN, [-0.1, 0.12, 0.28][t]), { plomb: 4, v: t });
  L.decoupe(
    p(lisse([[0, -106], [54, -100], [100, -66], [118, -10], [112, 38], [86, 78], [60, 112], [0, 128], [-60, 112], [-86, 78], [-112, 38], [-118, -10], [-100, -66], [-54, -100]])),
    (q) => {
      q.verre("M0 0L512 0L512 512L0 512Z", FAUVE, { plomb: 0, v: 0 });
      q.verre(p("M-20 -130L20 -130L12 0L-12 0Z"), nuance(FAUVE, 0.3), { plomb: 3, doux: true, v: 0 });
      for (const k of [-1, 1]) {
        q.verre(p(lisse([[k * 130, -4], [k * 88, 30], [k * 74, 70], [k * 60, 130], [k * 130, 130]])), k < 0 ? nuance(FAUVE, 0.16) : nuance(FAUVE, -0.2), { plomb: 3, doux: true, v: 1 });
        q.verre(p(rond(k * 50, -20, 60, 62)), CREME, { plomb: 3.5, v: k < 0 ? 0 : 3 });
      }
      // taches
      for (const [x, y, r] of [[-98, 44, 9], [-84, 66, 7], [-104, 20, 6], [98, 44, 9], [84, 68, 7], [106, 18, 6], [-14, -88, 7], [14, -92, 6], [0, -74, 5]]) q.verre(p(rond(x, y, r, r * 0.8)), BRUN, { plomb: 0, v: 0 });
    },
    { plomb: 7 },
  );
  // Museau
  L.verre(p(lisse([[0, 14], [34, 24], [66, 52], [72, 86], [44, 112], [0, 118], [-44, 112], [-72, 86], [-66, 52], [-34, 24]])), CREME, { plomb: 5, v: 2 });
  L.verre(p(lisse([[0, 14], [24, 20], [34, 36], [18, 54], [0, 60], [-18, 54], [-34, 36], [-24, 20]])), ["#8A5E6A", "#573647", "#3C2436"], { plomb: 5, v: 0 });
  L.peint(`<path d="${p(rond(-12, 27, 7, 4))}" fill="#fff" opacity=".75"/>`);
  // Un sourire de travers, deux crocs qui dépassent
  const rire = wounded ? "M-50 96Q-24 80 0 88Q26 80 50 96" : "M-56 76Q-34 96 0 84Q34 96 56 74";
  L.verre(p(`M-38 ${wounded ? 84 : 88}L-30 62L-20 ${wounded ? 84 : 90}Z`), "givre", { plomb: 2.5, v: 0 });
  L.verre(p(`M36 ${wounded ? 84 : 89}L30 70L20 ${wounded ? 84 : 90}Z`), "givre", { plomb: 2.5, v: 0 });
  L.peint(`<path d="${p(`M0 60L0 ${wounded ? 88 : 84}${rire}`)}" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`);
  // Les yeux
  const or = ["#FFF3A6", "#F2BE3C", "#B87A1E"];
  for (const k of [-1, 1]) {
    const mi = wounded && k > 0;
    oeilRond(L, { x: c(k * 50, 0)[0], y: c(k * 50, -22)[1], r: 47, iris: or, blanc: "givre", paupiere: mi ? 0.5 : wounded ? 0.12 : 0, bas: mi ? 0.12 : 0, regard: [0.1, -0.1], peau: FAUVE, pupille: elite ? 0.5 : 0.44, plomb: 5 });
    // sourcils en touffe, tout en haut
    const h = wounded ? 8 : 0;
    L.verre(p(meche([k * 30, -78 + h], [k * 52, -104 + h], [k * 88, -78 + h * 2.4], 17)), BRUN, { plomb: 3.5, v: 0 });
  }

  // Massue cloutée, trop grande pour lui
  const arme = d.calque("arme");
  arme.verre(fuseau([[318, 540], [372, 440], [410, 356]], [24, 26, 32], 6), "bois", { plomb: 7, v: 3 });
  // les clous du bord dépassent de la silhouette
  const q = (dd) => pose(dd, { x: 404, y: 384, r: 21 });
  for (const [x, y, r] of [[-56, -96, -90], [-60, -164, -84], [-34, -220, -34], [22, -226, 24], [58, -174, 84], [54, -102, 92]]) arme.verre(q(pose("M-12 4L0 -26L12 4Z", { x, y, r })), "acier", { plomb: 5, v: 0 });
  plis(arme, q(lisse([[-22, 14, 1], [-36, -36], [-56, -100], [-60, -166], [-40, -212], [0, -228], [40, -212], [60, -166], [54, -100], [34, -36], [20, 14, 1]])), [[[-30, 20], [-22, -100], [-14, -240]], [[6, 20], [16, -100], [18, -240]]].map((l) => l.map(([a, b]) => poseur({ x: 404, y: 384, r: 21 })(a, b))), [nuance("bois", 0.18), "bois", nuance("bois", -0.22)], { sens: "droite" });
  for (const y of [-52, -140]) arme.verre(q(ruban([y < -100 ? -60 : -44, y], [0, y + 14], [y < -100 ? 60 : 42, y], 18)), elite ? "or" : "laiton", { plomb: 5, v: 0 });
  for (const [x, y, r] of [[-24, -92, 11], [18, -98, 11], [-22, -182, 11], [22, -186, 11]]) {
    arme.verre(q(rond(x, y, r)), "acier", { plomb: 4, v: 0 });
    arme.verre(q(rond(x - 3, y - 3, r * 0.4)), "givre", { plomb: 0, v: 0 });
  }
  arme.verre(lisse([[318, 470, 1], [370, 462, 1], [430, 540, 1], [310, 540, 1]]), FAUVE, { plomb: 7, v: 1 });
  poing(arme, { x: 356, y: 456, r: 28, s: 1.02, verre: FAUVE });
  if (wounded) {
    const b = d.calque("blessure");
    b.decoupe(p(lisse([[-112, -66, 1], [-60, -88], [0, -92], [60, -84], [114, -44, 1], [120, -10, 1], [62, -54], [0, -62], [-60, -58], [-118, -34, 1]])), (q) => {
      q.verre("M0 0L512 0L512 512L0 512Z", "lin", { plomb: 0, v: 0 });
      for (const [i, a] of [-92, -46, 4, 56].entries()) q.verre(p(`M${a - 16} -150L${a + 10} -150L${a + 40} 40L${a + 10} 40Z`), i % 2 ? nuance("lin", 0.5) : nuance("lin", -0.16), { plomb: 3, v: i });
    }, { plomb: 6 });
    b.verre(p("M-134 -112L-104 -130L-90 -104L-120 -86Z"), "lin", { plomb: 4, v: 0 });
    b.verre(p("M-126 -84L-96 -102L-86 -86L-116 -66Z"), nuance("lin", 0.4), { plomb: 4, v: 0 });
    felures(b, [[[0, 330], [46, 356], [70, 404], [110, 424], [124, 470], [160, 512]], [[70, 404], [52, 450], [76, 512]]]);
  }
  return d.calques();
}
