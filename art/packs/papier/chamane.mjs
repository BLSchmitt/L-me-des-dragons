// La Chamane : crinière rousse, tresses à perles, peintures claires sur les pommettes, gant de cuivre et long fil jusqu'à la ceinture.
import {
  P, bandage, calques, clair, dans, dechirure, disque, eclair, eclat, fanee, feuille, fil, fuseau, galon, gloire, lame, meches, mix, paume, piece, plaque, poser, rivet, rouage, ruban, sombre, theatre, tissu, traceRouage, tresse, visage, volume,
} from "./style.mjs";

const ROUX = "#d8643a";
const DRAP = "#e9b455";

const perle = (x, y, r, c) => volume(disque(x, y, r), c, { h: 1, dx: -r * 0.2, dy: -r * 0.25 });

export function chamane({ wounded = false, elite = false } = {}) {
  const teint = "#e6a87a";
  const v = visage({
    forme: "ovale", tour: 0.38, teint, joues: 0.5, nez: "retrousse",
    yeux: { iris: "#8a4f2c", h: 12.5, l: 17, cils: 0.7, ouvert: wounded ? [0.3, 0.8] : [0.92, 0.92] },
    sourcils: { couleur: sombre(ROUX, 0.42), e: 7.5, l: 40, incline: wounded ? [-6, -4] : 3, arc: 7, y: wounded ? -21 : -24 },
    bouche: { type: wounded ? "neutre" : "demi", l: 17, levre: "#c25f57", trait: "#6d2c3c" },
  });
  // peintures : deux traits clairs sous chaque œil, un point au front
  const [g, d] = v.axe.yeux;
  const trace = (x, y, l, s) => fuseau(x - l / 2, y - s * 3, x + l / 2, y + s * 3, 8.5, s * -2);
  const blanc = "#fff4dc";
  const peintures =
    dans(v.contour, feuille(trace(g[0] - 7, 23, 33, 1) + trace(g[0] - 3, 34, 24, 1) + trace(d[0] + 6, 23, 30, -1) + trace(d[0] + 2, 34, 22, -1), blanc, 0)) +
    feuille(disque(v.axe.x, -40, 4.2) + disque(v.axe.x, -52, 3) + disque(v.axe.x, -61, 2), blanc, 0);
  const pose = wounded ? [256, 224, -7, 1.1] : elite ? [256, 208, 3, 1.1] : [256, 214, -3, 1.1];

  const criniere = meches(
    [[-20, -92, -84, -140, 58, 12], [-26, -84, -134, -84, 74, 26], [-36, -56, -152, -24, 76, 34], [-40, -16, -156, 46, 74, 32], [-44, 20, -134, 112, 68, 26], [-36, 50, -88, 150, 58, 16],
      [14, -94, 62, -142, 54, -12], [28, -84, 118, -84, 68, -24], [42, -54, 128, -14, 66, -28], [44, -14, 124, 54, 64, -26], [42, 24, 104, 116, 58, -20], [34, 50, 64, 146, 50, -10]],
    sombre(ROUX, 0.32), 2, [disque(0, -14, 82, 96)],
  );
  const dessus =
    meches(
      [[-18, -100, -70, -126, 44, 10], [-34, -82, -114, -66, 52, 22], [-50, -50, -124, -2, 46, 24], [-58, -14, -112, 54, 36, 18], [18, -100, 66, -122, 40, -10], [38, -80, 104, -56, 46, -20], [54, -44, 106, 8, 38, -20], [60, -8, 94, 60, 30, -14]],
      ROUX, 2, ["M66 10C82 -60 54 -114 6 -116C-48 -118 -84 -76 -76 -14C-75 4 -70 20 -64 34C-62 8 -60 -14 -50 -32C-32 -40 -8 -54 8 -76C18 -54 38 -42 54 -34C60 -20 63 -4 66 10Z"],
    ) +
    feuille(lame(6, -108, -64, 2, 44, 26), clair(ROUX, 0.12), 1) + feuille(lame(10, -108, 64, 0, 40, -24), clair(ROUX, 0.08), 1) + feuille(lame(2, -112, -96, -34, 34, 26), clair(ROUX, 0.26), 1) + feuille(lame(14, -112, 88, -30, 28, -22), clair(ROUX, 0.2), 1);
  // deux mèches qui repassent sur les bouts du bandage
  const parDessus = feuille(lame(-40, -78, -76, 6, 30, 14), fanee(ROUX), 1) + feuille(lame(50, -76, 72, 4, 26, -10), fanee(ROUX), 1);
  // la coiffe : un rouage de cuivre et trois plumes
  const plume = (x, y, a, c, t = 1) => poser(volume("M0 0C-16 -24 -15 -62 2 -92C17 -62 15 -24 4 0Z", c, { h: 2, dx: -3, dy: -2, t: 0.22 }) + feuille(plaque(0.5, -84, 2.5, 96, 1), clair(c, 0.6), 0) + feuille("M-13 -44L-3 -38L-13 -34ZM14 -56L5 -50L14 -46Z", sombre(c, 0.5), 0), x, y, a, t);
  const coiffe = plume(-52, -76, -52, "#5fb0a6", 0.92) + plume(-46, -86, -30, "#fff0d2") + plume(-34, -92, -8, "#f2727a", 0.86) + rouage(-42, -80, 21, { couleur: P.cuivre, dents: 10, h: 2 }) + feuille(disque(-42, -80, 8), "#ffdd3c", 1);
  const boucle = feuille(ruban([[-66, 22], [-66, 34]], 3), P.laiton, 0) + volume("M-66 34L-56 50L-66 66L-76 50Z", P.cuivre, { h: 1, dx: -2, dy: -2 });

  const tresses =
    tresse([[176, 306], [166, 330], [160, 354], [158, 378], [160, 402]], 30, ROUX) + feuille(plaque(150, 414, 22, 11, 4), P.laiton, 1) + feuille(lame(161, 424, 156, 468, 24, 4), clair(ROUX, 0.1), 1) + perle(161, 340, 8, "#5fb0a6") +
    tresse([[338, 302], [348, 326], [354, 350], [356, 374], [354, 398]], 30, ROUX) + feuille(plaque(343, 410, 22, 11, 4), P.laiton, 1) + feuille(lame(354, 420, 360, 466, 24, -4), clair(ROUX, 0.1), 1) + perle(352, 338, 8, "#fff0d2");

  const cou = volume("M222 262C224 298 220 314 200 328L256 396L312 328C292 314 288 298 290 262Z", sombre(teint, 0.1), { h: 1, t: 0.14 });
  const epaules = volume("M58 530C54 446 76 382 126 358C166 340 206 334 256 334C306 334 346 340 386 358C436 382 458 446 454 530Z", teint, { h: 3, t: 0.18 });
  // drapés plissés : trois pans qui se croisent
  const plisA = Array.from({ length: 5 }, (_, i) => [186 - i * 13, 358 + i * 16, 350 - i * 30, 470 + i * 14, 11, 8]);
  const plisB = Array.from({ length: 5 }, (_, i) => [326 + i * 12, 358 + i * 16, 160 + i * 32, 470 + i * 14, 11, -8, i % 2 === 1]);
  const drapes =
    tissu("M96 530C100 460 112 396 138 354L194 340C236 376 300 420 384 442L410 530Z", mix(DRAP, "#d98a50", 0.45), plisA, { h: 2 }) +
    tissu("M412 530C416 460 402 396 374 354L318 340C276 376 206 424 120 456L96 530Z", DRAP, plisB, { h: 2 });
  const collier = feuille(ruban([[186, 340], [214, 370], [256, 384], [298, 370], [326, 340]], 5), P.cuir, 1) + [[199, 356, 7, "#fff0d2"], [220, 373, 8, "#5fb0a6"], [292, 373, 8, "#5fb0a6"], [313, 356, 7, "#fff0d2"]].map((q) => perle(...q)).join("");
  // le petit totem : visage de bois à trois étages, au bout du collier
  const totem = poser(
    volume(plaque(-17, 0, 34, 62, 8), P.bois, { h: 2, dx: -4, dy: -3, t: 0.28 }) + feuille("M-30 14L-16 8V26L-28 24ZM30 14L16 8V26L28 24Z", "#5fb0a6", 1) + feuille(disque(-7, 16, 5) + disque(7, 16, 5), "#ffdd3c", 0) + feuille(disque(-7, 16, 2) + disque(7, 16, 2), P.nuit, 0) +
      feuille("M-9 32H9L5 40H-5Z", sombre(P.bois, 0.5), 0) + feuille(plaque(-19, 46, 38, 7, 3), P.cuivre, 1),
    256, 384,
  );
  // la main gauche (à droite de l'image) gantée de cuivre, le fil enroulé qui descend, l'étincelle au creux
  const cuivre = "#c2623c";
  const filCuivre = feuille(ruban([[404, 404], [372, 424], [352, 456], [318, 470], [300, 452], [318, 440], [330, 462], [304, 492], [256, 500], [200, 484]], 5), "#ffb27a", 1);
  const gant =
    tissu("M398 366L444 356C456 400 456 460 440 530H352C376 480 392 420 398 366Z", teint, [], { h: 2 }) + volume("M392 372L448 360L454 402L388 414Z", cuivre, { h: 2, dx: -4, dy: -4, t: 0.28 }) + [[402, 392], [420, 388], [439, 384]].map(([x, y]) => rivet(x, y, 4)).join("") +
    filCuivre + feuille([0, 1, 2].map((i) => plaque(384 + i * 3, 418 + i * 11, 66, 6, 3)).join(""), "#ffb27a", 1) +
    paume({ x: 414, y: 326, angle: 10, taille: 1.3, cote: -1, peau: cuivre }) + feuille(traceRouage(414, 330, 15, { dents: 9 }), "#ffdd3c", 1);
  const foudre = eclair(424, 200, 0.95, { angle: 12 }) + eclair(468, 246, 0.46, { angle: 38, couleur: "#fff2a0", h: 1 }) + eclair(372, 262, 0.36, { angle: -34, couleur: "#fff2a0", h: 1 });

  return calques([
    ["fond", theatre({ couleurs: ["#fffce6", "#fff3b8", "#ffe389", "#c9d78c", "#8fbd93", "#5e998e"], motif: "feuilles", graine: 6 }) + fil(120, -10, 96) + rouage(120, 112, 20, { couleur: P.cuivre, dents: 10 }) + fil(188, -10, 40) + rouage(188, 52, 13, { couleur: P.laiton, dents: 9 })],
    ["aura", elite && gloire({ cy: 204, r: 188 })],
    ["cape", poser(criniere, ...pose)],
    ["corps", epaules + cou],
    ["tenue", drapes + (elite ? galon([[318, 342], [276, 376], [206, 424], [122, 457]], 8) : "") + collier + totem + (wounded ? dechirure(262, 474, 1.25, 40, sombre(DRAP, 0.5)) + piece(150, 480, 0.9, -12, clair(DRAP, 0.4)) : "")],
    ["tete", poser(v.oreille + v.peau + peintures + v.traits + boucle, ...pose)],
    ["cheveux", poser(dessus + coiffe, ...pose) + tresses],
    ["accessoire", gant + foudre],
    ["blessure", wounded && poser(bandage({ large: 58, y: -48, joue: false }) + parDessus, ...pose)],
    ["eclat", elite && eclat(112, 170, 14) + eclat(92, 300, 10) + eclat(350, 74, 12)],
  ], { wounded });
}
