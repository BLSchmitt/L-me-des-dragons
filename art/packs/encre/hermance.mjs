// Hermance, la porte-étendard : vue d'en bas, le menton haut. Le drapeau est en loques, pas elle.
import * as S from "./style.mjs";
const { PEAUX, M, FONDS, forme, trait, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.noire;
const RAS = { base: "#33264a", ombre: "#1c1436", clair: "#6a5a90" };
const A = M.acier;
const OR = M.laiton;
const TOILE = { base: "#fff1d0", ombre: "#d9aa86", clair: "#ffffff" };
const INDIGO = { base: "#3f4bb0", ombre: "#26266e", clair: "#8b9cf4" };

// La mâchoire se voit par-dessous : le contour descend plus bas que la ligne du menton.
const FACE = "198,172 214,136 254,118 298,132 318,164 320,186 315,202 322,220 321,242 314,262 304,284 294,302 272,316 244,316 214,300 198,272 192,240 191,206";

function tete({ wounded }) {
  const oeil = { h: 10, b: 7, coin: -1, r: 9.6, iris: ["#a8642e", "#2a1230", "#ffc26a"], peau: PEAU, blanc: "#fff6e6" };
  return (
    S.oreille(194, 216, PEAU, { dir: 1, h: 52, l: 21 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["170,130 208,150 212,190 206,216 214,244 232,266 180,300", "216,202! 232,192 250,192 266,206! 250,199 234,200", "288,200! 302,191 316,192 322,204! 304,198"],
      joues: [[244, 240, 16, 7, -10], [313, 234, 8, 6, 10]],
      rose: 0.4,
      dedans:
        // Le dessous du menton, dans l'ombre.
        aplat("190,250 212,276 240,292 268,298 292,290 306,272 330,330 180,330", PEAU.creux) + trait("200,262 216,280 242,294 268,298 290,291", [0.4, 4, 4.6, 4, 0.6]) + trait("228,238 248,246 268,244", [0, 5, 0], PEAU.clair) + trait("226,160 252,150 280,152", [0, 7, 0], PEAU.clair),
    }) +
    S.nezTourne(PEAU, { x: 288, y: 243, dir: 1, type: "fort", e: 0.92 }) +
    S.oeilLibre(240, 210, { ...oeil, dir: 1, l: 19, regard: [4, -1], ouvert: wounded ? 0.42 : 1, cils: 1 }) + S.oeilLibre(305, 208, { ...oeil, dir: -1, l: 14, r: 9, regard: [3, -1], ouvert: wounded ? 0.85 : 1 }) +
    S.levresPleines(281, 268, 24, 9, PEAU, { fuite: 0.5, coin: wounded ? 3 : -3 }) + (wounded ? "" : trait("252,262 249,267 251,272", [0.3, 2.4, 0.3], PEAU.creux)) +
    S.poil(wounded ? "214,196 236,188 254,191 264,197" : "211,194 230,180 252,183 266,194", 10, "#1c1436") + S.poil(wounded ? "322,196 308,190 296,192 289,196" : "323,190 310,181 297,184 288,193", 9, "#1c1436")
  );
}
const cheveux = ({ elite }) => {
  const h = S.alea(7);
  const grain = Array.from({ length: 70 }, () => [188 + h() * 134, 104 + h() * 104, 0.7 + h() * 0.5]);
  return (
    // Une coupe rase, la bordure nette comme un coup de rasoir.
    forme("197,212! 187,190 188,156 206,122 236,104 268,100 300,114 320,142 322,172! 312,152 296,142! 262,138 232,144 215,158! 212,178 205,194! 200,215!", RAS.base, { w: 5, ombre: RAS.ombre, decal: 10, lumiere: RAS.clair, lisere: 4, dedans: S.semis(grain, 1.5, RAS.clair) }) +
    // Boucle d'oreille : un petit rouage.
    trait("192,244 191,250", [3, 3]) + S.rouage(191, 260, elite ? 15 : 12, { dents: 8, w: 3.4 })
  );
};

/** L'étendard en loques, qui claque derrière elle. */
function etendard({ wounded }) {
  const t = TOILE;
  return (
    forme("404,4! 340,30 270,8 196,30 120,14 58,44! 78,66 46,88! 84,100 60,130! 92,134 70,176! 108,166 100,206! 150,190 214,206 286,186 344,204 398,188!", t.base, {
      w: 6, ombre: t.ombre, decal: 14, lumiere: t.clair, lisere: 5,
      dedans: aplat("420,-10! 340,18 270,-4 196,18 120,2 40,34! 40,72! 120,46 196,62 270,40 340,62 420,36!", INDIGO.base) + aplat("420,164! 344,180 286,162 214,182 150,166 60,190! 60,240! 420,240!", INDIGO.base) + aplat("40,60! 120,40 150,46 140,52 60,78!", INDIGO.ombre) + plis(8, "316,20 306,100 320,190", "176,28 164,100 178,196", "372,16 366,90 376,190") + S.rouage(150, 118, 34, { dents: 10, w: 4 }) + aplat("210,120! 226,96 240,112! 236,140 222,150!", "#caa07a"),
    }) + (wounded ? S.accroc(240, 60, { r: 60, e: 1.3, dessous: "#b8662e", fil: "#fff" }) : S.accroc(118, 172, { r: 70, e: 0.7, dessous: "#b8662e", fil: "#fff" }))
  );
}
const hampe = ({ elite }) =>
  forme("396,-10! 410,-10! 428,540! 412,540!", M.bois.base, { ombre: M.bois.ombre, decal: 6, lumiere: M.bois.clair, lisere: 3 }) + [24, 104, 182].map((y) => forme([[393, y, 1], [413, y - 1, 1], [414, y + 13, 1], [394, y + 14, 1]], OR.base, { w: 4, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 })).join("") + (elite ? S.rouage(403, 4, 20, { dents: 9 }) : "");

function tenue(o) {
  const t = { base: "#d9762f", ombre: "#8a3a34", clair: "#ffb469" };
  const acier = { w: 5.5, ombre: A.ombre, lumiere: A.vif, lisere: 5 };
  let s = forme("204,342 150,362 92,396 52,452 36,540 476,540 462,452 420,396 356,360 306,342 256,376", t.base, { w: 6, ombre: t.ombre, decal: 18, lumiere: t.clair, lisere: 5 }) + plis(7, "84,440 76,490 80,540", "430,430 440,480 440,540");
  // Plastron de fantassin, bosselé, réparé.
  s += forme("186,356! 212,392 256,408 302,390 330,354! 352,400 362,470 356,540 154,540 148,470 160,400", A.base, { ...acier, decal: 20, dedans: trait("256,408 262,470 258,540", [3, 5, 3]) + trait("266,420 272,470 268,530", [0, 5, 0], A.vif) + plis(5, "170,430 200,440 226,436", "290,440 320,436 344,420") + aplat("186,470 206,462 214,478 196,488", A.ombre) + trait("188,472 206,466 214,478", [0, 3, 0], A.vif) });
  s += forme("186,342! 206,376 256,394 306,374 328,338! 340,356 312,398 256,418 200,400 172,360", OR.base, { w: 5, ombre: OR.ombre, decal: 8, lumiere: o.elite ? OR.vif : OR.clair, lisere: 4 }) + rivet(196, 378, 4.5, A) + rivet(256, 406, 4.5, A) + rivet(316, 376, 4.5, A);
  // Épaulière à trois lames.
  const lame = (d, k) => forme(d, A.base, { ...acier, decal: k });
  s += lame("56,428 40,470! 100,452 156,458 184,468! 186,440 160,410", 9) + lame("66,392 50,432! 108,416 164,422 192,434! 192,400 166,378", 9) + lame("186,344 142,346 92,366 60,398! 116,386 168,392 200,406! 208,372", 12) + rivet(86, 384, 4.5) + rivet(182, 390, 4.5) + rivet(74, 424, 4.5) + rivet(178, 422, 4.5);
  // Souvenir du bataillon : un brassard aux trois clous.
  s += forme("292,440! 326,430! 330,474! 312,462! 298,480!", INDIGO.base, { w: 4, ombre: INDIGO.ombre, decal: 5 }) + rivet(309, 440, 6);
  if (o.wounded) s += S.fissure("236,440 246,466 230,486 242,512", 5);
  return s;
}

export function veteran_porte_etendard(o = {}) {
  S.dessin();
  return S.portrait(
    o,
    {
      fond: S.fondVif(FONDS.ambre, { elite: o.elite, graine: 23 }),
      cape: etendard(o) + hampe(o),
      corps: S.cou(PEAU, 0.95),
      tenue: tenue(o),
      tete: tete(o),
      cheveux: cheveux(o),
      arme: forme("382,434 430,440 472,484 488,560 376,560 362,500", "#d9762f", { ombre: "#8a3a34", decal: 14, lumiere: "#ffb469", lisere: 5 }) + forme("372,474! 420,462 470,486! 474,512! 420,490 370,500!", M.cuir.base, { w: 4.5, ombre: M.cuir.ombre, decal: 6 }) + place(S.poing({ doigts: PEAU, dos: { base: "#8a5540", ombre: "#5a2f35", clair: "#c08361" } }), { x: 415, y: 418, r: -2, e: 1 }),
      blessure: o.wounded ? S.noeud(192, 158, { dir: 1, e: 0.76 }) + S.bande("190,164 224,142 272,134 320,150", 23) + S.pansement(238, 252, { r: -20 }) : "",
      eclat: S.etincelle(120, 390, 16),
    },
    { incline: -4 },
  );
}
