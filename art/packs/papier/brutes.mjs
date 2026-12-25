// Les grosses brutes, par deux : les ogres voleurs de relique, les grolls au grand nez.
import {
  P, bourrelet, clair, courbe, couture, dans, disque, eclat, feuille, fuseau, grosOeil, herbe, lame, meches, mix, plaque, poser, rivet, rocher, rouage, ruban, sangle, sombre, tissu, volume, volute, flamme,
} from "./style.mjs";
import { cadrer, cercle, dents, doigts, lueur, membre, miettes, monter, pied, plis, pogne, solOmbre } from "./bestiaire.mjs";

/** Deux ogres en fuite : le gros a gardé la massue, le petit la relique, et la marmite sur la tête. */
export function ogres() {
  const [OLIVE, BRIQUE] = ["#a3b374", "#d99773"];
  const VENTRE = "#cdd3a0";
  // ---------------- le gros
  const corps = courbe([[262, 566], [240, 480], [250, 380], [296, 296], [380, 254], [476, 262], [556, 320], [590, 420], [584, 520], [548, 578], [410, 592]]);
  const pagne = tissu("M250 484C330 520 500 520 588 476L600 552L566 536L548 582L508 548L474 590L436 554L398 592L362 554L326 586L298 548L262 572Z", "#8d5a72", [[330, 508, 324, 570, 14, 4], [470, 512, 476, 576, 14, -4]], { h: 2 }) + sangle([[246, 474], [330, 506], [420, 514], [510, 502], [592, 464]], 26, { boucle: 1 }) + piece0(520, 536, 14, "#d9a653");
  const jambes = [[330, 586], [506, 586]].map(([x, y], i) => volume(courbe([[x - 54, 604], [x - 52, 550], [x, 526], [x + 50, 550], [x + 54, 604]]), sombre(OLIVE, i ? 0.12 : 0.02), { h: 2 }) + pied(x - 8, y + 18, 1.5, OLIVE)).join("");
  const tronc = volume(corps, OLIVE, { h: 3, dx: -13, dy: -12, t: 0.24 }) + dans(corps, feuille(courbe([[262, 600], [256, 480], [300, 396], [392, 372], [486, 402], [520, 490], [500, 600]]), VENTRE, 1) + feuille(disque(362, 470, 7, 9), sombre(VENTRE, 0.4), 0) + plis([[300, 340, 372, 352, 8, 10], [420, 352, 500, 336, 8, 10], [552, 420, 560, 480, 7, -6]], sombre(OLIVE, 0.3)));
  // la massue : un tronc d'arbre et le rouage d'un moulin planté dedans
  const massue = poser(volume("M-20 110L-26 -60C-40 -110 -56 -150 -48 -204C-34 -236 34 -238 50 -204C58 -150 40 -110 28 -60L20 110Z", "#9a6a4d", { h: 3, dx: -9, dy: -5, t: 0.28 }) + plis([[-26, -190, -14, -60, 8, 5], [16, -196, 10, -80, 7, -5]], sombre("#9a6a4d", 0.4)) + feuille(disque(0, -214, 42, 14), "#d9ae7f", 1) + feuille(disque(0, -214, 26, 8) + disque(0, -214, 20, 5.5), sombre("#d9ae7f", 0.3), 0) + rouage(6, -146, 40, { dents: 12, rayons: 4, h: 3 }) + rivet(6, -146, 6) + feuille(lame(44, -120, 84, -146, 22, -6), "#9a6a4d", 2) + feuille(lame(82, -146, 104, -140, 18, -6) + lame(80, -146, 92, -168, 16, 4), "#8fbf7c", 1), 550, 330, 9);
  const brasD = membre([[540, 306], [606, 356], [590, 430]], [84, 76, 60], sombre(OLIVE, 0.04), { h: 3, dx: -8, dy: -8 }) + cercle(596, 410, 66, 20, P.cuir, 8);
  const poingD = pogne({ x: 584, y: 440, angle: 12, taille: 1.5, peau: OLIVE });
  const oreille = (x, y, m, c, t = 1) => poser(volume("M-6 -22C24 -34 62 -30 92 -6C70 0 58 14 38 22C18 28 0 24 -10 14Z", c, { h: 2, dx: -4, dy: -5 }) + feuille("M6 -10C26 -18 46 -14 64 -4C46 0 34 10 14 10Z", mix(c, "#d9707a", 0.5), 0) + feuille(disque(64, 8, 11) + disque(64, 8, 6), P.laiton, 1), x, y, m < 0 ? 10 : 6, [m * t, t]);
  const teteG = (() => {
    const crane = courbe([[246, 208], [252, 140], [300, 96], [372, 88], [432, 124], [450, 200], [440, 268], [388, 312], [300, 312], [252, 272]]);
    const machoire = volume(courbe([[222, 262], [280, 280], [350, 278], [422, 256], [452, 240], [456, 292], [416, 342], [336, 358], [262, 344], [224, 306]]), clair(OLIVE, 0.1), { h: 2, dx: -7, dy: -7, t: 0.2 });
    return (
      oreille(262, 196, -1, sombre(OLIVE, 0.14), 0.9) + oreille(438, 180, 1, OLIVE, 1.1) + meches([[330, 100, 300, 26, 30, -10], [344, 98, 344, 14, 32, 4], [360, 100, 396, 32, 30, 10]], "#5d3f52", 2) + feuille(plaque(322, 84, 48, 18, 6), P.laiton, 1) + volume(crane, OLIVE, { h: 3, dx: -10, dy: -9, t: 0.22 }) + feuille(courbe([[236, 262], [300, 256], [380, 254], [440, 238], [420, 268], [340, 290], [262, 282]]), "#5b2a44", 0) + machoire +
      dents([[262, 288, 15, -46, -5], [404, 270, 17, -52, 5]], "#fff3df", 2) + dents([[300, 288, 9, -16], [326, 288, 9, -14], [354, 284, 9, -16]], "#fff3df", 1) +
      grosOeil({ x: 292, y: 194, r: 27, iris: "#e0a83a", teint: OLIVE, ouvert: 0.7, penche: 6, regard: [-9, 3], pupille: 0.4 }) + grosOeil({ x: 372, y: 188, r: 31, iris: "#e0a83a", teint: OLIVE, ouvert: 0.66, penche: -8, regard: [-11, 4], pupille: 0.4 }) +
      volume(courbe([[262, 172], [300, 158], [338, 178], [380, 146], [424, 150], [420, 172], [378, 174], [344, 200], [326, 202], [300, 182], [266, 190]]), "#5d3f52", { h: 1, dx: -3, dy: -4 }) + volume(courbe([[312, 204], [336, 198], [358, 218], [360, 244], [332, 254], [296, 250], [288, 230]]), mix(OLIVE, "#d98a6a", 0.4), { h: 2, dx: -5, dy: -6 }) + feuille(disque(308, 244, 7, 5) + disque(338, 246, 7, 5), sombre(OLIVE, 0.6), 0) + feuille("M276 326L296 322L292 330L312 330L290 338L294 332Z", sombre(OLIVE, 0.4), 0));
  })();
  const brasG = membre([[300, 326], [236, 356], [214, 414]], [78, 66, 54], OLIVE, { h: 2, dx: -7, dy: -7 });
  // ---------------- le petit
  const petit = (() => {
    const c2 = courbe([[72, 574], [50, 500], [60, 420], [112, 380], [188, 378], [240, 420], [252, 500], [232, 574], [150, 592]]);
    const culotte = tissu("M54 516C110 546 196 546 252 512L250 580L214 566L190 592L156 570L122 594L92 568L62 584Z", "#5f8c8e", [[110, 540, 108, 580, 10, 3]], { h: 2 }) + feuille(ruban([[52, 510], [100, 530], [152, 536], [204, 530], [254, 506]], 15), "#e5c394", 1);
    const j = [[104, 600], [196, 600]].map(([x, y]) => pied(x + 4, y + 6, 1.35, BRIQUE)).join("");
    const crane = courbe([[72, 338], [74, 284], [110, 250], [170, 246], [222, 276], [232, 336], [212, 390], [150, 408], [92, 388]]);
    const marmite = poser(volume("M-96 10C-100 -58 -64 -94 0 -94C64 -94 100 -58 96 10Z", "#6f75a6", { h: 3, dx: -8, dy: -7, t: 0.26 }) + feuille(ruban([[-104, 6], [0, 18], [104, 6]], 20), clair("#6f75a6", 0.16), 2) + feuille(fuseau(-70, -20, -36, -78, 13, -8), clair("#6f75a6", 0.55), 0) + feuille(disque(-92, -34, 15) + disque(-92, -34, 9), P.fer, 1) + feuille(disque(94, -34, 15) + disque(94, -34, 9), P.fer, 1) + [-60, -20, 22, 62].map((x) => rivet(x, 12 - Math.abs(x) * 0.05, 4)).join("") + poser(feuille(plaque(-5, -70, 10, 72, 4), P.bois, 1) + feuille(disque(0, -76, 17, 13), P.bois, 1), 30, -88, 28), 152, 284, -7);
    const tt =
      oreille(84, 330, -1, sombre(BRIQUE, 0.14), 0.7) + oreille(224, 326, 1, BRIQUE, 0.76) + volume(crane, BRIQUE, { h: 3, dx: -8, dy: -7, t: 0.22 }) + grosOeil({ x: 112, y: 324, r: 21, iris: "#6fb0a8", teint: BRIQUE, ouvert: 0.94, regard: [-6, 2], pupille: 0.42, poche: false }) + grosOeil({ x: 172, y: 320, r: 25, iris: "#6fb0a8", teint: BRIQUE, ouvert: 0.94, regard: [-8, 2], pupille: 0.42, poche: false }) +
      feuille("M80 362Q140 384 208 352Q206 392 150 398Q96 398 80 362Z", "#5b2a44", 0) + dents([[92, 370, 9, 14], [116, 374, 8, 11], [176, 370, 9, 13], [146, 396, 11, -18], [120, 392, 9, -15]], "#fff3df", 1) + feuille("M168 384C184 384 196 376 200 388C204 404 184 410 176 398Z", "#ec8583", 1) + volume(courbe([[126, 338], [142, 328], [162, 340], [166, 358], [142, 366], [118, 358]]), mix(BRIQUE, "#c9595a", 0.36), { h: 2, dx: -4, dy: -5 }) + marmite;
    // la relique d'Eleniusos : un petit reliquaire d'or, son œil vert
    const relique = lueur(118, 474, 86, "#ffe08a", 0.8) + poser(volume("M-36 46V-14C-36 -44 -18 -60 0 -72C18 -60 36 -44 36 -14V46Z", "#f1bd4c", { h: 3, dx: -5, dy: -5, t: 0.24 }) + feuille("M-24 38V-12C-24 -32 -12 -42 0 -50C12 -42 24 -32 24 -12V38Z", sombre("#f1bd4c", 0.4), 0) + lueur(0, 0, 40, "#74e3a4", 0.9) + feuille("M0 -30L16 -4L0 26L-16 -4Z", "#74e3a4", 1) + feuille("M0 -30L0 26L-16 -4Z", "#d6ffe6", 0) + volume(plaque(-44, 42, 88, 16, 5), "#f1bd4c", { h: 2, dx: -2, dy: -4 }) + feuille(disque(0, -80, 9) + disque(0, -80, 4), P.laiton, 1) + rivet(-30, -4, 3) + rivet(30, -4, 3) + rivet(-30, 24, 3) + rivet(30, 24, 3), 112, 474, -10);
    return j + volume(c2, BRIQUE, { h: 3, dx: -10, dy: -9, t: 0.24 }) + culotte + membre([[222, 420], [262, 474], [196, 512]], [56, 50, 40], sombre(BRIQUE, 0.04), { h: 3 }) + relique + doigts(160, 478, -12, BRIQUE, { n: 4, l: 38 }) + membre([[84, 418], [44, 466], [64, 516]], [52, 48, 40], BRIQUE, { h: 3 }) + doigts(76, 486, 10, BRIQUE, { n: 4, l: 38 }) + tt;
  })();
  return monter(cadrer([
    ["ombre", solOmbre(330, 300)], ["arriere", massue + brasD + poingD], ["corps", jambes + tronc + pagne + brasG], ["tete", teteG], ["avant", petit + herbe(300, 610, 0.8) + miettes([[30, 420, 4], [48, 392, 5], [226, 452, 4]], "#ffe08a", 0) + eclat(66, 420, 10, "#fff3b0")],
  ], 4, 44, 0.93));
}
const piece0 = (x, y, r, c) => feuille(plaque(x - r, y - r, r * 2, r * 2, 3), c, 1) + couture(`M${x - r + 4} ${y - r + 4}H${x + r - 4}V${y + r - 4}H${x - r + 4}Z`, sombre(c, 0.45), 2);

// ---------------------------------------------------------------------------------------------------
/** Les deux grolls : tout en nez, la frange sur les yeux ; l'un flaire la piste, l'autre a un mouton sous le bras. */
export function grolls() {
  const [MAUVE, ARDOISE] = ["#bb98bd", "#8fa3c2"];
  const POIL = "#6b4f79";
  const POIL2 = "#4f5a8c";
  // un nez de groll : le bout en (0, 0), la racine vers le haut à droite
  const nezG = (c, t, a, x, y) => poser(volume(courbe([[104, -104], [130, -88], [124, -40], [98, 8], [62, 46], [6, 58], [-42, 38], [-54, -6], [-30, -46], [18, -60], [62, -78]]), c, { h: 3, dx: -10, dy: -10, t: 0.22 }) + feuille(disque(-14, 34, 17, 11) + disque(38, 34, 19, 12), sombre(c, 0.6), 0) + feuille(fuseau(-34, -4, 24, -44, 15, -8), clair(c, 0.5), 0) + plis([[78, -62, 108, -36, 7, 5], [88, -80, 118, -58, 7, 5]], sombre(c, 0.3)) + volume(disque(58, -32, 10, 9), sombre(c, 0.06), { h: 1, dx: -2, dy: -3 }), x, y, a, t);
  const cristal = (x, y, l, h, a, c) => poser(feuille(`M${-l / 2} 0L${-l / 2} ${-h * 0.7}L0 ${-h}L${l / 2} ${-h * 0.66}L${l / 2} 0Z`, c, 1) + feuille(`M${-l / 2} 0L${-l / 2} ${-h * 0.7}L0 ${-h}L${-l * 0.08} 0Z`, clair(c, 0.55), 0), x, y, a);
  // ---------------- celui de derrière, debout, content de lui
  const grand = (() => {
    const c = courbe([[330, 580], [312, 470], [320, 360], [364, 270], [450, 232], [540, 262], [588, 350], [594, 470], [572, 580], [450, 598]]);
    const corps = volume(c, ARDOISE, { h: 3, dx: -13, dy: -11, t: 0.24 }) + dans(c, feuille(courbe([[330, 610], [330, 480], [370, 400], [440, 384], [510, 410], [536, 500], [524, 610]]), clair(ARDOISE, 0.26), 1) + plis([[370, 470, 470, 474, 8, 12], [382, 510, 462, 512, 7, 10]], sombre(ARDOISE, 0.12)));
    const jam = [[388, 602], [528, 602]].map(([x, y]) => volume(courbe([[x - 48, 604], [x - 46, 552], [x, 530], [x + 46, 552], [x + 48, 604]]), sombre(ARDOISE, 0.08), { h: 2 }) + pied(x - 8, y + 6, 1.5, ARDOISE)).join("");
    const pagne = tissu("M314 500C390 536 520 536 594 496L606 566L570 548L548 590L510 556L470 594L430 558L392 588L358 552L318 574Z", "#c98a5a", [[400, 526, 396, 578, 12, 3], [500, 528, 506, 578, 12, -3]], { h: 2 }) + feuille(ruban([[312, 494], [380, 520], [452, 528], [530, 518], [598, 488]], 16), "#8d5a4a", 1) + feuille(plaque(420, 512, 56, 32, 12), "#fff3df", 1) + feuille(disque(422, 520, 9) + disque(422, 536, 9) + disque(474, 520, 9) + disque(474, 536, 9), "#fff3df", 0);
    const crane = courbe([[356, 226], [360, 150], [410, 100], [480, 98], [532, 142], [540, 220], [506, 282], [430, 296], [376, 274]]);
    const oreille = volume("M-6 -26C26 -46 66 -38 84 -4C76 26 40 40 6 28Z", ARDOISE, { h: 2, dx: -5, dy: -5 }) + feuille("M8 -14C28 -26 50 -20 62 -2C52 14 30 20 12 14Z", "#c992a8", 0);
    const bougie = poser(volume(plaque(-15, -44, 30, 48, 7), "#fff3df", { h: 2, dx: -4, dy: -2 }) + feuille("M-15 -36C-19 -22 -12 -14 -8 -26C-6 -10 2 -12 4 -28C8 -18 15 -22 15 -36Z", "#ffffff", 1) + lueur(0, -66, 52, "#ffdf8a", 0.9) + flamme(0, -44, 0.42, { h: 1 }), 462, 94, 4);
    const tt =
      poser(oreille, 524, 200, 0) + bougie + volume(crane, ARDOISE, { h: 3, dx: -10, dy: -9, t: 0.22 }) + feuille("M372 262C420 290 480 286 524 246C524 296 480 322 430 318C396 314 376 294 372 262Z", "#4a2a52", 0) + dents([[398, 275, 13, 24, -2], [442, 281, 11, 16], [494, 268, 14, 26, 2], [456, 317, 12, -20]], "#fff3df", 1) + nezG(mix(ARDOISE, "#e58a96", 0.55), 1.06, -8, 336, 236) +
      // la frange : on devine deux lueurs dessous
      feuille(disque(468, 200, 7) + disque(508, 194, 8), "#ffe9a0", 0) + meches([[470, 100, 372, 152, 40, 18], [474, 100, 396, 190, 44, 14], [480, 98, 436, 206, 44, 8], [488, 98, 478, 210, 44, -6], [494, 100, 524, 202, 40, -12], [496, 102, 552, 170, 34, -14]], POIL2, 2) + feuille(lame(476, 104, 416, 180, 14, 10) + lame(492, 104, 506, 184, 14, -6), clair(POIL2, 0.24), 0) + feuille(ruban([[404, 112], [456, 98], [520, 118]], 14), P.cuir, 1);
    // le mouton, qui rumine
    const mouton = poser(
      bourrelet([[-66, 0], [-44, -28], [-10, -38], [26, -36], [58, -20], [70, 8], [50, 30], [14, 38], [-24, 36], [-54, 24], [0, 0], [30, 4], [-30, 4]], [27, 34], "#fbf3ea", { h: 3, graine: 5 }) + bourrelet([[-50, -20], [-16, -34], [22, -32]], [14, 20], "#ffffff", { h: 0, graine: 3 }) + [[-34, 56], [-8, 62], [28, 60], [50, 52]].map(([x, y]) => feuille(plaque(x, y - 14, 13, 34, 5), "#6a5a78", 1)).join("") +
        poser(volume(courbe([[-26, -30], [0, -38], [22, -26], [24, 6], [10, 34], [-14, 36], [-30, 10]]), "#7a688c", { h: 2, dx: -4, dy: -4 }) + feuille(lame(18, -20, 52, -8, 20, -4) + lame(-20, -22, -48, -8, 18, 4), "#7a688c", 1) + feuille(disque(-14, -6, 8) + disque(10, -7, 8), "#fffdf5", 0) + feuille(disque(-15, -4, 3.4) + disque(9, -5, 3.4), "#2c1c38", 0) + bourrelet([[-14, -34], [2, -40], [16, -32]], [11, 13], "#fbf3ea", { h: 1 }) + feuille(fuseau(-16, 18, 10, 18, 5, 4), "#3f3352", 0) + feuille(lame(-14, 20, -44, 26, 8, 4) + lame(-44, 26, -54, 16, 10, 0), "#8fbf7c", 1), -84, -12, -4),
      560, 430, 8, 0.86);
    const brasD = membre([[556, 300], [616, 372], [600, 462], [540, 478]], [78, 72, 60, 48], ARDOISE, { h: 3, dx: -8, dy: -8 }) + doigts(520, 462, 0, ARDOISE, { l: 44, e: 16 });
    const brasG = membre([[356, 316], [296, 372], [300, 452]], [70, 62, 54], sombre(ARDOISE, 0.08), { h: 2 });
    return brasG + jam + corps + pagne + tt + mouton + brasD + cristal(540, 268, 24, 54, 24, "#9be0e2") + cristal(562, 284, 18, 38, 40, "#c0a6ee");
  })();
  // ---------------- celui de devant : plié en deux, le nez au ras du sol
  const flaireur = (() => {
    const c = courbe([[150, 420], [196, 336], [276, 300], [346, 326], [386, 400], [392, 500], [372, 580], [270, 592], [214, 566], [204, 500], [160, 480]]);
    const jam = membre([[336, 500], [308, 548], [322, 580]], [96, 76, 54], sombre(MAUVE, 0.08), { h: 2 }) + pied(312, 608, 1.45, MAUVE);
    const corps = volume(c, MAUVE, { h: 3, dx: -12, dy: -11, t: 0.24 }) + [[250, 318, 16, 34, -20], [286, 306, 20, 46, -6], [324, 320, 16, 34, 14]].map(([x, y, l, h, a]) => cristal(x, y, l, h, a, "#9be0e2")).join("") + tissu("M212 500C270 530 340 526 396 486L404 560L366 548L346 588L306 560L270 592L236 560L210 566Z", "#6f8f7f", [[300, 524, 298, 576, 11, 3]], { h: 2 }) + feuille(ruban([[206, 494], [270, 520], [340, 514], [398, 480]], 15), "#8d5a4a", 1);
    const loinB = membre([[180, 430], [120, 500], [126, 566]], [64, 56, 46], sombre(MAUVE, 0.16), { h: 2 }) + pied(120, 604, 1.2, sombre(MAUVE, 0.12));
    const crane = courbe([[104, 400], [116, 336], [166, 300], [226, 310], [258, 360], [252, 424], [204, 464], [140, 456]]);
    const oreille = poser(volume("M-6 -26C26 -46 66 -38 84 -4C76 26 40 40 6 28Z", MAUVE, { h: 2, dx: -5, dy: -5 }) + feuille("M8 -14C28 -26 50 -20 62 -2C52 14 30 20 12 14Z", "#d98a9c", 0), 236, 356, -26, 0.95);
    const tt = oreille + volume(crane, MAUVE, { h: 3, dx: -9, dy: -8, t: 0.22 }) + feuille("M120 440C156 462 200 460 236 430C234 472 200 492 160 486C134 480 120 464 120 440Z", "#4a2a52", 0) + dents([[148, 454, 11, 20, -2], [212, 450, 12, 22, 2], [180, 485, 11, -18]], "#fff3df", 1) + nezG(mix(MAUVE, "#ea7f86", 0.6), 1.1, -20, 74, 474) + feuille(disque(192, 388, 6) + disque(224, 384, 7), "#ffe9a0", 0) + meches([[186, 300, 108, 350, 36, 16], [190, 300, 126, 388, 38, 12], [196, 300, 160, 396, 38, 8], [202, 300, 198, 398, 38, -4], [208, 302, 238, 388, 36, -12], [208, 304, 268, 352, 32, -14]], POIL, 2) + feuille(lame(192, 306, 144, 372, 12, 8) + lame(204, 306, 218, 374, 12, -5), clair(POIL, 0.26), 0);
    const pres = membre([[350, 372], [372, 470], [300, 520]], [74, 66, 50], MAUVE, { h: 3, dx: -8, dy: -7 }) + cercle(334, 504, 60, 18, P.cuir, 58) + doigts(286, 508, 8, MAUVE, { l: 44, e: 16 });
    return loinB + jam + corps + tt + pres;
  })();
  // l'odeur qu'il suit
  const odeur = [[34, 470, 15, 1, [[52, 500], [40, 530]]], [30, 392, 12, -1, [[14, 420], [26, 446]]]].map(([x, y, r, s, suite]) => volute(x, y, r, { sens: s, suite, couleur: "#fff6df", e: 7 })).join("");
  const traces = [[36, 600], [70, 608]].map(([x, y]) => feuille(disque(x, y, 11, 5) + disque(x - 11, y - 5, 3.4, 2.4) + disque(x - 3, y - 8, 3.4, 2.4) + disque(x + 6, y - 7, 3.4, 2.4), "#7a688c", 0, 'opacity=".7"')).join("");
  return monter(cadrer([
    ["ombre", solOmbre(330, 300)], ["arriere", grand], ["avant", traces + flaireur + odeur + rocher(214, 612, 40, 20, { graine: 6, couleur: "#a9a3c4" }) + herbe(436, 610, 0.7, "#86ab83")],
  ], 10, 36, 0.94));
}
