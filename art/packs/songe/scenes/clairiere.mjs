// La clairière : nuit claire, vert et bleu. Un cercle de pierres levées dont les runes respirent, une lune énorme prise dans
// un cadran, des lucioles ; une chouette tient le compte.
import { MAT, alea, calque, ciel, CIELS, constellation, ellipse, fil, forme, halo, lineaire, lueur, nuage, nuee, place, poussiere, radial, relief, ruban, touche, trace } from "../style.mjs";
import { H, W, clairiere as flaque, colline, herbe, sapin, voile } from "./atelier.mjs";

const ROCHE = ["#2E3E8C", "#4F6CB4", "#86A6D4", "#CBE4EC", "#F4FFE0"];
const TRONC = ["#1C2A6A", "#2F4A88", "#4A76A0", "#8FC4BC", "#EAFFD0"];
const FEUILLES = ["#1F3F84", "#2A6A90", "#469C94", "#96DCA8", "#F0FFC8"];
const RUNE = "#8FFFE0";
const RUNES = ["M0 -10V10M-6 -4L0 -10L6 -4", "M-6 -8L6 8M6 -8L-6 8", "M-6 0A6 6 0 1 0 6 0A6 6 0 1 0 -6 0M0 -10V10", "M-5 10V-10L6 0L-5 4", "M0 -11Q8 1 0 9Q-8 1 0 -11"];

/** Menhir : pied au centre (0, 0), haut de h, large de l, avec sa rune allumée. */
const menhir = (h, l, g) => {
  const a = alea(g);
  return (
    forme(ellipse(-4, 1, l * 0.8, l * 0.14), "#16245C", 0.45, 4) +
    relief(trace([[-l * 0.5, 2, 1], [-l * 0.52, -h * 0.4], [-l * 0.42, -h * 0.84], [-l * 0.2, -h * a.entre(0.94, 1.04), 1], [l * 0.3, -h, 1], [l * 0.46, -h * 0.8], [l * 0.5, -h * 0.36], [l * 0.54, 2, 1]]), ROCHE, { rond: l * 0.2, contre: l * 0.07, dedans: forme(trace([[-l * 0.6, 4, 1], [-l * 0.6, -h, 1], [-l * 0.16, -h, 1], [-l * 0.06, -h * 0.5, 1], [-l * 0.2, 4, 1]]), ROCHE[1], 0.5, 1.4) + forme(ellipse(-l * 0.3, 0, l * 0.5, h * 0.12) + ellipse(l * 0.3, -h, l * 0.4, h * 0.07), "#6FC79A", 0.75, 2.4) }) +
    lueur(l * 0.1, -h * 0.55, l * 0.9, RUNE, 0.55) + place(l * 0.1, -h * 0.55, fil(RUNES[g % 5], RUNE, 5, 0.5, 2) + fil(RUNES[g % 5], "#F0FFF4", 2.4), 0, l / 36)
  );
};
/** Grand arbre du premier plan : tronc noueux et branche qui ferme le cadre. sx = -1 : miroir. */
const geant = (chouette) =>
  relief(trace([[-70, 40, 1], [-40, -10], [-30, -120], [-46, -260], [-60, -460, 1], [60, -460, 1], [44, -330], [80, -390], [150, -440, 1], [170, -424, 1], [100, -350], [48, -260], [40, -120], [52, -20], [96, 36, 1], [40, 26], [20, 44, 1], [-10, 26], [-34, 46, 1]]), TRONC, { rond: 20, contre: 5, dedans: fil("M-20 -20Q-6 -140 -24 -280T-20 -440M14 -10Q22 -120 6 -240T16 -420M34 -40Q24 -100 30 -180", TRONC[0], 4, 0.4) + forme(ellipse(2, -190, 15, 22), "#141E54", 0.85, 1.6) + (chouette ? forme(ellipse(2, -184, 11, 13), "#8A6AB0") + forme(ellipse(-3, -192, 5.6) + ellipse(8, -192, 5.6), "#FFE98A") + forme(ellipse(-3, -192, 2.4) + ellipse(8, -192, 2.4), "#141E54") + forme("M0 -186h5l-2.500 6Z", "#FFB43E") : "") });

export function clairiere() {
  const a = alea(12);
  const pin = sapin(["#2E5CA0", "#3F86AC", "#66B8B8", "#B4F0D0", "#FFFFFF"]);
  const pinProche = sapin(FEUILLES);
  return [
    calque(
      "fond",
      ciel({ ...CIELS.nuit, haut: "#24399C", milieu: "#3C74C8", bas: "#7FD4D0", sol: "#D0F6CC", halo: "#FFFFF0", halo2: "#D8FBE8", halo3: "#7FC8F0", aurore: ["#9FF6D4", "#7FB4FF"] }, { w: W, h: H, hx: 480, hy: 158, hr: 150, graine: 9 }),
      // la lune et ses mers
      lueur(480, 156, 170, "#F0FFE8", 0.9), forme(ellipse(480, 156, 82), radial(506, 126, 120, ["#FFFFFF", [0.5, "#F6FCE4"], [1, "#BFE0DC"]])), forme(ellipse(452, 136, 17, 13) + ellipse(492, 178, 23, 16) + ellipse(510, 126, 10, 8) + ellipse(446, 182, 10, 8), "#A9D0D4", 0.6, 3),
      halo(480, 156, 124, { dents: 36, o: 0.75, couleur: "#D8FFD8" }),
      constellation([[250, 92, 1], [300, 60, 1.3], [346, 88, 1], [330, 134, 0.9]], [[0, 1], [1, 2], [2, 3]], "#E8FFD8"), constellation([[640, 74, 1], [690, 104, 1.3], [736, 70, 1]], [[0, 1], [1, 2]], "#E8FFD8"),
    ),
    calque(
      "foret",
      Array.from({ length: 17 }, (_, i) => pin(20 + i * 57 + a.entre(-14, 14), 366, 0, a.entre(1, 1.7) * (0.62 + 0.62 * Math.abs(i - 8) / 8))).join(""),
      nuage(480, 356, 940, 46, { graine: 5, o: 0.7, s: 10, mat: ["#4F8FC0", "#86C8D0", "#C4F0DC", "#F0FFF0", "#FFFFFF"] }),
      [[186, 378, 1.7], [252, 380, 1.2], [742, 380, 1.3], [806, 378, 1.8]].map(([x, y, k]) => pinProche(x, y, 0, k)).join(""),
    ),
    calque(
      "pre",
      colline([[-30, 384], [140, 374], [320, 378], [480, 376], [640, 378], [820, 372], [990, 382]], ["#B4F0B4", [0.3, "#5FBE9E"]], [[1, "#2A5CA0"]]), flaque(480, 424, 350, "#EFFFD0", 0.85, 0.2),
      // l'anneau gravé dans l'herbe
      `<g fill="none" opacity=".8"><ellipse cx="480" cy="428" rx="250" ry="46" stroke="#D8FFD8" stroke-width="3"/><ellipse cx="480" cy="428" rx="222" ry="40" stroke="#D8FFD8" stroke-width="1.6" stroke-dasharray="3 12"/></g>`,
      herbe(130, 384, 500, 3, "#E4FFC0", 0.5) + herbe(90, 390, 520, 8, "#1F5A8C", 0.45),
    ),
    calque(
      "pierres",
      // le cercle : les plus lointaines d'abord
      [[398, 394, 84, 34, 2], [566, 394, 90, 35, 4], [332, 402, 96, 38, 6], [640, 402, 92, 38, 8]].map(([x, y, h, l, g]) => place(x, y, menhir(h, l, g))).join(""),
      // un trilithe derrière, dans l'axe
      place(452, 386, menhir(48, 18, 11)) + place(506, 386, menhir(48, 18, 15)) + relief(trace([[436, 340, 1], [440, 328, 1], [520, 326, 1], [526, 339, 1]]), ROCHE, { rond: 4, contre: 2 }),
      place(262, 418, menhir(122, 48, 5)) + place(704, 416, menhir(112, 46, 9)) + place(778, 440, menhir(74, 50, 12)),
      // champignons
      [[214, 436, 1], [232, 442, 0.7], [652, 432, 0.8], [838, 452, 1.1], [858, 458, 0.8]].map(([x, y, k]) => place(x, y, touche(trace([[-4, 0, 1], [-3, -12], [3, -12], [5, 0, 1]]), MAT.lin) + lueur(0, -14, 18, "#9FF6E8", 0.6) + touche(trace([[-13, -10, 1], [-8, -22], [2, -25], [11, -20], [14, -10, 1], [0, -8]]), ["#5A3A9C", "#8F5CC4", "#D48FE0", "#FFD0EE", "#FFFFFF"]) + forme(ellipse(-4, -17, 2) + ellipse(5, -18, 2.4), "#FFFFFF", 0.9), 0, k)).join(""),
    ),
    calque(
      "cadre",
      place(46, 470, geant(true)) + place(920, 476, geant(false), 0, [-1, 1]),
      [[[-10, 30, 86], [70, 24, 66], [140, 26, 52], [20, 104, 44], [90, 76, 40], [200, 4, 44], [256, 0, 30], [170, 60, 26]], [[970, 30, 86], [888, 24, 66], [816, 26, 52], [940, 104, 44], [868, 76, 40], [756, 4, 44], [702, 0, 30], [788, 60, 26]]].map((t) => nuee(t, FEUILLES, { s: 0.6 })).join(""),
      // des feuilles qui tombent
      [[250, 130, 20], [300, 214, 80], [700, 150, -30], [662, 236, 50], [180, 190, 120], [790, 210, 10]].map(([x, y, g]) => place(x, y, touche(trace([[0, -8, 1], [6, 0], [0, 9, 1], [-5, 0]]), FEUILLES), g)).join(""),
    ),
    calque(
      "avant",
      voile("#1F3F94", 0.55, 430), poussiere(70, 21, (h) => [h() * W, 180 + 330 * h(), 1.6], "#EEFF9A", 1),
      [[300, 300], [390, 250], [600, 290], [680, 340], [220, 400], [560, 470], [820, 380], [440, 340]].map(([x, y]) => lueur(x, y, 15, "#F0FF9A", 0.9) + forme(ellipse(x, y, 2.6), "#FFFFFF")).join(""),
    ),
  ];
}
