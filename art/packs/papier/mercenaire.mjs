// Aldric, lame à louer : vingt ans de solde, trois drapeaux, les mêmes bottes. L'espadon en travers des épaules, le gorgerin cabossé.
import {
  P, bandage, barbe, calques, clair, cou, couture, dechirure, disque, eclat, feuille, fil, fuseau, galon, gloire, lame, meches, piece, plaque, poing, poser, rivet, rouage, ruban, sombre, theatre, tissu, visage, volume,
} from "./style.mjs";

const ACIER = "#b3bfd3";
const GRIS = "#a5a5b4";
const CUIR = "#6d4a45";

/** L'espadon, poignée en (0, 0), pointe en haut : une longue lame ébréchée. */
const espadon = () =>
  feuille("M-27 -64L-27 -196L-20 -204L-27 -214L-27 -300L-18 -306L-27 -316L-26 -400L0 -444L26 -400L27 -250L19 -244L27 -236L27 -64Z", sombre(ACIER, 0.16), 3) + feuille("M-27 -64L-27 -196L-20 -204L-27 -214L-27 -300L-18 -306L-27 -316L-26 -400L0 -444V-64Z", clair(ACIER, 0.5), 0) +
  feuille(plaque(-6, -360, 12, 300, 5), sombre(ACIER, 0.05), 0) + feuille("M-27 -112L-44 -92L-27 -84ZM27 -112L44 -92L27 -84Z", sombre(ACIER, 0.1), 1) +
  volume(plaque(-10, -46, 20, 120, 7), CUIR, { h: 1, dx: -3, dy: 0 }) + feuille([-34, -18, -2, 14, 30, 46].map((y) => plaque(-11, y, 22, 5, 2)).join(""), sombre(CUIR, 0.3), 0) +
  volume("M-74 -66L-60 -72H60L74 -66V-48L60 -44H-60L-74 -48Z", P.laiton, { h: 2, dx: -3, dy: -4 }) + rouage(0, -57, 16, { dents: 9, h: 1, couleur: clair(P.laiton, 0.2) }) + volume(disque(0, 84, 15), P.laiton, { h: 1, dx: -3, dy: -3 });

export function mercenaire({ wounded = false, elite = false } = {}) {
  const teint = "#d39a72";
  const v = visage({
    forme: "carree", tour: 0.3, teint, joues: 0.3, nez: "fort", rides: 0.8, cicatrice: 0,
    yeux: { iris: "#7f97ad", h: 11, l: 15.5, ouvert: wounded ? [0.66, 0.1] : [0.62, 0.62], regard: [1.5, 0.6] },
    sourcils: { couleur: "#77748a", e: 12, l: 42, incline: wounded ? [-4, -4] : [-1, -4], arc: 5, y: [-18, -20] },
    bouche: false,
  });
  const poches = feuille(v.axe.yeux.map(([x, y], i) => fuseau(x - 13, y + 11, x + 13 - i * 3, y + 11, 6, 6)).join(""), sombre(teint, 0.24), 0);
  const poil = barbe({ type: "naissante", couleur: "#4e4a66", axe: v.axe, b: { type: wounded ? "neutre" : "fier", l: 20, levre: "#b06a5c", trait: "#5b2c34" } });
  const [ox, oy] = v.axe.yeux[0];
  const balafre = feuille(fuseau(ox - 9, oy - 40, ox + 3, oy - 8, 6, 2) + fuseau(ox + 5, oy + 12, ox + 9, oy + 26, 5, 1), clair(teint, 0.55), 0); // elle coupe le sourcil
  const pose = wounded ? [250, 222, -8, 1.1] : elite ? [252, 206, 1, 1.1] : [250, 213, -4, 1.1];

  // cheveux gris coupés court, tempes dégarnies : une brosse rase, peignée vers la droite
  const brosse = Array.from({ length: 11 }, (_, i) => { const a = -2.75 + i * 0.235; const [x, y] = [-6 + Math.cos(a) * 66, -44 + Math.sin(a) * 62]; return [x, y, x + Math.cos(a) * 13 + 7, y + Math.sin(a) * 15, 21, 3]; });
  const dessus =
    meches(brosse, GRIS, 2, ["M65 -26C76 -82 46 -110 -4 -109C-54 -107 -80 -74 -76 -26C-75 -4 -72 16 -64 30C-61 8 -64 -12 -60 -30C-46 -36 -52 -64 -30 -66C-14 -68 -8 -58 6 -60C22 -64 30 -70 44 -66C58 -62 56 -42 65 -26Z"]) +
    feuille([[-48, -62, -34, -92], [-32, -72, -18, -100], [-14, -74, 0, -104], [6, -74, 18, -103], [26, -78, 38, -98], [44, -72, 52, -86], [-64, -44, -56, -72]].map(([a, b, c, d]) => fuseau(a, b, c, d, 7, 2)).join(""), clair(GRIS, 0.45), 0) + feuille(fuseau(-70, -40, -66, 18, 10, -2), clair(GRIS, 0.4), 0);

  // l'espadon passe derrière la nuque : il est dans « cape » pour rester sous la tête
  const angle = -66;
  const lameDos = poser(espadon(), 442, 344, angle, 1.02);
  const drapeau = (x, y, d, c, l) =>
    volume(`M${x - 9} ${y}C${x - 9 + d} ${y + l * 0.33} ${x - 13 - d} ${y + l * 0.66} ${x - 12} ${y + l}L${x} ${y + l - 13}L${x + 13} ${y + l + 3}C${x + 14 - d} ${y + l * 0.66} ${x + 11 + d} ${y + l * 0.33} ${x + 9} ${y}Z`, c, { h: 2, dx: -5, dy: 0, t: 0.24 });

  const corps = volume("M44 530C44 452 70 388 124 362C170 344 212 336 256 336C302 336 344 344 388 362C442 388 468 452 468 530Z", "#6f7f9f", { h: 3, t: 0.2 }) + cou(teint, 9);
  const epauliere = (s) =>
    poser(
      volume("M-206 482C-216 442 -208 416 -190 404L-94 424C-88 446 -92 468 -104 486Z", sombre(ACIER, 0.12), { h: 2, dx: -5, dy: -6 }) + volume("M-212 440C-214 398 -186 368 -150 358C-112 352 -84 372 -82 408C-86 424 -92 432 -98 438C-134 424 -172 424 -212 440Z", ACIER, { h: 2, dx: -6, dy: -7, t: 0.24 }) +
        rivet(-184, 408, 5, ACIER) + rivet(-146, 394, 5, ACIER) + rivet(-110, 400, 5, ACIER),
      256, 0, 0, [s, 1]);
  const cuirasse = tissu("M150 380L214 372L256 392L298 372L362 380C372 430 372 480 366 530H146C140 480 142 430 150 380Z", CUIR, [[256, 400, 256, 530, 8, 0]], { h: 2 }) + couture("M176 400Q168 460 170 524M336 400Q344 460 342 524", clair(CUIR, 0.4)) + [420, 456, 492].map((y) => feuille(plaque(222, y, 68, 12, 4), sombre(CUIR, 0.25), 1) + feuille(plaque(248, y - 3, 16, 18, 4) + plaque(252, y + 2, 8, 8, 1), P.laiton, 1)).join("");
  const gorgerin =
    volume("M146 366C190 340 322 340 366 366L374 398C330 436 182 436 138 398Z", sombre(ACIER, 0.05), { h: 2, dx: -6, dy: -7, t: 0.24 }) + volume("M184 298C178 330 170 350 160 364C200 402 312 402 352 364C342 350 334 330 328 298C312 344 200 344 184 298Z", ACIER, { h: 2, dx: -6, dy: -8, t: 0.26 }) +
    // les bosses et les éraflures de vingt ans de solde
    feuille(fuseau(204, 354, 214, 378, 5, 0) + fuseau(214, 356, 224, 376, 4, 0) + fuseau(292, 392, 326, 384, 5, 0) + fuseau(300, 402, 322, 396, 4, 0), sombre(ACIER, 0.35), 0) + feuille("M286 342L300 352L294 362L306 372L318 358L322 344Z", sombre(ACIER, 0.24), 0) + feuille("M300 352L294 362L306 372L312 366L302 360Z", clair(ACIER, 0.65), 0) + [[176, 372], [214, 392], [298, 392], [336, 372]].map(([x, y]) => rivet(x, y, 5)).join("") +
    (elite ? galon([[186, 302], [204, 332], [256, 346], [308, 332], [326, 302]], 8) + galon([[140, 400], [196, 422], [256, 427], [316, 422], [372, 400]], 9) : "");

  return calques([
    ["fond", theatre({ couleurs: ["#fff6da", "#ffe9bd", "#f8cf9f", "#d5b0a6", "#94a0b8", "#5f7391"], motif: "eclats", graine: 11 }) + [[120, 66, "#d8475a"], [150, 40, "#e8b25a"], [186, 58, "#5f9a77"]].map(([x, y, c]) => fil(x, -10, y) + feuille(`M${x - 11} ${y}H${x + 11}L${x} ${y + 30}Z`, c, 1)).join("")],
    ["aura", elite && gloire({ cx: 254, cy: 196, r: 164 })],
    ["cape", lameDos],
    ["corps", corps],
    ["tenue", cuirasse + epauliere(1) + epauliere(-1) + gorgerin + (wounded ? dechirure(300, 474, 1.3, -20, sombre(CUIR, 0.6)) + piece(196, 466, 1, 12, "#b98a63") : "")],
    ["tete", poser(v.oreille + v.peau + poches + poil + v.traits + balafre, ...pose)],
    ["cheveux", poser(dessus, ...pose)],
    ["accessoire", drapeau(364, 322, 7, "#5f9a77", 104) + drapeau(406, 334, -8, "#f0bd58", 118) + drapeau(385, 326, 9, "#d8475a", 142) + feuille(ruban([[354, 316], [378, 326], [412, 342]], 13), sombre(CUIR, 0.1), 1)],
    ["arme", tissu("M412 382C426 420 422 470 414 530H494C500 470 492 420 470 372Z", "#6f7f9f", [[440, 400, 450, 520, 14, 4]], { h: 2 }) + volume("M404 378L474 362L484 440L414 452Z", ACIER, { h: 2, dx: -5, dy: -5, t: 0.24 }) + rivet(420, 394, 4, ACIER) + rivet(466, 382, 4, ACIER) + poing({ x: 438, y: 346, angle: angle + 4, taille: 1.24, cote: 1, peau: "#a06a52" })],
    ["blessure", wounded && poser(bandage({ large: 63, y: -50, pente: 8, noeud: -1, joue: [-34, 40] }), ...pose)],
    ["eclat", elite && eclat(86, 214, 16) + eclat(392, 112, 13) + eclat(150, 108, 9)],
  ], { wounded });
}
