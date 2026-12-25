// La Chamane : rousse, hâlée, sauvage et mécano. La foudre passe par son gant de cuivre.
import * as S from "./style.mjs";
const { PEAUX, M, CHEVEUX, FONDS, ENCRE, forme, trait, traits, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.halee;
const CH = CHEVEUX.roux;
const DRAP = { base: "#22a3a0", ombre: "#0f5a70", clair: "#7fe3cf", vif: "#d6fff0" };
const LIN = M.lin;
const CU = M.cuivre;
const OR = M.laiton;

const CRANE = "322,186! 330,160 324,128 302,104 268,90 228,90 192,104 172,132 164,168 166,206 176,240 188,256! 198,226 204,196 222,166 262,146 300,150 316,166";
const ARRIERE = [
  ["312,122 304,98 282,84 256,78", 20], ["196,220 170,252 160,292 128,320", 40], ["190,196 150,226 132,268 84,290", 44], ["298,106 268,76 226,68 190,80", 34],
  ["186,170 140,190 108,230 52,238", 46], ["264,98 224,72 180,78 146,104 112,98", 38], ["200,134 146,142 104,178 44,176", 48], ["232,102 180,96 134,120 92,112", 40],
];
const FRANGE = [
  ["300,104 326,130 332,170 326,214", 24], ["206,118 180,154 176,206 160,262", 34], ["288,98 312,128 314,164 300,194", 26],
  ["230,100 196,140 192,190 176,236", 34], ["256,94 226,132 212,172 186,204", 36], ["276,94 290,126 280,160 254,184", 30],
];

function tete({ wounded }) {
  return S.visage({
    peau: PEAU,
    f: 1,
    iris: ["#c0692c", "#4a1c26", "#ffc266"],
    regard: [0.5, 0],
    cils: 2,
    ouvert: wounded ? [0.45, 0.86] : [1, 1],
    joues: 0.3,
    sourcils: false,
    bouche: wounded ? "serree" : "dents",
    sousLesCheveux: S.ombreDeMeches(FRANGE, PEAU.ombre),
    // Peintures claires sur les pommettes et l'arête du nez.
    sousLesTraits: aplat("208,240! 226,243 246,241! 244,247 224,249 210,247!", "#fff6dc") + aplat("213,253! 228,256 242,254! 240,260 228,262 217,259!", "#fff6dc") + aplat("304,240! 320,236! 320,242! 305,246!", "#fff6dc") + aplat("306,251! 318,248! 317,254! 307,257!", "#fff6dc"),
  });
}
function cheveux({ wounded, elite }) {
  const s =
    S.chevelure({ masse: CRANE, couleurs: CH, meches: [...ARRIERE, ...FRANGE] }) +
    S.tresse("196,214 178,262 180,316 162,368 160,410", 27, CH, { perles: [0.34], perle: OR }) +
    // Plume et épingle-rouage.
    (elite ? forme("170,156! 124,130 96,86 100,44! 140,64 166,104 184,150!", DRAP.base, { w: 4.5, ombre: DRAP.ombre, decal: 8, dedans: aplat("80,70 100,34 130,60 116,76 104,74 96,90", OR.base) }) + trait("104,52 134,98 172,150", [0.6, 2.4, 3]) : "") +
    forme("176,150! 150,104 156,52 182,16! 204,58 200,110 184,152!", "#fff8e8", { w: 4.5, ombre: "#d9b7a6", decal: 9, dedans: aplat("150,60 182,10 206,60 190,70 176,60 160,74", DRAP.base) }) + trait("182,24 180,90 180,150", [0.6, 2.4, 3]) + traits(2, "196,92 186,104", "162,84 178,98") +
    S.rouage(184, 158, 19, { dents: 9, m: elite ? OR : CU });
  return s + S.sourcils({ couleur: "#7a2230", epais: 0.95, froncer: wounded ? -0.4 : 1.1, lever: 1 });
}

function tenue(o) {
  let s = "";
  // Épaule nue côté vent, drapé croisé, large ceinture.
  s += forme("216,340 170,352 122,372 92,410 80,470 78,540 180,540 200,440", PEAU.base, { ombre: PEAU.ombre, decal: 16 }) + plis(4, "128,452 122,490 124,530");
  s += forme("300,338 352,352 398,376 424,420 432,540 340,540 316,430", DRAP.base, { ombre: DRAP.ombre, decal: 16, lumiere: DRAP.clair });
  s += forme("176,404! 214,424 262,424 312,376 330,356! 372,372 356,440 350,540 170,540 172,460", DRAP.base, { w: 5.5, ombre: DRAP.ombre, decal: 16, lumiere: DRAP.clair, dedans: aplat("170,470 240,470 320,420 352,380 350,420 310,470 240,510 170,514", DRAP.ombre) });
  s += plis(8, "346,366 316,420 250,456 176,452", "360,384 334,446 262,490 172,496", "362,420 344,480 280,524");
  s += forme("158,372! 190,356! 240,420 312,520 330,560! 270,560! 214,470!", LIN.base, { ombre: LIN.ombre, decal: 12, dedans: plis(5, "182,372 230,440 292,540", "170,384 214,452 262,540") });
  // Lanière et boucle de cuivre.
  s += S.montre(300, 478, 23, { m: o.elite ? OR : CU, heure: [2, 40] });
  // Brassard de cuivre.
  s += forme("84,446 120,456 176,448! 178,474! 122,482 80,472!", CU.base, { w: 4.5, ombre: CU.ombre, decal: 7, lumiere: CU.clair, lisere: 4 }) + rivet(104, 463, 4.5, OR) + rivet(150, 464, 4.5, OR);
  // Collier de perles et petit totem.
  const perles = [[204, 350], [214, 366], [228, 379], [244, 387], [262, 389], [279, 384], [292, 373], [302, 358]];
  s += perles.map(([x, y], i) => rivet(x, y, 6.5, i % 2 ? DRAP : OR)).join("");
  s += totem(258, 402, o);
  if (o.wounded) s += S.accroc(350, 440, { r: -20, e: 1.2 }) + S.accroc(110, 420, { r: 30, e: 0.8, dessous: PEAU.creux, fil: PEAU.ombre });
  return s;
}
/** Petit totem de bois : un masque d'oiseau-tonnerre. */
function totem(x, y, { elite }) {
  const b = elite ? OR : M.bois;
  return place(
    forme("-26,4! -14,-2 -14,12! -30,20!", DRAP.base, { w: 3.4 }) + forme("26,4! 14,-2 14,12! 30,20!", DRAP.base, { w: 3.4, ombre: DRAP.ombre, decal: 4 }) +
      forme("-15,-10! 15,-10! 17,24 0,48! -17,24", b.base, { w: 4, ombre: b.ombre, decal: 7, lumiere: b.clair, lisere: 3 }) + S.cercle(-6, 6, 4.6, "#fff8e0") + S.cercle(7, 6, 4.6, "#fff8e0") + S.cercle(-5, 7, 2, ENCRE) + S.cercle(8, 7, 2, ENCRE) + aplat("-5,14! 7,14! 1,30!", "#ffd936") + traits(2, "-12,-3 -5,-1", "13,-3 7,-1"),
    { x, y },
  );
}

/** Le gant de cuivre, dressé, et son fil qui court jusqu'à la ceinture. */
function gant(o) {
  const c = o.elite ? OR : CU;
  let s = forme("372,372 436,360 462,430 476,560 372,560 366,460", c.base, { w: 5.5, ombre: c.ombre, decal: 18, lumiere: c.clair, lisere: 6 });
  s += plis(5, "368,424 410,432 456,412", "368,468 416,478 464,456", "370,514 424,524 472,502") + rivet(384, 446, 4.5, OR) + rivet(446, 432, 4.5, OR) + rivet(386, 492, 4.5, OR) + rivet(454, 478, 4.5, OR);
  s += forme("362,366! 404,374 444,356! 448,376! 406,394 364,386!", OR.base, { w: 4.5, ombre: OR.ombre, decal: 6, lumiere: OR.clair, lisere: 3 });
  s += place(S.mainOuverte({ m: { ...c, base: o.elite ? c.base : "#f0935a" }, griffe: 0.8, metal: true }), { x: 402, y: 324, r: 10, ex: -1.12, ey: 1.12 });
  // Fil de cuivre.
  const fil = "440,376 486,430 440,520 380,500 340,470 322,480";
  return s + trait(fil, [9, 9]) + trait(fil, [4.4, 4.4], CU.clair);
}

const foudre = (a, b, l, g, n = 5, encre = 2.6) => S.eclair(S.zigzag(a, b, { graine: g, n, ecart: 0.13 }), l, { bord: "#ffe23a", halo: "#fff6a8", encre });

export function chamane(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.eclair, { elite: o.elite, graine: 6 }) + foudre([64, -14], [40, 330], 18, 5, 6, 0),
    corps: S.cou(PEAU, 0.8),
    tenue: tenue(o),
    tete: tete(o),
    cheveux: cheveux(o),
    arme: gant(o) + foudre([388, 226], [350, 40], 22, 13, 5, 3.4) + foudre([424, 232], [500, 90], 19, 9, 5, 3.4) + foudre([366, 262], [340, 300], 8, 3, 3),
    blessure: o.wounded ? S.bandeau() + S.pansement(228, 246) : "",
    eclat: S.etincelle(392, 226, 30) + S.etincelle(110, 60, 14) + (o.elite ? S.etincelle(70, 150, 22) + S.etincelle(300, 440, 14) : ""),
  }, { incline: -5 });
}
