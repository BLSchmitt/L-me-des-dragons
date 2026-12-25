// Le désert : midi, ciel turquoise, dunes d'or. Le squelette d'un dragon endormi depuis mille ans et une roue de machine
// grande comme une cathédrale dépassent du sable ; une caravane passe sans les voir.
import { MAT, calque, ciel, CIELS, colonne, ellipse, fil, forme, halo, lineaire, lueur, nuage, pierre, place, poussiere, relief, rouage, ruban, touche, trace } from "../style.mjs";
import { H, W, clairiere, colline, palmier, voile } from "./atelier.mjs";

const OS = ["#8A6AA8", "#C8AECB", "#F2E2D8", "#FFF8EA", "#FFFFFF"];

/** Dune : une crête nette, la face au soleil claire, la face à l'ombre mauve. */
const dune = (crete, clair, sombre, o = 1) => {
  const milieu = crete[Math.floor(crete.length / 2)];
  return colline(crete, clair, sombre, o) + forme(trace([[crete[0][0] - 20, H, 1], ...crete.slice(0, Math.floor(crete.length / 2) + 1), [milieu[0] - 40, milieu[1] + 50], [milieu[0] - 150, milieu[1] + 120], [milieu[0] - 200, H, 1]]), "#C86A8C", 0.28, 7) + fil(trace(crete, false), "#FFFBE0", 3, 0.8, 1);
};
const rides = (liste) => fil(liste.map(([x, y, l]) => `M${x} ${y}q${l * 0.25} -7 ${l * 0.5} 0t${l * 0.5} 0`).join(""), "#C4708A", 2.6, 0.3, 0.6) + fil(liste.map(([x, y, l]) => `M${x} ${y + 4}q${l * 0.25} -7 ${l * 0.5} 0t${l * 0.5} 0`).join(""), "#FFFBE0", 2, 0.6, 0.6);

export function sable() {
  const cote = (x, y, h, l, w) => relief(ruban([[x, y], [x - l * 0.5, y - h * 0.5], [x - l * 0.2, y - h * 0.92], [x + l * 0.5, y - h]], [w, w * 0.9, w * 0.62, 1]), OS, { rond: w * 0.24, contre: w * 0.16 });
  return [
    calque(
      "fond",
      ciel({ ...CIELS.aube, haut: "#1F8FC4", milieu: "#5FCBD8", bas: "#C8F2E0", sol: "#FFF2C4", halo: "#FFFFF0", halo2: "#FFF6C4", halo3: "#BDF0E4", aurore: ["#D8FAF0", "#8FE6EA"] }, { w: W, h: H, hx: 420, hy: 84, hr: 84, graine: 4 }),
      halo(420, 84, 76, { dents: 32, o: 0.65 }), nuage(170, 150, 300, 40, { graine: 3, o: 0.7, s: 5 }) + nuage(860, 220, 260, 34, { graine: 9, o: 0.6, s: 5 }),
    ),
    calque(
      "lointain",
      forme(trace([[60, 330, 1], [150, 226, 1], [240, 330, 1]]) + trace([[196, 330, 1], [256, 268, 1], [320, 330, 1]]), lineaire(200, 220, 120, 330, ["#FFE9BC", [0.5, "#F2C6A4"], [1, "#E8B8B0"]]), 0.9), forme(trace([[60, 330, 1], [150, 226, 1], [140, 330, 1]]) + trace([[196, 330, 1], [256, 268, 1], [250, 330, 1]]), "#C890B4", 0.45),
      dune([[-30, 330], [140, 312], [300, 326], [470, 300], [620, 322], [800, 296], [990, 322]], "#FFEDB8", "#F2B98A", 0.95),
    ),
    calque(
      "roue",
      // la roue de la machine, à demi avalée
      rouage(540, 300, 158, 22, { mat: ["#6A6CB8", "#8F8FCC", "#C4B4DC", "#F4E0E4", "#FFF8E8"], trou: 0.74, rayons: 6, moyeu: 0.2 }), rouage(540, 300, 60, 14, { mat: ["#7A5AA8", "#A67FB8", "#DDB0C0", "#FFE4D0", "#FFFFFF"], trou: 0.5 }), forme(ellipse(540, 300, 24), "#8A4A72", 0.5, 2),
      // lianes de sable qui coulent des dents
      fil("M430 214v70M476 176v60M620 190v50M664 262v60", "#FFF0B8", 4, 0.7, 1),
      place(690, 344, rouage(0, 0, 62, 14, { mat: MAT.cuivre, trou: 0.6, rayons: 5 }), 12),
      dune([[-30, 372], [120, 354], [260, 372], [400, 352], [540, 366], [700, 346], [840, 366], [990, 350]], "#FFE9B4", "#E09A90"),
    ),
    calque(
      "dragon",
      // le dragon endormi : côtes, échine, crâne
      forme(ellipse(210, 424, 230, 16), "#8A4A8C", 0.3, 8),
      [[344, 406, 78, 28, 12], [306, 408, 118, 34, 15], [262, 412, 148, 40, 18], [212, 416, 160, 42, 19], [160, 420, 146, 40, 18]].map((q) => cote(...q)).join(""),
      place(34, 0, relief(trace([[-20, 424, 1], [-14, 380], [22, 344], [60, 338], [92, 300, 1], [96, 340], [124, 362], [150, 388], [156, 408, 1], [120, 412], [104, 426, 1]]), OS, { rond: 12, contre: 4, dedans: forme(ellipse(62, 370, 17, 13), "#6A4A9C", 0.8, 1.4) + forme(ellipse(138, 392, 6, 5), "#6A4A9C", 0.7, 1) + lueur(64, 370, 18, "#7FF0E0", 0.8) + fil("M20 404Q60 398 104 412", OS[1], 3, 0.8) }) +
      touche([[70, 424], [86, 426], [100, 426]].map(([x, y]) => trace([[x - 6, y - 14, 1], [x + 6, y - 14, 1], [x, y + 8, 1]])).join(""), OS)),
      // colonnes et caravane
      colonne(846, 400, 150, 30, { graine: 4 }) + colonne(906, 404, 96, 30, { cassee: 0.8, graine: 9 }) + colonne(790, 396, 60, 28, { cassee: 0.5, graine: 13 }) + pierre([[720, 396], [762, 392], [768, 416], [714, 418]], { graine: 6 }),
      [[404, 349, 0.9], [428, 350, 0.9], [452, 352, 0.9]].map(([x, y, k]) => place(x, y, forme(trace([[-9, 0, 1], [-8, -9], [-4, -15], [0, -10], [4, -15], [8, -10], [13, -17], [16, -16], [13, -8], [9, -4], [9, 2, 1], [6, 2, 1], [5, -4], [-5, -4], [-6, 2, 1], [-9, 2, 1]]), "#8A4A72"), 0, k)).join(""),
    ),
    calque(
      "sol",
      dune([[-30, 440], [120, 420], [280, 414], [430, 404], [560, 410], [720, 402], [860, 416], [990, 404]], "#FFF0B8", "#E89A7C"), clairiere(490, 440, 340, "#FFFCE0", 0.9), rides([[80, 470, 150], [260, 490, 180], [600, 476, 170], [760, 456, 140], [420, 512, 190], [120, 512, 130], [820, 500, 120]]),
      place(930, 440, palmier(210, -0.16, MAT.mousse, 4)),
      // une dent de roue et une amphore
      place(300, 446, touche(trace([[-13, 0, 1], [-19, -20], [-9, -36], [-10, -46, 1], [10, -46, 1], [9, -36], [19, -20], [13, 0, 1]]), MAT.cuivre) + fil("M-10 -42Q-24 -36 -16 -26M10 -42Q24 -36 16 -26", MAT.cuivre[1], 3.4), 24) + forme(ellipse(300, 450, 34, 7), "#FFE6A0", 1, 3),
    ),
    calque("avant", voile("#C0607E", 0.34, 440), poussiere(46, 21, (a) => [a() * W, 200 + 320 * a(), 1.4], "#FFFFFF", 0.95)),
  ];
}
