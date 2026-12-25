// Les soudards : un costaud à la chope, un grand maigre qui réclame sa pièce, un petit sous un casque trop large. La solde n'arrive plus.
import * as S from "./style.mjs";
import { calque, membre, poigne } from "./monstres.mjs";
const { M, PEAUX, CHEVEUX, ENCRE, forme, trait, traits, traitsC, aplat, place, plis, rivet, ellipse, ovale } = S;

const A = M.acier;
const MOUTARDE = { base: "#e8b13e", ombre: "#9a5a2c", clair: "#ffe07c" };
const PRUNE = { base: "#7a4b9c", ombre: "#432a6a", clair: "#b48ad8" };
const LIN = { base: "#f3e2c4", ombre: "#bf9a8c", clair: "#fffaf0" };
const BOTTE = { base: "#7b4632", ombre: "#43233a", clair: "#ab6d49" };
const fer = { w: 6, ombre: A.ombre, decal: 13, lumiere: A.vif, lisere: 5 };
/** Crevés de lansquenet : bandes prune sur moutarde. */
const bandes = (...l) => l.map((d) => aplat(d, PRUNE.base)).join("");
const botte = (x, y, l) => place(forme("22,-56! -22,-56! -26,-26 -62,-16 -72,0! 26,0! 24,-26", BOTTE.base, { w: 6, ombre: BOTTE.ombre, decal: 10, lumiere: BOTTE.clair, lisere: 4, dedans: trait("-80,-7 -20,-8 40,-7", [6, 6, 6], BOTTE.ombre) }) + forme("-28,-66! 28,-66! 26,-46! -26,-46!", BOTTE.base, { w: 5.5, ombre: BOTTE.ombre, decal: 6 }), { x, y, e: l });

/** Petit œil d'homme las ou rusé, posé sur une grosse figure. */
const oeil = (x, y, r, p, { ouvert = 0.6, penche = 0, vers = -0.35 } = {}) => {
  const yh = y - r + (1 - ouvert) * 2 * r;
  return ellipse(x, y, r * 1.06, r, "#fffaf2") + S.dedans(ovale(x, y, r * 1.06, r), ellipse(x + vers * r, y + r * 0.1, r * 0.46, r * 0.52, ENCRE) + ellipse(x + vers * r + r * 0.16, y - r * 0.1, r * 0.14, r * 0.15, "#fff") + aplat([[x - r * 1.5, y - r * 2, 1], [x + r * 1.5, y - r * 2, 1], [x + r * 1.5, yh + penche * r, 1], [x - r * 1.5, yh - penche * r, 1]], p.ombre)) + trait([[x - r * 1.2, yh - penche * r * 0.9 + 1], [x, yh], [x + r * 1.2, yh + penche * r * 0.9 + 1]], [2.4, 5, 2.4]) + trait([[x - r * 0.8, y + r * 1.3], [x, y + r * 1.6], [x + r * 0.8, y + r * 1.25]], [0.4, 3, 0.4], p.creux);
};

/** Le maigre, au fond à droite : chapeau à plume, bandeau sur l'œil, hallebarde. */
function maigre() {
  const p = PEAUX.claire;
  const hampe = forme("-7,-250! 7,-250! 8,268! -8,268!", M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 6 });
  const fers = forme("-2,-330! 12,-262! -12,-262!", A.base, { ...fer, decal: 6, lisere: 3 }) + forme("-8,-262! -44,-282 -72,-260! -60,-222 -66,-188! -34,-196 -8,-218!", A.base, { ...fer, decal: 10 }) + forme("8,-250! 44,-262! 30,-236! 8,-226!", A.base, { ...fer, decal: 6, lisere: 3 }) + S.rouage(0, -240, 17, { dents: 8, w: 4 });
  let s = place(hampe + fers, { x: 597, y: 342, r: 3, e: 0.92 });
  s += botte(500, 602, 0.86) + botte(578, 602, 0.86);
  s += forme("470,430 466,500 478,556! 520,556! 524,470! 540,556! 588,556! 592,490 578,420", MOUTARDE.base, { w: 6, ombre: MOUTARDE.ombre, decal: 12, lumiere: MOUTARDE.clair, lisere: 4, dedans: bandes("484,420! 498,420! 496,570! 480,570!", "506,420! 518,420! 516,570! 504,570!", "548,420! 560,420! 566,570! 550,570!", "574,420! 584,420! 594,570! 582,570!") });
  s += forme("478,248 462,300 464,360 456,440! 520,452 592,438! 584,350 590,290 566,244", LIN.base, { w: 6, ombre: LIN.ombre, decal: 14, dedans: "" }) + forme("486,246 470,300 474,366 462,442! 516,450! 520,330 512,252!", PRUNE.base, { w: 6, ombre: PRUNE.ombre, decal: 12, lumiere: PRUNE.clair, lisere: 4 }) + forme("536,250! 548,330 544,450! 594,438! 588,350 592,290 570,244", PRUNE.base, { w: 6, ombre: PRUNE.ombre, decal: 14, lumiere: PRUNE.clair, lisere: 4, dedans: plis(6, "566,290 562,350 568,410") });
  s += forme("458,402! 526,416 592,400! 594,420! 526,438 456,422!", BOTTE.base, { w: 5, ombre: BOTTE.ombre, decal: 6 }) + forme("512,402! 540,400! 540,436! 512,438!", M.laiton.base, { w: 4.5, ombre: M.laiton.ombre, decal: 5 });
  s += membre("572,276 612,318 602,372", [46, 40, 30], PRUNE, { w: 6 }) + poigne(p, { x: 606, y: 384, r: 3, e: 0.72 });
  // Tête : long nez, moustaches fines.
  let t = forme("-18,44! -22,96! 30,96! 34,30!", p.base, { w: 5, ombre: p.ombre, decal: 14 }) + forme("40,-40 48,0 42,40 18,72 -14,80 -34,60 -42,30 -44,-10 -36,-44", p.base, { w: 6, ombre: p.ombre, decal: 11, dedans: aplat("-60,46 -30,52 0,44 30,50 40,90 -40,90", "#d9a493") });
  t += S.oreille(42, 8, p, { dir: -1, h: 34, l: 15 }) + forme("30,-30! 50,-34 62,0 52,40 44,14! 34,10 32,-10", CHEVEUX.noirs.base, { w: 4.5, ombre: CHEVEUX.noirs.ombre, decal: 6 });
  t += oeil(-24, -8, 11, p, { ouvert: 0.62, penche: 0.24 }) + forme("4,-20! 32,-18! 28,8 12,14 0,2!", ENCRE, { w: 0 }) + trait("-46,-34 0,-20 50,-20", [6, 6, 6]) + trait("6,-14 14,-16 22,-14", [0, 3, 0], "#8f83c0");
  t += forme("-14,-6 -40,16 -70,26 -72,38 -52,42 -26,38 -8,34", p.base, { w: 5.5, ombre: p.ombre, decal: 9, lumiere: p.clair, lisere: 4 }) + trait("-46,40 -38,32 -28,34", [1, 4, 1]) + trait("-30,54 -16,58 4,52", [1.4, 5, 1]) + trait("-22,46 -52,54 -72,46 -78,34", [6, 6, 4, 0.6]) + trait("-16,46 10,54 30,44 34,30", [6, 6, 4, 0.6]) + trait("-40,-26 -24,-32 -10,-24", [2, 6, 2]);
  const plume = forme("-4,-78! 2,-112 -22,-146 -64,-150! -56,-134 -66,-118! -42,-112 -28,-94 -30,-68!", MOUTARDE.base, { w: 5, ombre: MOUTARDE.ombre, decal: 8, lumiere: MOUTARDE.clair, lisere: 4 }) + trait("-16,-72 -14,-110 -52,-138", [2, 3, 0.4], MOUTARDE.ombre);
  t += forme("-44,-38! -40,-78 -4,-92 34,-84 46,-38!", PRUNE.base, { w: 6, ombre: PRUNE.ombre, decal: 11, lumiere: PRUNE.clair, lisere: 5 }) + plume + forme("-86,-30! -50,-54 0,-58 50,-52 84,-26! 40,-34 0,-36 -48,-32", PRUNE.base, { w: 6, ombre: PRUNE.ombre, decal: 7, lumiere: PRUNE.clair, lisere: 5 });
  s += place(t, { x: 520, y: 176, r: 3 });
  return s;
}
/** Le costaud : la chope levée, le ventre qui dépasse de la cuirasse. */
function costaud() {
  const p = PEAUX.halee;
  let s = botte(262, 602, 1.06) + botte(392, 602, 1.06);
  s += forme("214,450 206,520 216,544! 312,546! 322,480! 336,546! 436,544! 446,510 436,440", MOUTARDE.base, { w: 6.5, ombre: MOUTARDE.ombre, decal: 14, lumiere: MOUTARDE.clair, lisere: 5, dedans: bandes("226,430! 248,430! 244,560! 220,560!", "266,430! 286,430! 288,560! 266,560!", "352,430! 372,430! 376,560! 356,560!", "394,430! 414,430! 424,560! 402,560!") });
  // Épaule du fond, puis le ventre qui dépasse de la cuirasse.
  s += forme("246,248 206,300 190,372 206,440 260,480 336,488 408,474 448,424 452,350 430,280 392,240 320,226", LIN.base, { w: 7, ombre: LIN.ombre, decal: 22, dedans: plis(6, "232,444 280,468 330,470", "420,372 424,404 412,436") + trait("300,452 308,462 318,454", [1, 5, 1]) });
  s += forme("258,242 226,300 222,356 236,398! 290,416 360,416 424,394! 432,336 420,280 392,240 320,228", A.base, { ...fer, w: 7, decal: 22, lisere: 7, dedans: traits(5, "322,240 316,330 322,416") + S.fissure("372,300 384,316 376,330 390,350", 6) + traitsC(A.vif, 8, "392,268 404,300 404,336") + aplat("244,336 262,300 276,320 270,352 252,360", A.ombre) }) + rivet(246, 384, 6) + rivet(412, 380, 6) + rivet(284, 400, 6) + rivet(372, 400, 6);
  s += S.sangle("206,448 280,476 360,478 446,440", 24, { m: BOTTE, w: 5.5 }) + forme("300,458! 342,460! 342,498! 300,496!", M.laiton.base, { w: 5, ombre: M.laiton.ombre, decal: 6, lumiere: M.laiton.vif, lisere: 3 }) + S.rouage(321, 478, 12, { dents: 8, w: 3 });
  // Tête : cou de taureau, barbe rousse, nez rouge.
  let t = forme("56,-52 66,0 62,44 30,72 -20,76 -58,58 -70,20 -68,-30 -52,-58", p.base, { w: 6.5, ombre: p.ombre, decal: 14, lumiere: p.clair, lisere: 4 });
  t += S.oreille(64, 10, p, { dir: -1, h: 42, l: 18 });
  t += forme("60,20! 58,-10 46,16 14,26 -20,22 -50,28 -72,10! -86,40! -72,48! -86,74! -62,76! -66,104! -36,94! -22,124! -4,98! 20,116! 28,88! 54,92! 52,64! 72,56!", CHEVEUX.roux.base, { w: 6, ombre: CHEVEUX.roux.ombre, decal: 14, lumiere: CHEVEUX.roux.clair, lisere: 5, dedans: plis(5, "-40,56 -44,74 -40,88", "-6,62 -8,84 -14,98", "28,56 34,70 30,84") });
  t += S.boucheOuverte("-46,42! -20,46 14,38! 6,60 -16,68 -38,60!", { fond: "#6b1f3a", dents: "-46,40 -20,46 14,36 12,46 -20,54 -42,50", langue: "-32,66 -14,58 4,60 -10,74" });
  t += oeil(-42, -14, 12, p, { ouvert: 0.72, penche: 0.3 }) + oeil(4, -14, 14, p, { ouvert: 0.72, penche: -0.3 });
  t += forme("-22,-14 -54,4 -66,20 -56,36 -30,38 -10,28 -8,8", "#f08a62", { w: 5.5, ombre: "#c4513f", decal: 9, lumiere: "#ffd0a8", lisere: 4 }) + trait("-44,34 -36,26 -26,30", [1, 4, 1]);
  t += trait("-66,-32 -44,-38 -26,-26", [3, 13, 6], CHEVEUX.roux.ombre) + trait("-12,-26 10,-40 32,-30", [6, 14, 3], CHEVEUX.roux.ombre) + ellipse(30, 12, 11, 7, "#f27f5c");
  t += forme("-62,-40! -58,-82 -10,-104 40,-94 62,-44! 0,-52", A.base, { ...fer, decal: 15 }) + forme("-96,-32! -62,-54 0,-62 62,-58 98,-36! 60,-34 0,-40 -60,-32", A.base, { ...fer, decal: 7 }) + trait("0,-100 -6,-80 -4,-62", [2, 5, 2], A.ombre) + rivet(-34, -48, 5) + rivet(34, -50, 5);
  s += place(t, { x: 312, y: 172, r: -3, e: 1.08 });
  // Bras à la chope, levé ; l'autre poing sur la hanche.
  s += membre("424,276 476,334 460,398 426,430", [72, 58, 44, 36], LIN, { w: 6.5, decal: 14, clair: false }) + forme("428,424! 452,404! 470,428! 446,448!", BOTTE.base, { w: 5, ombre: BOTTE.ombre, decal: 6 }) + forme("438,416 418,420 404,436 408,454 426,462 446,450 454,432", p.base, { w: 5.5, ombre: p.ombre, decal: 8, dedans: traits(3.6, "408,446 418,440 426,444", "416,456 426,450 434,452") });
  s += membre("250,280 176,316 148,268 150,222", [74, 62, 46, 38], LIN, { w: 6.5, decal: 14, clair: false }) + forme("124,226! 178,228! 174,254! 128,252!", BOTTE.base, { w: 5.5, ombre: BOTTE.ombre, decal: 7 });
  const chope = forme("30,-24 60,-26 66,12 58,40 28,38! 28,24 46,22 48,-8 30,-10!", M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 6 }) + forme("-36,-44! 36,-44! 32,50! -32,50!", M.bois.base, { w: 6, ombre: M.bois.ombre, decal: 12, lumiere: M.bois.clair, lisere: 5, dedans: traits(3.6, "-12,-40 -11,46", "12,-40 11,46") + aplat("-40,-26! 40,-26! 40,-12! -40,-12!", M.laiton.base) + aplat("-40,26! 40,26! 40,40! -40,40!", M.laiton.base) + traits(3, "-40,-26 40,-26", "-40,-12 40,-12", "-40,26 40,26", "-40,40 40,40") }) + forme(S.festons("-42,-42! -36,-62! -10,-72! 18,-70! 40,-56! 44,-40! 20,-30! 8,-34! 0,-14! -14,-32!", 0.3), "#fffdf0", { w: 5, ombre: "#e3c9a4", decal: 7 });
  s += place(chope, { x: 146, y: 158, r: -14 }) + poigne(p, { x: 166, y: 184, r: -14, e: 0.96 });
  s += S.goutte(96, 116, 20, { c: ["#ffe59a", "#d9912e", "#fff"], r: -20 }) + S.goutte(120, 84, 15, { c: ["#ffe59a", "#d9912e", "#fff"], r: -8 });
  return s;
}
/** Le petit : casque jusqu'au nez, arbalète plus large que lui. */
function petit() {
  const p = PEAUX.claire;
  let s = botte(112, 602, 0.8) + botte(186, 602, 0.8);
  s += forme("76,520 78,560! 126,562! 132,530! 140,562! 194,560! 198,510", MOUTARDE.base, { w: 6, ombre: MOUTARDE.ombre, decal: 9, dedans: bandes("88,500! 100,500! 98,570! 84,570!", "112,500! 122,500! 122,570! 110,570!", "152,500! 164,500! 168,570! 156,570!", "178,500! 188,500! 196,570! 184,570!") });
  s += forme("90,434 66,480 68,536! 134,546 204,534! 204,478 180,432 134,420", PRUNE.base, { w: 6.5, ombre: PRUNE.ombre, decal: 14, lumiere: PRUNE.clair, lisere: 5, dedans: aplat("134,416! 210,416! 210,560! 136,560!", MOUTARDE.base) + trait("134,424 137,480 136,546", [4, 4, 4]) }) + S.sangle("72,520 134,530 202,518", 15, { m: BOTTE, w: 4.5 });
  // Tête : on ne voit que le nez, la bouche inquiète et les taches de rousseur.
  let t = forme("-42,-6 -46,22 -30,48 0,56 30,46 44,20 42,-8", p.base, { w: 6, ombre: p.ombre, decal: 10, dedans: aplat("-60,-20! 60,-20! 60,12 0,18 -60,10!", p.ombre) });
  t += trait("-24,38 -10,34 6,39", [1.6, 5, 1.6]) + forme("-10,0 -30,16 -30,28 -14,30 0,24 2,8", p.base, { w: 5, ombre: p.ombre, decal: 6, lumiere: p.clair, lisere: 3 }) + [[14, 28], [22, 24], [24, 33], [-36, 32]].map(([x, y]) => ellipse(x, y, 2.4, 2.2, "#c8704a")).join("");
  t += forme("-66,10! -72,-30 -52,-72 0,-90 52,-72 72,-28 66,12! 0,-2", A.base, { ...fer, w: 6.5, decal: 18, lisere: 7, dedans: trait("0,-92 -4,-46 -2,-2", [7, 6, 6], A.ombre) }) + forme("-78,16! -72,-6! 0,-20 72,-4! 78,18! 0,2", M.laiton.base, { w: 5, ombre: M.laiton.ombre, decal: 6, lumiere: M.laiton.vif, lisere: 3 }) + rivet(-52, 0, 4.4) + rivet(52, 2, 4.4) + rivet(0, -10, 4.4);
  // Deux yeux qui brillent dans la fente.
  t += aplat("-46,-34! -8,-40! 32,-36! 30,-20! -8,-24! -44,-18!", ENCRE) + ellipse(-26, -27, 6.4, 7, "#fff6c4") + ellipse(8, -30, 7.4, 7.6, "#fff6c4") + ellipse(-28, -26, 2.8, 3.4, ENCRE) + ellipse(6, -29, 3, 3.6, ENCRE);
  // Plumet cassé.
  t = forme("6,-84! 0,-112 20,-128 48,-120 62,-92! 46,-102 30,-104 22,-82!", "#e2574c", { w: 5, ombre: "#8f2748", decal: 7, lumiere: "#ff9a7a", lisere: 4 }) + t;
  s += place(t, { x: 132, y: 384, r: 4, e: 1.04 });
  // Arbalète tenue à deux mains.
  const arba = trait("-52,-54 26,0 -52,54", [3.4, 3.4, 3.4], "#fffaf0") + forme(S.ruban("-60,-62 -40,-46 -34,0 -40,46 -60,62", [8, 16, 20, 16, 8], 12), A.base, { ...fer, w: 5.5, decal: 6, lisere: 3 }) + forme("-52,-10! 110,-9! 122,14! 88,20! 60,9! -52,10!", M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 7, lumiere: M.bois.clair, lisere: 4 }) + trait("-84,0 -30,-1 24,0", [6, 6, 6]) + forme("-104,0! -78,-10! -78,10!", A.base, { w: 4.5, ombre: A.ombre, decal: 4 }) + S.rouage(30, 0, 14, { dents: 8, w: 4 });
  s += membre("178,452 214,482 190,508", [44, 38, 28], MOUTARDE, { w: 6 }) + place(arba, { x: 106, y: 502, r: 5, e: 0.92 }) + poigne(p, { x: 182, y: 512, r: 84, e: 0.6 }) + membre("94,452 76,480 112,500", [42, 36, 28], PRUNE, { w: 6 }) + poigne(p, { x: 122, y: 508, r: 95, e: 0.6 });
  return s;
}

export function soudards() {
  S.dessin();
  const cadre = (svg) => place(svg, { e: 0.97, cx: 318, cy: 602 });
  return [calque("cape", cadre(maigre())), calque("corps", cadre(costaud())), calque("tenue", cadre(petit()))];
}
