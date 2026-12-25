// La ville : la place du bourg au crépuscule. La grande horloge allume son cadran, les cheminées fument, les guirlandes se
// balancent ; un petit dragon s'est enroulé autour de la flèche et un chat compte les étoiles.
import { MAT, alea, calque, ciel, CIELS, constellation, ellipse, fil, forme, halo, lineaire, lueur, nuage, pave, place, poussiere, radial, relief, rouet, ruban, touche, trace, vapeur } from "../style.mjs";
import { H, W, clairiere, colline, dalles, loin, voile } from "./atelier.mjs";

const TUILE = ["#46247A", "#80407E", "#BE6488", "#F2A08E", "#FFE2B0"];
const ARDOISE = ["#2C2A7C", "#4A4A9C", "#7678C4", "#B4B8EC", "#FFE2B8"];
const CREPI = ["#5C3F92", "#9A6C9C", "#DDA494", "#FFD8AC", "#FFF4D0"];
const LILAS = ["#463C94", "#7A6AB8", "#B0A0DC", "#E0D0F0", "#FFF0D0"];
const LUMIERE = "#FFD98A";

/** Fenêtre allumée. */
const fenetre = (x, y, l, h, vitre = true) => lueur(x + l / 2, y + h / 2, h * 1.1, "#FFC25E", 0.5) + forme(pave(x - 2.4, y - 2.4, l + 4.8, h + 4.8, 2), MAT.bois[0]) + forme(pave(x, y, l, h, 1), "#FFE79A") + forme(pave(x, y + h * 0.5, l, h * 0.5, 1), "#FFB45E", 0.7) + (vitre ? fil(`M${x + l / 2} ${y}v${h}M${x} ${y + h * 0.44}h${l}`, MAT.bois[0], 1.8) : "");
/**
 * Maison de ville : coin bas gauche (x, y), large l, haute h, toit haut de t. fen : [[dx, dy, l, h], …].
 * pignon : le toit est une pointe de face ; sinon c'est un long pan.
 */
function maison(x, y, l, h, t, { mur = CREPI, tuile = TUILE, fen = [], pignon = true, bois = true, cheminee = 0 } = {}) {
  const c = cheminee ? x + l * cheminee : 0;
  const toit = pignon ? [[x - 8, y - h + 6, 1], [x + l * 0.5, y - h - t, 1], [x + l + 8, y - h + 6, 1], [x + l + 2, y - h + 13, 1], [x + l * 0.5, y - h - t + 16, 1], [x - 2, y - h + 13, 1]] : [[x - 9, y - h + 8, 1], [x + 14, y - h - t, 1], [x + l - 14, y - h - t, 1], [x + l + 9, y - h + 8, 1]];
  return (
    (c ? touche(pave(c, y - h - t * 0.9, 17, t, 1), MAT.pierre) + touche(pave(c - 3, y - h - t * 0.9 - 6, 23, 8, 2), MAT.cuivre) : "") +
    relief(pignon ? trace([[x, y, 1], [x, y - h, 1], [x + l / 2, y - h - t + 6, 1], [x + l, y - h, 1], [x + l, y, 1]]) : pave(x, y - h, l, h), mur, {
      rond: 9, contre: 3, dedans: bois ? fil(`M${x} ${y - h}H${x + l}M${x} ${y - h * 0.5}H${x + l}M${x + l * 0.5} ${y - h}V${pignon ? y - h - t : y - h}M${x + 4} ${y - h}V${y}M${x + l - 4} ${y - h}V${y}M${x + l * 0.24} ${y - h * 0.5}L${x + 4} ${y - h}M${x + l * 0.76} ${y - h * 0.5}L${x + l - 4} ${y - h}`, MAT.bois[1], 4.4, 0.7) : "",
    }) +
    relief(trace(toit), tuile, { rond: 6, contre: 3, dedans: pignon ? "" : fil([0.28, 0.52, 0.76].map((k) => { const n = Math.round(l / 16); return `M${x - 6} ${Math.round(y - h - t + t * k)}` + "q4 5 8 0".repeat(Math.max(1, n * 2)); }).join(""), tuile[0], 2.2, 0.4) }) +
    fen.map(([dx, dy, a, b]) => fenetre(x + dx, y - dy, a, b)).join("")
  );
}

export function ville() {
  const a = alea(3);
  const horloge = (x, y, r) =>
    lueur(x, y, r * 2.6, "#FFE9A8", 0.85) + relief(ellipse(x, y, r * 1.2), MAT.laiton, { rond: r * 0.18, contre: 3 }) + forme(ellipse(x, y, r), radial(x, y, r, ["#FFFFFF", [0.6, "#FFF6D0"], [1, "#FFD98A"]])) +
    fil(Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; const p = (q) => `${(x + r * q * Math.cos(t)).toFixed(1)} ${(y + r * q * Math.sin(t)).toFixed(1)}`; return `M${p(i % 3 ? 0.8 : 0.7)}L${p(0.91)}`; }).join(""), "#7A4468", 3) + forme(ruban([[x - r * 0.1, y + r * 0.1], [x + r * 0.3, y - r * 0.34], [x + r * 0.5, y - r * 0.54]], [6, 6, 1]) + ruban([[x + r * 0.1, y + r * 0.08], [x - r * 0.42, y - r * 0.3], [x - r * 0.72, y - r * 0.5]], [5, 4.4, 1]), "#46247A") + touche(ellipse(x, y, r * 0.1), MAT.laiton);
  // guirlande : fil et lampions
  const guirlande = (x1, y1, x2, y2, creux, n) => {
    const p = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + creux * 4 * t * (1 - t)];
    return fil(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + creux * 2} ${x2} ${y2}`, "#46247A", 2, 0.8) + Array.from({ length: n }, (_, i) => { const [x, y] = p((i + 0.7) / (n + 0.4)); const c = ["#FFD25E", "#FF9A8E", "#9FF0E0", "#D8B4FF"][i % 4]; return lueur(x, y + 9, 17, c, 0.75) + forme(ellipse(x, y + 9, 5.4, 6.6), c) + forme(ellipse(x + 1.4, y + 7, 2, 2.6), "#FFFFFF", 0.9); }).join("");
  };
  return [
    calque(
      "fond",
      ciel({ ...CIELS.soleil, haut: "#3F3FB4", milieu: "#8E66D4", bas: "#FF9CB8", sol: "#FFD49A", halo: "#FFF4DC", halo2: "#FFD0B0", halo3: "#F49AC4", aurore: ["#FFC0D8", "#B49AFF"] }, { w: W, h: H, hx: 480, hy: 300, hr: 170, graine: 7 }),
      halo(480, 176, 156, { dents: 44, o: 0.5 }),
      constellation([[150, 60, 1.2], [204, 42, 1], [252, 72, 1.3], [306, 54, 1]], [[0, 1], [1, 2], [2, 3]], "#FFF0C0"), constellation([[680, 50, 1], [730, 84, 1.3], [792, 62, 1], [846, 94, 1.1]], [[0, 1], [1, 2], [2, 3]], "#FFF0C0"),
      nuage(180, 190, 330, 40, { graine: 3, o: 0.6, s: 4, mat: ["#7A5AC4", "#C080D0", "#FFB4C4", "#FFE0D0", "#FFFFFF"] }) + nuage(790, 176, 330, 40, { graine: 9, o: 0.6, s: 4, mat: ["#7A5AC4", "#C080D0", "#FFB4C4", "#FFE0D0", "#FFFFFF"] }),
    ),
    calque(
      "lointain",
      // toits au loin, en silhouette rose
      forme(trace([[-20, 400, 1], ...Array.from({ length: 24 }, (_, i) => { const x = i * 42 - 10; const y = a.entre(262, 316); return [[x, y + 26, 1], [x + 19, y, 1], [x + 38, y + 26, 1]]; }).flat(), [990, 400, 1]]), lineaire(520, 250, 460, 400, ["#F0A0C4", [0.5, "#B878CC"], [1, "#F6B0B8"]]), 0.9),
      forme(trace([[238, 300, 1], [240, 210, 1], [252, 168, 1], [264, 210, 1], [266, 300, 1]]) + trace([[690, 300, 1], [692, 226, 1], [706, 186, 1], [720, 226, 1], [722, 300, 1]]), "#B878CC", 0.9), forme(Array.from({ length: 30 }, () => pave(a.entre(0, 950), a.entre(296, 340), 4, 5.5)).join(""), "#FFF0A8", 0.95), nuage(480, 356, 900, 34, { graine: 6, o: 0.5, s: 9, mat: ["#B070C8", "#E090C0", "#FFC0C0", "#FFE4D0", "#FFFFFF"] }),
    ),
    calque(
      "tour",
      place(0, 14,
        [// la tour de l'horloge
        relief(trace([[412, 400, 1], [420, 214, 1], [540, 214, 1], [548, 400, 1]]), LILAS, { rond: 18, contre: 5, dedans: fil("M414 268H546M414 330H548M440 268V330M480 330V400M520 268V330", LILAS[1], 3, 0.4) }),
        relief(trace([[400, 220, 1], [404, 204, 1], [556, 204, 1], [560, 220, 1]]), MAT.pierre, { rond: 5, contre: 3 }), relief(trace([[418, 206, 1], [424, 92, 1], [536, 92, 1], [542, 206, 1]]), LILAS, { rond: 17, contre: 5 }), relief(trace([[404, 96, 1], [440, 62, 1], [480, -4, 1], [520, 62, 1], [556, 96, 1], [550, 104, 1], [410, 104, 1]]), ARDOISE, { rond: 12, contre: 5, dedans: fil("M420 84Q430 90 440 84T460 84T480 84T500 84T520 84T540 84M446 62Q454 68 462 62T478 62T494 62T510 62", ARDOISE[0], 2.4, 0.45) }),
        horloge(480, 154, 41), rouet(424, 214, 14, 9) + rouet(537, 214, 14, 9),
        fenetre(470, 236, 20, 30) + fenetre(436, 286, 18, 26) + fenetre(506, 286, 18, 26) + touche(trace([[458, 400, 1], [458, 362], [480, 342], [502, 362], [502, 400, 1]]), MAT.bois) + touche(ellipse(494, 376, 3), MAT.laiton),
        // le petit dragon enroulé autour du toit
        relief(ruban([[432, 100], [474, 90], [526, 78], [546, 88], [520, 66], [478, 62], [452, 52], [468, 38], [496, 34], [506, 22]], [3, 9, 12, 13, 14, 14, 13, 12, 11, 9]), ["#1E4A8C", "#2F8AA8", "#5FD0B8", "#C4F8D0", "#FFF6D0"], { rond: 4, contre: 2 }) + touche(trace([[498, 24, 1], [508, 8], [522, 4], [540, 12, 1], [536, 20], [520, 26], [508, 30]]) + trace([[508, 10, 1], [502, -4, 1], [516, 5, 1]]) + trace([[474, 62, 1], [462, 30, 1], [440, 18, 1], [444, 38, 1], [430, 40, 1], [446, 56, 1]]), ["#1E4A8C", "#2F8AA8", "#5FD0B8", "#C4F8D0", "#FFF6D0"]) + forme(ellipse(521, 12, 2.2), "#1E1648")
        ].join("")),
    ),
    calque(
      "maisons",
      maison(296, 404, 98, 92, 70, { mur: loin(CREPI, "#E8A0C8", 0.18), fen: [[20, 74, 18, 24], [60, 74, 18, 24], [40, 118, 18, 22]], cheminee: 0.72 }), maison(568, 404, 104, 84, 66, { mur: loin(LILAS, "#E8A0C8", 0.18), tuile: ARDOISE, fen: [[18, 68, 20, 26], [64, 68, 20, 26], [43, 110, 18, 22]], cheminee: 0.14 }),
      maison(160, 412, 146, 138, 58, { mur: LILAS, tuile: ARDOISE, pignon: false, fen: [[22, 120, 24, 32], [62, 120, 24, 32], [102, 120, 24, 32], [22, 54, 30, 34]], cheminee: 0.2 }), maison(664, 412, 156, 130, 62, { pignon: false, fen: [[22, 112, 24, 32], [66, 112, 24, 32], [110, 112, 24, 32], [104, 54, 32, 34]], cheminee: 0.74 }),
      maison(-40, 424, 208, 190, 124, { fen: [[52, 168, 32, 42], [122, 168, 32, 42], [88, 246, 30, 38]], cheminee: 0.78 }), maison(806, 424, 200, 176, 130, { mur: LILAS, tuile: ARDOISE, fen: [[40, 154, 32, 42], [104, 154, 32, 42], [84, 232, 30, 38], [84, 66, 40, 40]], cheminee: 0.12 }),
      // portes, enseignes
      touche(trace([[224, 412, 1], [224, 368], [242, 352], [260, 368], [260, 412, 1]]) + trace([[704, 412, 1], [704, 368], [722, 352], [740, 368], [740, 412, 1]]) + trace([[32, 424, 1], [32, 366], [56, 346], [80, 366], [80, 424, 1]]), MAT.bois), fil("M160 330h-34M126 330v8", MAT.bois[0], 4) + rouet(126, 356, 19, 11), fil("M806 326h34M838 326v8", MAT.bois[0], 4) + touche(pave(822, 334, 34, 26, 4), MAT.bois) + touche(trace([[830, 340, 1], [848, 340, 1], [845, 354], [833, 354]]), MAT.laiton),
      vapeur(136, 128, 90, { graine: 3, o: 0.7, couleur: "#FFE4EC" }) + vapeur(200, 214, 60, { graine: 5, o: 0.6, couleur: "#FFE4EC" }) + vapeur(788, 214, 70, { graine: 6, o: 0.65, couleur: "#FFE4EC" }) + vapeur(838, 130, 90, { graine: 8, o: 0.7, couleur: "#FFE4EC" }),
      // le chat sur le faîte
      place(262, 217, forme(trace([[-11, 0, 1], [-12, -16], [-6, -26], [-8, -38, 1], [-1, -34], [6, -39, 1], [8, -27], [7, -18], [13, -8], [12, 0, 1]]) + ruban([[10, -2], [24, -4], [28, -18], [22, -26]], [5, 5, 4, 2]), "#33206A") + forme(ellipse(-3, -29, 1.7) + ellipse(4, -29, 1.7), "#FFE98A")),
    ),
    calque(
      "place",
      colline([[-30, 416], [140, 410], [320, 402], [480, 400], [640, 402], [820, 410], [990, 416]], ["#FFC8B0", [0.2, "#D88AB4"], [0.6, "#9464B8"]], [[1, "#5A3C9C"]]), clairiere(480, 436, 330, "#FFF0C8", 0.85), dalles(480, 412, 6, ["#FFF0DC", [0.5, "#F0B8D0"], [1, "#A880D0"]], 0.4, { large: 44, graine: 5, trous: 7 }),
      // réverbères
      [[250, 432, 1], [716, 432, 1]].map(([x, y, k]) => place(x, y, forme(ellipse(0, 0, 26, 5), "#33206A", 0.35, 3) + touche(trace([[-9, 2, 1], [-5, -10], [-3, -118, 1], [3, -118, 1], [5, -10], [9, 2, 1]]), MAT.cuivre) + lueur(0, -134, 62, LUMIERE, 0.95) + forme(trace([[-9, -120, 1], [-13, -144, 1], [13, -144, 1], [9, -120, 1]]), "#FFF6C8") + touche(trace([[-16, -143, 1], [0, -160, 1], [16, -143, 1]]) + pave(-11, -121, 22, 5, 1), MAT.cuivre), 0, k)).join(""),
      // caisses de livres et fontaine à gauche
      place(330, 418, relief(pave(-20, -26, 40, 28, 2), MAT.bois, { rond: 5, contre: 2.4, dedans: fil("M-20 -16H20M-20 -6H20", MAT.bois[0], 2, 0.5) }) + touche(pave(-14, -36, 26, 6, 1), MAT.rouge) + touche(pave(-11, -42, 24, 6, 1), MAT.bleuPluie)), place(632, 420, touche(trace([[-15, 0, 1], [-19, -18], [-14, -34, 1], [14, -34, 1], [19, -18], [15, 0, 1]]), MAT.bois) + touche(ruban([[-18, -25], [0, -22], [18, -25]], [4, 5, 4]) + ruban([[-18, -9], [0, -6], [18, -9]], [4, 5, 4]), MAT.laiton)),
      guirlande(150, 238, 418, 226, 34, 8), guirlande(544, 226, 812, 244, 34, 8),
    ),
    calque("avant", voile("#3F2A8C", 0.55, 425), poussiere(56, 21, (h) => [h() * W, 180 + 330 * h(), 1.5], "#FFE9A8", 1)),
  ];
}
