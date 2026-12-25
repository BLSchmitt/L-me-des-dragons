// La piste perdue : une brume qui efface les empreintes au balai, l'air de rien. Le poteau indique tout, donc rien.
import { vitrail, lisse, nuance, poly, rond, ombreSol, ruban, nuage, pose, plaque, meche, fil } from "../style.mjs";
import { ici, taille, volute, halo, membre } from "./etabli.mjs";

const VOILE = ["#FBFFFF", "#CFEDF1", "#8CC0D4"];
const MAUVE = ["#F4ECFF", "#C9BEEC", "#8A86C8"];
const SARCELLE = ["#D2F6F3", "#86CBD3", "#4A90AA"];
const CREUX = ["#5F7FB4", "#3F568F", "#2D3C70"];

export function brume() {
  const d = vitrail({ w: 640, h: 640, lumiere: [200, 90, 640], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 598, 300, 26, 0.26);
  halo(f, 312, 320, 300, 300, "#E6FFFB", 0.5);

  // ----- le poteau indicateur, à demi avalé
  f.verre(ruban([532, 598], [528, 400], [524, 196], 22, 18), "bois", { plomb: 7, v: 3 });
  const fleche = (x, y, r, k, l, c) => f.verre(pose(poly([[-l, -19], [l - 26, -19], [l, 0], [l - 26, 19], [-l, 19], [-l + 12, 0]]), { x, y, r, miroir: k < 0 }), c, { plomb: 6, v: 0 });
  fleche(548, 232, -8, 1, 74, nuance("bois", 0.25));
  fleche(496, 286, 6, -1, 74, "bois");
  fleche(556, 342, 14, 1, 66, nuance("bois", 0.12));
  for (const [x, y, r] of [[534, 234, -8], [520, 344, 14]]) f.trait(pose("M0 0L36 0", { x, y, r }), { l: 3 });
  f.trait(pose("M0 0L-40 0", { x: 512, y: 286, r: 6 }), { l: 3 });

  // ----- le corps : une colonne de brume, coiffée en vagues que le vent rabat vers l'arrière
  const a = d.calque("corps");
  a.verre(volute(548, 474, 74, { de: 178, tours: 1.35, sens: -1, l: 54, queue: [360, 570] }), MAUVE, { plomb: 7, v: 0, op: 0.94 });
  a.verre(volute(470, 236, 62, { de: 330, tours: 1.25, sens: 1, l: 52, queue: [360, 250], base: 110 }), MAUVE, { plomb: 7, v: 0 });
  a.verre(volute(422, 134, 72, { de: 330, tours: 1.25, sens: 1, l: 60, queue: [300, 170], base: 120 }), SARCELLE, { plomb: 7, v: 0 });
  a.verre(volute(296, 86, 72, { de: 322, tours: 1.25, sens: 1, l: 62, queue: [190, 160], base: 120 }), VOILE, { plomb: 7, v: 0 });
  // la nuque et le dos, en trois vagues
  taille(a, lisse([[96, 262], [92, 192], [132, 130], [210, 98], [300, 112], [366, 160], [392, 232], [430, 300], [470, 380], [476, 470], [440, 580], [240, 580], [206, 500], [220, 420], [200, 376], [168, 396, 1], [164, 366], [120, 372, 1], [128, 338]]), VOILE, [
    [lisse([[270, 30, 1], [322, 140], [318, 270], [368, 380], [340, 480], [360, 640, 1], [660, 640, 1], [660, 30, 1]]), SARCELLE, { v: 1 }],
    [lisse([[366, 130, 1], [370, 260], [420, 370], [396, 470], [420, 640, 1], [660, 640, 1], [660, 130, 1]]), MAUVE, { v: 1 }],
  ], { plomb: 7.5, pli: 4 });
  // ----- le visage : deux trous de ciel, et un sourire en coin
  const t = d.calque("tete");
  t.verre(lisse([[142, 196, 1], [172, 186], [206, 210, 1], [202, 240], [176, 256], [150, 238]]), CREUX, { plomb: 6, v: 0 });
  t.verre(lisse([[240, 212, 1], [286, 184], [330, 190, 1], [326, 232], [294, 256], [256, 246]]), CREUX, { plomb: 6, v: 0 });
  t.cercle(170, 224, 14, ["#FFFFFF", "#FFF3B8", "#F3C86A"], { plomb: 3, v: 0 });
  t.cercle(278, 222, 18, ["#FFFFFF", "#FFF3B8", "#F3C86A"], { plomb: 3, v: 0 });
  t.cercle(166, 224, 5.5, CREUX, { plomb: 0 });
  t.cercle(273, 223, 7, CREUX, { plomb: 0 });
  // paupières lourdes : la brume a tout son temps
  t.verre(lisse([[134, 190, 1], [172, 176], [214, 208, 1], [180, 212], [146, 210, 1]]), SARCELLE, { plomb: 5, v: 0 });
  t.verre(lisse([[230, 212, 1], [284, 170], [340, 184, 1], [328, 206], [284, 206], [246, 222, 1]]), SARCELLE, { plomb: 5, v: 0 });
  // un sourire de chat, une seule dent
  t.verre(lisse([[166, 296, 1], [204, 312], [252, 308], [292, 280, 1], [264, 322], [220, 336], [184, 322]]), CREUX, { plomb: 5.5, v: 0 });
  t.verre(poly([[238, 311], [250, 325], [260, 304]]), "givre", { plomb: 2.5, v: 0 });
  for (const [x, y] of [[322, 282], [138, 284]]) t.verre(rond(x, y, 19, 11), ["#FFE4EE", "#F3BFD4", "#CC8FB6"], { plomb: 0, op: 0.75 });

  // ----- le balai, et les traces qu'il efface
  const b = d.calque("arme");
  const pas = (x, r, op) => b.verre(pose("M-24 0Q-26 -9 -8 -9L4 -7L4 7L-8 9Q-26 9 -24 0ZM10 -6L22 -6Q27 0 22 6L10 6Z", { x, y: 588, r, sy: 0.8, sx: 1.1 }), ["#C08A5E", "#8E5F42", "#6A4433"], { plomb: 3, v: 0, op });
  pas(214, 0, 0.8);
  pas(556, 3, 0.95);
  pas(612, -4, 0.95);
  b.verre(ruban([352, 318], [250, 410], [128, 504], 17, 17), "bois", { plomb: 6.5, v: 2 });
  const q = ici({ x: 122, y: 508, r: 38 });
  taille(b, q(lisse([[-22, 0, 1], [22, 0, 1], [34, 40], [56, 100, 1], [30, 94], [20, 108, 1], [2, 96], [-14, 108, 1], [-26, 94], [-52, 102, 1], [-34, 40]])), "miel", [
    [q(poly([[-8, -10], [-20, 130], [16, 130], [6, -10]])), nuance("miel", -0.2)],
    [q(poly([[14, -10], [40, 130], [90, 130], [90, -10]])), "ambre", { v: 1 }],
  ], { plomb: 6, pli: 3 });
  b.verre(q(plaque(0, 4, 52, 18, 5)), "rubis", { plomb: 5, v: 0 });
  // poussière soulevée
  for (const [x, y, r] of [[44, 576, 30], [20, 540, 16], [92, 590, 20], [168, 588, 16]]) b.verre(nuage(x, y, r, r * 0.8, { bosses: 6 }), VOILE, { plomb: 4, v: 0 });
  // le banc de brume d'où il sort
  b.verre(nuage(520, 566, 100, 44, { bosses: 8, tour: 12 }), MAUVE, { plomb: 6.5, v: 0 });
  b.verre(nuage(350, 566, 124, 50, { bosses: 9, tour: 8 }), SARCELLE, { plomb: 6.5, v: 0 });
  b.verre(nuage(438, 588, 84, 30, { bosses: 8, tour: 20 }), VOILE, { plomb: 6, v: 0 });
  // les mains : deux paquets de brume autour du manche
  membre(b, [[346, 380], [330, 440], [262, 432], [232, 414]], [52, 46, 38, 30], VOILE, { plomb: 6 });
  const main = (x, y, r) => {
    const m = ici({ x, y, r });
    b.verre(m(rond(8, 0, 28, 25)), SARCELLE, { plomb: 5, v: 0 });
    for (const k of [-1, 0, 1]) b.verre(m(rond(-10, k * 15, 17, 9.5)), VOILE, { plomb: 4, v: 0 });
  };
  main(224, 424, -36);
  membre(b, [[392, 300], [396, 350], [340, 346]], [46, 44, 34], VOILE, { plomb: 6 });
  main(322, 340, -36);

  // boussole pendue au poteau, l'aiguille affolée
  const e = d.calque("eclat");
  fil(e, [[470, 296], [476, 330], [472, 356]], { l: 3.5, couleur: "laiton" });
  e.cercle(472, 386, 30, "laiton", { plomb: 5.5, v: 0 });
  e.cercle(472, 386, 21, "lin", { plomb: 3, v: 2 });
  e.verre(pose("M0 -18L6 0L-6 0Z", { x: 472, y: 386, r: 52 }), "rubis", { plomb: 2, v: 0 });
  e.verre(pose("M0 18L6 0L-6 0Z", { x: 472, y: 386, r: 52 }), "nuit", { plomb: 2, v: 0 });
  for (const [x, y, l, v] of [[70, 420, 20, 0], [96, 356, 12, 1], [588, 150, 14, 0]]) e.verre(meche([x + l * 2.4, y], [x + l, y - l], [x - l, y + l * 0.3], l * 0.8, 1.2), v ? SARCELLE : VOILE, { plomb: 3, v: 0 });
  return d.calques();
}
