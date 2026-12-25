// Le cerf blanc : presque irréel. On le délivre, on ne le combat pas : la corde des braconniers tient encore à son treuil.
import * as S from "./style.mjs";
import { calque, membre } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, ellipse, cercle, radial } = S;

const BLANC = { base: "#f3f7ff", ombre: "#a9b6ea", clair: "#ffffff" };
const LOIN = { base: "#bcc8f2", ombre: "#8291d2", clair: "#dde6ff" };
const BOIS = { base: "#ffe9ba", ombre: "#cf9a72", clair: "#fffbe8" };
const LUEUR = "#8ff2ff";
const SABOT = "#54468a";
const FIN = `stroke="${ENCRE}" stroke-width="40" paint-order="stroke" stroke-linejoin="round"`;

const sabot = (x, y, p = SABOT) => forme([[x - 15, y - 24, 1], [x + 14, y - 24, 1], [x + 19, y, 1], [x - 22, y, 1]], p, { w: 5.5, ombre: "#33285f", decal: 6, dedans: trait([[x - 4, y - 18], [x - 6, y]], [2, 4]) });

/** Bois d'un côté : un merrain et ses andouillers, de la racine (0;0) vers le haut. */
function bois(m) {
  return S.soudees([
    [S.ruban("0,0 14,-44 52,-84 74,-140 60,-196", [22, 20, 18, 15, 2], 14), m.base, { ombre: m.ombre, decal: 6, lumiere: m.clair, lisere: 3 }],
    [S.ruban("8,-28 -18,-52 -48,-56 -66,-80", [16, 14, 12, 1], 14), m.base, { ombre: m.ombre, decal: 5 }],
    [S.ruban("30,-62 14,-96 22,-132 6,-164", [15, 14, 11, 1], 14), m.base, { ombre: m.ombre, decal: 5 }],
    [S.ruban("64,-104 98,-122 112,-154 140,-168", [15, 13, 11, 1], 14), m.base, { ombre: m.ombre, decal: 5 }],
    [S.ruban("74,-142 102,-166 104,-196", [12, 10, 1], 14), m.base, { ombre: m.ombre, decal: 4 }],
  ], { w: 5.5 });
}

export function cerf() {
  S.dessin();
  const h = radial(300, 300, 310, [[0, "#eafcff", 0.9], [0.5, "#a9e4ff", 0.42], [1, "#a9c4ff", 0]]);
  let aura = `<defs>${h.def}</defs><circle cx="300" cy="300" r="310" fill="${h.url}"/>`;
  aura += [[60, 330, 13], [96, 90, 11], [420, 60, 15], [560, 170, 12], [604, 330, 9], [40, 200, 8], [500, 110, 8]].map(([x, y, r]) => S.etincelle(x, y, r, "#fff")).join("");

  // Pattes du côté loin.
  const o = { w: 6, decal: 9, lisere: 4 };
  let corps = membre("262,400 236,470 252,530 246,582", [54, 30, 24, 22], LOIN, o) + sabot(244, 602, "#443a78") + membre("470,400 500,462 470,520 482,582", [74, 40, 24, 22], LOIN, o) + sabot(482, 602, "#443a78");
  // Queue, puis corps : poitrail haut, dos creusé, croupe ronde.
  corps += forme("528,318! 560,310 584,334 580,372! 566,360 556,378! 540,364 528,350!", BLANC.base, { w: 6, ombre: BLANC.ombre, decal: 9 });
  corps += forme("196,300 192,350 216,404 262,430 330,428 400,418 450,430 504,418 540,374 536,322 496,292 430,296 360,298 300,282 262,232 236,190 190,184 182,236", BLANC.base, {
    w: 7.5, ombre: BLANC.ombre, decal: 26, lumiere: "#ffffff", lisere: 6,
    dedans: S.hachures(460, 330, { n: 4, long: 22, ecart: 11, angle: 60, w: 3.4, couleur: "#8c9be0" }) + traitsC(LUEUR, 6, "440,350 462,336 486,346 484,370 462,374 454,358", "330,330 350,318 368,330 360,348 344,342", "390,330 404,322 416,332") + [[312, 344], [378, 356], [428, 382], [500, 390], [404, 362]].map(([x, y]) => S.etincelle(x, y, 8, LUEUR, { mince: 0.24 })).join(""),
  });
  // Pattes proches.
  corps += membre("508,372 534,452 508,520 520,582", [104, 48, 28, 26], BLANC, { ...o, decal: 14 }) + sabot(520, 602) + membre("244,390 266,470 288,516 268,560", [70, 36, 30, 22], BLANC, o) + place(sabot(0, 0), { x: 262, y: 584, r: 14 });
  // Jabot.
  corps += forme("184,214! 168,262! 184,268! 166,316! 188,318! 180,366! 208,352! 220,392! 244,356! 268,372! 274,330! 300,326! 286,280 262,234 230,200", BLANC.base, { w: 7, ombre: BLANC.ombre, decal: 16, lumiere: "#ffffff", lisere: 5, dedans: S.plis(6, "206,280 208,312 204,336", "240,290 246,320 242,342").replaceAll(ENCRE, "#8c9be0") });

  // Tête haute, de trois quarts : museau fin, grand œil sombre.
  let tete = place(bois({ base: "#e8c79a", ombre: "#a87a72", clair: "#ffeccc" }), { x: 214, y: 128, r: 6, e: 0.94 }) + forme("240,152! 270,122 306,120 318,130! 300,158 262,176 238,172!", BLANC.base, { w: 6, ombre: BLANC.ombre, decal: 8, dedans: aplat("256,152 280,136 302,132 286,152 260,166", "#f2b4d0") });
  tete += forme("236,140 212,122 178,124 156,148 132,186 104,212 96,232 106,248 130,252 160,242 190,240 222,226 248,190", BLANC.base, { w: 7, ombre: BLANC.ombre, decal: 14, lumiere: "#ffffff", lisere: 5, dedans: aplat("88,226 116,232 150,226 176,232 170,262 90,262", "#c9d4f6") });
  tete += forme("96,232 94,218 108,208 122,214 118,228 106,238", "#54468a", { w: 4 }) + ellipse(108, 217, 6, 3, "#c4b8f0", -20) + trait("104,248 124,240 146,240 156,232", [1, 4.4, 4, 0.6]);
  tete += aplat("170,176 184,162 206,166 214,182 200,194 180,190", ENCRE) + ellipse(190, 180, 13, 10, "#4b7be0") + ellipse(190, 184, 9, 5, LUEUR) + ellipse(189, 179, 6, 7, ENCRE) + ellipse(197, 173, 4.4, 4.6, "#fff") + trait("162,176 178,158 204,158 222,176", [1, 6, 7, 1.5]) + trait("172,150 188,142 206,148", [0.6, 4, 0.6], "#8c9be0") + trait("214,196 206,206 196,208", [0.4, 3, 0.4], "#8c9be0");
  tete += aplat("196,126 204,140 196,156 186,140", LUEUR, `stroke="${ENCRE}" stroke-width="40" paint-order="stroke" stroke-linejoin="round"`);
  tete += place(bois(BOIS), { x: 206, y: 128, r: -4, ex: -1, ey: 1 });
  tete += forme("226,150! 246,112 280,92 298,96! 290,128 262,158 238,170!", BLANC.base, { w: 6, ombre: BLANC.ombre, decal: 8, lumiere: "#ffffff", lisere: 4, dedans: aplat("244,144 262,116 286,104 276,128 254,150", "#f2b4d0") });
  // Lucioles au bout des bois, trois feuilles, une clochette de laiton.
  tete += [[143, -66, 8], [66, -34, 7], [272, -20, 8], [346, -36, 7], [196, -34, 6], [104, -64, 6]].map(([x, y, r]) => cercle(x, y, r * 2.2, LUEUR, 'opacity=".35"') + cercle(x, y, r, "#f4ffff", `stroke="${LUEUR}" stroke-width="4"`)).join("");
  tete += aplat("150,44! 130,34 112,44! 130,56", M.feuille.base, FIN) + aplat("296,34! 318,22 336,32! 318,46", M.feuille.base, FIN) + aplat("270,64! 288,72 292,90! 274,84", M.feuille.clair, FIN);
  tete += trait("108,12 106,30 108,40", [3, 3, 3]) + forme("108,38 94,48 92,66 86,74! 130,74! 124,66 122,48", M.laiton.base, { w: 4.5, ombre: M.laiton.ombre, decal: 6, lumiere: M.laiton.vif, lisere: 3 }) + cercle(108, 78, 5, M.laiton.ombre, `stroke="${ENCRE}" stroke-width="4"`);

  // La corde et son treuil.
  let corde = S.corde("196,336 236,352 276,322", 11) + S.corde("270,328 330,392 420,470 540,500", 9);
  corde += forme("548,452! 582,446! 590,602! 554,602!", M.bois.base, { w: 6, ombre: M.bois.ombre, decal: 10, lumiere: M.bois.clair, lisere: 4, dedans: traits(3.4, "566,456 570,520 568,590") }) + S.rouage(560, 504, 32, { dents: 10, m: M.cuivre, w: 5.5 }) + trait("560,504 594,484 602,464", [9, 8, 9]) + cercle(603, 460, 8, M.laiton.base, `stroke="${ENCRE}" stroke-width="5"`) + S.corde("538,490 560,476 584,490", 7) + S.herbe(526, 604, 22, "#2f7f5a", 4) + S.herbe(588, 604, 18, "#2f7f5a", 4);
  corde += trait("236,350 226,376 234,398", [8, 7, 1]) + trait("236,350 226,376 234,394", [4, 4, 0.5], M.bois.base);
  const cadre = (svg) => place(svg, { e: 0.86, cx: 320, cy: 604 });
  return [calque("aura", cadre(aura)), calque("corps", cadre(corps)), calque("tete", cadre(tete)), calque("accessoire", cadre(corde))];
}
