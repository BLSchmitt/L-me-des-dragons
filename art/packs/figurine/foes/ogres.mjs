// Les ogres : ils ont volé la relique du culte, et ils ont soif. Le gros boit son tonneau à la paille, le grand
// serre la relique contre lui comme un doudou.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const BRIQUE = "#dc8a63";
const OLIVE = "#b9b75c";
const NUIT = "#4a2340";

export const ogres = () => [
  S.calque("aura", () => S.socleAcier("#9cc48a")),
  S.calque("corps", () => S.leger(grand() + gros())),
];

const pied = (peau, x, y, e = 1) => S.place(x, y, peau(S.courbe([[-50, 6], [-44, -18], [-6, -34], [36, -24], [44, 4], [30, 16], [-40, 16]]), 8) + [-42, -22, 0].map((d) => S.relief(S.ovale(d, 9, 10, 8, "#f6e6c8"), { ...R.petit, f: 1.5 })).join(""), { e });

/** Tête d'ogre : front bas, mâchoire de tiroir, deux défenses. Repère : 0;0 entre les yeux et le nez. */
function tete({ x, y, e, rot, peau, couleur, corne, yeux, bouche, dessus = "", derriere = "", tresse = "" }) {
  const o = S.ombre(couleur, 0.5);
  const forme = S.courbe([[-20, -100], [40, -98], [86, -66], [100, -10], [118, 40], [112, 84], [62, 118], [-10, 124], [-78, 114], [-116, 78], [-112, 34], [-96, -10], [-84, -62]]);
  const oreille = (pts) => peau(S.courbe(pts), 8) + S.trace(S.courbe(pts.map(([a, b]) => [a * 0.9 + (a > 0 ? 6 : -6), b * 0.75 + 2])), S.melange(couleur, "#c04a5a", 0.5), `opacity=".6" filter="${S.flou(5)}"`);
  const machoire = S.courbe([[-120, 60], [-96, 50], [-40, 60], [20, 60], [72, 44], [104, 48], [112, 84], [62, 118], [-10, 126], [-80, 116], [-118, 86]]);
  return S.place(x, y,
    derriere + oreille([[92, -22], [130, -50], [172, -52], [160, -10], [132, 20], [104, 22]]) + oreille([[-92, -26], [-122, -50], [-156, -46], [-146, -8], [-118, 14], [-96, 14]]) +
    corne + peau(forme, 18) +
    S.dans(forme, S.ovale(-72, 34, 26, 16, "#e8605a", `opacity=".4" filter="${S.flou(8)}"`) + S.ovale(64, 34, 28, 17, "#e8605a", `opacity=".4" filter="${S.flou(8)}"`)) +
    S.trace(machoire, NUIT, `opacity=".3" filter="${S.flou(5)}" transform="translate(0 -5)"`) + peau(machoire, 12) +
    S.croc(-78, 64, 40, -10, 13) + S.croc(50, 58, 34, 10, 12) +
    bouche +
    S.oeil({ x: -50, y: -14, s: -1, w: 26, h: 28, cils: 7, peau: couleur, cil: NUIT, ...yeux, ouvert: yeux.g }) + S.oeil({ x: 34, y: -14, s: 1, w: 32, h: 31, cils: 7, peau: couleur, cil: NUIT, ...yeux, ouvert: yeux.d }) +
    // une seule grosse arcade
    peau(S.courbe([[-92, -40], [-60, -58], [-12, -42], [38, -60], [84, -44], [80, -26], [36, -38], [-10, -22], [-56, -36], [-88, -20]]), 5, S.ombre(couleur, 0.12)) +
    S.nez({ x: -16, y: 26, t: 2.3, peau: S.melange(couleur, "#e0685a", 0.35), tour: -8 }) + S.ovale(-27, 40, 4.6, 3.4, o, 'opacity=".7"') + S.ovale(-3, 41, 4.6, 3.4, o, 'opacity=".7"') + dessus,
    { e, rot }) + tresse;
}

/** Devant : tout en ventre, un tonneau sous le bras, une paille. */
function gros() {
  const peau = S.chair(BRIQUE, { o: "#6a1f4c" });
  const tronc = S.courbe([[150, 420], [190, 372], [270, 358], [350, 372], [400, 430], [404, 510], [360, 566], [270, 580], [180, 566], [140, 500]]);
  const pagne = S.courbe([[146, 508, 1], [270, 536], [402, 504, 1], [398, 552], [366, 580, 1], [332, 560, 1], [292, 592, 1], [252, 564, 1], [214, 588, 1], [186, 560, 1], [158, 564, 1]]);
  return (
    pied(peau, 352, 582) + peau(S.boudin([[374, 420], [430, 474], [400, 524]], 40, 30, 34), 12) +
    peau(tronc, 26) + S.dans(tronc, S.ovale(256, 466, 90, 76, "#f6c69c", `opacity=".75" filter="${S.flou(13)}"`) + S.occlusion("M130 350H410V404Q270 460 130 404Z", { s: 13, force: 0.5, couleur: "#5a1f4c" }) + S.ligne("M236 482q9 9 18 0", S.ombre(BRIQUE, 0.5), 5, 'opacity=".6"')) +
    S.etoffe(pagne, "#7a5fa8", { ...R.tissu, f: 8 }) + S.dans(pagne, S.trace([[190, 520, 184, 556, 176, 590, 8], [272, 530, 276, 564, 272, 600, 9], [350, 520, 360, 556, 372, 590, 8]].map(S.meche).join(""), "#3a2464", `opacity=".5" filter="${S.flou(3.4)}"`)) +
    S.etoffe(S.courbe([[142, 498], [270, 526], [406, 492], [408, 518], [270, 554], [144, 524]]), P.cuirSombre, { ...R.cuir, f: 5 }) + S.place(300, 536, S.trace(S.courbe([[-22, -18], [0, -24], [22, -18], [22, 8], [8, 14], [8, 24], [-8, 24], [-8, 14], [-22, 8]]), "#f6ecd8") + S.trace(S.rond(-8, -4, 6) + S.rond(8, -4, 6) + "M-3 8L0 3L3 8Z", NUIT), { rot: -4 }) +
    pied(peau, 214, 588, 1.06) +
    tete({
      x: 244, y: 254, e: 1, rot: -3, peau, couleur: BRIQUE, yeux: { iris: "#4f9fb8", g: 0.7, d: 0.7, regard: [-6, 6] },
      corne: S.croc(-34, -86, 48, -22, 17) + S.croc(56, -82, 54, 20, 18),
      bouche: S.ovale(-34, 74, 13, 10, NUIT) + S.ligne("M-60 66Q-46 58 -34 60Q-20 58 -8 66", S.ombre(BRIQUE, 0.5), 5),
      derriere: "",
      dessus: S.relief(S.trace([[6, -92, 30, -130, 74, -140, 15], [10, -92, 14, -136, 40, -166, 16], [2, -92, -12, -130, -2, -160, 14]].map(S.meche).join(""), "#5a2f4a"), { ...R.cheveux, f: 5 }) + S.metal(S.cadre(-12, -108, 34, 16, 6), { f: 3 }),
    }) +
    tonneau() + peau(S.boudin([[178, 408], [112, 446], [128, 512]], 38, 30, 34), 12) + peau(S.courbe([[100, 510], [128, 494], [160, 506], [164, 532], [140, 546], [108, 540]]), 8) + S.ligne("M112 528Q122 536 118 542M130 532Q138 540 134 546", S.ombre(BRIQUE, 0.5), 3, 'opacity=".5"')
  );
}

function tonneau() {
  const d = S.courbe([[80, 452, 1], [142, 442], [204, 452, 1], [218, 500], [206, 566, 1], [142, 576], [78, 566, 1], [66, 500]]);
  return (
    // la paille : un roseau
    S.relief(S.ligne("M150 452L168 372L206 330", "#8fc46a", 11), { ...R.petit, f: 3 }) + S.ligne("M147 450L165 372", "#e6f6b4", 3, 'opacity=".8"') +
    S.relief(S.trace(d, S.droit([0, 0, 1, 0], S.clair(P.bois, 0.35), [0.4, P.bois], S.ombre(P.bois, 0.35))), { ...R.cuir, f: 12 }) + S.dans(d, S.ligne("M104 440Q96 500 104 580M142 440V580M180 440Q190 500 180 580", "#6d3f34", 3, 'opacity=".55"')) +
    S.dans(d, S.ligne("M60 472Q142 486 224 472M60 548Q142 562 224 548", P.acier, 13) + S.ligne("M60 468Q142 482 224 468M60 544Q142 558 224 544", "#ffffff", 2.6, 'opacity=".7"')) +
    S.ovale(142, 450, 62, 11, "#6d3f34") + S.ovale(142, 451, 54, 8, "#8fd4f0") + S.ovale(126, 449, 20, 3, "#ffffff", 'opacity=".8"') +
    S.goutte(96, 588, 7) + S.goutte(212, 582, 8, { rot: -8 }) + S.goutte(224, 436, 6)
  );
}

/** Derrière : long, voûté, il protège la relique. */
function grand() {
  const peau = S.chair(OLIVE, { o: "#3f3a6a" });
  const tronc = S.courbe([[396, 340], [440, 300], [520, 304], [570, 356], [574, 460], [550, 550], [470, 566], [410, 548], [390, 440]]);
  return (
    // le gourdin, un tronc sur l'épaule
    S.place(560, 292, S.relief(S.trace(S.courbe([[-14, 90], [-20, -40], [-34, -120], [-26, -190], [10, -204], [40, -180], [40, -110], [22, -40], [16, 90]]), S.droit([0, 0, 1, 0], "#c99a72", "#94613f", "#6d3f4a")), { ...R.cuir, f: 8 }) + S.ligne("M-12 -160Q-6 -80 -6 40M14 -180Q10 -90 6 30", "#5a2f3a", 3, 'opacity=".45"') + S.croc(-32, -140, 24, -80, 9) + S.croc(38, -150, 24, 80, 9) + S.croc(34, -100, 20, 84, 8), { rot: 3, e: 0.95 }) +
    pied(peau, 528, 576, 0.92) + peau(tronc, 18) + S.dans(tronc, S.occlusion("M380 290H590V340Q480 400 380 340Z", { s: 13, force: 0.5, couleur: "#3a2f64" })) +
    S.etoffe(S.courbe([[388, 476, 1], [480, 500], [576, 474, 1], [570, 540], [536, 562, 1], [500, 540, 1], [466, 566, 1], [430, 540, 1], [396, 552, 1]]), "#c0563f", { ...R.tissu, f: 8 }) + pied(peau, 452, 580, 0.92) +
    peau(S.boudin([[556, 356], [598, 330], [588, 270]], 34, 24, 28), 12) + S.poing({ x: 580, y: 250, t: 1.6, rot: 12, couleur: OLIVE, matiere: { ...R.peau, o: "#3f3a6a", fc: 0 } }) +
    tete({
      x: 452, y: 190, e: 0.84, rot: 5, peau, couleur: OLIVE, yeux: { iris: "#c9603f", g: 0.9, d: 0.62, regard: [-7, 3] },
      corne: S.croc(8, -88, 58, 4, 19),
      bouche: S.ligne("M-84 66Q-40 84 4 76Q50 70 80 52", NUIT, 6),
      dessus: S.metal(S.rond(152, 0, 13) + S.rond(152, 0, 7), { f: 3, plus: 'fill-rule="evenodd"' }) + S.trace(S.rond(70, 6, 5) + S.rond(82, -8, 4) + S.rond(80, 16, 3.4), S.ombre(OLIVE, 0.35), 'opacity=".6"'),
    }) +
    relique() + peau(S.boudin([[418, 350], [392, 410], [450, 424]], 32, 24, 28), 12) + S.poing({ x: 462, y: 420, t: 1.45, rot: -96, couleur: OLIVE, s: 1, matiere: { ...R.peau, o: "#3f3a6a", fc: 0 } })
  );
}

/** La relique : une petite idole d'or, un cœur de verre vert. */
const relique = () =>
  S.ovale(472, 390, 74, 74, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#9cf5a8", 0.75], [1, "#7fe08a", 0])) +
  S.place(474, 392, S.metal("M-30 44L-24 26H24L30 44ZM-10 28V10H10V28Z", { f: 3 }) + S.metal(S.dentsDeRouage(0, -16, 27, 7, 10), { f: 5 }) + S.trace(S.rond(0, -16, 17), S.radial({ x: 0.36, y: 0.3, r: 0.8 }, "#f0ffd8", "#7fe08a", "#2f8a6a")) + S.ovale(-6, -23, 5, 3.4, "#ffffff"), { rot: 10, e: 1.1 });
