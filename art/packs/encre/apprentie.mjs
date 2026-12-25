// Faustine, l'apprentie : dix-neuf ans, vue d'un peu plus haut, la tête penchée. « Ce n'est pas moi. »
import * as S from "./style.mjs";
const { PEAUX, M, CHEVEUX, FONDS, ENCRE, forme, traits, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.claire;
const CH = CHEVEUX.chatains;
const OR = M.laiton;
const CUIR = M.cuir;
const ROSE = { base: "#e86fb6", ombre: "#8f2f7e", clair: "#ffb8e2" };
const LIN = M.lin;

const FACE = "256,112 206,118 180,150 176,196 180,226 188,256 208,288 236,312 256,318 276,312 304,288 324,256 332,226 336,196 332,150 306,118";
/** La tête laisse de la place au chignon et à sa fumée. */
const TAILLE = { e: 0.94, cx: 256, cy: 322 };
const FRANGE = [
  ["206,124 180,150 172,190 182,226", 26], ["306,124 332,150 340,190 330,226", 26], ["226,118 200,142 190,172 200,192", 26], ["290,118 312,140 322,170 312,190", 24],
  ["270,112 292,136 286,160 296,176", 24], ["250,112 226,136 226,160 212,180", 28], ["262,112 262,138 246,156 246,174", 24],
];

function tete({ wounded }) {
  const oeil = { l: 21, h: 14, b: 11, coin: 0, r: 13, iris: ["#5fae7a", "#1c3a4a", "#d2f7a0"], peau: PEAU, regard: wounded ? [0, 1] : [-6, -1] };
  return (
    S.oreille(180, 234, PEAU, { dir: 1, h: 46, l: 18 }) + S.oreille(332, 234, PEAU, { dir: -1, h: 46, l: 18 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["160,150 190,180 188,220 200,262 226,296 262,322 180,330 150,250", "262,300 300,282 326,250 340,280 290,330"],
      joues: [[212, 262, 20, 9], [300, 262, 20, 9]],
      rose: 0.6,
      dedans: S.ombreDeMeches(FRANGE, PEAU.ombre, -4, 10) + S.semis([[202, 254], [212, 259, 1.2], [222, 254], [208, 267], [220, 266, 0.9], [290, 254], [300, 259, 1.2], [310, 253], [304, 267], [292, 267, 0.9], [246, 246, 0.8], [264, 247, 0.8]], 2.3, "#d0764e"),
    }) +
    S.nezFace(PEAU, { x: 256, y: 260, l: 10.5, h: 26, type: "rond", w: 0.9 }) +
    S.oeilLibre(218, 230, { ...oeil, dir: 1, ouvert: wounded ? 0.5 : 1, cils: 1 }) + S.oeilLibre(294, 230, { ...oeil, dir: -1, ouvert: wounded ? 0.85 : 1, cils: 1 }) +
    // Sourire d'excuse, toutes dents serrées.
    (wounded
      ? S.levres("236,289 248,284 262,288 276,284", PEAU, { dessous: 10 })
      : S.boucheOuverte("228,276! 256,281 284,275! 281,292 270,298 242,299 231,293", { fond: "#fffaf0" }) + traits(1.8, "229,287 256,290 283,285", "243,279 243,298", "256,281 256,299", "270,279 270,298") + traits(2.4, "222,272 226,277 226,283", "290,271 286,276 286,282")) +
    // Suie.
    aplat("300,276! 316,262 326,264! 314,276 308,286!", "#6b5a78", 'opacity=".55"') + aplat("190,206! 204,200 210,206! 200,210!", "#6b5a78", 'opacity=".4"')
  );
}
function cheveux({ wounded, elite }) {
  // Chignon qui fume : une boule en désordre, deux mèches roussies, un pinceau planté dedans.
  const fumee = (d, l, c = "#fff5fb", n = "#d9a6d8") => forme(S.ruban(d, l, 8), c, { w: 4.5, ombre: n, decal: 8 });
  const nue = (x, y, l, h, graine) => S.nuage(x, y, l, h, { graine, n: 7, c: { base: "#fff5fb", ombre: "#dcaade", clair: "#ffffff" } });
  return (
    // La fumée file dans le vent, vers la gauche.
    fumee("262,70 232,40 196,46 168,26 134,34", [26, 34, 30, 26, 8]) + nue(214, 36, 66, 50, 4) + nue(158, 24, 50, 40, 8) + nue(116, 40, 30, 24, 3) +
    S.chevelure({
      couleurs: CH,
      masse: "194,140! 206,112 254,98 308,112 320,140! 296,120 256,114 216,120",
      meches: [["216,108 194,92 186,66 166,58", 20], ["300,104 326,94 332,66 354,56", 20], ["232,112 204,86 212,54 244,44", 40], ["286,112 316,84 304,50 268,42", 40], ["218,92 224,58 256,44 290,56", 36], ["300,90 280,70 246,72 226,92", 34], ["244,108 262,92 286,92 298,106", 26], ...FRANGE],
    }) +
    // Bouts roussis encore rouges.
    S.cercle(168, 59, 4.5, "#ff8a3a") + S.cercle(353, 57, 4.5, "#ff8a3a") + S.cercle(168, 59, 2, "#ffe07a") + S.cercle(353, 57, 2, "#ffe07a") +
    lunettes({ elite }) +
    // Sourcils brûlés : l'un court, l'autre en l'air.
    S.poil(wounded ? "196,204 212,202 230,208" : "196,204 214,192 234,196", 9, "#6b2f34", [0.3, 1, 0.9, 0.5]) + S.poil(wounded ? "282,208 296,202 306,203" : "282,192 296,184 308,188", 9, "#6b2f34", [0.6, 1, 0.8, 0.3]) + S.semis([[316, 194], [322, 200, 0.7]], 2.2, "#6b2f34")
  );
}
/** Grosses lunettes d'atelier remontées sur le front. */
function lunettes({ elite }) {
  const verre = (x, y, r) => {
    const m = elite ? OR : M.cuivre;
    return S.contour(S.ovale(x, y, r), { w: 5 }) + forme(S.ovale(x, y, r), m.base, { w: 0, ombre: m.ombre, decal: 7, lumiere: m.clair, lisere: 4 }) + S.cercle(x, y, r * 0.72, ENCRE) + S.dedans(S.ovale(x, y, r * 0.62), S.cercle(x, y, r * 0.64, "#36b8c8") + S.ellipse(x + 3, y - 4, r * 0.56, r * 0.52, "#8ff0ea") + aplat([[x - 12, y + 20], [x + 8, y - 24], [x + 17, y - 24], [x - 3, y + 20]], "#ffffff", 'opacity=".85"'));
  };
  return forme("180,168! 210,142 256,132 302,142 332,168! 336,150! 306,122 256,112 206,122 176,150!", CUIR.base, { w: 5, ombre: CUIR.ombre, decal: 7, lumiere: CUIR.clair, lisere: 3 }) + verre(222, 142, 31) + verre(290, 142, 31) + forme("248,136! 264,136! 264,148! 248,148!", OR.base, { w: 3.6 }) + rivet(190, 152, 5) + rivet(322, 152, 5);
}

function tenue(o) {
  const c = CUIR;
  let s = forme("210,340 164,356 112,386 80,440 66,540 446,540 432,440 400,386 348,356 302,340 256,372", LIN.base, { w: 6, ombre: LIN.ombre, decal: 18, lumiere: "#ffffff", lisere: 5, dedans: plis(6, "150,400 134,450 132,540", "368,398 382,450 380,540") });
  // Foulard rose et tablier brûlé.
  s += forme("186,420! 256,430 326,418! 348,470 356,560 156,560 166,470", c.base, { w: 5.5, ombre: c.ombre, decal: 16, lumiere: c.clair, lisere: 4 }) + forme("188,424! 170,376 172,352! 188,352! 200,380 210,420!", c.base, { w: 4.5, ombre: c.ombre, decal: 5 }) + forme("304,420! 316,380 324,350! 340,352! 338,380 326,424!", c.base, { w: 4.5, ombre: c.ombre, decal: 5 }) + rivet(200, 426, 7.5) + rivet(314, 424, 7.5);
  const trou = (x, y, r, g) => aplat(S.festons(S.ovale(x, y, r, r * 0.8, 20, 7), 0.3), "#3a1c34") + aplat(S.festons(S.ovale(x + 1, y + 1, r * 0.66, r * 0.5, 20, 6), 0.3), LIN.ombre) + S.cercle(x - r * 0.8, y - r * 0.5, 2.6, g) + S.cercle(x + r * 0.7, y + r * 0.6, 2.2, g);
  s += trou(214, 470, 17, "#ff8a3a") + trou(300, 498, 13, "#ff8a3a") + trou(246, 510, 8, "#ffcb4a");
  s += forme("206,324! 190,346 204,372 238,390! 224,424 250,420! 256,396 264,422 290,420! 276,390 310,370 322,344 306,324! 288,346 256,356 224,346", ROSE.base, { w: 5.5, ombre: ROSE.ombre, decal: 10, lumiere: o.elite ? OR.vif : ROSE.clair, lisere: 5 }) + plis(5, "206,344 226,366 246,374", "306,342 288,364 268,374");
  s += o.elite ? S.montre(256, 384, 19, { heure: [10, 9] }) : S.rouage(256, 384, 15, { dents: 8, w: 3.6 });
  if (o.wounded) s += S.accroc(118, 450, { r: 20, e: 1.2 }) + S.accroc(394, 440, { r: -20, e: 0.9 });
  return s;
}
/** Le bâton de noisetier : tordu, bagué de cuivre, le bout qui crépite. */
function baton({ elite, wounded }) {
  const b = M.bois, bague = elite ? OR : M.cuivre;
  const halo = S.radial(6, -210, 62, [[0, "#ffffff"], [0.42, "#fff0a0", 0.95], [0.72, "#ff9ad8", 0.5], [1, "#ff9ad8", 0]]);
  return (
    `<defs>${halo.def}</defs><circle cx="6" cy="-210" r="62" fill="${halo.url}"/>` +
    forme(S.ruban("0,230 -4,140 6,60 -6,-20 8,-90 -2,-150 6,-192", [20, 20, 19, 18, 19, 17, 20], 10), b.base, { w: 5.5, ombre: b.ombre, decal: 6, lumiere: b.clair, lisere: 4 }) + forme("4,-60! 24,-80 38,-82! 30,-66 12,-46!", b.base, { w: 4.5, ombre: b.ombre, decal: 4 }) + S.aplat("36,-84! 44,-104 60,-100! 54,-82!", M.feuille.base, `stroke="${ENCRE}" stroke-width="34"`) +
    traits(2.4, "-6,40 0,20 -4,0", "4,120 -2,150 0,170") + forme("-14,-150! 14,-154! 14,-138! -14,-134!", bague.base, { w: 4, ombre: bague.ombre, decal: 4, lumiere: bague.vif, lisere: 2 }) + forme("-13,-176! 17,-180! 17,-166! -13,-162!", bague.base, { w: 4, ombre: bague.ombre, decal: 4, lumiere: bague.vif, lisere: 2 }) +
    (wounded ? S.etincelle(6, -208, 34, "#fff6d0", { w: 3, mince: 0.22 }) : [[-52, -236, 14, "#ffd84a"], [46, -236, 14, "#ff8ad0"], [46, -166, 12, "#ffd84a"], [-44, -178, 11, "#ff8ad0"], [20, -282, 15, "#ffd84a"]].map(([x, y, r, c]) => S.etincelle(x, y, r, c, { w: 3, mince: 0.24 })).join("") + traits(4, "-30,-246 -40,-262 -44,-280", "44,-204 56,-200 66,-192", "38,-250 52,-264 58,-276") + S.etincelle(6, -210, 52, "#fff6d0", { w: 3.4, mince: 0.24 }) + S.etincelle(6, -210, 28, "#ffffff", { mince: 0.3 }))
  );
}

export function apprentie(o = {}) {
  S.dessin();
  return S.portrait(
    o,
    {
      fond: S.fondVif(FONDS.rose, { elite: o.elite, graine: 21 }),
      corps: S.cou(PEAU, 0.78),
      tenue: tenue(o),
      tete: place(tete(o), TAILLE),
      cheveux: place(cheveux(o), TAILLE),
      arme:
        place(baton(o), { x: 414, y: 340, r: 8 }) + forme("378,446 420,448 464,484 484,560 366,560 356,500", LIN.base, { ombre: LIN.ombre, decal: 14, lumiere: "#fff", lisere: 5 }) + plis(4, "366,486 406,476 450,492") + place(S.poing({ doigts: PEAU, dos: { base: "#ffd9b6", ombre: "#f0a987", clair: "#fff3df" } }), { x: 398, y: 418, r: 8, e: 0.9 }),
      blessure: o.wounded ? place(S.noeud(338, 196, { dir: -1, e: 0.9 }) + S.bande("174,196 214,180 256,174 300,180 338,196", 25, { tours: 4 }), TAILLE) + S.pansement(256, 256, { r: 0, e: 1.1 }) : "",
      eclat: S.etincelle(330, 80, 14) + S.etincelle(478, 200, 14) + (o.elite ? S.etincelle(80, 160, 22) + S.etincelle(110, 330, 14) : ""),
    },
    { incline: -7 },
  );
}
