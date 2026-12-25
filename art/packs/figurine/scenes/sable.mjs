// Le sable : midi, un ciel de turquoise. Des dunes roses, la grande roue d'une machine oubliée, le crâne d'un dragon qui
// sert de porche au vent, et au loin l'aiguille d'un cadran solaire haut comme une tour.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { PALETTE: P, RELIEF: R } = S;
const DUNE = "#f7cf94";
const OS = "#fbf0dc";

export const sable = () => [S.calque("fond", ciel), S.calque("lointain", lointain), S.calque("vestiges", vestiges), S.calque("dunes", dunes), S.calque("premier", premier)];

const ciel = () =>
  C.ciel([[0, "#35b8cf"], [0.45, "#8fe0dc"], [0.8, "#e2f7e4"], [1, "#fff6d8"]], 330) + C.halo(690, 70, 260, 200, "#fffbe0", 1, "#ffffff") + S.ovale(690, 70, 34, 34, "#ffffff") +
  C.cumulus(210, 96, 0.8, "#f2fbf6", "#ffffff", "#6fc4cc", 0.85) + C.cumulus(330, 150, 0.45, "#f2fbf6", "#ffffff", "#7fccd0", 0.75, 5) + C.cumulus(842, 150, 0.6, "#f2fbf6", "#ffffff", "#6fc4cc", 0.8, 5);

function lointain() {
  const aiguille = "M470 300L492 78L498 70L506 80L532 300Z";
  return (
    `<g filter="${S.flou(1.4, 0.1)}">` + S.colline([[-20, 286], [140, 250], [320, 280], [500, 262], [660, 284], [820, 246], [980, 276]], 400, "#fbd9c4", { f: 12, haut: "#fff1dc" }) + "</g>" +
    // le gnomon : une aiguille de pierre, son cadran d'or à demi pris dans la dune
    S.ovale(500, 300, 150, 26, "#fff4dc") + S.ligne("M368 296A134 20 0 0 1 632 296", "#eebf74", 9) + S.ligne("M386 288l14 5M424 278l10 7M466 272l4 8M536 272l-4 8M578 278l-10 7M614 288l-14 5", "#d99a58", 4) +
    S.trace("M500 296L392 318L420 326Z", "#c98a9c", `opacity=".45" filter="${S.flou(2.2)}"`) +
    C.argile(aiguille, "#fffaf0", "#f2c9b4", 8, "#d9808a", [0, 0, 1, 0.2]) + S.ligne("M478 236L526 240M484 178L518 181M488 128L511 130", "#e0a08c", 4, 'opacity=".55"') + S.metal("M492 80L499 48L507 82Z", { f: 3 }) +
    // une caravane, minuscule
    S.trace([[541, 0.8], [564, 0.9], [588, 0.76]].map(([x, t]) => `M${x} 268q${4 * t} ${-10 * t} ${9 * t} ${-4 * t}q${4 * t} ${-9 * t} ${8 * t} 0q${5 * t} ${-8 * t} ${7 * t} ${-9 * t}l${5 * t} 2l${-5 * t} ${3 * t}q${-1 * t} ${9 * t} ${-5 * t} ${10 * t}l1 ${12 * t}h-2l${-2 * t} ${-10 * t}h${-9 * t}l${-1 * t} ${10 * t}h-2z`).join(""), "#c98a86", 'opacity=".8"')
  );
}

function vestiges() {
  const crane = S.courbe([[618, 330], [606, 300], [640, 268], [700, 240], [748, 206], [812, 176], [880, 178], [930, 214], [944, 270], [930, 340], [900, 400], [760, 420], [680, 400], [700, 366], [690, 346], [650, 344]]);
  return (
    // la roue, à gauche, plus haute qu'une maison
    S.rouage({ x: 168, y: 292, r: 150, dents: 24, h: 24, trou: 34, rayons: 7, rot: 5, couleur: "#d99a4e" }) + S.metal(S.rond(168, 292, 58) + S.rond(168, 292, 24), { couleur: P.cuivre, f: 8, plus: 'fill-rule="evenodd"' }) + [0, 72, 144, 216, 288].map((a) => S.rivet(Math.round(168 + 41 * Math.cos((a * Math.PI) / 180)), Math.round(292 + 41 * Math.sin((a * Math.PI) / 180)), 6)).join("") +
    // le crâne de dragon : corne, orbite, dents
    S.relief(S.trace([[860, 190, 910, 100, 980, 86, 40], [806, 186, 826, 118, 872, 78, 28]].map(S.meche).join(""), S.droit([0, 0, 0, 1], "#fff8ea", "#e8c4a4")), { ...S.RELIEF_PIERRE, f: 8, o: "#a85f7c" }) +
    S.relief(S.trace(crane, S.droit([0, 0, 0.4, 1], "#fffdf4", OS, "#e0b8a4")), { ...S.RELIEF_PIERRE, f: 18, o: "#a85f7c" }) +
    S.trace(S.courbe([[776, 262], [806, 234], [850, 238], [862, 268], [836, 294], [794, 292]]), S.droit([0, 0, 0, 1], "#8a4a6c", "#c98a84")) + S.ovale(652, 292, 12, 7, "#a8647c", 'transform="rotate(-32 652 292)"') +
    S.ligne("M700 262Q742 236 786 214M876 300Q880 340 866 380", "#d9a894", 5, 'opacity=".6"') +
    [[640, 344, 34], [668, 346, 26], [716, 366, 30], [742, 378, 24]].map(([x, y, h]) => S.croc(x, y, h, 6, 11)).join("") +
    // un lézard dort dans l'orbite
    S.relief(S.trace(S.courbe([[800, 290], [812, 276], [832, 280], [846, 274], [850, 284], [836, 292]]), "#5fc49c"), { ...R.petit, f: 3 }) + S.ligne("M838 281q4 3 8 0", "#1f4a4c", 2)
  );
}

const dunes = () =>
  S.colline([[-20, 372], [90, 352], [230, 366], [360, 384], [500, 372], [640, 386], [780, 372], [900, 356], [980, 366]], 560, DUNE, { f: 18, haut: "#fff0c4" }) +
  // l'arête d'une dune, ombre rose
  S.trace("M-20 372Q110 330 240 368Q170 380 110 410Q50 436 -20 440Z", "#f0a894", `opacity=".45" filter="${S.flou(5, 0.1)}"`) + S.trace("M980 366Q880 340 760 376Q830 388 880 412Q930 434 980 436Z", "#f0a894", `opacity=".4" filter="${S.flou(5, 0.1)}"`) + C.arene("#fffbe4", 0.8, 416) +
  // rides du vent
  S.ligne("M260 440Q320 432 380 442T500 440M330 462Q400 452 470 464T620 460M90 474Q160 464 230 476M640 440Q700 432 760 442M700 480Q780 468 860 482M180 506Q260 496 340 508M520 500Q600 490 680 502", "#eeb480", 4, 'opacity=".5"') + S.ligne("M260 445Q320 437 380 447T500 445M330 467Q400 457 470 469T620 465M640 445Q700 437 760 447", "#fff6d8", 3, 'opacity=".7"');

const premier = () =>
  S.relief(S.trace(S.boudin([[930, 470], [930, 400]], 16) + S.boudin([[930, 440], [958, 436], [960, 410]], 9), "#6fbf7a"), { ...R.peau, f: 5, o: "#2a5a5c" }) + S.ligne("M924 404V466M935 402V466", "#c8f0a0", 2.4, 'opacity=".7" stroke-dasharray="4 6"') + S.trace(S.etoile(930, 385, 11, 6, 0.6), "#ff8fa0") +
  S.metal(S.dentsDeRouage(44, 470, 28, 9, 11) + S.rond(44, 470, 10), { couleur: P.cuivre, f: 5, plus: 'fill-rule="evenodd"' }) + C.argile(S.courbe([[-20, 474], [30, 470], [90, 484], [130, 510], [-20, 540]]), "#ffe9b8", DUNE, 8, "#c97a7c") +
  S.trace([[300, 462], [318, 458], [336, 465], [354, 461]].map(([x, y]) => `M${x} ${y}l3 -5l3 5M${x + 3} ${y + 1}v-6`).join(""), "none", 'stroke="#d99a6a" stroke-width="2"') + C.pied("#e08a6a", 0.42);
