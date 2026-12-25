// Hermance, porte-étendard : elle a gardé l'étendard avec tous ses accrocs, et sait dire de qui vient chacun.
import {
  P, bandage, bouclier, calques, clair, cou, couture, dans, dechirure, disque, eclat, feuille, fil, fuseau, piece, plaque, poing, poser, rivet, rouage, ruban, sangle, sombre, theatre, tissu, visage, volume,
} from "./style.mjs";

const BRIQUE = "#c4573f";
const ACIER = "#a9b6cc";
const TOILE = "#fff1d6";

export function veteran_porte_etendard({ wounded = false } = {}) {
  const teint = "#84513f";
  const v = visage({
    forme: "ovale", tour: 0.34, teint, joues: 0.65, nez: "large", rides: 0.4,
    yeux: { iris: "#8a5230", h: 12.5, l: 17, cils: 0.55, ouvert: wounded ? [0.32, 0.82] : [0.84, 0.84], regard: [2.5, -1] },
    sourcils: { couleur: "#2c2136", e: 7, l: 41, incline: wounded ? [-6, -4] : [3, 1], arc: 10, y: wounded ? -21 : [-24, -27] },
    bouche: { type: wounded ? "fier" : "sourire", l: 21, levre: "#bd5a55", trait: "#5a2433" },
  });
  const pose = wounded ? [252, 226, -8, 1.1] : [254, 215, 2, 1.1];
  // cheveux ras : un simple voile sombre sur le crâne, un trait rasé sur la tempe
  const cheveux = feuille("M57 -46C62 -76 36 -99 2 -97C-40 -96 -66 -66 -64 -26C-63 -14 -61 -4 -58 4C-55 -10 -56 -24 -50 -38C-34 -52 -12 -66 14 -68C34 -69 48 -60 57 -46Z", "#4a3340", 0) + feuille(fuseau(-46, -64, 2, -90, 9, -8), "#6d4d55", 0) + feuille(fuseau(-60, -34, -30, -58, 4, -3) + fuseau(-60, -24, -44, -40, 3.5, -2), teint, 0);
  const boucleO = feuille(disque(-58, 40, 14) + disque(-59, 39, 9.5), P.laiton, 1);

  // l'étendard : la toile claque derrière la tête, avec ses trous, ses pièces et sa frange d'or
  const TISSU = "M392 52C350 26 306 64 252 44C204 26 158 50 104 40L118 66L76 78L104 104L48 118L88 142L36 168L80 188L46 226C104 240 158 212 220 232C280 250 340 222 402 238Z";
  const trou = (d) => feuille(d, "#e6b25c", 0);
  const etendard =
    volume(TISSU, TOILE, {
      h: 3, dx: -6, dy: -5, t: 0.16,
      dessus:
        feuille("M20 86C100 74 160 106 240 92C300 80 350 96 410 88V132C350 138 300 122 240 134C160 148 100 116 20 128Z", BRIQUE, 0) + feuille(fuseau(348, 30, 356, 244, 30, 8) + fuseau(206, 26, 200, 244, 26, -8) + fuseau(76, 30, 70, 244, 18, 6), "#43306b", 0, 'opacity=".16"'),
    }) +
    poser(bouclier(0, 0, 46, { couleur: "#5f7fae" }), 128, 138) +
    trou("M196 66L208 60L214 70L206 80L194 76Z") + trou("M84 196L98 190L106 200L96 210Z") + piece(364, 176, 1, 8, "#9fb4c8") + piece(214, 206, 0.8, -10, BRIQUE) + couture("M350 60L336 92L346 112", BRIQUE, 2.4);
  const hampe = volume(plaque(394, 26, 15, 480, 6), "#e8b25a", { h: 2, dx: -4, dy: 0, t: 0.32 }) + feuille([54, 142, 230].map((y) => plaque(390, y, 23, 9, 3)).join(""), P.cuirSombre, 1) + volume("M401 -14L416 14L401 38L386 14Z", clair(P.laiton, 0.2), { h: 2, dx: -4, dy: -2 });

  const corps = volume("M62 530C62 456 84 390 136 364C178 346 218 338 256 338C296 338 336 346 378 364C430 390 450 456 450 530Z", BRIQUE, { h: 3, t: 0.22 }) + cou(teint, -4);
  const plastron =
    volume("M160 392C184 398 200 380 206 360C228 392 288 392 308 360C314 380 330 398 354 392C372 430 372 486 360 530H152C142 486 142 430 160 392Z", ACIER, { h: 2, dx: -7, dy: -7, t: 0.26 }) + feuille(fuseau(257, 396, 257, 530, 7, 0), sombre(ACIER, 0.35), 0) + feuille(fuseau(188, 420, 180, 520, 13, -5), clair(ACIER, 0.65), 0) +
    feuille(ruban([[158, 394], [186, 392], [206, 362]], 9) + ruban([[356, 394], [328, 392], [308, 362]], 9), clair(P.laiton, 0.1), 1) + feuille("M300 440L322 424L326 430L306 446ZM296 456L312 446L314 451L299 461Z", sombre(ACIER, 0.38), 0) + feuille(ruban([[206, 361], [230, 382], [257, 388], [284, 382], [308, 361]], 10), clair(P.laiton, 0.1), 1) +
    [[172, 412], [342, 412], [166, 470], [350, 470]].map(([x, y]) => rivet(x, y, 5)).join("") + rouage(216, 440, 17, { dents: 10, h: 1 });
  const epaule = volume("M52 470C50 420 74 380 116 366C146 360 166 376 170 404C140 410 96 430 52 470Z", ACIER, { h: 2, dx: -6, dy: -7, t: 0.26 }) + feuille(ruban([[56, 464], [100, 428], [168, 404]], 8), P.laiton, 1) + rivet(96, 398, 5) + rivet(134, 384, 5);
  const foulard = tissu("M200 326C188 338 180 350 180 362C210 396 300 396 332 362C332 350 324 338 312 326C300 350 214 350 200 326Z", "#e8b25a", [[206, 344, 250, 376, 10, 4], [312, 344, 268, 374, 8, -4]], { h: 2 });

  return calques([
    ["fond", theatre({ couleurs: ["#fff9e0", "#fff0bd", "#fcdc8e", "#f2c266", "#dfa347", "#b97a35"], motif: "nuages", graine: 41 })],
    ["cape", etendard + hampe],
    ["corps", corps],
    ["tenue", plastron + epaule + foulard + (wounded ? dechirure(126, 478, 1.35, 34, sombre(BRIQUE, 0.55)) + feuille("M296 404L286 432L300 446L288 474L306 502L302 474L314 446L300 430Z", sombre(ACIER, 0.6), 0) : "")],
    ["tete", poser(v.oreille + boucleO + v.peau + v.traits, ...pose)],
    ["cheveux", poser(cheveux, ...pose)],
    ["arme", tissu("M372 420C400 412 432 424 446 446C458 480 456 510 448 530H352C362 496 366 452 372 420Z", BRIQUE, [[400, 436, 404, 520, 14, 4]], { h: 2 }) + volume("M364 428L446 422L448 448L362 454Z", P.cuir, { h: 1, dx: -3, dy: -3 }) + poing({ x: 402, y: 396, angle: 2, taille: 1.24, peau: teint })],
    ["blessure", wounded && poser(bandage({ large: 57, y: -50, joue: [-28, 38] }), ...pose)],
  ], { wounded });
}
