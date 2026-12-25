// Ysaline, éclaireuse à gages : capuche verte en pointe, plume, arc au dos, longue-vue de laiton. Elle voit tout et ne sourit pas.
import {
  P, arc, bandage, bourrelet, brasLeve, calques, clair, cou, couture, dechirure, disque, eclat, feuille, fil, fuseau, galon, gloire, lame, mix, piece, plaque, plume, poser, rivet, rouage, sangle, sombre, teinte, collage, theatre, tissu, visage, volume,
} from "./style.mjs";

const VERT = "#5da24b";
const SAPIN = "#2f5d4d";
const NOIR = "#3b2f4a";

/** La capuche en pointe : la pointe retombe vers la droite. */
const TOUR = "M-30 -128C0 -148 34 -152 66 -150C112 -146 146 -120 156 -66C134 -88 112 -84 102 -58C108 -14 104 52 72 112Q0 146 -74 112C-104 60 -114 14 -106 -34C-100 -78 -72 -108 -30 -128Z";
const OUVERTURE = "M0 -98C46 -98 72 -58 70 -4C68 46 40 94 -2 112C-42 94 -70 46 -72 -4C-74 -58 -46 -98 0 -98Z";

/** La longue-vue : trois tubes de laiton qui s'emboîtent, l'œilleton en (0, 0), pointée vers le haut. */
const longueVue = () =>
  volume(plaque(-11, -72, 22, 96, 4), clair(P.laiton, 0.15), { h: 2, dx: -4, dy: 0, t: 0.3 }) + volume(plaque(-16, -138, 32, 76, 4), P.cuivre, { h: 2, dx: -6, dy: 0, t: 0.3 }) + volume("M-20 -130L-24 -228H24L20 -130Z", P.laiton, { h: 2, dx: -8, dy: 0, t: 0.32 }) +
  feuille(plaque(-15, 16, 30, 13, 4) + plaque(-15, -76, 30, 9, 3) + plaque(-22, -140, 44, 11, 3), clair(P.laiton, 0.35), 1) + volume(plaque(-29, -240, 58, 17, 6), P.laiton, { h: 1, dx: -4, dy: -3 }) + feuille(disque(0, -241, 25, 8), "#bfeaf2", 0) + feuille(fuseau(-18, -243, 4, -245, 5, -1), "#ffffff", 0) + rouage(0, -178, 13, { dents: 9, h: 1, couleur: P.cuivre });

export function eclaireuse({ wounded = false, elite = false } = {}) {
  const teint = "#a56b4a";
  const v = visage({
    forme: "ovale", tour: -0.34, teint, joues: 0.45, nez: "large",
    yeux: { iris: "#d9a441", h: 13, l: 17.5, cils: 0.55, ouvert: wounded ? [0.86, 0.32] : [0.9, 0.9], regard: [-3.5, 0] },
    sourcils: { couleur: NOIR, e: 9, l: 42, incline: wounded ? [-5, -5] : [8, 7], arc: 7, y: wounded ? -22 : -23 },
    bouche: { type: wounded ? "moue" : "neutre", l: 16, levre: "#b8605a", trait: "#4f2231" },
  });
  const pose = wounded ? [254, 226, 9, 1.1] : elite ? [254, 210, 1, 1.1] : [254, 217, 4, 1.1];
  const boucles = bourrelet([[-52, -44], [-44, -66], [-24, -80], [0, -84], [22, -78], [42, -64], [54, -42], [60, -18], [62, 6], [-60, -22]], [14, 20], NOIR, { h: 1, graine: 4 }) + feuille([[-40, -70], [-12, -86], [18, -82], [46, -60]].map(([x, y]) => fuseau(x - 9, y + 2, x + 9, y - 2, 6, -4)).join(""), "#6a5a7c", 0);
  const capucheAvant =
    collage(`<path fill-rule="evenodd" d="${TOUR}${OUVERTURE}" fill="${teinte(VERT)}"/>`, 3) + feuille(fuseau(-92, -36, -26, -120, 20, -12) + fuseau(-8, -132, 96, -132, 15, -10), clair(VERT, 0.3), 0) +
    feuille(fuseau(88, -40, 68, 104, 16, -10) + fuseau(-94, 0, -62, 108, 14, 8) + fuseau(52, -96, 142, -88, 16, -14), sombre(VERT, 0.24), 0) + (elite ? galon([[0, -104], [48, -88], [75, -44], [74, 6], [54, 58], [26, 94], [-2, 114], [-32, 96], [-60, 58], [-77, 6], [-78, -44], [-50, -88], [0, -104]], 8) : "") + couture("M0 -106C52 -106 79 -60 77 -4C75 50 44 100 -2 120C-48 100 -77 50 -79 -4C-81 -60 -52 -106 0 -106Z", clair(VERT, 0.55), 2.2);
  const piqure = plume(-86, -58, -14, "#f08a4b", 1.02, { bout: "#fff3df" }) + plume(-80, -56, 12, "#fff3df", 0.74) + volume(disque(-82, -56, 12), P.laiton, { h: 1, dx: -2, dy: -2 }) + feuille(disque(-82, -56, 5), SAPIN, 0);

  const arcDos = poser(arc(420, { couleur: "#a9683f" }), 418, 262, 15) + [[372, 150, 10], [392, 160, 18], [354, 146, 3]].map(([x, y, a], i) => poser(feuille(plaque(-2.5, -10, 5, 150, 2), P.bois, 1) + feuille("M0 -34L11 -22V14L0 4L-11 14V-22Z", ["#fff3df", "#f08a4b", "#fff3df"][i], 1), x, y + 40, a)).join("");
  const corps = volume("M70 530C70 456 92 392 142 366C182 348 222 340 256 340C292 340 332 348 370 366C420 392 442 456 442 530Z", SAPIN, { h: 3, t: 0.2 }) + cou(teint, -4);
  const manteau =
    tissu("M150 372C112 400 92 456 88 530H206C196 470 200 420 222 388Z", mix(VERT, SAPIN, 0.35), [[160, 390, 130, 524, 24, -8], [196, 396, 176, 520, 14, -6, true]], { h: 2 }) + tissu("M362 372C400 400 420 456 424 530H306C316 470 312 420 290 388Z", mix(VERT, SAPIN, 0.35), [[352, 390, 382, 524, 24, 8], [318, 396, 336, 520, 14, 6, true]], { h: 2 }) +
    sangle([[318, 384], [268, 446], [214, 530]], 20, { boucle: 1 }) + "";
  // le mantelet de la capuche, étalé sur les épaules
  const mantelet = tissu("M182 318C146 336 112 356 96 392C140 428 206 446 256 448C306 446 372 428 416 392C400 356 366 336 330 318Q256 360 182 318Z", VERT, [[176, 346, 134, 410, 16, -6], [336, 346, 378, 410, 16, 6], [206, 360, 196, 436, 12, -3, true]], { h: 3 }) + (elite ? galon([[98, 394], [150, 424], [206, 441], [256, 445], [306, 441], [362, 424], [414, 394]], 8) : couture("M104 388C146 420 206 436 256 438C306 436 366 420 408 388", clair(VERT, 0.55), 2.2));
  const agrafe = volume(lame(256, 366, 256, 416, 40, 0), P.laiton, { h: 2, dx: -3, dy: -3 }) + feuille(plaque(254.5, 372, 3, 34, 1), sombre(P.laiton, 0.4), 0) + rouage(256, 364, 13, { dents: 9, h: 1 });

  return calques([
    ["fond", theatre({ couleurs: ["#fffde0", "#f8f7b8", "#dcec94", "#b5d972", "#8cc25a", "#5f9f49"], motif: "feuilles", graine: 21 }) + fil(110, -10, 82) + feuille(lame(110, 78, 116, 118, 24, 4), "#dcec94", 1) + fil(150, -10, 40) + feuille(lame(150, 36, 146, 68, 20, -3), "#fff3a8", 1)],
    ["aura", elite && gloire({ cx: 256, cy: 206, r: 184 })],
    ["cape", arcDos],
    ["corps", corps],
    ["tenue", manteau + mantelet],
    ["tete", poser(feuille(TOUR, sombre(SAPIN, 0.25), 2) + v.peau + v.traits, ...pose)],
    ["cheveux", poser(boucles + capucheAvant, ...pose) + agrafe],
    ["accessoire", poser(piqure, ...pose) + (wounded ? dechirure(352, 392, 1.35, -40, sombre(SAPIN, 0.4)) + piece(170, 396, 1, -14, "#b5d972") : "")],
    ["arme", poser(longueVue(), 126, 426, -22, 1.04) + brasLeve(126, 428, { angle: -26, cote: -1, manche: SAPIN, bracelet: P.cuir, main: teint })],
    ["blessure", wounded && poser(bandage({ large: 54, y: -50, pente: 6, noeud: 1, joue: [-38, 38] }), ...pose)],
    ["eclat", elite && eclat(96, 214, 15) + eclat(410, 150, 12) + eclat(66, 330, 9)],
  ], { wounded });
}
