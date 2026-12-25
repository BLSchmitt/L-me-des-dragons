// Grands-Yeux, le petit gnoll : tout en oreilles (dont une déchirée) et en yeux ronds. Fauve tacheté, crinière en
// brosse, massue cloutée trop grande pour lui, un jambon à la ceinture. Le monde l'étonne.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const FAUVE = "#e39b50";
const CREME = "#fbe3bd";
const TACHE = "#8f5335";
const NOIR = "#4a2d33";
const POIL = { ...R.peau, o: "#7a2f3a", fo: 0.5, l: "#fff3cf", fl: 0.6, c: "#ffe9d0", fc: 0.6, ec: 2.4 };
const TETE = { y: 226, e: 1 };

export function gnoll({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const o = { c, wounded, elite, poil: (d, couleur = FAUVE, f = 12) => S.relief(S.trace(d, S.radial({ x: 0.34, y: 0.2, r: 0.95 }, S.clair(c(couleur), 0.35), c(couleur), S.ombre(c(couleur), 0.26))), { ...POIL, f }) };
  const tete = { ...TETE, rot: wounded ? 5 : -3 };
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#ffb066" : "#fdd3a0", chaud: "#fffaf0", terne: wounded ? 0.45 : 0, rouageFond: !elite })),
    S.calque("aura", () => (elite ? S.aureole({ y: 196, r: 154, accent: "#ffe08a" }) : "") + S.socle({ plateau: "#c9793f" })),
    S.calque("corps", () => corps(o)),
    S.calque("tenue", () => pagne(o)),
    S.calque("tete", () => visage(tete, o)),
    S.calque("cheveux", () => criniere(tete, o)),
    S.calque("accessoire", () => jambon(c)),
    S.calque("arme", () => massue(o)),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -72, l: 98, noeud: 1 }) + S.pansement(322, 380, { rot: 20 })),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[256, 40, 12], [446, 250, 11], [62, 196, 10]])),
  ].filter(Boolean);
}

/** Corps de petit costaud : ventre crème, pattes à trois griffes, queue en plumeau. */
function corps({ poil, c }) {
  const pied = (s) =>
    S.ovale(256 + s * 38, 456, 30, 6, "#2a1f52", `opacity=".45" filter="${S.flou(3)}"`) +
    poil(S.courbe([[256 + s * 14, 452], [256 + s * 16, 424], [256 + s * 44, 418], [256 + s * 64, 438], [256 + s * 68, 452], [256 + s * 42, 460]]), TACHE, 5) +
    S.trace([28, 42, 56].map((x) => S.rond(256 + s * x, 454, 4.6)).join(""), c("#fff2d6"));
  const tronc = S.courbe(S.symetrique([[256, 314], [296, 320], [328, 356], [336, 396], [316, 430], [256, 440]], 256));
  return (
    poil(S.meche([322, 418, 372, 430, 398, 384, 13]), FAUVE, 5) + poil(S.courbe([[384, 402], [380, 376], [396, 346, 1], [414, 368], [412, 394], [398, 408]]), NOIR, 5) +
    poil(S.boudin([[318, 344], [352, 372], [336, 404]], 19, 15), FAUVE, 8) +
    pied(-1) + pied(1) +
    poil(tronc) +
    S.dans(tronc, S.ovale(256, 392, 50, 52, c(CREME), `opacity=".95" filter="${S.flou(5)}"`) + S.trace(S.rond(196, 372, 9) + S.rond(206, 396, 6) + S.rond(312, 366, 8) + S.rond(320, 388, 5), c(TACHE), 'opacity=".75"') + S.occlusion("M190 306H322V336Q256 362 190 336Z", { s: 8, force: 0.5, couleur: "#6a2a3a" }))
  );
}

function pagne({ c, elite }) {
  const cuir = c(P.cuir);
  const d = S.courbe([[184, 402, 1], [256, 414], [328, 402, 1], [332, 430], [308, 444, 1], [286, 432, 1], [258, 450, 1], [228, 432, 1], [206, 446, 1], [180, 430]]);
  return (
    S.etoffe(d, c("#c0563f"), { ...R.tissu, f: 8 }) +
    S.etoffe(S.courbe([[180, 396], [256, 408], [332, 396], [333, 410], [256, 423], [179, 410]]), cuir, { ...R.cuir, f: 5 }) +
    S.rouage({ x: 256, y: 415, r: 14, dents: 9 }) +
    // bandoulière de brigand
    S.ligne("M200 338Q250 372 322 392", S.ombre(cuir, 0.2), 13) + S.ligne("M200 336Q250 370 322 390", S.clair(cuir, 0.15), 8) +
    [[222, 350], [250, 365], [280, 378]].map(([x, y]) => S.rivet(x, y, 4)).join("") +
    (elite ? S.epauliere({ x: 326, y: 342, s: 1, t: 0.95 }) : "")
  );
}

/** Tête de hyène : large, museau court et clair, deux yeux énormes. Repère du visage. */
function visage(tete, { poil, c, wounded, elite }) {
  const forme = S.courbe(S.symetrique([[0, -92], [54, -84], [94, -48], [112, 4], [102, 44], [76, 74], [40, 98], [0, 104]]));
  const museau = S.courbe(S.symetrique([[0, 18], [30, 22], [56, 46], [58, 74], [34, 98], [0, 104]]));
  const oreille = (pts, dedans) => poil(S.courbe(pts), FAUVE, 12) + S.trace(S.courbe(dedans), c("#7a3b3e"), `opacity=".9" filter="${S.flou(2.2)}"`) + S.trace(S.courbe(dedans.map(([x, y]) => [x * 0.94 + Math.sign(x) * 11, y * 0.94 - 2])), c("#eb9f8c"), `opacity=".9" filter="${S.flou(3.4)}"`);
  const gauche = [[-58, -66], [-86, -122], [-134, -176], [-178, -186], [-196, -142], [-186, -84], [-146, -30], [-104, -10]];
  // l'oreille droite a deux entailles
  const droite = [[58, -66], [84, -122], [124, -172], [148, -182, 1], [146, -152, 1], [174, -172, 1], [194, -140], [192, -112, 1], [166, -104, 1], [186, -78, 1], [148, -30], [104, -10]];
  const oeil = (s, ouvert) => S.oeil({ x: s * 48, y: 0, s, w: 38, h: 40, iris: "#d98a1f", ouvert, regard: [s * -2, -3], cils: 6, peau: c(FAUVE), cil: "#3a2030" });
  return S.place(
    tete.x ?? 256, tete.y,
    oreille(gauche, [[-84, -72], [-108, -120], [-146, -162], [-172, -160], [-178, -126], [-162, -78], [-122, -44]]) +
      oreille(droite, [[84, -72], [106, -120], [132, -148], [150, -138], [160, -118], [150, -100], [158, -76], [122, -44]]) +
      (elite ? S.metal(S.rond(-184, -78, 13) + S.rond(-184, -78, 7), { f: 3, plus: 'fill-rule="evenodd"' }) : "") +
      S.metal(S.rond(178, -66, 10) + S.rond(178, -66, 5), { f: 3, plus: 'fill-rule="evenodd"' }) +
      poil(forme, FAUVE, 18) +
      S.dans(forme,
        S.trace(S.rond(-86, 40, 9) + S.rond(-98, 22, 6) + S.rond(-72, 60, 6) + S.rond(90, 42, 8) + S.rond(100, 22, 6) + S.rond(74, 62, 6) + S.rond(-58, -62, 9) + S.rond(56, -64, 10) + S.rond(74, -46, 6) + S.rond(-78, -46, 6), c(TACHE), 'opacity=".72"') +
        S.trace("M-14 -96Q0 -60 -10 24H10Q0 -60 14 -96Z", c(TACHE), `opacity=".55" filter="${S.flou(3.4)}"`)) +
      S.trace(museau, "#7a2f3a", `opacity=".35" filter="${S.flou(5)}"`) + poil(museau, CREME, 12) +
      S.trace(S.rond(-36, 66, 2.6) + S.rond(-44, 76, 2.4) + S.rond(-32, 80, 2.4) + S.rond(36, 66, 2.6) + S.rond(44, 76, 2.4) + S.rond(32, 80, 2.4), c(TACHE), 'opacity=".7"') +
      // bouche : un petit « oh » avec deux crocs, ou une grimace
      (wounded
        ? S.ligne("M-24 82Q-12 72 0 80Q12 72 26 80", "#5a2430", 4)
        : S.trace("M-22 66Q0 74 22 66Q24 92 0 96Q-24 92 -22 66Z", "#6b2030") + S.ovale(0, 90, 12, 5, "#f08a86") + S.trace("M-17 68L-8 70.5L-13 81ZM17 68L8 70.5L13 81Z", "#fffdf2") + S.ligne("M-30 60Q-24 68 -20 67Q0 74 20 67Q26 68 31 59", "#5a2430", 3.6)) +
      oeil(-1, wounded ? 0.42 : 1.06) + oeil(1, 1.06) +
      // sourcils étonnés, très hauts
      S.sourcil({ x: -50, y: wounded ? -44 : -56, s: -1, l: 34, e: 9, couleur: c(NOIR), humeur: 8 }) + S.sourcil({ x: 50, y: -58, s: 1, l: 34, e: 9, couleur: c(NOIR), humeur: 8 }) +
      // truffe
      S.relief(S.trace(S.courbe(S.symetrique([[0, 28], [18, 27], [25, 36], [16, 48], [0, 55]])), NOIR), { ...R.petit, f: 5, o: "#1a0a20" }) + S.reflet(-7, 34, 7, 3.4, { rot: -14, force: 0.85 }) + S.ligne("M0 54V64", "#5a2430", 3.2),
    { e: tete.e, rot: tete.rot },
  );
}

/** Crinière de hyène, en brosse sombre entre les oreilles. */
const criniere = (tete, { c }) =>
  S.cheveux({ ...tete, couleur: c("#5c3634"), meches: [
    [40, -74, 56, -104, 50, -132, 16, -0.1], [-38, -74, -56, -102, -56, -128, 16, -0.05],
    [22, -78, 32, -116, 20, -150, 19, 0], [-20, -78, -34, -114, -36, -146, 19, 0.04],
    [0, -72, 2, -120, -8, -162, 21, 0.1],
    [8, -84, 14, -66, 6, -46, 11, 0.06],
  ] });

/** Un jambon, gros comme sa cuisse : il ne le quitte pas. */
const jambon = (c) => {
  const chair = S.courbe([[-4, -30], [22, -24], [36, 0], [30, 26], [8, 40], [-14, 34], [-26, 46], [-36, 40], [-32, 22], [-34, -8], [-22, -26]]);
  return S.place(186, 414,
    S.ligne("M12 -34Q24 -40 34 -26", S.ombre(P.cuir, 0.2), 5) +
    S.relief(S.trace(S.boudin([[-26, 36], [-42, 52]], 6, 5) + S.rond(-48, 52, 7) + S.rond(-40, 60, 7), "#fff6e0"), { ...R.petit, f: 3 }) +
    S.relief(S.trace(chair, S.radial({ x: 0.4, y: 0.25, r: 0.9 }, "#f39a72", c("#c95f3c"), "#8a3230")), { ...R.peau, f: 8 }) +
    // la tranche : gras, chair rose, os
    S.place(14, 2, S.ovale(0, 0, 21, 29, c("#ffeccb")) + S.ovale(1, 1, 16, 23, S.radial({}, "#ffb3a2", c("#ea7a70"))) + S.ovale(2, 2, 5, 7, "#fff6e0") + S.ligne("M-7 -10Q-10 2 -5 14M9 -9Q12 2 8 13", "#ffd2c2", 2.2, 'opacity=".8"'), { rot: 14 }),
    { rot: 14 });
};

/** La massue : une bûche cerclée, des clous partout. Elle le dépasse. */
function massue({ poil, c, elite }) {
  const tete = S.courbe([[-26, -96], [-40, -130], [-42, -176], [-24, -208], [0, -214], [24, -208], [42, -176], [40, -130], [26, -96], [0, -90]]);
  const clou = ([x, y, r]) => S.metal(`M-7 4L0 -17L7 4Q0 8 -7 4Z`, { couleur: P.acier, f: 1.5, plus: `transform="translate(${x} ${y}) rotate(${r})"` });
  return (
    poil(S.boudin([[194, 344], [152, 368], [124, 392]], 18, 14), FAUVE, 8) +
    S.place(114, 398,
      S.hampe(100, 56, 17, c("#94613f")) +
      [[-41, -150, -84], [-38, -186, -62], [41, -150, 84], [38, -186, 62], [-14, -210, -18], [16, -210, 18]].map(clou).join("") +
      S.etoffe(tete, c("#a8704a"), { ...R.cuir, f: 8 }) +
      S.dans(tete, S.ligne("M-22 -200Q-14 -150 -20 -100M4 -206Q10 -150 2 -96M26 -196Q20 -150 24 -104", "#5a2f2c", 2.6, 'opacity=".4"')) +
      S.metal(S.courbe([[-38, -122], [0, -114], [38, -122], [40, -110], [0, -101], [-34, -110]]), { couleur: elite ? P.laiton : P.acier, f: 3 }) +
      [[-20, -174, 0], [8, -186, 0], [22, -156, 0], [-6, -146, 0]].map(([x, y]) => S.rivet(x, y, 6, "#c5cede")).join(""),
      { rot: -10 }) +
    S.poing({ x: 116, y: 394, t: 0.98, couleur: c(TACHE), s: 1, rot: -10, matiere: POIL })
  );
}
