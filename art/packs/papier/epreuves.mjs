// Les adversaires qui ne sont pas des bêtes : le golem, le bâton affamé, la tempête, l'incendie, la brume.
import {
  P, bourrelet, clair, colonne, courbe, dans, disque, eclair, eclat, feuille, flamme, fuseau, goutte, grosOeil, lame, meches, montre, plaque, poser, rivet, rouage, ruban, sombre, tissu, visage, volume, volute, poing,
} from "./style.mjs";
import { cadrer, boudin, dents, lueur, membre, miettes, monter, nuee, plis, reflets, solOmbre } from "./bestiaire.mjs";

// ---------------------------------------------------------------------------------------------------
/** Le golem de sable : une dune qui s'est levée, des ruines sur la tête, un sablier à la place du cœur. */
export function golem() {
  const SABLE = "#dfa05e";
  const PALE = "#f7dcaa";
  const TERRE = "#c98258";
  const OEIL = "#46d6c8";
  const marbre = "#f7e3cd";
  const bandes = (liste) => liste.map(([y, a, e, c]) => feuille(ruban([[60, y], [160, y + a], [270, y - a * 0.4], [380, y + a * 0.8], [490, y - a * 0.5], [610, y + a * 0.4]], e), c, 0)).join("");

  const tronc = courbe([[146, 606], [134, 520], [150, 420], [198, 340], [286, 292], [396, 286], [456, 318], [480, 400], [478, 510], [470, 606]]);
  const corps = volume(tronc, SABLE, { h: 3, dx: -14, dy: -12, t: 0.26, dessus: bandes([[372, 12, 16, PALE], [414, 14, 10, TERRE], [506, 14, 20, clair(SABLE, 0.4)], [548, 12, 9, TERRE], [580, 10, 22, PALE]]) });

  // le cœur : un sablier de laiton, encastré
  const verre = "M-42 -58H42C42 -26 14 -14 8 0C14 14 42 26 42 58H-42C-42 26 -14 14 -8 0C-14 -14 -42 -26 -42 -58Z";
  const sablier = poser(
    feuille(disque(0, 0, 92, 96), sombre(SABLE, 0.4), 0) + feuille(disque(4, 6, 84, 88), sombre(SABLE, 0.55), 0) + lueur(0, 0, 100, "#ffe9a8", 0.75) + feuille(verre, "#e6f4f4", 1) +
      dans(verre, feuille("M-50 -32Q0 -22 50 -34V0H-50Z", "#ffc65c", 0) + feuille("M-50 62V44Q-20 40 0 22Q20 40 50 44V62Z", "#ffc65c", 0) + feuille(plaque(-2, -4, 4, 44, 2), "#ffd98a", 0)) + feuille(fuseau(-31, -48, -14, -12, 8, 6) + fuseau(-33, 46, -16, 14, 7, -5), "#ffffff", 0, 'opacity=".8"') +
      [-54, 54].map((x) => volume(plaque(x - 5, -62, 10, 124, 4), P.laiton, { h: 1, dx: -2, dy: 0 })).join("") + [-72, 58].map((y) => volume(plaque(-66, y, 132, 16, 6), P.laiton, { h: 2, dx: -2, dy: -4 })).join("") + [-46, 0, 46].map((x) => rivet(x, -64, 3.6) + rivet(x, 66, 3.6)).join(""),
    344, 440, -7);

  const bloc = (x, y, l, h, c, a = 0) => poser(volume(courbe([[-l / 2, -h * 0.36], [-l * 0.36, -h / 2], [l * 0.36, -h / 2], [l / 2, -h * 0.34], [l / 2, h * 0.36], [l * 0.34, h / 2], [-l * 0.36, h / 2], [-l / 2, h * 0.34]], true, 0.4), c, { h: 1, dx: -4, dy: -5, t: 0.22 }), x, y, a);
  // le poing levé, d'où le sable coule
  const coulee = (d) => feuille(d, PALE, 1);
  const brasLeve = coulee("M56 262C50 330 74 380 60 440C50 500 34 540 22 602H112C96 560 78 500 84 440C92 380 80 330 92 262Z") + coulee("M122 420C126 470 118 520 128 570L140 420Z") + miettes([[40, 330, 5], [36, 420, 4], [106, 380, 5], [112, 470, 4], [30, 510, 5], [108, 540, 4]], PALE, 0) +
    membre([[222, 366], [166, 396], [112, 372], [96, 292]], [104, 96, 88, 78], SABLE, { h: 3, dx: -10, dy: -9, t: 0.24 }) + dans(boudin([[222, 366], [166, 396], [112, 372], [96, 292]], [104, 96, 88, 78]), feuille(ruban([[40, 300], [90, 312], [150, 300]], 12), TERRE, 0) + feuille(ruban([[128, 440], [160, 390], [170, 330]], 11), PALE, 0)) +
    volume(courbe([[26, 246], [24, 196], [44, 160], [100, 150], [150, 162], [166, 204], [160, 256], [110, 276], [56, 272]], true, 0.3), SABLE, { h: 3, dx: -8, dy: -8 }) + [0, 1, 2, 3].map((i) => bloc(44 + i * 33, 186 - (i % 3 ? 5 : 0), 32, 54, clair(SABLE, i % 2 ? 0.1 : 0.24), -4 + i * 3)).join("") + bloc(96, 236, 84, 32, clair(SABLE, 0.3), -8);
  // l'autre bras, planté dans le sol : une colonne y est restée prise
  const lignes = [[470, 352], [528, 398], [548, 460], [548, 540]];
  const brasPose = poser(colonne(0, 0, 70, 54, { couleur: marbre, casse: true, base: false }), 514, 336, 24) + membre(lignes, [120, 118, 104, 92], SABLE, { h: 3, dx: -10, dy: -10, t: 0.26 }) + dans(boudin(lignes, [120, 118, 104, 92]), feuille(ruban([[470, 458], [550, 446], [620, 462]], 14), PALE, 0) + feuille(ruban([[470, 492], [550, 480], [620, 496]], 9), TERRE, 0) + feuille(ruban([[430, 330], [500, 340], [600, 390]], 11), PALE, 0)) + volume(courbe([[486, 604], [480, 552], [506, 518], [556, 510], [604, 530], [612, 604]], true, 0.3), SABLE, { h: 3, dx: -7, dy: -8 }) + [0, 1, 2].map((i) => bloc(510 + i * 34, 580, 34, 52, clair(SABLE, i % 2 ? 0.1 : 0.24), i * 2 - 2)).join("");

  // la tête : un bloc érodé, un front lourd
  const crane = courbe([[196, 312], [182, 246], [192, 186], [236, 156], [314, 146], [386, 162], [414, 214], [412, 286], [378, 336], [300, 350], [228, 340]], true, 0.25);
  const orbite = (x, y, l, h) => feuille(courbe([[x - l, y], [x - l * 0.7, y - h], [x + l * 0.7, y - h], [x + l, y], [x + l * 0.7, y + h], [x - l * 0.7, y + h]], true, 0.3), "#6d3f45", 0);
  const oeilG = (x, y, l, h) => orbite(x, y, l, h) + lueur(x, y, l * 2, OEIL, 0.7) + feuille(courbe([[x - l * 0.72, y + 2], [x - l * 0.4, y - h * 0.5], [x + l * 0.5, y - h * 0.5], [x + l * 0.72, y + 2], [x + l * 0.4, y + h * 0.7], [x - l * 0.4, y + h * 0.7]], true, 0.2), OEIL, 0) + feuille(disque(x - l * 0.16, y + 1, l * 0.3), "#eafffa", 0);
  const tete =
    volume(crane, clair(SABLE, 0.08), { h: 3, dx: -11, dy: -10, t: 0.24, dessus: feuille(ruban([[170, 206], [230, 196], [310, 204], [420, 190]], 9), TERRE, 0) }) + oeilG(244, 250, 27, 20) + oeilG(332, 246, 32, 23) +
    // l'arcade
    volume(courbe([[186, 236], [184, 208], [230, 204], [284, 226], [340, 200], [404, 192], [412, 222], [364, 228], [300, 246], [282, 248], [250, 234]], true, 0.3), SABLE, { h: 2, dx: -5, dy: -7 }) +
    bloc(284, 280, 34, 30, clair(SABLE, 0.3), -4) +
    // la bouche, de travers, et le sable qui en tombe
    feuille(courbe([[208, 306], [248, 300], [300, 308], [362, 294], [386, 300], [370, 326], [300, 334], [230, 328]], true, 0.2), "#6d3f45", 0) + dents([[238, 302, 11, 15], [270, 305, 9, 11], [346, 298, 12, 17], [318, 332, 11, -15], [254, 330, 9, -12]], marbre, 1) + coulee("M218 326C216 344 210 356 214 374L226 378C230 360 226 346 230 328Z");
  // sur la tête : ce que la dune a gardé de la ville
  const ruine =
    poser(colonne(0, 0, 62, 26, { couleur: marbre, casse: true, base: false }), 232, 166, -12) + poser(volume("M-46 4V-46H-30V-34H-16V-46H-2V-62H14V-46H28V-34H44V4Z", marbre, { h: 2, dx: -4, dy: -5 }) + feuille("M-10 4V-14A11 11 0 0 1 12 -14V4Z", sombre(marbre, 0.45), 0), 318, 156, 4) +
    poser(volume(boudin([[0, 0], [2, -30], [0, -52]], 20), "#8fb98a", { h: 1, dx: -4, dy: -2 }) + volume(boudin([[2, -20], [20, -22], [22, -38]], 13), "#8fb98a", { h: 1, dx: -3, dy: -2 }) + feuille(eclatFleur(0, -64, 11), "#f08f9c", 1), 388, 178, 14) + feuille(courbe([[186, 196], [206, 170], [250, 158], [310, 150], [366, 156], [404, 180], [408, 200], [372, 186], [336, 194], [300, 180], [258, 190], [226, 184]]), PALE, 1);
  const dune = volume(courbe([[12, 606], [60, 580], [140, 572], [220, 588], [300, 578], [400, 590], [500, 580], [590, 588], [626, 606], [330, 616]]), clair(SABLE, 0.2), { h: 2, dx: 0, dy: -7, t: 0.2 }) + plis([[80, 594, 200, 598, 5, -4], [330, 598, 470, 602, 5, -4]], sombre(SABLE, 0.18));
  return monter(cadrer([
    ["ombre", solOmbre(320, 300)], ["arriere", brasPose], ["corps", corps + sablier], ["tete", tete + ruine], ["avant", brasLeve + dune + miettes([[180, 566, 6], [470, 560, 7], [210, 120, 4], [410, 140, 5]], PALE)],
  ], 18, 36, 0.94));
}
const eclatFleur = (x, y, r) => Array.from({ length: 5 }, (_, i) => disque(x + Math.cos((i * 2 * Math.PI) / 5) * r * 0.6, y + Math.sin((i * 2 * Math.PI) / 5) * r * 0.6, r * 0.55)).join("");

// ---------------------------------------------------------------------------------------------------
/** Le bâton affamé : planté sur la place, serviette au cou, il mange les flammes à la fourchette. */
export function baton() {
  const BOIS = "#b57a50";
  const SOMBRE = "#7d4c45";
  const FEU = ["#f0714f", "#ffab4f", "#fff0a8"];
  const racines = [[[330, 560], [268, 574], [208, 606]], [[322, 566], [290, 590], [268, 616]], [[352, 566], [382, 590], [404, 616]], [[350, 560], [414, 570], [474, 604]]].map((p, i) => membre(p, [46, 34, 16], i % 2 ? BOIS : sombre(BOIS, 0.12), { h: 2 })).join("");
  const paves = [[196, 606, 60, 26, -8], [262, 618, 52, 22, 4], [344, 620, 60, 22, 0], [420, 616, 54, 24, 6], [492, 606, 62, 26, 12], [148, 614, 46, 20, 0], [548, 616, 44, 20, 0]].map(([x, y, l, h, a], i) => poser(volume(plaque(-l / 2, -h, l, h, 8), i % 2 ? "#a9a5cc" : "#bdb6d6", { h: 1, dx: -3, dy: -4 }), x, y, a)).join("");
  const hampe = volume(courbe([[300, 580], [306, 520], [292, 470], [296, 420], [390, 420], [384, 476], [368, 520], [374, 580], [336, 596]]), BOIS, { h: 2, dx: -8, dy: -4, t: 0.26 }) + plis([[318, 440, 320, 560, 7, 6], [352, 470, 350, 572, 6, -5]], SOMBRE);
  // la crosse et sa cage : les feux du bourg y tournent en rond
  const crosse = membre([[356, 226], [398, 160], [396, 92], [344, 50], [280, 56], [250, 104], [274, 138]], [96, 60, 46, 40, 34, 26, 15], BOIS, { h: 3, dx: -7, dy: -6, t: 0.26 }) + plis([[386, 180, 384, 100, 7, 8], [360, 64, 300, 58, 6, 6]], SOMBRE) + feuille(lame(404, 120, 452, 86, 26, -10) + lame(398, 80, 420, 36, 22, 8), "#93bd7a", 2) + feuille(lame(412, 116, 442, 93, 8, -5), clair("#93bd7a", 0.4), 0);
  const cage = lueur(302, 116, 74, "#ffcf6a", 0.9) + feuille(disque(302, 118, 36), "#ffe6a0", 1) + flamme(302, 146, 0.52, { couleurs: FEU, h: 1 }) + `<path d="M302 82V154M302 82C270 94 270 142 302 154M302 82C334 94 334 142 302 154" fill="none" stroke="${P.cuivre}" stroke-width="5"/>` + feuille(plaque(284, 76, 36, 10, 4) + plaque(282, 149, 40, 11, 4), P.laiton, 1) + feuille(plaque(299, 56, 6, 22, 3), P.laiton, 1);
  // la tête : un nœud du bois
  const crane = courbe([[232, 420], [204, 366], [206, 300], [240, 246], [300, 216], [370, 220], [428, 256], [456, 318], [446, 384], [410, 428], [330, 446]]);
  const gueule = courbe([[222, 356], [262, 340], [322, 338], [380, 344], [410, 362], [396, 402], [350, 428], [290, 430], [240, 404]]);
  const tete =
    volume(crane, BOIS, { h: 3, dx: -12, dy: -10, t: 0.26, dessus: plis([[222, 300, 300, 232, 9, -10], [420, 262, 446, 340, 9, -8], [406, 300, 428, 380, 7, -6], [330, 224, 420, 270, 7, -6]], SOMBRE) }) + feuille(gueule, "#5a2a3f", 1) + dans(gueule, lueur(318, 410, 120, "#ff9d3f", 1, 60) + feuille(courbe([[250, 440], [270, 404], [320, 394], [370, 404], [390, 440]]), "#f07a5a", 0)) +
    dents([[250, 345, 15, 26, -3], [292, 338, 13, 18], [352, 340, 15, 24, 2], [386, 350, 10, 16], [276, 424, 12, -18], [340, 428, 14, -20]], "#fbe3bd", 1) +
    grosOeil({ x: 262, y: 288, r: 34, iris: "#ff9a3c", teint: BOIS, ouvert: 0.86, penche: 7, regard: [-13, 3], pupille: 0.4, poche: false }) + grosOeil({ x: 352, y: 284, r: 40, iris: "#ff9a3c", teint: BOIS, ouvert: 0.84, penche: -8, regard: [-16, 4], pupille: 0.4, poche: false }) +
    membre([[218, 258], [262, 242], [296, 258]], [12, 26, 16], SOMBRE, { h: 2, t: 0.16 }) + membre([[318, 252], [364, 226], [416, 236]], [17, 28, 12], SOMBRE, { h: 2, t: 0.16 }) + volume(courbe([[292, 316], [300, 298], [318, 304], [322, 326], [304, 336]]), clair(BOIS, 0.16), { h: 1, dx: -4, dy: -4 }) + feuille(lame(424, 238, 470, 206, 20, -4), sombre(BOIS, 0.1), 2) + feuille(lame(466, 208, 492, 206, 20, -6) + lame(464, 206, 470, 178, 16, 5), "#93bd7a", 1);
  // la serviette à carreaux
  const serv = "M262 424C300 446 370 446 414 420L402 452C420 480 410 510 396 526C376 516 362 524 344 540C322 520 300 520 280 526C262 500 262 470 276 450Z";
  const serviette = tissu(serv, "#fff4e2", [], { h: 2, dessus: [0, 1, 2, 3, 4].map((i) => feuille(plaque(262 + i * 32, 410, 13, 140, 1), "#ec8a86", 0, 'opacity=".75"')).join("") + [450, 482, 514].map((y) => feuille(plaque(240, y, 190, 12, 1), "#ec8a86", 0, 'opacity=".75"')).join("") }) + volume(boudin([[258, 420], [300, 438], [338, 442], [380, 436], [416, 416]], 22), "#fff4e2", { h: 1, dx: -2, dy: -4 }) + feuille(lame(414, 418, 458, 432, 24, -8) + lame(416, 416, 450, 398, 20, 6), "#fff4e2", 1);
  // le ventre chauffe : un manomètre dans le rouge
  const jauge = poser(volume(disque(0, 0, 27), P.laiton, { h: 2, dx: -2, dy: -3 }) + feuille(disque(0, 0, 20), P.creme, 0) + feuille("M0 0L19 -6A20 20 0 0 1 11 17Z", "#f0714f", 0) + feuille(lame(-3, -2, 16, 8, 7), P.nuit, 0) + rivet(0, 0, 3.4), 340, 558);
  const rameau = (pts, e, doigts) => membre(pts, e, BOIS, { h: 2, dx: -4, dy: -4, t: 0.24 }) + doigts.map((d) => membre(d, [15, 13, 7], clair(BOIS, 0.08), { h: 1, dx: -2, dy: -3 })).join("");
  const fourchette = poser(volume(plaque(-5, -26, 10, 190, 5), "#d5dcec", { h: 1, dx: -2, dy: 0 }) + feuille("M-26 -100C-26 -62 -22 -40 0 -30C22 -40 26 -62 26 -100H17V-62H5V-100H-5V-62H-17V-100Z", "#d5dcec", 1), 104, 316, -16) ;
  const bouchee = lueur(66, 176, 96, "#ffb648", 0.75) + flamme(70, 246, 1.35, { couleurs: FEU, h: 2, angle: -6 });
  const brasG = rameau([[230, 392], [176, 420], [134, 396], [114, 352]], [40, 34, 30, 26], []) + fourchette + rameau([[118, 356], [110, 342]], [30, 26], [[[126, 344], [104, 334], [86, 342]], [[126, 358], [102, 352], [88, 360]], [[122, 372], [102, 370], [92, 376]]]);
  const brasD = rameau([[430, 386], [484, 410], [518, 380], [520, 330]], [40, 32, 28, 22], []);
  // dans l'autre main : la torche d'à côté, déjà soufflée
  const torche = poser(volume("M-15 -40H15L9 90H-9Z", P.cuirSombre, { h: 2, dx: -4, dy: 0 }) + feuille(plaque(-19, -46, 38, 16, 5), P.laiton, 1) + feuille(disque(0, -50, 14, 7), "#4a3150", 0), 526, 330, 12) + volute(558, 210, 24, { sens: -1, depart: 90, suite: [[566, 246], [544, 266], [536, 284]], couleur: "#e7e2f4", e: 11 });
  const mainD = [[[508, 316], [530, 312], [548, 320]], [[506, 332], [530, 330], [546, 338]], [[508, 348], [530, 348], [542, 354]]].map((d) => membre(d, [15, 13, 7], clair(BOIS, 0.08), { h: 1, dx: -2, dy: -3 })).join("");
  return monter(cadrer([
    ["ombre", solOmbre(336, 230)], ["arriere", crosse + cage + torche + brasD + mainD], ["corps", racines + hampe], ["tete", tete], ["accessoire", serviette + jauge], ["avant", brasG + bouchee + paves + miettes([[150, 210, 5], [176, 260, 4], [196, 300, 5], [120, 140, 4], [30, 150, 4]], "#ffc65c", 0)],
  ], 22, 24, 0.96));
}

// ---------------------------------------------------------------------------------------------------
/** La tempête : une nuée qui a faim de toits, l'éclair au poing. */
export function tempete() {
  const NUIT = "#5a63ad";
  const BLEU = "#7f8ad0";
  const CIEL = "#aeb6ea";
  const JAUNE = "#ffd84a";
  // la trombe : des anneaux de papier, du plus petit au plus grand
  const anneau = (x, y, l, e, c, i) => volume(`M${x - l} ${y - e * 0.3}C${x - l * 0.6} ${y + e * 0.55} ${x + l * 0.6} ${y + e * 0.55} ${x + l} ${y - e * 0.4}C${x + l * 1.06} ${y + e * 0.3} ${x + l * 0.7} ${y + e * 1.1} ${x} ${y + e * 1.12}C${x - l * 0.7} ${y + e * 1.1} ${x - l * 1.05} ${y + e * 0.4} ${x - l} ${y - e * 0.3}Z`, c, { h: 2, dx: i % 2 ? -6 : -3, dy: -6, t: 0.22 });
  const trombe = [[306, 566, 38, 32, CIEL], [332, 530, 62, 36, BLEU], [308, 490, 92, 40, CIEL], [344, 446, 122, 46, NUIT], [320, 398, 156, 50, BLEU], [340, 350, 186, 50, CIEL]].map((a, i) => anneau(...a, i)).join("");
  const poussiere = nuee([[178, 606], [200, 594], [226, 584], [252, 590], [276, 576], [304, 588], [334, 580], [362, 592], [388, 578], [418, 584], [444, 594], [468, 606], [240, 604], [290, 606], [340, 606], [390, 604], [430, 606]], [17, 27], "#cfd3f2", { graine: 5, h: 2, dx: -4, dy: -5 });
  // les restes du village, qui tournent
  const tuile = (x, y, a) => poser(volume(plaque(-15, -10, 30, 21, 5), "#e58a68", { h: 1, dx: -3, dy: -3 }), x, y, a);
  const girouette = poser(feuille(plaque(-3, -10, 6, 72, 2) + plaque(-34, 20, 68, 5, 2), P.laiton, 1) + feuille("M-40 -6C-30 -14 -16 -12 -8 -4C-2 -18 10 -28 26 -28C18 -22 18 -16 22 -10C30 -16 40 -18 46 -12C34 -8 26 6 6 8C-10 8 -22 2 -40 -6Z", P.cuivre, 1), 520, 470, 24, 1.05);
  const parapluie = poser(feuille(ruban([[0, -10], [0, 60], [8, 70], [16, 62]], 6), P.bois, 1) + volume("M-56 0C-50 -40 -20 -56 0 -56C20 -56 50 -40 56 0C46 -10 32 -10 22 0C14 -10 -14 -10 -22 0C-32 -10 -46 -10 -56 0Z", "#ee7f8d", { h: 2, dx: -4, dy: -5 }) + feuille(fuseau(0, -54, -20, -4, 8, -8), clair("#ee7f8d", 0.35), 0), 150, 512, -32, 0.9);
  const corpsN = nuee([[150, 238], [196, 176], [262, 138], [336, 122], [412, 146], [470, 196], [500, 262], [470, 326], [404, 356], [330, 366], [250, 352], [184, 312], [250, 230], [340, 220], [420, 250], [330, 290], [250, 290], [410, 310]], [62, 78], BLEU, { graine: 7, h: 3, dx: -10, dy: -12 });
  const crete = nuee([[250, 96], [300, 70], [358, 66], [410, 88], [456, 130]], [32, 46], NUIT, { graine: 9, h: 2 });
  const lumiereN = reflets([[128, 232, 62], [186, 166, 66], [254, 124, 66], [330, 108, 70], [408, 132, 62], [142, 316, 44]], CIEL);
  const vent = volute(588, 116, 30, { sens: 1, depart: 110, suite: [[540, 156], [470, 160]], couleur: CIEL, e: 24, h: 2, opacite: 1 }) + volute(606, 372, 22, { sens: 1, depart: 110, suite: [[560, 404], [480, 370]], couleur: BLEU, e: 20, h: 2, opacite: 1 });
  // le visage
  const oeil = (x, y, l, h, m) => {
    const d = courbe([[x - l, y + m * 4], [x - l * 0.4, y - h * 0.7], [x + l * 0.5, y - h * 0.7], [x + l, y - m * 4], [x + l * 0.5, y + h * 0.8], [x - l * 0.4, y + h * 0.8]]);
    return lueur(x, y, l * 2.1, "#fff0a0", 0.8) + feuille(d, "#3c3a78", 1) + feuille(courbe([[x - l * 0.8, y + m * 3], [x - l * 0.3, y - h * 0.5], [x + l * 0.45, y - h * 0.5], [x + l * 0.8, y - m * 3], [x + l * 0.4, y + h * 0.62], [x - l * 0.3, y + h * 0.62]]), "#fffbe0", 0) + dans(d, eclair(x - 5, y + 2, h / 46, { couleur: "#ffb92e", h: 0 }));
  };
  const bouche = "M188 296C240 316 330 318 414 282C420 320 392 354 340 366C280 376 214 352 188 296Z";
  const face =
    oeil(232, 246, 42, 33, 1) + oeil(350, 238, 50, 39, -1) + feuille(bouche, "#3c3a78", 1) + dans(bouche, feuille("M176 304L212 306L222 330L246 308L262 338L288 312L306 344L330 312L348 340L368 306L384 328L400 288L430 280V262H170Z", "#fff6c8", 1) + feuille(courbe([[250, 372], [280, 346], [330, 344], [366, 356], [370, 384], [300, 392]]), "#8b76cf", 0)) +
    nuee([[184, 212], [212, 206], [240, 212], [264, 224], [284, 238]], [15, 24], NUIT, { graine: 2, h: 2, dx: -4, dy: -5 }) + nuee([[306, 228], [330, 208], [360, 196], [392, 190], [420, 196]], [16, 27], NUIT, { graine: 6, h: 2, dx: -4, dy: -5 }) + bourrelet([[160, 292], [176, 306]], [12, 14], "#c79fd6", { h: 0 }) + bourrelet([[428, 296], [444, 284]], [12, 15], "#a98fd4", { h: 0 });
  const brasDroit = nuee([[500, 300], [540, 318], [574, 300], [590, 262], [586, 224]], [30, 40], BLEU, { graine: 4, h: 3 }) + nuee([[560, 196], [584, 182], [606, 200], [602, 224], [572, 226], [584, 206]], [21, 27], CIEL, { graine: 8, h: 2, dx: -4, dy: -5 });
  const brasGauche = nuee([[156, 306], [118, 324], [84, 304], [72, 266]], [30, 40], BLEU, { graine: 11, h: 3 }) + eclair(66, 176, 2.5, { couleur: JAUNE, angle: 14, h: 3 }) + nuee([[48, 232], [68, 218], [90, 230], [92, 254], [62, 258], [72, 238]], [18, 24], CIEL, { graine: 13, h: 2, dx: -4, dy: -5 });
  const tete0 = (c) => poser(c, 28, -4, 0, 0.9);
  const pluie = [[126, 420, 1, 16], [92, 470, 0.8, 16], [180, 452, 0.8, 16], [490, 420, 0.9, 16], [560, 392, 0.8, 16], [60, 400, 0.7, 16]].map(([x, y, t, a]) => goutte(x, y, t, { angle: a })).join("");
  return monter([
    ["ombre", solOmbre(326, 200)], ["arriere", tete0(vent + crete + brasDroit) + girouette + volute(486, 540, 28, { suite: [[470, 580], [430, 594]], sens: -1, couleur: "#e4e7fb", e: 12 })], ["corps", trombe + tete0(corpsN + lumiereN)], ["tete", tete0(face)], ["avant", tete0(brasGauche) + poussiere + parapluie + tuile(226, 470, -20) + tuile(420, 500, 30) + tuile(396, 556, -14) + rouage(252, 540, 22, { dents: 10, h: 2 }) + pluie],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** L'incendie : une grande flamme hilare qui sort du toit d'un atelier, et ses petites. */
export function incendie() {
  const [ROUGE, ORANGE, OR, CREME] = ["#ee6352", "#ff9446", "#ffcb5c", "#fff2b8"];
  const ENCRE = "#5b2246";
  const ARDOISE = "#7276b4";
  const MUR = "#c9b4d6";
  // le feu : une masse et des langues, quatre fois, de plus en plus claires
  const langues = [[250, 300, 176, 118, 92, 18], [300, 260, 262, 44, 104, -20], [350, 250, 372, 16, 112, 22], [400, 270, 470, 92, 100, -16], [440, 330, 540, 200, 84, -14], [214, 360, 110, 236, 74, 18], [450, 400, 556, 330, 60, -12], [206, 420, 112, 372, 54, 10]];
  const masse = courbe([[190, 470], [176, 390], [196, 300], [256, 236], [330, 214], [408, 236], [462, 304], [480, 390], [462, 470], [330, 500]]);
  const feu = lueur(328, 300, 330, "#ff9a4a", 0.5) + meches(langues, ROUGE, 3, [masse]) + poser(meches(langues, ORANGE, 1, [masse]), 74, 88, 0, 0.78) + poser(meches(langues.slice(0, 6), OR, 1, [masse]), 146, 182, 0, 0.55);
  const oeilF = (x, y, s, t) => poser(feuille("M-36 -8C-20 -30 14 -34 34 -10C30 16 8 28 -10 24C-28 20 -38 8 -36 -8Z", ENCRE, 1) + feuille(disque(-7, 0, 13, 15), CREME, 0) + feuille(disque(-10, 1, 6, 8), ENCRE, 0), x, y, s < 0 ? 10 : -10, [s < 0 ? t : -t, t]);
  const gueule = "M222 366C270 388 350 388 420 356C424 404 388 444 326 446C266 446 226 412 222 366Z";
  const face = oeilF(268, 310, -1, 0.92) + poser(feuille("M-36 -8C-20 -30 14 -34 34 -10C30 16 8 28 -10 24C-28 20 -38 8 -36 -8Z", ENCRE, 1) + feuille(disque(-5, 0, 14, 16), CREME, 0) + feuille(disque(-9, 1, 6.5, 9), ENCRE, 0), 368, 304, -8, 1.08) + feuille(gueule, ENCRE, 1) + dans(gueule, feuille(courbe([[250, 460], [280, 420], [330, 408], [380, 420], [400, 460]]), ORANGE, 0) + feuille(courbe([[280, 460], [300, 434], [330, 426], [364, 436], [376, 460]]), OR, 0)) + dents([[258, 377, 13, 22, -2], [382, 372, 14, 24, 2]], "#fff6e0", 1) + feuille(lame(306, 284, 234, 250, 24, 8) + lame(334, 280, 412, 246, 26, -8), ROUGE, 1);
  const bras = meches([[206, 430, 92, 440, 58, -26], [120, 450, 74, 392, 34, 10], [116, 456, 52, 432, 30, 8], [120, 462, 56, 474, 28, -4]], ROUGE, 2) + poser(meches([[206, 430, 92, 440, 58, -26], [120, 450, 74, 392, 34, 10], [116, 456, 52, 432, 30, 8]], ORANGE, 0), 58, 134, 0, 0.7);
  // l'atelier : un toit d'ardoise crevé, une cheminée, une horloge
  const pan = "M58 538L118 430H222L240 474L262 452L284 496L312 468L338 502L362 470L386 498L412 458L430 430H532L598 538Z";
  const tuiles = (y, d) => Array.from({ length: 24 }, (_, i) => disque(46 + d + i * 25, y, 13.5, 11)).join("");
  const cheminee = volume(plaque(470, 340, 60, 130, 3), "#d98a72", { h: 2, dx: -5, dy: 0 }) + feuille([[476, 366, 22, 9], [504, 384, 20, 9], [478, 402, 20, 9], [504, 420, 20, 9]].map(([x, y, l, h]) => plaque(x, y, l, h, 2)).join(""), clair("#d98a72", 0.3), 0) + feuille(plaque(462, 328, 76, 18, 4), "#8f5a62", 1);
  const poutre = (x, l) => plaque(x, 530, l, 76, 2);
  const facade = volume(plaque(92, 520, 472, 86, 3), MUR, { h: 2, dx: -6, dy: 0 }) + feuille(poutre(92, 14) + poutre(224, 12) + poutre(418, 12) + poutre(550, 14) + plaque(92, 540, 472, 10, 1), "#8f6a86", 0);
  const toit = volume(pan, ARDOISE, { h: 3, dx: -5, dy: -7, t: 0.24, dessus: [446, 472, 498, 524].map((y, i) => feuille(tuiles(y, i % 2 ? 12 : 0), clair(ARDOISE, i % 2 ? 0.08 : 0.16), 1)).reverse().join("") });
  const fenetre = (x, y) => feuille(plaque(x - 26, y - 26, 52, 52, 6), "#8f7ab0", 1) + feuille(plaque(x - 20, y - 20, 40, 44, 3), "#ffd471", 0) + feuille(plaque(x - 2, y - 20, 4, 44, 1) + plaque(x - 20, y - 1, 40, 4, 1), "#8f7ab0", 0);
  const petite = (x, y, t, a = 0) => flamme(x, y, t, { couleurs: [ROUGE, ORANGE, OR], angle: a }) + poser(feuille(disque(-10, -28, 5, 7) + disque(8, -30, 5, 7), ENCRE, 0) + feuille("M-10 -17Q0 -10 9 -19Q4 -4 -3 -5Q-9 -8 -10 -17Z", ENCRE, 0), x, y, a, t);
  const livre = (x, y, a, t, c) => poser(volume("M0 8C-20 -8 -44 -8 -60 2L-52 -34C-36 -42 -14 -40 0 -26C14 -40 36 -42 52 -34L60 2C44 -8 20 -8 0 8Z", c, { h: 2, dx: 0, dy: -4 }) + feuille("M0 0C-18 -14 -38 -14 -52 -6L-46 -34C-34 -40 -14 -38 0 -26C14 -38 34 -40 46 -34L52 -6C38 -14 18 -14 0 0Z", "#fff6e2", 1) + plis([[-42, -26, -8, -20, 3, -4], [-44, -18, -8, -11, 3, -4], [8, -20, 42, -26, 3, -4], [8, -11, 44, -18, 3, -4]], "#cbb7c9") + feuille(fuseau(0, -26, 0, 4, 3, 0), "#cbb7c9", 0), x, y, a, t);
  const fumee = volute(580, 78, 32, { sens: 1, depart: 110, suite: [[532, 118], [482, 124], [446, 172]], couleur: "#b9a6d4", e: 30, h: 2, opacite: 1 }) + volute(66, 116, 25, { sens: -1, depart: 70, suite: [[106, 146], [146, 158], [180, 202]], couleur: "#c7b4dc", e: 24, h: 2, opacite: 1 });
  return monter([
    ["ombre", solOmbre(326, 280)], ["arriere", fumee], ["corps", poser(feu + bras, 18, -8, 0, 0.94)], ["tete", poser(face, 18, -8, 0, 0.94)], ["avant", facade + cheminee + petite(500, 334, 0.86, 4) + toit + fenetre(166, 576) + fenetre(484, 576) + petite(166, 596, 0.44, -4) + petite(150, 436, 0.7, -8) + montre(324, 572, 31, { heure: [40, -20], h: 2 }) + livre(96, 296, -18, 0.8, "#5f9f9a") + livre(562, 250, 20, 0.92, "#6c82b8") + livre(214, 70, 8, 0.6, "#a97bc4") + miettes([[150, 90, 5], [470, 60, 6], [60, 220, 5], [600, 190, 5], [420, 30, 4], [40, 360, 4]], OR, 0)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** La piste perdue : une dame de brume, un doigt sur la bouche ; sa traîne efface les pas, l'autre main tourne les pancartes. */
export function brume() {
  const BLANC = "#f0f2fe";
  const GRIS = "#cad2f3";
  const FOND = "#a6b1e2";
  const ENCRE = "#5b5fa6";
  const sentier = volume(courbe([[8, 604], [40, 582], [130, 572], [240, 580], [330, 590], [300, 614], [170, 620], [60, 618]]), "#dcbc90", { h: 1, dx: 0, dy: -5 });
  const pas = [[40, 604, -80], [76, 588, -84], [116, 606, -84]].map(([x, y, a]) => poser(feuille(disque(0, -8, 8, 12) + disque(0, 11, 6, 7), "#93705f", 0), x, y, a + 180, [0.95, 1.15])).join("");
  // le poteau indicateur, qui ne sait plus rien
  const fleche = (x, y, a, s, c) => poser(volume("M-52 -16H34L58 0L34 16H-52L-42 0Z", c, { h: 2, dx: -3, dy: -4 }) + rivet(0, 0, 3.6) + plis([[-36, -5, 10, -6, 3, 0], [-20, 6, 26, 5, 3, 0]], sombre(c, 0.24)), x, y, a, [s, 1]);
  const poteau = volume(plaque(544, 266, 20, 336, 5), P.bois, { h: 2, dx: -5, dy: 0 }) + fleche(560, 416, 14, 1, "#c99463") + fleche(546, 362, -8, -1, "#b9815a") + fleche(556, 306, -16, -1, "#d3a06c");
  // le corps : une seule traîne, des épaules au bout du chemin
  const axe = [[262, 344], [300, 416], [372, 474], [444, 520], [410, 566], [300, 580], [190, 584], [120, 566]];
  const traine = volume(boudin(axe, [176, 170, 172, 150, 96, 74, 54, 26]), GRIS, { h: 3, dx: -10, dy: -10, t: 0.18 }) + dans(boudin(axe, [176, 170, 172, 150, 96, 74, 54, 26]), feuille(ruban([[216, 300], [246, 420], [330, 500], [400, 540], [300, 566], [170, 574]], [30, 40, 44, 30, 20, 8]), BLANC, 1) + feuille(ruban([[330, 320], [372, 420], [460, 480], [490, 530]], [24, 30, 34, 10]), FOND, 0));
  const bas = volute(560, 560, 26, { sens: 1, depart: 100, suite: [[500, 592], [420, 596], [340, 588]], couleur: FOND, e: 20, h: 2, opacite: 1 }) + feuille(fuseau(250, 602, 616, 598, 34, -8), BLANC, 2) + volute(478, 562, 20, { sens: 1, depart: 110, suite: [[430, 588], [360, 600], [300, 604]], couleur: BLANC, e: 18, h: 2, opacite: 1 });
  // la chevelure : de grandes volutes que le vent emporte
  const mechesD = volute(508, 214, 46, { sens: 1, depart: 100, suite: [[440, 266], [370, 252], [310, 200]], couleur: FOND, e: 40, h: 2, opacite: 1 }) + volute(544, 106, 54, { sens: 1, depart: 110, suite: [[480, 170], [390, 176], [300, 150]], couleur: GRIS, e: 48, h: 2, opacite: 1 }) + volute(410, 58, 40, { sens: 1, depart: 110, suite: [[360, 112], [300, 124], [250, 130]], couleur: BLANC, e: 40, h: 2, opacite: 1 });
  const v = visage({ teint: "#e9ebff", forme: "fine", tour: -0.42, yeux: { iris: "#6f7fe0", ouvert: [0.56, 0.6], cils: 0.8, h: 13, l: 18, trait: ENCRE, regard: [-4, 1] }, sourcils: { couleur: FOND, e: 6, l: 40, incline: 3, arc: 8, y: -27 }, nez: "menu", bouche: { type: "demi", l: 17, levre: "#d59fc8", trait: "#8a5f9f" }, joues: 0.5 });
  const nuque = meches([[-40, -60, -74, 60, 60, -10], [30, -60, 96, 120, 90, -20], [40, -30, 130, 60, 80, -16], [10, 0, 60, 170, 80, -10]], FOND, 2, [disque(4, -34, 78, 82)]);
  const front = meches([[-30, -84, -66, 20, 34, 12], [40, -70, 78, 60, 52, -14]], GRIS, 2, ["M-66 -6C-80 -70 -50 -116 0 -118C52 -118 88 -76 78 -10C74 10 68 22 62 34C62 6 56 -20 40 -40C14 -44 -10 -58 -24 -80C-34 -56 -50 -40 -58 -30C-62 -20 -64 -12 -66 -6Z"]) + feuille(lame(-14, -110, 70, -10, 36, -24), BLANC, 1) + feuille(lame(-20, -108, -62, -24, 26, 16), BLANC, 1);
  const pose = [236, 196, -6, 1.06];
  const epaules = volume("M150 392C150 340 184 312 226 304L250 326L284 300C326 306 362 334 368 384C330 420 190 424 150 392Z", BLANC, { h: 2, dx: -7, dy: -7, t: 0.16 }) + feuille("M206 306C222 330 240 344 254 346C268 340 284 322 292 302C306 306 306 312 300 322C290 344 270 362 254 364C234 360 206 336 198 314Z", GRIS, 1);
  const manche = (d, p) => tissu(d, BLANC, p, { h: 3, t: 0.16 });
  const brasG = manche("M172 336C128 362 98 404 104 440C112 470 150 470 176 442C196 420 214 384 224 352L196 326C190 352 178 378 160 394C168 372 178 352 186 338Z", [[164, 356, 126, 442, 12, -8]]) + volume(boudin([[186, 372], [212, 322]], [32, 24]), "#e9ebff", { h: 1, dx: -3, dy: -3 }) + poing({ x: 220, y: 306, angle: 14, taille: 0.72, cote: -1, peau: "#e9ebff" }) + poser(volume(plaque(-6.5, -50, 13, 56, 6.5), "#e9ebff", { h: 1, dx: -2, dy: -2, t: 0.16 }), 216, 294, 4);
  const brasD = manche("M330 330C372 338 420 366 452 356C470 346 486 330 494 318L516 350C500 392 452 424 410 412C372 402 340 382 322 362Z", [[360, 356, 470, 372, 12, 12]]) + volume(boudin([[488, 340], [512, 322]], [28, 22]), "#e9ebff", { h: 1, dx: -3, dy: -3 }) + poing({ x: 522, y: 312, angle: 62, taille: 0.64, peau: "#e9ebff" }) + poser(volume(plaque(-6, -34, 12, 40, 6), "#e9ebff", { h: 1, dx: -2, dy: -2, t: 0.16 }), 530, 302, 34);
  const boussole = `<path d="M470 384C468 400 470 414 474 428" stroke="${P.laiton}" stroke-width="4" fill="none"/>` + poser(rouage(0, 0, 32, { dents: 14, creux: 5, moyeu: 0, h: 2 }) + feuille(disque(0, 0, 22), P.creme, 0) + feuille("M-16 9L4 -6L16 -9L-4 6Z", "#e06b6b", 0) + feuille("M-16 9L-4 6L4 -6Z", P.nuit, 0), 478, 456, 20);
  return monter([
    ["ombre", solOmbre(330, 290)], ["arriere", poteau + poser(nuque, ...pose) + mechesD], ["corps", sentier + pas + traine + epaules + poser(cou0(), 0, 0)], ["tete", poser(v.peau + v.traits + front, ...pose)], ["avant", brasD + boussole + brasG + bas + volute(74, 512, 34, { depart: 60, sens: -1, suite: [[100, 556], [150, 572], [200, 572]], couleur: BLANC, e: 18, h: 2 }) + eclat(96, 250, 11, "#ffffff") + eclat(604, 214, 9, "#ffffff") + eclat(384, 300, 8, "#ffffff")],
  ]);
}
const cou0 = () => volume("M214 262C216 290 212 304 204 314L250 344L290 312C280 300 278 284 280 262Z", "#cfd3f4", { h: 1, t: 0.12 });
