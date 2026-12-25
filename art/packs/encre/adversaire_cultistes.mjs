// Les sectateurs : un cercle autour d'une lueur verte. Le grand prêtre y croit, le lecteur tient son livre à l'envers, le petit marche sur sa robe.
import * as S from "./style.mjs";
import { calque, membre } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, aplat, place, plis, ellipse, cercle, radial } = S;

const ROBE = { base: "#6a3a78", ombre: "#37205a", clair: "#a56cb8" };
const ROBE2 = { base: "#7c3560", ombre: "#43204f", clair: "#bc6a94" };
const ROBE3 = { base: "#4d3f86", ombre: "#2a2358", clair: "#8b7ccc" };
const VERT = { base: "#6dee86", ombre: "#1f9f6a", clair: "#d8ffb0", vif: "#fbffe0" };
const PEAU = S.PEAUX;
/** La lueur vient du foyer : un aplat vert sur le côté qui le regarde. */
const reflet = (d) => aplat(d, "#6fe08c", 'opacity=".42"');

/** Capuche vue de face : le noir dedans, un visage. Repère : le menton en (0;40). */
function capuche(m, { pointe = [20, -96], visage = "", dos = false, lueur = "" } = {}) {
  const [px, py] = pointe;
  let s = forme([[-44, 34], [-56, -6], [-42, -46], [px - 26, py * 0.72], [px, py, 1], [px + 18, py * 0.6], [42, -44], [56, -6], [44, 34], [0, 48]], m.base, { w: 6.5, ombre: m.ombre, decal: 14, lumiere: m.clair, lisere: 5, dedans: dos ? plis(6, [[px, py * 0.8], [px * 0.4, -40], [4, 10]], [[-20, -40], [-26, -10], [-20, 24]]) + lueur : lueur });
  if (!dos) s += forme("-30,30 -40,0 -28,-32 0,-42 28,-32 40,0 30,30 0,42", "#1c1038", { w: 5, dedans: visage });
  return s;
}

/** Le grand prêtre, au fond : bras au ciel, masque à un seul œil. */
function pretre() {
  let s = forme("250,250 220,330 196,470 190,560! 450,560! 444,470 420,330 390,250", ROBE.base, { w: 7, ombre: ROBE.ombre, decal: 20, lumiere: ROBE.clair, lisere: 6, dedans: plis(9, "270,330 256,420 252,500", "372,330 388,420 392,500") + reflet("250,560 262,440 320,400 380,440 392,560") });
  s += forme("292,250! 348,250! 356,540! 284,540!", "#f3e2c4", { w: 5.5, ombre: "#bf9a8c", decal: 9, dedans: aplat("280,430! 360,430! 360,560! 280,560!", "#a9e8a0") }) + S.montre(320, 316, 24, { heure: [12, 0], email: VERT.clair, anneau: false });
  // Manches immenses, mains vers le ciel.
  const main = (x, y, ex) => place(S.mainOuverte({ m: PEAU.claire, griffe: 0.7, w: 5 }), { x, y, r: ex * -14, ex: ex * 0.62, ey: 0.62 });
  s += main(142, 128, -1) + main(498, 128, 1);
  s += forme("262,262 200,240 160,170 128,154! 96,196! 110,264 160,320 236,344", ROBE.base, { w: 7, ombre: ROBE.ombre, decal: 16, lumiere: ROBE.clair, lisere: 6, dedans: aplat("124,150! 170,172 180,196 140,216 100,200 88,190!", ROBE.ombre) + plis(7, "240,290 196,286 156,262") }) + forme("378,262 440,240 480,170 512,154! 544,196! 530,264 480,320 404,344", ROBE.base, { w: 7, ombre: ROBE.ombre, decal: 16, lumiere: ROBE.clair, lisere: 6, dedans: aplat("516,150! 470,172 460,196 500,216 540,200 552,190!", ROBE.ombre) + plis(7, "400,290 444,286 484,262") });
  // Masque : un ovale d'ivoire, un seul grand œil.
  const masque = forme("-34,-26 -36,6 -20,34 0,42 20,34 36,6 34,-26 0,-40", "#fff3dc", { w: 5, ombre: "#d6a99c", decal: 9 }) + aplat("-28,-4 0,-22 28,-4 0,14", ENCRE) + ellipse(-3, -4, 13, 13, VERT.ombre) + ellipse(-3, -3, 10, 10, VERT.base) + ellipse(-4, -4, 4, 6, ENCRE) + ellipse(2, -9, 2.6, 3, "#fff") + traits(4, "0,20 0,32") + traits(3.4, "-24,-18 -30,-24", "0,-26 0,-34", "24,-18 30,-24");
  s += forme("250,262 262,232 320,218 378,232 390,262 356,284 320,292 284,284", ROBE.base, { w: 6.5, ombre: ROBE.ombre, decal: 10, lumiere: ROBE.clair, lisere: 5 });
  return s + place(capuche(ROBE, { pointe: [34, -128], visage: "" }) + place(masque, { x: -2, y: 0 }), { x: 320, y: 196, e: 1.28 });
}

/** Le foyer : une vasque de laiton, une flamme en spirale. */
function foyer() {
  const halo = radial(320, 440, 190, [[0, "#d8ffb0", 0.85], [0.45, "#6dee86", 0.35], [1, "#6dee86", 0]]);
  let s = `<defs>${halo.def}</defs><circle cx="320" cy="440" r="190" fill="${halo.url}"/>`;
  s += forme("320,316! 306,350 338,372 372,410 376,456 350,494 320,504 288,494 262,458 268,420! 280,440 292,436! 284,396 296,350", VERT.base, { w: 6, ombre: VERT.ombre, decal: 12, dedans: aplat("318,380! 338,408 350,440 344,474 320,492 296,476 288,452! 300,456 308,446! 304,410", VERT.clair) + trait("332,470 310,470 304,448 320,436 338,448 334,476 306,488", [1, 4, 5, 5, 5, 4, 1], VERT.ombre) });
  s += [[252, 370, 8], [394, 366, 6], [276, 316, 5], [366, 320, 7]].map(([x, y, r]) => cercle(x, y, r, VERT.clair, `stroke="${ENCRE}" stroke-width="3.4"`)).join("");
  s += forme("254,486! 386,486! 372,534 344,552 296,552 268,534", M.laiton.base, { w: 6.5, ombre: M.laiton.ombre, decal: 14, lumiere: M.laiton.vif, lisere: 4 }) + forme("242,474! 398,474! 398,494! 242,494!", M.laiton.base, { w: 6, ombre: M.laiton.ombre, decal: 6, lumiere: M.laiton.vif, lisere: 4 }) + S.rouage(320, 520, 19, { dents: 8, w: 4 }) + trait("290,550 278,580 270,600", [12, 10, 8]) + trait("350,550 362,580 370,600", [12, 10, 8]);
  return s;
}

/** Trois fidèles : le lecteur, le petit, et le gros de dos. */
function lecteur() {
  let s = forme("146,360 104,420 84,520 76,602! 236,602! 232,500 214,410 190,360", ROBE2.base, { w: 7, ombre: ROBE2.ombre, decal: 16, lumiere: ROBE2.clair, lisere: 6, dedans: plis(8, "128,440 116,520 112,590", "164,470 160,540 164,596") + reflet("206,380 226,450 240,602 214,602 206,480") });
  const nez = aplat("-26,24 -30,2 -20,-16 14,-22 30,-8 30,14 18,32", PEAU.halee.base) + aplat("6,40 -30,20 -30,4 -10,6 6,20 32,14 32,40", "#a8dc8c") + ellipse(-8, -2, 4.4, 6, ENCRE) + ellipse(14, -4, 4.4, 6, ENCRE) + trait("-18,-14 -8,-18 0,-14", [1, 4, 1]) + trait("8,-16 16,-20 24,-14", [1, 4, 1]) + trait("4,4 8,10 2,12", [1, 3, 1]) + ellipse(6, 22, 5, 4, "#5b1e35");
  s += place(capuche(ROBE2, { pointe: [-34, -84], visage: nez }), { x: 164, y: 326, r: 6, e: 1.14 });
  // Livre à l'envers.
  const livre = forme("-46,-30! 0,-22! 46,-30! 46,30! 0,38! -46,30!", M.cuir.base, { w: 5.5, ombre: M.cuir.ombre, decal: 8, lumiere: M.cuir.clair, lisere: 4, dedans: trait("0,-26 0,38", [6, 6]) }) + S.etincelle(22, 6, 15, "#ffe27a", { mince: 0.24 });
  s += place(livre, { x: 206, y: 436, r: 186, e: 0.95 }) + membre("124,404 132,456 184,462", [54, 46, 34], ROBE2, { decal: 10 }) + forme("180,446 200,442 210,454 204,468 184,474", PEAU.halee.base, { w: 5, ombre: "#7cb873", decal: 6 });
  return s;
}
function gros() {
  return forme("468,376 420,430 398,520 400,602! 590,602! 594,520 570,430 524,376", ROBE3.base, { w: 7, ombre: ROBE3.ombre, decal: 20, lumiere: ROBE3.clair, lisere: 6, dedans: plis(9, "470,450 452,530 456,596", "520,440 534,520 532,596") + reflet("430,400 404,470 390,602 418,602 420,500") }) + place(capuche(ROBE3, { pointe: [40, -86], dos: true, lueur: reflet("-60,30 -60,-20 -44,-50 -38,-10 -34,36") }), { x: 494, y: 346, r: 4, e: 1.24 }) + S.corde("416,516 490,532 580,512", 8) + S.corde("440,524 434,552 440,576", 7);
}
function petit() {
  let s = forme("318,470 286,510 268,566 236,590 246,604! 420,604! 408,582 384,560 368,506 346,470", ROBE.base, { w: 6.5, ombre: ROBE.ombre, decal: 14, lumiere: ROBE.clair, lisere: 5, dedans: plis(7, "310,530 298,570 280,592", "350,530 362,570 380,592") + reflet("300,480 330,472 360,482 350,500 312,500") });
  s += place(capuche(ROBE, { pointe: [-26, -70], dos: true, lueur: reflet("-40,-40 0,-56 40,-40 30,-26 -30,-26") }), { x: 330, y: 468, r: -5, e: 0.92 });
  return s;
}

export function cultistes() {
  S.dessin();
  return [calque("cape", pretre()), calque("aura", foyer()), calque("corps", lecteur() + gros()), calque("accessoire", place(petit(), { e: 0.78, cx: 330, cy: 604, x: 14 }))];
}
