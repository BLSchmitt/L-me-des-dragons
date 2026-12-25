// Grands-Yeux, le gnoll du ravin : des oreilles comme des voiles (l'une déchirée), des yeux ronds comme des montres, une massue trop grande, un jambon.
import {
  P, calques, clair, dans, dechirure, disque, eclat, feuille, fil, fuseau, galon, gloire, grosOeil, lame, meches, mix, piece, plaque, poing, poser, rivet, rouage, sangle, sombre, theatre, tissu, volume, bandage, courbe,
} from "./style.mjs";

const FAUVE = "#e79a52";
const BRUN = "#6e4338";
const CREME = "#f7dcae";
const ROSE = "#ee9c8f";
const GILET = "#5c9d98"; // un gilet de voyageur, volé trop petit

/** La massue cloutée, tenue en (0, 0). */
const massue = () => {
  const clou = (x, y, a) => poser(volume("M-9 0L0 -30L9 0Z", "#c8d1e4", { h: 1, dx: -3, dy: 0, t: 0.3 }) + feuille(plaque(-11, -4, 22, 8, 3), P.fer, 0), x, y, a);
  return (
    clou(-46, -214, -78) + clou(-50, -262, -88) + clou(-30, -302, -40) + clou(30, -302, 40) + clou(50, -262, 88) + clou(46, -214, 78) + clou(0, -312, 0) +
    volume("M-13 60L-16 -120C-20 -150 -48 -170 -50 -224C-54 -286 -30 -312 0 -312C30 -312 54 -286 50 -224C48 -170 20 -150 16 -120L13 60Z", "#a9704a", { h: 3, dx: -9, dy: -4, t: 0.3 }) +
    feuille(fuseau(-30, -280, -16, -150, 7, 4) + fuseau(12, -290, 8, -170, 6, -3), sombre("#a9704a", 0.3), 0) + feuille(plaque(-24, -142, 48, 13, 4), P.fer, 1) + rouage(4, -232, 25, { dents: 11, h: 1 }) + clou(-26, -190, 0) + clou(26, -276, 0)
  );
};
/** Le jambon : l'os, la couenne, la tranche. */
const jambon = (x, y, a, t = 1) =>
  poser(
    volume(plaque(-7, -66, 14, 40, 6), "#fff1da", { h: 1, dx: -3, dy: -1 }) + volume(disque(-6, -68, 9) + disque(7, -68, 9), "#fff1da", { h: 1, dx: -2, dy: -2 }) +
      volume("M-14 -38C-30 -14 -44 6 -36 34C-28 58 28 58 36 34C44 6 30 -14 14 -38Z", "#d9705f", { h: 2, dx: -6, dy: -5, t: 0.24 }) + feuille(fuseau(-20, 0, -14, 36, 8, 5), "#ffc0a4", 0) + feuille(plaque(-17, -42, 34, 11, 4), P.cuirSombre, 1),
    x, y, a, t);

export function gnoll({ wounded = false, elite = false } = {}) {
  const pose = wounded ? [246, 246, -8, 1] : elite ? [248, 230, 1, 1] : [246, 238, -4, 1];
  const oreilleG = volume(courbe([[-26, -70], [-50, -122], [-92, -158], [-138, -158], [-162, -122], [-152, -70], [-118, -30], [-76, -4]]), FAUVE, { h: 3, dx: -6, dy: -5, t: 0.24 }) + feuille(courbe([[-52, -72], [-70, -112], [-100, -138], [-130, -138], [-144, -112], [-134, -72], [-108, -42], [-78, -24]]), ROSE, 1) + feuille(courbe([[-72, -66], [-88, -96], [-108, -108], [-122, -100], [-118, -76], [-100, -54]]), sombre(ROSE, 0.26), 0);
  // la déchirée : deux crans nets, et un anneau de laiton
  const oreilleD =
    volume("M26 -70C34 -112 58 -146 92 -160L100 -112L128 -160C152 -152 166 -130 164 -106C163 -98 162 -92 160 -86L128 -84L152 -64C138 -36 110 -14 76 -4Z", FAUVE, { h: 3, dx: -6, dy: -5, t: 0.24 }) + feuille("M52 -72C56 -98 68 -120 82 -134L98 -88L130 -138C142 -130 146 -116 144 -104L110 -78L132 -62C120 -46 102 -32 78 -24Z", ROSE, 1) +
    feuille(disque(142, -58, 14) + disque(142, -58, 8), P.laiton, 1);
  const criniere = meches([[-22, -84, -44, -148, 30, -6], [-8, -90, -14, -168, 34, -5], [10, -90, 16, -164, 34, 5], [24, -84, 46, -140, 28, 6], [0, -80, 0, -140, 34, 0]], BRUN, 2) + meches([[-8, -84, -10, -138, 14, -3], [12, -84, 18, -132, 13, 3]], clair(BRUN, 0.25), 0);
  const TETE = courbe([[0, -98], [44, -90], [78, -56], [90, -10], [112, 20], [88, 34], [98, 58], [66, 62], [44, 92], [0, 104], [-44, 92], [-66, 62], [-98, 58], [-88, 34], [-112, 20], [-90, -10], [-78, -56], [-44, -90]], true, 0.35);
  const taches = feuille([[-70, -22, 9, 7], [-84, 6, 6, 5], [72, -24, 9, 7], [86, 4, 6, 5], [-28, -78, 8, 6], [30, -76, 8, 6], [-78, 34, 7, 5], [78, 36, 7, 5], [0, -84, 8, 6], [-52, -66, 6, 5], [56, -68, 6, 5]].map(([x, y, a, b]) => disque(x, y, a, b)).join(""), sombre(FAUVE, 0.42), 0);
  const tete = volume(TETE, FAUVE, { h: 2, dx: -7, dy: -7, t: 0.22, dessus: taches });
  // le museau : clair dessus, sombre autour de la truffe
  const bouche = feuille("M-50 54Q0 84 50 52C48 92 26 106 0 106C-26 106 -48 92 -50 54Z", "#5d2338", 1) + dans("M-50 54Q0 84 50 52C48 92 26 106 0 106C-26 106 -48 92 -50 54Z", feuille(disque(4, 108, 24, 18), "#f08a86", 0));
  const crocs = feuille("M-42 60L-36 78L-26 67ZM-12 71L-6 84L2 73ZM26 68L34 82L42 59Z", "#fff8ea", 1) + feuille("M-22 104L-15 88L-8 105Z", "#fff8ea", 0);
  const museau =
    volume("M0 8C28 8 38 22 54 36C66 48 58 66 38 68C22 74 8 72 0 68C-8 72 -22 74 -38 68C-58 66 -66 48 -54 36C-38 22 -28 8 0 8Z", CREME, { h: 2, dx: -4, dy: -5, t: 0.18 }) + feuille(disque(-34, 48, 2.6) + disque(-26, 56, 2.6) + disque(34, 48, 2.6) + disque(26, 56, 2.6) + disque(-40, 57, 2.2) + disque(40, 57, 2.2), sombre(CREME, 0.5), 0) +
    volume("M0 10C18 10 28 18 26 28C24 40 8 46 0 46C-8 46 -24 40 -26 28C-28 18 -18 10 0 10Z", "#4a3150", { h: 1, dx: -3, dy: -4, t: 0.3 }) + feuille(fuseau(-15, 21, 3, 17, 6, -2), "#a58bb0", 0) + feuille(fuseau(0, 44, 0, 68, 4, 0), "#4a3150", 0);
  const yeux =
    grosOeil({ x: -40, y: -26, r: 34, iris: "#f2b233", teint: clair(FAUVE, 0.25), ouvert: wounded ? 0.5 : 1, penche: wounded ? -5 : 0, regard: [4, 1], pupille: 0.42, poche: wounded, irisTaille: 0.56 }) + grosOeil({ x: 42, y: -28, r: 37, iris: "#f2b233", teint: clair(FAUVE, 0.25), regard: [1, wounded ? 3 : 0], pupille: 0.42, poche: false, irisTaille: 0.54 });
  const sourcils = feuille(fuseau(-72, wounded ? -64 : -74, -18, wounded ? -78 : -82, 13, -8) + fuseau(18, -86, 78, -78, 13, -9), BRUN, 1);

  const corps =
    feuille("M196 296H306L330 384Q256 412 172 384Z", sombre(FAUVE, 0.2), 2) +
    volume("M96 530C92 470 108 416 150 388C186 366 220 358 252 358C288 358 322 366 354 388C396 416 408 470 404 530Z", sombre(FAUVE, 0.08), { h: 3, t: 0.2 }) +
    meches([[190, 356, 160, 408, 40, 4], [224, 366, 208, 428, 44, 4], [262, 368, 262, 440, 48, 0], [300, 364, 316, 424, 44, -4], [330, 354, 358, 402, 40, -4]], CREME, 2);
  const gilet = tissu("M150 392C118 414 104 470 102 530H206C190 480 184 436 190 398Z", GILET, [[160, 420, 150, 520, 14, -4]], { h: 2 }) + tissu("M352 392C384 414 398 470 400 530H300C314 480 320 436 312 398Z", GILET, [[344, 420, 356, 520, 14, 4]], { h: 2 }) + feuille("M180 414L190 404L186 426ZM184 452L196 446L188 466ZM322 414L312 404L316 426ZM318 452L306 446L314 466Z", sombre(GILET, 0.4), 0) + sangle([[338, 384], [262, 452], [150, 512]], 20, { boucle: 1 });

  return calques([
    ["fond", theatre({ couleurs: ["#fffbe4", "#fff0bf", "#ffd994", "#fbb871", "#ea9156", "#c96a44"], graine: 27 }) + fil(120, -10, 62) + rouage(120, 74, 15, { dents: 9, couleur: P.cuivre }) + fil(300, -10, 30) + feuille(disque(300, 38, 9), "#fff0bf", 1)],
    ["aura", elite && gloire({ cx: 250, cy: 210, r: 186 })],
    ["cape", poser(massue(), 404, 430, 9, [1.08, 0.86])],
    ["corps", corps],
    ["tenue", gilet + (elite ? galon([[190, 400], [185, 440], [204, 528]], 8) + galon([[312, 400], [318, 440], [302, 528]], 8) : "") + (elite ? feuille("M236 440L250 440L262 470L276 440L290 440L270 484H256Z", "#d8475a", 1) + rouage(263, 492, 22, { dents: 11, h: 2, moyeu: 0 }) + feuille(disque(263, 492, 9), "#fff3bf", 0) : "") + jambon(150, 462, -24, 1.08) + (wounded ? dechirure(352, 456, 1.35, 16, sombre(GILET, 0.6)) : "")],
    ["tete", poser(oreilleG + oreilleD + criniere + tete, ...pose)],
    ["cheveux", poser(bouche + crocs + museau + yeux + sourcils, ...pose)],
    ["arme", tissu("M364 432C388 424 414 432 430 450C446 480 446 510 440 530H340C346 490 350 460 364 432Z", FAUVE, [[390, 450, 400, 520, 14, 4]], { h: 2 }) + feuille("M360 446L436 440L440 462L358 470Z", P.cuirSombre, 1) + rivet(380, 456, 5) + rivet(404, 454, 5) + rivet(426, 452, 5) + poing({ x: 402, y: 416, angle: 8, taille: 1.32, peau: mix(FAUVE, BRUN, 0.25) })],
    ["blessure", wounded && poser(
      bandage({ large: 82, y: -78, pente: -6, noeud: 1, joue: false }) + poser(feuille(plaque(-20, -7, 40, 14, 7), "#f3d3ae", 1) + feuille(plaque(-7, -7, 14, 14, 1), "#fff6e6", 0), -50, 48, 24) + feuille("M-152 -112L-116 -134L-104 -112L-146 -88Z", "#fff6e6", 1) + feuille("M-150 -90L-108 -114L-98 -96L-136 -70Z", "#efe2cf", 1), ...pose)],
    ["eclat", elite && eclat(92, 236, 14) + eclat(262, 44, 12) + eclat(440, 336, 10)],
  ], { wounded });
}
