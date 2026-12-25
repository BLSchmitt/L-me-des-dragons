// Les deux ogres du culte : l'un a noué sa serviette, l'autre a la louche. Ils ont pris la relique pour une épice.
import { MAT, amas, constellation, decoupe, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, meche, motif, place, pli, poussiere, radial, relief, rouet, ruban, touche, trace, tresse } from "../style.mjs";
import { brume, corde, croc, griffe, membre, oeil, recadre, sol } from "./atelier.mjs";

const OLIVE = ["#3E3A72", "#6F7E5E", "#A9B75C", "#DDE596", "#FFFBCF"];
const VENTRE = ["#6F7E5E", "#B4BE74", "#DCE09A", "#F8F6CC", "#FFFFFF"];
const TERRE = ["#5C2768", "#A64A66", "#DF7C70", "#FFB89A", "#FFEBC4"];
const VENTRE2 = ["#A64A66", "#E08C80", "#FFC0A2", "#FFE4CC", "#FFFFFF"];
const VERT = "#86F59A";
const verrues = (liste, mat) => liste.map(([x, y, r]) => touche(ellipse(x, y, r, r * 0.8), mat)).join("");

/** Tête d'ogre vers la gauche ; (0, 0) entre les yeux, large d'environ 210 : petit crâne, mâchoire de tiroir. */
function tete(mat, { iris = "#F2A73A", ouvert = [0.6, 0.66], langue = false, sourcil = "#3A2350", graine = 0 } = {}) {
  const oreille = (sx) => relief(trace([[0, 22], [18, -10], [66, -40], [92, -34, 1], [70, 4], [34, 32]]), mat, { rond: 7, contre: sx > 0 ? 3.6 : 1 }) + touche(trace([[14, 14], [28, -4], [70, -26, 1], [52, 4], [30, 20]]), ["#8A3A6C", "#C4627C", "#EE9AA0", "#FFCDC0", "#FFE8DC"], 0.85);
  return (
    place(-58, -16, oreille(-1), 8, [-0.8, 0.9]) +
    relief(trace([[-66, -34], [-44, -76], [2, -90], [48, -78], [74, -40], [88, 10], [98, 54], [74, 96], [10, 112], [-58, 104], [-100, 72], [-98, 30], [-78, 0]]), mat, {
      rond: 22, contre: 5.5,
      dedans: forme(ellipse(-4, 104, 76, 16), mat[3], 0.5, 9) + forme(trace([[-80, -30], [0, -26], [78, -32], [80, 8], [40, 18], [-40, 16], [-90, 6]]), mat[0], 0.42, 9) + verrues([[66, 26, 7], [78, 44, 5], [30, -66, 6]], mat),
    }) +
    place(70, -12, oreille(1), 0, 1) +
    // bouche : un large sourire de travers, deux défenses du bas
    forme(trace([[-92, 54, 1], [-50, 62], [0, 58], [48, 50], [76, 34, 1], [70, 62], [30, 80], [-30, 84], [-78, 76]]), "#4A1640") +
    (langue ? relief(trace([[-6, 66], [30, 60], [46, 70], [48, 92], [30, 106], [8, 98]]), ["#8C2A5C", "#D0506E", "#F47C8C", "#FFB4B0", "#FFE0D8"], { rond: 6, contre: 2 }) : "") +
    touche("M-70 58L-52 61L-54 72H-68ZM-46 62L-28 62L-31 74H-44ZM8 58L26 55L24 68L11 70ZM34 53L50 48L47 60L37 63Z", MAT.lin) +
    croc(-62, 80, 34, 20, 266) + croc(52, 66, 30, 18, 274) +
    fil("M-96 52Q-50 66 0 60T80 32", mat[0], 4, 0.6) +
    // yeux rapprochés sous un sourcil unique
    oeil(-36, -6, 17, mat, { iris, ouvert: ouvert[0], pente: 8 }) + oeil(18, -8, 20, mat, { iris, ouvert: ouvert[1], pente: -8 }) +
    amas([[[-12, -22], [-34, -36], [-52, -34], [-72, -20], 20], [[-8, -26], [14, -40], [36, -38], [58, -20], 24], [[-10, -20], [-24, -46], [-40, -46], [-58, -42], 13], [[-6, -22], [16, -50], [34, -52], [50, -40], 14]].map((m) => meche(...m)).join(""), sourcil, 1, 0.8) +
    // gros nez
    forme(ellipse(-16, 34, 36, 12), mat[0], 0.5, 6) + relief(trace([[-24, -14], [-4, -14], [8, 8], [24, 22], [14, 40], [-18, 44], [-50, 40], [-56, 22], [-36, 8]]), mat, { rond: 10, contre: 3.4, dedans: lueur(-20, 26, 30, "#FF7A7A", 0.4) }) + forme(ellipse(-32, 37, 7, 4.4) + ellipse(-4, 38, 7, 4.4), "#3A1A48", 0.8, 1) + forme(ellipse(4, 16, 6, 5), "#FFFFFF", 0.7, 2)
  );
}
const pied = (x, y, l, mat) => {
  const orteil = motif(relief(ellipse(0, 0, 17, 14), mat, { rond: 4, contre: 2 }) + touche(ellipse(-5, 2, 9, 7), MAT.lin));
  return relief(trace([[x + l * 0.36, y, 1], [x + l * 0.4, y - l * 0.34], [x, y - l * 0.48], [x - l * 0.46, y - l * 0.32], [x - l * 0.58, y, 1]]), mat, { rond: l * 0.1, contre: 4 }) + [-0.52, -0.26, 0].map((k) => orteil(x + l * k, y - 12, 0, l / 110)).join("");
};

/** L'ogre à la serviette, fourchette au clair. */
const goinfre = () =>
  pied(178, 602, 118, OLIVE) + pied(324, 604, 124, OLIVE) +
  relief(trace([[110, 330], [180, 274], [290, 268], [366, 322], [396, 420], [382, 510], [316, 566], [190, 570], [112, 520], [88, 420]]), OLIVE, { rond: 38, contre: 6, dedans: forme(ellipse(222, 456, 112, 104), VENTRE[2], 0.95, 12) + forme(ellipse(250, 420, 60, 46), VENTRE[3], 0.7, 18) + fil("M206 484Q214 494 224 484", OLIVE[0], 5, 0.6, 0.8) + verrues([[366, 400, 9], [376, 426, 6], [356, 440, 5]], OLIVE) }) +
  // pagne de peau
  relief(trace([[96, 500, 1], [170, 532], [280, 536], [386, 496, 1], [388, 540], [356, 578, 1], [324, 556, 1], [288, 590, 1], [248, 562, 1], [204, 592, 1], [166, 558, 1], [122, 574, 1], [98, 540]]), MAT.cuir, { rond: 12, contre: 3, dedans: pli([[210, 536], [214, 560], [206, 590]], 18, MAT.cuir) + pli([[318, 532], [324, 556], [314, 582]], 18, MAT.cuir) }) + corde([[92, 498], [170, 530], [280, 534], [390, 494]], 13, MAT.cuirClair) +
  // le pendentif du culte
  touche(ellipse(236, 534, 22), MAT.laiton) + forme(ellipse(236, 534, 14), radial(240, 530, 14, ["#FFFFFF", [0.4, VERT], [1, "#2E9E6A"]]));
/** La fourchette : pied en (0, 0), haute de 470. */
const fourchette = () =>
  fil("M0 0V-330", MAT.bois[0], 17) + fil("M0 0V-330", MAT.bois[2], 12) + fil("M3 0V-330", MAT.bois[4], 2.6, 0.8) + touche(ruban([[-11, -300], [0, -296], [11, -300]], [12, 12, 12]) + ruban([[-11, -322], [0, -318], [11, -322]], [12, 12, 12]), MAT.laiton) +
  relief(trace([[-8, -326, 1], [-10, -352], [-46, -372], [-50, -420], [-46, -474, 1], [-36, -420, 1], [-28, -396], [-20, -396], [-14, -424, 1], [-7, -482, 1], [0, -424, 1], [4, -396], [16, -396], [22, -420, 1], [32, -474, 1], [38, -418], [34, -370], [8, -352], [8, -326, 1]]), MAT.acier, { rond: 6, contre: 3 });

/** L'ogre à la louche. */
const cuistot = () =>
  pied(438, 602, 112, TERRE) + pied(566, 600, 112, TERRE) +
  relief(trace([[384, 260], [450, 208], [540, 212], [600, 278], [618, 400], [600, 510], [530, 566], [430, 560], [378, 480], [368, 360]]), TERRE, { rond: 34, contre: 6, dedans: forme(ellipse(470, 420, 84, 110), VENTRE2[2], 0.95, 12) + forme(ellipse(496, 380, 44, 54), VENTRE2[3], 0.7, 16) + verrues([[588, 380, 8], [594, 404, 6], [576, 350, 5]], TERRE) }) +
  // tablier de cuisine taché
  relief(trace([[398, 400, 1], [470, 416], [556, 396, 1], [574, 480], [560, 556, 1], [470, 572], [396, 552, 1], [388, 470]]), MAT.lin, { rond: 12, contre: 3, dedans: pli([[470, 420], [476, 490], [466, 570]], 18, MAT.lin) + forme(ellipse(426, 470, 16, 12) + ellipse(446, 492, 8, 6) + ellipse(520, 520, 18, 11), "#E88A6A", 0.6, 1.4) }) + touche(ruban([[384, 398], [470, 416], [600, 386]], [14, 15, 14]), MAT.cuir);
const louche = () =>
  fil("M0 60V-190", MAT.acier[0], 15) + fil("M0 60V-190", MAT.acier[2], 11) + fil("M3 60V-190", MAT.acier[4], 2.6, 0.9) + relief(trace([[-62, -232, 1], [58, -236, 1], [50, -196], [22, -172], [-22, -172], [-54, -192]]), MAT.acier, { rond: 13, contre: 4 }) + touche(ellipse(-2, -234, 61, 12), ["#6877B8", "#8E9CCB", "#C4D0EA", "#F2F6FF", "#FFFFFF"]) + forme(ellipse(-2, -232, 50, 8), "#6B4A8E", 0.8);

export function ogres() {
  const duo = (...svg) => recadre(svg.join(""), 0.95, 4);
  const damier = [-72, -36, 0, 36, 72].map((k) => `M${k} -50Q${k * 0.9} 40 ${k * 0.7} 120`).join("") + [-14, 18, 50, 82].map((k) => `M-110 ${k - 22}Q0 ${k + 14} 110 ${k - 30}`).join("");
  return ensemble([
    ["aura", lueur(330, 330, 310, "#FFE9B0", 0.3, 0.95), sol(270, 220), sol(500, 140)],
    [
      "cape",
      duo(
        // le bras du fond brandit la louche
        cuistot(),
        place(574, 258, louche(), 2) + membre([[566, 268], [606, 330], [606, 300], [582, 258]], [82, 64, 52, 38], TERRE, { rond: 14, contre: 4.5 }) + griffe(576, 258, TERRE, { ech: 0.95, angle: 2 }),
        // la relique, coincée sous l'autre bras
        lueur(404, 344, 90, VERT, 0.8) + place(404, 340, relief(trace([[0, -44, 1], [30, -16, 1], [22, 34, 1], [-22, 34, 1], [-30, -16, 1]]), ["#1F6A72", "#2FA47C", "#6FE89A", "#D0FFD4", "#FFFFFF"], { rond: 7, contre: 3, dedans: fil("M0 -44L-8 -10L-22 34M-8 -10L30 -16M-8 -10L-30 -16M-8 -10L22 34", "#E8FFE4", 2, 0.7) }) + touche(ruban([[-28, 28], [0, 36], [28, 28]], [12, 13, 12]), MAT.laiton), -10) +
          membre([[420, 262], [382, 320], [396, 372]], [74, 60, 44], TERRE, { rond: 13, contre: 4 }) + griffe(420, 374, TERRE, { ech: 0.85, angle: 180 }),
        place(464, 168, amas([[[10, -74], [30, -120], [10, -140], [40, -168], 34], [[14, -74], [50, -110], [54, -130], [84, -142], 30]].map((m) => meche(...m)).join(""), "#6E2A4E", 1, 0.6) + touche(ellipse(18, -88, 16, 10), MAT.laiton) + tete(TERRE, { iris: "#8FE0C8", ouvert: [0.8, 0.5], langue: true, sourcil: "#6E2A4E" }) + tresse([[-12, 104], [-20, 140], [-8, 178]], 26, MAT.cheveuxRoux, { perles: [0.85] }), 3, 0.94),
      ),
    ],
    ["corps", duo(goinfre())],
    [
      "tenue",
      duo(
        // la serviette à carreaux
        forme(ellipse(214, 330, 104, 26), OLIVE[0], 0.5, 9) +
          relief(trace([[120, 314, 1], [214, 344], [316, 304, 1], [300, 372], [262, 436, 1], [214, 402, 1], [170, 442, 1], [138, 378]]), MAT.lin, { rond: 11, contre: 3.4, dedans: `<g transform="translate(216 336)">${fil(damier, "#E2586A", 8, 0.55)}</g>` }) + touche(trace([[302, 296], [342, 268, 1], [336, 300], [352, 322, 1], [310, 318]]), MAT.lin) + touche(ellipse(310, 308, 12, 14), MAT.lin),
      ),
    ],
    [
      "tete",
      duo(
        place(208, 228, tete(OLIVE, { ouvert: [0.55, 0.7] }) +
          // un petit tortillon et un anneau
          amas([[[-4, -84], [-24, -110], [-2, -126], [-22, -150], 26], [[2, -84], [16, -116], [2, -128], [24, -146], 20]].map((m) => meche(...m)).join(""), "#3A2350", 1, 0.6) + rouet(136, 0, 15, 9), -4, 1.1),
      ),
    ],
    [
      "arme",
      duo(
        membre([[128, 338], [76, 390], [62, 440], [70, 470]], [84, 72, 58, 44], OLIVE, { rond: 15, contre: 4 }) + place(56, 604, fourchette(), 1) + griffe(56, 462, OLIVE, { ech: 1.1, angle: 2 }),
        membre([[352, 340], [408, 410], [386, 470], [336, 474]], [92, 78, 58, 42], OLIVE, { rond: 16, contre: 5.5, dedans: verrues([[402, 392, 8], [410, 416, 6]], OLIVE) }) + griffe(322, 474, OLIVE, { ech: 1.05, angle: 92 }),
      ),
    ],
    ["eclat", etoile(410, 300, 9, "#FFFFFF"), brume([[190, 604, 160], [490, 604, 150]]), poussiere(26, 14, (h) => [40 + 560 * h(), 60 + 520 * h(), 1.3], "#FFF1C0", 0.9)],
  ]);
}
