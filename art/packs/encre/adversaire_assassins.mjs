// Les assassins de la secte : l'une rase le sol, l'autre attend debout, deux lames croisées. Sous les capuches, deux lueurs vertes.
import * as S from "./style.mjs";
import { calque, membre, poigne } from "./monstres.mjs";
const { M, forme, trait, traits, traitsC, aplat, place, plis, rivet } = S;

const CAPE = { base: "#6a3a78", ombre: "#37205a", clair: "#a56cb8" };
const MANTE = { base: "#3a5a9a", ombre: "#232c68", clair: "#7c9fe0" };
const DOUBLURE = { base: "#2f8f7c", ombre: "#1c4f62", clair: "#7fe0b8" };
const CUIR = { base: "#4a3560", ombre: "#291c46", clair: "#7c62a0" };
const BANDE = { base: "#d8c8d8", ombre: "#8d78a8", clair: "#ffffff" };
const VERT = ["#d8ffb0", "#7dff8a", "#1f9f6a"];

/** Deux yeux de lumière dans le noir d'une capuche. */
const regard = (x, y, e, penche = 0.35) => {
  const oeil = (cx, l, s) => aplat([[cx - l, y - s * penche * l + 1, 1], [cx, y - 6 * e], [cx + l, y + s * penche * l - 1, 1], [cx, y + 6 * e]], VERT[1], `stroke="${VERT[2]}" stroke-width="${Math.round(46 * e)}" stroke-linejoin="round" paint-order="stroke"`) + aplat([[cx - l * 0.6, y - s * penche * l * 0.5, 1], [cx, y - 2.4 * e], [cx + l * 0.6, y + s * penche * l * 0.5, 1], [cx, y + 2.6 * e]], "#fbffe0");
  return oeil(x - 15 * e, 9 * e, 1) + oeil(x + 13 * e, 12 * e, -1);
};
/** Dague courbe, le manche en (0;0), la lame vers le haut. */
const dague = (e = 1) => place(forme("-8,-14! -14,-50 -2,-96 24,-126! 20,-84 14,-48 10,-14!", "#eaf3ff", { w: 5, ombre: "#8c9ccc", decal: 8, dedans: trait("4,-20 2,-60 14,-100", [0, 4, 0], "#fff") + trait("-6,-34 -4,-66 6,-96", [0, 4, 0], VERT[1]) }) + forme("-20,-16! 0,-10 20,-18! 18,-4! -18,-4!", M.laiton.base, { w: 4.5, ombre: M.laiton.ombre, decal: 4 }) + forme("-6,-4! 6,-4! 6,26! -6,26!", CUIR.base, { w: 4.5 }) + rivet(0, 30, 6), { e });

function debout() {
  // Cape qui claque derrière.
  let s = forme("404,188 470,230 520,320 600,356 634,340! 618,392 632,428! 590,424 580,470 602,512! 552,500 530,540 540,584! 480,560 440,580 380,560 340,300", DOUBLURE.base, { w: 7, ombre: DOUBLURE.ombre, decal: 18, lumiere: DOUBLURE.clair, lisere: 5, dedans: plis(9, "470,280 520,380 580,410", "450,330 490,430 530,480", "430,380 450,480 476,540") });
  // Jambes bandées.
  const botte = (x) => place(forme("20,-50! -18,-50! -20,-22 -58,-14 -76,2 -84,-8! -78,14! 24,14! 24,-20", CUIR.base, { w: 6, ombre: CUIR.ombre, decal: 9, lumiere: CUIR.clair, lisere: 4 }), { x, y: 588 });
  s += membre("424,410 440,490 442,552", [62, 48, 38], CUIR, { clair: false }) + botte(446) + membre("372,410 352,490 350,552", [66, 50, 40], CUIR) + traitsC(BANDE.base, 7, "334,498 352,506 372,500", "334,516 352,524 370,518", "424,500 440,508 460,502") + botte(352);
  // Tunique.
  s += forme("352,200 330,270 344,340 330,452! 362,440! 388,476! 416,442! 462,460! 446,340 462,270 440,200", CUIR.base, { w: 6.5, ombre: CUIR.ombre, decal: 16, lumiere: CUIR.clair, lisere: 5, dedans: plis(6, "380,356 372,400 376,436", "426,356 432,400 428,436") }) + forme("338,322! 394,338 452,320! 456,346! 394,364 336,348!", BANDE.base, { w: 5.5, ombre: BANDE.ombre, decal: 7 }) + S.fiole(362, 372, 52, { liquide: { base: VERT[1], ombre: VERT[2], clair: VERT[0] } }) + S.fiole(428, 370, 44, { liquide: { base: "#ff9ad0", ombre: "#b4468c", clair: "#ffe0f2" } });
  s += S.sangle("352,214 400,280 446,322", 17, { m: M.cuir, w: 4.5 });
  // Mantelet et capuche pointue.
  s += forme("330,196 292,246 288,300! 330,286! 350,318! 390,300! 430,322! 456,290! 502,304! 500,250 466,196 400,170", CAPE.base, { w: 7, ombre: CAPE.ombre, decal: 18, lumiere: CAPE.clair, lisere: 6, dedans: plis(7, "340,230 326,262 330,280", "456,226 474,262 470,284") });
  s += forme("330,214 312,150 330,92 372,52 440,18! 436,56 470,110 474,170 452,220 396,240", CAPE.base, { w: 7, ombre: CAPE.ombre, decal: 18, lumiere: CAPE.clair, lisere: 6, dedans: plis(7, "420,44 416,72 440,104", "448,130 456,170 440,204") }) + forme("342,204 326,150 342,108 374,92 410,106 428,150 416,202 376,226", "#1c1038", { w: 5, dedans: aplat("326,226 330,180 372,190 424,178 430,230 376,240", CUIR.ombre) + aplat("330,176! 372,188 422,172! 414,206 376,226 344,206", CUIR.base) + trait("332,177 372,189 424,173", [4, 4, 4]) + traits(3.4, "356,200 374,206 394,200") });
  s += regard(372, 150, 1.28) + forme("376,226 360,240 376,256 392,240", VERT[1], { w: 5, ombre: VERT[2], decal: 6 });
  // Une main brandit la fiole qui fume, l'autre tient la lame à l'envers, contre la hanche.
  s += place(dague(1.05), { x: 316, y: 356, r: -128 }) + membre("326,262 296,316 322,346", [58, 50, 34], CAPE, { decal: 12 }) + poigne(CUIR, { x: 318, y: 352, r: 48, e: 0.72 });
  s += forme(S.ruban("568,152 590,118 556,92 574,58 546,28", [6, 24, 32, 26, 2], 12), "#bff7a8", { w: 5, ombre: "#5fd07c", decal: 8 }) + S.fiole(564, 196, 72, { liquide: { base: VERT[1], ombre: VERT[2], clair: VERT[0] } }) + membre("460,262 526,304 560,252", [60, 50, 34], CAPE, { decal: 12 }) + forme("536,226 558,212 582,222 590,246 570,264 544,254", CUIR.base, { w: 5.5, ombre: CUIR.ombre, decal: 8, dedans: traits(3.4, "544,240 558,236 568,242", "548,226 562,224 576,232") });
  return s;
}

function rampante() {
  let s = forme("250,366 330,344 402,372 470,372 512,344! 512,392 544,414! 490,428 470,470! 420,452 380,480 330,470 250,440", CAPE.base, { w: 7, ombre: CAPE.ombre, decal: 14, lumiere: CAPE.clair, lisere: 5, dedans: plis(8, "340,384 420,404 480,396", "320,414 380,440 430,434") });
  // Jambe tendue loin derrière, jambe pliée dessous.
  s += membre("300,470 372,520 424,566", [74, 52, 38], CUIR) + traitsC(BANDE.base, 7, "376,540 392,524 402,506", "394,556 410,540 420,524") + forme("402,560! 428,540! 452,566 470,602! 398,602! 372,594!", CUIR.base, { w: 6, ombre: CUIR.ombre, decal: 9, lumiere: CUIR.clair, lisere: 4 });
  s += forme("210,360 176,410 180,470 230,506 300,500 338,452 326,392 270,350", CUIR.base, { w: 6.5, ombre: CUIR.ombre, decal: 16, lumiere: CUIR.clair, lisere: 5 }) + S.sangle("214,470 262,488 326,456", 18, { m: BANDE, w: 5, rivets: false });
  s += membre("284,476 208,490 232,556", [80, 62, 40], CUIR) + traitsC(BANDE.base, 7, "204,524 222,532 240,524", "210,540 228,548 246,540") + forme("252,552! 212,552! 210,576 172,584 150,592 142,582! 146,602! 258,602!", CUIR.base, { w: 6, ombre: CUIR.ombre, decal: 9, lumiere: CUIR.clair, lisere: 4 });
  // Mantelet et capuche, la tête lancée vers l'avant.
  s += forme("148,382 120,420 126,452! 158,440! 176,474! 208,446! 246,470! 270,434! 312,440! 306,392 270,356 200,344", MANTE.base, { w: 7, ombre: MANTE.ombre, decal: 15, lumiere: MANTE.clair, lisere: 6, dedans: plis(6, "160,400 152,424 156,436", "264,384 284,408 282,426") });
  s += forme("120,408 86,372 84,322 112,284 164,268 236,272 300,250! 280,288 272,340 240,390 176,418", MANTE.base, { w: 7, ombre: MANTE.ombre, decal: 16, lumiere: MANTE.clair, lisere: 6, dedans: plis(7, "274,268 240,284 216,280", "252,320 240,354 216,376") }) + forme("124,398 100,366 100,328 126,304 168,302 200,328 202,370 170,402", "#1c1038", { w: 5, dedans: aplat("92,362! 146,378 208,350! 214,420 100,420", CUIR.base) + trait("92,362 146,379 208,350", [4, 4, 4]) + traits(3.4, "128,390 146,394 164,388") });
  s += regard(144, 344, 1.18) + forme("166,412 150,426 166,442 182,426", VERT[1], { w: 5, ombre: VERT[2], decal: 6 });
  // Lame au ras du sol, bras avant.
  s += place(dague(0.95), { x: 112, y: 534, r: -74 }) + membre("170,440 124,476 106,524", [52, 40, 30], MANTE, { decal: 10 }) + traitsC(BANDE.base, 6, "94,498 110,506 128,502") + poigne(CUIR, { x: 114, y: 534, r: -74, e: 0.72 });
  return s;
}

export function assassins() {
  S.dessin();
  const cadre = (svg) => place(svg, { e: 0.96, cx: 300, cy: 602, x: -4 });
  return [calque("corps", cadre(debout())), calque("tenue", cadre(rampante()))];
}
