// Le Prince : fin, élégant, un temps d'avance. Cape rouge jetée sur une épaule, catogan, collier aux trois pendentifs,
// et l'épée à fioles : lame étroite, garde en demi-engrenage, deux tuyaux de cuivre.
import {
  P, bandage, brasLeve, calques, chainette, clair, cou, croissant, dans, dechirure, disque, eclat, fanee, feuille, fil, fiole, fuseau, galon, gloire, lame, meches, piece, plaque, poser, rivet, rouage, ruban, sombre, theatre, tissu, traceRouage, visage, volume,
} from "./style.mjs";

const ROUGE = "#d8475a";
const NOIR = "#40365e";
const VESTE = "#f8ecd9";

/** L'épée à fioles, poignée en (0, 0), pointe en haut. */
const epeeAFioles = () =>
  feuille("M-10 -30L-8 -258L0 -288L8 -258L10 -30Z", "#aebbd6", 2) + feuille("M-10 -30L-8 -258L0 -288V-30Z", "#f1f5fd", 0) +
  dans("M-80 -100H80V-20H-80Z", rouage(0, -18, 50, { dents: 16, creux: 8, rayons: 6, moyeu: 11, h: 1 })) +
  feuille(ruban([[-15, -30], [-20, -70], [-15, -118], [-5, -136]], 7) + ruban([[15, -30], [20, -70], [15, -118], [5, -136]], 7), P.cuivre, 1) + feuille(plaque(-16, -104, 32, 8, 3), clair(P.laiton, 0.2), 1) +
  fiole(-42, -62, 0.8, { liquide: "#ff8d5c", niveau: 0.75, angle: -16 }) + fiole(42, -62, 0.8, { liquide: "#63cbe0", niveau: 0.75, angle: 16 }) +
  volume(plaque(-7, -20, 14, 62, 5), NOIR, { h: 1, dx: -2, dy: 0 }) + feuille(plaque(-54, -27, 108, 11, 5), clair(P.laiton, 0.25), 1) + volume(disque(0, 48, 11), P.laiton, { h: 1, dx: -2, dy: -2 }) + feuille(disque(0, 48, 5), ROUGE, 0);

export function prince({ wounded = false, elite = false } = {}) {
  const teint = "#fbd8c0";
  const v = visage({
    forme: "prince", tour: -0.36, teint, joues: 0.28, nez: "droit",
    yeux: { iris: "#43345c", h: 11, l: 16.5, ouvert: wounded ? [0.82, 0.32] : [0.7, 0.7], regard: [1.5, 0.5] },
    sourcils: { couleur: NOIR, e: 11, l: 43, incline: wounded ? [-5, -5] : [5, -2], arc: 6, y: wounded ? -20 : [-21, -25] },
    bouche: { type: wounded ? "neutre" : "demi", l: 18, levre: "#eeb79f", trait: "#7a3144" },
  });
  const pose = wounded ? [262, 222, 8, 1.06] : elite ? [262, 206, 2, 1.06] : [262, 213, 5, 1.06];

  // cheveux : une grande vague peignée vers la droite, une mèche rebelle, un catogan au ruban rouge
  const nuque =
    meches([[52, 0, 142, 26, 36, -12], [52, 14, 126, 66, 32, -10], [50, 4, 150, -4, 26, -10]], sombre(NOIR, 0.12), 2) + feuille("M66 -14L104 -34L98 -6L114 18L80 14Z", ROUGE, 1) +
    meches([[30, -40, 92, 34, 58, -16], [26, 0, 68, 66, 44, -8], [-34, -20, -62, 30, 34, 6]], sombre(NOIR, 0.3), 2, [disque(5, -36, 72, 76)]);
  const dessus =
    meches([[-30, -96, 96, -88, 58, -26], [10, -92, 98, -34, 48, -20], [-34, -92, -74, -50, 34, 14], [48, -50, 82, 14, 34, -10]], NOIR, 2, ["M-60 -32C-74 -80 -44 -118 6 -118C56 -116 84 -80 78 -28C76 -8 72 6 65 18C62 2 62 -14 56 -32C44 -54 12 -66 -14 -70C-34 -72 -50 -56 -60 -32Z"]) +
    feuille(fuseau(-40, -92, 80, -70, 26, -26), "#5b4f82", 1) + feuille(fuseau(-26, -108, 74, -98, 14, -14), "#7a6ea3", 0) + feuille(fuseau(4, -76, 72, -30, 16, -14), "#5b4f82", 0);
  const meche = feuille(lame(-24, -100, -52, -26, 24, 16), NOIR, 1) + feuille(lame(-30, -98, -36, -44, 12, 8), "#5b4f82", 0);

  const veste =
    tissu("M206 322C160 338 104 350 82 396C64 432 56 480 54 530H458C456 470 440 410 400 372C370 348 344 338 306 322Z", VESTE, [[118, 400, 104, 520, 18, -6], [220, 420, 216, 526, 12, 3]], { h: 3 }) +
    [[206, 430], [204, 464], [203, 498], [300, 430], [302, 464], [303, 498]].map(([x, y]) => rivet(x, y, 6)).join("") +
    volume("M96 372C112 352 150 344 176 344C178 366 150 386 104 392Z", P.laiton, { h: 2, dx: -4, dy: -4 }) + feuille([0, 1, 2, 3, 4].map((i) => lame(108 + i * 14, 386 - i * 4, 104 + i * 15, 414 - i * 5, 8, 0)).join(""), clair(P.laiton, 0.2), 1);
  const colDroit = tissu("M200 286C194 314 188 334 190 352L256 392L322 352C324 334 318 314 312 286C304 322 284 344 256 344C228 344 208 322 200 286Z", ROUGE, [], { h: 2 }) + galon([[193, 351], [224, 372], [256, 390], [288, 372], [319, 351]], elite ? 9 : 5);
  // la cape : jetée sur l'épaule droite de l'image, elle claque derrière
  const capeArriere = tissu("M290 306C336 322 378 316 414 288C442 266 474 262 508 276C492 290 486 304 490 320C500 316 512 320 520 328C500 338 490 354 492 372C498 440 494 480 490 530H250Z", sombre(ROUGE, 0.22), [[330, 330, 470, 290, 20, -10], [340, 352, 486, 336, 22, -10], [350, 376, 484, 384, 20, -10]], { h: 3 });
  const capeDevant =
    tissu("M296 330C350 326 412 346 442 386C466 424 474 480 476 530H338C350 470 336 410 268 366Z", ROUGE, [[330, 356, 392, 524, 28, -18], [380, 356, 440, 520, 24, -14], [300, 350, 360, 470, 14, -14, true]], { h: 3 }) +
    (elite ? galon([[270, 368], [314, 404], [336, 450], [340, 530]], 9) : "");
  // le collier : la clef, l'engrenage, la boussole
  const pend = (x, y, contenu) => poser(contenu, x, y);
  const collier =
    chainette([[206, 366], [222, 400], [252, 420], [284, 408], [300, 380]], 2.8) +
    pend(218, 408, feuille(disque(0, 4, 9) + disque(0, 4, 4), P.laiton, 1) + feuille(plaque(-2.5, 12, 5, 26, 1) + plaque(2, 26, 8, 4, 1) + plaque(2, 33, 6, 4, 1), P.laiton, 1)) +
    pend(250, 438, rouage(0, 0, 18, { dents: 9, h: 1, couleur: P.cuivre })) +
    pend(284, 424, volume(disque(0, 0, 14), P.laiton, { h: 1, dx: -2, dy: -2 }) + feuille(disque(0, 0, 9.5), P.creme, 0) + feuille("M0 -8L3 0H-3Z", "#d8475a", 0) + feuille("M0 8L3 0H-3Z", P.nuit, 0));
  const fibule = volume(traceRouage(284, 352, 20, { dents: 10, moyeu: 0 }), P.laiton, { h: 2, dx: -2, dy: -2 }) + feuille(disque(284, 352, 9), "#ff6b7c", 1) + feuille(disque(281, 349, 3), "#ffd9d2", 0);

  return calques([
    ["fond", theatre({ couleurs: ["#fff8e4", "#ffe9c6", "#ffcba6", "#f29a90", "#d5677a", "#a5405f"], motif: "eclats", graine: 3 }) + fil(392, -10, 70) + poser(eclat(0, 0, 14, "#fff1c4"), 392, 82) + fil(430, -10, 108) + croissant(430, 120, 11)],
    ["aura", elite && gloire({ cx: 262, cy: 200 })],
    ["cape", capeArriere],
    ["corps", veste + cou(teint, -1)],
    ["tenue", collier + capeDevant + colDroit + fibule + (wounded ? dechirure(404, 430, 1.5, -26, sombre(ROUGE, 0.5)) + piece(150, 470, 1, 10, "#e9cfa8") : "")],
    ["tete", poser(nuque + v.oreille + v.peau + v.traits, ...pose)],
    ["cheveux", poser(dessus + (wounded ? "" : meche), ...pose)],
    ["arme", poser(epeeAFioles(), 122, 404, 1) + brasLeve(122, 424, { angle: -2, cote: -1, manche: VESTE, bracelet: ROUGE, main: "#5b4f82" })],
    ["blessure", wounded && poser(bandage({ large: 58, y: -52, pente: 6, noeud: 1, joue: [-36, 40] }) + feuille(lame(-26, -100, -56, -22, 24, 16), fanee(NOIR), 1), ...pose)],
    ["eclat", elite && eclat(150, 92, 15) + eclat(404, 214, 11) + eclat(88, 262, 10)],
  ], { wounded });
}
