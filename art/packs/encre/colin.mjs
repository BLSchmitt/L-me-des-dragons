// Colin, le braconnier : maigre, malin, il regarde de côté ce que vous avez dans les poches.
import * as S from "./style.mjs";
const { aplat, FONDS, forme, M, PEAUX, place, plis, rivet, trait, traits } = S;

const PEAU = { ...PEAUX.halee, base: "#f2b482", ombre: "#cc7f58" };
const CH = { base: "#7a5436", ombre: "#43283a", clair: "#b98650" };
const FEUTRE = { base: "#5b6b3c", ombre: "#333a3c", clair: "#97a85a", vif: "#d4e08a" };
const ROUILLE = { base: "#e0592f", ombre: "#8c2a42", clair: "#ff9d66" };
const VESTE = { base: "#8d6a3e", ombre: "#533638", clair: "#c79a5a" };
const A = M.acier;
const OR = M.laiton;

const FACE = "200,176 216,140 256,126 294,138 312,168 313,188 307,203 316,218 313,238 304,258 297,284 289,308 276,326! 258,322 238,304 220,284 212,262 199,238 194,206";

function tete({ wounded }) {
  const oeil = { h: 7.5, b: 6, iris: ["#6f9a3a", "#24303a", "#d8f07a"], peau: PEAU };
  return (
    S.oreille(197, 220, PEAU, { dir: 1, h: 58, l: 25 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["170,130 210,150 212,200 206,226 220,254 226,272 246,296 262,326 180,330", "150,120 330,120 330,166 290,176 240,182 190,196", "218,214! 232,203 252,203 266,216! 250,210 234,211", "288,212! 300,202 314,202 320,214! 304,208"],
      joues: [[244, 250, 13, 6, -8]],
      rose: 0.35,
      dedans: aplat("222,256 234,262 246,282 250,304 236,296 224,278", PEAU.ombre) + traits(1.8, "207,226 214,222", "207,232 216,229"),
    }) +
    S.nezTourne(PEAU, { x: 287, y: 257, dir: 1, type: "long", e: 0.98 }) +
    S.oeilLibre(241, 218, { ...oeil, dir: 1, l: 19, coin: 0, r: 8.4, regard: wounded ? [0, 0] : [-6, 0], ouvert: wounded ? 0.45 : 1, lourd: 0.22, poche: 0.8 }) + S.oeilLibre(302, 216, { ...oeil, dir: -1, l: 13, coin: 0, r: 8, regard: wounded ? [0, 0] : [-4, 0], ouvert: wounded ? 0.8 : 1, lourd: 0.22 }) +
    // Le sourire en coin et sa dent en or.
    (wounded ? S.levres("256,286 270,282 286,284 300,281", PEAU, { dessous: 10 }) : S.boucheOuverte("246,272! 262,282 282,284 304,276! 296,292 280,297 262,293", { fond: "#fffaf0" }) + aplat("280,284! 289,283! 288,292! 280,293!", OR.base) + traits(1.6, "262,282 263,293", "271,284 271,296", "280,284 280,296", "289,283 288,294") + trait("240,266 245,271 245,279", [0.4, 2.4, 0.4])) +
    // Moustache en deux traits, barbiche.
    trait("280,268 266,268 254,274 246,268", [1, 6, 5, 0.3], CH.ombre) + trait("290,268 300,267 310,270 316,263", [1, 5.4, 4.4, 0.3], CH.ombre) + forme("266,304! 276,301 286,305! 284,326 272,346! 264,326", CH.base, { w: 3.6, ombre: CH.ombre, decal: 5 }) +
    S.semis([[232, 284], [240, 292], [228, 274], [248, 300], [296, 300], [300, 290], [222, 266]], 1.3, "#8a5a4a")
  );
}
/** Chapeau à large bord, plume cassée, deux mèches qui dépassent. */
function chapeau({ wounded }) {
  const f = FEUTRE;
  return (
    S.chevelure({ couleurs: CH, meches: [["206,186 188,214 184,250 160,280", 24], ["214,180 200,206 198,240 184,262", 20], ["196,190 172,220 150,236 128,238", 22], ["306,170 318,184 317,202 326,212", 14]] }) +
    S.poil(wounded ? "214,204 232,197 250,200 262,206" : "213,203 230,190 250,192 264,204", 10, CH.ombre) + S.poil(wounded ? "320,202 308,196 296,198 290,203" : "322,198 310,190 298,194 289,203", 9, CH.ombre) +
    place(
    // La plume : droite, puis cassée net.
    forme("192,142! 164,110 146,66 152,30! 178,52 196,90 208,136!", "#f4f8ff", { w: 4.5, ombre: "#a9b4dc", decal: 7, dedans: aplat("130,40 170,20 190,70 160,78", "#3a86d8") }) + trait("196,136 174,90 154,38", [3, 2.4, 2]) + forme("150,34! 128,28 96,44 78,82! 104,82 116,72! 122,78! 140,60 156,40!", "#3a86d8", { w: 4.5, ombre: "#23539f", decal: 6, lumiere: "#9cd0ff", lisere: 3 }) + trait("150,37 118,48 88,74", [2.4, 2.4, 0.4]) +
    // Calotte pincée.
    forme("178,160! 180,112 192,72 214,56 240,72 262,82! 280,60 306,58 326,82 334,118 336,146! 258,166", f.base, { w: 6, ombre: f.ombre, decal: 16, lumiere: f.clair, lisere: 6, dedans: plis(8, "262,82 256,104 262,126") + plis(5, "214,70 210,96 216,120") }) +
    forme("178,132! 220,140 290,132 335,118! 338,142! 292,158 222,164 176,156!", ROUILLE.base, { w: 4.5, ombre: ROUILLE.ombre, decal: 7, lumiere: ROUILLE.clair, lisere: 3 }) + S.rouage(212, 150, 16, { dents: 8, w: 3.6 }) +
    // Le bord, qui plonge devant les yeux.
    forme("70,170! 104,150 160,152 220,160 290,152 350,130 408,96 446,92! 442,120 404,152 340,178 270,190 196,196 128,200 86,192", f.base, { w: 6, ombre: f.ombre, decal: 9, lumiere: f.clair, lisere: 6, dedans: plis(5, "110,166 150,172 190,170", "330,158 370,142 400,122") }),
      { x: 2, y: -15, r: -2, cx: 256, cy: 160 },
    ) +
    (wounded ? S.accroc(372, 142, { r: 60, e: 1, dessous: "#332a3c", fil: "#e4e8b0" }) : "")
  );
}
/** Un piège à mâchoires, ouvert, pendu à l'épaule. */
function piege() {
  const dent = [];
  for (let i = 0; i <= 8; i += 1) {
    const a = Math.PI * (1 + i / 8), b = Math.PI * (1 + (i + 0.5) / 8);
    dent.push([Math.cos(a) * 50, Math.sin(a) * 46, 1]);
    if (i < 8) dent.push([Math.cos(b) * 34, Math.sin(b) * 30, 1]);
  }
  const arche = [...Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI * (1 + i / 8)) * 62, Math.sin(Math.PI * (1 + i / 8)) * 58, i % 8 === 0 ? 1 : 0]), ...dent.reverse()];
  const machoire = forme(arche, A.base, { w: 5, ombre: A.ombre, decal: 6, lumiere: A.vif, lisere: 4 });
  return machoire + place(machoire, { r: 180, y: 14 }) + forme("-72,-4! 72,-4! 72,18! -72,18!", "#7f8cb4", { w: 5, ombre: "#4c5684", decal: 6, lumiere: A.clair, lisere: 3 }) + S.rouage(0, 7, 20, { dents: 8, w: 4 }) + rivet(-58, 7, 5) + rivet(58, 7, 5);
}

function tenue(o) {
  const v = VESTE, r = ROUILLE;
  let s = forme("210,342 168,360 116,388 78,436 62,540 446,540 432,440 398,388 350,360 306,342 258,384", v.base, { w: 6, ombre: v.ombre, decal: 18, lumiere: v.clair, lisere: 5 }) + forme("214,370! 256,410 304,368! 312,440 306,540 204,540 200,440", M.lin.base, { w: 4.5, ombre: M.lin.ombre, decal: 14 });
  s += plis(7, "372,400 388,460 386,540") + forme("330,436! 384,428! 390,482! 336,488!", FEUTRE.base, { w: 4.5, ombre: FEUTRE.ombre, decal: 7 }) + traits(2.6, "338,430 336,442", "354,427 353,440", "370,424 370,437", "344,482 344,494", "362,480 363,492", "380,477 381,489");
  // Foulard à pois, noué de côté.
  s += forme("196,322! 176,350 196,384 256,412 312,384 334,350 312,322! 292,350 256,362 218,350", r.base, { w: 5.5, ombre: r.ombre, decal: 11, lumiere: r.clair, lisere: 5, dedans: S.semis([[200, 354], [224, 374], [252, 388], [282, 380], [306, 358], [236, 396], [296, 392]], 4.4, "#ffe2b0") }) + forme("300,380! 326,388 352,420! 326,420 318,440! 298,414 288,392!", r.base, { w: 5, ombre: r.ombre, decal: 7, lumiere: r.clair, lisere: 3 });
  // Corde et piège.
  s += S.corde("112,384 126,420 132,452", 9) + place(piege(), { x: 140, y: 470, r: -8, e: 1.05 });
  if (o.wounded) s += S.accroc(410, 460, { r: -16, e: 1.2 });
  return s;
}
/** Le collet : une boucle de corde prête à se refermer. */
const collet = () =>
  S.corde("402,404 398,360 404,320 440,286 470,230 452,172 404,158 362,186 352,236 372,284 404,318", 9) + forme(S.ovale(404, 318, 13, 12), M.bois.base, { w: 4, ombre: M.bois.ombre, decal: 5 }) + trait("394,316 404,322 414,316", [3, 3, 3]);

export function veteran_braconnier(o = {}) {
  S.dessin();
  return S.portrait(
    o,
    {
      fond: S.fondVif(FONDS.kaki, { elite: o.elite, graine: 37 }),
      corps: S.cou(PEAU, 0.8),
      tenue: tenue(o),
      tete: tete(o),
      cheveux: chapeau(o),
      arme: collet() + forme("384,438 424,440 460,480 478,560 374,560 364,496", VESTE.base, { ombre: VESTE.ombre, decal: 14, lumiere: VESTE.clair, lisere: 5 }) + forme("372,472! 412,464 452,482! 456,504! 412,488 368,496!", M.cuir.base, { w: 4.5, ombre: M.cuir.ombre, decal: 6 }) + place(S.poing({ doigts: PEAU, dos: { base: "#f2b482", ombre: "#cc7f58", clair: "#ffe3b8" } }), { x: 402, y: 418, r: 4, e: 0.92 }),
      blessure: o.wounded ? S.bande("196,190 230,186 280,180 320,170", 19) + S.noeud(196, 192, { dir: 1, e: 0.66 }) + S.pansement(240, 254, { r: -16 }) : "",
      eclat: (o.wounded ? "" : S.etincelle(285, 288, 10)) + S.etincelle(96, 420, 16),
    },
    { incline: 5 },
  );
}
