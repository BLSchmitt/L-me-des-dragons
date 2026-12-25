// Les gnolls : le meneur montre du doigt, le gros porte le butin, le petit ricane sous son seau. Tournés vers la gauche.
import * as S from "./style.mjs";
import { calque, croc, dents, fourrure, membre, oeilBete, pied, poigne } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, aplat, place, plis, rivet, ellipse } = S;

const ROUX = { base: "#ee9a4a", ombre: "#a9522f", clair: "#ffd48a" };
const SABLE = { base: "#d9b67c", ombre: "#8f6a5a", clair: "#fbe6b0" };
const GRIS = { base: "#c98d6c", ombre: "#7c4a52", clair: "#f2c39c" };
const BRUN = { base: "#6e3d38", ombre: "#40203a", clair: "#9d6250" };
const CREME = { base: "#ffe9c4", ombre: "#d9a07c", clair: "#fffaf0" };
const ROUGE = { base: "#d8433f", ombre: "#7f1f48", clair: "#ff8f6e" };
const VERT = { base: "#4b8f86", ombre: "#24506a", clair: "#9ad8c4" };
const taches = (...l) => l.map(([x, y, r, k = 0.75, a = 0]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${S.n1(r * k)}" fill="${BRUN.base}"/>`).join("");
const oreille = (d, creux, p) => forme(d, p.base, { w: 6, ombre: p.ombre, decal: 9, lumiere: p.clair, lisere: 4 }) + aplat(creux, "#c4625c");
const truffe = (d, x, y) => forme(d, "#3a2350", { w: 4 }) + ellipse(x, y, 7, 3.4, "#b9a4e0", -16);

/** Tête du meneur, profil de trois quarts. Repère : la nuque vers (60;30). */
function teteMeneur() {
  const p = ROUX;
  let s = oreille("16,-52! 0,-92 6,-128 26,-146! 52,-122 62,-84 54,-44!", "22,-62 12,-92 18,-118 28,-130 44,-110 50,-82 44,-58", p);
  s += oreille("-44,-52! -62,-84 -62,-112 -50,-128! -28,-108 -16,-80 -14,-56!", "-40,-62 -50,-88 -48,-108 -34,-94 -26,-72", p);
  // Crinière de crête, vers l'arrière.
  s += fourrure("-26,-56! -20,-92! -4,-76! 10,-112! 24,-82! 50,-112! 54,-74! 88,-88! 78,-48! 110,-44! 88,-14! 112,8! 82,22! 90,52! 50,40 20,-20", BRUN, { decal: 10 });
  s += forme("60,34 74,-8 58,-42 22,-62 -14,-62 -42,-46 -64,-26 -98,-14 -124,-6 -134,8 -124,24 -98,32 -88,54 -58,68 -20,72 24,66", p.base, {
    w: 6.5, ombre: p.ombre, decal: 14, lumiere: p.clair, lisere: 5,
    dedans: aplat("-140,-2 -100,-6 -60,-4 -30,18 -24,46 -50,80 -140,60", CREME.base) + aplat("-140,30 -92,36 -40,34 -26,30 -24,50 -50,84 -120,70", CREME.ombre) + aplat("-70,-30 -44,-50 -8,-44 16,-14 4,12 -26,16 -52,4 -70,-10", BRUN.base) + taches([44, 14, 8], [30, 34, 6], [54, -14, 6]),
  });
  // Gueule qui rit.
  s += S.boucheOuverte("-116,26! -84,28 -44,22 -8,2! -14,34 -44,54 -84,52!", { fond: "#6b1f3a", langue: "-84,48 -56,34 -24,34 -30,60 -70,64" });
  s += dents("-110,28 -84,29 -46,23 -16,10", 6, 13) + croc("-78,51! -72,33! -62,53!", { w: 3 }) + trait("-12,-6 -2,2 -8,14", [1, 5, 1]);
  s += truffe("-136,2 -128,-14 -110,-16 -104,-4 -116,8 -130,10", -118, -8) + "";
  s += oeilBete(-52, -26, 15, { peau: BRUN, ouvert: 0.72, penche: 0.42, iris: ["#ffd23a", "#d9762c", "#fff2a8"], vers: [-0.4, 0.1], w: 4 }) + oeilBete(-14, -20, 21, { peau: BRUN, ouvert: 0.72, penche: -0.42, iris: ["#ffd23a", "#d9762c", "#fff2a8"], vers: [-0.36, 0.1], w: 4.4 });
  // Balafre et anneau.
  return s + traits(4, "18,4 26,18 24,34") + S.rouage(56, -86, 13, { dents: 8, w: 3.4 });
}
/** Couronne taillée dans un rouage. */
const couronne = () => forme("-34,10! -40,-20! -24,-8! -14,-32! 0,-10! 16,-34! 22,-8! 40,-20! 36,10! 0,18", M.laiton.base, { w: 5, ombre: M.laiton.ombre, decal: 7, lumiere: M.laiton.vif, lisere: 3 }) + rivet(0, 4, 5, { base: "#e2574c", vif: "#ffd0c0" });

function meneur() {
  const p = ROUX;
  // Bras armé, au fond.
  let bras = membre("376,268 432,280 470,250 468,206", [54, 46, 38, 30], p) + taches([432, 272, 8], [462, 254, 6]);
  const sabre = forme("-9,-6! -26,-70 -30,-124 0,-190! 22,-196! 14,-130 20,-70 12,-6!", "#e9f1ff", { w: 5.5, ombre: "#8d9cc8", decal: 10, dedans: trait("4,-20 0,-80 2,-150", [0, 4, 0], "#fff") }) + forme("-28,-8! 26,-10! 30,4! -30,6!", M.laiton.base, { w: 5, ombre: M.laiton.ombre, decal: 4, lumiere: M.laiton.vif, lisere: 2 }) + forme("-7,4! 7,4! 8,52! -8,52!", M.cuir.base, { w: 5 });
  bras += place(sabre, { x: 474, y: 172, r: 26, e: 0.82 }) + place(poigne(p), { x: 464, y: 196, r: 26, e: 0.78 });
  let corps = membre("402,470 440,520 430,556 470,590 500,560 520,520", [18, 22, 18, 16, 20, 8], p, { w: 5.5, decal: 6 });
  // Jambes maigres, genoux en arrière.
  corps += membre("362,410 390,470 372,520 380,584", [62, 50, 30, 28], p) + membre("296,410 286,470 306,520 300,584", [66, 54, 32, 28], p) + pied(322, 602, 68, p, { aussi: [{ x: 78 }] });
  corps += forme("256,250 252,310 272,380 268,430! 392,430! 386,370 404,290 386,232 320,220", p.base, { w: 6.5, ombre: p.ombre, decal: 16, lumiere: p.clair, lisere: 5, dedans: aplat("266,250 330,250 350,320 330,400 270,420 250,340", CREME.base) + aplat("250,360 300,380 340,370 330,430 250,430", CREME.ombre) });
  corps += forme("330,226 364,226 406,250 412,310 392,392! 374,404! 344,396! 352,320 338,270", ROUGE.base, { w: 6, ombre: ROUGE.ombre, decal: 12, lumiere: ROUGE.clair, lisere: 4, dedans: plis(6, "388,270 380,320 386,370") }) + forme("250,256 242,316 264,394! 286,386! 280,320 290,250", ROUGE.base, { w: 6, ombre: ROUGE.ombre, decal: 9, lumiere: ROUGE.clair, lisere: 4 });
  corps += forme("262,398! 330,412 396,398! 400,424! 330,440 258,424!", M.cuir.base, { w: 5.5, ombre: M.cuir.ombre, decal: 7, lumiere: M.cuir.clair, lisere: 4 }) + S.rouage(318, 422, 19, { dents: 9 });
  corps += forme("258,430! 398,430! 408,474! 382,462! 366,488! 344,466! 318,492! 298,466! 276,484! 252,470!", VERT.base, { w: 5.5, ombre: VERT.ombre, decal: 10, lumiere: VERT.clair, lisere: 3 });
  // Bras qui désigne la proie.
  const doigts = forme("-2,-14 -28,-18 -62,-12 -64,-2 -30,0 -4,4", p.base, { w: 5, ombre: p.ombre, decal: 4 }) + croc("-58,-14! -80,-4! -58,0!", { w: 3.6 }) + forme("4,-22 -20,-16 -26,-2 -22,12 -4,20 22,14 26,-10", p.base, { w: 5, ombre: p.ombre, decal: 7 }) + traits(3.4, "-22,0 -10,2 -4,-2", "-20,8 -8,10 -2,6");
  const pointe = membre("284,264 236,286 196,262 172,246", [50, 42, 34, 28], p) + taches([232, 280, 8], [210, 266, 6]) + forme("222,300! 196,280! 210,244! 238,262!", BRUN.base, { w: 5, ombre: BRUN.ombre, decal: 6 }) + rivet(218, 272, 5) + place(doigts, { x: 160, y: 240, r: 10 });
  const cou = fourrure("262,210! 240,236! 256,242! 244,272! 270,268! 276,296! 300,278! 318,302! 334,274! 362,290! 366,258! 396,262! 384,226 350,196", CREME, { decal: 10 });
  return { fond: bras, corps, devant: pointe + cou + place(teteMeneur() + place(couronne(), { x: -2, y: -72, r: -8, e: 0.9 }), { x: 316, y: 164, r: 3 }) };
}

/** Le gros : tout en ventre, la langue pendante, un sac plus haut que lui. */
function gros() {
  const p = SABLE;
  let s = "";
  // Sac de butin : horloge, chandelier, poule.
  const poule = forme("-18,20! -26,0 -18,-22 0,-30 16,-18 22,6 16,22!", "#fffaf0", { w: 4.5, ombre: "#cdb6cc", decal: 7 }) + aplat("-8,-28 -10,-42 0,-36 6,-46 10,-32 16,-24", "#e2434a", `stroke="${ENCRE}" stroke-width="32" paint-order="stroke"`) + forme("-20,-14! -38,-8! -20,-2!", "#ffb52e", { w: 3.6 }) + ellipse(-8, -12, 4, 5, ENCRE) + ellipse(-7, -14, 1.6, 1.8, "#fff") + forme("-20,0 -24,12 -14,10", "#e2434a", { w: 3 });
  s += place(S.montre(0, 0, 32, { heure: [3, 42] }), { x: 584, y: 220, r: 18 }) + place(poule, { x: 528, y: 226, r: -6, e: 1.05 });
  s += forme("478,262! 516,240 560,238 602,258! 598,282! 626,330 634,400 612,470 540,480 484,430 470,340 492,286!", M.cuir.base, { w: 6.5, ombre: M.cuir.ombre, decal: 18, lumiere: M.cuir.clair, lisere: 5, dedans: plis(7, "510,276 502,310 508,340", "560,280 572,330 566,370", "594,284 610,330 612,372") + aplat("548,330! 586,322! 594,362! 556,372!", VERT.base) + S.traitsC("#ffe9c4", 3, "552,336 584,328", "590,330 594,358", "558,366 590,358", "554,340 560,364") });
  s += S.corde("478,276 520,264 560,264 606,276", 7);
  s += pied(484, 602, 74, p, { aussi: [{ x: 106 }] });
  s += forme("440,372 406,430 404,510 430,566 500,590 566,580 604,530 606,450 574,384 510,354", p.base, { w: 7, ombre: p.ombre, decal: 22, lumiere: p.clair, lisere: 6, dedans: aplat("410,440 460,410 520,420 548,480 520,560 440,580 400,520", CREME.base) + aplat("404,520 450,552 520,540 550,490 560,560 480,610 410,580", CREME.ombre) + trait("462,500 468,510 478,502", [1, 5, 1]) + taches([570, 420, 12], [588, 456, 9], [566, 462, 7], [582, 500, 10]) });
  // Bretelle rouge, qui tient mal.
  s += S.sangle("548,372 520,420 470,452 418,460", 22, { m: ROUGE, w: 5 });
  // Bras qui tient le sac.
  s += membre("574,400 612,372 604,322 574,292", [56, 46, 36, 30], p) + taches([606, 360, 7]) + poigne(p, { x: 562, y: 288, r: -70, e: 0.78 });
  // Massue plantée devant lui.
  const massue = forme("-9,70! 9,70! 14,-20 28,-60 26,-104 0,-120 -26,-104 -30,-60 -14,-20", M.bois.base, { w: 6, ombre: M.bois.ombre, decal: 11, lumiere: M.bois.clair, lisere: 5, dedans: traits(3.4, "-12,-94 -14,-50 -4,-10") }) + S.rouage(0, -66, 38, { dents: 9, m: M.acier, w: 5, trou: 0.3 });
  // Tête aplatie, enfoncée dans le cou.
  let t = oreille("22,-34! 34,-74 62,-92 86,-84! 82,-46 56,-14!", "38,-40 48,-66 70,-78 72,-54 54,-28", p) + oreille("-34,-40! -46,-74 -36,-98 -16,-106! -4,-74 -4,-46!", "-28,-50 -36,-74 -26,-92 -14,-70 -14,-52", p);
  t += fourrure("-22,-44! -14,-74! 2,-54! 18,-78! 26,-50! 46,-56! 42,-30 10,-24", BRUN, { decal: 6, w: 5 });
  t += forme("64,18 58,-22 26,-46 -14,-50 -50,-34 -76,-8 -102,0 -114,18 -108,40 -84,56 -40,66 14,64 50,50", p.base, { w: 6.5, ombre: p.ombre, decal: 12, lumiere: p.clair, lisere: 5, dedans: aplat("-120,4 -80,0 -48,4 -24,28 -30,70 -120,70", CREME.base) + aplat("-70,-20 -40,-40 4,-38 22,-12 4,10 -34,12 -62,4", BRUN.base) + taches([40, 10, 7], [34, 34, 8], [18, 46, 5]) });
  t += trait("-104,34 -72,42 -34,36 -10,16", [1.5, 5.5, 5, 1]) + dents("-100,35 -74,42 -36,37", 4, 9) + aplat("-70,42 -48,42 -44,66 -56,76 -70,66", "#ff7f78", `stroke="${ENCRE}" stroke-width="38" paint-order="stroke" stroke-linejoin="round"`) + trait("-58,44 -57,58", 2.6, "#c94a5c");
  t += truffe("-116,14 -106,0 -88,0 -84,12 -96,22 -110,22", -98, 6) + oeilBete(-46, -16, 14, { peau: BRUN, ouvert: 0.66, vers: [-0.2, 0.5], w: 4 }) + oeilBete(-8, -14, 19, { peau: BRUN, ouvert: 0.74, vers: [-0.1, 0.1], w: 4.4 });
  s += place(t, { x: 494, y: 366, r: -4, e: 1.06 });
  s += place(massue, { x: 412, y: 549, r: -6, e: 0.76 }) + membre("506,470 466,504 428,528", [50, 44, 34], p) + taches([488, 482, 7], [462, 502, 5]) + poigne(p, { x: 414, y: 542, r: -6, e: 0.78, griffes: true });
  return s;
}

/** Le petit : un seau sur la tête, des oreilles qui dépassent, une montre volée qu'il balance. */
function petit() {
  const p = GRIS;
  let s = membre("208,560 238,566 250,540 268,528", [16, 18, 16, 7], p, { w: 5, decal: 5 });
  s += pied(142, 602, 62, p, { aussi: [{ x: 78 }] });
  s += forme("104,488 88,540 102,584 150,594 200,584 218,536 204,486 156,470", p.base, { w: 6, ombre: p.ombre, decal: 14, lumiere: p.clair, lisere: 5, dedans: aplat("94,510 140,506 164,540 146,600 90,590", CREME.base) + taches([192, 520, 8], [200, 548, 6], [184, 562, 5]) });
  s += forme("92,492! 150,512 212,488! 218,506! 176,524 184,562! 158,540! 150,528 94,512!", ROUGE.base, { w: 5.5, ombre: ROUGE.ombre, decal: 7, lumiere: ROUGE.clair, lisere: 3 });
  // Fronde passée à la ceinture, bras qui balance la montre.
  s += membre("196,512 224,528 214,556 184,560", [34, 30, 26, 24], p, { w: 5.5, decal: 8 });
  let t = oreille("28,-16! 58,-58 96,-72 122,-64! 112,-26 80,0 44,14!", "46,-14 70,-46 102,-56 92,-28 62,-4", p) + oreille("-34,-16! -58,-56 -88,-68 -108,-58! -98,-24 -70,2 -44,12!", "-46,-12 -66,-42 -92,-52 -82,-26 -60,-4", p);
  t += forme("56,14 50,-22 18,-42 -20,-42 -48,-22 -66,8 -80,20 -84,38 -64,56 -24,66 18,62 46,44", p.base, { w: 6, ombre: p.ombre, decal: 11, lumiere: p.clair, lisere: 4, dedans: aplat("-90,20 -56,14 -22,18 -4,40 -20,74 -90,60", CREME.base) + aplat("30,-20 50,-20 60,10 40,30 34,4", BRUN.base) + taches([38, 22, 6], [28, 38, 5]) });
  t += S.boucheOuverte("-72,42! -46,44 -14,34 10,16! 6,42 -20,58 -50,58!", { fond: "#6b1f3a", langue: "-50,58 -28,46 0,42 -8,62 -36,68" }) + dents("-68,43 -46,45 -16,35 4,22", 6, 8);
  t += truffe("-88,26 -80,14 -66,14 -62,24 -72,32 -84,32", -74, 19) + trait("-58,14 -42,-1 -26,11", [2, 8, 2]) + trait("-18,11 0,-5 20,11", [2, 9, 2]) + ellipse(24, 22, 9, 5, "#f07a60");
  // Le seau.
  t += forme("-50,-28! -38,-92! 26,-96! 46,-32! 0,-24", M.acier.base, { w: 6, ombre: M.acier.ombre, decal: 14, lumiere: M.acier.vif, lisere: 5, dedans: S.traitsC(M.acier.ombre, 4, "-46,-50 0,-46 42,-54") }) + forme("-58,-34! 0,-26 54,-38! 54,-22! 0,-12 -58,-20!", M.acier.base, { w: 5, ombre: M.acier.ombre, decal: 5, lumiere: M.acier.vif, lisere: 3 }) + rivet(-44, -26, 4) + rivet(42, -30, 4);
  s += place(t, { x: 146, y: 446, r: -5 });
  s += membre("126,512 94,536 66,522", [36, 30, 22], p, { w: 5.5, decal: 7 }) + trait("56,524 40,534 34,552", [4, 4, 4]) + place(S.montre(0, 0, 22, { heure: [12, 20] }), { x: 28, y: 574, r: 14 }) + poigne(p, { x: 58, y: 516, r: -20, e: 0.56, griffes: true });
  return s;
}

export function gnolls() {
  S.dessin();
  const m = meneur();
  return [calque("cape", m.fond), calque("corps", m.corps), calque("tete", m.devant), calque("tenue", gros()), calque("accessoire", petit())];
}
