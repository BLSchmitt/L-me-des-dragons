// Le Champion de la nuit : pas de visage. Une capuche profonde, un masque lisse au croissant de lune, deux lueurs
// dorées, un manteau piqué d'étoiles qui touche le sol, une lame courbe. Il veille, il ne menace pas.
import * as S from "../style.mjs";

const { RELIEF: R } = S;
const NUIT = "#423d96";
const OR = "#ffce55";
const TETE = { y: 208, e: 0.96 };

const DEHORS = [[-104, 100], [-126, 30], [-118, -50], [-84, -112], [-34, -152], [6, -196, 1], [40, -146], [88, -106], [120, -46], [126, 32], [104, 100], [64, 134], [0, 146], [-64, 134]];
const DEDANS = [[-86, 58], [-96, -2], [-80, -62], [-42, -100], [2, -122], [44, -100], [82, -62], [97, -2], [86, 58], [50, 100], [0, 116], [-50, 100]];
const VISAGE = S.courbe(S.symetrique([[0, -84], [42, -74], [69, -38], [74, 6], [64, 52], [36, 88], [0, 101]]));

export function champion_nuit({ wounded = false, elite = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const nuit = c(NUIT);
  const tete = { ...TETE, rot: wounded ? 5 : 0 };
  const cap = () => S.capuche({ ...tete, dehors: DEHORS, dedans: DEDANS, couleur: nuit, doublure: "#221c58", lisere: c(elite ? OR : "#b9a8f4"), plis: [[-20, -160, -84, -100, -112, 0, 8], [30, -140, 92, -80, 110, 10, 8], [4, -180, 2, -150, 0, -128, 5]] });
  return [
    S.calque("fond", () => S.studio({ teinte: elite ? "#a994ff" : "#c4b4fb", chaud: "#f7f1ff", terne: wounded ? 0.45 : 0, rouageFond: !elite }) + S.trace(S.etoile(74, 128, 9, 4, 0.3) + S.etoile(436, 92, 8, 4, 0.3) + S.etoile(452, 318, 7, 4, 0.3) + S.etoile(62, 318, 6, 4, 0.3), "#ffffff", 'opacity=".85"')),
    S.calque("aura", () => (elite ? S.aureole({ y: 190, r: 152, accent: "#fff0b8" }) : "") + S.socle({ plateau: "#5a4fc0", r: 112 })),
    S.calque("cape", () => traine(nuit, wounded, elite) + cap().fond),
    S.calque("corps", () => S.bras({ points: [[306, 344], [350, 366], [378, 384]], r: 20, couleur: nuit }) + manteau(nuit, elite)),
    S.calque("tenue", () => agrafe(elite, c)),
    S.calque("tete", () => masque(tete, wounded, elite)),
    S.calque("cheveux", () => cap().bord + S.place(tete.x ?? 256, tete.y, S.trace(etoilesCapuche, c(OR)), { e: tete.e, rot: tete.rot })),
    S.calque("arme", () => lame(elite) + S.poing({ x: 388, y: 388, t: 0.96, couleur: c("#6a62c4"), rot: 10, matiere: R.cuir })),
    wounded && S.calque("blessure", () => bandeau(tete) + S.place(158, 398, S.ligne("M-20 -20L-6 -4L-16 8L0 24", "#1a144c", 4) + S.ligne("M-20 -6L-2 -12M-18 14L2 6", "#efe6ff", 3)) + bandeauDeBras(c)),
    elite && !wounded && S.calque("eclat", () => S.etincelles([[84, 190, 13], [118, 92, 10], [420, 116, 12]])),
  ].filter(Boolean);
}

const etoilesCapuche = S.etoile(-92, -48, 9, 5, 0.42) + S.etoile(-56, -112, 6.5, 5, 0.42) + S.etoile(66, -108, 8, 5, 0.42) + S.etoile(108, -20, 6.5, 5, 0.42) + S.etoile(-108, 28, 6, 5, 0.42) + S.rond(-76, -82, 2.4) + S.rond(92, -70, 2.6) + S.rond(100, 44, 2.6);

/** Le masque : une coque de nacre, un croissant sur le front, deux lueurs. Un œil s'éteint quand il est blessé. */
function masque(tete, blesse, elite) {
  const nacre = blesse ? "#dcd8ea" : "#f1ecff";
  const oeil = (s, vif) => {
    // deux demi-lunes couchées : un regard calme
    const d = S.courbe([[s * 12, -1, 1], [s * 34, 0], [s * 58, 4, 1], [s * 51, 16], [s * 34, 20], [s * 17, 12]]);
    return (
      S.trace(d, "#241a5c", 'stroke="#241a5c" stroke-width="7"') +
      (vif ? S.ovale(s * 37, 9, 44, 34, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffd86a", 0.75], [1, "#ffb93a", 0])) + S.trace(d, S.radial({ x: 0.5, y: 0.5, r: 0.6 }, "#ffffff", [0.45, "#ffe98a"], [1, "#ffb52e"])) : S.trace(d, "#8a6a3a") + S.ligne(`M${s * 18} 12Q${s * 38} 20 ${s * 56} 4`, "#ffd86a", 4))
    );
  };
  return S.place(
    tete.x ?? 256, tete.y,
    S.trace(VISAGE, "#120c38", `opacity=".6" filter="${S.flou(8)}" transform="translate(0 6)"`) +
      S.relief(S.trace(VISAGE, S.radial({ x: 0.36, y: 0.26, r: 0.85 }, "#ffffff", [0.45, nacre], [1, "#a79fe0"])), { ...R.peau, o: "#5a4aa8", l: "#ffffff", fl: 0.8, c: "#ffffff", fc: 0.7, f: 12 }) +
      S.dans(VISAGE, S.trace("M-100 -120H100V-46Q0 -84 -100 -34Z", "#2a2070", `opacity=".62" filter="${S.flou(8)}"`) + S.trace("M-60 60Q0 84 64 44V120H-60Z", "#7d72cc", `opacity=".45" filter="${S.flou(8)}"`) + S.reflet(-38, 44, 16, 9, { rot: -30, force: 0.8, s: 3 })) +
      S.place(3, -42, S.relief(S.trace(S.croissant(0, 0, elite ? 22 : 19), S.droit([0, 0, 0, 1], "#fff2b8", "#f5b840")), { ...R.metal, f: 1.5 }), { rot: -24 }) +
      oeil(-1, !blesse) + oeil(1, true) +
      
      (blesse ? S.ligne("M-70 -30L-52 -16L-58 0M-52 -16L-38 -26M-56 34L-44 50L-50 64", "#4a3f94", 3) : ""),
    { e: tete.e, rot: tete.rot },
  );
}

/** Le grand manteau, vu de dos derrière lui : il s'évase et coule sur le socle. */
function traine(nuit, dechire, elite) {
  const pts = dechire
    ? [[196, 326], [256, 316], [316, 326], [362, 372], [388, 428, 1], [366, 424, 1], [360, 458, 1], [326, 440, 1], [256, 462, 1], [190, 440, 1], [158, 462, 1], [146, 428, 1], [118, 440, 1], [150, 374]]
    : [[196, 326], [256, 316], [316, 326], [358, 366], [384, 420], [410, 456], [366, 466], [310, 460], [256, 470], [196, 460], [142, 468], [96, 452], [130, 418], [154, 368]];
  return S.cape(pts, [[196, 340, 160, 400, 130, 456, 9], [316, 340, 348, 400, 376, 456, 9]], S.ombre(nuit, 0.16), { or: elite });
}

/** Devant : deux pans croisés, piqués d'une constellation. */
function manteau(nuit, elite) {
  const d = S.courbe([[200, 336], [256, 326], [312, 336], [328, 376], [340, 428], [352, 458], [306, 464], [256, 458], [206, 464], [160, 458], [172, 428], [184, 376]]);
  const etoiles = [[206, 372, 8], [184, 420, 10], [222, 438, 6], [292, 372, 7], [322, 416, 9], [292, 440, 7], [238, 404, 5.5]];
  const lien = "M206 372L238 404L184 420L222 438M292 372L322 416L292 440";
  return (
    S.etoffe(d, nuit, { ...R.tissu, f: 12 }) +
    S.dans(d,
      S.trace([[256, 344, 250, 400, 262, 470, 6], [208, 344, 196, 400, 186, 466, 7], [306, 344, 318, 400, 330, 466, 7]].map(S.meche).join(""), "#1a144c", `opacity=".5" filter="${S.flou(3.4, 0.2)}"`) +
      S.ligne("M258 350Q252 400 260 466", S.clair(nuit, 0.3), 3, 'opacity=".7"') +
      S.ligne(d, elite ? OR : "#b9a8f4", 8, `opacity="${elite ? 1 : 0.8}"`) +
      S.ligne(lien, "#d9ccff", 1.8, 'opacity=".75"') +
      S.trace(etoiles.map(([x, y, r]) => S.etoile(x, y, r, 5, 0.44)).join("") + [[270, 390], [218, 398], [306, 396], [250, 440], [200, 398]].map(([x, y]) => S.rond(x, y, 1.9)).join(""), elite ? "#fff2b8" : OR))
  );
}

/** L'agrafe du manteau : un petit cadran à phases de lune. */
const agrafe = (elite, c) =>
  S.etoffe(S.courbe(S.symetrique([[256, 322], [300, 318], [324, 334], [316, 350], [280, 352], [256, 362]], 256)), c("#5a53b4"), { ...R.tissu, f: 8 }) +
  S.metal(S.dentsDeRouage(256, 352, elite ? 18 : 15, 3.5, 12), { f: 3 }) + S.trace(S.rond(256, 352, elite ? 13.5 : 11.5), "#2a2370") + S.trace(S.croissant(257, 352, 7.5), "#fff0b8") + S.trace(S.rond(261, 349, 1.6), "#ffffff");

/** Lame courbe, claire comme une lune mince. */
const lame = (elite) =>
  S.epee({
    x: 388, y: 388, rot: 4, l: 276, w: 8, courbure: 44, base: 26, poignee: 24, couleur: "#cfd6f6", cuir: "#4a3f94",
    garde: S.metal(S.courbe([[-24, -40, 1], [-12, -26], [0, -22], [14, -26], [28, -36, 1], [18, -16], [0, -12], [-16, -16]]), { f: 3 }) + S.trace(S.rond(0, -20, 4.4), elite ? "#fff0a0" : "#b79cff"),
  });
/** Un linge blanc noué en travers du masque, sur l'œil éteint. */
const bandeau = ({ x = 256, y, e, rot }) => {
  const d = "M-104 34Q-40 14 14 -26T96 -82L110 -56Q66 -26 28 6T-92 66Z";
  return S.place(x, y,
    S.trace(d, "#120c38", `opacity=".45" filter="${S.flou(3)}" transform="translate(2 7)"`) + S.relief(S.trace(d, S.PALETTE.bandage), { ...R.tissu, f: 5, o: "#8a6fa8" }) +
    S.ligne("M-96 48Q-30 28 22 -12T102 -70M-60 34Q-10 14 30 -18", "#c9b6c4", 2, 'opacity=".8"') +
    S.relief(S.trace(S.meche([104, -70, 124, -44, 122, -14, 9]) + S.meche([104, -70, 136, -62, 150, -36, 8]), "#efe6da"), { ...R.tissu, f: 3, o: "#8a6fa8" }) + S.relief(S.ovale(103, -69, 11, 13, S.PALETTE.bandage), { ...R.tissu, f: 3, o: "#8a6fa8" }),
    { e, rot });
};
const bandeauDeBras = (c) => S.relief(S.ligne("M338 350L352 384M346 348L360 380", c("#fdf6e8"), 9), { ...R.tissu, f: 3, o: "#8a6fa8" });
