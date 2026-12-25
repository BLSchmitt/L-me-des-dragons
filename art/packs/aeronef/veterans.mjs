// Les six vétérans : tenue de troupe usée, un souvenir du bataillon, un métier du bord.
import * as S from "./style.mjs";
import { avion, dirigeable, ile, montgolfiere, navire, planeur } from "./engins.mjs";
import { barbeCourte, casque, coiffe, cou, ombreCoiffe, visage } from "./visage.mjs";
import { equipage } from "./equipage.mjs";
import { tresse } from "./heros_a.mjs";
const { M, T, PEAUX, forme, trait, traits, place, aplat, g, poing, echarpe, sangle, boucle, rivet, rivets, ruban, rond, lunettes, rouage, helice, halo, etincelle, montre, boules, tuyau, decoupe, degrade, cercle } = S;

const LIN = T("#f3e6c8", { o: "#d0ab94", t: "#6e4c52" });
const buste = "222,326 164,344 112,374 80,440 66,580 456,580 444,440 412,374 352,342 300,326 260,358";

// Hermance : porte-étendard, l'étoffe déchirée claque au vent.
export function veteran_porte_etendard(o) {
  const P = PEAUX.noire, OR = T("#f0b34a", { o: "#c4703c", l: "#ffeaa8", t: "#5c2c2c" }), CH = T("#3a2838", { o: "#22162a", l: "#8a6a80", t: "#160c1c" });
  const ras = "62,-34! 58,-58 36,-70 6,-74 -26,-68 -48,-50 -54,-24 -58,0! -72,0 -80,-24 -80,-60 -58,-94 -14,-108 34,-100 62,-76 68,-50";
  const v = visage({ peau: P, tour: 0.9, machoire: 0.5, menton: 0, sourcils: "#22141f", encre: "#22101e", cils: 0.6, oeil: { w: 33, h: 21, iris: ["#a5642c", "#4a2016", "#ffcf85"], regard: [0.5, -0.5], incline: 3 }, sourcil: { epais: 7, froncer: 0.5, lever: 0.3 }, bouche: "sourire", levres: "#8a3a40", rides: 1, joues: 0.2, blesse: o.wounded });
  const etendard = forme("404,30! 330,22 250,56 150,30 70,60 -30,36! -14,90 -44,120! 10,140 -30,190! 30,190! 52,150! 70,196! 120,176! 132,214! 166,202! 172,160! 196,196! 260,176! 300,190! 312,150! 334,192! 404,178!", OR, { o: [16, -20], r: 5, w: 3, dedans: aplat("330,10! 290,60 300,130 340,200! 260,200! 230,120 250,50!", OR.o, 0.75) + aplat("110,20! 90,80 100,150 120,190! 40,200! 30,100 60,40!", OR.o, 0.75) + aplat("170,20! 210,24! 200,200! 160,200!", "#fff2cc", 0.0) }) + place(forme(S.dRouage(0, 0, 44, 12), T("#fff0c8", { o: "#e0a070", t: OR.t }), { o: 6 }) + rond(0, 0, 25, OR.b) + forme("0,-20! 7,-4! 7,12! -7,12! -7,-4!", M.acier, { o: 3, w: 2 }) + forme("-13,12! 13,12! 13,17! -13,17!", M.laiton, { o: 0, w: 2 }), 212, 112, -6) + traits(["96,64 108,92 98,116", "92,76 114,72", "94,94 114,90", "92,110 112,106"], OR.t, 2.6) + traits(["340,60 332,84", "330,66 344,74"], OR.t, 2.6);
  return equipage({
    ...o, air: "brique", graine: 91, sol: [462, 452], soleil: [470, 56], engin: dirigeable(74, 270, 0.42, { a: "#cfe0ee", k: 0.25, c: "#e8b25a" }), tete: [268, 226, 2, 0.94],
    cape: etendard + trait("404,8 392,580", M.bois.t, 15) + trait("404,8 392,580", M.bois.b, 9) + trait("406,20 395,560", M.bois.l, 2.4) + forme("404,-34! 418,-4! 404,14! 390,-4!", M.laiton, { o: 5, w: 3 }),
    corps: place(cou(P, { l: 0.9, tour: 0.9 }), 268, 226, 2) + forme(buste, LIN, { o: 20, dedans: traits(["112,430 128,480 122,540"], LIN.t, 2.2, 0.7) }),
    tenue: forme("190,366 226,392 268,400 308,392 340,364! 382,400 386,470 370,580 160,580 140,470 146,400!", M.acier, { o: 18, r: 7, w: 3.2, dedans: trait("264,400 264,580", M.acier.t, 2.4) + traits(["180,470 200,488 196,502", "330,430 318,446"], M.acier.t, 2.6) + aplat("206,430 226,424 230,440 210,446", M.acier.o) }) + rivets("168,412 358,410 172,540 358,540", 5) + forme("116,360 150,338 196,346! 186,396! 136,416 96,424!", M.acier, { o: 11, r: 5, w: 3 }) + forme("410,360 376,338 334,346! 344,396! 392,414 430,424!", M.acier, { o: 9, r: 5, w: 3 }) + echarpe("214,340 234,362 266,370 300,362 322,338", 36, OR, { profil: (t) => 0.62 + 0.4 * Math.sin(Math.PI * t) }),
    peau: v.tout + cercle(-68, 34, 7, M.laiton.t, 5) + cercle(-68, 34, 7, M.laiton.b, 2.6), cheveux: coiffe(CH, [ras], { o: 9, reflets: [["-40,-84 -10,-94 24,-90", 9]] }) + lunettes(2, -62, { r: -4, tour: 0.9, s: 0.98 }),
    arme: forme("320,600! 352,500! 396,482! 450,600!", LIN, { o: 10 }) + poing(394, 440, M.cuir, { r: 2, s: 1.18, manchette: M.cuirSombre }),
  });
}

// Gaspard : colosse chauve, moustache rousse, grand bouclier à neuf encoches.
export function veteran_bouclier(o) {
  const P = PEAUX.rosee, RX = T("#d9622e", { o: "#9c3a38", l: "#ffb46a", t: "#561a2a" }), BL = T("#7f9fc4", { o: "#4f6799", l: "#dcecff", t: "#263058" });
  const v = visage({ peau: P, tour: 0.4, large: 1.14, machoire: 1.15, menton: 4, sourcils: "#b84a2c", oeil: { w: 28, h: 17, iris: ["#4a90c0", "#1f4a78", "#b5e8ff"], regard: [0.3, 0], incline: -1 }, sourcil: { epais: 12, froncer: 0.2, lever: 0.6 }, bouche: "", nez: 1.35, rides: 1, joues: 0.8, blesse: o.wounded });
  const moust = coiffe(RX, ["8,38! -10,36 -34,44 -50,62 -74,66 -88,50! -90,76 -70,96 -40,92 -12,74 8,58!", "8,38! 24,36 44,42 60,60 80,62 92,46! 94,74 76,92 48,88 24,72 8,58!"], { o: 7, r: 3, fils: ["-4,50 -28,60 -56,80", "20,50 42,58 66,78"] });
  const encoches = Array.from({ length: 9 }, (_, i) => `<path d="M-10,-125L0,-99L10,-125Z" fill="#6fa0cc" stroke="${M.laiton.t}" stroke-width="3" stroke-linejoin="round" transform="rotate(${-88 + i * 20})"/>`).join("");
  const disque = (r) => `M${-r},0A${r},${r} 0 1 1 ${r},0A${r},${r} 0 1 1 ${-r},0Z`;
  const bouclier = place(forme(disque(124), M.laiton, { o: 18, r: 6, w: 3.4 }) + forme(disque(102), BL, { o: 24, r: 6, w: 3, dedans: aplat("-110,-20! 110,-20! 110,20! -110,20!", "#f4ead2") + aplat("-20,-110! 20,-110! 20,110! -20,110!", "#f4ead2") + traits(["-60,-50 -36,-28", "50,40 70,62", "44,-70 60,-52"], BL.t, 2.6) }) + helice(0, 0, 70, { n: 3, a: 10, m: M.acier }) + rond(0, 0, 24, M.laiton.t) + rond(0, 0, 20, M.laiton.b) + rond(5, -6, 9, M.laiton.l) + encoches + rivets(Array.from({ length: 9 }, (_, i) => { const a = ((i * 20 + 102 - 180 + 100) * Math.PI) / 180; return `${Math.round(Math.cos(a) * 113)},${Math.round(Math.sin(a) * 113)}`; }).join(" "), 5, M.acier), 366, 442, 0, 1.02);
  return equipage({
    ...o, air: "acier", graine: 101, sol: [440, 470], soleil: [440, 60], engin: navire(96, 150, 0.6, { a: "#cfe0ee", k: 0.25, c: "#d9622e", r: -4 }), tete: [250, 208, 0, 1.02],
    corps: place(cou(P, { l: 1.55, tour: 0.4 }), 250, 208, 0) + forme("196,328 130,342 60,376 18,450 0,580 510,580 500,450 440,376 370,342 304,328 250,364", LIN, { o: 26, dedans: traits(["60,440 84,490 74,550"], LIN.t, 2.4, 0.7) }),
    tenue: forme("150,380! 250,420 350,380! 392,460 400,580 110,580 116,460", M.cuir, { o: 16, r: 4, w: 3 }) + sangle("142,350 190,440 270,580", 20, M.cuirSombre) + boucle(172, 408, 62, 1) + forme("128,340 70,356 26,412! 66,424 118,404! 156,372!", M.acier, { o: 13, r: 6, w: 3.2, dedans: trait("50,398 100,376 146,352", M.acier.t, 2.4) }) + rivets("54,406 112,390 130,356", 5) + echarpe("184,340 214,364 250,372 290,364 318,338", 38, T("#d9622e", { o: "#9c3a38", t: "#561a2a" }), { profil: (t) => 0.62 + 0.4 * Math.sin(Math.PI * t) }),
    cape: echarpe("190,344 130,320 70,336 10,300 -50,318", 36, T("#d9622e", { o: "#9c3a38", t: "#561a2a" }), { franges: 5 }),
    peau: v.tout + aplat(ruban("20,-88 42,-78 54,-58", 9, "feuille"), "#ffffff", 0.9), cheveux: lunettes(6, -62, { r: -2, tour: 0.4, s: 1.08, verre: ["#bfe6ff", "#4f86c0"] }) + moust, pansement: [-36, 24],
    arme: bouclier,
  });
}

// Isaure : tresse blanche, trois lentilles de laiton sur l'œil droit, arc.
export function veteran_oeil_de_faucon(o) {
  const P = PEAUX.halee, BL = T("#f2f4fb", { o: "#b3bfe2", l: "#ffffff", t: "#4f5a8c" }), TQ = T("#4fb8a8", { o: "#2c7c8a", l: "#c8f8e0", t: "#143e54" });
  const fr = "-6,-116 40,-106 66,-76 66,-28! 54,-50 40,-66! 20,-58 -10,-52 -40,-28 -56,6! -60,-14 -66,-26! -72,2 -70,40! -92,14 -94,-44 -66,-96";
  const v = visage({ peau: P, tour: 0.6, machoire: 0.3, menton: 0, sourcils: "#a9b2d2", cils: 0.8, encre: "#33264a", oeil: { w: 33, h: 21, iris: ["#3fb0a0", "#175a66", "#b8ffe6"], regard: [0.4, 0], incline: 3 }, sourcil: { epais: 6, froncer: 0.7 }, bouche: "demi", levres: "#c4625c", joues: 0.25, blesse: o.wounded, surPeau: ombreCoiffe(P, fr) });
  const lentille = (x, y, r, c) => rond(x, y, r + 5, M.laiton.t) + rond(x, y, r + 3, M.laiton.b) + rond(x, y, r, c[1]) + decoupe(`M${x - r},${y}A${r},${r} 0 1 1 ${x + r},${y}A${r},${r} 0 1 1 ${x - r},${y}Z`, aplat(`${x - r},${y - r}! ${x + r},${y - r}! ${x + r},${y - r * 0.2} ${x - r},${y + r * 0.5}`, c[0]) + `<path d="M${x - r * 0.1},${y - r}L${x + r * 0.4},${y - r}L${x - r * 0.3},${y + r}L${x - r * 0.8},${y + r}Z" fill="#fff" opacity=".75"/>`) + cercle(x, y, r, M.laiton.t, 2);
  // L'œil droit du personnage est à gauche de l'image.
  const lunette = forme("-92,-16! -46,-18! -46,2! -92,4!", M.cuirSombre, { o: 4, w: 2.4 }) + lentille(-23, 0, 24, ["#c8fff0", "#2f9a94"]) + place(trait("0,0 -34,-22", M.laiton.t, 8) + trait("0,0 -34,-22", M.laiton.b, 4), -36, -20) + lentille(-66, -46, 14, ["#ffe6a0", "#e09a3a"]) + lentille(-72, -8, 10, ["#ffc8d8", "#d0608a"]) + rouage(-46, 24, 9, M.cuivre, { n: 8, w: 1.8 });
  const arc = place(`<path d="M0,-220C84,-160 44,-44 36,0C44,44 84,160 0,220" fill="none" stroke="${M.cuivre.t}" stroke-width="17"/><path d="M0,-220C84,-160 44,-44 36,0C44,44 84,160 0,220" fill="none" stroke="${M.cuivre.b}" stroke-width="10.5"/><path d="M4,-214C80,-156 42,-44 34,0" fill="none" stroke="${M.cuivre.l}" stroke-width="3"/>` + trait("0,-220 0,220", "#fffbe8", 2.4) + rouage(6, -206, 17, M.laiton) + forme("22,-26! 48,-26! 48,26! 22,26!", M.cuirSombre, { o: 5 }), 392, 318, 8, 1);
  return equipage({
    ...o, air: "glace", graine: 111, sol: [462, 456], soleil: [300, 40], engin: planeur(100, 120, 1, { a: "#c8f0f4", k: 0.1, c: "#ff9a6a", r: -10 }) + planeur(60, 210, 0.55, { a: "#c8f0f4", k: 0.3, c: "#ffd65a", r: -10 }), tete: [250, 214, 0, 0.96],
    corps: place(cou(P, { l: 0.8, tour: 0.6 }), 250, 214, 0) + forme("218,328 160,346 118,378 92,446 84,580 420,580 412,446 386,376 340,344 292,328 254,358", LIN, { o: 18 }),
    tenue: forme("150,360! 200,350 252,420 306,350 352,360! 380,460 386,580 122,580 130,460", TQ, { o: 15, r: 5, w: 3, dedans: trait("252,420 252,580", TQ.t, 2.6) + traits(["168,430 186,500", "338,430 322,500"], TQ.t, 2.2, 0.6) }) + sangle("150,376 250,470 360,580", 15) + boucle(224, 446, 44, 0.85) + S.boules([[186, 344, 20], [204, 364, 20], [230, 380, 20], [256, 386, 19], [282, 378, 20], [306, 362, 20], [322, 342, 19]], T("#fff8ea", { o: "#dcc6c8", t: "#7a6480" }), { w: 2.8 }),
    arriere: "",
    peau: v.tout, cheveux: coiffe(BL, [fr, "-80,-30 -92,-70 -60,-108 -4,-122 40,-110 20,-104 -40,-90"], { o: 9, fils: ["36,-96 10,-84 -20,-70 -52,-30", "10,-108 -30,-92 -64,-50", "-40,-104 -74,-70 -80,-24"] }) + lunette,
    accessoire: tresse("190,270 168,326 176,390 156,450", 38, BL, { bague: TQ, n: 8 }) + echarpe("160,366 110,350 60,372 10,340 -40,362", 26, TQ, { franges: 4 }),
    arme: arc + forme("340,600! 376,500! 416,486! 460,600!", LIN, { o: 10 }) + forme("382,386! 446,380! 460,470 396,486", M.cuirSombre, { o: 9, w: 3 }) + poing(420, 342, M.cuirClair, { r: 8, s: 1.16 }) + "",
  });
}

// Colin : braconnier des nuages, chapeau à plume cassée, collet et piège.
export function veteran_braconnier(o) {
  const P = PEAUX.mate, KA = T("#a89a52", { o: "#6f6a48", l: "#f0e8a0", t: "#38302c" }), CH = T("#8a6438", { o: "#5c3c34", l: "#e0b070", t: "#341e20" }), FO = T("#d8573f", { o: "#9c3548", l: "#ffb090", t: "#521a2c" });
  const v = visage({ peau: P, tour: 1, large: 0.92, machoire: 0.28, menton: 7, sourcils: "#5c3c2c", oeil: { w: 31, h: 16, iris: ["#8aa03a", "#3e5020", "#eaff9a"], regard: [-0.8, 0], ouvert: 0.88, incline: 4 }, sourcil: { epais: 7, froncer: 0.3, lever: 0.6, dissym: 6 }, bouche: "demi", nez: 1.4, joues: 0.2, blesse: o.wounded, barbe: aplat("4,82 20,76 34,80 32,120! 4,120!", CH.b) + traits(["12,84 14,92", "22,82 23,92"], CH.t, 1.8), surPeau: aplat("-90,-90! 90,-90! 80,-20 30,-14 -30,-18 -80,-6!", P.o) });
  const chapeau = forme("-66,-54! -76,-104 -60,-132 -20,-128 0,-116 30,-134 58,-118 62,-52!", KA, { o: 14, r: 5, w: 3 }) + forme(ruban("-70,-58 -10,-70 64,-60", 18, "bande"), FO, { o: 5, w: 2.6 }) + forme("-134,-20! -100,-56 -40,-66 30,-68 90,-62 128,-40! 90,-38 30,-44 -30,-38 -80,-22 -112,-4", KA, { o: [6, -10], r: 5, w: 3 });
  const plume = place(forme("0,0 14,-30 14,-62! -4,-62! -12,-30", M.toile, { o: 5, w: 2.6 }) + place(forme("0,0! 18,0! 20,-26 4,-52! -6,-24", M.toile, { o: 5, w: 2.6, dedans: aplat("-20,-60! 40,-60! 40,-30! -20,-24!", FO.b) }), -2, -60, -74), -58, -70, -30, 1.05);
  const piege = place(g(Array.from({ length: 9 }, (_, i) => `<path d="M-8,-52L0,-78L8,-52Z" fill="${M.acier.b}" stroke="${M.acier.t}" stroke-width="2.4" stroke-linejoin="round" transform="rotate(${-88 + i * 22})"/>`).join("")) + `<path d="M-54,6A54,54 0 0 1 54,6" fill="none" stroke="${M.acier.t}" stroke-width="17"/><path d="M-54,6A54,54 0 0 1 54,6" fill="none" stroke="${M.acier.b}" stroke-width="11"/><path d="M-20,-48A54,54 0 0 1 54,6" fill="none" stroke="${M.acier.l}" stroke-width="3"/>` + forme("-64,2! 64,2! 58,20! -58,20!", M.fer, { o: 6, w: 3 }) + rouage(0, 10, 17, M.laiton), 366, 448, 10, 0.96);
  return equipage({
    ...o, retourne: true, air: "sauge", graine: 121, sol: [470, 456], soleil: [92, 60], engin: S.miroir(montgolfiere(428, 170, 0.92, { a: "#f0e8b0", k: 0.12, c: "#d8573f" })), tete: [256, 224, 4, 0.94],
    cape: echarpe("214,346 150,330 90,356 30,320 -40,346", 40, FO, { raies: "#ffe2a8", franges: 5 }),
    corps: place(cou(P, { l: 0.85 }), 256, 224, 4) + forme("222,336 170,352 132,384 110,450 104,580 408,580 402,450 380,382 338,352 294,336 260,364", KA, { o: 18, r: 5, w: 3, dedans: traits(["150,440 164,490 158,550", "372,440 362,480"], KA.t, 2.2, 0.7) }),
    tenue: forme("180,396! 214,372! 256,440 300,372! 336,396! 340,580 176,580", M.cuir, { o: 13, r: 4, w: 3, dedans: trait("256,440 256,580", M.cuir.t, 2.6) }) + S.corde("170,372 220,440 226,500 190,540 158,500 176,452 240,470 320,580", 6) + rivets("240,476 240,512", 5) + echarpe("204,350 226,372 258,382 294,372 318,346", 40, FO, { profil: (t) => 0.62 + 0.4 * Math.sin(Math.PI * t) }),
    arriere: coiffe(CH, ["-50,-40 -92,-30 -128,-10! -98,-6 -88,2! -112,14 -122,34! -90,28 -78,30! -88,50 -84,68! -62,44 -48,20!"], { o: 7 }),
    peau: v.tout, cheveux: plume + chapeau + lunettes(4, -86, { r: -3, s: 0.92, bandeau: false, verre: ["#f4f0a0", "#a8903a"] }), bandage: 8,
    arme: piege + forme("380,600! 402,520! 436,500! 490,600!", KA, { o: 10 }) + poing(420, 476, M.cuir, { r: -60, s: 1.06 }),
  });
}

// Octavie : horlogère de bord, les montres flottent autour d'elle.
export function veteran_horlogere(o) {
  const P = PEAUX.claire, GR = T("#c3c0d8", { o: "#8a84b4", l: "#ffffff", t: "#423a6c" }), VI = T("#8a5fd0", { o: "#573a96", l: "#e2c6ff", t: "#28164e" });
  const fr = "0,-112 44,-104 68,-74 68,-30! 58,-56 36,-70 6,-74! -16,-56 -44,-44 -56,-10! -64,-24 -66,-30! -70,0 -66,18! -88,0 -92,-48 -64,-94";
  const v = visage({ peau: P, tour: 0.8, machoire: 0.4, menton: -1, sourcils: "#8d86b0", cils: 0.7, encre: "#33224e", oeil: { w: 32, h: 20, iris: ["#8f6ad0", "#472f86", "#e6c8ff"], regard: [0.4, 0.2], incline: 1 }, sourcil: { epais: 6, froncer: -0.1, lever: 1.2 }, bouche: "sourire", levres: "#c45a78", rides: 2, joues: 0.5, blesse: o.wounded, surPeau: ombreCoiffe(P, fr, -3, 6) });
  const monocle = rond(37, 1, 24, M.laiton.t) + rond(37, 1, 21.5, M.laiton.b) + `<circle cx="37" cy="1" r="17.5" fill="none" stroke="${M.laiton.t}" stroke-width="2"/>`;
  const verre = `<circle cx="37" cy="1" r="20" fill="#e6f6ff" opacity=".35"/>` + cercle(37, 1, 20, M.laiton.t, 8) + cercle(37, 1, 20, M.laiton.b, 4) + `<path d="M28,-14L38,-16L30,16L24,10Z" fill="#fff" opacity=".6"/>` + trait("40,22 48,70 20,120 0,140", M.laiton.t, 4) + trait("40,22 48,70 20,120 0,140", M.laiton.b, 1.8);
  const vole = (x, y, r, rot, a, b) => halo(x, y, r * 2, "#ffe9a8", 0.55) + place(montre(0, 0, r, { a1: a, a2: b }) + trait(`0,${-r * 1.5} ${r * 0.6},${-r * 2.1} ${-r * 0.2},${-r * 2.7}`, M.laiton.t, 4) + trait(`0,${-r * 1.5} ${r * 0.6},${-r * 2.1} ${-r * 0.2},${-r * 2.7}`, M.laiton.b, 2), x, y, rot);
  return equipage({
    ...o, air: "lilas", graine: 131, sol: [466, 456], soleil: [250, 34], engin: ile(98, 250, 0.42, { a: "#e6d6fb", k: 0.3, herbe: "#8fd0b0", toit: "#8a5fd0" }), tete: [254, 218, 1, 0.95],
    corps: place(cou(P, { l: 0.76, tour: 0.8 }), 254, 218, 1) + forme("220,330 160,348 116,380 88,450 78,580 432,580 424,450 396,378 346,346 296,330 258,360", VI, { o: 20, r: 6, w: 3, dedans: traits(["134,440 150,490 144,550", "382,440 370,490"], VI.t, 2.2, 0.7) }),
    tenue: forme("186,366! 220,344! 256,420 292,344! 326,366! 322,460 336,580 178,580 190,460", LIN, { o: 10, w: 3 }) + [2, 1, 0].map((i) => forme(`${246 - i * 3},${398 + i * 24}! ${226 - i * 4},${434 + i * 24}! ${238 - i * 2},${428 + i * 24}! ${244},${444 + i * 24}! 256,${432 + i * 24}! 268,${444 + i * 24}! ${274 + i * 2},${428 + i * 24}! ${286 + i * 4},${434 + i * 24}! ${266 + i * 3},${398 + i * 24}!`, T("#fff7e8", { o: "#d8c0dc", t: "#6b4a82" }), { o: 5, w: 2.4 })).join("") + rouage(256, 396, 15, M.laiton, { n: 8 }) + S.boules([[180, 350, 22], [170, 378, 22], [176, 406, 20]], GR, { w: 2.8 }) + S.boules([[334, 350, 22], [346, 378, 22], [340, 406, 20]], GR, { w: 2.8 }) + sangle("174,520 256,532 344,520", 14) + ["200,520", "228,526", "284,527", "312,522"].map((c) => { const [x, y] = c.split(",").map(Number); return forme(`${x - 4},${y - 24}! ${x + 4},${y - 24}! ${x + 4},${y + 6}! ${x - 4},${y + 6}!`, M.acier, { o: 2, w: 2.2 }); }).join(""),
    arriere: coiffe(GR, ["-22,-158 14,-150 26,-120 6,-92 -36,-84 -72,-98 -80,-130 -58,-154"], { o: 12, r: 4, fils: ["-66,-120 -44,-142 -10,-136 0,-114 -26,-102 -44,-112"] }) + place(trait("-60,0 60,0", M.laiton.t, 7) + trait("-60,0 60,0", M.laiton.b, 3.6) + rouage(-62, 0, 12, M.laiton, { n: 8 }), -26, -122, -24),
    peau: v.tout + monocle.slice(0, 0), cheveux: coiffe(GR, [fr], { o: 9, fils: ["42,-94 20,-84 0,-74", "10,-104 -24,-90 -48,-48", "-34,-102 -64,-74 -66,-32"], reflets: [["30,-94 12,-90 -6,-84", 9], ["-24,-98 -44,-84 -56,-64", 9]] }) + verre, bandage: 0,
    arme: vole(422, 330, 34, 14, -50, 60) + vole(86, 372, 30, -16, 100, -20) + vole(414, 158, 24, 20, 20, 140) + vole(104, 116, 21, -14, -120, 30) + vole(470, 246, 15, 6, 60, -60),
    eclat: etincelle(446, 296, 14) + etincelle(70, 340, 11),
  });
}

// Anselme : souffleur de verre, il met la brume en flacons.
export function veteran_brumes(o) {
  const P = PEAUX.claire, B = T("#e6e2ee", { o: "#a9a5cc", l: "#ffffff", t: "#4c4878" }), CY = T("#4aa8c8", { o: "#2a6c9c", l: "#c6f4ff", t: "#123a5c" });
  const v = visage({ peau: P, tour: 0.5, machoire: 0.6, menton: 0, sourcils: "#d4d0e4", oeil: { w: 29, h: 17, iris: ["#5ac0d8", "#23688e", "#d8fbff"], regard: [0.3, -0.3], incline: -1, ouvert: 0.95 }, sourcil: { epais: 12, froncer: -0.2, lever: 0.5 }, bouche: "", nez: 1.35, rides: 2, joues: 0.9, blesse: o.wounded });
  const barbe = coiffe(B, ["-66,-4! -58,24 -34,40 0,38! 8,34! 18,38! 44,38 58,20 64,-2! 66,40 56,86 30,122 10,138 -14,122 -46,90 -64,44", "8,34! -14,34 -34,46 -48,66! -20,66 0,56 8,50! 18,56 36,64 60,60! 46,42 28,34"], { o: 11, r: 4, fils: ["-52,40 -40,76 -14,108", "56,36 46,74 26,108", "-24,76 -10,100", "34,74 22,98"] }) + `<path d="M-6,64Q8,72 24,62Q10,80 -6,64Z" fill="#8a3a4a"/>`;
  const fiole = (x, y, r, s, c) => halo(x, y, 60 * s, c[0], 0.5) + place(forme("-7,-44! 7,-44! 8,-24 24,2 24,28 0,38 -24,28 -24,2 -8,-24", T(c[0], { o: c[1], l: "#ffffff", t: CY.t }), { o: 8, r: 0, w: 2.8, dedans: aplat("-30,6 -10,0 10,8 30,2 30,50! -30,50!", c[2]) + aplat("8,-10 16,4 16,20 11,8", "#fff", 0.95) }) + forme("-9,-56! 9,-56! 8,-42! -8,-42!", M.cuirClair, { o: 4, w: 2.4 }) + trait("-10,-38 10,-38", M.laiton.t, 6) + trait("-10,-38 10,-38", M.laiton.b, 3), x, y, r, s);
  const brume = (l) => boules(l, T("#f4feff", { o: "#b6dff0", t: "#6aaed0" }), { w: 2 });
  return equipage({
    ...o, air: "glace", graine: 141, sol: [440, 430], soleil: [420, 52], engin: navire(98, 120, 0.6, { a: "#c8f0f4", k: 0.2, c: "#4aa8c8", r: -3 }), tete: [254, 206, 0, 0.96],
    corps: forme("200,322 136,340 74,378 40,450 28,580 484,580 470,450 432,376 368,340 306,322 254,356", CY, { o: 22, r: 6, w: 3, dedans: traits(["84,440 106,490 98,550", "428,440 414,490"], CY.t, 2.2, 0.7) }),
    tenue: forme("162,392! 254,424 346,392! 366,480 370,580 138,580 144,480", M.cuir, { o: 14, r: 4, w: 3 }) + sangle("158,400 144,362 168,334", 17) + sangle("350,400 360,362 336,332", 17) + rivets("160,404 348,404", 6) + sangle("146,500 254,518 364,500", 15, M.cuirSombre),
    arriere: "",
    peau: v.tout, cheveux: casque(M.cuir, { lun: true, laine: T("#f6efe2", { o: "#d4c0c4", t: "#7a6480" }), verre: ["#d4fbff", "#4ab0d8"] }) + barbe,
    accessoire: tresse("262,330 258,380 266,430 260,474", 44, B, { bague: CY, n: 6 }),
    aura: "",
    arme: brume([[36, 330, 26], [64, 306, 22], [22, 292, 20], [54, 276, 15], [76, 256, 10], [92, 342, 18]]) + fiole(104, 420, -14, 1.24, ["#d8f7ff", "#96cfe8", "#7fd6f0"]) + fiole(420, 440, 16, 1.1, ["#ffe6fa", "#d8a6dc", "#f09ad8"]) + fiole(436, 276, 10, 0.86, ["#fff3c8", "#e6c088", "#ffcf5a"]) + brume([[452, 210, 15], [468, 192, 18], [450, 172, 13], [476, 160, 10]]) + trait("440,322 446,360 420,392", M.laiton.t, 4) + trait("440,322 446,360 420,392", M.laiton.b, 2) + brume([[150, 540, 34], [100, 520, 30], [60, 540, 40], [370, 540, 34], [420, 524, 32], [464, 540, 40]]),
  });
}
export { avion, helice, tuyau, degrade, rivet, barbeCourte };
