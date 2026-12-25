// Le vieux temple au bord de la falaise : la mer en bas, l'orage au large, et une trouée de lumière dorée qui vient se poser
// juste là. Dans les nuages, une paire d'ailes immenses que les éclairs trahissent.
import { MAT, alea, calque, ciel, CIELS, colonne, dragon, eclair, ellipse, fil, forme, halo, lineaire, lueur, nuage, nuee, pave, pierre, place, poussiere, relief, rouet, touche, trace } from "../style.mjs";
import { H, W, clairiere, colline, dalles, herbe, voile } from "./atelier.mjs";

const PIERRE = ["#443C94", "#7A72BC", "#B4ACDE", "#EAE2F4", "#FFF0C8"];
const ROCHER = ["#33287C", "#5C4C9E", "#8E7CC4", "#CDB8E8", "#FFE9BC"];
const ORAGE = ["#2E2A8C", "#4F46B4", "#7F72D8", "#C0B4F6", "#FFE8D8"];
const MER = ["#1F4A9C", "#2F7FBC", "#5FC0D4", "#C4F4EC", "#FFFFFF"];

export function temple_tempete() {
  const a = alea(4);
  const vague = (y, amp, pas, c, o, w) => fil(`M-20 ${y}` + `q${pas / 2} ${-amp} ${pas} 0t${pas} 0`.repeat(Math.ceil(990 / (2 * pas))), c, w, o);
  const col = (x, bas, h, o = {}) => colonne(x, bas, h, 34, { mat: PIERRE, ...o });
  return [
    calque(
      "fond",
      ciel({ ...CIELS.orage, haut: "#3F3AB0", milieu: "#7A66DC", bas: "#C8A4F0", sol: "#FFD9C0", halo: "#FFF8DC", halo2: "#FFE0B0", halo3: "#C8A4F6", aurore: ["#A8F0FF", "#E0A8FF"] }, { w: W, h: H, hx: 520, hy: 214, hr: 78, graine: 9 }),
      halo(520, 214, 100, { dents: 40, o: 0.5 }),
      // rayons par la trouée
      forme(trace([[470, 90, 1], [500, 90, 1], [470, 420, 1], [330, 420, 1]]) + trace([[510, 90, 1], [530, 90, 1], [600, 420, 1], [500, 420, 1]]) + trace([[540, 90, 1], [552, 90, 1], [730, 420, 1], [640, 420, 1]]), lineaire(500, 90, 500, 420, [[0, "#FFF6D0", 0], [0.45, "#FFF6D0", 0.8], [1, "#FFF6D0", 0.1]]), 0.6, 9),
    ),
    calque(
      "orage",
      // les ailes dans la nuée
      lueur(210, 130, 200, "#A8F0FF", 0.55), dragon(250, 150, 1.1, { couleur: "#5F56C4", ombre: "#3F3AA4", o: 0.6, angle: -8 }),
      nuee([[-10, 40, 90], [90, 30, 80], [190, 20, 74], [286, 14, 60], [366, 20, 56], [440, 34, 50], [500, 14, 44], [30, 110, 60], [120, 96, 50], [340, 62, 44], [396, 66, 44], [440, 60, 34]], ORAGE, { s: 1 }), nuee([[980, 30, 90], [880, 20, 76], [780, 10, 64], [690, 14, 54], [612, 6, 46], [566, 20, 34], [950, 110, 54]], ORAGE, { s: 1 }),
      eclair(150, 120, 96, 336, { w: 6, graine: 5, couleur: "#8FF4FF", branches: 3 }), eclair(402, 90, 372, 326, { w: 6, graine: 11, couleur: "#8FF4FF", branches: 2 }), lueur(100, 336, 90, "#A8F8FF", 0.7, 0.4), lueur(372, 328, 70, "#A8F8FF", 0.6, 0.4),
      fil(Array.from({ length: 60 }, () => { const [x, y, l] = [a.entre(-10, 420), a.entre(130, 320), a.entre(14, 30)]; return `M${Math.round(x)} ${Math.round(y)}l${Math.round(-l * 0.34)} ${Math.round(l)}`; }).join(""), "#D8ECFF", 1.8, 0.45),
    ),
    calque(
      "mer",
      forme(pave(-20, 326, 1000, 220), lineaire(560, 326, 420, 440, ["#FFE9C8", [0.12, MER[2]], [0.5, MER[1]], [1, MER[0]]])), clairiere(500, 340, 240, "#FFF6D0", 0.9, 0.12),
      vague(340, 4, 26, "#F0FFFF", 0.6, 2), vague(354, 6, 38, "#FFFFFF", 0.6, 2.6), vague(372, 8, 52, "#FFFFFF", 0.55, 3.2),
      // phare lointain sur son écueil
      place(56, 0, forme(trace([[386, 334, 1], [398, 322], [420, 320], [434, 334, 1]]), "#5C4C9E") + touche(trace([[404, 322, 1], [407, 286, 1], [417, 286, 1], [420, 322, 1]]), MAT.lin) + forme(pave(405, 298, 14, 6), "#E2586A") + lueur(412, 280, 34, "#FFF0A8", 1) + forme(ellipse(412, 281, 5), "#FFFFFF") + touche(trace([[404, 277, 1], [412, 268, 1], [420, 277, 1]]), MAT.rouge) + forme(trace([[412, 279, 1], [520, 262, 1], [520, 296, 1], [412, 283, 1]]), lineaire(412, 280, 520, 280, [[0, "#FFF6C0", 0.8], [1, "#FFF6C0", 0]]))),
      // écume au pied de la falaise
      nuage(300, 402, 420, 30, { graine: 5, o: 0.9, s: 3 }), nuage(80, 398, 300, 26, { graine: 8, o: 0.8, s: 3 }),
    ),
    calque(
      "falaise",
      // le promontoire : dalle de roche qui s'avance
      relief(trace([[-30, 560, 1], [-30, 452, 1], [70, 440, 1], [130, 420, 1], [240, 412, 1], [300, 396, 1], [420, 392, 1], [640, 384, 1], [760, 372, 1], [990, 366, 1], [990, 560, 1]]), ROCHER, { rond: 20, contre: 6, dedans: forme(trace([[-30, 470, 1], [100, 452, 1], [150, 560, 1], [-30, 560, 1]]) + trace([[150, 434, 1], [230, 424, 1], [260, 560, 1], [190, 560, 1]]), ROCHER[0], 0.4, 2) }),
      forme(trace([[130, 422, 1], [240, 414, 1], [300, 398, 1], [420, 394, 1], [640, 386, 1], [760, 374, 1], [990, 368, 1], [990, 470], [700, 500], [400, 500], [200, 470]]), lineaire(520, 380, 420, 520, ["#FFE9C0", [0.3, "#D8B8E0"], [1, "#7A62B8"]]), 0.9, 5), clairiere(500, 436, 300, "#FFF8D8", 0.9), dalles(520, 402, 7, ["#FFF6DC", [0.4, "#D8C8EC"], [1, "#8E7CC8"]], 0.5, { large: 30, graine: 4 }), herbe(50, 392, 480, 3, "#D8FFC8", 0.55),
    ),
    calque(
      "temple",
      forme(ellipse(800, 400, 220, 18), "#33287C", 0.4, 8),
      relief(pave(640, 376, 360, 18, 3), PIERRE, { rond: 5, contre: 3 }) + relief(pave(620, 390, 380, 22, 3), PIERRE, { rond: 6, contre: 3 }),
      // le fond du temple, une lueur y veille
      forme(pave(690, 196, 290, 182), lineaire(820, 196, 820, 378, ["#33287C", [0.7, "#6A4CA8"], [1, "#C880B0"]]), 0.9), lueur(824, 330, 90, "#FFD070", 0.95) + relief(trace([[796, 376, 1], [802, 340, 1], [790, 330, 1], [858, 330, 1], [846, 340, 1], [852, 376, 1]]), PIERRE, { rond: 6, contre: 3 }) + touche(trace([[812, 330], [806, 312], [818, 298], [822, 274, 1], [834, 298], [844, 312], [838, 330]]), ["#3F8FE0", "#5FC8F0", "#A8F4FF", "#FFFFFF", "#FFFFFF"]),
      col(684, 378, 176) + col(752, 378, 176) + col(900, 378, 176) + col(964, 378, 176), col(640, 382, 78, { cassee: 0.8, mousse: 0.6, graine: 5 }),
      relief(trace([[656, 196, 1], [656, 170, 1], [1000, 170, 1], [1000, 196, 1]]), PIERRE, { rond: 6, contre: 3, dedans: fil("M676 184" + "q8 -11 16 0t16 0".repeat(11), PIERRE[1], 3, 0.6) }), relief(trace([[646, 172, 1], [700, 142, 1], [716, 150, 1], [824, 92, 1], [1000, 176, 1]]), PIERRE, { rond: 12, contre: 5 }) + forme(trace([[706, 164, 1], [824, 106, 1], [946, 164, 1]]), PIERRE[1], 0.6, 1.6) + rouet(824, 142, 23, 12),
      // la goutte gravée du culte de la Pluie
      ["M720 226Q732 244 720 254Q708 244 720 226Z", "M932 226Q944 244 932 254Q920 244 932 226Z"].map((d) => fil(d, "#A8F4FF", 2.4, 0.8)).join(""),
      lierre([[700, 196, 52], [780, 196, 30], [880, 196, 44], [946, 196, 70]]),
    ),
    calque(
      "blocs",
      pierre([[196, 398], [262, 392], [270, 428], [190, 432]], { mat: PIERRE, graine: 3, mousse: 0.6 }) + pierre([[268, 410], [304, 407], [310, 428], [264, 430]], { mat: PIERRE, graine: 8 }) + pierre([[572, 398], [606, 394], [612, 414], [568, 417]], { mat: PIERRE, graine: 12, mousse: 0.5 }),
      place(130, 436, colonne(0, 0, 118, 32, { mat: PIERRE, cassee: 0.7, graine: 14, mousse: 0.6 }), -5),
      // mouettes
      fil("M452 236q9 -10 16 0q8 -10 17 -1M556 150q8 -9 14 0q7 -9 15 -1M600 238q6 -7 11 0q6 -7 12 -1", "#FFFFFF", 3, 0.95),
    ),
    calque("avant", voile("#33287C", 0.55, 430), poussiere(44, 21, (h) => [h() * W, 180 + 330 * h(), 1.4], "#FFF3C8", 0.95)),
  ];
}
/** Lierre qui pend : [x, y, longueur]. */
function lierre(liste) {
  return liste.map(([x, y, l]) => fil(`M${x} ${y}Q${x + 7} ${y + l * 0.5} ${x - 2} ${y + l}`, MAT.mousse[1], 3, 0.9) + forme(Array.from({ length: 6 }, (_, i) => ellipse(x + 3 + (i % 2 ? 5 : -4), y + (l * (i + 0.6)) / 6, 5, 3.6)).join(""), lineaire(x + 20, y, x - 20, y + l, [MAT.mousse[3], MAT.mousse[1]]))).join("");
}
