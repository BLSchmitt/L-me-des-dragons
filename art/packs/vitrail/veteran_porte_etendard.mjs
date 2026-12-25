// Hermance : elle a gardé l'étendard du bataillon, avec tous ses accrocs, et sait dire de qui vient chacun.
import {
  vitrail, rosace, blesser, tete, crins, lisse, nuance, pose, ruban, rond, plis, poing, rivets, dents, buste,
} from "./style.mjs";

const RAS = ["#6A6494", "#3F3A66", "#2A2748"];
const ROUGE = ["#FF9C94", "#DA4152", "#9A2440"];

export function hermance({ wounded = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#FFF3C4", "#F6CF7A", "#E8B25A"], soleil: "#FFFDEA", dehors: ["#FFDC8E", "#EDB44F", "#BC7A2C"], heure: [-120, -74] });
  const T = tete({ x: 240, y: 206, s: 0.93, r: wounded ? 4 : -4, tourne: 0.17, large: 1, machoire: 1.08, genre: "f", nez: "fort", peau: "noire" });

  // L'étendard, déchiré et rapiécé, qui claque derrière elle
  const cape = d.calque("cape");
  const flamme = lisse([[196, 34, 1], [270, 20], [350, 46], [428, 34], [520, 56, 1], [520, 180, 1], [478, 170, 1], [496, 214, 1], [452, 206, 1], [470, 262, 1], [420, 246, 1], [424, 300, 1], [380, 268, 1], [350, 284], [290, 262], [230, 280, 1]]);
  plis(cape, flamme, [[[262, 0], [276, 140], [258, 320]], [[338, 0], [326, 140], [352, 320]], [[412, 0], [424, 140], [400, 320]], [[470, 0], [462, 140], [480, 320]]], [nuance(ROUGE, -0.2), nuance("lin", 0.1), nuance(ROUGE, 0.02), nuance("lin", 0.2), nuance(ROUGE, -0.05)], { sens: "droite" });
  // Emblème : le même bouclier que Gaspard, en rouage
  cape.verre(dents(374, 134, 38, 12, 11), "laiton", { plomb: 5, v: 0 });
  cape.verre(rond(374, 134, 26), "miel", { plomb: 4, v: 0 });
  cape.verre(rond(374, 134, 11), "laiton", { plomb: 3.5, v: 0 });
  // Accrocs : une pièce de lin, une pièce bleue, leurs points de couture
  cape.verre("M440 186L476 178L480 212L446 218Z", "emeraude", { plomb: 3.5, v: 0 });
  cape.verre("M322 208L354 200L362 238L330 244Z", "azur", { plomb: 3.5, v: 0 });
  cape.peint('<path d="M438 194L446 193M441 208L449 207M456 180L457 188M470 176L472 185M474 192L482 190M476 204L484 202M452 212L454 221M468 209L470 218M320 216L329 214M324 232L333 230M334 201L336 210M348 197L350 206M354 212L363 210M357 226L366 224M338 238L340 247" stroke="#FFF3D0" stroke-width="2.6" stroke-linecap="round"/>');
  // La hampe, par-dessus l'épaule
  cape.verre(ruban([128, 560], [166, 280], [196, 18], 17, 15), "bois", { plomb: 7, v: 3 });
  cape.verre(pose("M0 -30L13 0L0 12L-13 0Z", { x: 197, y: 16, r: 6 }), "or", { plomb: 5, v: 0 });

  const corps = d.calque("corps");
  buste(corps, { x: 256, y: 362, large: 160, couleur: ROUGE });
  T.cou(corps, { large: 35 });
  const tenue = d.calque("tenue");
  // Foulard puis plastron de fantassin, bosselé, une lanière refaite à la corde
  tenue.verre(lisse([[186, 366, 1], [222, 380], [256, 384], [296, 376], [326, 360, 1], [338, 388], [300, 414], [254, 420], [208, 414], [176, 392]]), "lin", { plomb: 6, v: 0 });
  tenue.verre(lisse([[172, 404, 1], [256, 424], [342, 402, 1], [360, 452], [356, 540, 1], [156, 540, 1], [154, 452]]), "acier", { plomb: 7, v: 0 });
  tenue.verre(lisse([[256, 424, 1], [342, 402, 1], [360, 452], [356, 540, 1], [262, 540, 1]]), nuance("acier", -0.22), { plomb: 4, v: 1 });
  tenue.verre(lisse([[172, 404, 1], [256, 424], [342, 402, 1], [346, 418, 1], [256, 442], [168, 420, 1]]), "laiton", { plomb: 4, v: 0 });
  rivets(tenue, [[190, 414], [222, 423], [292, 423], [324, 413]], { r: 4.5, couleur: "soleil" });
  tenue.verre(dents(212, 480, 22, 10, 7), "laiton", { plomb: 4, v: 0 });
  tenue.verre(rond(212, 480, 12), ROUGE, { plomb: 3, v: 0 });
  tenue.trait("M302 470L318 482L308 498", { l: 2.5 });
  // Épaulière de l'autre bras
  tenue.verre(lisse([[334, 380, 1], [384, 384], [424, 416], [440, 470, 1], [386, 462], [340, 430, 1]]), "acier", { plomb: 7, v: 0 });
  tenue.verre(lisse([[340, 430, 1], [386, 462], [440, 470, 1], [444, 492, 1], [384, 484], [338, 452, 1]]), "laiton", { plomb: 5, v: 0 });

  const L = d.calque("tete");
  T.oreilles(L);
  T.visage(L, { jeune: true });
  T.rides(L);
  T.yeux(L, { iris: "#8A5A2A", taille: 1.04, regard: [0.25, -0.2], ouverture: wounded ? [0.4, 0.8] : 0.84, cernes: wounded, sourcil: { couleur: "#2E2340", epais: 0.85, colere: wounded ? -0.5 : 0.1 } });
  T.bouche(L, { type: wounded ? "douleur" : "coin", large: 1 });
  // Cheveux ras : une ombre de velours, la raie rasée
  const h = d.calque("cheveux");
  crins(h, T, [[-74, -22, 1], [-79, -58], [-62, -98], [-30, -117], [0, -121], [30, -117], [62, -98], [79, -58], [73, -22, 1], [66, -50], [48, -72, 1], [0, -80], [-48, -72, 1], [-66, -50]], [[[-90, -70], [-58, -84], [-40, -60]], [[-24, -140], [-16, -104], [-14, -60]], [[26, -140], [22, -104], [22, -60]], [[92, -80], [62, -84], [46, -60]]], [nuance(RAS, -0.1), RAS, nuance(RAS, 0.14), RAS, nuance(RAS, -0.12)], { plomb: 5, pli: 2 });
  h.verre(T.G(rond(-86, 44, 8) + rond(-86, 44, 3.6)), "or", { plomb: 3, v: 0, troue: true });

  const arme = d.calque("arme");
  arme.verre(lisse([[166, 446, 1], [116, 436, 1], [66, 490], [54, 540, 1], [158, 540, 1]]), ROUGE, { plomb: 7, v: 1 });
  arme.verre(lisse([[172, 440, 1], [112, 426, 1], [100, 458, 1], [164, 474, 1]]), "cuir", { plomb: 5, v: 0 });
  poing(arme, { x: 146, y: 408, r: 5, s: 0.98, miroir: true, peau: "noire" });
  if (wounded) blesser(d, T, [[[512, 350], [470, 366], [444, 410], [410, 424], [396, 470], [360, 512]], [[444, 410], [452, 456], [430, 512]]]);
  return d.calques();
}
