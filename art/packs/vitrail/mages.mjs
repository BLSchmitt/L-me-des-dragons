// Les apprentis mages : chapeaux trop grands, manches trop longues, étoiles au bout des bâtons.
import { vitrail, lisse, nuance, meche, plis, rond, etoile, foudre, fuseau } from "./style.mjs";
import { gonfalon, medaille, minois, rouageEmbleme } from "./bataillon.mjs";

const NUIT = ["#9FB0F6", "#4F62C8", "#2F3B8C"];
const VIOLET = ["#D9BDFF", "#9068DC", "#5A3AA2"];
const SARCELLE = ["#A9ECE4", "#3AA3A8", "#1E6478"];

/** Chapeau pointu, trop grand ; `penche` couche la pointe, `bas` l'enfonce sur les yeux. */
function chapeau(L, T, couleur, { penche = 40, bas = 0, haut = -270 } = {}) {
  const g = (a, b) => T.g(a, b + bas);
  plis(L, lisse([[...g(-88, -48), 1], g(-66, -120), g(-34, -190), [...g(penche, haut), 1], g(penche * 0.4 + 34, haut + 70), g(66, -120), [...g(88, -48), 1], g(0, -70)]), [[g(-40, -260), g(-30, -140), g(-34, 0)], [g(penche * 0.5 + 10, haut - 20), g(26, -140), g(36, 0)]], [nuance(couleur, 0.16), couleur, nuance(couleur, -0.2)], { sens: "droite", plomb: 6 });
  L.verre(lisse([[...g(-150, -20), 1], g(-90, -62), g(0, -78), g(90, -62), [...g(150, -20), 1], g(84, -26), g(0, -40), g(-84, -26)]), nuance(couleur, 0.05), { plomb: 6, v: 0 });
  L.verre(lisse([[...g(-86, -66), 1], g(0, -86), [...g(86, -66), 1], [...g(80, -88), 1], g(0, -108), [...g(-80, -88), 1]]), "or", { plomb: 4, v: 0 });
  L.verre(etoile(...g(4, -142), 24 * T.s / 0.54, { branches: 5, creux: 0.45 }), "or", { plomb: 3, v: 0 });
}

export function mages() {
  const d = vitrail();
  medaille(d.calque("fond"), { couleur: ["#FFDDF0", "#F2A6D0", "#B86AA8"], soleil: "#FFFBE0" });
  gonfalon(d.calque("cape"), {
    couleurs: [nuance(NUIT, 0.05), "lin", nuance(NUIT, -0.1)],
    embleme: (L, x, y) => {
      rouageEmbleme(L, x, y - 4, 24, "nuit");
      L.verre(etoile(x, y - 4, 15, { branches: 5, creux: 0.45 }), "soleil", { plomb: 2.5, v: 0 });
    },
  });

  const corps = d.calque("corps");
  // Bâtons aux deux bords
  corps.verre(fuseau([[70, 540], [58, 340], [66, 190]], [16, 15, 12], 6), "bois", { plomb: 6, v: 3 });
  corps.verre(fuseau([[442, 540], [456, 340], [446, 190]], [16, 15, 12], 6), "bois", { plomb: 6, v: 3 });

  const L = d.calque("tete");
  // Le petit dont le chapeau tombe sur les yeux
  const G = minois(L, { cle: "g", x: 134, y: 286, s: 0.54, r: -4, peau: "claire", taches: true, yeux: false, bouche: "rire" });
  for (const k of [-1, 1]) L.verre(G.G(meche([k * 60, -10], [k * 98, 14], [k * 92, 56], 30)), "carotte", { plomb: 4, v: 0 });
  chapeau(L, G, VIOLET, { penche: -60, bas: 34, haut: -250 });
  // La grande qui n'a pas dormi depuis neuf jours
  const D = minois(L, { cle: "d", x: 382, y: 276, s: 0.54, r: 5, genre: "f", tourne: -0.1, peau: "brune", iris: "#6A3FA0", ouverture: [0.5, 0.62], bouche: "calme", sourcil: { couleur: "#2E2B52", colere: -0.5 } });
  for (const k of [-1, 1]) L.verre(D.G(meche([k * 62, -30], [k * 100, 40], [k * 78, 112], 40)), "jais", { plomb: 4, v: 0 });
  chapeau(L, D, SARCELLE, { penche: 70, haut: -240 });
  for (const [x, c] of [[130, VIOLET], [384, SARCELLE]]) plis(L, lisse([[x - 104, 540, 1], [x - 86, 396], [x - 44, 338], [x, 350], [x + 44, 338], [x + 86, 396], [x + 104, 540, 1]]), [[[x - 14, 315], [x - 30, 440], [x - 36, 540]], [[x + 16, 315], [x + 30, 440], [x + 38, 540]]], [nuance(c, 0.12), c, nuance(c, -0.18)], { sens: "droite" });
  const C = minois(L, { cle: "c", x: 256, y: 258, s: 0.62, tourne: 0.08, peau: "halee", iris: "#2FA37A", taille: 1.4, bouche: "etonne", ouverture: 1.05, regard: [0, -0.3], sourcil: { couleur: "#5F3423", epais: 1.1, colere: -0.4, haut: 0.8 } });
  for (const k of [-1, 1]) L.verre(C.G(meche([k * 62, -30], [k * 92, 10], [k * 82, 50], 32)), "brun", { plomb: 4, v: 0 });
  // Lunettes rondes
  for (const k of [-1, 1]) L.verre(C.F(rond(k * 34, 0, 31) + rond(k * 34, 0, 25)), "laiton", { plomb: 2.5, v: 0, troue: true });
  chapeau(L, C, NUIT, { penche: 60, haut: -262 });
  plis(L, lisse([[146, 540, 1], [160, 400], [206, 342], [256, 356], [306, 342], [352, 400], [366, 540, 1]]), [[[238, 330], [220, 430], [214, 540]], [[276, 330], [296, 430], [302, 540]]], [nuance(NUIT, 0.12), nuance(NUIT, 0.3), nuance(NUIT, -0.12)], { sens: "droite" });
  for (const [x, y] of [[190, 440], [322, 448], [256, 470], [178, 492], [336, 498]]) L.verre(etoile(x, y, 11), "or", { plomb: 2, v: 0 });

  const q0 = (k, pts) => pts.map(([a, b]) => [256 + k * a, b]);
  // Manches trop longues : on ne voit pas les mains
  const arme = d.calque("arme");
  for (const [k, c] of [[-1, VIOLET], [1, SARCELLE]]) {
    const q = (pts) => lisse(pts.map(([a, b, v]) => [256 + k * a, b, v]));
    const bord = [[204, 330, 1], [220, 366], [214, 430], [186, 492, 1]];
    plis(arme, q([[112, 384, 1], [150, 350], ...bord, [158, 458], [112, 452, 1]]), [q0(k, [[108, 420], [160, 404], [230, 352]]), q0(k, [[108, 440], [160, 430], [230, 420]])], [nuance(c, 0.34), nuance(c, 0.12), nuance(c, -0.06)], { sens: "bas", plomb: 6 });
    arme.verre(q([...bord, [174, 480, 1], [200, 426], [205, 368], [192, 334, 1]]), "or", { plomb: 3.5, v: 0 });
  }
  const e = d.calque("eclat");
  foudre(e, [etoile(66, 176, 40, { branches: 5, creux: 0.46 }), etoile(446, 176, 40, { branches: 5, creux: 0.46 })], { halo: "#FFF3B0", plomb: 5 });
  for (const [x, y, r] of [[112, 128, 12], [398, 126, 12], [34, 236, 9], [478, 236, 9]]) e.verre(etoile(x, y, r), "givre", { plomb: 2.5, v: 0 });
  return d.calques();
}
