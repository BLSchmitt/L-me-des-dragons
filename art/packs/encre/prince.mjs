// Le Prince : fin, élégant, un demi-sourire. Il regarde ailleurs ; son grand col rouge parle pour lui.
import * as S from "./style.mjs";
const { PEAUX, M, CHEVEUX, FONDS, ENCRE, forme, trait, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.claire;
const CH = CHEVEUX.noirs;
const ROUGE = { base: "#e0344c", ombre: "#8a1a4a", clair: "#ff8f86", vif: "#ffd0c4" };
const DOUBLURE = { base: "#8f1d4a", ombre: "#5a1238", clair: "#c23a5e" };
const NUIT = { base: "#3d3a66", ombre: "#231c48", clair: "#7c80c4" };
const OR = M.laiton;

const FACE = "316,176 298,134 254,116 208,136 192,170 190,196 197,212 192,230 194,252 200,276 211,299 224,317! 246,321 266,313 292,291 312,264! 318,238 320,206";
// Une seule mèche échappe au peigne.
const FRANGE = [["236,120 206,126 188,152 196,190", 19], ["250,122 222,136 212,158 220,180", 12]];

function tete({ wounded }) {
  return (
    S.oreille(317, 224, PEAU, { dir: -1, h: 50, l: 21 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["170,190 196,214 200,240 206,266 224,294 246,316 200,330 160,260", "198,208! 208,201 222,202 232,214! 220,207 208,207", "244,214! 256,203 276,202 292,210! 276,206 260,207", "322,250 304,258 284,284 262,304 240,312 250,330 330,300"],
      joues: [[274, 250, 15, 6, 8], [204, 246, 7, 6, -8]],
      rose: 0.25,
      dedans: S.ombreDeMeches(FRANGE, PEAU.ombre, 5, 10),
    }) +
    S.nezTourne(PEAU, { x: 226, y: 257, dir: -1, type: "fin" }) +
    S.oeilLibre(272, 217, { dir: -1, l: 20, h: 9.6, b: 8, coin: -2, iris: ["#5d4c78", "#1c1436", "#a594c8"], r: 10, regard: [-2, 0], ouvert: wounded ? 0.5 : 1, peau: PEAU }) +
    S.oeilLibre(209, 217, { dir: 1, l: 14.5, h: 9.6, b: 8, coin: -2, iris: ["#5d4c78", "#1c1436", "#a594c8"], r: 9.6, regard: [-1, 0], ouvert: wounded ? 0.86 : 1, peau: PEAU }) +
    // Le demi-sourire : un seul coin monte.
    (wounded ? S.levres("208,279 222,277 238,278 254,275", PEAU) : S.levres("206,278 220,280 238,279 256,270 262,264", PEAU, { dessous: 12 }) + trait("260,260 266,265 265,272", [0.4, 2, 0.3]))
  );
}
function cheveux({ wounded, elite }) {
  const crin = S.chevelure({
    masse: "200,158! 200,136 218,112 250,98 290,96 322,114 338,146 342,186 334,226 326,238! 322,214 316,232! 310,226 308,196! 306,176 288,152 258,140 228,142 212,150",
    couleurs: CH,
    meches: [
      ["318,190 334,212 342,232 366,248", 22], ["322,160 344,186 354,214 388,220", 26], ["318,132 346,150 362,176 398,180", 28], ["300,112 334,118 358,138 392,136", 28],
      ["218,142 220,114 252,96 300,100 340,122", 30], ["230,140 250,112 292,112 326,142 350,190", 34], ["248,140 280,126 310,148 328,190 344,226", 32], ["272,144 296,154 310,186 316,226", 20], ...FRANGE,
    ],
  });
  const f = wounded ? 0 : 1;
  return (
    crin +
    (elite ? forme("200,152! 214,124! 224,140! 240,108! 256,132! 280,106! 292,132! 316,122! 324,158! 292,146 244,142 210,156", OR.base, { w: 4, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 3 }) + rivet(242, 130, 5, { base: "#ff5a6e", vif: "#fff" }) : "") +
    S.poil(f ? "300,196 278,184 256,190 246,197" : "300,192 278,188 256,190 246,192", 8.5, "#1c1436") + S.poil(f ? "194,199 206,193 218,196 226,202" : "194,194 206,192 218,194 226,198", 7.5, "#1c1436")
  );
}

/** Le grand col dressé, ses ailes et sa doublure. */
const col = ({ elite }) =>
  forme("256,430 150,410 104,340 86,250 52,152! 104,184 152,244 184,330! 330,330! 362,240 408,176 462,140! 430,246 416,340 366,410", DOUBLURE.base, { w: 6, ombre: DOUBLURE.ombre, decal: 16, lumiere: elite ? OR.base : ROUGE.clair, lisere: elite ? 9 : 6 }) +
  plis(7, "80,190 122,270 160,340", "432,180 396,250 362,340") + plis(4, "104,200 140,262 170,330", "404,200 380,250 350,320");

function tenue(o) {
  const r = ROUGE;
  const bord = o.elite ? OR.base : r.clair;
  let s = forme("214,344 190,380 180,540 336,540 330,380 300,342 258,384", NUIT.base, { ombre: NUIT.ombre, decal: 18, lumiere: NUIT.clair, lisere: 4, dedans: plis(4, "258,392 260,460 258,540", "214,420 222,470 218,530") });
  s += forme("212,322! 206,344 222,376 256,398! 262,398! 292,374 306,342 300,320! 292,348 258,376 224,350", NUIT.base, { w: 4.5, ombre: NUIT.ombre, decal: 6, lumiere: NUIT.clair, lisere: 3 });
  s += forme("206,338 150,366 86,398 40,452 20,540 210,540 200,470 214,392! 200,366", r.base, { w: 6, ombre: r.ombre, decal: 20, lumiere: bord, lisere: o.elite ? 9 : 5 });
  s += forme("304,336 362,362 426,396 470,452 490,540 312,540 318,470 300,390! 314,362", r.base, { w: 6, ombre: r.ombre, decal: 16, lumiere: bord, lisere: o.elite ? 9 : 5 });
  s += plis(8, "190,362 136,410 104,470 96,540", "160,372 90,420 58,490", "330,362 376,410 398,470 404,540", "206,400 176,450 166,540");
  s += chaine() + (o.elite ? S.rouage(196, 372, 20, { dents: 9 }) + S.rouage(316, 372, 20, { dents: 9 }) : rivet(200, 372, 9) + rivet(314, 370, 9));
  if (o.wounded) s += S.accroc(100, 440, { r: 30, e: 1.4, dessous: "#4a0f30", fil: "#ffb0a4" }) + S.accroc(424, 440, { r: -24, e: 1.1, dessous: "#4a0f30", fil: "#ffb0a4" });
  return s;
}
/** Le collier : une clef, un engrenage, une boussole. */
function chaine() {
  const o = { w: 3.4, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 };
  const clef = S.contour(S.ovale(0, 6, 9), { w: 3.4 }) + S.cercle(0, 6, 9, OR.base) + S.cercle(0, 6, 4, ENCRE) + forme("-3,14! 3,14! 3,28! 12,28! 12,33! 3,33! 3,37! 9,37! 9,42! -3,42!", OR.base, o);
  const boussole = S.contour(S.ovale(0, 14, 16), { w: 4 }) + S.cercle(0, 14, 16, OR.base) + S.cercle(0, 14, 11.5, "#fff8e2") + aplat("4,4! 3,15! -3,13!", "#e0344c") + aplat("-4,24! -3,13! 3,15!", ENCRE);
  return (
    trait("206,372 222,412 256,430 294,410 312,370", [5, 5, 5, 5, 5]) + trait("206,372 222,412 256,430 294,410 312,370", [2.4, 2.4, 2.4, 2.4], OR.clair) +
    place(clef, { x: 222, y: 412, r: 12, e: 1.15 }) + S.rouage(257, 446, 21, { dents: 9, w: 4 }) + place(boussole, { x: 294, y: 408, r: -10, e: 1.1 })
  );
}

/** L'épée : lame fine, garde en demi-engrenage, deux tuyaux et leurs fioles. Poing en (0;50). */
function epee({ elite }) {
  const a = M.acier, c = M.cuivre;
  let s = forme("-9,-6! 9,-6! 7,-230! 0,-300! -7,-230!", a.vif, { w: 5, ombre: "#8fa4d4", decal: 7, lumiere: "#ffffff", lisere: 2 }) + trait("-1,-20 -1,-120 0,-236", [2, 2, 0.4], "#5c6a98");
  const tuyau = (k) => trait([[k * 14, -4], [k * 17, -46], [k * 5, -92]], [10, 10, 10]) + trait([[k * 14, -4], [k * 17, -46], [k * 5, -90]], [5, 5, 5], c.clair);
  s += tuyau(-1) + tuyau(1) + S.fiole(-24, -34, 46, { liquide: { base: "#ff5a7a", ombre: "#a81c52", clair: "#ffd8e0" }, w: 3.4 }) + S.fiole(25, -28, 46, { liquide: { base: "#ffd23f", ombre: "#d07a1c", clair: "#fff6c8" }, w: 3.4 });
  s += forme("-7,10! 7,10! 8,96! -8,96!", M.cuir.base, { w: 4.5, ombre: M.cuir.ombre, decal: 5 }) + forme(S.ovale(0, 102, 12), OR.base, { w: 4, ombre: OR.ombre, decal: 5 });
  const dents = [];
  for (let i = 0; i <= 6; i += 1) {
    const t = Math.PI * (i / 6), q = (r, d) => [Math.cos(t + d) * r, 6 + Math.sin(t + d) * r * 0.62, 1];
    dents.push(q(37, -0.17), q(47, -0.12), q(47, 0.12), q(37, 0.17));
  }
  return s + forme([[44, 0, 1], ...dents, [-44, 0, 1]], OR.base, { w: 5, ombre: OR.ombre, decal: 9, lumiere: elite ? OR.vif : OR.clair, lisere: 4 }) + S.cercle(0, 12, 8, ENCRE) + S.cercle(0, 12, 5, elite ? "#ff6f86" : OR.clair);
}

export function prince(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.guerre, { elite: o.elite, graine: 4 }),
    cape: col(o),
    corps: place(S.cou(PEAU, 0.84), { x: 4 }),
    tenue: tenue(o),
    tete: tete(o),
    cheveux: cheveux(o),
    arme:
      place(epee(o), { x: 412, y: 330, r: 9 }) +
      forme("388,430 430,436 470,480 486,560 380,560 366,486", ROUGE.base, { ombre: ROUGE.ombre, decal: 14, lumiere: o.elite ? OR.base : ROUGE.clair, lisere: 5 }) +
      place(S.poing({ doigts: NUIT, dos: NUIT }), { x: 402, y: 396, r: 9, e: 0.96 }),
    blessure: o.wounded ? S.noeud(338, 160, { dir: -1, e: 0.8 }) + S.bande("192,170 236,152 290,152 338,168", 24) + S.pansement(276, 252, { r: 24 }) : "",
    eclat: S.etincelle(462, 66, 26) + (o.elite ? S.etincelle(76, 130, 20) + S.etincelle(300, 450, 14) : ""),
  });
}
