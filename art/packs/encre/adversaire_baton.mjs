// Le bâton affamé : celui de Faustine. Il a pris racine sur la place et avale toutes les flammes du bourg.
import * as S from "./style.mjs";
import { calque, membre, oeilBete } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, aplat, place, cercle, radial } = S;

const B = { base: "#c48446", ombre: "#7a3f34", clair: "#f2bf78" };
const NOIR = "#3b1a34";
const FEU = { base: "#ff9d2e", ombre: "#e2502c", clair: "#ffe36b" };
const o = { w: 7, ombre: B.ombre, decal: 18, lumiere: B.clair, lisere: 6 };
const feuille = (x, y, r, e = 1) => place(forme("0,0! 10,-22 34,-34 62,-26! 52,-2 28,12", M.feuille.base, { w: 5, ombre: M.feuille.ombre, decal: 7, lumiere: M.feuille.clair, lisere: 4, dedans: trait("0,0 28,-10 58,-24", [3, 3, 0.4], M.feuille.ombre) }), { x, y, r, e });

/** Main de brindilles : trois doigts autour d'une paume. */
const brindilles = (x, y, r) => place([["2,0 -10,-26 -30,-36", 0], ["4,-4 4,-34 -10,-54", 0], ["8,-2 24,-24 24,-48", 0]].map(([d]) => forme(S.ruban(d, [18, 14, 5], 10), B.base, { w: 5, ombre: B.ombre, decal: 4 })).join("") + forme("-10,-6 6,-16 20,-4 18,14 0,18 -10,8", B.base, { w: 5, ombre: B.ombre, decal: 6 }), { x, y, r });

/** Lanterne de rue ouverte ; allumee = false : une mèche qui fume. */
function lanterne() {
  return (
    trait("0,-86 0,-66", [6, 6]) + forme("-34,-46! 0,-72! 34,-46!", M.cuivre.base, { w: 5.5, ombre: M.cuivre.ombre, decal: 8, lumiere: M.cuivre.vif, lisere: 3 }) + forme("-28,-46! 28,-46! 22,26! -22,26!", "#fff3c0", { w: 5.5, dedans: aplat("-28,-46! -4,-46! -2,26! -22,26!", "#ffd36a") }) + trait("0,-46 0,26", [4, 4]) + forme("-30,24! 30,24! 26,40! -26,40!", M.cuivre.base, { w: 5.5, ombre: M.cuivre.ombre, decal: 6 }) +
    forme("28,-46! 60,-40! 56,30! 24,26!", "#e6f7ff", { w: 5, dedans: trait("40,-36 38,0 36,22", [0, 6, 0], "#fff") })
  );
}
/** Bougie soufflée : un filet de fumée. */
const bougie = (x, y, h) => forme([[x - 9, y, 1], [x - 8, y - h, 1], [x + 9, y - h + 3, 1], [x + 9, y, 1]], "#fff6e0", { w: 4.5, ombre: "#d8b4a4", decal: 6 }) + trait([[x, y - h], [x + 1, y - h - 9]], [3, 3]) + trait([[x + 1, y - h - 14], [x + 9, y - h - 28], [x - 3, y - h - 40], [x + 6, y - h - 56]], [1, 5, 4, 0.4], "#cfc6e4");

export function baton() {
  S.dessin();
  const h = radial(280, 256, 254, [[0, "#fff0a8", 0.8], [0.5, "#ffb03a", 0.3], [1, "#ff8a3a", 0]]);
  const aura = `<defs>${h.def}</defs><circle cx="280" cy="256" r="254" fill="${h.url}"/>`;

  // Racines : elles marchent dans les pavés.
  let bas = [[-170, 0], [120, 6], [210, -2], [-60, 8]].map(([x, y]) => forme([[x + 300, y + 586, 1], [x + 330, y + 574], [x + 362, y + 584, 1], [x + 356, y + 602, 1], [x + 304, y + 602, 1]], M.pierre.base, { w: 5, ombre: M.pierre.ombre, decal: 6, lumiere: M.pierre.clair, lisere: 3 })).join("");
  const racine = (l, w) => [S.ruban(l, w, 14), B.base, { ombre: B.ombre, decal: 12, lumiere: B.clair, lisere: 4 }];
  bas += S.soudees([racine("326,460 300,520 210,556 128,600", [56, 60, 36, 4]), racine("360,460 384,524 460,558 544,598", [56, 60, 36, 4]), racine("336,480 328,548 292,602", [60, 48, 8]), racine("356,480 372,552 402,602", [60, 44, 8])], { w: 6.5 });
  bas += bougie(86, 602, 40) + bougie(112, 602, 26) + bougie(570, 602, 34);

  // Le bois : un tronc noueux qui s'enroule en crosse tout en haut.
  let tronc = forme(S.ruban("330,160 394,128 432,86 414,42 370,38 356,68 380,80", [70, 58, 44, 34, 28, 24, 6], 14), B.base, { ...o, decal: 12 }) + feuille(438, 90, 24) + feuille(414, 126, 62, 0.8);
  tronc += place(forme("-13,0! -16,14 0,30 16,14 13,0! 0,-6", "#e0a552", { w: 4.5, ombre: "#96522f", decal: 6 }) + forme("-17,2! -8,-12 8,-12 17,2! 0,8", M.feuille.base, { w: 4.5, ombre: M.feuille.ombre, decal: 4 }), { x: 380, y: 94, r: -10 });
  tronc += forme("286,340 300,400 292,450 306,500! 378,500! 388,450 376,400 392,340", B.base, { ...o, dedans: traits(5, "320,360 330,410 318,470 326,520", "354,360 360,420 350,480") + trait("344,440 334,452 344,466 356,452 346,442", [2, 5, 5, 5, 2]) }) + S.sangle("290,476 340,488 392,470", 16, { m: { base: "#f08fd0", ombre: "#b4469c", clair: "#ffd0ee" }, w: 4.5, rivets: false });
  tronc += forme("388,470! 420,452 440,470! 424,484! 440,510! 408,504 386,484!", "#f08fd0", { w: 5, ombre: "#b4469c", decal: 6, lumiere: "#ffd0ee", lisere: 3 });
  // Bras droit de l'image : la main sur le ventre plein.
  // Bras gauche : il part du tronc et passe sous le menton.
  tronc += membre("316,384 224,408 132,386 90,330 84,286", [40, 32, 26, 22, 18], B, { ...o, w: 6, decal: 8, lisere: 3 }) + feuille(176, 402, 122, 0.62);
  tronc += membre("400,320 470,350 462,418 402,424", [40, 28, 22, 18], B, { ...o, w: 6, decal: 8, lisere: 3 }) + brindilles(396, 426, -78) + feuille(470, 344, -10, 0.6);

  // Tête : un gros nœud du bois, les joues pleines de braise.
  let tete = forme("246,130! 262,96 252,70! 286,82 300,118!", B.base, { ...o, w: 6, decal: 8, lisere: 3 }) + forme("320,96 262,108 214,146 188,204 186,268 212,326 268,362 340,370 408,346 446,292 450,222 424,156 378,112", B.base, {
    ...o, w: 8, decal: 26,
    dedans: aplat("350,300 400,236 446,240 450,320 380,366 330,372", FEU.base, 'opacity=".55"') + S.traitsC(B.ombre, 5, "250,120 290,136 340,128", "400,150 420,190 424,240", "384,140 402,176", "230,330 280,350 330,352") + trait("398,250 420,262 428,290 408,312 384,300 386,276 402,272", [1, 5, 6, 6, 6, 5, 1], FEU.ombre) + aplat("384,330! 396,300! 404,318! 418,296! 414,330! 400,344!", FEU.clair),
  });
  // Gueule grande ouverte : on voit le feu au fond.
  const gueule = "176,236! 210,226 262,232 330,262 356,286! 350,322 306,346 246,344 200,316 178,276";
  tete += S.boucheOuverte(gueule, { fond: NOIR }) + S.dedans(gueule, aplat("160,240 220,250 290,276 340,296 330,330 270,350 200,330 160,290", FEU.ombre) + aplat("160,250 220,262 280,284 320,304 300,328 250,336 200,312 160,280", FEU.base) + aplat("160,258 216,272 264,292 296,308 270,320 220,304 160,274", FEU.clair));
  const echarde = (d) => forme(d, "#ffe9c0", { w: 4.5, ombre: "#d79a72", decal: 5 });
  tete += echarde("204,224! 220,254! 236,226!") + echarde("256,228! 268,262! 290,240!") + echarde("306,250! 312,282! 334,264!") + echarde("214,328! 230,302! 242,344!") + echarde("270,350! 282,320! 300,350!");
  tete += oeilBete(250, 178, 23, { peau: B, ouvert: 0.8, penche: 0.3, iris: ["#ff8fd6", "#a8328c", "#ffe0f4"], vers: [-0.36, 0.16], w: 5 }) + oeilBete(332, 180, 32, { peau: B, ouvert: 0.8, penche: -0.3, iris: ["#ff8fd6", "#a8328c", "#ffe0f4"], vers: [-0.36, 0.16], w: 5.4 }) + trait("214,152 244,140 272,156", [4, 14, 5]) + trait("300,148 338,130 376,150", [5, 15, 4]);

  // Bras gauche : il tient une lanterne volée, et la flamme file vers la gueule.
  const vol = place(lanterne(), { x: 70, y: 344, r: -6, e: 1.08 }) + brindilles(72, 262, 6);
  let flamme = forme("72,362! 58,338 74,312 100,296 116,256 136,218 166,200! 160,222 186,220 218,240 242,262! 208,270 184,264 190,282! 160,276 140,298 128,326 104,350", FEU.base, { w: 6, ombre: FEU.ombre, decal: 9, dedans: aplat("80,350! 74,332 96,310 118,276 146,244 180,238 224,258 176,254 146,276 124,310 102,336", FEU.clair) });
  flamme += [[60, 214, 13], [120, 168, 10], [22, 262, 8], [172, 320, 9]].map(([x, y, r]) => S.etincelle(x, y, r, "#ffd23a", { w: 3.4, mince: 0.24 })).join("");
  // Petit rot de fumée, tout en haut.
  flamme += S.nuage(500, 180, 74, 44, { graine: 3, w: 5, c: { base: "#f0e8fa", ombre: "#b9a8d4", clair: "#fff" } }) + S.nuage(546, 132, 46, 30, { graine: 5, w: 4.5, c: { base: "#f0e8fa", ombre: "#b9a8d4", clair: "#fff" } }) + cercle(462, 222, 7, "#f0e8fa", `stroke="${ENCRE}" stroke-width="4"`);
  return [calque("aura", aura), calque("corps", bas + tronc), calque("tete", tete), calque("arme", vol), calque("eclat", flamme)];
}
