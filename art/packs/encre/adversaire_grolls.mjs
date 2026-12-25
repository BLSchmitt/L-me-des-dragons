// Les deux grolls : des cavernes, du poil, et des nez comme des citrouilles. Le mouton, lui, attend que ça passe.
import * as S from "./style.mjs";
import { calque, croc, membre, oeilBete, orteil } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, aplat, place, ellipse } = S;

const POIL = { base: "#8d6a9c", ombre: "#4c3268", clair: "#c8a3d2" };
const POIL2 = { base: "#b0704e", ombre: "#6a3548", clair: "#e6a878" };
const PEAU = { base: "#e9a68f", ombre: "#a8576a", clair: "#ffd3b8" };
const PEAU2 = { base: "#e8b48a", ombre: "#a8625c", clair: "#ffdcb4" };
const CORNE = M.pierre;
const o = (m, decal = 22) => ({ w: 7.5, ombre: m.ombre, decal, lumiere: m.clair, lisere: 7 });
const poils = (couleur, ...l) => l.map((d) => trait(d, [1, 7, 0.4], couleur)).join("");

/** Mouton sous le bras, l'œil las. */
function mouton() {
  return (
    forme(S.festons("-60,-20! -44,-46! -10,-54! 26,-50! 54,-30! 60,4! 40,30! 4,38! -34,32! -58,10!", 0.42), "#fffaf0", { w: 6, ombre: "#c9b8d8", decal: 14, dedans: "" }) + trait("20,34 24,60 20,74", [10, 9, 9]) + trait("40,28 48,52 46,68", [10, 9, 9]) +
    forme("-52,-30 -86,-38 -104,-20 -106,8 -92,26 -70,22 -52,4", "#5a4672", { w: 5.5, ombre: "#33264f", decal: 7 }) + forme("-58,-30! -40,-44 -26,-36! -38,-22 -52,-18!", "#5a4672", { w: 4.5, ombre: "#33264f", decal: 4 }) + ellipse(-86, -10, 9, 9, "#fff") + ellipse(-88, -7, 3.6, 4, ENCRE) + aplat("-98,-22! -74,-22! -74,-10! -98,-9!", "#5a4672") + trait("-97,-9 -86,-11 -75,-10", [2, 4, 2]) + trait("-102,12 -92,14 -84,10", [1, 3, 1], "#c9b8d8") +
    forme(S.festons("-62,-42! -40,-54! -34,-40! -56,-30!", 0.4), "#fffaf0", { w: 4.5 }) + forme("-62,18! -44,14! -46,34! -40,40! -70,40! -66,34!", M.laiton.base, { w: 4.5, ombre: M.laiton.ombre, decal: 4 })
  );
}

/** Le grand, un talus de poils ; son nez pend jusqu'à la bouche. */
function grand() {
  const m = POIL;
  let s = forme("420,540 414,602! 526,602! 530,540", m.base, o(m)) + forme("550,540 548,602! 628,602! 630,540", m.base, o(m)) + [0, 1, 2].map((i) => orteil(502 - i * 32, 578, 36, 26, PEAU, { w: 5.5 })).join("") + [0, 1].map((i) => orteil(606 - i * 32, 578, 36, 26, PEAU, { w: 5.5 })).join("");
  s += forme("300,230! 318,170! 352,170! 372,120! 404,138! 440,98! 462,130! 508,114! 520,170! 566,172! 566,212! 604,236! 592,276! 624,316! 604,350! 632,404! 606,430! 624,490! 594,500! 598,552! 560,540! 536,574! 506,548! 470,578! 444,548! 404,568! 386,534! 340,540! 336,490! 300,480! 312,420! 284,380! 306,330! 284,290!", m.base, { ...o(m, 34), dedans: aplat("330,360 400,340 470,370 486,450 450,540 340,530 320,440", "#a98ab8") + poils(m.ombre, "520,240 536,270 530,300", "560,330 572,360 564,390", "540,430 554,462 546,490", "480,200 494,226 490,250") + poils(m.clair, "450,170 462,190 460,210", "500,310 510,334 506,352") });
  // Bras au sol, puis bras au mouton.
  s += place(mouton(), { x: 494, y: 440, e: 1.06 });
  s += membre("570,300 618,372 596,450 520,486", [96, 92, 74, 58], m, { w: 7, decal: 20, lisere: 5, dedans: poils(m.ombre, "600,360 612,390 600,420", "572,420 570,448 552,470") }) + [[528, 470, 34, 44, 74], [522, 496, 34, 46, 84], [532, 520, 30, 40, 96]].map(([x, y, l, h, r]) => orteil(x, y, l, h, PEAU, { r, w: 5.5 })).join("");
  // Figure : une fente dans le poil. Le nez d'abord, le reste s'arrange.
  let t = forme("104,-46! 128,-72 160,-74! 150,-40 120,-14!", PEAU.base, { w: 6.5, ombre: PEAU.ombre, decal: 9, lumiere: PEAU.clair, lisere: 4 });
  t += forme("96,-20 92,-66 40,-88 -30,-82 -66,-46 -78,10 -70,70 -30,104 30,106 78,72", PEAU.base, { ...o(PEAU, 18), w: 7 });
  t += S.boucheOuverte("-56,62! -10,78 40,70 72,40! 66,74 30,96 -20,98 -50,84!", { fond: "#4a1f3c" }) + croc("-46,86! -36,54! -22,92!", { w: 4.5 }) + croc("34,88! 48,46! 62,74!", { w: 4.5 });
  t += oeilBete(-30, -34, 14, { peau: PEAU, ouvert: 0.62, penche: 0.3, iris: ["#ffe14d", "#c98a1f", "#fff6b0"], w: 4.4 }) + oeilBete(32, -36, 17, { peau: PEAU, ouvert: 0.62, penche: -0.3, iris: ["#ffe14d", "#c98a1f", "#fff6b0"], w: 4.6 });
  t += forme("0,-46 -26,-20 -76,14 -112,40 -118,78 -90,102 -46,100 -14,78 8,50 20,16 18,-24", "#f08a74", { w: 7.5, ombre: "#b0476a", decal: 20, lumiere: "#ffc4a4", lisere: 7, dedans: [[-70, 40, 6], [-54, 24, 5], [-84, 56, 4], [-30, 40, 5]].map(([x, y, r]) => ellipse(x, y, r, r * 0.8, "#cf5f6c")).join("") }) + ellipse(-94, 84, 13, 9, ENCRE, 20) + ellipse(-54, 86, 13, 9, ENCRE, -14) + trait("-60,8 -30,-10 -14,-30", [0, 9, 0], "#ffe2cc") + traits(3, "-96,92 -104,104", "-86,94 -88,108", "-54,96 -58,110", "-46,94 -44,108");
  t += forme("-86,-30! -62,-62! -70,-92! -34,-84! -20,-120! 12,-92! 40,-122! 58,-88! 100,-96! 98,-54! 124,-30! 92,-22 70,-58 20,-66 -30,-60 -60,-36!", m.base, { ...o(m, 12), w: 6.5, lisere: 5 });
  // Corne de pierre, et la chauve-souris qui en a fait sa chambre.
  t += forme("60,-84! 72,-140 110,-174! 112,-128 104,-76!", CORNE.base, { w: 6, ombre: CORNE.ombre, decal: 9, lumiere: CORNE.clair, lisere: 4, dedans: traits(3.4, "68,-112 86,-108 104,-114", "76,-136 90,-134 108,-140") }) + forme("-40,-88! -52,-130 -36,-158! -18,-126 -10,-92!", CORNE.base, { w: 6, ombre: CORNE.ombre, decal: 7, lumiere: CORNE.clair, lisere: 4 });
  return { fond: s, tete: place(t, { x: 402, y: 212, r: -3 }) };
}

/** Le petit, le nez au vent : il a senti quelqu'un. */
function flaireur() {
  const m = POIL2;
  let s = forme("112,540 108,602! 196,602! 198,540", m.base, o(m)) + forme("222,540 224,602! 306,602! 308,540", m.base, o(m)) + [0, 1, 2].map((i) => orteil(172 - i * 28, 580, 31, 24, PEAU2, { w: 5.5 })).join("") + [0, 1, 2].map((i) => orteil(284 - i * 28, 580, 31, 24, PEAU2, { w: 5.5 })).join("");
  s += forme("118,400! 96,420! 104,448! 78,470! 96,496! 80,530! 110,536! 116,570! 146,556! 170,582! 198,560! 226,584! 250,558! 284,572! 294,540! 322,530! 306,496! 326,464! 300,440! 306,400! 276,390 200,370", m.base, { ...o(m, 26), dedans: aplat("110,460 170,436 230,452 240,520 200,580 120,560", "#cf946a") + poils(m.ombre, "270,440 284,466 276,490", "250,500 262,526 252,546") + poils(m.clair, "240,410 252,430 250,446") });
  // Massue de stalactite.
  s += place(forme("-22,-70! 22,-74! 16,20 6,110! -8,108! -16,20", CORNE.base, { w: 6.5, ombre: CORNE.ombre, decal: 12, lumiere: CORNE.clair, lisere: 5, dedans: traits(3.6, "-20,-40 0,-34 20,-42", "-18,-8 0,-2 18,-10") + S.fissure("4,-72 -4,-52 6,-38", 4) }), { x: 318, y: 496, r: 20 }) + membre("280,430 328,458 314,504", [68, 56, 42], m, { w: 7, decal: 14, lisere: 5 }) + [[328, 490, 26, 34, 100], [324, 512, 26, 34, 106]].map(([x, y, l, h, r]) => orteil(x, y, l, h, PEAU2, { r, w: 5 })).join("");
  // Tête renversée, narines grandes ouvertes.
  let t = forme("64,20! 96,4 122,14! 108,42 76,52!", PEAU2.base, { w: 6, ombre: PEAU2.ombre, decal: 8, lumiere: PEAU2.clair, lisere: 4 });
  t += forme("78,10 62,-36 18,-52 -32,-44 -62,-10 -70,34 -52,72 -8,90 46,82 76,52", PEAU2.base, { ...o(PEAU2, 16), w: 7 });
  t += trait("-44,58 -10,68 26,58 44,42", [2, 7, 7, 2]) + croc("-30,64! -26,38! -12,68!", { w: 4 }) + croc("14,64! 22,36! 34,54!", { w: 4 });
  t += trait("-40,-12 -28,-20 -16,-12", [2, 7, 2]) + oeilBete(28, -12, 16, { peau: PEAU2, ouvert: 0.7, iris: ["#8fe0ff", "#2b6fa4", "#e2fbff"], vers: [-0.4, -0.1], w: 4.6 });
  t += forme("6,-6 -10,-34 -48,-72 -88,-90 -122,-76 -128,-42 -104,-16 -66,2 -36,24 -4,28", "#f59a70", { w: 7.5, ombre: "#bb5168", decal: 15, lumiere: "#ffd0a8", lisere: 6, dedans: [[-50, -30, 5], [-36, -14, 4], [-62, -46, 4]].map(([x, y, r]) => ellipse(x, y, r, r * 0.8, "#d96a62")).join("") }) + ellipse(-114, -62, 10, 14, ENCRE, -36) + ellipse(-98, -34, 9, 13, ENCRE, -50);
  t += forme("-60,-30! -48,-62! -30,-52! -20,-86! 4,-62! 24,-94! 40,-62! 72,-74! 72,-40! 100,-30! 82,0! 98,20! 70,14 50,-24 10,-38 -30,-32!", m.base, { ...o(m, 10), w: 6.5, lisere: 5 });
  s += place(t, { x: 194, y: 376, r: 4, e: 1.08 });
  // L'odeur : trois volutes.
  s += S.traitsC("#fff", 6, "44,300 30,284 44,266 28,248", "76,278 64,260 76,244", "22,330 6,318 14,300");
  // Bras avant, la main en cornet.
  s += membre("124,430 82,462 70,512", [66, 54, 40], m, { w: 7, decal: 14, lisere: 5 }) + [[88, 520, 26, 36, -4], [66, 524, 28, 38, 4], [44, 518, 26, 34, 12]].map(([x, y, l, h, r]) => orteil(x, y, l, h, PEAU2, { r, w: 5 })).join("");
  return s;
}
const chauveSouris = () => forme("-6,-24! -30,-10 -38,20! -26,16 -18,30! -8,22 0,34! 8,22 18,30! 26,16 38,20! 30,-10 6,-24!", "#4f4a8c", { w: 5, ombre: "#2c2760", decal: 7, lumiere: "#8d8ad0", lisere: 3 }) + forme("-13,18 -15,34 -20,48! -8,42 8,42 20,48! 15,34 13,18", "#4f4a8c", { w: 4.5, ombre: "#2c2760", decal: 4 }) + ellipse(-6, 30, 3.6, 4, "#ffe14d") + ellipse(6, 30, 3.6, 4, "#ffe14d");

export function grolls() {
  S.dessin();
  const g = grand();
  const cadre = (svg) => place(svg, { e: 0.93, cx: 200, cy: 602, x: 2 });
  return [calque("corps", cadre(g.fond)), calque("tete", cadre(g.tete + place(chauveSouris(), { x: 512, y: 92, r: 6, e: 0.9 }))), calque("accessoire", cadre(flaireur()))];
}
