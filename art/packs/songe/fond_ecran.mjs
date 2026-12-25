// Fond d'écran : crépuscule bleu, calme, peu contrasté (un texte clair se lit partout par-dessus).
import { alea, aurore, calque, cheminRouage, constellation, dragon, ellipse, etoile, f, fil, flou, lineaire, lueur, melange, poussiere, radial } from "./style.mjs";

const [W, H] = [720, 1440];

/** Banc de nuages : des boules fondues, un liseré de lumière en haut. */
function banc(y, amplitude, teinte, clair, graine, o) {
  const h = alea(graine);
  const crete = Array.from({ length: 10 }, (_, i) => [-60 + i * 95, y + Math.sin(i * 1.7 + graine) * amplitude + h.entre(-14, 14)]);
  const boules = crete.map(([x, v]) => ellipse(x, v, h.entre(66, 104), h.entre(38, 62))).join("");
  const masse = `${boules}M-80 ${f(y)}H${W + 80}V${H + 40}H-80Z`;
  return `<g opacity="${o}" ${flou(9)}><path d="${masse}" fill="${lineaire(W * 0.7, y - 90, W * 0.4, y + 330, [clair, [0.25, teinte], [1, melange(teinte, "#263573", 0.75)]])}"/></g>`;
}

export function fondEcran() {
  const roue = (x, y, r, dents, o, reste) => `<path fill-rule="evenodd" d="${cheminRouage(x, y, r, dents, reste)}" fill="${lineaire(x + r * 0.6, y - r * 0.8, x - r * 0.6, y + r * 0.8, [[0, "#FFE9B8", 0.95], [0.5, "#AFC4FF", 0.6], [1, "#8FA8F0", 0.12]])}" opacity="${o}"/>`;
  return [
    calque(
      "ciel",
      `<rect width="${W}" height="${H}" fill="${lineaire(200, 0, 470, H, ["#252D74", [0.3, "#2B4189"], [0.58, "#31568F"], [0.78, "#374F8A"], [1, "#28336E"]])}"/>`,
      `<rect width="${W}" height="${H}" fill="${radial(500, 470, 560, [[0, "#6FB4CC", 0.36], [0.5, "#5C8AC4", 0.18], [1, "#5C8AC4", 0]])}"/>`,
      `<rect width="${W}" height="${H}" fill="${radial(140, 1010, 480, [[0, "#B87CB4", 0.26], [1, "#B87CB4", 0]])}"/>`,
      aurore([[-30, 470], [120, 540], [270, 430], [430, 470], [590, 350], [760, 390]], 330, ["#5CC4C8", "#8C7FE0"], 0.24, 16),
      aurore([[-30, 760], [190, 820], [400, 700], [600, 750], [760, 660]], 240, ["#C886BC", "#5FA6D4"], 0.17, 20),
      poussiere(110, 21, (h) => [h() * W, h() ** 1.4 * 900], "#E9F0FF", 0.5),
      [[96, 180, 8], [620, 120, 10], [330, 90, 6], [660, 560, 7], [60, 600, 6]].map(([x, y, r]) => lueur(x, y, r * 2.6, "#FFE9B8", 0.4) + etoile(x, y, r, "#FFF4D8", 0.8)).join(""),
    ),
    calque("rouage", roue(500, 430, 330, 40, 0.13, { creux: 0.93, trou: 0.8, rayons: 6, moyeu: 0.16 }), fil(ellipse(500, 430, 366), "#FFE9B8", 1.6, 0.18) + fil(ellipse(500, 430, 236), "#CFE0FF", 1.2, 0.16), roue(118, 838, 120, 18, 0.12, { creux: 0.88, trou: 0.7, rayons: 5 })),
    calque("constellation", constellation([[70, 330, 0.8], [128, 268, 0.8], [204, 292, 1], [262, 226, 0.8], [330, 250, 0.7], [226, 372, 0.8]], [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], "#FFE3A6", 0.4)),
    calque("dragon", dragon(452, 400, 1, { couleur: "#C2DAF2", ombre: "#7DA0D6", o: 0.24, angle: -8 })),
    calque(
      "nuages",
      banc(1010, 34, "#4A66A8", "#8082BE", 2, 0.38),
      banc(1130, 30, "#3F5B99", "#6A7BB8", 5, 0.58),
      banc(1270, 26, "#354A8C", "#6379BC", 8, 0.8),
      poussiere(26, 9, (h) => [h() * W, 960 + h() * 360], "#FFE9C0", 0.35),
      `<rect width="${W}" height="${H}" fill="${lineaire(0, 0, 0, H, [[0, "#1F2867", 0.4], [0.16, "#1F2867", 0], [0.86, "#1F2867", 0], [1, "#1F2867", 0.45]])}"/>`,
    ),
  ];
}
