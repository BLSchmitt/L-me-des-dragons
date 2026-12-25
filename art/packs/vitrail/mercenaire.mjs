// Aldric, lame à louer : vingt ans de solde, trois drapeaux, toujours les mêmes bottes. L'espadon en travers des épaules.
import {
  vitrail, rosace, aura, blesser, tete, coiffure, lisse, nuance, poseur, ruban, poing, rivets, epee, buste,
  montre,
} from "./style.mjs";

const GRIS = [["#D5DDEA", "#97A5BD", "#66748F"], ["#F4F7FC", "#C0CADB", "#8996AF"], ["#A9B5C9", "#6F7D98", "#4B5874"]];
const GANT = ["#9DB6D8", "#4F6A94", "#2F4468"];
const DRAP = ["#8FA3C4", "#55688F", "#36466C"];

export function mercenaire({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#EEF4FB", "#C6D0DE", "#8C9CB6"], soleil: "#FFF6DC", dehors: ["#C3CFE0", "#8496B4", "#566A90"], petales: 10, heure: null });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 262, y: elite ? 192 : 198, s: 0.95, r: wounded ? -5 : elite ? 1 : 3, tourne: 0.16, large: 1.04, machoire: 1.07, nez: "casse", peau: "mate", miroir: true });

  // L'espadon repose derrière la nuque, sur les deux épaules
  const S = { x: 74, y: 350, r: 80, s: 1 };
  const cape = d.calque("cape");
  epee(cape, { ...S, long: 520, large: 66, metal: elite ? "givre" : "acier", ornement: elite ? "or" : "laiton" });

  const corps = d.calque("corps");
  buste(corps, { x: 262, y: 362, large: 178, couleur: DRAP });
  T.cou(corps, { large: 46 });

  const tenue = d.calque("tenue");
  tenue.verre(ruban([356, 384], [270, 450], [150, 540], 30), "cuir", { plomb: 6, v: 0 });
  // Gorgerin cabossé : trois lames
  const fer = elite ? ["#FFFFFF", "#D3E0F0", "#8FA9CC"] : "acier";
  tenue.verre(lisse([[154, 398, 1], [170, 366], [204, 350, 1], [262, 392], [322, 350, 1], [356, 366], [370, 398, 1], [336, 446], [262, 474, 1], [188, 446]]), nuance(fer, -0.2), { plomb: 7, v: 1 });
  tenue.verre(lisse([[176, 372, 1], [204, 346, 1], [262, 386], [322, 346, 1], [348, 372, 1], [318, 416], [262, 438, 1], [206, 416]]), fer, { plomb: 5, v: 0 });
  tenue.verre(lisse([[202, 330, 1], [216, 348], [262, 372], [308, 348], [322, 330, 1], [330, 356, 1], [306, 386], [262, 404, 1], [218, 386], [194, 356, 1]]), nuance(fer, 0.4), { plomb: 5, v: 0 });
  rivets(tenue, [[182, 402], [214, 434], [262, 452], [310, 434], [342, 402]], { couleur: elite ? "or" : "laiton", r: 5 });
  if (elite) tenue.verre(lisse([[202, 330, 1], [216, 348], [262, 372], [308, 348], [322, 330, 1], [326, 343, 1], [308, 362], [262, 385], [216, 362], [198, 343, 1]]), "or", { plomb: 4, v: 0 });
  tenue.trait("M286 392L300 402L294 414", { l: 2.5 });
  tenue.trait("M226 404L236 396L246 408", { l: 2.5 });

  const L = d.calque("tete");
  T.nuque(L, nuance(GRIS[2], -0.2));
  T.oreilles(L);
  T.visage(L);
  T.chaume(L, {});
  T.rides(L);
  T.yeux(L, { iris: "#6F8FB8", regard: [0.2, 0.1], ouverture: wounded ? [0.68, 0.36] : 0.7, cernes: true, sourcil: { couleur: "#707C96", epais: 1.15, colere: wounded ? -0.6 : -0.12 } });
  T.cicatrice(L, [54, -56], [34, -13], 1.1);
  T.cicatrice(L, [42, 14], [31, 34], 1);
  T.bouche(L, { type: wounded ? "douleur" : "coin" });
  coiffure(d.calque("cheveux"), T, "court", GRIS);

  const arme = d.calque("arme");
  // Trois rubans : trois drapeaux servis
  const c = poseur(S);
  const [gx, gy] = c(0, -84);
  for (const [i, t] of ["rubis", "miel", "emeraude"].entries()) {
    const x = gx - 18 + i * 17;
    arme.verre(lisse([[x - 9, gy + 4, 1], [x + 9, gy + 2, 1], [x + 20 - i * 3, gy + 54], [x + 6 + i * 4, gy + 96], [x + 18 + i * 3, gy + 128 - i * 14, 1], [x + 4 + i * 3, gy + 118 - i * 14, 1], [x - 8 + i * 4, gy + 134 - i * 14, 1], [x - 14 + i * 4, gy + 92], [x + 2 - i * 3, gy + 50]]), t, { plomb: 4.5, v: i % 2 ? 0 : 1 });
  }
  // Bras gauche de l'image : la main tient la poignée
  arme.verre(lisse([[86, 380, 1], [36, 376, 1], [4, 460], [-4, 540, 1], [98, 540, 1], [108, 460]]), nuance(DRAP, 0.12), { plomb: 7, v: 1 });
  arme.verre(lisse([[92, 378, 1], [30, 370, 1], [22, 404, 1], [92, 414, 1]]), "laiton", { plomb: 5, v: 0 });
  poing(arme, { x: 58, y: 352, r: 80, s: 0.96, miroir: true, verre: GANT });
  // Bras droit : l'avant-bras monte, la main pend par-dessus la lame
  arme.verre(lisse([[376, 334, 1], [432, 326, 1], [482, 420], [500, 540, 1], [396, 540, 1], [380, 430]]), nuance(DRAP, -0.05), { plomb: 7, v: 0 });
  arme.verre(lisse([[370, 332, 1], [436, 322, 1], [446, 358, 1], [372, 368, 1]]), "laiton", { plomb: 5, v: 0 });
  poing(arme, { x: 402, y: 294, r: 80, s: 1.06, verre: GANT });
  if (elite) montre(arme, { x: 262, y: 492, r: 24, heure: [-60, 60] });
  if (wounded) blesser(d, T, [[[512, 380], [462, 392], [430, 430], [392, 440], [370, 486], [330, 512]], [[430, 430], [440, 476], [420, 512]]]);
  return d.calques();
}
