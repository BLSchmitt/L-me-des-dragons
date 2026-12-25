// Les montagnes : une averse, une éclaircie, un arc-en-ciel. La crête du milieu dort depuis si longtemps que la neige s'y est posée.
import * as S from "./style.mjs";
import { ciel, halo, nuee, poses, rai, sapin, voile } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { M, forme, trait, traitsC, aplat, place, cercle } = S;

const GRIS = { base: "#a9bfe4", ombre: "#7a90cc", clair: "#e8f4ff" };
const SAPIN = { base: "#3f8f8c", ombre: "#234f7c", clair: "#94dcb0" };
const SAPIN2 = { base: "#7ab8c4", ombre: "#5a90b8", clair: "#c4ecdc" };
const ROC = { base: "#9aa8cc", ombre: "#565f9c", clair: "#e6f0ff" };
const HERBE = { base: "#6cc09a", ombre: "#2f7f8c", clair: "#d0ffb8" };
const NEIGE = "#ffffff";

export function montagnes() {
  S.dessin();
  let fond = ciel([[0, "#5a8ad4"], [0.4, "#8fc0ec"], [0.8, "#d4f0f8"], [1, "#fff8dc"]], 330) + halo(690, 90, 330, [[0, "#fffef0"], [0.2, "#fffbd0", 0.9], [0.55, "#fff6c0", 0.35], [1, "#fff6c0", 0]]);
  // Arc-en-ciel : six rubans, pâles.
  fond += `<g fill="none" stroke-width="9" opacity=".62">${["#ff8f9c", "#ffc27a", "#fff09a", "#a4ecaa", "#8fd4ff", "#c0a8f8"].map((c, i) => `<circle cx="420" cy="400" r="${318 - i * 9}" stroke="${c}"/>`).join("")}</g>`;
  fond += rai(760, -10, 50, 560, 330, 120, "#fffbe0", 0.45) + rai(820, -10, 40, 700, 330, 110, "#fffbe0", 0.38);
  fond += nuee("-30,120! 40,104! 110,120! 180,86! 260,98! 330,60! 400,70! 460,30! 480,-30! -30,-30!", GRIS, { encre: "#6a86c4", decal: 20 }) + nuee("800,60! 850,36! 910,50! 990,30! 990,-30! 760,-30! 770,30!", GRIS, { encre: "#6a86c4", decal: 14 });

  // Cimes : trois rideaux de bleus. Au milieu, un dragon endormi sous la neige.
  const mont = (d, c, o, e, x = {}) => forme(d, c, { w: 2.8, encre: e, ombre: o, decal: 30, ...x });
  const neige = (d, e) => forme(d, NEIGE, { w: 2.4, encre: e, ombre: "#c4dcfa", decal: 9 });
  let loin = mont("200,350! 280,220! 310,240! 372,130! 410,186! 430,176! 500,290! 540,350!", "#a4c4f0", "#86a8e4", "#6f94d8") + neige("372,130! 330,204! 348,200! 356,220! 374,196! 388,214! 404,192! 418,202! 430,176! 410,186!", "#6f94d8") + mont("560,350! 640,230! 668,252! 730,140! 790,240! 818,224! 900,350!", "#a4c4f0", "#86a8e4", "#6f94d8") + neige("730,140! 692,208! 710,206! 720,226! 736,204! 752,222! 770,206!", "#6f94d8");
  loin += voile([0, 230, 960, 360], [[0, "#e6f6ff", 0], [1, "#e6f6ff", 0.8]]);
  // Le dormeur : museau à gauche, échine crénelée, queue qui redescend.
  const dormeur = "318,374! 322,352 344,338 372,330! 380,318! 392,326 410,316! 408,298! 424,308! 442,296 452,278! 462,290! 480,272 492,250! 502,266! 520,254 534,236! 544,256! 562,254 578,242! 586,264! 604,272 618,266! 624,288! 640,304 654,304! 654,322! 676,344 720,360! 740,372!";
  loin += forme(dormeur, "#7fa0dc", { w: 3.4, encre: "#4a68b8", ombre: "#6080c8", decal: 22 }) + forme("372,330! 380,318! 392,326 410,316! 408,298! 424,308! 442,296 452,278! 462,290! 480,272 492,250! 502,266! 520,254 534,236! 544,256! 562,254 578,242! 586,264! 604,272 618,266! 624,288! 640,304 620,302 606,312! 590,292 572,300! 552,278 530,296! 514,284 494,304! 476,298 456,322! 440,314 424,332! 400,328!", NEIGE, { w: 2.6, encre: "#4a68b8", ombre: "#c4dcfa", decal: 7 });
  loin += trait("364,350 378,356 394,350", [1.4, 5, 1.4], "#33489c") + trait("324,366 356,364 392,370", [1, 4, 1], "#33489c") + cercle(336, 351, 3, "#33489c") + trait("408,330 420,346 418,364", [1, 4, 1], "#5474c4") + traitsC("#5474c4", [1, 3.4, 1], "470,310 482,326 478,346", "540,300 552,320 546,344", "610,318 618,336 612,352") + traitsC("#ffffff", [1, 5, 4, 0.6], "326,340 312,326 322,310 306,294");
  loin += mont("-20,400! -20,250! 60,190! 110,240! 150,220! 240,330! 330,360! 400,400!", "#86aae4", "#6484cc", "#4a68b8") + neige("60,190! 20,222! 34,226! 44,246! 62,228! 78,246! 92,232! 110,240!", "#4a68b8") + mont("640,400! 730,350! 800,270! 836,294! 900,206! 980,270! 980,400!", "#86aae4", "#6484cc", "#4a68b8") + neige("900,206! 862,260! 880,258! 890,276! 906,256! 924,272! 944,244!", "#4a68b8");
  loin += voile([0, 310, 960, 420], [[0, "#dcf4ff", 0], [1, "#dcf4ff", 0.75]]);
  // Lac de vallée, chalet à roue, sapins lointains.
  loin += forme("400,392! 440,380 520,376 600,382 640,394! 600,408 480,410 420,404", "#d4f8ff", { w: 2.6, encre: "#5a80c4", ombre: "#8fd0f0", decal: 6 }) + forme("556,382! 558,360! 590,360! 592,382!", "#fff0dc", { w: 2.4, encre: "#4a5aa0", ombre: "#c0a0b8", decal: 5 }) + forme("548,362! 574,340! 600,362!", "#d9706a", { w: 2.4, encre: "#4a5aa0", ombre: "#94467c", decal: 5 }) + S.rouage(600, 378, 13, { dents: 9, w: 2.4 }) + aplat("568,368! 576,368! 576,378! 568,378!", "#ffe07a");
  for (const [x, y, h] of [[350, 396, 44], [372, 398, 34], [394, 398, 40], [636, 396, 40], [656, 398, 48], [680, 398, 38], [420, 392, 26], [618, 390, 28]]) loin += sapin(x, y, h, SAPIN2, { w: 2.2, encre: "#4a74a8" });

  // Gauche : rocher, sapins, téléphérique à rouages.
  let gauche = trait("146,120 420,96 700,60 980,10", [3.4, 2.4, 1.8, 1.4], "#33408c") + place(forme("-24,14! 24,14! 28,52! -28,52!", "#e2574c", { w: 4, encre: "#2c2760", ombre: "#8f2f5c", decal: 8, lumiere: "#ff9a86", lisere: 3, dedans: aplat("-18,20! -3,20! -3,36! -18,36!", "#ffe9a0") + aplat("4,20! 19,20! 20,36! 4,36!", "#ffe9a0") }) + trait("0,14 0,-8", [4, 4], "#2c2760") + S.rouage(0, -8, 11, { dents: 8, w: 3 }), { x: 640, y: 76, e: 0.9 });
  gauche += forme("112,430! 122,110! 166,110! 176,430!", M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 12, lumiere: M.bois.clair, lisere: 5, dedans: traitsC(M.bois.ombre, [4, 4], "120,180 172,240", "172,180 120,240", "118,270 174,340", "174,270 118,340") }) + S.rouage(144, 116, 42, { dents: 11, w: 5.5, bras: 5, fond: "#33408c" });
  gauche += sapin(232, 436, 190, SAPIN, { w: 5 }) + sapin(56, 440, 268, SAPIN, { w: 5.5 }) + sapin(300, 432, 104, SAPIN, { w: 4.5 });
  const roc = { m: ROC, w: 5.5, decal: 22, lisere: 7 };
  gauche += S.rocher("-30,440! -30,360! 10,340! 44,356! 60,400! 96,410! 112,440!", roc);
  let droite = S.rocher("716,440! 726,392! 752,376! 764,318! 800,300! 822,220! 868,196! 900,214! 990,190! 990,440!", { ...roc, dedans: traitsC(ROC.ombre, [1, 6, 1], "836,250 870,300 850,350", "900,230 930,300 916,380", "780,330 800,370 790,410") }) + aplat("822,220! 868,196! 900,214! 990,190! 990,214! 930,228! 912,250! 890,230! 866,240! 850,226! 832,244!", NEIGE) + trait("822,220! 868,196! 900,214! 990,190!", [5, 5, 5, 5]);
  droite += forme("752,376! 764,318! 800,300! 812,316! 790,330! 780,352!", NEIGE, { w: 4 }) + sapin(700, 440, 116, SAPIN, { w: 4.5 }) + sapin(930, 444, 214, SAPIN, { w: 5.5 }) + sapin(858, 444, 150, SAPIN, { w: 5 });

  // L'alpage : calme, mouillé, trois flaques qui rendent le ciel.
  let sol = forme("-20,430! 160,436 330,424 480,418 640,424 820,436 980,430! 980,560! -20,560!", HERBE.base, { w: 5, lumiere: HERBE.clair, lisere: 9, dedans: aplat("-20,486 220,476 480,488 740,476 980,486 980,560 -20,560", "#4aa08c") + aplat("-20,520 260,510 520,518 760,508 980,518 980,560 -20,560", HERBE.ombre) });
  const flaque = forme("-52,0 -20,-9 24,-8 54,1 26,9 -24,9", "#c4f0ff", { w: 3.4, encre: "#2f6f94", ombre: "#7ac4ec", decal: 5 }) + trait("-26,-2 0,-5 22,-3", [0.6, 3, 0.6], "#fff");
  sol += place(flaque, { x: 440, y: 452 }) + place(flaque, { x: 612, y: 466, e: 0.8 }) + place(flaque, { x: 262, y: 470, e: 0.7 }) + `<g opacity=".28">${S.trameDegradee([0, 486, 960, 540], "#1f4a7c", (x, y) => (y - 486) / 72, { pas: 16, max: 6 })}</g>`;
  sol += place(S.repete(S.herbe(0, 0, 18, "#1f6a74"), ...poses([0, 0], [200, -10, 0.8], [380, -4], [470, 12, 0.8], [90, 24, 0.8], [560, 0])), { x: 180, y: 460 });
  const edelweiss = [0, 1, 2, 3, 4].map((i) => cercle(Math.cos(i * 1.257) * 4.4, Math.sin(i * 1.257) * 3.8, 3, "#fff")).join("") + cercle(0, 0, 2.6, "#ffc93f");
  sol += place(S.repete(edelweiss, ...poses([0, 0], [30, 10, 0.8], [420, 0], [446, 14, 0.8], [590, 6], [-90, 14])), { x: 330, y: 478 });
  const pluie = S.pluie([0, 0, 960, 430], { n: 54, long: 46, angle: 108, opacite: 0.6, w: 2.6, graine: 8, couleur: "#f4fbff" });
  return [calque("ciel", fond), calque("lointain", loin), calque("gauche", gauche), calque("droite", droite), calque("sol", sol), calque("eclat", pluie)];
}
