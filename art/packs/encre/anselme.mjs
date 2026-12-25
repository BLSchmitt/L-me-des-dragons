// Anselme, le souffleur de verre : tourné vers sa canne, les joues gonflées. La brume qu'il souffle le suit partout.
import * as S from "./style.mjs";
const { PEAUX, M, FONDS, forme, trait, traits, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.brune;
const POIVRE = { base: "#443a5e", ombre: "#221a3c", clair: "#9a94c0" };
const SEL = { base: "#dfe0ee", ombre: "#9a9cc4", clair: "#ffffff" };
const OR = M.laiton;
const CUIR = M.cuir;
const TOILE = { base: "#e9793a", ombre: "#97364a", clair: "#ffb673" };
const BRUME = { base: "#f4fdff", ombre: "#b3dcf0", clair: "#ffffff" };

const FACE = "330,178 316,140 274,120 230,134 210,166 208,192 213,208 206,226 206,248 214,266 228,280 240,300 262,312 290,304 314,282 330,262 340,236 338,206";

function tete({ wounded }) {
  return (
    S.oreille(336, 226, PEAU, { dir: -1, h: 54, l: 22 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["190,170 214,206 216,240 226,270 246,300 200,320 180,250", "212,206! 222,198 238,200 248,213! 234,206 222,205", "260,213! 272,201 294,200 310,212! 292,206 274,207"],
      // La joue qui pousse.
      joues: [[288, 258, 24, 15, -6], [218, 254, 8, 9, 0]],
      rose: 0.55,
      dedans: trait("270,244 290,238 308,248", [0.3, 6, 0.3], PEAU.clair) + trait("236,162 266,154 298,162", [0.3, 2.2, 0.3], PEAU.creux) + trait("244,172 268,167 292,173", [0.3, 2, 0.3], PEAU.creux) + traits(2, "318,222 328,217", "319,229 330,228", "317,236 328,239"),
    }) +
    S.nezTourne(PEAU, { x: 244, y: 254, dir: -1, type: "fort", e: 0.98 }) +
    (wounded
      ? S.oeilLibre(288, 220, { dir: -1, l: 18, h: 8, b: 6, coin: 3, r: 8, iris: ["#5a86b0", "#20264a", "#c8ecff"], peau: PEAU, ouvert: 0.5, poche: 1 }) + S.oeilLibre(229, 219, { dir: 1, l: 13, h: 8, b: 6, coin: 3, r: 7.6, iris: ["#5a86b0", "#20264a", "#c8ecff"], peau: PEAU, ouvert: 0.8 })
      : S.oeilLibre(288, 220, { dir: -1, l: 19, h: 9, b: 5, coin: 3, r: 8.6, iris: ["#5a9cc8", "#20264a", "#c8ecff"], peau: PEAU, regard: [-5, 3], poche: 1.1 }) + S.oeilLibre(229, 219, { dir: 1, l: 13.5, h: 9, b: 5, coin: 3, r: 8, iris: ["#5a9cc8", "#20264a", "#c8ecff"], peau: PEAU, regard: [-3, 3] }))
  );
}
/** La barbe : une masse, deux moustaches, une tresse épaisse cerclée de laiton. */
function barbe(o) {
  const c = POIVRE;
  return (
    S.tresse("258,338 250,384 262,430 254,500", 62, c, { perles: [0.3], perle: OR, touffe: 0.8 }) +
    S.chevelure({
      couleurs: c,
      masse: "336,226! 344,262 334,300 304,336 262,356 230,340 212,306 208,276! 224,288 236,284! 250,280 262,282! 290,280 316,262",
      meches: [
        ["334,236 344,276 330,316 296,346", 26], ["322,262 324,296 304,326 272,350", 26], ["214,284 214,310 228,334 250,350", 22, SEL], ["300,280 300,306 284,332 262,352", 28], ["276,288 276,312 266,336 256,354", 26, SEL], ["240,292 238,314 244,334 254,352", 24],
        ["244,264 268,262 296,274 322,300", 24], ["236,266 222,266 210,276 200,294", 18],
      ],
    })
  );
}
function cheveux(o) {
  const c = POIVRE;
  return (
    // Calotte de cuir du verrier.
    forme("206,170! 206,128 236,96 280,88 322,106 344,146 346,184! 300,160 250,154", CUIR.base, { w: 6, ombre: CUIR.ombre, decal: 14, lumiere: CUIR.clair, lisere: 6, dedans: plis(4, "270,90 262,120 262,156") + S.reflets(CUIR.clair, 1.8, "276,92 269,120 270,154") }) +
    forme("202,162! 250,144 306,150 350,176! 348,196! 304,172 250,164 204,182!", OR.base, { w: 5, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 3 }) + rivet(228, 162, 4.4, M.acier) + rivet(270, 156, 4.4, M.acier) + rivet(314, 166, 4.4, M.acier) +
    S.chevelure({ couleurs: c, meches: [["334,186 350,212 352,240 372,258", 22], ["328,188 336,208 336,230 342,246", 18, SEL]] }) +
    S.poil(o.wounded ? "312,206 290,196 270,198 256,206" : "318,204 294,186 270,192 254,204", 14, c.ombre, [0.2, 0.9, 1, 0.8, 0.2]) + S.poil(o.wounded ? "214,204 226,197 240,200 246,206" : "208,202 222,190 238,195 246,205", 12, c.ombre, [0.2, 0.9, 1, 0.7, 0.2]) + trait("306,197 290,189 274,193", [0.4, 4, 0.4], SEL.base) + trait("214,198 224,193 234,196", [0.4, 3.6, 0.4], SEL.base)
  );
}

function tenue(o) {
  const t = TOILE;
  let s = forme("222,340 170,358 116,388 78,442 62,540 484,540 470,442 432,390 376,358 322,340 270,376", t.base, { w: 6, ombre: t.ombre, decal: 20, lumiere: t.clair, lisere: 5 }) + plis(7, "410,420 424,474 422,540", "140,420 122,474 122,540");
  s += forme("196,350! 176,540! 366,540! 346,350! 316,372 270,384 226,372", CUIR.base, { w: 5.5, ombre: CUIR.ombre, decal: 14, lumiere: CUIR.clair, lisere: 4 });
  // Bandoulière de fioles : la brume en réserve.
  s += S.sangle("372,360 340,430 300,540", 28, { m: { base: "#6a4058", ombre: "#3b2140", clair: "#a86a84" }, rivets: false });
  const l = [{ base: "#8fe4f4", ombre: "#3a9ac4", clair: "#ffffff" }, { base: "#d6b8ff", ombre: "#8a62d0", clair: "#ffffff" }, { base: "#a6f0cf", ombre: "#3fa58c", clair: "#ffffff" }];
  s += place(S.fiole(0, 0, 62, { liquide: l[0] }), { x: 376, y: 404, r: 18 }) + place(S.fiole(0, 0, 62, { liquide: l[1] }), { x: 352, y: 456, r: 14 }) + place(S.fiole(0, 0, 58, { liquide: l[2] }), { x: 328, y: 506, r: 12 });
  if (o.wounded) s += S.accroc(424, 440, { r: -20, e: 1.3 });
  return s;
}
const BLEUTE = "#3f6ea6";
const volute = (d, l, ex = {}) => forme(S.ruban(d, l, 9), BRUME.base, { w: 4, encre: BLEUTE, ombre: BRUME.ombre, decal: 9, ...ex });
const nuee = (x, y, l, h, graine) => S.nuage(x, y, l, h, { graine, n: 9, w: 4, encre: BLEUTE, c: BRUME });
/** La canne et sa bulle de verre, encore rouge au col. */
function canne({ wounded }) {
  const x = 104, y = 372, r = 66;
  const g = S.radial(x + 16, y - 18, r * 1.25, [[0, "#ffffff"], [0.35, "#dff8ff"], [0.75, "#8fd8f4"], [1, "#4a9fd8"]]);
  const bulle = S.ovale(x, y, r, r, 0, 14);
  const feu = S.radial(x + 46, y - 44, 58, [[0, "#fff2a0"], [0.4, "#ff9a3a", 0.95], [1, "#ff6a3a", 0]]);
  return (
    trait("236,284 200,304 146,334", [15, 15, 16]) + trait("236,283 200,303 146,333", [8, 8, 9], OR.base) + trait("234,281 200,300 150,328", [2.4, 2.4, 2.4], OR.vif) +
    `<defs>${g.def}${feu.def}</defs>` + S.contour(bulle, { w: 5.5 }) + aplat(bulle, g.url) +
    S.dedans(bulle, volute("52,420 90,396 124,410 150,384 128,352 98,362 104,384", [4, 14, 20, 20, 16, 10, 2], { w: 2.4 }) + S.cercle(x + 46, y - 44, 58, feu.url) + trait("66,332 52,360 56,394", [0, 9, 0], "#ffffff") + S.cercle(70, 412, 5, "#fff")) + forme("140,342! 156,322! 166,334! 152,352!", TOILE.base, { w: 4, ombre: TOILE.ombre, decal: 4 }) + (wounded ? S.fissure("60,340 80,352 74,370 92,384", 4, "#fff") : "")
  );
}

export function veteran_brumes(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.brume, { elite: o.elite, graine: 43, montre: 0.35 }) +
      // Les nuages restent au fond : le bord de l'image les coupe, le portrait détouré n'en veut pas.
      nuee(462, 366, 170, 120, 5) + nuee(496, 300, 90, 70, 3) + nuee(30, 480, 180, 110, 9),
    cape:
      // La vapeur s'enroule derrière lui, jusqu'à former une boucle.
      volute("112,330 66,280 44,214 66,140 128,78 214,46 310,48 392,84 442,150 436,222 388,238 370,200 398,184", [2, 22, 34, 42, 46, 46, 46, 48, 50, 44, 30, 16, 0]) + S.traitsC(BRUME.ombre, 5, "84,250 74,200 96,142 150,92", "260,62 336,70 398,112 424,164"),
    corps: place(S.cou(PEAU, 0.95), { x: 16 }),
    tenue: tenue(o),
    tete: tete(o),
    cheveux: barbe(o) + cheveux(o),
    arme: canne(o) + forme("120,470 150,420 186,372 214,398 196,450 176,540 110,540", TOILE.base, { ombre: TOILE.ombre, decal: 12, lumiere: TOILE.clair, lisere: 5 }) + place(S.poing({ doigts: PEAU, dos: { base: "#b97a52", ombre: "#84493d", clair: "#e4a674" } }), { x: 196, y: 318, r: 62, ex: -0.8, ey: 0.8 }),
    blessure: o.wounded ? S.bande("208,186 250,170 306,178 346,202", 22) + S.noeud(346, 202, { dir: -1, e: 0.7 }) : "",
    eclat: S.etincelle(84, 344, 18) + S.etincelle(430, 120, 14),
  });
}
