// Les adversaires : 640 × 640, fond transparent, posés au sol vers y = 600, tournés vers la gauche.
import {
  P, bourrelet, calques, clair, collage, courbe, dans, disque, feuille, fuseau, grosOeil, halo, herbe, lame, mix, montre, patte, plaque, poser, rivet, rocher, rouage, ruban, sapin, sombre, tissu, volume,
} from "./style.mjs";

const monter = (liste) => calques(liste, { w: 640, h: 640 });
/** L'ombre au sol, commune à tous les adversaires. */
export const solOmbre = (x = 330, l = 250) => `<ellipse cx="${x}" cy="598" rx="${l}" ry="26" fill="${halo([["#34245e", 0.5], ["#34245e", 0.32, 0.55], ["#34245e", 0]])}"/>`;

/** Le troll des montagnes : on l'a réveillé, et il a dormi dans un temple. */
export function troll() {
  const peau = "#97a1c6";
  const ventre = "#c3c6de";
  const mousse = "#86ab83";
  const tuile = "#dd8360";
  const marbre = "#f6dfc6";
  const dos = courbe([[128, 560], [116, 430], [150, 300], [240, 214], [360, 180], [474, 208], [556, 292], [590, 420], [580, 560], [460, 596], [230, 596]]);
  const corps =
    volume(dos, peau, { h: 3, dx: -14, dy: -12, t: 0.24 }) +
    dans(dos, feuille(courbe([[190, 600], [176, 500], [220, 424], [330, 410], [430, 440], [470, 520], [450, 610]]), ventre, 1) + feuille(fuseau(230, 500, 420, 506, 9, 14) + fuseau(246, 540, 400, 544, 8, 12), sombre(ventre, 0.18), 0));
  // la montagne sur son dos : rochers, mousse, sapins
  const montagne =
    sapin(452, 196, 0.95, { couleur: "#6f9f86" }) + sapin(500, 226, 0.75, { couleur: "#86ab83" }) + rocher(444, 236, 96, 58, { couleur: "#a7a3c4", graine: 3 }) + rocher(524, 292, 92, 74, { couleur: "#b5aecb", graine: 5 }) + rocher(568, 366, 66, 66, { couleur: "#a09bbf", graine: 8 }) +
    sapin(556, 300, 0.62, { couleur: "#6f9f86" }) + bourrelet([[404, 232], [432, 242], [464, 246], [494, 270], [516, 296], [544, 318], [562, 356]], [11, 18], mousse, { h: 1, graine: 4 });
  const jambes = [[232, 1], [440, 1]].map(([x]) => volume(courbe([[x - 62, 604], [x - 66, 570], [x - 46, 530], [x, 516], [x + 46, 530], [x + 62, 572], [x + 58, 604], [x, 608]]), sombre(peau, 0.06), { h: 2, dx: -8, dy: -7 }) + [-38, -12, 14].map((d) => feuille(disque(x + d - 8, 598, 13, 10), "#f2e2cf", 1)).join("")).join("");
  const pagne = tissu("M196 520C260 540 400 540 470 512L488 566L456 556L440 588L404 562L372 596L338 566L300 594L270 562L232 584L214 552L186 562Z", P.cuir, [[300, 536, 296, 584, 14, 4], [404, 532, 410, 578, 14, -4]], { h: 2 }) + feuille(ruban([[190, 520], [260, 536], [340, 540], [410, 534], [476, 510]], 13), "#e5c394", 1) + feuille(plaque(316, 528, 34, 26, 6) + plaque(324, 535, 18, 12, 3), P.laiton, 1);

  const brasLoin = volume(courbe([[168, 330], [112, 350], [70, 420], [62, 500], [84, 540], [132, 536], [150, 480], [190, 420]]), sombre(peau, 0.16), { h: 2, dx: -9, dy: -8 }) + patte({ x: 100, y: 604, taille: 0.98, peau: sombre(peau, 0.12) });
  const brasPres = volume(courbe([[486, 300], [560, 322], [612, 400], [616, 492], [590, 540], [536, 540], [508, 486], [480, 420], [456, 356]]), peau, { h: 3, dx: -10, dy: -9 }) + patte({ x: 566, y: 606, taille: 1.12, cote: -1, peau }) + poser(feuille(ruban([[-49, -3], [-26, 5], [0, 8], [26, 5], [50, -4]], 24), P.cuir, 1) + rivet(-30, 4, 5.5) + rivet(0, 8, 5.5) + rivet(31, 3, 5.5), 563, 494);

  // la tête, enfoncée dans les épaules
  const crane = courbe([[128, 330], [136, 252], [196, 204], [290, 194], [374, 216], [414, 284], [416, 366], [382, 428], [300, 456], [204, 446], [144, 402]]);
  const oreille = (x, y, s, c) => poser(volume("M-8 -30C24 -44 70 -34 96 6C70 4 60 22 40 30C20 38 -2 34 -12 20Z", c, { h: 2, dx: -5, dy: -5 }) + feuille("M6 -14C28 -22 52 -16 68 0C48 2 36 14 14 14Z", "#d99aa8", 0), x, y, s < 0 ? -14 : 18, [s, 1]);
  const machoire = volume(courbe([[134, 380], [176, 398], [262, 408], [350, 396], [404, 366], [414, 404], [376, 452], [290, 474], [200, 464], [144, 424]]), clair(peau, 0.08), { h: 1, dx: -6, dy: -5, t: 0.18 });
  const visageTroll =
    oreille(146, 316, -1, sombre(peau, 0.12)) + oreille(404, 300, 1, peau) + volume(crane, peau, { h: 3, dx: -12, dy: -9, t: 0.2 }) +
    feuille(courbe([[164, 396], [220, 384], [280, 388], [340, 378], [386, 380], [340, 402], [262, 410], [196, 408]]), "#5d3a5c", 0) + machoire +
    feuille("M190 402L200 366L216 404ZM330 398L346 358L362 392Z", "#fff3df", 1) + feuille("M232 408L238 392L250 409ZM296 408L304 394L312 405Z", "#fff3df", 1) +
    grosOeil({ x: 196, y: 302, r: 45, iris: "#8d99b3", teint: peau, ouvert: 0.56, penche: -4, regard: [-10, 9], pupille: 0.36 }) + grosOeil({ x: 324, y: 296, r: 50, iris: "#8d99b3", teint: peau, ouvert: 0.8, penche: 5, regard: [-12, 6], pupille: 0.36 }) +
    volume(courbe([[238, 304], [262, 298], [286, 322], [298, 356], [278, 380], [238, 384], [204, 372], [204, 344], [226, 326]]), mix(peau, "#e79a9a", 0.42), { h: 2, dx: -7, dy: -7, t: 0.2 }) + feuille(disque(228, 370, 9, 6) + disque(264, 371, 9, 6), sombre(peau, 0.6), 0) +
    // sourcils de mousse : des touffes pointues des deux bouts, la racine vers le nez
    collage([[250, 262, 144, 250, 26, 14], [246, 250, 160, 220, 22, 12], [242, 272, 138, 268, 16, 8]].map((f) => feuille(fuseau(...f), mousse, 0)).join(""), 1) + feuille(fuseau(238, 254, 168, 236, 9, 6), clair(mousse, 0.3), 0) +
    collage([[274, 254, 390, 232, 28, -14], [280, 242, 372, 204, 24, -12], [286, 262, 398, 254, 16, -8]].map((f) => feuille(fuseau(...f), mousse, 0)).join(""), 1) + feuille(fuseau(290, 244, 362, 222, 9, -6), clair(mousse, 0.3), 0) + feuille(disque(366, 352, 6) + disque(380, 338, 4) + disque(150, 356, 5), sombre(peau, 0.22), 0);

  // le toit du temple, posé de travers comme un bonnet
  const lierre = [[-160, 34, -176, 100], [-142, 36, -150, 74], [140, 36, 154, 104]].map(([a, b, c, d]) => feuille(ruban([[a, b], [(a + c) / 2 + 5, (b + d) / 2], [c, d]], 4), "#5f8f7b", 0) + [0.3, 0.55, 0.8, 1].map((t, i) => feuille(lame(a + (c - a) * t, b + (d - b) * t, a + (c - a) * t + (i % 2 ? 15 : -15), b + (d - b) * t + 8, 13, 3), mousse, 1)).join("")).join("");
  const toit =
    volume("M-178 6L-164 -10L0 -112L118 -40L112 -22L132 -30L166 -10L178 6Z", tuile, { h: 3, dx: -5, dy: -7, t: 0.24 }) + feuille("M-128 0L0 -82L96 -22L100 -8L122 0Z", clair(marbre, 0.1), 1) + feuille("M-104 -6L0 -72L84 -20L88 -6Z", sombre(marbre, 0.16), 0) +
    [-150, -118, -86, -54, -22].map((x) => feuille(disque(x + 6, -10 - (x + 150) * 0.66, 10, 8), clair(tuile, 0.16), 1)).join("") + [28, 58, 88].map((x) => feuille(disque(x, -98 + (x - 8) * 0.66, 10, 8), clair(tuile, 0.1), 1)).join("") +
    montre(-2, -30, 23, { heure: [-70, 20], h: 1 }) + rouage(48, -20, 11, { dents: 8, h: 1 }) + rouage(-50, -20, 11, { dents: 8, h: 1 }) +
    volume(plaque(-172, 2, 344, 26, 4), marbre, { h: 2, dx: -5, dy: -6, t: 0.2 }) + feuille(Array.from({ length: 15 }, (_, i) => plaque(-160 + i * 22, 20, 12, 12, 2)).join(""), clair(marbre, 0.2), 1) + feuille("M96 4L108 14L100 20L112 28L104 28L92 20L100 13Z", sombre(marbre, 0.5), 0) + lierre;
  // l'oiseau qui dort au sommet
  const oiseau = poser(volume("M-22 4C-24 -14 -8 -24 6 -20C14 -28 28 -26 30 -14L40 -10L29 -6C26 10 8 16 -8 12L-30 18Z", "#fff6e4", { h: 1, dx: -3, dy: -4 }) + feuille(fuseau(-14, 0, 12, 2, 12, 6), "#d9d3ea", 0) + `<path d="M18 -14Q21 -11 25 -13" stroke="#3d2740" stroke-width="2.2" fill="none" stroke-linecap="round"/>` + feuille("M29 -15L40 -10L29 -7Z", P.laiton, 0), -8, -118, 6, [-1, 1]);

  return monter([
    ["ombre", solOmbre(340, 290)],
    ["arriere", brasLoin],
    ["corps", montagne + corps + jambes + pagne],
    ["tete", visageTroll],
    ["accessoire", poser(toit + oiseau, 270, 196, -6)],
    ["avant", brasPres + herbe(330, 606, 0.7, mousse) + rocher(302, 612, 34, 20, { graine: 4 })],
  ]);
}
