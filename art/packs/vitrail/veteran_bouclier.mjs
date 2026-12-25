// Gaspard, le dernier rempart : neuf encoches, une par camarade. Il coupe toujours le pain en dix.
import { vitrail, rosace, blesser, tete, lisse, nuance, rond, plis, rivets, bouclier, epauliere } from "./style.mjs";

const ROUX = ["#FFC07A", "#EE7A34", "#B8481F"];
const MAILLE = ["#D9E6F5", "#8EA6C6", "#566F96"];

export function gaspard({ wounded = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#EAF3FB", "#B9CCE0", "#9FB4C8"], soleil: "#FFF9E0", dehors: ["#C4D3E0", "#93A9BF", "#61788F"], petales: 8, tour: 22.5, heure: null });
  // Petite tête, carrure immense
  const T = tete({ x: 286, y: 172, s: 0.83, r: wounded ? 5 : 2, tourne: 0.13, large: 1.1, haut: 1, machoire: 1.14, nez: "fort", peau: "claire", miroir: true });

  const corps = d.calque("corps");
  plis(corps, lisse([[-20, 540, 1], [0, 420], [56, 338], [150, 296], [230, 280], [346, 280], [430, 300], [500, 352], [530, 440], [540, 540, 1]]), [[[168, 280], [130, 400], [140, 540]], [[404, 280], [440, 400], [430, 540]]], [nuance(MAILLE, 0.1), MAILLE, nuance(MAILLE, -0.12)], { sens: "droite" });
  T.cou(corps, { large: 58, bas: 150 });

  const tenue = d.calque("tenue");
  // Tunique rouge passé du bataillon, col de cuir
  tenue.verre(lisse([[190, 296, 1], [286, 352], [388, 294, 1], [416, 400], [418, 540, 1], [150, 540, 1], [158, 400]]), ["#F7A79C", "#C9525A", "#8C3146"], { plomb: 7, v: 0 });
  tenue.verre(lisse([[176, 290, 1], [208, 276, 1], [288, 328], [366, 274, 1], [400, 288, 1], [378, 334], [288, 378, 1], [200, 336]]), "cuir", { plomb: 6, v: 0 });
  rivets(tenue, [[204, 302], [238, 332], [288, 350], [336, 330], [374, 300]], { r: 5 });
  epauliere(tenue, { x: 456, y: 360, s: 0.94, r: 12, miroir: true, couleur: MAILLE });

  const L = d.calque("tete");
  T.oreilles(L);
  T.visage(L);
  T.rides(L);
  // Un crâne qui brille, des joues rouges
  L.peint(`<path d="${T.F("M-44 -84Q-20 -104 12 -100Q-14 -92 -30 -70Z")}" fill="#fff" opacity=".6"/><g fill="#EE6A5C" opacity=".3"><path d="${T.F(rond(-46, 34, 20, 15))}"/><path d="${T.F(rond(46, 34, 20, 15))}"/></g>`);
  T.yeux(L, { iris: "#4E86C6", taille: 0.95, regard: [0.1, 0.05], ouverture: wounded ? [0.8, 0.4] : 0.8, cernes: wounded, sourcil: { couleur: "#C2571F", epais: 1.7, colere: wounded ? -0.7 : -0.35, haut: 0.3 } });
  T.bouche(L, { type: wounded ? "douleur" : "franc", large: 1, y: 11 });
  // Moustache en guidon
  for (const k of [-1, 1]) {
    L.verre(lisse([[...T.f(0, 54), 1], T.f(k * 24, 52), T.f(k * 52, 66), T.f(k * 74, 58), T.g(k * 92 + 4, 34), [...T.g(k * 80 + 4, 26), 1], T.g(k * 104 + 4, 30), T.g(k * 100 + 4, 66), T.f(k * 66, 86), T.f(k * 30, 84), [...T.f(0, 70), 1]]), k < 0 ? nuance(ROUX, 0.18) : ROUX, { plomb: 5, v: k < 0 ? 0 : 1 });
    L.trait(T.F(`M${k * 10} 62Q${k * 36} 66 ${k * 62} 76`), { l: 2.5 });
  }

  const arme = d.calque("arme");
  bouclier(arme, { x: 150, y: 398, r: 134, tour: 12, couleurs: ["rubis", "lin"], encoches: 9, de: -50, ecart: 13, use: true });
  if (wounded) blesser(d, T, [[[512, 330], [470, 352], [446, 398], [410, 418], [396, 470], [360, 512]], [[446, 398], [456, 450], [430, 512]]], { noeud: -1 });
  return d.calques();
}
