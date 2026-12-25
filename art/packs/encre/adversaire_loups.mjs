// La meute : la cheffe avance tête basse, le vieux hurle, le jeune a volé une montre et trouve ça très drôle.
import * as S from "./style.mjs";
import { calque, dents, fourrure, membre, oeilBete } from "./monstres.mjs";
const { forme, trait, traits, aplat, place, ellipse } = S;

const ARDOISE = { base: "#7f95c4", ombre: "#465488", clair: "#c3d6f6" };
const NUIT = { base: "#57568c", ombre: "#332f62", clair: "#8f92d0" };
const LUNE = { base: "#c9cfe4", ombre: "#8186b2", clair: "#ffffff" };
const PALE = { base: "#eef3ff", ombre: "#aab6dc", clair: "#ffffff" };
const AMBRE = ["#ffc62e", "#d4661f", "#fff0a0"];

const patte = (x, y, l, p) => place(forme([[l * 0.42, -l * 0.5], [l * 0.46, 0, 1], [-l * 0.5, 0, 1], [-l * 0.6, -l * 0.22], [-l * 0.36, -l * 0.48]], p.base, { w: 5.5, ombre: p.ombre, decal: 7 }) + traits(3.6, [[-l * 0.24, -2], [-l * 0.28, -l * 0.18]], [[l * 0.02, -2], [-l * 0.02, -l * 0.2]]), { x, y });

/** Cheffe, profil trois quarts. Repère : milieu du crâne. */
function teteCheffe() {
  const p = ARDOISE;
  let s = forme("26,-44! 28,-96 44,-132! 72,-100 74,-52 66,-30!", p.base, { w: 6.5, ombre: p.ombre, decal: 9, lumiere: p.clair, lisere: 5, dedans: aplat("40,-52 42,-92 48,-108 62,-84 62,-50", "#b56a86") }) + forme("-34,-50! -46,-92 -38,-124! -8,-98 2,-58!", p.base, { w: 6.5, ombre: p.ombre, decal: 9, lumiere: p.clair, lisere: 5, dedans: aplat("-26,-58 -34,-88 -30,-104 -14,-86 -8,-60", "#b56a86") });
  s += forme("0,-64 -40,-52 -66,-26 -104,-10 -136,-2 -146,12 -134,28 -106,34 -92,52 -58,66 -36,64! -44,84! -14,72! -10,98! 14,74! 28,94! 42,62! 66,70! 64,38! 92,34! 74,8! 96,-10! 70,-22! 60,-50 34,-62", p.base, {
    w: 7, ombre: p.ombre, decal: 16, lumiere: p.clair, lisere: 6,
    dedans: aplat("-150,6 -104,2 -60,6 -34,-2 -6,14 24,14 60,30 96,30 60,110 -60,110 -150,60", PALE.base) + aplat("-150,34 -100,40 -50,42 -20,36 20,52 60,60 40,110 -60,110 -120,70", PALE.ombre) + aplat("-6,-70 -24,-40 -52,-22 -110,-6 -60,-14 -30,-26 -10,-10 8,-34 40,-20 34,-50", p.ombre),
  });
  s += S.boucheOuverte("-126,30! -92,32 -50,26 -12,6! -18,34 -46,54 -88,54!", { fond: "#5b1e3e", langue: "-86,52 -60,38 -28,40 -36,60 -70,64" }) + dents("-120,31 -92,32 -52,27 -20,12", 7, 13);
  s += forme("-148,8 -140,-8 -120,-10 -112,2 -124,14 -140,16", "#33264f", { w: 4 }) + ellipse(-128, -3, 7, 3.4, "#b9a4e0", -14) + traits(3, "-92,12 -84,14", "-84,20 -76,21") + trait("-16,-2 -6,6 -12,18", [1, 5, 1]);
  s += oeilBete(-60, -16, 14, { peau: { base: p.ombre, ombre: "#2f3666" }, ouvert: 0.64, penche: 0.5, iris: AMBRE, vers: [-0.3, 0.2], w: 4 }) + oeilBete(-18, -14, 20, { peau: { base: p.ombre, ombre: "#2f3666" }, ouvert: 0.66, penche: -0.5, iris: AMBRE, vers: [-0.3, 0.2], w: 4.4 });
  return s + traits(3, "64,-104 54,-96", "66,-90 58,-84");
}

function cheffe() {
  const p = ARDOISE;
  const loin = { base: p.ombre, ombre: "#2f3666", clair: p.base };
  let s = membre("566,330 606,330 620,400 590,470", [44, 60, 58, 4], p, { decal: 14, dedans: aplat("660,420 580,420 570,490 640,490", PALE.base) });
  s += membre("262,430 246,510 232,584", [64, 42, 34], loin) + patte(230, 602, 56, loin) + membre("470,420 498,482 468,530 470,586", [84, 52, 34, 32], loin) + patte(468, 602, 56, loin);
  s += forme("196,300 226,256 268,246! 286,214! 312,238! 334,206! 358,234! 386,210! 408,240! 440,226! 456,252 530,262 582,306 592,370 566,424 500,430 420,424 350,452 270,462 216,430 190,370", p.base, { w: 7.5, ombre: p.ombre, decal: 28, lumiere: p.clair, lisere: 7, dedans: aplat("180,380 260,400 340,404 420,390 480,404 420,440 340,470 200,470", PALE.ombre) + S.hachures(470, 300, { n: 5, long: 26, ecart: 11, angle: 60, w: 4 }) + S.hachures(400, 330, { n: 4, long: 22, ecart: 11, angle: 60, w: 4 }) });
  s += membre("316,392 306,500 296,584", [92, 50, 38], p, { decal: 14 }) + patte(292, 602, 62, p) + membre("534,372 566,452 532,522 540,584", [128, 78, 42, 36], p, { decal: 18, dedans: S.hachures(560, 420, { n: 4, long: 24, ecart: 10, angle: 80, w: 4 }) }) + patte(536, 602, 62, p);
  // Collerette de poil.
  s += fourrure("236,214! 214,262! 188,276! 206,316! 176,340! 212,364! 194,404! 236,406! 238,448! 272,418! 296,452! 312,402! 350,412! 344,364! 384,350! 350,316! 376,284! 330,272! 330,232 280,206", PALE, { decal: 16, w: 7 });
  s += S.rouage(262, 392, 21, { dents: 8, w: 5 });
  return s + place(teteCheffe(), { x: 226, y: 262, r: -4, e: 1.12 });
}

/** Le vieux, derrière : le museau au ciel. */
function hurleur() {
  const p = NUIT;
  let s = fourrure("440,120 404,176! 420,196! 396,226! 420,240! 404,300! 600,320! 596,250! 616,232! 588,210! 600,176! 566,170! 560,130 500,104", p, { decal: 20, w: 7, dedans: aplat("400,170 450,180 480,230 470,320 390,320", LUNE.base) });
  s += forme("540,100! 582,92 616,104! 600,136 566,148 540,140!", p.base, { w: 6.5, ombre: p.ombre, decal: 8, lumiere: p.clair, lisere: 5, dedans: aplat("556,108 584,104 598,110 580,128 556,132", "#b56a86") });
  // Mâchoire du bas, gueule, puis le museau dressé.
  s += forme("474,150 440,122 408,94 388,78 372,80 370,94 386,116 412,144 444,172 486,186", LUNE.base, { w: 6.5, ombre: LUNE.ombre, decal: 9 }) + S.boucheOuverte("392,82! 424,50! 470,96 492,140! 462,142 424,114!", { fond: "#5b1e3e", langue: "404,94 424,86 450,108 466,138 440,130" });
  s += dents("390,82 412,100 440,124", 4, -11, { sens: 1 });
  s += forme("556,172 568,130 554,92 520,68 488,54 462,30 440,12 424,14 418,28 432,50 452,76 470,104 484,134 498,168 528,186", p.base, { w: 7, ombre: p.ombre, decal: 14, lumiere: p.clair, lisere: 6, dedans: aplat("410,20 436,52 462,92 480,134 492,176 516,190 508,140 484,96 456,56 436,30", LUNE.base) });
  s += dents("432,52 452,78 470,106", 4, 11, { sens: -1 }) + forme("416,24 416,10 430,2 446,8 446,22 432,30", "#33264f", { w: 4 }) + ellipse(436, 11, 6, 3, "#b9a4e0", 30) + trait("496,96 514,94 528,106", [2, 9, 2]) + trait("486,78 504,76 518,84", [1, 6, 1], LUNE.clair) + S.hachures(530, 230, { n: 5, long: 26, ecart: 11, angle: 70, w: 4 });
  return s;
}

/** Le jeune : le derrière en l'air, la chaîne entre les dents. */
function jeune() {
  const p = LUNE;
  let s = membre("300,470 346,436 340,384 372,362", [24, 40, 36, 3], p, { w: 5.5, decal: 8 });
  s += membre("286,480 316,540 296,588", [70, 42, 28], { ...p, base: p.ombre, ombre: "#5f659a" }, { clair: false }) + patte(294, 602, 48, { base: p.ombre, ombre: "#5f659a" });
  s += forme("130,500 176,470 240,440 296,446 320,484 306,530 250,554 180,570 130,560", p.base, { w: 6.5, ombre: p.ombre, decal: 16, lumiere: p.clair, lisere: 5, dedans: S.hachures(256, 476, { n: 4, long: 20, ecart: 9, angle: 60, w: 3.4 }) });
  s += membre("266,500 262,552 250,588", [62, 36, 28], p, { w: 5.5, decal: 9 }) + patte(246, 602, 50, p) + membre("158,552 120,580 74,588", [42, 32, 28], p, { w: 5.5, decal: 7 }) + patte(62, 602, 50, p);
  let t = forme("24,-34! 58,-66 88,-68! 86,-36 58,-8!", p.base, { w: 5.5, ombre: p.ombre, decal: 7, lumiere: p.clair, lisere: 4, dedans: aplat("38,-34 60,-52 76,-56 70,-36 54,-18", "#e39ab0") }) + forme("-28,-38! -40,-74 -30,-100! -6,-78 0,-42!", p.base, { w: 5.5, ombre: p.ombre, decal: 7, lumiere: p.clair, lisere: 4, dedans: aplat("-20,-46 -28,-72 -24,-84 -10,-68 -8,-46", "#e39ab0") });
  t += forme("10,-48 -26,-46 -52,-24 -80,-4 -98,4 -102,16 -90,28 -72,32 -58,46 -24,54! -24,68! 0,54! 14,66! 26,46! 46,48! 46,24! 62,14! 48,-4 40,-32", p.base, { w: 6, ombre: p.ombre, decal: 11, lumiere: p.clair, lisere: 5, dedans: aplat("-106,10 -70,8 -40,10 -20,26 10,34 40,40 0,80 -80,60", PALE.base) + aplat("6,-54 -10,-34 -26,-22 2,-26 26,-20 24,-46", p.ombre) });
  t += trait("-90,28 -62,30 -30,24 -10,8", [2, 6, 6, 1.5]) + forme("-104,10 -96,-4 -80,-4 -74,6 -84,16 -98,18", "#33264f", { w: 4 }) + ellipse(-86, 1, 6, 3, "#b9a4e0", -14);
  t += oeilBete(-42, -8, 13, { peau: { base: p.ombre, ombre: "#5f659a" }, ouvert: 0.94, iris: ["#7fd8ff", "#2b6fc4", "#e2fbff"], vers: [-0.1, 0.1], taille: 0.7, w: 4 }) + oeilBete(-4, -8, 18, { peau: { base: p.ombre, ombre: "#5f659a" }, ouvert: 0.94, iris: ["#7fd8ff", "#2b6fc4", "#e2fbff"], vers: [-0.1, 0.1], taille: 0.7, w: 4.2 }) + trait("-54,-28 -42,-34 -32,-30", [1, 5, 2]) + trait("-16,-34 0,-40 14,-32", [2, 5.4, 1]) + ellipse(16, 18, 9, 5, "#f3a3b4");
  s += place(t, { x: 150, y: 480, r: -4, e: 1.04 });
  s += trait("86,512 70,530 72,546", [5, 5, 5]) + trait("86,512 70,530 72,546", [2, 2, 2], S.M.laiton.clair) + place(S.montre(0, 0, 25, { heure: [2, 48] }), { x: 78, y: 572, r: -8 });
  return s;
}

export function loups() {
  S.dessin();
  const cadre = (svg) => place(svg, { e: 0.95, cx: 300, cy: 602, x: -8 });
  return [calque("cape", cadre(hurleur())), calque("corps", cadre(cheffe())), calque("accessoire", cadre(jeune()))];
}
