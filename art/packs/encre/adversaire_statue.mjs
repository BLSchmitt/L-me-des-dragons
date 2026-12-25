// La statue voilée : les prêtres de la lune l'ont plâtrée. Le plâtre se fend ; dessous, la déesse de la nuit ouvre un œil d'or.
import * as S from "./style.mjs";
import { calque } from "./monstres.mjs";
const { ENCRE, forme, trait, traitsC, aplat, place, plis, ellipse, radial } = S;

const PLATRE = { base: "#eee8f5", ombre: "#a79dcb", clair: "#ffffff" };
const OR = { base: "#ffc94d", ombre: "#c4702c", clair: "#fff2a8" };
const NUIT = { base: "#3f55c4", ombre: "#262a78", clair: "#8fa8ff" };

/** Toute la figure, dans une matière : p = la chair, v = le voile et la robe. eveillee : l'œil s'ouvre. */
function figure(p, v, eveillee) {
  const o = (m, decal = 18) => ({ w: 6.5, ombre: m.ombre, decal, lumiere: m.clair, lisere: 6 });
  const pli = eveillee ? v.ombre : "#8d82ba";
  const P = (w, ...l) => l.map((d) => trait(d, [w * 0.1, w * 0.5, w, w * 0.4, 0.1], pli)).join("");
  let s = forme("310,54 246,72 212,130 204,230 170,350 150,470 152,540! 480,540! 478,460 452,350 420,230 410,130 374,72", v.base, { ...o(v, 24), w: 7.5, dedans: P(9, "214,260 190,380 184,520", "420,260 446,380 448,520") });
  // Robe, ceinture haute.
  s += forme("262,268 240,350 226,450 222,540! 408,540! 400,450 384,350 362,268", v.base, { ...o(v), dedans: P(9, "268,390 256,470 254,540", "308,380 306,460 310,540", "350,390 362,470 364,540", "282,280 292,320 288,350", "342,280 334,320 338,350") + (eveillee ? [[260, 440, 12], [330, 420, 15], [380, 470, 11], [292, 500, 11], [346, 504, 9], [386, 400, 8], [350, 320, 8]].map(([x, y, r]) => S.etincelle(x, y, r, OR.clair, { mince: 0.22 })).join("") : "") });
  s += forme("250,346! 312,362 380,344! 384,370! 312,388 246,370!", p.base, { ...o(p, 7), w: 5.5, lisere: 3 });
  // Bras droit de l'image : il porte la lune contre lui.
  s += forme("372,276 416,312 424,364 380,404 326,420 318,398 356,374 372,346", v.base, o(v, 14));
  // Cou, visage.
  s += forme("282,206 282,250 256,280 312,304 366,280 338,250 338,206", p.base, { ...o(p, 12), w: 5.5 });
  s += forme("310,88 268,100 250,138 252,178 270,216 304,238 338,220 360,184 364,140 350,102", p.base, { ...o(p, 12), w: 6, dedans: aplat("230,150! 262,132 274,190 304,238 240,250!", p.ombre, 'opacity=".55"') });
  const cil = eveillee ? OR.ombre : "#7b70aa";
  s += trait("302,140 294,170 288,184 302,190", [0.6, 4, 5, 1], cil) + trait("284,206 298,204 304,207 318,203", [1, 5, 4, 1], cil) + trait("292,214 302,217 312,213", [0.4, 3.4, 0.4], cil);
  s += trait("258,140 272,130 290,136", [1, 6, 1], cil) + trait("314,134 334,126 354,134", [1, 6, 1], cil);
  if (eveillee) s += aplat("312,160! 332,146 354,156! 336,170", "#fffef0", `stroke="${ENCRE}" stroke-width="44" paint-order="stroke" stroke-linejoin="round"`) + ellipse(332, 158, 8.4, 9, "#3f55c4") + ellipse(332, 158, 3.6, 5, ENCRE) + ellipse(335, 154, 2.6, 2.8, "#fff");
  else s += trait("260,158 274,166 290,160", [1, 5.4, 1], cil) + trait("312,160 332,168 354,158", [1, 5.4, 1], cil);
  // Voile qui encadre le visage.
  s += forme("310,60 258,74 226,124 222,200 212,268 240,290! 252,230 246,170 254,124 282,102 312,94 344,102 366,128 370,176 364,236 378,292! 408,264 400,196 396,122 362,74", v.base, { ...o(v, 12), dedans: P(6, "300,68 268,86 246,116", "322,68 352,86 376,120", "232,190 230,240 222,268", "390,190 390,240 396,262") });
  return s;
}
const EMPRISES = ["318,40! 330,84! 316,112! 330,138! 306,166! 322,196! 304,226! 326,250! 312,284! 340,312! 328,352! 352,384! 336,424! 362,452! 350,500! 372,520! 366,560! 520,560! 520,40!", "196,440! 226,420! 250,446! 240,480! 262,500! 236,530! 200,520! 210,480!"];

export function statue() {
  S.dessin();
  const h = radial(350, 226, 224, [[0, "#fff3b0", 0.85], [0.5, "#ffd45a", 0.3], [1, "#ffb84a", 0]]);
  const aura = `<defs>${h.def}</defs><circle cx="350" cy="226" r="224" fill="${h.url}"/>`;
  // Socle : une horloge de lune.
  const so = { w: 7, ombre: PLATRE.ombre, decal: 14, lumiere: PLATRE.clair, lisere: 6 };
  let socle = forme("134,526! 496,526! 500,552! 130,552!", PLATRE.base, so) + forme("150,552! 480,552! 484,580! 146,580!", PLATRE.base, { ...so, decal: 20, dedans: S.fissure("230,550 240,566 228,574 238,584", 5) }) + forme("116,576! 514,576! 520,604! 110,604!", PLATRE.base, so);
  socle += S.montre(315, 560, 36, { heure: [12, 0], email: "#2f3b98", anneau: false }) + aplat("322,540 304,548 304,572 322,580 312,570 310,552", OR.clair);
  // La statue, deux fois : plâtre, puis or là où il est tombé.
  const eveil = figure(OR, NUIT, true);
  const bords = EMPRISES.map((d) => S.contour(d, { w: 3, mod: 0 })).join("");
  const corps = figure(PLATRE, PLATRE, false) + S.dedans("310,40 240,60 200,130 194,230 160,350 140,470 142,546! 490,546! 488,460 462,350 430,230 420,130 380,60", bords + EMPRISES.map((d) => S.dedans(d, eveil)).join("")) + S.fissure("306,166 284,176 272,200 254,206", 6) + S.fissure("312,284 284,296 276,320 250,330", 6) + S.fissure("336,424 306,430 292,452 262,456", 6) + S.fissure("316,112 292,118 280,108", 5);
  // Main levée vers la gauche : « pas plus loin ».
  let geste = forme("262,284 214,310 172,346 134,342! 108,392! 160,414 222,410 262,376", PLATRE.base, { ...so, decal: 18, dedans: plis(8, "240,300 214,340 190,392", "212,316 186,350 160,390").replace(/class="i"/g, 'class="e" fill="#8d82ba"') });
  geste = forme("104,344 112,318 142,322 150,352 140,384 112,380", PLATRE.base, { ...so, w: 5.5, decal: 7, lisere: 3 }) + geste;
  geste += place(S.mainOuverte({ m: PLATRE, griffe: 0.15, w: 5.4 }), { x: 116, y: 312, r: -16, ex: -0.86, ey: 0.86 }) + S.fissure("120,330 110,310 122,296 114,280", 4);
  // La lune qu'elle porte.
  geste += forme("408,330 366,334 344,366 352,404 384,424 420,414! 392,402 380,374 390,346!", OR.base, { w: 6, ombre: OR.ombre, decal: 9, lumiere: OR.clair, lisere: 5 }) + forme("330,404 348,390 366,398 364,416 342,426 328,418", OR.base, { w: 5, ombre: OR.ombre, decal: 6 });
  // Le croissant de plâtre qui tombe de sa tête, et les éclats.
  let eclats = place(forme("-52,-14! -30,26 10,34 48,8! 58,-24! 30,8 -2,8 -30,-12!", PLATRE.base, { ...so, w: 6, decal: 9, lisere: 4 }), { x: 306, y: 38, r: 10 });
  const FORMES = ["-20,-10! 4,-20! 22,-4! 12,16! -14,14!", "-18,8! -4,-20! 20,-8! 14,12!", "-22,4! 0,-16! 24,2! 4,14!", "-14,-16! 18,-12! 8,18!"];
  let n = 0;
  const eclat = (x, y, e, r) => place(forme(FORMES[n++ % 4], PLATRE.base, { w: 5 / e, ombre: PLATRE.ombre, decal: 9, lumiere: "#fff", lisere: 4 }), { x, y, e, r });
  eclats += eclat(512, 180, 1.1, 20) + eclat(478, 262, 0.7, 60) + eclat(560, 300, 0.8, -30) + eclat(520, 400, 1.2, 10) + eclat(540, 588, 1, 0) + eclat(76, 590, 0.8, 40) + eclat(466, 112, 0.6, 0);
  eclats += traitsC("#fff", 4, "510,130 511,146 510,158", "560,244 561,262 560,276", "520,350 521,366 520,376") + [[452, 70, 20], [560, 130, 14], [410, 30, 11], [580, 230, 11]].map(([x, y, r]) => S.etincelle(x, y, r, "#ffe27a", { w: 3.4, mince: 0.22 })).join("");
  return [calque("aura", aura), calque("corps", socle + corps), calque("tenue", geste), calque("eclat", eclats)];
}
