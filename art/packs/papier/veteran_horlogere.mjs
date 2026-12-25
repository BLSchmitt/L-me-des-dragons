// Octavie, l'horlogère : chignon gris planté de deux aiguilles, monocle, et les montres arrêtées de ses apprentis qui flottent autour d'elle.
import {
  LIN_OCRE, P, bandage, bourrelet, calques, chainette, clair, coiffure, cou, dans, dechirure, disque, eclat, feuille, feston, fuseau, lame, meches, mix, montre, paume, piece, plaque, poser, rivet, rouage, ruban, sombre, theatre, tissu, traceRouage, visage, volume,
} from "./style.mjs";

const GRIS = "#c5c1d6";
const PRUNE = "#c9a2e6";
const MAUVE = "#8a5cb8";

/** Une montre qui flotte : sa chaînette en ruban souple, son halo. */
const flotte = (x, y, r, angle, opts, chaine) =>
  // la chaînette monte en S, comme portée par l'eau
  poser(chainette(Array.from({ length: 15 }, (_, i) => [Math.sin((i / 14) * Math.PI * 2) * chaine * r * 0.42, -r * (1.5 + (i / 14) * 1.7)]), Math.max(1.9, r * 0.075), opts.couleur ?? P.laiton, r * 0.2) + montre(0, 0, r, opts), x, y, angle);

export function veteran_horlogere({ wounded = false } = {}) {
  const teint = "#e9b48f";
  const v = visage({
    forme: "ovale", tour: -0.3, teint, joues: 0.7, nez: "busque", rides: 0.9,
    yeux: { iris: "#7a5cb8", h: 11.5, l: 16.5, cils: 0.35, ouvert: wounded ? [0.32, 0.9] : [0.72, 0.98], regard: [-1, 0] },
    sourcils: { couleur: "#8f88a8", e: 7.5, l: 38, incline: wounded ? [-6, -5] : [-1, -2], arc: 9, y: wounded ? -23 : [-22, -31] },
    bouche: { type: wounded ? "neutre" : "demi", l: 17, levre: "#c9706c", trait: "#74324a" },
  });
  const pose = wounded ? [258, 236, -7, 1.04] : [256, 226, 3, 1.04];
  const [, [ox, oy]] = v.axe.yeux;

  const aiguille = (a, l, d) => poser(feuille(plaque(-2.5, -l, 5, l + 34, 2), P.laiton, 1) + feuille(d, clair(P.laiton, 0.2), 1), 0, -132, a);
  const nuque =
    aiguille(-52, 60, "M0 -92L11 -66L0 -54L-11 -66Z") + aiguille(46, 52, `${disque(0, -62, 12)}${disque(0, -62, 6)}M0 -88L6 -72H-6Z`) + volume(disque(2, -126, 42, 36), GRIS, { h: 2, dx: -5, dy: -6, t: 0.24 }) + feuille(fuseau(-34, -132, 34, -112, 11, 16) + fuseau(-26, -150, 34, -136, 8, 9), clair(GRIS, 0.5), 0) + feuille(fuseau(-36, -118, 26, -98, 7, 10), sombre(GRIS, 0.24), 0) +
    feuille(disque(2, -36, 72, 74), sombre(GRIS, 0.32), 2);
  const dessus =
    meches([[60, -50, 66, 30, 24, -6], [-56, -50, -62, 24, 20, 5]], GRIS, 2, ["M-61 -28C-74 -84 -40 -118 8 -116C56 -112 82 -78 77 -28C76 -10 72 4 66 12C63 -4 62 -18 56 -34C44 -52 22 -58 2 -80C-14 -60 -46 -50 -61 -28Z"]) +
    feuille(fuseau(2, -84, -58, -36, 13, -9) + fuseau(4, -86, 62, -38, 14, 9), clair(GRIS, 0.42), 1) + feuille(fuseau(-2, -100, -64, -60, 7, -9) + fuseau(10, -100, 68, -58, 7, 9), sombre(GRIS, 0.2), 0);
  const monocle =
    `<path d="${disque(ox, oy, 24)}" fill="#dff3ff" opacity=".4"/>` + feuille(`${disque(ox, oy + 1, 29)}${disque(ox, oy + 1, 22)}`, clair(P.laiton, 0.12), 2) + feuille(fuseau(ox - 13, oy + 7, ox + 3, oy - 14, 6, -3), "#ffffff", 0, 'opacity=".75"') + rivet(ox + 26, oy + 12, 4) +
    (wounded ? feuille(`M${ox + 14} ${oy - 18}L${ox + 2} ${oy - 4}L${ox + 10} ${oy + 3}L${ox - 6} ${oy + 18}L${ox + 5} ${oy + 5}L${ox - 3} ${oy - 3}Z`, "#ffffff", 0) : "");
  const chaineM = chainette([[338, 246], [350, 282], [342, 320], [318, 352]], 2.4, P.laiton, 7);
  const pendant = feuille(ruban([[66, 30], [66, 38]], 3), P.laiton, 0) + rouage(67, 48, 11, { dents: 8, h: 1 });

  const corps = volume("M80 530C80 456 100 396 148 370C186 352 222 344 256 344C292 344 328 352 364 370C412 396 432 456 432 530Z", PRUNE, { h: 3, t: 0.22 }) + cou(teint, -7);
  const chale =
    tissu("M196 352C146 362 100 396 82 470L96 530H190C190 480 210 440 250 418Z", MAUVE, [[170, 380, 110, 500, 24, -14], [206, 384, 160, 520, 18, -10], [140, 384, 96, 460, 12, -8, true]], { h: 2 }) + tissu("M316 352C366 362 412 396 430 470L416 530H322C322 480 302 440 262 418Z", MAUVE, [[342, 380, 402, 500, 24, 14], [306, 384, 352, 520, 18, 10]], { h: 2 }) + chainette([[96, 470], [116, 420], [150, 384], [196, 362]], 3.6, "#e9c9ff", 11) + chainette([[418, 470], [398, 420], [362, 384], [316, 362]], 3.6, "#e9c9ff", 11);
  const jabot =
    volume("M208 324C196 336 190 350 192 362L256 392L320 362C322 350 316 336 304 324C296 346 280 356 256 356C232 356 216 346 208 324Z", "#fff3e6", { h: 2, dx: -4, dy: -4, t: 0.14 }) + feuille(feston(256, 420, 33, 11, 7, 3, 30), "#fff3e6", 2) + feuille(feston(256, 412, 24, 9, 6, 5, 20), sombre("#fff3e6", 0.1), 1) + rouage(256, 396, 23, { dents: 12, h: 2, moyeu: 0 }) + feuille(disque(256, 396, 11), "#b57be8", 1) + feuille(disque(252, 392, 3.5), "#f2dcff", 0);

  const montres =
    flotte(88, 176, 35, -16, { heure: [-60, 40], h: 2 }, 1) + flotte(424, 164, 39, 14, { heure: [90, 200], couleur: P.cuivre, h: 2 }, -1) +
    flotte(66, 296, 26, 10, { heure: [150, 20], couleur: "#c9cfe0", h: 2 }, 1) + flotte(452, 286, 28, -12, { heure: [220, 300], couleur: "#d9a653", h: 2 }, -1);

  return calques([
    ["fond", theatre({ couleurs: ["#fffbf2", "#fbeefb", "#f0dcfa", "#e2c6f6", "#d1aef0", "#b98fdf"], motif: "rouages", graine: 57, soleil: "#fff6dc" })],
    ["cape", ""],
    ["corps", corps],
    ["tenue", chale + jabot + (wounded ? dechirure(146, 452, 1.45, 22, sombre(MAUVE, 0.6)) + piece(376, 452, 1, 12, "#efd6ff") : "")],
    ["tete", poser(nuque + v.oreille + v.peau + v.traits + pendant, ...pose)],
    ["cheveux", poser(dessus, ...pose)],
    ["accessoire", poser(monocle, ...pose) + chaineM + montres],
    ["blessure", wounded && poser(bandage({ large: 60, y: -56, pente: 8, noeud: -1, joue: [-30, 40], toile: LIN_OCRE }), ...pose)],
  ], { wounded });
}
