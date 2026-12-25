// Le Champion de la nuit : pas de visage. Un masque lisse, moitié lune moitié ombre, deux lueurs d'or, un manteau piqué d'étoiles, une lame en croissant.
import {
  P, brasLeve, calques, clair, collage, croissant, dans, dechirure, degrade, disque, eclat, feuille, fil, fuseau, galon, gloire, halo, lame, mix, piece, plaque, poser, rivet, rouage, sombre, teinte, theatre, tissu, traceRouage, volume,
} from "./style.mjs";

const NUIT = "#5146a0";
const FONCE = "#2b2560";
const OR = "#ffd873";

const TOUR = "M4 -166C40 -150 118 -118 122 -34C124 26 110 88 84 138Q0 172 -84 138C-110 88 -124 26 -122 -34C-118 -112 -52 -146 4 -166Z";
const OUVERTURE = "M0 -116C52 -116 80 -68 78 -10C76 52 46 106 0 132C-46 106 -76 52 -78 -10C-80 -68 -52 -116 0 -116Z";
const MASQUE = "M0 -82C42 -82 60 -48 58 -4C56 44 28 88 0 106C-28 88 -56 44 -58 -4C-60 -48 -42 -82 0 -82Z";

const etoiles = (liste) => collage(liste.map(([x, y, r]) => eclat(x, y, r, r > 7 ? "#fff3c9" : "#cfc6ff", 0)).join(""), 0);

/** La lame en croissant, poignée en (0, 0). */
const cimeterre = () =>
  volume("M-10 -26C-66 -108 -62 -238 48 -322C20 -240 14 -130 15 -26Z", "#cdd3f3", { h: 3, dx: 9, dy: 4, t: 0.3 }) + feuille(fuseau(-28, -120, 34, -300, 6, -16), "#ffffff", 0) + feuille(disque(-14, -84, 5) + disque(-20, -112, 4) + disque(-22, -138, 3), sombre(NUIT, 0.3), 0) +
  volume(plaque(-8, -20, 16, 66, 5), FONCE, { h: 1, dx: -2, dy: 0 }) + volume("M-40 -34C-20 -20 20 -20 40 -34C34 -8 14 -8 0 -8C-14 -8 -34 -8 -40 -34Z", P.laiton, { h: 2, dx: -2, dy: -3 }) + volume(disque(0, 52, 11), P.laiton, { h: 1, dx: -2, dy: -2 });

export function champion_nuit({ wounded = false, elite = false } = {}) {
  const pose = wounded ? [262, 226, -7, 1.02] : elite ? [258, 212, 0, 1.02] : [260, 219, 3, 1.02];
  const oeil = (s, ferme) => {
    const d = `M${s * 10} 6C${s * 18} -${ferme ? 0 : 10} ${s * 36} -${ferme ? 6 : 18} ${s * 47} -14C${s * 46} ${ferme ? 0 : 6} ${s * 28} 16 ${s * 10} 6Z`;
    return `<ellipse cx="${s * 28}" cy="-2" rx="40" ry="32" fill="${halo([[OR, 0.85], [OR, 0]])}"/>` + feuille(d, "#3a2a5c", 0) + dans(d, `<ellipse cx="${s * 28}" cy="0" rx="17" ry="11" fill="${halo(["#fffdf0", "#ffe58f", "#ffb93f"])}"/>`);
  };
  const masque =
    volume(MASQUE, "#a99fd6", { h: 2, dx: -5, dy: -5, t: 0.22 }) + dans(MASQUE, feuille("M20 -96C-36 -58 -42 46 26 116L-80 120V-96Z", degrade(["#fffaf0", "#f0e6fb"], 60), 2)) +
    croissant(2, -50, 13, "#ffcf6a", 1, -90) + feuille(fuseau(-7, 58, 9, 58, 4, 2), sombre("#a99fd6", 0.45), 0) + oeil(-1, false) + oeil(1, wounded);
  const fissure = feuille("M30 -78L20 -52L34 -40L24 -20L30 -8L20 -20L26 -38L12 -50Z", FONCE, 0) + feuille("M50 34L34 42L38 56L26 66L42 58L40 44Z", FONCE, 0) + feuille("M24 -60L22 -50L30 -42L27 -30L25 -38L16 -50Z", OR, 0);
  const capucheAvant =
    collage(`<path fill-rule="evenodd" d="${TOUR}${OUVERTURE}" fill="${teinte(NUIT)}"/>`, 3) + feuille(fuseau(-106, -36, -22, -146, 22, -16) + fuseau(14, -152, 96, -84, 13, -12), clair(NUIT, 0.24), 0) + feuille(fuseau(106, -20, 78, 132, 18, -12) + fuseau(-106, 10, -76, 132, 16, 10), sombre(NUIT, 0.24), 0) +
    galon([[-1, -116], [48, -98], [74, -52], [78, -8], [66, 52], [36, 104], [0, 130], [-36, 104], [-66, 52], [-78, -8], [-74, -52], [-48, -98], [-1, -116]], elite ? 9 : 5) + etoiles([[-94, 26, 9], [-66, -100, 7], [66, -108, 10], [98, 34, 7], [-84, 94, 6], [84, 86, 8], [6, -140, 6]]);

  const corps =
    tissu("M20 530C22 450 58 386 128 358C178 340 220 334 256 334C294 334 336 340 386 358C454 386 490 450 492 530Z", NUIT, [[118, 390, 66, 520, 30, -10], [186, 392, 158, 524, 22, -8], [394, 390, 446, 520, 30, 10], [326, 392, 354, 524, 22, 8], [150, 380, 104, 520, 14, -10, true]], { h: 3 }) +
    etoiles([[92, 452, 11], [146, 484, 7], [402, 430, 7], [440, 484, 12], [350, 470, 9], [130, 424, 5], [382, 502, 6]]);
  const mantelet =
    tissu("M176 330C128 346 88 372 66 412C120 452 196 470 256 470C316 470 392 452 446 412C424 372 384 346 336 330Q256 378 176 330Z", mix(NUIT, "#7f73d0", 0.4), [[170, 352, 116, 436, 20, -8], [342, 352, 396, 436, 20, 8], [206, 372, 190, 460, 13, -4, true]], { h: 3 }) + etoiles([[128, 410, 11], [176, 440, 7], [386, 402, 8], [336, 444, 11], [100, 402, 6], [416, 420, 6]]) +
    (elite ? galon([[70, 414], [124, 444], [196, 462], [256, 466], [316, 462], [388, 444], [442, 414]], 9) : "");
  const pan = tissu("M256 372L304 392C322 440 330 490 328 530H184C182 490 190 440 208 392Z", FONCE, [[232, 400, 218, 520, 14, -4], [282, 400, 296, 520, 14, 4]], { h: 1 });
  // l'agrafe : un rouage qui montre la phase de la lune
  const agrafe = rouage(256, 402, 31, { dents: 14, h: 2, moyeu: 0.1 }) + feuille(disque(256, 402, 17), FONCE, 1) + croissant(258, 402, 12, "#fff0bd", 0, -20);

  return calques([
    ["fond", theatre({ couleurs: ["#fffaf0", "#f3e6ff", "#dcc8fb", "#bba3f0", "#957ddd", "#6d58bd"], graine: 17, soleil: "#fff6d8" }) + fil(330, -10, 40) + eclat(330, 50, 13, "#fff3c9") + fil(378, -10, 78) + eclat(378, 86, 10, "#fff3c9") + fil(420, -10, 122) + croissant(420, 136, 15)],
    ["aura", elite && gloire({ cx: 258, cy: 204, r: 186 })],
    ["cape", ""],
    ["corps", corps],
    ["tenue", pan + mantelet + (wounded ? dechirure(376, 420, 1.5, -34, "#1f1a48") + piece(166, 412, 1.05, 12, "#c3baf0") : "")],
    ["tete", poser(feuille(TOUR, FONCE, 2) + feuille(disque(0, 8, 74, 100), "#1f1a48", 0) + masque + (wounded ? fissure : ""), ...pose)],
    ["cheveux", poser(capucheAvant, ...pose)],
    ["accessoire", agrafe],
    ["arme", poser(cimeterre(), 98, 424, -3) + brasLeve(98, 442, { angle: -4, cote: -1, manche: FONCE, bracelet: P.laiton, main: "#8a7fce" })],
    ["blessure", wounded && poser(
      feuille("M-128 -76C-70 -112 10 -140 84 -138L92 -114C20 -114 -62 -86 -122 -50Z", "#efe2cf", 1) + feuille("M-124 -50C-60 -84 20 -122 104 -112L108 -94C30 -100 -54 -62 -122 -32Z", "#fff6e6", 1) + feuille(lame(-122, -44, -160, -14, 16, 6) + lame(-122, -44, -146, 10, 15, -6), "#fff6e6", 1) + feuille(disque(-122, -46, 9), "#fffdf4", 1),
      ...pose)],
    ["eclat", elite && eclat(96, 96, 15) + eclat(430, 250, 12) + eclat(400, 330, 8)],
  ], { wounded });
}
