// Grammaire des décors : ciel, soleil-rosace, nuages en volutes, arbres en coup de fouet, architecture.
import { ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, cercle, contour, degrade, feuille, fleur, g, masse, meche, nom, rond, rouage, spirale, trait, traits } from "./style.mjs";

export const BOITE = [-40, -40, 1040, 620];
export const cerne = (id, svg, o = {}) => ({ id, svg: contour(svg, { e: 1.5, boite: BOITE, ...o }) });
export const plein = (stops, dir) => { const id = nom("ciel"); return `<defs>${degrade(id, stops, dir)}</defs><rect x="-10" y="-10" width="980" height="560" fill="url(#${id})"/>`; };
/** Point autour d'un centre, angle en degrés depuis le haut. */
export const tour = (x, y, r, a) => [x + r * Math.sin(a / 57.2958), y - r * Math.cos(a / 57.2958)];

/** Grand astre serti dans une rosace : c'est la signature des affiches. */
export function astre(x, y, r, { c = "#FFF3CF", anneau = "#F6C56E", encre = "#B9784C", motif, n = 18, k = 0.6, large = 34, dents = 0, rouages = 0, o = 1 }) {
  const R = r + large;
  return `<g opacity="${o}">${Array.from({ length: dents }, (_, i) => { const a = (i * 360) / dents, [px, py] = tour(x, y, R + 5, a); return `<rect x="-7" y="-9" width="14" height="18" rx="3" fill="${anneau}" stroke="${encre}" stroke-width="2" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${a.toFixed(1)})"/>`; }).join("")}` +
    rond(x, y, R, anneau, 2.6, encre) + Array.from({ length: n }, (_, i) => { const a = (i * 360) / n, [px, py] = tour(x, y, r + large / 2, a); return rouages && i % rouages === 0 ? rouage(px, py, large * 0.36, { dents: 10 }) : g(motif?.(i) ?? "", px, py, a, k); }).join("") +
    rond(x, y, r, c, 2.6, encre) + cercle(x, y, r - 7, encre, 1.4) + "</g>";
}

/** Nuage de volutes : des boules cernées, chacune roulée en spirale. */
export const VOLUTES = [[-120, 6, 30], [-78, -14, 42], [-18, -34, 56], [48, -18, 46], [96, 0, 34], [136, 10, 22]];
export const nuage = (x, y, k, c, o, trace, L = VOLUTES, sens = 1) =>
  g(L.map(([a, b, r]) => rond(a, b, r, c, 0)).join("") + `<rect x="${L[0][0]}" y="-6" width="${L[L.length - 1][0] - L[0][0]}" height="34" fill="${c}"/>` +
    L.map(([a, b, r]) => aplat([...spirale(a, b, r, r, 60, 190, 8), ...spirale(a - r * 0.14, b - r * 0.2, r, r, 190, 60, 8)], o)).join("") + L.map(([a, b, r]) => trait(spirale(a, b, r * 0.86, r * 0.16, -170, 330, 16), 3.4, trace, "fuseau")).join(""), x, y, 0, k * sens, k);

/** Fumée en coup de fouet. */
export const fumee = (x, y, k, c, o, sens = 1) => g(meche([[0, 0], [-10, -40], [14, -80], [0, -120], [30, -150], ...spirale(56, -146, 26, 6, -100, 300, 10)], 22, c, { o, n: 0, profil: (u) => 0.35 + 0.65 * Math.sin(u * 2.6), ew: 1.6 }), x, y, 0, k * sens, k);

/** Colonne à cannelures : hauteur h depuis le sol, cassée ou coiffée d'un chapiteau fleuri. */
export function colonne(x, y, h, w, { c = "#F4E6D8", o = "#CDB3C4", casse = 0, rot = 0, chapeau = 1, ligne = "#A98DB0" } = {}) {
  const l = w / 2, haut = -h;
  return g(
    masse(casse ? [[-l, 0, 1], [-l * 0.9, haut, 1], [-l * 0.4, haut - 14, 1], [-l * 0.1, haut + 6, 1], [l * 0.4, haut - 20, 1], [l * 0.9, haut + 10, 1], [l, 0, 1]] : [[-l, 0, 1], [-l * 0.88, haut, 1], [l * 0.88, haut, 1], [l, 0, 1]], c, `<rect x="${l * 0.2}" y="${haut - 30}" width="${l}" height="${h + 40}" fill="${o}"/>` + [-0.55, -0.15, 0.25, 0.62].map((k) => trait([[l * k, haut + 14], [l * k, -8]], 2.6, ligne, "plein")).join(""), 2.4) +
      masse([[-l * 1.3, 0, 1], [l * 1.3, 0, 1], [l * 1.4, 14, 1], [-l * 1.4, 14, 1]], c, aplat([[l * 0.2, -4], [l * 2, -4], [l * 2, 18], [l * 0.2, 18]], o), 2.4) +
      (casse || !chapeau ? "" : masse([[-l * 0.9, haut + 6, 1], [-l * 1.3, haut - 14], [-l * 1.7, haut - 30], [-l * 0.8, haut - 26], [0, haut - 38], [l * 0.8, haut - 26], [l * 1.7, haut - 30], [l * 1.3, haut - 14], [l * 0.9, haut + 6, 1]], c, aplat([[l * 0.1, haut - 40], [l * 2, haut - 40], [l * 2, haut + 8], [l * 0.1, haut + 8]], o) + feuille(-l * 0.5, haut + 4, 22, -24, "#8FCFB0", "#4F9A8A", 1.4) + feuille(l * 0.5, haut + 4, 22, 24, "#8FCFB0", "#4F9A8A", 1.4) + rond(0, haut - 14, 5, OR, 1.4), 2.4)), x, y, rot);
}

/** Tronc d'encadrement et ses branches en arabesque. */
export const tronc = (s, w, c, o, clair) => meche(s, w, c, { o, clair, n: 4, profil: (u) => 1 - 0.5 * u, ew: 2.6 });
/** Bouquet de feuillage : volutes de feuilles autour d'un centre. */
export const feuillage = (x, y, r, c, o, trace, sens = 1) => nuage(x, y, r / 60, c, o, trace, [[-70, 10, 40], [-34, -30, 48], [22, -40, 52], [66, -4, 44], [20, 18, 46], [-30, 22, 40]], sens);
/** Touffe d'herbes et de fleurs au premier plan. */
export const herbes = (x, y, k, c, o, fl, cf = OR) => g([[-34, -22], [-16, -44], [2, -58], [20, -40], [40, -20]].map(([a, b], i) => meche([[a * 0.3, 0], [a * 0.5, b * 0.6], [a, b]], 13, i % 2 ? c : o, { n: 0, profil: "dresse", ew: 1.8 })).join("") + (fl ? [[-30, -34, 10], [6, -68, 13], [36, -34, 11]].map(([a, b, r]) => fleur(a, b, r, { n: 5, p: "coeur", c: fl, coeur: cf, w: 1.6 })).join("") : ""), x, y, 0, k);
export { ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE };
