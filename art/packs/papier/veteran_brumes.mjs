// Anselme, souffleur de brumes : longue barbe tressée, joues cuites par le four, canne de verrier où tourne un peu de brume.
import {
  LIN_OCRE, P, bandage, barbe, brasLeve, calques, clair, cou, couture, dans, dechirure, degrade, disque, eclat, feuille, fil, fiole, fuseau, halo, lame, meches, mix, piece, plaque, poser, rivet, rouage, ruban, sangle, sombre, theatre, tissu, visage, volume, volute,
} from "./style.mjs";

const BARBE = "#eef0f8";
const TABLIER = "#356f8d";
const BONNET = "#2f5f80";
const BRUME = "#c9f0f7";

export function veteran_brumes({ wounded = false } = {}) {
  const teint = "#e3a57f";
  const v = visage({
    forme: "large", tour: 0.32, teint, joues: 1.1, nez: "fort", rides: 0.7,
    yeux: { iris: "#4f93b5", h: 11, l: 16, ouvert: wounded ? [0.32, 0.8] : [0.72, 0.72], regard: [4, -2.5] },
    sourcils: { couleur: "#dfe2ee", e: 13, l: 43, incline: wounded ? [-6, -5] : [-4, -6], arc: 7, y: wounded ? -22 : -25 },
    bouche: false,
  });
  const pose = wounded ? [240, 206, -7, 1.06] : [242, 194, 2, 1.06];
  const poil = barbe({ type: "nattee", couleur: BARBE, axe: v.axe, b: { type: wounded ? "neutre" : "paisible", levre: "#c97f70" } });
  const nuque = meches([[-48, -10, -86, 44, 34, 8], [-46, 10, -72, 70, 30, 6]], sombre(BARBE, 0.22), 2, [disque(-2, -32, 71, 72)]) + "";
  const tempes = meches([[-58, -34, -72, 28, 20, 5], [56, -38, 62, 14, 14, -4]], BARBE, 1);
  // le calot de verrier : feutre bleu, bande de cuir, une petite lentille orangée
  const calot =
    volume("M-74 -36C-84 -96 -58 -132 -6 -134C46 -134 76 -100 68 -44C40 -62 -36 -58 -74 -36Z", BONNET, { h: 2, dx: -6, dy: -7, t: 0.24 }) + feuille(fuseau(-52, -76, -16, -122, 12, -8), clair(BONNET, 0.3), 0) + feuille(ruban([[-78, -34], [-40, -54], [6, -62], [44, -58], [72, -44]], 20), P.cuir, 1) + couture("M-72 -30C-44 -48 -4 -56 40 -52L66 -40", clair(P.cuir, 0.4), 1.6) +
    volume(disque(10, -62, 16), P.laiton, { h: 1, dx: -2, dy: -2 }) + feuille(disque(10, -62, 10.5), "#ffb35c", 0) + feuille(fuseau(4, -58, 12, -69, 4, -1), "#fff3d6", 0);

  const corps = volume("M54 530C54 454 78 390 132 362C174 344 214 336 252 336C294 336 336 344 378 362C432 390 454 454 454 530Z", "#e9d9c0", { h: 3, t: 0.2 }) + cou(teint, 6);
  const tablier = tissu("M172 376Q252 402 334 376L366 530H138Z", TABLIER, [[190, 400, 172, 526, 18, -4], [318, 400, 340, 526, 16, 4]], { h: 2 }) + feuille(ruban([[160, 350], [174, 372], [186, 392]], 20) + ruban([[344, 350], [332, 372], [320, 392]], 20), sombre(TABLIER, 0.1), 1) + rivet(184, 392, 6) + rivet(322, 392, 6) + couture("M182 396Q252 418 326 396", clair(TABLIER, 0.4));
  const bandouliere = sangle([[104, 396], [150, 440], [206, 486], [262, 520]], 22) + fiole(124, 440, 0.92, { liquide: "#9ad8e8", niveau: 0.85, angle: 12 }) + fiole(166, 472, 0.92, { liquide: "#f3e9ff", niveau: 0.8, angle: 10 }) + fiole(330, 470, 0.9, { liquide: "#b9e8c8", niveau: 0.8, angle: -10 });

  // la canne de verrier : un long tube, et au bout la bulle encore tiède où dort un peu de brume
  const bulle = "M-9 -262C-14 -272 -56 -290 -58 -334C-58 -372 -30 -392 0 -392C30 -392 58 -372 58 -334C56 -290 14 -272 9 -262Z";
  const canne =
    volume(plaque(-6, -262, 12, 390, 5), "#8f7a86", { h: 2, dx: -3, dy: 0, t: 0.32 }) + feuille(plaque(-10, -150, 20, 62, 5), P.cuir, 1) + feuille(plaque(-9, -86, 18, 7, 3) + plaque(-9, -160, 18, 7, 3), P.laiton, 1) +
    `<ellipse cx="0" cy="-274" rx="60" ry="46" fill="${halo([["#ff9d4d", 0.75], ["#ff9d4d", 0]])}"/>` + feuille(bulle, degrade([["#ffffff", 0.75], ["#bdeaf4", 0.6], ["#ffd9a0", 0.85], ["#ff9148", 0.95]], 90), 2) +
    dans(bulle, volute(6, -338, 26, { sens: 1, depart: 60, e: 15, suite: [[-18, -306], [-44, -312]] }) + feuille(disque(-26, -352, 5) + disque(-14, -366, 3.5) + disque(34, -322, 4), "#ffffff", 0)) +
    `<path d="${bulle}" fill="none" stroke="#ffffff" stroke-width="3" opacity=".75"/>` + feuille(lame(-42, -318, -26, -374, 11, -10), "#ffffff", 0, 'opacity=".95"') + feuille(plaque(-12, -268, 24, 12, 4), "#ffb35c", 1);
  // la vapeur : elle s'enroule derrière lui, puis devant son épaule
  const derriere = volute(92, 150, 46, { sens: 1, depart: 40, e: 20, suite: [[104, 214], [66, 236], [30, 262]] }) + volute(150, 66, 27, { sens: -1, depart: 120, e: 13, suite: [[116, 92], [84, 88]] }) + volute(70, 294, 26, { sens: -1, depart: 60, e: 13, suite: [[104, 312], [140, 300]] }) + volute(462, 304, 25, { sens: 1, depart: 110, e: 12, suite: [[436, 338], [410, 350]] });
  const devant = volute(84, 392, 27, { sens: 1, depart: 70, e: 14, couleur: BRUME, suite: [[60, 424], [30, 428]] });

  return calques([
    ["fond", theatre({ couleurs: ["#f7feff", "#ddf5fa", "#c0ebf4", "#a3deec", "#86cde1", "#64b0cd"], motif: "nuages", graine: 61, soleil: "#ffffff" })],
    ["cape", derriere],
    ["corps", corps],
    ["tenue", tablier + bandouliere + (wounded ? dechirure(300, 452, 1.3, -14, sombre(TABLIER, 0.55)) + piece(222, 494, 1, 8, "#9ad8e8") : "")],
    ["tete", poser(nuque + v.oreille + v.peau + poil + v.traits, ...pose)],
    ["cheveux", poser(tempes + calot, ...pose)],
    ["accessoire", devant],
    ["arme", poser(canne, 400, 440, 4) + brasLeve(398, 440, { angle: 4, manche: "#e9d9c0", bracelet: P.cuir, main: teint })],
    ["blessure", wounded && poser(bandage({ large: 63, y: -42, pente: -7, joue: [-32, 30], toile: LIN_OCRE }), ...pose)],
  ], { wounded });
}
