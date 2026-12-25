// Adversaires : gnolls, golem, troll, soudards, loups, brume.
import { G, angles, aplat, boulons, cercle, chaudiere, coup, cylindre, flou, fuseau, groupe, lentille, ligne, lueur, manometre, masse, meches, panache, piston, plis, pose, rouage, tuyau, vapeur, vers } from "./style.mjs";
import { automail, poing } from "./machines.mjs";
import { epauliere } from "./tenues.mjs";
import { cicatrice, cou, visage } from "./visage.mjs";
import { HYENE, LOUP, adversaire, croc, hyene, loup, membre, oeil, ombre, pied, poingBrute } from "./betes.mjs";
import { barbeRase, plume } from "./heros1.mjs";


const roue = (x, y, r, g = G.fonte, t = 0) => rouage(x, y, r, { dents: 18, trous: 0, moyeu: 0, prof: 0.08, g }) + `<circle cx="${x}" cy="${y}" r="${r * 0.74}" fill="${G.cuir[0]}"/>` + Array.from({ length: 6 }, (_, i) => pose(() => cylindre(-r * 0.05, -r * 0.8, r * 0.1, r * 0.7, G.laiton), { x, y, r: i * 60 + t })).join("") + masse(cercle(x, y, r * 0.24), G.cuivre, { contraste: 1.3 }) + `<circle cx="${x}" cy="${y}" r="${r * 0.08}" fill="${G.cuivre[0]}"/>`;

/** Trois pillards sur une chaudière à roues. */
export const gnolls = adversaire(() => {
  const gilet = ["#5b2440", "#8f3b4a", "#cf6350", "#f29a6c", "#ffdcae"];
  return ombre(330, 604, 270, 22) + panache(552, 238, 5, 20, { dx: 6, dy: -30, graine: 3 }) +
    // Le guetteur, debout derrière, longue-vue au vent.
    membre([[430, 330], [440, 250], [428, 200]], [44, 40, 28], HYENE, { w: 10 }) + masse([[390, 240], [430, 224], [474, 240], [486, 330], [380, 330]], G.sarcelle, { w: 10 }) + pose(() => hyene({ casque: 1, gueule: 0 }), { x: 424, y: 158, s: 0.86 }) + membre([[400, 250], [350, 230], [318, 178]], [17, 14, 11], HYENE, { w: 6 }) + pose(() => cylindre(-70, -11, 60, 22, G.cuivre, 1) + cylindre(-78, -14, 12, 28, G.laiton, 1) + cylindre(-12, -8, 44, 16, G.laiton, 1), { x: 330, y: 148, r: 6 }) + poingBrute(318, 164, 0.44, HYENE) +
    // La machine.
    chaudiere(396, 300, 190, 210, { cheminees: [[0.82, 60, 0.16]], cadran: 0.5, g: G.cuivre }) + cylindre(170, 452, 400, 40, G.fonte, 1) + boulons([[200, 472], [280, 472], [360, 472], [440, 472], [530, 472]], 6) + tuyau([[396, 380], [330, 370], [310, 430], [250, 440]], 13, G.cuivre, { brides: [0.2, 0.9] }) + piston([360, 500], [230, 520], 13) +
    masse([[60, 520], [130, 440], [196, 440], [196, 520]], G.acier, { plat: 0.6, contraste: 1.3, biseau: 3 }) + [70, 100, 130, 160].map((x) => croc(x, 516, 34, 24, 0, G.acier)).join("") +
    // Le conducteur, gueule grande ouverte.
    masse([[230, 330], [290, 310], [350, 340], [372, 460], [214, 460]], gilet, { w: 12 }) + coup([[290, 320], [286, 390], [300, 456]], 8, gilet[0], 0.6) + boulons([[272, 372], [274, 406], [278, 440]], 5) + pose(() => hyene({ lunette: 1, gueule: 1, machoire: 1 }), { x: 272, y: 262, s: 1.24 }) + membre([[324, 360], [300, 430], [214, 418]], [24, 19, 14], HYENE, { w: 8 }) + tuyau([[190, 460], [196, 400], [176, 372]], 7, G.acier) + masse(cercle(176, 366, 12), G.cuivre) + poingBrute(202, 412, 0.62, HYENE) +
    // Le dernier, accroché à l'arrière, massue à rouage.
    membre([[590, 340], [600, 420], [580, 470]], [36, 40, 30], HYENE, { w: 9 }) + pose(() => hyene({ gueule: 0.5, iris: "#7fd0c0", g: vers(HYENE, "#8a7a86", 0.25) }), { x: 566, y: 316, s: 0.8 }) + pose(() => tuyau([[0, 90], [0, -60]], 7, G.bois, { droit: 1 }) + rouage(0, -78, 34, { dents: 9, g: G.acier }), { x: 516, y: 400, r: -16 }) + membre([[580, 370], [560, 420], [522, 406]], [18, 14, 11], HYENE, { w: 6 }) + poingBrute(514, 402, 0.46, HYENE) +
    roue(240, 540, 62, G.fonte, 10) + roue(470, 534, 70, G.fonte, 24) + panache(90, 560, 3, 16, { dx: -16, dy: -6 });
}, { s: 0.93, x: 4 });

/** Le golem : une dune debout sur une armature de cuivre, sablier au cœur, un bras de pelleteuse. */
const SABLE = ["#8a5a44", "#bd8650", "#e8bd72", "#fadc9c", "#fff6d2"];
export const golem = adversaire(() => {
  const couches = (l) => l.map(([p, w, v]) => coup(p, w, v ? SABLE[4] : SABLE[1], 0.6)).join("");
  return ombre(340, 604, 260, 24) + masse([[80, 600], [140, 560], [260, 540], [420, 540], [540, 560], [620, 602], [340, 616]], SABLE, { w: 16, sens: 4 }) +
    // Le bras-pelle, au fond.
    tuyau([[430, 250], [540, 190], [570, 300]], 22, G.cuivre, { brides: [0.12, 0.5, 0.9] }) + piston([450, 290], [560, 270], 13) + masse(cercle(545, 196, 28), G.laiton, { contraste: 1.3 }) + rouage(545, 196, 20, { dents: 9, g: G.acier }) + pose(() => masse([[-54, -30], [54, -34], [60, 30], [20, 62], [-40, 56], [-62, 10]], G.acier, { contraste: 1.3, biseau: 4 }) + [-46, -20, 6, 32].map((x) => croc(x, 50, 34, 20, 0, G.acier)).join("") + masse([[-50, -28], [-10, -50], [50, -32], [30, -20], [-20, -18]], SABLE, { w: 7 }), { x: 572, y: 344, r: 8 }) +
    // Corps en strates.
    masse([[220, 260], [300, 190], [400, 200], [464, 260], [470, 380], [440, 500], [470, 590], [200, 596], [226, 500], [190, 380]], SABLE, { w: 17, contraste: 1.15, sens: (x, y) => 6 + (y - 380) * 0.03 }) + couches([[[[206, 350], [320, 372], [466, 340]], 9], [[[214, 440], [330, 462], [450, 430]], 10], [[[226, 520], [330, 540], [450, 512]], 10], [[[212, 330], [320, 350], [462, 320]], 6, 1], [[[222, 420], [330, 440], [446, 412]], 6, 1]]) +
    // Le sablier dans sa cage.
    masse(cercle(330, 392, 78, 88), G.laiton, { plat: 0.7, contraste: 1.3, biseau: 5 }) + `<ellipse cx="330" cy="392" rx="60" ry="70" fill="#174a5a"/>` + lueur(330, 400, 66, "#ffd76a", 0.7) + aplat([[290, 336, 1], [370, 336, 1], [362, 372], [334, 392], [362, 414], [370, 450, 1], [290, 450, 1], [298, 414], [326, 392], [298, 372]], "#c8f0ea", 0.75) + aplat([[300, 364], [360, 364], [332, 390]], "#ffd06a") + aplat([[294, 448, 1], [366, 448, 1], [350, 428], [330, 416], [308, 430]], "#ffd06a") + ligne([[330, 388], [330, 424]], "#ffe6a0", 4) + cylindre(284, 324, 92, 13, G.cuivre, 1) + cylindre(284, 448, 92, 13, G.cuivre, 1) + boulons(Array.from({ length: 8 }, (_, i) => [330 + Math.cos(i * 0.785 + 0.4) * 69, 392 + Math.sin(i * 0.785 + 0.4) * 79]), 5, G.cuivre) +
    tuyau([[404, 420], [450, 440], [452, 330], [430, 262]], 11, G.cuivre, { brides: [0.3, 0.7] }) +
    // Tête : bloc de grès, yeux-lanternes.
    masse([[216, 146], [250, 108], [320, 98], [372, 120], [388, 178], [366, 232], [300, 246], [232, 230], [208, 190]], SABLE, { w: 12, contraste: 1.15 }) + masse([[204, 146], [264, 128], [330, 130], [370, 146], [364, 166], [310, 156], [258, 158], [206, 172]], SABLE, { w: 8, val: 0.05 }) + lueur(244, 178, 40, "#7ff0ea", 0.8) + lueur(308, 176, 40, "#7ff0ea", 0.8) + lentille(244, 178, 21, { verre: ["#1f8a9a", "#74e6e2", "#f0fffa"] }) + lentille(308, 176, 23, { verre: ["#1f8a9a", "#74e6e2", "#f0fffa"] }) +
    aplat([[222, 210, 1], [260, 214], [330, 208, 1], [326, 226], [264, 232], [228, 224]], "#6a3f34") + [232, 252, 274, 296, 314].map((x) => aplat(angles([[x, 211], [x + 13, 211], [x + 12, 222], [x + 2, 222]]), SABLE[3])).join("") + meches([[[240, 232], [236, 256], [244, 276]], [[276, 236], [272, 262], [280, 284]], [[330, 230], [334, 252], [330, 270]]], SABLE, { n: 3, w: 9 }) + masse([[330, 100], [340, 70], [366, 70], [372, 116]], G.cuivre) + panache(354, 58, 4, 13, { dx: 12, dy: -14 }) +
    // Grand bras de sable, poing au sol.
    membre([[234, 280], [128, 330], [96, 460]], [56, 56, 48], SABLE, { w: 14, contraste: 1.15 }) + cylindre(44, 410, 108, 24, G.cuivre, 0, { bombe: 7 }) + boulons([[62, 424], [98, 428], [134, 424]], 5) + poingBrute(98, 520, 1.62, SABLE, -6) + coup([[180, 300], [130, 340], [110, 400]], 9, SABLE[4], 0.6) + meches([[[60, 560], [54, 580], [62, 600]], [[130, 566], [136, 584], [128, 602]]], SABLE, { n: 3, w: 8 });
});

/** Le troll : montagne assoupie, un temple sur la tête, un bras de forge. */
const TROLL = ["#2c4a5c", "#487a7c", "#79ab96", "#b8d4a8", "#f4f6d4"];
export const troll = adversaire(() => {
  const colonne = (x, y, h) => cylindre(x - 9, y, 18, h, G.pierre) + cylindre(x - 13, y - 6, 26, 9, G.pierre) + cylindre(x - 13, y + h - 4, 26, 9, G.pierre);
  return ombre(340, 606, 270, 24) +
    // Chaudière et cheminées dans le dos.
    chaudiere(400, 210, 190, 260, { cheminees: [[0.45, 60, 0.16], [0.78, 110, 0.18]], g: G.fonte }) + panache(484, 134, 5, 20, { dx: 12, dy: -26, graine: 5 }) + panache(552, 84, 4, 22, { dx: 12, dy: -20, graine: 8 }) +
    membre([[450, 500], [500, 540], [486, 590]], [70, 60, 46], TROLL, { w: 14, val: -0.1 }) + pied(486, 592, 1.5, TROLL) +
    masse([[180, 340], [230, 240], [350, 200], [470, 240], [540, 350], [550, 470], [490, 560], [350, 588], [220, 566], [160, 470]], TROLL, { w: 19, contraste: 1.15 }) + masse([[210, 400], [300, 370], [380, 400], [410, 480], [360, 556], [270, 562], [206, 500]], vers(TROLL, "#f6eac0", 0.42), { w: 15 }) +
    // La porte du foyer, au ventre.
    masse(cercle(308, 476, 54), G.fonte, { plat: 0.7, contraste: 1.3, biseau: 4 }) + lueur(308, 478, 74, "#ff9a3a", 0.8) + `<circle cx="308" cy="476" r="36" fill="#d8522c"/><circle cx="308" cy="482" r="26" fill="#ff9a3a"/><circle cx="306" cy="488" r="15" fill="#ffe08a"/>` + [-20, -4, 12, 28].map((d) => tuyau([[304 + d, 444], [304 + d, 508]], 3.6, G.fonte, { droit: 1 })).join("") + boulons(Array.from({ length: 8 }, (_, i) => [308 + Math.cos(i * 0.785) * 45, 476 + Math.sin(i * 0.785) * 45]), 4.4) + tuyau([[356, 452], [420, 420], [460, 330]], 11, G.cuivre, { brides: [0.1, 0.5] }) +
    masse([[170, 540], [240, 556], [340, 566], [470, 548], [500, 590], [400, 600], [330, 596], [250, 604], [160, 590]], G.cuir, { w: 12 }) +
    // Bras de chair, coude sur le genou.
    membre([[470, 320], [560, 420], [500, 500], [430, 520]], [58, 50, 40, 32], TROLL, { w: 14 }) + poingBrute(410, 528, 1.2, TROLL) +
    // Tête énorme, enfoncée dans les épaules.
    masse([[128, 250], [150, 180], [220, 150], [320, 150], [390, 190], [408, 270], [380, 344], [300, 376], [200, 370], [140, 326]], TROLL, { w: 15, contraste: 1.1 }) + masse([[380, 230], [440, 190], [470, 220], [430, 266], [396, 280]], TROLL, { w: 8 }) + masse([[392, 238], [430, 210], [448, 222], [420, 250]], ["#6a3a4a", "#9a5f62", "#cf9484", "#eec2a4", "#ffe9d0"], { w: 5 }) + masse(cercle(440, 262, 11), G.laiton, { trou: "M446 262a6 6 0 1 0 -12 0a6 6 0 1 0 12 0Z" }) +
    aplat([[150, 318, 1], [200, 330], [270, 332], [340, 312, 1], [300, 352], [220, 360], [170, 346]], "#5a2c40") + [[190, 354, 200], [300, 346, 172]].map(([x, y]) => croc(x, y, -38, 22)).join("") + [[222, 332], [246, 334], [270, 333]].map(([x, y]) => croc(x, y, 13, 14)).join("") + coup([[142, 312], [200, 328], [270, 332], [350, 304]], 7, TROLL[0], 0.8, { debut: 0.5 }) +
    masse([[172, 236], [222, 230], [250, 262], [236, 306], [190, 314], [148, 300], [146, 262]], TROLL, { w: 9, val: 0.08 }) + aplat(cercle(172, 298, 10, 7), TROLL[0]) + aplat(cercle(212, 302, 11, 7), TROLL[0]) +
    oeil(176, 220, 35, { iris: "#a9b7bf", paupiere: 0.42, bas: 0.12, g: TROLL, regard: [-0.2, 0.18], sourcil: 0.12 }) + oeil(294, 224, 41, { iris: "#a9b7bf", paupiere: 0.16, bas: 0.08, g: TROLL, regard: [-0.25, 0.1], sourcil: 0.1 }) + masse([[130, 186], [170, 168], [218, 180], [226, 196], [176, 186], [136, 204]], TROLL, { w: 6, val: -0.2 }) + masse([[246, 172], [300, 150], [346, 168], [350, 190], [300, 170], [252, 190]], TROLL, { w: 6, val: -0.2 }) +
    // Le toit du temple, fronton et rouage.
    colonne(196, 104, 46) + colonne(330, 104, 46) + colonne(240, 110, 46) + colonne(286, 110, 46) + masse(angles([[136, 82], [396, 82], [404, 108], [128, 108]]), G.pierre, { plat: 0.7, biseau: 3 }) + masse(angles([[122, 84], [264, 16], [410, 84]]), ["#7c3b40", "#ad5544", "#dc8058", "#f4b17c", "#ffe2b8"], { plat: 0.6, contraste: 1.2, w: 10 }) + masse(angles([[162, 80], [264, 32], [370, 80]]), G.pierre, { plat: 0.7 }) + rouage(265, 62, 17, { dents: 9 }) + meches([[[140, 104], [130, 124], [138, 146]], [[376, 106], [390, 128], [380, 150]]], ["#2c5a4a", "#4a8a50", "#7fba60", "#bfe08a", "#f4ffd0"], { n: 3, w: 9 }) +
    // Bras de forge, posé devant.
    automail([[206, 420], [92, 436], [112, 530]], { w: 50, epaule: 1 }) + piston([150, 372], [78, 420], 12) + pose(() => poing(G.cuivre, { meca: 1, s: 1.7 }), { x: 128, y: 552, r: 84, flip: 1 }) + pied(280, 596, 1.45, TROLL) + manometre(188, 428, 19, { aiguille: 70 });
});

/** Trois mercenaires louches derrière leur mortier à vapeur. */
export const soudards = adversaire(() => {
  const NOIR = ["#241c30", "#3b2c3e", "#5a4350", "#84675f", "#c9a888"];
  const jambes = (x, g) => membre([[x - 26, 440], [x - 34, 520], [x - 32, 590]], [30, 25, 20], g, { w: 9 }) + membre([[x + 26, 440], [x + 36, 520], [x + 36, 590]], [30, 25, 20], g, { w: 9 }) + [x - 38, x + 30].map((k) => masse([[k - 30, 600], [k - 28, 582], [k, 562], [k + 24, 560], [k + 24, 602]], G.cuir, { w: 7 }) + cylindre(k - 20, 552, 48, 12, G.laiton, 1)).join("");
  const corps = (x, y, g, l = 74) => masse([[x - l * 0.6, y], [x, y - 14], [x + l * 0.6, y], [x + l, y + 50], [x + l * 0.86, y + 190], [x - l * 0.86, y + 190], [x - l, y + 50]], g, { w: 12 });
  const R = ["#5a2340", "#94384a", "#d05a4c", "#f2966a", "#ffdcae"];
  const O = ["#5c4a34", "#94743a", "#d2ab4c", "#f2d480", "#fff5cc"];
  return ombre(330, 604, 260, 22) +
    // L'arbalétrier maigre, à droite.
    jambes(520, G.fonte) + corps(520, 270, O, 62) + pose(() => cou(G.peauMate, { w: 0.8 }) + visage({ g: G.peauMate, forme: { m: 0, c: 1.2, j: 1.6 }, age: 0.7, yeux: { iris: "#7a8a3a", ouvert: [0.6, 0.6], regard: [3, 1] }, sourcils: { c: NOIR[0], fronce: [5, 5], haut: [-2, -2] }, nez: { l: 1.2, bosse: 4 }, bouche: { sourire: 0.5, coin: -4, levre: 0.6 }, bas: barbeRase("#4a4450", 0.35) }) + masse([[-78, -40], [-60, -92], [-10, -118], [50, -100], [74, -50], [20, -62], [-30, -60]], R, { w: 8 }) + plume(-30, -84, -60, 90, ["#1b6a72", "#2f9d9a", "#7fd0bb", "#d8f2d6", "#ffffff"]) + rouage(-20, -74, 13, { dents: 8 }), { x: 518, y: 180, s: 0.72, flip: 1 }) +
    pose(() => tuyau([[0, 220], [0, -190]], 8, G.bois, { droit: 1, brides: [0.6] }) + masse(angles([[-8, -180], [-8, -270], [0, -300], [8, -270], [8, -180]]), G.acier, { biseau: 2 }) + masse([[8, -240, 1], [56, -262], [66, -214], [48, -176], [8, -196, 1]], G.acier, { plat: 0.5, contraste: 1.3, biseau: 2.4 }) + croc(-8, -216, 40, 26, 80, G.acier) + rouage(0, -178, 16, { dents: 8 }), { x: 594, y: 360, r: 4 }) + membre([[570, 310], [612, 370], [600, 420]], [22, 18, 14], O, { w: 7 }) + poingBrute(598, 420, 0.5, G.peauMate) +
    // Le borgne trapu, à gauche.
    jambes(196, G.cuir) + corps(196, 322, ["#22445c", "#35708a", "#5fa2ac", "#a4d2bc", "#f2f8d8"], 80) + pose(() => cou(G.peauHalee, { w: 1.2 }) + visage({ g: G.peauHalee, forme: { m: 2, c: 1 }, age: 0.6, yeux: { iris: "#5a7aa0", ouvert: [0.8, 0.8], regard: [3, 0] }, sourcils: { c: "#8a4a2c", ep: 11, fronce: [5, 5], haut: [-2, -2] }, nez: { w: 1.9 }, bouche: { sourire: 0.9, ouvre: 0.4 }, sale: lentille(-20, -7, 25, { verre: ["#7a1f2c", "#e0503c", "#ffc890"] }) + coup([[-66, -30], [-42, -18]], 7, G.cuir[0]) }) + masse([[-78, -36], [-66, -92], [-10, -118], [50, -100], [70, -46], [20, -54], [-30, -52]], G.acier, { contraste: 1.3, biseau: 2 }) + masse([[-92, -34], [-20, -58], [40, -58], [86, -36], [40, -40], [-20, -38]], G.acier, { biseau: 2 }), { x: 196, y: 234, s: 0.76, flip: 1 }) + pose(() => epauliere(G.acier, { s: 0.7, lames: 2 }), { x: 138, y: 356, r: -14, flip: 1 }) +
    // Le chef, au centre.
    jambes(360, G.cuir) + masse([[268, 270], [360, 236], [452, 270], [500, 440], [470, 560], [410, 520], [360, 540], [300, 524], [240, 560], [222, 430]], vers(R, "#4a3460", 0.35), { w: 15 }) + corps(360, 262, R, 96) + masse([[300, 280], [360, 262], [420, 280], [430, 370], [360, 410], [290, 370]], G.acier, { contraste: 1.3, biseau: 3 }) + plis([[[[300, 420], [306, 440], [300, 456]], 6, 0.2]], R) + cylindre(284, 420, 152, 22, G.cuir, 1) + rouage(360, 431, 20, { dents: 9 }) +
    pose(() => cou(G.peauClaire, { w: 1.3 }) + visage({ g: G.peauClaire, forme: { m: 2.2, c: 1.5 }, age: 0.6, yeux: { iris: "#4a86a8", ouvert: [0.74, 0.74], regard: [3, 0] }, sourcils: { c: "#a85424", ep: 12, fronce: [6, 6], haut: [-3, -3] }, nez: { w: 1.7, bosse: 2 }, bouche: { sourire: -0.1, moue: 4, levre: 0.45 }, bas: masse([[-70, 0], [-50, 16], [-30, 40], [16, 36], [44, 38], [62, 24], [70, 80], [30, 130], [-40, 116]], ["#742c2c", "#ad4a2a", "#dd7a34", "#f7ab55", "#ffe0a0"], { w: 9, sens: 85 }), sale: cicatrice([[36, -44], [44, -24], [50, 10]], G.peauClaire) + coup([[-24, 46], [4, 40], [20, 42], [36, 40], [52, 46]], 9, "#ad4a2a", 1, { debut: 0.1 }) }) + meches([[[-30, 90], [-36, 116], [-22, 140]], [[10, 96], [10, 124], [14, 148]], [[50, 84], [48, 112], [36, 136]]], ["#742c2c", "#ad4a2a", "#dd7a34", "#f7ab55", "#ffe0a0"], { n: 4, w: 14 }) + masse([[-80, -40], [-66, -98], [-10, -124], [52, -106], [74, -48], [20, -58], [-30, -58]], G.cuir, { w: 9 }) + masse([[-96, -36], [-84, -66], [-10, -60], [70, -68], [92, -42], [30, -46], [-30, -44]], G.cuir, { w: 7, val: 0.08 }) + manometre(-10, -84, 15), { x: 358, y: 148, s: 0.96, flip: 1 }) +
    membre([[446, 300], [488, 380], [430, 440]], [34, 28, 22], R, { w: 9 }) + pose(() => poing(G.cuivre, { meca: 1, s: 0.96 }), { x: 416, y: 446, r: 70, flip: 1 }) +
    // Le mortier.
    pose(() => cylindre(-120, -34, 190, 68, G.cuivre, 1, { bombe: 6 }) + cylindre(-134, -42, 24, 84, G.laiton, 1) + cylindre(-40, -38, 14, 76, G.laiton, 1) + cylindre(40, -38, 14, 76, G.laiton, 1) + masse(cercle(80, 0, 30, 36), G.cuivre) + `<ellipse cx="-134" cy="0" rx="13" ry="36" fill="#2a2036"/>`, { x: 222, y: 484, r: 16 }) + roue(268, 540, 60, G.fonte, 14) + panache(86, 424, 5, 15, { dx: -8, dy: -24, graine: 4 }) + tuyau([[300, 486], [340, 470], [352, 520]], 8, G.laiton) + manometre(232, 470, 21, { aiguille: 95 });
}, { s: 0.95, x: 6 });

/** La meute : trois loups lancés, flancs de cuivre et souffles de vapeur. */
export const loups = adversaire(() => {
  const ROC = ["#43394f", "#64545e", "#87726a", "#ad957c", "#dcc8a2"];
  const B = { g: ["#3a3a60", "#5f5f8c", "#9290b4", "#cdc6d4", "#fff6ea"], meca: 0, gueule: 0.7 };
  return ombre(320, 604, 290, 18) +
    // Le rocher du guetteur, puis la conduite où court le second.
    masse([[96, 262, 1], [180, 250], [330, 252], [470, 246, 1], [500, 330], [540, 440], [590, 604, 1], [120, 604, 1], [150, 480], [118, 360]], ROC, { w: 17, contraste: 1.15, sens: (x, y) => (y < 285 ? 2 : 80), biseau: 4 }) + [[[210, 290], [196, 350], [224, 400]], [[470, 290], [452, 340], [480, 380]], [[560, 520], [530, 560], [540, 600]]].map((q) => coup(q, 8, ROC[0], 0.6)).join("") +
    pose(() => loup({ phase: 1, ...B }), { x: 292, y: 157, s: 0.86 }) +
    cylindre(560, 430, 34, 172, G.fonte) + cylindre(550, 590, 54, 14, G.laiton, 1) + tuyau([[180, 428], [622, 428]], 22, G.cuivre, { brides: [0.1, 0.5, 0.88] }) +
    pose(() => loup({ phase: 1, g: ["#4a5a68", "#7a8e96", "#b2c0ba", "#e6e8d4", "#fffdf0"], meca: 1, gueule: 0.6 }), { x: 410, y: 307, s: 0.9 }) + panache(502, 238, 4, 11, { dx: 14, dy: -14, graine: 4 }) +
    pose(() => loup({ phase: 1, g: LOUP, gueule: 1.2 }), { x: 254, y: 468, s: 1.2 }) + panache(378, 376, 4, 12, { dx: 20, dy: -12, graine: 9 }) +
    masse([[16, 604], [120, 592], [300, 598], [470, 590], [622, 604], [560, 616], [80, 616]], ROC, { w: 9, sens: 2 });
});

/** La piste perdue : une conduite crevée, et la vapeur qui prend visage et mains. */
export const brume = adversaire(() => {
  const B = ["#8fb4cc", "#b9d6de", "#e3efea", "#fdf8e6", "#ffffff"];
  const main = (x, y, s, flip) => pose(() => [[-46, -30, 12], [-60, -6, 11], [-56, 18, 11], [-40, 36, 10]].map(([a, b, r]) => masse(fuseau([0, 0], [a, b], 17, r), B, { w: 7 })).join("") + masse(cercle(4, 2, 30, 28), B, { w: 8 }) + masse(fuseau([4, -10], [-14, -44], 13, 9), B, { w: 6 }), { x, y, s, flip });
  const panneau = (y, r, l, sens) => pose(() => masse(angles(sens > 0 ? [[-l, -18], [l - 22, -18], [l, 0], [l - 22, 18], [-l, 18]] : [[-l + 22, -18], [l, -18], [l, 18], [-l + 22, 18], [-l, 0]]), G.bois, { plat: 0.7, sens: 2, contraste: 1.2 }) + boulons([[0, -8], [0, 8]], 4), { x: 528, y, r });
  return ombre(320, 604, 270, 20, 0.3) +
    lueur(300, 280, 300, "#fdf6d8", 0.5) +
    tuyau([[530, 600], [530, 190]], 9, G.bois, { droit: 1 }) + panneau(236, -9, 72, 1) + panneau(290, 7, 66, -1) + panneau(344, -5, 70, 1) + rouage(530, 184, 17, { dents: 9 }) +
    // Panaches qui montent de la conduite.
    vapeur([[420, 520, 44], [470, 460, 50], [440, 400, 56], [470, 330, 54], [440, 250, 60], [380, 190, 66], [300, 160, 76], [220, 190, 66], [170, 260, 60], [176, 340, 60], [220, 410, 62], [300, 440, 66], [380, 430, 60]].map(([x, y, r]) => [x, y, r]), { g: B }) +
    masse([[160, 260], [190, 180], [270, 136], [360, 150], [420, 220], [424, 320], [370, 400], [280, 420], [200, 384], [164, 320]], B, { w: 18, contraste: 1.15, val: -0.05, sens: (x, y) => 40 + (x - y) * 0.2 }) +
    // Visage : paupières lourdes, lampes d'or dans la brume, sourire d'énigme.
    flou(aplat(cercle(236, 262, 34, 28), "#6f9cba", 0.8) + aplat(cercle(330, 258, 36, 30), "#6f9cba", 0.8), 6) + lueur(234, 268, 40, "#ffcf5a", 1, 26) + lueur(328, 264, 44, "#ffcf5a", 1, 28) + aplat([[208, 268, 1], [234, 254], [262, 266, 1], [236, 282]], "#fff3b8") + aplat([[300, 264, 1], [330, 249], [360, 260, 1], [332, 278]], "#fff3b8") + `<circle cx="228" cy="268" r="7" fill="#c9761c"/><circle cx="322" cy="264" r="7.6" fill="#c9761c"/>` + coup([[202, 266], [232, 248], [266, 264]], 9, "#4f7f9f") + coup([[296, 262], [328, 243], [366, 257]], 9, "#4f7f9f") + coup([[204, 232], [234, 218], [262, 230]], 8, "#8db4c8") + coup([[298, 226], [330, 212], [362, 222]], 8, "#8db4c8") + coup([[276, 272], [262, 312], [282, 318]], 8, "#94b9ca", 0.9) + coup([[222, 346], [262, 368], [318, 362], [352, 336]], 9, "#4f7f9f", 0.95, { debut: 0.2 }) + coup([[250, 376], [280, 384], [310, 378]], 8, "#ffffff", 0.9) +
    vapeur([[230, 140, 40], [280, 104, 46], [344, 96, 44], [398, 122, 36], [436, 92, 24], [462, 64, 16]], { g: B, voile: 0 }) + [[[[250, 112], [276, 70], [330, 52], [372, 66]], 13], [[[400, 100], [444, 60], [500, 60], [516, 92]], 11], [[[150, 300], [112, 270], [104, 226], [130, 206]], 12]].map(([q, w]) => coup(q, w, B[3], 0.95)).join("") +
    main(112, 396, 1.15) + vapeur([[150, 420, 30], [180, 440, 34]], { g: B, voile: 0 }) +
    // La conduite crevée et son volant, les empreintes qui s'effacent.
    tuyau([[640, 566], [480, 566], [430, 590]], 26, G.cuivre, { brides: [0.3, 0.72] }) + rouage(520, 520, 32, { dents: 8, g: G.laiton }) + tuyau([[520, 520], [520, 556]], 7, G.laiton, { droit: 1 }) + manometre(588, 520, 25, { aiguille: 115 }) + vapeur([[410, 580, 24], [380, 566, 28], [346, 582, 24], [300, 572, 26], [250, 590, 20], [200, 582, 22]], { g: B }) +
    groupe([[60, 580, -14], [112, 598, -20], [156, 572, -12]].map(([x, y, r]) => pose(() => lueur(0, 0, 30, "#ffd980", 0.9, 16) + aplat(cercle(-6, 0, 13, 6), "#fff0b8") + aplat(cercle(12, 1, 7, 5), "#fff0b8"), { x, y, r })).join(""), 0.95);
}, { tremble: 7 });

