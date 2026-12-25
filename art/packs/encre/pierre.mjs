// Pierre, le charpentier : un seul homme (tête, regard, barbe, mâchoire), quatre apparences.
import * as S from "./style.mjs";
const { PEAUX, M, CHEVEUX, FONDS, ENCRE, forme, trait, traitsC, aplat, place, plis, rivet, contour } = S;

const PEAU = PEAUX.claire;
const CH = CHEVEUX.bruns;
const IRIS = ["#35a558", "#0e4a38", "#b0f590"];
const CAPE = M.bleu;
const OR = M.laiton;

// ---------------------------------------------------------------------------------------------------
// Tête
// ---------------------------------------------------------------------------------------------------

const CRANE = "322,184! 328,160 322,130 300,106 266,94 228,94 194,108 176,134 170,164 174,196 184,226 194,236! 202,214 206,190 224,164 262,150 300,152 316,166";
// Le vent vient de la droite : tout file vers la gauche.
const VENT_ARRIERE = [
  ["312,120 302,100 282,88 262,70", 17], ["296,108 272,88 244,82 216,64", 24],
  ["268,98 236,84 202,86 176,102 146,96", 28], ["190,118 150,112 120,92", 10],
  ["236,100 198,100 168,122 146,146 110,142", 34], ["214,112 182,132 162,162 140,186 104,190", 34], ["180,156 144,170 112,166", 10],
  ["200,134 176,162 166,194 146,218 116,226", 28], ["192,164 180,194 172,222 152,244 130,250", 22],
];
const VENT_FRANGE = [
  ["206,120 184,154 184,194 172,230", 27], ["304,110 326,138 329,168 318,202", 21],
  ["230,104 206,136 200,170 180,202", 32], ["290,102 311,132 311,162 294,192", 24], ["254,98 246,132 234,162 204,194", 34], ["272,97 286,128 280,162 250,196", 32],
  ["262,120 268,150 262,180 270,206", 8],
];
// Tempête : les mêmes cheveux, soulevés par l'électricité.
const BLANC = { base: "#eef8ff", ombre: "#8db4ee", clair: "#ffffff" };
// Une flamme : des mèches larges à la base, soufflées vers l'arrière, jamais une coiffe dressée ; la frange ne change pas (même homme).
const FLAMME = [0.8, 1, 1, 0.92, 0.72, 0.44, 0.18, 0];
const flamme = (d, l, x = {}) => [d, l, { profil: FLAMME, reflet: [0.4, 0.8], ...x }];
const FOUDRE = [
  flamme("192,208 166,206 140,220 122,246", 28), flamme("314,146 330,122 328,98 314,76", 32), flamme("190,182 158,172 122,178 82,204", 42), flamme("298,124 310,96 300,70 272,52", 42),
  flamme("198,156 164,140 122,140 70,160", 46), flamme("274,116 274,86 252,64 212,52", 46), flamme("214,134 182,110 142,104 88,112", 48), flamme("244,118 226,90 192,74 140,70", 48),
  ["256,114 244,88 214,72 170,68", 15, BLANC], ["286,112 288,88 272,70 246,60", 12, BLANC], ["206,140 176,124 140,122 100,132", 14, BLANC],
];

const VISAGES = {
  base: { bouche: "sourire", sourcils: { froncer: 0.6 } },
  marteau: { bouche: "dents", sourcils: { froncer: 1.3 } },
  tempete: { bouche: "serree", sourcils: { froncer: 1.7 }, lueur: ["#dff8ff", "#1597ee", "#7deaff"] },
  batisseur: { bouche: "demi", sourcils: { froncer: 0.1, lever: 1.5 } },
};

function tete(skin, { wounded }) {
  const v = VISAGES[skin];
  return S.visage({
    peau: PEAU,
    iris: IRIS,
    regard: [0.5, 0],
    joues: 0.25,
    machoire: 0.5,
    lueur: v.lueur,
    ouvert: wounded ? [0.42, 0.86] : [1, 1],
    sourcils: false,
    bouche: wounded ? "serree" : v.bouche,
    barbe: S.barbeCourte(CH, { peau: PEAU, machoire: 0.5 }),
    sousLesCheveux: S.ombreDeMeches(VENT_FRANGE, PEAU.ombre),
    sousLesTraits: wounded ? S.hachures(214, 250, { n: 5, long: 16, couleur: PEAU.creux }) : "",
  });
}
function cheveux(skin, { wounded }) {
  const blanche = skin === "tempete" && !wounded ? [["282,104 304,132 304,162 288,196", 13, BLANC]] : [];
  const crin = S.chevelure({ masse: CRANE, couleurs: CH, meches: [...(skin === "tempete" ? FOUDRE : VENT_ARRIERE), ...VENT_FRANGE, ...blanche] });
  return crin + S.sourcils({ couleur: "#3a1a2e", epais: 1.2, ...VISAGES[skin].sourcils, ...(wounded ? { froncer: -0.4, lever: 1 } : {}) });
}

// ---------------------------------------------------------------------------------------------------
// Vêtements communs
// ---------------------------------------------------------------------------------------------------

const TORSE = "204,350 150,372 96,404 70,450 60,530 450,530 438,440 404,390 346,360 306,346 256,392";
const chemise = (cachee) =>
  cachee ? aplat("204,350 256,392 306,346 420,400 420,530 90,530 90,400", M.lin.ombre) + aplat("230,376 256,404 290,370 300,440 220,440", M.lin.base) + plis(3, "250,398 252,420 256,440") :
  forme(TORSE, M.lin.base, {
    dedans: aplat("180,350 256,410 230,430 200,420 170,440 150,530 60,530 60,400", M.lin.ombre) + aplat("300,350 256,404 272,420 306,392 330,420 352,530 460,530 440,400", M.lin.ombre) + plis(3, "250,398 252,420 256,440", "232,404 214,420 206,444", "284,398 300,412 306,432"),
  });
/** sansBretelles : quand un col ou un nuage les couvre (dessin plus léger). */
const tablier = (sansBretelles) => {
  const k = M.cuir;
  const bretelle = (d) => forme(d, k.base, { w: 4, ombre: k.ombre, decal: 6 });
  return (
    forme("204,428! 256,434 318,424! 334,470 338,540 182,540 190,470", k.base, { w: 4.5, ombre: k.ombre, decal: 14, lumiere: k.clair, lisere: 3, dedans: traitsC(k.clair, 1.8, "210,438 256,444 312,434") + plis(4, "214,470 226,500 222,530") }) +
    (sansBretelles ? "" : bretelle("204,430! 176,384 160,360! 176,352! 194,376 222,424!") + bretelle("300,426! 326,386 336,358! 352,364! 344,392 318,430!")) +
    rivet(213, 431, 8) +
    rivet(309, 428, 8)
  );
};
/** La cape « à toute épreuve » : pans d'épaules et col enroulé. */
function capeDevant({ elite, wounded }, { court = false } = {}) {
  const c = CAPE;
  const pan = { w: 6, ombre: c.ombre, lumiere: c.clair, lisere: 5 };
  let s = "";
  if (!court) {
    s += forme("210,322 176,338 116,362 72,398 42,452 28,540 138,540 150,486 176,430 214,392 232,376", c.base, { ...pan, decal: 16, dedans: aplat("96,400 82,450 88,540 60,540 60,460", c.ombre) + (elite ? trait("236,382 200,404 166,444 148,490 136,540", [9, 9], OR.base) + trait("232,380 197,401 162,442 144,488 132,540", [2, 2], ENCRE) : "") });
    s += plis(8, "200,350 150,388 118,440 104,530", "172,344 112,388 72,452");
  }
  s += forme("304,326 340,340 398,366 444,404 470,460 480,540 398,540 388,480 356,424 316,390 300,374", c.base, { ...pan, decal: 14, dedans: elite ? trait("296,372 318,394 352,428 380,484 388,540", [9, 9], OR.base) + trait("300,370 322,392 357,426 385,484 393,540", [2, 2], ENCRE) : "" });
  s += plis(7, "322,354 370,392 404,450 416,530", "350,350 410,394 448,456");
  if (wounded) s += S.accroc(96, 462, { r: 24, e: 1.25 }) + S.accroc(428, 420, { r: -30 });
  return s;
}
function col({ elite }) {
  const c = CAPE;
  return (
    aplat("196,316 204,300 304,296 316,316 300,356 214,356", c.ombre) + aplat("212,300 300,296 304,330 258,348 214,334", PEAU.ombre) +
    forme("194,312! 170,328 178,362 224,390 262,398 302,386 336,358 336,326 308,308! 306,334 286,350 254,355 220,346 202,332", c.base, {
      w: 6,
      ombre: c.ombre,
      decal: 13,
      lumiere: elite ? OR.base : c.clair,
      lisere: elite ? 7 : 5,
    }) +
    plis(7, "184,336 204,362 246,380", "328,338 308,362 276,376") + plis(4, "196,330 214,352 236,362")
  );
}
/** Agrafe de la cape : une équerre de charpentier et son fil à plomb. */
function equerre({ elite }) {
  const m = OR;
  return (
    trait("262,392 264,420 263,446", [2.4, 2.4], ENCRE) + forme("256,446! 270,446! 271,458 263,476! 255,458", m.base, { w: 3.2, ombre: m.ombre, decal: 5, lumiere: m.vif, lisere: 2 }) +
    forme("224,372! 304,384! 240,418!", m.base, { w: 4, ombre: m.ombre, decal: 6, lumiere: m.clair, lisere: 3 }) + aplat("240,383! 276,388! 247,404!", ENCRE) + (elite ? S.embleme(255, 392, 20) : aplat("242,385! 270,389! 248,401!", CAPE.ombre))
  );
}

// ---------------------------------------------------------------------------------------------------
// Armes : même repère pour les trois marteaux, manche vertical, tête en (0;0), poing vers y = 285
// ---------------------------------------------------------------------------------------------------

function marteau({ elite }) {
  const b = M.bois, a = M.acier;
  let s = forme("-8,20! 8,20! 9,200 10,420! -10,420! -9,200", b.base, { ombre: b.ombre, decal: 7, lumiere: b.clair, lisere: 3 });
  s += forme("36,-28! 62,-16! 72,-2 62,14! 36,26!", a.base, { ombre: a.ombre, decal: 10 });
  s += forme("-52,-32! 38,-34! 38,32! -52,30!", a.base, { w: 5.5, ombre: a.ombre, decal: 16, lumiere: a.clair, lisere: 6 });
  s += forme("-72,-38! -50,-38! -50,36! -72,36! -78,0", elite ? OR.base : a.base, { w: 5.5, ombre: elite ? OR.ombre : a.ombre, decal: 10, lumiere: a.vif, lisere: 4 });
  s += forme("-18,-40! 20,-40! 20,38! -18,38!", OR.base, { ombre: OR.ombre, decal: 10, lumiere: OR.clair, lisere: 5 }) + S.embleme(1, 2, 38, elite ? "#c8fbff" : "#7fd4ff");
  s += trait("-44,-20 -34,-22 -22,-22", [0, 5, 0], a.vif) + trait("-44,18 -36,8 -26,6", [0.4, 2, 0.4]) + trait("48,-12 56,-8 62,-2", [0, 4, 0], a.vif);
  return s;
}
/** Apparence « marteau » : un vérin de laiton, son manomètre et sa vapeur. */
function marteauPiston({ elite }) {
  const a = M.acier, l = OR, c = M.cuivre;
  const plaque = elite ? OR : a;
  let s = forme("-11,30! 11,30! 12,420! -12,420!", a.base, { ombre: a.ombre, decal: 9, lumiere: a.vif, lisere: 3, dedans: [90, 130, 170, 210, 370].map((y) => `<path d="M-14 ${y}h28v7h-28z" fill="${ENCRE}"/>`).join("") });
  s += forme("60,-24! 92,-30 104,-14 98,2! 82,-6 60,0!", c.base, { ombre: c.ombre, decal: 7, lumiere: c.clair, lisere: 3 });
  s += forme("-52,-26! -20,-26! -20,-10! -52,-10!", a.base, { w: 4, ombre: a.ombre, decal: 5, lumiere: a.vif, lisere: 3 }) + forme("-52,12! -20,12! -20,28! -52,28!", a.base, { w: 4, ombre: a.ombre, decal: 5, lumiere: a.vif, lisere: 3 });
  s += forme("-24,-46! 66,-44! 72,-20 72,20 66,44! -24,46!", l.base, { w: 6, ombre: l.ombre, decal: 20, lumiere: l.clair, lisere: 7 });
  s += forme("-8,-52! 12,-52! 12,52! -8,52!", c.base, { ombre: c.ombre, decal: 8, lumiere: c.clair, lisere: 4 }) + rivet(2, -38, 5) + rivet(2, 38, 5);
  s += forme("-86,-54! -56,-54! -50,-40 -50,42 -56,56! -86,56! -94,30 -94,-28", plaque.base, { w: 6, ombre: plaque.ombre, decal: 13, lumiere: a.vif, lisere: 5 });
  s += contour(S.ovale(42, 0, 21), { w: 4.5 }) + S.cercle(42, 0, 21, a.base) + S.cercle(42, 0, 16, "#fff8e2") + S.embleme(42, 2, 25, elite ? "#a8f4ff" : "#5fbcf4");
  return s;
}
/** Apparence « tempête » : la tête du marteau en cuivre, une flèche de paratonnerre, une bobine sur le manche. */
function paratonnerre({ elite }) {
  const c = elite ? OR : M.cuivre, b = M.bois;
  const tour = (y) => trait([[-13, y + 5], [0, y + 8], [13, y - 3]], [4, 11, 4]) + trait([[-12, y + 5], [0, y + 7.6], [12, y - 3]], [2, 6, 2], c.base);
  let s = forme("-8,20! 8,20! 9,200 10,420! -10,420! -9,200", b.base, { ombre: b.ombre, decal: 7, lumiere: b.clair, lisere: 3 });
  for (let i = 0; i < 4; i += 1) s += tour(52 + i * 19);
  s += forme("-6,-30! -4,-80 0,-128! 4,-80 6,-30!", c.base, { w: 4.5, ombre: c.ombre, decal: 4, lumiere: c.vif, lisere: 2 }) + contour(S.ovale(0, -62, 13), { w: 4 }) + S.cercle(0, -62, 13, OR.base) + S.cercle(4, -66, 5, OR.vif);
  s += forme("-16,-30! 16,-30! 11,-46! -11,-46!", OR.base, { w: 4, ombre: OR.ombre, decal: 5, lumiere: OR.vif, lisere: 2 });
  s += forme("-54,-28! 54,-28! 60,0 54,30! -54,30! -60,0", c.base, { w: 5.5, ombre: c.ombre, decal: 16, lumiere: c.clair, lisere: 6 });
  s += forme("-20,-34! 20,-34! 20,36! -20,36!", M.orage.base, { ombre: M.orage.ombre, decal: 10, lumiere: M.orage.clair, lisere: 4 });
  return s + aplat("5,-24! -11,4! -1,4! -6,26! 12,-4! 2,-4!", "#d9fbff");
}
/** Apparence « bâtisseur » : un grand compas de laiton. Charnière en (0;0), pointes vers y = 150. */
function compas({ elite }) {
  const l = OR, a = M.acier;
  const jambe = (k) =>
    forme([[k * 1, 6, 1], [k * 13, 2, 1], [k * 47, 100, 1], [k * 36, 104, 1]], l.base, { w: 4.5, ombre: l.ombre, decal: 4, lumiere: l.clair, lisere: 3 }) + forme([[k * 37, 103, 1], [k * 47, 100, 1], [k * 60, 152, 1]], a.base, { w: 4, ombre: a.ombre, decal: 4, lumiere: a.vif, lisere: 2 });
  return trait("-36,56 0,74 36,56", [11, 11, 11]) + trait("-36,56 0,74 36,56", [5, 5, 5], l.clair) + jambe(-1) + jambe(1) + forme("-6,-34! 6,-34! 8,-12! -8,-12!", l.base, { w: 4, ombre: l.ombre, decal: 4 }) + S.rouage(0, 0, 21, { dents: 9, w: 4.5, m: l }) + (elite ? S.cercle(0, 0, 8, "#a8f4ff") : "");
}

/** Le bras qui tient l'arme : avant-bras puis poing. */
const bras = (m, doigts, dos, extra = "") =>
  forme("372,432 420,452 470,500 480,560 380,560 366,500 344,466", m.base, { ombre: m.ombre, decal: 14, lumiere: m.clair, dedans: traitsC(m.clair, 2.2, "372,476 410,470 440,486", "378,500 420,494 456,512") + extra }) + place(S.poing({ doigts, dos }), { x: 351, y: 430, r: 14 });

// ---------------------------------------------------------------------------------------------------
// Apparences
// ---------------------------------------------------------------------------------------------------

const APPARENCES = {
  base: (o) => ({
    fond: S.fondVif(FONDS.pluie, { elite: o.elite }) + S.pluie([0, 0, 512, 420], { n: 18 }),
    cape:
      forme("236,336 176,330 128,346 84,326 48,342 10,322 -20,334! -30,540 210,540", CAPE.base, { w: 6, ombre: CAPE.ombre, decal: 22, dedans: aplat("20,360 64,372 110,362 150,384 120,430 60,424 0,452 -30,420", CAPE.ombre) }) +
      plis(9, "176,334 130,372 60,392 -10,390", "128,348 90,364 40,362", "160,420 90,440 10,474"),
    corps: S.cou(PEAU),
    tenue: chemise() + tablier() + capeDevant(o) + col(o) + equerre(o),
    arme: place(marteau(o), { x: 428, y: 150, r: 15, e: 0.96 }) + bras(M.cuir, PEAU, M.cuir),
    eclat: S.goutte(150, 300, 24) + (o.wounded ? "" : S.goutte(222, 262, 13, { w: 1.8 })) + S.goutte(338, 240, 17) + S.goutte(108, 150, 20) + S.goutte(470, 300, 20),
  }),

  // ----- Force : tout grossit, laiton riveté, braise.
  marteau: (o) => {
    const l = OR, k = M.cuir;
    const lame = (d, decal) => forme(d, l.base, { w: 5.5, ombre: l.ombre, decal, lumiere: l.clair, lisere: 5 });
    return {
      fond: S.fondVif(FONDS.braise, { elite: o.elite, graine: 7 }),
      cape: forme("236,330 170,326 120,340 74,318 30,346! 62,364 22,402! 76,404 44,448! 110,446 220,430", CAPE.base, { w: 6, ombre: CAPE.ombre, decal: 18 }) + plis(8, "180,334 130,362 70,362", "190,372 130,392 84,402"),
      corps: S.cou(PEAU, 1.12),
      tenue:
        chemise(true) + tablier() +
        forme("60,440 40,500 34,560 170,560 176,500 168,446", PEAU.base, { ombre: PEAU.ombre, decal: 20 }) + plis(5, "150,470 128,500 124,540", "92,470 74,500 72,530") +
        capeDevant(o, { court: true }) + col(o) +
        // Épaulière : trois lames et un rouage.
        lame("60,430 38,452 34,482! 104,466 172,474 204,490! 208,456 196,436", 12) + lame("70,394 44,418 36,446! 110,434 178,440 212,454! 216,420 204,400", 12) +
        lame("212,340 176,328 122,336 78,364 46,410! 112,404 176,410 220,424! 228,378", 18) +
        S.repete(rivet(70, 398, 4.5), ...[[34, -5], [110, 2], [138, 10], [-12, 40], [126, 44], [-16, 74], [116, 80]].map(([x, y]) => ({ x, y }))) +
        S.rouage(142, 368, 27, { dents: 9, m: o.elite ? M.acier : M.cuivre }) + (o.elite ? S.embleme(142, 369, 22, "#a8f4ff") : "") + (o.wounded ? S.accroc(120, 430, { r: 70, e: 1.1, fil: l.vif }) : "") +
        forme("222,414! 262,406! 300,416! 296,452 262,476! 228,452", l.base, { w: 4.5, ombre: l.ombre, decal: 9, lumiere: l.clair, lisere: 4 }) + S.embleme(262, 438, 36),
      arme:
        S.nuage(462, 74, 110, 78, { graine: 3, c: { base: "#fff6e6", ombre: "#ffc890", clair: "#ffffff" } }) + place(marteauPiston(o), { x: 432, y: 146, r: 13 }) +
        forme("376,424! 430,436 482,486 500,560 372,560 352,500 338,470!", l.base, { w: 6, ombre: l.ombre, decal: 18, lumiere: l.clair, lisere: 6, dedans: plis(4, "366,482 412,468 462,482", "368,516 420,502 484,520") }) +
        S.repete(rivet(384, 452, 4.5), { x: 40, y: 6 }, { y: 45 }, { x: 52, y: 40 }) +
        place(S.poing({ doigts: l, dos: M.cuivre }), { x: 361, y: 428, r: 12, e: 1.22 }),
      eclat: S.etincelle(366, 74, 24, "#fff") + S.etincelle(494, 236, 16, "#fff") + S.goutte(116, 210, 20) + S.goutte(338, 250, 15),
    };
  },

  // ----- Magie : la foudre dans les cheveux, dans la main et dans la cape.
  tempete: (o) => {
    const c = { base: "#7d86cf", ombre: "#41418c", clair: "#eef4ff" };
    const nue = (d, decal, x) => forme(S.festons(d, 0.4), c.base, { w: 6, ombre: c.ombre, decal, lumiere: c.clair, lisere: 11, ...x });
    const vive = o.elite ? { bord: "#ffcf3a", halo: "#fff0a0" } : { bord: "#43ccff", halo: "#a8ecff" };
    const f = (a, b, l, g, n = 5, encre = 0) => S.eclair(S.zigzag(a, b, { graine: g, n, ecart: 0.13 }), l, { ...vive, encre });
    const lueurMain = S.radial(122, 356, 120, [[0, "#fff"], [0.3, vive.halo, 0.9], [1, vive.halo, 0]]);
    return {
      fond: S.fondVif(FONDS.orage, { elite: o.elite, graine: 11, montre: 0.35 }) + f([20, -10], [84, 210], 20, 3, 6) + (o.wounded ? "" : f([512, 270], [420, 340], 11, 8)),
      cape: nue("-20,350! 10,306! 64,322! 100,282! 156,302! 214,316! 230,540! -20,540!", 26) + `<defs>${lueurMain.def}</defs><circle cx="122" cy="356" r="120" fill="${lueurMain.url}"/>`,
      corps: S.cou(PEAU),
      tenue:
        chemise(true) + tablier(true) + nue("300,340! 350,332! 404,356! 452,400! 486,470! 490,560! 396,560! 380,476! 340,424! 304,392!", 16) + nue("214,340! 164,328! 108,352! 58,396! 26,468! 30,560! 146,560! 156,476! 186,426! 226,388!", 20) +
        nue("192,322! 174,350! 200,380! 256,392! 310,378! 338,344! 318,318! 256,352!", 10, { lisere: 8 }) + plis(6, "60,440 84,436 92,462 72,474 64,460", "458,440 434,434 424,458 444,472 454,458", ...(o.wounded ? [] : ["20,372 44,364 56,384 38,398 28,386"])) + (o.wounded ? S.accroc(96, 440, { r: 24, e: 1.2 }) : f([396, 384], [462, 500], 10, 6)),
      arme:
        place(paratonnerre(o), { x: 420, y: 184, r: 13, e: 0.96 }) + bras(M.cuir, PEAU, M.cuir) + (o.wounded ? "" : f([520, -6], [450, 62], 18, 12, 4, 2.6)) +
        forme("96,436 78,480 66,560 164,560 156,490 144,440", M.cuir.base, { ombre: M.cuir.ombre, decal: 14, lumiere: M.cuir.clair, dedans: traitsC(M.cuir.clair, 2.2, "84,476 116,484 150,474") }) +
        place(S.mainOuverte({ m: PEAU, griffe: 0.9 }), { x: 118, y: 406, r: -8, e: 1.12 }),
      eclat:
        f([80, 350], [22, 262], 14, 22, o.wounded ? 3 : 5, 2.4) + f([112, 322], [132, 232], 14, 27, 5, 2.4) + S.etincelle(112, 322, 30, "#fff") +
        (o.wounded ? "" : place(aplat("219,214! 204,200 168,190! 192,202 214,220!", "#7fe6ff") + aplat("219,214! 206,204 184,197! 200,207 214,218!", "#fff"), { r: o.elite ? -2.5 : 0, cx: 250, cy: 312 })),
    };
  },

  // ----- Meneur : maître d'œuvre posé, redingote, plans, compas, bannière.
  batisseur: (o) => {
    const r = M.marine, l = OR, p = M.lin;
    const revers = { w: 5, ombre: r.ombre, decal: 9, lumiere: o.elite ? l.base : r.clair, lisere: o.elite ? 7 : 5 };
    const rouleau = (x, y, a, h) =>
      place(forme(`-15,0! 15,0! 15,${h}! -15,${h}!`, p.base, { w: 5, ombre: p.ombre, decal: 9 }) + contour("-15,0 0,-6 15,0 0,6", { w: 5 }) + S.ellipse(0, 0, 15, 6, "#fffaf0") + trait("-8,0 0,-3 7,0 0,2.6 -4,0", [1.6, 2, 0.4]) + forme("-17,44! 17,44! 17,56! -17,56!", "#3f8fe0", { w: 3.4 }), { x, y, r: a });
    return {
      fond: S.fondVif(FONDS.menthe, { elite: o.elite, graine: 5 }) + `<path d="M0 96H512M0 400H512M96 0V512M416 0V512M0 0L512 512M512 0L0 512" stroke="#fff" stroke-width="2" opacity=".3" stroke-dasharray="14 7"/>`,
      cape:
        // bannière
        forme("462,40! 472,40! 470,540! 456,540!", M.bois.base, { ombre: M.bois.ombre, decal: 5 }) + S.cercle(467, 34, 13, ENCRE) + S.cercle(467, 34, 9, l.base) +
        forme("464,58! 432,50 396,66 340,54! 352,96 334,132! 380,138 420,166 464,156!", "#3f9be8", { w: 5.5, ombre: "#23539f", decal: 14, lumiere: "#a8dcff", lisere: 5, dedans: plis(6, "430,54 424,100 434,160", "384,64 378,96 384,136") }) + S.embleme(408, 108, 62, "#eaf9ff") +
        rouleau(74, 214, -20, 230) + rouleau(116, 190, -9, 240) + rouleau(152, 226, 4, 200),
      corps: S.cou(PEAU),
      tenue:
        forme(TORSE, p.base, { dedans: aplat("190,350 256,400 240,540 150,540 120,400", p.ombre) }) +
        forme("206,420! 256,452! 308,420! 330,540! 186,540!", "#dc9440", { w: 4.5, ombre: "#8f4a2c", decal: 12, dedans: plis(4, "258,450 260,490 258,540") }) + rivet(272, 478, 5) + rivet(273, 508, 5) +
        forme("250,392! 236,424 240,452 258,470! 278,448 280,420 268,392!", "#4fb4f2", { w: 4.5, ombre: "#2766b8", decal: 7, dedans: plis(3, "258,400 256,430 260,458") }) +
        forme("204,344! 222,366 250,384! 238,404! 208,396! 190,364!", p.base, { w: 4.5, ombre: p.ombre, decal: 8 }) + forme("306,342! 292,364 268,384! 284,404! 308,392! 322,360!", p.base, { w: 4.5, ombre: p.ombre, decal: 6 }) +
        forme("244,378! 274,378! 278,398! 240,398!", "#4fb4f2", { w: 4.5, ombre: "#2766b8", decal: 6, lumiere: "#c4ecff", lisere: 3 }) + rivet(259, 388, 5.5) +
        forme("204,346 150,366 96,398 62,448 44,540 216,540 206,470 214,410", r.base, { w: 6, ombre: r.ombre, decal: 18, lumiere: r.clair, lisere: 5 }) + forme("306,342 352,358 408,390 444,440 462,540 300,540 312,470 306,410", r.base, { w: 6, ombre: r.ombre, decal: 14, lumiere: r.clair, lisere: 5 }) +
        plis(8, "120,410 104,460 98,540", "404,410 416,460 418,540") +
        forme("200,310! 176,330 168,364! 150,404! 176,414! 172,434! 222,520! 232,440 226,396 212,352", r.base, revers) + forme("306,308! 328,326 336,360! 358,398! 332,408! 338,428! 292,520! 284,440 290,396 302,350", r.base, revers) +
        rivet(196, 486, 7) + rivet(186, 522, 7) + rivet(318, 486, 7) +
        traitsC(r.clair, 3, "150,382 112,404 86,440 70,490", "366,378 402,400 424,440") + (o.elite ? forme("58,440 74,404 112,380 156,366 168,384 128,402 96,430 84,462!", l.base, { w: 5, ombre: l.ombre, decal: 8, lumiere: l.clair, lisere: 4 }) + [0, 1, 2, 3, 4, 5].map((i) => trait([[62 + i * 5 + i * i * 1.2, 446 - i * 3 - i * i * 0.6], [56 + i * 6 + i * i, 470 - i * 3], [58 + i * 7 + i * i, 492 - i * 3]], [9, 9, 7]) + trait([[62 + i * 5 + i * i * 1.2, 446 - i * 3 - i * i * 0.6], [56 + i * 6 + i * i, 470 - i * 3], [58 + i * 7 + i * i, 489 - i * 3]], [5, 5, 4], l.base)).join("") : "") + (o.wounded ? S.accroc(110, 480, { r: 20, e: 1.2 }) + S.accroc(420, 450, { r: -30 }) : ""),
      surLesCheveux: lunettes(o),
      arme: place(compas(o), { x: 384, y: 300, r: 10, e: 1.06 }) + bras(r, PEAU, r, trait("356,470 384,452 414,452", [10, 10], o.elite ? l.base : r.clair)),
      eclat: S.goutte(60, 170, 18) + S.goutte(340, 250, 15) + S.goutte(206, 58, 16),
    };
  },
};

/** Lunettes de chantier relevées sur les cheveux. */
function lunettes({ elite }) {
  const l = OR;
  const verre = (x, y, rx, ry) => forme(S.ovale(x, y, rx, ry, -10), l.base, { w: 4.5, ombre: l.ombre, decal: 6, lumiere: l.clair, lisere: 3 }) + contour(S.ovale(x, y, rx * 0.66, ry * 0.66, -10), { w: 2.4 }) + aplat(S.ovale(x, y, rx * 0.66, ry * 0.66, -10), elite ? "#ffe38a" : "#7fe0e8") + trait([[x - rx * 0.1, y - ry * 0.5], [x + rx * 0.4, y - ry * 0.3], [x + rx * 0.46, y + ry * 0.1]], [0, 4, 0], "#fff") + trait([[x - rx * 0.44, y + ry * 0.1], [x - rx * 0.2, y + ry * 0.42]], [0, 3, 0], "#fff");
  return forme("172,150! 200,136 330,108! 334,124! 204,156 176,170!", M.cuir.base, { w: 4.5, ombre: M.cuir.ombre, decal: 6 }) + verre(236, 134, 29, 25) + verre(300, 118, 23, 23) + forme("262,122! 278,118! 280,130! 264,134!", l.base, { w: 3.5 });
}

/** Chaque tenue a son port de tête : fier au marteau, front baissé sous l'orage, penché sur ses plans. */
const PORT = { base: 0, marteau: -4, tempete: 5, batisseur: 6 };

export function pierre(o = {}) {
  S.dessin();
  const skin = APPARENCES[o.skin] ? o.skin : "base";
  const p = APPARENCES[skin](o);
  p.tete = tete(skin, o);
  p.cheveux = cheveux(skin, o) + (p.surLesCheveux ?? "");
  delete p.surLesCheveux;
  if (o.wounded) p.blessure = S.bandeau() + S.pansement(226, 254);
  if (o.elite) p.eclat = (p.eclat ?? "") + S.etincelle(388, 92, 26, "#fff") + S.etincelle(86, 118, 18, "#fff") + S.etincelle(452, 268, 14, "#fff");
  return S.portrait(o, p, { incline: PORT[skin] });
}
