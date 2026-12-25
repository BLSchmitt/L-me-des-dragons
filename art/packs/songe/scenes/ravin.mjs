// Le ravin : un camp de tentes planté au bord d'un canyon rouge, en fin d'après-midi. Un pont de corde traverse la brume
// dorée ; dans la falaise d'en face, les anciens avaient logé une horloge.
import {
  MAT, alea, calque, ciel, CIELS, decoupe, dragon, ellipse, fil, flamme, forme, halo, lineaire, lueur, nuage, pierre, place, poussiere, relief, rouet, ruban, touche, trace, vapeur,
} from "../style.mjs";
import { H, W, clairiere, colline, herbe, loin, voile } from "./atelier.mjs";

const TERRE = ["#6A2F78", "#B4557A", "#EE9070", "#FFC898", "#FFF0C0"];
const FALAISE = loin(TERRE, "#E0B4DC", 0.26);
const PALE = loin(TERRE, "#EFC8E0", 0.6);

/** Falaise : des piliers de grès côte à côte, chacun avec sa face au soleil et son flanc mauve. piliers : [x1, x2, sommet]. */
const falaise = (piliers, bas, mat, g, soleil = 1) => {
  const a = alea(g);
  return piliers.map(([x1, x2, haut]) => {
    const l = x2 - x1;
    const bord = (x, s) => [0.25, 0.5, 0.75].map((t) => [x + s * a.entre(-3, 7), haut + (bas - haut) * t, 1]);
    const d = trace([[x1 + l * 0.08, haut + a.entre(2, 9), 1], [x1 + l * 0.4, haut + a.entre(-4, 3), 1], [x2 - l * 0.1, haut + a.entre(0, 6), 1], ...bord(x2, 1), [x2 + 5, bas, 1], [x1 - 5, bas, 1], ...bord(x1, -1).reverse()]);
    const arete = x1 + l * (soleil > 0 ? a.entre(0.34, 0.5) : a.entre(0.5, 0.66));
    const flanc = soleil > 0 ? [x1 - 12, arete] : [arete, x2 + 12];
    return touche(d, mat) + decoupe(d,
      forme(trace([[flanc[0], haut - 9, 1], [flanc[1], haut - 9, 1], [flanc[1] + 5, (haut + bas) / 2, 1], [flanc[1] - 3, bas, 1], [flanc[0], bas, 1]]), mat[1], 0.7, 1.6) +
        Array.from({ length: Math.round((bas - haut) / 34) }, (_, i) => { const y = haut + 18 + i * 34 + a.entre(-5, 5); return forme(ruban([[x1 - 8, y + 3], [x1 + l * 0.5, y - 3], [x2 + 8, y + 2]], [a.entre(4, 9), a.entre(3, 8), a.entre(4, 10)]), i % 2 ? mat[3] : mat[0], i % 2 ? 0.5 : 0.22, 0.9); }).join("") +
        forme(ruban([[x1, haut + 5], [(x1 + x2) / 2, haut + 1], [x2, haut + 5]], [8, 10, 8]), mat[4], 0.85, 1.4) + forme(ruban([[soleil > 0 ? x2 : x1, haut], [soleil > 0 ? x2 : x1, bas]], [7, 5]), mat[4], 0.75, 1.6));
  }).join("");
};
/** Cadran rond, aiguilles arrêtées. */
const cadran = (x, y, r) => relief(ellipse(x, y, r * 1.2), MAT.laiton, { rond: r * 0.2, contre: 2 }) + forme(ellipse(x, y, r), "#FFF8E0") + fil(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `M${(x + r * 0.76 * Math.cos(a)).toFixed(1)} ${(y + r * 0.76 * Math.sin(a)).toFixed(1)}L${(x + r * 0.9 * Math.cos(a)).toFixed(1)} ${(y + r * 0.9 * Math.sin(a)).toFixed(1)}`; }).join(""), "#7A4468", 1.6, 0.8) + fil(`M${x} ${y}L${x - r * 0.4} ${y - r * 0.3}M${x} ${y}L${x + r * 0.3} ${y - r * 0.6}`, "#4A2A6A", 2.6);
/** Tente ronde à rayures ; pied au centre (0, 0), large de 160. */
const tente = (mat, mat2, ouverte = true) =>
  relief(trace([[-80, 2, 1], [-66, -56, 1], [-34, -86], [0, -132, 1], [34, -86], [66, -56, 1], [80, 2, 1], [0, 8]]), mat, {
    rond: 12, contre: 4,
    dedans: forme([-1, 0, 1].map((k) => trace([[k * 4, -134, 1], [k * 44 - 12, -56], [k * 52 - 15, 10, 1], [k * 52 + 15, 10, 1], [k * 44 + 12, -56]])).join(""), lineaire(60, -120, -60, 10, [mat2[3], [0.5, mat2[2]], [1, mat2[1]]])) + forme(trace([[-90, -50, 1], [90, -50, 1], [90, -40, 1], [-90, -40, 1]]), mat[0], 0.35, 3),
  }) +
  touche([-60, -36, -12, 12, 36, 60].map((x) => trace([[x - 13, -60, 1], [x + 13, -60, 1], [x + 9, -46], [x, -40], [x - 9, -46]])).join(""), mat2) +
  (ouverte ? forme(trace([[-26, 6, 1], [-14, -30], [2, -48, 1], [18, -30], [28, 6, 1]]), lineaire(0, -48, 0, 6, ["#5A2468", [1, "#FFB45E"]])) + touche(trace([[2, -48, 1], [22, -30], [42, 4, 1], [28, 6, 1], [16, -20]]), mat) : "") +
  fil("M0 -132V-150", MAT.bois[1], 4) + touche(ellipse(0, -152, 4.4), MAT.laiton);

export function ravin() {
  const rouge = tente(MAT.rouge, MAT.lin); const verte = tente(["#1E4A7C", "#2F7F92", "#5CBFA8", "#B4F0CC", "#FFF6CF"], ["#8A4A62", "#D08A4A", "#F6C05E", "#FFE59A", "#FFFBE0"]);
  return [
    calque(
      "fond",
      ciel({ ...CIELS.soleil, haut: "#5C74D8", milieu: "#A9A4EE", bas: "#FFD0A8", sol: "#FFE9A8", halo: "#FFFBE0", halo2: "#FFE9A0", halo3: "#FFC48E", aurore: ["#FFF0B0", "#FFC0B8"] }, { w: W, h: H, hx: 420, hy: 128, hr: 92, graine: 6 }),
      halo(420, 128, 84, { dents: 40, o: 0.5 }), dragon(540, 110, 0.44, { couleur: "#FFF0DC", ombre: "#C89AD8", o: 0.85, angle: -8 }),
      nuage(180, 120, 260, 44, { graine: 3, o: 0.7, s: 5 }) + nuage(800, 96, 300, 46, { graine: 9, o: 0.65, s: 5 }),
    ),
    calque(
      "lointain",
      // mesas pâles, puis rousses
      forme(trace([[-20, 420, 1], [-20, 214, 1], [90, 206, 1], [112, 250, 1], [186, 258, 1], [200, 222, 1], [300, 218, 1], [326, 280, 1], [430, 300, 1], [440, 420, 1]]) + trace([[540, 420, 1], [546, 292, 1], [622, 276, 1], [640, 226, 1], [736, 220, 1], [760, 262, 1], [830, 256, 1], [846, 200, 1], [980, 196, 1], [980, 420, 1]]), lineaire(600, 200, 480, 420, ["#F6C8C8", [0.5, "#DDA9D0"], [1, "#FFDDB4"]]), 0.9, 1),
      nuage(480, 330, 700, 50, { graine: 6, o: 0.7, s: 9 }),
    ),
    calque(
      "falaises",
      // au fond du canyon, de plus en plus pâle
      falaise([[404, 446, 300], [544, 586, 296]], 420, PALE, 5), nuage(490, 380, 300, 40, { graine: 8, o: 0.8, s: 9 }),
      falaise([[330, 402, 254], [578, 640, 250]], 440, FALAISE, 4), falaise([[196, 262, 196], [250, 344, 222], [630, 716, 206], [706, 770, 176]], 440, FALAISE, 6), falaise([[-20, 70, 146], [60, 142, 170], [134, 206, 160], [760, 852, 158], [842, 980, 128]], 440, FALAISE, 9),
      // le fond du ravin : la rivière qui brille
      lueur(492, 366, 120, "#FFF6D0", 0.9, 0.8), forme(ruban([[494, 338], [502, 352], [480, 366], [508, 386], [470, 420]], [3, 9, 20, 38, 80]), lineaire(500, 316, 480, 420, ["#FFFFFF", [0.4, "#A6ECF0"], [1, "#5FC4DC"]]), 0.95, 1.4),
      // l'horloge des anciens, dans la falaise
      forme(trace([[746, 330, 1], [744, 256], [772, 222], [802, 256], [802, 330, 1]]), "#7A3F92", 0.75, 1.2) + lueur(773, 268, 70, "#FFE9A8", 0.7) + cadran(773, 266, 25) + rouet(760, 306, 12, 9, { mat: MAT.cuivre }) + rouet(784, 310, 15, 10), touche(ruban([[742, 330], [742, 254], [773, 218], [805, 254], [805, 330]], [8, 8, 9, 8, 8]), FALAISE),
      // le pont de corde et ses fanions
      fil("M384 246Q490 300 598 248", MAT.bois[1], 3.4) + fil("M384 268Q490 326 598 270", MAT.bois[1], 5) + fil(Array.from({ length: 14 }, (_, i) => { const t = (i + 0.5) / 14; const x = 384 + 214 * t; const c = 4 * t * (1 - t); return `M${Math.round(x)} ${Math.round(246 + 27 * c)}V${Math.round(268 + 29 * c)}`; }).join(""), MAT.bois[2], 1.8) + fil("M384 268Q490 326 598 270", MAT.bois[3], 2, 0.9) +
        Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8; const [x, y] = [384 + 214 * t, 246 + 108 * t * (1 - t)]; return forme(trace([[x - 6, y, 1], [x + 6, y + 1, 1], [x, y + 14, 1]]), ["#E2586A", "#FFD25E", "#4DB0B4"][i % 3]); }).join(""),
    ),
    calque(
      "plateau",
      colline([[-30, 398], [120, 386], [300, 392], [420, 402], [500, 408], [600, 400], [720, 390], [860, 384], [990, 392]], ["#FFE2A0", [0.35, "#F6B07A"]], [[1, "#B4608E"]]),
      fil("M0 398Q120 384 300 392T500 408T720 390T960 392", "#FFF6CC", 4, 0.9, 1.4), clairiere(490, 440, 330, "#FFF4C0", 0.85),
      herbe(60, 400, 470, 3, "#FFF0B0", 0.6) + herbe(50, 400, 500, 9, "#8A3F78", 0.35),
    ),
    calque(
      "camp",
      forme(ellipse(120, 424, 150, 14) + ellipse(276, 412, 80, 9) + ellipse(820, 420, 170, 14), "#6A2F78", 0.35, 7),
      place(252, 408, verte, 0, 0.62), place(120, 424, rouge, 0, 1.12), place(706, 402, rouge, 0, 0.5), place(842, 418, verte, 0, 1.02),
      place(196, 420, fil("M0 4V-190", MAT.bois[1], 6) + fil("M1.4 4V-190", MAT.bois[3], 2) + touche(ellipse(0, -193, 6), MAT.laiton) + relief(trace([[2, -186, 1], [34, -192], [66, -180], [100, -186, 1], [80, -164, 1], [98, -142, 1], [62, -138], [32, -148], [2, -142, 1]]), MAT.violet, { rond: 8, contre: 3 }) + rouet(38, -165, 14, 9)),
      // feu de camp, marmite, tonneaux
      flamme(330, 424, 40) + place(330, 424, fil("M-26 4L-2 -46L22 4", MAT.bois[1], 4) + touche(trace([[-16, -30], [0, -26], [14, -30], [16, -14], [0, -6], [-17, -14]]), MAT.acier)) + vapeur(330, 380, 70, { graine: 3, o: 0.55 }),
      [[742, 424, 1], [766, 428, 0.86]].map(([x, y, k]) => place(x, y, relief(trace([[-14, 0, 1], [-18, -20], [-14, -40, 1], [14, -40, 1], [18, -20], [14, 0, 1]]), MAT.bois, { rond: 5, contre: 2.4 }) + touche(ruban([[-17, -30], [0, -27], [17, -30]], [4, 5, 4]) + ruban([[-17, -10], [0, -7], [17, -10]], [4, 5, 4]), MAT.laiton), 0, k)).join(""),
      pierre([[646, 402], [676, 400], [684, 420], [640, 422]], { mat: TERRE, graine: 4 }) + pierre([[386, 414], [408, 414], [412, 428], [382, 428]], { mat: TERRE, graine: 7 }),
    ),
    calque("avant", nuage(80, 500, 420, 40, { graine: 15, o: 0.3, s: 12 }) + nuage(890, 500, 420, 40, { graine: 17, o: 0.3, s: 12 }), voile("#7A3F92", 0.6, 420), poussiere(50, 21, (a) => [a() * W, 160 + 350 * a(), 1.4], "#FFF3C0", 0.95)),
  ];
}
