// La clairière : l'aube passe entre les troncs. Un cercle de petites pierres, des champignons, et quelqu'un qui dort encore
// dans le creux du grand chêne.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { RELIEF: R } = S;
const ECORCE = "#8a6a6c";
const PIERRE = "#c9d0d8";

export const clairiere = () => [S.calque("fond", ciel), S.calque("lointain", lointain), S.calque("sol", sol), S.calque("arbres", arbres), S.calque("premier", premier)];

const ciel = () => C.ciel([[0, "#3fa58c"], [0.32, "#83d49c"], [0.72, "#e2f5b0"], [1, "#fffbe0"]], 360) + C.halo(486, 246, 300, 210, "#fbffd0", 1, "#ffffff");

const troncLoin = (x, l, y = 372) => `M${x - l} ${y}Q${x - l * 0.5} ${y - 60} ${x - l * 0.55} -10H${x + l * 0.55}Q${x + l * 0.5} ${y - 60} ${x + l} ${y}Z`;
function lointain() {
  return (
    `<g filter="${S.flou(2.2, 0.1)}">` + S.trace([[330, 9], [392, 7], [432, 5], [560, 6], [604, 8], [656, 10]].map(([x, l]) => troncLoin(x, l, 340)).join(""), "#8fd0a4", 'opacity=".85"') + S.nuage([[236, 70, 34], [270, 84, 26], [296, 52, 36], [330, 66, 24], [356, 30, 34], [392, 40, 22], [420, 8, 30], [462, 0, 22], [520, 0, 22], [556, 10, 30], [590, 40, 22], [622, 30, 34], [650, 66, 24], [684, 52, 36], [712, 84, 26], [744, 70, 34]], "#79c994", { f: 12, haut: "#dcfbb4", reglage: { o: "#2f8a7c", fo: 0.4 } }) + S.trace([[284, 15], [698, 16]].map(([x, l]) => troncLoin(x, l, 356)).join(""), "#7fc4a0") + "</g>" +
    // le cerf, tout au fond, dans la lumière
    S.place(478, 306, S.trace("M-26 22L-22 -4Q-30 -14 -34 -22Q-48 -22 -48 -28L-36 -38Q-30 -40 -26 -34L-16 -14Q8 -16 24 -10Q32 -6 30 4L28 26L31 44H26L20 20Q0 18 -10 18L-12 44H-17L-20 20L-24 44H-29Z", "#ffffff") + S.ligne("M-34 -38Q-44 -52 -38 -64M-40 -50L-50 -58M-28 -38Q-22 -52 -28 -66M-25 -50L-14 -58", "#ffffff", 3.4), { e: 0.74 }).replace("<g", '<g opacity=".85"') +
    `<g filter="${S.flou(2.2, 0.1)}">` + S.nuage([[250, 356, 30], [300, 350, 24], [352, 356, 20], [610, 356, 22], [660, 350, 26], [716, 356, 28]], "#7cc890", { f: 8, haut: "#dcf8b0", reglage: { o: "#2f8a7c", fo: 0.4 } }) + "</g>"
  );
}

const sol = () =>
  S.colline([[-20, 372], [140, 352], [320, 358], [480, 350], [650, 358], [820, 350], [980, 370]], 560, "#8fd48a", { f: 12, haut: "#e4fbb0" }) + C.arene("#fdffd8", 0.85, 396) +
  S.ligne("M40 446Q200 430 340 448M620 452Q780 432 930 450M140 496Q300 482 440 500M560 500Q700 486 850 502", "#d8f8a8", 9, `opacity=".45" filter="${S.flou(5, 0.3)}"`) +
  C.rayons(180, -160, [[48, 2.4], [55, 1.6], [61, 2.6], [67, 1.4]], 860, "#fffde0", 0.95) +
  // le cercle : des pierres comme des dents de lait, les plus petites au fond
  [[352, 372, 0.5], [408, 362, 0.42], [470, 358, 0.4], [536, 361, 0.42], [592, 370, 0.5], [318, 396, 0.72], [630, 394, 0.74]].map(([x, y, t], i) => menhir(x, y, t, i)).join("");

/** Une pierre levée ; une rune en croissant sur une sur deux. */
const menhir = (x, y, t, i) =>
  S.place(x, y, S.auSol(6, 2, 36, 7) + C.argile(S.courbe([[-24, 4], [-26, -40], [-16, -76], [4, -88], [20, -74], [26, -36], [24, 4], [0, 9]]), "#f2f6f0", PIERRE, 12, "#3f5a84", [0, 0, 1, 0.4]) + (i % 2 ? "" : S.trace(S.croissant(2, -46, 10), "#7fc4a4")) + S.mousse([[-12, -80, 9], [2, -88, 10]]), { e: t, rot: (i % 3) * 3 - 3 });

function arbres() {
  const gauche = S.courbe([[-30, 560, 1], [-30, -20, 1], [150, -20, 1], [146, 90], [158, 200], [150, 300], [176, 372], [232, 416], [290, 436, 1], [200, 442], [150, 430], [130, 470, 1], [80, 440], [20, 460]], { souplesse: 0.8 });
  const droite = S.courbe([[990, 560, 1], [990, -20, 1], [842, -20, 1], [838, 110], [822, 220], [834, 320], [806, 388], [742, 424], [688, 440, 1], [780, 450], [836, 432], [866, 470, 1], [910, 444], [950, 464]], { souplesse: 0.8 });
  const fils = "M30 -20Q50 160 20 330M84 -20Q100 120 88 260Q80 360 110 410M900 -20Q880 130 900 280Q908 360 880 412M950 20Q936 160 956 330";
  const ecorce = (d, axe) => S.relief(S.trace(d, S.droit(axe, "#c9a488", ECORCE, "#5f4a6c")), { ...R.cuir, o: "#2f2458", f: 18 });
  return (
    ecorce(gauche, [1, 0, 0, 0.1]) + ecorce(droite, [0, 0, 1, 0.1]) + S.ligne(fils, "#4a3458", 5, 'opacity=".4"') + S.ligne(fils, "#f0d0a8", 3, 'opacity=".4" transform="translate(7 0)"') +
    // le creux du chêne : une chouette somnole, un œil sur deux
    S.trace(S.courbe([[60, 176], [92, 156], [122, 178], [124, 218], [94, 240], [62, 218]]), "#3a2850") + S.ligne(S.courbe([[60, 176], [92, 156], [122, 178], [124, 218], [94, 240], [62, 218]]), "#b98f7c", 7) +
    S.relief(S.trace(S.courbe([[70, 226], [70, 190], [76, 176, 1], [92, 184], [110, 176, 1], [116, 192], [116, 226], [94, 236]]), "#c9a07c"), { ...R.tissu, f: 8 }) + S.ovale(82, 200, 10, 10, "#fff6d8") + S.ovale(104, 200, 10, 10, "#fff6d8") + S.ovale(104, 200, 5, 6, "#3a2850") + S.ligne("M74 201Q82 207 90 201", "#6a4a5c", 3) + S.trace("M89 206h9l-4.500 9z", "#f0a03c") +
    // du lierre, de la mousse, un tamia
    S.mousse([[150, 330, 12], [160, 348, 15], [172, 366, 13]]) + S.mousse([[826, 250, 11], [832, 268, 13]]) + S.mousse([[806, 392, 13], [784, 404, 15], [758, 416, 12]]) +
    // les frondaisons, en haut
    S.nuage([[-10, 20, 60], [60, -4, 56], [130, 14, 50], [190, -6, 44], [236, 14, 30], [172, 38, 26]], "#4faf84", { f: 12, haut: "#c8f59a", reglage: { o: "#1f4f74", fo: 0.55 } }) + S.nuage([[970, 24, 60], [900, -2, 56], [830, 16, 50], [770, -8, 44], [726, 12, 28], [800, 42, 24]], "#4faf84", { f: 12, haut: "#c8f59a", reglage: { o: "#1f4f74", fo: 0.55 } })
  );
}

/** Des lianes à clochettes, qui descendent de la voûte. */
const lianes = () => {
  const liste = [[372, 150, 10], [402, 96, -8], [446, 66, 6], [528, 74, -6], [566, 118, 8], [594, 168, -10]];
  return S.ligne(liste.map(([x, l, k]) => `M${x} -10Q${x + k * 2} ${l * 0.5} ${x + k * 0.4} ${l}`).join(""), "#3f9c74", 3.4) +
    S.relief(S.trace(liste.flatMap(([x, l, k]) => [0.35, 0.6, 0.82].filter((t) => t * l > 44).map((t, i) => { const [px, py, s] = [x + k * 1.6 * Math.sin(Math.PI * t), l * t, i % 2 ? 1 : -1]; return S.courbe([[px, py, 1], [px + s * 9, py - 5], [px + s * 17, py + 2, 1], [px + s * 8, py + 6]]); })).join(""), "#5fbf7c"), { ...R.petit, f: 1.5, o: "#1f5a64" }) +
    S.relief(S.trace(liste.map(([x, l, k]) => { const px = x + k * 0.4; return S.courbe([[px - 4, l - 2], [px + 4, l - 2], [px + 7, l + 10], [px + 12, l + 19, 1], [px + 4, l + 17], [px, l + 21, 1], [px - 4, l + 17], [px - 12, l + 19, 1], [px - 7, l + 10]]); }).join(""), S.droit([0, 0, 0, 1], "#ffffff", "#d8b8ff")), { ...R.petit, f: 3, o: "#5a4aa8" });
};
const champignon = (x, y, t, c) => S.place(x, y, S.relief(S.trace("M-7 2Q-4 -14 -6 -24H6Q4 -14 8 2Q0 6 -7 2Z", "#fff3e0"), { ...R.petit, f: 3 }) + S.relief(S.trace("M-26 -20Q-22 -46 0 -48Q22 -46 26 -20Q0 -12 -26 -20Z", c), { ...R.peau, f: 5 }) + S.trace(S.rond(-10, -32, 4) + S.rond(6, -38, 5) + S.rond(15, -26, 3), "#fffaf0"), { e: t });
const premier = () =>
  lianes() + champignon(232, 430, 0.9, "#f0685a") + champignon(258, 438, 0.6, "#f0685a") + champignon(206, 440, 0.5, "#f59a5a") + champignon(724, 436, 0.8, "#8a7fe0") + champignon(700, 442, 0.5, "#8a7fe0") +
  S.herbes([[24, 480, 30], [60, 492, 22], [176, 456, 18], [300, 440, 13], [660, 442, 14], [780, 458, 18], [900, 486, 28], [940, 478, 22]], "#5fbf7c") + C.fleurettes([[118, 486, "#ffffff", 1.3], [150, 500, "#ffe08a", 1.2], [830, 488, "#ffffff", 1.3], [862, 504, "#d8c4ff", 1.2], [340, 450, "#ffffff"], [612, 452, "#ffe08a"]]) +
  C.lueurs([[270, 250, 7], [360, 300, 6], [420, 180, 6], [600, 230, 7], [690, 300, 7], [560, 330, 5], [220, 330, 6], [750, 200, 6]], "#fff27a", 0.9) + S.trace([[270, 250, 3], [360, 300, 2.6], [420, 180, 2.4], [600, 230, 3], [690, 300, 3], [560, 330, 2.2], [220, 330, 2.6], [750, 200, 2.6]].map(([x, y, r]) => S.rond(x, y, r)).join(""), "#fffff0") + C.pied("#2f8a84", 0.45);
