// Les montagnes : une averse s'en va, un arc-en-ciel la remplace. Un bouquetin sur sa corniche trouve qu'il y a du monde.
// À droite, l'entrée d'une caverne, avec des os rangés devant : les propriétaires sont soigneux.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { RELIEF: R } = S;

export const montagnes = () => [S.calque("fond", ciel), S.calque("cimes", cimes), S.calque("lointain", lointain), S.calque("parois", parois), S.calque("sol", sol), S.calque("premier", premier)];

const ciel = () => {
  const arc = (r, c) => S.ligne(`M${520 - r} 380A${r} ${r} 0 0 1 ${520 + r} 380`, c, 11);
  return (
    C.ciel([[0, "#6fa4e4"], [0.5, "#a9d0f6"], [0.85, "#e4f3fb"], [1, "#fdf6e4"]], 360) + C.halo(700, 60, 330, 220, "#fff6d8", 0.95, "#ffffff") +
    `<g opacity=".55" filter="${S.flou(3.4, 0.1)}">${arc(310, "#ff8f8a") + arc(300, "#ffc07a") + arc(290, "#fff08a") + arc(280, "#9fe08a") + arc(270, "#7fc8f4") + arc(260, "#a89cf0")}</g>` +
    C.cumulus(170, 60, 1.6, "#8fa8dc", "#dce9fb", "#4f68b4", 0.95, 12) + C.cumulus(60, 104, 1.1, "#9fb4e4", "#e6f0fd", "#5a74bc", 0.95) + C.cumulus(330, 40, 0.9, "#b4c8ee", "#f2f8ff", "#6f8acc", 0.9) + C.cumulus(800, 96, 0.8, "#e4effb", "#ffffff", "#8fb0e4", 0.9) +
    S.ligne("M96 130l-30 110M136 134l-34 124M176 132l-34 124M216 130l-32 116M256 122l-28 104M60 150l-24 90M296 104l-22 84M336 90l-18 66", "#ffffff", 3.4, 'opacity=".5"') + C.dragon(536, 26, 0.32, "#7f9fdc", "#6f8fd0", 0.6, -6)
  );
};

/** Des pics : une face au soleil, une face à l'ombre, un chapeau de neige. */
function cimes() {
  const pic = (x, y, l, bas, c, neige = 0.34) => {
    const d = `M${x - l} ${bas}L${x - l * 0.42} ${y + (bas - y) * 0.44}L${x - l * 0.3} ${y + (bas - y) * 0.4}L${x} ${y}L${x + l * 0.34} ${y + (bas - y) * 0.36}L${x + l * 0.46} ${y + (bas - y) * 0.42}L${x + l} ${bas}Z`;
    const n = y + (bas - y) * neige;
    return S.relief(S.trace(d, S.droit([0, 0, 0, 1], S.clair(c, 0.2), S.clair(c, 0.45)), 'stroke-linejoin="round"') + S.dans(d, S.trace(`M${x} ${y - 4}L${x + l * 0.1} ${n}L${x - l * 0.04} ${n + (bas - y) * 0.2}L${x + l * 0.14} ${bas}H${x - l}V${y}Z`, "#4f62b4", 'opacity=".26"') + S.trace(`M${x - l} ${y - 10}H${x + l}V${n - 8}L${x + l * 0.3} ${n + 8}L${x + l * 0.2} ${n - 10}L${x + l * 0.08} ${n + 18}L${x - l * 0.04} ${n - 4}L${x - l * 0.15} ${n + 12}L${x - l * 0.24} ${n - 8}L${x - l * 0.4} ${n + 6}Z`, "#ffffff", 'opacity=".92"')), { ...R.tissu, f: 8, o: "#4a5ab4", fo: 0.35, fc: 0 });
  };
  return `<g filter="${S.flou(1.4, 0.1)}" opacity=".85">` + pic(400, 172, 130, 350, "#9fb8ea") + pic(600, 158, 150, 350, "#9fb8ea") + "</g>" + pic(490, 118, 170, 370, "#86a2e0") + pic(250, 150, 190, 380, "#7f9adc", 0.3) + pic(730, 140, 190, 380, "#7f9adc", 0.3);
}

const sapin = (x, y, t, c = "#4f9f94") => S.place(x, y, S.relief(S.trace("M-5 2H5V-14H-5Z", "#7a5a5c") + S.trace("M0 -112Q8 -84 24 -72Q14 -72 12 -70Q22 -50 34 -42Q22 -42 18 -40Q28 -22 44 -12Q0 0 -44 -12Q-28 -22 -18 -40Q-22 -42 -34 -42Q-22 -50 -12 -70Q-14 -72 -24 -72Q-8 -84 0 -112Z", S.droit([0, 0, 1, 0.6], S.clair(c, 0.4), c, S.ombre(c, 0.25))), { ...R.tissu, f: 5, o: "#1f3f74" }), { e: t });
const lointain = () =>
  S.colline([[-20, 344], [140, 316], [300, 338], [440, 328], [560, 336], [700, 318], [860, 336], [980, 322]], 420, "#8fc4c4", { f: 12, haut: "#d4efdc" }) + [[318, 346, 0.4], [342, 350, 0.5], [366, 348, 0.36], [604, 348, 0.38], [628, 352, 0.5], [654, 346, 0.4], [682, 350, 0.55]].map(([x, y, t]) => sapin(x, y, t, "#7ab8b4")).join("") +
  // un torrent descend entre les deux
  S.trace("M470 330Q500 344 480 360Q452 376 500 396H548Q506 376 520 358Q530 342 484 328Z", S.droit([0, 0, 0, 1], "#ffffff", "#8fd0ee"), 'opacity=".9"');

function parois() {
  const gauche = S.courbe([[-20, 130, 1], [40, 138], [84, 128], [104, 160], [96, 196], [150, 208], [196, 214, 1], [206, 236], [184, 262], [214, 300], [226, 350], [268, 400], [260, 430, 1], [-20, 430, 1]], { souplesse: 0.7 });
  const droite = S.courbe([[980, 80, 1], [910, 88], [880, 124], [820, 134], [780, 170], [786, 214], [742, 250], [734, 310], [690, 356], [676, 420, 1], [980, 430, 1]], { souplesse: 0.7 });
  const roche = (d) => C.argile(d, "#c4cdf0", "#7a84c4", 18, "#2f3a8c", [0, 0, 0.5, 1]);
  const grotte = S.courbe([[796, 412, 1], [790, 340], [812, 288], [856, 264], [904, 280], [930, 336], [930, 412, 1]]);
  return (
    roche(gauche) + S.dans(gauche, S.trace("M-20 120H100L70 168L92 200L-20 206ZM-20 300L60 286L120 330L90 380L-20 400ZM150 214L200 214L186 262L214 300L160 296L130 250Z", "#ffffff", 'opacity=".16"') + S.ligne("M100 200Q60 214 -20 210M184 262Q120 276 40 268M214 304Q130 330 -20 318", "#4f5aa8", 6, `opacity=".4" filter="${S.flou(2.2)}"`) + S.ligne("M100 208Q60 222 -20 218M184 270Q120 284 40 276", "#ffffff", 4, 'opacity=".4"')) + bouquetin() +
    roche(droite) + S.dans(droite, S.trace("M880 124L980 70V150L910 176L860 160ZM742 250L786 214L800 256L770 300L734 310ZM690 356L734 330L760 372L740 420H676Z", "#ffffff", 'opacity=".18"') + S.ligne("M786 214Q860 226 980 206M742 256Q770 262 800 254M734 314Q760 320 784 312", "#4f5aa8", 6, `opacity=".4" filter="${S.flou(2.2)}"`)) +
    S.trace(grotte, S.droit([0, 0, 0, 1], "#3f3a84", "#5a56a4")) + S.ligne(grotte, "#dfe4fa", 6, 'opacity=".5"') + S.dans(grotte, S.ovale(872, 412, 74, 40, "#ffb86a", `opacity=".5" filter="${S.flou(13)}"`) + S.ovale(842, 326, 6, 7, "#ffe98a") + S.ovale(866, 326, 6, 7, "#ffe98a") + S.ovale(841, 327, 2.4, 4, "#3a2464") + S.ovale(865, 327, 2.4, 4, "#3a2464")) + [[816, 292, 26], [842, 272, 34], [882, 274, 30], [908, 292, 24]].map(([x, y, h]) => S.relief(S.trace(S.meche([x, y - 4, x, y + h * 0.5, x + 1, y + h, 8]), "#a4acdc"), { ...S.RELIEF_PIERRE, f: 3 })).join("") +
    S.mousse([[800, 134, 10], [818, 130, 13], [838, 128, 10]], "#8fcfa0") + S.mousse([[56, 134, 10], [74, 130, 12]], "#8fcfa0")
  );
}

const bouquetin = () =>
  S.place(158, 208, S.relief(S.trace("M-26 0L-24 -22Q-30 -36 -18 -42Q0 -46 16 -42L24 -58Q26 -68 38 -68L52 -60Q54 -54 46 -52L38 -50L34 -30Q30 -22 24 -20L22 0H16L15 -20Q0 -16 -14 -20L-18 0Z", "#fff6ea"), { ...R.petit, f: 3, o: "#6a5a9c" }) + S.relief(S.ligne("M34 -68Q22 -92 0 -84M40 -68Q32 -94 10 -96", "#c98f64", 6), { ...R.petit, f: 1.5 }) + S.ovale(42, -60, 1.8, 2.2, "#2a2450") + S.trace("M44 -52l4 10l-9 -7z", "#fff6ea"), { e: 0.92 });

const sol = () =>
  S.colline([[-20, 398], [150, 386], [320, 390], [480, 384], [640, 390], [800, 398], [980, 392]], 560, "#a4cfa8", { f: 12, haut: "#e4f6c0" }) + C.arene("#fbffe0", 0.75, 416) + S.ligne("M40 458Q200 444 360 462M600 462Q760 446 930 462M260 500Q420 488 580 502", "#dff4b8", 9, `opacity=".45" filter="${S.flou(5, 0.3)}"`) +
  sapin(270, 412, 1.02) + sapin(228, 424, 0.76) + sapin(692, 412, 0.72) +
  S.rocher([[330, 410], [340, 392], [364, 388], [380, 402], [372, 416], [344, 418]], "#b4bce0", { f: 5 }) + S.rocher([[622, 412], [634, 398], [654, 400], [662, 414], [640, 420]], "#b4bce0", { f: 5 }) +
  // un cairn, des os bien rangés
  [[742, 420, 26, 11], [743, 402, 20, 9], [741, 387, 15, 8], [742, 374, 10, 6]].map(([x, y, a, b]) => C.argile(S.courbe([[x - a, y], [x - a * 0.5, y - b], [x + a * 0.6, y - b * 0.9], [x + a, y + 1], [x + a * 0.5, y + b * 0.8], [x - a * 0.6, y + b * 0.8]]), "#eef0fb", "#9fa8d8", 5, "#2f3a8c")).join("") +
  [[800, 424, -6], [806, 434, 4], [798, 444, -3]].map(([x, y, r]) => S.place(x, y, S.relief(S.trace(S.boudin([[-20, 0], [20, 0]], 3.4) + S.rond(-22, -3.4, 5) + S.rond(-22, 3.4, 5) + S.rond(22, -3.4, 5) + S.rond(22, 3.4, 5), "#fff6e4"), { ...R.petit, f: 1.5 }), { rot: r })).join("");

const premier = () => S.herbes([[24, 478, 28], [60, 488, 20], [310, 440, 14], [660, 446, 14], [908, 484, 26], [944, 474, 20]], "#74b88c") + C.fleurettes([[110, 482, "#ffffff", 1.3], [142, 496, "#a9b8ff", 1.3], [330, 456, "#ffffff"], [620, 458, "#a9b8ff"], [850, 494, "#ffffff", 1.3], [820, 480, "#ffd98a", 1.2]]) + C.pied("#4a78a8", 0.45);
