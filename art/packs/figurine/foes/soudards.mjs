// Les soudards : trois épées sans employeur. Le sergent borgne qui réclame, la hallebardière qui s'ennuie, le petit
// dernier sous un casque trop grand, qui retourne ses poches pour prouver qu'on ne l'a pas payé.
// Chacun est dessiné au gabarit d'un héros (visage en 256;214, pieds en 452), puis ramené à sa place.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const NUIT = "#3f2a48";

export const soudards = () => [
  S.calque("aura", () => S.socleAcier("#a9a48c")),
  S.calque("corps", () => S.leger(S.reduit(hallebardiere(), 404, 226, 0.92, 2) + S.reduit(petit(), 492, 396, 0.8, 3) + S.reduit(sergent(), 246, 316, 1.1, -2))),
];

/** Deux jambes, deux bottes : on les voit à peine, elles restent simples. */
const bottes = (x1, x2, l, couleur, cuir) =>
  S.etoffe(S.cadre(x1 - l * 0.7, 406, l * 1.4, 36, 8) + S.cadre(x2 - l * 0.7, 406, l * 1.4, 36, 8), couleur, { ...R.tissu, f: 5 }) +
  S.etoffe([x1, x2].map((x) => S.courbe([[x - l * 1.5, 446], [x - l * 0.9, 430], [x + l * 0.8, 428], [x + l * 0.95, 446], [x + l * 0.8, 457], [x - l * 1.3, 457]])).join(""), cuir, { ...R.cuir, f: 5 });

/** Le sergent : une armoire, un chapeau de fer cabossé, une moustache de morse, la main tendue. */
function sergent() {
  const peau = "#e8ad86";
  const poil = "#8a7a6c";
  const forme = S.VISAGES.carre;
  return (
    bottes(214, 294, 30, "#6a5a52", "#5a3a34") +
    S.etoffe(S.boudin([[322, 346], [374, 376], [348, 404]], 26, 20), "#7f8f5a", { ...R.tissu, f: 8 }) + S.poing({ x: 340, y: 410, t: 1.05, couleur: peau, rot: 60 }) +
    S.torse({ l: 86, t: 74, haut: 322, bas: 424, couleur: "#7f8f5a" }) +
    S.plastron({ x: 250, haut: 334, bas: 412, l: 70, couleur: "#a9b3c4", bord: "#9a7a5a" }) +
    S.etoffe(S.courbe([[178, 408], [252, 422], [328, 406], [330, 424], [252, 440], [178, 424]]), P.cuirSombre, { ...R.cuir, f: 5 }) + S.metal(S.cadre(238, 414, 26, 24, 5) + S.cadre(245, 421, 12, 10, 2), { plus: 'fill-rule="evenodd"', f: 3 }) +
    masse() +
    S.tete({
      peau, iris: "#6f8fb0", tour: -9, forme, oreilles: { x: 97, y: 20 }, y: 216,
      yeux: { w: 23, h: 23, y: 18, ecart: 41, ouvertG: 0.62, ouvertD: 0.62, regard: [-5, 1], cils: 6 },
      sourcils: { couleur: poil, e: 13, l: 48, y: -10, humeur: -9 },
      nez: { t: 1.65, y: 44 }, bouche: { sorte: "neutre", l: 12, y: 92 }, joues: 0.6,
      dessous: S.barbeNaissante({ peau, tour: -9, forme }),
      dessus:
        // le bandeau, un rouage à la place de l'œil
        S.ligne("M-104 -20L104 14", NUIT, 9) + S.relief(S.trace(S.courbe([[4, -4], [30, -10], [60, 0], [58, 30], [34, 44], [8, 32]]), NUIT), { ...R.cuir, f: 5 }) + S.rouage({ x: 32, y: 16, r: 11, dents: 8 }) +
        S.relief(S.trace([[-6, 62, -44, 56, -76, 104, 17], [-8, 64, 28, 56, 62, 106, 17]].map(S.meche).join(""), S.droit([0, 0, 0, 1], S.clair(poil, 0.3), poil)), { ...R.cheveux, f: 5 }) + S.ligne("M-70 -40L-58 -24M-66 -26L-60 -40", "#fbe0cc", 3.4, 'opacity=".8"'),
    }) +
    chapeauDeFer()
  );
}
const chapeauDeFer = () => {
  const dome = S.courbe([[164, 164], [168, 112], [206, 72], [252, 62], [300, 72], [340, 112], [346, 164], [252, 150]]);
  const bord = S.courbe([[120, 180], [150, 156], [252, 136], [356, 154], [390, 178], [352, 192], [252, 172], [156, 194]]);
  return S.trace(bord, "#4a1c33", `opacity=".45" filter="${S.flou(5)}" transform="translate(0 12)"`) + S.metal(dome, { couleur: "#a9b3c4", f: 12, axe: [0.1, 0, 0.6, 1] }) + S.reflet(206, 104, 18, 11, { rot: -38, force: 0.85, s: 3 }) + S.ovale(302, 112, 18, 13, "#4a5478", `opacity=".45" filter="${S.flou(3.4)}"`) + S.ligne("M290 118Q304 126 316 112", "#ffffff", 3, 'opacity=".8"') + S.metal(bord, { couleur: "#a9b3c4", f: 5 }) + S.trace([[176, 170], [224, 160], [282, 160], [332, 170]].map(([x, y]) => S.rond(x, y, 4.4)).join(""), "#4a5478", 'opacity=".6"') + S.trace([[175, 168], [223, 158], [281, 158], [331, 168]].map(([x, y]) => S.rond(x, y, 3.4)).join(""), "#f2f6ff");
};
/** Masse d'armes à l'épaule gauche ; paume tendue : « la solde ? » */
const masse = () =>
  S.bras({ points: [[184, 346], [142, 384], [118, 372]], r: 25, couleur: "#7f8f5a", peau: "#e8ad86" }) +
  S.place(112, 366, S.hampe(150, 60, 15, "#8a5c44") + S.metal(S.etoile(0, -166, 47, 8, 0.56), { couleur: S.ombre(P.acier, 0.12), f: 3 }) + S.metal(S.rond(0, -166, 29), { couleur: P.acier, f: 8 }) + S.reflet(-9, -177, 9, 6, { rot: -35 }) + S.trace(S.cadre(-11, -142, 22, 12, 4), P.laiton), { rot: -3 }) +
  S.poing({ x: 110, y: 370, t: 1.12, rot: -4, couleur: "#e8ad86", s: 1 });

/** La hallebardière : crête rouge, regard en coin, une pomme mordue. */
function hallebardiere() {
  const peau = "#9a5f3e";
  return (
    hallebarde() +
    bottes(234, 284, 20, "#4a5a7a", "#4a3444") +
    S.torse({ couleur: "#c9653f", l: 60, t: 50 }) + S.etoffe(S.courbe([[204, 340], [256, 352], [308, 340], [306, 424], [256, 436], [206, 424]]), "#6a5a7a", { ...R.cuir, f: 8 }) +
    S.etoffe(S.boudin([[308, 346], [350, 366], [388, 350]], 19, 15), "#c9653f", { ...R.tissu, f: 8 }) + S.poing({ x: 390, y: 346, couleur: peau, matiere: S.PEAU_SOMBRE, rot: 8 }) +
    S.etoffe(S.courbe([[196, 330], [256, 344], [316, 330], [322, 352], [256, 372], [190, 352]]), "#e8b24a", { ...R.tissu, f: 5 }) +
    S.tete({
      peau, iris: "#c98a2e", tour: -8, forme: S.VISAGES.coeur, y: 210,
      yeux: { w: 26, h: 26, y: 18, ecart: 42, femme: true, ouvertG: 0.6, ouvertD: 0.6, regard: [-9, 1] },
      sourcils: { couleur: "#4a1c2c", e: 9, l: 44, y: -14, humeur: -6 }, nez: { t: 1, y: 46 }, bouche: { sorte: "coin", l: 20, y: 74, levre: "#b8504a" }, joues: 0.3,
      dessus: S.trace(S.courbe([[52, 38], [84, 30], [82, 40], [54, 48]]), "#f2dcb8", 'opacity=".85"'),
    }) +
    S.relief(S.trace(S.courbe([[158, 196], [152, 150], [184, 112], [250, 96], [320, 112], [356, 152], [352, 200], [330, 164], [250, 142], [180, 164]]), "#4a2030"), { ...R.cheveux, f: 5 }) +
    S.relief(S.trace([[214, 120, 190, 62, 150, 58, 24], [238, 112, 226, 44, 190, 24, 26], [264, 110, 270, 40, 246, 6, 27], [288, 114, 312, 52, 306, 14, 25], [310, 124, 346, 78, 352, 40, 21]].map(S.meche).join(""), S.droit([0, 0, 0, 1], "#ff7a52", "#c42f45")), { ...R.cheveux, o: "#5a1038", f: 5 })
  );
}
const hallebarde = () =>
  S.place(392, 350, S.hampe(268, 110, 13, "#7a4a3a") + S.metal("M-6 -262L0 -326L6 -262ZM-4 -256Q-40 -274 -62 -252Q-46 -226 -54 -196Q-30 -204 -4 -208ZM4 -250L34 -238L4 -218Z", { couleur: P.acier, f: 3 }), { rot: 10 });

/** Le petit dernier : ses poches sont vides, il peut le prouver. */
function petit() {
  const peau = "#f6cba8";
  const poche = (s) => S.relief(S.trace(S.courbe([[256 + s * 38, 402, 1], [256 + s * 60, 396, 1], [256 + s * 92, 424], [256 + s * 94, 456], [256 + s * 70, 466], [256 + s * 48, 440]]), "#fff3dc"), { ...R.tissu, o: "#8a6aa0", f: 5 });
  return (
    bottes(232, 282, 21, "#8a6a4c", "#6a4a3c") + S.torse({ couleur: "#6f9ab0", l: 54, t: 50 }) + S.ligne("M204 399H308", P.cuirSombre, 13) + S.trace("M216 358L244 354L248 382L220 386Z", "#d8a24a") +
    poche(-1) + poche(1) +
    S.etoffe(S.boudin([[208, 344], [162, 368], [172, 398]], 18, 14) + S.boudin([[304, 344], [350, 368], [340, 398]], 18, 14), "#6f9ab0", { ...R.tissu, f: 8 }) + S.poing({ x: 176, y: 406, t: 0.84, couleur: peau, rot: 30 }) + S.poing({ x: 336, y: 406, t: 0.84, couleur: peau, rot: -30, s: 1 }) +
    S.tete({
      peau, iris: "#5a9a6a", tour: -8, forme: S.VISAGES.long, y: 214,
      yeux: { w: 25, h: 27, y: 24, ecart: 40, regard: [-5, -2] }, sourcils: null, nez: { t: 1.25, y: 56 }, bouche: { sorte: "serre", l: 19, y: 88 }, joues: 0.6,
      dessous: S.rousseur([[-62, 52], [-50, 60], [-70, 62]], peau, -8),
    }) +
    S.casque({ y: 226, e: 1.12, rot: -7, couleur: "#a9b3c4", bord: "#b8804e", nasal: false, bas: 6, bosse: true, cimier: "#e8b24a" })
  );
}
