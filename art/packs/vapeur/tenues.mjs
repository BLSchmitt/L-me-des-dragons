// Ce que portent les gens de la Cité-vapeur : épaulières, lunettes, sangles, et l'aura des héros aguerris.
import { G, angles, aplat, boulons, cercle, coup, cylindre, etincelle, flou, groupe, lentille, ligne, lueur, masse, mele, pose, rouage, tuyau, vers } from "./style.mjs";

/** Aura d'élite : une grande roue d'or derrière la tête, des étincelles. */
export const aura = (accent, { x = 256, y = 210, r = 214 } = {}) => {
  const or = vers(G.laiton, "#fff1bd", 0.3);
  return `${lueur(x, y, r * 1.35, "#fff0b0", 0.95)}${groupe(rouage(x, y, r, { dents: 28, trous: 0, moyeu: 0, prof: 0.09, g: or, w: 9 }).replace(/<g clip/, "<g clip"), 0.8)}<circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="${mele(accent, "#fff4c8", 0.62)}"/><circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="none" stroke="${G.laiton[1]}" stroke-width="3" opacity=".7"/>` +
    lueur(x + 40, y - 40, r * 0.8, "#fffbe4", 0.8) + Array.from({ length: 12 }, (_, i) => ligne([[x + Math.cos(i * 0.5236) * r * 0.56, y + Math.sin(i * 0.5236) * r * 0.56], [x + Math.cos(i * 0.5236) * r * 0.76, y + Math.sin(i * 0.5236) * r * 0.76]], G.laiton[3], 5, 0.6)).join("");
};
export const eclats = (pts) => pts.map(([x, y, r]) => etincelle(x, y, r)).join("");

/** Épaulière de métal en lames ; repère centré, tournée vers la droite. */
export const epauliere = (g = G.laiton, { s = 1, lames = 3, or = G.laiton, orne = 0 } = {}) => pose(() => {
  let v = "";
  for (let i = lames - 1; i >= 0; i -= 1) v += masse([[-58 + i * 3, 4 + i * 25], [-46, -24 + i * 21], [-8, -44 + i * 20], [36, -34 + i * 21], [60 + i * 4, 2 + i * 25], [64 + i * 4, 24 + i * 25], [10, 16 + i * 27], [-56 + i * 3, 28 + i * 25]], g, { r: 34, biseau: 2.4, contraste: 1.3 }) + boulons([[-42, 12 + i * 26], [48, 10 + i * 26]], 4, or);
  return v + (orne ? rouage(2, -12, 22, { dents: 10, g: or }) : "");
}, { s });

/** Lunettes d'atelier. */
export const lunettes = (o = {}) => pose(() =>
  coup([[-74, 6], [-40, -4], [0, -6], [46, -2], [66, 4]], 15, G.cuir[1], 1, { debut: 0.9, fin: 0.9 }) + coup([[-74, 2], [-40, -8], [0, -10], [46, -6], [66, 0]], 4, G.cuir[3], 0.7, { debut: 0.9, fin: 0.9 }) +
  cylindre(4, -8, 14, 9, G.laiton, 1) + lentille(-18, 0, 24, { verre: o.verre }) + lentille(37, -1, 19, { ry: 23, verre: o.verre }), o);

export const sangle = (a, b, w = 11, g = G.cuir) => masse([[a[0] - w, a[1], 1], [a[0] + w, a[1], 1], [(a[0] + b[0]) / 2 + w * 1.1, (a[1] + b[1]) / 2], [b[0] + w, b[1], 1], [b[0] - w, b[1], 1], [(a[0] + b[0]) / 2 - w * 0.9, (a[1] + b[1]) / 2]], g, { w: 6, contraste: 0.9 });
export const boucle = (x, y, r = 12, g = G.laiton) => `<rect x="${x - r}" y="${y - r * 0.8}" width="${r * 2}" height="${r * 1.6}" rx="${r * 0.25}" fill="none" stroke="${g[1]}" stroke-width="${r * 0.42}"/><rect x="${x - r}" y="${y - r * 0.9}" width="${r * 2}" height="${r * 1.6}" rx="${r * 0.25}" fill="none" stroke="${g[3]}" stroke-width="${r * 0.22}"/>`;

/** Capuche : creux sombre et ourlet ; à poser derrière puis devant la tête (repère de la tête). */
export const capuche = (g, { pointe = [-40, -150], ouv = 1, creux = "#1d3247" } = {}) => ({
  derriere: masse([[...pointe], [20, -136], [70, -96], [84, -30], [78, 40], [58, 110], [-70, 120], [-98, 60], [-104, -20], [-88, -92]], g, { w: 13, contraste: 1.15 }) + aplat([[-20, -112], [26, -110], [64, -70], [70, -10], [62, 60], [40, 104], [-50, 104], [-78, 40], [-80, -30], [-60, -86]], creux),
  devant: masse([[...pointe, 1], [22, -140], [74, -100], [90, -30], [84, 44], [70, 104], [56, 112], [64, 50], [66 * ouv, -14], [56 * ouv, -66], [22, -98], [-22, -96], [-54, -70], [-68, -20], [-66, 40], [-46, 108], [-78, 116], [-104, 56], [-110, -20], [-94, -92]], g, { w: 11, contraste: 1.2, r: 26, liser: 2 }),
});
export { angles, cercle, flou, tuyau };
