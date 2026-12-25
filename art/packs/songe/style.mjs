// SONGE ÉTOILÉ — la boîte à outils du paquet.
//
// L'idée : une peinture lumineuse SANS AUCUN CONTOUR. Une forme n'est jamais cernée ; elle est modelée par
// trois lumières, toujours les mêmes :
//   · un contre-jour doré qui vient d'en haut à DROITE et dessine la silhouette (« contre ») ;
//   · une lumière douce de face, un peu à droite ;
//   · une ombre colorée (violette, jamais noire) en bas à GAUCHE, réveillée par un reflet turquoise.
//
// Comment on s'en sert :
//   1. Toutes les fonctions rendent du texte SVG, qu'on additionne. Les dégradés, flous et découpes se
//      déclarent tout seuls : `calque("tete", a, b, c)` retrouve dans le texte ceux qui servent et les range
//      dans `defs`. On n'écrit donc jamais de <defs> ni d'identifiant à la main.
//   2. `volume(chemin, MAT.lin, …)` est l'outil à tout faire : un chemin + une matière = une forme modelée.
//   3. `trace([[x,y], …])` fait un chemin souple qui passe par des points (un 3e nombre à 1 = angle vif).
//   4. `ruban(points, largeurs)` fait un trait de pinceau effilé (sangle, pli, sourcil, mèche, fumée).
//   5. Les personnages : `visage(…)`, `chevelure(…)`, `barbe(…)`, `cou(…)`, `poing(…)`. Le repère du visage est
//      entre les deux yeux ; un visage d'adulte va de y = -105 (crâne) à y = +101 (menton).
//   6. Un HÉROS : `portrait({ ciel, tete, cheveux, corps, tenue, … }, { wounded, elite })` assemble les calques, la
//      dissolution du bas et les états. Modèle à copier : heroes/chamane.mjs (une seule apparence).
//   7. Un ADVERSAIRE : tableau de `calque(…)` à la main. Modèle : foes/troll.mjs. Ordre qui marche : aura, bras du fond,
//      jambes, torse, tenue, bras proche et arme, tête, accessoire, éclat. Yeux : `grosOeil(…)`.
//      Communs aux adversaires (fourrure, crocs, pattes, bottes, tête tournée à gauche) : foes/atelier.mjs.
//      L'équipement est en section 13 : `lame`, `arc`, `fleche`, `etendard`, `capuche`, `accroc` (trou d'usure).
//      Un visage doit VIVRE : paires [proche, lointain] pour les yeux et les sourcils, coins de bouche, `touches: 1`.
//      Un BATAILLON : `medaillon({…})` de troops/medaillon.mjs (anneau de laiton, têtes serrées, bannière).
//   8. Un DÉCOR : `ciel(CIELS.aube, { w:960, h:540, hx, hy, hr })`, collines, objets, brume. Modèle : scenes/ruines.mjs
//      (`colonne`, `pierre`, `arbre`, `dragon`, `nuage`, `flamme`…).
//
// La signature du paquet, à remettre partout : un grand rouage de lumière ou une orbite dorée derrière le sujet, une petite
// constellation, de la poussière d'étoiles, un ou deux objets d'horlogerie en laiton, et des bords qui se dissolvent.
//
// Tenir sous 60 Ko : `motif(svg)` pour tout ce qui se répète ; peu de mèches mais larges (`n` et `fils` de chevelure) ; pas
// de `volume` pour un détail de moins de 6 unités (`forme` suffit). Un portrait blessé + élite pèse 1 à 2 Ko de plus.
// Couleurs : toujours six chiffres (« #FFFFFF », jamais « #FFF ») ; l'opacité se donne à part.
// Tout est déterministe : le hasard passe par `alea(graine)`.

// ---------------------------------------------------------------------------------------------------
// 1. Couleurs
// ---------------------------------------------------------------------------------------------------

/** Les couleurs du songe. */
export const PAL = {
  nuit: "#3A45B4",
  indigo: "#5463D6",
  pervenche: "#8C9BF6",
  turquoise: "#6FE3DF",
  lagon: "#3FB6D6",
  rose: "#FFB4CB",
  aube: "#FFD8C4",
  or: "#FFD680",
  miel: "#F2B457",
  creme: "#FFF6E0",
  ombre: "#3B2A72",
  prune: "#5B3A86",
};

/**
 * Une matière = cinq teintes : [ombre profonde, ombre, base, clair, contre-jour].
 * Les ombres tirent vers le violet ; le contre-jour vers l'or (ou la couleur de la lumière).
 */
export const MAT = {
  peauClaire: ["#9A5B86", "#D98F96", "#F7CDB2", "#FFE8D0", "#FFF3D8"],
  peauHalee: ["#94507A", "#D08070", "#F2B488", "#FFDBAA", "#FFF0C8"],
  peauMate: ["#6B3A70", "#A9686A", "#D59B78", "#F3C69C", "#FFE7BC"],
  peauBrune: ["#4C2A66", "#7E4A5C", "#AC7058", "#D79B73", "#FFD9A6"],
  peauNoire: ["#35205A", "#5B3553", "#83524B", "#B27A61", "#FFCE9C"],
  bleuPluie: ["#2E3488", "#4A62B4", "#7597D8", "#AFCDF5", "#FFEBC2"],
  nuitBleue: ["#262A78", "#3A469F", "#5568C6", "#8EA2F0", "#FFE3BE"],
  lin: ["#7A6BB0", "#B3A3CF", "#EADFE6", "#FFF7EC", "#FFFFFF"],
  cuir: ["#4B2A5E", "#83485A", "#B9745A", "#E3A67A", "#FFE0A8"],
  cuirClair: ["#6A3D66", "#A4665E", "#D79A6C", "#F6C993", "#FFEBBE"],
  bois: ["#4F2F60", "#875457", "#BC8563", "#E6BC8B", "#FFEBC0"],
  laiton: ["#7A4468", "#B9743F", "#EDB04F", "#FFE08E", "#FFFBE0"],
  cuivre: ["#6D3566", "#AF5A50", "#E5895F", "#FFC096", "#FFF0D0"],
  acier: ["#3F4490", "#6877B8", "#A3B4DC", "#DCE8FA", "#FFFFFF"],
  cheveuxBruns: ["#2F1C4C", "#54304F", "#7F4B4E", "#B57A5C", "#FFD79A"],
  cheveuxRoux: ["#6B2455", "#AE3F45", "#E2693F", "#FFA45C", "#FFE6A0"],
  cheveuxNoirs: ["#1F1B4E", "#323070", "#4A4C96", "#8088D0", "#FFDDBE"],
  cheveuxChatains: ["#4B2A58", "#80485A", "#B3735A", "#E0A877", "#FFE6B0"],
  cheveuxGris: ["#5A5596", "#8D8BC0", "#BFC0E0", "#E8E8F8", "#FFFFFF"],
  rouge: ["#5A1F66", "#A82F5E", "#E2586A", "#FF9A92", "#FFE4BC"],
  vert: ["#28406E", "#3F7672", "#71B374", "#B6E08F", "#FFF6BC"],
  violet: ["#33257E", "#5B45B4", "#8E78E6", "#C5B4FF", "#FFE6CC"],
  pierre: ["#55539E", "#8488C4", "#B7BCE0", "#E6E4F2", "#FFF4D8"],
  mousse: ["#33527E", "#4F8A82", "#83BE8C", "#C3E6A4", "#FFF7C8"],
  nuage: ["#5C63BE", "#8D97E2", "#C0C8F6", "#F0EEFF", "#FFFFFF"],
};

const hexa = (c) => (c.length === 4 ? [1, 2, 3].map((i) => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
/** Mélange de deux couleurs « #RRGGBB » (« #RGB » accepté ici ; ailleurs, écrire les six chiffres) : t = 0 donne a, t = 1 donne b. */
export const melange = (a, b, t) =>
  `#${hexa(a).map((v, i) => Math.round(v + (hexa(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
/** Une matière teintée vers une couleur (nuance de saison, d'équipement…). */
export const teinter = (mat, couleur, t = 0.3) => mat.map((c, i) => melange(c, couleur, i === 4 ? t * 0.3 : t));

// ---------------------------------------------------------------------------------------------------
// 2. Mécanique : nombres, hasard, déclarations, calques
// ---------------------------------------------------------------------------------------------------

export const f = (x) => String(Math.round(x * 10) / 10);
export const RAD = Math.PI / 180;

/** Un hasard qui rend toujours la même suite pour une même graine. */
export function alea(graine = 1) {
  let a = (graine * 2654435761) >>> 0;
  const suivant = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** entre(a, b) : un nombre au hasard dans l'intervalle. */
  suivant.entre = (min, max) => min + (max - min) * suivant();
  return suivant;
}

const registre = new Map();
const connus = new Map();
/** Déclare un dégradé, un filtre… (le texte porte « § » à la place de l'identifiant) et rend cet identifiant. */
export function declarer(texte, prefixe = "s") {
  if (connus.has(texte)) return connus.get(texte);
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i += 1) h = Math.imul(h ^ texte.charCodeAt(i), 0x01000193) >>> 0;
  let id = prefixe;
  // Trois lettres suffisent presque toujours ; on en ajoute si le nom est déjà pris.
  for (let i = 0; i < 3 || registre.has(id); i += 1) {
    id += "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"[h % 62];
    h = Math.floor(h / 62) + i * 7919;
  }
  connus.set(texte, id);
  registre.set(id, texte.replaceAll("§", id));
  return id;
}

/**
 * Allège un chemin sans changer le dessin : coordonnées relatives, courbes « s » quand la poignée est le reflet de
 * la précédente (toujours vrai avec `trace`), et des entiers pour ce qui sera flouté (`gros`).
 */
const compacts = new Map();
function compacter(d, gros) {
  const cle = (gros ? "g" : "f") + d;
  if (compacts.has(cle)) return compacts.get(cle);
  const q = gros ? 1 : 10;
  const rond = (v) => Math.round(v * q) / q;
  const ecrire = (v) => String(Math.round(v * q) / q).replace(/^(-?)0\./, "$1.");
  const joindre = (liste) => liste.map(ecrire).reduce((s, v) => s + (s && !v.startsWith("-") ? " " : "") + v, "");
  const tolerance = gros ? 1.1 : 0.21;
  let [x, y, x0, y0] = [0, 0, 0, 0];
  let reflet = null;
  let sortie = "";
  let avant = "";
  const pousser = (lettre, nombres) => {
    const texte = joindre(nombres);
    sortie += lettre === avant && lettre !== "M" ? (texte.startsWith("-") ? "" : " ") + texte : lettre + texte;
    avant = lettre;
  };
  for (const [, cmd, reste] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const v = (reste.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number).map((n, i) => (cmd === "A" && i % 7 > 1 && i % 7 < 5 ? n : rond(n)));
    if (cmd === "Z") {
      sortie += "z";
      avant = "z";
      [x, y] = [x0, y0];
    } else if (cmd === "H") {
      pousser("h", [v[0] - x]);
      x = v[0];
    } else if (cmd === "V") {
      pousser("v", [v[0] - y]);
      y = v[0];
    } else if (cmd === "h") {
      sortie += `h${reste}`;
      avant = "h";
      x += v[0];
    } else if (cmd === "A") {
      pousser("a", [...v.slice(0, 5), v[5] - x, v[6] - y]);
      [x, y] = [v[5], v[6]];
    } else if ("MLCQ".includes(cmd)) {
      const pas = v.map((n, i) => n - (i % 2 ? y : x));
      if (cmd === "C" && reflet && Math.abs(pas[0] - reflet[0]) <= tolerance && Math.abs(pas[1] - reflet[1]) <= tolerance) pousser("s", pas.slice(2));
      else pousser(cmd === "M" ? "M" : cmd.toLowerCase(), cmd === "M" ? v : pas);
      reflet = cmd === "C" ? [pas[4] - pas[2], pas[5] - pas[3]] : null;
      [x, y] = v.slice(-2);
      if (cmd === "M") [x0, y0] = [x, y];
    } else return d;
    if (cmd !== "C") reflet = null;
  }
  compacts.set(cle, sortie);
  return sortie;
}
/** Opacité 0..1 → deux chiffres hexadécimaux, à coller après #RRGGBB. */
const alpha = (o) => Math.round(Math.min(1, Number(o)) * 255).toString(16).padStart(2, "0");
const alleger = (texte) =>
  texte
    // l'opacité d'un aplat se range dans la couleur : #RRGGBBAA
    .replace(/<(?:path|use|ellipse|circle) [^>]*>/g, (balise) =>
      balise.includes('stroke="')
        ? balise.replace(/stroke="(#[0-9a-fA-F]{6})"([^>]*?) opacity="([\d.]+)"/, (_, c, r, o) => (balise.includes('fill="none"') ? `stroke="${c}${alpha(o)}"${r}` : _))
        : balise.replace(/fill="(#[0-9a-fA-F]{6})"([^>]*?) opacity="([\d.]+)"/, (_, c, r, o) => `fill="${c}${alpha(o)}"${r}`),
    )
    .replace(/<path [^>]*>/g, (balise) => {
      const s = Number(/blur\(([\d.]+)px/.exec(balise)?.[1] ?? 0);
      const gros = s >= 1.2 || balise.includes(" data-gros") || balise.includes('id="e') || balise.includes('fill="none" stroke="');
      return balise.replace(" data-gros", "").replace(/ d="([^"]*)"/, (_, d) => ` d="${compacter(d, gros)}"`);
    })
    .replace(/ (?=\/?>)/g, "")
    .replace(/#FFFFFF"/g, '#fff"')
    .replace(/="0\./g, '=".')
    .replace(/blur\(0\./g, "blur(.");

/** Un calque prêt à rendre : les déclarations utiles sont retrouvées toutes seules, les chemins allégés. */
export const calque = (id, ...morceaux) => composer(id, morceaux, { noms: new Set(), porteurs: new Map() });
/**
 * Plusieurs calques d'un même dessin : [["corps", a, b], ["tete", c], …]. Une déclaration n'est écrite que dans le premier
 * calque qui s'en sert : plus léger, mais les calques restent ensemble (adversaires et décors, qui n'ont pas d'apparences).
 */
export function ensemble(liste) {
  const deja = { noms: new Set(), porteurs: new Map() };
  return liste.filter(Boolean).map(([id, ...morceaux]) => composer(id, morceaux, deja));
}
function composer(id, morceaux, { noms, porteurs }) {
  const svg = alleger(morceaux.flat(9).filter(Boolean).join(""));
  const utiles = new Map();
  const visiter = (texte) => {
    for (const [, a, b] of texte.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) {
      const nom = a ?? b;
      if (utiles.has(nom) || noms.has(nom) || !registre.has(nom)) continue;
      utiles.set(nom, registre.get(nom));
      visiter(registre.get(nom));
    }
  };
  visiter(svg);
  // Dégradés de mêmes couleurs : le premier porte les arrêts, les suivants y renvoient.
  for (const [nom, texte] of utiles) {
    noms.add(nom);
    const [, type, attributs, stops] = /^<(linear|radial)Gradient ([^>]*)>(.*)<\/\1Gradient>$/.exec(texte) ?? [];
    if (!stops || stops.length < 50) continue;
    const cle = [type, attributs.includes("Units"), attributs.includes("Transform"), stops].join();
    if (!porteurs.has(cle)) porteurs.set(cle, nom);
    else utiles.set(nom, `<${type}Gradient ${attributs} href="#${porteurs.get(cle)}"/>`);
  }
  return { id, svg: `<g stroke-linecap="round" stroke-linejoin="round">${svg}</g>`, defs: alleger([...utiles.values()].join("")) };
}

// ---------------------------------------------------------------------------------------------------
// 3. Peintures (dégradés) et flous
// ---------------------------------------------------------------------------------------------------

const arrets = (liste) =>
  liste
    .map((s, i) => (Array.isArray(s) ? s : [i / Math.max(1, liste.length - 1), s]))
    .map(([o, c, a]) => `<stop${o ? ` offset="${Math.round(o * 100) / 100}"` : ""} stop-color="${a === undefined || a >= 1 ? c : c + alpha(a)}"/>`)
    .join("");

/** Dégradé droit de (x1,y1) à (x2,y2). Arrêts : ["#a","#b"] ou [[0,"#a",opacité], …]. */
export const lineaire = (x1, y1, x2, y2, liste) =>
  `url(#${declarer(`<linearGradient id="§" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${arrets(liste)}</linearGradient>`)})`;

/** Dégradé rond. `aplati` < 1 écrase en ellipse. */
export const radial = (cx, cy, r, liste, aplati = 1) =>
  `url(#${declarer(
    aplati === 1
      ? `<radialGradient id="§" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}">${arrets(liste)}</radialGradient>`
      : `<radialGradient id="§" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${f(cx)} ${f(cy)}) scale(${f(r)} ${f(r * aplati)})">${arrets(liste)}</radialGradient>`,
  )})`;

/** Dégradés exprimés dans la boîte de la forme (0..1) : partagés par toutes les formes de même couleur. */
export const ronde = (cx, cy, r, liste) => `url(#${declarer(`<radialGradient id="§" cx="${cx}" cy="${cy}" r="${r}">${arrets(liste)}</radialGradient>`)})`;
export const droite = (x1, y1, x2, y2, liste) => `url(#${declarer(`<linearGradient id="§" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${arrets(liste)}</linearGradient>`)})`;

/** Attribut de flou : `<path … ${flou(4)}/>`. */
export const flou = (force) => (force >= 0.2 ? `filter="blur(${f(force)}px)"` : "");

/** Attribut : bords rongés comme une vapeur (déplacement par du bruit), puis flou léger. */
export const vaporeux = (force = 14, grain = 0.03, s = 1, graine = 3) =>
  `filter="url(#${declarer(
    `<filter id="§" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1100" height="1600" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="3" seed="${graine}" result="b"/><feDisplacementMap in="SourceGraphic" in2="b" scale="${force}" xChannelSelector="R" yChannelSelector="G"/>${s ? `<feGaussianBlur stdDeviation="${s}"/>` : ""}</filter>`,
  )})"`;

/** Groupe terni (blessé) : saturation et lumière un peu baissées. */
export const ternir = (svg, saturation = 0.7, lumiere = 0.96) => `<g filter="saturate(${saturation}) brightness(${lumiere})">${svg}</g>`;

// ---------------------------------------------------------------------------------------------------
// 4. Chemins
// ---------------------------------------------------------------------------------------------------

/** Chemin souple passant par des points [x, y] ou [x, y, 1] (angle vif). `ferme` : boucle. `t` : tension. */
export function trace(points, ferme = true, t = 1) {
  const n = points.length;
  const p = (i) => (ferme ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    if (p1[2] && p2[2]) {
      d += `L${f(p2[0])} ${f(p2[1])}`;
      continue;
    }
    const k = t / 6;
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return ferme ? `${d}Z` : d;
}

/** Trait de pinceau effilé le long de points. `largeurs` : un nombre par point (interpolé si plus court). `vif` : angles vifs. */
export function ruban(points, largeurs, vif = 0) {
  const n = points.length;
  const l = (i) => {
    const u = (i / (n - 1)) * (largeurs.length - 1);
    const a = Math.floor(u);
    return largeurs[a] + ((largeurs[a + 1] ?? largeurs[a]) - largeurs[a]) * (u - a);
  };
  const gauche = [];
  const droite = [];
  for (let i = 0; i < n; i += 1) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
    const w = l(i) / 2;
    gauche.push([points[i][0] + nx * w, points[i][1] + ny * w, vif || i === 0 || i === n - 1 ? 1 : 0]);
    droite.unshift([points[i][0] - nx * w, points[i][1] - ny * w, vif || i === 0 || i === n - 1 ? 1 : 0]);
  }
  return trace([...gauche, ...droite]);
}

export const ellipse = (cx, cy, rx, ry = rx) =>
  `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)}Z`;

/** Rectangle à coins ronds, comme chemin. */
export const pave = (x, y, w, h, r = 0) =>
  `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;

/** Gélule de (x1,y1) à (x2,y2), large de w : doigts, ourlets roulés, fermoirs. */
export function gelule(x1, y1, x2, y2, w) {
  const t = Math.atan2(y2 - y1, x2 - x1);
  const [nx, ny] = [-Math.sin(t) * w * 0.5, Math.cos(t) * w * 0.5];
  const r = f(w / 2);
  return `M${f(x1 + nx)} ${f(y1 + ny)}A${r} ${r} 0 0 1 ${f(x1 - nx)} ${f(y1 - ny)}L${f(x2 - nx)} ${f(y2 - ny)}A${r} ${r} 0 0 1 ${f(x2 + nx)} ${f(y2 + ny)}Z`;
}

/** Aplat simple. o = opacité, s = flou. */
export const forme = (d, couleur, o = 1, s = 0) => `<path d="${d}" fill="${couleur}"${o < 1 ? ` opacity="${o}"` : ""} ${flou(s)}/>`;
/** Comme `forme`, pour les tas de mèches : le chemin est écrit en entiers, bien plus léger. */
export const amas = (d, couleur, o = 1, s = 0) => forme(d, couleur, o, s).replace("<path", "<path data-gros");
/** Trait simple (sans être un contour : fils, cordes, constellations). */
export const fil = (d, couleur, w = 2, o = 1, s = 0) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ""} ${flou(s)}/>`;
/** Groupe déplacé, tourné (degrés), agrandi. */
export const place = (x, y, svg, angle = 0, ech = 1) =>
  `<g transform="translate(${f(x)} ${f(y)})${angle ? ` rotate(${f(angle)})` : ""}${ech === 1 ? "" : ech === -1 ? " scale(-1 1)" : ` scale(${Array.isArray(ech) ? ech.join(" ") : ech})`}">${svg}</g>`;
/** Motif répété : dessine `svg` une fois, puis des copies posées avec `(x, y, angle, échelle)`. Presque gratuit. */
export function motif(svg) {
  const id = declarer(`<g id="§">${svg}</g>`);
  return (x, y, angle = 0, ech = 1) => `<use href="#${id}" transform="translate(${f(x)} ${f(y)})${angle ? `rotate(${Math.round(angle)})` : ""}${ech === 1 ? "" : `scale(${[ech].flat().map((e) => Math.round(e * 100) / 100).join(" ")})`}"/>`;
}
export const groupe = (svg, attributs = "") => `<g ${attributs}>${svg}</g>`;

/** Boîte approchée d'un chemin (points et poignées, commandes absolues). */
export function boite(d) {
  const xs = [];
  const ys = [];
  for (const [, cmd, reste] of d.matchAll(/([MLCQHVAZ])([^MLCQHVAZ]*)/g)) {
    const v = (reste.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (cmd === "H") xs.push(...v);
    else if (cmd === "V") ys.push(...v);
    else if (cmd === "A") for (let i = 0; i < v.length; i += 7) xs.push(v[i + 5] - 0, v[i + 5]) && ys.push(v[i + 6] - v[i + 1], v[i + 6] + v[i + 1]);
    else v.forEach((x, i) => (i % 2 ? ys : xs).push(x));
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Découpe : ne garde de `svg` que ce qui tombe dans le chemin. */
export const decoupe = (d, svg) => `<g clip-path="url(#${declarer(`<clipPath id="§"><path d="${d}"/></clipPath>`)})">${svg}</g>`;

/**
 * Efface en dégradé : plein en (x1,y1), disparu en (x2,y2). Avec `bruit`, le bord s'effiloche en poussière d'étoiles.
 * C'est ce qui dissout les capes et le bas des bustes.
 */
export function dissoudre(svg, x1, y1, x2, y2, { bruit = 0.24, grain = 0.03, graine = 5 } = {}) {
  const degrade = lineaire(x1, y1, x2, y2, [[0, "#fff"], [1, "#000"]]);
  const filtre = declarer(
    `<filter id="§" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1100" height="1100" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="4" seed="${graine}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -0.3" result="b"/><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0" result="g"/><feComposite in="g" in2="b" operator="arithmetic" k2="${1 + bruit}" k3="${-bruit}" k4="0"/><feComponentTransfer><feFuncA type="linear" slope="1.35" intercept="-0.04"/></feComponentTransfer><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>`,
  );
  const masque = declarer(
    `<mask id="§" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1100" height="1100"><rect x="-60" y="-60" width="1100" height="1100" fill="${degrade}" filter="url(#${filtre})"/></mask>`,
  );
  return `<g mask="url(#${masque})">${svg}</g>`;
}

// ---------------------------------------------------------------------------------------------------
// 5. Le modelé
// ---------------------------------------------------------------------------------------------------

/**
 * VOLUME : une forme modelée par la lumière. L'outil principal du paquet.
 *   d       chemin
 *   mat     matière (5 teintes, voir MAT)
 *   rond    épaisseur du modelé : plus c'est grand, plus la forme semble bombée (défaut : selon la taille)
 *   contre  largeur du contre-jour (0 pour l'éteindre) ; `lueur` : sa couleur
 *   angle   d'où vient la lumière, en degrés (défaut -50 : en haut à droite)
 *   dedans  SVG peint à l'intérieur, sous les lumières (plis, motifs, ombres portées)
 *   dessus  SVG peint à l'intérieur, par-dessus les lumières
 *   reflet  force du reflet turquoise du côté de l'ombre
 */
export function volume(d, mat, { rond, contre, lueur, angle = -50, dedans = "", dessus = "", reflet = 0.35, o = 1, fond } = {}) {
  const [x0, y0, x1, y1] = boite(d);
  const taille = Math.min(x1 - x0, y1 - y0);
  const r = rond ?? Math.max(1.5, taille * 0.16);
  const c = contre ?? Math.max(1, Math.min(5, taille * 0.05));
  const [ux, uy] = [Math.cos(angle * RAD), Math.sin(angle * RAD)];
  const chemin = declarer(`<path id="§" d="${d}"/>`, taille > 46 ? "e" : "s");
  const clip = declarer(`<clipPath id="§"><use href="#${chemin}"/></clipPath>`);
  const marge = 60 + r * 4;
  const dehors = `M${f(x0 - marge)} ${f(y0 - marge)}H${f(x1 + marge)}V${f(y1 + marge)}H${f(x0 - marge)}Z${d}`;
  const envers = declarer(`<path id="§" fill-rule="evenodd" d="${dehors}"/>`, "e");
  const bord = (dx, dy, couleur, s, op) => `<use href="#${envers}" x="${f(dx)}" y="${f(dy)}" fill="${couleur}" opacity="${op}" ${flou(s)}/>`;
  // Le dégradé de base est exprimé dans la boîte de la forme : une seule déclaration par matière.
  const [bx, by] = [0.5 + ux * 0.55, 0.5 + uy * 0.6].map((v) => Math.round(v * 100) / 100);
  const base = fond ?? `url(#${declarer(`<linearGradient id="§" x1="${bx}" y1="${by}" x2="${f(1 - bx)}" y2="${f(1 - by)}">${arrets([mat[3], [0.45, mat[2]], [0.95, mat[1]]])}</linearGradient>`)})`;
  return `<g clip-path="url(#${clip})"${o < 1 ? ` opacity="${o}"` : ""}><use href="#${chemin}" fill="${base}"/>${dedans}${bord(ux * r * 0.9, uy * r * 0.9, mat[0], r * 0.9, 0.62)}${
    reflet && r > 7 ? bord(ux * r * 0.18, -uy * r * 0.3, PAL.turquoise, r * 0.28, reflet) : ""
  }${r > 7 ? bord(-ux * r * 0.55, -uy * r * 0.55, mat[3], r * 0.6, 0.55) : ""}${c ? bord(-ux * c * 0.8, -uy * c * 0.8, lueur ?? mat[4], c * 0.42, 0.95) : ""}${dessus}</g>`;
}

/**
 * RELIEF : le même modelé que `volume`, mêmes réglages, deux fois plus léger (le chemin n'est écrit qu'une fois : l'ombre et
 * les lumières sont des traits flous décalés). Pour les groupes et les décors, où chaque Ko compte.
 */
export function relief(d, mat, { rond, contre, lueur, angle = -50, dedans = "", dessus = "", reflet = 0.35, o = 1, fond } = {}) {
  const [x0, y0, x1, y1] = boite(d);
  const taille = Math.min(x1 - x0, y1 - y0);
  const r = rond ?? Math.max(1.5, taille * 0.16);
  const c = contre ?? Math.max(1, Math.min(5, taille * 0.05));
  const [ux, uy] = [Math.cos(angle * RAD), Math.sin(angle * RAD)];
  const chemin = declarer(`<path id="§" d="${d}"/>`, taille > 46 ? "e" : "s");
  const clip = declarer(`<clipPath id="§"><use href="#${chemin}"/></clipPath>`);
  const n = (v) => f(Math.abs(v) > 6 ? Math.round(v) : v);
  const bord = (k, w, couleur, s, op) => `<use href="#${chemin}" x="${n(ux * k)}" y="${n(uy * k)}" stroke="${couleur}" stroke-width="${n(w)}" opacity="${op}" ${flou(s > 6 ? Math.round(s) : s)}/>`;
  const [bx, by] = [0.5 + ux * 0.55, 0.5 + uy * 0.6].map((v) => Math.round(v * 100) / 100);
  const vers = [bx, by, f(1 - bx), f(1 - by)];
  const base = fond ?? `url(#${declarer(`<linearGradient id="§" x1="${vers[0]}" y1="${vers[1]}" x2="${vers[2]}" y2="${vers[3]}">${arrets([mat[3], [0.45, mat[2]], [0.95, mat[1]]])}</linearGradient>`)})`;
  // Le contre-jour s'éteint en s'éloignant de la lumière : jamais de liseré du côté de l'ombre.
  const teinte = lueur ?? (mat[4] === "#FFFFFF" ? "#FFFFFF" : "#FFF0C8");
  const contreJour = droite(...vers, [[0.1, teinte, 1], [0.5, teinte, 0.75], [0.78, teinte, 0]]);
  return `<g clip-path="url(#${clip})"${o < 1 ? ` opacity="${o}"` : ""}><use href="#${chemin}" fill="${base}"/>${dedans}<g fill="none">${bord(r * 0.6, r * 1.15, mat[0], r * 0.7, 0.75)}${reflet && r > 9 ? bord(r * 0.12, r * 0.3, PAL.turquoise, r * 0.22, reflet) : ""}${r > 7 ? bord(-r * 0.4, r * 0.8, contreJour, r * 0.45, 0.32) : ""}${c ? bord(-c * 0.55, c * 1.3, contreJour, c * 0.32, 1) : ""}</g>${dessus}</g>`;
}

/** TOUCHE : une petite forme peinte d'un seul coup de pinceau (griffes, doigts, boutons, brins) : un chemin, un dégradé. */
export const touche = (d, mat, o = 1) =>
  `<path d="${d}" fill="${droite(0.82, 0.08, 0.2, 0.95, [mat[4], [0.22, mat[3]], [0.6, mat[2]], [1, mat[1]]])}"${o < 1 ? ` opacity="${o}"` : ""} />`;

/** Pli de tissu : un creux sombre doublé d'une arête claire. À mettre dans `dedans` d'un volume. */
export function pli(points, w, mat, force = 1) {
  const s = w * 0.28;
  const cote = points.map(([x, y]) => [x + w * 0.55, y - w * 0.12]);
  return forme(ruban(points, [w * 0.3, w, w * 0.8, w * 0.2]), mat[0], 0.6 * force, s) + forme(ruban(cote, [0, w * 0.5, w * 0.4, 0]), mat[3], 0.7 * force, s * 0.7);
}

/** Lueur ronde (halo, reflet, braise). */
export const lueur = (x, y, r, couleur, o = 1, aplati = 1) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * aplati)}" fill="${ronde(0.5, 0.5, 0.5, [[0, couleur, 1], [0.35, couleur, 0.45], [1, couleur, 0]])}"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`;

// ---------------------------------------------------------------------------------------------------
// 6. Ciel, étoiles, aurore, nuages, constellations
// ---------------------------------------------------------------------------------------------------

/** Une étoile à quatre branches fines. */
export const etoile = (x, y, r, couleur = PAL.creme, o = 1) =>
  motif(`<path d="M0 -10Q1.2 -1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2 -10 0Q-1.2 -1.2 0 -10Z" fill="${couleur}"/>`)(x, y, 0, r / 10).replace("/>", o < 1 ? ` opacity="${f(o)}"/>` : "/>");

/** Poussière d'étoiles : n points au hasard là où `ou(hasard)` rend [x, y, taille?]. */
export function poussiere(n, graine, ou, couleur = PAL.creme, o = 0.9) {
  const h = alea(graine);
  const tas = ["", "", "", "", ""];
  for (let i = 0; i < n; i += 1) {
    const [x, y, t = 1] = ou(h, i / n);
    tas[Math.min(4, Math.floor(h() ** 2.6 * 5 * t))] += `M${f(x)} ${f(y)}h0`;
  }
  return tas.map((d, i) => (d ? `<path data-gros d="${d}" stroke="${couleur}" stroke-width="${[1.4, 2.1, 3, 4, 5.4][i]}" opacity="${f(o * [0.75, 0.9, 1, 1, 0.9][i])}"/>` : "")).join("");
}

/** Aurore : un rideau de lumière le long de points, haut de `h`. */
export function aurore(points, h, couleurs = [PAL.turquoise, PAL.rose], o = 0.6, s = 7) {
  const haut = points.map(([x, y], i) => [x + 14, y - h * (0.75 + 0.35 * Math.sin(i * 2.1 + points[0][0]))]);
  const ys = points.map((p) => p[1]);
  const d = trace([...points.map((p, i) => (i === 0 || i === points.length - 1 ? [...p, 1] : p)), ...haut.reverse()]);
  return forme(d, lineaire(0, Math.max(...ys), 20, Math.min(...ys) - h, [[0, couleurs[0], 0], [0.12, PAL.creme, 0.75], [0.3, couleurs[0], 0.8], [0.65, couleurs[1], 0.4], [1, couleurs[1], 0]]), o, s);
}

/** Nuage de brume : une traînée de boules douces, plus claires à droite. */
export function nuage(x, y, l, h, { mat = MAT.nuage, graine = 1, o = 1, s = 3 } = {}) {
  const a = alea(graine);
  let d = "";
  const n = Math.max(4, Math.round(l / 48));
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.5) / n;
    const r = h * (0.34 + 0.5 * Math.sin(Math.PI * t)) * a.entre(0.75, 1.15);
    d += ellipse(x + (t - 0.5) * l, y - r * 0.35 + a.entre(-0.1, 0.1) * h, r * 1.25, r);
  }
  d += ellipse(x, y + h * 0.12, l * 0.55, h * 0.3);
  return `<g opacity="${o}" ${flou(s)}><path${s > 1.4 ? " data-gros" : ""} d="${d}" fill="${lineaire(x + l * 0.2, y - h, x - l * 0.1, y + h * 0.5, [mat[4], [0.35, mat[3]], [0.75, mat[2]], [1, mat[1]]])}"/></g>`;
}

/** NUÉE : un nuage modelé, fait de boules [x, y, r] qui se fondent. Pour les nuages d'orage, la fumée, l'écume. */
export function nuee(boules, mat = MAT.nuage, { s = 1.2, o = 1 } = {}) {
  const ys = boules.map(([, y, r]) => [y - r, y + r]).flat();
  const [haut, bas] = [Math.min(...ys), Math.max(...ys)];
  const fond = boules.map(([x, y, r]) => ellipse(x, y, r, r * 0.88)).join("");
  // Chaque boule n'éclaire que son sommet : le bas se perd dans la masse.
  const haute = droite(0.7, 0.02, 0.42, 0.85, [[0, mat[4], 1], [0.22, mat[3], 0.9], [0.6, mat[2], 0.4], [1, mat[2], 0]]);
  const clartes = boules.map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.88)}" fill="${haute}"/>`).join("");
  return `<g opacity="${o}" ${vaporeux(16, 0.035, s, 7)}><path d="${fond}" fill="${lineaire(0, haut, 0, bas, [mat[2], [0.6, mat[1]], [1, mat[0]]])}"/>${clartes}</g>`;
}

/** Constellation : points [x, y, taille?] reliés par des liens [i, j]. */
export function constellation(points, liens, couleur = PAL.or, o = 0.8) {
  const traits = liens.map(([i, j]) => {
    const [a, b] = [points[i], points[j]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dy] = [((b[0] - a[0]) / long) * 7, ((b[1] - a[1]) / long) * 7];
    return `M${f(a[0] + dx)} ${f(a[1] + dy)}L${f(b[0] - dx)} ${f(b[1] - dy)}`;
  });
  return groupe(
    fil(traits.join(""), couleur, 1.3, 0.75) + points.map(([x, y, t = 1]) => lueur(x, y, 9 * t, couleur, 0.7) + etoile(x, y, 6.5 * t, PAL.creme)).join(""),
    `opacity="${o}"`,
  );
}

/**
 * Le fond d'un portrait : ciel lumineux, halo derrière la tête, aurore, étoiles, nuages d'aube.
 * `ton` : l'une des ambiances de CIELS (ou un objet du même format).
 */
export const CIELS = {
  pluie: { haut: "#3A47BE", milieu: "#4A8AE2", bas: "#74E0E4", sol: "#FFD0D6", halo: "#FFF0C6", halo2: "#FFCFC2", halo3: "#A9C8FF", aurore: ["#7FF5E2", "#B9A0FF"] },
  forge: { haut: "#5B46B8", milieu: "#C06CBE", bas: "#FF9A88", sol: "#FFDC8C", halo: "#FFF3BC", halo2: "#FFD07A", halo3: "#FF9E8E", aurore: ["#FFD87A", "#FF9FC0"] },
  orage: { haut: "#2B2A9E", milieu: "#5A4CDC", bas: "#9A78F6", sol: "#8FE9FF", halo: "#E2FBFF", halo2: "#9FE0FF", halo3: "#B08CFF", aurore: ["#8FF4FF", "#D79CFF"] },
  aube: { haut: "#4C86DE", milieu: "#86C2F2", bas: "#FFE2C2", sol: "#FFC4B4", halo: "#FFF6CE", halo2: "#FFE2A0", halo3: "#FFC9B8", aurore: ["#FFEBA8", "#8FD8FF"] },
  soleil: { haut: "#4848C6", milieu: "#8A74E6", bas: "#FFA6B8", sol: "#FFE28A", halo: "#FFF6BE", halo2: "#FFDE74", halo3: "#FFA9A0", aurore: ["#FFE66E", "#7FEDE4"] },
  nuit: { haut: "#2A2F94", milieu: "#5050C8", bas: "#8E7CEC", sol: "#FFB9D0", halo: "#FBE9FF", halo2: "#D9B8FF", halo3: "#8FA6FF", aurore: ["#8FE6F0", "#C99BFF"] },
  // une ambiance par personnage : c'est elle qu'on reconnaît d'abord dans un rond de 40 pixels
  guerre: { haut: "#8C2C80", milieu: "#E54E74", bas: "#FF9688", sol: "#FFD9B8", halo: "#FFF3E2", halo2: "#FFCDB8", halo3: "#FF8A98", aurore: ["#FFD0A8", "#FF8FC0"] },
  acier: { haut: "#62749C", milieu: "#9DB0CE", bas: "#DDE5F0", sol: "#F8E2CC", halo: "#FFFFFF", halo2: "#F2F4FA", halo3: "#BFCEE6", aurore: ["#FFFFFF", "#B8C8F0"] },
  feuillage: { haut: "#1E7668", milieu: "#54AC64", bas: "#BCE27E", sol: "#FFF0B4", halo: "#FCFFDC", halo2: "#E0F6A0", halo3: "#86D48A", aurore: ["#F4FF9E", "#6FE3B4"] },
  lune: { haut: "#1B1C70", milieu: "#3A35A8", bas: "#7459DC", sol: "#C49AFF", halo: "#CFC2FF", halo2: "#8F7CF0", halo3: "#5A4CC8", aurore: ["#9FA8FF", "#D08CFF"] },
  fauve: { haut: "#2C9DB4", milieu: "#86D2C4", bas: "#FFE49C", sol: "#FFBE78", halo: "#FFFBE0", halo2: "#FFEFB0", halo3: "#A6E4CC", aurore: ["#FFF0A0", "#FFC08A"] },
  etincelle: { haut: "#7638B4", milieu: "#DB62C4", bas: "#FFA2C6", sol: "#FFE2AE", halo: "#FFF7EE", halo2: "#FFD6E6", halo3: "#F48CD2", aurore: ["#FFD0F0", "#FFE48C"] },
  etendard: { haut: "#C46E2C", milieu: "#F0AC46", bas: "#FFE092", sol: "#FFF4D4", halo: "#FFFCEC", halo2: "#FFEDB4", halo3: "#FFC868", aurore: ["#FFF2A0", "#FFB07A"] },
  ardoise: { haut: "#2A3E74", milieu: "#51739E", bas: "#8FABC2", sol: "#FFD2AC", halo: "#B4CADC", halo2: "#8CA9C6", halo3: "#5A7BA4", aurore: ["#CFE6F0", "#FFC8A8"] },
  faucon: { haut: "#167F92", milieu: "#4FBFB8", bas: "#B4ECD4", sol: "#FFF2CE", halo: "#93DDD2", halo2: "#62C4BE", halo3: "#38A0A6", aurore: ["#D6FFE8", "#7FC8F0"] },
  maquis: { haut: "#5F6A32", milieu: "#A89C46", bas: "#E6D486", sol: "#FFEDC0", halo: "#FFFCE2", halo2: "#F4E6A4", halo3: "#C4B860", aurore: ["#FFF3A8", "#C8D47A"] },
  horloge: { haut: "#6650C4", milieu: "#AC8CEC", bas: "#E6C6FF", sol: "#FFDDE6", halo: "#FFFAF0", halo2: "#F4DCFF", halo3: "#C8A4FA", aurore: ["#FFE8C0", "#D8A8FF"] },
  brumes: { haut: "#3A8CB6", milieu: "#86CDE2", bas: "#D8F4F6", sol: "#FFFFFF", halo: "#FFFFFF", halo2: "#E4FAFC", halo3: "#A6DEEE", aurore: ["#FFFFFF", "#A8D8FF"] },
};
export function ciel(ton = CIELS.pluie, { graine = 1, w = 512, h = 512, hx = 268, hy = 205, hr = 215 } = {}) {
  const a = (k) => (h * k);
  return [
    `<rect width="${w}" height="${h}" fill="${lineaire(w * 0.35, 0, w * 0.6, h, [ton.haut, [0.42, ton.milieu], [0.74, ton.bas], [1, ton.sol]])}"/>`,
    aurore([[-20, a(0.4)], [w * 0.17, a(0.5)], [w * 0.36, a(0.36)], [w * 0.6, a(0.42)], [w * 0.82, a(0.27)], [w + 30, a(0.32)]], h * 0.3, ton.aurore, 0.75, h * 0.014),
    aurore([[-20, a(0.62)], [w * 0.25, a(0.7)], [w * 0.5, a(0.58)], [w * 0.8, a(0.64)], [w + 30, a(0.5)]], h * 0.24, [ton.aurore[1], ton.aurore[0]], 0.5, h * 0.02),
    `<circle cx="${hx}" cy="${hy}" r="${hr * 1.35}" fill="${radial(hx, hy, hr * 1.35, [[0, "#FFFFFF", 1], [0.26, ton.halo, 1], [0.48, ton.halo2, 0.85], [0.68, ton.halo3, 0.5], [1, ton.halo3, 0]])}"/>`,
    poussiere(44, graine, (r) => [r() * w, r() ** 1.3 * h * 0.85], "#FFFFFF", 0.95),
  ].join("");
}

// ---------------------------------------------------------------------------------------------------
// 7. Horlogerie : rouages, orbites, montre, rivets
// ---------------------------------------------------------------------------------------------------

/** Chemin d'une roue dentée évidée. `trou` : rayon intérieur ; `rayons` : nombre de bras (0 = anneau). */
export function cheminRouage(x, y, r, dents, { creux = 0.86, trou = 0.62, rayons = 0, moyeu = 0.2 } = {}) {
  const pas = (Math.PI * 2) / dents;
  let d = "";
  for (let i = 0; i < dents; i += 1) {
    const coins = [[-0.3, creux], [-0.17, 1], [0.17, 1], [0.3, creux]].map(([k, q]) => [x + Math.cos((i + k) * pas) * r * q, y + Math.sin((i + k) * pas) * r * q]);
    d += coins.map(([a, b], j) => `${i === 0 && j === 0 ? "M" : "L"}${f(a)} ${f(b)}`).join("");
  }
  d += "Z";
  if (!rayons) return d + (trou ? ellipse(x, y, r * trou) : "");
  const large = 0.16;
  for (let i = 0; i < rayons; i += 1) {
    const [a, b] = [((i + large) / rayons) * Math.PI * 2, ((i + 1 - large) / rayons) * Math.PI * 2];
    const pt = (q, t) => `${f(x + Math.cos(t) * r * q)} ${f(y + Math.sin(t) * r * q)}`;
    d += `M${pt(trou, a)}A${f(r * trou)} ${f(r * trou)} 0 0 1 ${pt(trou, b)}L${pt(moyeu * 1.5, b - 0.12)}A${f(r * moyeu * 1.5)} ${f(r * moyeu * 1.5)} 0 0 0 ${pt(moyeu * 1.5, a + 0.12)}Z`;
  }
  return d + ellipse(x, y, r * moyeu * 0.55);
}

/** Rouage peint, doré et doux. Pour l'ornement : o = 0.4 à 0.8. */
export const rouage = (x, y, r, dents = 12, { mat = MAT.laiton, o = 1, s = 0, ...reste } = {}) =>
  `<path fill-rule="evenodd" d="${cheminRouage(x, y, r, dents, reste)}" fill="${droite(0.85, 0.15, 0.15, 0.85, [mat[4], [0.3, mat[3]], [0.65, mat[2]], [1, mat[1]]])}"${o < 1 ? ` opacity="${o}"` : ""} ${flou(s)}/>`;

/**
 * Orbite : une ellipse d'or fine, plus brillante d'un côté, où tournent de petits rouages.
 * `astres` : [angle en degrés, rayon, dents] ; un rayon négatif donne une étoile.
 */
export function orbite(x, y, rx, ry, angle, astres = [], { couleur = PAL.or, o = 0.8, w = 1.6 } = {}) {
  const anneau = `<ellipse rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${lineaire(rx, -ry, -rx, ry, [[0, PAL.creme, 1], [0.4, couleur, 0.9], [1, couleur, 0.15]])}" stroke-width="${w}"/>`;
  const corps = astres
    .map(([a, r, dents = 10]) => {
      const [px, py] = [Math.cos(a * RAD) * rx, Math.sin(a * RAD) * ry];
      return r < 0 ? lueur(px, py, -r * 2, couleur, 0.8) + etoile(px, py, -r, PAL.creme) : lueur(px, py, r * 2, couleur, 0.5) + rouet(px, py, r, dents);
    })
    .join("");
  return `<g opacity="${o}">${place(x, y, anneau + corps, angle)}</g>`;
}

/** Grand halo d'horlogerie derrière la tête : un cercle denté presque transparent, gravé d'heures. `o` : présence. */
export function halo(x, y, r, { dents = 36, o = 0.55, couleur = PAL.or } = {}) {
  const heures = Array.from({ length: 12 }, (_, i) => {
    const t = i * 30 * RAD;
    return `M${f(x + Math.cos(t) * r * 0.8)} ${f(y + Math.sin(t) * r * 0.8)}L${f(x + Math.cos(t) * r * 0.86)} ${f(y + Math.sin(t) * r * 0.86)}`;
  }).join("");
  const peinture = droite(0.85, 0.15, 0.15, 0.85, [[0, PAL.creme, 1], [0.5, couleur, 0.9], [1, couleur, 0.35]]);
  const pas = (Math.PI * 2 * r * 0.985) / dents;
  const cercle = (rayon, w, plus = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rayon)}" stroke="${peinture}" stroke-width="${f(w)}"${plus}/>`;
  const roue = cercle(r * 0.93, r * 0.05) + cercle(r * 0.985, r * 0.065, ` stroke-dasharray="${(pas * 0.5).toFixed(3)}" stroke-linecap="butt"`);
  return groupe(groupe(roue, `opacity=".7" ${flou(6)}`) + roue + cercle(r * 0.83, 1.4) + fil(heures, peinture, 3), `fill="none" opacity="${o}"`);
}

/** AURÉOLE d'élite : la même roue, en or vif, avec des rayons d'étoile. Se lit à 40 px. À mettre dans le calque « aura ». */
export function aureole(x, y, r, { couleur = "#FFC94A", rayons = 12 } = {}) {
  const pointes = Array.from({ length: rayons }, (_, i) => {
    const t = ((i + 0.5) / rayons) * Math.PI * 2;
    const [a, b] = [r * 1.02, r * (i % 2 ? 1.17 : 1.3)];
    const p = (q, e) => `${f(x + Math.cos(t + e) * q)} ${f(y + Math.sin(t + e) * q)}`;
    return `M${p(a, -0.045)}L${p(b, 0)}L${p(a, 0.045)}Z`;
  }).join("");
  const or = radial(x + r * 0.4, y - r * 0.6, r * 1.9, ["#FFFFFF", [0.25, "#FFF0A8"], [0.6, couleur], [1, "#F0A03C"]]);
  const anneau = (w, o, s) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.94)}" fill="none" stroke="${s ? couleur : or}" stroke-width="${w}" opacity="${o}" ${flou(s)}/>`;
  const rais = declarer(`<path id="§" d="${pointes}"/>`, "e");
  return anneau(34, 0.75, 13) + `<use href="#${rais}" fill="${couleur}" opacity=".8" ${flou(5)}/><use href="#${rais}" fill="${or}"/>` + anneau(11, 1, 0) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.94)}" fill="none" stroke="#A8622F" stroke-width="4" stroke-dasharray="2 9.5" opacity=".6"/>` + fil(ellipse(x, y, r * 0.84), or, 2.4);
}

/** Petit rouage léger (quelques traits) : pour les orbites, fermoirs et pendentifs. `coeur` : couleur du moyeu. */
export function rouet(x, y, r, dents = 10, { mat = MAT.laiton, coeur, bras = 4 } = {}) {
  const peinture = droite(0.85, 0.15, 0.15, 0.85, [mat[4], [0.3, mat[3]], [0.65, mat[2]], [1, mat[1]]]);
  const cercle = (k, w, plus = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * k)}" stroke="${peinture}" stroke-width="${f(r * w)}"${plus}/>`;
  const rayons = Array.from({ length: bras }, (_, i) => `M${f(x)} ${f(y)}L${f(x + Math.cos(i * ((2 * Math.PI) / bras) + 0.4) * r * 0.62)} ${f(y + Math.sin(i * ((2 * Math.PI) / bras) + 0.4) * r * 0.62)}`).join("");
  const moyeu = coeur ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.6)}" fill="${coeur}"/>` : fil(rayons, mat[2], f(r * 0.17)) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.2)}" fill="${mat[3]}"/>`;
  return `<g fill="none">${moyeu}${cercle(0.68, 0.26)}${cercle(0.88, 0.24, ` stroke-dasharray="${((Math.PI * 2 * r * 0.88) / dents / 2).toFixed(3)}" stroke-linecap="butt"`)}</g>`;
}

/** Rivets de métal posés en points. */
export function rivets(points, r = 3, mat = MAT.laiton) {
  const un = motif(`<circle cy="3.5" r="11.5" fill="${mat[0]}" opacity=".55"/><circle r="10" fill="${ronde(0.65, 0.3, 0.7, [mat[4], [0.4, mat[3]], [1, mat[1]]])}"/>`);
  return points.map(([x, y]) => un(x, y, 0, r / 10)).join("");
}

/** Montre à gousset, vue de face. `heure` : [heures, minutes]. Avec couvercle et anneau en haut. */
export function montre(x, y, r, { heure = [10, 9], mat = MAT.laiton, angle = 0, aiguilles = true } = {}) {
  const aiguille = (t, l, w) => fil(`M0 0L${f(Math.cos(t) * l)} ${f(Math.sin(t) * l)}`, "#4A3A86", w);
  const marques = Array.from({ length: 12 }, (_, i) => {
    const t = i * 30 * RAD;
    const q = i % 3 ? 0.68 : 0.6;
    return `M${f(Math.cos(t) * r * q)} ${f(Math.sin(t) * r * q)}L${f(Math.cos(t) * r * 0.75)} ${f(Math.sin(t) * r * 0.75)}`;
  }).join("");
  return place(
    x,
    y,
    fil(ellipse(0, -r * 1.28, r * 0.2), mat[2], r * 0.1) +
      volume(pave(-r * 0.14, -r * 1.16, r * 0.28, r * 0.26, r * 0.05), mat) +
      volume(ellipse(0, 0, r), mat, { rond: r * 0.16 }) +
      forme(ellipse(0, 0, r * 0.82), radial(r * 0.2, -r * 0.3, r * 1.2, ["#FFFFFF", [0.6, PAL.creme], [1, "#E8C9C0"]])) +
      fil(marques, "#6A58A8", Math.max(0.8, r * 0.06), 0.8) +
      (aiguilles ? aiguille((heure[0] * 30 + heure[1] / 2 - 90) * RAD, r * 0.42, r * 0.1) + aiguille((heure[1] * 6 - 90) * RAD, r * 0.62, r * 0.07) : "") +
      forme(ellipse(0, 0, r * 0.08), mat[1]) +
      forme(ruban([[-r * 0.55, -r * 0.4], [-r * 0.15, -r * 0.68], [r * 0.35, -r * 0.6]], [0, r * 0.16, 0]), "#FFFFFF", 0.8, r * 0.03),
    angle,
  );
}

/** Chaînette : une suite de petits maillons le long de points. */
export const chaine = (points, w = 2.4, mat = MAT.laiton) =>
  `<path d="${trace(points, false)}" fill="none" stroke="${mat[1]}" stroke-width="${w}"/><path d="${trace(points, false)}" fill="none" stroke="${mat[3]}" stroke-width="${w}" stroke-dasharray="${w * 1.1} ${w * 1.3}"/>`;

/** Bouffée de vapeur claire qui monte de (x,y), haute de h. */
export function vapeur(x, y, h, { graine = 1, o = 0.8, couleur = "#FFFFFF" } = {}) {
  const a = alea(graine);
  let d = "";
  for (let i = 0; i < 7; i += 1) {
    const t = i / 6;
    d += ellipse(x + a.entre(-0.12, 0.2) * h * (0.4 + t), y - t * h, h * (0.1 + 0.16 * Math.sin(0.5 + t * 2.2)));
  }
  return `<g opacity="${o}">${forme(d, couleur, 0.5, h * 0.09)}${forme(d, couleur, 0.55, h * 0.035)}</g>`;
}

/** Fiole bouchée, à la verticale, pied en (x,y), haute de h. */
export function fiole(x, y, h, couleur = PAL.turquoise, { angle = 0 } = {}) {
  const r = h * 0.3;
  const corps = trace([[-r * 0.35, -h * 0.82, 1], [-r * 0.35, -h * 0.6], [-r, -h * 0.3], [-r * 0.75, 0], [r * 0.75, 0], [r, -h * 0.3], [r * 0.35, -h * 0.6], [r * 0.35, -h * 0.82, 1]]);
  const liquide = decoupe(corps, `<rect x="${f(-r * 1.2)}" y="${f(-h * 0.42)}" width="${f(r * 2.4)}" height="${f(h * 0.5)}" fill="${radial(0, -h * 0.16, r * 1.3, ["#FFFFFF", [0.4, couleur], [1, melange(couleur, PAL.ombre, 0.35)]])}"/>`);
  return place(
    x,
    y,
    lueur(0, -h * 0.2, h * 0.7, couleur, 0.55) + forme(corps, "#FFFFFF", 0.32) + liquide + volume(pave(-r * 0.42, -h, r * 0.84, h * 0.2, r * 0.1), MAT.bois) +
      forme(ruban([[-r * 0.62, -h * 0.34], [-r * 0.68, -h * 0.2], [-r * 0.5, -h * 0.07]], [0, r * 0.2, 0]), "#FFFFFF", 0.85),
    angle,
  );
}

/** Plan roulé (papier bleu d'architecte), de (x1,y1) au bout ouvert (x2,y2), large de w, noué d'un ruban. */
export function rouleau(x1, y1, x2, y2, w, { papier = ["#6F6BB4", "#A9A8DA", "#E9E2F2", "#FFFDF4", "#FFFFFF"], encre = "#4F86DC", noeud = MAT.cuivre } = {}) {
  const l = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) / RAD + 90;
  const h = w / 2;
  return place(
    x1,
    y1,
    volume(trace([[-h, 0, 1], [-h, -l, 1], [0, -l - w * 0.2], [h, -l, 1], [h, 0, 1], [0, w * 0.2]]), papier, { rond: w * 0.24, contre: 2, dedans: fil(`M${f(h * 0.45)} 0V${f(-l)}`, encre, 1.6, 0.6) }) +
      forme(ellipse(0, -l, h, w * 0.2), encre) + fil(`M${f(-h * 0.7)} ${f(-l)}A${f(h * 0.7)} ${f(w * 0.13)} 0 1 1 ${f(h * 0.5)} ${f(-l + w * 0.06)}A${f(h * 0.4)} ${f(w * 0.08)} 0 1 1 ${f(-h * 0.2)} ${f(-l)}`, "#FFFFFF", 1.8) +
      volume(ruban([[-h - 1, -l * 0.62], [0, -l * 0.62 + w * 0.14], [h + 1, -l * 0.62]], [9, 9, 9]), noeud, { rond: 2.5 }),
    angle,
  );
}

// ---------------------------------------------------------------------------------------------------
// 8. Éléments : éclair, goutte, pierre, arbre, flamme
// ---------------------------------------------------------------------------------------------------

/** Éclair de (x1,y1) à (x2,y2), avec `branches` ramures. */
export function eclair(x1, y1, x2, y2, { w = 5, graine = 1, couleur = "#8FE4FF", branches = 2, o = 1 } = {}) {
  const a = alea(graine);
  const zigzag = (ax, ay, bx, by, n, amp) => {
    const [dx, dy] = [bx - ax, by - ay];
    const long = Math.hypot(dx, dy);
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const e = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp * a.entre(0.4, 1);
      return [ax + dx * t - (dy / long) * e, ay + dy * t + (dx / long) * e, 1];
    });
  };
  const long = Math.hypot(x2 - x1, y2 - y1);
  const tronc = zigzag(x1, y1, x2, y2, Math.max(4, Math.round(long / 26)), long * 0.07);
  let d = ruban(tronc, [w * 0.15, w, w * 0.8, w * 0.1], 1);
  for (let i = 0; i < branches; i += 1) {
    const p = tronc[1 + Math.floor(a() * (tronc.length - 2))];
    const t = Math.atan2(y2 - y1, x2 - x1) + (i % 2 ? 1 : -1) * a.entre(0.5, 0.9);
    const l = long * a.entre(0.22, 0.4);
    d += ruban(zigzag(p[0], p[1], p[0] + Math.cos(t) * l, p[1] + Math.sin(t) * l, 3, l * 0.1), [w * 0.6, w * 0.1], 1);
  }
  const id = declarer(`<path id="§" d="${d}"/>`);
  const un = (c, a2, s) => `<use href="#${id}" fill="${c}" opacity="${a2}" ${flou(s)}/>`;
  return `<g opacity="${o}">${un(couleur, 0.9, w * 1.5)}${un(couleur, 1, w * 0.4)}${un("#FFFFFF", 1, 0)}</g>`;
}

/** Goutte de pluie lumineuse, pointe en haut ; `angle` la penche. */
export function goutte(x, y, r, { angle = 0, couleur = "#8FD0FF" } = {}) {
  const corps = droite(0.9, 0.2, 0.1, 0.9, ["#FFFFFF", [0.4, couleur], [1, melange(couleur, PAL.indigo, 0.6)]]);
  return motif(
    `<path d="M0 -19C2.5 -10.5 10 -5.5 10 1A10 10 0 1 1 -10 1C-10 -5.5 -2.5 -10.5 0 -19Z" fill="${corps}"/>` +
      forme(ellipse(-4, 2, 2, 3.4), "#FFFFFF", 0.95) + forme(ruban([[1, 7], [5.5, 4.5], [6.8, -1]], [0, 2.2, 0]), "#FFFFFF", 0.7),
  )(x, y, angle, r / 10);
}

/**
 * BLOC DE PIERRE taillé, à facettes : quatre coins [x, y] dans l'ordre haut-gauche, haut-droite, bas-droite, bas-gauche.
 * Les arêtes sont vives, les coins ébréchés, le dessus prend la lumière. `mousse` 0..1 verdit le haut ; `dedans` : gravure.
 */
export function pierre(coins, { mat = MAT.pierre, mousse = 0, graine = 1, dedans = "" } = {}) {
  const a = alea(graine);
  const vers = ([x, y], [nx, ny], t) => [x + (nx - x) * t, y + (ny - y) * t, 1];
  const pts = coins.flatMap((c, i) => [vers(c, coins[(i + 3) % 4], a.entre(0.05, 0.2)), vers(c, coins[(i + 1) % 4], a.entre(0.05, 0.16))]);
  const [hg, hd, bd, bg] = coins;
  // l'arête entre le dessus (clair) et la face
  const [g1, d1] = [vers(hg, bg, a.entre(0.24, 0.34)), vers(hd, bd, a.entre(0.2, 0.3))];
  const milieu = vers(g1, d1, a.entre(0.4, 0.6));
  milieu[1] += (bg[1] - hg[1]) * 0.07;
  const h = bg[1] - hg[1];
  const large = (k) => [k[0], k[1] - h, 1];
  const dessus = trace([large(hg), large(hd), d1, milieu, g1].map(([x, y], i) => [x + (i === 0 || i === 4 ? -9 : i < 3 ? 9 : 0), y, 1]));
  const flanc = trace([[bg[0] - 9, bg[1] + 9, 1], [g1[0] - 9, g1[1], 1], [...vers(g1, d1, 0.2)], vers(bg, bd, a.entre(0.22, 0.34))]);
  return volume(trace(pts), mat, {
    rond: Math.abs(h) * 0.12,
    contre: Math.max(0.9, Math.abs(h) * 0.035),
    dedans:
      forme(dessus, mousse ? melange(mat[3], MAT.mousse[3], 0.75 * mousse) : mat[3], 0.9) + forme(flanc, mat[1], 0.5) + dedans +
      fil(trace([g1, milieu, d1], false), mat[4], Math.max(0.8, Math.abs(h) * 0.03), 0.7) +
      (mousse ? forme(trace([g1, [milieu[0] - h * 0.3, milieu[1] + h * 0.16 * mousse], milieu, [milieu[0] + h * 0.35, milieu[1] + h * 0.2 * mousse], d1, vers(d1, milieu, 0.5)]), MAT.mousse[2], 0.85, 1) : ""),
  });
}

/** ARBRE de songe : tronc souple, trois branches, feuillage en touffes mangées de lumière. Pied en (x,y), haut de h. */
export function arbre(x, y, h, { mat = MAT.mousse, graine = 1, o = 1 } = {}) {
  const a = alea(graine);
  const pt = (dx, dy) => [x + dx * h, y - dy * h];
  const tronc = [
    ruban([pt(0, -0.02), pt(0.03, 0.18), pt(-0.01, 0.38), pt(0.03, 0.62)], [h * 0.1, h * 0.052, h * 0.04, h * 0.014]),
    ruban([pt(0.005, 0.33), pt(-0.1, 0.44), pt(-0.18, 0.56)], [h * 0.034, h * 0.02, h * 0.008]),
    ruban([pt(0.01, 0.38), pt(0.12, 0.47), pt(0.2, 0.6)], [h * 0.034, h * 0.02, h * 0.008]),
  ];
  const touffes = [[-0.2, 0.55, 0.15], [0.2, 0.57, 0.16], [0, 0.54, 0.15], [-0.13, 0.7, 0.16], [0.15, 0.73, 0.15], [0.02, 0.83, 0.15]]
    .map(([dx, dy, r]) => [...pt(dx + a.entre(-0.02, 0.02), dy + a.entre(-0.02, 0.02)), h * r * a.entre(0.92, 1.1)]);
  return `<g opacity="${o}">${tronc.reverse().map((d) => volume(d, MAT.bois, { rond: h * 0.014, contre: h * 0.006 })).join("")}${nuee(touffes, mat, { s: 0.5 })}</g>`;
}

/** Colonne de temple, pied en (x, bas), haute de h, large de w. `cassee` : haut brisé, sans chapiteau (0..1 = biais de la cassure). */
export function colonne(x, bas, h, w, { mat = MAT.pierre, cassee = 0, mousse = 0, graine = 1 } = {}) {
  const a = alea(graine);
  const haut = bas - h;
  const g = x - w / 2;
  const dr = x + w / 2;
  const crete = cassee
    ? [[g, haut + w * 0.5 * cassee, 1], [g + w * 0.2, haut + a.entre(0, 0.2) * w, 1], [g + w * 0.42, haut + w * a.entre(0.15, 0.4), 1], [g + w * 0.66, haut - w * 0.15, 1], [g + w * 0.84, haut + w * 0.2, 1], [dr, haut + w * 0.1, 1]]
    : [[g + w * 0.05, haut, 1], [dr - w * 0.05, haut, 1]];
  const cannelures = [0.2, 0.42, 0.64, 0.84].map((k) => `M${f(g + w * k)} ${f(haut)}V${f(bas)}`).join("");
  const joints = Array.from({ length: Math.floor(h / (w * 1.5)) }, (_, i) => `M${f(g)} ${f(bas - (i + 1) * w * 1.5)}h${f(w)}`).join("").replace(/h/g, "l").replace(/l([\d.]+)/g, (_, l) => `l${l} 0`);
  const fut = volume(trace([...crete, [dr, bas, 1], [g, bas, 1]]), mat, {
    rond: w * 0.22, contre: w * 0.07,
    dedans: `<g ${flou(w * 0.03)}>${fil(cannelures, mat[1], w * 0.07, 0.75)}</g>` + fil(cannelures.replace(/M([\d.-]+) /g, (_, v) => `M${f(Number(v) + w * 0.05)} `), mat[4], w * 0.03, 0.6) + (joints.includes("l") ? `<path d="${joints}" fill="none" stroke="${mat[0]}" stroke-width="${f(w * 0.03)}" opacity=".35"/>` : "") +
      (mousse ? forme(ellipse(g + w * 0.2, bas - w * 0.2, w * 0.5, w * 0.7 * mousse) + ellipse(dr, haut + h * 0.4, w * 0.24, w * 0.6 * mousse), MAT.mousse[2], 0.75, w * 0.08) : ""),
  });
  const bloc = (y, l, e) => volume(pave(x - l / 2, y, l, e, e * 0.2), mat, { rond: e * 0.3, contre: e * 0.14 });
  return bloc(bas - w * 0.06, w * 1.4, w * 0.24) + fut + bloc(bas - w * 0.2, w * 1.2, w * 0.18) + (cassee ? "" : bloc(haut - w * 0.02, w * 1.18, w * 0.18) + bloc(haut - w * 0.24, w * 1.45, w * 0.24));
}

/** Dragon lointain en vol, vers la gauche : une silhouette de lumière. `s` = 1 → environ 280 unités de large. */
export function dragon(x, y, s = 1, { couleur = "#CFE0FF", ombre = "#7F9BE8", o = 0.6, angle = 0 } = {}) {
  const corps = ruban([[-104, -6], [-84, -16], [-62, -8], [-40, 6], [-8, 12], [26, 8], [58, 14], [92, 30], [126, 26], [150, 6]], [8, 10, 11, 17, 26, 25, 16, 9, 5, 1]);
  const teteD = trace([[-142, 2, 1], [-126, -10], [-110, -18], [-84, -34, 1], [-98, -16], [-92, -4], [-108, 4], [-124, 5]]);
  const aile = (k) => trace([[-22 + k, 6], [-24 + k, -40], [-54 + k, -104, 1], [-4 + k, -84], [70 + k, -92, 1], [58 + k, -62], [96 + k, -48, 1], [66 + k, -32], [78 + k, -8, 1], [44 + k, -8], [22 + k, 10]]);
  const nervures = `M-24 -40Q0 -70 70 -92M-24 -38Q30 -50 96 -48M-24 -36Q30 -28 78 -8`;
  const queue = trace([[146, 10], [168, -12, 1], [166, 8], [158, 18]]);
  const clair = lineaire(60, -110, -40, 30, [couleur, [0.6, melange(couleur, ombre, 0.5)], [1, ombre]]);
  return `<g opacity="${o}">${place(x, y, `<g transform="translate(26 6) rotate(14) scale(.86)" opacity=".6">${forme(aile(0), ombre)}</g>` + forme(corps, clair) + forme(teteD, clair) + forme(queue, ombre) + forme(aile(0), clair) + fil(nervures, ombre, 2, 0.6), angle, s)}</g>`;
}

/** Flamme douce, pied en (x,y), haute de h. */
export function flamme(x, y, h, { couleurs = ["#FF8E6B", "#FFC25E", "#FFF4C0"], penche = 0, o = 1 } = {}) {
  const une = (k, c) => {
    const w = h * 0.26 * k;
    const t = h * k;
    return forme(trace([[x, y], [x - w, y - t * 0.22], [x - w * 0.62, y - t * 0.55], [x - w * 0.1 + penche * k * 0.6, y - t * 0.74], [x + penche * k, y - t, 1], [x + w * 0.62 + penche * k * 0.3, y - t * 0.55], [x + w, y - t * 0.24]]), c, 1, h * 0.012);
  };
  return `<g opacity="${o}">${lueur(x, y - h * 0.4, h * 0.95, couleurs[1], 0.5)}${couleurs.map((c, i) => une(1 - i * 0.27, c)).join("")}</g>`;
}

// ---------------------------------------------------------------------------------------------------
// 9. Le visage
// ---------------------------------------------------------------------------------------------------

/** Une valeur simple ou une paire [proche, lointain]. */
const duo = (v, defaut = 0) => (Array.isArray(v) ? v : [v ?? defaut, v ?? defaut]);

/**
 * VISAGE de trois quarts, tourné vers la droite (vers l'adversaire). Repère : (0,0) entre les yeux.
 *   peau        matière de peau
 *   age         0 (vingt ans) à 1 (soixante ans) : rides douces, joues creusées
 *   machoire    largeur du bas du visage (1 = homme jeune ; 0.82 = femme ; 1.12 = colosse)
 *   menton      allonge ou raccourcit le bas du visage (0 par défaut, en unités)
 *   yeux        { iris, w, h, ouvert:[proche, lointain] 0..1, regard:[dx,dy], cils, brille }
 *   sourcils    { couleur, epais, leve, fronce }
 *   nez         { large, long }
 *   bouche      { sourire, levre, couleur, y }
 *   joues       force du rose aux joues
 *   ombreFront  force de l'ombre des cheveux sur le front
 *   maquillage  SVG peint sur la peau, sous les yeux (taches de rousseur, peintures)
 * Pour qu'un visage VIVE (sinon il a l'air d'une image de synthèse) — tout ce qui suit est facultatif :
 *   touches     0..1 : coups de pinceau visibles sur les plans du visage
 *   morpho      { front, pommettes : largeurs (1 = normal) ; lacet : tourne la tête (-10 = plus de face, +8 = plus de profil) ;
 *               hoche : +6 = tête baissée, -6 = tête levée ; chauve : 1 = l'arrière du crâne se voit (tête nue ou rasée) }
 *   simple      vrai pour une tête de troupe, vue de loin : les détails de moins de deux pixels sautent (un quart du poids)
 *   lumiere     angle de la lumière (défaut -50) ; -130 pour un visage retourné en miroir (foes/atelier.mjs, `teteGauche`)
 *   une paire [proche, lointain] est acceptée partout où l'on veut de l'ASYMÉTRIE :
 *   yeux        plisse 0..1 (la joue remonte l'œil : sourire, malice) ; tombe (+3 = coin externe tombant, -3 = œil de chat) ; cerne 0..1
 *   sourcils    leve, fronce, arque en paires ; poils 0..1 (brins visibles) ; ride 0..1 (pli entre les sourcils)
 *   bouche      coins [gauche, droit] en unités (+4 = ce coin remonte) ; large (1) ; decale ; ouverte 0..1 ; dents 0..1
 *   nez         bosse (+4 = busqué, -3 = retroussé), devie (nez cassé), rouge 0..1
 *   rire        0..1 ou paire : plis du sourire et pommettes qui remontent
 * Rend { peau, traits, chemin, D } : on glisse la barbe entre les deux si besoin. `D` place un point sur le visage déformé.
 */
export function visage({
  peau = MAT.peauClaire,
  age = 0,
  machoire = 1,
  menton = 0,
  yeux = {},
  sourcils = {},
  nez = {},
  bouche = {},
  joues = 0.5,
  ombreFront = 1,
  maquillage = "",
  touches = 0,
  morpho = {},
  rire = 0,
  simple = false,
  lumiere = -50,
} = {}) {
  // Vu de loin (une troupe), on se passe des détails de moins de deux pixels.
  const fin = (svg) => (simple ? "" : svg);
  // Déformation commune : tout le dessin passe par D, le visage reste d'un seul morceau.
  const { front = 1, pommettes = 1, lacet = 0, hoche = 0, chauve = 0 } = morpho;
  const deformer = ([x, y, v], q) => {
    const bas = Math.max(0, Math.min(1, (y - 5) / 75));
    const haut = Math.max(0, Math.min(1, (-y - 22) / 55));
    const milieu = Math.max(0, 1 - Math.abs(y - 24) / 42);
    const k = 1 + (machoire - 1) * bas + (front - 1) * haut + (pommettes - 1) * milieu;
    return [10 + (x - 10) * k + lacet * q, y + menton * bas + hoche * q, v ?? 0];
  };
  // Les traits glissent sur le crâne quand la tête tourne ; le contour ne bouge que du menton.
  const D = (p) => deformer(p, Math.max(0, 1 - (p[0] / 64) ** 2));
  const Dc = (p) => deformer(p, Math.max(0, Math.min(0.5, (p[1] - 50) / 90)));
  const T = (pts, ferme = true) => trace(pts.map(D), ferme);
  const R = (pts, l) => ruban(pts.map(D), l);

  const nu = [[-86, -34], [-80, -74], [-52, -104], [-8, -115], [32, -103], [55, -74], [62, -36], [58.5, -11], [62.5, 10], [61, 32], [52, 60], [36, 85], [21, 98], [5, 100], [-12, 95], [-38, 77], [-56, 54], [-64, 36], [-78, 20], [-88, -6]];
  const contour = chauve ? trace(nu.map(Dc)) : trace([[-66, -36], [-56, -76], [0, -98], [52, -76], [62, -36], [58.5, -11], [62.5, 10], [61, 32], [52, 60], [36, 85], [21, 98], [5, 100], [-12, 95], [-38, 77], [-57, 51], [-64, 20], [-67, -6]].map(Dc));
  const oreille = T([[-60, -12], [-71, -19], [-80, -9], [-78, 12], [-70, 27], [-60, 25]]);
  const chaud = melange(peau[1], "#FF6F7E", 0.4);
  const froid = melange(peau[0], PAL.indigo, 0.25);

  const modele = [
    // le côté gauche s'enfonce dans une ombre fraîche ; la pommette et la mâchoire tournent
    forme(T([[-90, -60], [-50, -44], [-43, -4], [-47, 26], [-30, 56], [-10, 82], [4, 116], [-80, 116], [-95, 20]]), peau[1], 0.9, 9),
    forme(T([[-90, -20], [-61, -4], [-57, 40], [-36, 72], [-16, 116], [-95, 116]]), froid, 0.6, 8),
    // orbites : l'arcade projette une ombre, plus forte près du nez
    forme(T([[-50, -8], [-32, -17], [-10, -13], [5, -6], [2, 8], [-12, 12], [-28, 14], [-46, 9]]), peau[1], 0.8, 4.5),
    fin(forme(T([[-14, -14], [2, -10], [6, 2], [-2, 9], [-10, 0]]), peau[0], 0.45, 3.4)),
    forme(T([[18, -10], [36, -16], [54, -8], [53, 8], [36, 12], [21, 8]]), peau[1], 0.6, 4),
    // joues
    lueur(-30, 33, 27, chaud, 0.6 * joues, 0.75),
    lueur(47, 31, 19, chaud, 0.55 * joues, 0.8),
    // lumières : front, pommettes, menton
    forme(T([[6, -72], [44, -64], [50, -36], [22, -29], [-6, -40]]), peau[3], 0.85, 8),
    forme(T([[37, 15], [57, 9], [56, 28], [43, 34]]), peau[3], 1, 4.5),
    fin(forme(T([[-36, 14], [-18, 15], [-13, 24], [-30, 26]]), peau[3], 0.55, 4.5)),
    fin(forme(T([[8, 84], [23, 82], [25, 91], [10, 94]]), peau[3], 0.6, 4)),
    // ombre des cheveux sur le front
    ombreFront ? forme(T([[-80, -110], [70, -110], [66, -60], [40, -68], [10, -58], [-20, -62], [-44, -40], [-56, -14], [-80, -10]]), peau[0], 0.5 * ombreFront, 6) : "",
    age ? forme(R([[-40, 26], [-34, 44], [-30, 60]], [1, 9, 1]), peau[0], 0.35 * age, 4) + forme(R([[50, 26], [46, 44], [42, 58]], [1, 6, 1]), peau[0], 0.25 * age, 3) : "",
    touches ? coupsDePinceau() : "",
    maquillage,
  ].join("");
  /** Des plans francs, posés au pinceau : ce qui distingue une peinture d'un volume lissé. */
  function coupsDePinceau() {
    const coup = (pts, w, c, o) => amas(R(pts, [0, w, w * 0.8, 0]), c, Math.round(o * touches * 100) / 100, 0.9);
    const frais = melange(peau[1], PAL.pervenche, 0.4);
    return [
      coup([[-12, -60], [12, -66], [40, -58]], 10, peau[4], 0.4),
      coup([[-4, -46], [18, -49], [42, -43]], 7, peau[3], 0.45),
      coup([[-52, -34], [-46, -50], [-32, -62]], 9, frais, 0.45),
      coup([[-46, 21], [-33, 27], [-17, 27]], 8, chaud, 0.4),
      coup([[-52, 34], [-40, 50], [-26, 58]], 10, frais, 0.4),
      coup([[-44, 58], [-28, 76], [-8, 88]], 6, PAL.turquoise, 0.3),
      coup([[55, 14], [54, 28], [47, 42]], 8, peau[4], 0.45),
      coup([[38, 48], [36, 62], [30, 74]], 7, chaud, 0.32),
      coup([[56, -44], [58, -30], [55, -18]], 6, peau[4], 0.5),
      coup([[4, 88], [15, 91], [26, 86]], 6, chaud, 0.35),
    ].join("");
  }

  // Nez : une ombre latérale, une arête claire, le dessous du bout.
  const nl = nez.large ?? 1;
  const ny = nez.long ?? 0;
  const cloche = (y, c, l) => Math.exp(-(((y - c) / l) ** 2));
  const { bosse = 0, devie = 0, rouge = 0 } = nez;
  const N = ([x, y, v]) => D([18 + (x - 18) * (y > 20 ? nl : 1) + bosse * cloche(y, 5, 13) + devie * cloche(y, 16, 9), y + (ny * Math.max(0, y)) / 44, v]);
  const Tn = (pts) => trace(pts.map(N));
  const Rn = (pts, l) => ruban(pts.map(N), l);
  const dessinNez = [
    forme(Tn([[-2, -16], [8, -8], [12, 14], [13, 30], [9, 42], [-3, 42], [1, 26], [3, 6]]), peau[1], 0.95, 2.8),
    fin(forme(Tn([[3, -14], [8, -8], [10, 8], [5, 10], [2, 0]]), peau[0], 0.4, 2.6)),
    forme(Rn([[16, -12], [20, 12], [24, 30]], [3, 6, 8]), peau[3], 0.95, 2),
    // dessous du nez et ombre portée
    forme(Tn([[0, 39], [8, 42], [20, 46], [29, 42], [33, 38], [30, 47], [19, 53], [5, 49]]), peau[0], 0.62, 2.2),
    // aile
    fin(forme(Tn([[-2, 33], [2, 29.5], [6, 34], [8, 42], [2, 44], [-3, 40]]), peau[1], 0.8, 1.2)),
    fin(forme(Rn([[-1, 30], [-4, 37], [0, 43]], [0.4, 2, 0.6]), peau[0], 0.6, 0.8)),
    rouge ? lueur(...D([19, 35]), 17, "#FF6A70", 0.6 * rouge, 0.8) : "",
    lueur(...N([23, 33]).slice(0, 2), 9, peau[4], 1),
    forme(Rn([[4, 42.4], [9, 40.8], [14, 43]], [0.8, 3, 0.6]), melange(peau[0], PAL.ombre, 0.3), 0.8, 0.7),
    forme(Rn([[23, 43.4], [27, 41.4], [31, 41.4]], [0.6, 2.4, 0.4]), melange(peau[0], PAL.ombre, 0.3), 0.65, 0.7),
  ].join("");

  // Bouche.
  const s = bouche.sourire ?? 0.5;
  const by = 63 + (bouche.y ?? 0);
  const lv = bouche.levre ?? 0.5;
  const rose = bouche.couleur ?? melange(peau[1], "#E0566E", 0.35);
  const { large: bl = 1, decale: bdx = 0, ouverte = 0, dents = 1 } = bouche;
  const [cg, cd] = duo(bouche.coins);
  // Le sourire tire les coins : chaque point suit celui des deux qui est le plus proche.
  const B = ([x, y, v]) => {
    const t = Math.max(0, Math.min(1, (x + 6) / 41));
    const tire = cg * (1 - t) ** 2.2 + cd * t ** 2.2;
    return [15 + (x - 15) * bl + bdx, y - tire, v];
  };
  const Tb = (pts) => T(pts.map(B));
  const og = ouverte * 17;
  const ligne = [[-6, by - 1 - s * 3.2], [4, by + 0.8], [16, by + 0.4], [26, by + 0.8], [35, by - 1 - s * 2.8]].map(B);
  const interieur = ouverte ? Tb([[-6, by - 1 - s * 3.2, 1], [4, by], [16, by - 0.6], [26, by], [35, by - 1 - s * 2.8, 1], [29, by + og * 0.72], [15, by + og], [1, by + og * 0.74]]) : "";
  const dessinBouche = [
    forme(Tb([[-4, by - s], [8, by - 4 - lv * 3], [16, by - 2.6 - lv * 2], [23, by - 4 - lv * 3], [33, by - 1 - s], [16, by + 2]]), rose, 0.55 + lv * 0.4, 0.9),
    ouverte
      ? forme(interieur, melange(PAL.ombre, "#8A2040", 0.55), 1, 0.3) +
        decoupe(interieur, forme(ellipse(...D(B([16, by + og * 1.02])).slice(0, 2), 15 * bl, og * 0.42), "#E8707C", 0.9, 1) + (dents ? forme(Tb([[-8, by - 9], [40, by - 9], [32, by + og * 0.3 + 1], [16, by + og * 0.42 + 1.4], [0, by + og * 0.3 + 1]]), "#FFFDF6", dents, 0.4) : ""))
      : "",
    forme(Tb([[0, by + 1 + og * 0.74], [16, by + 1.5 + og * 0.95], [31, by + og * 0.7], [25, by + 6 + lv * 4 + og * 0.9], [15, by + 7.5 + lv * 5 + og], [6, by + 6 + lv * 4 + og * 0.9]]), melange(rose, peau[3], 0.25), 0.55 + lv * 0.45, 1),
    forme(Tb([[13, by + 3.6 + og], [24, by + 3.2 + og * 0.92], [22, by + 5.4 + lv * 2 + og * 0.94], [14, by + 5.8 + lv * 2 + og]]), "#FFFFFF", 0.35 + lv * 0.3, 1.1),
    fin(forme(Tb([[4, by + 11 + lv * 4 + og], [16, by + 13 + lv * 5 + og], [27, by + 11 + lv * 4 + og], [16, by + 18 + lv * 5 + og]]), peau[0], 0.4, 3)),
    forme(R(ligne, [0.4, 1.8, 2.6, 1.8, 0.4]), melange(peau[0], PAL.ombre, 0.45), 0.95, 0.4),
    fin(forme(ellipse(...D(B([-8, by - 2 - s * 3.2])), 3.4), peau[0], 0.4, 1.6)),
    cd > 1.5 && !simple ? forme(ellipse(...D(B([37, by - 2 - s * 2.8])), 2.8), peau[0], 0.45, 1.3) : "",
  ].join("");
  const [rg, rd] = duo(rire);
  const plisRire = [
    rg ? forme(R([[-5, 41], [-13, 47], [-18, 56], [-17, 65]], [0, 2.2, 3, 0]), peau[0], 0.42 * rg, 1.1) + forme(R([[-40, 25], [-28, 30], [-14, 27]], [0, 8, 0]), peau[3], 0.55 * rg, 2.4) : "",
    rd ? forme(R([[36, 41], [41, 47], [44, 55], [43, 63]], [0, 1.8, 2.6, 0]), peau[0], 0.4 * rd, 1) + forme(R([[38, 26], [47, 29], [55, 23]], [0, 7, 0]), peau[4], 0.5 * rd, 2) : "",
  ].join("");

  // Yeux.
  const { iris = "#5FBF6A", w = 18, h = 9.5, ouvert = [1, 1], regard = [2.4, 0], cils = 0.5, brille = 0, cerne = 0 } = yeux;
  const [plisse, tombe] = [duo(yeux.plisse), duo(yeux.tombe)];
  const encre = melange(PAL.ombre, "#3A1C3C", 0.6);
  const oeil = (cx, cy, lw, cote, ouverture, ech, pl, tb) => {
    // `cote` : -1 = le coin externe est à gauche. x local : externe à -lw, interne à +lw.
    const X = (x) => cx + x * -cote;
    const lh = h * ech;
    const haut = lh * (0.12 + 0.88 * ouverture);
    const paupiere = [[-lw, -lh * 0.04 - cils * 1.2 + tb], [-lw * 0.6, -haut * 0.8], [-lw * 0.02, -haut], [lw * 0.56, -haut * 0.62], [lw, lh * 0.32]].map(([x, y]) => [X(x), cy + y]);
    const dessous = [[lw * 0.45, lh * (0.66 - 0.5 * pl)], [-lw * 0.1, lh * (0.8 - 0.75 * pl)], [-lw * 0.66, lh * (0.52 - 0.45 * pl) + tb * 0.6]].map(([x, y]) => [X(x), cy + y]);
    const fente = trace([[...paupiere[0], 1], ...paupiere.slice(1, 4), [...paupiere[4], 1], ...dessous]);
    const ri = lh * 1.02;
    const [ix, iy] = [cx + regard[0] * ech, cy + regard[1] - lh * 0.14];
    const vif = melange(iris, "#FFFFFF", 0.6);
    const globe = [
      `<rect x="${f(cx - lw)}" y="${f(cy - lh * 1.1)}" width="${f(lw * 2)}" height="${f(lh * 2.2)}" fill="${droite(0, 0, 0, 1, [[0.05, "#8F86C6"], [0.42, "#E6DFF6"], [0.9, "#FFFFFF"]])}"/>`,
      forme(ellipse(ix, iy, ri * (cote > 0 ? 0.88 : 0.96), ri), brille ? radial(ix, iy, ri * 1.02, ["#FFFFFF", [0.34, "#FFFFFF"], [0.5, vif], [0.82, iris], [1, melange(iris, PAL.indigo, 0.45)]]) : radial(ix, iy + ri * 0.6, ri * 1.6, [vif, [0.35, iris], [0.78, melange(iris, PAL.ombre, 0.65)], [1, "#2C1F56"]])),
      brille ? "" : forme(ellipse(ix, iy, ri * 0.42, ri * 0.46), "#1E1440"),
      forme(ruban(paupiere.map(([x, y]) => [x, y + lh * 0.18]), [lh * 0.4, lh * 0.8, lh * 0.8, lh * 0.4]), PAL.ombre, 0.5, 1.2),
      forme(ellipse(ix + ri * 0.36, iy - ri * 0.3, ri * 0.27) + ellipse(ix - ri * 0.4, iy + ri * 0.46, ri * 0.13), "#FFFFFF"),
    ].join("");
    const pliHaut = paupiere.map(([x, y], i) => [x, y - lh * [0.3, 0.4, 0.4, 0.42, 0.55][i]]);
    const cil = cils > 0.35 ? [[X(-lw - 1 - cils * 4), cy - lh * 0.3 - cils * 3.4]] : [];
    return [
      fin(forme(ruban(pliHaut, [0.6, 1.8, 2, 0.8]), peau[0], 0.6, 0.8)),
      decoupe(fente, globe),
      forme(ruban([...cil, ...paupiere], [cil.length ? 0.3 : 1.6, 2.3 + cils * 1.9, 2.6 + cils * 1.7, 2.1 + cils, 1.5, 0.7]), encre, 0.95, 0.35),
      fin(forme(ruban([paupiere[0], dessous[2], dessous[1], dessous[0]], [1.2, 1, 0.8, 0.2]), peau[0], 0.7, 0.6)),
      // la joue remonte : un bourrelet clair, un pli dessous, une ou deux pattes d'oie
      pl > 0.15 ? forme(ruban([[X(lw * 0.5), cy + lh * 1.05], [X(-lw * 0.1), cy + lh * (1.32 - 0.3 * pl)], [X(-lw * 0.8), cy + lh * 0.86]], [0, 3.4, 0]), peau[3], 0.5 * pl, 1) + forme(ruban([[X(lw * 0.6), cy + lh * 1.3], [X(-lw * 0.1), cy + lh * 1.72], [X(-lw * 0.95), cy + lh * 1.1]], [0, 1.9, 0]), peau[0], 0.5 * pl, 0.9) : "",
      cerne ? forme(ruban([[X(lw * 0.85), cy + lh * 0.95], [X(lw * 0.1), cy + lh * 1.75], [X(-lw * 0.8), cy + lh * 1.3]], [0.4, 4.4, 0]), melange(peau[0], PAL.indigo, 0.3), 0.42 * cerne, 1.8) + forme(ruban([[X(lw * 0.8), cy + lh * 1.2], [X(0), cy + lh * 2], [X(-lw * 0.7), cy + lh * 1.6]], [0, 1.3, 0]), peau[0], 0.5 * cerne, 0.6) : "",
      brille ? lueur(ix, iy, lw * 1.9, vif, 0.6) + forme(ruban([[X(-lw * 0.6), cy - lh * 0.3], [X(-lw * 1.5), cy - lh * 0.9], [X(-lw * 2.3), cy - lh * 2.2]], [lh * 0.9, lh * 0.4, 0]), vif, 0.65, 1.6) : "",
    ].join("");
  };
  const { couleur: cs = "#5A3548", epais = 6.5, poils = 0, ride = 0 } = sourcils;
  const [[lg, ld], [fg, fd], [ag, ad]] = [duo(sourcils.leve), duo(sourcils.fronce), duo(sourcils.arque, 0.5)];
  const sourcilG = [[-47, -11 - lg], [-38, -18 - lg - ag * 4], [-23, -20 - lg - ag * 2 + fg], [-5, -15 - ag + fg * 2.5]];
  const sourcilD = [[17, -15 - ad + fd * 2.5], [29, -20 - ld - ad * 2 + fd], [43, -18 - ld - ad * 4], [54, -10 - ld]];
  // Des brins qui partent de la racine et se couchent vers la tempe.
  const brins = (pts, sens) => {
    let d = "";
    for (let i = 0; i < 8; i += 1) {
      // le dernier quart du sourcil reste net : c'est la pointe qui donne l'expression
      const u = (sens < 0 ? 0.24 + (i / 7) * 0.75 : (i / 7) * 0.75) * (pts.length - 1.001);
      const k = Math.floor(u);
      const [x, y] = [0, 1].map((c) => pts[k][c] + (pts[k + 1][c] - pts[k][c]) * (u - k));
      const t = sens < 0 ? 1 - i / 7 : i / 7; // 0 = près du nez
      const l = epais * (1.15 - 0.5 * t);
      const [p0, p1, p2] = [[x - sens * 1.5, y + epais * 0.4], [x + sens * l * 0.1, y - l * 0.7], [x + sens * l * (0.7 + t * 0.6), y - l * (0.85 - 0.8 * t)]].map((p) => D(p).slice(0, 2).map(f).join(" "));
      d += `M${p0}Q${p1} ${p2}`;
    }
    return d;
  };
  const dessinSourcils =
    forme(R(sourcilG, [0.8, epais * 0.85, epais, epais * 0.7]), cs, 0.92, 0.8) +
    forme(R(sourcilD, [epais * 0.7, epais * 0.95, epais * 0.7, 0.8]), cs, 0.92, 0.8) +
    fin(forme(R(sourcilG.slice(1).map(([x, y]) => [x, y - epais * 0.16]), [0.3, epais * 0.3, 0.3]) + R(sourcilD.slice(0, 3).map(([x, y]) => [x, y - epais * 0.16]), [0.3, epais * 0.32, 0.3]), melange(cs, "#FFC58A", 0.45), 0.7, 0.7)) +
    (poils ? fil(brins(sourcilG, -1) + brins(sourcilD, 1), cs, 1.7, 0.85 * poils, 0.3) : "") +
    (ride ? forme(R([[2, -22 + fg], [3.5, -15 + fg], [1.5, -8 + fg]], [0, 2, 0]) + R([[11, -23 + fd], [10, -16 + fd], [12, -10 + fd]], [0, 1.7, 0]), peau[0], 0.55 * ride, 0.8) : "");
  const [pe, le] = [D([-24, 2]), D([36, 1.5])];
  const dessinYeux = oeil(pe[0], pe[1], w, -1, ouvert[0], 1, plisse[0], tombe[0]) + oeil(le[0], le[1], w * 0.8, 1, ouvert[1], 0.96, plisse[1], tombe[1]);
  const rides = age
    ? forme(R([[-44, 14], [-32, 19], [-14, 16]], [0, 2.4, 0]) + R([[-6, 42], [-14, 52], [-17, 62]], [0, 2.8, 0]) + R([[36, 42], [41, 50], [42, 60]], [0, 2.2, 0]), peau[0], 0.5 * age, 0.9) +
      forme(R([[24, 14], [36, 18], [48, 13]], [0, 2, 0]) + R([[-20, -48], [8, -52], [38, -47]], [0, 2, 0]) + R([[-14, -38], [8, -41], [30, -38]], [0, 1.6, 0]), peau[0], 0.35 * age, 0.9)
    : "";

  const uneOreille = volume(oreille, peau, { angle: lumiere, rond: 5, contre: chauve ? 1.6 : 0, dedans: simple ? "" : forme(T([[-64, -8], [-72, -11], [-75, -1], [-71, 8], [-72, 16], [-65, 18]]), peau[0], 0.55, 1.5) + lueur(-71, 20, 6, chaud, 0.7) });
  const face = volume(contour, peau, { angle: lumiere, rond: 11, contre: 3, reflet: 0.25, dedans: modele });
  return {
    chemin: contour,
    peau: chauve ? face + uneOreille : uneOreille + face,
    traits: dessinNez + plisRire + dessinBouche + dessinYeux + dessinSourcils + rides,
    D,
  };
}

/**
 * GROS ŒIL de créature : un globe, un iris, des paupières de peau. `ouvert` 0..1 ; `regard` [dx, dy] en part du rayon ;
 * `cerne` : poche sous l'œil. Pour les trolls, gnolls, golems…
 */
export function grosOeil(x, y, r, { peau = MAT.pierre, iris = "#9FB0CC", ouvert = 0.7, regard = [-0.25, 0.1], cerne = 0, pente = 0, pupille = 0.4 } = {}) {
  const globe = ellipse(0, 0, r, r * 0.94);
  const [ix, iy] = [regard[0] * r, regard[1] * r];
  const ri = r * 0.6;
  const haut = -r * 0.98 + r * 1.7 * (1 - ouvert);
  const paupiere = trace([[-r * 1.16, r * 0.1, 1], [-r * 0.98, -r * 0.72], [0, -r * 1.2], [r * 0.98, -r * 0.72], [r * 1.16, r * 0.1, 1], [r * 0.6, haut + r * 0.16], [0, haut], [-r * 0.6, haut + r * 0.16]]);
  return place(
    x,
    y,
    forme(ellipse(0, r * 0.1, r * 1.22, r * 1.16), peau[0], 0.55, r * 0.16) +
      (cerne ? volume(trace([[-r * 1.05, r * 0.3], [-r * 0.6, r * 1.12], [0, r * (1.2 + cerne * 0.2)], [r * 0.6, r * 1.12], [r * 1.05, r * 0.3], [0, r * 0.7]]), peau, { rond: r * 0.14, contre: 1.4 }) : "") +
      decoupe(
        globe,
        forme(globe, ronde(0.62, 0.6, 0.72, ["#FFFFFF", [0.55, "#F4F0FF"], [1, "#A79FD6"]])) +
          forme(ellipse(ix, iy, ri), ronde(0.5, 0.78, 0.8, [melange(iris, "#FFFFFF", 0.75), [0.45, iris], [0.85, melange(iris, PAL.ombre, 0.6)], [1, PAL.ombre]])) +
          forme(ellipse(ix, iy, ri * pupille), "#241A4C") + forme(ellipse(ix + ri * 0.36, iy - ri * 0.3, ri * 0.26) + ellipse(ix - ri * 0.4, iy + ri * 0.42, ri * 0.13), "#FFFFFF") +
          forme(trace([[-r * 1.2, haut + r * 0.3], [0, haut + r * 0.2], [r * 1.2, haut + r * 0.3], [r * 1.2, -r * 1.4], [-r * 1.2, -r * 1.4]]), PAL.ombre, 0.45, r * 0.08),
      ) +
      volume(paupiere, peau, { rond: r * 0.16, contre: r * 0.05 }) + forme(ruban([[-r * 1.1, r * 0.08], [-r * 0.6, haut + r * 0.17], [0, haut + r * 0.02], [r * 0.6, haut + r * 0.17], [r * 1.1, r * 0.08]], [1, r * 0.09, r * 0.1, r * 0.09, 1]), PAL.ombre, 0.8, 0.5),
    pente,
  );
}

/** Cou : du menton aux clavicules, dans le repère du visage. `large` : demi-largeur. */
export function cou(peau = MAT.peauClaire, { large = 38, bas = 175 } = {}) {
  const d = trace([[-large - 6, 40, 1], [-large, 95], [-large - 6, 125], [-large - 34, bas, 1], [large + 36, bas, 1], [large + 10, 125], [large + 2, 95], [large, 40, 1]]);
  return volume(d, peau, {
    rond: 12,
    contre: 2.5,
    dedans:
      forme(trace([[-70, 30], [70, 30], [52, 92], [22, 116], [-10, 122], [-60, 118]]), peau[0], 0.7, 7) +
      forme(ruban([[-26, 100], [-10, 135], [6, 162]], [2, 9, 3]), peau[1], 0.6, 4) +
      forme(ruban([[34, 104], [28, 135], [18, 162]], [2, 7, 3]), peau[1], 0.5, 4),
  });
}

// ---------------------------------------------------------------------------------------------------
// 10. Cheveux et barbes
// ---------------------------------------------------------------------------------------------------

/** Une mèche effilée : racine p0, poignées p1 et p2, pointe p3, largeur w. `racine` : 0 = racine en pointe. */
export function meche([x0, y0], [x1, y1], [x2, y2], [x3, y3], w, racine = 0.7) {
  const long = Math.hypot(x3 - x0, y3 - y0) || 1;
  const [nx, ny] = [(-(y3 - y0) / long) * w * 0.5, ((x3 - x0) / long) * w * 0.5];
  const q = racine;
  return `M${f(x0 + nx * q)} ${f(y0 + ny * q)}C${f(x1 + nx * 1.3)} ${f(y1 + ny * 1.3)} ${f(x2 + nx)} ${f(y2 + ny)} ${f(x3)} ${f(y3)}C${f(x2 - nx)} ${f(y2 - ny)} ${f(x1 - nx * 1.3)} ${f(y1 - ny * 1.3)} ${f(x0 - nx * q)} ${f(y0 - ny * q)}Z`;
}

/**
 * CHEVELURE : des mèches tirées entre des guides. Un guide = [p0, p1, p2, p3] (racine, deux poignées, pointe).
 *   n         mèches entre deux guides voisins
 *   w         [fine, large] : largeurs des mèches
 *   touffe    0..1 : les pointes se rassemblent autour des guides (1 = gros épis, 0 = éventail régulier)
 *   masse     chemin de la masse sombre sous les mèches
 *   foyer     [x, y, rayon] : où la lumière tape ; les teintes s'assombrissent en s'éloignant
 *   fils      0..1 : quantité de fils d'or dans le contre-jour
 *   racine    0 si la racine se voit (cheveux dressés, chignon) : elle finit en pointe
 */
export function chevelure(guides, mat, { n = 5, w = [7, 16], graine = 1, desordre = 5, touffe = 0.6, masse, foyer = [30, -100, 170], fils = 0.3, racine = 0.7 } = {}) {
  const a = alea(graine);
  const [lx, ly, lr] = foyer;
  // Quatre peintures : la même lumière, plus ou moins vive selon la mèche.
  const peintures = [-1.8, -0.6, 0.6, 1.8].map((k) => {
    const q = 1 + k * 0.2;
    return radial(lx, ly, lr, [[0, melange(mat[2], mat[3], 0.45 + k * 0.24)], [0.3 * q, melange(mat[1], mat[2], 0.72 + k * 0.14)], [0.62 * q, mat[1]], [1, melange(mat[0], mat[1], 0.35 + k * 0.1)]]);
  });
  const tas = ["", "", "", ""];
  let or = "";
  const total = (guides.length - 1) * n;
  // Un dessous sombre et large comble les vides entre les touffes.
  const dessous = guides.slice(1).map((g, i) => meche(...g.map((p, k) => [0, 1].map((c) => (p[c] + guides[i][k][c]) / 2 - (k === 3 ? (p[c] - g[2][c]) * 0.35 : 0))), w[1] * 1.9, racine)).join("");
  const regrouper = (u) => (u < 0.5 ? u * (1 - touffe) : 1 - (1 - u) * (1 - touffe));
  for (let i = 0; i < total; i += 1) {
    const g = Math.floor(i / n);
    const u = i / n - g;
    const p = [0, 1, 2, 3].map((k) => {
      const v = k === 3 ? regrouper(u) : k === 2 ? (u + regrouper(u)) / 2 : u;
      return [0, 1].map((c) => guides[g][k][c] + (guides[g + 1][k][c] - guides[g][k][c]) * v + a.entre(-1, 1) * desordre * [0.4, 0.8, 0.9, 1.3][k]);
    });
    const l = w[0] + (w[1] - w[0]) * a() ** 1.5;
    tas[Math.floor(a() * 4)] += meche(...p, l, racine);
    if (a() < fils * 0.8) or += meche(...p.map(([x, y]) => [x + a.entre(-3, 3), y + a.entre(-3, 3)]), a.entre(1, 2.2));
  }
  const fondOr = radial(lx, ly, lr * 0.95, [[0, mat[4], 1], [0.4, mat[3], 0.9], [1, mat[2], 0]]);
  return (masse ? volume(masse, mat, { rond: 14, contre: 3, reflet: 0.35 }) : "") + amas(dessous, peintures[0], 1, 0.5) + tas.map((d, k) => (d ? amas(d, peintures[k], 0.94, 0.4) : "")).join("") + (or ? amas(or, fondOr, 0.95, 0.3) : "");
}

/**
 * TRESSE le long de points (du haut vers la pointe), large de w. `perles` : positions 0..1 où un anneau la serre.
 * Sert aux nattes comme aux barbes tressées.
 */
export function tresse(points, w, mat, { perles = [0.92], metal = MAT.laiton } = {}) {
  // Échantillonne le parcours à pas réguliers.
  const pas = [];
  const long = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const total = long.reduce((a, b) => a + b, 0);
  const a = (t) => {
    let reste = t * total;
    let i = 0;
    while (i < long.length - 1 && reste > long[i]) reste -= long[i++];
    const [p, q] = [points[i], points[i + 1]];
    const u = reste / long[i];
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD - 90];
  };
  const n = Math.max(4, Math.round(total / (w * 0.56)));
  const lobe = (cote) => {
    const k = cote;
    return motif(
      `<path d="M${-1 * k} -9C${9 * k} -9 ${13 * k} -1 ${10 * k} 5C${7 * k} 11 ${-3 * k} 12 ${-6 * k} 8C${-3 * k} 4 ${-5 * k} -4 ${-1 * k} -9Z" fill="${droite(0.9, 0.1, 0.15, 0.95, [mat[3], [0.38, mat[2]], [0.75, mat[1]], [1, mat[0]]])}"/>` +
        fil(`M${1 * k} -6Q${8 * k} -4 ${7 * k} 4M${-1 * k} -3Q${4 * k} 0 ${2 * k} 7`, mat[1], 0.9, 0.55) + (cote > 0 ? fil("M2 -8.4Q9.5 -7.5 10.6 0", mat[4], 1.1, 0.8) : ""),
    );
  };
  const [g, d] = [lobe(-1), lobe(1)];
  for (let i = 0; i < n; i += 1) {
    const t = i / n;
    const [x, y, angle] = a(t);
    const e = (w / 22) * (1 - 0.35 * t);
    pas.push((i % 2 ? d : g)(x, y, angle, e));
  }
  const [x1, y1, a1] = a(0.97);
  const crins = [[-9, 22, 7], [-4, 30, 8], [1, 34, 8], [6, 28, 8], [10, 20, 6]].map(([dx, h, l]) => meche([dx * 0.25, -6], [dx * 0.9, 4], [dx * 1.1, h * 0.5], [dx * 0.8, h], l));
  const bout = place(x1, y1, amas(crins.join(""), droite(0.8, 0, 0.2, 1, [mat[3], [0.5, mat[2]], [1, mat[1]]]), 1, 0.4), a1, w / 22);
  const anneaux = perles.map((t) => {
    const [x, y, angle] = a(t);
    const l = w * 0.4 * (1 - 0.3 * t);
    return place(x, y, volume(gelule(-l, 0, l, 0, w * 0.34), metal, { rond: w * 0.1, contre: 1.6 }), angle);
  });
  return bout + pas.reverse().join("") + anneaux.join("");
}

/** Plume : pied en (0,0), pointe vers le haut, haute de h. `couleurs` : [ombre, corps, clair, pointe]. */
export function plume(x, y, h, angle = 0, couleurs = ["#5B4FB0", "#9FB4F0", "#E8F0FF", PAL.or]) {
  const d = trace([[0, 0, 1], [-h * 0.1, -h * 0.25], [-h * 0.15, -h * 0.6], [h * 0.04, -h, 1], [h * 0.14, -h * 0.62], [h * 0.09, -h * 0.25]]);
  const barbes = [0.3, 0.46, 0.62, 0.76].map((k) => `M${f(h * 0.01)} ${f(-h * k)}L${f(-h * 0.12)} ${f(-h * (k + 0.1))}M${f(h * 0.01)} ${f(-h * k)}L${f(h * 0.11)} ${f(-h * (k + 0.1))}`).join("");
  return place(
    x,
    y,
    volume(d, [couleurs[0], couleurs[0], couleurs[1], couleurs[2], "#FFFFFF"], { rond: h * 0.05, contre: 1.6, fond: lineaire(0, 0, 0, -h, [couleurs[0], [0.4, couleurs[1]], [0.72, couleurs[2]], [0.8, couleurs[3]], [1, couleurs[3]]]), dedans: fil(barbes, couleurs[0], h * 0.012, 0.35) }) + fil(`M0 ${f(h * 0.1)}Q${f(h * 0.03)} ${f(-h * 0.5)} ${f(h * 0.035)} ${f(-h * 0.9)}`, "#FFFFFF", h * 0.02, 0.8),
    angle,
  );
}

/**
 * BARBE, dans le repère du visage de trois quarts. À peindre entre `peau` et `traits` du visage.
 *   long       ce qui dépasse du menton (3 = barbe de trois jours, 9 = courte, 40 = longue)
 *   dense      opacité ; D : la déformation du visage (`visage(...).D`) ; moustache 0..1
 *   depuis     hauteur où elle commence sur les joues (-30 = favoris jusqu'aux tempes, 20 = sans favoris)
 */
export function barbe(mat, { long = 8, dense = 0.95, graine = 4, D: deforme = (p) => p, moustache = 1, depuis = -30 } = {}) {
  const D = depuis > -30 ? ([x, y, v]) => deforme([x, y > 45 ? y : Math.max(y, depuis + (45 - depuis) * 0.35 * Math.max(0, 1 - Math.abs(Math.abs(x) - 40) / 40)), v]) : deforme;
  const P = (pts) => trace(pts.map(D));
  const L = long;
  // Le bord extérieur est net, le bord intérieur fond dans la joue.
  const dehors = P([[-68, -30, 1], [-68, 8], [-64, 40], [-50, 70], [-26, 94 + L * 0.7], [2, 102 + L], [22, 101 + L], [40, 88 + L * 0.7], [56, 62 + L * 0.2], [63.5, 34], [63.5, 0], [60, -30, 1]]);
  const masse = P([[-90, -16], [-64, -12], [-61, 16], [-56, 40], [-44, 57], [-28, 60], [-14, 56], [4, 49], [16, 50], [28, 49], [41, 55], [51, 48], [58, 30], [62, 10], [80, 6], [90, 130 + L], [-90, 130 + L]]);
  const a = alea(graine);
  const poils = ["", "", ""];
  for (let i = 0; i < 42; i += 1) {
    const t = a();
    const ang = Math.PI * (0.9 - t * 0.82);
    const q = a.entre(0.76, 0.93);
    const [cx, cy] = [Math.cos(ang) * 62 * q + 2, 22 + Math.sin(ang) * (76 + L * 0.5) * q];
    const l = (4.5 + L * 0.45) * a.entre(0.7, 1.2);
    const [dx, dy] = [Math.cos(ang) * 0.3 + 0.08, 0.95];
    const [p0, p1, p2] = [[cx, cy], [cx + dx * l * 0.2, cy + dy * l * 0.5], [cx + dx * l, cy + dy * l]].map((p) => D(p));
    poils[t > 0.52 ? (a() < 0.5 ? 2 : 1) : a() < 0.6 ? 0 : 1] += `M${f(p0[0])} ${f(p0[1])}Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  // Petites touffes au bord : la silhouette n'est jamais lisse.
  let touffes = "";
  for (let i = 0; i < 13; i += 1) {
    const ang = Math.PI * (0.78 - (i / 12) * 0.58);
    const [cx, cy] = [Math.cos(ang) * 47 + 4, 22 + Math.sin(ang) * (66 + L * 0.8)];
    const l = 12 + L * 0.55 + a.entre(-2, 3);
    touffes += meche(D([cx, cy - 6]), D([cx + Math.cos(ang) * 4, cy]), D([cx + Math.cos(ang) * 8 - 1, cy + l * 0.5]), D([cx + Math.cos(ang) * 11 - 3, cy + l]), 12, 0);
  }
  const peinture = lineaire(60, 24, -48, 96, [melange(mat[2], mat[3], 0.25), [0.3, mat[2]], [0.62, mat[1]], [1, mat[0]]]);
  const m = moustache
    ? forme(P([[-13, 58], [-8, 53], [4, 48.5], [15, 50.5], [26, 48.5], [37, 52], [42, 57], [32, 58.5], [16, 57], [0, 59]]), lineaire(40, 48, -14, 58, [mat[2], mat[1]]), 0.95 * moustache, 1) +
      forme(ruban([[2, 51], [12, 51.5], [18, 52.5]].map(D), [0, 2.2, 0]) + ruban([[20, 52.5], [28, 50.5], [37, 54]].map(D), [0, 2.6, 0]), mat[3], 0.6 * moustache, 0.7)
    : "";
  const levre = P([[-3, 61], [16, 62], [35, 61], [29, 71], [16, 74], [4, 71]]);
  const trou = declarer(`<mask id="§" maskUnits="userSpaceOnUse" x="-150" y="-60" width="300" height="320"><rect x="-150" y="-60" width="300" height="320" fill="#fff"/><path d="${levre}" fill="#000" ${flou(1.4)}/></mask>`);
  return (
    `<g mask="url(#${trou})" opacity="${dense}">${amas(touffes, peinture, 1, 0.4)}` +
    decoupe(dehors, forme(masse, peinture, 1, 2.6) + forme(P([[-70, 40], [-46, 60], [-26, 84], [4, 98], [4, 130 + L], [-80, 130]]), mat[0], 0.5, 6) + fil(P([[63, 0], [62, 36], [54, 62], [40, 86 + L * 0.6]]).replace("Z", ""), mat[4], 3, 0.7, 1.6)) +
    `${fil(poils[0], mat[0], 1.5, 0.55, 0.3)}${fil(poils[1], mat[2], 1.4, 0.65, 0.3)}${fil(poils[2], mat[3], 1.3, 0.75, 0.3)}</g>${m}`
  );
}

/** BANDAGE autour du front, bouts au vent, et un pansement en croix sur la pommette. Repère du visage. Calque « blessure ». */
export function bandage({ pansement = [-34, 38] } = {}) {
  const lin = ["#8E82BE", "#C3B8DC", "#F1EAF2", "#FFFFFF", "#FFFFFF"];
  const bande = trace([[-70, -28, 1], [-40, -40], [0, -50], [40, -54], [64, -52, 1], [64, -32, 1], [36, -33], [0, -28], [-36, -17], [-68, -4, 1]]);
  const [px, py] = pansement;
  return (
    forme(ruban([[-66, -14], [-86, 4], [-96, 30], [-118, 44]], [9, 14, 12, 8]) + ruban([[-66, -18], [-92, -14], [-112, 6], [-138, 4]], [10, 15, 13, 9]), droite(0.9, 0, 0.1, 1, ["#FFFFFF", [0.45, lin[2]], [1, lin[1]]])) +
    volume(bande, lin, { rond: 6, contre: 2, dedans: forme(ruban([[-68, -16], [-20, -34], [64, -42]], [2, 3, 2]) + ruban([[-60, -30], [0, -34], [30, -52]], [1, 2.6, 1]), lin[0], 0.55, 1) }) +
    place(px, py, volume(gelule(-9, 0, 9, 0, 9), lin, { rond: 2.5, contre: 1 }) + volume(gelule(0, -9, 0, 9, 9), lin, { rond: 2.5, contre: 1 }), 38)
  );
}

// ---------------------------------------------------------------------------------------------------
// 11. Mains
// ---------------------------------------------------------------------------------------------------

/**
 * POING fermé sur un manche vertical (le manche passe en (0,0)). Quatre doigts qui s'enroulent, le pouce par-dessus.
 * `mat` : peau ou gant. `cote` : 1 = le dos de la main est à gauche, -1 = à droite. Haut d'environ 64 unités.
 */
export function poing(x, y, mat, { angle = 0, ech = 1, cote = 1, manchette = "" } = {}) {
  // Un seul doigt, posé quatre fois : l'index et l'auriculaire un peu en retrait.
  const doigt = motif(volume(trace([[-22, -6.5], [0, -8], [20, -6], [25.5, 1], [19, 7], [0, 7.5], [-22, 7]]), mat, { rond: 4.5, contre: 1.6 }) + forme(ruban([[-18, 7.6], [2, 8.4], [20, 7.4]], [0, 3, 0]), mat[0], 0.5, 1));
  const doigts = [3, 2, 1, 0].map((i) => doigt([0, 1.5, 0.5, -4][i], -25 + i * 14.5)).join("");
  const dos = trace([[-16, -34], [-30, -30], [-40, -10], [-40, 16], [-28, 34], [-12, 34], [-6, 20], [-8, -20]]);
  const pouce = trace([[-30, -30], [-16, -40], [4, -44], [17, -40], [18, -32], [6, -29], [-8, -24], [-22, -16]]);
  return place(
    x,
    y,
    manchette +
      volume(dos, mat, { rond: 9, contre: 0 }) +
      doigts +
      forme(ruban([[-14, -28], [-10, 0], [-13, 32]], [2, 6, 2]), mat[1], 0.45, 3) +
      volume(pouce, mat, { rond: 5, contre: 2, reflet: 0 }),
    angle,
    cote === 1 ? ech : [-ech, ech],
  );
}

/**
 * MAIN OUVERTE, doigts vers le haut, dos vers nous ; le poignet est en (0,0). Haute d'environ 120 unités.
 *   mat         peau ou métal ; articule : rivets et phalanges séparées (gant mécanique)
 *   eventail    0..1 : écartement des doigts ; plie : 0..1 : doigts courbés vers le pouce
 *   cote        1 = pouce à gauche, -1 = pouce à droite
 */
export function mainOuverte(x, y, mat, { angle = 0, ech = 1, cote = 1, articule = 0, eventail = 0.6, plie = 0.35, dos = "" } = {}) {
  // Un seul doigt (trois phalanges qui se courbent), posé cinq fois à des tailles différentes.
  let [px, py, t] = [0, 0, 0];
  const phalanges = [];
  const joints = [];
  [25.5, 18.5, 15].forEach((lon, i) => {
    const [qx, qy] = [px + Math.sin(t * RAD) * lon, py - Math.cos(t * RAD) * lon];
    phalanges.unshift(volume(gelule(px, py, qx, qy, 14.5 * (1 - i * 0.1)), mat, { rond: 4.7, contre: 1.8 }));
    joints.push([px, py]);
    [px, py] = [qx, qy];
    t -= plie * 14 * (i + 1);
  });
  const un = motif(phalanges.join("") + (articule ? rivets(joints, 2.9) : ""));
  const doigt = (bx, by, dir, l) => un(bx, by, dir, l / 58);
  const e = eventail;
  const paume = trace([[-15, 5], [-24, -16], [-29, -44], [-22, -60], [4, -66], [24, -59], [27, -38], [19, -10], [14, 5]]);
  return place(
    x,
    y,
    doigt(-24, -30, -34 - e * 14, 50) +
      doigt(22, -52, 12 + e * 14, 47) + doigt(10, -59, 4 + e * 5, 57) + doigt(-4, -61, -4 - e * 4, 61) + doigt(-18, -55, -12 - e * 12, 55) +
      volume(paume, mat, { rond: 12, contre: 2.6 }) + dos,
    angle,
    cote === 1 ? ech : [-ech, ech],
  );
}

// ---------------------------------------------------------------------------------------------------
// 12. Étoffes
// ---------------------------------------------------------------------------------------------------

/**
 * CAPE : un volume de tissu, ses plis, et un bord qui se dissout en étoiles.
 *   d      chemin
 *   plis   liste de [points, largeur]
 *   fuite  [x1,y1,x2,y2] : où le tissu est plein, où il a disparu (facultatif)
 *   vapeur couleur de la lumière où le tissu se dissout (claire, proche de la teinte du tissu)
 *   grains poussière d'étoiles : [n, graine, ou] comme pour `poussiere`
 */
export function cape(d, mat, { plis = [], fuite, grains, vapeur: blanc = "#CFF6FF", dedans = "", ...reste } = {}) {
  const lumiere = fuite ? `<rect x="-60" y="-60" width="1100" height="1100" fill="${lineaire(...fuite, [[0, blanc, 0], [0.55, blanc, 0.75], [1, "#FFFFFF", 1]])}"/>` : "";
  const corps = volume(d, mat, { rond: 16, contre: 4, dedans: dedans + plis.map(([p, w]) => pli(p, w, mat)).join(""), dessus: lumiere, ...reste });
  return (fuite ? dissoudre(corps, ...fuite) : corps) + (grains ? poussiere(...grains) : "");
}

// ---------------------------------------------------------------------------------------------------
// 13. L'équipement : lames, arcs, bannières, capuches
// ---------------------------------------------------------------------------------------------------

/**
 * LAME droite, garde en (0,0), pointe en haut : haute de h, large de w. `gouttiere` : creux central.
 * `ebreche` : liste de hauteurs 0..1 où le fil a sauté.
 */
export function lame(h, w, { mat = MAT.acier, gouttiere = 0.62, ebreche = [] } = {}) {
  const k = w / 2;
  const bord = ebreche.flatMap((t) => [[k, -h * t + w * 0.16, 1], [k * 0.55, -h * t, 1], [k, -h * t - w * 0.12, 1]]);
  const d = trace([[-k, 0, 1], [-k * 0.94, -h + w * 1.5, 1], [0, -h, 1], [k * 0.94, -h + w * 1.5, 1], ...bord.reverse(), [k, 0, 1]]);
  return volume(d, mat, {
    rond: w * 0.18,
    contre: Math.max(1.4, w * 0.07),
    dedans: forme(`M0 0V${f(-h)}L${f(k)} ${f(-h + w * 1.5)}V0Z`, mat[3], 0.75) + (gouttiere ? forme(ruban([[0, 0], [0, -h * gouttiere * 0.5], [0, -h * gouttiere]], [w * 0.2, w * 0.17, 0]), mat[1], 0.75, 0.6) : ""),
  });
}

/** LAME COURBE (croissant de lune), garde en (0,0), qui s'incurve vers la gauche ou la droite (`sens`). */
export function lameCourbe(h, w, { mat = MAT.acier, sens = 1, ventre = 0.26 } = {}) {
  const X = (x) => x * h * sens;
  const d = trace([[X(-0.03), 0, 1], [X(ventre * 0.55), -h * 0.28], [X(ventre * 0.72), -h * 0.55], [X(ventre * 0.35), -h * 0.82], [X(-0.12), -h, 1], [X(ventre * 0.35) + w * sens * 0.9, -h * 0.84], [X(ventre * 0.72) + w * sens * 1.1, -h * 0.54], [X(ventre * 0.55) + w * sens * 0.9, -h * 0.24], [X(-0.03) + w * sens * 0.7, 0, 1]]);
  return volume(d, mat, { rond: w * 0.22, contre: 2.6, reflet: 0.5 });
}

/** ARC, poignée en (0,0), haut de h, ventre à droite, corde à gauche. `tendu` : recul de la corde ; `poignee` : matière. */
export function arc(h, { mat = MAT.bois, w = 13, tendu = 0, poignee = MAT.cuir, embouts = MAT.laiton } = {}) {
  const d = [[-h * 0.13, -h * 0.5], [-h * 0.085, -h * 0.45], [-h * 0.02, -h * 0.34], [h * 0.03, -h * 0.17], [0, 0], [h * 0.03, h * 0.17], [-h * 0.02, h * 0.34], [-h * 0.085, h * 0.45], [-h * 0.13, h * 0.5]];
  const [hx, hy] = [-h * 0.1, h * 0.465];
  const bouts = [-1, 1].map((s) => volume(gelule(-h * 0.092, s * h * 0.455, -h * 0.128, s * h * 0.497, w * 0.62), embouts, { rond: w * 0.16, contre: 1.4 })).join("");
  return (
    fil(`M${f(hx)} ${f(-hy)}L${f(hx - tendu)} 0L${f(hx)} ${f(hy)}`, "#FFF6E0", 1.8, 0.95) +
    volume(ruban(d, [w * 0.35, w * 0.6, w * 0.85, w, w * 1.05, w, w * 0.85, w * 0.6, w * 0.35]), mat, { rond: w * 0.28, contre: 2 }) +
    bouts + volume(gelule(h * 0.004, -h * 0.05, h * 0.004, h * 0.05, w * 1.35), poignee, { rond: w * 0.3, contre: 1.6 })
  );
}

/** FLÈCHE, pointe en (0,0), dirigée vers le haut ; longue de l. */
export const fleche = (l, { penne = ["#5B4FB0", "#FFFFFF"], w = 4 } = {}) =>
  fil(`M0 -4V${f(l)}`, MAT.bois[2], w) + fil(`M${f(w * 0.25)} -4V${f(l)}`, MAT.bois[4], w * 0.3) +
  forme(trace([[0, -w * 4.4, 1], [w * 1.5, w * 0.6, 1], [0, 0, 1], [-w * 1.5, w * 0.6, 1]]), MAT.acier[3]) +
  forme(`M0 ${f(l - w * 7)}L${f(w * 2)} ${f(l - w * 4.6)}V${f(l + w)}L0 ${f(l - w)}Z`, penne[1]) + forme(`M0 ${f(l - w * 7)}L${f(-w * 2)} ${f(l - w * 4.6)}V${f(l + w)}L0 ${f(l - w)}Z`, penne[0]);

/**
 * ÉTENDARD : une étoffe au vent, bord attaché le long de (x,y)–(x,y+h), qui file vers la gauche sur l (l négatif : vers la droite).
 *   vagues   creux du tissu ; dechire 0..1 : franges et accrocs du bout ; dedans : l'emblème, dans le repère de l'image
 */
export function etendard(x, y, l, h, mat, { vagues = 1, dechire = 0, dedans = "", graine = 1, chute = 0.12 } = {}) {
  const a = alea(graine);
  const v = (t) => Math.sin(t * Math.PI * 2 * vagues + 0.4) * h * 0.09 + t * t * h * chute;
  const pas = [0, 0.17, 0.34, 0.5, 0.67, 0.84, 1];
  const haut = pas.map((t) => [x - l * t, y + v(t), t === 0 || t === 1 ? 1 : 0]);
  const bas = pas.map((t) => [x - l * (t * 0.97), y + h + v(t + 0.06) * 1.1, t === 0 || t === 1 ? 1 : 0]).reverse();
  // le bout : des lambeaux inégaux, certains longs, d'autres arrachés
  const n = 4;
  const bout = Array.from({ length: n * 2 - 1 }, (_, i) => {
    const t = (i + 1 + a.entre(-0.3, 0.3)) / (n * 2);
    return [x - l * (1 - (i % 2 ? a.entre(-0.03, 0.12) : 0.07 + 0.17 * dechire * a.entre(0.4, 1.2))), y + v(1) + h * t + (i % 2 ? h * 0.05 : 0), i % 2 ? 0 : 1];
  });
  const d = trace([...haut, ...(dechire ? bout : [[x - l * 0.86, y + v(1) + h * 0.5, 1]]), ...bas]);
  const plis = [0.22, 0.48, 0.76].map((t) => pli([[x - l * t, y + v(t) - 4], [x - l * (t + 0.04), y + v(t) + h * 0.5], [x - l * (t - 0.02), y + v(t) + h * 1.04]], Math.abs(l) * 0.075, mat)).join("");
  return volume(d, mat, { rond: h * 0.09, contre: 3.4, dedans: dedans + plis });
}

/** Trou d'usure ou de brûlure dans une étoffe : bord roussi, lumière au travers. */
export const accroc = (x, y, r, dedans = "#FFE9C0", graine = 1) => {
  const a = alea(graine);
  const pts = Array.from({ length: 8 }, (_, i) => [x + Math.cos((i / 8) * 6.283) * r * a.entre(0.6, 1.15), y + Math.sin((i / 8) * 6.283) * r * a.entre(0.55, 1.05)]);
  return forme(trace(pts), "#5A2F4A", 0.75, 1.6) + forme(trace(pts.map(([u, v]) => [x + (u - x) * 0.72, y + (v - y) * 0.72])), dedans, 0.95, 0.4);
};

/**
 * CAPUCHE, dans le repère du visage. Rend { fond, bord } : `fond` (l'intérieur sombre) se peint avant le visage,
 * `bord` après les cheveux, avec le tombé de tissu qui la ferme sous le menton. `pointe` : [x, y] du bec de la capuche ;
 * `ouvert` : largeur de l'ouverture (1 = visage dégagé) ; `molle` : la pointe retombe en arrière au lieu de se dresser.
 */
export function capuche(mat, { pointe = [-70, -176], ouvert = 1, galon, doublure, bas = 130, plis = true, molle = false } = {}) {
  const o = (x) => 8 + (x - 8) * ouvert;
  const [px, py] = pointe;
  const dedans = [[o(66), bas - 26], [o(77), 46], [o(78), -18], [o(66), -74], [o(24), -109], [o(-30), -103], [o(-68), -64], [o(-80), -4], [o(-76), 58], [o(-52), bas - 14]];
  const bec = molle ? [[-122, -78], [px * 0.5 - 50, py + 34], [px, py, 1], [px * 0.5 - 30, py - 34], [-34, -164], [34, -148]] : [[-100, -118], [px, py, 1], [px * 0.2 + 26, py * 0.55 - 66]];
  const dehors = [[-66, bas + 14, 1], [-114, bas - 34], [-133, 24], [-126, -56], ...bec, [84, -98], [105, -34], [102, 40], [78, bas - 10, 1]];
  const anneau = trace([...dehors, ...dedans.map((p, i) => (i === 0 || i === dedans.length - 1 ? [...p, 1] : p))]);
  return {
    fond: forme(trace([...dehors.slice(1, -1), [70, bas - 6], [-60, bas - 6]].map(([x, y, v]) => [4 + (x - 4) * 0.92, 20 + (y - 20) * (y < 20 ? 0.92 : 1), v ?? 0])), doublure ?? mat[0]) + forme(ellipse(4, 10, 92 * ouvert, 118), PAL.ombre, 0.35, 12),
    bord:
      volume(anneau, mat, {
        rond: 15,
        contre: 5,
        dedans: plis ? pli([[-112, 60], [-116, -20], [-90, -96], [px * 0.8, py * 0.86]], 15, mat) + pli([[-60, 118], [-96, 60], [-98, -10], [-72, -84]], 12, mat, 0.8) + pli([[58, -118], [90, -60], [92, 30]], 12, mat, 0.8) : "",
      }) +
      volume(trace([[-120, bas - 44, 1], [-74, bas - 14], [-28, bas + 8], [12, bas + 14], [52, bas + 6], [84, bas - 18], [104, bas - 46, 1], [122, bas - 14], [96, bas + 24], [10, bas + 48], [-88, bas + 30], [-140, bas - 8]]), mat, {
        rond: 13,
        contre: 5,
        dedans: pli([[-116, bas - 24], [-60, bas + 16], [8, bas + 30], [66, bas + 18], [106, bas - 20]], 13, mat, 0.85),
      }) + (galon ? volume(ruban(dedans, [4, 7, 7, 7, 7, 7, 7, 7, 7, 4]), galon, { rond: 2.4, contre: 1.6 }) : ""),
  };
}

// ---------------------------------------------------------------------------------------------------
// 14. Le portrait complet
// ---------------------------------------------------------------------------------------------------

/**
 * PORTRAIT : assemble les calques d'un héros et applique les états « blessé » et « élite ». On ne fournit que les morceaux.
 *   ciel       une ambiance de CIELS ; decor : orbites, constellation (derrière tout) ; graine : étoiles
 *   cape, corps, tenue, accessoire, arme, eclat : SVG dans le repère de l'image (512 × 512)
 *   tete, cheveux, blessure : SVG dans le repère du VISAGE ; ils sont posés ensemble, penchés de `angle`
 *   centre     position du point entre les yeux ; ech : taille de la tête
 *   nuages     faux pour enlever les nuages du bas ; rayon : celui du halo (plus grand pour une grosse chevelure)
 *   pied       hauteur où le bas du buste commence à se dissoudre en brume (le détouré n'est jamais coupé net)
 *   roue       faux pour enlever le grand rouage de lumière derrière la tête (la lune du Champion le remplace)
 *   cotes      largeur, à gauche et à droite, où la cape et le buste se perdent aussi : rien n'est tranché par le bord
 */
export function portrait(
  { ciel: ton = CIELS.pluie, graine = 3, decor = "", nuages = true, cape: c = "", corps = "", tenue = "", tete = "", cheveux = "", accessoire = "", arme = "", eclat = "", blessure, aura = "", angle = 2, centre = [256, 213], ech = 1, rayon = 172, pied = 474, cotes = 34, roue = true },
  { wounded = false, elite = false } = {},
) {
  const v = wounded ? (svg) => ternir(svg) : (svg) => svg;
  // L'élite porte la tête plus haut.
  const pose = (svg) => place(centre[0], centre[1] - (elite ? 3 : 0), svg, elite ? angle - 3 : angle, ech);
  const [hx, hy] = [centre[0], centre[1] - 13];
  const voile = declarer(`<mask id="§" maskUnits="userSpaceOnUse" x="-20" y="-20" width="560" height="540"><path fill="${lineaire(0, pied, 0, 514, ["#fff", "#000"])}" d="M-20-20h560v540h-560z"/>${[[0, -20], [512, 532]].map(([x, bord]) => `<path fill="${lineaire(x, 0, x ? x - cotes : cotes, 0, [[0.06, "#000000", 1], [1, "#000000", 0]])}" d="M${x}-20H${x ? x - cotes : cotes}V540H${bord}V-20z"/>`).join("")}</mask>`);
  const buste = (svg) => `<g mask="url(#${voile})">${v(svg)}</g>`;
  const calques = [
    calque(
      "fond",
      v(
        ciel(elite ? { ...ton, halo2: "#FFE07A" } : ton, { graine, hx: hx + 10, hy: hy + 4 }) + (elite || !roue ? "" : halo(hx, hy, rayon, { o: 0.7 })) + decor +
          (nuages ? nuage(440, 520, 240, 70, { graine: 2, o: 0.6, s: 6 }) + nuage(90, 520, 300, 90, { graine: 5, o: 0.8, s: 6 }) : ""),
      ),
    ),
    elite || aura ? calque("aura", elite ? aureole(hx, hy, rayon - 4) : "", aura) : null,
    c ? calque("cape", buste(c)) : null,
    corps ? calque("corps", buste(corps)) : null,
    tenue ? calque("tenue", buste(tenue)) : null,
    calque("tete", v(pose(tete))),
    cheveux ? calque("cheveux", v(pose(cheveux))) : null,
    accessoire ? calque("accessoire", v(accessoire)) : null,
    arme ? calque("arme", buste(arme)) : null,
    wounded ? calque("blessure", pose(blessure ?? bandage())) : null,
    eclat ? calque("eclat", eclat) : null,
  ];
  return calques.filter(Boolean);
}
