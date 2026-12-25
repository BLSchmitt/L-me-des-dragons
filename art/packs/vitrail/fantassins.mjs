// Les fantassins : trois casques, trois boucliers ronds bord à bord. Le mur tient.
import { vitrail, lisse, nuance, epee, bouclier, meche, plis } from "./style.mjs";
import { gonfalon, medaille, minois, rouageEmbleme } from "./bataillon.mjs";

const ROUGE = ["#FF9C94", "#DA4152", "#9A2440"];

/** Chapeau de fer : une cloche, une arête, un bord de laiton. */
function chapeauDeFer(L, T, { plumet = false } = {}) {
  if (plumet) for (const [a, b, c, k] of [[[-10, -142], [-50, -176], [-112, -150], -0.15], [[-4, -146], [-46, -208], [-116, -192], 0.1], [[6, -146], [-14, -214], [-82, -226], 0.25]]) L.verre(T.G(meche(a, b, c, 34, 1.3)), nuance("givre", k - 0.1), { plomb: 4, v: 0 });
  plis(L, T.G(lisse([[-90, -22, 1], [-86, -90], [-50, -138], [0, -154], [50, -138], [86, -90], [90, -22, 1], [0, -44]])), [[T.g(-14, -170), T.g(-22, -90), T.g(-20, 0)], [T.g(16, -170), T.g(24, -90), T.g(22, 0)]], [nuance("acier", 0.1), nuance("acier", 0.5), nuance("acier", -0.2)], { sens: "droite", plomb: 6 });
  L.verre(T.G(lisse([[-126, -14, 1], [-70, -44], [0, -54], [70, -44], [126, -14, 1], [112, 0, 1], [62, -22], [0, -30], [-62, -22], [-112, 0, 1]])), "laiton", { plomb: 5, v: 0 });
}

export function fantassins() {
  const d = vitrail();
  medaille(d.calque("fond"), { couleur: ["#D5ECFF", "#86B9E6", "#4778B4"] });
  gonfalon(d.calque("cape"), { couleurs: [nuance(ROUGE, 0.1), "lin", nuance(ROUGE, -0.1)], embleme: (L, x, y) => rouageEmbleme(L, x, y - 4, 24, "rubis") });

  const corps = d.calque("corps");
  epee(corps, { x: 62, y: 318, r: 3, long: 205, large: 30 });
  epee(corps, { x: 450, y: 318, r: -3, long: 205, large: 30 });

  const L = d.calque("tete");
  const G = minois(L, { cle: "g", x: 126, y: 262, s: 0.56, r: -5, large: 1.08, machoire: 1.1, peau: "mate", iris: "#6F4A26", bouche: "calme", sourcil: { couleur: "#5F3423", epais: 1.6, colere: 0.5 } });
  G.moustache(L, "brun", { largeur: 1.35, leve: -6, epais: 1.3 });
  chapeauDeFer(L, G);
  const D = minois(L, { cle: "d", x: 386, y: 262, s: 0.54, r: 5, genre: "f", tourne: -0.1, peau: "claire", iris: "#3F9BE6", taches: true, bouche: "coin", sourcil: { couleur: "#C4622A", epais: 1, colere: 0.4 } });
  for (const k of [-1, 1]) L.verre(D.G(meche([k * 66, -20], [k * 104, 40], [k * 74, 104], 34)), "carotte", { plomb: 4, v: 0 });
  chapeauDeFer(L, D);
  // Épaules, puis le sergent, devant
  for (const x of [120, 392]) L.verre(lisse([[x - 82, 540, 1], [x - 74, 372], [x - 36, 332], [x + 36, 332], [x + 74, 372], [x + 82, 540, 1]]), nuance(ROUGE, x > 256 ? -0.15 : 0.05), { plomb: 7, v: 0 });
  const C = minois(L, { cle: "c", x: 256, y: 242, s: 0.64, peau: "noire", tourne: 0.08, iris: "#6B3F1C", bouche: "rire", machoire: 1.06, nez: "fort", sourcil: { couleur: "#2E2340", epais: 1.2, colere: 0.35 } });
  chapeauDeFer(L, C, { plumet: true });
  L.verre(lisse([[166, 540, 1], [174, 384], [216, 334], [256, 346], [296, 334], [338, 384], [346, 540, 1]]), ROUGE, { plomb: 7, v: 0 });

  // Le mur
  const arme = d.calque("arme");
  bouclier(arme, { x: 106, y: 424, r: 86, tour: 10, couleurs: ["rubis", "lin"] });
  bouclier(arme, { x: 406, y: 424, r: 86, tour: 40, couleurs: ["rubis", "lin"] });
  bouclier(arme, { x: 256, y: 432, r: 92, tour: 0, couleurs: ["rubis", "lin"] });
  return d.calques();
}
