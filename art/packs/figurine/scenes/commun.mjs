// Ce que tous les décors partagent : ciel, soleil, nuages, dragon lointain, premier plan.
// Rappel des zones : en combat, un téléphone ne montre que la bande x 360–600 ; l'adversaire s'y tient vers 540;410, les
// héros devant, à gauche. On garde donc là un repère pâle et haut, et les masses sur les côtés.
import * as S from "../style.mjs";

const { RELIEF: R } = S;

export const L = 960;
export const H = 540;

/** Fond opaque en dégradé vertical. stops : [position, couleur]… sur la hauteur `bas`. */
export const ciel = (stops, bas = 420) => `<rect width="${L}" height="${H}" fill="${S.droit([0, 0, 0, bas], ...stops)}"/>`;
/** Halo de lumière. */
export const halo = (x, y, rx, ry, c, force = 1, coeur = "#ffffff") => S.ovale(x, y, rx, ry, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, coeur, force], [0.35, c, force * 0.6], [1, c, 0]));
/** Un nuage de dessin : large, plat dessous. */
export const cumulus = (x, y, t, couleur, haut, ombre, o = 0.95, f = 8) =>
  `<g opacity="${o}" transform="translate(${x} ${y}) scale(${t})">${S.nuage([[-62, 0, 18], [-34, -14, 28], [4, -26, 36], [42, -10, 28], [70, 2, 18], [-14, 0, 26], [22, 2, 26], [94, 8, 9], [-86, 7, 9]], couleur, { f, haut, reglage: { o: ombre, fo: 0.4 } })}</g>`;
/** Un dragon au loin, en vol vers la gauche. */
export const dragon = (x, y, e, c1, c2, o = 0.55, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${e})" opacity="${o}">${S.trace(S.DRAGON.ailes, c1) + S.trace(S.DRAGON.corps, c2)}</g>`;
/** Le bas du décor se fond dans une couleur : un titre peut s'y poser. */
export const pied = (couleur, force = 0.5, y = 400) => `<rect y="${y}" width="${L}" height="${H - y}" fill="${S.droit([0, 0, 0, 1], [0, couleur, 0], [1, couleur, force])}"/>`;
/** Rayons de lumière qui descendent d'un point. */
export const rayons = (x, y, angles, l, c, o = 0.35) =>
  `<g opacity="${o}" filter="${S.flou(5, 0.1)}">${S.trace(angles.map(([a, w]) => { const p = (d) => [x + Math.cos((d * Math.PI) / 180) * l, y + Math.sin((d * Math.PI) / 180) * l].map(Math.round).join(" "); return `M${x} ${y}L${p(a - w)}L${p(a + w)}Z`; }).join(""), S.radial({ x, y, r: l, ici: true }, [0, c, 1], [1, c, 0]))}</g>`;
/** Une tache de lumière au sol, là où l'on se bat. */
export const arene = (c, o = 0.5, y = 402) => S.ovale(480, y, 230, 36, c, `opacity="${o}" filter="${S.flou(13, 0.4)}"`);
/** Matière d'argile teintée, sans contre-jour bleu. */
export const argile = (d, haut, bas, f = 8, o = "#5a2f64", axe = [0, 0, 0.15, 1]) => S.relief(S.trace(d, S.droit(axe, haut, bas)), { ...R.tissu, f, o, fc: 0 });
/** Fenêtre allumée. */
export const fenetre = (x, y, l = 20, h = 26, cadre = "#7d4a3c", r = 5) =>
  S.trace(S.cadre(x - l / 2 - 4, y - h / 2 - 4, l + 8, h + 8, r + 3), cadre) + S.trace(S.cadre(x - l / 2, y - h / 2, l, h, r), S.droit([0, 0, 0, 1], "#fff8cc", "#ffc24a")) + S.ligne(`M${x} ${y - h / 2}V${y + h / 2}M${x - l / 2} ${y}H${x + l / 2}`, cadre, 2.4);
/** Lueur chaude autour des fenêtres ou des lanternes : une seule couche pour toutes. */
export const lueurs = (liste, c = "#ffcf6a", o = 0.6) => `<g opacity="${o}" filter="${S.flou(8, 0.3)}">${S.trace(liste.map(([x, y, r]) => S.rond(x, y, r)).join(""), c)}</g>`;
/** Étoiles rondes et étoiles à branches. */
export const etoiles = (points, brillantes = [], c = "#fff6d8") => S.trace(points.map(([x, y, r]) => S.rond(x, y, r)).join(""), c, 'opacity=".85"') + S.etincelles(brillantes, c);
export const fleurettes = (liste, tige = "#6fae5f") =>
  liste.map(([x, y, c, r = 1]) => S.ligne(`M${x} ${y}v9`, tige, 2) + S.trace([0, 72, 144, 216, 288].map((a) => S.rond(x + Math.cos((a * Math.PI) / 180) * 3.6 * r, y + Math.sin((a * Math.PI) / 180) * 3 * r, 2.8 * r)).join(""), c) + S.ovale(x, y, 2 * r, 2 * r, "#f4b93c")).join("");
