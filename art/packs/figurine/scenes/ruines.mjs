// Les ruines : un temple écroulé dans une plaine, comme un diorama posé sur une table. Matin clair.
// Le centre reste vide (l'adversaire s'y tient), le tiers bas est calme (un titre s'y pose).
import * as S from "../style.mjs";

const MARBRE = "#f6e8d6";
const HERBE = "#a4d489";

export const ruines = () => [S.calque("fond", ciel), S.calque("lointain", lointain), S.calque("plaine", plaine), S.calque("ruines", temple), S.calque("premier", premierPlan)];

const ciel = () =>
  `<rect width="960" height="540" fill="${S.droit([0, 0, 0, 400], "#7fbdf0", [0.45, "#bfe2f8"], [0.8, "#ffeed6"], "#ffe2b8")}"/>` +
  S.ovale(600, 262, 330, 210, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#fffbe4", 1], [0.35, "#fff1c4", 0.65], [1, "#ffe9b0", 0])) +
  `<g opacity=".9">${S.nuage([[250, 120, 26], [290, 104, 36], [336, 112, 28], [366, 126, 18], [222, 130, 16], [312, 130, 26], [388, 132, 10]], "#e6f1fd", { f: 8, reglage: { o: "#8fb4ea", fo: 0.4 } })}</g>` +
  `<g opacity=".85">${S.nuage([[640, 78, 20], [672, 64, 28], [708, 74, 20], [732, 84, 12], [618, 88, 11], [690, 86, 18]], "#e9f2fd", { f: 5, reglage: { o: "#8fb4ea", fo: 0.4 } })}</g>` +
  `<g transform="translate(446 70) scale(.36)" opacity=".5">${S.trace(S.DRAGON.ailes, "#8fb3e6") + S.trace(S.DRAGON.corps, "#7ea5dc")}</g>`;

const lointain = () =>
  `<g filter="${S.flou(1.4, 0.1)}">` +
  S.colline([[-20, 268], [80, 226], [190, 262], [300, 232], [420, 276], [560, 250], [690, 280], [800, 236], [900, 262], [990, 240]], 380, "#a9c3ee", { f: 12, haut: "#cddff8" }) +
  S.colline([[-20, 300], [120, 282], [260, 306], [420, 292], [600, 308], [760, 288], [980, 300]], 400, "#9fd0c4", { f: 12, haut: "#cdeedb" }) +
  "</g>" +
  [[352, 316, 0.32], [382, 320, 0.25], [586, 318, 0.3], [614, 316, 0.38], [642, 320, 0.26]].map(([x, y, t]) => S.arbre({ x, y, t, couleur: "#7fc79c" })).join("");

const plaine = () =>
  S.colline([[-20, 338], [160, 318], [340, 324], [480, 316], [640, 322], [820, 314], [980, 332]], 560, HERBE, { f: 12, haut: "#dcf3ac" }) +
  // le chemin qui mène au centre
  S.trace("M452 319Q470 345 420 380Q350 430 380 545H640Q610 440 560 384Q520 345 508 318Z", S.droit([0, 316, 0, 545], [0, "#fff3d2", 0.9], [0.5, "#fbe3b4", 0.75], [1, "#f3d79c", 0.35]), `filter="${S.flou(3.4, 0.1)}"`) +
  // ondulations de la prairie, très douces
  S.ligne("M-10 470Q180 446 360 474M620 480Q780 452 970 476M60 512Q200 496 340 516M660 520Q820 500 940 520", "#e6f6b4", 9, `opacity=".4" filter="${S.flou(5, 0.3)}"`) +
  S.ovale(480, 400, 210, 34, "#fff9d8", `opacity=".45" filter="${S.flou(13, 0.4)}"`);

function dalles(x, y, l, couleur = MARBRE) {
  const fond = S.droit([0, 0, 0.1, 1], S.clair(couleur, 0.55), couleur, S.ombre(couleur, 0.2));
  return S.relief(S.trace(S.cadre(x, y, l, 17, 5), fond), { ...S.RELIEF_PIERRE, f: 3 });
}

function temple() {
  const pierre = (d, f = 5) => S.relief(S.trace(d, S.droit([0, 0, 0.2, 1], S.clair(MARBRE, 0.55), MARBRE, S.ombre(MARBRE, 0.24))), { ...S.RELIEF_PIERRE, f });
  return (
    // à gauche : trois colonnes debout sur leurs marches, un morceau d'architrave
    S.auSol(190, 408, 200, 16) +
    dalles(26, 374, 292) + dalles(2, 389, 336) +
    S.colonne({ x: 78, y: 374, h: 226, r: 23, couleur: MARBRE }) +
    S.colonne({ x: 168, y: 374, h: 226, r: 23, couleur: MARBRE }) +
    S.colonne({ x: 262, y: 374, h: 128, r: 23, couleur: MARBRE, cassee: true }) +
    pierre("M34 100H232L222 112L230 122L216 133H34Z") + pierre(S.cadre(24, 84, 196, 19, 5), 3) +
    S.ligne("M58 118H200", S.ombre(MARBRE, 0.3), 7, 'stroke-dasharray="1 20" opacity=".6"') +
    S.mousse([[40, 86, 9], [56, 80, 12], [74, 84, 8]]) + S.mousse([[206, 122, 7], [214, 132, 9], [210, 146, 6]]) +
    // tambours tombés
    tambour(318, 408, 24) + tambour(66, 424, 20) +
    // à droite : le fronton à terre, la roue de l'horloge du temple, deux fûts brisés
    S.auSol(790, 408, 190, 16) +
    S.colonne({ x: 896, y: 392, h: 236, r: 24, couleur: MARBRE, cassee: true }) +
    S.colonne({ x: 818, y: 382, h: 126, r: 21, couleur: MARBRE, cassee: true }) +
    S.dans("M560 100H960V396H560Z", S.rouage({ x: 712, y: 356, r: 62, dents: 16, h: 13, trou: 20, rayons: 5, rot: 9 })) +
    // le talus où la roue s'est enfoncée
    S.relief(S.trace("M596 407Q652 370 706 376Q772 372 812 407Q706 414 596 407Z", S.droit([0, 0, 0, 1], "#cdeb9c", HERBE)), { ...S.RELIEF.tissu, f: 8, o: "#4f8f6a", fo: 0.15, fc: 0 }) +
    S.herbes([[640, 392, 15], [668, 384, 18], [760, 386, 16]], "#82c46e") +
    S.place(806, 410,
      pierre("M-122 0L4 -74L122 0Z", 5) + S.trace("M-86 -9L3 -61L88 -9Z", S.droit([0, 0, 0, 1], "#c3a6b8", "#e6d0c8")) + S.goutte(3, -26, 12, { couleur: "#8fc8ee" }) + pierre(S.cadre(-132, -3, 264, 19, 5), 3) + S.trace("M38 -3L46 -3L50 4L46 8L49 15L43 8L46 4Z", "#8a6a86"), { rot: 7 }) +
    S.mousse([[700, 398, 10], [716, 404, 13], [736, 410, 9]]) + S.mousse([[872, 160, 7], [884, 168, 9]]) +
    S.rocher([[372, 418], [382, 404], [402, 402], [414, 416], [398, 426], [380, 426]], MARBRE, { f: 5 }) + S.rocher([[420, 428], [428, 420], [440, 422], [442, 431], [428, 434]], MARBRE, { f: 3 }) + S.rocher([[588, 420], [598, 408], [614, 410], [620, 422], [602, 428]], MARBRE, { f: 5 }) +
    S.rocher([[934, 398], [948, 380], [972, 384], [980, 412], [940, 416]], MARBRE)
  );
}

/** Tambour de colonne couché, vu par la tranche. */
const tambour = (x, y, r) =>
  S.auSol(x + r * 0.5, y + r * 0.95, r * 1.7, r * 0.28) +
  S.trace(`M${x} ${y - r}H${x + r * 1.5}A${r * 0.6} ${r} 0 0 1 ${x + r * 1.5} ${y + r}H${x}Z`, S.droit([0, 0, 0, 1], S.clair(MARBRE, 0.65), MARBRE, S.ombre(MARBRE, 0.36))) +
  S.ligne(`M${x} ${y - r * 0.5}H${x + r * 1.94}M${x} ${y}H${x + r * 2.08}M${x} ${y + r * 0.5}H${x + r * 1.94}`, S.ombre(MARBRE, 0.35), 2, 'opacity=".45"') +
  S.ovale(x, y, r * 0.6, r, S.radial({}, S.clair(MARBRE, 0.75), S.ombre(MARBRE, 0.08))) + S.ovale(x, y, r * 0.18, r * 0.3, S.ombre(MARBRE, 0.35));

const premierPlan = () =>
  S.herbes([[24, 440, 26], [54, 450, 19], [352, 438, 14], [622, 442, 13], [668, 430, 18], [900, 444, 24], [936, 452, 30], [284, 432, 15]], "#82c46e") +
  [[108, 458, "#ffffff"], [128, 466, "#ffd34d"], [842, 456, "#ffffff"], [866, 464, "#ff9d8a"], [300, 452, "#ffd34d"]].map(([x, y, c]) => S.ligne(`M${x} ${y}v9`, "#6fae5f", 2) + S.trace([0, 72, 144, 216, 288].map((a) => S.rond(x + Math.cos((a * Math.PI) / 180) * 3.6, y + Math.sin((a * Math.PI) / 180) * 3, 2.8)).join(""), c) + S.rivet(x, y, 2)).join("") +
  `<rect y="400" width="960" height="140" fill="${S.droit([0, 0, 0, 1], [0, "#7dbb74", 0], [1, "#5fa585", 0.5])}"/>`;
