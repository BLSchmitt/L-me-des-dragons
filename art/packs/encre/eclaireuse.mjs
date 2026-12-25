// Ysaline, l'éclaireuse : vingt ans, l'œil partout. Tournée vers la gauche, vue d'un peu plus haut. Elle ne sourit pas.
import * as S from "./style.mjs";
const { PEAUX, M, CHEVEUX, FONDS, ENCRE, forme, trait, traits, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.brune;
const CH = CHEVEUX.noirs;
const VERT = { base: "#3da35a", ombre: "#1c5a56", clair: "#a4e36a", vif: "#eaffb0" };
const DOUBLURE = { base: "#8a4a2c", ombre: "#4c2434", clair: "#c47a42" };
const OR = M.laiton;
const CUIR = M.cuir;

const FACE = "314,182 300,140 256,120 210,138 192,174 189,206 195,222 190,240 194,260 206,281 222,299 238,310 250,312 266,305 288,287 306,262 316,238 319,210";
const BOUCLES = [
  ["300,130 322,150 316,178 330,200", 24], ["212,134 190,150 194,176 180,200", 24], ["226,128 204,142 214,164 198,186", 24], ["292,126 304,144 294,164 308,184", 24],
  ["270,120 284,142 268,160 280,180", 26], ["246,122 230,140 244,158 230,180", 26],
];

function tete({ wounded }) {
  const oeil = { h: 11.5, b: 9, coin: -1, iris: ["#c98a3a", "#3a1a2a", "#ffd98a"], peau: PEAU };
  return (
    S.tetePeau(FACE, PEAU, {
      ombres: ["170,190 196,220 198,250 212,280 238,308 200,330 160,260", "196,215! 206,207 222,208 233,221! 220,214 206,213", "244,221! 256,210 278,209 294,217! 276,213 260,214", "330,200 312,240 292,272 262,300 250,320 330,330"],
      joues: [[276, 256, 14, 6, 8], [203, 252, 7, 6, -8]],
      rose: 0.35,
      dedans: S.ombreDeMeches(BOUCLES, PEAU.ombre, -5, 11),
    }) +
    S.nezTourne(PEAU, { x: 224, y: 262, dir: -1, type: "retrousse", e: 0.92 }) +
    S.oeilLibre(270, 225, { ...oeil, dir: -1, l: 19.5, r: 11, regard: [-4, 0], ouvert: wounded ? 0.45 : 1, cils: 1 }) +
    S.oeilLibre(208, 225, { ...oeil, dir: 1, l: 14.5, r: 10.5, regard: [-3, 0], ouvert: wounded ? 0.85 : 1 }) +
    S.levres(wounded ? "212,285 224,281 236,282 250,285" : "212,283 222,280 234,280 249,281", PEAU, { w: 3.6, dessous: 9 }) + trait("218,277 228,274 238,275", [0.2, 1.8, 0.2], PEAU.creux)
  );
}
const cheveux = ({ wounded }) =>
  S.chevelure({ masse: "184,190! 184,150 206,122 254,108 304,122 330,160 332,204! 316,172 292,150 256,140 220,146 200,164", couleurs: CH, meches: BOUCLES }) +
  S.poil(wounded ? "298,205 278,199 258,202 247,205" : "302,207 280,193 257,200 244,209", 10, "#1c1436") + S.poil(wounded ? "193,205 206,201 218,204 226,207" : "191,208 204,200 218,204 228,212", 9, "#1c1436");

/** La capuche : un C qui entoure le visage, sa pointe rejetée en arrière. */
const FOND_CAPUCHE = "200,330! 176,284 170,230 178,176 206,130 256,110 304,122 334,160 346,220 338,284 312,336!";
function capuche({ elite, wounded }) {
  const v = VERT;
  const s =
    forme("204,346! 168,308 150,246 152,180 174,122 212,82 262,62 322,54 398,30! 380,66 372,98 384,146 388,214 372,288 326,350! 306,330! 330,278 338,216 326,158 296,124 252,112 208,132 184,176 178,232 188,286 216,328!", v.base, {
      w: 6, ombre: v.ombre, decal: 18, lumiere: elite ? OR.base : v.clair, lisere: elite ? 9 : 7,
      dedans: aplat("340,130 392,150 400,240 370,310 350,300 366,220", v.ombre),
    }) +
    plis(7, "300,70 334,92 352,128", "330,62 356,86 368,112", "366,200 364,250 344,300") + plis(5, "168,220 172,270 192,310", "188,120 176,146 166,180") +
    // Bord surpiqué.
    trait("212,336 180,288 169,232 176,172 204,124 252,102 300,114 334,152 347,216 338,282 316,338", [2.4, 2.4], elite ? OR.vif : v.clair);
  return s + plume({ elite }) + (wounded ? S.accroc(176, 176, { r: 30, e: 1 }) : "");
}
/** Une longue plume de rapace, couchée par le vent, épinglée d'une feuille-rouage. */
const plume = ({ elite }) =>
  forme("336,150! 366,120 412,96 474,92! 462,118 470,126! 430,150 440,158! 396,172 344,166!", "#fff2d8", { w: 4.5, ombre: "#d2a184", decal: 7, dedans: aplat("430,60 500,80 480,150 440,170 424,130", "#e8622f") + aplat("396,90 412,86 412,180 398,184", "#e8622f") }) +
  trait("336,158 390,138 462,100", [3, 2.4, 0.5]) + traits(2, "398,166 404,148", "424,146 420,132") + S.rouage(340, 158, 17, { dents: 8, w: 4, m: elite ? OR : M.cuivre });

function tenue(o) {
  const v = VERT, bord = o.elite ? OR.base : v.clair;
  let s = forme("214,346 180,400 190,540 340,540 334,400 304,346 258,380", "#f1dcae", { ombre: "#b98a72", decal: 14 }) + forme("206,420! 258,436 318,416! 340,540 186,540", CUIR.base, { ombre: CUIR.ombre, decal: 14, lumiere: CUIR.clair, lisere: 4 }) + traits(3.4, "246,440 270,456", "270,440 246,456", "246,464 270,480", "270,464 246,480");
  s += forme("210,330 160,356 96,388 52,444 34,540 200,540 192,470 214,400! 236,372", v.base, { w: 6, ombre: v.ombre, decal: 20, lumiere: bord, lisere: o.elite ? 9 : 5 }) + forme("304,332 356,354 420,390 464,446 482,540 318,540 322,470 300,398! 282,370", v.base, { w: 6, ombre: v.ombre, decal: 16, lumiere: bord, lisere: o.elite ? 9 : 5 });
  s += plis(8, "186,360 138,410 108,470 100,540", "160,372 98,420 70,480", "332,362 372,410 394,470 400,540");
  // Écharpe-col et broche.
  s += forme("196,326! 188,352 210,380 256,394 304,380 326,350 316,326! 296,348 256,360 216,348", v.base, { w: 5.5, ombre: v.ombre, decal: 10, lumiere: bord, lisere: 5 }) + plis(5, "200,350 224,372 250,380");
  s += forme("236,384! 252,366 282,372 300,392! 276,412 248,408", OR.base, { w: 4, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 3 }) + trait("240,386 268,390 298,392", [2.4, 2, 0.6]) + (o.elite ? rivet(268, 390, 7, { base: "#7dffb0", vif: "#fff" }) : "");
  if (o.wounded) s += S.accroc(104, 450, { r: 26, e: 1.4 }) + S.accroc(384, 440, { r: -20, e: 1 });
  return s;
}
/** L'arc, passé dans le dos. */
const arc = ({ elite }) => {
  const b = elite ? OR : M.bois;
  return (
    trait("78,72 130,250 112,480", [2.4, 2.4, 2.4], "#fffaf0") +
    forme(S.ruban("92,60! 72,72 60,110 40,180 30,260 40,340 70,420 104,500", [9, 14, 18, 22, 18, 14, 10], 8), b.base, { w: 5.5, ombre: b.ombre, decal: 7, lumiere: b.clair, lisere: 4 }) + trait("30,236 32,268 34,300", [20, 22, 20], ENCRE) + trait("31,240 32,268 34,296", [13, 14, 13], CUIR.clair)
  );
};
/** La longue-vue de laiton, prête à servir. Axe vertical, oculaire en bas. */
function longueVue({ elite }) {
  const o = { w: 5, ombre: OR.ombre, decal: 10, lumiere: OR.clair, lisere: 5 };
  return (
    forme("-13,10! 13,10! 13,80! -13,80!", CUIR.base, { ...o, ombre: CUIR.ombre, lumiere: CUIR.clair }) + forme("-17,-50! 17,-50! 16,16! -16,16!", OR.base, o) + forme("-22,-116! 22,-116! 20,-46! -20,-46!", elite ? OR.base : M.cuivre.base, { ...o, ombre: elite ? OR.ombre : M.cuivre.ombre, lumiere: elite ? OR.vif : M.cuivre.clair }) +
    forme("-27,-134! 27,-134! 27,-112! -27,-112!", OR.base, o) + S.contour(S.ovale(0, -134, 27, 9), { w: 4 }) + S.ellipse(0, -134, 27, 9, OR.clair) + S.ellipse(0, -134, 20, 6, "#8feaff") + S.ellipse(6, -136, 8, 2.4, "#fff") + forme("-20,-54! 20,-54! 20,-42! -20,-42!", OR.base, { ...o, decal: 4, lisere: 2 })
  );
}

export function eclaireuse(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.feuillage, { elite: o.elite, graine: 12 }),
    cape: arc(o) + forme(FOND_CAPUCHE, DOUBLURE.base, { w: 0, ombre: DOUBLURE.ombre, decal: 30 }),
    corps: S.cou(PEAU, 0.8),
    tenue: tenue(o),
    tete: tete(o),
    cheveux: cheveux(o) + capuche(o),
    arme:
      place(longueVue(o), { x: 408, y: 372, r: 14 }) + forme("384,452 428,456 470,500 484,560 380,560 366,506", CUIR.base, { ombre: CUIR.ombre, decal: 14, lumiere: CUIR.clair, lisere: 4 }) + plis(4, "376,490 414,484 452,498") + place(S.poing({ doigts: PEAU, dos: CUIR }), { x: 398, y: 420, r: 12, e: 0.92 }),
    blessure: o.wounded ? S.bande("186,184 220,166 270,160 322,176", 23) + S.pansement(276, 262, { r: 24 }) : "",
    eclat: S.etincelle(440, 226, 22) + (o.elite ? S.etincelle(88, 120, 18) + S.etincelle(420, 60, 16) : ""),
  });
}
