// Aldric, le mercenaire : la cinquantaine, de face, le menton bas. Il en a trop vu et il est resté honnête.
import * as S from "./style.mjs";
const { PEAUX, M, FONDS, forme, trait, traits, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.mate;
const CH = { base: "#9aa0b6", ombre: "#575a80", clair: "#dfe4f2" };
const A = M.acier;
const OR = M.laiton;
const GRIS = { base: "#434a72", ombre: "#282a52", clair: "#7f8fc0" };

const FACE = "256,112 214,118 190,142 184,184 188,222 190,256! 200,286 224,312! 256,322 288,312! 312,286 322,256! 324,222 328,184 322,142 298,118";
/** Une grosse tête carrée. */
const TAILLE = { ex: 1.13, ey: 1.06, cx: 256, cy: 318 };
const MACHOIRE = "180,226! 190,232 200,252 214,262 232,262! 244,256 256,259 268,256 280,262! 298,262 312,252 322,232 332,226! 330,300 290,326 256,330 222,326 182,300";

function tete({ wounded }) {
  const h = S.alea(3);
  const grain = Array.from({ length: 150 }, () => [188 + h() * 136, 246 + h() * 72, 0.7 + h() * 0.5]).filter(([x, y]) => y > 252 + 0.004 * (70 - Math.abs(x - 256)) ** 2 - 4 && !(Math.abs(x - 257) < 34 && Math.abs(y - 280) < 9) && y < 316 - 0.006 * (x - 256) ** 2);
  return (
    S.oreille(186, 222, PEAU, { dir: 1, h: 52, l: 20 }) + S.oreille(326, 222, PEAU, { dir: -1, h: 52, l: 20 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["160,120 206,140 204,190 200,226 214,252 208,280 236,310 262,330 160,330", "200,214! 212,199 236,200 250,216! 236,208 214,208", "262,216! 276,200 300,199 314,214! 298,208 276,208"],
      joues: [[216, 252, 13, 6, 8], [298, 252, 13, 6, -8]],
      rose: 0.25,
      dedans:
        // Trois jours de barbe : un voile gris, puis des grains.
        aplat(MACHOIRE, "#6f6680", 'opacity=".42"') + S.semis(grain, 1.2, "#4a4260") +
        // Rides : front, pattes d'oie, sillons.
        trait("222,158 256,153 292,159", [0.3, 2.2, 0.3], PEAU.creux) + trait("230,170 256,166 284,171", [0.3, 2, 0.3], PEAU.creux) + traits(1.8, "196,226 204,224", "196,232 205,229", "318,226 309,224", "318,232 308,229") +
        trait("234,250 224,262 220,276", [0.3, 2.8, 0.4], PEAU.creux) + trait("278,250 288,262 292,276", [0.3, 2.8, 0.4], PEAU.creux),
    }) +
    S.nezFace(PEAU, { x: 256, y: 256, l: 16, h: 48, type: "casse", w: 1.1 }) +
    S.oeilLibre(225, 218, { dir: 1, l: 18, h: 8, b: 7, coin: 4, interne: 2, iris: ["#7f93b8", "#2b2f56", "#cfe0ff"], r: 8.6, regard: [2, 1], ouvert: wounded ? 0.35 : 0.95, peau: PEAU, lourd: 0.3, poche: 1 }) +
    S.oeilLibre(288, 218, { dir: -1, l: 18, h: 8, b: 7, coin: 4, interne: 2, iris: ["#7f93b8", "#2b2f56", "#cfe0ff"], r: 8.6, regard: [2, 1], ouvert: wounded ? 0.8 : 0.95, peau: PEAU, lourd: 0.3, poche: 1 }) +
    S.levres(wounded ? "232,284 246,281 266,282 282,286" : "232,283 246,281 266,281 284,276", PEAU, { w: 3.6, dessous: 11 }) +
    // La cicatrice coupe le sourcil et descend sur la joue.
    trait("306,176 300,200 303,222 298,244", [0.8, 5, 4.4, 0.4], PEAU.clair) + trait("308,176 302,200 305,222 300,244", [0.3, 1.8, 1.8, 0.2], PEAU.creux)
  );
}
function cheveux({ wounded }) {
  // Une brosse de soldat : un seul bloc, quelques épis, les tempes blanches.
  return (
    forme("186,222! 174,196 172,164 180,142! 178,130 192,120! 196,106 216,98! 224,88 246,90! 262,80 282,88! 302,86 312,100! 330,106 332,124! 342,136 338,154! 342,184 327,222! 325,192 316,172 296,160 270,156 246,158 222,154 204,162 192,178 189,200", CH.base, {
      ombre: CH.ombre, decal: 13, lumiere: CH.clair, lisere: 5,
      dedans: trait("182,216 180,186 188,158", [2, 13, 1], "#f4f6fd") + trait("332,216 332,186 324,160", [2, 13, 1], "#f4f6fd") + ["196,156 200,132 220,112", "222,152 226,126 248,104", "250,154 254,126 276,102", "280,156 284,130 304,110", "306,162 312,140 326,126"].map((d) => trait(d, [0.3, 6.5, 0.3], CH.ombre)).join("") + ["208,150 212,130 228,114", "236,150 240,126 258,106", "266,150 270,128 288,108", "294,154 298,136 314,120"].map((d) => trait(d, [0, 5, 0], CH.clair)).join(""),
    }) +
    S.poil(wounded ? "200,196 218,192 238,198 246,204" : "198,203 216,193 236,198 248,207", 12, "#4a4a6c") + S.poil(wounded ? "266,204 276,198 291,193" : "264,207 276,198 291,193", 12, "#4a4a6c", [0.35, 0.95, 1, 0.9]) + S.poil("304,193 312,197 317,204", 11, "#4a4a6c", [0.9, 0.7, 0.1])
  );
}

function tenue(o) {
  const g = GRIS, m = o.elite ? OR : A;
  const lame = { w: 5.5, ombre: A.ombre, decal: 14, lumiere: A.vif, lisere: 5 };
  // Manteau de route, épaules tombantes.
  let s = forme("196,344 140,372 84,398 44,440 24,540 490,540 470,440 430,398 374,372 318,344 256,372", g.base, { w: 6, ombre: g.ombre, decal: 20, lumiere: g.clair, lisere: 5 });
  s += plis(8, "120,420 104,470 100,540", "394,410 412,460 416,540", "206,400 200,460 208,540") + forme("236,380! 276,380! 288,540! 226,540!", M.cuir.base, { w: 4.5, ombre: M.cuir.ombre, decal: 10 }) + traits(3, "238,420 256,430 280,416", "234,460 256,470 284,456");
  // Baudrier et trois rubans : trois drapeaux servis.
  s += S.sangle("352,366 300,440 240,540", 26, { rivets: false });
  // Gorgerin cabossé.
  s += forme("192,350! 178,386 196,414 256,432 318,414 336,386 322,350! 300,372 256,382 212,372", A.base, { ...lame, dedans: plis(5, "206,392 222,404 246,408") + aplat("280,392 300,388 306,400 288,408", A.ombre) + trait("282,394 296,388 306,396", [0, 3, 0], A.vif) });
  s += forme("200,300! 190,334 200,362 256,378 312,362 322,334 312,300! 296,334 256,346 216,334", A.base, { ...lame, dedans: plis(4, "210,330 214,350 230,362", "300,332 298,350 288,360") });
  s += rivet(196, 392, 6, m) + rivet(318, 392, 6, m) + rivet(256, 416, 7, m);
  if (o.elite) s += forme("256,386! 268,398 256,412! 244,398", OR.base, { w: 3, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 });
  // Épaulière droite.
  s += forme("330,372 376,364 426,390 452,440! 410,450 356,436! 340,404", m.base, { w: 5.5, ombre: m.ombre, decal: 14, lumiere: m.vif, lisere: 5 }) + forme("352,430 404,446 456,436! 464,480! 410,488 356,470!", m.base, { w: 5.5, ombre: m.ombre, decal: 10, lumiere: m.clair, lisere: 4 }) + rivet(362, 392, 5, m) + rivet(430, 424, 5, m);
  s += rubans(o);
  if (o.wounded) s += echarpe() + S.accroc(80, 470, { r: 20, e: 1.2 }) + S.fissure("300,396 312,410 306,424", 4);
  return s;
}
/** Trois rubans noués au gorgerin, trois couleurs, trois armées. */
function rubans() {
  const r = (d, c, n, bande) => forme(d, c, { w: 4.4, ombre: n, decal: 7, dedans: bande });
  return (
    r("196,402! 226,410! 220,474 230,536! 208,520 184,540! 190,466", "#e8475a", "#8a1f52", trait("211,404 206,466 208,536", [8, 8, 8], "#ffe2d0")) +
    r("158,394! 190,402! 182,460 184,514! 166,500 142,512! 152,452", "#3f9be8", "#23539f", aplat("130,436! 200,446! 200,464! 130,454!", "#fff4d8")) +
    r("120,390! 152,394! 142,440 140,486! 122,474 100,482! 112,434", "#ffcb3a", "#c06a24", aplat("96,440! 140,410! 154,424! 106,460!", "#2f9a68")) + rivet(211, 402, 6.5) + rivet(174, 396, 6.5) + rivet(136, 390, 6.5)
  );
}
/** Blessé : le bras en écharpe, en plus du front bandé. */
const echarpe = () => {
  const b = M.bandage;
  return forme("330,372! 350,378! 356,440 372,560! 120,560! 150,500 230,470 300,430!", b.base, { w: 5, ombre: b.ombre, decal: 14, dedans: plis(5, "322,400 260,470 170,520", "340,420 300,490 220,540") });
};

/** L'espadon, à l'épaule : lame large, longue gouttière, ébréchée. Garde en (0;0), lame vers le haut. */
function espadon({ elite }) {
  const m = elite ? OR : A;
  return (
    forme("-22,-8! 22,-8! 21,-120! 15,-126! 21,-134! 19,-300! 12,-306! 18,-314! 16,-372! 0,-410! -16,-372! -20,-200!", "#d8e4f8", { w: 6, ombre: "#8494c4", decal: 14, lumiere: "#ffffff", lisere: 5 }) + trait("0,-20 0,-150 0,-320", [8, 8, 1], "#6b7ab0") + (elite ? S.rouage(0, -34, 15, { dents: 8, w: 3.4 }) : "") +
    forme("-9,8! 9,8! 9,110! -9,110!", M.cuir.base, { w: 5, ombre: M.cuir.ombre, decal: 6, dedans: traits(2.4, "-10,24 10,32", "-10,40 10,48", "-10,56 10,64", "-10,72 10,80") }) +
    forme("-62,-14! -50,-16 0,-10 50,-16 62,-14! 64,8! 50,6 0,14 -50,6 -64,8!", m.base, { w: 5.5, ombre: m.ombre, decal: 8, lumiere: m.vif, lisere: 4 }) + rivet(0, 2, 7, elite ? { base: "#7fd4ff", vif: "#fff" } : OR)
  );
}

export function mercenaire(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.acier, { elite: o.elite, graine: 8 }),
    cape: place(espadon(o), { x: 196, y: 420, r: -21, e: 1 }),
    corps: S.cou(PEAU, 1.1),
    tenue: tenue(o),
    tete: place(tete(o), TAILLE),
    cheveux: place(cheveux(o), TAILLE),
    blessure: o.wounded ? S.noeud(168, 192, { dir: 1, e: 0.8 }) + S.bande("166,196 214,172 282,152 344,146", 27) + S.pansement(312, 262, { r: 30, e: 1.1 }) : "",
    eclat: S.etincelle(76, 80, 24) + (o.elite ? S.etincelle(420, 384, 20) + S.etincelle(440, 120, 16) : ""),
  });
}
