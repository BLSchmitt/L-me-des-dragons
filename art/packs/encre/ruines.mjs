// Les ruines : un temple écroulé dans une grande plaine, un matin de vent. Le centre et le bas restent calmes.
import * as S from "./style.mjs";
const { forme, trait, traitsC, aplat, place, lineaire, radial } = S;

const PIERRE = { base: "#f1e2c4", ombre: "#a58fae", clair: "#fffaea", vif: "#ffffff" };
const PIERRE_LOIN = { base: "#cfd6e6", ombre: "#8fa3cf", clair: "#eef4ff", vif: "#ffffff" };
const BLEU = "#5b86cc"; // l'encre du lointain
const HERBE = { base: "#7fc95a", ombre: "#3f9a63", clair: "#c9ee78", vif: "#efffb0" };

const cumulus = (d, decal = 26, encre = "#6f9fe0") => forme(S.festons(d, 0.42), "#ffffff", { w: 3.4, encre, ombre: "#b3cdf6", decal, dedans: "" });

export function ruines() {
  S.dessin();
  const g = lineaire(0, 0, 0, 350, [[0, "#2f94ec"], [0.45, "#7ccbfb"], [0.8, "#d6f1ff"], [1, "#fff3cf"]]);
  const soleil = radial(600, 120, 300, [[0, "#fffbe0"], [0.16, "#fff6c4", 0.9], [0.5, "#fff1b0", 0.35], [1, "#fff1b0", 0]]);
  let ciel = `<defs>${g.def}${soleil.def}</defs><rect width="960" height="540" fill="${g.url}"/>${S.lignesDeForce(600, 120, { n: 40, r0: 120, r1: 900, large: 0.03, graine: 12, opacite: 0.28 })}<rect width="960" height="420" fill="${soleil.url}"/>`;
  ciel += `<g opacity=".4">${S.trameDegradee([0, 0, 300, 150], "#1f74d0", (x, y) => 0.95 - x / 330 - y / 180, { pas: 16, max: 6 })}</g>`;
  ciel += cumulus("-40,250! -10,190! 50,150! 110,96! 190,86! 240,130! 300,150! 340,200! 390,236! 420,300! -40,330!", 34);
  ciel += cumulus("640,300! 690,246! 740,226! 780,170! 850,150! 910,180! 1000,170! 1000,340! 640,340!", 30) + S.nuage(806, 88, 150, 62, { graine: 4, w: 3.4, encre: "#6f9fe0", c: { base: "#ffffff", ombre: "#b3cdf6", clair: "#ffffff" } });
  ciel += traitsC("#8fb4ea", 5, "70,190 110,176 146,190 132,208 112,202", "214,206 250,194 280,206 268,222 250,216", "790,236 826,222 858,236 846,252 828,246");
  ciel += place(S.dragonLointain({ c: { base: "#5b86cc", ombre: "#4a72b8", clair: "#8fb4ea" } }), { x: 452, y: 138, r: -10, e: 0.34 });

  // Lointain : cimes, plaine, aqueduc effondré.
  const cime = (d, c, o) => forme(d, c, { w: 2.6, encre: BLEU, ombre: o, decal: 18 });
  let loin = cime("300,352! 380,268! 420,300! 486,232! 560,312! 610,276! 700,352!", "#a9c8f2", "#86a9e2") + aplat("486,232! 470,262 484,258 492,274 506,258!", "#fff") + aplat("380,268! 368,286 380,284 390,296 398,284!", "#fff") + aplat("610,276! 600,292 612,290 620,302 628,290!", "#fff");
  loin += forme("-20,350! 160,326 360,336 560,330 760,338 980,322! 980,420! -20,420!", "#b4e08a", { w: 2.6, encre: "#5aa884", ombre: "#8fcf86", decal: 4 });
  const auLoin = { m: PIERRE_LOIN, w: 2, encre: BLEU };
  loin += S.repete(S.colonne(566, 342, 34, 9, auLoin), { x: 26 }, { x: 52 }) + S.colonne(644, 342, 22, 9, { ...auLoin, casse: true, graine: 4 });
  loin += forme("558,300! 628,298! 628,308! 558,309!", PIERRE_LOIN.base, { w: 2, encre: BLEU, ombre: PIERRE_LOIN.ombre, decal: 3 });
  for (const [x, y, h] of [[430, 346, 30], [452, 350, 24], [700, 348, 28], [408, 352, 20]]) loin += S.arbre(x, y, h, { w: 1.8, encre: "#3f8a78", feuille: { base: "#8fd07a", ombre: "#5aa884", clair: "#c4ec92" }, graine: x });

  // Temple de gauche : trois colonnes debout sous un entablement brisé.
  let temple = "";
  temple += forme("-30,372! 360,362! 392,384! -30,398!", PIERRE.base, { ombre: PIERRE.ombre, decal: 9, lumiere: PIERRE.clair, lisere: 4 }) + forme("-30,394! 392,380! 430,406! -30,426!", PIERRE.base, { ombre: PIERRE.ombre, decal: 10, lumiere: PIERRE.clair, lisere: 4, dedans: S.fissure("300,384 308,396 298,404 306,418", 4) + S.fissure("120,392 112,404 122,416", 4) });
  temple += S.repete(S.colonne(98, 380, 234, 46, { m: PIERRE }), { x: -100, y: 4 }, { x: 102, y: -4 }) + S.colonne(304, 372, 112, 46, { m: PIERRE, casse: true, graine: 6 });
  temple += forme("-30,96! 214,98! 236,108! 226,122! 250,128! 238,146! -30,148!", PIERRE.base, { w: 5.5, ombre: PIERRE.ombre, decal: 16, lumiere: PIERRE.clair, lisere: 6, dedans: traitsC(PIERRE.ombre, [4, 4], "-30,124 100,124 224,125") + S.fissure("150,98 158,110 146,120 160,140", 5) + S.fissure("40,148 46,136 38,128", 4) });
  temple += forme("-30,30! 60,46! 128,72! 122,82! 146,86! 140,98! -30,98!", PIERRE.base, { w: 5.5, ombre: PIERRE.ombre, decal: 14, lumiere: PIERRE.clair, lisere: 6 }) + S.montre(26, 82, 17, { heure: [4, 20], anneau: false });
  temple += S.mousse("120,98! 146,86! 176,88! 204,92! 212,106! 190,114! 160,110! 134,114!") + S.liane("150,112 146,146 156,176 148,206", { taille: 9 }) + S.liane("196,112 202,134 196,152", { taille: 8 }) + S.liane("12,148 18,180 10,206", { taille: 8 });
  temple += S.mousse("280,266! 296,250! 318,254! 330,268! 316,280! 294,280!", { decal: 6, lisere: 4 });

  // Droite : rouage géant à demi enterré, colonne qui penche, pan de mur.
  let droite = S.rouage(842, 330, 112, { dents: 12, trou: 0.26, bras: 5, w: 6, rot: 8, m: { base: "#eab04a", ombre: "#a0603a", clair: "#ffe49a", vif: "#fff" }, fond: "#7a4032" });
  droite += S.liane("812,226 806,262 818,296 810,320", { taille: 9 });
  droite += place(S.colonne(0, 0, 214, 44, { m: PIERRE, casse: true, graine: 9 }), { x: 716, y: 404, r: 13 });
  droite += S.rocher("872,404! 880,300! 902,288! 912,250! 990,240! 990,420!", { m: PIERRE, w: 5.5, decal: 18, dedans: traitsC(PIERRE.ombre, [4, 4], "880,336 990,330", "876,372 990,368", "930,250 930,334", "906,336 906,370", "950,332 950,368", "926,370 926,410") });
  droite += S.mousse("890,300! 902,280! 924,250! 960,236! 1000,236! 1000,262! 950,262! 924,282! 910,304!") + S.liane("926,276 922,310 930,340", { taille: 9 });

  // Sol : une grande prairie calme.
  let sol = forme("-20,404! 140,420 320,410 480,398 640,404 820,414 980,402! 980,560! -20,560!", HERBE.base, { w: 4.5, lumiere: HERBE.clair, lisere: 8, dedans: aplat("-20,470 200,452 460,462 700,448 980,468 980,560 -20,560", "#5fb35c") + aplat("-20,512 240,498 520,508 760,496 980,510 980,560 -20,560", HERBE.ombre) + aplat("440,402 520,400 560,430 520,462 600,500 640,560 330,560 400,500 430,462 480,430", "#d9d089", 'opacity=".55"') });
  sol += `<g opacity=".3">${S.trameDegradee([0, 470, 960, 540], "#1f6a5c", (x, y) => (y - 470) / 80, { pas: 16, max: 6 })}</g>`;
  // Touffes et fleurettes : un seul modèle, répété.
  const poses = (liste) => liste.map(([x, y, e = 1]) => ({ x, y, e }));
  sol += place(S.repete(S.herbe(0, 0, 18, "#2f7f5a"), ...poses([[80, 10, 0.9], [304, 0, 0.85], [464, -6, 0.8], [594, 6], [652, 24, 0.8], [194, 28, 0.8], [374, 38, 0.7]])), { x: 96, y: 446 });
  const fleur = (c) => [0, 1, 2, 3].map((i) => S.cercle(Math.cos(i * 1.57 + 0.4) * 4, Math.sin(i * 1.57 + 0.4) * 3.4, 3, c)).join("") + S.cercle(0, 0, 2.4, "#ffc93f");
  sol += place(S.repete(fleur("#fff"), { x: 86, y: 8 }, { x: 610, y: -14 }, { x: 706, y: 6 }), { x: 120, y: 462 }) + place(S.repete(fleur("#ffd6ea"), { x: -88, y: 28 }, { x: 556, y: 16 }, { x: 752, y: 28 }), { x: 148, y: 446 });
  sol += S.tambour(236, 432, 62, 27, { m: PIERRE, rot: -7 }) + S.tambour(716, 440, 44, 21, { m: PIERRE, rot: 172 });
  sol += S.rocher("770,436! 784,412! 816,408! 836,424! 842,444! 800,450!", { m: PIERRE, decal: 9 }) + S.rocher("96,436! 106,420! 130,418! 142,432! 136,442!", { m: PIERRE, decal: 7, w: 4.5 });
  sol += S.mousse("846,452! 850,424! 880,404! 916,408! 940,396! 990,404! 990,460! 920,462!") + S.mousse("-30,456! -30,414! 6,406! 40,418! 60,440! 40,458!");
  // Pétales et feuilles dans le vent.
  let vent = "";
  for (const [x, y, r] of [[300, 210, 20], [380, 150, -30], [520, 260, 10], [610, 220, 50], [430, 300, -10], [680, 130, 30], [560, 130, 70]]) vent += place(aplat("-7,0! 0,-4 8,0! 0,4", "#c9ee78") + trait("-7,0 0,-1 8,0", 1.6, "#3f9a63"), { x, y, r, e: 1.1 });
  return [S.calque("ciel", ciel), S.calque("lointain", loin), S.calque("temple", temple), S.calque("droite", droite), S.calque("sol", sol), S.calque("eclat", vent)];
}
