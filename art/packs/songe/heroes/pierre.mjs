// Pierre, charpentier : le même homme dans ses quatre apparences (base, marteau, tempete, batisseur).
// La tête (`tete`) est commune ; chaque apparence choisit son ciel, sa tenue, son arme et la façon dont le vent
// prend ses cheveux.
import {
  CIELS, MAT, PAL, amas, barbe, cape, chevelure, ciel, constellation, cou, eclair, ellipse, etoile, fil, forme, gelule, goutte, lineaire,
  lueur, meche, nuee, orbite, pave, place, pli, poing, portrait, radial, rivets, ronde, rouet, rouleau, ruban, teinter, trace,
  vapeur, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauClaire;
const CHEVEUX = MAT.cheveuxBruns;
const BLEU = "#6FBDF5";

// ------------------------------------------------------------------------------------------- la tête

/** Masse des cheveux : peinte derrière le visage, l'oreille reste dégagée. */
const MASSE = trace([[60, -30], [68, -62], [50, -102], [4, -122], [-52, -116], [-92, -78], [-104, -28], [-94, 18], [-80, 34], [-66, 30], [-60, 0], [0, -20]]);

/** Cheveux en bataille, plaqués vers l'arrière par le vent. */
const VENT = [
  [[58, -44], [68, -62], [66, -88], [48, -110]],
  [[50, -56], [66, -92], [42, -128], [-2, -136]],
  [[34, -66], [44, -110], [0, -146], [-60, -140]],
  [[10, -70], [14, -114], [-38, -142], [-108, -110]],
  [[-14, -66], [-20, -106], [-68, -120], [-130, -74]],
  [[-36, -54], [-46, -84], [-86, -90], [-128, -34]],
  [[-52, -38], [-62, -62], [-94, -62], [-120, -2]],
  [[-60, -26], [-72, -44], [-96, -34], [-98, 26]],
];
const FRONT = [
  [[26, -98], [54, -88], [52, -64], [38, -40], 13],
  [[40, -96], [66, -84], [66, -58], [58, -22], 13],
  [[8, -98], [36, -84], [30, -62], [14, -43], 12],
  [[-10, -94], [6, -80], [2, -64], [-14, -46], 9],
];
/** L'orage les soulève, comme une flamme. */
const DRESSES = [
  [[60, -30], [80, -58], [74, -92], [100, -118]],
  [[52, -54], [74, -92], [54, -130], [76, -160]],
  [[36, -66], [50, -112], [18, -146], [36, -186]],
  [[12, -70], [16, -114], [-22, -146], [-14, -190]],
  [[-14, -66], [-22, -108], [-62, -136], [-66, -176]],
  [[-36, -54], [-50, -88], [-94, -104], [-112, -138]],
  [[-52, -38], [-66, -62], [-108, -64], [-136, -86]],
  [[-60, -26], [-74, -40], [-108, -28], [-126, -36]],
];
const FRONT_DRESSE = [
  [[34, -74], [54, -86], [62, -70], [52, -42], 10],
  [[2, -78], [22, -90], [30, -70], [18, -46], 9],
  [[-22, -70], [-6, -82], [4, -66], [-6, -48], 7],
];
/** Mèches blanches chargées d'électricité. */
const BLANCHES = [
  [[24, -70], [34, -114], [4, -146], [18, -182], 9], [[-2, -72], [-4, -114], [-44, -142], [-42, -180], 10], [[46, -60], [66, -98], [40, -132], [60, -164], 7],
  [[-26, -62], [-38, -98], [-80, -118], [-92, -154], 9], [[-46, -46], [-60, -74], [-104, -82], [-124, -108], 7], [[56, -44], [76, -74], [66, -104], [86, -130], 6], [[8, -72], [10, -112], [-24, -142], [-26, -176], 4],
];

/** La tête de Pierre : une seule pour toutes les apparences. `humeur` règle sourcils et sourire. */
function tete({ wounded = false, brille = 0, humeur = {} }) {
  const h = { leve: [-1, 3], fronce: [1.4, 0], plisse: [0.4, 0.3], regard: [4, -0.6], bouche: {}, rire: [0.35, 0.8], ...humeur };
  const v = visage({
    peau: PEAU,
    machoire: 1.05,
    touches: 1,
    morpho: { lacet: 1.5, ...h.morpho },
    yeux: { iris: brille ? "#58D6FF" : "#4FBF73", w: 19, h: 10.5, ouvert: wounded ? [0.3, 0.92] : [0.96, 1], regard: h.regard, cils: 0, brille, plisse: wounded ? [0.5, 0.2] : h.plisse, cerne: wounded ? 0.8 : 0.15 },
    sourcils: { couleur: "#5C3447", epais: 8.4, leve: wounded ? [-2, 3] : h.leve, fronce: wounded ? [3.4, 2] : h.fronce, arque: [0, 0.5], poils: 1, ride: wounded ? 1 : (h.ride ?? 0) },
    bouche: wounded ? { sourire: -0.3, coins: [-2, 1.5], levre: 0.3 } : { sourire: 0.7, coins: [0, 3.6], levre: 0.3, ...h.bouche },
    nez: { bosse: 1.2, rouge: 0.35 },
    rire: wounded ? [0, 0.5] : h.rire,
    joues: 0.75,
  });
  const patte = forme(meche([-52, -40], [-62, -26], [-62, -6], [-58, 16], 11), CHEVEUX[1], 1, 0.6);
  return volume(MASSE, CHEVEUX, { rond: 14, contre: 3 }) + v.peau + patte + barbe(teinter(CHEVEUX, "#A8643F", 0.18), { long: 8, D: v.D }) + v.traits;
}

function cheveux({ guides = VENT, front = FRONT, graine = 7, desordre = 6, touffe = 0.7, foyer = [44, -112, 175], racine } = {}) {
  const peinture = radial(foyer[0], foyer[1], 95, [CHEVEUX[3], [0.4, CHEVEUX[2]], [1, CHEVEUX[1]]]);
  return (
    chevelure(guides, CHEVEUX, { n: 5, w: [8, 22], graine, desordre, touffe, foyer, racine }) +
    amas(front.map(([a, b, c, d, w]) => meche(a, b, c, d, w)).join(""), peinture, 1, 0.4) +
    forme(front.map(([a, b, c, d]) => meche([a[0] + 3, a[1]], [b[0] + 2, b[1]], [c[0] + 2, c[1]], [d[0] + 1, d[1]], 2.6)).join(""), CHEVEUX[4], 0.85, 0.4)
  );
}

// ------------------------------------------------------------------------------------------- accessoires

/** Avant-bras nu, manche de lin roulée, et la main sur un manche. */
function bras(manche = MAT.lin, main = PEAU) {
  return (
    volume(ruban([[486, 580], [430, 516], [374, 458]], [70, 58, 38]), PEAU, { rond: 12 }) +
    volume(trace([[412, 540], [462, 482], [540, 520], [520, 600], [430, 600]]), manche, { rond: 12, dedans: pli([[450, 560], [470, 530], [510, 510]], 12, manche) }) +
    volume(gelule(410, 536, 456, 486, 26), manche, { rond: 7 }) +
    place(352, 440, poing(0, 0, main, { cote: -1, ech: 1.15 }), 11)
  );
}

/** Le marteau hérité : acier, frettes de laiton, une goutte bleue au cœur. Manche vertical, poing en (0,0). */
function marteau() {
  const bloc = trace([[-50, -27], [-42, -33], [44, -31], [50, -25], [50, 25], [44, 31], [-42, 33], [-50, 27]]);
  const joue = (x, s) => volume(trace([[x, -34, 1], [x + 15 * s, -37, 1], [x + 15 * s, 37, 1], [x, 34, 1]]), MAT.laiton, { rond: 5 });
  return [
    volume(pave(-8, -270, 16, 370, 5), MAT.bois, { rond: 4.5, dedans: fil("M-3 -270V80M3 -260V60", MAT.bois[0], 1.3, 0.35) }),
    volume(ruban([[0, -70], [0, -34]], [19, 19]), MAT.cuir, { rond: 4.5, dedans: fil("M-10 -62L10 -68M-10 -52L10 -58M-10 -42L10 -48", MAT.cuir[0], 1.8, 0.6) }),
    place(
      0,
      -292,
      volume(bloc, MAT.acier, { rond: 13, contre: 4, dedans: forme(pave(-50, -12, 100, 8, 2), "#FFFFFF", 0.35, 3) }) +
        joue(-52, -1) + joue(48, 1) +
        volume(ellipse(0, 0, 24, 25), MAT.laiton, { rond: 6 }) + rivets([[-17, -17], [17, -17], [-17, 17], [17, 17]], 2.4) +
        lueur(0, 2, 22, "#7FD4FF", 0.9) + goutte(0, 4, 9.5, { couleur: "#5FAEEA" }),
    ),
  ].join("");
}

/** Le marteau à piston : deux masses de laiton sur des tiges d'acier, un manomètre qui rougeoie. */
function marteauPiston() {
  const masse = (s) => volume(trace([[38 * s, -40, 1], [70 * s, -48], [76 * s, -42], [76 * s, 42], [70 * s, 48], [38 * s, 40, 1]]), MAT.laiton, { rond: 10, contre: 4, dedans: fil(`M${50 * s} -50V50`, MAT.laiton[1], 3, 0.6) });
  return [
    volume(pave(-11, -270, 22, 370, 6), MAT.acier, { rond: 6 }),
    volume(ruban([[0, -92], [0, -40]], [28, 28]), MAT.cuir, { rond: 5, dedans: fil("M-15 -82L15 -90M-15 -68L15 -76M-15 -54L15 -62", MAT.cuir[0], 2.4, 0.6) }),
    place(
      0,
      -286,
      volume(pave(-48, -26, 96, 11, 5), MAT.acier, { rond: 3 }) + volume(pave(-48, 15, 96, 11, 5), MAT.acier, { rond: 3 }) +
        masse(-1) + masse(1) +
        volume(pave(-30, -50, 60, 100, 13), MAT.cuivre, { rond: 11, contre: 4 }) + rivets([[-22, -41], [22, -41], [-22, 41], [22, 41]], 3.2) +
        volume(ruban([[-14, -48], [-16, -66], [2, -74], [22, -66], [20, -48]], [8, 8, 8]), MAT.laiton, { rond: 3 }) +
        volume(ellipse(0, 0, 25), MAT.laiton, { rond: 6 }) + forme(ellipse(0, 0, 18.5), ronde(0.5, 0.6, 0.6, ["#FFFFFF", [0.35, "#FFE88A"], [1, "#FF7A4F"]])) +
        fil("M0 3L9 -9", PAL.ombre, 3) + lueur(0, 0, 46, "#FFC04F", 0.55),
    ),
  ].join("");
}

/** Le paratonnerre : une tige de cuivre, sa spirale, la boule où la foudre se pose. */
function paratonnerre() {
  const spires = Array.from({ length: 3 }, (_, i) => `M-14 ${-246 + i * 12}Q0 ${-236 + i * 12} 14 ${-250 + i * 12}`).join("");
  return [
    volume(pave(-7, -262, 14, 360, 5), MAT.cuivre, { rond: 4 }),
    volume(ruban([[0, -70], [0, -34]], [19, 19]), MAT.cuir, { rond: 4.5, dedans: fil("M-10 -62L10 -68M-10 -52L10 -58M-10 -42L10 -48", MAT.cuir[0], 1.8, 0.6) }),
    volume(trace([[-56, -190], [-52, -214], [-30, -210], [30, -210], [52, -214], [56, -190], [52, -162], [30, -168], [-30, -168], [-52, -162]]), MAT.cuivre, { rond: 11, contre: 4 }) + rivets([[-42, -200], [42, -200], [-42, -176], [42, -176]], 3) +
      volume(ellipse(0, -189, 21), MAT.laiton, { rond: 5 }) + lueur(0, -187, 22, "#8FF0FF", 0.9) + goutte(0, -185, 8.5, { couleur: "#5FD0FF" }),
    fil(spires, MAT.cuivre[1], 6) + fil(spires, MAT.cuivre[3], 3),
    volume(trace([[-5, -272, 1], [0, -326, 1], [5, -272, 1]]), MAT.laiton, { rond: 2 }),
    lueur(0, -274, 50, "#8FF0FF", 1) + volume(ellipse(0, -274, 14), MAT.laiton, { rond: 5 }),
  ].join("");
}

/** Grand compas d'appareilleur, tenu par une branche : charnière en haut, secteur gradué. Poing en (0,0). */
function compas() {
  const jambe = (x1, y1, x2, y2) => ruban([[x1, y1], [(x1 + x2) / 2, (y1 + y2) / 2], [x2, y2]], [17, 15, 11]);
  return (
    volume(jambe(32, -218, 96, 14), MAT.laiton, { rond: 5, contre: 2.6 }) +
    fil("M4 -92Q34 -66 72 -86", MAT.laiton[1], 10) + fil("M4 -93Q34 -67 72 -87", MAT.laiton[3], 6) + fil("M12 -89l4 -6M24 -83l3 -7M38 -81v-7M50 -82l-2 -7M62 -86l-3 -6", MAT.cuir[0], 1.6, 0.8) +
    volume(jambe(24, -218, -6, 110), MAT.laiton, { rond: 5, contre: 2.6 }) +
    volume(pave(20, -268, 16, 34, 6), MAT.laiton, { rond: 4 }) + rivets([[28, -272]], 9) +
    volume(ellipse(28, -222, 24), MAT.laiton, { rond: 7, contre: 3 }) + rouet(28, -222, 17, 10, { mat: MAT.cuivre, coeur: MAT.cuir[0] }) + goutte(28, -220, 6, { couleur: BLEU })
  );
}

// ------------------------------------------------------------------------------------------- les tenues

const TORSE = trace([[214, 326], [170, 350], [112, 378], [84, 440], [80, 540], [450, 540], [436, 430], [404, 380], [344, 350], [302, 326]]);
const torse = (mat, dedans = "") =>
  volume(TORSE, mat, {
    rond: 22,
    dedans: pli([[300, 345], [326, 410], [322, 500]], 15, mat) + pli([[384, 380], [396, 430], [380, 500]], 18, mat) + forme(trace([[214, 326], [302, 326], [330, 352], [262, 392], [196, 352]]), mat[0], 0.45, 8) + dedans,
  });
const encolure = (mat) => volume(trace([[206, 336, 1], [262, 384, 1], [318, 334, 1], [332, 348], [266, 410, 1], [196, 350]]), mat, { rond: 6 });
const gorge = () => place(256, 213, cou(PEAU, { large: 42, bas: 160 }), 2);
const fermoir = (x = 238, y = 346, r = 18) => rouet(x, y, r, 10, { coeur: MAT.cuir[0] }) + goutte(x, y + r * 0.1, r * 0.33, { couleur: BLEU });
const tablier = () => volume(trace([[214, 428, 1], [262, 436], [332, 422, 1], [356, 540, 1], [196, 540, 1]]), MAT.cuir, { rond: 12, dedans: fil("M222 440Q264 447 326 434L344 520", MAT.cuir[3], 1.6, 0.8) });
const bretelle = () => volume(ruban([[334, 352], [334, 390], [326, 436]], [18, 18, 18]), MAT.cuir, { rond: 5 });
const sangle = () => volume(ruban([[196, 360], [250, 412], [334, 520]], [22, 22, 22]), MAT.cuirClair, { rond: 5 });
const filAPlomb = (x, y) =>
  fil(`M${x + 2} ${y}L${x} ${y + 54}`, MAT.lin[3], 1.6) +
  volume(trace([[x - 10, y + 54, 1], [x + 10, y + 54, 1], [x + 11, y + 68], [x, y + 90, 1], [x - 11, y + 68]]), MAT.laiton, { rond: 4, contre: 1.6 }) +
  volume(gelule(x - 8, y + 53, x + 8, y + 53, 7), MAT.laiton, { rond: 2 });
const pluie = (liste) => liste.map(([x, y, r, angle]) => goutte(x, y, r, { angle, couleur: BLEU })).join("");
const galon = (points, o = 1) => forme(ruban(points, [5, 5, 5]), droiteOr, o) + forme(ruban(points.map(([x, y]) => [x + 1, y - 1]), [1.4, 1.4]), PAL.creme, 0.9 * o);
const droiteOr = lineaire(330, 330, 90, 520, [MAT.laiton[3], [0.5, MAT.laiton[2]], [1, MAT.laiton[1]]]);

const APPARENCES = {
  base({ elite }) {
    const C = elite ? teinter(MAT.bleuPluie, "#3E78F0", 0.3) : MAT.bleuPluie;
    return {
      ciel: CIELS.pluie,
      decor: orbite(256, 262, 238, 84, -16, [[196, 13, 10], [318, -8], [150, -5], [20, 17, 12]]) + constellation([[62, 158], [66, 112, 0.9], [108, 74, 1.3], [146, 104], [140, 150, 0.8]], [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]]),
      cape: cape(trace([[300, 340], [230, 318], [168, 322], [104, 292], [44, 306], [-30, 270], [-50, 420], [-20, 540], [440, 540], [436, 430], [384, 362]]), C, {
        plis: [[[[170, 335], [100, 370], [40, 440], [0, 520]], 26], [[[200, 345], [130, 410], [90, 520]], 24], [[[110, 305], [50, 340], [-10, 390]], 18]],
        fuite: [130, 400, 10, 370],
        grains: [80, 4, (h) => [130 * h() - 6, 280 + 230 * h(), 1.2], "#E4F0FF", 1],
      }),
      corps: torse(MAT.lin) + gorge() + encolure(MAT.lin),
      tenue:
        bretelle() + tablier() + sangle() + filAPlomb(244, 408) +
        cape(trace([[238, 324], [196, 330], [140, 352], [92, 386], [62, 450], [52, 540], [212, 540], [206, 470], [222, 400], [250, 352]]), C, {
          plis: [[[[210, 346], [150, 410], [116, 530]], 22], [[[232, 354], [190, 430], [176, 540]], 20], [[[160, 354], [104, 410], [80, 520]], 14]],
        }) +
        (elite ? galon([[250, 352], [222, 400], [206, 470], [212, 540]]) : "") + fermoir(),
      arme: place(352, 436, marteau(), 11) + bras(),
      eclat: pluie([[112, 236, 9, 14], [84, 196, 5, 10], [152, 268, 5, 18], [398, 262, 6, 12], [446, 320, 8, 8], [176, 92, 5, 16]]),
    };
  },

  marteau({ elite }) {
    const C = MAT.bleuPluie;
    // Épaulière : un grand dôme bordé de cuivre, et deux lames qui descendent sur le bras.
    const lame = (y, x0, x1, h) => {
      const bas = [[x0, y + h * 0.8], [(x0 * 2 + x1) / 3, y + h * 1.16], [(x0 + x1 * 2) / 3, y + h * 1.04], [x1, y + h * 0.5]];
      return volume(trace([[x0 + 4, y - h * 0.2, 1], [x1 - 2, y - h * 0.5, 1], [x1, y + h * 0.5, 1], ...bas.slice(1, 3).reverse(), [x0, y + h * 0.8, 1]]), MAT.laiton, { rond: 9, contre: 0 }) + forme(ruban(bas, [2.6, 3.4, 3.4, 2.6]), MAT.laiton[3], 0.95, 0.5) + forme(ruban(bas.map(([x, v]) => [x, v + 6]), [6, 9, 9, 6]), MAT.laiton[0], 0.45, 3);
    };
    const dome = trace([[46, 436], [58, 392], [92, 358], [138, 342], [182, 348], [204, 372], [206, 402], [160, 424], [104, 440], [62, 456]]);
    const lisere = [[48, 446], [64, 452], [104, 438], [160, 422], [206, 398]];
    const epauliere =
      lame(452, 54, 192, 42) + volume(dome, MAT.laiton, { rond: 19, contre: 5 }) +
      volume(ruban(lisere, [11, 13, 13, 11]), MAT.cuivre, { rond: 4, contre: 2.4 }) + rivets([[66, 451], [192, 406]], 3.8) + rouet(130, 388, 27, 12, { mat: MAT.cuivre }) + forme(ruban([[84, 384], [112, 360], [152, 352]], [0, 9, 0]), "#FFFFFF", 0.75, 2);
    return {
      ciel: CIELS.forge,
      decor: orbite(256, 270, 240, 92, 14, [[190, 16, 11], [230, -7], [330, -6]], { couleur: "#FFE29A" }),
      cape: cape(trace([[310, 336], [226, 316], [150, 320], [88, 296], [30, 318], [6, 380], [30, 430], [420, 430], [410, 362]]), C, { plis: [[[[160, 330], [90, 350], [30, 400]], 20]], fuite: [110, 360, 14, 360], grains: [6, 4, (h) => [110 * h(), 290 + 160 * h(), 1.2], "#FFF0C8", 1] }),
      corps: volume(trace([[214, 326], [160, 344], [92, 372], [60, 440], [56, 540], [470, 540], [452, 430], [416, 374], [350, 346], [302, 326]]), MAT.lin, { rond: 24, dedans: pli([[384, 372], [402, 430], [388, 500]], 18, MAT.lin) }) + gorge() + encolure(MAT.lin),
      tenue:
        bretelle() + volume(ruban([[196, 352], [200, 392], [212, 436]], [18, 18, 18]), MAT.cuir, { rond: 5 }) +
        volume(trace([[190, 414, 1], [262, 424], [342, 410, 1], [366, 540, 1], [176, 540, 1]]), MAT.cuir, { rond: 13, dedans: fil("M200 428Q264 438 334 424L352 520M200 428L188 520", MAT.cuir[3], 1.8, 0.8) }) +
        volume(ellipse(266, 478, 34), MAT.laiton, { rond: 8 }) + rouet(266, 478, 25, 12, { mat: MAT.cuivre, coeur: MAT.cuir[0] }) + goutte(266, 481, 9, { couleur: BLEU }) +
        epauliere +
        (elite ? [[74, 372, -20], [112, 350, -8]].map(([x, y, t]) => place(x, y, volume(trace([[-11, 0, 1], [-10, -48], [-15, -62, 1], [15, -62, 1], [10, -48], [11, 0, 1]]), MAT.cuivre, { rond: 5, contre: 3 }) + volume(gelule(-9, -40, 9, -40, 8), MAT.laiton, { rond: 2 }), t)).join("") + vapeur(48, 296, 60, { graine: 8, o: 0.8 }) : ""),
      humeur: { leve: [-3, -1.5], fronce: [3, 2.4], ride: 0.8, plisse: [0.35, 0.45], regard: [5, 0], bouche: { sourire: 0.2, coins: [0.5, 4] }, rire: [0, 0.9] },
      arme:
        place(358, 440, marteauPiston(), 9) +
        volume(ruban([[500, 590], [440, 520], [382, 462]], [96, 84, 54]), MAT.laiton, { rond: 15, contre: 4 }) +
        volume(gelule(396, 520, 444, 464, 24), MAT.cuivre, { rond: 6 }) + rivets([[408, 506], [434, 477]], 3.6) +
        place(358, 444, poing(0, 0, MAT.laiton, { cote: -1, ech: 1.36 }), 9) + rivets([[392, 420], [396, 440], [394, 460]], 3),
      eclat: vapeur(400, 92, 52, { graine: 3, o: 0.8 }) + pluie([[92, 216, 8, 14], [66, 262, 5, 10], [150, 262, 5, 18], [468, 300, 6, 8]]) + etoile(438, 98, 15, "#FFFFFF"),
    };
  },

  tempete({ elite }) {
    const N = ["#3A2FA6", "#5A50CC", "#8E88F0", "#CDD2FF", "#F4FCFF"];
    return {
      ciel: CIELS.orage,
      decor: orbite(256, 262, 238, 90, -14, [[200, 14, 10], [338, -8], [150, -5]], { couleur: "#CFF3FF" }) + eclair(96, 20, 60, 200, { w: 6, graine: 4, branches: 3, o: 0.9 }) + eclair(176, 0, 150, 84, { w: 3.5, graine: 9, branches: 1, o: 0.7 }),
      cape: nuee([[152, 346, 42], [104, 350, 46], [66, 388, 42], [360, 352, 40], [410, 372, 44], [446, 412, 40], [74, 436, 52], [438, 456, 50]], N, { s: 1.6 }) + eclair(50, 384, 110, 470, { w: 4, graine: 6, branches: 2 }),
      corps: torse(teinter(MAT.nuitBleue, "#5A4AD0", 0.3)) + gorge() + encolure(teinter(MAT.lin, "#BFD8FF", 0.4)),
      tenue:
        volume(ruban([[196, 360], [250, 412], [334, 520]], [22, 22, 22]), MAT.cuir, { rond: 5 }) + filAPlomb(250, 418) +
        nuee([[232, 350, 19], [204, 366, 28], [160, 386, 38], [112, 416, 46], [76, 470, 46], [206, 410, 30], [176, 440, 42], [130, 480, 52], [196, 490, 36]], N) + nuee([[318, 352, 17], [346, 366, 26], [384, 384, 32], [424, 414, 36], [456, 452, 36]], N) + eclair(120, 400, 190, 500, { w: 4.5, graine: 11, branches: 2 }) + fermoir(244, 372, 18),
      brille: 1,
      cheveux: { guides: DRESSES, front: FRONT_DRESSE, foyer: [36, -150, 200], desordre: 7, touffe: 0.5, racine: 0.15 },
      meches: amas(BLANCHES.map((m) => meche(...m)).join(""), lineaire(0, -56, 0, -180, [[0, "#9FCBFF", 0], [0.3, "#BFE2FF", 0.9], [1, "#FFFFFF", 1]]), 1, 0.4),
      humeur: { leve: [2, -1], fronce: [2.6, 3], ride: 0.7, plisse: [0, 0.15], bouche: { sourire: 0.1, ouverte: 0.42, dents: 1, coins: [0, 1.5] }, rire: [0.3, 0.3] },
      arme: place(352, 436, paratonnerre(), 11) + bras(teinter(MAT.nuitBleue, "#5A4AD0", 0.3)) + eclair(404, 172, 470, 60, { w: 6, graine: 21, branches: 2 }) + eclair(330, 470, 404, 392, { w: 4, graine: 5, branches: 2 }) + eclair(372, 406, 318, 428, { w: 3, graine: 15, branches: 1 }),
      eclat: lueur(356, 440, 90, "#7FE0FF", 0.45) + pluie([[112, 250, 7, 14], [430, 250, 6, 8], [150, 292, 5, 18]]) + (elite ? "" : ""),
    };
  },

  batisseur({ elite }) {
    const R = teinter(MAT.nuitBleue, "#2468C4", 0.42);
    const revers = elite ? MAT.laiton : MAT.cuirClair;
    const pan = (points, dedans) => volume(trace(points), R, { rond: 20, contre: 5, dedans });
    return {
      ciel: CIELS.aube,
      decor:
        orbite(256, 262, 238, 84, -16, [[24, 15, 12]], { couleur: "#FFE08A" }) + constellation([[362, 44, 0.9], [408, 24, 1.1], [446, 78, 0.9]], [[0, 1], [1, 2]], "#FFFFFF", 0.9),
      cape:
        // la bannière à la goutte flotte derrière l'épaule, les plans roulés dépassent
        volume(pave(114, 84, 9, 400, 4), MAT.bois, { rond: 3 }) + volume(ellipse(118, 80, 10), MAT.laiton, { rond: 4 }) +
        volume(trace([[114, 98, 1], [82, 108], [52, 98], [18, 108, 1], [36, 146], [20, 192, 1], [54, 180], [84, 190], [114, 182, 1]]), MAT.bleuPluie, { rond: 11, contre: 4, dedans: pli([[92, 98], [96, 140], [88, 190]], 13, MAT.bleuPluie) }) +
        goutte(73, 148, 17, { couleur: "#F2FAFF" }) + rouleau(120, 420, 48, 252, 32) + rouleau(150, 410, 98, 232, 32),
      corps: volume(TORSE, MAT.lin, { rond: 20 }) + gorge(),
      tenue:
        // gilet, chaîne de montre et foulard
        volume(trace([[222, 372, 1], [262, 404], [304, 370, 1], [316, 540, 1], [210, 540, 1]]), MAT.cuirClair, { rond: 14, dedans: fil("M263 410V520", MAT.cuir[1], 2, 0.6) }) +
        fil("M256 470Q284 504 312 474", MAT.laiton[1], 4.4) + fil("M256 469Q284 503 312 473", MAT.laiton[4], 1.6) +
        volume(trace([[208, 324, 1], [262, 356], [316, 322, 1], [324, 346], [300, 374], [290, 412], [262, 432], [236, 412], [226, 376], [200, 348]]), MAT.lin, { rond: 9, dedans: pli([[262, 372], [260, 396], [262, 426]], 11, MAT.lin) }) +
        volume(ellipse(262, 366, 14), MAT.laiton, { rond: 4 }) + goutte(262, 368, 6, { couleur: BLEU }) +
        // redingote : deux pans, de grands revers, un col droit
        pan([[206, 330], [150, 350], [92, 378], [60, 448], [50, 540], [226, 540, 1], [222, 470], [214, 400]], pli([[116, 392], [112, 450], [96, 530]], 20, R)) +
        pan([[316, 328], [368, 348], [420, 380], [448, 450], [460, 540], [300, 540, 1], [306, 470], [312, 400]], pli([[392, 392], [396, 450], [404, 530]], 20, R)) +
        volume(trace([[204, 318, 1], [168, 346], [152, 402, 1], [180, 410, 1], [170, 430, 1], [226, 520, 1], [224, 420]]), revers, { rond: 8, contre: 3 }) +
        volume(trace([[320, 316, 1], [354, 344], [372, 398, 1], [344, 408, 1], [354, 428, 1], [300, 520, 1], [304, 420]]), revers, { rond: 8, contre: 3 }) +
        galon([[80, 392], [120, 368], [164, 350]]) + galon([[434, 390], [398, 366], [358, 348]]),
      cheveux: { desordre: 3, graine: 9 },
      lunettes: 1,
      humeur: { leve: [2, 4.5], fronce: [0, 0], plisse: [0.5, 0.45], regard: [2, -0.4], bouche: { sourire: 1.1, ouverte: 0.38, dents: 1, coins: [1, 3.4], large: 1.06 }, rire: [0.9, 1] },
      arme: place(360, 446, compas(), 9) + volume(ruban([[496, 590], [440, 524], [388, 474]], [88, 76, 48]), R, { rond: 13, contre: 4 }) + place(360, 452, poing(0, 0, PEAU, { cote: -1, ech: 1.15 }), 9),
      eclat: pluie([[60, 236, 6, 12], [222, 60, 5, 14], [478, 270, 7, 8]]),
    };
  },
};

/** Lunettes d'atelier relevées sur les cheveux. */
function lunettes() {
  const verre = (x, y, rx, ry) =>
    volume(ellipse(x, y, rx, ry), MAT.laiton, { rond: 5, contre: 2.4 }) + forme(ellipse(x, y, rx * 0.72, ry * 0.72), droite2) + forme(ruban([[x - rx * 0.4, y + ry * 0.1], [x - rx * 0.1, y - ry * 0.45], [x + rx * 0.35, y - ry * 0.5]], [0, 5, 0]), "#FFFFFF", 0.9, 0.5);
  return volume(ruban([[-100, -30], [-78, -50], [-40, -76], [10, -88], [50, -82], [66, -62]], [5, 11, 14, 14, 11]), MAT.cuir, { rond: 4 }) + verre(-18, -82, 26, 22) + verre(35, -84, 21, 21) + volume(gelule(5, -86, 16, -86, 8), MAT.laiton, { rond: 2 });
}
const droite2 = ronde(0.7, 0.25, 0.9, ["#EFFFFF", [0.45, "#7FD0F0"], [1, "#4A5FC8"]]);

/** Le portrait : la tête commune, l'apparence choisie ; les états sont appliqués par `portrait`. */
export function pierre({ skin = "base", wounded = false, elite = false } = {}) {
  const a = (APPARENCES[skin] ?? APPARENCES.base)({ wounded, elite });
  return portrait(
    { ...a, tete: tete({ wounded, brille: a.brille, humeur: a.humeur }), cheveux: cheveux(a.cheveux) + (a.meches ?? "") + (a.lunettes ? lunettes() : "") },
    { wounded, elite },
  );
}
