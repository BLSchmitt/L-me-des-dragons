// La Chamane, le Prince, Aldric, Ysaline.
import * as S from "./style.mjs";
import { avion, dirigeable, ile, montgolfiere } from "./engins.mjs";
import { barbeCourte, coiffe, cou, ombreCoiffe, visage } from "./visage.mjs";
import { equipage } from "./equipage.mjs";
const { M, T, PEAUX, forme, trait, traits, place, aplat, g, poing, paume, echarpe, sangle, boucle, rivet, rivets, ruban, rond, lunettes, tuyau, eclair, rouage, helice, halo, etincelle, montre, courbe } = S;

/** Tresse : perles de cheveux qui se chevauchent, une bague, un bout libre. */
export function tresse(points, w, m, { bague = M.laiton, n = 9, bout = 1 } = {}) {
  const q = S.pas(points, n);
  const seg = q.map((p, i) => { const s = q[Math.min(n, i + 1)], e = q[Math.max(0, i - 1)], a = (Math.atan2(s.y - e.y, s.x - e.x) * 180) / Math.PI, k = 1 - 0.35 * (i / n); return place(forme("-0.5,-0.42 0.1,-0.5 0.62,-0.06 0.5,0.38 0,0.5 -0.55,0.34".split(" ").map((c) => c.split(",").map((v) => S.lire(`${v * w},0`)[0].x).join(",")).join(" "), m, { o: w * 0.16, w: 2.6, dedans: trait(`${-w * 0.4},${-w * 0.1} ${w * 0.1},${w * 0.02} ${w * 0.45},${w * 0.3}`, m.t, 1.8, 0.5) }), p.x, p.y, a, k); });
  const f = q[n], a = q[n - 1], l = Math.hypot(f.x - a.x, f.y - a.y) || 1, dx = (f.x - a.x) / l, dy = (f.y - a.y) / l;
  return S.masse([ruban(`${f.x},${f.y} ${f.x + dx * w * 0.7 + dy * 5},${f.y + dy * w * 0.7} ${f.x + dx * w * 1.5 * bout},${f.y + dy * w * 1.5 * bout}`, w * 0.7)], m, { o: 4 }) + seg.join("") + rond(f.x, f.y, w * 0.36, bague.t) + rond(f.x, f.y, w * 0.28, bague.b) + rond(f.x + w * 0.08, f.y - w * 0.09, w * 0.1, bague.l);
}

// ---------------------------------------------------------------------------------------------------
// La Chamane
// ---------------------------------------------------------------------------------------------------
const ROUX = T("#e2622c", { o: "#a83238", l: "#ffc06a", t: "#561630" });
const C_FRANGE = "4,-118 50,-104 72,-66 68,-10! 56,-32 52,-56! 42,-34 16,-22! 24,-42 16,-56! -2,-34 -34,-18! -22,-40 -28,-54! -44,-24 -58,24! -70,6 -76,-14! -84,20 -96,46! -100,-24 -70,-92";
export function chamane(o) {
  const H = PEAUX.halee, drap = T("#fff3d8", { o: "#e9b98c", t: "#7c4a3a" }), sarc = T("#2fb5a6", { o: "#1c7a88", l: "#b2f6da", t: "#123f58" }), or = o.elite ? M.laiton : M.cuivre;
  const v = visage({ peau: H, tour: 0.7, machoire: 0.22, menton: -3, sourcils: "#8a2f28", cils: 1, encre: "#4a1a2c", oeil: { w: 35, h: 26, iris: ["#a8602c", "#542418", "#ffc877"], regard: [0.4, -0.4], incline: 4 }, sourcil: { epais: 6, froncer: 0.5, lever: 0.6 }, bouche: "dents", blesse: o.wounded, joues: 0.6, surPeau: ombreCoiffe(H, C_FRANGE) + traits(["-38,22 -14,26", "-34,31 -13,34", "38,24 54,21", "38,32 52,29"], "#fffbe8", 5) + traits(["4,-34 5,-22"], "#fffbe8", 5) });
  const plume = (x, y, r, l, c) => place(forme(`0,0 ${l * 0.2},${-l * 0.3} ${l * 0.17},${-l * 0.75} 0,${-l} ${-l * 0.17},${-l * 0.75} ${-l * 0.18},${-l * 0.3}`, drap, { o: 5, w: 2.6, dedans: aplat(`-40,${-l * 1.1}! 40,${-l * 1.1}! 40,${-l * 0.62}! 0,${-l * 0.55} -40,${-l * 0.66}!`, c) + trait(`0,0 0,${-l}`, drap.t, 1.8) }), x, y, r);
  const totem = place(helice(0, -46, 34, { n: 2, a: 78, sy: 0.42, m: drap }) + trait("0,-46 0,-26", M.laiton.t, 5) + forme("-22,-24! 0,-32 22,-24! 26,4 20,30 0,40 -20,30 -26,4", M.bois, { o: 9, r: 3 }) + forme("-22,-8! -46,-2 -40,20 -22,14!", sarc, { o: 4, w: 2.4 }) + forme("22,-8! 46,-2 40,20 22,14!", sarc, { o: 4, w: 2.4 }) + [-10, 10].map((x) => rond(x, -6, 9.5, M.bois.t) + rond(x, -6, 7.6, "#fff7d8") + rond(x + 1.5, -6, 3.8, M.encre)).join("") + forme("-5,3! 5,3! 0,13!", M.laiton, { o: 2, w: 2 }) + traits(["-12,22 0,27 12,22"], M.bois.t, 2.4), 98, 350, -8, 0.76);
  return equipage({
    ...o, air: "jaune", graine: 21, sol: [456, 450], soleil: [424, 60],
    engin: montgolfiere(98, 60, 0, {}) + dirigeable(76, 64, 0.42, { a: "#ffd98a", k: 0.25, c: "#2fb5a6", r: 6 }), tete: [252, 212, -5, 0.98], ailes: [254, 350, 1],
    cape: "",
    arriere: coiffe(ROUX, ["60,-36 68,-84 40,-122 -4,-134 -54,-132! -98,-152 -152,-146! -120,-130 -108,-116! -160,-118 -202,-88! -162,-88 -142,-72! -190,-58 -216,-20! -170,-34 -146,-26! -184,4 -192,46! -154,18 -128,18! -142,54 -130,96! -104,58 -84,42! -60,40 -50,-30!"], { o: [12, -10], fils: ["-40,-116 -90,-112 -132,-122", "-60,-96 -112,-92 -160,-88", "-76,-60 -120,-54 -160,-34", "-84,-20 -120,-4 -154,18", "-80,10 -104,34 -118,64"], reflets: [["-60,-116 -92,-118 -118,-126", 7], ["-90,-78 -124,-76 -154,-70", 7]] }),
    corps: place(cou(H, { l: 0.8 }), 252, 212, -5) + forme("222,322 158,346 116,378 88,450 84,560 430,560 424,440 396,376 346,342 292,322 256,352", H, { o: 18, dedans: trait("204,358 244,372", H.o, 3) + trait("312,356 276,372", H.o, 3) }),
    tenue: forme("118,372! 170,350 206,384 262,420 330,392 372,352! 408,384! 434,560 90,560 98,430", drap, { o: 14, w: 3, dedans: traits(["150,366 176,440 170,560", "184,372 214,460 216,560", "350,372 340,460 356,560", "386,372 384,470 400,560"], drap.o, 9) + traits(["150,366 176,440 170,560", "184,372 214,460 216,560", "350,372 340,460 356,560"], drap.t, 2, 0.6) }) + echarpe("116,392 190,440 280,488 380,560", 46, sarc, { profil: "bande" }) + sangle("378,368 300,440 180,560", 15) + boucle(330, 412, -44, 0.85) + rivets("206,392 226,406 248,414 270,414 292,408 312,398", 6.5, sarc) + forme("250,420! 268,420! 266,440 259,452! 252,440", M.laiton, { o: 3, w: 2.2 }) + tuyau("452,500 420,540 330,520 270,560", 7, M.cuivre),
    peau: v.tout,
    cheveux: coiffe(ROUX, [C_FRANGE], { o: 9, fils: ["34,-108 50,-84 52,-58", "4,-110 18,-84 16,-56", "-30,-104 -20,-80 -28,-54", "-60,-90 -68,-50 -58,18"], reflets: [["36,-96 42,-82 40,-70", 8], ["4,-98 8,-84 2,-68", 9], ["-34,-90 -40,-72 -48,-54", 9]] }) + lunettes(6, -88, { r: 2, m: or, verre: ["#ffe98a", "#f0a028"], tour: 0.7 }) + plume(-62, -78, -48, 88, sarc.b) + plume(-58, -86, -24, 74, "#ffdd3c") + rond(-58, -76, 10, or.t) + rouage(-58, -76, 13, or, { n: 8 }),
    accessoire: totem + tresse("190,262 168,330 150,390 120,440", 32, ROUX, { bague: sarc }),
    arme: halo(420, 262, 130, "#ffe95a", 0.75) + forme("394,360! 452,350! 500,470 520,560 420,570 402,470", or, { o: 16, r: 6, w: 3.2, dedans: traits(["396,384 458,374", "404,430 484,416"], or.t, 2.6) }) + rivets("408,372 446,366 416,418 470,408", 4.6, M.laiton) + rouage(446, 470, 24, M.laiton) + paume(424, 330, or, { r: 8, s: 1.28, flip: true, rotule: M.laiton, dessus: rond(0, 2, 12, M.laiton.t) + rond(0, 2, 9, "#fff6a8") }) + eclair("428,248 396,204 430,176 402,128 434,96 414,40", 6, "#ffd42e") + eclair("462,264 496,236 480,204 512,170", 4.4, "#ffd42e") + eclair("384,270 358,244 372,218", 3.6, "#ffd42e"),
    eclat: etincelle(430, 232, 24),
  });
}

// ---------------------------------------------------------------------------------------------------
// Le Prince
// ---------------------------------------------------------------------------------------------------
const NOIR = T("#3a3458", { o: "#201a3c", l: "#9a98d8", t: "#120c26" });
const ROUGE = T("#e23c50", { o: "#9f2350", l: "#ffab9a", t: "#4e1036" });
const P_FRANGE = "-2,-118 44,-108 70,-72 68,-24! 58,-44 50,-64! 50,-36 34,-6! 32,-36 22,-60! 8,-34 -22,-20! -10,-42 -14,-60! -36,-34 -52,-6! -58,-26 -62,-42! -74,-18 -76,22! -96,-40 -66,-98";
export function prince(o) {
  const P = PEAUX.claire, blanc = M.blanc;
  const v = visage({ peau: P, tour: 0.9, machoire: 0.3, menton: 1, sourcils: "#241a38", encre: "#1c1230", cils: 0.4, oeil: { w: 32, h: 20, iris: ["#4a4468", "#17102c", "#a7a0d8"], regard: [0.2, 0], incline: 3.4, ouvert: 0.9 }, sourcil: { epais: 6.6, froncer: 0.4, lever: 0.3, dissym: 4 }, bouche: "demi", blesse: o.wounded, joues: 0.25, surPeau: ombreCoiffe(P, P_FRANGE) });
  const epee = place(forme("-7,0! 7,0! 6,-330 0,-364! -6,-330", M.acier, { o: [6, 0], r: 0, w: 2.8, dedans: aplat("0,0! 7,0! 6,-330! 0,-364!", M.acier.l) }) + tuyau("-13,-8 -18,-60 -4,-86", 5, M.cuivre) + tuyau("13,-8 18,-46 5,-66", 5, M.cuivre) + g(`<path d="M-46,8A46,46 0 0 1 46,8" fill="none" stroke="${M.laiton.t}" stroke-width="17"/><path d="M-46,8A46,46 0 0 1 46,8" fill="none" stroke="${M.laiton.b}" stroke-width="11"/><path d="M-48,8A48,48 0 0 1 48,8" fill="none" stroke="${M.laiton.b}" stroke-width="9" stroke-dasharray="9 8" transform="scale(1.14)"/>`) + forme("-9,0! 9,0! 9,64! -9,64!", M.cuirSombre, { o: 4 }) + forme("-13,64! 13,64! 10,80 0,86 -10,80", M.laiton, { o: 4 }) + rond(0, -4, 9, M.laiton.t) + rond(0, -4, 6.6, "#ff6a7a"), 126, 420, -9);
  const bijoux = trait("212,338 252,398 312,338", M.laiton.t, 5) + trait("212,338 252,398 312,338", M.laiton.b, 2.4) + place(rond(0, 0, 9, M.laiton.t) + rond(0, 0, 6, M.laiton.b) + rond(0, 0, 3, M.laiton.t) + forme("-3,7! 3,7! 3,32! 11,32! 11,24! 3,24! 3,38! -3,38!", M.laiton, { o: 2, w: 2 }), 226, 382, 10) + rouage(256, 414, 17, M.laiton) + montre(292, 396, 16, { a1: 45, a2: 225, fond: "#dff4ff" });
  return equipage({
    ...o, retourne: true, air: "carmin", graine: 31, sol: [470, 462], soleil: [92, 74],
    engin: avion(120, 250, 0.42, { a: "#ff9aa0", k: 0.12, r: -16, fumee: "#fff0e8" }) + avion(60, 190, 0.3, { a: "#ff9aa0", k: 0.2, r: -16, fumee: "#fff0e8" }), tete: [262, 204, 3, 0.98], ailes: [256, 344, 1], toileAiles: T("#ffe3dc", { o: "#ee9a9e" }),
    cape: forme("250,310 330,300 420,262 520,276! 600,330 580,460 560,600 300,600", ROUGE, { o: [18, -22], r: 6, w: 3, dedans: aplat("330,318 420,300 520,330! 520,360 440,340 360,360!", ROUGE.o) + aplat("360,420 450,390 560,430! 560,470 460,440 380,470!", ROUGE.o) }) + forme("230,316 160,330 90,380 40,470! 20,560! 240,580", ROUGE, { o: 18, w: 3 }),
    corps: place(cou(P, { l: 0.84 }), 262, 204, 3) + forme("222,326 160,348 114,376 92,450 88,560 430,560 424,440 398,378 350,346 302,326 262,360", T("#4a4470", { o: "#2b2350", l: "#a09ad8", t: "#150e30" }), { o: 20, r: 5, dedans: traits(["258,410 256,560"], "#150e30", 2.4) }),
    tenue: rivets("274,440 274,474 274,508", 6) + sangle("130,372 210,440 310,560", 14, M.cuirSombre) + sangle("396,372 330,430 200,560", 14, M.cuirSombre) + bijoux + echarpe("290,346 370,330 420,326 474,350 530,318 580,340", 36, blanc, { franges: 5 }) + forme("208,344! 170,316 176,262! 196,296 234,330 260,372!", ROUGE, { o: 9, r: 4, w: 3 }) + forme("316,342! 366,312 362,256! 340,292 308,326 262,372!", ROUGE, { o: 7, r: 5, w: 3 }) + (o.elite ? trait("176,262 196,296 234,330 260,372", M.laiton.b, 4) + trait("362,256 340,292 308,326 262,372", M.laiton.b, 4) : ""),
    peau: v.tout,
    cheveux: coiffe(NOIR, ["58,-40 70,-86 40,-120 -6,-130 -50,-120! -86,-128 -112,-112! -92,-104 -84,-92! -112,-84 -122,-58! -100,-62 -94,-50! -110,-22 -100,6! -90,-8 -82,-8! -84,20 -70,40! -62,16 -56,-30!", P_FRANGE], { o: 9, fils: ["34,-104 50,-86 50,-64", "2,-110 20,-86 22,-60", "-28,-106 -10,-84 -14,-60", "-54,-92 -64,-66 -62,-42"], reflets: [["34,-94 42,-82 42,-70", 8], ["4,-98 12,-86 12,-72", 9], ["-28,-94 -26,-82 -30,-70", 8], ["-58,-88 -70,-74 -76,-58", 7]] }),
        arme: epee + forme("60,560! 78,488! 120,478! 170,500! 190,580!", T("#4a4470", { o: "#2b2350", l: "#a09ad8", t: "#150e30" }), { o: 10 }) + forme("84,470! 158,482! 164,508! 78,496!", M.laiton, { o: 6, w: 2.8 }) + poing(128, 450, blanc, { r: -9, s: 1.08 }),
    eclat: etincelle(76, 92, 20),
  });
}

// ---------------------------------------------------------------------------------------------------
// Aldric, le mercenaire
// ---------------------------------------------------------------------------------------------------
const GRIS = T("#9aa2b8", { o: "#666a92", l: "#f2f5ff", t: "#34325c" });
export function mercenaire(o) {
  const P = PEAUX.mate, A = o.elite ? T("#dfe9f7", { o: "#98a9d0", t: "#454a7c" }) : M.acier, laine = T("#f3e6cc", { o: "#c9ae9c", t: "#6e5058" }), B = T("#8a5638", { o: "#5d3538", l: "#e0a070", t: "#351a2a" });
  const front = "63,-34! 58,-56 40,-72! 26,-66! 18,-78! 0,-68! -8,-76! -30,-60! -34,-64! -48,-40 -52,-16! -58,-22! -64,6! -76,2 -82,-20! -90,-28! -90,-56! -100,-66! -88,-86! -94,-100! -70,-106! -66,-122! -40,-120! -28,-134! -4,-124! 14,-132! 30,-118! 50,-116! 58,-96! 70,-84 70,-58";
  const v = visage({ peau: P, tour: 0.55, large: 1.06, machoire: 1, menton: 3, sourcils: "#6a6c88", oeil: { w: 30, h: 16, iris: ["#6f93bf", "#2b4068", "#c5e6ff"], regard: [0.4, 0.1], ouvert: 0.86, incline: -0.5, paupiere: 1 }, sourcil: { epais: 9.5, froncer: 0.25, lever: -0.6 }, bouche: "lasse", nez: 1.2, rides: 2, joues: 0.1, blesse: o.wounded, barbe: g(barbeCourte(T("#8f8794", { o: "#6b627c", t: "#5b5670" }), { tour: 0.55, menton: 3 }), "", 'opacity=".5"'), surPeau: ombreCoiffe(P, front, -3, 5) });
  const ruban3 = (x, y, r, a, b) => place(echarpe("0,0 24,14 52,8 84,22", 17, T(a), { profil: "bande", raies: b }) + rivet(0, 0, 6), x, y, r);
  const espadon = place(forme("-17,0! 17,0! 15,-330 0,-366! -15,-330", A, { o: [9, 0], w: 3, dedans: aplat("2,0! 17,0! 15,-330! 0,-366! 2,-330!", A.l) + trait("0,-20 0,-250", A.o, 5) + aplat("20,-150! 8,-158! 20,-168!", A.t) }) + forme("-48,-6! -40,-14 40,-14 48,-6! 48,8! 0,14 -48,8!", M.laiton, { o: 7, w: 3 }) + forme("-9,10! 9,10! 9,130! -9,130!", M.cuirSombre, { o: 4, dedans: traits(["-9,30 9,40", "-9,52 9,62", "-9,74 9,84", "-9,96 9,106"], M.cuirSombre.t, 2.2) }) + rond(0, 138, 14, M.laiton.t) + rond(0, 138, 11, M.laiton.b), 214, 398, -31, 1.02);
  return equipage({
    ...o, air: "acier", graine: 41, sol: [452, 440],
    engin: dirigeable(424, 236, 0.58, { a: "#cfe0ee", k: 0.4, c: "#5d7396" }) + dirigeable(470, 160, 0.3, { a: "#cfe0ee", k: 0.55, c: "#5d7396" }), tete: [262, 206, 0, 1], ailes: [262, 344, 1.02], toileAiles: T("#eef4ff", { o: "#a5b5d8" }),
    cape: "",
    corps: place(cou(P, { l: 1.2, tour: 0.55 }), 262, 206, 0) + forme("206,330 140,346 78,378 46,450 34,570 480,570 470,440 440,374 376,342 318,330 262,372", B, { o: 24, r: 5, w: 3, dedans: traits(["104,420 122,470 116,540", "424,420 412,470"], B.t, 2.4) }),
    tenue: forme("176,392! 262,420 350,392! 380,470 384,570 140,570 146,470", T("#6f7fa6"), { o: 12, w: 3 }) + trait("264,420 264,570", "#2c2c54", 3) + forme("186,340 220,366 262,374 306,366 342,340! 366,372 340,420 264,446 190,420 162,372!", A, { o: 14, r: 6, w: 3.2, dedans: trait("176,378 264,414 354,378", A.t, 2.4) + traits(["206,396 220,408", "310,384 300,398 308,404"], A.t, 2.4) + rond(236, 392, 9, A.o) }) + rivets("184,384 344,384 264,430", 4.6, M.laiton) + S.boules([[186, 332, 26], [164, 356, 27], [152, 390, 26], [156, 424, 25], [168, 456, 22]], laine, { w: 3 }) + S.boules([[342, 332, 26], [364, 356, 27], [376, 390, 26], [372, 424, 25], [360, 456, 22]], laine, { w: 3 }) + sangle("160,520 264,540 368,520", 15),
    peau: v.tout + trait("-40,-34 -30,-22 -34,-12", "#fff0dc", 4) + trait("-34,14 -30,22", "#fff0dc", 3.4),
    cheveux: coiffe(GRIS, [front], { o: 8, fils: ["40,-74 34,-92 14,-106", "14,-78 4,-96 -18,-108", "-14,-72 -28,-88 -50,-96", "-38,-60 -56,-70 -78,-74", "-52,-30 -66,-38 -82,-36"], reflets: [["50,-82 42,-98 24,-110", 9], ["18,-92 8,-104 -10,-112", 9], ["-20,-88 -36,-98 -54,-102", 9]] }),
    accessoire: ruban3(408, 392, 8, "#e8574f", "#ffffff") + ruban3(414, 418, 20, "#3fae7a", "#ffe27a") + ruban3(404, 444, 32, "#4f86e0", "#ffd0a0"),
    arme: espadon + forme("262,600! 262,540! 320,524! 380,600!", B, { o: 10 }) + poing(262, 474, M.cuir, { r: -31, s: 1.22, manchette: M.cuirSombre }),
  });
}

// ---------------------------------------------------------------------------------------------------
// Ysaline, l'éclaireuse
// ---------------------------------------------------------------------------------------------------
const VERT = T("#6fb544", { o: "#3a7a4c", l: "#e0f59a", t: "#173c34" });
export function eclaireuse(o) {
  const P = PEAUX.brune, N = T("#40304e", { o: "#251a38", l: "#a083b8", t: "#150c24" }), or = M.laiton;
  const fr = "0,-104 44,-96 62,-66 64,-20! 54,-30 48,-50! 40,-26 20,-22 14,-34 20,-56! 0,-32 -24,-20 -36,-28 -22,-56! -46,-34 -48,-6 -60,4 -58,-34! -70,-14 -66,16 -78,26 -84,-40 -56,-92";
  const v = visage({ peau: P, tour: 1, machoire: 0.24, menton: -2, sourcils: "#2a1a34", cils: 0.8, encre: "#24142e", oeil: { w: 34, h: 24, iris: ["#d59a35", "#6d3a1c", "#ffeb9a"], regard: [0.8, -0.3], incline: 3 }, sourcil: { epais: 6.6, froncer: 0.8 }, bouche: "neutre", levres: "#a8504a", blesse: o.wounded, joues: 0.3, surPeau: ombreCoiffe(P, fr) });
  const arc = place(`<path d="M0,-210C78,-150 40,-40 34,0C40,40 78,150 0,210" fill="none" stroke="${M.bois.t}" stroke-width="16"/><path d="M0,-210C78,-150 40,-40 34,0C40,40 78,150 0,210" fill="none" stroke="${M.bois.b}" stroke-width="10"/><path d="M3,-206C76,-146 38,-40 32,0" fill="none" stroke="${M.bois.l}" stroke-width="3"/>` + trait("0,-210 0,210", "#fffbe8", 2.4) + rouage(8, -196, 14, or, { n: 8 }) + rouage(8, 196, 14, or, { n: 8 }), 118, 300, -14, -1, 1);
  const longue = place(forme("-104,-15! -30,-17! -30,17! -104,15!", or, { o: 9, r: 4, w: 3 }) + forme("-34,-21! 46,-23! 46,23! -34,21!", M.cuir, { o: 11, r: 4, w: 3 }) + forme("42,-27! 112,-31! 112,31! 42,27!", or, { o: 13, r: 5, w: 3 }) + forme("108,-35! 122,-35! 122,35! 108,35!", or, { o: 8, w: 3 }) + S.rond(122, 0, 9, or.t, 1, 34) + S.rond(123, 0, 6, "#a8ecff", 1, 29) + aplat("120,-24! 126,-20! 122,4! 118,2!", "#fff") + rivets("54,-18 98,-20", 3.6, M.cuivre), 338, 418, -20, 1.02);
  return equipage({
    ...o, air: "feuille", graine: 51, sol: [462, 452], soleil: [400, 52],
    engin: ile(430, 206, 0.62, { a: "#c8efd8", k: 0.2 }), tete: [258, 212, 2, 0.95], ailes: [256, 346, 1], toileAiles: T("#eaffd0", { o: "#9fd08a" }),
    cape: arc + forme("230,310 140,330 60,320 -30,350! -50,420 -20,500! 40,480 90,520 120,580 260,580", VERT, { o: [16, -24], r: 4, w: 3, dedans: aplat("180,340 100,372 10,372! 20,400 100,410 170,380!", VERT.o) }),
    corps: place(cou(P, { l: 0.76 }), 258, 212, 2) + forme("224,330 164,350 122,382 98,450 92,570 424,570 420,440 392,378 342,348 296,330 260,360", T("#f3e4c2", { o: "#cfa98e" }), { o: 18 }),
    tenue: forme("176,392! 262,428 346,392! 372,470 380,570 142,570 152,470", M.cuir, { o: 14, r: 4, w: 3, dedans: traits(["262,428 258,570"], M.cuir.t, 2.4) + traits(["240,456 282,470", "240,484 282,498", "240,512 282,526"], M.corde.b, 4) }) + sangle("146,372 230,450 330,570", 15, M.cuirSombre),
    arriere: forme("66,-54 62,-100 24,-134 -34,-142 -92,-124 -122,-78! -168,-84 -206,-62! -150,-46 -120,-20 -112,40 -84,96 -40,120 6,112 20,60! 50,-30!", VERT, { o: [16, -12], r: 6, w: 3 }),
    peau: v.tout,
    cheveux: coiffe(N, [fr], { o: 8, reflets: [["34,-86 44,-74 46,-62", 8], ["2,-88 8,-76 6,-64", 9], ["-34,-82 -40,-68 -46,-52", 8]], fils: ["22,-92 34,-70 22,-56", "-14,-92 -8,-72 -20,-56", "-50,-78 -60,-56 -58,-36"] }) + forme("70,-44! 78,-96 34,-140 -34,-148 -92,-126 -120,-74 -118,-10 -100,48 -74,92! -70,40 -84,-10 -84,-54 -56,-92 0,-104 48,-92!", VERT, { o: 10, r: 6, w: 3, dedans: traits(["-20,-146 -26,-124 -22,-102", "-86,-124 -76,-104 -66,-86", "-116,-40 -98,-36 -84,-36"], VERT.t, 2, 0.6) }) + lunettes(2, -114, { r: -6, verre: ["#d8f59a", "#4f9a4a"], tour: 0.9 }) + place(forme("0,0 16,-24 18,-62 4,-104! -12,-66 -14,-26", M.toile, { o: 6, w: 2.8, dedans: aplat("-40,-120! 40,-120! 40,-78! 0,-70 -40,-82!", "#e8574f") + trait("0,0 4,-100", M.toile.t, 2) }), -72, -112, -52, 1.05),
    accessoire: forme("196,330 150,336 128,372! 200,398 262,402 328,392 380,366! 356,332 312,326 262,356", VERT, { o: 11, r: 5, w: 3 }) + rouage(262, 392, 16, or, { n: 8 }),
    arme: longue + forme("360,600! 392,506! 440,494! 520,600!", T("#f3e4c2", { o: "#cfa98e" }), { o: 10 }) + poing(388, 430, M.cuirClair, { r: 66, s: 1.12, manchette: M.cuir }) + forme("110,600! 170,520! 214,506! 230,600!", T("#f3e4c2", { o: "#cfa98e" }), { o: 10 }) + poing(262, 462, M.cuirClair, { r: 64, s: 1.06 , flip: false }),
  });
}
export { courbe };
