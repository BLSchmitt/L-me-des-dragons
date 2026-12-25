// Grands-Yeux, le petit gnoll : des oreilles, deux lunes à la place des yeux, et une massue trop grande.
import * as S from "./style.mjs";
const { M, FONDS, ENCRE, forme, trait, traits, aplat, place, plis, rivet } = S;

const POIL = { base: "#f0a452", ombre: "#b0582f", clair: "#ffd48a" };
const BRUN = { base: "#7a4433", ombre: "#48233a", clair: "#a8674a" };
const CREME = { base: "#ffe9c4", ombre: "#d9a07c", clair: "#fffaf0" };
const ROSE = { base: "#ff9d8a", ombre: "#cc5c62", clair: "#ffd0c0" };
const OR = M.laiton;
const CUIR = M.cuir;

const TACHES = (liste) => liste.map(([x, y, r, k = 0.8, a = 0]) => aplat(S.ovale(x, y, r, r * k, a, 7), BRUN.base)).join("");

/** Oreilles immenses : la gauche dressée, la droite déchirée et baguée d'un rouage. */
function oreilles({ elite }) {
  const o = { w: 6, ombre: POIL.ombre, decal: 14, lumiere: POIL.clair, lisere: 6 };
  return (
    forme("206,176! 170,170 118,140 74,86 48,18! 108,20 172,52 214,96 240,140!", POIL.base, o) + forme("200,158! 164,146 122,116 92,78 78,42! 118,50 164,76 196,106 216,140!", ROSE.base, { w: 0, ombre: ROSE.ombre, decal: 12 }) + traits(4, "104,62 130,96 168,124", "92,60 104,92 124,112") +
    forme("306,172! 344,170 398,144 440,96 468,30! 432,30 404,42! 402,74 384,58! 376,54 356,62 304,96 276,140!", POIL.base, o) + forme("312,156! 350,150 392,122 422,84 438,52! 422,54 412,62! 402,96 382,82! 370,74 342,88 314,112 298,138!", ROSE.base, { w: 0, ombre: ROSE.ombre, decal: 8 }) + traits(4, "400,108 376,122 344,134") +
    S.rouage(444, 98, 20, { dents: 8, w: 4, m: elite ? OR : M.cuivre })
  );
}

const TETE = "256,102 208,108 170,136 152,178 152,222 160,246! 150,252 146,268! 166,268 178,284 206,310 256,322 306,310 334,284 346,268! 366,268 362,252 352,246! 360,222 360,178 342,136 304,108";
function tete({ wounded }) {
  const oeil = (x, y, r, dir, ouvert) => {
    const f = S.ovale(x, y, r, r * 1.04, 0, 12);
    let s = S.contour(f, { w: 3.6 }) + aplat(f, "#fffaf0");
    s += S.dedans(f, aplat([[x - r - 4, y - r - 4], [x + r + 4, y - r - 4], [x + r + 4, y - r * 0.5], [x, y - r * 0.72], [x - r - 4, y - r * 0.3]], "#c9b4d8") + S.ellipse(x - 3, y + 2, r * 0.7, r * 0.74, "#8a3a1c") + S.ellipse(x - 3, y + 8, r * 0.58, r * 0.54, "#ff9d2e") + S.ellipse(x - 4, y + 16, r * 0.38, r * 0.26, "#ffe07a") + S.ellipse(x - 3, y + 1, r * 0.36, r * 0.4, ENCRE) + S.ellipse(x + r * 0.22, y - r * 0.32, r * 0.24, r * 0.27, "#fff") + S.cercle(x - r * 0.42, y + r * 0.36, r * 0.1, "#fff") + (ouvert < 1 ? aplat([[x - r - 6, y - r - 6], [x + r + 6, y - r - 6], [x + r + 6, y + r * (0.5 - ouvert) - dir * 4], [x, y + r * (0.36 - ouvert)], [x - r - 6, y + r * (0.5 - ouvert) + dir * 4]], POIL.ombre) : ""));
    if (ouvert < 1) s += trait([[x - r, y + r * (0.46 - ouvert) + dir * 4], [x, y + r * (0.36 - ouvert)], [x + r, y + r * (0.46 - ouvert) - dir * 4]], [2, 6, 2]);
    return s;
  };
  return (
    // Fraise de poils autour du cou.
    forme("146,268! 118,292 130,300! 108,326 130,328! 122,356 146,350! 160,384 186,366! 214,396 236,374! 256,398 276,374! 298,396 326,366! 352,384 366,350! 390,356 382,328! 404,326 382,300! 394,292 366,268! 330,230 256,220 182,230", CREME.base, { w: 6, ombre: CREME.ombre, decal: 14, lumiere: CREME.clair, lisere: 4 }) + plis(6, "170,320 178,344 184,358", "216,346 226,364 234,370", "296,346 288,362 280,370", "344,320 336,344 328,358") +
    forme(TETE, POIL.base, {
      w: 6, ombre: POIL.ombre, decal: 16, lumiere: POIL.clair, lisere: 6,
      dedans:
        // Loup brun autour des yeux, truffe et museau clair, taches.
        aplat("256,170 236,146 200,138 164,158 146,206 160,250 206,262 240,246 256,226 274,246 306,260 352,248 366,204 350,156 312,136 276,146", BRUN.base) + aplat("146,206 160,250 206,262 240,246 250,228 210,246 172,232 156,180", BRUN.ombre) + TACHES([[182, 134, 9, 0.7, -40], [322, 128, 10, 0.7, 30], [166, 262, 8], [178, 278, 6], [346, 260, 8], [334, 278, 6]]),
    }) +
    // Crête.
    forme("222,124! 212,96 188,82! 214,84 224,76! 220,60 204,46! 236,56 248,64! 252,44 246,24! 270,44 274,64! 288,56 306,54! 294,70 292,82! 304,84 320,92! 300,100 292,122! 276,136 262,160 256,168 248,156 238,136", BRUN.base, { w: 5.5, ombre: BRUN.ombre, decal: 9, lumiere: BRUN.clair, lisere: 5 }) + trait("256,140 254,108 260,76", [3, 4, 0.4]) +
    // Museau et mâchoire.
    forme("256,214 232,222 208,246 200,272 214,296 240,306 256,308 272,306 298,296 312,272 304,246 280,222", CREME.base, { w: 4.5, ombre: CREME.ombre, decal: 12, lumiere: CREME.clair, lisere: 4 }) +
    (wounded
      ? trait("222,290 240,280 256,284 272,280 290,290", [1, 4, 3, 4, 1])
      : S.boucheOuverte("218,272! 236,282 256,276 276,282 294,272! 288,300 256,312 224,300", { fond: "#6b1f3a", langue: "232,300 256,290 282,300 270,316 240,316" }) + aplat("228,277! 238,281! 234,292!", "#fffaf0", `stroke="${ENCRE}" stroke-width="18"`) + aplat("274,281! 285,277! 279,292!", "#fffaf0", `stroke="${ENCRE}" stroke-width="18"`)) +
    traits(3.4, "256,254 256,268 256,277") + forme("256,230! 238,228 228,238 240,252 256,258 272,252 284,238 274,228", "#3a2350", { w: 4, ombre: ENCRE, decal: 7 }) + S.ellipse(266, 236, 7, 3.4, "#b9a4e0") +
    S.semis([[222, 264], [232, 270], [216, 276], [290, 264], [280, 270], [296, 276]], 1.8, BRUN.base) +
    oeil(207, 199, 37, 1, wounded ? 0.5 : 1) + oeil(306, 197, 40, -1, wounded ? 0.92 : 1) +
    (wounded ? "" : S.poil("180,150 200,142 220,150", 9, BRUN.ombre) + S.poil("292,146 314,136 336,148", 9, BRUN.ombre))
  );
}

function corps(o) {
  const v = { base: "#4b9a8e", ombre: "#24566c", clair: "#9fe0c8" };
  let s = forme("186,350 138,376 104,430 92,540 420,540 408,430 372,376 326,350", POIL.base, { w: 6, ombre: POIL.ombre, decal: 18, lumiere: POIL.clair, lisere: 6, dedans: TACHES([[124, 432, 11], [142, 466, 8], [116, 492, 10], [388, 440, 10], [396, 484, 9]]) });
  s += forme("188,352! 168,420 164,540 346,540 344,420 324,352! 256,400", v.base, { w: 5.5, ombre: v.ombre, decal: 16, lumiere: v.clair, lisere: 5, dedans: plis(6, "200,410 206,470 200,540", "306,400 308,470 314,540") });
  s += forme("150,474! 256,490 362,472! 366,504! 256,522 148,506!", CUIR.base, { w: 5, ombre: CUIR.ombre, decal: 9, lumiere: CUIR.clair, lisere: 4 }) + forme("234,476! 282,476! 282,518! 234,518!", OR.base, { w: 4.5, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 3 }) + S.rouage(258, 497, 14, { dents: 8, w: 3 });
  s += place(jambon(), { x: 166, y: 470, r: 24 });
  if (o.elite) s += forme("184,352! 214,392 256,408 300,392 328,352! 338,372 304,414 256,430 208,414 174,372", OR.base, { w: 5, ombre: OR.ombre, decal: 8, lumiere: OR.vif, lisere: 4 }) + rivet(256, 418, 7, { base: "#ff8a4a", vif: "#fff" }) + rivet(214, 400, 5) + rivet(300, 400, 5);
  if (o.wounded) s += S.accroc(300, 440, { r: 10, e: 1.1 });
  return s;
}
const jambon = () =>
  forme("-6,-40! 6,-40! 7,-10! -7,-10!", CREME.base, { w: 4, ombre: CREME.ombre, decal: 4 }) + S.contour(S.ovale(-7, -44, 8), { w: 4 }) + S.contour(S.ovale(7, -44, 8), { w: 4 }) + S.cercle(-7, -44, 8, CREME.base) + S.cercle(7, -44, 8, CREME.base) +
  forme("0,-20 -20,-8 -30,18 -20,42 0,50 20,42 30,18 20,-8", "#e2685a", { w: 5, ombre: "#9c2f4c", decal: 12, lumiere: "#ffb09a", lisere: 5, dedans: trait("-16,30 0,38 18,28", [0, 5, 0], "#ffd0c0") });

/** La massue : une bûche cloutée, bien trop grande. Tête vers le haut, poing en (0;150). */
function massue({ elite }) {
  const b = M.bois, a = elite ? OR : M.acier;
  const clou = (x, y, r) => place(forme("-8,0! 0,-24! 8,0! 0,5", a.base, { w: 4.5, ombre: a.ombre, decal: 4, lumiere: a.vif, lisere: 2 }), { x, y, r });
  return (
    clou(-50, -96, -78) + clou(-46, -40, -92) + clou(50, -100, 76) + clou(48, -44, 92) + clou(-28, -146, -30) + clou(24, -150, 26) +
    forme("-14,200! 14,200! 18,60 40,10 52,-50 48,-116 26,-150 -10,-154 -42,-128 -54,-70 -44,0 -20,56", b.base, { w: 6, ombre: b.ombre, decal: 22, lumiere: b.clair, lisere: 7, dedans: traits(4, "-20,-110 -26,-60 -18,0 -6,70", "14,-120 20,-60 12,20") + trait("0,-90 6,-40 0,10", [0, 3, 0], b.ombre) }) +
    forme("-56,-86! 0,-76 54,-90! 53,-68! 0,-54 -55,-64!", a.base, { w: 4.5, ombre: a.ombre, decal: 7, lumiere: a.vif, lisere: 3 }) + clou(-14, -20, 0) + clou(20, -6, 0) + rivet(-34, -70, 5) + rivet(30, -72, 5)
  );
}

export function gnoll(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.fauve, { elite: o.elite, graine: 17 }),
    cape: oreilles(o),
    tenue: corps(o),
    tete: tete(o),
    arme:
      place(massue(o), { x: 430, y: 300, r: 14, e: 1 }) + forme("366,404 404,430 440,480 430,540 380,560 350,500 340,440", POIL.base, { w: 5.5, ombre: POIL.ombre, decal: 14, lumiere: POIL.clair, lisere: 5 }) +
      place(S.poing({ doigts: BRUN, dos: POIL }), { x: 394, y: 440, r: 14, e: 1.05 }),
    blessure: o.wounded ? S.bande("160,150 178,240 200,300 256,332", 22, { tours: 4 }) + S.bande("352,150 336,240 312,300 256,332", 22, { tours: 4 }) + S.bande("158,154 200,116 256,102 312,114 354,154", 24, { tours: 4 }) + S.noeud(196, 112, { dir: 1, e: 0.8 }) + S.pansement(410, 116, { r: 40, e: 1.3 }) : "",
    eclat: S.etincelle(330, 176, 12) + (o.elite ? S.etincelle(70, 200, 20) + S.etincelle(470, 120, 18) : ""),
  });
}
