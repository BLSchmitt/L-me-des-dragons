// Le golem de sable : un château de sable qui en a eu assez. Seau renversé en guise de tête, tourelles aux épaules,
// un sablier à la place du cœur.
import * as S from "../style.mjs";

const { PALETTE: P } = S;
const SABLE = "#edb468";
const OMBRE = "#8e4a52";
const sable = S.chair(SABLE, { o: OMBRE, l: "#fff6d8", fl: 0.6, c: "#ffe9d0", ec: 3 });
/** Strates : le sable tassé par couches. */
const strates = (d) => S.ligne(d, "#c98a52", 4, 'opacity=".45"') + S.ligne(d, "#fff0c8", 2.6, 'opacity=".6" transform="translate(0 4)"');

/** Petits trous et gravillons : le sable mouillé. */
const grumeaux = (liste) => S.trace(liste.map(([x, y, r]) => S.rond(x, y, r)).join(""), "#b9704a", 'opacity=".5"') + S.trace(liste.map(([x, y, r]) => S.rond(x + r * 0.4, y + r * 0.6, r * 0.55)).join(""), "#ffeec2", 'opacity=".8"');

export const golem = () => [
  S.calque("aura", () => S.socleAcier("#e8bd7c")),
  S.calque("corps", () => bras_leve() + corps() + bras_pose()),
  S.calque("tete", () => S.ovale(300, 356, 120, 26, "#7a3a5a", `opacity=".5" filter="${S.flou(13)}"`) + S.place(284, 246, tete(), { rot: -4, e: 1.04 })),
  S.calque("accessoire", () => S.place(438, 336, tourelle(), { rot: 8 }) + S.place(176, 376, tourelle(false), { rot: -10, e: 0.86 })),
  S.calque("eclat", chutes),
];

function corps() {
  const tronc = S.courbe([[206, 520], [190, 430], [224, 356], [310, 326], [420, 336], [486, 396], [500, 480], [480, 550], [340, 580], [220, 566]]);
  const dune = S.courbe([[96, 590], [150, 556], [214, 540], [280, 552], [350, 536], [440, 540], [510, 556], [572, 588], [480, 602], [330, 606], [170, 602]]);
  return (
    sable(tronc, 26) +
    S.dans(tronc, strates("M170 508Q240 534 300 536M400 534Q460 524 520 496") + grumeaux([[238, 440, 7], [254, 458, 4], [430, 508, 6], [448, 492, 3.4], [246, 512, 4], [456, 420, 5], [420, 540, 4]]) + S.occlusion("M190 310H480V384Q330 446 190 396Z", { s: 18, force: 0.6, couleur: "#7a3a5a" }) + S.ovale(236, 430, 26, 44, "#fff3cf", `opacity=".5" filter="${S.flou(8)}"`)) +
    sablier(346, 462) +
    sable(dune, 12) + S.dans(dune, S.ligne("M130 588Q230 566 330 580T550 588", "#c98a52", 4, 'opacity=".4"') + grumeaux([[170, 576, 4], [240, 562, 5], [420, 562, 4], [500, 574, 5], [300, 590, 3.4]]))
  );
}

/** Le sablier serti dans la poitrine : ce qui le fait marcher. */
const sablier = (x, y) => {
  const verre = "M-28 -44H28Q30 -16 6 0Q30 16 28 44H-28Q-30 16 -6 0Q-30 -16 -28 -44Z";
  return S.place(x, y,
    S.trace(S.courbe([[-50, -62], [0, -74], [50, -62], [58, 0], [48, 62], [0, 72], [-50, 62], [-58, 0]]), "#6a2f4a", `opacity=".6" filter="${S.flou(5)}"`) +
    S.ovale(0, 0, 74, 84, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#7ff0e8", 0.7], [1, "#7ff0e8", 0])) +
    S.trace(verre, S.droit([0, 0, 1, 0], "#e8fffb", [0.4, "#a8f2ec"], "#5fc4cc")) +
    S.dans(verre, S.trace("M-30 -18Q0 -26 30 -18L4 2V50H-4V2Z", "#ffdf8a") + S.trace("M-34 46Q0 4 34 46Z", "#ffd36a")) + S.reflet(-16, -28, 4, 10, { rot: 10 }) +
    S.metal(S.cadre(-38, -60, 76, 17, 6) + S.cadre(-38, 43, 76, 17, 6), { f: 3 }) + S.metal(S.cadre(-38, -46, 8, 92, 3) + S.cadre(30, -46, 8, 92, 3), { f: 3 }), { rot: -5 });
};

/** Une tour moulée au seau : créneaux, meurtrière, fanion. */
const tourelle = (fanion = true) => {
  const d = "M-40 34L-34 -44H-20V-30H-7V-44H7V-30H20V-44H34L40 34Q0 46 -40 34Z";
  return (
    (fanion ? S.ligne("M4 -40V-110", "#a8704a", 5) + S.relief(S.trace(S.courbe([[6, -108, 1], [34, -104], [64, -92, 1], [36, -84], [6, -76, 1]]), "#e8584f"), { ...S.RELIEF.tissu, f: 3 }) : "") +
    sable(d, 8) + S.dans(d, strates("M-44 14Q0 26 44 14")) + S.trace("M-7 8V-10A7 7 0 0 1 7 -10V8Z", "#7a3a50", 'opacity=".75"')
  );
};

/** Tête : le seau renversé. 0;0 au milieu du visage. */
function tete() {
  const d = "M-112 88Q-108 -10 -92 -96L-62 -100V-76L-36 -78V-104L-4 -106V-80L24 -80V-105L54 -104V-78L80 -74V-98L98 -92Q110 -10 116 84Q60 112 0 112Q-70 112 -112 88Z";
  const oeil = (x, w) =>
    S.trace(S.courbe([[x - w, -8], [x - w * 0.5, -26], [x + w * 0.6, -24], [x + w, -2], [x + w * 0.6, 24], [x - w * 0.6, 22]]), "#5a2a48") +
    S.ovale(x, 2, w * 1.5, 40, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#8ff6ea", 0.8], [1, "#8ff6ea", 0])) +
    S.ovale(x - 3, 2, w * 0.56, 17, S.radial({ x: 0.45, y: 0.4, r: 0.6 }, "#ffffff", [0.5, "#b8fff4"], "#3fd0d0")) + S.ovale(x - 8, -4, 4.6, 5.4, "#ffffff");
  const sourcil = (pts) => sable(S.courbe(pts), 8);
  return (
    sable(d, 18) +
    S.dans(d, strates("M-124 -54Q0 -32 116 -58") + grumeaux([[-88, 36, 5], [-78, 48, 3.4], [84, 60, 5], [96, 48, 3.4], [-84, 92, 4], [70, 92, 5], [-30, -62, 3.6], [44, -64, 4]]) + S.ovale(-86, 30, 18, 40, "#fff3cf", `opacity=".45" filter="${S.flou(8)}"`)) +
    oeil(-52, 30) + oeil(34, 34) +
    sourcil([[-96, -36], [-60, -46], [-14, -24], [-12, -8], [-50, -20], [-94, -16]]) + sourcil([[0, -8], [6, -26], [50, -46], [88, -36], [86, -18], [46, -20]]) +
    // le nez : un coquillage
    S.relief(S.trace(S.courbe([[-30, 40], [-34, 18], [-14, 2], [8, 16], [6, 40], [-12, 46]]), "#ffb9a4"), { ...S.RELIEF.peau, f: 5 }) + S.ligne("M-26 38L-16 10M-13 42L-13 8M0 38L-9 10", "#d8746c", 3, 'opacity=".7"') +
    // la bouche : une fissure en dents de scie, d'où le sable coule
    S.trace("M-84 58L-64 66L-50 56L-32 70L-12 60L8 72L26 60L46 68L66 50L72 60L50 84L28 80L10 90L-12 80L-34 88L-52 76L-70 80Z", "#5a2a48") + S.ligne("M-84 60L-64 68L-50 58L-32 72L-12 62L8 74L26 62L46 70L66 52", "#fff0c8", 2.6, 'opacity=".6" transform="translate(0 24)"') +
    S.trace("M-40 74Q-36 100 -42 128Q-34 132 -26 126Q-32 100 -28 78Z", "#ffdf9a", 'opacity=".95"') +
    // une étoile de mer lui sert de cocarde
    S.place(86, 22, S.relief(S.trace(S.etoile(0, 0, 25, 5, 0.5), "#f0785a", 'stroke="#f0785a" stroke-width="7"'), { ...S.RELIEF.peau, f: 3 }) + S.trace([[0, -10], [9, -3], [6, 8], [-6, 8], [-9, -3], [0, 0]].map(([a, b]) => S.rond(a, b, 2.2)).join(""), "#ffd9b8"), { rot: 14 })
  );
}

const poingDeSable = (x, y, e, rot = 0) => S.place(x, y, sable(S.courbe([[-60, 0], [-50, -44], [0, -58], [48, -46], [62, 0], [50, 42], [0, 52], [-48, 42]]), 12) + sable(S.boudin([[-42, -18], [-46, 26]], 15) + S.boudin([[-14, -22], [-16, 30]], 16) + S.boudin([[16, -22], [15, 30]], 16), 5) + sable(S.boudin([[44, -26], [40, 2], [14, 8]], 17, 14), 5) + grumeaux([[-6, -44, 4], [10, -50, 3], [54, 14, 4]]), { e, rot });

const bras_leve = () =>
  sable(S.boudin([[466, 392], [552, 370], [566, 290]], 46, 40, 42), 18) + S.dans(S.boudin([[466, 392], [552, 370], [566, 290]], 46, 40, 42), grumeaux([[552, 340, 5], [540, 356, 3.4], [582, 330, 4]])) +
  poingDeSable(562, 232, 1.02, -8);
const bras_pose = () =>
  sable(S.boudin([[226, 400], [138, 436], [112, 508]], 48, 44, 44), 18) + S.dans(S.boudin([[226, 400], [138, 436], [112, 508]], 48, 44, 44), grumeaux([[130, 440, 6], [116, 456, 4], [150, 470, 4]])) +
  poingDeSable(106, 538, 1.08, 4);

/** Ce qui s'effrite. */
const chutes = () =>
  S.relief(S.trace([[600, 330, 8], [588, 356, 5], [612, 362, 4], [152, 330, 6], [140, 352, 4], [52, 470, 5], [236, 398, 6], [230, 420, 4], [246, 436, 3]].map(([x, y, r]) => S.rond(x, y, r)).join(""), SABLE), { ...S.RELIEF.petit, o: OMBRE, f: 1.5 }) +
  S.metal(S.dentsDeRouage(520, 588, 16, 5, 9) + S.rond(520, 588, 6), { f: 1.5, plus: 'fill-rule="evenodd"' });
