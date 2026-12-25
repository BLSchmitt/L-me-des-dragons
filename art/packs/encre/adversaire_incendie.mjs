// L'incendie : il s'est assis sur le toit de l'atelier, une main sur la cheminée, ravi d'être venu.
import * as S from "./style.mjs";
import { calque, oeilBete } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, cercle, radial } = S;

const FEU = { base: "#ff8a2a", ombre: "#d63a30", clair: "#ffc24a" };
const COEUR = "#ffd23f";
const BLANC = "#fff6b8";
const TUILE = { base: "#8c5a86", ombre: "#4d3266", clair: "#c48cb4" };
const MUR = { base: "#f3dcb8", ombre: "#b98a86", clair: "#fff6e0" };
const flamme = (d, m = FEU, x = {}) => forme(d, m.base, { w: 7, ombre: m.ombre, decal: 16, ...x });

/** L'atelier : deux toits, une cheminée, une horloge qui coule. */
function atelier() {
  const toit = { w: 6.5, ombre: TUILE.ombre, decal: 12, lumiere: TUILE.clair, lisere: 6 };
  const rangs = (...l) => l.map((d) => trait(d, [3, 3, 3], TUILE.ombre)).join("");
  let s = forme("70,512! 266,512! 266,604! 70,604!", MUR.base, { w: 6.5, ombre: MUR.ombre, decal: 12, dedans: traitsC(M.bois.ombre, [9, 9], "70,560 266,560", "120,512 120,604", "214,512 214,604") });
  s += forme("290,500! 580,500! 580,604! 290,604!", MUR.base, { w: 6.5, ombre: MUR.ombre, decal: 14, dedans: traitsC(M.bois.ombre, [9, 9], "290,574 580,574", "340,500 340,604", "530,500 530,604") });
  const fenetre = (x, y, l, h) => forme([[x, y, 1], [x + l, y, 1], [x + l, y + h, 1], [x, y + h, 1]], COEUR, { w: 5.5, ombre: FEU.base, decal: 9, dedans: trait([[x + l / 2, y], [x + l / 2, y + h]], [4, 4]) + trait([[x, y + h / 2], [x + l, y + h / 2]], [4, 4]) });
  s += fenetre(144, 534, 48, 44) + fenetre(364, 528, 50, 44) + fenetre(454, 528, 50, 44);
  s += forme("44,520! 96,420! 244,420! 296,520!", TUILE.base, { ...toit, dedans: rangs("80,452 170,456 262,452", "62,486 170,490 280,486") + traits(3, "130,422 124,454", "200,422 204,454", "100,456 90,486", "166,456 166,488", "232,456 242,486", "130,490 124,518", "206,490 212,518") });
  s += forme("262,512! 326,396! 546,396! 612,512!", TUILE.base, { ...toit, dedans: rangs("300,430 436,434 572,430", "282,470 436,474 594,470") + traits(3, "380,398 374,432", "470,398 476,432", "336,434 324,472", "420,434 418,472", "506,434 516,472", "376,474 368,510", "468,474 474,510") });
  s += forme("400,470! 442,424! 484,470! 484,520! 400,520!", MUR.base, { w: 6, ombre: MUR.ombre, decal: 9 }) + forme("384,480! 442,412! 500,480! 486,486! 442,434! 398,486!", TUILE.base, { ...toit, w: 5.5, decal: 6, lisere: 4 }) + S.montre(442, 484, 24, { heure: [10, 20], anneau: false }) + forme("428,502 424,520 430,532 438,522 436,506", M.laiton.base, { w: 4, ombre: M.laiton.ombre, decal: 4 });
  return s;
}
const cheminee = () => forme("70,440! 74,334! 134,334! 138,440!", "#d9785a", { w: 6.5, ombre: "#8f3a4a", decal: 14, lumiere: "#ffb08a", lisere: 5, dedans: traitsC("#8f3a4a", [3.4, 3.4], "70,360 138,360", "70,388 138,388", "70,414 138,414", "104,334 104,360", "88,360 88,388", "120,360 120,388", "104,388 104,414") }) + forme("62,316! 146,316! 146,340! 62,340!", "#d9785a", { w: 6, ombre: "#8f3a4a", decal: 8, lumiere: "#ffb08a", lisere: 4 });

export function incendie() {
  S.dessin();
  const h = radial(330, 262, 260, [[0, "#fff0a0", 0.9], [0.5, "#ffae3a", 0.4], [1, "#ff6a2a", 0]]);
  const aura = `<defs>${h.def}</defs><circle cx="330" cy="262" r="260" fill="${h.url}"/>`;

  // Fumée qui file derrière, puis le corps : une grande flamme penchée vers la gauche.
  const FUMEE = { base: "#8a76b0", ombre: "#554684", clair: "#b9a6d8" };
  let fond = S.nuage(556, 96, 130, 84, { graine: 3, w: 6, c: FUMEE }) + S.nuage(500, 44, 92, 54, { graine: 6, w: 5.5, c: FUMEE });
  let corps = flamme("236,474! 190,420 196,340! 214,360! 200,280 214,200! 236,222! 236,140 288,76! 292,116! 330,60 392,14! 384,72 420,104 440,70! 474,130 470,186! 500,170! 530,240 520,310! 552,296! 566,380 520,440 488,474! 440,440! 400,470! 340,444! 300,474!", FEU, { w: 8, decal: 26, dedans: "" });
  corps += aplat("256,470! 224,400 232,320 240,250! 258,270! 260,190 300,130! 308,164! 340,120 372,80! 372,130 410,160 434,140! 448,200 444,250! 476,240! 494,310 490,360! 512,356! 510,420 470,460! 440,424! 400,456! 340,430! 300,462!", COEUR);
  corps += aplat("280,446! 256,380 268,300 276,240! 300,220 340,190! 392,220 420,270 452,320 470,390 440,410 400,436! 344,408!", BLANC, 'opacity=".8"');
  // Petites flammes du toit.
  const langue = (x, y, e, ex = e) => place(flamme("-26,10! -30,-16 -10,-44! -6,-28! 6,-62! 22,-34 30,-8 24,10!", FEU, { w: 6 / e, decal: 8, dedans: aplat("-14,10! -16,-10 -4,-22! 6,-32! 14,-8 12,10!", COEUR) }), { x, y, ex, ey: e });
  let petites = langue(180, 424, 0.8) + langue(560, 404, 0.9, -0.9) + langue(268, 514, 0.6) + langue(596, 512, 0.7) + langue(56, 520, 0.6, -0.6);

  // Bras droit de l'image : le poing sur la hanche, façon propriétaire.
  corps += flamme("500,300 560,320! 556,290! 596,330 600,400 560,440 512,440 498,420 540,410 556,376 536,346 498,346", FEU, { w: 7, decal: 12, dedans: aplat("506,316 560,340 578,380 556,420 520,430 512,424 548,412 566,376 540,340 506,336", COEUR) });

  // Figure : des yeux chauffés à blanc, une bouche immense.
  let tete = oeilBete(284, 230, 27, { k: 1.1, peau: { base: FEU.ombre, ombre: "#9a1f3a" }, ouvert: 0.76, penche: 0.42, iris: ["#ff7a2e", "#a8243c", "#ffd23f"], blanc: "#fffef0", vers: [-0.34, 0.14], w: 5.4 }) + oeilBete(374, 226, 36, { k: 1.1, peau: { base: FEU.ombre, ombre: "#9a1f3a" }, ouvert: 0.76, penche: -0.42, iris: ["#ff7a2e", "#a8243c", "#ffd23f"], blanc: "#fffef0", vers: [-0.34, 0.14], w: 5.6 });
  tete += forme("244,196! 272,176! 312,200! 306,216! 272,196 248,210!", FEU.ombre, { w: 5 }) + forme("336,200! 380,162! 430,164! 432,180! 386,184 344,214!", FEU.ombre, { w: 5 });
  tete += S.boucheOuverte("240,296! 290,312 360,306 436,266! 426,340 372,384 304,382 258,346!", { fond: "#6b1430" }) + S.dedans("240,296! 290,312 360,306 436,266! 426,340 372,384 304,382 258,346!", aplat("250,400! 270,350! 290,370! 312,336! 334,366! 356,332! 380,360! 410,330! 440,400!", FEU.base) + aplat("270,400! 290,378! 312,356! 336,380! 358,354! 390,390! 400,410!", COEUR));
  tete += aplat("246,300! 262,324! 276,309! 294,336! 312,312! 334,334! 352,308! 372,322! 390,294! 408,304! 424,274! 360,304! 290,310!", "#fffef0", `stroke="${ENCRE}" stroke-width="24" stroke-linejoin="round"`) + trait("428,254 446,262 448,280", [1, 6, 1]) + trait("242,300 258,346 304,382 372,384 426,340 436,268", [2, 6, 8, 8, 6, 2], ENCRE);

  // Bras gauche : il s'accoude à la cheminée.
  let bras = flamme("250,350 196,330! 206,356! 150,330 126,282! 118,300 94,282! 96,304 66,292! 74,316 48,318! 66,340 62,356! 90,358 120,360 170,410 236,420", FEU, { w: 7.5, decal: 14, dedans: aplat("246,366 190,360 146,340 118,312 92,312 78,326 96,344 126,346 176,392 240,404", COEUR) });
  const braises = [[80, 180, 9], [132, 110, 7], [180, 170, 6], [220, 60, 8], [590, 210, 8], [612, 150, 6], [560, 250, 6], [40, 250, 6]].map(([x, y, r]) => cercle(x, y, r, COEUR, `stroke="${ENCRE}" stroke-width="3.6"`)).join("") + S.etincelle(110, 220, 14, "#ffe27a", { w: 3.4, mince: 0.24 }) + S.etincelle(590, 270, 12, "#ffe27a", { w: 3.4, mince: 0.24 });
  return [calque("aura", aura), calque("cape", fond), calque("corps", corps + atelier() + petites), calque("tete", tete), calque("tenue", cheminee() + bras), calque("eclat", braises)];
}
