// PAPIER DÉCOUPÉ — la boîte à outils du paquet « papier ».
//
// L'idée : un petit théâtre de papier. Tout est une FEUILLE teintée, découpée aux ciseaux, posée sur la
// précédente ; ce sont les ombres portées et deux ou trois tons par matière qui font le volume, jamais un trait.
//
// Les règles du style (les tenir, c'est tenir le paquet) :
//   1. Jamais de contour. Un bord se voit parce que la feuille du dessus fait de l'ombre sur celle du dessous.
//   2. La lumière vient d'en haut à gauche ; les ombres tombent en bas à droite, violettes (jamais noires).
//   3. Une matière = trois tons : clair(c), c, sombre(c). `volume()` les empile tout seul.
//   4. Peu de formes, grandes, au bord net ; un détail n'existe que s'il se voit à 64 px ou s'il raconte.
//   5. Les couleurs sortent de la palette P ; les nuances se font avec clair() et sombre(), qui tirent vers
//      la pêche et vers le lilas : c'est ce qui donne l'unité d'aube.
//
// Tout est fait de fonctions pures qui rendent du texte SVG. Les dégradés, filtres et découpes s'inscrivent
// d'eux-mêmes ; `calques()` ajoute à chaque calque les définitions dont il a besoin. Rien à gérer à la main.

// UN PORTRAIT, PAS À PAS (512 × 512 ; voir pierre.mjs et chamane.mjs)
//   const v = visage({ teint, forme, tour: 0.4, yeux: {…}, sourcils: {…}, nez, bouche });   // autour de (0, 0)
//   const c = coiffure("courts", couleur);                                                   // idem
//   const pose = wounded ? [252, 220, -7, 1.1] : elite ? [252, 206, 1, 1.1] : [252, 212, -2, 1.1];
//   return calques([
//     ["fond", theatre({ couleurs, motif, graine })],            ["aura", elite && gloire()],
//     ["cape", capeAuVent(c1)],  ["corps", buste(c2) + cou(teint)],  ["tenue", … + col(c1, elite)],
//     ["tete", poser(c.nuque + v.oreille + v.peau + barbe({…, axe: v.axe}) + v.traits, ...pose)],
//     ["cheveux", poser(c.dessus, ...pose)],  ["accessoire", …],  ["arme", poser(epee(), 360, 420, 12) + poing({ x: 356, y: 440, angle: 12 })],
//     ["blessure", wounded && poser(bandage(), ...pose)],  ["eclat", elite && eclat(…)],
//   ], { wounded });
// Blessé : paupière basse (ouvert: [0.3, 0.8]), sourcils incline -5, bouche "neutre", bandage(), dechirure() et piece() sur la tenue ; calques() fane le reste.
// Élite : gloire() derrière, galon() ou col(…, true) sur la tenue, eclat() ; tête plus haute et plus droite.
// AUSSI, tout en bas du fichier : brasLeve() (avant-bras et poing d'un seul geste), plume(), chainette(), natte(), volute() (brume, vapeur).
// Couleurs de fond déjà prises, à ne pas réutiliser telles quelles : voir l'en-tête de lot_personnages.mjs. Un bataillon = medaillon() de bataillons.mjs, jamais theatre().
// Un adversaire : calques(liste, { w: 640, h: 640 }), voir troll() ; un décor : { w: 960, h: 540 }, voir ruines().
//
// COÛT : une feuille = un filtre. Rester sous 120 feuilles et 60 Ko par dessin ; grouper les petites formes dans un seul tracé ou un collage().
// PIÈGES : les morceaux tournent autour de leur (0, 0) ; `lame` a une racine droite (la cacher sous une autre feuille), `fuseau` est pointu des deux bouts ;
//          pour une mèche qui part vers la gauche, pli > 0 la bombe vers le haut (vers la droite : pli < 0).

// ---------------------------------------------------------------------------------------------------
// Couleurs
// ---------------------------------------------------------------------------------------------------

const hex = (c) => {
  const n = c.replace("#", "");
  const s = n.length === 3 ? [...n].map((x) => x + x).join("") : n;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
/** Mélange deux couleurs : t = 0 → a, t = 1 → b. */
export const mix = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
/** Vers la lumière (pêche). */
export const clair = (c, t = 0.3) => mix(c, "#fff0d6", t);
/** Vers l'ombre (prune). */
export const sombre = (c, t = 0.25) => mix(c, "#43306b", t);

/** Une couleur à peine fanée, comme le fait l'état « blessé » (c'est le bandage et la déchirure qui parlent, pas le gris) : pour ce qu'on remet par-dessus un bandage. */
export const fanee = (c) => {
  const [r, v, b] = hex(c);
  return `#${[0.93 * r + 0.05 * v + 0.02 * b, 0.05 * r + 0.9 * v + 0.05 * b, 0.05 * r + 0.07 * v + 0.88 * b + 4].map((x) => Math.min(255, Math.round(x)).toString(16).padStart(2, "0")).join("")}`;
};

/** La palette : des teintes d'aube. */
export const P = {
  // ciel et papier
  creme: "#fff3df", aube: "#ffe0c0", peche: "#fbc6a4", rose: "#eaa6ae", lilas: "#b99ccb", brume: "#8fa6d2", bleu: "#6c82b8", nuit: "#48588f",
  // matières
  laiton: "#d9a653", cuivre: "#cf7d55", acier: "#8b9bbd", fer: "#5b678a", cuir: "#a8683f", cuirSombre: "#754433",
  bois: "#bd8653", lin: "#f4e3c6", pierre: "#b9b2cb", feuille: "#83ad7c", mousse: "#5f8f7b",
  // peaux
  peauClaire: "#f8cfae", peauHalee: "#e2a274", peauMate: "#cf9a72", peauBrune: "#a36a4b", peauNoire: "#7a4c3d",
  // cheveux
  brun: "#6f4433", chatain: "#96603f", roux: "#d9673a", noir: "#3a3357", gris: "#a9a7bd", blanc: "#f2ecf0",
  // accents
  pluie: "#5faeea", eclair: "#ffdd3c", rouge: "#f2727a", violet: "#a88bff",
};

// ---------------------------------------------------------------------------------------------------
// Définitions : inscrites à l'usage, ajoutées par calques()
// ---------------------------------------------------------------------------------------------------

const REGISTRE = new Map();
const empreinte = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
/** Inscrit une définition (« ID » y sera remplacé) et rend son identifiant. */
export const definir = (modele) => {
  const id = `d${empreinte(modele)}`;
  REGISTRE.set(id, modele.replace("ID", id));
  return id;
};
const n1 = (v) => Math.round(v * 10) / 10;

/** Dégradé droit. angle : 0 = de gauche à droite, 90 = de haut en bas. couleurs : « #hex » ou [« #hex », opacité]. */
export function degrade(couleurs, angle = 60) {
  const a = (angle * Math.PI) / 180;
  const [x, y] = [Math.cos(a) / 2, Math.sin(a) / 2];
  const axe = definir(`<linearGradient id="ID" x1="${(0.5 - x).toFixed(2)}" y1="${(0.5 - y).toFixed(2)}" x2="${(0.5 + x).toFixed(2)}" y2="${(0.5 + y).toFixed(2)}"/>`); // l'axe est partagé
  return `url(#${definir(`<linearGradient id="ID" href="#${axe}">${arretsDe(couleurs)}</linearGradient>`)})`;
}
/** Dégradé rond, centré en (cx, cy) dans la boîte de la forme (0 à 1). */
export function halo(couleurs, cx = 0.5, cy = 0.5, r = 0.5) {
  return `url(#${definir(`<radialGradient id="ID" cx="${cx}" cy="${cy}" r="${r}">${arretsDe(couleurs)}</radialGradient>`)})`;
}
const arretsDe = (couleurs) =>
  couleurs
    .map((c, i) => {
      const [teinte, opacite, position] = Array.isArray(c) ? c : [c];
      const ou = Math.round((position ?? i / (couleurs.length - 1)) * 100) / 100;
      return `<stop${ou ? ` offset="${ou}"` : ""} stop-color="${teinte}"${opacite === undefined ? "" : ` stop-opacity="${opacite}"`}/>`;
    })
    .join("");
/** La teinte d'une feuille : la couleur, à peine plus claire en haut à gauche, plus violette en bas à droite. */
export const teinte = (c, force = 1) => (c.startsWith("#") ? degrade([clair(c, 0.13 * force), c, sombre(c, 0.12 * force)], 58) : c);

/** Découpe : ne garde de `contenu` que ce qui tombe dans le tracé d. */
export const dans = (d, contenu) => `<g clip-path="url(#${definir(`<clipPath id="ID"><path d="${d}"/></clipPath>`)})">${contenu}</g>`;

// Les hauteurs : plus une feuille est haute, plus son ombre est longue et douce.
//   0 = collée (aucune ombre)  1 = détail  2 = feuille ordinaire  3 = grand morceau, premier plan
const HAUTEURS = {
  1: { marge: 45, bord: 1.4, contact: [0.6, 1.1, 0.8, 0.34], loin: [1.4, 2.6, 2.4, 0.26] },
  2: { marge: 26, bord: 2.6, contact: [0.9, 1.6, 1.2, 0.34], loin: [3, 6, 5.5, 0.32] },
  3: { marge: 18, bord: 3.4, contact: [1.2, 2.2, 1.8, 0.32], loin: [5, 10, 10, 0.4] },
};
const OMBRE = "#34245e";
const filtreFeuille = (h) => {
  const { marge, bord, contact, loin } = HAUTEURS[h];
  const ombre = ([dx, dy, flou, force]) => `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${flou}" flood-color="${OMBRE}" flood-opacity="${force}"/>`;
  const e = h === 1 ? 0.8 : 1.3;
  return definir(
    `<filter id="ID" x="-${marge}%" y="-${marge}%" width="${100 + 2 * marge}%" height="${100 + 2 * marge}%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="7" result="n"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="n" scale="${bord}" xChannelSelector="R" yChannelSelector="G" result="s"/>` +
      `<feOffset in="s" dx="${e}" dy="${e}" result="o"/><feComposite in="s" in2="o" operator="out"/>` +
      `<feColorMatrix values="0 0 0 0 1 0 0 0 0 .96 0 0 0 0 .88 0 0 0 .38 0" result="t"/>` +
      `<feMerge><feMergeNode in="s"/><feMergeNode in="t"/></feMerge>${ombre(contact)}${ombre(loin)}</filter>`,
  );
};
/** Attribut `filter` d'une feuille à la hauteur h (rien pour 0). */
export const haut = (h) => (h ? ` filter="url(#${filtreFeuille(h)})"` : "");

// ---------------------------------------------------------------------------------------------------
// Tracés
// ---------------------------------------------------------------------------------------------------

/** Hasard reproductible : const r = alea(3); r() → 0..1. */
export const alea = (graine) => {
  let s = graine * 7919 + 17;
  return () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
};
/** Courbe souple passant par tous les points [[x, y], …]. ferme = true pour une forme. tension 0 (mou) à 1 (droit). */
export function courbe(points, ferme = true, tension = 0) {
  const k = (1 - tension) / 6;
  const n = points.length;
  const p = (i) => (ferme ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${n1(points[0][0])} ${n1(points[0][1])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) * k)} ${n1(b[1] + (c[1] - a[1]) * k)} ${n1(c[0] - (e[0] - b[0]) * k)} ${n1(c[1] - (e[1] - b[1]) * k)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return ferme ? `${d}Z` : d;
}
/** Disque (tracé). */
export const disque = (cx, cy, r, ry = r) => `M${n1(cx - r)} ${n1(cy)}a${n1(r)} ${n1(ry)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(ry)} 0 1 0 ${n1(-2 * r)} 0Z`;
/** Rectangle arrondi (tracé). */
export const plaque = (x, y, w, h, r = 6) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
/** Lame, mèche, flamme, feuille : une forme large à la racine (x0, y0), pointue au bout (x1, y1), qui ploie de `pli`. */
export function lame(x0, y0, x1, y1, large, pli = 0) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const l = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / l, dx / l];
  const m = (s) => [x0 + dx * 0.5 + nx * (pli + (s * large) / 2), y0 + dy * 0.5 + ny * (pli + (s * large) / 2)];
  const [a, b] = [m(1), m(-1)];
  return `M${n1(x0 + (nx * large) / 2)} ${n1(y0 + (ny * large) / 2)}Q${n1(a[0])} ${n1(a[1])} ${n1(x1)} ${n1(y1)}Q${n1(b[0])} ${n1(b[1])} ${n1(x0 - (nx * large) / 2)} ${n1(y0 - (ny * large) / 2)}Z`;
}
/** Fuseau : pointu aux deux bouts (plis de tissu, rides, reflets). */
export function fuseau(x0, y0, x1, y1, large, pli = 0) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const l = Math.hypot(dx, dy) || 1;
  const c = (t, s) => `${n1(x0 + dx * t - (dy / l) * (pli + s * large * 0.68))} ${n1(y0 + dy * t + (dx / l) * (pli + s * large * 0.68))}`;
  return `M${n1(x0)} ${n1(y0)}C${c(0.3, 1)} ${c(0.7, 1)} ${n1(x1)} ${n1(y1)}C${c(0.7, -1)} ${c(0.3, -1)} ${n1(x0)} ${n1(y0)}Z`;
}
/** Ruban : une bande d'épaisseur e le long des points (cordes, sangles, tuyaux). e = [une épaisseur par point] pour un cou, une queue. */
export function ruban(points, e) {
  const n = points.length;
  const cote = (s) =>
    points.map(([x, y], i) => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(n - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m = Array.isArray(e) ? e[i] : e;
      return [x + ((-(b[1] - a[1]) / l) * s * m) / 2, y + (((b[0] - a[0]) / l) * s * m) / 2];
    });
  const [g, d] = [cote(1), cote(-1).reverse()];
  return `${courbe(g, false)}L${courbe(d, false).slice(1)}Z`;
}
/** Rond festonné : n bosses de profondeur `creux` (nuages, dentelles). Hasard léger avec `graine`. */
export function feston(cx, cy, r, n = 14, creux = 12, graine = 1, ry = r) {
  const h = alea(graine);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = ((i + (h() - 0.5) * 0.7) / n) * Math.PI * 2;
    const k = 1 + (h() - 0.5) * 0.07;
    return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * ry * k];
  });
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [pts[i], pts[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const rayon = (l * l) / (8 * creux) + creux / 2;
    d += `A${n1(rayon)} ${n1(rayon)} 0 0 1 ${n1(b[0])} ${n1(b[1])}`;
  }
  return `${d}Z`;
}
/** Contour d'un rouage, trous compris (à peindre en evenodd, ce que fait feuille()). */
export function traceRouage(cx, cy, r, { dents = 12, creux = r * 0.2, moyeu = r * 0.22, rayons = 0, tour = 0 } = {}) {
  const at = (rr, a) => `${n1(cx + Math.cos(a) * rr)} ${n1(cy + Math.sin(a) * rr)}`;
  const pas = (Math.PI * 2) / dents;
  let d = "";
  for (let i = 0; i < dents; i += 1) {
    const a = tour + i * pas;
    d += `${i ? "L" : "M"}${at(r - creux, a - pas * 0.3)}L${at(r, a - pas * 0.17)}L${at(r, a + pas * 0.17)}L${at(r - creux, a + pas * 0.3)}`;
  }
  d += "Z";
  if (moyeu) d += disque(cx, cy, moyeu);
  // fenêtres entre les bras
  const [ext, int] = [r - creux * 2, moyeu + r * 0.16];
  for (let i = 0; i < rayons; i += 1) {
    const [a, b] = [tour + ((i + 0.16) / rayons) * Math.PI * 2, tour + ((i + 0.84) / rayons) * Math.PI * 2];
    d += `M${at(int, a + 0.08)}L${at(ext, a)}A${n1(ext)} ${n1(ext)} 0 0 1 ${at(ext, b)}L${at(int, b - 0.08)}A${n1(int)} ${n1(int)} 0 0 0 ${at(int, a + 0.08)}Z`;
  }
  return d;
}

// ---------------------------------------------------------------------------------------------------
// Feuilles
// ---------------------------------------------------------------------------------------------------

/** UNE FEUILLE DE PAPIER : le tracé d, sa couleur (ou un dégradé), sa hauteur h (0 à 3). `plus` : attributs en plus. */
export const feuille = (d, couleur, h = 2, plus = "") => `<path d="${d}" fill="${teinte(couleur)}" fill-rule="evenodd"${haut(h)}${plus ? ` ${plus}` : ""}/>`;
/** Plusieurs tracés dans une même feuille (une seule ombre pour l'ensemble). */
export const collage = (contenu, h = 2) => `<g${haut(h)}>${contenu}</g>`;
/** Déplace, tourne, agrandit un morceau. */
export const poser = (contenu, x = 0, y = 0, angle = 0, taille = 1) =>
  `<g transform="translate(${n1(x)} ${n1(y)})${angle ? ` rotate(${angle})` : ""}${taille === 1 ? "" : ` scale(${Array.isArray(taille) ? taille.join(" ") : taille})`}">${contenu}</g>`;
/**
 * LE VOLUME, à la manière du papier : une feuille sombre, et par-dessus la même en clair, décalée vers la lumière.
 * dx, dy : le décalage ; t : l'écart entre les deux tons.
 */
export function volume(d, couleur, { h = 2, dx = -7, dy = -6, t = 0.2, dessus = "" } = {}) {
  // le tracé n'est écrit qu'une fois (dessins légers) : la feuille sombre, la claire et la découpe s'y réfèrent
  const trace = definir(`<path id="ID" d="${d}" fill-rule="evenodd"/>`);
  const calque = (c, haut_, plus = "") => `<use href="#${trace}" fill="${teinte(c)}"${haut(haut_)}${plus}/>`;
  const decoupe = definir(`<clipPath id="ID"><use href="#${trace}"/></clipPath>`);
  return `${calque(sombre(couleur, t), h)}<g clip-path="url(#${decoupe})">${calque(couleur, 1, ` transform="translate(${n1(dx)} ${n1(dy)})"`)}${dessus}</g>`;
}

/**
 * Rassemble les calques : ajoute le grain du papier, les définitions utiles, et l'état du personnage.
 * liste = [["fond", svg], ["corps", svg], …] (les vides sautent) ; { wounded } fane les couleurs, sauf le bandage.
 * buste : arrondit le bas du personnage, pour que le détouré finisse comme une figurine et non d'un trait droit.
 */
export function calques(liste, { wounded = false, w = 512, h = 512, buste = w === 512 } = {}) {
  const grain = (fane) =>
    definir(
      `<filter id="ID" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">` +
        `<feTurbulence type="fractalNoise" baseFrequency=".62 .9" numOctaves="2" seed="4"/>` +
        `<feColorMatrix values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .42 .26 .26 0 0 -.225"/><feComposite in2="SourceGraphic" operator="in" result="g"/>` +
        (fane ? `<feColorMatrix in="SourceGraphic" values=".93 .05 .02 0 0 .05 .9 .05 0 0 .05 .07 .88 0 .015 0 0 0 1 0" result="b"/>` : "") +
        `<feMerge><feMergeNode in="${fane ? "b" : "SourceGraphic"}"/><feMergeNode in="g"/></feMerge></filter>`,
    );
  const pris = new Set();
  const cherche = (texte, sortie) => {
    for (const [, id] of texte.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) {
      if (pris.has(id) || !REGISTRE.has(id)) continue;
      pris.add(id);
      const def = REGISTRE.get(id);
      cherche(def, sortie);
      sortie.push(def);
    }
    return sortie;
  };
  const prets = liste
    .filter((l) => l?.[1])
    .map(([id, svg]) => {
      const texture = `<g filter="url(#${grain(wounded && id !== "blessure")})">${svg}</g>`;
      return { id, svg: buste && id !== "fond" ? dans("M-20 -20H532V300H508A256 256 0 0 1 4 300H-20Z", texture) : texture };
    });
  // Le calque « fond » saute quand on détoure : ses définitions passent en dernier, les autres ne dépendent pas de lui.
  for (const calque of [...prets.filter((c) => c.id !== "fond"), ...prets.filter((c) => c.id === "fond")]) calque.defs = cherche(calque.svg, []).join("");
  return prets;
}

// ---------------------------------------------------------------------------------------------------
// Visages. Tout se dessine autour de (0, 0), au milieu du visage ; sommet du crâne vers y = -92, menton vers y = 95.
// `tour` : de quel côté regarde la tête, de -1 (gauche) à 1 (droite) ; 0,4 est un bon trois quarts.
// ---------------------------------------------------------------------------------------------------

/** Demi-largeurs du visage du crâne au menton. Une forme de plus = une ligne de plus. */
export const FORMES = {
  large: [[-92, 0], [-85, 32], [-60, 56], [-24, 62], [12, 60], [46, 53], [72, 37], [90, 17], [95, 0]],
  ovale: [[-90, 0], [-83, 31], [-58, 53], [-22, 57], [12, 55], [42, 46], [66, 30], [84, 12], [88, 0]],
  fine: [[-90, 0], [-83, 29], [-58, 50], [-22, 53], [12, 51], [42, 41], [68, 24], [88, 8], [91, 0]],
  ronde: [[-88, 0], [-81, 34], [-56, 57], [-20, 63], [14, 63], [44, 54], [66, 37], [81, 16], [85, 0]],
  prince: [[-90, 0], [-83, 30], [-58, 52], [-22, 55], [12, 53], [46, 47], [70, 33], [88, 16], [93, 0]],
  carree: [[-92, 0], [-85, 35], [-60, 58], [-24, 62], [14, 61], [50, 57], [77, 45], [93, 25], [97, 0]],
  maigre: [[-92, 0], [-85, 28], [-60, 48], [-24, 53], [8, 50], [38, 39], [70, 27], [96, 14], [102, 0]],
  lourde: [[-86, 0], [-80, 36], [-56, 58], [-20, 66], [16, 72], [50, 72], [80, 56], [98, 29], [103, 0]],
};
/** Contour du visage. */
export function traceVisage(forme = "ovale", tour = 0.4) {
  const demi = FORMES[forme];
  const x = (s, [y, l]) => s * l * (1 - s * tour * 0.12) + tour * (10 + y * 0.07);
  const droite = demi.map((p) => [x(1, p), p[0]]);
  const gauche = demi.slice(1, -1).reverse().map((p) => [x(-1, p), p[0]]);
  return courbe([...droite, ...gauche]);
}

/**
 * Un œil. cote : -1 l'œil de gauche (dans l'image), 1 celui de droite. ouvert : 1 grand ouvert, 0,45 mi-clos, 0 fermé.
 * regard : décalage de l'iris [x, y]. cils : 0 (homme) à 1 (longs cils).
 */
export function oeil({ x = 0, y = 0, l = 17, h = 12, cote = -1, iris = "#5f9b5a", regard = [1, 0], ouvert = 1, cils = 0, teint = P.peauClaire, trait = "#3d2740", lueur = false }) {
  const f = (v) => (cote < 0 ? v : -v);
  const pt = (a, b) => `${n1(x + f(a))} ${n1(y + b)}`;
  if (ouvert <= 0.1) {
    // paupière baissée : un croissant, cils vers le bas
    return feuille(`M${pt(-l - 3, 0)}Q${pt(0, h + 5)} ${pt(l, 1)}Q${pt(0, h - 2)} ${pt(-l - 3, 0)}Z`, trait, 0);
  }
  const H = h * Math.max(0.3, ouvert);
  const bas = h * 0.72;
  const d = `M${pt(-l, 2)}C${pt(-l * 0.72, -H * 0.8)} ${pt(-l * 0.2, -H * 1.08)} ${pt(l * 0.22, -H)}C${pt(l * 0.66, -H * 0.86)} ${pt(l * 0.9, -H * 0.2)} ${pt(l, 4)}C${pt(l * 0.6, bas)} ${pt(l * 0.1, bas + 2.5)} ${pt(-l * 0.3, bas + 1)}C${pt(-l * 0.7, bas - 1)} ${pt(-l * 0.9, 5)} ${pt(-l, 2)}Z`;
  const e = 3.3 + cils * 2;
  const cil = `M${pt(-l - 2 - cils * 7, 1 - cils * 5)}C${pt(-l * 0.8, -H * 0.9 - e * 0.7)} ${pt(-l * 0.2, -H - e)} ${pt(l * 0.26, -H - e * 0.86)}C${pt(l * 0.72, -H * 0.9 - e * 0.5)} ${pt(l * 0.98, -H * 0.2 - 1)} ${pt(l + 1.5, 5)}C${pt(l * 0.78, -H * 0.2)} ${pt(l * 0.6, -H * 0.74)} ${pt(l * 0.2, -H * 0.84)}C${pt(-l * 0.24, -H * 0.94)} ${pt(-l * 0.66, -H * 0.62)} ${pt(-l + 0.5, 3.5)}Z`;
  const [ix, iy] = [x + regard[0], y - 0.4 + regard[1]];
  const ri = h * 0.92;
  const blanc = lueur ? degrade(["#ffffff", mix(iris, "#ffffff", 0.45)], 90) : degrade(["#cdbfd8", "#fffaf0", "#fffaf0"], 90);
  const globe = lueur
    ? `<circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(ri)}" fill="${mix(iris, "#1c4fb0", 0.6)}"/><circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(ri * 0.8)}" fill="${halo(["#ffffff", mix(iris, "#ffffff", 0.35), iris])}"/>`
    : `<circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(ri)}" fill="${sombre(iris, 0.45)}"/><circle cx="${n1(ix + 0.6)}" cy="${n1(iy + 1.4)}" r="${n1(ri * 0.76)}" fill="${iris}"/><circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(ri * 0.46)}" fill="#2c1c38"/><circle cx="${n1(ix - 3.2)}" cy="${n1(iy - 3.6)}" r="${n1(ri * 0.3)}" fill="#ffffff"/>`;
  const paupiere =
    ouvert < 0.75
      ? feuille(`M${pt(-l - 1, 2)}C${pt(-l * 0.72, -h * 1.05)} ${pt(-l * 0.2, -h * 1.3)} ${pt(l * 0.22, -h * 1.2)}C${pt(l * 0.7, -h)} ${pt(l * 0.95, -h * 0.3)} ${pt(l + 1, 4)}Z`, sombre(teint, 0.2), 0)
      : "";
  const lumiere = lueur ? `<circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(h * 2.7)}" fill="${halo([[mix(iris, "#ffffff", 0.3), 0.75], [iris, 0]])}"/>` : "";
  return `${lumiere}${paupiere}<path d="${d}" fill="${blanc}"/>${dans(d, globe)}<path d="${cil}" fill="${trait}"/>`;
}

/** Un sourcil. incline > 0 : le bout intérieur descend (décidé) ; < 0 : il monte (doux, inquiet). */
export function sourcil({ x = 0, y = 0, l = 40, e = 9, incline = 0, arc = 6, cote = -1, couleur = P.brun, h = 1 }) {
  const f = (v) => (cote < 0 ? v : -v);
  const pt = (a, b) => `${n1(x + f(a))} ${n1(y + b)}`;
  const [int, ext] = [incline, -incline * 0.3];
  return feuille(
    `M${pt(l * 0.5, int - e * 0.45)}C${pt(l * 0.2, int * 0.4 - e * 0.6 - arc * 0.6)} ${pt(-l * 0.2, ext - e * 0.5 - arc)} ${pt(-l * 0.56, ext + 2.5)}C${pt(-l * 0.2, ext + e * 0.3 - arc * 0.7)} ${pt(l * 0.2, int * 0.5 + e * 0.36 - arc * 0.2)} ${pt(l * 0.48, int + e * 0.55)}Q${pt(l * 0.56, int)} ${pt(l * 0.5, int - e * 0.45)}Z`,
    couleur,
    h,
  );
}

/** Un nez : une petite feuille claire dont l'ombre fait le relief. Le bout est en (0, 0). type : droit, fort, retrousse, busque, menu, large, long. */
export function nez({ x = 0, y = 0, type = "droit", teint = P.peauClaire, tour = 0.4, taille = 1 }) {
  const D = {
    droit: "M-7 -42C-5 -28 1 -18 8 -7C13 1 9 8 1 8C-6 10 -13 9 -14 3C-15 -3 -10 -7 -9 -15C-8 -24 -9 -34 -7 -42Z",
    fort: "M-8 -44C-3 -30 4 -20 12 -8C18 2 12 11 2 10C-7 13 -18 11 -18 3C-18 -5 -12 -8 -10 -16C-9 -26 -11 -36 -8 -44Z",
    busque: "M-8 -44C2 -36 9 -22 12 -6C14 4 8 10 1 9C-7 11 -14 9 -14 3C-14 -4 -9 -8 -8 -16C-8 -26 -10 -36 -8 -44Z",
    retrousse: "M-5 -36C-5 -24 0 -16 8 -10C14 -5 11 5 3 6C-4 8 -11 7 -12 2C-12 -4 -8 -7 -7 -13C-6 -21 -7 -29 -5 -36Z",
    large: "M-6 -38C-5 -26 2 -18 10 -9C18 -3 17 9 7 9C0 13 -10 13 -16 9C-23 5 -19 -4 -12 -9C-8 -17 -8 -28 -6 -38Z",
    long: "M-7 -46C-3 -30 6 -16 15 -3C20 6 13 13 4 11C-5 14 -14 11 -14 4C-14 -3 -10 -7 -9 -16C-8 -26 -9 -36 -7 -46Z",
    menu: "M-4 -30C-3 -20 1 -13 6 -6C10 0 7 6 1 6C-5 7 -10 6 -10 1C-10 -4 -7 -7 -6 -12C-5 -18 -5 -24 -4 -30Z",
  }[type];
  const s = tour < 0 ? -1 : 1;
  return poser(feuille(D, clair(teint, 0.12), 1) + `<path d="M-9 7Q-2 10.500 6 7Q-1 14 -9 7Z" fill="${sombre(teint, 0.45)}" opacity=".7"/>`, x, y, 0, [s * taille, taille]);
}

/** Une bouche. type : sourire (dents), franc (toutes les dents), paisible (fermé), demi (sourire d'un côté), neutre, fier, moue, ouverte. */
export function bouche({ x = 0, y = 0, l = 22, type = "sourire", levre = "#c9706c", trait = "#7c3b4c" }) {
  const t = {
      // sourire fermé (barbus, réservés)
    paisible: [`M${-l} -5Q${-l * 0.9} -1 ${-l * 0.6} 1.5Q0 4.500 ${l * 0.65} 0.500Q${l * 0.95} -3 ${l * 1.02} -7Q${l * 1.1} -1 ${l * 0.7} 3.5Q0 9 ${-l * 0.66} 4.500Q${-l * 1.1} 0 ${-l} -5Z`, `M${-l * 0.55} 9.500Q0 12 ${l * 0.6} 8.500Q${l * 0.35} 13.500 0 13.800Q${-l * 0.35} 13.800 ${-l * 0.55} 9.500Z`],
    sourire: [`M${-l} -4Q0 2 ${l} -5C${l * 0.8} 7 ${l * 0.4} 11 0 11C${-l * 0.45} 11 ${-l * 0.8} 7 ${-l} -4Z`, `M${-l * 0.6} 9Q0 13 ${l * 0.6} 8Q${l * 0.3} 18 0 18Q${-l * 0.35} 18 ${-l * 0.6} 9Z`],
    demi: [`M${-l} 1Q${l * 0.1} 5 ${l} -8Q${l * 0.55} 7 0 7Q${-l * 0.6} 7 ${-l} 1Z`, `M${-l * 0.5} 9Q0 11 ${l * 0.55} 6Q${l * 0.25} 16 0 16Q${-l * 0.3} 16 ${-l * 0.5} 9Z`],
    neutre: [`M${-l} 1Q${-l * 0.4} -2 0 1Q${l * 0.4} -2 ${l} 0Q${l * 0.4} 5 0 5Q${-l * 0.5} 5 ${-l} 1Z`, `M${-l * 0.55} 8Q0 10 ${l * 0.55} 7Q${l * 0.25} 15 0 15Q${-l * 0.35} 15 ${-l * 0.55} 8Z`],
    fier: [`M${-l} -1Q0 5 ${l} -4Q${l * 0.5} 6 0 6Q${-l * 0.6} 6 ${-l} -1Z`, `M${-l * 0.55} 8Q0 11 ${l * 0.55} 7Q${l * 0.25} 16 0 16Q${-l * 0.35} 16 ${-l * 0.55} 8Z`],
    // sourire franc : toutes les dents dehors
    franc: [`M${-l} -6Q0 2 ${l} -8C${l * 0.86} 10 ${l * 0.45} 16 0 16C${-l * 0.5} 16 ${-l * 0.86} 10 ${-l} -6Z`, `M${-l * 0.55} 15Q0 20 ${l * 0.55} 14Q${l * 0.3} 23 0 23Q${-l * 0.35} 23 ${-l * 0.55} 15Z`],
    moue: [`M${-l} 4Q0 -5 ${l} 3Q${l * 0.4} 1 0 2Q${-l * 0.5} 2 ${-l} 4Z`, `M${-l * 0.5} 7Q0 5 ${l * 0.5} 6Q${l * 0.25} 13 0 13Q${-l * 0.35} 13 ${-l * 0.5} 7Z`],
    ouverte: [`M${-l} -4Q0 0 ${l} -5Q${l * 0.7} 15 0 15Q${-l * 0.7} 14 ${-l} -4Z`, `M${-l * 0.55} 15Q0 19 ${l * 0.55} 14Q${l * 0.2} 23 0 23Q${-l * 0.35} 22 ${-l * 0.55} 15Z`],
  }[type];
  const dents = type === "ouverte" || type === "sourire" ? dans(t[0], `<path d="M${-l} -8Q0 ${type === "ouverte" ? 6 : 8} ${l} -9V-14H${-l}Z" fill="#fff8ea"/>`) : type === "franc" ? dans(t[0], `<path d="M${-l} -2Q0 14 ${l} -4V-14H${-l}Z" fill="#fff8ea"/>`) : "";
  return poser(feuille(t[1], levre, 0) + feuille(t[0], trait, 0) + dents, x, y);
}

/**
 * LE VISAGE COMPLET. Rend ses morceaux séparés, pour glisser une barbe ou des cheveux entre deux :
 *   { peau, oreille, traits, axe } ; `axe` donne où tombent les choses ({ x, yeux: [[x, y], [x, y]], nez, bouche }).
 * rides : 0 à 1 (l'âge) ; taches : de rousseur ; cicatrice : -1 sur le sourcil de gauche, 1 sur celui de droite.
 * yeux : { iris, ouvert: [gauche, droite], regard, cils, h, lueur } ; sourcils : { couleur, e, incline, arc, y } ou false (incline et y : un nombre, ou [gauche, droite]).
 */
export function visage({ teint = P.peauClaire, forme = "ovale", tour = 0.4, yeux = {}, sourcils = {}, nez: typeNez = "droit", bouche: b = {}, joues = 0.5, ecart = 29, yYeux = 0, rides = 0, taches = false, cicatrice = 0 } = {}) {
  const contour = traceVisage(forme, tour);
  const ax = tour * 22;
  const large = [1 + Math.min(0, tour) * 0.16, 1 - Math.max(0, tour) * 0.16];
  const posYeux = [[ax - ecart * (tour < 0 ? 1 + tour * 0.1 : 1), yYeux], [ax + ecart * (tour > 0 ? 1 - tour * 0.1 : 1), yYeux]];
  const [xNez, yNez] = [ax + tour * 9, 34];
  const [xB, yB] = [ax + tour * 1, 58];
  const ouvert = yeux.ouvert ?? [1, 1];
  const lesYeux = [-1, 1].map((cote, i) => oeil({ ...yeux, x: posYeux[i][0], y: posYeux[i][1], cote, l: (yeux.l ?? 17) * large[i], ouvert: ouvert[i], teint, regard: yeux.regard ?? [tour * 3, 0] })).join("");
  // orbites : l'ombre douce sous l'arcade
  const orbites = posYeux.map(([x, y], i) => `<ellipse cx="${n1(x)}" cy="${n1(y - 5)}" rx="${n1(23 * large[i])}" ry="16" fill="${sombre(teint, 0.3)}" opacity=".32"/>`).join("");
  const rouge = joues
    ? [-1, 1].map((s, i) => `<ellipse cx="${n1(ax + s * ecart * 1.32 * large[i])}" cy="30" rx="${n1(21 * large[i])}" ry="15" fill="${halo([["#ee7f74", 0.62 * joues], ["#ee7f74", 0]])}"/>`).join("")
    : "";
  const inc = Array.isArray(sourcils.incline) ? sourcils.incline : [sourcils.incline ?? 0, sourcils.incline ?? 0];
  const hautS = Array.isArray(sourcils.y) ? sourcils.y : [sourcils.y ?? -25, sourcils.y ?? -25];
  const lesSourcils = sourcils === false ? "" : [-1, 1].map((cote, i) => sourcil({ ...sourcils, x: posYeux[i][0] - cote * 1.5, y: yYeux + hautS[i], cote, l: (sourcils.l ?? 42) * large[i], incline: inc[i] })).join("");
  const encre = sombre(teint, 0.42);
  const pli = (...f) => fuseau(...f);
  const lesRides = rides
    ? `<path opacity="${n1(0.35 + rides * 0.35)}" fill="${encre}" d="${[-1, 1].map((c, i) => pli(posYeux[i][0] - c * 14, yYeux + 17, posYeux[i][0] + c * 15 * large[i], yYeux + 15, 3.2, c * 4) + pli(xNez + c * 17, 30, xB + c * 27 * large[i], 58, 3.6, c * -5) + (rides > 0.5 ? pli(posYeux[i][0] + c * 21 * large[i], yYeux - 2, posYeux[i][0] + c * 30 * large[i], yYeux - 6, 2.6, 0) + pli(posYeux[i][0] + c * 21 * large[i], yYeux + 3, posYeux[i][0] + c * 30 * large[i], yYeux + 5, 2.6, 0) : "")).join("")}${pli(ax - 26, -44, ax + 26, -45, 3, -4)}${rides > 0.5 ? pli(ax - 20, -54, ax + 20, -55, 3, -4) : ""}"/>`
    : "";
  const lesTaches = taches ? `<path opacity=".55" fill="${mix(teint, "#b2552f", 0.75)}" d="${[-1, 1].flatMap((c, i) => [[20, 20], [28, 25], [36, 20], [25, 31], [35, 30], [15, 27]].map(([a, b], k) => disque(ax + c * a * large[i], b, k % 2 ? 1.7 : 2.1))).join("")}${disque(xNez - 2, 14, 1.8)}${disque(xNez + 3, 20, 1.5)}"/>` : "";
  const k = cicatrice < 0 ? 0 : 1;
  const laCicatrice = cicatrice ? feuille(fuseau(posYeux[k][0] + cicatrice * 4, yYeux - 42, posYeux[k][0] + cicatrice * 12, yYeux + 22, 5, 2), clair(teint, 0.5), 0) : "";
  const s = tour < 0 ? 1 : -1; // l'oreille est du côté opposé au regard
  const ox = s * FORMES[forme][3][1] * (1 + Math.abs(tour) * 0.12) + tour * 9;
  const oreille = volume(disque(ox + s * 3, 6, 12, 19), teint, { h: 1, dx: -3, dy: -3, t: 0.22 }) + `<path d="${disque(ox + s * 4, 8, 5, 10)}" fill="${sombre(teint, 0.32)}" opacity=".6"/>`;
  return {
    contour,
    peau: volume(contour, teint, { h: 2, dx: -8, dy: -5, t: 0.17, dessus: orbites + rouge + lesTaches + lesRides }),
    oreille,
    traits: lesYeux + nez({ x: xNez, y: yNez, type: typeNez, teint, tour, taille: 1 }) + (b === false ? "" : bouche({ x: xB, y: yB, l: 20 * (1 - Math.abs(tour) * 0.12), ...b })) + lesSourcils + laCicatrice,
    axe: { x: ax, yeux: posYeux, nez: [xNez, yNez], bouche: [xB, yB] },
  };
}

// ---------------------------------------------------------------------------------------------------
// Cheveux, barbes, mains
// ---------------------------------------------------------------------------------------------------

/** Une masse de mèches dans une seule feuille : meches([[x0, y0, x1, y1, large, pli], …], couleur, h, [tracés en plus]). */
export const meches = (liste, couleur, h = 2, plus = []) => collage([...plus, ...liste.map((m) => lame(...m))].map((d) => feuille(d, couleur, 0)).join(""), h);

/**
 * Une barbe, bouche comprise (dans visage(), mettre alors bouche: false). axe = visage().axe ; b = les options de bouche().
 * type : courte, longue, tressee, nattee (tresse en chevrons), moustache, naissante (trois jours). Se pose entre la peau et les traits.
 */
export function barbe({ type = "courte", couleur = P.brun, axe, b = {} }) {
  const [x, y] = axe.bouche;
  const m = (d, c, h = 1) => poser(feuille(d, c, h), x, y, 0, [axe.x < 0 ? -1 : 1, 1]);
  const levres = bouche({ x: x + (axe.x < 0 ? -1 : 1), y: y + 7, l: 20, type: "paisible", levre: "#bd7864", trait: "#4a2430", ...b });
  const machoire = "M-69 -66C-70 -34 -63 -2 -45 22L-38 26L-34 32L-25 33L-18 39L-7 38L1 43L10 37L19 37L23 30L31 27L36 19C46 2 53 -26 51 -68C49 -44 48 -24 43 -8C39 5 32 8 25 2L16 -10C6 -16 -8 -16 -18 -10L-29 4C-38 13 -48 10 -55 -3C-63 -19 -66 -42 -69 -66Z";
  const petite = "M2 -14C-8 -16 -21 -11 -30 2C-20 -1 -8 -5 2 -3C12 -5 22 -3 32 0C25 -12 12 -16 2 -14Z";
  const grande = "M2 -16C-10 -22 -30 -16 -42 6C-50 18 -60 14 -64 8C-62 26 -44 30 -30 18C-20 10 -8 2 2 2C12 2 22 10 30 18C42 30 58 26 60 8C56 14 48 18 40 6C30 -16 14 -22 2 -16Z";
  if (type === "naissante") return m(machoire, couleur, 0).replace("<path", '<path opacity=".34"') + m(petite, couleur, 0).replace("<path", '<path opacity=".34"') + levres;
  if (type === "moustache") return levres + m(grande, couleur, 2) + m("M2 -14C-10 -18 -26 -12 -36 4C-24 0 -10 -6 2 -4Z", clair(couleur, 0.2), 0);
  const longue =
    type === "courte"
      ? ""
      : poser(meches([[-34, 6, -44, 86, 40, 6], [-12, 14, -16, 128, 46, 6], [12, 14, 14, 132, 46, -4], [32, 4, 40, 84, 40, -8]], sombre(couleur, 0.14), 2) + (type === "nattee" ? natte([[0, 38], [1, 60], [0, 82], [1, 104], [0, 124]], 44, couleur) + feuille(plaque(-14, 142, 28, 12, 4), P.laiton, 1) + feuille(lame(0, 152, 2, 190, 26, 3), couleur, 1) : type === "tressee" ? tresse([[0, 40], [2, 62], [-1, 84], [2, 106], [0, 128]], 34, couleur) + feuille(plaque(-12, 138, 24, 11, 4), P.laiton, 1) + feuille(lame(0, 148, 2, 182, 22, 3), couleur, 1) : meches([[-18, 20, -24, 100, 26, 5], [16, 20, 22, 104, 26, -5]], clair(couleur, 0.14), 1)), x, y);
  return longue + m(machoire, couleur) + levres + m(type === "courte" ? petite : grande, clair(couleur, 0.14));
}
/** Une tresse le long de points : des mailles qui se chevauchent. */
export const tresse = (points, large, couleur) =>
  points
    .map(([x, y], i) => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
      const angle = Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90);
      const l = large * (1 - (i / points.length) * 0.3);
      return poser(feuille(`M0 ${n1(-l * 0.55)}C${n1(l * 0.7)} ${n1(-l * 0.7)} ${n1(l * 0.75)} ${n1(l * 0.2)} 0 ${n1(l * 0.75)}C${n1(-l * 0.75)} ${n1(l * 0.2)} ${n1(-l * 0.7)} ${n1(-l * 0.7)} 0 ${n1(-l * 0.55)}Z`, i % 2 ? clair(couleur, 0.14) : couleur, 1), x, y, angle + (i % 2 ? 14 : -14));
    })
    .join("");
/**
 * Des coiffures toutes faites, dans le repère de la tête : { nuque } se met derrière le visage, { dessus } devant.
 *   vent (en bataille, couchés vers la gauche), courts (peignés de côté), ras, ondules (courts et souples), longs (jusqu'aux épaules), chignon.
 * Pour une coiffure à soi : meches([...], sombre(c, .32)) derrière, meches([...], c, 2, [calotte]) devant, deux lames claires pour la lumière.
 */
export function coiffure(type, c) {
  const calotte = "M61 -34C74 -84 40 -120 -8 -117C-56 -114 -82 -78 -77 -28C-76 -8 -71 8 -65 18C-62 2 -62 -14 -57 -30C-48 -52 -12 -62 14 -66C34 -68 52 -58 61 -34Z";
  const reflet = (...m) => feuille(lame(...m), clair(c, 0.18), 1);
  const base = [disque(-6, -36, 72, 76)];
  return {
    vent: () => ({
      nuque: meches([[-34, -20, -112, -34, 54, -8], [-30, -44, -122, -80, 58, -14], [-20, -66, -92, -124, 54, -12], [0, -80, -44, -146, 50, -12], [22, -84, 14, -138, 44, -10], [-44, 4, -96, 10, 40, -8], [-44, 24, -84, 44, 34, -8]], sombre(c, 0.34), 2, base),
      dessus:
        meches([[-40, -54, -112, -58, 40, -10], [-28, -80, -106, -104, 44, -14], [-8, -94, -68, -134, 42, -12], [18, -96, -16, -142, 36, -12], [-56, -30, -94, -20, 30, -6]], c, 2, [calotte]) +
        feuille(lame(46, -96, -82, -72, 42, -18), clair(c, 0.1), 1) + reflet(40, -100, -52, -108, 26, -12) + reflet(44, -88, -46, -36, 30, -16) + feuille(lame(50, -90, -4, -40, 24, -10), clair(c, 0.08), 1) + feuille(lame(44, -92, 63, -30, 26, -8), c, 1),
    }),
    courts: () => ({
      nuque: feuille(disque(-4, -40, 71, 72), sombre(c, 0.34), 2),
      dessus: meches([[-30, -96, 66, -104, 50, 14], [-50, -72, -84, -50, 30, -8]], c, 2, [calotte]) + feuille(fuseau(-64, -54, 62, -92, 34, -18), clair(c, 0.1), 1) + feuille(fuseau(-58, -84, 46, -114, 22, -10), clair(c, 0.2), 1),
    }),
    ras: () => ({ nuque: "", dessus: feuille("M60 -34C72 -80 40 -104 -4 -102C-50 -100 -76 -68 -70 -26C-69 -12 -66 0 -62 6C-60 -8 -59 -20 -54 -34C-40 -52 -10 -60 16 -62C38 -62 52 -52 60 -34Z", c, 1) }),
    ondules: () => {
      const boucles = (l, k, h, g) => bourrelet(l, k, h, { h: 2, graine: g });
      return {
        nuque: boucles([[-66, -40], [-74, -8], [-66, 24], [-40, -92], [0, -110], [40, -96], [62, -60], [64, -20], [-60, -70], [0, -40], [20, -60], [-30, -40]], [22, 30], sombre(c, 0.34), 3),
        dessus: boucles([[-62, -46], [-52, -78], [-24, -100], [10, -106], [42, -92], [60, -62], [-66, -14], [-30, -76], [8, -84], [38, -74]], [18, 24], c, 5) + feuille(lame(-40, -86, -10, -44, 26, 10), clair(c, 0.12), 1) + feuille(lame(20, -96, 46, -48, 26, -10), clair(c, 0.12), 1) + reflet(-46, -92, 20, -112, 20, 10),
      };
    },
    longs: () => ({
      nuque: meches([[-40, -30, -92, 92, 70, 14], [-46, 10, -84, 142, 60, 8], [40, -30, 86, 92, 66, -14], [44, 10, 76, 138, 56, -8], [-20, 40, -40, 150, 60, 4], [20, 40, 34, 148, 60, -4]], sombre(c, 0.32), 2, [disque(0, -34, 78, 80)]),
      dessus: meches([[-56, -40, -82, 60, 34, 12], [58, -40, 80, 52, 30, -12]], c, 2, ["M66 6C80 -60 52 -112 6 -114C-48 -116 -84 -76 -76 -14C-75 4 -70 20 -64 34C-62 8 -60 -14 -50 -32C-32 -40 -8 -54 8 -76C18 -54 38 -42 54 -34C60 -20 63 -8 66 6Z"]) + feuille(lame(6, -108, -64, -2, 40, 24), clair(c, 0.12), 1) + feuille(lame(10, -108, 64, -4, 36, -22), clair(c, 0.08), 1) + reflet(0, -110, -76, -50, 24, 18),
    }),
    chignon: () => ({
      nuque: volume(disque(-14, -134, 34, 31), c, { h: 2 }) + feuille(fuseau(-38, -146, 12, -124, 9, 12), clair(c, 0.2), 0) + feuille(disque(-2, -38, 72, 74), sombre(c, 0.34), 2),
      dessus: meches([[-58, -20, -70, 36, 18, 4], [58, -30, 66, 16, 14, -4]], c, 2, [calotte]) + feuille(fuseau(58, -46, -26, -118, 34, 14), clair(c, 0.1), 1) + feuille(fuseau(-58, -40, -20, -118, 24, -12), clair(c, 0.18), 1) + feuille(fuseau(20, -62, -16, -118, 18, 4), clair(c, 0.06), 1),
    }),
  }[type]();
}
/** Une capuche : { arriere } derrière la tête, { devant } autour du visage. ombre : fonce l'intérieur (visage caché). */
export function capuche(c, { doublure = sombre(c, 0.45) } = {}) {
  const ouverture = "M4 -98C46 -98 68 -58 66 -6C66 44 40 98 4 118C-34 98 -66 46 -66 -6C-68 -58 -38 -98 4 -98Z";
  const tour = "M-6 -152C62 -154 108 -96 106 -20C104 50 104 104 96 150Q0 186 -98 148C-110 100 -114 44 -112 -20C-110 -92 -84 -130 -40 -146Z";
  return {
    arriere: feuille(tour, doublure, 2),
    devant: collage(`<path fill-rule="evenodd" d="${tour}${ouverture}" fill="${teinte(c)}"/>`, 3) + feuille(fuseau(-92, -40, -44, -132, 18, -10), clair(c, 0.2), 0) + feuille(fuseau(94, 0, 62, 128, 16, -8) + fuseau(-96, 10, -60, 128, 16, 8), sombre(c, 0.2), 0),
  };
}

/**
 * Une main fermée sur un manche qui passe en (0, 0), manche vertical. cote : 1 le dos de la main est à droite, -1 à gauche.
 * peau : la couleur (peau ou gant).
 */
export function poing({ x = 0, y = 0, angle = 0, taille = 1, cote = 1, peau = P.peauClaire }) {
  const doigt = (i) => poser(volume(plaque(-19 + Math.abs(i - 1.3) * 1.6, -7, 33, 14.5, 7), peau, { h: 1, dx: -1.5, dy: -2.5, t: 0.2 }), 0, -21 + i * 13.6, -4 + i * 2);
  const dos = volume(courbe([[2, -30], [20, -31], [35, -20], [38, 6], [30, 28], [12, 32], [0, 24], [-3, 0]]), peau, { h: 1, dx: -3, dy: -4 });
  const pouce = volume(courbe([[26, -24], [12, -39], [-8, -40], [-15, -33], [-8, -26], [6, -24], [16, -12]]), peau, { h: 1, dx: -1.5, dy: -2.5, t: 0.16 });
  return poser(dos + [3, 2, 1, 0].map(doigt).join("") + pouce, x, y, angle, [cote * taille, taille]);
}

/** Une main ouverte, paume vers nous, doigts en haut ; (0, 0) = le milieu de la paume. cote : 1 le pouce est à droite, -1 à gauche. */
export function paume({ x = 0, y = 0, angle = 0, taille = 1, cote = 1, peau = P.peauClaire, h = 1 }) {
  const doigt = ([dx, dy, a, long, e]) => poser(volume(plaque(-e / 2, -long, e, long + 8, e / 2), peau, { h, dx: -2, dy: -1.5, t: 0.16 }), dx, dy, a);
  const paumeD = courbe([[-21, -16], [-8, -21], [8, -21], [21, -15], [23, 4], [16, 26], [0, 31], [-15, 26], [-23, 6]]);
  return poser(
    [[-16, -13, -17, 27, 11], [-5.5, -17, -5, 34, 12], [6, -17, 5, 33, 12], [16.5, -12, 16, 27, 11.5], [19, 10, 58, 27, 13]].map(doigt).join("") + volume(paumeD, peau, { h, dx: -3, dy: -3, t: 0.14 }) +
      `<path d="${fuseau(-14, 4, 13, -4, 3, 4)}${fuseau(17, 0, 4, 22, 3, 5)}" fill="${sombre(peau, 0.3)}" opacity=".6"/>`,
    x, y, angle, [cote * taille, taille],
  );
}

/** Une toile de lin plus chaude : un bandage qui se voit sur des cheveux blancs ou un crâne nu. */
export const LIN_OCRE = "#f8e0b4";
/** Le bandage de tête des blessés, et son pansement de joue (toile : plus ocre, LIN_OCRE, sur des cheveux blancs). À mettre dans le calque « blessure », posé comme la tête. */
export function bandage({ large = 62, y = -52, pente = -9, noeud = -1, joue = [-26, 38], toile = "#fff6e6" } = {}) {
  const bande = (dy, e, a, c) => poser(feuille(`M${-large - 6} ${dy}Q0 ${dy + 13} ${large + 4} ${dy - 3}V${dy + e - 3}Q0 ${dy + e + 14} ${-large - 5} ${dy + e}Z`, c, 1), 4, y, a);
  const bouts = poser(feuille(lame(0, 0, -44, 22, 15, 8), sombre(toile, 0.12), 1) + feuille(lame(0, 0, -30, 40, 15, -6), toile, 1) + feuille(disque(0, 1, 8, 9), clair(toile), 1), noeud * (large + 5), y + 12 - noeud * pente);
  const pansement = joue ? poser(feuille(plaque(-14, -5, 28, 10, 5), "#f3d3ae", 1) + feuille(plaque(-5, -5, 10, 10, 1), toile, 0), joue[0], joue[1], -24) : "";
  return bande(-1, 23, pente, sombre(toile, 0.1)) + bande(-3, 15, pente + 7, toile) + bouts + pansement;
}

// ---------------------------------------------------------------------------------------------------
// Tissus
// ---------------------------------------------------------------------------------------------------

/** Un pan de tissu : le volume, et des plis (fuseaux) sombres ou clairs. plis = [[x0, y0, x1, y1, large, pli, clair ?], …]. */
export const tissu = (d, couleur, plis = [], opts = {}) =>
  volume(d, couleur, { dx: -5, dy: -5, ...opts, dessus: plis.map(([x0, y0, x1, y1, l, p, lumiere]) => feuille(fuseau(x0, y0, x1, y1, l, p), lumiere ? clair(couleur, 0.22) : sombre(couleur, 0.16), 0)).join("") + (opts.dessus ?? "") });
/** Un galon : un liseré de laiton le long de points (la marque des héros d'élite). */
export const galon = (points, e = 7, couleur = P.laiton) => feuille(ruban(points, e), clair(couleur, 0.18), 1);
/** Une déchirure : la fibre blanche du papier apparaît autour du trou. Pour les tenues des blessés. */
export const dechirure = (x, y, taille = 1, angle = 0, dessous = P.nuit) =>
  poser(feuille("M2 -40L9 -20L4 -8L14 6L7 20L10 40L0 26L-3 12L-10 2L-5 -10L-8 -22Z", P.creme, 0) + feuille("M2 -34L5 -19L0 -8L9 6L3 19L7 32L0 22L-1 11L-6 1L-1 -11L-3 -21Z", dessous, 0), x, y, angle, taille);
/** Une pièce recousue. */
export const piece = (x, y, taille = 1, angle = 0, couleur = P.lin) => poser(feuille(plaque(-15, -13, 30, 26, 3), couleur, 1) + couture("M-11 -9H11V9H-11Z", sombre(couleur, 0.45), 1.8), x, y, angle, taille);
/** Un bourrelet de nuage ou de fourrure : des ronds le long de points, une seule feuille. rayons : [petit, grand]. */
export function bourrelet(points, rayons, couleur, { h = 2, graine = 1 } = {}) {
  const r = alea(graine);
  const d = points.map(([x, y]) => disque(x, y, rayons[0] + r() * (rayons[1] - rayons[0]))).join("");
  return collage(`<path d="${d}" fill="${couleur}"/>`, h);
}
/** Une couture : des points de fil le long d'une ligne (tracé non fermé). */
export const couture = (d, couleur = P.lin, e = 2) => `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${e}" stroke-dasharray="6 5" stroke-linecap="round"/>`;
/** Une sangle de cuir le long de points, avec couture et boucle de laiton facultative (à la position i des points). */
export function sangle(points, e = 20, { couleur = P.cuir, boucle } = {}) {
  let b = "";
  if (boucle !== undefined) {
    const [p, q] = [points[boucle], points[boucle + 1] ?? points[boucle - 1]];
    const a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
    b = poser(feuille(plaque(-9, -e / 2 - 5, 18, e + 10, 5) + plaque(-4, -e / 2 - 0.5, 8, e + 1, 2), P.laiton, 1), p[0], p[1], a);
  }
  return feuille(ruban(points, e), couleur, 1) + couture(courbe(points, false), clair(couleur, 0.35), 1.6) + b;
}

// Vêtements prêts à poser sur un buste de face (repère du dessin, 512 × 512 ; épaules vers y = 370, cou de x = 210 à 310).

/** Cape de derrière : elle claque au vent, vers la gauche. */
export const capeAuVent = (couleur) =>
  tissu(
    "M206 304C176 318 140 322 104 304C76 290 46 288 14 300C30 308 36 318 34 332C24 330 12 332 2 340C22 348 30 360 26 380C20 440 22 470 22 530H480C476 470 462 398 418 366C384 344 340 326 312 312Z",
    couleur, [[186, 326, 44, 306, 20, 10], [176, 344, 24, 346, 22, 10], [170, 366, 40, 390, 20, 10]], { h: 3 },
  );
/** Les deux pans d'une cape, posés sur les épaules, ouverts sur la poitrine. */
export const pansDeCape = (couleur) =>
  tissu("M206 306C196 326 196 338 210 352C178 372 168 412 164 530H26C34 470 46 402 96 366C130 342 176 330 206 306Z", couleur, [[150, 366, 84, 520, 30, -14], [186, 366, 134, 520, 22, -12], [104, 376, 44, 500, 18, -10, true]], { h: 2 }) +
  tissu("M308 306C316 326 318 338 304 352C338 372 350 412 356 530H488C480 470 466 402 416 366C382 342 338 330 308 306Z", couleur, [[344, 366, 390, 520, 26, 12], [396, 378, 446, 520, 24, 10]], { h: 2 });
/** Un grand col rabattu ; elite : bordé de laiton. */
export const col = (couleur, elite = false) =>
  tissu("M206 300C184 316 170 330 170 344C196 366 226 380 256 384C288 380 318 366 342 344C342 330 328 316 306 300C310 330 288 352 256 356C224 352 204 330 206 300Z", couleur, [], { h: 2 }) +
  (elite ? galon([[172, 343], [208, 368], [256, 382], [304, 368], [340, 343]], 8) : "");
/** Le buste nu ou une chemise : épaules de largeur 1 (moyenne) ; le cou se dessine avec cou(). */
export const buste = (couleur, large = 1) => poser(volume("M-206 530C-206 446 -180 382 -130 358C-90 340 -50 334 0 334C50 334 90 340 130 358C180 382 206 446 206 530Z", couleur, { h: 3, t: 0.18 }), 256, 0, 0, [large, 1]);
/** Le cou, à glisser entre le buste et la tenue. large : en plus de chaque côté (0 à 10 ; négatif pour un cou fin). */
export const cou = (teint = P.peauClaire, large = 0) => volume(`M${210 - large} 262C${212 - large} 306 206 326 188 344L256 420L328 344C310 328 ${306 + large} 306 ${310 + large} 262Z`, sombre(teint, 0.1), { h: 1, t: 0.14 });

// ---------------------------------------------------------------------------------------------------
// Métal et horlogerie
// ---------------------------------------------------------------------------------------------------

/** Un rouage de papier : la roue dentée, et par-dessus un disque plus clair, percé des mêmes trous. Options de traceRouage + { couleur, h }. */
export function rouage(cx, cy, r, { couleur = P.laiton, h = 2, ...forme } = {}) {
  const creux = forme.creux ?? r * 0.2;
  const disqueClair = traceRouage(cx - r * 0.02, cy - r * 0.03, r - creux * 1.25, { ...forme, creux: 0.4, dents: 14, moyeu: (forme.moyeu ?? r * 0.22) * 1.2 });
  return feuille(traceRouage(cx, cy, r, { ...forme, creux }), sombre(couleur, 0.12), h) + feuille(disqueClair, clair(couleur, 0.16), h ? 1 : 0);
}
/** Un rivet. */
export const rivet = (x, y, r = 3.4, couleur = P.laiton) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${sombre(couleur, 0.35)}"/><circle cx="${n1(x - r * 0.2)}" cy="${n1(y - r * 0.25)}" r="${n1(r * 0.68)}" fill="${clair(couleur, 0.4)}"/>`;
/** Une montre à gousset : (x, y) est le centre du cadran. heure : angles des aiguilles en degrés. */
export function montre(x, y, r, { couleur = P.laiton, heure = [-60, 40], cadran = P.creme, h = 2 } = {}) {
  const heures = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return disque(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, i % 3 ? r * 0.045 : r * 0.08); }).join("");
  const aiguille = (a, l, e) => poser(feuille(lame(0, r * 0.12, 0, -l, e, 0), P.nuit, 0), 0, 0, a);
  return poser(
    feuille(`${disque(0, -r * 1.26, r * 0.26)}${disque(0, -r * 1.26, r * 0.14)}`, sombre(couleur, 0.15), 1) + feuille(plaque(-r * 0.14, -r * 1.16, r * 0.28, r * 0.3, 2), couleur, 0) +
      volume(disque(0, 0, r), couleur, { h, dx: -r * 0.06, dy: -r * 0.07 }) + feuille(disque(0, 0, r * 0.78), cadran, 1) + `<path d="${heures}" fill="${sombre(couleur, 0.3)}"/>` +
      aiguille(heure[0], r * 0.4, r * 0.16) + aiguille(heure[1], r * 0.6, r * 0.12) + rivet(0, 0, r * 0.09, couleur),
    x, y,
  );
}
/** Une fiole bouchée. liquide : sa couleur ; niveau 0 à 1. */
export function fiole(x, y, taille = 1, { liquide = P.pluie, niveau = 0.6, angle = 0 } = {}) {
  const verre = "M-7 -26V-12C-7 -8 -20 -2 -20 14C-20 28 -10 34 0 34C10 34 20 28 20 14C20 -2 7 -8 7 -12V-26Z";
  return poser(
    feuille(verre, "#dfeaf4", 1) + dans(verre, feuille(`M-24 ${n1(34 - 48 * niveau)}Q-8 ${n1(30 - 48 * niveau)} 0 ${n1(34 - 48 * niveau)}T24 ${n1(34 - 48 * niveau)}V40H-24Z`, liquide, 0) + feuille(disque(-6, 20, 3) + disque(5, 13, 2), clair(liquide, 0.5), 0)) +
      feuille(lame(-12, 24, -11, 2, 6, -4), "#ffffff", 0, 'opacity=".75"') + feuille(plaque(-9, -36, 18, 12, 3), P.bois, 1) + feuille(plaque(-10, -26, 20, 5, 2), P.laiton, 0),
    x, y, angle, taille,
  );
}

/** Une épée, la poignée en (0, 0), pointe en haut. l : longueur de lame ; e : largeur ; garde : "droite" ou "rouage" (demi-engrenage). */
export const epee = (l = 260, e = 20, { lameC = "#dfe6f4", garde = "droite", couleur = P.laiton } = {}) =>
  feuille(`M${-e / 2} -24L${-e * 0.42} ${-l + e}L0 ${-l - 6}L${e * 0.42} ${-l + e}L${e / 2} -24Z`, sombre(lameC, 0.16), 2) + feuille(`M${-e / 2} -24L${-e * 0.42} ${-l + e}L0 ${-l - 6}V-24Z`, clair(lameC, 0.4), 0) +
  volume(plaque(-6, -18, 12, 56, 5), P.cuir, { h: 1, dx: -2, dy: 0 }) + (garde === "rouage" ? dans("M-60 -80H60V-14H-60Z", feuille(traceRouage(0, -14, 34, { dents: 14, moyeu: 12 }), couleur, 1)) : "") + feuille(plaque(-34, -26, 68, 12, 5), couleur, 1) + volume(disque(0, 42, 10), couleur, { h: 1, dx: -2, dy: -2 });
/** Un bouclier rond de rayon r, umbo au centre. */
export const bouclier = (x, y, r, { couleur = "#7f97c4", bord = P.laiton } = {}) =>
  volume(disque(x, y, r), bord, { h: 3, dx: -5, dy: -5 }) + volume(disque(x, y, r * 0.86), couleur, { h: 1, dx: -r * 0.06, dy: -r * 0.07 }) + dans(disque(x, y, r * 0.86), feuille(plaque(x - r, y - r * 0.1, r * 2, r * 0.2, 2) + plaque(x - r * 0.1, y - r, r * 0.2, r * 2, 2), clair(couleur, 0.35), 0)) +
  volume(disque(x, y, r * 0.26), bord, { h: 2, dx: -3, dy: -4 }) + Array.from({ length: 8 }, (_, i) => rivet(n1(x + Math.cos(i * 0.785 + 0.39) * r * 0.93), n1(y + Math.sin(i * 0.785 + 0.39) * r * 0.93), r * 0.05, clair(bord, 0.2))).join("");
/** Un arc tenu en (0, 0), corde à gauche, de hauteur h. */
export const arc = (h = 340, { couleur = P.bois } = {}) =>
  `<path d="M-34 ${-h / 2}L-34 ${h / 2}" stroke="#fff3df" stroke-width="2.4"/>` + feuille(ruban([[-40, -h / 2], [-26, -h * 0.44], [4, -h * 0.26], [4, -h * 0.08], [0, 0], [4, h * 0.08], [4, h * 0.26], [-26, h * 0.44], [-40, h / 2]], [6, 9, 13, 15, 17, 15, 13, 9, 6]), couleur, 2) + feuille(plaque(-8, -26, 18, 52, 5), P.cuirSombre, 1);

// ---------------------------------------------------------------------------------------------------
// Ciel, éléments, nature
// ---------------------------------------------------------------------------------------------------

const GOUTTE = "M0 -17C3 -9 11 -2 11 6C11 13 6 17 0 17C-6 17 -11 13 -11 6C-11 -2 -3 -9 0 -17Z";
/** Une goutte d'eau, pointe en haut. */
export const goutte = (x, y, taille = 1, { couleur = P.pluie, angle = 0, h = 1 } = {}) =>
  poser(volume(GOUTTE, couleur, { h, dx: -2, dy: -2.5, t: 0.28 }) + `<path d="${lame(-6, 10, -4, -3, 4.5, -3)}" fill="#ffffff" opacity=".8"/>`, x, y, angle, taille);
/** Un fil de théâtre : ce qui flotte dans un décor pend du haut. */
export const fil = (x, y0, y1, couleur = P.creme) => `<path d="M${x} ${y0}V${y1}" stroke="${couleur}" stroke-width="1.6" opacity=".75"/>`;
const ECLAIR = "M10 -50L-22 6H-3L-12 50L24 -12H4L20 -50Z";
/** Un éclair découpé, haut d'environ 100 × taille. */
export const eclair = (x, y, taille = 1, { couleur = P.eclair, angle = 0, h = 2, trait = "" } = {}) => poser(volume(trait || ECLAIR, couleur, { h, dx: -3, dy: -3, t: 0.22 }), x, y, angle, taille);
/** Une flamme en trois feuilles : (x, y) = son pied, haute d'environ 100 × taille. couleurs : [dehors, milieu, cœur]. */
export const flamme = (x, y, taille = 1, { couleurs = ["#ef7f5a", "#ffb35c", "#fff0b0"], h = 2, angle = 0 } = {}) => {
  const f = "M0 0C-34 0 -44 -26 -34 -50C-30 -40 -24 -36 -18 -38C-22 -62 -8 -84 10 -102C8 -84 16 -74 24 -62C28 -66 29 -72 28 -78C42 -58 46 -36 38 -20C32 -6 18 0 0 0Z";
  return poser(feuille(f, couleurs[0], h) + poser(feuille(f, couleurs[1], 1), 1, -2, 0, [0.68, 0.7]) + poser(feuille(f, couleurs[2], 1), 1, -3, 0, [0.36, 0.4]), x, y, angle, taille);
};
/** Un croissant de lune. */
export const croissant = (x, y, r, couleur = "#ffe9b0", h = 1, angle = -20) => poser(feuille(`M${n1(r * 0.35)} ${n1(-r * 0.94)}A${r} ${r} 0 1 0 ${n1(r * 0.35)} ${n1(r * 0.94)}A${n1(r * 0.86)} ${n1(r * 0.86)} 0 1 1 ${n1(r * 0.35)} ${n1(-r * 0.94)}Z`, couleur, h), x, y, angle);
/** Un nuage à fond plat, large d'environ 200 × taille. */
export const nuage = (x, y, taille = 1, { couleur = P.creme, h = 2, angle = 0 } = {}) =>
  poser(volume("M-96 22C-112 20 -112 -6 -90 -8C-90 -30 -58 -36 -48 -20C-40 -52 8 -54 18 -24C34 -44 68 -32 66 -10C90 -16 108 2 98 16C94 24 84 22 76 22Z", couleur, { h, dx: -5, dy: -5, t: 0.16 }), x, y, angle, taille);
/** Une nappe de nuages d'un bord à l'autre, de x0 à x1 : bosses vers y, pleine jusqu'à `bas` (brume, écume, feuillage lointain). */
export function nappe({ x0 = -30, x1 = 990, y, bas = y + 80, bosse = 34, couleur, graine = 1, h = 2 }) {
  const r = alea(graine);
  let d = `M${x0} ${y}V${bas}H${x1}V${y}Z`;
  for (let x = x0; x < x1 + bosse; x += bosse * (0.75 + r() * 0.5)) d += disque(x, y + bosse * (0.1 + r() * 0.5), bosse * (0.65 + r() * 0.6));
  return collage(`<path d="${d}" fill="${couleur}"/>`, h);
}
/** Une étoile à quatre pointes (éclat de lumière). */
export const eclat = (x, y, r, couleur = "#fffbe8", h = 1) => feuille(`M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`, couleur, h);

/** Un rocher anguleux posé sur sa base : (x, y) = le milieu du bas. facettes : un pan clair et un pan sombre. */
export function rocher(x, y, l, h, { couleur = P.pierre, graine = 1, ht = 2 } = {}) {
  const r = alea(graine);
  const j = (v) => v + (r() - 0.5) * 0.16;
  const p = [[-0.5, 0], [j(-0.52), j(-0.45)], [j(-0.3), j(-0.86)], [j(0.06), -1], [j(0.36), j(-0.78)], [j(0.53), j(-0.36)], [0.5, 0]].map(([a, b]) => [n1(a * l), n1(Math.min(0, b) * h)]);
  const d = `M${p.map((q) => q.join(" ")).join("L")}Z`;
  const c = [n1(l * j(0.02)), n1(-h * j(0.52))];
  return poser(feuille(d, couleur, ht) + dans(d, `<path d="M${p[0].join(" ")}L${p[1].join(" ")}L${p[2].join(" ")}L${p[3].join(" ")}L${c.join(" ")}Z" fill="${clair(couleur, 0.3)}"/><path d="M${p[6].join(" ")}L${p[5].join(" ")}L${p[4].join(" ")}L${c.join(" ")}Z" fill="${sombre(couleur, 0.2)}"/>`), x, y);
}
/** Une colonne cannelée : (x, y) = le milieu du pied, h sa hauteur, l sa largeur. casse : le haut est brisé. */
export function colonne(x, y, h, l, { couleur = "#f3dcc4", casse = false, angle = 0, ht = 2, base = true } = {}) {
  const m = l / 2;
  const haut_ = casse ? `L${n1(-m)} ${-h}L${n1(-m * 0.5)} ${-h - l * 0.34}L${n1(-m * 0.1)} ${-h - l * 0.05}L${n1(m * 0.35)} ${-h - l * 0.42}L${n1(m * 0.6)} ${-h - l * 0.12}L${n1(m)} ${-h - l * 0.24}` : `L${n1(-m * 0.92)} ${-h}L${n1(m * 0.92)} ${-h}`;
  const fut = `M${n1(-m)} 0${haut_}L${n1(m)} 0Z`;
  const cannelures = [-0.62, -0.24, 0.16, 0.54].map((t, i) => plaque(n1(t * m), n1(-h + (casse ? l * 0.1 : l * 0.28)), n1(l * 0.09), n1(h - l * (casse ? 0.35 : 0.6)), n1(l * 0.045))).join("");
  return poser(
    volume(fut, couleur, { h: ht, dx: -l * 0.12, dy: 0, t: 0.22 }) + `<path d="${cannelures}" fill="${sombre(couleur, 0.26)}" opacity=".75"/>` +
      (casse ? "" : feuille(plaque(n1(-m * 1.36), n1(-h - l * 0.2), n1(l * 1.36), n1(l * 0.2), 2), clair(couleur, 0.2), 1) + feuille(`M${n1(-m * 1.2)} ${n1(-h)}H${n1(m * 1.2)}L${n1(m * 0.92)} ${n1(-h + l * 0.18)}H${n1(-m * 0.92)}Z`, sombre(couleur, 0.08), 1)) +
      (base ? feuille(plaque(n1(-m * 1.3), n1(-l * 0.16), n1(l * 1.3), n1(l * 0.2), 3), clair(couleur, 0.12), 1) : ""),
    x, y, angle,
  );
}
/** Un sapin de papier : (x, y) = le pied, haut d'environ 80 × taille. */
export const sapin = (x, y, taille = 1, { couleur = P.mousse, h = 1 } = {}) =>
  poser(feuille(plaque(-4, -12, 8, 14, 2), P.cuirSombre, 0) + feuille("M0 -80L14 -52H8L21 -30H13L28 -6H-28L-13 -30H-21L-8 -52H-14Z", sombre(couleur, 0.16), h) + feuille("M-2 -78L6 -54H-1L8 -32H-1L4 -8H-27L-12 -31H-20L-7 -53H-13Z", couleur, 0), x, y, 0, taille);
/** Un arbre à boules : (x, y) = le pied, haut d'environ 120 × taille. */
export const arbre = (x, y, taille = 1, { couleur = P.feuille, h = 2, graine = 1 } = {}) =>
  poser(feuille("M-6 0C-3 -20 -4 -36 -8 -52L2 -44L12 -58C6 -36 6 -18 9 0Z", P.cuir, 1) + bourrelet([[-26, -64], [0, -84], [26, -66], [-10, -56], [14, -54]], [22, 30], sombre(couleur, 0.18), { h, graine }) + bourrelet([[-28, -70], [-4, -90], [20, -74]], [14, 20], couleur, { h: 1, graine: graine + 1 }), x, y, 0, taille);
/** Une touffe d'herbe : (x, y) = le pied. */
export const herbe = (x, y, taille = 1, couleur = P.mousse, h = 1) => poser(meches([[-6, 0, -20, -20, 8, -4], [-2, 0, -8, -32, 8, -3], [3, 0, 6, -38, 8, 3], [7, 0, 20, -24, 8, 4]], couleur, h), x, y, 0, taille);

// ---------------------------------------------------------------------------------------------------
// Créatures
// ---------------------------------------------------------------------------------------------------

/** Un gros œil rond de créature. ouvert 0 à 1 (la paupière tombe) ; penche : la paupière est de travers ; regard [x, y]. */
export function grosOeil({ x, y, r, iris = "#9aa3b8", teint = P.pierre, ouvert = 1, penche = 0, regard = [0, 0], pupille = 0.42, poche = true, irisTaille = 0.62 }) {
  const globe = disque(x, y, r);
  const [ix, iy] = [x + regard[0], y + regard[1]];
  const bord = y - r + 2 * r * (1 - ouvert);
  const paupiere = `M${n1(x - r - 6)} ${n1(y - r - 12)}H${n1(x + r + 6)}V${n1(bord + penche)}Q${n1(x)} ${n1(bord + r * 0.22)} ${n1(x - r - 6)} ${n1(bord - penche)}Z`;
  return (
    volume(disque(x, y + r * 0.04, r * 1.16), sombre(teint, 0.12), { h: 1, dx: -2, dy: -3, t: 0.2 }) + `<path d="${globe}" fill="${halo([["#fffdf5", 1, 0], ["#fff3e2", 1, 0.65], ["#cdbdd8", 1, 1]], 0.42, 0.55, 0.62)}"/>` +
    dans(globe,
      `<circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(r * irisTaille)}" fill="${sombre(iris, 0.5)}"/><circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(r * irisTaille * 0.88)}" fill="${halo([[clair(iris, 0.5)], [iris], [sombre(iris, 0.2)]], 0.5, 0.7, 0.7)}"/><circle cx="${n1(ix)}" cy="${n1(iy)}" r="${n1(r * irisTaille * pupille)}" fill="#2c1c38"/><circle cx="${n1(ix - r * 0.2)}" cy="${n1(iy - r * 0.12)}" r="${n1(r * 0.13)}" fill="#fff"/>` +
        (ouvert < 1 ? feuille(paupiere, teint, 2) + `<path d="M${n1(x - r - 6)} ${n1(bord - penche)}Q${n1(x)} ${n1(bord + r * 0.22)} ${n1(x + r + 6)} ${n1(bord + penche)}" fill="none" stroke="${sombre(teint, 0.55)}" stroke-width="${n1(r * 0.1)}"/>` : ""),
    ) + (poche ? feuille(fuseau(x - r * 0.86, y + r * 1.12, x + r * 0.9, y + r * 1.08, r * 0.2, r * 0.26), sombre(teint, 0.26), 0) : "")
  );
}
/** Une grosse patte posée au sol, doigts vers le bas : (x, y) = le bout des doigts. n doigts ; ongle : couleur des ongles. */
export function patte({ x, y, taille = 1, cote = 1, peau = P.pierre, doigts = 4, ongle = "#f2e2cf" }) {
  const l = 22;
  const d = Array.from({ length: doigts }, (_, i) => poser(volume(plaque(-l / 2, -52, l, 52, 10), peau, { h: 1, dx: -3, dy: -4, t: 0.2 }) + feuille(`M-6 -3Q-7 -13 0 -14Q7 -13 6 -3Z`, ongle, 0), (i - (doigts - 1) / 2) * (l - 0.5), Math.abs(i - 1) * -3, (i - (doigts - 1) / 2) * -3));
  return poser(poser(volume(plaque(-10, -44, 21, 46, 10), peau, { h: 1, dx: -3, dy: -4, t: 0.2 }), -doigts * 11 - 4, -14, 24) + d.join("") + volume(courbe([[-doigts * 11 - 2, -52], [-doigts * 9, -84], [0, -96], [doigts * 9, -84], [doigts * 11 + 2, -50], [0, -36]]), peau, { h: 1, dx: -4, dy: -5, t: 0.18 }), x, y, 0, [cote * taille, taille]);
}

/**
 * LE FOND D'UN PORTRAIT : un livre-tunnel. Des feuilles trouées, de la plus lointaine (claire) à la plus proche (sombre).
 * couleurs : du fond vers l'avant (5 à 6). motif : nuages, feuilles, eclats, rouages, flammes. centre : le cœur de lumière.
 * soleil : un disque denté derrière la tête (couleur, ou false).
 */
export function theatre({ couleurs = [P.creme, P.aube, P.peche, P.rose, P.lilas, P.brume], motif = "nuages", centre = [256, 226], graine = 1, soleil = "#fffaf0", rayons = [120, 148, 174, 200, 226], decor = "" } = {}) {
  const [cx, cy] = centre;
  const trou = (r, i) => {
    const g = graine * 10 + i;
    if (motif === "rouages") return traceRouage(cx, cy, r + 8, { dents: 16 + i * 4, creux: 13, moyeu: 0, tour: i * 0.13 });
    if (motif === "eclats" || motif === "flammes" || motif === "feuilles") {
      const h = alea(g);
      const n = { eclats: 18, flammes: 13, feuilles: 18 }[motif] + i * 2;
      let d = "";
      for (let k = 0; k < n; k += 1) {
        const [a, b] = [(k / n) * Math.PI * 2, ((k + 1) / n) * Math.PI * 2];
        const m = (a + b) / 2 + (motif === "eclats" ? 0 : 0.35 / n * 6);
        const [r1, r2] = [r + 12 + h() * 5, r - 14 - h() * 12];
        const at = (rr, an) => `${Math.round(cx + Math.cos(an) * rr)} ${Math.round(cy + Math.sin(an) * rr)}`;
        d += k ? "" : `M${at(r1, a)}`;
        d += motif === "eclats" ? `L${at(r2, m)}L${at(r1, b)}` : `Q${at(r1 - 4, a + (m - a) * 0.7)} ${at(r2, m)}Q${at(r1 + 4, m + (b - m) * 0.25)} ${at(r1, b)}`;
      }
      return `${d}Z`;
    }
    return disque(cx, cy, r + 14);
  };
  // les nuages : des bosses rondes, de tailles inégales, qui mordent sur le trou
  const bosses = (r, i) => {
    if (motif !== "nuages") return "";
    const h = alea(graine * 10 + i);
    const n = 11 + i;
    return Array.from({ length: n }, (_, k) => {
      const a = ((k + (h() - 0.5) * 0.5) / n) * Math.PI * 2;
      const t = 20 + h() * 20 + i * 1.5;
      return disque(cx + Math.cos(a) * (r + 20), cy + Math.sin(a) * (r + 20), t);
    }).join("");
  };
  const plaqueFond = `<rect x="-10" y="-10" width="532" height="532" fill="${halo([[couleurs[0]], [mix(couleurs[0], couleurs[1], 0.8)]], 0.5, 0.44, 0.4)}"/>`;
  const disqueSoleil = soleil ? feuille(traceRouage(cx, cy - 6, rayons[0] - 8, { dents: 28, creux: 7, moyeu: 0 }), soleil, 1) : "";
  const feuilles = couleurs.slice(1).map((c, i) => collage(`<path fill-rule="evenodd" d="M-20 -20H532V532H-20Z${trou(rayons[i], i)}" fill="${c}"/>${motif === "nuages" ? `<path d="${bosses(rayons[i], i)}" fill="${c}"/>` : ""}`, i > 1 ? 3 : 2)).join("");
  return plaqueFond + disqueSoleil + feuilles + decor;
}

/** L'aura des héros d'élite : un grand rouage de laiton et ses rayons, derrière la tête. */
export function gloire({ cx = 256, cy = 206, r = 152, couleur = P.laiton, rayons = 24 } = {}) {
  const pointes = Array.from({ length: rayons }, (_, i) => {
    const a = (i / rayons) * Math.PI * 2 + 0.13;
    return lame(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, cx + Math.cos(a) * r * (i % 2 ? 1.22 : 1.42), cy + Math.sin(a) * r * (i % 2 ? 1.22 : 1.42), i % 2 ? 12 : 20, 0);
  });
  return (
    collage(pointes.map((d) => feuille(d, "#ffe39a", 0)).join(""), 2) +
    feuille(traceRouage(cx, cy, r, { dents: 32, creux: 9, moyeu: r * 0.72 }), couleur, 2) +
    feuille(disque(cx, cy, r * 0.86) + disque(cx, cy, r * 0.78), clair(couleur, 0.45), 1) +
    feuille(disque(cx, cy, r * 0.74), degrade(["#fff3bf", "#ffcc6b"], 60), 0)
  );
}

// ---------------------------------------------------------------------------------------------------
// Compagnons, vétérans, bataillons : morceaux communs
// ---------------------------------------------------------------------------------------------------

/** Un avant-bras levé qui tient un manche : la manche vient du bas, un bracelet, le poing en (x, y). cote : 1 le coude part à droite, -1 à gauche. */
export const brasLeve = (x, y, { angle = 14, manche = P.lin, bracelet = P.cuir, main = P.peauClaire, taille = 1.08, cote = 1 } = {}) =>
  poser(
    tissu("M22 10C44 30 74 56 96 120H4C8 90 8 60 0 34Z", manche, [[40, 48, 58, 110, 14, 4]], { h: 2 }) +
      volume("M-2 22L34 4L50 28L10 50Z", bracelet, { h: 1, dx: -3, dy: -4 }) + couture("M4 27L36 11M12 43L44 27", clair(bracelet, 0.4), 1.6) + poing({ angle, peau: main }),
    x, y, 0, [cote * taille, taille],
  );
/** Une plume, le pied en (x, y), haute d'environ 92 × taille. cassee : la pointe pend. */
export const plume = (x, y, angle, couleur, taille = 1, { cassee = false, bout = "" } = {}) => {
  const barbes = "M0 0C-16 -24 -15 -62 2 -92C17 -62 15 -24 4 0Z";
  const haute = volume(barbes, couleur, { h: 2, dx: -3, dy: -2, t: 0.22, dessus: bout ? feuille("M-20 -100H20V-62L6 -54L0 -62L-8 -54L-20 -64Z", bout, 0) : "" }) + feuille(plaque(0.5, -84, 2.5, 96, 1), clair(couleur, 0.6), 0) + feuille("M-13 -44L-3 -38L-13 -34ZM14 -56L5 -50L14 -46Z", sombre(couleur, 0.5), 0);
  const pied = dans("M-30 -48L0 -56L30 -44V20H-30Z", volume(barbes, couleur, { h: 0, dx: -3, dy: -2, t: 0.22 }) + feuille(plaque(0.5, -84, 2.5, 96, 1), clair(couleur, 0.6), 0));
  const pointeP = poser(dans("M-30 -110H30V-46L0 -58L-30 -50Z", volume(barbes, couleur, { h: 0, dx: -3, dy: -2, t: 0.22 }) + feuille(plaque(0.5, -84, 2.5, 60, 1), clair(couleur, 0.6), 0)), -41, -84, 122);
  return poser(cassee ? collage(pied, 2) + collage(pointeP, 2) : haute, x, y, angle, taille);
};
/** Une chaînette : des maillons le long de points (une seule feuille). */
export function chainette(points, r = 3.2, couleur = P.laiton, pas = 9) {
  let d = "";
  for (let i = 0; i < points.length - 1; i += 1) {
    const [[x0, y0], [x1, y1]] = [points[i], points[i + 1]];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / pas));
    for (let k = 0; k < n; k += 1) d += disque(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, r);
  }
  return feuille(d, clair(couleur, 0.15), 1);
}
/** Une vraie natte le long de points : deux mèches qui se croisent en chevrons (plus fine que tresse()). */
export function natte(points, large, couleur) {
  const maille = (l, h) => courbe([[0, -h * 0.56], [l * 0.36, -h * 0.26], [l * 0.36, h * 0.2], [0, h * 0.56], [-l * 0.36, h * 0.2], [-l * 0.36, -h * 0.26]]);
  let s = "";
  for (let i = 0; i < points.length; i += 1) {
    const [x, y] = points[i];
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
    const pas = Math.hypot(b[0] - a[0], b[1] - a[1]) / (i && i < points.length - 1 ? 2 : 1);
    const vers = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;
    const l = large * (1 - (i / points.length) * 0.28);
    const [ca, sa] = [Math.cos((vers * Math.PI) / 180), Math.sin((vers * Math.PI) / 180)];
    const bout = (c, t) => { const [u, w] = [c * l * 0.2, t]; return poser(volume(maille(l * 0.92, pas * 1.32), c < 0 ? couleur : clair(couleur, 0.12), { h: 1, dx: -2, dy: -2, t: 0.2 }), x + u * ca - w * sa, y + u * sa + w * ca, Math.round(vers + c * 34)); };
    s += bout(-1, 0) + bout(1, pas * 0.5);
  }
  return s;
}
/** Une volute de vapeur : une spirale qui s'enroule en (x, y), rayon r, puis une traîne vers les points `suite`. sens : 1 ou -1 ; depart : angle du bout de la spirale, en degrés. */
export function volute(x, y, r, { sens = 1, depart = 90, tours = 1.35, e = r * 0.42, suite = [], couleur = "#ffffff", h = 1, opacite = 0.92 } = {}) {
  const n = 13;
  const pts = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); const a = ((depart - sens * (1 - t) * tours * 360) * Math.PI) / 180; const rr = r * (0.16 + 0.84 * t); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; });
  const tous = [...pts, ...suite];
  return feuille(ruban(tous, tous.map((_, i) => (i < n ? e * (0.3 + 0.7 * Math.sin((i / (n - 1)) * Math.PI * 0.62)) : e * 0.9 * (1 - (i - n + 1) / (suite.length + 0.4)) + 1))), couleur, h, `opacity="${opacite}"`);
}
