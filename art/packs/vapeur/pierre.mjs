// Pierre, charpentier au bras de cuivre, dans ses quatre apparences.
import { G, alea, eclair, lentille, etincelle, flou, aplat, calque, chaudiere, coup, cylindre, dans, gamme, goutte, groupe, ligne, lueur, manometre, masse, meches, mele, panache, plis, pose, tuyau, boulons, cercle, vapeur, boite, angles, rouage, surCourbe, vers } from "./style.mjs";
import { automail, cheminee, grue, main, poing, pont, quartier, verriere } from "./machines.mjs";
import { aura, eclats, epauliere, lunettes, sangle } from "./tenues.mjs";
import { bandeau, cou, pansement, visage } from "./visage.mjs";

const PEAU = G.peauClaire;
const CHEV = ["#2f2337", "#523437", "#7e4c35", "#bb7f48", "#f7cd86"];
const CAPE = ["#1f3852", "#31526f", "#4c7492", "#82abbd", "#dcefe8"];
const TETE = { x: 262, y: 206, s: 1.1 };

/** Cheveux trempés, rabattus par le vent vers l'arrière (gauche). */
const arriere = () => masse([[52, -72], [30, -112], [-20, -124], [-70, -106], [-92, -58], [-90, -6], [-74, 22], [-62, 6], [-50, -40], [0, -70]], CHEV, { w: 9, val: -0.12 });
const dessus = () =>
  meches([
    [[-52, -24], [-68, -30], [-88, -10], [-94, 24]], [[-50, -44], [-74, -60], [-104, -44], [-122, -12]], [[-36, -64], [-66, -96], [-110, -88], [-138, -50]],
    [[-12, -74], [-40, -118], [-92, -122], [-130, -98]], [[18, -78], [0, -126], [-46, -142], [-92, -134]], [[44, -72], [40, -118], [2, -140], [-40, -146]], [[60, -52], [68, -92], [44, -122], [10, -134]],
  ], CHEV, { n: 5, w: 13, jeu: 9, val: (t) => 0.16 + 0.56 * t }) +
  meches([[[2, -84], [-20, -76], [-36, -58], [-40, -40]], [[30, -86], [12, -76], [-2, -60], [-4, -44]], [[52, -78], [48, -64], [36, -54], [32, -44]], [[60, -66], [66, -52], [62, -42], [58, -34]]], CHEV, { n: 2, w: 10, graine: 9, val: (t) => 0.32 + 0.4 * t });

/** Barbe courte : fondue dans la joue, sans lisière ; posée sous les traits. */
const LISIERE = [[-64, 4], [-55, 20], [-46, 40], [-30, 51], [-12, 47], [4, 42], [20, 41], [38, 43], [50, 40], [62, 38]];
const barbe = () => {
  const bas = [[56, 80], [26, 106], [-20, 100], [-60, 60]];
  let s = flou(aplat([...LISIERE.map(([x, y]) => [x, y - 7]), ...bas], mele(PEAU[1], CHEV[1], 0.5), 0.7), 7) + flou(aplat([...LISIERE.map(([x, y]) => [x, y + 7]), ...bas], CHEV[1], 0.75), 5);
  const h = alea(5);
  // Trois passes : rares et couleur de peau en haut, serrées et brunes vers le menton.
  [[90, 0, 12, 0.5, 0.5], [120, 8, 26, 0.8, 0.2], [150, 18, 56, 0.9, 0]].forEach(([nb, y0, dy, o, peau]) => {
    for (let i = 0; i < nb; i += 1) {
      const t = h();
      const [ax, ay] = surCourbe(LISIERE, t);
      const [x, y] = [ax, ay - 5 + y0 + dy * h()];
      if (y < 66 && y > 45 && x > -4 && x < 40 && h() < 0.6) continue;
      const v = 0.12 + 0.5 * h() * (0.35 + t * 0.75);
      s += coup([[x, y], [x + 1 - t * 2, y + 6], [x + 4 - t * 7, y + 13]], 3 + h() * 1.6, mele(dans(CHEV, v), PEAU[1], peau), o);
    }
  });
  return s + aplat([[-2, 60], [16, 64], [36, 60], [30, 68], [16, 70], [4, 68]], PEAU[1], 0.5);
};
const tete = ({ wounded, humeur = {}, haut = dessus, nuque = arriere }) => cou(PEAU, { w: 1.12 }) + nuque() + visage({
  g: PEAU, forme: { m: 1.35, c: 1.05 }, bas: barbe(),
  yeux: { iris: "#3f9e6b", taille: 0.96, ouvert: wounded ? [0.42, 0.95] : [0.95, 0.95], regard: [2.5, 0], ...humeur.yeux },
  sourcils: { c: CHEV[0], ep: 9, haut: wounded ? [-3, 1] : [0, 1], fronce: wounded ? [5, 0] : [0.5, 0.5], ...humeur.sourcils },
  nez: { bosse: 1, w: 1.15 }, bouche: { sourire: wounded ? -0.2 : 0.9, w: 0.95, levre: 0.8, ...humeur.bouche }, fatigue: wounded ? 1 : 0, sale: wounded ? pansement(-34, 26, -14) : "",
}) + haut() + (wounded ? bandeau() + (haut !== dessus ? "" : meches([[[-20, -72], [-50, -104], [-92, -108], [-124, -84]], [[30, -78], [10, -122], [-40, -138], [-86, -130]]], CHEV, { n: 3, w: 13 })) : "");

/** Marteau hérité : tête d'acier sertie de cuivre, tuyau d'échappement. Repère : pied du manche en (0,0), tête vers le haut. */
const marteau_ = (l = 330) =>
  tuyau([[0, 60], [0, -l]], 9, G.bois, { droit: 1 }) + [0.2, 0.55].map((t) => cylindre(-12, 60 - (l + 60) * t, 24, 12, G.laiton)).join("") +
  pose(() => cylindre(-34, -26, 68, 52, G.cuivre, 1) + masse(angles([[-78, -34], [-34, -30], [-34, 30], [-78, 34]]), G.acier, { plat: 0.5, contraste: 1.3, biseau: 3 }) + masse(angles([[34, -30], [66, -26], [80, 0], [66, 26], [34, 30]]), G.acier, { plat: 0.5, contraste: 1.3, biseau: 3 }) +
    cylindre(-40, -34, 10, 68, G.laiton, 1) + cylindre(30, -34, 10, 68, G.laiton, 1) + goutte(0, 3, 12, "#5fb4e8"), { y: -l });

const pluie = (l = [[176, 292, 7], [140, 98, 7], [62, 180, 6], [96, 404, 8], [330, 340, 6], [444, 214, 8], [400, 120, 6], [214, 402, 7], [470, 300, 6]]) => l.map(([x, y, r]) => goutte(x, y, r, "#8fd0f0")).join("");


const EC = [[92, 120, 16], [440, 160, 13], [404, 60, 18], [150, 60, 11], [470, 330, 12]];
const etats = (o) => ({ cape: vers(CAPE, "#8a9aa5", o.wounded ? 0.22 : 0), lin: vers(G.lin, "#b0a898", o.wounded ? 0.25 : 0) });
/** Accrocs et reprises d'une tenue abîmée. */
const accrocs = (l, c = "#2c4660") => l.map(([x, y, a]) => pose(() => aplat(angles([[-22, -3], [-6, -8], [4, -2], [20, -6], [10, 4], [-4, 8], [-12, 3]]), c, 0.85) + [-10, 0, 10].map((k) => ligne([[k, -10], [k + 4, 10]], "#f3dfb4", 2.6)).join(""), { x, y, r: a })).join("");

export const pierre = (o) => ({ marteau, tempete, batisseur })[o.skin]?.(o) ?? base(o);

function base(o) {
  const { wounded, elite } = o;
  const { cape, lin } = etats(o);
  return [
    quartier("#58a9d8", ({ A, B, C }) => pont(-10, 300, 300, 90, A) + cheminee(64, 170, 34, 260, B, { fume: 5 }) + cheminee(128, 226, 24, 200, A, { fume: 4, s: 3 }) + grue(452, 430, 230, -120, A) + cheminee(486, 250, 40, 240, C) + panache(30, 430, 4, 40, { dx: 30, dy: -12 })),
    ...(elite ? [calque("aura", aura("#5FAEEA"))] : []),
    calque("cape", tuyau([[418, 400], [426, 330], [418, 276]], 15, G.cuivre, { brides: [0.55, 0.96] }) + tuyau([[452, 420], [462, 360], [456, 318]], 11, G.laiton, { brides: [0.92] }) + panache(420, 262, 5, 17, { dx: 12, dy: -24, graine: 4 }) + pose(() => marteau_(214), { x: 362, y: 424, r: -56, s: 1.42 }) +
      masse([[150, 330], [220, 306], [330, 310], [396, 330], [450, 380], [480, 470], [488, 560], [20, 560], [40, 460], [84, 378]], cape, { w: 16, contraste: 1.1, sens: (x) => 90 + (256 - x) * 0.18 })),
    calque("corps", pose(() => tete({ wounded }), TETE), { tremble: 3, strie: 0.13 }),
    calque("tenue",
      masse([[196, 330], [256, 352], [318, 332], [356, 372], [366, 560], [140, 560], [150, 372]], lin, { w: 12, sens: 80, contraste: 0.9, val: -0.08 }) +
      masse([[176, 420], [214, 404], [300, 404], [334, 420], [352, 560], [150, 560]], G.cuir, { w: 12, contraste: 1 }) +
      sangle([200, 340], [208, 420], 9) + sangle([314, 340], [304, 420], 9) + boulons([[208, 418], [304, 418]], 7) +
      masse([[236, 326], [196, 318], [150, 330], [96, 372], [52, 450], [34, 560], [150, 560], [176, 440], [210, 366]], cape, { w: 14, contraste: 1.15, sens: (x) => 105 + (x - 100) * 0.1, liser: elite ? 5 : 2, jeu: 0.06 }) +
      plis([[[[188, 340], [140, 400], [112, 500]], 12, 0.1], [[[150, 350], [96, 420], [70, 520]], 10, 0.15], [[[206, 356], [176, 420], [150, 520]], 9, 0.8]], cape) +
      masse([[186, 330], [214, 312], [256, 340], [300, 316], [328, 330], [310, 362], [256, 382], [202, 364]], cape, { w: 10, contraste: 1.1, val: 0.05 }) +
      (elite ? pose(() => epauliere(G.laiton, { orne: 1 }), { x: 122, y: 398, s: 1.05, r: -22, flip: 1 }) : "") + (wounded ? accrocs([[112, 440, -60], [160, 500, 20]]) : "") +
      manometre(256, 452, 26, { aiguille: wounded ? 100 : 30 })),
    calque("arme", pose(() => tuyau([[0, 70], [0, -52]], 12.8, G.bois, { droit: 1 }) + cylindre(-17, 52, 34, 18, G.laiton), { x: 336, y: 406, r: -56 }) + automail([[440, 400], [484, 530], [372, 466]], { w: 40 }) + pose(() => poing(G.cuivre, { meca: 1, s: 1.3 }), { x: 334, y: 412, r: 30, flip: 1 })),
    calque("eclat", pluie() + (elite ? eclats(EC) : ""), { brut: 1 }),
  ];
}

/** Voie du Marteau : le colosse de la forge, marteau-piston au poing. */
function marteau(o) {
  const { wounded, elite } = o;
  const { cape } = etats(o);
  const or = vers(G.laiton, "#b9a68c", wounded ? 0.2 : 0);
  const engin = () => tuyau([[0, 300], [0, 40]], 17, G.fonte, { droit: 1, brides: [0.3, 0.9] }) + tuyau([[30, 60], [44, 110], [16, 170]], 7, G.cuivre) +
    cylindre(-62, -58, 124, 116, G.cuivre, 1) + [-62, -8, 46].map((x) => cylindre(x, -66, 16, 132, G.laiton, 1) + boulons([[x + 8, -48], [x + 8, 0], [x + 8, 48]], 4.4)).join("") +
    masse(angles([[-132, -72], [-62, -62], [-62, 62], [-132, 72], [-142, 40], [-142, -40]]), G.acier, { plat: 0.45, contraste: 1.4, biseau: 5 }) + cylindre(62, -24, 34, 48, G.acier, 1) + masse(angles([[94, -50], [126, -44], [134, 0], [126, 44], [94, 50]]), G.acier, { plat: 0.45, contraste: 1.4, biseau: 4 }) +
    manometre(26, -2, 24, { aiguille: 80 });
  return [
    quartier("#e8894f", ({ A, B, C, L }) => rouage(70, 420, 120, { dents: 16, g: C }) + rouage(210, 60, 74, { dents: 12, g: L }) + cheminee(470, 200, 60, 330, B, { fume: 4 }) + cheminee(400, 300, 36, 200, A, { fume: 3 }) + lueur(120, 480, 220, "#ffd46a", 0.8), { nuit: "#6a3355", soleil: [410, 120] }),
    ...(elite ? [calque("aura", aura("#f0a060", { y: 190 }))] : []),
    calque("cape", pose(engin, { x: 116, y: 158, r: -7, s: 0.98 }) + masse([[130, 330], [260, 300], [390, 330], [470, 420], [500, 560], [10, 560], [50, 420]], cape, { w: 16, contraste: 1.1 }) + tuyau([[334, 340], [352, 270], [340, 214]], 19, G.cuivre, { brides: [0.4, 0.97] }) + tuyau([[384, 350], [408, 292], [402, 250]], 15, G.cuivre, { brides: [0.95] }) + panache(340, 198, 5, 20, { dx: 14, dy: -26 }) + panache(404, 238, 4, 15, { dx: 16, dy: -20, graine: 6 })),
    calque("corps", pose(() => tete({ wounded, humeur: { sourcils: wounded ? {} : { fronce: [5, 5], haut: [-3, -3] }, bouche: { sourire: wounded ? -0.4 : 0.35, w: 0.9 }, yeux: { regard: [3, 1] } } }), { x: 262, y: 196, s: 1.02, flip: 1 }), { tremble: 3, strie: 0.13 }),
    calque("tenue", masse([[150, 350], [256, 330], [360, 350], [400, 560], [110, 560]], G.cuir, { w: 14 }) + masse([[166, 352], [214, 322], [258, 352], [304, 322], [350, 352], [338, 430], [258, 470], [178, 430]], or, { contraste: 1.3, biseau: 3 }) + masse(cercle(258, 404, 32), G.acier, { plat: 1, biseau: 3 }) + goutte(258, 408, 17, "#5fb4e8") + boulons([[192, 366], [324, 366], [200, 420], [316, 420]], 6, G.acier) +
      masse([[190, 330], [226, 306], [258, 328], [290, 306], [326, 330], [300, 356], [258, 368], [216, 356]], cape, { w: 9, val: 0.06 }) + pose(() => epauliere(or, { s: 1.5, lames: 4, orne: elite }), { x: 408, y: 396, r: 14 }) + pose(() => epauliere(or, { s: 1.35, lames: 3, orne: elite }), { x: 86, y: 396, r: -14, flip: 1 }) + (wounded ? accrocs([[300, 490, -20], [230, 510, 30]], "#4a2d38") : "")),
    calque("arme", pose(() => tuyau([[0, -50], [0, 150]], 16.6, G.fonte, { droit: 1, brides: [0.98] }), { x: 149, y: 410, r: -7 }) + automail([[60, 470], [14, 590], [104, 492]], { w: 42, epaule: 0 }) + pose(() => poing(G.cuivre, { meca: 1, s: 1.55 }), { x: 149, y: 424, r: -7 })),
    calque("eclat", [[160, 60], [60, 40], [330, 420], [30, 300], [200, 300]].map(([x, y], i) => goutte(x, y, 6 + (i % 3), "#9ad6f2")).join("") + (elite ? eclats(EC.slice(1)) : ""), { brut: 1 }),
  ];
}

/** Voie de la Tempête : cheveux dressés, mèches blanches, l'éclair entre les doigts de cuivre. */
function tempete(o) {
  const { wounded, elite } = o;
  const N = ["#3a4378", "#5b6aa6", "#8c9bd0", "#c5cdec", "#f8f6ff"];
  const blanc = ["#6fa9d8", "#aee0f6", "#dff6ff", "#ffffff", "#ffffff"];
  const D = [[[-54, -20], [-84, -40], [-108, -40], [-134, -66]], [[-48, -46], [-84, -84], [-104, -98], [-122, -140]], [[-32, -66], [-60, -116], [-66, -142], [-88, -182]], [[-6, -76], [-22, -130], [-16, -160], [-34, -206]], [[22, -78], [22, -132], [34, -158], [24, -204]], [[44, -72], [58, -120], [74, -136], [78, -178]], [[58, -52], [84, -92], [100, -100], [122, -138]]];
  const haut = () => meches(D, CHEV, { n: 4, w: 19, jeu: 14, val: (t) => 0.2 + 0.45 * t }) + [0.8, 2.3, 3.4, 4.6].map((k, i) => { const j = Math.floor(k); const p = D[j].map((q, m) => [q[0] + (D[j + 1][m][0] - q[0]) * (k - j), q[1] + (D[j + 1][m][1] - q[1]) * (k - j)]); return coup(p, 20 - i * 2, blanc[1], 1, { debut: 0.7 }) + coup(p.map(([x, y]) => [x + 2, y]), 11 - i, blanc[3], 1, { debut: 0.7 }); }).join("") +
    meches([[[0, -84], [-22, -78], [-34, -62], [-38, -46]], [[30, -86], [14, -78], [4, -64], [2, -50]], [[56, -72], [58, -60], [54, -50], [48, -40]]], CHEV, { n: 2, w: 10, val: (t) => 0.3 + 0.4 * t });
  const nuque = () => masse([[52, -72], [30, -116], [-20, -124], [-66, -106], [-84, -58], [-82, -6], [-70, 16], [-62, 6], [-50, -40], [0, -70]], CHEV, { val: -0.1 });
  return [
    quartier("#6f6fd0", ({ A, B, L }) => panache(20, 180, 6, 52, { dx: 60, dy: -10, g: ["#4c5aa0", "#6f7dc0", "#97a3d8", "#c9cdec", "#fff6e0"] }) + cheminee(60, 280, 26, 200, B) + rouage(60, 262, 24, { g: L, dents: 9 }) + cheminee(128, 330, 20, 200, A) + panache(330, 470, 4, 50, { dx: 50, dy: -14, g: N }) + eclair([[70, 236], [90, 170], [72, 150], [104, 84], [88, 70], [120, 0]], 5, "#ffffff", "#9fd8ff"), { nuit: "#273b74", or: "#ffe2c0" }),
    ...(elite ? [calque("aura", aura("#8f9bf0"))] : []),
    calque("cape", pose(() => tuyau([[0, 250], [0, -120]], 10, G.fonte, { droit: 1 }) + tuyau([[0, -110], [0, -208]], 5, G.cuivre, { droit: 1 }) + Array.from({ length: 7 }, (_, i) => pose(() => cylindre(-24 + i, -6, 48 - 2 * i, 12, G.cuivre, 1), { y: -30 - i * 17, r: -10 })).join("") + masse(cercle(0, -214, 15), G.laiton) + cylindre(-15, -10, 30, 16, G.laiton) + cylindre(-15, -156, 30, 12, G.laiton), { x: 416, y: 300, r: 9 }) + vapeur([[90, 400, 62], [430, 420, 66], [150, 360, 46], [370, 372, 46], [40, 480, 70], [474, 500, 66]], { g: N, voile: 0 })),
    calque("corps", pose(() => tete({ wounded, haut, nuque, humeur: { yeux: { iris: "#5fd4ff", brille: 1, taille: 1.05 }, sourcils: wounded ? {} : { fronce: [4, 4], haut: [0, 0] }, bouche: { sourire: wounded ? -0.3 : 0.6 } } }), { x: 262, y: 232, s: 1.02 }), { tremble: 3, strie: 0.13 }),
    calque("tenue", masse([[170, 372], [256, 356], [346, 374], [390, 560], [120, 560]], gamme("#3f5a86"), { w: 13 }) + sangle([180, 370], [330, 520], 13) + manometre(300, 484, 25, { aiguille: 110 }) + vapeur([[206, 372, 30], [312, 374, 30], [256, 386, 26], [150, 400, 44], [368, 410, 44], [96, 470, 56], [430, 490, 50]], { g: N, voile: 0 }) + (wounded ? accrocs([[230, 460, 20]], "#273b63") : "") + (elite ? masse([[196, 380], [256, 400], [318, 380], [300, 410], [256, 428], [214, 410]], G.laiton, { biseau: 2 }) + rouage(256, 410, 20, { dents: 9 }) : "")),
    calque("arme", automail([[10, 640], [40, 610], [110, 452]], { w: 36, epaule: 0 }) + pose(() => main(G.cuivre, { meca: 1, s: 1.42, ecart: 1.25 }), { x: 116, y: 398, r: -6 })),
    calque("eclat", eclair([[62, 326], [40, 280], [66, 262], [36, 210]], 4, "#fff", "#7fd0ff") + eclair([[108, 316], [100, 268], [126, 250], [112, 204]], 4.6, "#fff", "#7fd0ff") + eclair([[156, 328], [176, 288], [160, 270], [190, 226]], 3.6, "#fff", "#7fd0ff") + eclair([[448, 88], [470, 60], [456, 48], [486, 14]], 4, "#fff", "#7fd0ff") + lueur(116, 400, 60, "#9fe2ff", 0.7) + goutte(330, 330, 6) + goutte(214, 330, 7) + (elite ? eclats([[404, 200, 14], [180, 80, 12], [330, 60, 14]]) : ""), { brut: 1 }),
  ];
}

/** Voie du Bâtisseur : le maître d'œuvre, plans sous le bras et bannière à la goutte. */
function batisseur(o) {
  const { wounded, elite } = o;
  const M = vers(["#16364a", "#22566a", "#35808a", "#79b9aa", "#e6f2d4"], "#8a9a98", wounded ? 0.2 : 0);
  const haut = () => meches([[[-52, -20], [-64, -26], [-76, -10], [-74, 14]], [[-50, -48], [-72, -66], [-92, -48], [-92, -16]], [[-28, -70], [-60, -104], [-96, -92], [-108, -54]], [[4, -76], [-22, -118], [-74, -122], [-106, -92]], [[34, -74], [24, -116], [-24, -132], [-72, -118]], [[58, -54], [66, -92], [32, -122], [-14, -128]]], CHEV, { n: 4, w: 13, jeu: 4, val: (t) => 0.2 + 0.5 * t }) + pose(() => lunettes(), { x: -4, y: -88, r: -7, s: 0.98 });
  const roule = (x, y, r, l, c = "#fbedc6") => pose(() => cylindre(-15, -l / 2, 30, l, ["#a98d6a", "#d9bf8c", "#f0dcae", c, "#fffaf0"], 0, { bombe: 5 }) + `<ellipse cx="0" cy="${-l / 2}" rx="15" ry="6" fill="#d9bf8c"/><ellipse cx="0" cy="${-l / 2}" rx="8" ry="3.2" fill="#8a6a50"/>` + cylindre(-16, -8, 32, 9, ["#7a2f3c", "#a8434a", "#d86a5f", "#f29a80", "#ffd9c0"]), { x, y, r });
  return [
    quartier("#7cc0a4", ({ A, B, C }) => verriere(-20, 190, 200, 330, { fer: A }) + grue(470, 440, 300, -150, B) + pont(300, 380, 240, 70, A) + cheminee(212, 120, 22, 300, C, { fume: 4 }), { nuit: "#2a5f78" }),
    ...(elite ? [calque("aura", aura("#8fd0b8"))] : []),
    calque("cape", pose(() => tuyau([[0, 330], [0, -210]], 7, G.laiton, { droit: 1 }) + masse(cercle(0, -218, 13), G.laiton) + masse([[0, -190, 1], [50, -196], [104, -180], [150, -188, 1], [128, -130], [152, -76, 1], [98, -66], [44, -84], [0, -72, 1]], ["#234f86", "#3478b8", "#5fa9e2", "#a5d6f2", "#f0fbf4"], { w: 11, sens: 20 }) + goutte(66, -124, 25, "#fdf6dc") + goutte(66, -122, 15, "#5fa9e2"), { x: 372, y: 262, r: 7 }) + roule(92, 338, -24, 210) + roule(136, 316, -13, 220, "#d3ecf0") + roule(62, 372, -36, 190, "#f6dfae") +
      masse([[150, 344], [256, 318], [364, 344], [430, 400], [462, 560], [50, 560], [84, 400]], M, { w: 15, sens: (x) => 90 + (256 - x) * 0.12 })),
    calque("corps", pose(() => tete({ wounded, haut, humeur: { sourcils: wounded ? {} : { haut: [3, 4] }, bouche: { sourire: wounded ? 0.1 : 1.1, w: 1 }, yeux: { regard: [3, -1] } } }), { x: 252, y: 208, s: 1.06 }), { tremble: 3, strie: 0.13 }),
    calque("tenue", masse([[206, 344], [256, 356], [306, 344], [320, 560], [196, 560]], G.lin, { w: 10, val: -0.02 }) + masse([[210, 384], [256, 404], [304, 384], [318, 560], [198, 560]], ["#6a4a37", "#a8703a", "#d9a04e", "#f3cc80", "#fff0c4"], { w: 10, contraste: 0.9 }) + masse([[222, 338], [256, 356], [290, 338], [282, 370], [256, 384], [232, 370]], ["#23456e", "#3472a8", "#5fa9e2", "#a5d6f2", "#f0fbf4"], { w: 7 }) +
      masse([[208, 328, 1], [182, 330], [120, 356], [76, 410], [50, 560], [214, 560], [232, 470], [206, 396, 1], [184, 380, 1], [204, 364, 1]], M, { w: 14, contraste: 1.15, sens: 96, liser: elite ? 5 : 2 }) + masse([[304, 328, 1], [330, 330], [392, 356], [436, 410], [464, 560], [300, 560], [282, 470], [308, 396, 1], [330, 380, 1], [308, 364, 1]], M, { w: 14, contraste: 1.15, sens: 84 }) +
      boulons([[240, 430], [240, 466], [240, 502], [272, 430], [272, 466], [272, 502]], 6) + coup([[272, 448], [300, 470], [330, 452]], 3.4, G.laiton[3], 1, { fin: 0.7 }) + rouage(352, 400, 17, { dents: 9 }) + (elite ? pose(() => epauliere(G.laiton, { lames: 2, orne: 1, s: 0.84 }), { x: 410, y: 392, r: 24 }) + pose(() => epauliere(G.laiton, { lames: 2, orne: 1, s: 0.84 }), { x: 102, y: 392, r: -24, flip: 1 }) : "") + (wounded ? accrocs([[130, 440, -50], [380, 470, 40]], "#16364a") : "")),
    calque("arme", compas(404, 392) + pose(() => tuyau([[70, 120], [22, 40]], 34, M) + tuyau([[34, 62], [24, 44]], 30, G.lin, { droit: 1 }) + poing(G.cuivre, { meca: 1, s: 1.16 }), { x: 398, y: 446, r: 6, flip: 1 })),
    calque("eclat", goutte(140, 90, 7, "#8fd0f0") + goutte(330, 330, 6, "#8fd0f0") + (elite ? eclats([[404, 330, 18], [96, 170, 14], [210, 50, 13], [462, 250, 12]]) : ""), { brut: 1 }),
  ];
}
/** Grand compas de laiton, pointes en l'air. */
const compas = (x, y) => pose(() => masse(angles([[-6, 0], [6, 0], [34, -118], [30, -132], [22, -120]]), G.laiton, { biseau: 2 }) + masse(angles([[-6, 0], [6, 0], [-22, -120], [-30, -132], [-34, -118]]), G.laiton, { biseau: 2 }) + ligne([[-19, -72], [0, -84], [19, -72]], G.laiton[1], 5) + ligne([[-19, -73], [0, -85], [19, -73]], G.laiton[3], 2.4) + masse(cercle(0, 6, 15), G.laiton) + rouage(0, 6, 10, { dents: 8, g: G.cuivre, trous: 0 }) + tuyau([[0, 18], [0, 70]], 6, G.laiton, { droit: 1 }), { x, y, r: 12 });
