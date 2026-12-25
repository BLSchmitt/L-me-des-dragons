// Les archers et chasseurs : capuches de forêt, deux grands arcs qui encadrent le groupe comme des parenthèses, et le
// chien, assis devant, qui a senti quelque chose.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const MOUSSE = "#5f8f3f";
const OCRE = "#e2a94a";

export const archers_chasseurs = () => [
  S.calque("fond", () => S.medaillon({ email: "#e0b45c", teinte: "#dfe3a8" })),
  S.calque("aura", () => S.socle({ y: 440, r: 164, plat: 0.17, dents: 20, plateau: "#6f9a4c" }) + banniere()),
  S.calque("corps", () =>
    arc(56, 1) + arc(456, -1) +
    S.reduit(buste("#7a6a48") + trappeur(), 138, 234, 0.58, -5) + S.reduit(buste(MOUSSE) + cadet(), 374, 240, 0.57, 5) +
    S.poing({ x: 72, y: 312, t: 0.7, couleur: "#e8b088", rot: -6, s: 1 }) + S.poing({ x: 440, y: 312, t: 0.7, couleur: "#a86c46", rot: 6 }) +
    S.reduit(buste(S.ombre(MOUSSE, 0.12)), 254, 266, 0.66) + S.reduit(meneuse(), 254, 260, 0.66) + chien()),
];

/** Grand arc tenu droit, en deux coups de pinceau (S.arcDeBois, plus fin, pèse trois fois plus). */
const arc = (x, s) => {
  const X = (v) => x + s * v;
  const bois = "#8a4f3c";
  return (
    S.ligne(`M${X(46)} 176V438`, "#fff6dc", 2.4) +
    S.relief(S.ligne(`M${X(46)} 176Q${X(8)} 230 ${X(10)} 306T${X(46)} 438`, bois, 9) + S.ligne(`M${X(20)} 222Q${X(4)} 306 ${X(20)} 390`, bois, 14) + S.ligne(`M${X(46)} 176Q${X(54)} 168 ${X(50)} 158M${X(46)} 438Q${X(54)} 446 ${X(50)} 456`, bois, 6), { ...R.cuir, f: 3 }) +
    S.metal(S.cadre(X(46) - 6, 171, 12, 10, 3) + S.cadre(X(46) - 6, 433, 12, 10, 3), { f: 3 })
  );
};

function banniere() {
  const d = [[180, 44, 1], [256, 54], [332, 44, 1], [328, 116], [300, 160], [256, 188, 1], [212, 160], [184, 116]];
  return (
    S.place(256, 300, S.hampe(272, 60, 12)) +
    S.drapeau(d, S.ombre(MOUSSE, 0.1), { plis: [[208, 40, 204, 100, 214, 170, 9], [304, 40, 310, 100, 300, 170, 9]], bande: S.ligne("M184 116Q196 148 214 158L256 184L298 158Q316 148 328 116", OCRE, 10), motif: S.trace("M252.5 78H259.5V112H252.5ZM256 60L271 84H241ZM256 104L268 114V126L256 116L244 126V114Z", OCRE) }) +
    S.metal(S.cadre(172, 36, 168, 11, 5), { f: 3 }) + S.metal("M247 32L256 6L265 32L256 40Z", { f: 3 })
  );
}

/** Cape de chasse jusqu'au sol, baudrier ; deux bouts de bottes dépassent. */
const buste = (couleur) => {
  const d = S.courbe([[256, 308], [312, 316], [350, 356], [366, 420], [380, 480], [330, 492], [256, 484], [182, 492], [132, 480], [146, 420], [162, 356], [200, 316]]);
  return (
    S.etoffe(S.cadre(198, 474, 52, 30, 14) + S.cadre(262, 474, 52, 30, 14), P.cuirSombre, { ...R.cuir, f: 5 }) +
    S.etoffe(d, couleur, { ...R.tissu, f: 12 }) +
    S.dans(d, S.trace([[206, 380, 190, 440, 180, 500, 9], [306, 380, 322, 440, 332, 500, 9]].map(S.meche).join(""), S.ombre(couleur, 0.55), `opacity=".45" filter="${S.flou(5, 0.2)}"`) + S.ligne("M190 336L340 446", S.ombre(P.cuir, 0.15), 17) + S.ligne("M190 332L340 442", S.clair(P.cuir, 0.2), 10))
  );
};

/** La meneuse, capuche haute, une plume. */
function meneuse() {
  const peau = "#f3c19a";
  const cap = S.capuche({
    couleur: MOUSSE, lisere: OCRE,
    dehors: [[-108, 84], [-126, 14], [-116, -62], [-78, -122], [-24, -156], [28, -186, 1], [62, -132], [106, -80], [124, -8], [114, 78], [74, 124], [0, 136], [-72, 124]],
    dedans: [[-88, 44], [-96, -12], [-76, -68], [-30, -98], [26, -100], [74, -72], [96, -14], [90, 44], [60, 92], [0, 114], [-60, 92]],
  });
  return (
    cap.fond +
    S.tete({
      peau, iris: "#5d8a3a", tour: -4, forme: S.VISAGES.coeur, oreilles: false,
      yeux: { w: 25, h: 26, y: 20, ecart: 42, femme: true, ouvertG: 0.84, ouvertD: 0.84, rire: 0.3 },
      sourcils: { couleur: "#a0522d", e: 8, l: 42, y: -18, humeur: -5 },
      nez: { t: 0.9, y: 48 }, bouche: { sorte: "coin", l: 20, y: 76 }, joues: 0.45,
    }) +
    S.cheveux({ couleur: "#c4703a", meches: [[8, -96, -50, -82, -78, -16, 22, 0], [2, -96, 50, -82, 80, -10, 22, -0.06], [-80, 10, -98, 60, -74, 118, 15, 0]] }) +
    cap.bord + S.plume(344, 128, { l: 80, rot: 40, pointe: "#e0562c" })
  );
}

/** Le trappeur, bonnet de fourrure et grande barbe. */
function trappeur() {
  const peau = "#e8b088";
  const poil = "#7a5238";
  return (
    S.tete({
      peau, iris: "#6f7f9a", tour: 6, forme: S.VISAGES.rond, oreilles: false,
      yeux: { w: 21, h: 21, y: 16, ecart: 41, ouvertG: 0.8, ouvertD: 0.8, rire: 0.6, cils: 5 },
      sourcils: { couleur: poil, e: 12, l: 42, y: -14, humeur: 0 },
      dessus: S.relief(S.trace([[4, 60, -18, 56, -46, 72, 9], [8, 60, 30, 56, 58, 72, 9]].map(S.meche).join(""), S.clair(poil, 0.12)), { ...R.cheveux, f: 3 }),
      nez: { t: 1.35, y: 42 }, bouche: { sorte: "franc", l: 16, y: 80 }, joues: 0.6,
      dessous: S.relief(S.trace(S.courbe([[-96, -4, 1], [-80, 44], [-44, 66], [6, 56], [54, 66], [84, 42], [96, -4, 1], [104, 44], [88, 88], [66, 104, 1], [58, 124], [34, 130, 1], [6, 150], [-22, 130, 1], [-50, 126], [-60, 102, 1], [-88, 86], [-102, 44]]), S.droit([0, 0, 0.2, 1], S.clair(poil, 0.2), poil, S.ombre(poil, 0.25))), { ...R.cheveux, f: 5 }) +
        S.ligne("M-70 70L-60 92M-34 84L-26 108M46 84L40 108M76 66L68 88M6 104V126", S.clair(poil, 0.45), 3, 'opacity=".4"'),
    }) +
    S.relief(S.trace(S.courbe([[140, 184], [134, 158, 1], [160, 150], [166, 126, 1], [192, 128], [208, 104, 1], [232, 114], [256, 94, 1], [280, 114], [306, 104, 1], [320, 128], [346, 126, 1], [352, 150], [378, 158, 1], [372, 184], [356, 208, 1], [338, 192], [318, 186, 1], [298, 170], [276, 172, 1], [256, 160], [236, 172, 1], [212, 170], [194, 186, 1], [174, 192], [156, 208, 1]]), S.radial({ x: 0.4, y: 0.1, r: 0.9 }, "#ecd0a4", "#b98f66", "#8a6048")), { ...R.cheveux, f: 5 }) +
    S.etoffe(S.courbe([[172, 126], [188, 82], [230, 58], [282, 58], [324, 82], [340, 126], [256, 104]]), "#8a5f42", { ...R.tissu, f: 8 })
  );
}

/** Le cadet, bandeau et boucles. */
function cadet() {
  const peau = "#a86c46";
  return (
    S.tete({
      peau, iris: "#b98a2e", tour: -7, oreilles: { x: 96 },
      yeux: { w: 27, h: 29, y: 22, ecart: 43, regard: [-5, 3], cils: 5 },
      sourcils: { couleur: "#2b2038", e: 8, l: 40, y: -20, humeur: 2 },
      nez: { t: 0.95, y: 50 }, bouche: { sorte: "sourire", l: 18, y: 76 }, joues: 0.3,
    }) +
    S.chevelure({ couleur: "#33263f", matiere: S.CHEVEUX_NOIRS, masse: [[-102, 24], [-120, -20], [-108, -72], [-114, -110], [-72, -120], [-46, -150], [-8, -136], [26, -156], [56, -130], [98, -126], [104, -84], [124, -48], [108, 24], [94, -20], [60, -44], [0, -52], [-60, -44], [-92, -20]], sillons: "M-90 -80Q-60 -110 -40 -70M-30 -124Q0 -100 10 -66M40 -128Q50 -90 78 -76" }) +
    S.relief(S.ligne("M154 184Q256 148 358 184", OCRE, 17), { ...R.tissu, f: 5 })
  );
}

/** Le chien : museau levé, une oreille dressée, l'autre pas. */
function chien() {
  const fauve = "#c98a4e";
  const clair = "#fbe6c4";
  const poil = (d, c = fauve, f = 8) => S.relief(S.trace(d, S.radial({ x: 0.34, y: 0.2, r: 0.95 }, S.clair(c, 0.35), c, S.ombre(c, 0.28))), { ...R.peau, f });
  const corps = S.courbe([[322, 462], [312, 420], [326, 382], [352, 372], [380, 386], [394, 424], [388, 462], [356, 470]]);
  const tete = S.courbe([[300, 352], [308, 326], [336, 314], [366, 322], [380, 350], [370, 378], [338, 388], [308, 378]]);
  return (
    poil(S.meche([388, 452, 420, 446, 428, 408, 9]), fauve, 5) +
    poil(corps) + S.dans(corps, S.ovale(340, 424, 20, 34, clair, `filter="${S.flou(3.4)}"`)) +
    poil(S.cadre(318, 446, 22, 24, 9), clair, 5) + poil(S.cadre(352, 446, 24, 24, 9), clair, 5) +
    poil(S.courbe([[362, 326], [366, 292], [384, 276, 1], [394, 306], [382, 342]]), "#8a5236", 5) +
    poil(tete, fauve, 8) +
    poil(S.courbe([[318, 322], [296, 312], [278, 328], [278, 360], [294, 370], [306, 346]]), "#8a5236", 5) +
    S.trace(S.courbe([[344, 316], [356, 320], [362, 344], [348, 352], [338, 336]]), clair, `opacity=".8" filter="${S.flou(1.4)}"`) +
    poil(S.courbe([[304, 362], [322, 350], [346, 356], [350, 374], [332, 390], [306, 386]]), clair, 5) +
    [[322, 346], [352, 346]].map(([x, y]) => S.ovale(x, y, 6.4, 7.4, "#2a1840") + S.ovale(x - 2, y - 2.6, 2.3, 2.3, "#ffffff")).join("") +
    S.relief(S.ovale(318, 362, 9, 6.6, "#3a2030"), { ...R.cuir, f: 3 }) + S.ovale(315, 360, 2.6, 1.6, "#ffffff", 'opacity=".8"') +
    S.ligne("M318 370Q320 380 332 378", "#6a2a3a", 2.8) +
    S.relief(S.ligne("M320 394Q350 404 380 390", "#d8574f", 9), { ...R.tissu, f: 3 }) + S.metal(S.rond(350, 408, 7), { f: 3 })
  );
}
