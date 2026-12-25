// Les adversaires à visage humain : les soudards sans solde, les assassins et les fidèles de la secte.
import {
  P, chainette, clair, collage, couture, courbe, dans, disque, feuille, flamme, fuseau, herbe, lame, meches, montre, paume, piece, plaque, poser, rivet, rouage, ruban, sangle, sombre, tissu, visage, volume, volute, barbe,
} from "./style.mjs";
import { boudin, botte, cadrer, cercle, dents, lueur, membre, miettes, monter, plis, pogne, solOmbre } from "./bestiaire.mjs";

// Un soldat se dessine les pieds en (0, 0), debout vers le haut : hanches à -96, épaules à -250, tête vers -330.
const jambes = (c, cuir, e = 1, ecart = 30) => [[-ecart, 0], [ecart + 6, -2]].map(([x, y], i) => membre([[x * 0.75, -108], [x * 0.95, -66], [x, -34]], [46 * e, 40 * e, 32 * e], i ? sombre(c, 0.1) : c, { h: 1 }) + botte(x + 4, y, 1.12 * e, cuir, { haut: 44, revers: clair(cuir, 0.16) })).join("");
const torse = (E, B, H, c, h = 3) => volume(courbe([[-E * 0.62, -264], [-E * 0.98, -244], [-E * 1.02, -200], [-B, -146], [-H, -92], [0, -84], [H, -92], [B, -146], [E * 1.02, -200], [E * 0.98, -244], [E * 0.62, -264], [0, -270]]), c, { h, dx: -7, dy: -6, t: 0.22 });
const tete = (o, x, y, a, s, { nuque = "", dessus = "", entre = "" } = {}) => { const v = visage(o); return poser(nuque + v.oreille + v.peau + (typeof entre === "function" ? entre(v.axe) : entre) + v.traits + dessus, x, y, a, s); };
/** L'écu des soudards : l'emblème de l'ancien employeur, barré d'un trait de peinture. */
const ecuBarre = (x, y, t = 1) => poser(feuille("M-20 -22H20V2C20 18 8 26 0 30C-8 26 -20 18 -20 2Z", P.creme, 1) + feuille("M0 -14L5 -3L16 -2L7 5L10 16L0 9L-10 16L-7 5L-16 -2L-5 -3Z", P.laiton, 0) + feuille("M-24 -20L-16 -26L26 22L18 28Z", "#cf5560", 1), x, y, 0, t);

/** Trois soudards : l'un tend son casque vide, le grand barre la route, le petit n'y voit rien. */
export function soudards() {
  const [BRIQUE, OCRE, SARCELLE, ACIER] = ["#b5565c", "#d8a04f", "#4f8d92", "#a9b6d4"];
  const s = (couleur, incline, e = 11) => ({ couleur, e, l: 42, incline, arc: 5, y: -24 });
  // le grand : une armoire, moustache en crocs, hallebarde
  const grand = (() => {
    const salade = volume("M-74 -20C-82 -96 -40 -130 6 -130C54 -130 88 -92 80 -20L66 -26C40 -40 -34 -40 -62 -24Z", ACIER, { h: 2, dx: -7, dy: -6, t: 0.26 }) + feuille(ruban([[-78, -22], [0, -42], [84, -22]], 18), P.laiton, 1) + rivet(-52, -32, 5) + rivet(2, -42, 5) + rivet(58, -34, 5) + feuille(fuseau(-46, -60, -10, -118, 14, -8), clair(ACIER, 0.5), 0) + feuille("M34 -96L46 -84L38 -76L52 -64L40 -68L30 -76L38 -84L28 -92Z", sombre(ACIER, 0.5), 0) + meches([[6, -126, 60, -186, 40, -12], [6, -126, 96, -156, 40, -16], [2, -126, 18, -192, 34, 4]], "#d8636a", 2);
    const tt = tete({ teint: "#b47a58", forme: "lourde", tour: -0.4, nez: "fort", yeux: { iris: "#6d5a40", h: 11, l: 16, ouvert: [0.7, 0.7] }, sourcils: s("#47303a", 7, 13), bouche: false, rides: 0.5, cicatrice: 1 }, -14, -338, -3, 0.86, { entre: (axe) => barbe({ type: "moustache", couleur: "#47303a", axe, b: { type: "neutre" } }), dessus: salade });
    const plastron = volume("M-92 -262C-114 -220 -104 -150 -84 -124C-40 -104 44 -104 86 -126C106 -154 112 -222 92 -262C50 -246 -46 -246 -92 -262Z", ACIER, { h: 2, dx: -8, dy: -7, t: 0.24 }) + feuille(fuseau(-70, -220, -60, -140, 12, 8), clair(ACIER, 0.5), 0) + ecuBarre(-24, -182, 1.25);
    const jupe = tissu("M-86 -134C-40 -118 40 -118 88 -136L104 -64L78 -74L58 -44L30 -66L4 -40L-24 -66L-52 -46L-74 -72L-100 -62Z", BRIQUE, [[-50, -120, -58, -56, 12, 4], [40, -122, 46, -56, 12, -4]], { h: 2 }) + sangle([[-90, -128], [0, -112], [92, -130]], 22, { boucle: 1 });
    const epauliere = (x, m) => poser(volume("M-46 24C-54 -20 -20 -44 14 -36C44 -28 52 0 46 26C16 14 -18 14 -46 24Z", ACIER, { h: 2, dx: -5, dy: -5, t: 0.24 }) + rivet(8, -10, 5), x, -238, m * 8, [m, 1]);
    const hallebarde = poser(volume(plaque(-8, -330, 16, 440, 6), P.bois, { h: 2, dx: -3, dy: 0, t: 0.28 }) + volume("M-6 -400L6 -400L10 -330H-10ZM-8 -334C-40 -350 -66 -336 -84 -352C-80 -314 -82 -284 -70 -252C-50 -272 -30 -270 -8 -276ZM8 -330L52 -318L8 -290Z", "#d3dcee", { h: 2, dx: -4, dy: -3, t: 0.28 }) + feuille(plaque(-14, -276, 28, 14, 4), P.laiton, 1), 132, -146, 5);
    return (
      membre([[-96, -226], [-134, -168], [-92, -122]], [66, 58, 46], BRIQUE, { h: 2 }) + jambes("#6d6390", P.cuirSombre, 1.2, 42) + torse(100, 92, 76, BRIQUE) + poser(volume(boudin([[-34, -262], [0, -274], [30, -262]], 40), "#b47a58", { h: 1 }), 0, 0) + plastron + jupe + epauliere(-104, -1) + tt +
      hallebarde + membre([[104, -226], [150, -182], [138, -148]], [66, 56, 42], BRIQUE, { h: 2 }) + epauliere(108, 1) + pogne({ x: 131, y: -138, angle: 5, taille: 1.0, peau: "#b47a58" }) + pogne({ x: -84, y: -118, angle: 90, taille: 0.86, cote: -1, peau: "#b47a58" })
    );
  })();
  // le maigre : un chapeau de fer, un sourire, un casque retourné où il ne tombe rien
  const maigre = (() => {
    const chapel = volume("M-52 -58C-54 -112 -30 -134 4 -134C40 -134 62 -110 58 -58Z", ACIER, { h: 2, dx: -6, dy: -5, t: 0.26 }) + volume("M-108 -46C-70 -74 70 -76 116 -48C80 -30 -66 -28 -108 -46Z", clair(ACIER, 0.12), { h: 2, dx: -3, dy: -5, t: 0.26 }) + feuille(ruban([[-52, -66], [0, -60], [58, -66]], 12), P.cuirSombre, 1) + feuille(fuseau(-34, -74, -20, -122, 10, -4), clair(ACIER, 0.6), 0);
    const tt = tete({ teint: "#f2c39c", forme: "maigre", tour: -0.5, nez: "long", yeux: { iris: "#6f8f4f", h: 13, l: 18, ouvert: [0.7, 0.72] }, sourcils: s("#c06a3a", 5, 9), bouche: { type: "franc", l: 22 } }, -12, -322, -6, 0.8, { nuque: meches([[40, -20, 78, 50, 34, -8], [44, 0, 66, 76, 30, -6]], "#c06a3a", 1), entre: (axe) => barbe({ type: "naissante", couleur: "#a65a34", axe, b: { type: "franc" } }), dessus: chapel });
    const gambison = torse(66, 58, 50, OCRE) + [-1, 0, 1].map((i) => couture(`M${i * 30 - 4} -256L${i * 26} -110`, sombre(OCRE, 0.4), 2)).join("") + piece(28, -164, 1.1, 14, "#8fb0a8") + tissu("M-56 -112C-20 -100 24 -100 56 -114L66 -56L40 -66L20 -44L-4 -64L-30 -46L-60 -60Z", OCRE, [], { h: 2 }) + sangle([[-60, -112], [0, -100], [60, -114]], 17, { boucle: 1 }) + poser(volume("M-14 -10H14C22 10 18 30 0 32C-18 30 -22 10 -14 -10Z", P.cuir, { h: 1, dx: -3, dy: -3 }), 40, -92, 8);
    const foulard = volume("M-44 -268C-20 -250 22 -250 46 -270L52 -240C20 -222 -24 -222 -50 -240Z", "#cf5560", { h: 2, dx: -3, dy: -4 }) + feuille(lame(44, -252, 98, -226, 26, -8) + lame(44, -256, 90, -252, 22, -8), "#cf5560", 1);
    // le casque tendu, l'ouverture vers le ciel, et la dernière pièce
    const quete = poser(volume("M-46 -12C-48 34 -24 54 0 54C26 54 48 34 46 -12Z", ACIER, { h: 2, dx: -6, dy: -4, t: 0.26 }) + feuille(disque(0, -12, 47, 13), sombre(ACIER, 0.5), 1) + feuille(disque(0, -10, 38, 8), "#4a3f78", 0) + feuille(ruban([[-46, 0], [0, 12], [46, 0]], 9), P.laiton, 1), -156, -166, 10);
    const sou = poser(volume(disque(0, 0, 13), "#f0c04e", { h: 1, dx: -2, dy: -2 }) + feuille(disque(0, 0, 6), sombre("#f0c04e", 0.2), 0), -164, -222);
    return jambes("#7d6a8f", P.cuir, 0.92, 24) + poser(volume(plaque(-6, -8, 12, 118, 5), "#c7d0e6", { h: 1, dx: -2, dy: 0 }) + feuille(plaque(-24, -14, 48, 10, 4) + plaque(-6, -44, 12, 32, 4), P.laiton, 1), 46, -104, -26) + membre([[58, -230], [84, -184], [58, -140]], [46, 40, 32], sombre(OCRE, 0.08), { h: 2 }) + gambison + foulard + tt + pogne({ x: 52, y: -128, angle: 60, taille: 0.72, peau: "#f2c39c" }) + sou + quete + membre([[-58, -232], [-92, -186], [-132, -160]], [48, 40, 30], OCRE, { h: 2 }) + pogne({ x: -128, y: -146, angle: 62, taille: 0.74, cote: -1, peau: "#f2c39c" });
  })();
  // le petit : un casque deux fois trop grand, une arbalète, assis sur la caisse
  const petit = (() => {
    const heaume = volume("M-86 30C-96 -60 -70 -120 0 -124C72 -122 98 -60 88 30C60 48 40 50 34 24C24 6 -22 6 -34 24C-42 50 -62 48 -86 30Z", ACIER, { h: 3, dx: -8, dy: -7, t: 0.26 }) + feuille(plaque(-70, -34, 52, 13, 6) + plaque(16, -36, 56, 13, 6), "#3f3466", 0) + feuille(disque(-48, -28, 4.5) + disque(34, -30, 4.5), "#fff3c4", 0) + feuille(ruban([[-3, -122], [-5, -60], [-4, 10]], 16), P.laiton, 1) + feuille([-54, -34, 36, 56].map((x) => disque(x, 12, 4)).join(""), "#3f3466", 0) + feuille(fuseau(-66, -50, -30, -108, 14, -8), clair(ACIER, 0.5), 0) + feuille(lame(0, -120, 12, -168, 24, 10) + lame(4, -120, 40, -150, 22, -4), "#7fc0b4", 1);
    const tt = tete({ teint: "#efb98f", forme: "ronde", tour: -0.3, nez: "large", yeux: { ouvert: [0, 0] }, sourcils: false, bouche: { type: "moue", l: 17, levre: "#c9705f" } }, -6, -262, 5, 0.84, { dessus: poser(heaume, 0, -8) });
    const caisse = poser(volume(plaque(-74, -96, 148, 96, 6), P.bois, { h: 3, dx: -5, dy: -6, t: 0.26 }) + plis([[-66, -64, 66, -62, 4, 0], [-66, -32, 66, -30, 4, 0]], sombre(P.bois, 0.34)) + feuille(plaque(-74, -96, 16, 96, 3) + plaque(58, -96, 16, 96, 3), P.fer, 1), 8, 0);
    const corpsP = torse(64, 72, 58, SARCELLE);
    const arbalete = poser(volume(plaque(-120, -10, 190, 20, 7), P.bois, { h: 2, dx: 0, dy: -4 }) + volume(ruban([[-86, -78], [-112, -40], [-116, 0], [-112, 40], [-86, 78]], [8, 14, 18, 14, 8]), ACIER, { h: 2, dx: -3, dy: -3 }) + `<path d="M-86 -78L-30 0L-86 78" fill="none" stroke="#fff3df" stroke-width="3"/>` + rouage(-22, 0, 17, { dents: 10, h: 1 }) + feuille("M-150 0L-118 -8V8Z", "#d3dcee", 1), -30, -116, 8);
    return caisse + poser(corpsP, 4, 28, 0, [1, 0.9]) + poser(tissu("M-70 -128C-20 -112 30 -112 74 -130L82 -92C40 -76 -40 -76 -78 -90Z", SARCELLE, [], { h: 2 }) + sangle([[-70, -132], [0, -118], [72, -134]], 17, { boucle: 1 }), 4, 30) + membre([[-30, -92], [-70, -84], [-66, -40]], [48, 42, 32], "#7d6a8f", { h: 2 }) + botte(-60, 0, 1.0, P.cuirSombre, { haut: 40, revers: P.cuir }) + membre([[30, -92], [0, -70], [6, -38]], [48, 42, 32], sombre("#7d6a8f", 0.06), { h: 2 }) + botte(12, 0, 1.0, P.cuirSombre, { haut: 40, revers: P.cuir }) + tt + arbalete + membre([[64, -196], [84, -150], [38, -118]], [46, 40, 30], SARCELLE, { h: 2 }) + pogne({ x: 30, y: -112, angle: 84, taille: 0.72, peau: "#efb98f" }) + membre([[-52, -196], [-92, -158], [-94, -124]], [44, 38, 28], SARCELLE, { h: 2 }) + pogne({ x: -92, y: -110, angle: 84, taille: 0.7, cote: -1, peau: "#efb98f" }) + ecuBarre(18, -186, 0.95);
  })();
  return monter([
    ["ombre", solOmbre(330, 290)], ["arriere", poser(grand, 354, 594, 0, 1.04)], ["corps", poser(petit, 526, 604, 0, 0.92)], ["avant", poser(maigre, 206, 604, 0, 0.94) + herbe(296, 608, 0.7) + miettes([[372, 604, 6], [392, 608, 4]], "#f0c04e", 1)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
const VERT = "#74e3a4";
/** L'œil de la secte. */
const oeilSecte = (x, y, t = 1) => poser(feuille("M-20 0Q0 -18 20 0Q0 18 -20 0Z", P.laiton, 1) + feuille(disque(0, 0, 8), VERT, 0) + feuille(fuseau(0, -8, 0, 8, 5, 0), "#2c1c38", 0), x, y, 0, t);

/** Deux assassins : le grand au bec d'os déploie sa cape, l'autre, ramassé, fait tourner son balancier. */
export function assassins() {
  const [PRUNE, VIN, ROUGE, OS] = ["#6a4f8c", "#8b4568", "#d9566b", "#f3e6d6"];
  const dague = (x, y, a, t = 1, c = 1) => poser(volume("M-7 -10C-16 -60 -10 -110 26 -146C18 -100 16 -52 9 -10Z", "#dbe3f4", { h: 2, dx: -4, dy: -1, t: 0.3 }) + feuille(plaque(-20, -14, 40, 11, 5), P.laiton, 1) + volume(plaque(-7, -4, 14, 44, 5), "#4a3a66", { h: 1, dx: -2, dy: 0 }) + feuille(disque(0, 44, 9), VERT, 1), x, y, a, [t * c, t]);
  const echarpe = (l, c) => l.map(([pts, e], i) => tissu(ruban(pts, e), i % 2 ? sombre(c, 0.12) : c, [], { h: 2, dx: -3, dy: -5 })).join("");
  // ---- le grand
  const cape = tissu("M344 176C286 190 236 196 176 172C150 162 128 164 108 178C130 188 138 206 136 232C150 226 164 230 172 244C186 240 200 248 206 264C222 262 234 272 238 290C230 380 226 470 236 566L262 540L280 578L306 544L332 584L362 548L390 580L414 546L444 574L466 536L492 566C514 470 520 390 510 296C522 280 536 272 552 274C558 256 572 246 588 248C594 230 606 222 624 224C616 200 622 182 640 168C610 158 590 162 566 172C510 196 450 190 400 176Z", PRUNE, [[330, 200, 176, 186, 14, 14], [320, 220, 226, 280, 14, 10], [416, 200, 566, 186, 14, -14], [430, 220, 520, 290, 14, -10], [300, 330, 280, 560, 16, -6], [452, 330, 470, 556, 16, 6]], { h: 3, t: 0.26 });
  const doublure = tissu("M352 260C326 340 316 450 306 546L332 584L362 548L390 580L414 546C420 450 414 340 396 260Z", ROUGE, [[350, 300, 336, 560, 14, -4], [392, 300, 392, 556, 14, 4]], { h: 1 });
  const corpsA = volume("M334 236C312 300 318 380 332 440H412C426 380 430 300 410 236Z", "#54406f", { h: 2, dx: -5, dy: -4 }) + feuille([0, 1, 2].map((i) => ruban([[330, 300 + i * 32], [372, 318 + i * 32], [414, 300 + i * 32]], 9)).join(""), sombre("#54406f", 0.34), 0) + sangle([[328, 412], [372, 424], [418, 410]], 20, { couleur: P.cuirSombre }) + oeilSecte(372, 422, 0.9) + [0, 1, 2].map((i) => poser(volume("M-4 0L0 -26L5 0Z", "#dbe3f4", { h: 1, dx: -1, dy: 0 }) + feuille(plaque(-5, -2, 10, 16, 3), VIN, 1), 336 + i * 15, 386 - i * 3, 10)).join("");
  const jambesA = membre([[356, 440], [344, 510], [352, 560]], [48, 38, 28], "#54406f", { h: 2 }) + botte(350, 600, 1.05, "#4a3a66", { haut: 50, revers: ROUGE }) + membre([[396, 440], [414, 506], [408, 556]], [48, 38, 28], sombre("#54406f", 0.12), { h: 1 }) + botte(414, 596, 1.05, "#4a3a66", { haut: 50, revers: ROUGE });
  const capucheA = volume("M368 34C424 40 462 92 456 160C452 206 438 232 414 248C384 262 344 260 318 244C292 224 286 178 296 132C304 88 332 50 340 22C350 28 358 30 368 34Z", PRUNE, { h: 3, dx: -8, dy: -7, t: 0.26 }) + feuille(courbe([[346, 88], [398, 104], [420, 152], [408, 208], [364, 234], [322, 220], [306, 176], [314, 122]]), "#33254f", 1) + feuille(fuseau(424, 100, 440, 216, 12, -8), sombre(PRUNE, 0.2), 0);
  // le masque : un long bec d'os, deux verres verts
  const masque = volume("M330 122C366 104 410 124 412 168C412 204 390 224 360 222C338 222 322 214 306 206C278 208 244 226 216 252C218 218 240 184 280 168C292 152 308 134 330 122Z", OS, { h: 2, dx: -6, dy: -7, t: 0.2 }) + feuille(fuseau(228, 236, 314, 184, 5, 6), sombre(OS, 0.3), 0) + [[326, 160, 17], [376, 162, 20]].map(([x, y, r]) => lueur(x, y, r * 2.1, VERT, 0.7) + feuille(disque(x, y, r + 5) , P.laiton, 1) + feuille(disque(x, y, r), "#2f5a58", 0) + feuille(disque(x - 2, y + 2, r * 0.72), VERT, 0) + feuille(fuseau(x - r * 0.6, y - 2, x + 2, y - r * 0.7, 5, -3), "#eafff2", 0)).join("") + rivet(292, 190, 3.6) + rivet(268, 200, 3.2) + rivet(404, 190, 3.6) + couture("M340 212Q372 216 398 200", sombre(OS, 0.5), 2.4);
  const brasA = membre([[338, 262], [262, 306], [212, 268]], [48, 40, 30], VIN, { h: 2 }) + cercle(222, 280, 34, 12, P.laiton, 50) + dague(196, 246, 6, 1.1, -1) + pogne({ x: 196, y: 246, angle: 6, taille: 0.86, cote: -1, peau: "#4a3a66" }) + membre([[408, 262], [482, 306], [534, 340]], [48, 40, 30], VIN, { h: 2 }) + cercle(526, 334, 34, 12, P.laiton, -58) + dague(552, 354, 142, 1.0, -1) + pogne({ x: 552, y: 354, angle: 142, taille: 0.82, cote: -1, peau: "#4a3a66" });
  const foulardA = echarpe([[[[404, 236], [470, 214], [540, 236], [612, 206]], [30, 34, 26, 8]], [[[404, 246], [470, 252], [526, 296], [590, 300]], [28, 30, 22, 6]]], ROUGE) + tissu("M306 224C338 250 396 252 430 226L436 254C400 282 336 280 302 250Z", ROUGE, [[320, 246, 420, 246, 8, 10]], { h: 2 });
  // le camail, qui couvre l'attache des bras
  const camail = tissu("M322 238C296 248 288 276 296 300C318 288 334 298 346 312C358 300 366 300 376 312C388 298 402 296 414 310C426 296 440 290 456 298C462 272 452 248 426 238C398 260 350 260 322 238Z", PRUNE, [[334, 256, 322, 292, 9, 4], [376, 262, 376, 300, 9, 0], [418, 256, 430, 290, 9, -4]], { h: 2, dx: -4, dy: -5 });
  // ---- le ramassé
    const dos = tissu("M150 380C216 366 288 420 306 500C314 546 318 580 322 604L292 590L268 608L240 590L208 608L176 592L146 606L112 588C96 520 96 420 150 380Z", VIN, [[190, 404, 270, 590, 18, -16], [150, 420, 166, 592, 14, 6], [230, 410, 300, 560, 12, -14, true]], { h: 3, t: 0.26 });
  const capucheB = volume("M150 300C206 296 244 336 240 392C236 436 204 458 160 456C112 454 78 428 78 384C78 356 92 330 108 310C104 296 104 284 112 270C120 284 134 296 150 300Z", VIN, { h: 3, dx: -7, dy: -7, t: 0.26 }) + feuille(courbe([[112, 342], [160, 336], [196, 366], [196, 410], [162, 436], [112, 430], [86, 396], [92, 360]]), "#33254f", 1);
  const lunettes = [[116, 386, 20], [164, 384, 24]].map(([x, y, r]) => lueur(x, y, r * 2, VERT, 0.7) + rouage(x, y, r + 6, { dents: 12, creux: 4, moyeu: 0, h: 2 }) + feuille(disque(x, y, r - 2), "#2f5a58", 0) + feuille(disque(x - 3, y + 2, r * 0.66), VERT, 0) + feuille(disque(x - 5, y + 2, r * 0.24), "#2c1c38", 0) + feuille(disque(x - 9, y - 5, r * 0.16), "#ffffff", 0)).join("") + feuille(plaque(136, 380, 10, 7, 2), P.laiton, 0);
  const rictus = feuille("M92 418Q130 446 180 414Q172 442 134 444Q104 442 92 418Z", "#f3e6d6", 0) + plis([[108, 426, 110, 438, 2.4, 0], [124, 430, 125, 443, 2.4, 0], [140, 430, 141, 443, 2.4, 0], [156, 426, 158, 437, 2.4, 0]], "#33254f");
  const foulardB = echarpe([[[[214, 444], [276, 418], [330, 446], [384, 424]], [26, 30, 22, 6]]], PRUNE) + tissu("M98 432C130 462 196 462 226 430L236 456C200 490 126 490 92 458Z", PRUNE, [], { h: 2 });
  const brasB = membre([[212, 470], [240, 530], [206, 572]], [46, 38, 30], VIN, { h: 2 }) + poser(volume(plaque(-24, -14, 46, 24, 11), "#4a3a66", { h: 1, dx: -3, dy: -3 }), 192, 592) + membre([[118, 474], [70, 482], [52, 432]], [44, 36, 28], VIN, { h: 2 }) + cercle(54, 446, 32, 12, P.laiton, -14);
  // le balancier : une lame en demi-lune au bout d'une chaîne, qui siffle au-dessus de lui
  const chaine = chainette([[50, 410], [40, 350], [40, 290], [54, 230], [80, 178]], 4.2, P.laiton, 11);
  const balancier = poser(volume("M-8 -10H8V26C44 26 66 48 70 76C40 62 -40 62 -70 76C-66 48 -44 26 -8 26Z", "#dbe3f4", { h: 2, dx: -4, dy: -3, t: 0.3 }) + montre(0, 26, 20, { h: 1, heure: [0, 0] }), 84, 168, 206, 0.92) + `<path d="M12 250A150 150 0 0 1 24 150" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-dasharray="46 14 20 12" opacity=".6"/>`;
  const jambeB = membre([[214, 520], [150, 540], [130, 580]], [60, 48, 30], "#54406f", { h: 2 }) + botte(122, 604, 1.0, "#4a3a66", { haut: 34, revers: PRUNE });
  return monter(cadrer([
    ["ombre", solOmbre(330, 280)], ["cape", foulardA + cape + doublure], ["corps", jambesA + corpsA], ["tete", capucheA + masque], ["avant", brasA + camail + chaine + balancier + dos + jambeB + brasB + foulardB + capucheB + rictus + lunettes + pogne({ x: 50, y: 414, angle: 4, taille: 0.8, cote: -1, peau: "#4a3a66" })],
  ], 8, 32, 0.945));
}

// ---------------------------------------------------------------------------------------------------
/** Les fidèles : quatre robes autour d'une vasque verte ; tout le monde n'est pas au même verset. */
export function cultistes() {
  const [PRUNE, AUBERGINE, LIE] = ["#7c5a9e", "#634a86", "#94567f"];
  const ourlet = (pts, e = 12) => feuille(ruban(pts, e), P.laiton, 1);
  const lumiere = (d, c, x, y, r) => dans(d, lueur(x, y, r, VERT, c));
  const robe = (d, c, pl, vers, h = 3) => volume(d, c, { h, dx: -6, dy: -6, t: 0.26, dessus: pl.map((f) => feuille(fuseau(...f), sombre(c, 0.2), 0)).join("") }) + lumiere(d, 0.26, ...vers);
  const capuchon = (d, trou, c, vers) => volume(d, c, { h: 2, dx: -6, dy: -6, t: 0.26 }) + lumiere(d, 0.4, ...vers) + feuille(trou, "#33254f", 1);
  // la vasque et ce qui en sort
  const vasque = volume("M262 604L276 556H324L338 604Z", "#7a76ad", { h: 2, dx: -4, dy: 0 }) + volume("M206 500H394C392 542 350 566 300 566C250 566 208 542 206 500Z", "#8d89c0", { h: 3, dx: -6, dy: -5, t: 0.26 }) + feuille(disque(300, 500, 96, 20), P.laiton, 1) + feuille(disque(300, 500, 84, 14), "#d8ffe4", 0) + [0, 1, 2, 3].map((i) => rivet(236 + i * 43, 528 + (i % 3 ? 10 : 0), 5)).join("") + oeilSecte(300, 536, 1.05);
  const feuV = flamme(300, 508, 1.5, { couleurs: ["#3fbf8a", "#7deaa8", "#eafff0"], h: 2 }) + flamme(254, 506, 0.72, { couleurs: ["#3fbf8a", "#7deaa8", "#eafff0"], h: 1, angle: -10 }) + flamme(350, 506, 0.66, { couleurs: ["#3fbf8a", "#7deaa8", "#eafff0"], h: 1, angle: 10 });
  // la fumée prend la forme d'un dragon qui rit
  const FUM = "#9af0bd";
  const fumee = lueur(290, 150, 190, VERT, 0.45) + lueur(290, 480, 230, VERT, 0.5) + feuille(ruban([[306, 380], [340, 330], [318, 286], [262, 262], [240, 214], [276, 172], [330, 150]], [10, 24, 40, 50, 56, 62, 56]), FUM, 2, 'opacity=".94"') +
    collage(["M366 150C366 108 330 84 290 90C262 92 246 104 226 112C196 118 168 124 158 140C152 152 160 162 174 162C196 164 214 168 232 180C262 200 330 204 366 150Z", lame(318, 96, 392, 40, 26, -14), lame(346, 116, 420, 82, 24, -12), lame(276, 94, 296, 46, 18, 8), lame(352, 172, 410, 182, 22, 8)].map((d) => feuille(d, FUM, 0)).join(""), 2) +
    feuille("M250 118Q276 104 296 122Q272 136 250 118Z", "#23604f", 0) + feuille(disque(272, 119, 5), "#fffbe0", 0) + feuille("M164 152Q210 158 260 170Q210 176 180 162Z", "#23604f", 0) + feuille(disque(172, 136, 4, 3), "#23604f", 0) + dents([[196, 157, 5, 10], [216, 160, 5, 10], [238, 165, 5, 9]], "#fffbe8", 0) + volute(214, 60, 22, { depart: 60, suite: [[240, 90], [262, 100]], couleur: FUM, e: 10 });
  // au fond à droite : le grand prêtre, bras au ciel
  const pretreD = "M452 250C412 272 402 330 398 400C392 480 382 540 372 596H566C562 530 552 470 540 400C532 330 516 272 478 250Z";
  const pretre =
    robe(pretreD, PRUNE, [[430, 330, 404, 590, 14, -8], [470, 330, 470, 590, 14, 0], [510, 330, 536, 590, 14, 8]], [330, 470, 240]) + ourlet([[374, 588], [470, 598], [564, 588]], 14) + ourlet([[466, 280], [464, 400], [460, 588]], 13) +
    volume(boudin([[398, 218], [386, 178]], [24, 20]), "#e8c3a0", { h: 1 }) + tissu("M446 276C412 262 390 232 382 206L352 214C340 262 352 312 372 338C408 336 440 322 460 304Z", PRUNE, [[372, 230, 384, 320, 12, 6]], { h: 2, t: 0.26 }) + ourlet([[352, 214], [368, 212], [384, 206]], 11) + paume({ x: 380, y: 158, angle: -16, taille: 0.82, cote: 1, peau: "#dfe0b8" }) +
    volume(boudin([[536, 214], [548, 174]], [24, 20]), "#e8c3a0", { h: 1 }) + tissu("M490 276C520 260 540 232 548 204L578 210C592 256 584 308 566 336C530 336 498 322 478 304Z", PRUNE, [[566, 230, 552, 320, 12, -6]], { h: 2, t: 0.26 }) + ourlet([[546, 204], [562, 208], [578, 211]], 11) + poser(volume("M-6 -10C-14 -44 -10 -80 14 -104C12 -70 12 -40 8 -10Z", "#dbe3f4", { h: 2, dx: -3, dy: -1, t: 0.3 }) + feuille(plaque(-15, -13, 30, 9, 4), P.laiton, 1), 556, 156, 10) + pogne({ x: 556, y: 160, angle: 10, taille: 0.74, peau: "#dfe0b8" }) +
    capuchon("M470 40C514 62 540 118 532 184C526 232 506 262 470 268C430 268 404 236 402 188C402 128 430 78 470 40Z", courbe([[462, 104], [502, 132], [512, 184], [496, 232], [456, 250], [422, 226], [412, 178], [426, 126]]), PRUNE, [380, 260, 150]) + ourlet([[470, 40], [430, 86], [408, 150], [412, 214], [440, 256]], 9) +
    // sous la capuche : un long nez, deux yeux ravis, une barbiche
    feuille(lame(448, 232, 432, 300, 44, 4), "#efe6d8", 2) + feuille(courbe([[430, 150], [466, 142], [494, 160], [494, 206], [470, 238], [440, 236], [424, 200]]), "#d5dcb0", 1) + volume("M444 166C436 186 414 200 410 214C410 224 426 226 440 220C454 216 458 196 456 170Z", "#e4e6c0", { h: 1, dx: -3, dy: -3 }) + [[434, 176, 8], [474, 176, 9]].map(([x, y, r]) => feuille(disque(x, y, r + 2), "#fffdf0", 0) + feuille(disque(x - 3, y + 1, r * 0.5), "#2c1c38", 0)).join("") + feuille(fuseau(420, 162, 446, 168, 7, -4) + fuseau(460, 166, 492, 156, 7, -4), "#efe6d8", 1) + feuille("M430 228Q450 240 478 222Q470 244 450 244Q434 242 430 228Z", "#5b2a44", 0) + oeilSecte(464, 296, 1.2);
  // au fond à gauche : le retardataire, la montre à la main
  const maigreD = "M144 286C112 300 104 350 104 410C102 480 96 540 92 594H238C238 530 230 470 224 408C222 350 208 300 178 286Z";
  const maigre =
    robe(maigreD, LIE, [[130, 350, 112, 588, 12, -5], [170, 350, 176, 590, 12, 0], [204, 380, 222, 588, 10, 4]], [300, 470, 230]) + ourlet([[92, 586], [164, 596], [238, 586]], 13) +
    capuchon("M156 92C196 98 224 142 222 198C220 248 200 288 158 292C118 290 98 252 98 200C98 160 112 128 130 104C126 86 130 70 142 58C142 74 148 86 156 92Z", courbe([[168, 142], [200, 168], [206, 212], [190, 254], [158, 268], [126, 248], [118, 206], [134, 160]]), LIE, [300, 260, 170]) +
    // un visage tout rond, éclairé par la vasque : il a compris qu'il était en retard
    feuille(courbe([[144, 168], [176, 160], [202, 184], [204, 220], [184, 254], [156, 260], [134, 236], [130, 196]]), "#e3dcb4", 1) + dans(courbe([[144, 168], [176, 160], [202, 184], [204, 220], [184, 254], [156, 260], [134, 236], [130, 196]]), feuille(disque(214, 226, 34, 44), "#c9efc4", 0)) + meches([[150, 164, 150, 190, 12, -4], [160, 162, 172, 186, 12, -4]], "#b5673f", 0) +
    [[156, 208, 13], [188, 208, 12]].map(([x, y, r]) => feuille(disque(x, y, r), "#fffdf0", 0) + feuille(disque(x + 2, y + 5, r * 0.44), "#2c1c38", 0)).join("") + feuille(fuseau(140, 192, 166, 184, 6, -2) + fuseau(178, 184, 202, 192, 6, -2), "#b5673f", 0) + volume(courbe([[174, 214], [186, 228], [178, 236], [166, 232]]), "#e9d3a2", { h: 1, dx: -2, dy: -2 }) + feuille(disque(174, 248, 7, 5), "#6b3148", 0) +
    membre([[206, 326], [236, 376], [196, 356]], [54, 50, 44], LIE, { h: 2 }) + pogne({ x: 184, y: 340, angle: 20, taille: 0.7, cote: 1, peau: "#e8cfa0" }) + chainette([[182, 316], [186, 300]], 3) + montre(176, 312, 25, { h: 2, heure: [-30, 0] });
  // devant à gauche : le tout petit, la capuche sur le nez, un cierge
  const petitD = "M96 440C58 456 48 510 40 602H180C174 510 160 456 126 440Z";
  const petit =
    robe(petitD, AUBERGINE, [[86, 490, 66, 598, 10, -4], [124, 490, 140, 598, 10, 4]], [280, 500, 180]) + ourlet([[42, 594], [108, 604], [178, 594]], 12) +
    volume("M112 330C156 336 178 380 172 424C168 456 142 470 106 468C68 466 46 446 48 412C50 366 74 334 90 318C92 304 100 294 112 290C108 306 108 320 112 330Z", AUBERGINE, { h: 2, dx: -6, dy: -6, t: 0.26 }) + feuille("M64 432C92 418 134 418 160 432C156 456 134 464 108 464C84 464 66 454 64 432Z", "#33254f", 1) + feuille("M72 444C94 434 134 434 154 444C146 462 128 466 110 466C92 466 78 460 72 444Z", "#e8b98f", 0) + feuille("M96 448Q112 460 130 447Q126 464 112 464Q100 462 96 448Z", "#7c3b4c", 0) + feuille(plaque(108, 451, 8, 6, 1), "#ffffff", 0) + ourlet([[62, 430], [110, 418], [162, 430]], 9) +
    lueur(192, 440, 50, "#ffe39a", 0.8) + volume(plaque(184, 470, 18, 60, 4), "#fff3df", { h: 1, dx: -3, dy: 0 }) + flamme(193, 470, 0.34, { h: 1 }) + membre([[146, 500], [168, 530], [186, 526]], [40, 36, 30], AUBERGINE, { h: 2 }) + pogne({ x: 194, y: 520, angle: 0, taille: 0.6, peau: "#e8b98f" });
  // devant à droite : de dos, une rustine sur la capuche, un livre à l'envers
  const dosD = "M470 446C434 458 418 500 412 604H596C592 506 566 458 528 446Z";
  const dos =
    robe(dosD, AUBERGINE, [[460, 500, 440, 600, 12, -4], [504, 490, 504, 600, 12, 0], [546, 500, 564, 600, 12, 4]], [330, 500, 170]) + ourlet([[414, 596], [504, 606], [594, 596]], 13) + volume("M492 326C540 330 568 372 562 420C558 462 532 480 496 480C456 480 430 458 432 416C434 372 458 330 492 326Z", AUBERGINE, { h: 3, dx: -6, dy: -6, t: 0.26 }) + dans("M492 326C540 330 568 372 562 420C558 462 532 480 496 480C456 480 430 458 432 416C434 372 458 330 492 326Z", lueur(420, 420, 60, VERT, 0.7)) + volume("M470 350C480 320 520 312 552 336C584 352 604 384 606 420C590 400 570 392 552 396C540 372 510 356 470 350Z", AUBERGINE, { h: 2, dx: -4, dy: -5, t: 0.26 }) + volume(disque(606, 426, 11), P.laiton, { h: 1, dx: -2, dy: -3 }) + plis([[490, 366, 492, 474, 7, 10]], sombre(AUBERGINE, 0.3)) + piece(536, 440, 0.9, 16, "#c98aa8") + ourlet([[442, 468], [496, 486], [552, 468]], 11) +
    membre([[446, 500], [410, 520], [398, 490]], [46, 42, 34], AUBERGINE, { h: 2 }) + poser(volume("M0 8C-20 -8 -40 -8 -54 2L-48 -34C-34 -42 -14 -40 0 -26C14 -40 34 -42 48 -34L54 2C40 -8 20 -8 0 8Z", "#b85b6d", { h: 2, dx: 0, dy: -4 }) + feuille("M0 0C-16 -14 -34 -14 -47 -6L-42 -34C-30 -40 -14 -38 0 -26C14 -38 30 -40 42 -34L47 -6C34 -14 16 -14 0 0Z", "#f4ffe8", 1), 392, 470, 188, 0.86);
  return monter([
    ["ombre", solOmbre(320, 300)], ["aura", poser(fumee, 46, 24, 0, 0.9)], ["arriere", pretre + maigre], ["corps", feuV + vasque], ["avant", petit + dos + miettes([[230, 420, 5], [370, 400, 5], [262, 340, 4], [340, 440, 4], [210, 330, 4]], "#d8ffe4", 0)],
  ]);
}
