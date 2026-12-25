// Ysaline, éclaireuse à gages : capuche verte, longue-vue de laiton, arc dans le dos. Elle voit tout et ne sourit pas.
import {
  vitrail, rosace, aura, blesser, tete, capuche, lisse, nuance, pose, ruban, rond, poing, arc, plume, crins,
  capeEpaules, buste, plaque,
} from "./style.mjs";

const NOIR = ["#7A7FBE", "#3F4279", "#282A52"];

/** Longue-vue à trois tirages. x;y = la main, elle pointe selon r (0 = vers le haut). */
function longueVue(L, { x, y, r = 0, s = 1, elite = false }) {
  const p = (d) => pose(d, { x, y, r, s });
  L.verre(p("M-15 118L15 118L13 40L-13 40Z"), "cuivre", { plomb: 6, v: 0 });
  L.verre(p(plaque(0, 122, 42, 16, 5)), "laiton", { plomb: 5, v: 0 });
  L.verre(p("M-19 52L19 52L20 -56L-20 -56Z"), "laiton", { plomb: 7, v: 0 });
  L.verre(p("M-26 -50L26 -50L31 -152L-31 -152Z"), elite ? "or" : "miel", { plomb: 7, v: 0 });
  L.verre(p("M-26 -76L26 -76L27 -104L-27 -104Z"), "cuir", { plomb: 4, v: 0 });
  for (const [ky, l] of [[52, 46], [-50, 60]]) L.verre(p(plaque(0, ky, l, 13, 4)), "cuivre", { plomb: 5, v: 0 });
  L.verre(p(plaque(0, -154, 74, 17, 5)), "laiton", { plomb: 6, v: 0 });
  L.verre(p(rond(0, -166, 34, 13)), "turquoise", { plomb: 5, v: 0 });
  L.verre(p("M-20 -170Q-6 -177 10 -175L-2 -164Q-12 -165 -20 -170Z"), "givre", { plomb: 0, v: 0 });
}

export function eclaireuse({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#F4FBC4", "#C4E37E", "#8FCF5F"], soleil: "#FFFCDC", dehors: ["#C8EB8E", "#86C558", "#4C9446"], heure: [70, 118] });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 262, y: elite ? 204 : 210, s: 0.94, r: wounded ? -5 : elite ? 3 : 1, tourne: 0.16, large: 0.98, genre: "f", nez: "rond", peau: "brune", miroir: true });
  const vert = ["#A9E8B4", "#2FA873", "#156B55"];
  const cap = capuche(T, vert, { pointe: -34, lisere: elite ? "or" : null });

  const cape = d.calque("cape");
  arc(cape, { x: 446, y: 286, r: 14, s: 1.24, bois: "bois" });
  plume(cape, T.g(-74, -86), T.g(-132, -120), T.g(-168, -196), 40, "lin", { bout: "corail", plomb: 5 });
  plume(cape, T.g(-84, -70), T.g(-134, -84), T.g(-176, -130), 28, "miel", { bout: "cuir", plomb: 4.5 });
  cap.dos(cape);

  const corps = d.calque("corps");
  buste(corps, { x: 262, y: 356, large: 150, couleur: "cuir" });
  T.cou(corps, { large: 32 });
  const tenue = d.calque("tenue");
  tenue.verre(lisse([[214, 360, 1], [262, 402], [312, 360, 1], [322, 540, 1], [204, 540, 1]]), "lin", { plomb: 5, v: 0 });
  tenue.verre(ruban([346, 380], [270, 450], [196, 540], 26), "cuir", { plomb: 5, v: 0 });
  capeEpaules(tenue, { x: 262, y: 412, s: 1.02, couleur: vert });

  const L = d.calque("tete");
  T.nuque(L, nuance(NOIR, -0.2));
  T.visage(L, { jeune: true });
  T.yeux(L, { iris: "#B8862E", taille: 1.12, regard: [0.35, -0.05], ouverture: wounded ? [0.9, 0.42] : 0.92, cernes: wounded, sourcil: { couleur: "#2E2B52", epais: 0.95, colere: wounded ? -0.4 : 0.55 } });
  T.bouche(L, { type: wounded ? "douleur" : "calme", large: 0.86 });

  // Cheveux courts et ondulés, qui s'échappent de la capuche
  const h = d.calque("cheveux");
  crins(
    h, T,
    [[-78, 40, 1], [-100, 0], [-100, -70], [-60, -120], [0, -132], [60, -120], [100, -70], [100, 0], [78, 36, 1], [62, 14], [73, -8, 1], [57, -26], [64, -48, 1], [42, -54], [31, -38, 1], [14, -62], [-3, -47, 1], [-20, -66], [-38, -44, 1], [-50, -58], [-64, -36, 1], [-58, -18], [-74, 0, 1], [-62, 18]],
    [
      [[-120, -20], [-92, -26], [-70, -44], [-56, -34]],
      [[-96, -120], [-70, -96], [-56, -72], [-40, -40]],
      [[-40, -150], [-34, -108], [-14, -84], [-6, -40]],
      [[14, -150], [8, -112], [26, -84], [28, -30]],
      [[70, -140], [48, -106], [58, -78], [62, -40]],
      [[120, -50], [92, -50], [76, -34], [60, -26]],
    ],
    [nuance(NOIR, -0.1), NOIR, nuance(NOIR, 0.3), NOIR, nuance(NOIR, 0.22), nuance(NOIR, -0.05), nuance(NOIR, -0.2)],
    { plomb: 5 },
  );
  if (wounded) T.bandage(h, {});
  cap.devant(d.calque("accessoire"));
  const acc = d.calque("eclat");
  acc.verre(pose("M0 -26L24 0L0 26L-24 0Z", { x: 262, y: 412 }), "laiton", { plomb: 5, v: 0 });
  acc.verre(rond(262, 412, 10), elite ? "rubis" : "feuille", { plomb: 3.5, v: 0 });

  const arme = d.calque("arme");
  longueVue(arme, { x: 122, y: 372, r: -20, s: 1, elite });
  arme.verre(lisse([[160, 420, 1], [112, 414, 1], [60, 480], [52, 540, 1], [158, 540, 1]]), "cuir", { plomb: 7, v: 1 });
  arme.verre(lisse([[168, 412, 1], [108, 402, 1], [96, 432, 1], [158, 448, 1]]), vert, { plomb: 5, v: 0 });
  poing(arme, { x: 130, y: 384, r: -20, s: 0.94, miroir: true, peau: "brune" });
  if (wounded) blesser(d, null, [[[512, 330], [462, 352], [438, 398], [396, 418], [380, 470], [340, 512]], [[438, 398], [446, 450], [420, 512]]]);
  return d.calques();
}
