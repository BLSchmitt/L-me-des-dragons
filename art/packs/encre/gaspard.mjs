// Gaspard, le bouclier : un colosse de face, la tête petite sur des épaules immenses. Neuf encoches, neuf amis sauvés.
import * as S from "./style.mjs";
const { aplat, CHEVEUX, FONDS, forme, M, PEAUX, place, rivet, trait, traits } = S;

const PEAU = { ...PEAUX.claire, base: "#ffc9a4", ombre: "#e48f74", creux: "#b55f58", clair: "#ffeed6", joue: "#ff7a66" };
const ROUX = CHEVEUX.roux;
const A = M.acier;
const OR = M.laiton;
const BLEU = { base: "#486a9c", ombre: "#2a3868", clair: "#86aede" };
const BRIQUE = { base: "#dc5a3c", ombre: "#8e2c42", clair: "#ff9a6e" };

const CRANE = "256,128 218,134 194,160 188,196 190,226 186,252! 190,280 212,304 256,314 300,304 322,280 326,252! 322,226 324,196 318,160 294,134";
function tete({ wounded }) {
  return (
    S.oreille(188, 222, PEAU, { dir: 1, h: 50, l: 22 }) + S.oreille(324, 222, PEAU, { dir: -1, h: 50, l: 22 }) +
    S.tetePeau(CRANE, PEAU, {
      ombres: ["160,120 206,160 206,200 200,230 214,262 200,300 160,310", "206,214! 220,202 238,204 248,216! 236,210 220,210", "264,216! 276,203 294,202 306,213! 292,209 276,210", "190,280 230,300 300,296 326,270 326,330 180,330"],
      joues: [[212, 248, 16, 9], [300, 248, 16, 9]],
      rose: 0.55,
      dedans: aplat("262,136 292,142 308,164 300,170 284,154 262,148", PEAU.clair) + S.ellipse(309, 180, 4, 6, PEAU.clair, -20) + trait("226,170 256,164 288,170", [0.3, 2.2, 0.3], PEAU.creux) + trait("236,180 256,176 278,181", [0.3, 1.8, 0.3], PEAU.creux) + traits(1.8, "200,226 208,224", "201,233 210,230", "314,226 305,224", "313,233 303,230"),
    }) +
    S.oeilLibre(226, 219, { dir: 1, l: 14, h: 8, b: 6, coin: 3, r: 7.6, iris: ["#4f86c0", "#1f2a5c", "#bfe6ff"], peau: PEAU, regard: [1, 0], ouvert: wounded ? 0.4 : 0.95, poche: 1, cil: 1.1 }) +
    S.oeilLibre(287, 219, { dir: -1, l: 14, h: 8, b: 6, coin: 3, r: 7.6, iris: ["#4f86c0", "#1f2a5c", "#bfe6ff"], peau: PEAU, regard: [1, 0], ouvert: wounded ? 0.85 : 0.95, poche: 1, cil: 1.1 })
  );
}
/** La moustache d'abord, le reste ensuite. */
function pilosite({ wounded }) {
  const c = ROUX;
  const cote = (k) => {
    const q = (s) => S.pts(s).map((p) => ({ ...p, x: 256 + k * p.x }));
    const bout = wounded && k > 0 ? "-4,254! 24,244 52,254 76,276 96,300! 92,322 104,344! 78,338 60,322 40,302 16,290 -4,278!" : "-4,254! 24,244 52,252 78,268 104,266 118,246! 128,274 114,300 84,308 56,300 30,294 -4,280!";
    return [q(bout), traits(3, q("14,258 40,264 70,284 96,288"), q("12,270 36,280 62,294")) + trait(q("20,252 50,262 80,278"), [0, 4, 0], c.clair)];
  };
  const [g, d] = [cote(-1), cote(1)];
  // Les deux moitiés sont soudées : un seul trait autour, une fente fine au milieu.
  const moustache = S.contour(g[0], { w: 5.5 }) + S.contour(d[0], { w: 5.5 }) + [g, d].map(([f, plume]) => forme(f, c.base, { w: 0, ombre: c.ombre, decal: 10, lumiere: c.clair, lisere: 5, dedans: plume })).join("") + trait("256,258 255,270 256,284", [1.4, 3, 0.6]);
  return (
    // Menton sous la moustache.
    trait("238,302 256,306 274,302", [0.4, 2.6, 0.4], PEAU.creux) + moustache +
    S.nezFace(PEAU, { x: 256, y: 252, l: 18, h: 36, type: "rond", w: 1.2 }) + S.ellipse(258, 243, 12, 7, PEAU.joue) + S.ellipse(263, 239, 4.6, 2.8, "#ffe4d4") +
    S.poil(wounded ? "202,204 218,198 236,203 248,210" : "200,201 216,190 238,196 249,206", 15, c.ombre, [0.4, 1, 1, 0.7, 0.2]) + S.poil(wounded ? "264,210 276,201 296,197 312,204" : "263,206 274,194 296,188 313,199", 15, c.ombre, [0.2, 0.7, 1, 1, 0.4]) + trait(wounded ? "208,201 220,197 234,201" : "206,197 218,190 236,195", [0.5, 6, 0.5], c.base) + trait(wounded ? "276,199 296,195 306,200" : "274,193 296,187 307,193", [0.5, 6, 0.5], c.base)
  );
}

function corps(o) {
  const b = BLEU;
  let s = forme("210,268 170,286 108,296 54,326 22,384 8,470 6,560 506,560 504,470 490,384 460,326 406,296 342,286 302,268 256,300", b.base, { w: 6, ombre: b.ombre, decal: 24, lumiere: b.clair, lisere: 6 });
  // Gambison piqué.
  s += traits(4, "150,300 136,380 140,560", "366,300 380,380 378,560", "60,330 40,420 40,560", "452,330 474,420 474,560") + S.repete(rivet(256, 420, 5), ...[[-60, 0], [60, 0], [0, 60], [120, 0], [120, 60], [60, 60], [180, 0], [180, 60]].map(([x, y]) => ({ x, y })));
  s += forme("188,276! 166,306 186,340 256,358 326,340 346,306 324,276! 306,312 256,326 206,312", M.cuir.base, { w: 5.5, ombre: M.cuir.ombre, decal: 10, lumiere: M.cuir.clair, lisere: 4 }) + rivet(196, 326, 5) + rivet(316, 326, 5);
  // Épaulière d'acier.
  s += forme("352,302 412,300 464,330 496,390! 450,384 396,386 352,398! 340,350", A.base, { w: 6, ombre: A.ombre, decal: 16, lumiere: A.vif, lisere: 6 }) + rivet(368, 376, 5) + rivet(472, 371, 5) + S.rouage(420, 344, 22, { dents: 9 });
  if (o.wounded) s += S.accroc(430, 440, { r: -20, e: 1.5 });
  return s;
}

/** Le bouclier rond : bois peint, cerclage d'acier, neuf encoches dans le bord. */
function bouclier({ wounded }) {
  const R = 138, x = 142, y = 446;
  const sur = (deg, r) => [x + Math.cos((deg * Math.PI) / 180) * r, y + Math.sin((deg * Math.PI) / 180) * r];
  // Le contour lui-même est entamé, neuf fois.
  const E = [-196, -174, -152, -130, -108, -86, -64, -42, -20];
  const contour = [];
  for (let d = -210; d < 150; d += 5) {
    const e = E.find((k) => Math.abs(k - d) <= 5);
    if (e === undefined) contour.push([...sur(d, R), 1]);
    else if (contour.at(-1)?.[3] !== e) contour.push([...sur(e - 4.6, R), 1, e], [...sur(e - 0.6, R - 17), 1, e], [...sur(e + 3.8, R), 1, e]);
  }
  const quart = (a0, a1) => [[x, y, 1], ...Array.from({ length: 7 }, (_, i) => sur(a0 + ((a1 - a0) * i) / 6, 108).concat(i % 6 === 0 ? 1 : 0))];
  return (
    forme(contour, A.base, { w: 6.5, ombre: A.ombre, decal: 14, lumiere: A.vif, lisere: 6 }) + S.contour(S.ovale(x, y, 108, 108, 0, 14), { w: 4 }) +
    forme(S.ovale(x, y, 108, 108, 0, 14), "#fff0d2", { w: 0, ombre: "#d8a582", decal: 14, dedans: aplat(quart(-90, 0), BRIQUE.base) + aplat(quart(90, 180), BRIQUE.base) + traits(2.6, "86,320 86,580", "198,320 198,580") + traits(5, "142,320 142,580", "20,446 280,446") + trait("54,480 70,506 92,526", [0, 6, 0], "#ffffff") + (wounded ? S.fissure("230,372 208,398 216,414 186,432", 7) : "") }) +
    S.repete(rivet(...sur(-163, 119), 4.6), ...[-119, -75, -31, 10, 160, 120].map((d) => ({ x: sur(d, 119)[0] - sur(-163, 119)[0], y: sur(d, 119)[1] - sur(-163, 119)[1] }))) +
    forme(S.ovale(x, y, 40, 40, 0, 12), OR.base, { w: 5.5, ombre: OR.ombre, decal: 12, lumiere: OR.clair, lisere: 6 }) + S.ellipse(x + 12, y - 14, 9, 6, OR.vif, 40)
  );
}

export function veteran_bouclier(o = {}) {
  S.dessin();
  const main = { base: PEAU.base, ombre: PEAU.ombre };
  // Quatre gros doigts passés par-dessus le bord.
  const doigt = (x, y, r) => place(forme("-13,-20 0,-28 13,-20 14,14 8,26 -8,26 -14,14", main.base, { w: 5, ombre: main.ombre, decal: 6 }), { x, y, r });
  return S.portrait(o, {
    fond: S.fondVif(FONDS.ardoise, { elite: o.elite, graine: 29 }),
    corps: forme("184,220 178,300 150,330 362,330 334,300 328,220", PEAU.base, { w: 5, ombre: PEAU.creux, decal: 0, dedans: aplat("170,220 200,300 256,322 320,300 340,250 340,340 150,340", PEAU.ombre) }),
    tenue: corps(o),
    tete: tete(o),
    cheveux: pilosite(o),
    arme: bouclier(o) + doigt(238, 352, 48) + doigt(254, 374, 56) + doigt(266, 399, 66) + doigt(272, 426, 78),
    blessure: o.wounded ? S.bande("192,176 226,152 272,146 318,168", 25) + S.noeud(320, 170, { dir: -1, e: 0.74 }) + S.pansement(238, 142, { r: 30, e: 1.1 }) : "",
    eclat: S.etincelle(166, 420, 18) + S.etincelle(300, 150, 16),
  });
}
