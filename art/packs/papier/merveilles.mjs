// Les adversaires qu'on n'abat pas : le cerf blanc, la statue voilée, le chantier.
import {
  P, chainette, clair, collage, courbe, couture, croissant, dans, disque, eclat, feuille, fuseau, herbe, lame, meches, montre, paume, plaque, poing, poser, rivet, rocher, rouage, ruban, sombre, tissu, visage, volume, eclair,
} from "./style.mjs";
import { boudin, cercle, fissure, lueur, membre, miettes, monter, pelage, plis, solOmbre } from "./bestiaire.mjs";

/** Le cerf blanc : des bois comme un arbre d'hiver, une constellation sur le flanc, la corde des braconniers au cou. */
export function cerf() {
  const BLANC = "#f4f1fb";
  const LILAS = "#cfc8ea";
  const BOIS = "#e6bd7a";
  const SABOT = "#6a5a95";
  const sabot = (x, y, a = 0) => poser(volume("M-13 -20H10L17 0H-19Z", SABOT, { h: 1, dx: -3, dy: -2 }) + feuille(fuseau(-1, -18, -3, 0, 4, 0), sombre(SABOT, 0.5), 0), x, y, a);
  const patteC = (pts, e, c, s) => sabot(...s) + membre(pts, e, c, { h: 2, dx: -5, dy: -2, t: 0.18 });
  const loin = patteC([[230, 420], [186, 470], [172, 512], [194, 548]], [62, 36, 22, 16], LILAS, [204, 574, -26]) + patteC([[500, 408], [510, 470], [538, 516], [528, 574]], [90, 48, 24, 17], LILAS, [526, 602]);
  const corpsD = courbe([[92, 240], [106, 218], [146, 184], [182, 158], [214, 178], [240, 232], [276, 288], [330, 316], [404, 322], [470, 312], [512, 336], [526, 392], [506, 440], [444, 446], [374, 444], [304, 462], [246, 462], [206, 420], [182, 356], [174, 300], [170, 262], [146, 258], [112, 262], [94, 254]]);
  const constellation = (() => {
    const pts = [[318, 372], [352, 348], [392, 366], [424, 344], [462, 360], [440, 398], [386, 410]];
    return `<path d="M${pts.map((p) => p.join(" ")).join("L")}Z" fill="none" stroke="#e7b95f" stroke-width="2" opacity=".85"/>` + pts.map(([x, y], i) => eclat(x, y, i % 3 ? 7 : 11, "#f2c25e", 0)).join("");
  })();
  const pres = patteC([[474, 396], [456, 460], [488, 512], [474, 574]], [118, 60, 28, 20], BLANC, [472, 602]) + patteC([[268, 430], [256, 490], [256, 530], [254, 574]], [84, 42, 26, 20], BLANC, [252, 602]);
  const queue = meches([[512, 340, 560, 366, 28, -8], [512, 346, 548, 396, 26, -6]], BLANC, 2);
  const corps = volume(corpsD, BLANC, { h: 3, dx: -9, dy: -10, t: 0.2 });
  // le poitrail : une fraise de givre
  const fraise = pelage([[196, 218, 152, 336, 28, 8], [206, 246, 160, 384, 32, 10], [222, 284, 180, 438, 36, 12], [244, 320, 212, 480, 38, 10], [266, 346, 250, 486, 34, 4]], LILAS, 2) + pelage([[202, 226, 170, 322, 20, 6], [214, 256, 182, 372, 24, 8], [232, 292, 202, 420, 28, 9], [256, 326, 234, 456, 28, 7]], "#ffffff", 1);
  const oreille = (pts, c, h = 2) => volume(lame(...pts), c, { h, dx: -3, dy: -4 });
  const tete =
    oreille([176, 178, 132, 142, 30, 8], LILAS, 1) + feuille(courbe([[92, 240], [104, 220], [118, 224], [120, 244], [106, 256], [94, 252]]), "#8d7fb8", 0) + feuille(disque(101, 236, 4, 3), "#4d3f78", 0) + feuille(fuseau(98, 252, 140, 250, 4, 5), "#8d7fb8", 0) +
    feuille("M134 213C138 200 158 197 168 211C160 224 142 226 134 213Z", "#43306b", 0) + feuille(disque(151, 213, 7.5), "#8d6fd0", 0) + feuille(disque(150, 213, 4.4), "#2c1c38", 0) + feuille(disque(147, 209, 2.6), "#ffffff", 0) + feuille(lame(164, 208, 182, 206, 6, 3) + lame(160, 204, 176, 196, 5, 3), "#43306b", 0) + feuille(fuseau(132, 194, 168, 194, 6, -5), LILAS, 0) + feuille(disque(158, 238, 13, 8), "#f0b7c4", 0, 'opacity=".6"') +
    oreille([200, 180, 268, 172, 36, -10], BLANC) + feuille(lame(206, 180, 250, 174, 16, -6), "#eebccb", 0);
  // les bois
  const branche = (base, tiges, c, h) => collage([boudin(...base), ...tiges.map((t) => lame(...t))].map((d) => feuille(d, c, 0)).join(""), h) + feuille(ruban(base[0].map(([x, y]) => [x - 3, y - 2]), base[1].map((e) => e * 0.3)), clair(c, 0.4), 0);
  const boisLoin = branche([[[172, 162], [150, 124], [108, 104], [76, 66], [82, 26]], [20, 19, 16, 12, 5]], [[150, 122, 160, 70, 18, 8], [116, 106, 66, 118, 16, -8], [94, 88, 34, 78, 15, -8], [80, 60, 40, 30, 13, 4], [120, 108, 122, 60, 14, 4]], sombre(BOIS, 0.14), 2);
  const boisPres = branche([[[186, 160], [208, 116], [262, 98], [306, 62], [312, 16]], [24, 22, 18, 13, 5]], [[206, 118, 196, 58, 20, -8], [240, 104, 250, 44, 17, -6], [262, 98, 326, 116, 17, 10], [290, 78, 356, 72, 15, 8], [308, 48, 346, 18, 13, -4], [276, 90, 282, 40, 13, -4]], BOIS, 2);
  const bourgeons = [[196, 56], [250, 42], [326, 116], [356, 72], [346, 18], [312, 14], [160, 68], [66, 118], [34, 78], [40, 30], [82, 24], [122, 58]].map(([x, y], i) => (i % 3 === 1 ? eclat(x, y, 13, "#fffbe8", 1) : feuille(disque(x, y, 6.5) + disque(x + 7, y - 5, 4.5), i % 2 ? "#a9e0cf" : "#f6b7c8", 1))).join("");
  const pend = (x, y, l, quoi) => `<path d="M${x} ${y}V${y + l}" stroke="#fff3df" stroke-width="2" opacity=".85"/>` + quoi(x, y + l);
  const pendeloques = pend(326, 116, 38, (x, y) => rouage(x, y + 13, 14, { dents: 9, h: 1 })) + pend(356, 72, 58, (x, y) => croissant(x, y + 13, 12, "#ffe9b0")) + pend(66, 118, 34, (x, y) => rouage(x, y + 11, 11, { dents: 8, h: 1 }));
  // la corde, rompue
  const corde = (pts, e = 15) => feuille(ruban(pts, e), "#b98352", 2) + couture(courbe(pts, false), "#f0cd98", 4);
  const licol = corde([[170, 300], [204, 330], [246, 326], [272, 288]]) + corde([[214, 330], [226, 370], [206, 412], [222, 446]], 13) + meches([[222, 444, 212, 474, 8, 2], [222, 444, 226, 478, 8, 0], [222, 444, 238, 470, 8, -2]], "#d8aa74", 1) + poser(feuille("M-11 -6V-18A11 11 0 0 1 11 -18V-14H5V-18A5 5 0 0 0 -5 -18V-6Z", P.acier, 1) + volume(plaque(-17, -8, 34, 28, 6), P.laiton, { h: 2, dx: -2, dy: -3 }) + feuille(`${disque(0, 4, 4)}M-2.500 4H2.500L4 14H-4Z`, P.nuit, 0), 212, 336, 12);
  const sol = volume(courbe([[90, 606], [150, 588], [260, 592], [380, 586], [500, 590], [580, 606], [330, 616]]), "#a9c3c0", { h: 1, dx: 0, dy: -5 }) + herbe(140, 604, 0.8, "#7fa9a4") + herbe(396, 608, 0.75, "#7fa9a4") + herbe(566, 606, 0.7, "#7fa9a4") + [[320, 600], [346, 606], [108, 604], [430, 602]].map(([x, y], i) => feuille(plaque(x - 2, y - 16, 4, 16, 1), "#7fa9a4", 0) + feuille(disque(x, y - 20, 7, 6), i % 2 ? "#ffffff" : "#f6b7c8", 1)).join("");
  return monter([
    ["aura", lueur(300, 330, 320, "#ffffff", 0.5)], ["ombre", solOmbre(340, 250)], ["arriere", boisLoin + loin + queue + sol], ["corps", corps + constellation + pres], ["tete", fraise + tete + boisPres + bourgeons + pendeloques], ["accessoire", licol], ["avant", miettes([[60, 200, 4], [420, 200, 5], [560, 270, 4], [470, 250, 3], [390, 150, 4], [20, 330, 4]], "#ffffff", 0) + eclat(440, 170, 12, "#ffffff") + eclat(584, 330, 9, "#ffffff") + eclat(56, 420, 10, "#ffffff")],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** La statue voilée : le drap glisse, le plâtre se fend, et dessous elle est en or. */
export function statue() {
  const PLATRE = "#efe5ee";
  const OR = "#f1bd4c";
  const VOILE = "#8c92d8";
  const MARBRE = "#6a70b4";
  const socle =
    volume(plaque(140, 566, 390, 40, 5), MARBRE, { h: 3, dx: -5, dy: -7 }) + volume(plaque(170, 526, 330, 46, 5), clair(MARBRE, 0.12), { h: 2, dx: -5, dy: -6 }) + [0, 1, 2, 3, 4].map((i) => (i === 2 ? croissant(335, 549, 14, "#ffe2a0") : rouage(207 + i * 64, 549, 14, { dents: 10, h: 1 }))).join("");
  // le corps : une longue robe à plis
  const robe = "M262 270C224 290 214 330 226 384C234 430 214 480 200 530H470C462 480 440 430 446 384C454 330 446 290 408 270Z";
  const corps = volume(robe, PLATRE, { h: 3, dx: -9, dy: -5, t: 0.2, dessus: [[290, 330, 250, 530, 22, -12], [330, 340, 316, 530, 20, -6], [380, 330, 392, 530, 24, 8], [420, 350, 440, 530, 18, 6]].map((f) => feuille(fuseau(...f), sombre(PLATRE, 0.13), 0)).join("") }) + feuille(ruban([[232, 392], [290, 412], [350, 412], [444, 386]], 17), OR, 1) + rouage(330, 412, 21, { dents: 12, moyeu: 0, h: 2 }) + croissant(331, 412, 9, "#fff3c4", 0);
  // l'or, là où le plâtre est tombé
  const trouA = "M338 262L352 286L342 306L362 326L352 350L376 366L370 392L396 380L404 400L424 384L436 396L446 384C454 340 448 300 420 274L384 258Z";
  const trouB = "M236 446L252 436L262 456L282 460L274 482L296 500L286 514L298 530H202C210 500 222 476 228 452Z";
  const trou = (d) => feuille(d, sombre(PLATRE, 0.45), 0) + poser(feuille(d, OR, 0), 0, 0) + dans(d, feuille(fuseau(360, 370, 420, 290, 16, 0) + fuseau(240, 520, 280, 446, 14, 0), "#fff0b0", 0));
  const bris = (d) => `<path d="${d}" fill="none" stroke="${clair(PLATRE, 0.6)}" stroke-width="4" stroke-linejoin="round"/>`;
  const or = lueur(390, 330, 90, "#ffd76a", 0.8) + lueur(268, 486, 80, "#ffd76a", 0.8) + trou(trouA) + trou(trouB) + bris(trouA) + bris(trouB) + fissure([[352, 350], [334, 356], [330, 374], [312, 384]], 5, "#d99a35") + fissure([[296, 500], [322, 492], [334, 510], [356, 500], [366, 514]], 5, "#d99a35") + fissure([[262, 456], [268, 436], [286, 430]], 4, "#d99a35");
  // la tête : le même visage, deux fois
  const pose = [322, 176, -4, 1.0];
  const traits = (teint, plus) => ({ teint, forme: "ovale", tour: -0.32, nez: "droit", joues: 0, sourcils: { couleur: sombre(teint, 0.22), e: 6, l: 40, arc: 9, incline: 1, y: -26, h: 1 }, bouche: { type: "paisible", l: 17, levre: sombre(teint, 0.16), trait: sombre(teint, 0.5) }, ...plus });
  const platre = visage(traits(PLATRE, { yeux: { ouvert: [0, 0], trait: sombre(PLATRE, 0.55), l: 18, h: 13 } }));
  const dore = visage(traits(OR, { yeux: { ouvert: [1, 1], iris: "#ffe27a", lueur: true, l: 18, h: 13, cils: 0.5, trait: "#8a5426" } }));
  const casse = "M-14 -130L0 -96L-16 -72L4 -48L-12 -24L6 0L-8 22L10 38L2 58L18 76L12 130H130V-130Z";
  const cheveux = feuille(disque(0, -30, 74, 78), sombre(PLATRE, 0.14), 2) + pelage([[-50, -70, -78, 110, 34, 10], [-34, -50, -62, 120, 30, 8]], sombre(PLATRE, 0.14), 1) + pelage([[56, -70, 84, 116, 36, -10], [46, -40, 66, 126, 30, -8]], sombre(OR, 0.14), 1);
  const diademe = volume(boudin([[-62, -52], [-30, -72], [6, -78], [40, -70], [64, -50]], 15), OR, { h: 1, dx: -2, dy: -3 }) + feuille("M0 -92L10 -72L0 -56L-10 -72Z", "#bfe0ff", 1);
  const tete = cheveux + platre.peau + platre.traits + dans(casse, dore.peau + dore.traits) + fissure([[-8, -110], [0, -96], [-16, -72], [4, -48], [-12, -24], [6, 0], [-8, 22], [10, 38], [2, 58], [18, 76], [14, 94]], 9, clair(PLATRE, 0.7), 1) + fissure([[-12, -24], [-28, -30], [-36, -42]], 5, "#d99a35") + fissure([[-8, 22], [-26, 28], [-32, 44], [-44, 48]], 5, "#d99a35") + diademe;
  // la lune, derrière elle
  const lune = lueur(330, 160, 190, "#ffe9b0", 0.55) + volume("M236 40C170 90 160 200 226 262C290 318 392 312 440 244C470 200 468 140 440 98C452 170 414 236 344 242C262 246 206 182 214 112C216 84 224 60 236 40Z", OR, { h: 2, dx: -5, dy: -6, t: 0.22 }) + [[196, 112], [186, 160], [204, 210], [242, 252], [296, 278], [354, 280], [408, 256], [444, 214]].map(([x, y]) => rivet(x, y, 4.4)).join("");
  // le drap : il tient encore par le sommet du crâne
  const drapD = "M276 74C320 50 384 60 412 104C440 156 446 220 482 284C520 350 520 440 548 520C560 560 590 584 600 604H452C468 560 452 500 446 440C440 380 452 330 432 286C410 250 402 200 396 150C388 112 340 86 276 98Z";
  const drap = tissu(drapD, VOILE, [[420, 130, 470, 330, 16, 8], [450, 300, 520, 590, 26, 10], [470, 330, 480, 590, 18, 6, true], [404, 120, 436, 260, 9, 6, true]], { h: 3, t: 0.24 }) + [[452, 262], [486, 350], [500, 430], [532, 520], [474, 480], [486, 560]].map(([x, y], i) => eclat(x, y, i % 2 ? 7 : 10, "#fff0c0", 0)).join("");
  const drapG = tissu("M280 72C244 82 216 118 214 170C212 220 190 262 176 300C190 312 206 306 218 298C238 262 244 220 248 176C250 140 262 112 292 98Z", VOILE, [[240, 110, 204, 290, 14, -8]], { h: 2, t: 0.24 });
  // les mains : l'une dit halte, l'autre tient l'heure
  const brasG = volume(boudin([[250, 306], [186, 356], [158, 316]], [56, 42, 32]), PLATRE, { h: 2, dx: -5, dy: -5, t: 0.2 }) + cercle(158, 306, 40, 14, OR, -12) + paume({ x: 146, y: 262, angle: -10, taille: 1.2, cote: 1, peau: PLATRE });
  const brasD = volume(boudin([[424, 306], [464, 370], [416, 424]], [54, 42, 30]), PLATRE, { h: 2, dx: -5, dy: -5, t: 0.2 }) + poing({ x: 398, y: 440, angle: -12, taille: 0.86, peau: PLATRE }) + chainette([[396, 456], [392, 480], [394, 492]], 3, OR) + montre(394, 524, 25, { heure: [0, 0], couleur: OR, h: 2 });
  const eclats = [[120, 420, 14, 10], [96, 500, 10, 40], [186, 470, 9, -20], [560, 380, 10, 24], [150, 560, 13, 60], [588, 470, 9, 0]].map(([x, y, r, a]) => poser(volume(`M${-r} ${-r * 0.4}L${r * 0.2} ${-r}L${r} ${r * 0.1}L${-r * 0.2} ${r * 0.8}Z`, PLATRE, { h: 1, dx: -2, dy: -2, t: 0.26 }), x, y, a)).join("");
  return monter([
    ["ombre", solOmbre(336, 250)], ["aura", lune], ["corps", socle + corps + or], ["tete", poser(tete, ...pose)], ["cape", drap + drapG], ["avant", brasD + brasG + eclats + eclat(300, 484, 12) + eclat(424, 286, 13) + eclat(372, 150, 11)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** Le chantier : un autel à demi relevé, qui n'est pas du matin, et la pierre du haut, qui a le vertige. */
export function chantier() {
  const GRES = "#c3b7d2";
  const CHAUD = "#d8c5c6";
  const BOIS = "#c48d5a";
  const bloc = (x, y, l, h, c, a = 0, n = 0) => poser(volume(`M${-l / 2 + 6} ${-h}L${l / 2 - 9} ${-h + 2}L${l / 2} ${-h + 10}L${l / 2 - 1} -5L${l / 2 - 8} 0H${-l / 2 + 5}L${-l / 2} -8L${-l / 2 + 1} ${-h + 7}Z`, c, { h: 2, dx: -6, dy: -7, t: 0.22 }) + (n ? feuille(`M${-l / 2} ${-h * 0.3}L${-l / 2 + 12} ${-h * 0.34}L${-l / 2 + 8} -4L${-l / 2} -8Z`, sombre(c, 0.24), 0) : ""), x, y, a);
  const poutre = (x0, y0, x1, y1, e, c = BOIS) => { const l = Math.hypot(x1 - x0, y1 - y0); const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI; return poser(volume(plaque(-10, -e / 2, l + 20, e, 4), c, { h: 2, dx: -3, dy: -4, t: 0.26 }) + plis([[16, -e * 0.1, l * 0.5, -e * 0.14, 3, 1], [l * 0.45, e * 0.2, l - 12, e * 0.16, 3, 0]], sombre(c, 0.24)), x0, y0, Math.round(a * 10) / 10); };
  const corde = (d, e = 7) => `<path d="${d}" fill="none" stroke="#9c6a45" stroke-width="${e}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#efcf9c" stroke-width="${e * 0.5}" stroke-dasharray="6 5" stroke-linecap="round"/>`;
  const poulie = (x, y, r) => rouage(x, y, r, { dents: 14, creux: r * 0.14, h: 2 }) + rivet(x, y, r * 0.2);
  // la chèvre : deux mâts, un bras qui avance vers la gauche, un treuil à rouages
  const chevre = poutre(592, 600, 452, 70, 34, sombre(BOIS, 0.1)) + poutre(396, 600, 470, 70, 34, sombre(BOIS, 0.04)) + poutre(410, 470, 566, 470, 22, sombre(BOIS, 0.08)) + poutre(566, 112, 166, 42, 32) + poutre(462, 214, 318, 76, 20, sombre(BOIS, 0.06)) + feuille([0, 1, 2, 3].map((i) => plaque(436, 64 + i * 10, 48, 7, 3)).join(""), "#efcf9c", 1);
  const treuil = volume(plaque(436, 436, 96, 30, 12), sombre(BOIS, 0.16), { h: 2, dx: -2, dy: -5 }) + feuille([0, 1, 2, 3, 4].map((i) => plaque(456 + i * 9, 432, 6, 38, 3)).join(""), "#efcf9c", 1) + rouage(540, 440, 46, { dents: 16, rayons: 5, h: 3 }) + rouage(588, 392, 24, { dents: 9, couleur: P.cuivre, h: 2 }) + rivet(540, 440, 7) + poser(feuille(plaque(-4, -44, 8, 46, 4), P.fer, 1) + feuille(plaque(-6, -60, 26, 13, 6), P.cuir, 1), 540, 440, 36);
  const cable = corde("M480 436L520 112L188 46") + corde("M178 60V150", 8) + poulie(180, 48, 30);
  // la pierre de faîte, suspendue : elle regarde en bas, pas rassurée
  const yeuxInquiets = (x, y, r, dx, dy) => feuille(disque(x, y, r + 3), sombre(GRES, 0.34), 0) + feuille(disque(x, y, r), "#fff8ec", 0) + feuille(disque(x + dx, y + dy, r * 0.42), "#3d2740", 0) + feuille(disque(x + dx - 2, y + dy - 3, r * 0.14), "#ffffff", 0);
  const faite = poser(
    corde("M0 -92L-66 -18M0 -92L66 -18", 7) + feuille(disque(0, -92, 10) + disque(0, -92, 5), P.fer, 1) + volume("M-86 34L-78 -8L-40 -34L42 -36L80 -10L88 32L76 40H-74Z", CHAUD, { h: 3, dx: -6, dy: -7, t: 0.22 }) + poser(eclair(0, 0, 0.34, { couleur: "#e9b64e", h: 1 }), 56, 6, 0) + yeuxInquiets(-34, -2, 15, -2, 6) + yeuxInquiets(4, -3, 17, -4, 7) + feuille(fuseau(-54, -24, -26, -28, 6, -2) + fuseau(-2, -30, 26, -24, 6, -2), sombre(CHAUD, 0.4), 0) + feuille("M-24 22Q-14 14 -4 21Q4 14 12 20Q4 30 -4 26Q-14 30 -24 22Z", "#6b4a6b", 0) + [-60, 62].map((x) => feuille(plaque(x - 7, -26, 14, 66, 3), P.fer, 1)).join(""),
    180, 268, -8, 1.3);
  // l'autel : trois assises, et la grosse pierre du milieu a un visage
  const base = bloc(112, 604, 132, 58, sombre(GRES, 0.08), 0, 1) + bloc(238, 604, 118, 56, CHAUD) + bloc(356, 604, 116, 58, GRES, 0, 1);
  const cote = bloc(98, 548, 92, 74, CHAUD, 0) + bloc(376, 546, 74, 66, sombre(GRES, 0.05), 0);
  const G = [234, 550];
  const moussu = (l) => collage(l.map((f) => feuille(fuseau(...f), "#86ab83", 0)).join(""), 1);
  const gros = poser(
    volume("M-96 -4L-104 -92L-92 -150L-84 -162L78 -168L96 -156L104 -80L96 -6L84 0H-86Z", GRES, { h: 3, dx: -9, dy: -10, t: 0.22 }) + feuille("M60 -168L78 -168L96 -156L99 -128L82 -136L76 -150Z", clair(GRES, 0.3), 0) +
      [[-46, -96, 25], [26, -98, 28]].map(([x, y, r]) => feuille(disque(x, y, r + 6), sombre(GRES, 0.3), 0) + feuille(disque(x, y, r), "#4a3763", 0) + lueur(x, y, r * 1.5, "#ffcf6a", 0.9) + feuille(disque(x - 6, y + 4, r * 0.5), "#ffd97a", 0) + feuille(disque(x - 8, y + 3, r * 0.2), "#fffbe8", 0)).join("") +
      moussu([[-6, -124, -88, -140, 22, 6], [-10, -118, -82, -120, 15, 4]]) + moussu([[2, -126, 76, -136, 24, -6], [8, -118, 70, -118, 15, -4]]) + feuille(fissure0(), "#4a3763", 0) + volume(courbe([[-22, -64], [-8, -84], [8, -66], [2, -52], [-16, -52]]), clair(GRES, 0.16), { h: 1, dx: -3, dy: -4 }),
    G[0], G[1]);
  const mortier = feuille("M142 386C146 372 170 376 186 370C204 364 222 374 240 368C262 362 286 372 304 366C324 366 330 380 326 390C318 404 306 388 296 392C286 412 274 390 258 392C240 398 222 388 206 394C196 410 182 392 168 394C154 402 142 398 142 386Z", "#f6ebe2", 1);
  const ciseau = poser(volume(plaque(-46, -6, 60, 12, 4), P.acier, { h: 2, dx: -1, dy: -3 }) + volume(plaque(-84, -11, 44, 22, 7), "#d97a5c", { h: 1, dx: -2, dy: -4 }), 196, 506, 10);
  // au pied : la caisse à outils de Pierre
  const seau = poser(feuille("M-24 -40A24 22 0 0 1 24 -40", "none", 0, `stroke="${P.fer}" stroke-width="4"`) + volume("M-28 -42H28L21 0H-21Z", P.acier, { h: 2, dx: -5, dy: 0 }) + feuille(disque(0, -42, 28, 8), "#f3e6dc", 0) + feuille(plaque(-25, -26, 50, 6, 2), P.laiton, 0), 456, 604, 0);
  const maillet = poser(volume(plaque(-6, -76, 12, 84, 5), P.bois, { h: 2, dx: -2, dy: 0 }) + volume(plaque(-34, -106, 68, 38, 9), "#a8683f", { h: 2, dx: -4, dy: -5 }) + feuille(plaque(-30, -106, 8, 38, 2) + plaque(22, -106, 8, 38, 2), P.laiton, 0), 516, 602, 24);
  const oiseau = poser(volume("M-22 4C-24 -14 -8 -24 6 -20C14 -28 28 -26 30 -14L40 -10L29 -6C26 10 8 16 -8 12L-30 18Z", "#fff6e4", { h: 1, dx: -3, dy: -4 }) + feuille(fuseau(-14, 0, 12, 2, 12, 6), "#d9d3ea", 0) + feuille(disque(20, -14, 2.4), "#3d2740", 0) + feuille("M29 -15L40 -10L29 -7Z", P.laiton, 0), 336, 52, 8, [-1.15, 1.15]);
  return monter([
    ["ombre", solOmbre(310, 290)], ["arriere", chevre], ["corps", base + cote + gros + mortier], ["accessoire", treuil + cable + faite + oiseau], ["avant", ciseau + seau + maillet + herbe(50, 606, 0.8, "#86ab83") + herbe(410, 608, 0.7, "#86ab83") + rocher(588, 608, 40, 22, { couleur: GRES, graine: 3 }) + miettes([[176, 330, 4], [214, 346, 5], [146, 344, 3]], "#efe5ee", 0)],
  ]);
}
// la bouche de la grosse pierre : une fente de travers
const fissure0 = () => "M-66 -34L-44 -42L-20 -34L4 -40L30 -34L62 -46L66 -38L40 -24L6 -26L-18 -20L-46 -26L-64 -26Z";
