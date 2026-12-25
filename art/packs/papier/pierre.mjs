// Pierre, le jeune charpentier : la cape bleu-gris « à toute épreuve », le marteau hérité, la pluie qui le suit.
// Le visage est le même partout ; chaque apparence change les cheveux (un peu), la tenue, l'arme et le fond.
import {
  P, bandage, barbe, brasLeve as bras, bourrelet, calques, capeAuVent, clair, coiffure, col, cou, couture, dans, dechirure, disque, eclair, eclat, feuille, fil, galon, gloire, goutte, lame, meches, mix, montre, nuage, pansDeCape, paume, piece, plaque, poser, rivet, rouage, ruban, sangle, sombre, theatre, tissu, visage, volume,
} from "./style.mjs";

const CAPE = "#7492bd";
const CHEVEUX = "#7a4a34";
const BARBE = mix(CHEVEUX, P.peauClaire, 0.16); // courte : la peau l'éclaircit
const FER = "#7484a8";

// ---------------------------------------------------------------------------------------------------
// La tête
// ---------------------------------------------------------------------------------------------------

/** Mèches : couchées par le vent, ou soulevées par l'orage. Rend { nuque, dessus }. */
const coiffures = {
  vent: () => coiffure("vent", CHEVEUX),
  orage: () => ({
    nuque: meches(
      [[-40, -20, -118, -52, 50, -10], [-40, -50, -112, -112, 54, -12], [-24, -70, -70, -158, 52, -10], [0, -80, -8, -176, 52, -8], [26, -76, 54, -164, 48, 8], [44, -56, 102, -120, 46, 10], [48, -30, 104, -62, 36, 8], [-46, 6, -100, 2, 38, -6]],
      sombre(CHEVEUX, 0.34), 2, [disque(-2, -36, 72, 76)],
    ),
    dessus:
      meches(
        [[-44, -56, -108, -84, 40, -10], [-32, -80, -86, -138, 44, -10], [-10, -92, -34, -168, 44, -8], [16, -94, 26, -166, 42, 6], [38, -84, 82, -138, 38, 8], [-58, -28, -98, -30, 28, -6], [54, -56, 92, -88, 28, 6]],
        CHEVEUX, 2, ["M62 -30C76 -84 42 -116 -6 -115C-56 -114 -82 -78 -77 -28C-76 -8 -71 8 -65 18C-62 2 -62 -14 -57 -30C-50 -46 -34 -56 -20 -52C-8 -66 8 -60 16 -54C28 -64 50 -54 62 -30Z"],
      ) +
      // les pointes blanchies par la foudre, découpées en dents d'éclair
      [[-32, -80, -86, -138, 44, -10], [-10, -92, -34, -168, 44, -8], [16, -94, 26, -166, 42, 6], [-44, -56, -108, -84, 40, -10], [38, -84, 82, -138, 38, 8]].map((m, i) => pointe(m, i % 2 ? "#ffffff" : "#dbe6ff")).join("") +
      feuille(lame(6, -96, -4, -40, 24, -8), CHEVEUX, 1) +
      feuille(lame(-26, -92, -40, -42, 26, 9), clair(CHEVEUX, 0.12), 1) + feuille(lame(38, -92, 44, -40, 24, -8), clair(CHEVEUX, 0.12), 1),
  }),
};

/** Le bout d'une mèche, d'une autre couleur, coupé en zigzag. */
function pointe(m, couleur) {
  const [x0, y0, x1, y1] = m;
  const vers = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const l = Math.hypot(x1 - x0, y1 - y0);
  return dans(lame(...m), poser(feuille(`M${l * 0.36} -40L${l * 0.52} -13L${l * 0.38} -4L${l * 0.56} 6L${l * 0.4} 13L${l * 0.5} 40H${l + 20}V-40Z`, couleur, 1), x0, y0, vers));
}

/** Chaque voie a son humeur : brun (sourcils froncés ou levés, [gauche, droite] possible), ySourcils, ouvert (les yeux), sourire (type de bouche) et lBouche. */
function tete({ wounded, coiffe = "vent", regard = {}, brun = 1.5, ySourcils = -22, ouvert = [0.88, 0.88], sourire = "paisible", lBouche = 20 }) {
  const v = visage({
    forme: "large", tour: 0.42, teint: P.peauClaire, joues: 0.55,
    yeux: { iris: "#5c9a55", h: 11.5, l: 16, ouvert: wounded ? [0.3, 0.8] : ouvert, ...regard },
    sourcils: { couleur: sombre(CHEVEUX, 0.3), e: 10.5, incline: wounded ? [-6, -4] : brun, arc: 6, y: wounded ? -19 : ySourcils },
    nez: "droit", bouche: false,
  });
  const poil = barbe({ type: "courte", couleur: BARBE, axe: v.axe, b: { type: wounded ? "neutre" : sourire, l: wounded ? 20 : lBouche } });
  const { nuque, dessus } = coiffures[coiffe]();
  return { tete: nuque + v.oreille + v.peau + poil + v.traits, cheveux: dessus };
}

// ---------------------------------------------------------------------------------------------------
// Morceaux communs
// ---------------------------------------------------------------------------------------------------

/** Le long marteau hérité, manche en (0, 0), tête en haut. */
const marteau = () =>
  volume(plaque(-10, -250, 20, 330, 7), P.bois, { h: 2, dx: -4, dy: 0, t: 0.28 }) +
  feuille(plaque(-12, -196, 24, 10, 3) + plaque(-12, -181, 24, 5, 2), P.laiton, 1) +
  poser(
    volume("M-62 -27H34L66 -14V14L34 27H-62Q-68 27 -68 21V-21Q-68 -27 -62 -27Z", FER, { h: 3, dx: -5, dy: -6, t: 0.32 }) +
      feuille(plaque(-74, -32, 22, 64, 6), P.laiton, 1) + feuille(plaque(14, -31, 14, 62, 4), P.laiton, 1) + feuille(plaque(-14, -34, 28, 68, 5), sombre(P.laiton, 0.14), 1) +
      rouage(0, 0, 15, { dents: 8, h: 1, couleur: clair(P.laiton, 0.3) }) + rivet(-63, -20) + rivet(-63, 20),
    0, -262, 0, 1.08,
  );

/** L'énorme marteau à piston de la voie du Marteau. */
const marteauPiston = () =>
  volume(plaque(-13, -240, 26, 330, 8), sombre(P.bois, 0.12), { h: 2, dx: -5, dy: 0, t: 0.28 }) + feuille(plaque(-16, -150, 32, 12, 3) + plaque(-16, -132, 32, 6, 2), P.laiton, 1) +
  poser(
    nuage(38, -86, 0.36, { couleur: "#fff6ea", h: 1 }) + feuille(plaque(28, -76, 14, 26, 3), P.cuivre, 1) +
      feuille(plaque(-74, -30, 44, 14, 4) + plaque(-74, -7, 44, 14, 4) + plaque(-74, 16, 44, 14, 4), clair(FER, 0.4), 1) +
      volume(plaque(-104, -58, 38, 116, 9), P.laiton, { h: 3, dx: -6, dy: -5, t: 0.26 }) + rivet(-86, -44, 5) + rivet(-86, 44, 5) + rivet(-86, 0, 5) +
      volume(plaque(-44, -50, 92, 100, 12), FER, { h: 3, dx: -6, dy: -7, t: 0.32 }) + feuille(plaque(-36, -54, 12, 108, 3) + plaque(30, -54, 12, 108, 3), P.cuivre, 1) +
      volume("M48 -40H70C96 -36 104 -18 104 0C104 18 96 36 70 40H48Z", P.cuivre, { h: 2, dx: -5, dy: -7, t: 0.26 }) + feuille(ruban([[60, 38], [58, 66], [20, 72], [4, 48]], 9), P.cuivre, 1) +
      montre(3, 0, 25, { h: 1, heure: [40, 130] }),
    0, -226,
  );

/** Le paratonnerre de la voie de la Tempête. */
const paratonnerre = () =>
  volume(plaque(-9, -250, 18, 340, 6), P.bois, { h: 2, dx: -4, dy: 0, t: 0.3 }) +
  feuille([-176, -164, -152, -140, -128].map((yy) => plaque(-15, yy, 30, 8, 4)).join(""), P.cuivre, 1) +
  volume("M-10 -262L0 -372L10 -262Z", clair(P.cuivre, 0.25), { h: 2, dx: -3, dy: 0 }) + volume(disque(0, -318, 10), P.laiton, { h: 1, dx: -2, dy: -2 }) +
  volume(plaque(-46, -276, 92, 56, 12), P.cuivre, { h: 3, dx: -6, dy: -6, t: 0.28 }) + feuille(plaque(-34, -280, 9, 64, 3) + plaque(-20, -280, 9, 64, 3) + plaque(11, -280, 9, 64, 3) + plaque(25, -280, 9, 64, 3), P.laiton, 1) +
  volume(disque(-60, -248, 17), P.laiton, { h: 2, dx: -3, dy: -4 }) + volume(disque(60, -248, 17), P.laiton, { h: 2, dx: -3, dy: -4 });

/** La bannière du Bâtisseur : la goutte, emblème de sa troupe. */
const banniere = () =>
  volume(plaque(-7, -300, 14, 390, 6), P.bois, { h: 2, dx: -3, dy: 0, t: 0.28 }) + volume("M0 -330L12 -306L0 -292L-12 -306Z", P.laiton, { h: 1, dx: -3, dy: -2 }) +
  tissu("M4 -288C40 -300 70 -276 112 -286L98 -240L114 -196C74 -184 44 -210 4 -196Z", CAPE, [[40, -290, 36, -204, 16, 4], [84, -282, 80, -194, 14, 5, true]], { h: 3 }) +
  feuille(ruban([[4, -204], [44, -214], [74, -197], [110, -204]], 6), P.laiton, 1) + goutte(54, -244, 1.35, { couleur: "#fff3df" }) + feuille(plaque(-10, -292, 20, 8, 3) + plaque(-10, -200, 20, 8, 3), P.laiton, 1);

/** Le petit fil à plomb de laiton. */
const filAPlomb = (x, y0, y1) => `<path d="M${x} ${y0}V${y1}" stroke="${P.creme}" stroke-width="2"/>` + volume(`M${x - 8} ${y1}H${x + 8}L${x + 9} ${y1 + 10}L${x} ${y1 + 32}L${x - 9} ${y1 + 10}Z`, P.laiton, { h: 1, dx: -3, dy: -2 });
const pluie = (liste, couleur) => liste.map(([x, y, s]) => fil(x, -10, y - 14 * s) + goutte(x, y, s, { couleur })).join("");
const perles = (liste) => liste.map(([x, y, s]) => goutte(x, y, s, { h: 0, couleur: "#a9d6f7" })).join("");

const broche = (x = 256, y = 372, s = 1) => poser(volume(disque(0, 0, 19), P.laiton, { h: 1, dx: -2, dy: -2.5 }) + goutte(0, -1, 0.8), x, y, 0, s);

// ---------------------------------------------------------------------------------------------------
// Les quatre apparences : { fond, cape, corps, tenue, tete (options), accessoire, arme }
// ---------------------------------------------------------------------------------------------------

const APPARENCES = {
  base: ({ wounded, elite }) => {
    const chemise = tissu("M180 340L256 404L332 340L372 530H140Z", P.lin, [[250, 400, 236, 520, 18, 4]], { h: 1 });
    const tablier = tissu("M196 436Q256 452 316 436L340 530H172Z", P.cuir, [], { h: 1 }) + sangle([[166, 366], [200, 420], [236, 520]], 20) + sangle([[346, 366], [312, 420], [276, 520]], 20);
    const galons = elite ? galon([[210, 356], [180, 390], [168, 450], [164, 530]], 8) + galon([[304, 356], [336, 390], [350, 450], [355, 530]], 8) : "";
    return {
      fond: theatre({ couleurs: ["#fff4de", "#ffe2c4", "#fbc7a8", "#dfa7b8", "#a99ccd", "#7488bd"], graine: 2 }) + pluie([[96, 130, 0.8], [150, 74, 0.6], [206, 48, 0.9], [326, 44, 0.7]]),
      cape: capeAuVent(sombre(CAPE, 0.24)),
      corps: cou(),
      tenue: chemise + tablier + filAPlomb(214, 400, 440) + pansDeCape(CAPE) + galons + perles([[126, 392, 0.34], [98, 440, 0.42], [164, 430, 0.3], [410, 402, 0.36], [440, 452, 0.42]]) + col(clair(CAPE, 0.12), elite) + broche() + (wounded ? dechirure(104, 424, 1.55, 28, sombre(CAPE, 0.5)) + piece(424, 424, 1, 14, clair(CAPE, 0.35)) : ""),
      tete: {},
      arme: poser(marteau(), 350, 400, 13) + bras(341, 438),
    };
  },

  marteau: ({ wounded, elite }) => {
    const plastron = "#b06a48";
    const plaqueEpaule = (d, t) => volume(d, elite ? clair(P.laiton, t + 0.12) : clair(P.laiton, t), { h: 2, dx: -6, dy: -7, t: 0.26 });
    const epauliere =
      plaqueEpaule("M44 470C38 440 48 416 62 404L190 420C196 440 192 466 180 486Z", -0.0) + plaqueEpaule("M40 432C38 396 58 372 78 366L200 388C206 410 200 430 190 444Z", 0.05) +
      plaqueEpaule("M50 398C54 344 104 312 156 324C194 334 208 362 204 398C160 380 96 378 50 398Z", 0.1) +
      [[70, 372], [104, 356], [142, 352], [178, 366]].map(([x, y]) => rivet(x, y, 5)).join("") + (elite ? eclat(118, 340, 0.1) : "");
    return {
      fond: theatre({ couleurs: ["#fff3d6", "#ffdfa8", "#ffbd8a", "#ee8f7c", "#c76f86", "#7f5f98"], motif: "rouages", graine: 5, soleil: "#fffbe9" }) + pluie([[104, 104, 0.7], [160, 58, 0.6]]),
      cape: tissu("M210 306C170 320 116 316 78 296C56 286 34 292 18 306C38 312 44 326 40 344C30 346 20 354 14 366C40 372 46 390 60 420L240 440H400L472 420C468 390 452 372 418 358C384 344 340 326 312 312Z", sombre(CAPE, 0.14), [[186, 326, 40, 312, 20, 8], [180, 344, 30, 360, 20, 8]], { h: 3 }),
      corps: volume("M96 410C120 360 180 342 256 342C332 342 404 356 440 408L470 530H60Z", P.lin, { h: 2 }) + cou(P.peauClaire, 8),
      tenue:
        tissu("M172 372L214 366L256 410L298 366L340 372C356 420 360 470 358 530H154C152 470 156 420 172 372Z", plastron, [[256, 416, 256, 530, 10, 0]], { h: 2 }) +
        feuille("M330 372C372 362 414 372 432 398L418 440C392 420 362 412 344 412Z", sombre(plastron, 0.12), 1) + sangle([[196, 366], [256, 430], [330, 510]], 24, { boucle: 1 }) + couture("M172 392Q160 450 164 520M342 392Q352 450 350 520") +
        epauliere + broche(214, 372, 0.9) + (wounded ? dechirure(296, 456, 1.3, -30, sombre(plastron, 0.5)) + piece(396, 400, 0.8, 18, clair(plastron, 0.3)) : ""),
      tete: { brun: 9, ySourcils: -17, ouvert: [0.72, 0.72], sourire: "fier", lBouche: 23 }, // décidé, mâchoire serrée
      decale: -14,
      arme: poser(marteauPiston(), 376, 396, 10, 0.9) + bras(362, 436, { angle: 10, taille: 1.28, manche: P.lin, bracelet: P.cuivre, main: P.laiton }),
    };
  },

  tempete: ({ wounded, elite }) => {
    const n = ["#5b64a3", "#7680bd", "#9aa3d6"];
    const etincelle = "#fff2a0";
    return {
      fond: theatre({ couleurs: ["#fffbe0", "#ffeeb4", "#d9c8f2", "#ab9fe0", "#7f83cf", "#5562ab"], graine: 9, soleil: "#ffffff" }) + eclair(148, 96, 0.8, { angle: 14, couleur: "#fff0a8" }),
      cape: bourrelet([[60, 352], [100, 326], [150, 318], [30, 396], [22, 440], [440, 356], [400, 330], [350, 322], [478, 400], [488, 446], [256, 400], [160, 400], [350, 400], [60, 420], [440, 420], [100, 480], [400, 480], [250, 480], [170, 480], [330, 480]], [38, 54], n[0], { h: 3, graine: 4 }),
      corps: cou(),
      tenue:
        tissu("M176 344L256 410L336 344L360 530H150Z", "#e8e4f4", [[250, 404, 240, 520, 18, 4]], { h: 1 }) + sangle([[338, 372], [270, 440], [206, 530]], 20, { boucle: 1 }) +
        bourrelet([[168, 356], [126, 374], [88, 402], [66, 440], [58, 484], [146, 410], [110, 440], [90, 490], [140, 456], [136, 510], [120, 410]], [32, 42], n[1], { graine: 7 }) + bourrelet([[346, 356], [386, 372], [424, 400], [448, 438], [456, 484], [366, 410], [402, 440], [424, 490], [372, 456], [378, 510], [394, 404]], [32, 42], n[1], { graine: 8 }) +
        bourrelet([[180, 332], [168, 362], [208, 378], [256, 388], [304, 378], [344, 362], [332, 332]], [27, 34], n[2], { graine: 3 }) + (elite ? galon([[196, 384], [256, 404], [318, 384]], 8) : "") + broche(256, 390, 1) +
        eclair(128, 462, 0.62, { angle: 8, h: 1 }) + eclair(414, 440, 0.55, { angle: -12, h: 1 }) + (wounded ? dechirure(306, 456, 1.3, -24, "#a9a6cc") + piece(214, 450, 0.8, 10, n[2]) : ""),
      tete: { coiffe: "orage", regard: { iris: "#58c8f2", lueur: true, h: 13 }, ouvert: [1, 1], brun: [1, -1], ySourcils: -31, sourire: "ouverte", lBouche: 14 }, // il parle à l'orage
      accessoire:
        tissu("M66 366L118 350L150 420Q110 448 74 428Z", "#e8e4f4", [[96, 372, 112, 430, 12, 3]], { h: 2 }) + volume("M70 352L112 340L120 362L74 376Z", P.cuir, { h: 1, dx: -3, dy: -3 }) + paume({ x: 84, y: 318, angle: -14, taille: 1.22 }) +
        bourrelet([[78, 436], [112, 428], [142, 416], [50, 420]], [28, 32], n[1], { graine: 2 }) +
        eclair(46, 236, 0.5, { angle: -34, couleur: etincelle, h: 1 }) + eclair(104, 216, 0.74, { angle: 18 }) + eclat(74, 262, 17),
      arme: poser(paratonnerre(), 364, 406, 9) + eclair(446, 100, 0.6, { angle: -30, h: 1 }) + eclair(366, 84, 0.42, { angle: 34, couleur: etincelle, h: 1 }) + bras(358, 440, { angle: 9, manche: "#e8e4f4" }),
    };
  },

  batisseur: ({ wounded, elite }) => {
    const drap = "#4f7f92";
    const plan = (x, y, a, c) => poser(volume(plaque(-13, -110, 26, 190, 6), c, { h: 2, dx: -5, dy: 0, t: 0.2 }) + feuille(disque(0, -108, 13, 6), sombre(c, 0.2), 0) + feuille(disque(0, -108, 7, 3), sombre(c, 0.45), 0) + feuille(plaque(-14, -40, 28, 9, 2), P.rouge, 1), x, y, a);
    const revers = (s) =>
      poser(tissu("M-40 -58C-58 -40 -84 -28 -92 -14L-70 26L-84 34L-6 118L-2 60C-10 20 -26 -20 -40 -58Z", clair(drap, 0.14), [], { h: 2 }), 256, 366, 0, [s, 1]);
    return {
      fond: theatre({ couleurs: ["#fffce9", "#fff0c4", "#ffdc9f", "#c9d9a9", "#8cc0b4", "#5d96a8"], graine: 14 }) + pluie([[150, 62, 0.8], [104, 104, 0.6]]),
      cape: plan(104, 300, -20, "#f7ecd2") + plan(146, 280, -8, "#dfeaf0") + plan(76, 326, -32, "#ffe9c2"),
      corps: tissu("M206 316C160 334 96 340 64 380C38 416 30 470 26 530H488C484 470 476 416 450 380C418 340 352 334 308 316Z", drap, [[118, 380, 84, 520, 24, -10], [398, 380, 432, 520, 24, 10], [84, 388, 50, 480, 14, -8, true]], { h: 3 }) + cou(),
      tenue:
        tissu("M206 356L256 372L306 356L300 530H214Z", "#fff1dc", [], { h: 1 }) + tissu("M222 420L256 440L290 420L296 530H216Z", "#d98b63", [], { h: 1 }) + [456, 484].map((y) => rivet(256, y, 5)).join("") +
        volume("M218 348C230 362 282 362 296 348L284 380L300 420L256 444L214 420L230 380Z", "#fff8ea", { h: 1, dx: -4, dy: -4 }) + revers(1) + revers(-1) + broche(256, 382, 0.82) +
        [[182, 470], [178, 500], [330, 470], [334, 500]].map(([x, y]) => rivet(x, y, 6)).join("") +
        (elite ? galon([[166, 354], [188, 392], [174, 402], [250, 484]], 6) + galon([[346, 354], [324, 392], [338, 402], [262, 484]], 6) + volume("M50 396C62 364 104 342 146 342C142 372 106 398 50 396Z", P.laiton, { h: 2 }) + volume("M464 396C452 364 410 342 368 342C372 372 408 398 464 396Z", P.laiton, { h: 2 }) : "") +
        // le compas de laiton, dans la poche
        poser(volume("M-4 -6L-22 74L-14 72L4 2Z", P.laiton, { h: 1, dx: -2, dy: -1 }) + volume("M4 -6L22 74L14 72L-4 2Z", P.laiton, { h: 1, dx: -2, dy: -1 }) + volume(disque(0, -8, 12), P.laiton, { h: 1, dx: -2, dy: -2 }) + rivet(0, -8, 4), 152, 408, 14) +
        (wounded ? dechirure(96, 446, 1.35, 26, sombre(drap, 0.5)) + piece(420, 440, 0.9, 12, clair(drap, 0.35)) : ""),
      tete: { brun: [2, -2], ySourcils: -26, ouvert: [0.76, 0.76], sourire: "franc", lBouche: 22 }, // on a envie de le suivre
      lunettes: true,
      arme: poser(banniere(), 362, 400, 7) + bras(360, 440, { angle: 7, manche: drap, bracelet: "#fff1dc" }),
    };
  },
};

/** Lunettes d'atelier relevées sur les cheveux (repère de la tête). */
const lunettes = () =>
  feuille(ruban([[-78, -44], [-40, -76], [8, -88], [52, -80], [68, -52]], 13), P.cuirSombre, 1) +
  [[-22, -84, -14], [30, -90, 4]].map(([x, y, a]) => poser(volume(disque(0, 0, 25, 22), P.laiton, { h: 2, dx: -3, dy: -3 }) + feuille(disque(0, 0, 17, 14.5), "#9fd3e2", 0) + feuille(lame(-10, 6, 4, -11, 8, -3), "#eafaff", 0), x, y, a)).join("");

export function pierre({ skin = "base", wounded = false, elite = false } = {}) {
  const a = (APPARENCES[skin] ?? APPARENCES.base)({ wounded, elite });
  const t = tete({ wounded, ...a.tete });
  const cx = 252 + (a.decale ?? 0);
  const pose = wounded ? [cx, 220, -7, 1.1] : elite ? [cx, 206, 1, 1.1] : [cx, 212, -2, 1.1];
  return calques([
    ["fond", a.fond],
    ["aura", elite && gloire({ cx, cy: 200 })],
    ["cape", a.cape],
    ["corps", a.corps],
    ["tenue", a.tenue],
    ["tete", poser(t.tete, ...pose)],
    ["cheveux", poser(t.cheveux + (a.lunettes ? lunettes() : ""), ...pose)],
    ["accessoire", a.accessoire],
    ["arme", a.arme],
    ["blessure", wounded && poser(bandage({}), ...pose)],
    ["eclat", elite && eclat(120, 96, 16) + eclat(92, 250, 10) + eclat(404, 300, 13)],
  ], { wounded });
}
