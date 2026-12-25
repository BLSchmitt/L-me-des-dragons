// L'oasis : le soleil se couche corail et framboise dans une eau turquoise. Des palmiers, une pompe à godets que le vent fait
// tourner, des tentes de voyageurs ; sous l'eau passe une longue ombre à nageoires.
import { MAT, alea, calque, ciel, CIELS, constellation, ellipse, fil, forme, gelule, halo, lineaire, lueur, nuage, pierre, place, poussiere, relief, rouage, rouet, ruban, touche, trace } from "../style.mjs";
import { H, W, clairiere, colline, herbe, palmier, voile } from "./atelier.mjs";

const PALME = ["#2E3E7C", "#2F7F86", "#5CBF8C", "#CDEB94", "#FFE2A8"];

export function oasis() {
  const a = alea(8);
  const reflets = (n, x1, x2, y1, y2, c, o) => fil(Array.from({ length: n }, () => { const [x, y] = [a.entre(x1, x2), a.entre(y1, y2)]; const l = a.entre(10, 34) * (y / 380); return `M${Math.round(x - l)} ${Math.round(y)}q${Math.round(l)} ${Math.round(a.entre(-3, 3))} ${Math.round(l * 2)} 0`; }).join(""), c, 2.4, o);
  return [
    calque(
      "fond",
      ciel({ ...CIELS.etincelle, haut: "#6A4AC4", milieu: "#E0709C", bas: "#FFB48A", sol: "#FFE2A0", halo: "#FFFCE0", halo2: "#FFE08A", halo3: "#FF9E7A", aurore: ["#FFC8A0", "#FF9EC4"] }, { w: W, h: H, hx: 540, hy: 262, hr: 150, graine: 11 }),
      halo(540, 262, 130, { dents: 36, o: 0.6 }), constellation([[190, 60, 1.2], [240, 96, 1], [300, 78, 1.3], [352, 112, 1], [330, 160, 0.9]], [[0, 1], [1, 2], [2, 3], [3, 4]], "#FFF0C0"),
      nuage(780, 150, 340, 40, { graine: 3, o: 0.75, s: 4, mat: ["#A84A9C", "#E0709C", "#FFB0A0", "#FFE4C0", "#FFFFFF"] }) + nuage(220, 210, 300, 32, { graine: 9, o: 0.7, s: 4, mat: ["#A84A9C", "#E0709C", "#FFB0A0", "#FFE4C0", "#FFFFFF"] }) + nuage(520, 134, 200, 20, { graine: 12, o: 0.6, s: 4, mat: ["#A84A9C", "#E0709C", "#FFB0A0", "#FFE4C0", "#FFFFFF"] }),
    ),
    calque(
      "lointain",
      colline([[-30, 316], [90, 292], [220, 318], [360, 306], [470, 322], [640, 318], [760, 292], [880, 312], [990, 294]], ["#F2A09C", [0.2, "#C8709C"]], [[1, "#8A4A9C"]], 0.9, 1),
      // coupole et minaret au loin
      forme(trace([[694, 306, 1], [694, 276, 1], [704, 262], [722, 246], [726, 234, 1], [730, 246], [748, 262], [758, 276, 1], [758, 306, 1]]) + trace([[772, 306, 1], [774, 236, 1], [780, 222, 1], [786, 236, 1], [788, 306, 1]]) + trace([[664, 306, 1], [666, 258, 1], [671, 246, 1], [676, 258, 1], [678, 306, 1]]), lineaire(780, 230, 680, 306, ["#FFD0A0", [0.4, "#D8809C"], [1, "#9A5AA8"]])), forme([[720, 288], [738, 288], [780, 256], [671, 274]].map(([x, y]) => ellipse(x, y, 2.6, 4)).join(""), "#FFF0A8"),
      colline([[-30, 334], [140, 326], [300, 336], [480, 330], [640, 336], [800, 326], [990, 338]], ["#FFCB9A", [0.2, "#E0809A"]], [[1, "#9A4A94"]]),
    ),
    calque(
      "eau",
      forme(trace([[-30, 344, 1], [160, 338], [480, 336], [800, 338], [990, 344, 1], [990, 412, 1], [820, 416], [640, 402], [480, 398], [320, 402], [140, 416], [-30, 412, 1]]), lineaire(500, 336, 470, 416, ["#FFD8A0", [0.2, "#7FE4D4"], [0.6, "#36B4C8"], [1, "#2E86BC"]])),
      forme(trace([[500, 337, 1], [580, 337, 1], [600, 372], [570, 402], [506, 402], [482, 372]]), lineaire(540, 337, 540, 402, [[0, "#FFFBD8", 0.95], [1, "#FFD98A", 0.2]]), 0.85, 6),
      // l'ombre d'un dragon d'eau
      forme(ruban([[214, 378], [262, 370], [306, 382], [352, 374], [396, 384]], [4, 13, 15, 10, 1]) + trace([[270, 372, 1], [290, 352, 1], [300, 376, 1]]) + trace([[330, 376, 1], [344, 360, 1], [352, 374, 1]]), "#1F5A9C", 0.5, 2),
      reflets(38, 40, 920, 346, 402, "#F0FFF4", 0.75), reflets(16, 440, 640, 344, 398, "#FFF6C0", 0.9),
      // nénuphars
      [[640, 384, 1], [672, 392, 0.8], [250, 398, 0.9]].map(([x, y, k]) => place(x, y, touche("M0 0L20 -5A22 7 0 1 0 21 1Z", PALME) + touche(trace([[-6, -2, 1], [-10, -11, 1], [-2, -7, 1], [2, -15, 1], [6, -7, 1], [14, -10, 1], [9, -2, 1]]), ["#A83A7C", "#E0608C", "#FFA0B0", "#FFE0DC", "#FFFFFF"]), 0, k)).join(""),
    ),
    calque(
      "rive",
      forme(trace([[-30, 420, 1], [140, 422], [320, 408], [480, 404], [640, 408], [820, 422], [990, 418, 1], [990, 408, 1], [820, 412], [640, 400], [480, 396], [320, 400], [140, 412], [-30, 408, 1]]), "#F4FFF4", 0.8, 2),
      colline([[-30, 414], [140, 416], [320, 403], [480, 399], [640, 403], [820, 416], [990, 412]], ["#FFEDB4", [0.25, "#FFC48E"]], [[1, "#C0609A"]]), clairiere(490, 440, 320, "#FFFBD8", 0.85), herbe(46, 416, 500, 3, "#A8487E", 0.3),
    ),
    calque(
      "camp",
      // la noria, à gauche
      forme(ellipse(180, 432, 150, 13) + ellipse(836, 430, 160, 13), "#7A3A8C", 0.35, 7),
      relief(trace([[136, 430, 1], [148, 330, 1], [214, 330, 1], [226, 430, 1]]), MAT.pierre, { rond: 11, contre: 3.4, dedans: fil("M140 396H224M143 364H220M172 330V364M196 364V396M166 396V430", MAT.pierre[1], 3, 0.55) }), rouage(180, 306, 78, 16, { trou: 0.8, rayons: 8, moyeu: 0.14 }), rouet(180, 306, 22, 10, { mat: MAT.cuivre }),
      Array.from({ length: 8 }, (_, i) => { const t = (i * Math.PI) / 4 + 0.2; return place(180 + 80 * Math.cos(t), 306 + 80 * Math.sin(t), touche(trace([[-9, -7, 1], [9, -7, 1], [7, 8], [-7, 8]]), MAT.cuivre) + forme(ellipse(0, -7, 8, 2), "#9FF0F0")); }).join(""), forme(ruban([[258, 318], [264, 350], [260, 396]], [4, 7, 9]), "#D8FFFA", 0.85, 1.2) + forme(ellipse(260, 400, 24, 6), "#FFFFFF", 0.85, 3),
      place(74, 428, palmier(250, 0.12, PALME, 3)) + place(128, 436, palmier(170, -0.3, PALME, 5)) + place(884, 430, palmier(262, -0.18, PALME, 7)) + place(934, 438, palmier(190, 0.06, PALME, 9)),
      // tente de voyageurs, tapis, lanterne
      place(790, 430, relief(trace([[-74, 0, 1], [-52, -40], [-8, -78, 1], [6, -78, 1], [48, -44], [76, 0, 1]]), MAT.violet, { rond: 9, contre: 3.4, dedans: forme(ruban([[-6, -78], [-34, -40], [-50, 4]], [4, 9, 12]) + ruban([[4, -78], [26, -40], [44, 4]], [4, 9, 12]), "#FFD98A", 0.9) }) + forme(trace([[-18, 0, 1], [-8, -34], [0, -46, 1], [12, -32], [22, 0, 1]]), lineaire(0, -46, 0, 0, ["#5A2468", [1, "#FFC25E"]])) + lueur(2, -8, 40, "#FFC25E", 0.6) + touche(ellipse(-1, -82, 5), MAT.laiton)),
      place(700, 428, lueur(0, -14, 44, "#FFD070", 0.9) + touche(trace([[-9, 0, 1], [-11, -16], [0, -28, 1], [11, -16], [9, 0, 1]]), MAT.laiton) + forme(ellipse(0, -12, 5, 7), "#FFFBE0")),
      pierre([[290, 412], [326, 408], [334, 430], [284, 432]], { graine: 4, mousse: 0.4 }) + pierre([[640, 416], [664, 414], [668, 430], [636, 431]], { graine: 7 }),
      fil("M352 418q-6 -34 -14 -46M356 418q0 -36 4 -56M360 418q8 -28 16 -40", PALME[1], 3.4) + touche(gelule(338, 374, 335, 356, 8) + gelule(360, 364, 361, 346, 8), MAT.cuir),
    ),
    calque("avant", voile("#7A3A9C", 0.5, 430), poussiere(56, 21, (h) => [h() * W, 180 + 330 * h(), 1.5], "#FFF0B0", 1)),
  ];
}
