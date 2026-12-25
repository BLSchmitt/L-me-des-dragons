// Le cerf blanc : on le délivre, on ne le combat pas. Il porte entre ses bois un petit planétaire, et la corde des
// braconniers à son cou n'a pas tenu longtemps.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const BLANC = "#e9edfd";
const NUIT = "#3a3a86";
const OR = "#f4c665";
const peau = S.chair(BLANC, { o: "#5f68c2", fo: 0.6, l: "#ffffff", fl: 0.9, c: "#fff2e0", fc: 0.8, ec: 3 });

export const cerf = () => [
  S.calque("aura", () => S.ovale(270, 310, 260, 260, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffffff", 0.36], [0.5, "#dfe8ff", 0.1], [1, "#dfe8ff", 0])) + S.socleAcier("#8fc4b4") + fleurs()),
  S.calque("corps", corps),
  S.calque("accessoire", ramure),
  S.calque("tete", tete),
  S.calque("eclat", () => S.etincelles([[74, 256, 11], [470, 262, 9], [560, 330, 12], [566, 486, 8], [196, 500, 7], [330, 214, 7]])),
];

/** Une jambe : cuisse, genou, canon fin, sabot d'or. */
const jambe = (pts, r, c = BLANC) => {
  const [x, y] = pts[pts.length - 1];
  return peau(S.boudin(pts, r, 9.5, r * 0.56), 8, c) + S.metal(`M${x - 12} ${y + 2}L${x + 11} ${y + 2}L${x + 14} ${y + 20}Q${x} ${y + 25} ${x - 18} ${y + 20}Z`, { couleur: OR, f: 3 });
};

function corps() {
  const loin = S.ombre(BLANC, 0.16);
  const tronc = S.courbe([[244, 420], [262, 356], [330, 344], [410, 346], [474, 350], [512, 390], [508, 440], [470, 464], [400, 456], [330, 470], [276, 474]]);
  const cou = S.courbe([[190, 268], [226, 226], [286, 236], [322, 300], [350, 358], [340, 430], [290, 474], [244, 462], [220, 412], [212, 350]]);
  return (
    jambe([[446, 424], [462, 484], [440, 520], [446, 566]], 30, loin) +
    // la patte avant repliée : il va partir
    jambe([[262, 440], [206, 474], [212, 532]], 25, loin) +
    peau(S.courbe([[496, 366], [526, 342], [552, 352, 1], [546, 380], [520, 404]]), 5) +
    peau(tronc, 18) + jambe([[476, 418], [502, 482], [488, 524], [496, 568]], 34) +
    S.dans(tronc, constellation()) +
    jambe([[306, 440], [308, 512], [302, 568]], 24) +
    peau(cou, 18) +
    // le jabot : une fourrure qui boucle comme de l'écume
    S.relief(S.trace([[238, 344, 214, 396, 240, 448, 22], [262, 356, 246, 420, 270, 484, 24], [292, 370, 284, 430, 300, 486, 21], [318, 384, 322, 430, 330, 466, 16], [226, 322, 204, 356, 206, 402, 15]].map(S.meche).join(""), S.droit([0, 0, 0, 1], "#ffffff", "#dfe4fb")), { ...R.cheveux, o: "#6a72c8", fo: 0.5, l: "#ffffff", f: 5 }) +
    corde()
  );
}

const constellation = () => {
  const pts = [[372, 372, 6], [410, 392, 8], [446, 374, 6], [474, 398, 9], [440, 424, 6], [396, 426, 5]];
  return S.ligne("M372 372L410 392L446 374L474 398L440 424L396 426L410 392", "#8f9af0", 2.2, 'opacity=".7"') + S.trace(pts.map(([x, y, r]) => S.etoile(x, y, r, 5, 0.44)).join(""), "#7f86ea");
};

/** La corde coupée. */
const corde = () => {
  const d = "M208 336Q262 372 330 322";
  return S.ligne(d, NUIT, 15, `opacity=".35" filter="${S.flou(3.4)}" transform="translate(2 7)"`) + S.relief(S.ligne(d, "#c9955a", 14) + S.ligne("M250 352Q242 392 262 420", "#c9955a", 12), { ...R.cuir, f: 3 }) + S.ligne("M214 330l10 14M230 338l9 15M248 343l7 15M266 344l5 15M284 340l2 15M302 332l-1 15M318 322l-1 14M242 374l14 -4M243 390l14 -5M250 406l14 -6", "#8a5636", 2.4, 'opacity=".7"') +
    S.relief(S.trace(S.meche([260, 414, 256, 434, 244, 446, 5]) + S.meche([262, 414, 266, 436, 262, 454, 5]) + S.meche([264, 412, 278, 430, 284, 444, 5]), "#d8a86c"), { ...R.petit, f: 1.5 });
};

/** Des bois comme des branches ; un petit planétaire tourne entre eux. */
function ramure() {
  const bois = (s, x, y) => {
    const X = (v) => x + s * v;
    return (
      S.boudin([[X(0), y], [X(38), y - 44], [X(64), y - 104], [X(56), y - 160]], 13, 5, 9.5) + S.boudin([[X(24), y - 30], [X(66), y - 44], [X(98), y - 82]], 9, 4, 6.5) + S.boudin([[X(58), y - 86], [X(100), y - 104], [X(120), y - 146]], 8, 3.6, 6) + S.boudin([[X(64), y - 108], [X(28), y - 132], [X(18), y - 166]], 7.5, 3.6, 5.6) + S.boudin([[X(10), y - 14], [X(-14), y - 44], [X(-10), y - 74]], 8, 3.6, 5.8)
    );
  };
  const orbite = (rx, ry, rot, c = OR) => S.ligne(`M${-rx} 0A${rx} ${ry} 0 1 0 ${rx} 0A${rx} ${ry} 0 1 0 ${-rx} 0Z`, c, 4, `transform="rotate(${rot})"`);
  const astre = (x, y, r, c) => S.ovale(x, y, r, r, S.radial({}, S.clair(c, 0.7), c, S.ombre(c, 0.3)));
  const R2 = { ...R.metal, o: "#8a4a6a", f: 3 };
  return (
    S.relief(S.trace(bois(1, 262, 208), S.droit([0, 0, 0, 1], "#fff6d2", "#e8b45c")), R2) +
    S.ovale(222, 92, 74, 74, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#fff6cf", 0.9], [1, "#ffe08a", 0])) +
    S.place(222, 92,
      // un croissant de lune au centre ; deux anneaux gradués portent les planètes
      S.relief(orbite(56, 56, 0) + orbite(56, 17, -16), { ...R.petit, o: "#8a4a6a", f: 1.5 }) + S.relief(S.trace(S.croissant(2, 0, 27), S.droit([0, 0, 0, 1], "#ffe88a", "#f5a83a")), R2) + S.trace(S.etoile(15, -2, 9), "#ffffff") +
      astre(-52, 17, 9.5, "#7fa8f4") + astre(51, -20, 7.5, "#f08fb0") + astre(26, -50, 6.5, "#8fdcc4") + S.metal(S.rond(0, -56, 5), { f: 1.5 })) +
    S.relief(S.trace(bois(-1, 188, 204), S.droit([0, 0, 0, 1], "#fffbe6", "#f0c06c")), R2)
  );
}

function tete() {
  const crane = S.courbe([[142, 232], [170, 194], [222, 182], [268, 204], [284, 250], [264, 292], [218, 310], [176, 304], [148, 272]]);
  const museau = S.courbe([[174, 258], [138, 268], [104, 288], [88, 312], [98, 334], [128, 342], [170, 334], [212, 314], [222, 280], [202, 258]]);
  const oreille = (pts, int) => peau(S.courbe(pts), 8) + S.trace(S.courbe(int), "#f0b4c8", `opacity=".85" filter="${S.flou(3.4)}"`);
  return (
    oreille([[158, 214], [118, 208], [78, 178, 1], [100, 160], [140, 168], [172, 192]], [[146, 200], [118, 194], [94, 180], [114, 172], [144, 182]]) +
    oreille([[262, 200], [300, 172], [360, 166, 1], [350, 200], [312, 228], [276, 232]], [[278, 206], [308, 186], [342, 180], [326, 202], [296, 218]]) +
    peau(crane, 18) + S.dans(crane, S.ovale(196, 206, 40, 16, "#ffffff", `opacity=".9" filter="${S.flou(5)}"`) + S.trace(S.etoile(196, 214, 15, 4, 0.3), OR)) +
    S.trace(museau, NUIT, `opacity=".25" filter="${S.flou(5)}" transform="translate(4 6)"`) + peau(museau, 12) +
    S.oeil({ x: 158, y: 254, s: -1, w: 21, h: 28, iris: "#4f7fe0", ouvert: 0.9, regard: [-3, 2], cils: 7, femme: true, peau: BLANC, cil: NUIT }) +
    S.oeil({ x: 232, y: 250, s: 1, w: 28, h: 31, iris: "#4f7fe0", ouvert: 0.9, regard: [-3, 2], cils: 7, femme: true, peau: BLANC, cil: NUIT }) +
    S.ovale(222, 294, 20, 11, "#f3a9c8", `opacity=".45" filter="${S.flou(5)}"`) +
    S.relief(S.trace(S.courbe([[80, 304], [90, 290], [112, 290], [118, 302], [106, 316], [88, 316]]), NUIT), { ...R.petit, f: 5, o: "#1a1650" }) + S.reflet(94, 298, 8, 4, { rot: -12, force: 0.85 }) +
    S.ligne("M100 316Q104 330 128 326Q148 324 160 314", NUIT, 4) +
    // une mèche entre les bois
    S.relief(S.trace([[222, 190, 200, 178, 182, 206, 12], [236, 188, 226, 206, 206, 222, 11], [250, 190, 256, 170, 246, 154, 10]].map(S.meche).join(""), "#ffffff"), { ...R.cheveux, o: "#6a72c8", fo: 0.5, l: "#ffffff", f: 3 })
  );
}

/** Là où il pose le pied, ça fleurit. */
const fleurs = () =>
  S.herbes([[150, 592, 22], [262, 600, 16], [380, 602, 18], [540, 584, 20]], "#6fbf8c") +
  [[176, 588, "#ffffff", 5], [214, 600, "#c9b4ff", 4.4], [354, 600, "#ffffff", 4.6], [420, 598, "#ffd98a", 4.4], [522, 590, "#c9b4ff", 4.8], [122, 580, "#ffd98a", 4]].map(([x, y, c, r]) => S.trace([0, 72, 144, 216, 288].map((a) => S.rond(x + Math.cos((a * Math.PI) / 180) * r * 1.2, y + Math.sin((a * Math.PI) / 180) * r, r * 0.95)).join(""), c) + S.rivet(x, y, r * 0.7, "#f4b93c")).join("");
