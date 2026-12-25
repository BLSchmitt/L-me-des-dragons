// Pierre, le charpentier de la pluie : quatre apparences, un seul visage.
import {
  vitrail, rosace, aura, felures, gouttes, eclair, foudre, nuee, tete, coiffure, lisse, nuance, pose, goutte, ruban, plis, fil,
  buste, capeEpaules, colCape, marteau, poing, epauliere, rouleau, compas, banniere, lunettes, rivets,
} from "./style.mjs";

const IRIS = "#2FAE6E";
const CHEVEUX = ["brun", "noisette", nuance("brun", -0.18), "givre"];

/** Le visage de Pierre, identique dans ses quatre apparences. */
function visagePierre(d, T, { wounded, elite, cheveux = "vent", yeux = {}, bouche = "sourire" }) {
  const L = d.calque("tete");
  T.nuque(L, nuance("brun", -0.25));
  T.oreilles(L);
  T.visage(L);
  T.barbe(L, "brun");
  T.yeux(L, {
    iris: IRIS,
    ouverture: 0.86,
    ...yeux,
    ...(wounded ? { ouverture: [0.42, 0.8], cernes: true } : {}),
    sourcil: { couleur: "#6B3C24", epais: 1.1, colere: wounded ? -0.55 : elite ? 0.35 : 0.15, ...(wounded ? {} : yeux.sourcil) },
  });
  T.bouche(L, { type: wounded ? "douleur" : bouche });
  coiffure(d.calque("cheveux"), T, cheveux, CHEVEUX);
}

/** Blessé : bandeau, pansement, verre fêlé. */
function blessurePierre(d, T, lignes) {
  const L = d.calque("blessure");
  T.bandage(L);
  felures(L, lignes);
}

function pierreBase({ wounded, elite }) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: "pluie" });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 262, y: elite ? 200 : 206, r: wounded ? 4 : elite ? -4 : -2, tourne: 0.17, peau: "claire" });
  const cp = elite ? "azur" : "orage";

  // Cape de pluie : elle claque vers la droite.
  plis(
    d.calque("cape"),
    lisse([[300, 340, 1], [390, 352], [446, 322], [494, 288], [540, 290, 1], [540, 540, 1], [130, 540, 1], [130, 380, 1]]),
    [
      [[386, 348], [446, 356], [540, 322]],
      [[384, 354], [440, 396], [540, 392]],
      [[382, 360], [424, 440], [540, 474]],
      [[380, 366], [396, 460], [450, 540]],
    ],
    [nuance(cp, 0.12), cp, nuance(cp, 0.18), nuance(cp, -0.14), cp],
    { sens: "bas" },
  );

  const corps = d.calque("corps");
  buste(corps);
  T.cou(corps);

  const tenue = d.calque("tenue");
  // Tablier de cuir, surpiqué, et ses bretelles
  tenue.verre("M206 440L186 372L206 366L228 436Z", "cuir", { plomb: 5, v: 1 });
  tenue.verre("M314 436L334 366L354 372L336 440Z", nuance("cuir", -0.15), { plomb: 5, v: 1 });
  tenue.verre(lisse([[208, 430, 1], [268, 438], [334, 430, 1], [354, 540, 1], [182, 540, 1]]), "cuir", { plomb: 6, v: 2 });
  tenue.peint('<path d="M218 442Q270 450 325 442L340 512M218 442L202 512" fill="none" stroke="#FFE3B0" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round" opacity=".85"/>');
  capeEpaules(tenue, { couleur: cp });
  if (elite) epauliere(tenue, { x: 398, y: 388, s: 0.92, r: 14, miroir: true, gemme: "pluie" });
  colCape(tenue, { couleur: cp });
  // Agrafe : une équerre de charpentier et une goutte
  tenue.verre(pose("M0 -26L26 0L0 26L-26 0Z", { x: 266, y: 406, s: elite ? 1.25 : 1 }), "laiton", { plomb: 5, v: 0 });
  tenue.verre(goutte(266, 405, elite ? 34 : 28), "pluie", { plomb: 3, v: 0 });

  // Fil à plomb de laiton
  fil(tenue, [[266, 432], [267, 462]], { l: 3 });
  tenue.verre("M258 460L276 460L281 474L267 502L253 474Z", "laiton", { plomb: 4, v: 0 });
  tenue.trait("M254 474L280 474", { l: 2.5 });

  visagePierre(d, T, { wounded, elite, bouche: "franc" });

  const arme = d.calque("arme");
  marteau(arme, { x: 110, y: 146, r: -10, s: 1.12, long: 400, orne: elite });
  arme.verre(lisse([[150, 430, 1], [112, 436], [66, 486], [50, 540, 1], [150, 540, 1], [166, 474]]), "lin", { plomb: 7, v: 1 });
  arme.verre(lisse([[162, 440, 1], [114, 428, 1], [94, 464, 1], [154, 482, 1]]), elite ? "laiton" : "cuir", { plomb: 5, v: 0 });
  poing(arme, { x: 157, y: 404, r: -10, miroir: true, s: 1.05 });
  if (wounded) blessurePierre(d, T, [[[512, 330], [462, 352], [438, 398], [396, 418], [380, 470], [340, 512]], [[438, 398], [446, 450], [420, 512]], [[396, 418], [352, 414], [330, 440]]]);

  gouttes(d.calque("eclat"), [[190, 62, 24], [66, 268, 28], [404, 96, 34], [452, 214, 28], [366, 282, 22]]);
  return d.calques();
}


/** Voie du marteau : la force. Épaulière et gantelet de laiton, énorme marteau à piston. */
function pierreMarteau({ wounded, elite }) {
  const d = vitrail({ eteint: wounded, lumiere: [230, 90, 430] });
  rosace(d.calque("fond"), { accent: "turquoise", motif: "rouage", petales: 10, heure: null });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 226, y: elite ? 194 : 200, r: wounded ? -5 : 2, s: 1.02, tourne: 0.17, peau: "claire", miroir: true, machoire: 1.04 });

  // Cape courte, rejetée vers la gauche
  plis(
    d.calque("cape"),
    lisse([[230, 340, 1], [150, 346], [92, 318], [34, 262], [-30, 270, 1], [-30, 470, 1], [60, 470], [200, 470, 1]]),
    [
      [[160, 348], [80, 340], [-30, 310]],
      [[160, 356], [80, 372], [-30, 362]],
      [[180, 364], [100, 420], [-30, 430]],
    ],
    [nuance("azur", 0.12), "azur", nuance("azur", 0.2), nuance("azur", -0.2)],
    { sens: "bas" },
  );

  const corps = d.calque("corps");
  plis(
    corps,
    lisse([[20, 540, 1], [30, 440], [76, 380], [160, 348], [300, 346], [400, 372], [462, 424], [486, 540, 1]]),
    [
      [[150, 340], [172, 430], [150, 540]],
      [[330, 340], [322, 430], [350, 540]],
      [[396, 360], [392, 440], [410, 540]],
    ],
    [nuance("lin", -0.06), nuance("lin", 0.12), "lin", nuance("lin", -0.14)],
  );
  T.cou(corps, { large: 46 });

  const tenue = d.calque("tenue");
  // Plastron de cuir et harnais
  tenue.verre(lisse([[150, 372, 1], [226, 424], [312, 368, 1], [340, 392, 1], [352, 540, 1], [120, 540, 1], [126, 392, 1]]), "cuir", { plomb: 7, v: 2 });
  tenue.verre(ruban([128, 386], [200, 440], [330, 540], 28), nuance("cuir", -0.3), { plomb: 5, v: 0 });
  tenue.verre(lisse([[176, 340, 1], [150, 356], [176, 392], [226, 420, 1], [276, 390], [302, 354], [280, 338, 1], [262, 366], [226, 386, 1], [194, 368]]), nuance("azur", 0.12), { plomb: 7, v: 0 });
  epauliere(tenue, { x: 92, y: 404, s: 1.22, r: -8, gemme: elite ? "rubis" : null, couleur: elite ? "miel" : "laiton" });

  visagePierre(d, T, { wounded, elite, bouche: "narquois", yeux: { sourcil: { colere: 0.6 }, ouverture: 0.8 } });

  // Le marteau repose sur l'épaule droite, le gantelet le tient en travers du torse
  const arme = d.calque("arme");
  marteau(arme, { x: 392, y: 172, r: 32, s: 1.08, long: 420, type: "piston" });
  arme.verre(lisse([[300, 424, 1], [352, 410, 1], [462, 470], [500, 540, 1], [330, 540, 1], [288, 484, 1]]), "lin", { plomb: 7, v: 1 });
  arme.verre(lisse([[284, 436, 1], [312, 402, 1], [384, 440, 1], [350, 508, 1], [276, 476, 1]]), "laiton", { plomb: 7, v: 0 });
  arme.verre(lisse([[340, 416, 1], [366, 402, 1], [400, 444, 1], [366, 516, 1], [336, 502, 1], [358, 458]]), nuance("laiton", 0.3), { plomb: 5, v: 0 });
  rivets(arme, [[364, 428], [374, 454], [360, 486]], { couleur: "soleil" });
  poing(arme, { x: 256, y: 416, r: 32, s: 1.18, verre: "laiton" });
  if (wounded) blessurePierre(d, T, [[[0, 300], [44, 340], [66, 396], [112, 420], [128, 470], [170, 512]], [[66, 396], [40, 440], [60, 500]]]);
  return d.calques();
}

/** Voie de la tempête : la magie. Cape de nuages, yeux qui brillent, paratonnerre de cuivre. */
function pierreTempete({ wounded, elite }) {
  const d = vitrail({ eteint: wounded });
  const fond = d.calque("fond");
  rosace(fond, { accent: "amethyste", soleil: "#E6F7FF", petales: 12, heure: null });
  fond.verre(eclair([430, -20], [452, 236], { l: 40, amp: 26, crans: 4 }), "soleil", { plomb: 4, v: 0 });
  if (elite) aura(d.calque("aura"), { couleur: "miel" });
  const T = tete({ x: 268, y: elite ? 224 : 228, r: wounded ? 4 : -3, s: 0.96, tourne: 0.17, peau: "claire" });

  // Cape : un nuage d'orage
  const cape = d.calque("cape");
  const o = ["#C9C4F2", "#7C80C6", "#4A4E96"];
  nuee(cape, 420, 372, 108, 82, nuance(o, -0.2), { tour: 10, v: 1 });
  nuee(cape, 98, 420, 96, 84, nuance(o, -0.1), { tour: 30 });
  nuee(cape, 452, 446, 92, 76, o, { bosses: 7 });

  const corps = d.calque("corps");
  plis(
    corps,
    lisse([[106, 540, 1], [114, 450], [146, 400], [206, 370], [320, 368], [384, 394], [424, 444], [434, 540, 1]]),
    [
      [[224, 360], [240, 430], [226, 540]],
      [[300, 360], [292, 430], [306, 540]],
    ],
    ["nuit", nuance("nuit", 0.2), "nuit"],
  );
  T.cou(corps);

  const tenue = d.calque("tenue");
  tenue.verre(ruban([190, 380], [250, 450], [348, 540], 26), "cuir", { plomb: 5, v: 0 });
  // Col de nuages
  nuee(tenue, 372, 408, 92, 48, nuance(o, 0.25), { tour: 14 });
  nuee(tenue, 168, 414, 92, 48, nuance(o, 0.4), { tour: 4 });
  nuee(tenue, 316, 386, 58, 34, nuance(o, 0.6), { bosses: 7, tour: 20, plomb: 5 });
  nuee(tenue, 222, 390, 58, 34, nuance(o, 0.75), { bosses: 7, plomb: 5 });
  tenue.verre(pose("M0 -26L26 0L0 26L-26 0Z", { x: 270, y: 412 }), "cuivre", { plomb: 5, v: 0 });
  tenue.verre(goutte(270, 411, 28), "givre", { plomb: 3, v: 0 });

  visagePierre(d, T, { wounded, elite, cheveux: "dresse", bouche: "narquois", yeux: { iris: "#3FE0B0", brille: true, sourcil: { colere: 0.45 } } });

  const arme = d.calque("arme");
  marteau(arme, { x: 104, y: 152, r: -7, s: 1.06, long: 420, type: "paratonnerre" });
  arme.verre(lisse([[142, 396, 1], [106, 400], [66, 456], [48, 540, 1], [146, 540, 1], [160, 440]]), "nuit", { plomb: 7, v: 1 });
  arme.verre(lisse([[154, 404, 1], [106, 394, 1], [88, 430, 1], [146, 446, 1]]), "cuivre", { plomb: 5, v: 0 });
  poing(arme, { x: 137, y: 368, r: -7, miroir: true });

  foudre(d.calque("eclat"), [
    eclair([128, -16], [92, 82], { l: 30, amp: 17, crans: 3 }),
    eclair([136, 172], [196, 352], { l: 26, amp: 20, crans: 4 }),
    eclair([72, 178], [66, 366], { l: 24, amp: 18, crans: 4, sens: -1 }),
  ]);
  if (wounded) blessurePierre(d, T, [[[512, 330], [462, 352], [438, 398], [396, 418], [380, 470], [340, 512]], [[438, 398], [446, 450], [420, 512]]]);
  return d.calques();
}

/** Voie du bâtisseur : le meneur. Redingote, plans, compas, bannière à la goutte. */
function pierreBatisseur({ wounded, elite }) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#FFE9AE", "#FFC46A", "#EE8F4A"], soleil: "#FFFBE0", petales: 12, heure: [118, 74] });
  if (elite) aura(d.calque("aura"), { couleur: "pluie" });
  const T = tete({ x: 268, y: elite ? 204 : 210, r: wounded ? 4 : -1, tourne: 0.17, peau: "claire" });
  const drap = elite ? ["#8FA2F0", "#3E55C0", "#273690"] : ["#7F96DC", "#3D55A4", "#28397C"];

  const cape = d.calque("cape");
  banniere(cape, { bas: [126, 540], haut: [82, 98], l: 126, h: 124, couleur: "azur", embleme: (L, x, y) => L.verre(goutte(x, y, 62), "givre", { plomb: 4, v: 0 }) });
  rouleau(cape, [372, 430], [446, 268], 40);
  rouleau(cape, [398, 440], [492, 318], 36, { ruban: "rubis" });
  rouleau(cape, [350, 420], [398, 250], 34, { couleur: nuance("lin", 0.2), ruban: null });

  const corps = d.calque("corps");
  corps.verre(lisse([[84, 540, 1], [92, 450], [122, 394], [196, 358], [340, 356], [414, 390], [448, 446], [460, 540, 1]]), drap, { plomb: 7, v: 0 });
  T.cou(corps);

  const tenue = d.calque("tenue");
  // Gilet, cravate
  tenue.verre("M214 372L330 372L318 540L226 540Z", "turquoise", { plomb: 5, v: 2 });
  tenue.verre(lisse([[226, 344, 1], [270, 362], [320, 342, 1], [326, 378], [276, 402, 1], [222, 380]]), "lin", { plomb: 5, v: 0 });
  tenue.verre(lisse([[262, 388, 1], [288, 388, 1], [300, 440], [276, 462, 1], [250, 440]]), nuance("lin", 0.4), { plomb: 5, v: 0 });
  // Redingote : pans, revers, col haut
  for (const k of [-1, 1]) {
    const q = (d2) => pose(d2, { x: 272, miroir: k > 0 });
    plis(tenue, q(lisse([[66, 346, 1], [128, 362], [176, 400], [192, 460], [196, 540, 1], [26, 540, 1], [34, 470, 1]])), [[[118, 340], [112, 430], [120, 540]]].map((l) => l.map(([x, y]) => pt(q, x, y))), k < 0 ? [nuance(drap, -0.12), drap] : [drap, nuance(drap, 0.1)], { sens: "droite" });
    tenue.verre(q(lisse([[60, 346, 1], [104, 372], [112, 412, 1], [90, 418, 1], [94, 446, 1], [26, 520, 1], [34, 440]])), nuance(drap, k < 0 ? 0.12 : 0.26), { plomb: 6, v: k < 0 ? 1 : 0 });
    tenue.verre(q(lisse([[50, 318, 1], [80, 330, 1], [96, 374, 1], [58, 398], [34, 392, 1], [54, 360]])), nuance(drap, k < 0 ? 0.04 : 0.18), { plomb: 7, v: 0 });
  }
  rivets(tenue, [[222, 470], [226, 502], [322, 470], [318, 502]], { r: 7 });
  tenue.verre(goutte(276, 404, 24), "pluie", { plomb: 3, v: 0 });
  if (elite) for (const k of [-1, 1]) epauliere(tenue, { x: 272 + k * 138, y: 392, s: 0.62, r: k * 8, miroir: k > 0 });

  visagePierre(d, T, { wounded, elite, cheveux: "peigne", bouche: "franc", yeux: { ouverture: 0.84, sourcil: { colere: 0.05 } } });
  const acc = d.calque("accessoire");
  if (!wounded) lunettes(acc, T.G, { y: -78, r: 25, ecart: 32 });

  const arme = d.calque("arme");
  compas(arme, { x: 388, y: 384, r: 12, s: 1.02, angle: 46 });
  arme.verre(lisse([[134, 446, 1], [98, 450], [60, 500], [50, 540, 1], [140, 540, 1], [148, 482]]), drap, { plomb: 7, v: 1 });
  arme.verre(lisse([[144, 452, 1], [94, 442, 1], [80, 474, 1], [138, 490, 1]]), "lin", { plomb: 5, v: 0 });
  poing(arme, { x: 118, y: 418, r: -6, miroir: true });
  if (wounded) blessurePierre(d, T, [[[512, 330], [462, 352], [438, 398], [396, 418], [380, 470], [340, 512]], [[438, 398], [446, 450], [420, 512]]]);
  return d.calques();
}
/** Point placé par une fonction de chemin. */
const pt = (q, x, y) => q(`M${x} ${y}`).slice(1).split(" ").map(Number);

const APPARENCES = { base: pierreBase, marteau: pierreMarteau, tempete: pierreTempete, batisseur: pierreBatisseur };
export const pierre = ({ skin = "base", wounded = false, elite = false } = {}) => APPARENCES[skin]?.({ wounded, elite });
