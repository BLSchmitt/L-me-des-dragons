// Colin, le braconnier : maigre, malin, un brin de paille aux dents. Au chapeau, la plume cassée du premier tombé.
import {
  P, bandage, calques, chainette, clair, coiffure, cou, couture, dans, dechirure, disque, feuille, fil, fuseau, lame, meches, mix, piece, plaque, plume, poser, rivet, rouage, ruban, sangle, sombre, theatre, tissu, visage, volume,
} from "./style.mjs";

const FEUTRE = "#6d5a3c";
const OLIVE = "#93904d";
const FOULARD = "#cf5b3d";
const POIL = "#a5683a";

/** Le piège à mâchoires, ouvert, centré en (0, 0). */
const piege = (r = 46) => {
  const dents = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + 0.13; return lame(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, 13, 0); }).join("");
  return feuille(dents, "#e3e8f2", 1) + volume(`${disque(0, 0, r)}${disque(0, 0, r * 0.78)}`, "#8f9dbb", { h: 2, dx: -3, dy: -3, t: 0.3 }) + feuille(plaque(-r - 12, -6, 24, 12, 4) + plaque(r - 12, -6, 24, 12, 4), P.fer, 1) + rouage(0, 0, 14, { dents: 8, h: 1 });
};

export function veteran_braconnier({ wounded = false } = {}) {
  const teint = "#e5ae83";
  const v = visage({
    forme: "maigre", tour: 0.44, teint, joues: 0.6, nez: "long", rides: 0.35, ecart: 27,
    yeux: { iris: "#7d8a3c", h: 11, l: 16, ouvert: wounded ? [0.3, 0.8] : [0.62, 0.8], regard: [-4, 0] },
    sourcils: { couleur: sombre(POIL, 0.3), e: 9, l: 39, incline: wounded ? [-5, -5] : [6, -4], arc: 8, y: wounded ? -20 : [-19, -29] },
    bouche: { type: wounded ? "neutre" : "demi", l: 22, levre: "#d08a72", trait: "#6b2f36" },
  });
  const pose = wounded ? [252, 238, -9, 1.06] : [252, 228, -5, 1.06];
  const [bx, by] = v.axe.bouche;
  // barbiche et favoris
  const poils = feuille(`M${bx - 10} ${by + 20}C${bx - 6} ${by + 14} ${bx + 8} ${by + 14} ${bx + 12} ${by + 20}C${bx + 12} ${by + 36} ${bx + 6} ${by + 50} ${bx} ${by + 58}C${bx - 8} ${by + 48} ${bx - 12} ${by + 36} ${bx - 10} ${by + 20}Z`, POIL, 1) + feuille(fuseau(bx - 3, by - 10, bx - 25, by + 5, 7, -4) + fuseau(bx + 5, by - 10, bx + 23, by + 2, 7, 4), POIL, 0);
  const paille = feuille(ruban([[bx + 14, by + 3], [bx + 42, by + 8], [bx + 66, by - 2]], 4), "#f0cf6e", 1) + feuille([[62, 0, 82, -16], [66, -2, 90, -6], [64, 0, 84, 6]].map(([a, b, c, d]) => fuseau(bx + a, by + b, bx + c, by + d, 9, 0)).join(""), "#f0cf6e", 1);
  const nuque = meches([[-44, -20, -96, 34, 34, 8], [-46, 0, -84, 66, 32, 8], [-40, 20, -66, 92, 28, 6], [46, 0, 68, 50, 24, -6]], sombre(POIL, 0.3), 2, [disque(0, -34, 70, 74)]);
  const meche = meches([[-50, -44, -84, 14, 26, 8], [-54, -40, -66, 40, 20, 5], [-20, -58, -44, -26, 20, 6], [10, -60, -10, -28, 18, 6], [52, -50, 62, 12, 18, -5]], POIL, 1);

  // le chapeau : un bord large et mou, relevé d'un côté
  const bordArriere = feuille("M-138 -44C-120 -96 -40 -122 40 -116C104 -112 142 -92 140 -76C100 -60 -90 -30 -138 -44Z", sombre(FEUTRE, 0.4), 2);
  const calotte = volume("M-66 -66C-74 -118 -58 -160 -18 -166C-2 -168 4 -156 18 -160C54 -166 74 -130 74 -84C40 -66 -24 -56 -66 -66Z", FEUTRE, { h: 2, dx: -6, dy: -6, t: 0.24 }) + feuille(fuseau(-10, -158, 14, -92, 13, -8), sombre(FEUTRE, 0.3), 0) + feuille(fuseau(-52, -92, -36, -146, 10, -6), clair(FEUTRE, 0.3), 0);
  const ruban_ = feuille(ruban([[-70, -72], [-30, -70], [24, -78], [76, -94]], 18), FOULARD, 1);
  const bord = volume("M-150 -30C-128 -62 -78 -66 -20 -72C44 -78 104 -88 146 -104C150 -84 128 -66 96 -56C40 -42 -30 -40 -76 -26C-108 -16 -140 -12 -150 -30Z", FEUTRE, { h: 3, dx: -4, dy: -6, t: 0.24 }) + couture("M-138 -28C-110 -30 -60 -46 0 -54C50 -60 104 -74 134 -88", clair(FEUTRE, 0.45), 2);
  const plumeC = plume(56, -78, 14, "#eef0f4", 1.16, { cassee: true }) + volume(disque(56, -80, 9), P.laiton, { h: 1, dx: -2, dy: -2 });

  const corps = volume("M92 530C92 458 112 398 156 372C190 354 224 346 256 346C290 346 324 354 356 372C400 398 418 458 418 530Z", OLIVE, { h: 3, t: 0.22 }) + cou(teint, -7);
  const veste =
    tissu("M196 372C160 390 128 430 122 530H232C222 480 218 430 224 396Z", OLIVE, [[180, 400, 156, 524, 20, -8]], { h: 2 }) + tissu("M316 372C352 390 384 430 390 530H280C290 480 294 430 288 396Z", OLIVE, [[332, 400, 356, 524, 20, 8]], { h: 2 }) + feuille("M224 400L256 420L288 400L282 530H230Z", "#efe0bd", 1) + couture("M256 424V526", "#a8683f", 2) + sangle([[178, 384], [240, 456], [300, 530]], 18, { boucle: 1 }) + piece(158, 466, 0.95, -8, mix(OLIVE, "#fff0d6", 0.4));
  const echarpe =
    tissu("M330 356C352 368 372 404 366 440L350 428L340 446C334 414 322 388 306 372Z", sombre(FOULARD, 0.1), [[326, 368, 352, 424, 9, -4]], { h: 2 }) + tissu("M192 332C176 346 170 362 176 376C210 408 300 408 336 374C340 360 334 344 320 332C296 366 218 366 192 332Z", FOULARD, [[196, 352, 256, 390, 12, 6], [318, 350, 266, 384, 9, -5, true]], { h: 2 }) +
    feuille([[200, 370], [228, 388], [262, 392], [296, 384], [318, 366], [240, 372], [280, 372]].map(([x, y]) => disque(x, y, 4)).join(""), "#ffe7c4", 0);
  // le collet : une boucle de fil de laiton pendue à l'épaule
  const collet = feuille(`${disque(126, 448, 32, 38)}${disque(126, 448, 28, 34)}`, "#f0cf86", 1) + feuille(ruban([[140, 414], [156, 394], [172, 380]], 4) + plaque(133, 406, 12, 9, 3), "#f0cf86", 1);

  return calques([
    ["fond", theatre({ couleurs: ["#fffce4", "#faf0be", "#ecdc93", "#d3c272", "#b3a35a", "#8d7f45"], motif: "feuilles", graine: 52 }) + fil(110, -10, 80) + feuille(lame(110, 76, 104, 112, 22, 4), "#e08a4a", 1) + fil(420, -10, 96) + feuille(lame(420, 92, 428, 126, 22, -4), "#d3a645", 1)],
    ["cape", ""],
    ["corps", corps],
    ["tenue", veste + collet + echarpe + chainette([[352, 398], [364, 420], [362, 436]], 3.4, P.fer) + poser(piege(), 366, 468, -14) + (wounded ? dechirure(212, 470, 1.3, 20, sombre(OLIVE, 0.55)) : "")],
    ["tete", poser(bordArriere + nuque + v.oreille + v.peau + poils + v.traits + (wounded ? "" : paille), ...pose)],
    ["cheveux", poser((wounded ? "" : meche) + calotte + ruban_ + plumeC + bord + (wounded ? dechirure(-28, -112, 0.8, 24, sombre(FEUTRE, 0.6)) : ""), ...pose)],
    ["blessure", wounded && poser(bandage({ large: 53, y: -34, pente: -8, joue: [-24, 40] }) + meches([[-54, -30, -70, 40, 18, 5]], POIL, 1), ...pose)],
  ], { wounded });
}
