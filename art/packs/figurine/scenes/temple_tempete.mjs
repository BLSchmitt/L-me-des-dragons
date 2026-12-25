// Le temple des tempêtes : un vieux sanctuaire au bord de la falaise. L'orage est au large ; une déchirure d'or sous les
// nuages dit qu'il ne durera pas. Le paratonnerre de cuivre, lui, attend son heure.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PIERRE = "#cfc4ea";

export const temple_tempete = () => [S.calque("fond", ciel), S.calque("mer", mer), S.calque("temple", temple), S.calque("terrasse", terrasse), S.calque("mat", mat), S.calque("premier", premier)];

const ciel = () =>
  C.ciel([[0, "#5d56b8"], [0.45, "#8a7fd8"], [0.72, "#d8a8e0"], [0.84, "#ffd79c"], [1, "#fff0b8"]], 330) + C.halo(500, 290, 420, 110, "#ffe08a", 1, "#fffbe0") + C.rayons(500, 40, [[62, 4], [82, 3], [100, 4], [122, 5]], 330, "#ffe9b0", 0.45) +
  // le plafond de nuages, qui s'enroule
  C.cumulus(120, 70, 1.8, "#7a70cc", "#c9bff4", "#352c84", 1, 12) + C.cumulus(840, 60, 2, "#7168c4", "#bdb2f0", "#352c84", 1, 12) + C.cumulus(330, 26, 1.5, "#8a80d8", "#d8ccfa", "#3f358f", 1, 12) + C.cumulus(610, 22, 1.7, "#857ad4", "#d0c4f8", "#3f358f", 1, 12) + C.cumulus(480, 96, 0.9, "#a598e4", "#e8dcff", "#5a4fae", 0.95) +
  // l'éclair, loin, presque joli ; la pluie à droite
  S.trace("M590 104L566 158H580L558 210L604 148H588L612 104Z", "#fffbe0", `opacity=".5" filter="${S.flou(5, 0.4)}" stroke="#ffe98a" stroke-width="10"`) + S.trace("M590 104L566 158H580L558 210L604 148H588L612 104Z", "#fffdf0") +
  S.ligne("M690 130l-20 90M716 124l-24 110M742 130l-22 100M768 126l-24 112M794 132l-22 100M670 136l-14 66", "#e8dcff", 3, 'opacity=".4"') + C.dragon(404, 150, 0.34, "#6a5fc0", "#5a4fb0", 0.7, 6);

function mer() {
  return (
    `<rect y="296" width="960" height="250" fill="${S.droit([0, 296, 0, 420], "#ffe7a8", [0.25, "#a8b8e8"], "#5f74cc")}"/>` + S.ligne("M420 304H580M390 314H470M500 314H620M440 326H560M360 338H430M520 340H640", "#fffbe0", 4, 'opacity=".75"') + S.ligne("M250 330q14 -8 28 0t28 0M620 356q14 -8 28 0t28 0M330 360q14 -8 28 0t28 0M560 372q14 -8 28 0t28 0", "#e8f0ff", 4, 'opacity=".7"') +
    // des aiguilles de roche, un phare minuscule
    C.argile(S.courbe([[634, 330, 1], [642, 280], [656, 252], [668, 276], [680, 330, 1]]) + S.courbe([[676, 330, 1], [686, 300], [696, 290], [706, 330, 1]]), "#a89fdc", "#6f68b8", 8, "#352c84") + S.trace("M651 254L653 228H661L663 254Z", "#fff6e0") + S.trace("M650 228L657 216L664 228Z", "#ff7f6a") + C.lueurs([[657, 232, 9]], "#ffe98a", 0.9)
  );
}

function temple() {
  const pierre = (d, f = 5) => S.relief(S.trace(d, S.droit([0, 0, 0.2, 1], S.clair(PIERRE, 0.55), PIERRE, S.ombre(PIERRE, 0.26))), { ...S.RELIEF_PIERRE, f, o: "#3a2f86" });
  const falaise = S.courbe([[-20, 330, 1], [330, 334, 1], [352, 352], [338, 384], [350, 420], [320, 470, 1], [-20, 470, 1]], { souplesse: 0.7 });
  const colonne = (x, h, cassee = false) => S.colonne({ x, y: 336, h, r: 19, couleur: PIERRE, cassee });
  return (
    C.argile(falaise, "#a89fd8", "#6a60ae", 18, "#2c2474") + S.dans(falaise, S.ligne("M-20 390Q140 380 350 398M-20 436Q140 428 340 442", "#4f4696", 6, `opacity=".45" filter="${S.flou(2.2)}"`)) +
    // le sanctuaire : six colonnes, un fronton fendu, une vague gravée
    pierre(S.cadre(10, 336, 320, 16, 5), 3) + `<rect x="60" y="178" width="220" height="160" fill="#4a3f94" opacity=".55"/>` + C.lueurs([[172, 296, 44]], "#ffcf6a", 0.85) + S.feu([[172, 326, 54, 14, -6], [160, 327, 30, 9, -8], [184, 327, 34, 9, 8]], { f: 3 }) + S.metal(S.courbe([[140, 322], [172, 328], [204, 322], [196, 338], [148, 338]]), { f: 3 }) +
    [44, 104, 240, 298].map((x) => colonne(x, 162)).join("") +
    pierre("M4 152H338V176H4Z") + pierre("M-6 152L170 66L200 82L190 98L206 108L220 92L348 152Z", 8) + S.trace("M34 146L168 82L186 92L178 100L200 122L222 104L308 146Z", "#8f82cc") +
    S.ligne("M88 136q12 -16 24 0t24 0t24 0t24 0t24 0t24 0", "#e8dcff", 6) + S.trace(S.rond(166, 110, 9), "#e8dcff") +
    S.mousse([[20, 152, 9], [34, 148, 12], [48, 152, 8]], "#7fb48a") +
    // bannières tendues par le vent
    [[28, 188], [312, 188]].map(([x, y], i) => S.relief(S.trace(S.courbe([[x, y, 1], [x + 34, y + 4], [x + 62, y - 6], [x + 92, y + 6, 1], [x + 74, y + 18], [x + 90, y + 32, 1], [x + 58, y + 24], [x + 30, y + 34], [x, y + 28, 1]]), i ? "#ff8a6a" : "#5fc4c8"), { ...R.tissu, f: 5 })).join("")
  );
}

function terrasse() {
  let joints = "";
  for (const [y, l] of [[414, 74], [442, 92], [480, 118], [528, 150]]) joints += `M-10 ${y}Q480 ${y - 12} 970 ${y}` + [...Array(14).keys()].map((i) => `M${Math.round(480 + (i - 7 + (y % 4 ? 0.5 : 0)) * l)} ${y - 5}l${Math.round((i - 7) * 4)} ${Math.round(l * 0.26)}`).join("");
  const d = S.courbe([[-20, 400, 1], [200, 388], [420, 384], [560, 388], [700, 394], [760, 386, 1], [980, 382, 1], [980, 560, 1], [-20, 560, 1]], { souplesse: 0.6 });
  return S.relief(S.trace(d, S.droit([0, 380, 0, 540], "#e6dcf6", [0.4, "#b8acdf"], "#8478c0")), { ...S.RELIEF_PIERRE, f: 8, o: "#3a2f86" }) + S.dans(d, S.ligne(joints, "#6a5fae", 4, 'opacity=".4"') + S.ligne(joints, "#ffffff", 3, 'opacity=".3" transform="translate(0 4)"')) + C.arene("#fff0c4", 0.7, 414) +
    // flaques qui gardent un peu d'or
    [[300, 452, 74, 9], [690, 470, 92, 11]].map(([x, y, a, b]) => { const d = S.courbe([[x - a, y], [x - a * 0.5, y - b], [x + a * 0.1, y - b * 0.7], [x + a * 0.6, y - b], [x + a, y + 1], [x + a * 0.4, y + b], [x - a * 0.2, y + b * 0.7], [x - a * 0.7, y + b * 0.9]]); return S.trace(d, S.droit([0, 0, 1, 0], "#8f8ae0", [0.5, "#ffe9b8"], "#a8a0ec")) + S.ligne(d, "#ffffff", 2, 'opacity=".6"'); }).join("") + S.ligne("M270 450H318M650 468H716", "#ffffff", 3, 'opacity=".8"');
}

/** Le paratonnerre : mât, bobines de cuivre, quatre haubans ; un livre de comptes de la foudre, sans doute. */
function mat() {
  const bobine = (y, l) => S.metal([0, 1, 2, 3].map((i) => S.cadre(826 - l, y + i * 11, l * 2, 9, 4.5)).join(""), { couleur: P.cuivre, f: 3 });
  return (
    S.auSol(826, 404, 90, 13) + S.ligne("M826 120L716 398M826 120L934 398", "#5a4f9c", 3.4) + S.relief(S.trace("M816 398L821 70H831L836 398Z", S.droit([0, 0, 1, 0], "#c9c4e8", "#7a72b8")), { ...R.acier, f: 5 }) + bobine(150, 24) + bobine(226, 30) + bobine(306, 36) +
    S.metal(S.rond(826, 62, 17), { f: 5 }) + S.metal("M822 48L826 6L830 48Z", { f: 1.5 }) + C.lueurs([[826, 62, 28]], "#fff0a0", 0.55) + S.ligne("M806 50l-12 -10l4 -4l-14 -12M846 50l12 -8l-2 -6l14 -10", "#fffbe0", 3.4) +
    S.relief(S.trace(S.cadre(776, 376, 100, 28, 7), PIERRE), { ...S.RELIEF_PIERRE, f: 5 }) + S.rouage({ x: 878, y: 374, r: 30, dents: 13, trou: 9, rayons: 5 }) + S.colonne({ x: 936, y: 404, h: 92, r: 19, couleur: PIERRE, cassee: true })
  );
}

const premier = () => S.herbes([[24, 470, 26], [58, 480, 20], [352, 424, 14], [900, 474, 24], [938, 484, 30], [620, 430, 12]], "#7fae94") + S.trace([[250, 250], [394, 300], [470, 230], [570, 262], [720, 320], [130, 420], [900, 300]].map(([x, y]) => S.boudin([[x, y], [x - 10, y + 6]], 3, 1.4)).join(""), "#a4c47a") + C.pied("#3f3a94", 0.5);
