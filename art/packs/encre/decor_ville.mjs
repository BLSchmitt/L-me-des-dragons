// La ville : l'heure où l'on allume. Les toits montent vers la tour de l'horloge, un chat garde la cheminée.
import * as S from "./style.mjs";
import { ciel, etoiles, halo, nuee } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traitsC, aplat, place, ellipse } = S;

const TUILE = { base: "#7a5aa8", ombre: "#45307c", clair: "#c79ae0" };
const TUILE2 = { base: "#c2607e", ombre: "#74346a", clair: "#ff9f9c" };
const MUR = { base: "#f0b89a", ombre: "#a86a92", clair: "#ffe0b8" };
const LUEUR = "#ffe07a";
const SOIR = "#6a4a9c";
const fen = (x, y, l, h, w = 4.5) => forme([[x, y + h * 0.2, 1], [x + l / 2, y - h * 0.06], [x + l, y + h * 0.2, 1], [x + l, y + h, 1], [x, y + h, 1]], LUEUR, { w, ombre: "#ffae52", decal: l * 0.2, dedans: trait([[x + l / 2, y], [x + l / 2, y + h]], [w * 0.8, w * 0.8]) + trait([[x, y + h * 0.56], [x + l, y + h * 0.56]], [w * 0.8, w * 0.8]) });
const rangs = (c, ...l) => l.map((d) => trait(d, [3, 3.4, 3], c)).join("");

export function ville() {
  S.dessin();
  let fond = ciel([[0, "#4a44b4"], [0.3, "#9a62d0"], [0.58, "#f58ab4"], [0.82, "#ffbe8a"], [1, "#fff0b0"]], 350) + etoiles([0, 0, 960, 130], 34, 4, "#fff4d8") + halo(470, 330, 330, [[0, "#fffbe0"], [0.14, "#fff3b0", 0.95], [0.45, "#ffd08a", 0.5], [1, "#ffb08a", 0]]);
  const N = { base: "#ffc3b4", ombre: "#d57fc0", clair: "#fff0c8" };
  fond += nuee("230,216! 270,196! 320,190! 356,172! 410,176! 452,158! 506,170! 560,164! 604,182! 660,186! 700,206! 640,214! 560,212! 480,216! 400,212! 310,218!", N, { encre: "#b8649e", decal: 9, g: 0.3 }) + nuee("540,104! 580,86! 622,82! 660,64! 706,68! 748,58! 790,76! 830,82! 860,100! 810,110! 740,106! 660,112! 600,108!", { base: "#d891d8", ombre: "#9a62c8", clair: "#ffc8d8" }, { encre: "#8a50b0", decal: 8, g: 0.3 });
  // Dirigeable : vessie rayée, nacelle.
  const dirigeable = forme("-78,0 -50,-26 10,-32 60,-18 82,0 60,16 6,24 -50,18", "#ffe3b0", { w: 3.4, encre: SOIR, ombre: "#e08a9c", decal: 13, dedans: aplat("-20,-34! 4,-34! 8,28! -16,26!", "#e2574c") }) + forme("-24,30! 24,30! 18,44! -18,44!", M.bois.base, { w: 3, encre: SOIR, ombre: M.bois.ombre, decal: 4 }) + forme("66,-8! 96,-26! 92,0! 98,20! 68,8!", "#e2574c", { w: 3, encre: SOIR, ombre: "#8f2f5c", decal: 5 }) + traitsC(SOIR, [2, 2], "-20,22 -20,30", "20,22 20,30");
  fond += place(dirigeable, { x: 392, y: 104, r: -4, e: 0.72 });

  // Deux rangs de toits à contre-jour, percés de lumières.
  const rang = (d, c, enc, o) => forme(d, c, { w: 2.6, encre: enc, ombre: o, decal: 10 });
  let loin = rang("-20,420! -20,300! 40,300! 60,276! 82,300! 150,302! 170,250! 178,214! 186,250! 204,302! 262,300! 286,272! 310,300! 350,304! 366,282! 384,304! 430,306! 440,268! 446,236! 452,268! 462,306! 520,304! 536,284! 556,306! 600,300! 624,270! 650,300! 720,300! 980,290! 980,420!", "#d47ab8", "#a4549e", "#b05cac");
  loin += `<g>${[[70, 316], [128, 318], [280, 318], [372, 322], [446, 290], [540, 322], [628, 316], [500, 326]].map(([x, y]) => aplat([[x, y, 1], [x + 8, y, 1], [x + 8, y + 11, 1], [x, y + 11, 1]], LUEUR)).join("")}</g>`;
  loin += rang("300,440! 300,350! 330,318! 362,350! 372,350! 372,330! 384,330! 384,350! 430,352! 456,326! 486,352! 520,350! 552,312! 590,350! 604,350! 604,322! 618,322! 618,350! 680,350! 680,440!", "#9a5cb4", "#6a3f96", "#7a48a0") + [[322, 362], [348, 366], [448, 362], [462, 362], [546, 352], [562, 352], [636, 366], [402, 372], [512, 374], [590, 376]].map(([x, y]) => aplat([[x, y, 1], [x + 9, y, 1], [x + 9, y + 13, 1], [x, y + 13, 1]], LUEUR)).join("");
  loin += traitsC("#ffd8d0", [1, 7, 5, 0.6], "378,326 386,306 374,288 384,266", "611,318 620,298 606,280 618,256");

  // Droite : la tour de l'horloge.
  let droite = place(S.dragonLointain({ c: { base: "#ffc94d", ombre: "#d07a2e", clair: "#fff0a0" }, w: 12 }), { x: 803, y: 37, e: 0.21 }) + forme("728,440! 734,226! 872,226! 878,440!", MUR.base, { w: 5.5, ombre: MUR.ombre, decal: 26, lumiere: MUR.clair, lisere: 7, dedans: traitsC(MUR.ombre, [4, 4], "740,330 786,330", "820,352 870,352", "744,380 790,380", "836,310 872,310") });
  droite += forme("714,206! 890,206! 884,226! 720,226!", MUR.base, { w: 5.5, ombre: MUR.ombre, decal: 8, lumiere: MUR.clair, lisere: 4 }) + forme("714,208! 764,148 802,54! 838,148 892,208!", TUILE.base, { w: 5.5, ombre: TUILE.ombre, decal: 24, lumiere: TUILE.clair, lisere: 7, dedans: rangs(TUILE.ombre, "774,128 804,134 832,128", "754,166 804,174 852,166") }) + trait("802,58 802,38", [6, 5]);
  droite += halo(802, 276, 84, [[0, "#fff3b0", 0.9], [0.55, "#ffd86a", 0.45], [1, "#ffd86a", 0]]) + S.montre(802, 276, 42, { heure: [7, 20], anneau: false }) + fen(782, 338, 40, 62);
  droite += forme("868,440! 868,316! 990,316! 990,440!", MUR.base, { w: 5.5, ombre: MUR.ombre, decal: 14 }) + fen(906, 342, 40, 56) + forme("846,322! 888,236! 990,232! 990,326!", TUILE2.base, { w: 5.5, ombre: TUILE2.ombre, decal: 18, lumiere: TUILE2.clair, lisere: 6, dedans: rangs(TUILE2.ombre, "876,266 990,264", "862,294 990,292") }) + forme("920,240! 922,180! 958,180! 960,240!", "#d9785a", { w: 5, ombre: "#8f3a5a", decal: 9, lumiere: "#ffb08a", lisere: 4 }) + forme("914,168! 964,168! 964,184! 914,184!", "#d9785a", { w: 5, ombre: "#8f3a5a", decal: 5 });

  // Gauche : grand toit, lucarne, linge, chat.
  let gauche = forme("-30,440! -30,300! 236,300! 236,440!", MUR.base, { w: 5.5, ombre: MUR.ombre, decal: 16, lumiere: MUR.clair, lisere: 6, dedans: traitsC("#8a4a6a", [11, 11], "-30,366 236,366", "70,300 70,440", "170,300 170,440") }) + fen(98, 312, 44, 44) + fen(10, 384, 40, 50) + fen(98, 384, 44, 50) + fen(188, 384, 34, 50);
  gauche += forme("-30,312! -30,150! 40,130! 176,136! 268,312!", TUILE2.base, { w: 5.5, ombre: TUILE2.ombre, decal: 26, lumiere: TUILE2.clair, lisere: 8, dedans: rangs(TUILE2.ombre, "-30,170 80,174 194,170", "-30,206 100,210 214,206", "-30,244 110,248 234,244", "-30,280 120,284 254,280") + rangs(TUILE2.ombre, "20,172 14,206", "110,174 114,208", "150,210 160,246", "60,210 58,246", "20,248 14,282", "200,248 212,282") });
  gauche += forme("56,262! 56,206! 104,166! 150,206! 150,262!", MUR.base, { w: 5, ombre: MUR.ombre, decal: 10 }) + fen(82, 204, 42, 50) + forme("42,212! 104,156! 164,212! 150,218! 104,178! 58,218!", TUILE.base, { w: 5, ombre: TUILE.ombre, decal: 6, lumiere: TUILE.clair, lisere: 4 });
  gauche += forme("170,160! 172,78! 218,78! 222,214!", "#d9785a", { w: 5.5, ombre: "#8f3a5a", decal: 12, lumiere: "#ffb08a", lisere: 5, dedans: traitsC("#8f3a5a", [3, 3], "172,104 220,104", "172,130 220,130", "174,156 220,156", "196,78 196,104", "186,104 186,130", "208,104 208,130") }) + forme("162,62! 228,62! 228,82! 162,82!", "#d9785a", { w: 5, ombre: "#8f3a5a", decal: 6, lumiere: "#ffb08a", lisere: 4 });
  gauche += forme("178,62! 176,40 186,28 184,16! 194,22 202,14! 204,30 214,44 212,62!", "#3a2a6a", { w: 4, ombre: ENCRE, decal: 6 }) + trait("212,58 236,54 234,34", [7, 7, 3], "#3a2a6a") + ellipse(188, 32, 2.6, 3, LUEUR) + ellipse(197, 31, 2.6, 3, LUEUR);
  gauche += trait("236,330 300,352 372,344", [3, 3, 3]) + place(S.repete(forme("-15,0! 15,1! 14,38! 0,34! -14,38!", "#fff3e4", { w: 4, ombre: "#d49ac4", decal: 6 }), { x: 74, y: 6, e: 0.9 }), { x: 266, y: 341 }) + forme("284,348! 318,350! 314,398! 302,366! 290,396!", "#5a86c8", { w: 4, ombre: "#33487c", decal: 5 });

  // La place : pavés mauves, calmes ; deux réverbères de cuivre.
  let sol = forme("-20,428! 200,424 480,420 760,424 980,428! 980,560! -20,560!", "#b084c8", { w: 5, lumiere: "#ffc8c4", lisere: 8, dedans: aplat("340,420! 610,420! 720,560! 240,560!", "#e0a0c4", 'opacity=".7"') + aplat("-20,488! 480,480! 980,488! 980,560! -20,560!", "#8a62b4", 'opacity=".7"') + aplat("-20,520! 480,512! 980,520! 980,560! -20,560!", "#6a4a9c") });
  const pave = trait("-16,0 -14,-6 0,-9 14,-6 17,0", [0.6, 3, 3, 3, 0.6], "#7a52a6");
  sol += place(S.repete(pave, ...[[40, 6], [300, 2], [340, 10], [420, 0], [560, 8], [596, 2], [700, 8], [150, 30, 1.3], [200, 38, 1.3], [470, 34, 1.3], [530, 42, 1.3], [690, 34, 1.3], [20, 40, 1.3], [350, 46, 1.3]].map(([x, y, e = 1]) => ({ x, y, e }))), { x: 110, y: 444 }) + `<g opacity=".25">${S.trameDegradee([0, 480, 960, 540], "#3a2478", (x, y) => (y - 480) / 74, { pas: 16, max: 6 })}</g>`;
  const reverbere = halo(0, -190, 66, [[0, "#fff3b0", 0.95], [0.4, "#ffe07a", 0.45], [1, "#ffe07a", 0]]) + forme("-5,-160! 5,-160! 7,-20 16,0! -16,0! -7,-20", "#5a4a9c", { w: 4.5, ombre: "#2c2760", decal: 5, lumiere: "#a89ae0", lisere: 3 }) + forme("-14,-204! 14,-204! 10,-162! -10,-162!", LUEUR, { w: 4.5, ombre: "#ffae52", decal: 6 }) + forme("-20,-202! 0,-222! 20,-202!", M.cuivre.base, { w: 4.5, ombre: M.cuivre.ombre, decal: 5 });
  sol += place(reverbere, { x: 306, y: 446 }) + place(reverbere, { x: 686, y: 440, e: 0.92 });
  const oiseaux = [[520, 120, 1], [548, 108, 0.8], [574, 126, 0.7], [660, 230, 0.8]].map(([x, y, e]) => place(trait("-14,-4 -6,-9 0,0 7,-9 15,-5", [0.6, 4, 3, 4, 0.6], "#5a3a8c"), { x, y, e })).join("");
  return [calque("ciel", fond), calque("lointain", loin), calque("droite", droite), calque("gauche", gauche), calque("sol", sol), calque("eclat", oiseaux)];
}
