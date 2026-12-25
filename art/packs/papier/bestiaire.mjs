// Les morceaux communs aux adversaires : corps en pied, membres, nuées, objets posés au sol.
// Un adversaire tient dans 640 × 640, les pieds vers y = 600, tourné vers la gauche.
import { P, calques, clair, collage, definir, disque, bourrelet, feuille, fuseau, halo, lame, plaque, poser, rivet, ruban, sombre, volume } from "./style.mjs";

/** Écrit les tracés au plus court : les grandes formes au demi-pixel près de l'image finale, sans espaces inutiles. Rien ne se voit. */
export const alleger = (texte) =>
  texte.replace(/<path([^>]*?) d="([^"]+)"([^>]*)>/g, (_, avant, d, apres) => {
    const nombres = d.match(/-?\d*\.?\d+/g).map(Number);
    const grand = d.length > 120 && !/[a-z]/.test(d) && Math.max(...nombres) - Math.min(...nombres) > 90;
    const court = (grand ? d.replace(/-?\d*\.\d+/g, (n) => String(Math.round(Number(n)))) : d).replace(/ -/g, "-").replace(/([\d.]) 0\./g, "$1 .").replace(/([MLCQ-])0\./g, "$1.");
    const [a, b] = [avant, apres].map((x) => (d.match(/M/gi).length === 1 ? x.replace(' fill-rule="evenodd"', "") : x));
    return `<path${a} d="${court}"${b}>`;
  });
/** La plus grande dimension d'un tracé (approchée : les points de passage et de contrôle). */
const envergure = (d) => {
  let [x, y, x0, x1, y0, y1] = [0, 0, Infinity, -Infinity, Infinity, -Infinity];
  const vu = (a, b) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); };
  for (const [, c, reste] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = (reste.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const rel = c !== c.toUpperCase();
    const C = c.toUpperCase();
    if (C === "H") for (const v of n) vu((x = rel ? x + v : v), y);
    else if (C === "V") for (const v of n) vu(x, (y = rel ? y + v : v));
    else if (C === "A") for (let i = 0; i + 6 < n.length; i += 7) { vu(x - n[i], y - n[i + 1]); vu(x + n[i], y + n[i + 1]); [x, y] = rel ? [x + n[i + 5], y + n[i + 6]] : [n[i + 5], n[i + 6]]; vu(x, y); }
    else if (C !== "Z") {
      const pas = { C: 6, Q: 4, S: 4 }[C] ?? 2;
      for (let i = 0; i + pas <= n.length; i += pas) { let [a, b] = [x, y]; for (let k = 0; k < pas; k += 2) { [a, b] = rel ? [x + n[i + k], y + n[i + k + 1]] : [n[i + k], n[i + k + 1]]; vu(a, b); } [x, y] = [a, b]; }
    }
  }
  return Math.max(x1 - x0, y1 - y0);
};
/** Sur les toutes petites pièces, le dégradé ne se voit pas : une teinte plate, et sa définition disparaît. */
export function econome(calques_, seuil = 44) {
  const defs = calques_.map((c) => c.defs).join("");
  const milieu = new Map([...defs.matchAll(/<linearGradient id="([^"]+)" href="[^"]+">(.*?)<\/linearGradient>/g)].filter((m) => !m[2].includes("opacity")).map((m) => { const t = [...m[2].matchAll(/stop-color="([^"]+)"/g)].map((k) => k[1]); return [m[1], t[Math.floor(t.length / 2)]]; }));
  const taille = new Map([...defs.matchAll(/<path id="([^"]+)" d="([^"]+)"/g)].map((m) => [m[1], envergure(m[2])]));
  const svgs = calques_.map((c) => c.svg
    .replace(/(<path[^>]*? d="([^"]+)"[^>]*? fill=")url\(#([^)]+)\)"/g, (t, avant, d, id) => (milieu.has(id) && envergure(d) < seuil ? `${avant}${milieu.get(id)}"` : t))
    .replace(/<use href="#([^"]+)" fill="url\(#([^)]+)\)"/g, (t, forme, id) => (milieu.has(id) && taille.get(forme) < seuil ? `<use href="#${forme}" fill="${milieu.get(id)}"` : t))
    .replace(/rotate\((-?\d+\.\d{2,})\)/g, (_, a) => `rotate(${Math.round(a * 10) / 10})`));
  // un tracé écrit plusieurs fois (pieds, doigts, oreilles, taches…) ne l'est plus qu'une
  const compte = new Map();
  for (const [, d] of svgs.join("").matchAll(/<path[^>]*? d="([^"]{50,})"/g)) compte.set(d, (compte.get(d) ?? 0) + 1);
  const communs = new Map([...compte].filter(([, n]) => n > 1).map(([d]) => [d, definir(`<path id="ID" d="${d}"/>`)]));
  const ecrits = new Set();
  const ajouts = svgs.map((texte, i) => {
    let plus = "";
    svgs[i] = texte.replace(/<path d="([^"]+)"/g, (t, d) => { const id = communs.get(d); if (!id) return t; if (!ecrits.has(id)) { ecrits.add(id); plus += `<path id="${id}" d="${d}"/>`; } return `<use href="#${id}"`; });
    return plus;
  });
  const tout = svgs.join("") + defs.replace(/<linearGradient[^>]*id="[^"]+"/g, "<g");
  return calques_.map((c, i) => ({ ...c, svg: svgs[i], defs: ajouts[i] + c.defs.replace(/<linearGradient id="([^"]+)" href="[^"]+">.*?<\/linearGradient>/g, (t, id) => (tout.includes(`#${id})`) ? t : "")) }));
}
/** Les derniers réglages d'un dessin : calques, tracés au plus court, petites pièces en teinte plate. */
export const finir = (liste, cadre) => econome(calques(liste, cadre).map((c) => ({ ...c, svg: alleger(c.svg), defs: alleger(c.defs) })));
export const monter = (liste) => finir(liste, { w: 640, h: 640 });
/** L'ombre au sol (la même que celle du troll). */
export const solOmbre = (x = 330, l = 250, ry = 24) => `<ellipse cx="${x}" cy="600" rx="${l}" ry="${ry}" fill="${halo([["#34245e", 0.5], ["#34245e", 0.32, 0.55], ["#34245e", 0]])}"/>`;
/** Une lueur ronde (braise, œil, fissure). */
export const lueur = (x, y, r, couleur, force = 0.8, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${halo([[couleur, force], [couleur, 0]])}"/>`;

/** Un ruban aux deux bouts ronds. e : une épaisseur, ou une par point. */
export function boudin(points, e) {
  const n = points.length;
  const E = Array.isArray(e) ? e : points.map(() => e);
  const bout = (a, b, l) => {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const [ux, uy] = [(a[0] - b[0]) / d, (a[1] - b[1]) / d];
    return [0.3, 0.46].map((k) => [a[0] + ux * l * k, a[1] + uy * l * k]);
  };
  const [d1, d2] = bout(points[0], points[1], E[0]);
  const [f1, f2] = bout(points[n - 1], points[n - 2], E[n - 1]);
  return ruban([d2, d1, ...points, f1, f2], [E[0] * 0.34, E[0] * 0.8, ...E, E[n - 1] * 0.8, E[n - 1] * 0.34]);
}
/** Un bras, une jambe, une branche : un boudin en volume. */
export const membre = (points, e, couleur, opts = {}) => volume(boudin(points, e), couleur, { h: 2, dx: -5, dy: -4, t: 0.2, ...opts });
/** Une nuée : des bosses sombres, et les mêmes en clair, décalées vers la lumière. */
export const nuee = (points, rayons, couleur, { graine = 1, h = 2, t = 0.16, dx = -7, dy = -8 } = {}) => bourrelet(points, rayons, sombre(couleur, t), { h, graine }) + poser(bourrelet(points, [rayons[0] * 0.86, rayons[1] * 0.86], couleur, { h: 0, graine }), dx, dy);
/** Des triangles de dents, de crocs ou de cristaux : [[x, y, demi-largeur, hauteur (négative : vers le haut), penche], …], dans une seule feuille. */
export const dents = (liste, couleur = "#fff6e4", h = 1) => feuille(liste.map(([x, y, l, H, p = 0]) => `M${x - l} ${y}Q${x - l * 0.2 + p * 0.5} ${y + H * 0.5} ${x + p} ${y + H}Q${x + l * 0.7 + p * 0.3} ${y + H * 0.45} ${x + l} ${y}Z`).join(""), couleur, h);
/** Une chaussure ou une botte de profil, pointe à gauche ; (x, y) = le milieu de la semelle. haut_ : hauteur de la tige. */
export const botte = (x, y, taille = 1, couleur = P.cuirSombre, { haut = 46, angle = 0, revers } = {}) =>
  poser(
    volume(`M-14 ${-haut}H20C20 -26 22 -12 24 0H-40C-46 -14 -34 -24 -16 -26Z`, couleur, { h: 1, dx: -4, dy: -3, t: 0.24 }) + feuille(plaque(-43, -6, 68, 9, 4), sombre(couleur, 0.4), 0) + (revers ? feuille(plaque(-18, -haut - 4, 42, 14, 5), revers, 1) : ""),
    x, y, angle, taille);
/** Un pied griffu de profil, orteils à gauche ; (x, y) = le milieu du dessous. */
export const pied = (x, y, taille = 1, peau = P.pierre, { orteils = 3, ongle = "#fff0d9", angle = 0 } = {}) => {
  const rangs = Array.from({ length: orteils }, (_, i) => -43 + i * 17);
  return poser(
    volume("M-40 2C-54 0 -52 -20 -36 -24C-24 -28 -14 -36 -8 -46H26C32 -30 34 -12 30 2Z", peau, { h: 1, dx: -4, dy: -4, t: 0.2 }) + feuille(rangs.map((d) => disque(d, -7, 8.4, 9)).join(""), clair(peau, 0.08), 1) + feuille(rangs.map((d) => lame(d - 2, -6, d - 10, 1, 9, 0)).join(""), ongle, 0),
    x, y, angle, taille);
};
/** Des doigts repliés, côte à côte, dans deux feuilles ; (x, y) = le milieu du premier. l : longueur, e : épaisseur. */
export const doigts = (x, y, angle, peau, { n = 3, l = 36, e = 14 } = {}) => {
  const d = Array.from({ length: n }, (_, i) => plaque(-l / 2 + (i % (n - 1) ? 0 : 2), i * (e + 1) - e / 2, l, e, e / 2)).join("");
  return poser(feuille(d, sombre(peau, 0.2), 1) + poser(feuille(d, clair(peau, 0.05), 0), -1.5, -2.5), x, y, angle);
};
/** Un poing serré sur un manche vertical qui passe en (0, 0) : comme poing(), en plus léger, pour les petits personnages. */
export const pogne = ({ x = 0, y = 0, angle = 0, taille = 1, cote = 1, peau = P.peauClaire }) =>
  poser(volume("M2 -30C22 -36 38 -20 38 4C38 24 28 34 12 32L-4 22V-28Z", peau, { h: 1, dx: -3, dy: -4 }) + doigts(-2, -20, 0, peau, { n: 4, l: 34, e: 13 }) + feuille("M26 -24C14 -42 -8 -44 -16 -36C-16 -28 -6 -24 6 -24L16 -12Z", clair(peau, 0.1), 1), x, y, angle, [cote * taille, taille]);
/** Du poil ou de la mousse en pointes des deux bouts : fuseaux dans une seule feuille. */
export const pelage = (liste, couleur, h = 1) => collage(liste.map((f) => `<path d="${fuseau(...f)}" fill="${couleur}"/>`).join(""), h);
/** Resserre tous les calques d'un adversaire (une échelle, un décalage) quand il touche les bords. */
export const cadrer = (liste, x, y, taille) => liste.map(([id, svg]) => [id, svg && poser(svg, x, y, 0, taille)]);
/** Des plis de peau ou de bois, dans une seule feuille : [[x0, y0, x1, y1, large, pli], …]. */
export const plis = (liste, couleur) => feuille(liste.map((f) => fuseau(...f)).join(""), couleur, 0);
/** Une bande cerclée et rivetée autour d'un membre, posée en (x, y). */
export const cercle = (x, y, l, e, couleur = P.laiton, angle = 0) => poser(volume(`M${-l / 2} ${-e / 2}Q0 ${e * 0.1} ${l / 2} ${-e / 2}V${e / 2}Q0 ${e * 1.1} ${-l / 2} ${e / 2}Z`, couleur, { h: 1, dx: -2, dy: -3 }) + [-0.32, 0, 0.32].map((t) => rivet(t * l, e * (0.28 - Math.abs(t) * 0.4), e * 0.16, clair(couleur, 0.3))).join(""), x, y, angle);
/** Des miettes, des gouttes, des cailloux : [[x, y, r], …] dans une seule feuille. */
export const miettes = (liste, couleur, h = 1) => feuille(liste.map(([x, y, r]) => disque(x, y, r, r * 0.86)).join(""), couleur, h);
export { collage };
/** Les reflets d'une nuée ou d'un feuillage : un croissant clair en haut à gauche de chaque bosse [[x, y, r], …]. */
export const reflets = (liste, couleur, opacite = 1) => feuille(liste.map(([x, y, r]) => fuseau(x - r * 0.74, y - r * 0.06, x + r * 0.12, y - r * 0.76, r * 0.2, -r * 0.2)).join(""), couleur, 0, opacite === 1 ? "" : `opacity="${opacite}"`);
/** Un trait brisé (fissure, craquelure) : une bande anguleuse le long des points, pointue aux deux bouts. */
export const fissure = (points, e, couleur, h = 0) => {
  const m = points.length - 1;
  const l = (i) => (i === 0 || i === m ? 0.4 : e * (0.6 + 0.4 * ((i * 7) % 3)) * 0.5);
  return feuille(`M${points.map(([x, y], i) => `${x - l(i)} ${y - l(i) * 0.4}`).join("L")}L${points.map(([x, y], i) => `${x + l(i)} ${y + l(i) * 0.4}`).reverse().join("L")}Z`, couleur, h);
};
