// Ravin, dunes, ruines, montagnes.
import { aplat, bille, boite, cercle, clair, courbe, dessin, eclat, ellipse, EMBLEMES, engrenages, filet, fuseau, g, gemme, halo, lin, membre, mouvement, piece, poly, polaire, rivets, rotule, rouage, roue, serie, sombre, trait } from "../style.mjs";
import { astre, cadre, ciel, colonne, nuagePendu, ombre, panneau, plateau, repos } from "./theatre.mjs";

const oiseau = (x, y, s) => trait(`M${x} -5V${y}`, "#fff0b8", 1.2, 0.7) + g(piece("M-34 -12Q-14 -20 0 0Q14 -20 34 -12Q16 -8 0 12Q-16 -8 -34 -12Z", "laiton", 1.8), { x, y, s });
/** Tente rayée au mât de laiton. */
const tente = (x, y, s, a, b) => g(piece("M0 -120C-14 -60 -60 -26 -92 0H92C60 -26 14 -60 0 -120Z", a, 6) + piece("M0 -120C-6 -60 -28 -24 -46 0H-18C-12 -30 -4 -70 0 -120ZM0 -120C6 -60 28 -24 46 0H18C12 -30 4 -70 0 -120Z", b, 2) + piece("M-15 0Q0 -58 15 0Z", "#5a2440", 2) + trait("M-92 0Q-69 12 -46 0Q-23 12 0 0Q23 12 46 0Q69 12 92 0", "#f3c968", 4) + piece(boite(-2.5, -150, 5, 36, 2), "laiton", 1) + piece("M2 -148Q20 -152 36 -142Q20 -136 2 -132Z", b, 2) + bille(0, -152, 5), { x, y, s, attr: ombre() });
export const ravin = dessin(() => [
  { id: "ciel", svg: ciel(["#6fc6d8", "#ffd9a8", "#ffb98a"], 480, 180) + astre(480, 128, 44) + nuagePendu(268, 96, 0.8) + nuagePendu(706, 84, 0.66) + oiseau(604, 150, 0.7) + oiseau(380, 170, 0.55) },
  { id: "loin", svg: panneau([[-10, 250], [120, 236], [170, 206], [290, 206], [340, 238], [400, 250], [418, 330]], "#e89a78", { lisse: 1 / 16 }) + panneau([[542, 330], [560, 244], [640, 232], [690, 200], [800, 204], [850, 240], [970, 246]], "#e89a78", { lisse: 1 / 16 }) },
  { id: "cascade", svg: serie(9, (i) => { const x = 436 + i * 11; return piece(boite(x, 236 + Math.abs(i - 4) * 3, 9, 190, 4), i % 2 ? "#a9e8f4" : "#7cc8e8", 2) + serie(9, (k) => trait(`M${x + 1} ${252 + k * 20}l7 9`, "#ffffff", 2, 0.75)); }) + rouage(480, 226, 24, { m: "cuivre" }) },
  { id: "milieu", svg: panneau([[-10, 300], [90, 292], [130, 268], [300, 274], [356, 306], [404, 318], [430, 440]], "#cf6f5c", { lisse: 1 / 16 }) + panneau([[534, 440], [556, 316], [604, 304], [660, 270], [830, 266], [880, 296], [970, 300]], "#cf6f5c", { lisse: 1 / 16 }) + trait("M20 340H380M590 336H950M60 380H400M570 378H930", "#8a3a4c", 3, 0.35) + trait("M392 300Q480 350 566 300", "#8f5524", 5) + serie(11, (i) => { const t = i / 10, x = 392 + 174 * t, y = 300 + 100 * t * (1 - t); return piece(boite(x - 7, y - 2, 14, 6, 2), "#d9a05c", 1.4) + trait(`M${x} ${y}V${y - 26 + 20 * t * (1 - t)}`, "#f3c968", 1.6); }) + trait("M392 274Q480 316 566 274", "#f3c968", 3) },
  { id: "camp", svg: tente(196, 340, 0.82, "#2f9f9c", "#fff0d8") + tente(306, 362, 0.62, "#e2453f", "#fff0d8") + tente(770, 336, 0.86, "#7a55b8", "#fff0d8") + tente(660, 362, 0.62, "#e6a83a", "#fff0d8") + mouvement(cercle(860, 392, 26), [[852, 384, 18, 4], [874, 404, 14, 0, "orrose"]], "#ffb040", 5) },
  { id: "plateau", svg: plateau("#e6a06a", { y: 470, rx: 450 }) + repos("#7a3350", 0.35) },
  { id: "cadre", svg: cadre("rideau", "#c23a4c") },
]);

export const sable = dessin(() => {
  const cote = (x, y, h, l, q) => piece(fuseau([[x, y], [x + q * l * 0.5, y - h * 0.5], [x + q * l * 0.15, y - h], [x - q * l * 0.5, y - h * 1.12]], [9, 10, 8, 3], 18), "laiton", 4);
  const chameau = (x, y, s, c) => g(trait("M-16 -4V16M-10 -4V16M12 -4V16M18 -4V16", "#c98a36", 3) + piece(courbe([[-24, -6], [-20, -20], [-8, -32], [2, -20], [12, -32], [22, -16], [22, -4], [0, 0]], true), c, 2.4) + piece(fuseau([[-22, -12], [-34, -18], [-36, -36], [-46, -36]], [5, 4, 4, 5]), c, 1.6) + piece(boite(-14, -26, 26, 10, 3), "#e2453f", 1.4) + rouage(-13, 18, 5, { bras: 0 }) + rouage(15, 18, 5, { bras: 0 }), { x, y, s });
  return [
    { id: "ciel", svg: ciel(["#2fa7b8", "#a6e4d8", "#fff0c0"], 640, 150) + astre(640, 120, 50, "#ffd45c") + nuagePendu(250, 92, 0.72) + nuagePendu(440, 58, 0.46) },
    { id: "loin", svg: panneau([[-10, 300], [160, 262], [330, 292], [520, 256], [720, 288], [970, 250]], "#f7cf86") + piece(poly([[430, 272], [478, 186], [526, 268]]), "#f0b968", 4) + piece(poly([[478, 186], [526, 268], [496, 270]]), "#c98542", 3) + bille(478, 186, 6) + piece(poly([[520, 272], [552, 218], [586, 270]]), "#f0b968", 3) + trait("M346 296H440", "#8f5524", 3) + [370, 420].map((x, i) => chameau(x, 274, 0.92, ["#e0a060", "#d08a50", "#e8b070", "#c97f48"][i])).join("") },
    { id: "horloge", svg: `<g ${ombre()}><g transform="rotate(-16 214 330)">` + piece(cercle(214, 168, 20) + cercle(214, 168, 11), "laiton", 3) + piece(boite(203, 186, 22, 18, 4), "laiton", 2) + piece(cercle(214, 312, 116), "laiton", 9) + `<circle cx="214" cy="312" r="95" fill="${lin(["#fffdf4", "#ffeccc", "#e6c49a"], 0, 0, 0.8, 1)}"/>` + serie(12, (i) => trait(poly([polaire(214, 312, 84, i * 30), polaire(214, 312, i % 3 ? 74 : 66, i * 30)], false), "#7a3f4c", i % 3 ? 4 : 8)) + mouvement(cercle(214, 312, 36), [[202, 300, 26, 4], [232, 328, 22, 0, "orrose"]], "#ffb040", 5) + trait("M214 312L176 268M214 312L262 250", "#4a2440", 7) + bille(214, 312, 8, "cuivre") + aplat("M136 300A80 80 0 0 1 220 232Q160 246 136 300Z", "#ffffff", 0.6) + "</g></g>" },
    { id: "milieu", svg: panneau([[-10, 356], [120, 338], [270, 372], [460, 384], [640, 352], [800, 330], [970, 356]], "#efb45c") },
    { id: "dragon", svg: `<g ${ombre()}>` + piece(fuseau([[610, 372], [690, 300], [790, 284], [880, 330], [930, 400]], [6, 13, 14, 12, 5], 30), "cuivre", 5) + [[656, 384, 72, 34], [702, 388, 100, 44], [752, 390, 112, 48], [802, 392, 106, 46], [850, 394, 84, 38]].map(([x, y, h, l]) => cote(x, y, h, l, 1)).join("") + [[668, 320], [714, 296], [764, 285], [814, 292], [858, 314]].map(([x, y]) => bille(x, y, 11)).join("") + "</g>" },
    { id: "avant", svg: panneau([[-10, 412], [140, 392], [330, 418], [520, 400], [720, 414], [970, 388]], "#e6a04c") + rouage(560, 408, 30, { a: 5 }) },
    { id: "plateau", svg: plateau("#f2bf72", { y: 476, rx: 440, ry: 54 }) + repos("#7a4030", 0.35) },
    { id: "cadre", svg: cadre("globe", "#8a5434") },
  ];
});

export const ruines = dessin(() => {
  const herbe = "#7cc48a";
  return [
    { id: "ciel", svg: ciel(["#8fb0f0", "#e3c9f6", "#ffe6c4"], 480, 210) + astre(480, 150, 54, "#ffd98a") + nuagePendu(300, 104, 0.8) + nuagePendu(690, 86, 0.72) + nuagePendu(574, 52, 0.4) },
    { id: "loin", svg: panneau([[-10, 292], [140, 240], [260, 284], [400, 250], [560, 286], [700, 236], [840, 282], [970, 250]], "#a9a3e0") + panneau([[-10, 330], [180, 304], [360, 326], [560, 308], [760, 328], [970, 300]], "#8fc9b4") + [[420, 0.42], [520, 0.36]].map(([x, s]) => g(colonne(0, 0, 130), { x, y: 318, s })).join("") },
    { id: "temple", svg: `<g ${ombre()}>` + piece(boite(96, 384, 290, 22, 5), "#d9cfe6", 4) + colonne(132, 386, 196) + colonne(204, 386, 196) + colonne(276, 386, 150, { casse: true }) + colonne(346, 386, 74, { casse: true }) + piece(poly([[92, 176], [92, 150], [250, 150], [232, 162], [244, 176]]), "#efe6f2", 5) + piece(poly([[96, 148], [168, 100], [204, 116], [196, 132], [226, 148]]), "#e2dced", 5) + piece(boite(94, 172, 146, 7, 2), "laiton", 1.6) + "</g>" + piece(courbe([[118, 196], [112, 240], [122, 290], [114, 330]].concat([[122, 330], [130, 290], [120, 240], [126, 196]]), true), "#4f9f6a", 2) },
    { id: "rouage", svg: `<g ${ombre()}>` + rouage(772, 330, 108, { a: 7 }) + rouage(646, 384, 46, { a: 3, m: "cuivre" }) + colonne(872, 392, 120, { casse: true, l: 50 }) + `<g transform="rotate(88 700 414)">${colonne(700, 440, 130, { casse: true, l: 38 })}</g>` + "</g>" + [[700, 262], [812, 236], [856, 300]].map(([x, y]) => piece(ellipse(x, y, 20, 9), "#5fae74", 3)).join("") },
    { id: "milieu", svg: panneau([[-10, 402], [150, 392], [350, 410], [560, 402], [760, 414], [970, 392]], herbe) + [[70, 400], [420, 408], [594, 404], [900, 398]].map(([x, y]) => serie(4, (i) => piece(fuseau([[x + i * 7, y + 6], [x + i * 8 - 4, y - 10], [x + i * 10 - 12, y - 22]], [3.4, 3, 0.5], 6), "#4f9f6a", 1.4)) + bille(x + 12, y - 26, 5, "#ff9ab8")).join("") },
    { id: "plateau", svg: plateau("#a6d99a", { y: 474, rx: 446, ry: 56 }) + repos("#28506a", 0.35) },
    { id: "cadre", svg: cadre("rouages", "#6a78c4") },
  ];
});

export const montagnes = dessin(() => {
  const mont = (x, y, l, h, c) => piece(poly([[x - l, y], [x - l * 0.4, y - h * 0.62], [x, y - h], [x + l * 0.36, y - h * 0.66], [x + l, y]]), c, 8) + aplat(poly([[x, y - h], [x + l * 0.36, y - h * 0.66], [x + l, y], [x + l * 0.2, y], [x + l * 0.06, y - h * 0.5]]), sombre(c, 0.35), 0.4) + piece(poly([[x - l * 0.33, y - h * 0.68], [x, y - h], [x + l * 0.32, y - h * 0.7], [x + l * 0.16, y - h * 0.62], [x + l * 0.02, y - h * 0.72], [x - l * 0.14, y - h * 0.58]]), "#fbf8ff", 4) + bille(x, y - h, 5);
  const pluie = (x, y0, n) => trait(`M${x} 0V${y0 + n * 30}`, "#ffffff", 1, 0.55) + serie(n, (i) => g(gemme(EMBLEMES.goutte, "#8fd0ff", 1.4), { x, y: y0 + i * 32, s: 0.4 }));
  return [
    { id: "ciel", svg: ciel(["#5f8fe0", "#a9d0f6", "#eaf0ff"], 660, 170) + astre(676, 122, 42, "#ffe9a0") },
    { id: "arc", svg: ["#ff8f9a", "#ffc46b", "#fff0a0", "#9fe3b0", "#8fc8ff", "#c9a9ff"].map((c, i) => piece(`M${150 + i * 13} 400A${330 - i * 13} ${290 - i * 13} 0 0 1 ${810 - i * 13} 400L${797 - i * 13} 400A${317 - i * 13} ${277 - i * 13} 0 0 0 ${163 + i * 13} 400Z`, c, 2.4)).join("").replace(/^/, '<g opacity=".8">') + "</g>" },
    { id: "loin", svg: mont(300, 390, 210, 210, "#8fb0ee") + mont(660, 390, 220, 190, "#8fb0ee") + mont(480, 390, 190, 170, "#a9c6f6") },
    { id: "pres", svg: mont(140, 420, 210, 270, "#5f86d4") + mont(838, 420, 220, 262, "#5f86d4") + trait("M140 150L838 158", "#7a4420", 4) + trait("M140 149L838 157", "#ffe9a6", 1.6) + rouage(140, 150, 22) + rouage(838, 158, 22) + `<g ${ombre()}>` + trait("M388 152V186", "#c98a36", 4) + piece(boite(356, 184, 66, 48, 10), "#e2453f", 5) + aplat(boite(364, 192, 22, 20, 4), "#ffe9a6") + aplat(boite(392, 192, 22, 20, 4), "#ffe9a6") + piece(boite(350, 178, 78, 10, 4), "laiton", 2) + piece(boite(354, 220, 70, 7, 3), "laiton", 1.4) + "</g>" },
    { id: "pluie", svg: nuagePendu(250, 62, 1, "#c3cff2") + nuagePendu(112, 84, 0.8, "#aebdec") + nuagePendu(840, 66, 0.92, "#c3cff2") + [[196, 104, 5], [232, 112, 7], [270, 108, 6], [306, 104, 4], [92, 122, 6], [130, 122, 5], [800, 104, 5], [842, 108, 7], [880, 104, 5]].map((p) => pluie(...p)).join("") },
    { id: "milieu", svg: panneau([[-10, 404], [160, 380], [330, 404], [480, 394], [640, 406], [800, 378], [970, 402]], "#6fb0a4") + [[70, 398, 1], [116, 402, 0.8], [250, 404, 0.7], [716, 404, 0.75], [884, 396, 1], [838, 402, 0.8]].map(([x, y, s]) => g(piece(boite(-4, -10, 8, 20, 2), "#8a5434", 1.4) + [0, 1, 2].map((i) => piece(`M0 ${-84 + i * 20}L${20 + i * 7} ${-44 + i * 20}H${-20 - i * 7}Z`, "#3f8f8c", 3)).join("") + bille(0, -86, 4), { x, y, s })).join("") },
    { id: "plateau", svg: plateau("#9cc8e6", { y: 474, rx: 446, ry: 56 }) + repos("#2c3f80", 0.4) },
    { id: "cadre", svg: cadre("nacre", "nacre") },
  ];
});
