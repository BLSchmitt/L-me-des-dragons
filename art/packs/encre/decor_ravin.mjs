// Le ravin : fin d'après-midi dorée, un camp de toile au bord du vide. La falaise de droite dort la gueule fermée.
import * as S from "./style.mjs";
import { ciel, halo, nuee, poses, voile } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, cercle } = S;

const OCRE = { base: "#eda260", ombre: "#a25a5e", clair: "#ffdc9a" };
const LOIN1 = { base: "#e3bfe0", ombre: "#b896d8" };
const LOIN2 = { base: "#eba79a", ombre: "#b0709e" };
const PRUNE = "#8a5a9c";
const TOILE = { base: "#fff0d2", ombre: "#d49a94", clair: "#ffffff" };
const strates = (c, ...l) => l.map((d) => trait(d, [1, 6, 4, 1], c)).join("");

function tente(l, h, bande) {
  return (
    forme([[-l, 0, 1], [-l * 0.52, -h * 0.5], [0, -h, 1], [l * 0.5, -h * 0.52], [l, 0, 1]], TOILE.base, { w: 5.5, ombre: TOILE.ombre, decal: 20, lumiere: TOILE.clair, lisere: 5, dedans: aplat([[-l * 0.72, 0, 1], [-l * 0.36, -h * 0.5], [0, -h, 1], [-l * 0.2, -h * 0.5], [-l * 0.44, 0, 1]], bande) + aplat([[l * 0.72, 0, 1], [l * 0.36, -h * 0.5], [0, -h, 1], [l * 0.2, -h * 0.5], [l * 0.44, 0, 1]], bande) }) +
    forme([[-l * 0.2, 0, 1], [-l * 0.04, -h * 0.62, 1], [l * 0.24, 0, 1]], "#6a3450", { w: 4.5 }) + forme([[-l * 0.04, -h * 0.62, 1], [-l * 0.2, -h * 0.26], [-l * 0.4, 0, 1], [-l * 0.18, 0, 1]], TOILE.base, { w: 4.5, ombre: TOILE.ombre, decal: 6 }) +
    trait([[0, -h], [2, -h - 34]], [6, 5])
  );
}
const fanion = (x, y, c, o) => forme([[x, y, 1], [x + 26, y + 2], [x + 54, y - 4, 1], [x + 40, y + 10, 1], [x + 52, y + 24, 1], [x + 26, y + 20], [x, y + 24, 1]], c, { w: 4.5, ombre: o, decal: 7 });

export function ravin() {
  S.dessin();
  let fond = ciel([[0, "#6fa8ea"], [0.3, "#b9cdf4"], [0.62, "#ffe0b8"], [1, "#fff2cc"]], 330) + S.lignesDeForce(610, 170, { n: 34, r0: 110, r1: 900, large: 0.035, graine: 7, opacite: 0.3 }) + halo(610, 170, 300, [[0, "#fffbe0"], [0.15, "#fff3b8", 0.95], [0.5, "#ffd98a", 0.4], [1, "#ffd98a", 0]]);
  const N = { base: "#fff8ea", ombre: "#ffc7b0", clair: "#fff" };
  fond += nuee("-60,190! 0,150! 60,120! 130,130! 180,96! 250,116! 300,160! 380,176! 420,214! 360,236! -60,240!", N, { encre: "#e29a92", decal: 20 }) + nuee("700,120! 760,92! 820,70! 890,80! 930,60! 1000,70! 1000,140! 860,146! 740,142!", N, { encre: "#e29a92", decal: 14 });
  fond += place(S.dragonLointain({ c: { base: "#b77fb4", ombre: "#94619e", clair: "#e0aed0" } }), { x: 372, y: 96, r: -6, e: 0.26 });

  // Trois rideaux de falaises, de plus en plus chauds.
  const loin1 = (d) => forme(d, LOIN1.base, { w: 2.4, encre: "#a583cc", ombre: LOIN1.ombre, decal: 12 });
  let loin = loin1("300,330! 306,246! 330,238! 372,240! 384,262! 402,264! 410,330!") + loin1("430,330! 436,268! 452,214! 470,206! 500,210! 512,262! 540,268! 548,330!") + loin1("566,330! 572,250! 640,244! 660,330!") + strates("#c3a0da", "310,266 350,270 396,276", "446,250 480,254 510,258", "446,286 490,290 540,292", "574,276 620,280 654,284");
  loin += voile([0, 250, 960, 420], [[0, "#ffe6d0", 0], [0.5, "#e6b8dc", 0.55], [1, "#8f86d8", 0.9]]);
  const loin2 = (d) => forme(d, LOIN2.base, { w: 3, encre: "#a0608e", ombre: LOIN2.ombre, decal: 18, lumiere: "#ffd0a8", lisere: 5 });
  loin += loin2("-20,420! -20,232! 90,228! 210,222! 330,232! 346,262! 372,268! 380,316! 408,330! 420,420!") + loin2("560,420! 566,340! 590,326! 596,276! 626,268! 640,238! 720,232! 980,224! 980,420!");
  loin += strates("#b9708e", "-10,280 120,284 340,288", "60,320 220,326 376,328", "604,300 700,298 820,296", "586,350 700,344 860,346");
  // Cascade, rivière, brume du fond.
  loin += forme("286,238! 306,238! 310,320 316,420! 282,420! 288,320", "#e9fbff", { w: 2.4, encre: "#7aa4d8", ombre: "#a7d4f4", decal: 7 }) + traitsC("#8fc4ec", [1, 4, 1], "294,250 296,310 294,380", "304,270 304,320 306,370");
  loin += forme("480,330! 508,344 470,362 520,384 440,420! 600,420! 566,384 512,362 530,344 492,330!", "#7fdcf0", { w: 2.4, encre: "#5a84cc", ombre: "#5fa8e4", decal: 5 }) + voile([0, 340, 960, 420], [[0, "#cdbcf4", 0], [1, "#cdbcf4", 0.55]]);
  // Pont de corde, trois voyageurs dessus.
  const pont = (dy) => `${[0, 1].map((k) => trait([[338, 238 + dy - k * 22], [410, 272 + dy - k * 20], [490, 282 + dy - k * 19], [570, 268 + dy - k * 20], [634, 240 + dy - k * 22]], [3.4, 3, 3], "#7a3f56")).join("")}`;
  loin += pont(4) + Array.from({ length: 24 }, (_, i) => { const t = (i + 0.5) / 24; const x = 338 + t * 296; const y = 242 + 4 * 46 * t * (1 - t); return trait([[x, y - 22], [x, y + 3]], [1.6, 1.6], "#7a3f56") + trait([[x - 5, y + 3], [x + 5, y + 3]], [5, 5], "#9c5a50"); }).join("");
  const voyageur = (x, y, c) => aplat([[x - 6, y, 1], [x - 4, y - 14], [x + 4, y - 14], [x + 6, y, 1]], c) + cercle(x, y - 18, 4.6, "#7a3f56");
  loin += voyageur(438, 283, "#c0506e") + voyageur(456, 287, "#5a6fc0") + voyageur(478, 289, "#8a5a9c");

  // Falaise de droite : un dragon de pierre, endormi.
  const roc = { w: 5.5, ombre: OCRE.ombre, decal: 24, lumiere: OCRE.clair, lisere: 8 };
  let cote = forme("980,96! 948,92! 930,74! 916,98! 892,96! 872,70! 862,104 836,116! 816,104! 806,126! 776,136 742,142! 722,130! 712,150! 700,160! 700,178! 722,190! 780,192! 846,196 872,218! 858,240 858,300! 842,316! 838,366! 816,380! 806,430! 980,430!", OCRE.base, { ...roc, dedans: strates("#c4756a", "866,252 910,246 980,252", "860,300 906,298 980,304", "840,346 900,342 980,348", "818,394 890,388 980,396") + strates("#c4756a", "720,162 780,160 840,156", "890,140 930,134 980,140") + trait("712,180 770,174 820,176 852,160", [3, 7, 6, 1], "#7a3a56") + aplat("722,190! 780,192! 846,196 880,226! 980,240! 980,210! 880,186 820,176 770,176 706,182!", OCRE.ombre, 'opacity=".55"') });
  cote += forme("722,190! 734,202! 760,206! 792,214! 838,218! 872,240! 880,206! 846,194 780,190!", OCRE.base, { ...roc, w: 5, decal: 9, lisere: 0 });
  cote += trait("800,142 822,132 846,136", [2, 8, 2], "#7a3a56") + trait("806,150 824,144 840,148", [1, 4, 1], "#7a3a56") + aplat(S.ovale(722, 156, 5, 4), "#7a3a56") + traits(4, "900,110 912,128 906,150") + S.fissure("936,96 930,118 942,130", 4);
  cote += S.mousse("886,92! 906,72! 944,68! 984,78! 984,104! 920,106!", { decal: 7 }) + S.liane("920,104 914,138 924,170", { taille: 8 }) + S.mousse("838,300! 850,288! 874,290! 882,304! 860,312!", { decal: 5, lisere: 3, w: 4 });

  // Falaise de gauche, basse, derrière les tentes.
  let camp = forme("-20,430! -20,196! 40,190! 60,206! 150,204! 166,226! 236,230! 250,262! 300,270! 316,330! 336,350! 340,430!", OCRE.base, { ...roc, dedans: strates("#c4756a", "-20,250 80,254 240,262", "-20,300 120,306 300,310", "0,350 160,356 330,362") });
  camp += S.mousse("30,190! 60,168! 110,166! 146,180! 164,200! 120,212! 60,212!", { decal: 8 });
  camp += place(tente(92, 158, "#5a86c8"), { x: 58, y: 420 }) + fanion(62, 230, "#5a86c8", "#33487c") + place(tente(122, 214, "#e2574c"), { x: 208, y: 430 }) + fanion(212, 184, "#ffd23a", "#d9762c") + aplat("238,186! 226,202! 236,201! 230,214! 248,196! 238,197!", ENCRE);

  // Le sol : une terrasse de sable, calme.
  let sol = forme("-20,416! 160,424 330,418 480,410 640,416 800,408 980,414! 980,560! -20,560!", "#f6c27a", { w: 5, lumiere: "#ffeab0", lisere: 8, dedans: aplat("-20,474 220,462 460,474 720,460 980,472 980,560 -20,560", "#e59a62") + aplat("-20,514 260,502 520,512 760,500 980,512 980,560 -20,560", "#c0716a") });
  sol += `<g opacity=".25">${S.trameDegradee([0, 474, 960, 540], "#7a3a6a", (x, y) => (y - 474) / 80, { pas: 16, max: 6 })}</g>`;
  sol += place(S.repete(S.herbe(0, 0, 17, "#8a6a3a"), ...poses([0, 0], [270, -10, 0.8], [420, 4, 0.8], [560, 14], [640, 40, 0.8], [140, 40, 0.8])), { x: 330, y: 446 });
  // Feu de camp, malles, théière qui siffle.
  sol += S.rocher("738,436! 752,424! 776,422! 786,436! 770,444!", { decal: 6, w: 4, m: M.pierre }) + S.rocher("806,440! 814,426! 838,424! 850,438! 836,446!", { decal: 6, w: 4, m: M.pierre });
  sol += forme("790,436! 770,410 780,384! 788,396! 796,362! 812,388 818,380! 824,410 806,436!", "#ff9a2e", { w: 4.5, ombre: "#e2502c", decal: 7, dedans: aplat("792,436! 784,416 794,396! 806,412! 812,404! 812,424 804,436!", "#ffe36b") }) + trait("760,440 800,428 838,440", [8, 9, 8], M.bois.ombre) + trait("764,428 800,440 836,428", [8, 9, 8], M.bois.base);
  sol += forme("866,382! 940,378! 944,434! 868,438!", M.bois.base, { w: 5, ombre: M.bois.ombre, decal: 10, lumiere: M.bois.clair, lisere: 4, dedans: traitsC(M.laiton.base, [8, 8], "880,380 882,438", "926,378 930,438") }) + S.montre(904, 408, 11, { heure: [5, 10], anneau: false }) + forme("882,360 878,380! 926,380! 922,360 902,350", M.cuivre.base, { w: 4.5, ombre: M.cuivre.ombre, decal: 6, lumiere: M.cuivre.vif, lisere: 3 }) + trait("880,370 866,362 862,350", [5, 6, 4]) + traitsC("#fff", [1, 5, 1], "858,340 866,326 856,312 864,298");
  sol += S.corde("-10,440 60,452 110,438", 5) + forme("104,456! 112,428! 122,456!", M.bois.base, { w: 4, ombre: M.bois.ombre, decal: 3 });
  const braises = [[770, 340, 3], [812, 320, 2.6], [790, 290, 2.2], [830, 350, 2.4], [752, 306, 2]].map(([x, y, r]) => cercle(x, y, r * 1.4, "#ffe27a")).join("");
  return [calque("ciel", fond), calque("lointain", loin), calque("droite", cote), calque("camp", camp), calque("sol", sol), calque("eclat", braises)];
}
