// Les ogres : l'un a déraciné un arbre sans voir qu'il était habité, l'autre a déjà noué sa serviette.
import * as S from "./style.mjs";
import { calque, croc, membre, oeilBete, orteil, poigne } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, plis, rivet, ellipse } = S;

const BRIQUE = { base: "#e08a62", ombre: "#9c4450", clair: "#ffc79a" };
const OLIVE = { base: "#b9bf62", ombre: "#66793f", clair: "#eaf09a" };
const LINGE = { base: "#fff3dc", ombre: "#d2a99c", clair: "#ffffff" };
const FER = M.acier;
const FOURRURE = { base: "#8a5a44", ombre: "#4c2b40", clair: "#bb8460" };
const pieds = (x, y, l, p, n = 3) => Array.from({ length: n }, (_, i) => orteil(x + (n - 1 - i) * l * 0.86, y, l, l * 0.8, p, { w: 5.5 })).join("");

/** Le grand, derrière : une marmite pour casque, un arbre pour massue. */
function grand() {
  const p = BRIQUE;
  const o = { w: 7, ombre: p.ombre, decal: 22, lumiere: p.clair, lisere: 6 };
  // L'arbre, et son locataire.
  let arbre = forme("-17,150! 17,150! 14,0 20,-90 -22,-90 -14,0", M.bois.base, { w: 6.5, ombre: M.bois.ombre, decal: 10, lumiere: M.bois.clair, lisere: 4, dedans: traits(4, "-4,-70 -2,0 -5,110", "8,-40 6,30") }) + forme("-17,146! -40,176! -14,164! -4,194! 8,164! 36,182! 17,146!", M.bois.base, { w: 6, ombre: M.bois.ombre, decal: 6 });
  const f = (d) => forme(S.festons(d, 0.4), M.feuille.base, { w: 6.5, ombre: M.feuille.ombre, decal: 14, lumiere: M.feuille.clair, lisere: 6 });
  arbre += f("-78,-86! -88,-130! -58,-168! -14,-160! 6,-120! -10,-84!") + f("4,-84! -8,-130! 24,-166! 68,-150! 84,-112! 64,-78!");
  const nid = forme("-44,0! -30,24 0,32 30,24 44,0! 0,8", M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 7, dedans: traits(3.4, "-34,8 -10,20 20,18", "-20,24 10,14 34,8") }) + traits(4, "-40,4 -56,-4", "38,6 54,10");
  const oiseau = forme("-24,10 -26,-14 -8,-34 16,-28 26,-6 22,12", "#ffd05a", { w: 5, ombre: "#d9762c", decal: 8, lumiere: "#fff0a8", lisere: 3 }) + aplat("-24,-14! -44,-18! -40,-8! -24,-6!", "#f0702c", `stroke="${ENCRE}" stroke-width="36" paint-order="stroke" stroke-linejoin="round"`) + ellipse(-10, -16, 7.6, 8.4, "#fff") + ellipse(8, -16, 7.6, 8.4, "#fff") + ellipse(-11, -16, 3, 3.4, ENCRE) + ellipse(7, -16, 3, 3.4, ENCRE) + traits(3.6, "-4,-34 -8,-46", "2,-34 4,-48");
  arbre += place(oiseau + nid, { x: 2, y: -166, r: -6 });
  // Corps : une montagne en pagne de fourrure.
  let s = forme("300,470 286,560 296,600! 408,600! 406,560 400,480", p.base, o) + forme("450,470 456,560 446,600! 566,600! 572,550 560,460", p.base, o) + pieds(286, 576, 36, p) + pieds(438, 576, 38, p);
  s += forme("286,240 240,320 244,420 290,500 380,530 480,526 560,480 594,400 580,300 530,236 420,200", p.base, { ...o, w: 7.5, decal: 30, dedans: aplat("250,380 320,330 420,336 480,390 470,480 400,530 290,520", "#f7c094") + aplat("250,420 300,480 390,500 470,470 490,400 510,500 420,550 280,530", "#e3a079") + trait("372,430 380,442 392,432", [1, 6, 1]) + plis(7, "300,330 350,350 400,344", "470,340 510,330 530,300") + S.hachures(540, 380, { n: 5, long: 26, ecart: 9, angle: 100, w: 3.6 }) });
  s += forme("270,468! 380,512 480,508 584,446! 588,500! 566,496! 556,540! 530,516! 510,560! 484,528! 456,566! 432,532! 400,566! 380,532! 350,560! 334,526! 300,544! 290,508! 266,510!", FOURRURE.base, { w: 6.5, ombre: FOURRURE.ombre, decal: 14, lumiere: FOURRURE.clair, lisere: 5 }) + S.sangle("272,470 380,514 480,510 584,448", 20, { m: M.cuir, w: 5 }) + place(S.montre(0, 0, 30, { heure: [12, 0] }), { x: 440, y: 560, r: -8 });
  // Bras à l'arbre.
  s += membre("540,268 604,344 584,424 530,420", [104, 88, 66, 52], p, { w: 7, decal: 18, lisere: 5, dedans: S.hachures(596, 360, { n: 4, long: 24, ecart: 9, angle: 80, w: 3.6 }) }) + place(arbre, { x: 532, y: 300, r: 17 }) + poigne(p, { x: 514, y: 398, r: 17, ex: 1.2, e: 1.1, w: 5 });
  // Tête : mâchoire en avant, petits yeux rapprochés.
  let t = forme("66,-30! 98,-74 136,-86! 130,-46 100,-6 70,10!", p.base, { ...o, w: 6.5, decal: 10, dedans: aplat("82,-28 104,-58 122,-66 114,-42 88,-14", "#c4565c") });
  t += forme("84,-20 80,-70 30,-92 -40,-88 -78,-56 -86,-14 -112,24 -108,66 -70,92 0,100 60,82 88,40", p.base, { ...o, w: 7.5, decal: 20, dedans: aplat("-120,30 -70,40 0,36 60,20 90,40 60,110 -110,110", "#f0a87c") + aplat("-120,64 -70,82 0,86 80,56 80,110 -110,110", p.ombre) + S.hachures(56, 0, { n: 4, long: 20, ecart: 8, angle: 110, w: 3.4 }) });
  t += aplat("-100,22! -40,34 20,28 66,2! 56,32 10,54 -50,58 -92,48!", "#4a1f3c", `stroke="${ENCRE}" stroke-width="60" paint-order="stroke" stroke-linejoin="round"`) + croc("-86,54! -84,8! -58,54!", { w: 4.5 }) + croc("6,56! 20,2! 40,48!", { w: 4.5 }) + croc("-40,56! -32,36! -20,57!") + croc("-14,57! -4,38! 6,56!");
  t += oeilBete(-46, -30, 15, { peau: p, ouvert: 0.66, penche: 0.36, iris: ["#8fd36a", "#3f7a3c", "#e4ffb0"], w: 4.4 }) + oeilBete(6, -30, 18, { peau: p, ouvert: 0.66, penche: -0.36, iris: ["#8fd36a", "#3f7a3c", "#e4ffb0"], w: 4.6 }) + forme("-30,-34 -58,-10 -60,12 -36,20 -8,16 0,0 -10,-20", p.base, { ...o, w: 6, decal: 9, lisere: 4 }) + ellipse(-46, 10, 6, 4, ENCRE, 10) + ellipse(-20, 9, 6, 4, ENCRE, -10);
  t += forme("-78,-52! -50,-68 -20,-60! -24,-46 -50,-50 -74,-38!", FOURRURE.ombre, { w: 0 }) + forme("-8,-58! 20,-70 54,-58! 50,-46 20,-52 -6,-44!", FOURRURE.ombre, { w: 0 });
  // Marmite.
  t += forme("-92,-66! -80,-128 -20,-154 50,-150 92,-112 96,-62! 0,-84", FER.base, { w: 7, ombre: FER.ombre, decal: 20, lumiere: FER.vif, lisere: 6, dedans: aplat("-60,-104 -36,-128 -10,-134 -30,-112 -46,-88", "#e6f0ff") }) + forme("-104,-74! 0,-98 108,-70! 104,-48! 0,-76 -102,-52!", FER.base, { w: 6, ombre: FER.ombre, decal: 7, lumiere: FER.vif, lisere: 4 }) + trait("-76,-122 -10,-196 78,-122", [8, 8, 8]) + trait("-76,-122 -10,-196 78,-122", [3, 3, 3], FER.clair) + rivet(-76, -112, 6) + rivet(78, -112, 6);
  return { fond: s, tete: place(t, { x: 370, y: 226, r: -3 }) };
}

/** Le petit, devant : une serviette, une fourche, une idée en tête. */
function gourmand() {
  const p = OLIVE;
  const o = { w: 7, ombre: p.ombre, decal: 18, lumiere: p.clair, lisere: 6 };
  const fourche = forme("-7,-150! 7,-150! 8,210! -8,210!", M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 6 }) + trait("-34,-226 -32,-176 0,-154 32,-176 34,-226", [16, 18, 18, 18, 16]) + trait("0,-232 0,-190 0,-154", [16, 18, 18]) + trait("-34,-222 -32,-176 0,-156 32,-176 34,-222", [5, 8, 8, 8, 5], FER.base) + trait("0,-228 0,-190 0,-154", [5, 8, 8], FER.base);
  let s = place(fourche, { x: 50, y: 392, r: -3 });
  s += forme("104,520 96,570 102,600! 190,600! 188,540", p.base, o) + forme("210,540 212,600! 300,600! 304,560 296,510", p.base, o) + pieds(94, 580, 29, p) + pieds(206, 580, 30, p);
  s += forme("120,380 80,440 88,520 140,562 210,570 280,552 318,500 312,430 270,376 200,356", p.base, { ...o, w: 7.5, decal: 24, dedans: S.hachures(286, 470, { n: 5, long: 24, ecart: 9, angle: 100, w: 3.6 }) });
  s += forme("88,506! 200,540 314,498! 318,536! 296,532! 282,566! 260,546! 240,576! 216,552! 190,580! 170,552! 146,574! 130,546! 104,556!", M.cuir.base, { w: 6.5, ombre: M.cuir.ombre, decal: 12, lumiere: M.cuir.clair, lisere: 4 });
  // Serviette à carreaux nouée sous le menton.
  s += forme("120,394! 200,420 268,384! 262,440 246,490! 190,514 136,486! 128,440", LINGE.base, { w: 6, ombre: LINGE.ombre, decal: 12, dedans: traitsC("#e2574c", 7, "150,390 158,440 162,520", "194,400 196,450 192,530", "238,390 230,440 222,520", "110,430 190,452 280,424", "120,470 190,488 260,466") });
  s += membre("286,408 340,440 326,500 272,500", [74, 60, 46, 38], p, { w: 6.5, decal: 14, lisere: 4 }) + forme("276,482 250,484 232,500 238,522 262,530 284,518", p.base, { ...o, w: 6, decal: 8, lisere: 3, dedans: traits(3.8, "240,510 254,504 264,510", "250,524 262,516 272,520") });
  s += membre("124,410 72,424 52,400", [70, 54, 40], p, { w: 6.5, decal: 14, lisere: 4 }) + poigne(p, { x: 48, y: 384, r: -3, ex: 0.92, e: 0.92 });
  let t = forme("60,-14! 96,-44 132,-44! 120,-10 88,18 62,24!", p.base, { ...o, w: 6, decal: 9, lisere: 4, dedans: aplat("76,-10 98,-28 116,-32 106,-10 82,8", "#d98a72") }) + S.rouage(104, 6, 14, { dents: 8, w: 4 });
  t += forme("78,-10 70,-52 26,-76 -30,-72 -64,-42 -78,0 -104,30 -98,66 -60,86 4,90 58,72 80,34", p.base, { ...o, w: 7, decal: 16, dedans: aplat("-110,40 -60,52 0,50 50,34 84,40 60,100 -100,100", "#cdd67e") + aplat("-110,60 -60,76 0,78 70,54 70,100 -100,100", p.ombre) + [[50, -24, 6], [60, -8, 4], [46, -6, 4]].map(([x, y, r]) => ellipse(x, y, r, r * 0.8, p.ombre)).join("") });
  // Sourire gourmand, langue au coin.
  t += S.boucheOuverte("-90,32! -40,44 14,38 58,10! 48,42 8,64 -44,66 -80,54!", { fond: "#4a1f3c", langue: "-60,66 -30,48 10,52 20,70 -20,80" }) + croc("-80,38! -66,66! -54,42!", { w: 4 }) + croc("-20,62! -8,30! 6,62!", { w: 4.5 }) + croc("22,40! 34,60! 44,28!", { w: 4 }) + trait("54,-2 64,8 62,22", [1, 5, 1]);
  t += aplat("-70,54 -50,54 -44,78 -56,90 -70,82", "#ff7f78", `stroke="${ENCRE}" stroke-width="44" paint-order="stroke" stroke-linejoin="round"`) + trait("-60,58 -57,74", 2.8, "#c94a5c");
  t += oeilBete(-38, -18, 17, { peau: p, ouvert: 0.8, iris: ["#ffb52e", "#c9531f", "#ffe38a"], vers: [-0.3, 0.2], w: 4.6 }) + oeilBete(14, -20, 23, { peau: p, ouvert: 0.86, iris: ["#ffb52e", "#c9531f", "#ffe38a"], vers: [-0.3, 0.2], w: 5 }) + forme("-18,-16 -46,8 -50,28 -28,36 0,32 8,16 -2,-6", p.base, { ...o, w: 6, decal: 9, lisere: 4 }) + ellipse(-37, 26, 6, 4, ENCRE, 10) + ellipse(-12, 25, 6, 4, ENCRE, -10);
  t += trait("-58,-44 -40,-52 -22,-44", [2, 9, 2]) + trait("0,-52 20,-62 42,-50", [2, 10, 2]) + forme("-10,-74! -20,-104! 0,-90! 8,-118! 18,-90! 40,-106! 32,-72! 10,-66", FOURRURE.ombre, { w: 5, ombre: ENCRE, decal: 5 });
  return s + place(t, { x: 186, y: 330, r: -4 });
}

export function ogres() {
  S.dessin();
  const g = grand();
  const cadre = (svg) => place(svg, { e: 0.94, cx: 250, cy: 602 });
  return [calque("corps", cadre(g.fond)), calque("tete", cadre(g.tete)), calque("accessoire", cadre(gourmand()))];
}
