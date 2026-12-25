// Le Champion de la nuit : violet. Masque de nacre entrouvert sur ses rouages, la lame en croissant derrière lui.
import { alea, aplat, bille, clip, courbe, dessin, eclat, EMBLEMES, filet, g, gemme, halo, piece, rouage, serie, trait, vis } from "../style.mjs";
import { ecrin, poing } from "../visage.mjs";
import { bras, coque, cou, drape, epaule, grandeClef, moteur } from "../bustes.mjs";
import { poseTete, trappe } from "../figures.mjs";
import { cimeterre } from "../objets.mjs";

const NUIT = "#4a3fa8", V = "#A88BFF";
const semis = (g0, x, y, w, h, n) => { const r = alea(g0); return serie(n, (i) => { const [a, b, s] = [x + r() * w, y + r() * h, 2.4 + r() * 5]; return i % 3 ? `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(s * 0.42).toFixed(1)}" fill="#fff3c4"/>` : eclat(a, b, s * 1.7, "#ffe9a6"); }); };
export const champion_nuit = dessin((o) => {
  const manteau = [[256, 336], [170, 340], [104, 384], [60, 460], [14, 520], [30, 590], [482, 590], [500, 516], [452, 456], [408, 384], [342, 340]];
  const capuche = courbe([[-96, 104], [-120, 30], [-118, -40], [-86, -106], [-30, -146], [36, -164], [78, -120], [112, -48], [118, 30], [98, 104], [0, 126]], true);
  const oeil = (q) => { const f = o.wounded && q > 0 ? 0.4 : 1; return g(aplat("M-27 5C-14 -18 12 -20 26 -5C15 14 -12 18 -27 5Z", "#241552") + trait("M-27 5C-14 -18 12 -20 26 -5C15 14 -12 18 -27 5Z", "#e6b84a", 3.4) + aplat("M-19 3C-10 -11 9 -13 19 -3C10 10 -8 12 -19 3Z", "#ffc531") + aplat("M-10 1C-4 -6 5 -7 11 -1C5 5 -4 6 -10 1Z", "#fffbe2") + halo(0, 0, 44, "#ffd24a", 0.8), { x: q * 33 + 6, y: 4, s: q, sy: f }); };
  return [
    ecrin("#b7a2ff", "ecailles", { elite: o.elite, velours: "#2a2272", clairiere: 0.42 }),
    { id: "arme", svg: grandeClef(104, 126, -34, 1.25, "argent", 190) + g(cimeterre(350), { x: 432, y: 372, r: -4, s: 1.06 }) },
    { id: "cape", svg: drape(manteau, NUIT, [[[130, 420], [86, 500], [80, 580]], [[386, 420], [430, 500], [438, 580]]], manteau.slice(2, 5)) + `<g clip-path="${clip(`<path d="${courbe(manteau, true)}"/>`)}">${semis(7, 30, 350, 450, 170, 40)}</g>` },
    { id: "corps", svg: cou(258, 296, 256, 346, { r: 26, m: "argent" }) + coque("#2c2470", { l: 88, b: 84, y: 344 }) },
    { id: "tenue", svg: moteur(256, 452, 60, V, "lune", { fort: o.elite ? 1.8 : 1.35, m: "argent" }) + epaule(144, 398, 38, "argent", { bague: NUIT, elite: o.elite ? "laiton" : null }) + epaule(368, 398, 38, "argent", { bague: NUIT, elite: o.elite ? "laiton" : null }) },
    { id: "tete", svg: poseTete(piece(capuche, NUIT, 11) + `<g clip-path="${clip(`<path d="${capuche}"/>`)}">${semis(3, -110, -150, 220, 110, 16)}</g>` + piece(courbe([[-84, 86], [-94, 10], [-84, -58], [-46, -102], [0, -114], [46, -102], [84, -58], [94, 10], [84, 86], [0, 112]], true), "#1c1450", 6) + rouage(-62, -66, 26) + rouage(66, -62, 24, { m: "argent" }) + rouage(-78, 40, 20, { m: "orrose" }) + rouage(80, 44, 22) +
      piece(courbe([[0, -92], [46, -82], [72, -44], [76, 6], [64, 52], [34, 84], [0, 94], [-34, 84], [-64, 52], [-76, 6], [-72, -44], [-46, -82]], true), "nacre", 10) + filet(courbe([[0, -92], [46, -82], [72, -44], [76, 6], [64, 52], [34, 84], [0, 94], [-34, 84], [-64, 52], [-76, 6], [-72, -44], [-46, -82]], true), 4.4, "argent") +
      aplat("M-60 -26C-66 6 -56 36 -42 54C-50 24 -52 0 -48 -26Z", "#ffffff", 0.75) + g(gemme(EMBLEMES.lune, "#e6b84a", 2.6), { x: 2, y: -54, s: 1.3, r: -20 }) + oeil(-1) + oeil(1) +
      trait("M7 14Q14 32 10 40", "#9a84cf", 3, 0.9) + trait("M-10 64Q8 71 24 62", "#7d66bc", 3.6) + [-19, 33].map((x) => trait(`M${x} 56Q${x + (x < 0 ? -1 : 1)} 74 ${x + (x < 0 ? 4 : -5)} 92`, "#7d66bc", 3.2)).join("") + trappe(46, 44, 23, 27, { lueur: "#d9a4ff", m: "argent" }) + vis(-54, -56, 4.6) + vis(56, -56, 4.6, 70) +
      (o.wounded ? trait("M-70 -34L-46 -26L-38 -6L-20 2M-46 -26L-30 -38M-38 -6L-50 12", "#ffffff", 5, 0.8, 'transform="translate(1.4 1.6)"') + trait("M-70 -34L-46 -26L-38 -6L-20 2M-46 -26L-30 -38M-38 -6L-50 12", "#4a3290", 3) + g(piece("M-19 -11Q0 -15 19 -11V11Q0 15 -19 11Z", "laiton", 2.4) + vis(-11, 0, 3.6) + vis(11, 0, 3.6, 70), { x: -38, y: 58, r: 38 }) : "") +
      filet(courbe([[-90, 96], [-102, 20], [-94, -58], [-52, -110], [0, -124], [52, -110], [94, -58], [102, 20], [92, 96]]), 5.4, "argent") + (o.elite ? piece("M-44 -118L-58 -160L-28 -138L0 -180L28 -138L58 -160L44 -118Q0 -138 -44 -118Z", "laiton", 4) + bille(0, -182, 8, "perle") + bille(0, -142, 9, V) : ""), { x: 258, y: 208, s: 0.98, r: 6 }) },
    { id: "accessoire", svg: bras([376, 410], [446, 458], [432, 402], "#3a3094", { r1: 22, r3: 17, j: "argent" }) + poing(430, 390, { s: 1.35, r: -2, sens: -1, gant: "argent" }) },
  ];
});
