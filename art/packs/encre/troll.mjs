// Le troll des montagnes : énorme, mal réveillé, un fronton de temple en guise de bonnet. Tourné vers la gauche, pieds à y = 600.
import * as S from "./style.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, plis, contour, cercle, ellipse, dedans, ovale } = S;

const P = { base: "#86b0a4", ombre: "#46708a", creux: "#2f4a72", clair: "#cdebcf", vif: "#f2ffe4" };
const VENTRE = "#cfe0b4";
const MOUSSE = M.feuille;
const PIERRE = { base: "#e6d6bd", ombre: "#9c86a0", clair: "#fff8e6" };

/** Œil énorme et lourd. ouvert : 0 à 1. */
function oeilDeTroll(x, y, r, ouvert) {
  const paupiere = y - r + (1 - ouvert) * r * 2;
  return (
    contour(ovale(x, y, r, r * 0.96), { w: 6 }) + ellipse(x, y, r, r * 0.96, "#fffdf0") +
    dedans(ovale(x, y, r, r * 0.96), ellipse(x - r * 0.24, y + r * 0.14, r * 0.62, r * 0.64, "#5d6b88") + ellipse(x - r * 0.24, y + r * 0.26, r * 0.52, r * 0.48, "#a9b9d0") + ellipse(x - r * 0.3, y + r * 0.44, r * 0.3, r * 0.2, "#e4eefa") + ellipse(x - r * 0.24, y + r * 0.16, r * 0.2, r * 0.23, ENCRE) + ellipse(x + r * 0.02, y - r * 0.02, r * 0.15, r * 0.17, "#fff") +
      aplat([[x - r * 1.3, y - r * 1.4, 1], [x + r * 1.3, y - r * 1.4, 1], [x + r * 1.3, paupiere + r * 0.16, 1], [x, paupiere - r * 0.04], [x - r * 1.3, paupiere + r * 0.22, 1]], P.ombre) + aplat([[x - r * 1.3, y - r * 1.4, 1], [x + r * 1.3, y - r * 1.4, 1], [x + r * 1.3, paupiere - r * 0.04, 1], [x, paupiere - r * 0.26], [x - r * 1.3, paupiere + r * 0.02, 1]], P.base)) +
    trait([[x - r * 1.08, paupiere + r * 0.24], [x - r * 0.3, paupiere], [x + r * 0.5, paupiere + r * 0.02], [x + r * 1.08, paupiere + r * 0.22]], [2, 9, 9, 2]) +
    // Poche sous l'œil.
    trait([[x - r * 0.9, y + r * 1.06], [x - r * 0.1, y + r * 1.36], [x + r * 0.8, y + r * 1.12]], [0.4, 5, 0.4], P.creux)
  );
}

/** Fronton de temple : colonnes cassées, tuiles, horloge arrêtée, touffes de mousse. */
function fronton() {
  const tuile = M.cuivre;
  let s = "";
  // Pan de toit qui fuit vers l'arrière.
  s += forme("250,18! 372,6! 560,112! 446,134!", tuile.base, { w: 6, ombre: tuile.ombre, decal: 14, dedans: plis(6, "284,16 372,70 478,130", "318,12 412,64 512,122", "350,8 446,62 540,116") + traits(3.4, "304,48 360,42 424,34", "356,80 420,74 486,66", "404,108 462,102 528,92") });
  s += forme("440,132! 562,108! 566,136! 446,164!", PIERRE.base, { w: 6, ombre: PIERRE.ombre, decal: 12 });
  // Fronton.
  s += forme("250,14! 446,132! 72,150!", PIERRE.base, { w: 6.5, ombre: PIERRE.ombre, decal: 14, lumiere: PIERRE.clair, lisere: 7 });
  s += forme("250,46! 384,122! 136,134!", PIERRE.ombre, { w: 4.5, dedans: aplat("250,46! 384,122! 340,124! 240,64! 160,132! 136,134!", "#6f6088") });
  s += S.montre(258, 98, 25, { heure: [6, 58], m: M.laiton });
  s += forme("56,148! 452,130! 456,164! 60,184!", PIERRE.base, { w: 6.5, ombre: PIERRE.ombre, decal: 11, lumiere: PIERRE.clair, lisere: 6, dedans: S.fissure("170,140 178,154 168,164 180,182", 5) + S.fissure("352,132 346,146 358,156", 5) + plis(3, "80,166 140,162 160,164", "220,158 290,156 330,154") });
  // Mousse et fleurs qui ont poussé dessus.
  const mousse = (d) => forme(S.festons(d, 0.42), MOUSSE.base, { w: 5, ombre: MOUSSE.ombre, decal: 8, lumiere: MOUSSE.clair, lisere: 4 });
  s += mousse("52,150! 84,136! 122,138! 132,154! 112,166! 92,186! 74,208! 62,180!") + mousse("404,120! 440,116! 470,126! 464,146! 446,170! 430,150!");
  s += S.herbe(150, 98, 30, MOUSSE.ombre, 5);
  for (const [x, y] of [[90, 148], [448, 130]]) s += [0, 1, 2, 3, 4].map((i) => cercle(x + Math.cos(i * 1.257) * 7, y + Math.sin(i * 1.257) * 7, 5, "#fff4fa")).join("") + cercle(x, y, 4.5, "#ffc93f");
  return s;
}
/** Colonne cannelée dont il se sert comme d'une canne. */
function colonne() {
  const c = { w: 6, ombre: PIERRE.ombre, decal: 16, lumiere: PIERRE.clair, lisere: 6 };
  return forme("44,304! 58,290! 72,306! 92,286! 112,302! 126,292! 122,566! 50,566!", PIERRE.base, { ...c, dedans: plis(7, "68,310 70,430 66,560", "88,300 90,430 88,562", "108,308 108,430 108,560") + S.fissure("50,430 66,440 60,456 78,470", 5) }) + forme("36,562! 136,562! 142,602! 30,602!", PIERRE.base, c);
}

const doigt = (x, y, l, h, r = 0) => place(forme(`${-l / 2},0 ${-l * 0.52},${h * 0.6} ${-l * 0.2},${h} ${l * 0.24},${h} ${l * 0.52},${h * 0.6} ${l / 2},0 0,${-h * 0.2}`, P.base, { w: 5.5, ombre: P.ombre, decal: 8, dedans: aplat(`${-l * 0.26},${h * 0.62} ${l * 0.26},${h * 0.62} ${l * 0.2},${h * 1.1} ${-l * 0.2},${h * 1.1}`, "#f4ead0") + trait([[-l * 0.28, h * 0.64], [0, h * 0.54], [l * 0.28, h * 0.64]], 3) }), { x, y, r });

export function troll() {
  S.dessin();
  const peau = { w: 7, ombre: P.ombre, decal: 24, lumiere: P.clair, lisere: 6 };
  // --- Corps : jambes courtes, ventre immense.
  let corps = forme("196,470 176,560 182,602! 306,602! 304,560 300,480", P.base, peau) + forme("360,470 372,560 366,602! 510,602! 512,550 500,470", P.base, peau);
  corps += [[202, 578, 34, 26], [236, 580, 36, 26], [272, 580, 36, 26], [390, 578, 38, 27], [428, 580, 38, 27], [468, 580, 40, 27]].map(([x, y, l, h]) => doigt(x, y, l, h)).join("");
  corps += forme("150,270 118,340 130,440 180,520 270,556 390,556 486,520 532,430 530,320 480,236 330,200 210,216", P.base, { ...peau, w: 7.5, decal: 34, dedans: aplat("170,400 210,360 300,352 390,372 432,430 420,500 340,560 240,560 176,500", VENTRE) + aplat("170,440 210,500 290,530 400,510 440,440 460,540 300,600 170,540", "#97b792") + trait("286,470 294,480 304,472", [2, 5, 2]) + plis(7, "190,420 250,446 330,446", "380,440 430,420 456,384") });
  // Pagne : une tenture de temple.
  corps += forme("168,486! 250,518 340,524 430,510 504,476! 510,510 496,548! 470,534 452,560! 430,546 398,552 384,574! 366,552 330,556 300,554 286,570! 268,548 236,544 214,560! 200,536 184,540!", "#e2574c", { w: 6, ombre: "#8f2748", decal: 14, lumiere: "#ff9a7a", dedans: S.traitsC("#ffd05a", 6, "178,504 256,532 346,538 436,526 504,496") + plis(6, "246,524 240,540 246,552", "336,530 326,546 330,562", "420,520 412,540 418,552") });
  corps += S.hachures(446, 330, { n: 6, long: 26, ecart: 9, angle: 70, w: 3.4 }) + S.hachures(470, 456, { n: 5, long: 24, ecart: 9, angle: 110, w: 3.4 });

  // --- Bras droit de l'image : il traîne, poing au sol.
  let bras = forme("452,232 516,236 572,296 600,390 604,500 596,556 520,560 508,500 494,420 452,350", P.base, { ...peau, w: 7.5, dedans: plis(8, "520,300 556,360 566,430", "498,420 520,450 560,456") + S.hachures(560, 480, { n: 5, long: 26, ecart: 9, angle: 100, w: 3.4 }) });
  bras += [[588, 546, 40, 56, -6], [556, 552, 42, 52, 0], [522, 550, 42, 54, 5], [492, 536, 36, 48, 16]].map((d) => doigt(...d)).join("");
  // Épaule moussue.
  bras += forme(S.festons("430,236! 470,214! 520,222! 562,256! 580,300! 552,292! 536,310! 506,286! 480,296! 458,268!", 0.34), MOUSSE.base, { w: 6, ombre: MOUSSE.ombre, decal: 12, lumiere: MOUSSE.clair, lisere: 5 }) + S.herbe(500, 226, 26, ENCRE, 4);

  // --- Bras gauche : appuyé sur la colonne.
  const appui = forme("204,262 160,268 116,300 92,330 72,316 48,330 64,372 110,392 150,372 200,346", P.base, { ...peau, dedans: plis(6, "150,290 130,320 128,350") }) + [[44, 300, 30, 46, 14], [70, 288, 32, 50, 4], [98, 286, 32, 50, -6], [126, 296, 28, 42, -16]].map((d) => doigt(...d)).join("");

  // --- Tête : large, enfoncée dans les épaules.
  let tete = forme("410,250! 452,216 512,206 556,226! 520,242 498,268 446,296 414,300!", P.base, { ...peau, decal: 14, dedans: aplat("432,264 470,236 520,226 490,252 446,280", "#d98a86") }) + S.rouage(516, 270, 17, { dents: 8, trou: 0.42, w: 4, fond: ENCRE });
  tete += forme("126,190 116,250 104,300 112,350 150,392 220,410 306,404 380,376 424,322 436,254 424,180 300,150 180,154", P.base, {
    ...peau,
    w: 8,
    decal: 26,
    dedans:
      aplat("90,160! 460,140! 450,196 330,186 220,192 100,214!", P.ombre) + aplat("108,336 150,352 230,364 320,352 396,316 380,392 220,424 110,392", "#a5c9a6") + aplat("112,366 160,392 250,404 340,390 330,430 110,420", P.ombre) +
      [[384, 262, 9], [402, 286, 6], [372, 294, 5], [396, 238, 5], [140, 330, 5]].map(([x, y, r]) => ellipse(x, y, r, r * 0.8, P.ombre)).join("") + S.hachures(392, 336, { n: 5, long: 26, ecart: 8, angle: 110, w: 3 }),
  });
  // Yeux gris énormes, l'un plus réveillé que l'autre.
  tete += oeilDeTroll(158, 246, 33, 0.52) + oeilDeTroll(300, 240, 47, 0.72);
  tete += aplat("112,204! 150,186 200,200 198,216! 156,206 118,222!", MOUSSE.ombre) + aplat("246,190! 306,168 372,186 366,204! 306,190 250,208!", MOUSSE.ombre);
  // Nez en patate.
  tete += forme("204,226 186,262 158,292 164,322 196,332 228,326 250,304 244,276 232,244", P.base, { w: 6.5, ombre: P.ombre, decal: 14, lumiere: P.clair, lisere: 5 }) + ellipse(184, 318, 9, 6, ENCRE, 14) + ellipse(222, 315, 8, 6, ENCRE, -16) + trait("176,290 190,280 206,282", [0, 6, 0], P.vif);
  // Bouche boudeuse, crocs du bas, filet de bave.
  tete += aplat("134,352! 176,346 236,354 300,342 352,322! 340,346 290,366 220,374 160,370!", "#4a1f3c") + trait("124,346 134,352 178,344 238,353 300,341 356,318 364,308", [1.5, 6, 7, 7, 6.5, 6, 1.5]);
  const croc = (d) => forme(d, "#fffbe6", { w: 4.5, ombre: "#d3b98e", decal: 6 });
  tete += croc("168,368! 172,336 180,318! 194,340 198,372!") + croc("296,362! 296,328 306,304! 322,326 326,350!") + trait("140,366 200,382 290,376 344,350", [0.6, 6, 6, 0.6]);
  tete += forme("254,366 249,392 254,406 262,406 266,392 262,366", "#d9f4ff", { w: 3.4, ombre: "#7cc4ee", decal: 5 });
  // Petit oiseau qui dort sur le fronton, et la bulle du sommeil.
  const oiseau = forme("-20,6 -14,-12 4,-20 20,-10 22,4 40,2! 24,14 6,18 -12,16", "#ffd05a", { w: 4.5, ombre: "#d9762c", decal: 7 }) + aplat("-18,-2! -32,2! -18,7!", "#f0702c") + traits(3, "-12,-4 -7,-1 -2,-4") + trait("2,4 12,8 22,2", 4);
  return [
    S.calque("corps", corps),
    S.calque("arme", colonne()),
    S.calque("tenue", bras + appui),
    S.calque("tete", tete),
    S.calque("accessoire", place(fronton() + place(oiseau, { x: 398, y: 88, r: 14, e: 0.9 }), { r: -3, cx: 250, cy: 160, y: 20 })),
  ];
}
