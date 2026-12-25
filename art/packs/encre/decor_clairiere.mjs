// La clairière : le jour y descend en biais, vert et tiède. Neuf pierres debout, et des champignons qui gardent la lumière.
import * as S from "./style.mjs";
import { ciel, halo, nuee, poses, rai } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { ENCRE, forme, trait, traitsC, aplat, place, cercle, ellipse } = S;

const TRONC = { base: "#8a6a5c", ombre: "#4a3454", clair: "#d0a878" };
const PIERRE = { base: "#c8d3c4", ombre: "#6f86a0", clair: "#fbffdc" };
const FEUILLE = { base: "#4fae5c", ombre: "#1f6e62", clair: "#b4ec78" };
const LUMI = { base: "#6fe8e0", ombre: "#2f94b8", clair: "#e2fffa" };
const mousse = { m: FEUILLE };

const champignon = (e = 1) => halo(0, -30, 46, [[0, "#c8fff4", 0.8], [1, "#8ff4ea", 0]]) + forme("-7,0! -5,-26! 5,-26! 8,0!", "#f4fff2", { w: 4 / e, ombre: "#a4cfd0", decal: 4 }) + forme("-24,-22! -20,-42 0,-52 20,-42 25,-22! 0,-16", LUMI.base, { w: 4.5 / e, ombre: LUMI.ombre, decal: 9, lumiere: LUMI.clair, lisere: 4 }) + ellipse(-6, -38, 4, 3, "#fff") + ellipse(9, -30, 3, 2.4, "#fff");
const rune = (d) => trait(d, [2, 6, 6, 2], "#5fe4d8") + trait(d, [0.6, 2.6, 2.6, 0.6], "#fff");

export function clairiere() {
  S.dessin();
  let fond = ciel([[0, "#2f9a7a"], [0.4, "#8fdc8a"], [0.75, "#e2f8a4"], [1, "#fffbd0"]], 400) + halo(540, 230, 380, [[0, "#fffff0"], [0.25, "#fdffcc", 0.9], [0.6, "#d8f890", 0.4], [1, "#a8e87a", 0]]);
  // Futaies de plus en plus claires vers le fond.
  const fut = (x, l, c, enc, o) => forme([[x - l * 0.7, 420, 1], [x - l * 0.5, 280], [x - l * 0.44, -10, 1], [x + l * 0.44, -10, 1], [x + l * 0.5, 280], [x + l * 0.8, 420, 1]], c, { w: 2.2, encre: enc, ombre: o, decal: l * 0.3 });
  for (const [x, l] of [[372, 16], [420, 20], [452, 12], [588, 14], [622, 22], [500, 9]]) fond += fut(x, l, "#c4e89a", "#86bc80", "#a0d48c");
  for (const [x, l] of [[318, 34], [262, 26], [668, 36], [724, 28], [560, 18]]) fond += fut(x, l, "#8fc488", "#4f9278", "#68a880");
  fond += nuee("230,60! 300,96! 360,80! 420,104! 500,84! 570,100! 640,78! 700,104! 760,70! 760,-30! 230,-30!", { base: "#a4e07c", ombre: "#74c07a", clair: "#e4ff9a" }, { encre: "#5aa474", decal: 14 }) + nuee("280,392! 330,360! 400,368! 440,352! 520,364! 590,350! 650,366! 720,356! 740,400! 280,400!", { base: "#a4dc80", ombre: "#74bc7c", clair: "#e4ff9a" }, { encre: "#5aa474", decal: 10 });
  // Un cerf au fond de l'allée, qu'on ne voit pas tout de suite.
  fond += place(aplat("-22,0! -21,-18 -24,-30 -10,-34 8,-34 16,-46! 28,-50! 24,-40 18,-32 16,-20 17,0! 14,0! 12,-18 -14,-18 -18,0!", "#e9ffe0") + traitsC("#e9ffe0", [2.4, 2, 1], "20,-48 16,-62 24,-74", "18,-58 8,-66", "24,-49 32,-60 30,-72"), { x: 262, y: 412, e: 1 });
  const rayons = [[700, 60, 330, 170, 0.34], [780, 40, 470, 110, 0.4], [860, 46, 590, 130, 0.32], [610, 26, 250, 90, 0.26]].map(([x, l0, x2, l1, o]) => rai(x, -20, l0, x2, 450, l1, "#fffbd0", o)).join("");

  // Le cercle : pierres du fond, puis les grandes.
  const p = (d, x = {}) => S.rocher(d, { m: PIERRE, w: 5, decal: 14, lisere: 6, ...x });
  const pl = (d) => forme(d, "#d6e8c0", { w: 3, encre: "#6a9a92", ombre: "#9cc4b0", decal: 9, lumiere: "#fdffd8", lisere: 4 });
  let cercleP = pl("396,408! 400,344! 412,330! 430,334! 436,408!") + pl("478,404! 480,350! 494,338! 512,344! 514,404!") + pl("550,408! 552,336! 566,322! 584,328! 592,408!") + pl("470,342! 474,326! 524,322! 526,340!");
  cercleP += p("298,424! 302,320! 316,296! 338,292! 352,310! 358,424!", { dedans: S.fissure("330,296 322,320 334,336", 4) }) + rune("332,336! 318,358! 336,356! 322,382!") + p("628,424! 624,308! 642,284! 670,286! 684,312! 690,424!", { dedans: S.fissure("684,350 670,358 676,374", 4) }) + rune("656,372 640,358 646,338 664,336 670,352 658,358 654,348");
  cercleP += S.mousse("298,308! 314,288! 342,286! 356,304! 336,314! 314,314!", { ...mousse, decal: 6, lisere: 4 }) + S.mousse("632,296! 650,276! 674,280! 684,300! 662,304!", { ...mousse, decal: 6, lisere: 4 });

  // Les deux géants du bord.
  const arbre = { w: 6, ombre: TRONC.ombre, decal: 34, lumiere: TRONC.clair, lisere: 8 };
  const ecorce = (...l) => l.map((d) => trait(d, [1, 7, 4, 1], TRONC.ombre)).join("");
  let gauche = forme("-30,440! -30,-20! 128,-20! 122,80 132,200 126,300 150,372 214,424 250,440! 180,436 140,428 120,446!", TRONC.base, { ...arbre, dedans: ecorce("60,-10 54,100 66,220 58,330", "96,40 92,140 102,250", "20,60 28,180 18,300", "110,320 130,380 170,416") });
  gauche += forme("62,176 40,196 40,232 62,250 88,234 90,198", "#33204a", { w: 5 }) + ellipse(55, 212, 9.5, 10.5, "#ffe07a") + ellipse(76, 212, 9.5, 10.5, "#ffe07a") + ellipse(54, 213, 4, 5.4, ENCRE) + ellipse(75, 213, 4, 5.4, ENCRE) + forme("60,222! 66,232! 71,222!", "#ff9d4a", { w: 3 });
  gauche += forme("120,70! 190,40 250,44 292,20! 262,60 200,70 128,112!", TRONC.base, { ...arbre, decal: 10, lisere: 4 });
  gauche += S.mousse("-30,60! 20,86! 70,72! 120,96! 180,80! 230,98! 286,70! 326,72! 336,30! 318,-30! -30,-30!", { ...mousse, w: 5.5, decal: 18, lisere: 7 }) + S.liane("214,92 206,140 220,180 210,220", { taille: 11, m: FEUILLE }) + S.liane("280,72 286,106 278,134", { taille: 9, m: FEUILLE });
  let droite = forme("990,440! 990,-20! 838,-20! 846,90 832,210 838,310 812,380 760,428 726,442! 800,438 850,446!", TRONC.base, { ...arbre, dedans: ecorce("900,-10 906,120 892,240 900,350", "868,40 872,150 860,260", "940,80 934,200 946,310", "850,330 826,390 790,420") }) + forme("880,120! 846,116 780,92 730,100 690,80! 720,124 776,128 834,166 880,220!", TRONC.base, { ...arbre, decal: 10, lisere: 4 }) + aplat("856,100! 940,90! 940,250! 872,250! 842,160!", TRONC.base) + trait("880,130 890,200 884,280", [1, 7, 1], TRONC.ombre);
  droite += S.mousse("990,70! 940,92! 890,76! 840,100! 790,84! 740,104! 690,84! 650,66! 660,20! 690,-30! 990,-30!", { ...mousse, w: 5.5, decal: 18, lisere: 7 }) + S.liane("752,100 760,148 748,190", { taille: 11, m: FEUILLE }) + S.liane("866,96 858,130 868,160", { taille: 9, m: FEUILLE });
  // Une horloge de pierre prise dans les racines.
  droite += S.montre(900, 292, 32, { heure: [3, 0], anneau: false, m: { base: "#b4c08a", ombre: "#5f7a6a", clair: "#eaffb0", vif: "#fff" } }) + S.mousse("862,334! 876,320! 902,328! 928,320! 942,334! 916,346! 880,346!", { ...mousse, decal: 6, lisere: 4 });

  // Le sol : une mousse claire, calme.
  let sol = forme("-20,420! 140,430 320,416 480,410 640,416 820,430 980,420! 980,560! -20,560!", "#8fd860", { w: 5, lumiere: "#e6ff98", lisere: 8, dedans: aplat("340,430 480,420 620,430 700,470 480,500 260,470", "#c9f27a", 'opacity=".8"') + aplat("-20,480 220,470 480,492 740,470 980,480 980,560 -20,560", "#4fae64") + aplat("-20,518 240,506 520,516 760,504 980,516 980,560 -20,560", "#2f8a68") });
  sol += `<g opacity=".28">${S.trameDegradee([0, 476, 960, 540], "#145a58", (x, y) => (y - 476) / 78, { pas: 16, max: 6 })}</g>`;
  sol += place(S.repete(S.herbe(0, 0, 20, "#1f7a5c"), ...poses([0, 0], [230, 14, 0.8], [330, 6, 0.8], [480, 18], [560, -2, 0.8], [90, 34, 0.8])), { x: 260, y: 448 });
  const ch = champignon();
  sol += place(ch, { x: 196, y: 446, e: 1.1 }) + place(ch, { x: 236, y: 456, e: 0.7 }) + place(ch, { x: 768, y: 452, e: 1.2 }) + place(ch, { x: 730, y: 460, e: 0.72 }) + place(ch, { x: 812, y: 462, e: 0.8 });
  const fougere = (e) => [[-58, -20], [-40, -52], [0, -70], [40, -52], [58, -20]].map(([x, y]) => forme(S.ruban([[0, 0], [x * 0.5, y * 0.8], [x, y]], [12, 16, 1], 12), FEUILLE.base, { w: 4 / e, ombre: FEUILLE.ombre, decal: 4 })).join("");
  sol += place(fougere(1), { x: 60, y: 460, e: 1.2 }) + place(fougere(1), { x: 912, y: 462, e: 1.2 });
  const lucioles = [[430, 210, 4], [520, 160, 3], [610, 250, 3.4], [370, 270, 3], [560, 300, 3], [470, 290, 2.6], [660, 190, 3], [300, 230, 3]].map(([x, y, r]) => cercle(x, y, r * 2.6, "#fffbb0", 'opacity=".4"') + cercle(x, y, r, "#fffff0")).join("");
  return [calque("ciel", fond), calque("lointain", rayons + cercleP), calque("gauche", gauche), calque("droite", droite), calque("sol", sol), calque("eclat", lucioles)];
}
