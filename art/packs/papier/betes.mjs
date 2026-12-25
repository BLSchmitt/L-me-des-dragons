// Les bandes à poil : les gnolls pillards et la meute.
import {
  P, clair, courbe, dans, disque, feuille, fuseau, grosOeil, herbe, lame, meches, mix, plaque, poser, rocher, ruban, sangle, sombre, tissu, volume,
} from "./style.mjs";
import { cadrer, cercle, dents, doigts, membre, monter, pelage, pied, plis, pogne, solOmbre } from "./bestiaire.mjs";

/** Une tête de gnoll tournée vers la gauche, autour de (0, 0), haute d'environ 200 (sans les oreilles). */
function teteGnoll({ fauve = "#e0914e", brun = "#6e4338", creme = "#f5d9ab", yeux = {}, oreilleG = 1, oreilleD = 1, criniere = true, gueule = "rire", dessus = "", taches: nt = 9 } = {}) {
  const ROSE = "#e88f86";
  const oreille = (dents_) => volume(dents_ ? "M-22 10C-34 -40 -14 -92 22 -112L30 -76L52 -106C70 -84 76 -40 58 6Z" : "M-22 10C-36 -46 -12 -100 24 -114C62 -96 78 -44 58 6Z", fauve, { h: 2, dx: -5, dy: -5, t: 0.24 }) + feuille(dents_ ? "M-6 2C-14 -34 -2 -68 18 -84L28 -58L46 -76C56 -56 56 -26 44 0Z" : "M-6 2C-16 -38 0 -76 22 -88C48 -74 56 -32 44 0Z", ROSE, 1);
  const TETE = courbe([[6, -92], [48, -82], [80, -48], [90, -4], [112, 22], [88, 38], [94, 62], [62, 66], [36, 88], [-10, 96], [-52, 82], [-72, 48], [-84, 10], [-78, -38], [-46, -78]], true, 0.35);
  const taches = feuille([[62, -30, 9, 7], [76, 2, 7, 6], [60, 22, 7, 5], [78, 34, 6, 5], [46, -58, 8, 6], [12, -76, 8, 6], [-24, -72, 7, 5], [44, 56, 7, 5], [84, -14, 5, 4]].slice(0, nt).map(([x, y, a, b]) => disque(x, y, a, b)).join(""), sombre(fauve, 0.42), 0);
  const cr = criniere ? meches([[30, -78, 6, -146, 32, -6], [44, -74, 44, -152, 32, 0], [58, -62, 84, -132, 30, 6], [68, -46, 114, -98, 30, 10], [76, -26, 128, -56, 28, 10], [80, -4, 128, -14, 26, 8]], brun, 2) : "";
  const machoire = gueule === "rire" ? feuille("M-108 34C-70 58 -10 60 46 34C50 82 10 112 -34 112C-76 110 -104 80 -108 34Z", "#5d2338", 1) + dans("M-108 34C-70 58 -10 60 46 34C50 82 10 112 -34 112C-76 110 -104 80 -108 34Z", feuille(disque(-34, 112, 34, 22), "#f08a86", 0)) + dents([[-88, 46, 10, 22, -2], [-58, 52, 8, 13], [-18, 52, 8, 14], [18, 44, 11, 22, 2]], "#fff8ea", 1) + dents([[-66, 104, 9, -18], [-6, 108, 9, -18]], "#fff8ea", 0) : volume(courbe([[-104, 50], [-60, 66], [0, 62], [44, 44], [30, 82], [-20, 96], [-76, 88]]), creme, { h: 1, dx: -4, dy: -4 }) + dents([[-80, 62, 10, -20, -2], [10, 62, 11, -22, 2]], "#fff8ea", 1);
  const museau =
    volume("M-26 -6C6 -8 28 14 46 30C52 46 34 60 8 58C-20 66 -56 68 -84 60C-112 60 -128 42 -118 24C-104 8 -62 -4 -26 -6Z", creme, { h: 2, dx: -5, dy: -5, t: 0.18 }) + feuille([[-6, 38], [4, 46], [-16, 48]].map(([x, y]) => disque(x, y, 2.6)).join(""), sombre(creme, 0.5), 0) +
    volume("M-86 2C-66 -2 -52 6 -54 20C-56 34 -76 40 -92 36C-110 34 -122 22 -118 12C-112 4 -100 2 -86 2Z", "#4a3150", { h: 1, dx: -3, dy: -4, t: 0.3 }) + feuille(fuseau(-108, 13, -86, 9, 7, -2), "#a58bb0", 0);
  const o = { iris: "#f2b233", rg: 26, rd: 30, ouvert: [0.72, 0.72], penche: [7, -8], regard: [-7, 3], ...yeux };
  const lesYeux = grosOeil({ x: -44, y: -26, r: o.rg, iris: o.iris, teint: clair(fauve, 0.2), ouvert: o.ouvert[0], penche: o.penche[0], regard: o.regard, pupille: 0.42, poche: false, irisTaille: 0.58 }) + grosOeil({ x: 24, y: -30, r: o.rd, iris: o.iris, teint: clair(fauve, 0.2), ouvert: o.ouvert[1], penche: o.penche[1], regard: o.regard, pupille: 0.42, poche: false, irisTaille: 0.58 });
  const sourcils = feuille(fuseau(-76, -62 - o.penche[0], -14, -46 + o.penche[0] * 0.8, 14, -6) + fuseau(-6, -52 - o.penche[1] * 0.8, 62, -68 + o.penche[1], 15, -8), brun, 1);
  return cr + poser(oreille(oreilleG === 2), -50, -66, -24, [-0.82, 0.86]) + volume(TETE, fauve, { h: 2, dx: -7, dy: -7, t: 0.22, dessus: taches }) + poser(oreille(oreilleD === 2), 40, -60, 16, 1) + machoire + museau + lesYeux + sourcils + dessus;
}

/** Trois gnolls : le chef et son étendard, le guetteur perché, le petit au jambon. */
export function gnolls() {
  const BRUN = "#6e4338";
  const tachesCorps = (l, c) => feuille(l.map(([x, y, a, b]) => disque(x, y, a, b)).join(""), sombre(c, 0.4), 0);
  // ---------------- le chef, pieds en (0, 0)
  const chef = (() => {
    const F = "#d98444";
    const etendard = poser(volume(plaque(-7, -430, 14, 480, 6), P.bois, { h: 2, dx: -3, dy: 0, t: 0.28 }) + tissu("M6 -418C46 -430 80 -402 120 -416L106 -376L124 -340L104 -318L112 -286C80 -276 46 -300 6 -288Z", "#b34a5c", [], { h: 2 }) + feuille(disque(62, -340, 17, 14) + disque(38, -362, 7.5, 9) + disque(55, -372, 7.5, 9) + disque(73, -371, 7.5, 9) + disque(88, -358, 7.5, 9), "#fff0d6", 1) + volume(courbe([[-22, -438], [-24, -466], [0, -484], [24, -466], [22, -438], [10, -426], [-10, -426]]), "#f7ead6", { h: 2, dx: -3, dy: -4 }) + feuille(disque(-9, -456, 6) + disque(9, -456, 6) + "M0 -448L-3 -441H3Z", "#5d3f52", 0) + plis([[-6, -436, -6, -427, 2.4, 0], [0, -436, 0, -427, 2.4, 0]], "#5d3f52"), 118, -110, 7);
    const jam = [[-44, 0], [48, 0]].map(([x, y], i) => membre([[x * 0.9, -112], [x * 1.25, -70], [x * 0.9, -30]], [68, 56, 36], i ? sombre(F, 0.1) : F, { h: 2 }) + pied(x, y + 4, 1.25, F)).join("");
    const c = courbe([[-88, -110], [-104, -190], [-84, -262], [-20, -296], [52, -290], [104, -250], [112, -180], [88, -108], [0, -88]]);
    const corps = volume(c, F, { h: 3, dx: -10, dy: -9, t: 0.24 }) + meches([[-46, -272, -62, -200, 44, 4], [-20, -270, -26, -180, 46, 3], [10, -272, 12, -176, 48, 0], [38, -272, 46, -196, 44, -4]], "#f5d9ab", 1) + tachesCorps([[74, -214, 10, 8]], F);
    const gilet = tissu("M-58 -286C-104 -266 -114 -200 -96 -108H-40C-54 -170 -56 -230 -34 -280Z", "#7a5a94", [[-78, -240, -72, -120, 12, -4]], { h: 2 }) + tissu("M60 -290C108 -266 122 -200 98 -106H36C54 -170 54 -230 36 -282Z", "#7a5a94", [[84, -240, 74, -120, 12, 4]], { h: 2 });
    const pagne = tissu("M-94 -122C-40 -100 44 -100 100 -124L112 -52L78 -66L60 -36L28 -62L0 -34L-30 -60L-58 -36L-76 -64L-106 -52Z", "#a9553f", [[-40, -108, -44, -52, 11, 3], [40, -108, 46, -52, 11, -3]], { h: 2 }) + sangle([[-96, -120], [-40, -100], [40, -100], [102, -122]], 22, { boucle: 1 }) + feuille(ruban([[-70, -276], [10, -196], [94, -132]], 20), P.cuir, 1);
    const os = poser(volume(plaque(-34, -6, 68, 12, 5), "#fff3df", { h: 1, dx: -2, dy: -2 }) + feuille([[-36, -7], [-36, 7], [36, -7], [36, 7]].map(([x, y]) => disque(x, y, 9)).join(""), "#fff3df", 1), 40, -96, -18);
    const tt = poser(teteGnoll({ fauve: F, oreilleD: 2, dessus: os }), -26, -344, -3, 0.96);
    return jam + corps + gilet + pagne + membre([[96, -254], [148, -212], [130, -154]], [62, 54, 42], F, { h: 2 }) + etendard + pogne({ x: 124, y: -140, angle: 8, taille: 1.02, peau: mix(F, BRUN, 0.2) }) + tt + membre([[-92, -224], [-150, -184], [-112, -134]], [56, 50, 42], F, { h: 2 }) + cercle(-126, -154, 46, 17, P.cuir, 128) + pogne({ x: -98, y: -122, angle: 70, taille: 0.9, cote: -1, peau: mix(F, BRUN, 0.2) });
  })();
  // ---------------- le guetteur : maigre, long cou, longue-vue de travers, perché sur une caisse
  const guetteur = (() => {
    const F = "#b98c86";
    const caisse = volume(plaque(-62, -92, 128, 92, 5), "#b98455", { h: 3, dx: -5, dy: -6, t: 0.26 }) + plis([[-54, -60, 58, -58, 4, 0], [-54, -30, 58, -28, 4, 0]], sombre("#b98455", 0.36)) + feuille(plaque(-62, -92, 14, 92, 2) + plaque(52, -92, 14, 92, 2), sombre("#b98455", 0.2), 0);
    const jam = [[-24, -92], [26, -92]].map(([x, y], i) => membre([[x * 0.7, -196], [x * 1.05, -156], [x, -112]], [40, 34, 26], i ? sombre(F, 0.1) : F, { h: 2 }) + pied(x, y + 2, 0.9, F)).join("");
    const c = courbe([[-42, -188], [-50, -240], [-36, -296], [6, -314], [46, -292], [54, -236], [44, -186], [0, -176]]);
    const gilet = tissu("M-44 -300C-20 -286 26 -286 48 -302L58 -240L48 -172L26 -188L4 -166L-20 -188L-46 -172L-54 -240Z", "#4f8d92", [[-10, -290, -14, -190, 10, 3]], { h: 2 }) + feuille(ruban([[-50, -206], [0, -194], [54, -208]], 14), P.cuir, 1);
    const cou = membre([[4, -300], [-6, -344], [-14, -376]], [44, 38, 40], F, { h: 2 });
    const foulard = volume("M-42 -318C-20 -300 26 -300 46 -320L50 -292C22 -272 -22 -272 -48 -290Z", "#e0b34f", { h: 2, dx: -3, dy: -4 }) + feuille(lame(42, -306, 92, -272, 22, -6), "#e0b34f", 1);
    const tt = poser(teteGnoll({ fauve: F, brun: "#4f3b52", taches: 5, oreilleG: 1, yeux: { rg: 24, rd: 27, ouvert: [1, 0.9], penche: [-2, -4], regard: [-8, 0] }, gueule: "clos" }), -16, -422, 2, 0.76);
    const vue = poser(volume(plaque(-34, -13, 52, 26, 4), P.cuir, { h: 2, dx: -2, dy: -4 }) + volume(plaque(-86, -16, 56, 32, 4), P.laiton, { h: 1, dx: -2, dy: -4 }) + feuille(disque(-88, 0, 6, 16), "#cfeef2", 0), -76, -446, -4);
    return caisse + jam + membre([[44, -280], [74, -230], [40, -196]], [34, 28, 22], sombre(F, 0.08), { h: 2 }) + volume(c, F, { h: 2 }) + cou + gilet + foulard + tt + vue + membre([[-40, -282], [-86, -330], [-76, -406]], [34, 28, 22], F, { h: 2 }) + pogne({ x: -80, y: -424, angle: 84, taille: 0.62, peau: mix(F, BRUN, 0.2) });
  })();
  // ---------------- le petit : une casserole pour casque, un jambon plus gros que lui
  const petit = (() => {
    const F = "#efc079";
    const jam = [[-34, 0], [34, 0]].map(([x, y], i) => membre([[x * 0.8, -84], [x * 1.3, -54], [x, -26]], [50, 42, 28], i ? sombre(F, 0.1) : F, { h: 2 }) + pied(x, y + 2, 1.0, F)).join("");
    const corps = volume(courbe([[-62, -72], [-70, -130], [-44, -178], [10, -188], [56, -168], [70, -120], [58, -70], [0, -58]]), F, { h: 3 }) + meches([[-20, -176, -30, -110, 36, 3], [4, -178, 6, -100, 38, 0], [26, -174, 34, -112, 36, -3]], "#f8e0b4", 1) + tissu("M-66 -86C-24 -68 30 -68 66 -88L74 -40L48 -50L28 -26L2 -48L-24 -26L-44 -50L-72 -40Z", "#c2566a", [], { h: 2 }) + feuille(ruban([[-68, -86], [0, -68], [68, -88]], 12), P.cuir, 1);
    const casserole = poser(volume("M-74 6C-78 -40 -56 -66 0 -68C56 -66 78 -40 74 6Z", P.cuivre, { h: 2, dx: -6, dy: -6, t: 0.26 }) + feuille(ruban([[-78, 4], [0, 14], [78, 4]], 14), clair(P.cuivre, 0.2), 1) + volume(plaque(70, -10, 84, 15, 7), P.fer, { h: 1, dx: -2, dy: -3 }) + feuille(disque(144, -2, 4), "#2c2448", 0), -2, -66, -4, [-1, 1]);
    const tt = poser(teteGnoll({ fauve: F, criniere: false, taches: 5, oreilleD: 1, yeux: { rg: 30, rd: 34, ouvert: [1, 1], penche: [0, 0], regard: [-6, 0] }, dessus: casserole }), -8, -238, 4, 0.8);
    const jambon = poser(volume(plaque(-9, -96, 18, 54, 7), "#fff1da", { h: 2, dx: -3, dy: -1 }) + volume(disque(-9, -98, 12) + disque(10, -98, 12), "#fff1da", { h: 1, dx: -2, dy: -3 }) + volume("M-20 -58C-44 -22 -64 10 -52 50C-40 86 40 86 52 50C64 10 44 -22 20 -58Z", "#d9705f", { h: 3, dx: -8, dy: -6, t: 0.24 }) + feuille(fuseau(-30, -2, -22, 54, 12, 7), "#ffc0a4", 0) + feuille("M22 24A17 17 0 0 0 54 34L58 14C48 8 32 10 22 24Z", "#ffe3cf", 0), -66, -110, -30);
    return jam + membre([[54, -160], [84, -118], [30, -98]], [40, 34, 28], sombre(F, 0.06), { h: 2 }) + corps + jambon + tt + doigts(-18, -114, -6, mix(F, BRUN, 0.15), { l: 34 }) + membre([[-54, -158], [-104, -140], [-106, -92]], [38, 32, 26], F, { h: 3 }) + doigts(-98, -92, -10, mix(F, BRUN, 0.15), { l: 30, e: 13 });
  })();
  return monter([
    ["ombre", solOmbre(330, 290)], ["arriere", poser(guetteur, 154, 602, 0, 0.88)], ["corps", poser(chef, 348, 600, 0, 0.97)], ["avant", poser(petit, 532, 608, 0, 0.92) + herbe(436, 610, 0.7)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** La meute : la grise mène, le lilas hurle à la lune, le sombre attend, et le petit a volé un cor de chasse. */
export function loups() {
  const [GRIS, LILAS, NUIT, ROUX] = ["#8b9ac6", "#b9a9d2", "#626da6", "#d9b9b4"];
  const PALE = "#eceaf8";
  const patteL = (pts, e, c, [x, y], t = 1) => membre(pts, e, c, { h: 2, dx: -5, dy: -3, t: 0.22 }) + poser(volume("M-34 2C-44 -2 -42 -20 -28 -24C-14 -28 8 -28 16 -20C22 -12 20 0 16 2Z", c, { h: 1, dx: -3, dy: -4 }) + plis([[-26, -10, -26, 1, 3, 0], [-13, -10, -13, 1, 3, 0]], sombre(c, 0.4)), x, y, 0, t);
  const oeilL = (x, y, t, a = 0) => poser(feuille("M-15 -3C-6 -12 8 -12 15 2C6 8 -8 8 -15 -3Z", "#33254f", 0) + feuille("M-11 -2C-4 -9 6 -8 11 2C4 6 -6 5 -11 -2Z", "#ffc94a", 0) + feuille(disque(-2, -1.5, 3.6), "#2c1c38", 0) + feuille(disque(-4, -4, 1.4), "#ffffff", 0), x, y, a, t);
  // une tête de loup de profil, le museau à gauche ; (0, 0) = l'attache du cou
  const teteLoup = (c, { gueule = "crocs", oreille2 = true, cran = false } = {}) => {
    const oreille = (d, h) => volume(d, c, { h, dx: -4, dy: -3, t: 0.26 });
    return (
      (oreille2 ? oreille("M-34 -70L-22 -138L16 -84Z", 1) + feuille("M-24 -78L-18 -118L4 -86Z", "#c98aa4", 0) : "") +
      (gueule === "crocs" ? volume("M-150 22L-60 30L0 20L-20 60L-70 62L-134 46Z", PALE, { h: 1, dx: -4, dy: -4, t: 0.2 }) + feuille("M-156 12L-92 24L-34 18L-44 38L-96 40L-144 32Z", "#5d2338", 0) + dents([[-142, 14, 7, 20, -2], [-122, 18, 6, 11], [-102, 21, 6, 12], [-82, 21, 6, 12], [-62, 19, 7, 15]], "#fff8ea", 1) + dents([[-130, 36, 6, -14], [-108, 39, 5, -9], [-88, 39, 5, -9]], "#fff8ea", 0) : volume("M-150 14L-60 22L0 14L-20 50L-70 50L-138 34Z", PALE, { h: 1, dx: -4, dy: -4, t: 0.2 })) +
      volume("M-176 -14C-166 -30 -140 -40 -112 -46L-84 -74L-40 -92L10 -86L48 -50L70 10L44 62L-6 74L-22 42L-60 22L-100 24L-152 14C-170 8 -180 -4 -176 -14Z", c, { h: 3, dx: -8, dy: -8, t: 0.24 }) +
      // le masque clair, les joues en pointes
      feuille("M-150 12L-96 -18L-50 -12L-30 10L-8 6L4 30L-10 30L-4 56L-26 40L-60 22L-100 24Z", PALE, 1) + feuille("M-178 -14C-176 -28 -158 -32 -146 -26C-146 -12 -158 -2 -170 -2C-178 -4 -180 -8 -178 -14Z", "#33254f", 1) + feuille(fuseau(-172, -20, -156, -24, 5, -1), "#8a7bb0", 0) +
      oeilL(-68, -34, 1.15, 14) + feuille(fuseau(-96, -40, -38, -58, 12, -5), sombre(c, 0.4), 1) + feuille(fuseau(-132, -30, -92, -46, 7, -3), clair(c, 0.4), 0) + oreille(cran ? "M-4 -74L12 -112L22 -108L28 -152L56 -60L30 -44Z" : "M-4 -74L28 -152L56 -60L30 -44Z", 2) + feuille("M10 -74L28 -126L42 -64Z", "#d998ae", 1));
  };
  const queueL = (pts, c, x, y, a, t = 1) => poser(volume(courbe(pts), c, { h: 2, dx: -5, dy: -5, t: 0.24 }) + feuille(fuseau(pts[0][0], pts[0][1], pts[3][0], pts[3][1], 16, 6), clair(c, 0.35), 0), x, y, a, t);
  // ---------------- la meneuse
  const meneuse = (() => {
    const c = GRIS;
    const dos = "M212 400C230 340 290 312 350 318C400 322 452 306 504 320C548 332 566 372 556 420C548 452 510 462 474 456C420 446 372 462 330 482C280 498 230 476 214 448Z";
    const queue = queueL([[0, 0], [40, -40], [92, -56], [140, -34], [96, 0], [44, 26]], c, 536, 360, 34, 0.86) + feuille("M0 0", PALE, 0);
    const loin = patteL([[500, 420], [530, 480], [566, 520], [560, 574]], [84, 48, 28, 26], sombre(c, 0.24), [562, 602]) + patteL([[268, 440], [226, 494], [204, 534], [178, 574]], [70, 42, 30, 26], sombre(c, 0.24), [172, 602]);
    const pres = patteL([[494, 402], [462, 474], [500, 524], [478, 574]], [124, 70, 34, 30], c, [474, 604], 1.1) + patteL([[312, 420], [298, 500], [306, 540], [298, 574]], [100, 52, 36, 32], c, [292, 604], 1.1);
    const ruff = pelage([[240, 280, 176, 414, 40, 10], [262, 290, 200, 458, 44, 12], [286, 300, 236, 488, 46, 10], [310, 310, 284, 492, 44, 6], [326, 320, 324, 466, 36, -4]], sombre(c, 0.1), 2) + pelage([[216, 320, 192, 426, 26, 6], [236, 330, 220, 458, 28, 6], [260, 340, 256, 470, 28, 0]], PALE, 1);
    const crete = feuille([[300, 330, 330, 286], [326, 326, 362, 288], [354, 322, 394, 290], [384, 320, 426, 294], [416, 318, 456, 298], [262, 326, 288, 272]].map(([a, b, e, f]) => lame(a, b, e, f, 26, -6)).join(""), sombre(c, 0.2), 1);
    return queue + loin + crete + volume(dos, c, { h: 3, dx: -10, dy: -11, t: 0.24 }) + plis([[390, 352, 470, 344, 8, -6], [410, 440, 460, 430, 8, 6]], clair(c, 0.35)) + pres + ruff + poser(teteLoup(c, { cran: true }), 214, 350, 6, 1.06);
  })();
  // ---------------- celui qui hurle, sur son rocher
  const hurleur = (() => {
    const c = LILAS;
    const roche = rocher(486, 420, 210, 150, { couleur: "#8f8bb8", graine: 7, ht: 3 });
    const corps = volume("M440 300C444 240 452 190 476 150L528 160C566 210 580 262 574 300C566 316 456 318 440 300Z", c, { h: 3, dx: -8, dy: -8, t: 0.24 }) + meches([[468, 172, 442, 236, 34, 6], [480, 190, 462, 272, 38, 6], [500, 200, 492, 292, 40, 2]], PALE, 1) + patteL([[474, 262], [466, 288]], [40, 30], c, [462, 306], 0.7) + patteL([[540, 268], [520, 292]], [60, 40], sombre(c, 0.08), [524, 310], 0.8);
    const tt = volume("M470 176C456 150 452 128 444 104L416 52L402 20L418 14L440 34L470 62L500 72L530 104L540 158L516 186Z", c, { h: 3, dx: -6, dy: -7, t: 0.24 }) + feuille("M444 104L432 78L446 76L474 110L480 150L462 146Z", PALE, 1) + feuille("M428 76L404 84L414 98L440 104L456 98Z", "#5d2338", 0) + feuille("M404 84L398 92L420 112L446 122L462 112L440 104L414 98Z", PALE, 1) + dents([[410, 88, 4, 9], [424, 82, 5, 10]], "#fff8ea", 0) + feuille(disque(406, 18, 9, 7), "#33254f", 1) + feuille(fuseau(458, 82, 484, 88, 6, 6), "#33254f", 0) + volume("M508 78L560 62L540 116Z", c, { h: 2, dx: -3, dy: -3 }) + feuille("M518 82L546 74L534 104Z", "#d998ae", 0);
    return queueL([[0, 0], [30, -34], [70, -44], [108, -22], [74, 6], [34, 20]], c, 562, 292, 40, 0.8) + roche + corps + tt;
  })();
  // ---------------- le sombre, de face, derrière
  const ombre = (() => {
    const c = NUIT;
    return (
      volume("M286 330C280 262 300 220 336 206C376 196 420 222 424 280L420 340Z", c, { h: 2 }) +
      poser(volume("M-62 -30L-58 -104L-22 -66H22L58 -104L62 -30L84 4L62 10L70 34L40 36L14 66H-14L-40 36L-70 34L-62 10L-84 4Z", c, { h: 3, dx: -5, dy: -6, t: 0.24 }) + feuille("M-52 -50L-50 -84L-32 -64ZM52 -50L50 -84L32 -64Z", "#b57f9f", 0) + feuille("M-54 2L-20 -6L-10 14L-14 54L-40 28ZM54 2L20 -6L10 14L14 54L40 28Z", clair(c, 0.4), 0) + feuille("M-13 28H13L6 44H-6Z", "#2c2148", 1) + oeilL(-28, -12, 1.05, 12) + poser(oeilL(0, 0, 1.05), 28, -12, -12, [-1, 1]), 344, 204, -5, 0.96)
    );
  })();
  // ---------------- le louveteau et son cor
  const petit = (() => {
    const c = ROUX;
    const cor = poser(volume("M-70 -30C-40 -36 0 -28 26 -2C44 18 50 44 44 66C36 62 30 60 24 62C22 40 10 20 -10 8C-30 -4 -52 -8 -66 -10Z", "#e8c878", { h: 2, dx: -4, dy: -5, t: 0.26 }) + feuille(plaque(-78, -36, 14, 32, 4), P.laiton, 1) + feuille(ruban([[-22, -24], [-30, 0]], 9) + ruban([[16, -4], [2, 16]], 9), P.laiton, 1) + feuille(disque(34, 66, 14, 6), "#5d3f52", 0), 44, 500, -10, 0.86);
    return (
      queueL([[0, 0], [22, -26], [48, -34], [70, -18], [48, 4], [22, 12]], c, 150, 570, -10, 0.8) + patteL([[136, 560], [150, 584]], [44, 34], sombre(c, 0.12), [148, 606], 0.72) + volume("M66 540C70 506 104 494 134 506C166 520 172 556 160 586L80 592C66 580 64 560 66 540Z", c, { h: 3, t: 0.22 }) + meches([[84, 520, 76, 572, 30, 4], [106, 522, 104, 578, 32, 0]], "#fff3ea", 1) + patteL([[92, 566], [88, 584]], [32, 28], c, [86, 608], 0.72) +
      volume("M136 440L170 392L170 460Z", c, { h: 1, dx: -3, dy: -3 }) + volume("M64 440L52 386L98 422C120 416 142 420 160 440C180 464 178 500 156 516C126 532 80 528 60 506C46 488 48 458 64 440Z", c, { h: 3, dx: -6, dy: -6, t: 0.22 }) + feuille("M66 428L62 404L84 420ZM146 432L162 410L162 444Z", "#e88f9c", 0) + feuille(disque(78, 494, 26, 18), "#fff3ea", 1) + feuille(disque(64, 484, 9, 7), "#33254f", 1) +
      [[88, 462, 11], [130, 462, 13]].map(([x, y, r]) => feuille(disque(x, y, r), "#33254f", 0) + feuille(disque(x - 1, y + 1, r * 0.74), "#ffc94a", 0) + feuille(disque(x - 2, y, r * 0.44), "#2c1c38", 0) + feuille(disque(x - 4, y - 4, r * 0.26), "#ffffff", 0)).join("") + feuille(fuseau(74, 444, 98, 442, 6, -4) + fuseau(118, 440, 146, 446, 6, -4), sombre(c, 0.4), 0) + cor);
  })();
  return monter(cadrer([
    ["ombre", solOmbre(340, 290)], ["arriere", hurleur + ombre], ["corps", meneuse], ["avant", petit + herbe(394, 608, 0.8, "#7fa58f") + rocher(596, 606, 40, 24, { couleur: "#a9a3c4", graine: 2 })],
  ], 26, 38, 0.935));
}
