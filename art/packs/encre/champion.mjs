// Le Champion de la nuit : un masque lisse, un croissant de lune, deux lueurs. Mystérieux, pas menaçant.
import * as S from "./style.mjs";
const { M, FONDS, ENCRE, forme, trait, traits, aplat, place, plis } = S;

const NUIT = { base: "#3b3a8c", ombre: "#1f1c56", clair: "#8f8cf0", vif: "#dcd8ff" };
const FOND = { base: "#241c5c", ombre: "#140f38" };
const MASQUE = { base: "#f3f0ff", ombre: "#b0a8e0", clair: "#ffffff" };
const LUNE = { base: "#7a68e0", ombre: "#4a38a8", clair: "#b8a8ff" };
const OR = M.laiton;
const LUEUR = "#ffd84a";

/** Des étoiles piquées dans le tissu : petites croix et points. */
const etoiles = (liste, c = "#fff3b8") => liste.map(([x, y, r]) => (r > 4 ? S.etincelle(x, y, r, c) : S.cercle(x, y, r, c))).join("");

const MASQUE_D = "256,130 214,138 192,170 188,214 194,254 212,290 236,312 256,317 276,312 300,290 318,254 324,214 320,170 298,138";
function masque({ wounded, elite }) {
  const oeil = (x, dir, ouvert) => {
    const q = (u, v) => [x + dir * u, 222 + v];
    const f = [[...q(-24, 5), 1], q(-14, -9 * ouvert), q(2, -13 * ouvert), q(16, -8 * ouvert), [...q(22, 4), 1], q(8, 12 * (0.4 + 0.6 * ouvert)), q(-10, 12 * (0.5 + 0.5 * ouvert))];
    return S.contour(f, { w: 3.4 }) + aplat(f, "#2a1446") + S.dedans(f, S.ellipse(x, 222, 17, 13 * ouvert + 1, "#ff9d2e") + S.ellipse(x, 222, 13, 10 * ouvert + 1, LUEUR) + S.ellipse(x, 222, 7.5, 6.5, "#fffbe0"));
  };
  const halo = [223, 289].map((x) => S.radial(x, 222, 40, [[0, "#ffd84a", 0.8], [0.55, "#ffc04a", 0.35], [1, "#ffb84a", 0]]));
  return (
    forme(MASQUE_D, MASQUE.base, {
      w: 5, ombre: MASQUE.ombre, decal: 18, lumiere: MASQUE.clair, lisere: 5,
      dedans:
        // Le masque EST la lune : un croissant blanc à droite, le reste dans l'ombre violette.
        aplat("246,110 262,150 266,200 246,250! 262,256 258,270 264,284 254,298 262,340 150,340 150,100", LUNE.base) + aplat("150,100 214,130 200,190 204,250 226,296 250,330 150,340", LUNE.ombre) + trait("247,118 262,152 266,200 246,250! 262,256 258,270 264,284 254,298 260,330", [6, 5, 4, 4, 3, 3, 4, 5], elite ? OR.base : "#d8ccff") +
        halo.map((h, i) => `<defs>${h.def}</defs><circle cx="${223 + i * 66}" cy="222" r="40" fill="${h.url}"/>`).join(""),
    }) +
    
    oeil(223, 1, 1) + oeil(289, -1, wounded ? 0.5 : 1) +
    // Trois points de lune au front.
    S.etincelle(236, 172, elite ? 22 : 17, elite ? "#ffcf3a" : "#f3f0ff", { mince: 0.2 }) + S.cercle(216, 190, 3.2, "#f3f0ff") + S.cercle(252, 194, 2.6, "#f3f0ff") +
    (wounded ? S.fissure("316,170 296,180 300,196 284,204", 5) + S.fissure("300,196 312,202", 3) + S.fissure("236,316 244,296 236,284 244,272", 4.4) : "")
  );
}
/** Capuche profonde, la pointe un peu cassée, doublure d'encre. */
function capuche({ elite, wounded }) {
  const c = NUIT;
  return (
    forme("188,352! 150,308 132,242 136,172 160,110 202,66 246,40 268,8! 288,44 322,74 358,118 378,180 380,246 362,310 324,352! 306,330! 332,276 338,214 326,154 296,118 256,106 216,118 186,154 174,214 180,276 206,330!", c.base, {
      w: 6, ombre: c.ombre, decal: 20, lumiere: elite ? OR.base : c.clair, lisere: elite ? 9 : 7,
      dedans: aplat("340,110 384,170 392,260 360,330 340,320 366,240 360,170", c.ombre) + etoiles([[162, 150, 9], [150, 220, 2.6], [206, 84, 2.6], [246, 70, 9], [300, 82, 3], [346, 146, 2.8], [166, 288, 2.8], [354, 236, 9]]),
    }) +
    plis(6, "262,34 262,64 250,94", "168,128 158,180 160,240", "350,150 356,210 346,270") + trait("200,336 170,280 163,214 176,148 212,108 256,95 300,108 336,148 349,214 340,280 312,336", [2.6, 2.6], elite ? OR.vif : c.clair) + (wounded ? S.accroc(330, 112, { r: -40, e: 1, fil: "#b8b0ff" }) : "")
  );
}
function manteau(o) {
  const c = NUIT, bord = o.elite ? OR.base : c.clair;
  let s = forme("200,330 150,362 84,392 36,446 14,540 500,540 478,446 428,392 362,362 312,330 256,372", c.base, {
    w: 6, ombre: c.ombre, decal: 22, lumiere: bord, lisere: o.elite ? 9 : 6,
    dedans: aplat("256,372 236,420 226,540 292,540 280,420", FOND.base) + etoiles([[96, 430, 12], [140, 400, 3], [70, 500, 3], [128, 482, 3.4], [168, 452, 9], [190, 510, 3], [340, 430, 10], [380, 404, 3], [330, 500, 3.4], [208, 400, 3]]),
  });
  s += plis(8, "206,372 176,430 164,540", "170,374 118,420 96,476", "310,374 340,430 350,540") + traits(5, "256,376 236,424 228,540", "256,376 280,424 292,540");
  // Col croisé et agrafe : un croissant de laiton qui tient un rouage.
  s += forme("188,326! 176,356 200,384 256,402 312,384 336,356 324,326! 300,350 256,364 212,350", c.base, { w: 5.5, ombre: c.ombre, decal: 10, lumiere: bord, lisere: 5 });
  s += S.rouage(262, 398, 17, { dents: 9, w: 4 }) + forme("268,366! 238,372 222,398 238,424 268,430! 246,418 240,398 246,378", OR.base, { w: 4.5, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 3 });
  if (o.wounded) s += S.accroc(92, 454, { r: 24, e: 1.4, fil: "#b8b0ff" });
  return s;
}
/** La lame courbe : un croissant d'acier clair. Garde en (0;0). */
const lame = ({ elite }) =>
  forme("-10,-8! 12,-8! 40,-70 48,-140 30,-210 -14,-268 -66,-296! -30,-250 -8,-190 -4,-120 -12,-60", "#e6e4ff", { w: 5.5, ombre: "#9a94e0", decal: 14, lumiere: "#ffffff", lisere: 6 }) + trait("6,-24 22,-90 16,-170 -14,-236", [0.6, 4, 3, 0.4], "#7a72cc") +
  forme("-34,-10! -14,-14 14,-14 40,-22! 38,-4 14,4 -14,4 -36,6!", OR.base, { w: 5, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 3 }) + forme("-8,6! 9,6! 10,92! -8,92!", M.marine.base, { w: 5, ombre: M.marine.ombre, decal: 5 }) + S.cercle(1, 98, 12, ENCRE) + S.cercle(1, 98, 8, elite ? LUEUR : OR.base);

export function champion_nuit(o = {}) {
  S.dessin();
  const c = NUIT;
  return S.portrait(o, {
    fond: S.fondVif(FONDS.nuit, { elite: o.elite, graine: 15 }) + etoiles([[60, 90, 14], [120, 44, 4.2], [40, 260, 4.2], [88, 170, 4], [440, 60, 4.2], [474, 200, 12], [380, 30, 10]], "#fff"),
    cape: forme("200,330! 160,230 180,130 256,96 332,130 352,230 312,330!", FOND.base, { w: 0, ombre: FOND.ombre, decal: 34 }) + forme("210,300 300,300 330,380 256,400 180,380", FOND.ombre, { w: 0 }),
    tenue: manteau(o),
    tete: masque(o),
    cheveux: capuche(o),
    arme:
      place(lame(o), { x: 424, y: 356, r: 8 }) + forme("394,434 440,440 484,486 500,560 380,560 366,490", c.base, { ombre: c.ombre, decal: 16, lumiere: o.elite ? OR.base : c.clair, lisere: 5 }) + plis(5, "378,480 420,474 466,492") + place(S.poing({ doigts: { base: "#5a55b8", ombre: "#322c78" }, dos: { base: "#4a48a4", ombre: "#29246a", clair: "#8f8cf0" } }), { x: 416, y: 406, r: 9, e: 1 }) +
      (o.wounded ? S.bande("398,452 424,462 452,456", 20, { tours: 2 }) : ""),
    blessure: o.wounded ? S.bande("178,262 226,270 280,290 318,316", 24, { tours: 4 }) + S.noeud(178, 262, { dir: 1, e: 0.62 }) : "",
    eclat: S.etincelle(388, 90, 24) + (o.elite ? S.etincelle(96, 330, 20) + S.etincelle(300, 404, 12) : ""),
  });
}
