// Le ravin : un camp de tentes au bord du vide, fin d'après-midi. L'éperon de droite a une tête de dragon ; on ne s'en
// aperçoit qu'au deuxième coup d'œil.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { PALETTE: P, RELIEF: R } = S;
const ROC = "#e08a5c";
const SOL = "#f0b878";

export const ravin = () => [S.calque("fond", ciel), S.calque("lointain", lointain), S.calque("parois", parois), S.calque("sol", sol), S.calque("camp", camp), S.calque("premier", premier)];

const ciel = () =>
  C.ciel([[0, "#ff9f6e"], [0.3, "#ffc07a"], [0.65, "#ffe3a4"], [1, "#fff2cc"]], 380) + C.halo(430, 214, 330, 240, "#fff0b0", 1, "#fffdf0") + S.ovale(430, 214, 40, 40, "#fffbe8") +
  C.cumulus(250, 84, 0.9, "#ffd6b4", "#fff6e0", "#e8806a", 0.9) + C.cumulus(640, 66, 1.1, "#ffcfae", "#fff2d8", "#e8806a", 0.9) + C.cumulus(520, 128, 0.5, "#ffdcb8", "#fff6e0", "#e8906a", 0.8, 5) +
  C.dragon(470, 60, 0.4, "#e8836a", "#d9705f", 0.6, -8);

/** Des mesas en enfilade, de plus en plus pâles ; un fil d'eau au fond. */
const mesa = (x, l, haut, bas, c) => S.courbe([[x - l * 1.25, bas, 1], [x - l * 1.02, haut + 40], [x - l * 0.96, haut + 6, 1], [x - l * 0.4, haut], [x + l * 0.5, haut + 3], [x + l * 0.94, haut + 4, 1], [x + l * 1.02, haut + 44], [x + l * 1.3, bas, 1]], { souplesse: 0.6 });
const lointain = () =>
  `<g filter="${S.flou(1.4, 0.1)}">` + C.argile(mesa(330, 62, 206, 380) + mesa(566, 84, 188, 380), "#ffd9a8", "#f7b98a", 8, "#d9705f") + C.argile(mesa(452, 30, 244, 380) + mesa(650, 60, 236, 380), "#fcc894", "#f0a478", 8, "#c95f5f") + "</g>" +
  S.trace("M446 300Q470 316 456 340Q444 366 474 392H506Q480 366 488 342Q500 316 462 298Z", S.droit([0, 0, 0, 1], "#fff8dc", "#a8e0e8"), 'opacity=".9"') + C.halo(470, 316, 190, 60, "#ffe9b8", 0.7) +
  // la brume violette qui monte du gouffre
  S.ovale(500, 392, 300, 46, "#b06a9c", `opacity=".55" filter="${S.flou(13, 0.4)}"`);

const strates = (d, clip) => S.dans(clip, S.ligne(d, "#a84f4c", 9, `opacity=".32" filter="${S.flou(2.2, 0.1)}"`) + S.ligne(d, "#ffd9a0", 4, `opacity=".55" transform="translate(0 8)" filter="${S.flou(1.4, 0.1)}"`));
function parois() {
  const gauche = S.courbe([[-20, 60, 1], [60, 70], [150, 66], [196, 84], [204, 130], [236, 150], [250, 196], [240, 232], [276, 262], [290, 320], [330, 372], [330, 420, 1], [-20, 420, 1]], { souplesse: 0.7 });
  // l'éperon : une corne en arrière, l'arcade, le museau tourné vers le vide, la mâchoire entrouverte
  const droite = S.courbe([[980, 66, 1], [940, 58], [900, 26, 1], [884, 58], [856, 66], [836, 92], [800, 96], [778, 122], [730, 130], [694, 122, 1], [674, 138], [660, 160], [668, 178], [704, 186], [742, 190], [712, 204], [690, 212], [698, 226], [742, 236], [768, 262], [752, 304], [716, 344], [664, 382], [650, 420, 1], [980, 420, 1]], { souplesse: 0.7 });
  return (
    C.argile(gauche, S.clair(ROC, 0.24), S.ombre(ROC, 0.16), 18, "#7a2f5c", [0, 0, 1, 0.5]) + strates("M-20 128Q50 118 120 126M160 130Q186 130 210 138M-20 204Q40 190 90 194M130 196Q200 190 260 208M-20 268Q90 250 170 262M210 264Q250 264 290 278M-20 330Q100 318 200 330", gauche) +
    C.argile(droite, S.clair(ROC, 0.2), S.ombre(ROC, 0.18), 18, "#7a2f5c", [0, 0, 1, 0.4]) + strates("M770 270Q830 252 884 262M920 250Q950 244 990 250M716 344Q800 318 860 330M900 322Q940 316 990 322M850 104Q900 92 990 104", droite) +
    // l'arcade et l'orbite : un creux d'ombre, rien de plus
    S.trace(S.courbe([[780, 134, 1], [802, 126], [830, 136, 1], [806, 146]]), "#8a3f54", 'opacity=".75"') + S.ovale(684, 150, 7, 3.6, "#8a3f54", 'transform="rotate(-24 684 150)" opacity=".55"') +
    pont() + S.herbes([[180, 74, 16], [120, 66, 13], [856, 70, 13], [946, 62, 15]], "#c9a84c")
  );
}

/** Le pont de corde, d'une paroi à l'autre. */
function pont() {
  const Y = (x) => 252 + 44 * (1 - ((x - 495) / 255) ** 2);
  let planches = "", cordes = "";
  for (let x = 252; x < 752; x += 13) planches += `M${x} ${Math.round(Y(x))}h9l1 6h-10z`;
  for (let x = 262; x < 750; x += 39) cordes += `M${x} ${Math.round(Y(x))}V${Math.round(Y(x) - 26)}`;
  const arc = (k) => `M244 ${252 + k}Q495 ${340 + k} 758 ${252 + k}`;
  return S.relief(S.ligne("M242 262V210M760 262V210", "#a8644c", 9), { ...R.cuir, f: 3 }) + S.ligne(arc(-26) + cordes, "#9a5a4c", 2.6) + S.relief(S.trace(planches, "#b9734e"), { ...R.petit, f: 1.5, o: "#5a1f40" });
}

const sol = () =>
  S.colline([[-20, 392], [120, 372], [260, 384], [400, 376], [520, 386], [680, 374], [820, 384], [980, 370]], 560, SOL, { f: 12, haut: "#ffe0a0" }) + C.arene("#fff2c4", 0.7, 420) +
  S.ligne("M20 462Q200 446 360 466M560 470Q740 448 940 468M120 506Q300 494 460 510", "#ffe9b4", 9, `opacity=".45" filter="${S.flou(5, 0.3)}"`) +
  S.rocher([[352, 398], [364, 384], [384, 386], [394, 400], [374, 408]], "#e8a878", { f: 5 }) + S.rocher([[612, 402], [628, 382], [652, 386], [662, 404], [636, 412]], "#e8a878", { f: 5 });

function tente(x, y, e, toile, bande) {
  const pan = "M-92 40Q-40 -20 -6 -98Q8 -104 14 -96Q44 -18 96 40Q50 54 0 52Q-52 54 -92 40Z";
  const rayures = "M-66 46Q-20 -20 -2 -98L6 -98Q-6 -20 -22 52ZM24 52Q18 -20 10 -98L16 -92Q34 -20 70 46Z";
  return S.place(x, y,
    S.auSol(6, 48, 112, 14, 0.4) + S.ligne("M4 -94V-124M-88 40L-122 56M92 40L124 56", "#8a5244", 5) + S.relief(S.trace(S.courbe([[4, -124, 1], [26, -122], [50, -112, 1], [28, -106], [4, -102, 1]]), bande), { ...R.tissu, f: 3 }) +
    S.relief(S.trace(pan, S.droit([0, 0, 1, 0.3], S.clair(toile, 0.4), toile, S.ombre(toile, 0.2))) + S.dans(pan, S.trace(rayures, bande, 'opacity=".9"')), { ...R.tissu, f: 12, o: "#5a1f4c" }) +
    S.trace("M-14 52Q-4 10 4 -34Q18 10 28 52Z", "#6a2f4c") + S.trace("M-6 52Q0 20 6 -10Q12 20 14 52Z", "#ffb45a", `opacity=".75" filter="${S.flou(3.4)}"`) + S.relief(S.trace("M-14 52Q-4 10 4 -34Q-22 4 -34 52Z", S.clair(toile, 0.3)), { ...R.tissu, f: 3, o: "#5a1f4c" }), { e });
}
function camp() {
  return (
    tente(232, 344, 0.62, "#f6e4c8", "#d8574f") + tente(106, 372, 1, "#fbeacb", "#3f8f9c") + tente(858, 366, 0.94, "#fbeacb", "#8a62b0") +
    // un feu, une marmite sur trépied, un tonneau
    C.lueurs([[262, 416, 34]], "#ffb84a", 0.6) + S.feu([[262, 424, 46, 13, -4], [252, 425, 26, 8, -6], [273, 425, 28, 8, 6]], { f: 3 }) + S.ligne("M240 430L284 422M240 422L284 430", "#7a4238", 8) + S.ligne("M232 434L262 356L294 434M262 356V376", "#7a4a4c", 5) + S.metal(S.courbe([[240, 378], [262, 374], [284, 378], [282, 396], [262, 406], [242, 396]]), { couleur: "#7f88b0", f: 5 }) +
    S.relief(S.trace(S.courbe([[730, 384, 1], [752, 380], [774, 384, 1], [780, 404], [774, 426, 1], [752, 430], [730, 426, 1], [724, 404]]), P.bois), { ...R.cuir, f: 5 }) + S.ligne("M727 394Q752 400 777 394M727 416Q752 422 777 416", P.acier, 5) + S.rouage({ x: 712, y: 424, r: 15, dents: 10 })
  );
}

const premier = () => S.herbes([[30, 456, 24], [62, 466, 18], [330, 442, 13], [600, 444, 13], [910, 452, 24], [944, 462, 18]], "#c9a84c") + S.rocher([[-14, 520], [10, 486], [52, 482], [78, 512], [60, 545], [0, 550]], "#d98a68") + S.rocher([[896, 536], [918, 500], [958, 494], [984, 520], [970, 552], [910, 552]], "#d98a68") + C.pied("#c9605c", 0.42);
