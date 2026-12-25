// Isaure, l'œil de faucon : presque de face, un œil gris et une lunette à trois lentilles qui voit pour deux.
import * as S from "./style.mjs";
const { aplat, CHEVEUX, ENCRE, FONDS, forme, M, PEAUX, place, plis, rivet, trait } = S;

const PEAU = { ...PEAUX.halee, base: "#ffcd9c", ombre: "#e0946e" };
const CH = CHEVEUX.blancs;
const OR = M.laiton;
const CU = M.cuivre;
const TURQ = { base: "#1f9e98", ombre: "#13566e", clair: "#7fe6d2", vif: "#d8fff4" };
const CUIR = { base: "#7a4660", ombre: "#43244c", clair: "#b0708a" };

const FACE = "316,178 304,136 258,114 210,130 186,166 183,200 188,222 185,244 194,270 214,298 236,316! 256,318 278,306 302,282 318,254 325,226 324,200";
const TIRES = [
  ["272,104 236,116 206,140 188,178", 26], ["282,102 316,116 334,148 336,196", 30], ["268,106 228,106 194,130 176,168", 24], ["278,104 304,126 320,158 326,190", 26], ["274,102 258,122 226,140 204,160", 20], ["276,104 288,130 308,150 318,176", 18],
];

function tete({ wounded }) {
  return (
    S.oreille(328, 228, PEAU, { dir: -1, h: 48, l: 20 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["160,140 196,190 194,230 200,262 224,296 244,322 160,330", "260,214! 274,204 296,204 310,214! 294,209 276,210", "330,240 314,268 288,296 262,312 270,330 340,320"],
      joues: [[290, 256, 16, 7, 6]],
      rose: 0.3,
      dedans: aplat("184,170 214,146 262,130 306,146 322,186 296,160 260,146 218,162 196,190", PEAU.ombre),
    }) +
    S.nezTourne(PEAU, { x: 242, y: 260, dir: -1, type: "fin", e: 0.95 }) +
    S.oeilLibre(288, 220, { dir: -1, l: 21, h: 8.6, b: 6.6, coin: -5, interne: 3, r: 9.6, iris: ["#7c95b4", "#26305a", "#d6efff"], peau: PEAU, regard: [-3, 0], ouvert: wounded ? 0.6 : 1, cils: 1 }) +
    S.levresPleines(238, 284, 21, 7, PEAU, { fuite: -0.4, coin: wounded ? 3 : -1 }) + S.cercle(276, 274, 2.4, "#5a2f35") +
    S.poil(wounded ? "312,200 290,196 270,200 262,204" : "314,198 292,186 270,194 258,203", 9.5, "#8a93bd")
  );
}
/** La lunette : une bague, trois lentilles, deux qui se rabattent. */
function lunette({ wounded }) {
  const verre = (x, y, r, m, c = ["#0f6e80", "#38d0c8", "#c8fff4"], w = 5) =>
    S.contour(S.ovale(x, y, r, r, 0, 12), { w }) + forme(S.ovale(x, y, r, r, 0, 12), m.base, { w: 0, ombre: m.ombre, decal: r * 0.22, lumiere: m.vif, lisere: r * 0.11 }) + S.cercle(x, y, r * 0.74, ENCRE) + S.cercle(x, y, r * 0.66, c[0]) + S.ellipse(x + r * 0.06, y + r * 0.16, r * 0.52, r * 0.46, c[1]) + S.ellipse(x + r * 0.05, y + r * 0.3, r * 0.3, r * 0.24, c[2]) + trait([[x - r * 0.1, y - r * 0.5], [x + r * 0.34, y - r * 0.36], [x + r * 0.5, y]], [0, r * 0.16, 0], "#fff");
  const bras = (d) => trait(d, [9, 9, 9]) + trait(d, [4.4, 4.4, 4.4], OR.clair);
  return (
    // Sangle autour du crâne.
    forme("226,196! 270,160 320,148 336,152! 338,168! 322,164 276,176 236,210!", CUIR.base, { w: 4.5, ombre: CUIR.ombre, decal: 5, lumiere: CUIR.clair, lisere: 3 }) + rivet(300, 160, 4.5) +
    bras("196,196 166,176 154,146") + bras("184,226 152,236 134,262") +
    verre(150, 134, 25, CU, ["#a83a5c", "#ff8a7a", "#ffe0c8"], 4.4) + verre(128, 268, 21, CU, ["#a86a1c", "#ffcf4a", "#fff6c8"], 4.4) +
    verre(206, 218, 43, OR) + S.rouage(172, 184, 12, { dents: 8, w: 3.4 }) + S.cercle(206, 220, 8, ENCRE) + S.cercle(209, 216, 3, "#fff") + [20, 110, 200, 290].map((a) => S.cercle(206 + Math.cos(a / 57.3) * 37, 218 + Math.sin(a / 57.3) * 37, 2.6, ENCRE)).join("") +
    (wounded ? S.fissure("226,192 212,208 222,222 206,240", 4, "#fff") : "")
  );
}
const cheveux = (o) =>
  S.chevelure({ masse: "188,184! 178,158 192,122 226,98 268,90 306,98 334,128 344,172 342,216 334,232! 328,196 316,160 286,128 262,122 224,136 200,162", couleurs: CH, meches: TIRES, fin: 1.4 }) +
  // Mèche échappée.
  trait("210,140 184,160 176,200 184,236", [5, 9, 7, 0.5]) + trait("210,141 186,162 179,200 184,230", [2, 5, 3.4, 0.2], CH.base);

const natte = (o) => S.tresse("326,196 356,250 358,310 336,372 320,430 326,470", 44, CH, { perles: [0.34, 0.68], perle: OR, touffe: 1.2 }) + (o.elite ? "" : "");

/** L'arc mécanique : deux branches d'acier, deux poulies de laiton. */
function arc() {
  const a = M.acier;
  const branche = (k) => forme(S.ruban(k < 0 ? "430,232 446,168 432,92 392,34" : "430,312 446,376 436,450 400,512", [20, 18, 14, 9], 8), a.base, { w: 5.5, ombre: a.ombre, decal: 6, lumiere: a.vif, lisere: 4 });
  return (
    trait("390,40 378,270 398,506", [2.6, 2.6, 2.6], "#ffffff") + trait("404,40 420,150 412,280", [1.8, 1.8, 1.8], "#ffffff") + branche(-1) + branche(1) + S.rouage(394, 36, 25, { dents: 10 }) + S.rouage(402, 508, 25, { dents: 10 }) +
    forme("416,216! 440,210! 446,272 440,334! 416,328! 422,272", CUIR.base, { w: 5.5, ombre: CUIR.ombre, decal: 7, lumiere: CUIR.clair, lisere: 4 }) + rivet(430, 228, 4.5) + rivet(430, 316, 4.5)
  );
}

function tenue(o) {
  const t = TURQ;
  let s = forme("212,344 162,362 102,392 60,444 42,540 474,540 456,444 414,392 354,362 306,344 258,382", t.base, { w: 6, ombre: t.ombre, decal: 20, lumiere: t.clair, lisere: 5 }) + plis(7, "116,420 104,474 106,540", "404,420 414,474 412,540");
  // Tunique croisée, à la façon des archères.
  s += forme("302,336! 324,352 300,410 236,480 200,540! 148,540! 180,470 240,410 276,372", "#f6efdc", { w: 5, ombre: "#c4a190", decal: 10, dedans: plis(4, "296,380 250,430 196,500") }) + forme("210,336! 188,354 206,404 262,466 300,540! 356,540! 330,466 280,412 238,374", "#ffffff", { w: 5, ombre: "#b9c4e0", decal: 10, dedans: plis(4, "214,380 262,432 310,500") });
  // Brassière de cuir et médaille du bataillon.
  s += forme("60,440 74,410 112,386 160,364 178,392 132,420 104,452 96,500! 48,496!", CUIR.base, { w: 5.5, ombre: CUIR.ombre, decal: 10, lumiere: CUIR.clair, lisere: 4 }) + rivet(116, 402, 5) + rivet(84, 436, 5) + S.sangle("170,372 210,450 250,540", 22, { m: CUIR, rivets: false });
  s += forme("172,404! 196,392! 202,420! 180,430!", "#ff8a5a", { w: 3.6, ombre: "#b0483c", decal: 4 }) + S.rouage(196, 436, 17, { dents: 8, w: 3.6 });
  // Blessée : l'épaule et le bras emmaillotés, à la place de la brassière.
  if (o.wounded) s += S.bande("60,400 104,428 156,440 200,424", 30, { tours: 4 }) + S.bande("48,436 96,464 150,472 194,454", 30, { tours: 4 }) + S.bande("44,474 92,500 146,504 188,486", 28, { tours: 4 }) + S.accroc(400, 460, { r: -20, e: 1.2 });
  return s;
}

export function veteran_oeil_de_faucon(o = {}) {
  S.dessin();
  return S.portrait(
    o,
    {
      fond: S.fondVif(FONDS.turquoise, { elite: o.elite, graine: 31 }),
      cape: arc(),
      corps: S.cou(PEAU, 0.8),
      tenue: tenue(o),
      tete: tete(o),
      cheveux: cheveux(o) + lunette(o),
      accessoire: natte(o),
      blessure: o.wounded ? S.bande("250,176 276,164 304,164 334,178", 22, { tours: 2 }) + S.pansement(300, 256, { r: 24 }) : "",
      eclat: S.etincelle(236, 190, 20) + S.etincelle(430, 140, 16),
    },
    { incline: 2 },
  );
}
