// Le golem de sable : une dune qui s'est levée, un château de sable pour couronne et un sablier à la place du cœur.
import * as S from "./style.mjs";
import { calque, membre, orteil } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, ellipse, cercle, ovale } = S;

const SABLE = { base: "#f4c566", ombre: "#b8703f", clair: "#fff0b4" };
const COUCHE = "#e0a04c";
const PIERRE = { base: "#ead9bd", ombre: "#9c86a0", clair: "#fff8e6" };
const LUEUR = "#8ffcf0";
const o = { w: 7.5, ombre: SABLE.ombre, decal: 24, lumiere: SABLE.clair, lisere: 7 };
const grains = (...l) => l.map(([x, y, r]) => cercle(x, y, r, SABLE.ombre)).join("");

/** Filet de sable qui s'écoule : il s'effile, puis se défait en grains. */
const filet = (x, y, y2, l = 14) => trait([[x, y], [x + 2, (y + y2) / 2], [x, y2]], [l + 9, l * 0.7 + 8, 5]) + trait([[x, y], [x + 2, (y + y2) / 2], [x, y2 - 6]], [l, l * 0.7, 1], SABLE.base) + trait([[x + l * 0.2, y], [x + 3, (y + y2) / 2], [x + 1, y2 - 16]], [l * 0.3, l * 0.2, 0.3], SABLE.clair) + [[-5, 12, 4.5], [6, 24, 3.6], [-2, 38, 3]].map(([dx, dy, r]) => cercle(x + dx, y2 + dy, r, SABLE.base, `stroke="${ENCRE}" stroke-width="3"`)).join("");

/** Le cœur : un grand sablier de laiton dans une niche de pierre. */
function sablier() {
  const verre = "-30,-58! 30,-58! 30,-34 8,-4 8,4 30,34 30,58! -30,58! -30,34 -8,4 -8,-4 -30,-34";
  const plateau = (y) => forme([[-44, y - 8, 1], [44, y - 8, 1], [44, y + 8, 1], [-44, y + 8, 1]], M.laiton.base, { w: 5, ombre: M.laiton.ombre, decal: 6, lumiere: M.laiton.vif, lisere: 3 });
  return (
    aplat(ovale(0, 0, 78, 92), "#5b2c4a") + aplat(ovale(10, 8, 66, 80), "#8a3f4c") +
    trait([[-38, -56], [-36, 0], [-38, 56]], [9, 9, 9]) + trait([[38, -56], [36, 0], [38, 56]], [9, 9, 9]) + trait([[-38, -56], [-36, 0], [-38, 56]], [4, 4, 4], M.laiton.base) + trait([[38, -56], [36, 0], [38, 56]], [4, 4, 4], M.laiton.base) +
    forme(verre, "#d8fbff", { w: 5, dedans: aplat("-32,-26 0,-30 32,-26 8,-2 -8,-2", "#ff9d3c") + aplat("-32,60 -32,46 0,18 32,46 32,60", "#ff9d3c") + trait("0,-4 0,20 0,34", [4, 4, 3], "#ff9d3c") + traitsC("#fff", 6, "18,-50 20,-36 8,-14", "16,20 22,36 20,50") }) + plateau(-62) + plateau(62)
  );
}

function chateau() {
  const s = { w: 5.5, ombre: SABLE.ombre, decal: 9, lumiere: SABLE.clair, lisere: 4 };
  const tour = (x, y, l, h) => forme([[x - l / 2, y, 1], [x - l * 0.42, y - h, 1], [x - l * 0.6, y - h, 1], [x - l * 0.6, y - h - 16, 1], [x - l * 0.28, y - h - 16, 1], [x - l * 0.28, y - h - 8, 1], [x - l * 0.14, y - h - 8, 1], [x - l * 0.14, y - h - 16, 1], [x + l * 0.16, y - h - 16, 1], [x + l * 0.16, y - h - 8, 1], [x + l * 0.3, y - h - 8, 1], [x + l * 0.3, y - h - 16, 1], [x + l * 0.6, y - h - 16, 1], [x + l * 0.6, y - h, 1], [x + l * 0.42, y - h, 1], [x + l / 2, y, 1]], SABLE.base, s);
  const fanion = trait([[0, 0], [0, -30], [0, -56]], [6, 6, 5]) + forme("0,-56! -30,-50 -52,-56! -44,-42 -50,-30! -26,-28 0,-32!", "#e2473f", { w: 4.5, ombre: "#8f2045", decal: 5 });
  return place(fanion, { x: 306, y: 58 }) + tour(236, 124, 46, 34) + tour(376, 124, 46, 30) + tour(306, 122, 62, 56) + aplat("294,122! 294,100 306,90 318,100 318,122!", "#5b2c4a") + aplat("230,112! 230,100 242,100 242,112!", "#5b2c4a") + aplat("370,114! 370,102 382,102 382,114!", "#5b2c4a");
}

export function golem() {
  S.dessin();
  // Bras levé, au fond : la main se défait en sable.
  let leve = membre("196,300 118,316 78,262 82,190", [128, 116, 92, 76], SABLE, { ...o, dedans: aplat("40,250 90,262 150,250 150,276 90,290 40,276", COUCHE) + grains([110, 330, 5], [130, 344, 4], [98, 300, 4]) });
  leve += place(S.mainOuverte({ m: SABLE, griffe: 0.9, w: 4.6 }), { x: 70, y: 166, r: -42, ex: -1.5, ey: 1.42 }) + filet(20, 196, 330, 15) + filet(52, 216, 300, 10);

  // Le tas d'où il sort, les jambes.
  let corps = forme("40,602! 74,572 150,556 320,546 500,554 584,572 612,602!", SABLE.base, { ...o, decal: 10 });
  corps += forme("214,480 196,550 178,598! 334,598! 318,540 320,480", SABLE.base, { ...o, dedans: aplat("180,540 260,530 340,540 340,556 260,548 180,560", COUCHE) }) + forme("356,480 350,550 336,598! 496,598! 478,540 470,470", SABLE.base, { ...o, dedans: aplat("340,536 410,528 490,538 490,554 410,546 340,556", COUCHE) });
  corps += forme("212,186 150,232 130,310 152,410 196,480 270,520 380,522 452,490 506,420 528,320 512,238 452,190 330,170", SABLE.base, {
    ...o, w: 8, decal: 32,
    dedans: aplat("120,252 220,236 330,246 430,232 540,250 540,276 430,258 330,274 220,262 120,280", COUCHE) + aplat("130,430 220,452 330,462 440,446 530,420 530,440 440,472 330,488 220,478 130,452", COUCHE) + grains([176, 340, 6], [190, 362, 4], [168, 376, 5], [484, 330, 6], [470, 352, 4], [492, 372, 5], [250, 494, 4], [420, 492, 5]),
  });
  // Niche : claveaux de pierre autour du sablier.
  corps += place(sablier(), { x: 316, y: 368, e: 0.98 });
  const claveau = (a, k = 1) => place(forme("-18,-15! 18,-15! 15,13! -15,13!", PIERRE.base, { w: 5, ombre: PIERRE.ombre, decal: 7, lumiere: PIERRE.clair, lisere: 4 }), { x: 316 + Math.cos(a) * 86, y: 368 + Math.sin(a) * 100, r: (a * 180) / Math.PI + 90, e: k });
  corps += [3.5, 3.92, 4.33, 4.72, 5.1, 5.5, 5.92].map((a) => claveau(a)).join("") + claveau(2.5, 0.9) + claveau(0.62, 0.95);

  // Bras droit de l'image : poing au sol, une roue prise dans l'épaule, un cactus.
  let bras = S.rouage(570, 236, 56, { dents: 10, m: M.cuivre, w: 6, trou: 0.32, rot: 8 });
  bras += membre("482,270 566,316 588,420 568,540", [136, 128, 108, 96], SABLE, { ...o, w: 8, dedans: aplat("500,370 570,392 650,372 650,396 570,416 500,394", COUCHE) + grains([560, 330, 5], [580, 346, 4], [604, 446, 5], [590, 462, 4]) });
  bras += [[606, 510, 48, 84, -4], [566, 520, 50, 80, 0], [524, 518, 48, 78, 4]].map(([x, y, l, h, r]) => orteil(x, y, l, h, SABLE, { r, w: 7, ongle: COUCHE })).join("");
  const cactus = forme("-12,0! -14,-54 0,-68 14,-54 12,0!", M.feuille.base, { w: 5, ombre: M.feuille.ombre, decal: 8, lumiere: M.feuille.clair, lisere: 4 }) + forme("10,-22! 26,-24 24,-44 34,-50 42,-40 38,-14 12,-8!", M.feuille.base, { w: 5, ombre: M.feuille.ombre, decal: 6 }) + cercle(0, -68, 9, "#ff8fb0", `stroke="${ENCRE}" stroke-width="4"`) + traits(3, "-4,-44 -3,-36", "4,-26 5,-18", "-4,-14 -3,-8");
  bras += place(cactus, { x: 474, y: 212, r: 12 });

  // Tête : un bloc penché en avant, deux lueurs sous l'arcade.
  let tete = forme("206,118! 196,170 176,214 186,262 236,286 306,290 376,278 418,244 420,180 406,118! 306,104", SABLE.base, { ...o, w: 8, decal: 22, dedans: aplat("170,150 260,162 340,150 430,160 430,178 340,170 260,182 170,168", COUCHE) + grains([392, 214, 5], [404, 232, 4], [384, 238, 4]) });
  const orbite = (x, y, rx, ry, r) => aplat(ovale(x, y, rx, ry, r), "#4a2148") + aplat(ovale(x - 5, y + 3, rx * 0.62, ry * 0.62, r), "#2bb8c4") + aplat(ovale(x - 5, y + 3, rx * 0.44, ry * 0.44, r), LUEUR) + ellipse(x - 2, y - 1, rx * 0.14, ry * 0.18, "#fff");
  tete += orbite(236, 206, 27, 22, 8) + orbite(322, 204, 34, 25, -8);
  // Arcade en pierre : un sourcil d'un bloc, cassé au milieu.
  tete += forme("184,172! 262,180! 270,200! 250,206! 196,192!", PIERRE.base, { w: 6, ombre: PIERRE.ombre, decal: 8, lumiere: PIERRE.clair, lisere: 5 }) + forme("278,198! 286,178! 382,158! 388,182! 300,204!", PIERRE.base, { w: 6, ombre: PIERRE.ombre, decal: 8, lumiere: PIERRE.clair, lisere: 5 });
  // Sourire de guingois, dents de grès.
  tete += S.boucheOuverte("196,238! 250,250 320,248 392,220! 382,252 326,270 250,272 204,258!", { fond: "#4a2148" });
  const dent = (d) => forme(d, PIERRE.base, { w: 4.5, ombre: PIERRE.ombre, decal: 6 });
  tete += dent("214,242! 236,247! 236,262! 218,258!") + dent("262,250! 288,250! 288,262! 262,264!") + dent("330,246! 352,238! 354,252! 334,258!") + dent("240,272! 242,258! 262,260! 264,273!");
  tete += trait("404,206 398,222 386,232", [0, 5, 0]);
  const cadre = (svg) => place(svg, { e: 0.92, cx: 330, cy: 602 });
  return [calque("cape", cadre(leve)), calque("corps", cadre(corps)), calque("tenue", cadre(bras)), calque("tete", cadre(tete + chateau()))];
}
