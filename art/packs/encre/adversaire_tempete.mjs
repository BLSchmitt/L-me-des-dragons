// La tempête : un nuage qui a pris forme, un seul œil où dort l'éclair, et le contenu d'un village dans sa traîne.
import * as S from "./style.mjs";
import { calque } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, ellipse, radial } = S;

const NUEE = { base: "#5f6fc6", ombre: "#33327e", clair: "#a9bdff" };
const LOIN = { base: "#454a9c", ombre: "#292a66", clair: "#6f7dd2" };
const VENT = { base: "#9fc4f4", ombre: "#5a74cc", clair: "#e6f6ff" };
const masse = (d, m, x = {}) => forme(S.festons(d, 0.4), m.base, { w: 8, ombre: m.ombre, decal: 26, lumiere: m.clair, lisere: 8, ...x });
const anneau = (y, rx, ry, m, dx = 0, w = 6) => forme([[300 + dx - rx, y], [300 + dx - rx * 0.7, y - ry], [300 + dx, y - ry * 1.3], [300 + dx + rx * 0.7, y - ry], [300 + dx + rx, y], [300 + dx + rx * 0.66, y + ry], [300 + dx, y + ry * 1.4], [300 + dx - rx * 0.66, y + ry]], m.base, { w, ombre: m.ombre, decal: ry * 0.8, lumiere: m.clair, lisere: 5, dedans: trait([[300 + dx - rx * 0.8, y - 2], [300 + dx - rx * 0.1, y + ry * 0.7], [300 + dx + rx * 0.8, y - 4]], [1, 7, 1], m.ombre) });

export function tempete() {
  S.dessin();
  const h = radial(310, 256, 254, [[0, "#cfe6ff", 0.7], [0.6, "#7f9cf0", 0.3], [1, "#7f9cf0", 0]]);
  const aura = `<defs>${h.def}</defs><circle cx="310" cy="256" r="254" fill="${h.url}"/>`;

  // La traîne : une toupie de vent posée sur le sol.
  let corps = forme("236,602! 270,588 330,588 372,602!", "#c9b28a", { w: 5.5, ombre: "#8f6f6a", decal: 6 });
  corps += anneau(582, 34, 10, VENT, 4) + anneau(556, 58, 13, NUEE, -8) + anneau(522, 88, 17, VENT, 6) + anneau(478, 122, 22, NUEE, -4) + anneau(424, 160, 27, VENT, 8) + anneau(362, 196, 34, NUEE, 0);
  // Ce qu'elle a pris en passant.
  const girouette = trait("0,56 0,16", [6, 6]) + trait("-34,34 30,34", [5, 5]) + aplat("30,24! 46,34! 30,44!", ENCRE) + aplat("8,-34! 8,-50! 17,-42! 24,-52! 28,-40! 38,-42! 32,-30!", "#e2434a", `stroke="${ENCRE}" stroke-width="34" paint-order="stroke" stroke-linejoin="round"`) + forme("-16,16 -30,2! -54,-6! -40,-16! -52,-34! -32,-28! -30,-46! -14,-20 0,-10 8,-24 16,-36 30,-34 38,-24! 52,-18! 38,-12! 34,6 18,18 0,22", M.laiton.base, { w: 5, ombre: M.laiton.ombre, decal: 7, lumiere: M.laiton.vif, lisere: 3, dedans: trait("-22,-2 -6,6 10,0", [1, 4, 1], M.laiton.ombre) }) + ellipse(25, -24, 3.2, 3.6, ENCRE);
  const parapluie = forme("-44,10! -36,-22 0,-40 36,-22 44,10! 30,0! 16,10! 0,0! -16,10! -30,0!", "#e2574c", { w: 5.5, ombre: "#8f2748", decal: 9, lumiere: "#ff9a7a", lisere: 4 }) + trait("0,0 0,38 -10,48 -18,38", [5, 5, 5, 4]) + trait("0,-40 0,-50", [5, 3]);
  const tuile = forme("-22,-12! 22,-14! 24,10! 0,18! -22,12!", M.cuivre.base, { w: 5, ombre: M.cuivre.ombre, decal: 6 });
  const planche = forme("-46,-9! 44,-11! 50,0! 42,10! -48,8!", M.bois.base, { w: 5, ombre: M.bois.ombre, decal: 5, dedans: traits(3, "-36,0 0,-2 34,1") });
  corps += place(tuile, { x: 398, y: 540, r: 30 }) + place(tuile, { x: 214, y: 452, r: -14, e: 0.8 }) + place(planche, { x: 226, y: 584, r: -12, e: 0.86 }) + place(S.montre(0, 0, 21, { heure: [7, 5] }), { x: 372, y: 428, r: 26 });
  corps += place(girouette, { x: 520, y: 500, r: 14, ex: -1, ey: 1 }) + place(parapluie, { x: 112, y: 548, r: -30, e: 0.98 });

  // Les bras : une rafale brandie, l'autre qui lance l'éclair.
  const rafale = (l, w) => forme(S.ruban(l, w, 14), NUEE.base, { w: 7, ombre: NUEE.ombre, decal: 14, lumiere: NUEE.clair, lisere: 6 });
  const bras = rafale("450,316 532,326 590,300 616,246 606,196 578,186 570,212 588,222", [92, 78, 60, 50, 38, 26, 16, 4]);
  const bras2 = S.eclair("26,296! 60,362! 34,372! 84,436! 52,444! 78,520!", 24, { encre: 6, bord: "#ffd936", coeur: "#fffbe0", profil: [0.7, 1, 0.9, 0.8, 0.6, 0] }) + rafale("190,316 126,346 74,350 34,326 26,292 52,276 68,296", [92, 74, 58, 48, 38, 26, 4]);

  // La tête.
  let tete = masse("70,150! 96,84! 170,60! 230,24! 320,20! 392,46! 470,52! 530,110! 548,190! 500,250! 420,262! 330,250! 200,250! 110,230!", LOIN, { decal: 18 });
  tete += masse("110,240! 86,180! 128,122! 200,110! 260,72! 350,76! 420,116! 486,140! 512,210! 498,290! 440,340! 360,360! 270,366! 180,350! 124,310!", NUEE, { decal: 34, dedans: traitsC("#8b9cf0", 8, "392,150 430,160 446,192 420,206 404,188", "440,250 460,272 444,300") });
  // L'œil : jaune, avec l'éclair pour pupille.
  const oeil = S.ovale(236, 212, 66, 58, -6);
  tete += S.contour(oeil, { w: 7 }) + aplat(oeil, "#fff7cf") + S.dedans(oeil, ellipse(222, 216, 46, 46, "#e8892a") + ellipse(222, 220, 40, 40, "#ffcf2e") + ellipse(220, 230, 26, 20, "#fff08a") + aplat("236,172! 200,222! 220,220! 206,262! 246,206! 226,208!", ENCRE) + ellipse(248, 192, 10, 11, "#fff") + aplat("150,120! 320,120! 320,196! 232,182 150,160!", NUEE.ombre) + aplat("150,120! 320,120! 320,184! 232,170 150,150!", NUEE.base));
  tete += trait("164,170 230,176 310,206", [3, 13, 3]) + trait("180,262 230,284 292,262", [1, 8, 1], NUEE.ombre);
  // Un sourcil de nuage et une gueule en dents d'orage.
  tete += forme(S.festons("146,146! 172,124! 220,128! 268,140! 322,168! 330,190! 280,180! 220,168! 160,168!", 0.3), VENT.base, { w: 6, ombre: VENT.ombre, decal: 9, lumiere: "#fff", lisere: 5 });
  tete += S.boucheOuverte("142,296! 200,306 280,304 366,262! 392,240! 380,296 320,336 240,346 176,334!", { fond: "#231a5c", langue: "210,342 260,318 330,312 330,340 260,356" }) + aplat("150,298! 164,322! 178,303! 194,330! 212,307! 230,332! 250,307! 268,328! 288,302! 304,318! 322,288! 336,300! 350,272! 300,298! 220,304!", "#fffbe6", `stroke="${ENCRE}" stroke-width="22" stroke-linejoin="round"`) + trait("148,300 176,334 240,346 320,336 380,296 392,240", [2, 6, 7, 7, 6, 2]);
  const pluie = S.pluie([90, 380, 560, 590], { n: 20, long: 40, angle: 116, opacite: 0.7, w: 3.4, graine: 9 }) + S.goutte(136, 430, 22) + S.goutte(486, 404, 24) + S.goutte(590, 420, 20) + S.goutte(178, 500, 18);
  const cadre = (svg) => place(svg, { e: 0.94, cx: 310, cy: 602, x: 6 });
  return [calque("aura", aura), calque("corps", cadre(corps)), calque("tenue", cadre(bras + bras2)), calque("tete", cadre(tete)), calque("eclat", cadre(pluie))];
}
