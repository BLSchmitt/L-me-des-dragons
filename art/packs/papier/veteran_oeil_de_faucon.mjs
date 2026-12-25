// Isaure, Œil de faucon : cheveux blancs tressés, trois lentilles de laiton sur l'œil droit, col de fourrure, arc. La neige d'un col ne l'a pas quittée.
import {
  LIN_OCRE, P, arc, bandage, brasLeve, calques, clair, cou, dans, dechirure, disque, eclat, fanee, feuille, fil, fuseau, lame, meches, mix, natte, piece, plaque, poser, rivet, rouage, ruban, sangle, sombre, theatre, tissu, visage, volume,
} from "./style.mjs";

const NEIGE = "#f4eff6";
const OMBRE = "#c3b8d8";
const SARCELLE = "#3f9d96";

export function veteran_oeil_de_faucon({ wounded = false } = {}) {
  const teint = "#eab48a";
  const v = visage({
    forme: "ovale", tour: 0.34, teint, joues: 0.7, nez: "droit",
    yeux: { iris: "#3f8f8a", h: 12, l: 17, cils: 0.7, ouvert: wounded ? [1, 0.32] : [1, 0.86], regard: [2.5, 0] },
    sourcils: { couleur: "#a89bbd", e: 8, l: 40, incline: wounded ? [-3, -6] : [5, 5], arc: 7, y: wounded ? -23 : -25 },
    bouche: { type: wounded ? "moue" : "fier", l: 16, levre: "#cc6f69", trait: "#6f2f3f" },
  });
  const pose = wounded ? [256, 226, 7, 1.08] : [254, 214, -3, 1.08];
  const [[ox, oy]] = v.axe.yeux;

  // cheveux blancs : une raie, deux grandes mèches, une fine natte en bandeau, la longue natte sur l'épaule
  const nuque = meches([[-40, -30, -98, 40, 60, 14], [-46, 0, -82, 84, 48, 10], [44, -20, 90, 60, 56, -14], [44, 10, 66, 92, 44, -8]], sombre(OMBRE, 0.12), 2, [disque(-2, -36, 75, 78)]);
  const dessus =
    meches([[-52, -52, -88, 26, 30, 10], [-34, -84, -96, -34, 42, 16], [52, -62, 82, 34, 36, -12], [30, -90, 88, -40, 38, -16]], NEIGE, 2, ["M64 -26C80 -88 48 -122 4 -121C-54 -121 -86 -80 -78 -26C-77 -6 -74 10 -67 22C-64 -2 -62 -18 -54 -34C-36 -42 -14 -58 2 -82C16 -62 44 -44 64 -26Z"]) +
    feuille(lame(2, -114, -70, -14, 34, 22), "#ffffff", 1) + feuille(lame(8, -114, 66, -20, 32, -20), "#ffffff", 1) + feuille(fuseau(-8, -102, -78, -40, 8, 14) + fuseau(-4, -88, -60, -22, 6, 10) + fuseau(16, -102, 76, -36, 8, -14) + fuseau(14, -86, 58, -28, 5, -9), OMBRE, 0);
  const longue = natte([[318, 290], [334, 314], [345, 340], [350, 368], [348, 396], [342, 422]], 46, "#ebe4f2") + feuille(plaque(322, 444, 30, 13, 4), P.laiton, 1) + feuille(lame(337, 456, 330, 506, 30, 4), NEIGE, 1);

  // la lunette : un anneau sur l'œil, deux lentilles relevées sur leurs bras, une courroie
  const verre = (x, y, r, c, o) => volume(disque(x, y, r), P.laiton, { h: 2, dx: -2.5, dy: -3, t: 0.3 }) + `<path d="${disque(x, y, r * 0.74)}" fill="${c}" opacity="${o}"/>` + feuille(fuseau(x - r * 0.45, y + r * 0.2, x + r * 0.05, y - r * 0.5, r * 0.22, -r * 0.1), "#ffffff", 0, 'opacity=".85"');
  const anneau = `<path fill-rule="evenodd" d="${disque(ox, oy, 31)}${disque(ox, oy, 22.5)}" fill="${clair(P.laiton, 0.1)}"/>`;
  const lunette =
    feuille(ruban([[-74, -14], [-58, -10], [ox - 26, -4]], 8), P.cuir, 1) +
    feuille(ruban([[ox - 22, oy - 20], [ox - 40, -40]], 7) + ruban([[ox - 4, oy - 28], [ox - 4, -50]], 7), P.cuivre, 1) + verre(ox - 42, -42, 20, "#ffcf6b", 1) + verre(ox - 3, -58, 17, "#57c9c9", 1) +
    `<path d="${disque(ox, oy, 24)}" fill="#8fe9e6" opacity=".42"/>` + `<g${""}>${feuille(`${disque(ox, oy, 32)}${disque(ox, oy, 22.5)}`, clair(P.laiton, 0.12), 2)}</g>` + feuille(fuseau(ox - 14, oy + 6, ox + 2, oy - 14, 7, -3), "#ffffff", 0, 'opacity=".7"') + [40, 130, 220, 310].map((a) => rivet(Math.round((ox + Math.cos(a * 0.01745) * 27) * 10) / 10, Math.round((oy + Math.sin(a * 0.01745) * 27) * 10) / 10, 2.6)).join("") + rouage(ox - 30, 18, 9, { dents: 8, h: 1, couleur: P.cuivre }) +
    (wounded ? feuille(`M${ox - 12} ${oy - 18}L${ox - 2} ${oy - 4}L${ox - 10} ${oy + 4}L${ox + 4} ${oy + 6}L${ox + 10} ${oy + 18}L${ox + 8} ${oy + 4}L${ox - 4} ${oy + 1}L${ox + 3} ${oy - 5}Z`, "#ffffff", 0) : "");

  const corps = volume("M66 530C66 456 88 392 138 366C180 348 220 340 256 340C294 340 334 348 376 366C426 392 446 456 446 530Z", SARCELLE, { h: 3, t: 0.22 }) + cou(teint, -5);
  const manteau = tissu("M206 380L256 412L306 380L318 530H194Z", "#e8efe9", [[250, 416, 244, 524, 12, 3]], { h: 1 }) + tissu("M190 372C150 390 104 420 90 530H214C202 480 200 430 214 392Z", SARCELLE, [[176, 396, 136, 524, 24, -10], [140, 400, 106, 510, 14, -8, true]], { h: 2 }) + tissu("M322 372C362 390 408 420 422 530H298C310 480 312 430 298 392Z", SARCELLE, [[336, 396, 376, 524, 24, 10]], { h: 2 }) + sangle([[196, 404], [256, 462], [312, 530]], 18, { boucle: 1 });
  // le col de fourrure : trois rangs de touffes qui rayonnent autour du cou
  const touffes = (rx, ry, l, large, n, dec) => Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.04 - ((i + dec) / (n - 1 + 2 * dec)) * 1.08); const [c, z] = [Math.cos(a), Math.sin(a)]; return [256 + c * rx * 0.72, 338 + z * ry * 0.72, 256 + c * (rx + l), 338 + z * (ry + l * 0.85) + 4, large, i % 2 ? 5 : -5]; });
  const fourrure = meches(touffes(108, 62, 26, 46, 13, 0), OMBRE, 2) + meches(touffes(92, 50, 22, 42, 12, 0.5), "#fbf6fa", 2) + meches(touffes(74, 34, 16, 34, 11, 0), mix(NEIGE, OMBRE, 0.35), 1);
  const flocon = (x, y, t) => fil(x, -10, y - 10 * t) + poser(feuille([0, 60, 120].map((a) => { const [c, s] = [Math.cos(a * 0.01745), Math.sin(a * 0.01745)]; return ruban([[-13 * c, -13 * s], [13 * c, 13 * s]], 4); }).join("") , "#ffffff", 1), x, y, 12, t);

  return calques([
    ["fond", theatre({ couleurs: ["#f1fbf6", "#d3f3ea", "#b2e8dc", "#8fdaca", "#6fcaba", "#4fb0a4"], motif: "eclats", graine: 47, soleil: "#ffffff" }) + flocon(392, 74, 1.1) + flocon(428, 128, 0.85) + flocon(352, 40, 0.7)],
    ["cape", ""],
    ["corps", corps],
    ["tenue", manteau + fourrure + (wounded ? dechirure(390, 446, 1.4, -18, sombre(SARCELLE, 0.55)) + piece(170, 470, 1, 8, "#bfe8df") : "")],
    ["tete", poser(nuque + v.oreille + v.peau + v.traits, ...pose)],
    ["cheveux", poser(dessus, ...pose) + longue],
    ["accessoire", poser(lunette, ...pose)],
    ["arme", poser(arc(400, { couleur: "#b98253" }), 92, 322, 176) + brasLeve(92, 326, { angle: -4, cote: -1, manche: SARCELLE, bracelet: P.cuir, main: teint, taille: 1.12 })],
    ["blessure", wounded && poser(bandage({ large: 60, y: -62, pente: 8, noeud: 1, joue: [34, 42], toile: LIN_OCRE }), ...pose)],
  ], { wounded });
}
