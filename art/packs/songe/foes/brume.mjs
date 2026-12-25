// La piste perdue : une brume qui s'est fait un manteau, un sourire et une main pour montrer le mauvais chemin. Le poteau
// indicateur a renoncé, les empreintes aussi : elles tournent en rond, puis montent au ciel.
import { MAT, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, melange, motif, pave, place, poussiere, radial, relief, rouet, ruban, touche, trace, vaporeux } from "../style.mjs";
import { membre, sol } from "./atelier.mjs";

const VOILE = ["#6E7CC8", "#9FB0E6", "#CFDCF8", "#F2F7FF", "#FFFFFF"];
const FONCE = ["#4A56AC", "#7485D0", "#A6B8EC", "#DCE6FC", "#FFF6E0"];
const NUIT = "#2E3488";

/** Volute : une spirale de brume, du bout effilé vers l'enroulement. */
const volute = (x, y, r, tours, w, mat = VOILE, sens = 1, depart = 0) => {
  const pts = Array.from({ length: Math.round(tours * 7) + 1 }, (_, i) => {
    const a = depart + sens * (i / 7) * Math.PI * 2;
    const k = r * (1 - i / (tours * 7 + 2.4));
    return [x + Math.cos(a) * k, y + Math.sin(a) * k];
  });
  return touche(ruban(pts, pts.map((_, i) => w * (0.35 + 0.65 * Math.sin((Math.PI * (i + 1.2)) / (pts.length + 1))))), mat);
};
/** Pan de brume : une forme aux bords effilochés. */
const flou1 = (svg, f = 12) => `<g ${vaporeux(f, 0.022, 0.6, 4)}>${svg}</g>`;

export function brume() {
  // une empreinte de pas : semelle et talon
  const pas = motif(forme(trace([[-6, -15], [4, -17], [9, -6], [6, 5], [-4, 6], [-9, -4]]) + ellipse(0, 14, 5.6, 6), "#FFE08A") + forme(ellipse(0, 0, 12, 20), "#FFC24E", 0.35, 5));
  const trajet = [[396, 590, -84, 1.2], [336, 572, -96, 1.2], [276, 590, -84, 1.15], [216, 570, -98, 1.15], [158, 588, -82, 1.1], [100, 566, -92, 1.05], [52, 562, -58, 0.96], [28, 516, -8, 0.86], [48, 472, 38, 0.76], [92, 462, 84, 0.66], [116, 490, 150, 0.56]];
  const corps = trace([[150, 566], [176, 470], [214, 380], [226, 300], [214, 222], [244, 140], [322, 92], [408, 104], [462, 164], [470, 246], [448, 316], [470, 390], [520, 460], [560, 520], [604, 556], [560, 592], [440, 584], [330, 600], [220, 588]]);
  return ensemble([
    ["aura", lueur(330, 320, 320, "#DCE8FF", 0.75, 0.96), sol(330, 270, { o: 0.25 })],
    [
      "cape",
      flou1(forme(trace([[60, 560], [130, 470], [196, 330], [180, 210], [250, 90], [360, 52], [470, 100], [520, 210], [500, 320], [560, 420], [628, 540], [560, 604], [300, 612], [100, 604]]), lineaire(520, 80, 160, 600, ["#FFFFFF", [0.5, "#C4D4F8"], [1, "#8E9FE0"]]), 0.55, 8), 26),
      volute(520, 118, 62, 1.7, 30, VOILE, 1, 2.5), volute(126, 268, 50, 1.6, 24, VOILE, -1, 0.6),
    ],
    [
      "accessoire",
      // le poteau qui a renoncé
      place(514, 604, relief(trace([[-11, 4, 1], [-8, -120], [-13, -250, 1], [9, -256, 1], [11, -120], [12, 4, 1]]), MAT.bois, { rond: 5, contre: 3 }) +
        [[-236, -10, -1, 1, 0], [-186, 7, 1, 0.92, 0], [-138, -7, -1, 0.84, 1]].map(([y, a, sx, k, plein]) => place(0, y, relief(trace([[-56, -18, 1], [44, -20, 1], [72, 0, 1], [44, 20, 1], [-56, 17, 1], [-50, 0, 1]]), MAT.bois, { rond: 5, contre: 3 }) + (plein ? forme(ellipse(-22, -3, 4, 6) + ellipse(6, -3, 4, 6), MAT.bois[0], 0.8) + fil("M-22 10Q-8 4 8 10", MAT.bois[0], 3, 0.8) : fil("M-38 0H34M20 -9L34 0L20 9", MAT.bois[0], 4, 0.55)) + forme(ellipse(-46, 0, 3) + ellipse(40, -10, 2.6), MAT.laiton[3]), a, [sx * k, k])).join(""), 5),
      flou1(forme(ellipse(520, 580, 90, 30), "#EAF2FF", 0.8, 8), 14),
    ],
    [
      "corps",
      `<g opacity=".93">${relief(corps, VOILE, {
        rond: 40, contre: 9, reflet: 0.6,
        dedans:
          // des silhouettes prises dans la brume : sapins, une tour
          forme(trace([[250, 560, 1], [280, 470, 1], [268, 470, 1], [292, 410, 1], [316, 470, 1], [304, 470, 1], [334, 560, 1]]) + trace([[330, 570, 1], [354, 500, 1], [344, 500, 1], [364, 450, 1], [384, 500, 1], [374, 500, 1], [398, 570, 1]]) + trace([[420, 570, 1], [420, 470, 1], [414, 470, 1], [436, 436, 1], [458, 470, 1], [452, 470, 1], [452, 570, 1]]), FONCE[1], 0.5, 3) +
          forme(ellipse(436, 482, 4, 6), "#FFE9A8", 1) +
          forme(ruban([[232, 330], [300, 372], [400, 366], [462, 330]], [4, 26, 26, 4]), FONCE[1], 0.35, 10) + forme(ruban([[200, 470], [320, 420], [470, 440], [560, 520]], [3, 18, 16, 3]), "#FFFFFF", 0.7, 7) + forme(ruban([[180, 540], [320, 512], [520, 560]], [3, 16, 3]), "#FFFFFF", 0.7, 7),
      })}</g>`,
      // manteau : volutes du col et du bas
      volute(438, 574, 46, 1.6, 20, VOILE, 1, 3.6), volute(470, 330, 40, 1.5, 18, VOILE, 1, 2.6),
    ],
    [
      "tete",
      // capuche de brume et visage malin
      forme(trace([[238, 262], [232, 196], [262, 148], [322, 128], [382, 146], [412, 196], [404, 262], [368, 306], [318, 318], [268, 302]]), radial(316, 216, 100, [["0", NUIT], [0.62, "#3F48A4"], [1, FONCE[1]]].map(([o, c]) => [Number(o), c])), 0.92, 5),
      relief(trace([[222, 250], [216, 180], [254, 118], [326, 96], [398, 116], [436, 178], [432, 262], [402, 316], [412, 250, 1], [400, 184], [364, 148], [316, 142], [268, 158], [244, 200], [246, 262], [262, 312], [234, 290]]), VOILE, { rond: 14, contre: 5 }),
      // la houppe qui s'échappe
      volute(420, 104, 44, 1.5, 24, VOILE, 1, 2.2),
      lueur(282, 220, 46, "#8FF6E8", 0.7) + lueur(356, 216, 54, "#8FF6E8", 0.7),
      // yeux en amande, l'un plus fermé : il se moque
      [[282, 222, 25, 0.72, 10], [354, 216, 30, 0.95, -10]].map(([x, y, r, k, a]) => place(x, y, forme(trace([[-r, 2, 1], [-r * 0.3, -r * 0.72 * k], [r * 0.5, -r * 0.6 * k], [r, 0, 1], [r * 0.3, r * 0.5], [-r * 0.5, r * 0.46]]), radial(-2, 0, r, ["#FFFFFF", [0.45, "#C8FFF2"], [1, "#4FD6D8"]])) + forme(ellipse(-r * 0.34, 0, r * 0.2, r * 0.36), NUIT) + forme(ellipse(-r * 0.24, -r * 0.16, r * 0.08), "#FFFFFF"), a)).join(""),
      forme(ruban([[252, 194], [278, 188], [304, 202]], [2, 7, 2]) + ruban([[328, 192], [358, 176], [392, 182]], [2, 8, 2]), "#CFE2FF", 0.9, 1),
      forme(trace([[264, 268, 1], [300, 282], [346, 274], [376, 248, 1], [366, 284], [326, 302], [286, 296]]), "#B8FFF0", 1, 0.8) + fil("M286 282V296M306 284V301M328 281V301M350 272V293", NUIT, 2.6, 0.7),
    ],
    [
      "arme",
      // le bras qui indique (à tort)
      relief(trace([[262, 372], [190, 352], [128, 330], [96, 318], [104, 346], [84, 352], [112, 380], [92, 392], [140, 412], [204, 430], [264, 432]]), VOILE, { rond: 13, contre: 5, dedans: forme(ruban([[110, 366], [180, 384], [260, 404]], [2, 14, 6]), FONCE[2], 0.6, 5) }),
      touche(gelule(98, 350, 28, 330, 17) + gelule(94, 362, 78, 384, 15) + gelule(108, 368, 94, 394, 14), VOILE) + relief(trace([[132, 344], [104, 338], [86, 350], [92, 372], [118, 384], [138, 374]]), VOILE, { rond: 6, contre: 3 }),
      // la boussole, qui n'en peut plus
      place(424, 416, fil("M0 -26Q30 -70 6 -100", MAT.laiton[2], 3) + relief(ellipse(0, 0, 34), MAT.laiton, { rond: 8, contre: 3 }) + forme(ellipse(0, 0, 25), radial(5, -5, 30, ["#FFFFFF", [1, "#C4D4F4"]])) + [0, 40, 80].map((a, i) => place(0, 0, forme("M0 -22L5 0L0 22L-5 0Z", i ? "#8FA6E8" : "#E2586A", [1, 0.45, 0.22][i]), a + 30)).join("") + forme(ellipse(0, 0, 3.6), MAT.laiton[0]) + fil("M-34 -22Q-44 0 -34 22M34 -22Q44 0 34 22", "#FFFFFF", 2.6, 0.8), 8),
      membre([[430, 330], [474, 372], [448, 400]], [40, 32, 22], VOILE, { rond: 8, contre: 3 }) + touche(gelule(446, 392, 430, 384, 13) + gelule(454, 402, 446, 420, 13), VOILE),
    ],
    ["eclat", trajet.map(([x, y, a, e]) => pas(x, y, a, e)).join(""), etoile(604, 300, 10, "#FFFFFF"), poussiere(34, 14, (h) => [40 + 560 * h(), 60 + 520 * h(), 1.6], "#FFF1C0", 0.95)],
  ]);
}
