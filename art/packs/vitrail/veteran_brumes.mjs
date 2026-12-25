// Anselme, souffleur de brumes : la brume les a tous pris et n'a rendu que lui. Il en garde un peu dans ses fioles.
import {
  vitrail, rosace, blesser, tete, crins, lisse, nuance, pose, ruban, rond, plis, rivets, fuseau, buste, fiole,
  tresse, poing, lueur, plaque, polaire,
} from "./style.mjs";

const BLOND = ["#FFF3CF", "#EFC67E", "#BE8A46"];
const BLANC = ["#FFFFFF", "#F1EBE0", "#CDC2B6"];
const ROBE = ["#8E9CE6", "#4C5CB4", "#2F3A7E"];
const BRUME = ["#FFFFFF", "#DDF6FC", "#A6D9EA"];

/** Volute de brume : un ruban qui s'enroule sur lui-même au bout. sens : 1 ou -1. */
function volute(L, pts, [x, y, r], sens, l, couleur, { plomb = 3.5, op, tours = 1.35 } = {}) {
  const n = Math.round(tours * 7);
  const spire = Array.from({ length: n }, (_, i) => polaire(x, y, r * (1 - (i / n) * 0.72), (sens > 0 ? -90 : 90) + sens * i * 51));
  // effilée aux deux bouts : une fumée, pas un tuyau
  L.verre(fuseau([...pts, ...spire], [2, l * 0.7, l, l * 0.92, l * 0.7, l * 0.5, l * 0.32, 1.5], 34), couleur, { plomb, v: 0, doux: true, op });
}

export function anselme({ wounded = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#E4F9FD", "#B8E8F2", "#9AD8E8"], soleil: "#FFFDEE", dehors: ["#CDF2FA", "#86CCE2", "#5299BE"], heure: null, petales: 14 });
  const T = tete({ x: 248, y: 184, s: 0.88, r: wounded ? -6 : -3, tourne: 0.15, large: 1.05, nez: "fort", peau: "claire", machoire: 1.05 });

  // La brume derrière lui
  const cape = d.calque("cape");
  volute(cape, [[130, 400], [70, 350], [96, 270], [44, 210]], [84, 140, 44], 1, 44, BRUME);
  volute(cape, [[330, 330], [372, 280], [318, 200], [340, 120]], [306, 62, 34], -1, 40, BRUME);

  const corps = d.calque("corps");
  buste(corps, { x: 254, y: 352, large: 166, couleur: ROBE });
  const tenue = d.calque("tenue");
  // Tablier de cuir et bretelles
  tenue.verre("M176 362L204 356L214 452L186 456Z", "cuir", { plomb: 5, v: 1 });
  tenue.verre("M308 356L336 362L324 456L296 452Z", nuance("cuir", -0.15), { plomb: 5, v: 1 });
  tenue.verre(lisse([[176, 446, 1], [254, 456], [336, 446, 1], [358, 540, 1], [152, 540, 1]]), "cuir", { plomb: 6, v: 2 });
  // Ses fioles de brume, pendues aux bretelles
  fiole(tenue, { x: 150, y: 424, h: 74, r: 12, liquide: BRUME });
  fiole(tenue, { x: 350, y: 440, h: 74, r: -10, liquide: "turquoise" });

  const L = d.calque("tete");
  T.oreilles(L);
  T.visage(L);
  T.rides(L, { age: 2 });
  L.peint(`<g fill="#F0705E" opacity=".34"><path d="${T.F(rond(-46, 32, 21, 15))}"/><path d="${T.F(rond(46, 32, 21, 15))}"/><path d="${T.F(rond(0, 44, 15, 9))}"/></g>`);
  T.yeux(L, { iris: "#4FA6BE", taille: 0.98, regard: [0.45, -0.35], ouverture: wounded ? [0.42, 0.74] : 0.76, cernes: wounded, sourcil: { couleur: "#D9A95C", epais: 1.6, colere: wounded ? -0.9 : -0.5, haut: 0.3 } });

  // La barbe : une seule grande nappe qui se resserre, puis une grosse tresse à perles de verre
  const h = d.calque("cheveux");
  crins(
    h, T,
    [[-80, -20, 1], [-94, 20], [-104, 78], [-100, 140, 1], [-74, 132], [-62, 196, 1], [-38, 190], [0, 214], [40, 190], [66, 198, 1], [78, 134], [104, 140, 1], [106, 74], [94, 20], [80, -20, 1], [68, 26], [48, 58, 1], [24, 54], [0, 60, 1], [-22, 54], [-46, 58, 1], [-66, 26]],
    [[[-126, 30], [-78, 80], [-76, 230]], [[-62, 30], [-50, 120], [-28, 230]], [[-22, 40], [-18, 130], [-8, 230]], [[24, 40], [22, 130], [10, 230]], [[62, 30], [54, 120], [30, 230]], [[126, 30], [84, 80], [80, 230]]],
    [nuance(BLOND, -0.12), BLOND, BLANC, nuance(BLOND, 0.16), BLANC, BLOND, nuance(BLOND, -0.16)],
  );
  const M = d.calque("accessoire");
  T.bouche(M, { type: wounded ? "douleur" : "franc", large: 0.86, y: 13 });
  for (const k of [-1, 1]) M.verre(lisse([[...T.f(0, 56), 1], T.f(k * 22, 54), T.f(k * 48, 66), [...T.g(k * 76 + 6, 96), 1], T.f(k * 44, 84), T.f(k * 18, 78), [...T.f(0, 70), 1]]), k < 0 ? nuance(BLOND, 0.3) : nuance(BLOND, 0.1), { plomb: 4.5, v: k < 0 ? 0 : 1 });
  tresse(M, [T.g(0, 222), T.g(8, 268), T.g(2, 320)], 54, nuance(BLOND, 0.12), { perles: ["turquoise", "laiton"] });
  M.verre(T.G(lisse([[-36, 186, 1], [0, 194], [36, 186, 1], [33, 210, 1], [0, 219], [-33, 210, 1]])), "laiton", { plomb: 5, v: 0 });
  // Calotte de cuir cerclée de laiton
  plis(M, T.G(lisse([[-84, -44, 1], [-80, -92], [-46, -130], [0, -142], [46, -130], [80, -92], [84, -44, 1], [0, -64]])), [[T.g(-34, -160), T.g(-44, -100), T.g(-46, -40)], [T.g(34, -160), T.g(44, -100), T.g(46, -40)]], [nuance("cuir", 0.1), nuance("cuir", 0.24), nuance("cuir", -0.16)], { sens: "droite" });
  M.verre(T.G(lisse([[-87, -50, 1], [-46, -66], [0, -72], [46, -66], [87, -50, 1], [87, -30, 1], [44, -46], [0, -51], [-44, -46], [-87, -30, 1]])), "laiton", { plomb: 5, v: 0 });
  rivets(M, [T.g(-60, -50), T.g(-22, -59), T.g(22, -59), T.g(60, -50)], { r: 4.5, couleur: "soleil" });

  // La canne et sa bulle de verre encore rouge, pleine de brume
  const arme = d.calque("arme");
  arme.verre(ruban([396, 560], [410, 360], [420, 176], 15, 13), "cuivre", { plomb: 7, v: 3 });
  const [bx, by] = [424, 122];
  arme.verre(lisse([[bx - 12, by + 62, 1], [bx - 22, by + 48], [bx - 54, by + 14], [bx - 46, by - 34], [bx, by - 56], [bx + 46, by - 34], [bx + 54, by + 14], [bx + 22, by + 48], [bx + 12, by + 62, 1]]), lueur(bx - 6, by + 46, 108, [[0, "#FFF3B0"], [0.26, "#FFB84A"], [0.55, "#F2814A"], [0.8, "#F7C9B4"], [1, "#E8FAFF"]]), { plomb: 6 });
  volute(arme, [[bx - 4, by + 48], [bx + 22, by + 30]], [bx - 2, by - 6, 28], -1, 15, "givre", { plomb: 2.5 });
  arme.peint(`<path d="M${bx - 40} ${by - 6}Q${bx - 34} ${by - 34} ${bx - 8} ${by - 43}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>`);
  for (const y of [208, 300]) arme.verre(pose(plaque(0, 0, 26, 14, 4), { x: y > 250 ? 414 : 419, y, r: 3 }), "laiton", { plomb: 4, v: 0 });
  arme.verre(lisse([[378, 424, 1], [432, 428, 1], [474, 540, 1], [370, 540, 1]]), ROBE, { plomb: 7, v: 1 });
  arme.verre(lisse([[372, 414, 1], [436, 420, 1], [440, 448, 1], [368, 442, 1]]), "cuir", { plomb: 5, v: 0 });
  poing(arme, { x: 408, y: 392, r: 3, s: 0.96 });
  // Une volute passe devant
  const e = d.calque("eclat");
  volute(e, [[300, 560], [230, 500], [150, 530], [70, 500]], [66, 428, 40], 1, 46, nuance(BRUME, 0.3));
  volute(e, [[250, 548], [330, 496], [400, 520]], [452, 470, 28], -1, 30, nuance(BRUME, 0.1));
  if (wounded) blesser(d, T, [[[512, 350], [470, 366], [444, 410], [410, 424], [396, 470], [360, 512]], [[444, 410], [452, 456], [430, 512]]]);
  return d.calques();
}
