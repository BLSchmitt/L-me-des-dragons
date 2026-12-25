// Les six vétérans : survivants d'un bataillon, un souvenir sur eux.
import { CORAIL, ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, broche, cercle, ellipse, etoile, g, galon, goutte, lueur, masse, meche, montre, perles, rivet, rond, rosace, rouage, spirale, trait, traits } from "./style.mjs";
import { calque, cou, lunettes, manche, miroir, piece, plis, poing, portrait, sangle, virole } from "./corps.mjs";
import { coiffe, natte } from "./heros1.mjs";
import { volute } from "./heros2.mjs";
import { coquelicot, edelweiss, glycine, lierre, lis, nenuphar, plume } from "./motifs.mjs";
import { PEAUX, bandage, barbe, pansement, profil, visage } from "./visage.mjs";

// ─── Hermance, la porte-étendard ────────────────────────────────────────────────────────────────
export const veteran_porte_etendard = portrait(({ wounded }) => {
  const v = visage({ t: 0.7, peau: "noire", mach: 0.45, age: 0.35, yeux: { c: ["#5A3420", "#D08A48"], cils: 0.6, ouv: 0.95, gx: -0.3 }, sourcil: { c: "#2E1C2C", e: 6.4, inc: 1, h: 1 }, bouche: { s: 0.45, fard: 1 }, blesse: wounded });
  const M = miroir;
  return [
    { id: "fond", svg: rosace({ champ: "#2C8C8A", champ2: "#3DA09B", disque: "#FFF0C9", anneau: "#FBE6BE", bord: "ecailles", feston: "#F4B062", rouages: 3, motif: coquelicot, elite: false }) },
    calque("arme", M(
      // L'étendard déchiré flotte en grandes vagues derrière elle.
      masse("150,46! 220,80 300,30 400,70 470,40 540,70! 510,130 536,170! 490,176 520,240! 470,226 480,300! 430,262 400,300 330,262 250,300 200,280! 210,200 176,130", "#F1806C", aplat("300,30 400,70 420,150 390,220 410,300 330,270 320,180 280,110", "#CC5458") + aplat("470,40 550,60 550,260 490,300 470,200 490,120", "#CC5458") + g(rouage(0, 0, 40, { dents: 14, creux: "#F1806C" }), 440, 150) + traits(["176,130 260,160 330,120 420,160", "206,210 280,236 350,196 460,236"], 4, "#A83F4C"), 2.6) + galon("150,46 220,80 300,30 400,70 470,40", 7) +
        g(manche(-470, 60, 15, "#C98A55", "#8E5A3E") + masse("-12,-470! 0,-516! 12,-470!", OR, "", 2.2) + virole(-466, 30, 12), 246, 500, -13))),
    calque("corps",
      cou(v.T, "212,262 206,336 168,370 256,420 340,368 312,332 308,256", "206,308 262,338 318,290 322,372 256,384 212,346") + masse("104,390 176,354 256,416 334,350 406,384 444,440 452,560! 60,560! 70,440", "#3FA39D", aplat("330,350 440,400 460,560 380,560 372,450", "#26777B") + plis(["112,410 130,470 126,540", "402,396 384,470 392,540"], 5))),
    calque("tenue",
      // Plastron de fantassin, à arabesque de laiton.
      masse("160,374 204,398 256,420 308,398 348,370 376,430 366,560! 146,560! 138,436", "#C6D3E2", aplat("280,400 390,370 390,560 300,560 330,470", "#8C9FBC") + trait("176,400 164,460 176,530", 7, "#fff") + (wounded ? traits(["300,440 316,462 306,480 324,500", "316,462 332,458"], 4) : ""), 2.6) + galon("160,374 204,398 256,420 308,398 348,370", 6) + meche([[256, 548], [252, 500], [214, 480], ...spirale(208, 458, 22, 5, 90, 440, 10)], 9, OR, { n: 0, profil: "queue" }) + meche([[256, 548], [262, 500], [298, 480], ...spirale(304, 458, 22, 5, 90, -260, 10)], 9, OR, { n: 0, profil: "queue" }) + broche(256, 458, 19, "#E8B25A") +
        masse("70,438 80,396 120,370 160,372 166,410 130,440 90,464", "#C6D3E2", aplat("120,400 170,390 160,440 90,470", "#8C9FBC") + trait("88,420 104,392 134,380", 5, "#fff"), 2.4) + masse("446,436 434,392 392,366 350,370 344,406 380,440 424,464", "#C6D3E2", aplat("390,380 450,390 450,470 380,446", "#8C9FBC"), 2.4) + [[96, 440], [136, 426], [418, 440], [378, 424]].map(([x, y]) => rivet(x, y, 4)).join(""), { e: 1.7 }),
    calque("tete", g(
      masse("-62,-10 -68,-56 -48,-100 4,-116 58,-100 80,-56 74,4 64,-20 58,-58 24,-76 -24,-76 -54,-50", "#3A2438", traits(["-50,-70 -20,-92 20,-94", "-30,-102 10,-108 44,-96", "40,-80 62,-60 68,-30"], 3, "#6E4A62"), 2.4) + v.oreilles + v.peau + v.traits + masse("-60,-34 -56,-70 -24,-96 26,-96 64,-68 74,-14 66,-6 58,-50 26,-74 -22,-74 -50,-56", "#3A2438", traits(["-44,-72 -16,-86 20,-86", "40,-72 58,-50 64,-26"], 3, "#6E4A62"), 0) +
        rouage(78, 34, 13, { dents: 9 }) + rouage(-62, 34, 9, { dents: 8 }) + (wounded ? bandage("-62,-36 -20,-52 34,-52 74,-30") + pansement(34, 42) : ""), 256, 214, -4, 1.02)),
    calque("accessoire", M(g(masse("16,20 60,30 96,80 80,190 -30,190 -26,80", "#3FA39D", aplat("50,20 110,80 90,200 40,200", "#26777B"), 2.4) + galon("-28,86 20,72 70,90", 5) + manche(-168, 60, 15, "#C98A55", "#8E5A3E") + virole(-100, 22, 10) + poing(v.T, { e: 0.96 }), 244, 494, -13))),
  ];
});

// ─── Gaspard, le bouclier ───────────────────────────────────────────────────────────────────────
export const veteran_bouclier = portrait(({ wounded }) => {
  const roux = { c: "#E8743B", o: "#B3472F", clair: "#FFB070" };
  const v = visage({ t: 0.12, peau: "rose", mach: 1.15, long: 4, age: 0.55, joue: 0.5, yeux: { c: ["#4F7FA6", "#B8DCF5"], ouv: 0.86, gx: 0 }, sourcil: { c: "#B3472F", e: 11, inc: 1, h: -2 }, bouche: { s: 0.6 }, nez: { l: 3 }, blesse: wounded });
  return [
    { id: "fond", svg: rosace({ champ: "#F2C27A", champ2: "#F8D69D", disque: "#E1EFF6", anneau: "#4F7596", bord: "dents", rouages: 4, motif: edelweiss }) },
    calque("corps",
      cou(v.T, "188,250 178,340 130,372 256,430 382,370 334,336 326,248", "184,310 256,350 330,306 340,380 256,394 176,360") + masse("60,410 140,358 256,418 372,356 452,404 490,470 500,560! 12,560! 24,470", "#5F7FA3", aplat("350,360 480,430 500,560 400,560 400,450", "#3E5A80") + plis(["84,430 104,490 96,550", "430,420 410,480 420,550"], 6)) +
        masse("140,360 256,420 372,358 350,440 256,470 160,440", "#F7E8CF", aplat("260,420 380,360 350,450 256,476", "#DCC5AC"), 2.2) + sangle("112,376 150,440 190,520", 24) + sangle("404,372 366,440 330,520", 24)),
    calque("tete", g(
      v.oreilles + v.peau + aplat("-42,-78 -14,-90 -20,-70 -46,-54", "#fff", 0.75) + v.traits +
        // La grande moustache en coups de fouet.
        meche([[2, 48], [-30, 50], [-58, 74], [-92, 80], ...spirale(-98, 56, 24, 7, 80, 380, 10)], 32, roux.c, { o: roux.o, clair: roux.clair, n: 2 }) + meche([[-2, 48], [30, 50], [58, 74], [92, 80], ...spirale(98, 56, 24, 7, 100, -200, 10)], 32, roux.c, { o: roux.o, clair: roux.clair, n: 2, cote: -1 }) + trait("-4,46 0,52 4,46", 4) +
        cercle(-74, 26, 8, ENCRE, 6) + cercle(-74, 26, 8, OR, 3) + (wounded ? bandage("-66,-40 -24,-56 30,-56 68,-40", 22) + pansement(40, 30) : ""), 256, 214, 0, 1.06)),
    calque("accessoire",
      // Le bouclier rond : neuf encoches sur le bord, une par compagnon.
      g(rond(0, 0, 168, "#D9A24F", 3) + rond(0, 0, 146, "#6E93B8", 2.6) + `<clipPath id="bou"><circle r="146"/></clipPath><g clip-path="url(#bou)">${aplat("0,-150 170,-150 170,170 -120,170 40,60 60,-60", "#4A6C94")}${Array.from({ length: 8 }, (_, i) => g(masse("0,-40! -26,-96 0,-140! 26,-96", i % 2 ? "#A9C6DE" : "#F4E6CC", trait("0,-50 0,-130", 3, i % 2 ? "#6E93B8" : "#D9A24F"), 2.2), 0, 0, i * 45)).join("")}</g>` + rouage(0, 0, 48, { dents: 14 }) + rond(0, 0, 21, "#9FB4C8", 2.4) + ellipse(-6, -7, 7, 4, "#fff", 0, ENCRE, -30) +
        [-150, -132, -114, -96, -78, -60, -42, -24, -6].map((a) => g(masse("-7,-172! 7,-172! 3,-150! -2,-152!", ENCRE, "", 1.4, OR_CLAIR), 0, 0, a + 78)).join("") + [20, 60, 100, 140, 180, 220, 260, 300, 340].map((a) => rivet(Math.cos(a / 57.3) * 157, Math.sin(a / 57.3) * 157, 4.4)).join("") + (wounded ? traits(["30,-90 50,-60 38,-40 64,-14", "50,-60 74,-66"], 5) : ""), 258, 540, 0, 0.92)),
  ];
});

// ─── Isaure, l'œil de faucon ────────────────────────────────────────────────────────────────────
export const veteran_oeil_de_faucon = portrait(({ wounded }) => {
  const blanc = { c: "#F3F0FF", o: "#B9B8DE", clair: "#FFFFFF" };
  const v = visage({ t: 0.95, peau: "claire", mach: 0.3, yeux: { c: ["#3FA396", "#B6F3E4"], cils: 0.6, ouv: 0.95, gx: -0.4 }, sourcil: { c: "#A9A6CC", e: 6, inc: 3 }, bouche: { s: 0.15, fard: 1 }, blesse: wounded });
  const tete = (s) => miroir(g(s, 256, 216, -2, 1.02));
  return [
    { id: "fond", svg: rosace({ champ: "#F29A83", champ2: "#F8B39F", disque: "#DDF7F0", anneau: "#2FA39A", bord: "rayons", feston: "#FFF1D9", rouages: 4, motif: lis }) },
    calque("arme", miroir(g(meche("30,-280 74,-196 36,-90 60,0 36,90 74,196 30,280", 18, "#7FD1C1", { o: "#3F9A93", profil: "plein", n: 1 }) + trait("30,-280 0,0 30,280", 2.8, IVOIRE, "plein") + g(rouage(0, 0, 16, { dents: 9 }), 30, -272) + `<rect x="42" y="-30" width="30" height="60" rx="8" fill="#A3623F" stroke="${ENCRE}" stroke-width="2.4"/>`, 392, 300, 5)) +
      [[92, 150, -14, "#F1806C"], [120, 138, -8, "#FFE7A3"], [70, 172, -20, "#7FD1C1"]].map(([x, y, a, c]) => g(manche(0, 260, 7, "#C98A55", "#8E5A3E") + masse("0,-14 -15,6 -13,40 0,54 13,40 15,6", c, trait("0,-10 0,52", 2), 2), x, y, a)).join("")),
    calque("corps", miroir(
      cou(v.T, "222,268 220,336 184,368 256,416 326,364 302,332 304,262", "214,308 258,336 314,290 314,362 256,374 222,344") + masse("136,388 196,356 256,402 310,350 368,380 406,436 416,560! 96,560! 104,436", "#5FC2B4", aplat("316,350 400,400 430,560 356,560 348,446", "#35908C") + plis(["138,404 152,460 146,530", "372,398 356,456 366,530"], 5)) +
        masse("196,350 256,398 312,344 330,380 286,428 256,470 222,428 180,386", "#FFF6E3", aplat("256,400 316,344 336,384 290,430 256,476", "#E3D2C0") + plis(["206,374 232,412 252,452", "304,368 280,410 260,452"], 3, "#B99A8E"), 2.2) + sangle("160,374 230,470 320,556", 20, "#A3623F", { boucle: [262, 508, 52] }) + (wounded ? piece(150, 480, 0, "#F2C27A") : ""))),
    calque("tete", tete(
      masse("50,-60 92,-50 104,0 90,40 70,44 66,0", blanc.o, "", 2.2) + v.oreilles + v.peau + v.traits +
        coiffe([["60,-60 84,-30 80,6 70,26", 26, { n: 2 }], ["-16,-94 30,-104 72,-80 92,-36", 44, { n: 3 }], ["10,-100 -34,-94 -60,-64 -66,-28 -78,-14", 34, { n: 2 }]], blanc) + (wounded ? bandage("-62,-38 -20,-56 34,-54 78,-28", 16) + pansement(6, 50, 10) : ""))),
    calque("cheveux", tete(natte("-54,-70 -30,-106 10,-120 54,-112 90,-80", 30, blanc, { n: 9 })) + miroir(natte("330,190 352,250 344,310 362,370 350,430 366,480", 36, blanc, { n: 11, perle: "#7FD1C1" })), { e: 1.8 }),
    // La lunette à trois lentilles sur l'œil droit.
    calque("accessoire", tete(
      trait("40,-6 70,-14 92,-22", 7, OR_SOMBRE, "plein") + rond(20, 2, 27, OR, 2.6) + rond(20, 2, 19, "#A9F0E4", 2.2) + `<g opacity=".9">${aplat("8,8 14,-10 24,-12 14,14", "#fff")}</g>` + rond(20, 2, 7, "#2E7F80", 1.8) + rond(17, -1, 2.4, "#fff") + [0, 60, 120, 180, 240, 300].map((a) => rond(20 + Math.cos(a / 57.3) * 23, 2 + Math.sin(a / 57.3) * 23, 1.9, OR_SOMBRE)).join("") +
        trait("36,-20 46,-36", 5, OR_SOMBRE, "plein") + rond(52, -44, 14, OR, 2.4) + rond(52, -44, 9, "#FFC0B0", 2) + ellipse(49, -47, 3, 2, "#fff") + trait("44,12 58,22", 5, OR_SOMBRE, "plein") + rond(64, 28, 12, OR, 2.4) + rond(64, 28, 7.5, "#FFE7A3", 2) + ellipse(62, 26, 2.4, 1.7, "#fff")), { e: 1.5 }),
  ];
});

// ─── Colin, le braconnier ───────────────────────────────────────────────────────────────────────
export const veteran_braconnier = portrait(({ wounded }) => {
  const paille = { c: "#C9A05A", o: "#8E6A3E", clair: "#F0D08C" };
  const v = visage({ t: 0.9, peau: "hale", mach: 0.2, long: 9, age: 0.4, joue: 0.3, yeux: { c: ["#7A7A34", "#DCD77A"], ouv: 0.74, gx: 0.7, cils: 0 }, sourcil: { c: "#7A5A38", e: 6.5, inc: 4, h: 1 }, bouche: { s: 1.15, l: 0.95 }, nez: { l: 5, bosse: 3 }, blesse: wounded });
  const tete = (s) => g(s, 262, 222, 4, 0.98);
  return [
    { id: "fond", svg: rosace({ champ: "#8D7BC2", champ2: "#A18FD2", disque: "#F6F3D2", anneau: "#F4E8BE", bord: "festons", feston: "#C3CF72", rouages: 3, motif: lierre }) },
    calque("corps",
      cou(v.T, "224,280 222,344 196,370 256,410 318,366 300,338 302,270", "216,324 262,350 312,306 312,370 256,380 224,352") + masse("138,400 200,364 256,404 314,358 376,390 412,440 424,560! 88,560! 100,440", "#A8AE5C", aplat("316,360 400,400 430,560 356,560 350,456", "#73803F") + plis(["142,416 158,470 150,540", "374,404 358,468 368,540"], 5)) + masse("220,400! 256,430! 296,396! 312,560! 204,560!", "#F4E6C6", aplat("262,430 300,396 320,560 270,560", "#D3BB94"), 2.2) + traits(["236,460 276,470", "236,470 276,460", "234,500 278,512", "234,512 278,500"], 3, "#8E5238", "plein") + (wounded ? piece(374, 480, 10, "#E9B26B") : "")),
    calque("tenue",
      // Foulard, collet de laiton et piège à mâchoires.
      masse("180,366 220,346 262,372 306,344 340,364 330,398 290,420 262,430 226,418 190,398", CORAIL, aplat("270,370 340,350 340,400 262,440 290,400", "#C4544F") + plis(["196,370 230,396 262,404", "326,368 296,392 268,402"], 3.4, "#9E3B45"), 2.4) + masse("262,404! 296,430 290,476! 272,456 252,490! 246,440", CORAIL, aplat("270,410 300,430 290,480 272,450", "#C4544F"), 2.4) +
        sangle("92,512 200,530 320,528 424,506", 22, "#8E5238") + g(Array.from({ length: 13 }, (_, i) => { const a = 190 + i * 13.3; return masse([[Math.cos((a - 4) / 57.3) * 48, Math.sin((a - 4) / 57.3) * 48, 1], [Math.cos(a / 57.3) * 32, Math.sin(a / 57.3) * 32, 1], [Math.cos((a + 4) / 57.3) * 48, Math.sin((a + 4) / 57.3) * 48, 1]], "#E4EAF2", "", 1.8); }).join("") + `<path d="M-50 0A50 50 0 0 1 50 0" fill="none" stroke="${ENCRE}" stroke-width="13"/><path d="M-50 0A50 50 0 0 1 50 0" fill="none" stroke="#B9C6D8" stroke-width="8"/>` + `<rect x="-58" y="-6" width="116" height="14" rx="6" fill="${OR}" stroke="${ENCRE}" stroke-width="2.4"/>` + rouage(-54, 0, 13, { dents: 9 }) + rouage(54, 0, 13, { dents: 9 }), 350, 516, -6) +
        cercle(150, 492, 30, ENCRE, 7) + cercle(150, 492, 30, "#E9B959", 3.4) + cercle(162, 500, 24, ENCRE, 7) + cercle(162, 500, 24, "#E9B959", 3.4), { e: 1.8 }),
    calque("tete", tete(
      coiffe([["50,-40 84,-14 76,20 92,44", 26], ["58,-30 72,10 60,36 72,56", 20], ["-50,-44 -66,-30 -60,-6 -74,10", 16, { n: 1 }]], paille) + v.oreilles + v.peau + barbe(v, "#8E6A3E", "#6E4F34", { rase: 1 }) + v.traits +
        masse("-24,104 -14,112 -10,130! -26,118", paille.c, "", 1.8) + coiffe([["66,-48 80,-20 76,4 86,14", 18, { n: 1 }]], paille))),
    calque("cheveux", tete(
      // Le chapeau mou, plume cassée.
      masse("-108,-44 -70,-66 -20,-74 40,-74 96,-62 134,-30 120,-22 70,-38 10,-46 -50,-40 -96,-26", "#7C8B3E", aplat("-110,-34 0,-56 130,-34 120,-10 -110,-10", "#55642F"), 2.6) + masse("-66,-60 -62,-104 -30,-142 0,-126 34,-146 74,-112 84,-58 20,-72 -30,-72", "#94A34A", aplat("20,-150 90,-120 100,-50 40,-60 50,-110", "#6B7A38") + trait("0,-126 -8,-104 4,-90", 4), 2.6) + masse("-66,-62 -30,-76 30,-78 84,-62 85,-78 30,-94 -30,-92 -65,-80", "#A3623F", "", 2.4) + rouage(54, -76, 15, { dents: 10 }) +
        masse("58,-88 70,-130 104,-160! 116,-140 92,-104", "#FFF1D2", trait("60,-88 84,-126 106,-154", 2.6), 2.2) + masse("104,-160! 150,-146 168,-112! 140,-118 112,-140!", "#FFF1D2", aplat("110,-142 140,-128 168,-112 136,-112", "#E3C9A0") + trait("108,-152 142,-134 164,-114", 2.4), 2.2) + (wounded ? pansement(30, 46) + bandage("-60,-34 -20,-42 36,-42 76,-26", 14) : ""))),
  ];
});

// ─── Octavie, l'horlogère ───────────────────────────────────────────────────────────────────────
export const veteran_horlogere = portrait(({ wounded }) => {
  const gris = { c: "#CFCBE0", o: "#9790B8", clair: "#FFFFFF" };
  const v = profil({ peau: "rose", age: 0.7, yeux: { c: ["#7A5BC0", "#D8C2FF"], ouv: 0.82, cils: 0.3 }, sourcil: { c: "#9790B8", e: 5.4 }, bouche: { s: 0.7, fard: 1 }, blesse: wounded });
  const tete = (s) => miroir(g(s, 256, 220, -2, 1));
  return [
    { id: "fond", svg: rosace({ champ: "#C49BF0", champ2: "#D4B4F6", disque: "#FFF6DC", anneau: "#5B3F9E", bord: "dents", rouages: 3, motif: glycine }) },
    calque("corps", miroir(
      masse("150,390 206,360 262,390 330,366 388,400 420,450 430,560! 90,560! 104,440", "#7A56B8", aplat("320,370 410,410 440,560 366,560 360,460", "#543889") + plis(["150,410 164,470 156,540", "386,414 368,474 378,540"], 5)) +
        // Haut col de dentelle.
        masse("226,300 262,326 326,300 338,356 344,396 270,420 206,392 220,350", "#FFFDF6", aplat("290,310 340,296 350,400 290,416", "#D9CDEB") + [330, 348, 366, 384].map((y) => trait([[214, y + 6], [268, y + 18], [342, y - 6]], 2.4, "#B9A3E3")).join(""), 2.4) + perles("206,394 270,422 344,398", 13, 6, "#FFFDF6", 1.8) + masse("226,410 270,424 314,412 330,560! 208,560!", "#F1C9DD", aplat("280,424 320,410 340,560 290,560", "#CF9CC0"), 2.2) + [450, 482, 514].map((y) => rond(270, y, 6.5, OR, 2)).join(""))),
    calque("tenue", broche(242, 398, 21, "#D9A7FF") + trait("150,440 176,500 226,500", 3.6, OR_SOMBRE, "plein") + montre(158, 488, 26, { rot: 12, h: 30 }) + (wounded ? piece(350, 480, 8, "#F2C27A") : ""), { e: 1.6 }),
    calque("tete", tete(
      masse("40,-30 100,-40 120,-10 96,30 60,34", gris.o, "", 2.2) + v.peau + v.traits + masse("-56,-58 -30,-98 30,-112 80,-90 104,-40 96,24 66,34 52,10 50,-16 20,-34 -20,-46", gris.o, "", 2) + v.oreille +
        coiffe([["-34,-98 -66,-80 -66,-50 -50,-40", 20, { n: 1 }], ["-10,-108 -50,-92 -44,-52 0,-42 44,-26", 40, { n: 3 }], ["-30,-96 30,-100 84,-66 96,-20", 48, { n: 4 }], ["-14,-56 34,-46 60,-10 84,8", 32, { n: 3 }], ["30,-34 44,-6 28,20 40,44", 13, { n: 0 }]], gris) +
        // Grand chignon en coquille, piqué d'aiguilles d'horloge.
        masse("30,-104 30,-150 74,-176 124,-158 140,-112 116,-76 70,-74", gris.c, aplat("80,-190 160,-150 120,-60 70,-70 104,-120", gris.o) + traits([spirale(86, -124, 44, 6, 190, 680)], 5.4, gris.o) + trait(spirale(82, -128, 30, 12, 200, 420), 4, "#fff"), 2.6) +
        g(trait("0,0 0,-88", 6, OR_SOMBRE, "plein") + masse("0,-120! -11,-94 0,-82 11,-94", OR, "", 2), 104, -104, 38) + g(trait("0,0 0,-56", 5, OR_SOMBRE, "plein") + rond(0, -62, 9, OR, 2) + rond(0, -62, 4, "#5B3F9E", 1.4), 70, -150, -14) + rouage(36, 34, 9, { dents: 8 }) +
        cercle(-42, 2, 21, ENCRE, 8) + cercle(-42, 2, 21, OR, 4.4) + aplat("-56,8 -48,-12 -38,-14 -46,14", "#fff", 0.5) + trait("-22,8 0,50 34,60 60,120", 2.6, OR_SOMBRE, "plein") + (wounded ? pansement(-12, 46, 14) + bandage("-60,-40 -30,-50 20,-46 60,-24", 14) : ""))),
    calque("accessoire", montre(438, 168, 36, { rot: 16, h: 80 }) + montre(78, 150, 28, { rot: -18, h: -30, c: "#F2B8A0" }) + montre(436, 320, 25, { rot: -10, h: 140, c: "#D9A7FF" }) + montre(64, 296, 21, { rot: 14, h: 10 }), { e: 1.8 }),
    { id: "eclat", svg: [[388, 88, 10], [470, 244, 9], [112, 222, 9]].map(([x, y, r]) => etoile(x, y, r, "#fff", 1.4)).join("") },
  ];
});

// ─── Anselme, le souffleur de brume ─────────────────────────────────────────────────────────────
export const veteran_brumes = portrait(({ wounded }) => {
  const neige = { c: "#E9F2FA", o: "#A9C2DC", clair: "#FFFFFF" };
  const v = profil({ peau: "claire", age: 0.75, long: 0, nez: 5, joue: 0.7, yeux: { c: ["#3E8FB5", "#BDEBFA"], ouv: 0.8 }, sourcil: { c: "#C3D3E6", e: 11, inc: -1 }, bouche: { s: 0, souffle: 0.9 }, blesse: wounded });
  const tete = (s) => g(s, 290, 212, 0, 1);
  return [
    { id: "fond", svg: rosace({ champ: "#2E79A8", champ2: "#418BB8", disque: "#FFF3E0", anneau: "#CDEEF8", bord: "festons", feston: "#F2A98A", rouages: 3, motif: (i) => (i % 3 ? nenuphar() : goutte(0, 4, 14, "#8FD6EE")) }) },
    calque("cape", volute([[150, 560], [60, 520], [40, 440], [90, 390], [70, 330], ...spirale(98, 316, 28, 6, 180, 520, 10)], 44, "#E3F6FC", "#A5D8EA") + volute([[420, 560], [480, 480], [440, 410], [476, 340], [440, 280], ...spirale(418, 296, 28, 6, -30, -380, 10)], 44, "#E3F6FC", "#A5D8EA")),
    calque("corps", masse("190,376 250,350 330,346 400,384 440,440 452,560! 130,560! 138,450", "#D98A66", aplat("330,350 430,410 460,560 380,560 376,460", "#A85B4C") + plis(["196,400 206,460 196,540", "398,400 382,466 392,540"], 5)) + masse("176,440! 340,440! 360,560! 160,560!", "#7A5A86", aplat("290,436 350,436 380,560 300,560", "#553D66") + trait("186,456 336,456", 3, OR_CLAIR, "plein")) + sangle("214,372 206,410 196,450", 20, "#7A5A86", { o: "#553D66" }) + sangle("350,360 340,410 330,450", 20, "#7A5A86", { o: "#553D66" }) + (wounded ? piece(400, 470, 10, "#F2C27A") : "")),
    calque("tenue", [[286, "#9AD8E8", 0], [320, "#F2B8D0", -8]].map(([x, c, a]) => g(masse("-7,-30! 7,-30! 7,-12 18,8 14,28 -14,28 -18,8 -7,-12", "#F4FBFF", aplat("-20,4 -4,-2 6,8 20,2 20,40 -20,40", c) + trait("-9,6 -8,18", 3, "#fff"), 2.2) + `<rect x="-10" y="-40" width="20" height="12" rx="3" fill="${OR}" stroke="${ENCRE}" stroke-width="2"/>`, x + 20, 500, a)).join(""), { e: 1.6 }),
    calque("tete", tete(
      masse("20,-60 90,-50 100,0 88,44 50,50 40,10", neige.o, "", 2.2) + v.peau + v.oreille + v.traits +
        coiffe([["-6,-88 50,-94 90,-50 100,6 84,40 104,66", 46, { n: 4 }], ["20,-60 60,-40 74,0 62,34 76,56", 30, { n: 2 }]], neige) +
        // Grande barbe et moustache, puis la tresse.
        masse("30,30 24,52 -6,58 -30,54 -46,54 -62,52 -74,60! -60,68 -44,70 -58,80 -66,96 -60,128 -36,158 -8,168 20,148 46,108 50,60", neige.c, aplat("60,20 60,110 20,160 -10,176 -30,160 10,120 20,70", neige.o) + traits(["-50,84 -44,116 -26,146", "-30,76 -24,112 -10,150", "-6,72 0,106 4,144", "18,60 22,94 16,130"], 3.4, "#7F9CBF"), 2.4) + (wounded ? bandage("-60,-42 -30,-54 20,-52 76,-24", 17) : masse("-58,-52 -20,-62 40,-56 80,-30 80,-46 40,-74 -20,-80 -56,-68", CORAIL, "", 2.2) + rouage(-24, -70, 11, { dents: 9 })) + (wounded ? pansement(-14, 40, 10) : "")) +
      natte("276,360 262,396 274,430 258,466", 36, neige, { n: 6, perle: "#9AD8E8" })),
    calque("arme",
      // La canne de souffleur et sa bulle de brume.
      g(manche(0, 176, 11, OR, OR_SOMBRE) + virole(26, 18, 40, "#8E5238"), 216, 278, 55) + rond(66, 384, 50, "#DDF5FB", 2.6) + `<clipPath id="bulle"><circle cx="66" cy="384" r="49"/></clipPath><g clip-path="url(#bulle)">${aplat("10,400 50,380 80,400 120,384 120,440 10,440", "#9AD8E8")}${trait(spirale(70, 392, 30, 5, 180, 640), 7, "#fff")}${aplat("36,360 52,344 60,348 42,372", "#fff")}</g>` + g(poing(v.T, { e: 0.74 }), 146, 330, 62)),
  ];
});
