// Octavie, l'horlogère : soixante ans, de face. Le temps lui obéit un peu, et elle trouve cela très drôle.
import * as S from "./style.mjs";
const { PEAUX, M, FONDS, ENCRE, forme, trait, traits, aplat, place, plis, rivet } = S;

const PEAU = PEAUX.mate;
const CH = { base: "#b9b9d2", ombre: "#6c6a98", clair: "#f0f0fb" };
const OR = M.laiton;
const PRUNE = { base: "#7a3a9c", ombre: "#43205f", clair: "#c07ee8" };
const NACRE = { base: "#fff3ea", ombre: "#cfb0cc", clair: "#ffffff" };

const FACE = "256,124 212,128 186,156 180,196 185,226 182,250 194,280 222,306! 256,316 290,306! 318,280 330,250 327,226 332,196 326,156 300,128";

function tete({ wounded }) {
  const oeil = { peau: PEAU, iris: ["#a86a3a", "#2c1840", "#f0b878"] };
  return (
    S.oreille(182, 230, PEAU, { dir: 1, h: 48, l: 17 }) + S.oreille(330, 230, PEAU, { dir: -1, h: 48, l: 17 }) +
    S.tetePeau(FACE, PEAU, {
      ombres: ["160,130 200,170 198,220 204,256 226,292 250,322 160,320", "202,212! 216,200 238,202 250,216! 236,209 216,209", "186,150 220,136 256,150 292,136 328,156 330,176 296,154 256,168 216,154 188,178"],
      joues: [[212, 258, 17, 8, 6], [302, 260, 17, 8, -6]],
      rose: 0.45,
      dedans:
        trait("234,262 222,274 220,290", [0.3, 2.6, 0.3], PEAU.creux) + trait("278,262 290,274 292,290", [0.3, 2.6, 0.3], PEAU.creux) + traits(1.8, "194,228 204,226", "193,235 204,232", "195,242 205,238") + trait("230,176 256,172 284,177", [0.3, 2, 0.3], PEAU.creux) + trait("204,244 218,248 234,244", [0.2, 2, 0.2], PEAU.creux),
    }) +
    S.nezFace(PEAU, { x: 256, y: 259, l: 13, h: 38 }) +
    S.oeilLibre(222, 223, { ...oeil, dir: 1, l: 17, h: 8.5, b: 6.5, coin: 2, r: 8.6, regard: [1, 0], ouvert: wounded ? 0.45 : 1, cils: 1 }) +
    // Le monocle : l'œil y paraît deux fois plus curieux.
    S.contour(S.ovale(291, 224, 32, 32, 0, 12), { w: 5 }) + forme(S.ovale(291, 224, 32, 32, 0, 12), OR.base, { w: 0, ombre: OR.ombre, decal: 6, lumiere: OR.vif, lisere: 4 }) + S.cercle(291, 224, 25.5, ENCRE) +
    S.dedans(S.ovale(291, 224, 24, 24, 0, 12), S.cercle(291, 224, 25, "#ffe0c4") + S.oeilLibre(290, 226, { ...oeil, dir: -1, l: 21, h: 15, b: 12, coin: 1, r: 13.5, regard: [0, 0], ouvert: wounded ? 0.85 : 1 }) + aplat("262,226 276,202 284,200 266,236", "#ffffff", 'opacity=".6"') + trait("300,244 308,238 313,228", [0, 4, 0], "#ffffff")) +
    (wounded ? S.fissure("310,204 298,216 306,226 296,238", 4, "#fff") : "") +
    S.levresPleines(254, 285, wounded ? 18 : 22, 6.5, PEAU, { coin: wounded ? 3 : -5, couleur: "#b0406e" })
  );
}
/** Grand chignon, deux aiguilles d'horloge plantées dedans. */
function cheveux({ wounded }) {
  // Une aiguille de minutes en guise d'épingle : longue tige, fer de lance ajouré.
  const aiguille = (x, y, r, l) => place(forme([[-3.6, 0, 1], [3.6, 0, 1], [3, -l + 46, 1], [13, -l + 30], [0, -l, 1], [-13, -l + 30], [-3, -l + 46, 1]], OR.base, { w: 4.5, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 }) + S.cercle(0, -l + 30, 3.4, ENCRE) + S.contour(S.ovale(0, 0, 9), { w: 4 }) + S.cercle(0, 0, 9, OR.base) + S.cercle(2, -3, 3, OR.vif), { x, y, r });
  return (
    aiguille(180, 118, 64, 212) +
    S.chevelure({
      couleurs: CH, fin: 1.4,
      masse: "184,222! 172,186 180,142 212,114 256,104 300,114 332,142 340,186 328,222! 326,188 310,160 284,146 256,152 228,146 202,160 186,188",
      meches: [
        ["230,110 208,82 222,46 256,38", 38], ["282,110 306,84 294,48 258,38", 38], ["240,106 232,76 256,56 284,66", 32], ["274,106 264,88 246,80 230,88", 26],
        ["262,112 230,118 196,142 180,206", 34], ["250,112 282,118 316,142 332,206", 34], ["256,124 232,136 206,158 194,194", 26], ["258,124 280,136 306,158 318,194", 26],
      ],
    }) +
    S.poil(wounded ? "196,206 212,200 230,204 242,210" : "196,204 214,190 232,192 244,201", 8, "#6c6a98") + S.poil(wounded ? "272,196 288,188 306,188 318,196" : "270,186 288,176 308,178 322,188", 8, "#6c6a98") +
    // Chaînette du monocle.
    `<path d="${S.chemin("322,232 344,262 340,306 312,350", false)}" fill="none" stroke="${ENCRE}" stroke-width="6"/><path d="${S.chemin("322,232 344,262 340,306 312,350", false)}" fill="none" stroke="${OR.clair}" stroke-width="3" stroke-dasharray="5 3"/>`
  );
}

function tenue(o) {
  const p = PRUNE;
  let s = forme("208,344 160,366 108,392 72,444 56,540 456,540 440,444 404,392 352,366 304,344 256,376", p.base, { w: 6, ombre: p.ombre, decal: 20, lumiere: p.clair, lisere: 5 }) + plis(7, "134,420 118,474 118,540", "380,420 396,474 394,540");
  // Tablier d'atelier, poche à outils.
  s += forme("190,440! 256,452 322,440! 342,540 170,540", M.cuir.base, { w: 5, ombre: M.cuir.ombre, decal: 12, lumiere: M.cuir.clair, lisere: 4 }) + trait("196,450 256,462 316,450", [1.8, 1.8], M.cuir.clair) + rivet(200, 448, 5.5) + rivet(312, 448, 5.5);
  // Col de dentelle haut et jabot ; un cadran en guise de camée.
  s += forme(S.festons("196,336! 178,366! 200,396! 230,412! 256,418! 284,412! 312,396! 334,366! 316,336! 296,358! 256,368! 216,358!", 0.3), NACRE.base, { w: 5, ombre: NACRE.ombre, decal: 10, dedans: plis(4, "210,364 206,380 212,390", "236,376 234,394 240,404", "276,376 280,394 276,404", "302,364 308,380 302,390") });
  s += forme("204,318! 200,346 226,362 256,366 286,362 312,346 308,318! 290,340 256,350 222,340", NACRE.base, { w: 4.5, ombre: NACRE.ombre, decal: 7 }) + S.montre(256, 392, 22, { anneau: false, heure: [3, 0] });
  if (o.wounded) s += S.accroc(112, 460, { r: 24, e: 1.2 }) + S.accroc(400, 450, { r: -20, e: 0.9 });
  return s;
}
/** Les montres à gousset qui tournent autour d'elle, sur une orbite de lumière. */
const orbite = () => `<ellipse cx="256" cy="196" rx="212" ry="150" transform="rotate(-14 256 196)" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/>`;
const montres = ({ wounded }) =>
  place(S.montre(0, 0, 34, { heure: [4, 40] }), { x: 78, y: 190, r: wounded ? 30 : -16 }) + place(S.montre(0, 0, 25, { heure: [8, 20], m: M.cuivre }), { x: 134, y: 78, r: 14 }) + place(S.montre(0, 0, 38, { heure: [1, 50] }), { x: 428, y: 124, r: wounded ? -34 : 18 }) + place(S.montre(0, 0, 25, { heure: [6, 10], m: M.acier }), { x: 452, y: 270, r: -12 });

export function veteran_horlogere(o = {}) {
  S.dessin();
  return S.portrait(o, {
    fond: S.fondVif(FONDS.lilas, { elite: o.elite, graine: 41, montre: 0.7 }) + orbite(),
    corps: S.cou(PEAU, 0.8),
    tenue: tenue(o),
    tete: tete(o),
    cheveux: cheveux(o),
    accessoire: montres(o),
    arme:
      // La main qui mène la danse.
      forme("70,452 62,500 60,560 146,560 140,500 124,448", PRUNE.base, { ombre: PRUNE.ombre, decal: 12, lumiere: PRUNE.clair, lisere: 5 }) + forme(S.festons("62,452! 84,440! 108,440! 130,450! 130,470! 106,476! 84,476! 60,470!", 0.3), NACRE.base, { w: 4.5, ombre: NACRE.ombre, decal: 6 }) +
      place(S.mainOuverte({ m: PEAU, griffe: 0.7 }), { x: 94, y: 402, r: -6, ex: 0.92, ey: 0.92 }) + place(S.montre(0, 0, 21, { heure: [11, 55] }), { x: 96, y: 292, r: 8 }),
    blessure: o.wounded ? S.bande("184,176 220,154 292,154 328,176", 22) + S.pansement(214, 262, { r: -20 }) : "",
    eclat: S.etincelle(313, 200, 13) + S.etincelle(456, 88, 18) + S.etincelle(54, 128, 12),
  });
}
