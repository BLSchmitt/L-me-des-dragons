// FIGURINE — la boîte à outils du paquet.
//
// Tout est pensé comme une petite figurine de vinyle photographiée en studio : grosse tête, petit corps,
// socle de laiton. Le relief ne se dessine pas à la main : on donne une silhouette, et `relief()` pose
// l'ombre propre, la lumière principale (en haut à gauche, chaude) et le contre-jour (à droite, froid).
//
// RÈGLES DU STYLE
//   1. Pas de contour noir. Une forme se détache par son ombre, son contre-jour ou l'occlusion dessous.
//   2. La lumière vient d'en haut à gauche : ne JAMAIS retourner un groupe avec scale(-1,1), la lumière se
//      retournerait aussi. On retourne les points : miroir(points).
//   3. Une ombre n'est pas du noir : c'est la couleur tirée vers le violet (`ombre`). Un clair est tiré vers
//      le crème (`clair`).
//   4. Une matière = un réglage de `RELIEF` et ses dégradés. Peau satinée, laiton poli, cuir mat, tissu.
//
// MODE D'EMPLOI
//   calque("cape", () => svg) : tout dégradé ou filtre demandé pendant le dessin est rangé dans ce calque
//   (identifiants uniques, doublons fusionnés). Aucune fonction de dessin ne marche hors d'un calque.
//
//   UN HÉROS (modèles : heroes/pierre.mjs pour un barbu en cape, heroes/chamane.mjs pour des nattes et une jupe)
//     fond       studio({ teinte })                     une teinte pastel par personnage, opposée à ses habits
//     aura       (elite ? aureole() : "") + socle({ plateau })
//     cape       cape(CAPE_ENTIERE, PLIS_CAPE, couleur, { or: elite })     blessé : CAPE_DECHIREE
//     corps      jambes() + bras({ points: [épaule, coude, poignet] }) + torse()     cou y = 322, pieds y = 452
//     tenue      etoffe(silhouette, couleur, RELIEF.…), couture, col, jupe, epauliere si élite
//     tete       tete({ y: 207, peau, iris, tour, machoire, yeux, sourcils, bouche, dessous: barbe() })
//     cheveux    cheveux({ masse, meches }) : une calotte et 8 à 12 mèches effilées, la frange en dernier
//     accessoire, arme    dans une main : le manche d'abord, poing() ensuite
//     blessure   bandage() + pansement()                blessé : yeux mi-clos, couleurs passées par terni()
//     eclat      etincelles()                           élite seulement
//     Ce qui fait la ressemblance : tour et machoire (forme du visage), écart des yeux, nez, sourcils, coiffure.
//     Donner à chacun UNE silhouette de cheveux et UN objet reconnaissables à 40 pixels.
//     Varier les gens (section 14) : VISAGES, rides(), rousseur(), barbeNaissante(), chevelure() pour une coiffure d'un
//     seul tenant, natte(), capuche() (rend { fond, bord } : le visage se glisse entre les deux).
//     Costume et armes (section 15) : plastron, casque, epee (droite ou courbe), arcDeBois, carquois, bouclierRond,
//     drapeau, hampe, vapeur, croissant, etoile.
//   UN BATAILLON (modèle : troops/fantassins.mjs) : medaillon() dans « fond », bannière au centre, trois bustes dessinés
//     comme des héros puis ramenés à 0,6 par reduit(). Tout dans « corps » : les filtres y sont partagés.
//   UN ADVERSAIRE (modèle : foes/troll.mjs) : pas de fond, socle d'acier sombre vers y = 576, tourné à gauche.
//     Grosses masses avec boudin() et courbe(), relief à f = 18 ou 26, une seule idée drôle bien visible.
//   UN DÉCOR (modèle : scenes/ruines.mjs) : ciel en droit(), nuage(), 2 ou 3 colline(), objets à gauche et à droite,
//     centre vide, tiers bas calme. Lointains pâles et bleutés, premier plan franc.
//   POIDS : 60 Ko par dessin. Ce qui coûte : chaque filtre différent (garder les `f` de RELIEF) et chaque metal().
//
//   PIÈGES
//     - Deux tracés réunis dans un même trait se percent s'ils tournent en sens contraire : inverser les points.
//     - Un `relief` sur une forme de moins de 8 unités la salit : prendre f <= 3, ou s'en passer.
//     - Les coordonnées d'un dégradé supérieures à 1.5 sont des unités du dessin, sinon une fraction de la forme.

// ---------------------------------------------------------------------------------------------------
// 1. Calques et définitions
// ---------------------------------------------------------------------------------------------------

let bac = null;

/** « 0.5 » s'écrit « .5 », « #ffffff » « #fff » : quelques kilo-octets de moins par dessin. */
const court = (xml) =>
  xml
    .replace(/(?<![\d.])0\.(?=\d)/g, ".")
    .replace(/#ffffff(?![0-9a-f])/g, "#fff")
    .replace(/ result="t"\/><\/filter>/g, "/></filter>")
    .replace(/\bd="([^"]+)"/g, (_, d) => `d="${d.replace(/ -/g, "-")}"`);

/** Fabrique un calque { id, svg, defs }. Les dégradés et filtres employés par `dessine` le suivent. */
export function calque(id, dessine) {
  const avant = bac;
  bac = { id, defs: new Map() };
  try {
    // Réglages communs hérités par tout le calque : bouts ronds, couleurs des filtres calculées en sRGB.
    const svg = `<g stroke-linecap="round" stroke-linejoin="round">${dessine()}</g>`;
    const defs = `<g color-interpolation-filters="sRGB">${[...bac.defs.entries()].map(([xml, nom]) => xml.replace("@", nom)).join("")}</g>`;
    return { id, svg: court(svg), defs: court(defs) };
  } finally {
    bac = avant;
  }
}

/** Range une définition (le premier « @ » devient son identifiant) et rend son adresse url(#…). */
export function def(xml) {
  if (!bac) throw new Error("À appeler dans calque(id, () => …)");
  if (!bac.defs.has(xml)) bac.defs.set(xml, bac.id.slice(0, 3) + (bac.defs.size + 1).toString(36));
  return `url(#${bac.defs.get(xml)})`;
}

const n = (v) => String(+v.toFixed(1));
const n1 = n;
/** Au demi-point près : invisible à l'écran, et un quart de texte en moins. */
const n05 = (v) => String(Math.round(v * 2) / 2);
const n3 = (v) => String(+v.toFixed(3));

// ---------------------------------------------------------------------------------------------------
// 2. Couleurs
// ---------------------------------------------------------------------------------------------------

const rgb = (hex) => {
  if (typeof hex !== "string") throw new Error(`Couleur attendue ("#rrggbb"), reçu : ${hex}`);
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join("") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
/** Mélange deux couleurs : t = 0 rend la première, 1 la seconde. */
export function melange(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
/** Vers la lumière (crème) et vers l'ombre (violet profond) : jamais de blanc pur ni de noir. */
export const clair = (c, t = 0.35) => melange(c, "#fff8ea", t);
export const ombre = (c, t = 0.35) => melange(c, "#2a1f52", t);
/** Même teinte, plus dense : pour les vignettes et les bords de décor (jamais de gris sale). */
export const profond = (c, t = 1) => melange(c, `#${rgb(c).map((v) => Math.round((v * v) / 255).toString(16).padStart(2, "0")).join("")}`, t);
/** Éteint une couleur (état blessé). */
export function terni(c, t = 0.35) {
  const [r, g, b] = rgb(c);
  const gris = Math.round(0.3 * r + 0.59 * g + 0.11 * b).toString(16).padStart(2, "0");
  return melange(c, `#${gris}${gris}${gris}`, t);
}

export const PALETTE = {
  peauClaire: "#f8c8a4",
  peauHalee: "#e3a273",
  peauMate: "#d49a6e",
  peauBrune: "#a8693f",
  peauNoire: "#7d4c33",
  laiton: "#e2a23f",
  cuivre: "#dc8453",
  acier: "#b9c6d8",
  cuir: "#a5663c",
  cuirSombre: "#6f4330",
  lin: "#f6ead4",
  bois: "#b8804e",
  nuit: "#34436f",
  bandage: "#fdf6e8",
  brun: "#74452c",
  roux: "#e0662c",
};

// ---------------------------------------------------------------------------------------------------
// 3. Dégradés, flous, relief
// ---------------------------------------------------------------------------------------------------

/** Opacité 0…1 → les deux derniers chiffres d'une couleur #rrggbbaa. */
const opacite = (v) => Math.round(v * 255).toString(16).padStart(2, "0");

const arrets = (stops) =>
  stops
    .map((s, i) => {
      const [o, c, a] = Array.isArray(s) ? s : [i / (stops.length - 1), s];
      return `<stop${o ? ` offset="${n3(o)}"` : ""} stop-color="${c}${a === undefined ? "" : opacite(a)}"/>`;
    })
    .join("");

/** Dégradé rond, centré par défaut sur la lumière. Repère de la forme (0…1), ou celui du dessin avec `ici: true`.
 *  Arrêts : "#couleur", ou [position, "#couleur", opacité]. */
export function radial({ x = 0.36, y = 0.28, r = 0.85, ici = false } = {}, ...stops) {
  return def(`<radialGradient id="@" cx="${n3(x)}" cy="${n3(y)}" r="${n3(r)}"${ici ? ' gradientUnits="userSpaceOnUse"' : ""}>${arrets(stops)}</radialGradient>`);
}
/** Dégradé droit de [x1, y1] à [x2, y2]. Des coordonnées au-delà de 1,5 sont celles du dessin. */
export function droit([x1, y1, x2, y2], ...stops) {
  const ici = Math.max(...[x1, y1, x2, y2].map(Math.abs)) > 1.5;
  return def(`<linearGradient id="@" x1="${n3(x1)}" y1="${n3(y1)}" x2="${n3(x2)}" y2="${n3(y2)}"${ici ? ' gradientUnits="userSpaceOnUse"' : ""}>${arrets(stops)}</linearGradient>`);
}

/** Filtre de flou (ramené à quelques valeurs, pour les partager). `marge` agrandit la zone, en part de la forme,
 *  pour une petite forme très floue. */
export const flou = (s, marge = 0.6) => {
  const v = [0.8, 1.4, 2.2, 3.4, 5, 8, 13, 20].reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
  return def(`<filter id="@" x="${-marge}" y="${-marge}" width="${1 + 2 * marge}" height="${1 + 2 * marge}"><feGaussianBlur stdDeviation="${v}"/></filter>`);
};

/** Réglages de relief par matière, à passer à `relief(contenu, RELIEF.peau)` ou à compléter : { ...RELIEF.tissu, f: 14 }.
 *    f       douceur du modelé (≈ un quart de l'épaisseur de la forme)
 *    o, fo   couleur et force de l'ombre propre (en bas à droite)
 *    l, fl   couleur et force de la lumière (en haut à gauche)
 *    c, fc, ec   contre-jour à droite : couleur, force (0 = aucun), épaisseur */
export const RELIEF = {
  peau: { f: 11, o: "#b4503f", fo: 0.5, l: "#fffdf4", fl: 0.55, c: "#ffe9dc", fc: 0.5, ec: 2 },
  cheveux: { f: 5, o: "#2d1436", fo: 0.62, l: "#ffd3a0", fl: 0.5, c: "#e4efff", fc: 0.6, ec: 1.8 },
  tissu: { f: 9, o: "#2b2159", fo: 0.55, l: "#ffffff", fl: 0.38, c: "#dcebff", fc: 0.5, ec: 1.8 },
  cuir: { f: 6, o: "#3a1a34", fo: 0.55, l: "#ffe3bd", fl: 0.45, c: "#ffd9c0", fc: 0.3, ec: 1.4 },
  metal: { f: 3.5, o: "#5a2412", fo: 0.65, l: "#fffbe2", fl: 0.95, c: "#fff3d0", fc: 0.8, ec: 1.4 },
  acier: { f: 3.5, o: "#2a3266", fo: 0.6, l: "#ffffff", fl: 0.95, c: "#e4f0ff", fc: 0.8, ec: 1.4 },
  petit: { f: 2.2, o: "#3a1a40", fo: 0.55, l: "#fff8e6", fl: 0.6, c: "#ffffff", fc: 0, ec: 1 },
};

const CRANS = [1.5, 3, 5, 8, 12, 18, 26];
/** LE filtre du style : donne du relief à une silhouette. Rend une adresse de filtre.
 *  `large` : zone agrandie, pour un dessin fait de traits épais (relief() s'en charge).
 *  `fondu` : à mettre si la forme a un bord transparent (racine d'une mèche), pour ne pas y dessiner d'arête. */
export function volume(reglage = RELIEF.tissu) {
  const { f: brut, o, fo, l, fl, c, fc, ec, fondu, large } = { ...RELIEF.tissu, ...reglage };
  // Peu de valeurs différentes = des filtres partagés, donc un SVG léger.
  const f = CRANS.reduce((a, b) => (Math.abs(b - brut) < Math.abs(a - brut) ? b : a));
  const source = fondu ? "a" : "SourceAlpha";
  // Une bande de lumière ou d'ombre = une couleur, moins la silhouette floue et décalée, posée sur la forme.
  const bande = (s, dx, dy, couleur, force, sous) =>
    `<feGaussianBlur in="${source}" stdDeviation="${n(s)}"/><feOffset dx="${n(dx)}" dy="${n(dy)}" result="b"/>` +
    `<feFlood flood-color="${couleur}${opacite(force)}"/><feComposite in2="b" operator="out"/><feComposite in2="${sous}" operator="atop" result="t"/>`;
  return def(
    `<filter id="@"${large ? ' x="-.5" y="-.5" width="2" height="2"' : ""}>` +
      (fondu ? `<feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="6"/></feComponentTransfer>` : "") +
      bande(f, -f * 0.6, -f * 0.85, o, fo, "SourceGraphic") +
      bande(f * 0.5, f * 0.5, f * 0.62, l, fl, "t") +
      (fc > 0 && f > 3 ? bande(ec * 0.5, -ec, -ec * 0.1, c, fc, "t") : "") +
      `</filter>`,
  );
}

// ---------------------------------------------------------------------------------------------------
// 4. Formes et courbes
// ---------------------------------------------------------------------------------------------------

/** Courbe souple passant par les points [x, y] ; [x, y, 1] marque un coin vif. Rend un chemin fermé (ou ouvert).
 *  `fin` : au dixième au lieu du demi-point, pour les toutes petites formes. */
export function courbe(points, { ferme = true, souplesse = 1, fin = false } = {}) {
  const N = points.length;
  const pas = fin ? 10 : 2;
  const q = (v) => Math.round(v * pas) / pas;
  const at = (i) => (ferme ? points[(i + N) % N] : points[Math.max(0, Math.min(N - 1, i))]);
  let [x, y] = [q(points[0][0]), q(points[0][1])];
  let d = `M${x} ${y}c`;
  for (let i = 0; i < (ferme ? N : N - 1); i += 1) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = souplesse / 6;
    const c1 = b[2] ? [b[0] + (c[0] - b[0]) * 0.3, b[1] + (c[1] - b[1]) * 0.3] : [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k];
    const c2 = c[2] ? [c[0] - (c[0] - b[0]) * 0.3, c[1] - (c[1] - b[1]) * 0.3] : [c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k];
    // Coordonnées relatives au dernier point arrondi : plus court, sans dérive.
    const mots = [...c1, ...c2, c[0], c[1]].map((v, j) => String(+(q(v) - (j % 2 ? y : x)).toFixed(1)));
    d += mots.map((m, j) => (m[0] === "-" || (j === 0 && i === 0) ? m : ` ${m}`)).join("");
    [x, y] = [q(c[0]), q(c[1])];
  }
  return ferme ? `${d}z` : d;
}
/** Retourne des points autour de l'axe vertical x = axe (0 par défaut). */
export const miroir = (points, axe = 0) => points.map(([x, y, c]) => (c ? [2 * axe - x, y, c] : [2 * axe - x, y]));
/** Forme symétrique : on donne la moitié droite, du haut vers le bas. */
export const symetrique = (moitie, axe = 0) => {
  const gauche = miroir(moitie, axe).reverse().filter(([x]) => Math.abs(x - axe) > 0.5);
  return [...moitie, ...gauche];
};

/** Points le long d'une épine courbe, avec leur normale : la base des mèches et des membres. */
function epine(points, pas) {
  const res = [];
  const N = points.length;
  const at = (i) => points[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < N - 1; i += 1) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < pas + (i === N - 2 ? 1 : 0); j += 1) {
      const t = j / pas;
      const h = (k) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t);
      res.push([h(0), h(1), (i + t) / (N - 1)]);
    }
  }
  return res.map(([x, y, t], i) => {
    const p = res[Math.max(0, i - 1)];
    const q = res[Math.min(res.length - 1, i + 1)];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return { x, y, t, nx: -(q[1] - p[1]) / L, ny: (q[0] - p[0]) / L };
  });
}

/** Membre, tuyau, doigt : un boudin qui suit les points, de rayon r1 au début à r2 à la fin (rm au milieu). */
export function boudin(points, r1, r2 = r1, rm = null) {
  const s = epine(points, points.length > 2 || rm ? 2 : 1);
  rm ??= (r1 + r2) / 2;
  const r = (t) => (t < 0.5 ? r1 + (rm - r1) * 2 * t : rm + (r2 - rm) * (2 * t - 1));
  const a = s.map((p) => [p.x + p.nx * r(p.t), p.y + p.ny * r(p.t)]);
  const b = s.map((p) => [p.x - p.nx * r(p.t), p.y - p.ny * r(p.t)]).reverse();
  const bout = (p, sens, rr) => [
    [p.x + sens * p.ny * rr * 0.72 + p.nx * rr * 0.72 * sens, p.y - sens * p.nx * rr * 0.72 + p.ny * rr * 0.72 * sens],
    [p.x + sens * p.ny * rr, p.y - sens * p.nx * rr],
    [p.x + sens * p.ny * rr * 0.72 - p.nx * rr * 0.72 * sens, p.y - sens * p.nx * rr * 0.72 - p.ny * rr * 0.72 * sens],
  ];
  return courbe([...a, ...bout(s[s.length - 1], 1, r2), ...b, ...bout(s[0], -1, r1)]);
}

/** Mèche de cheveux, poil, pointe de tissu : large à la racine, fine au bout. [x0,y0, x1,y1, x2,y2, largeur] :
 *  racine, point de passage, pointe. */
export function meche([x0, y0, x1, y1, x2, y2, l]) {
  const s = epine([[x0, y0], [x1, y1], [x2, y2]], 2);
  const w = (t) => l * (0.9 + 0.55 * t) * (1 - t ** 1.45);
  const corps = s.slice(0, -1).filter((_, i) => i !== 1);
  const a = corps.map((p) => [p.x + p.nx * w(p.t), p.y + p.ny * w(p.t)]);
  const b = corps.map((p) => [p.x - p.nx * w(p.t), p.y - p.ny * w(p.t)]).reverse();
  const r = s[0];
  return courbe([...a, [x2, y2, 1], ...b, [r.x - r.ny * l * 0.5, r.y + r.nx * l * 0.5]]);
}

/** Étoile ou rouage : `dents` dents carrées entre les rayons r et r + h. */
export function dentsDeRouage(cx, cy, r, h, dents, part = 0.5) {
  const pas = (Math.PI * 2) / dents;
  const m = r > 40 ? n05 : n;
  const pt = (a, q) => `${m(cx + Math.cos(a) * q)} ${m(cy + Math.sin(a) * q)}`;
  let d = "";
  for (let i = 0; i < dents; i += 1) {
    const a = i * pas - Math.PI / 2;
    const w = pas * part * 0.5;
    d += `${i ? "" : `M${pt(a - w * 1.25, r)}`}L${pt(a - w * 0.8, r + h)}L${pt(a + w * 0.8, r + h)}L${pt(a + w * 1.25, r)}`;
    d += `A${n(r)} ${n(r)} 0 0 1 ${pt(a + pas - w * 1.25, r)}`;
  }
  return `${d}Z`;
}
export const rond = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
export const cadre = (x, y, w, h, r) =>
  `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}q${n(r)} 0 ${n(r)} ${n(r)}v${n(h - 2 * r)}q0 ${n(r)} ${n(-r)} ${n(r)}h${n(2 * r - w)}q${n(-r)} 0 ${n(-r)} ${n(-r)}v${n(2 * r - h)}q0 ${n(-r)} ${n(r)} ${n(-r)}Z`;

// ---------------------------------------------------------------------------------------------------
// 5. Petites briques SVG
// ---------------------------------------------------------------------------------------------------

export const trace = (d, fond, plus = "") => `<path d="${d}" fill="${fond}"${plus ? ` ${plus}` : ""}/>`;
export const ligne = (d, couleur, e, plus = "") =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${n(e)}"${plus ? ` ${plus}` : ""}/>`;
export const ovale = (x, y, rx, ry, fond, plus = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fond}"${plus ? ` ${plus}` : ""}/>`;
export const groupe = (contenu, plus = "") => `<g ${plus}>${contenu}</g>`;
/** Applique le relief d'une matière à tout un groupe (sa silhouette d'ensemble). */
export const relief = (contenu, reglage = RELIEF.tissu) => {
  const large = contenu.includes("stroke-width"); // la zone d'un filtre ignore l'épaisseur des traits
  const filtre = `filter="${volume(large ? { ...reglage, large } : reglage)}"`;
  const seul = contenu.indexOf("<", 1) < 0 && !/(filter|transform)=/.test(contenu);
  return seul ? contenu.replace("/>", ` ${filtre}/>`) : `<g ${filtre}>${contenu}</g>`;
};
/** Dessine `contenu` seulement à l'intérieur du chemin d (ombres portées, plis, motifs). */
export const dans = (d, contenu) => `<g clip-path="${def(`<clipPath id="@"><path d="${d}"/></clipPath>`)}">${contenu}</g>`;
/** Place un dessin fait autour de 0;0. */
export const place = (x, y, contenu, { e = 1, rot = 0 } = {}) => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ""}${e === 1 ? "" : ` scale(${n3(e)})`}">${contenu}</g>`;

/** Ombre d'occlusion : tache floue, à mettre dans un `dans(…)` ou entre deux formes. */
export const occlusion = (d, { force = 0.45, s = 6, couleur = "#3a1e52" } = {}) => trace(d, couleur, `opacity="${force}" filter="${flou(s)}"`);
/** Reflet de studio : petit ovale blanc, à peine flou. */
export const reflet = (x, y, rx, ry, { rot = 0, force = 0.8, s = 1 } = {}) =>
  ovale(x, y, rx, ry, "#ffffff", `opacity="${force}" filter="${flou(s)}"${rot ? ` transform="rotate(${rot} ${n(x)} ${n(y)})"` : ""}`);

// ---------------------------------------------------------------------------------------------------
// 6. Matières
// ---------------------------------------------------------------------------------------------------

/** Fond de laiton poli : bandes nettes de reflet. `axe` = [x1, y1, x2, y2] dans le repère de la forme. */
export const poli = (couleur = PALETTE.laiton, axe = [0, 0, 0.08, 1]) =>
  droit(axe, [0, clair(couleur, 0.35)], [0.2, clair(couleur, 0.62)], [0.42, couleur], [0.62, ombre(melange(couleur, "#b5481c", 0.3), 0.14)], [0.82, couleur], [1, clair(couleur, 0.28)]);

/** Pièce de métal : silhouette d, relief net, reflet. */
export const metal = (d, { couleur = PALETTE.laiton, axe, f = 3.5, plus = "" } = {}) =>
  relief(trace(d, poli(couleur, axe), plus), { ...(couleur === PALETTE.acier ? RELIEF.acier : RELIEF.metal), f });

/** Pièce de tissu ou de cuir : dégradé de la lumière vers l'ombre. */
export const etoffe = (d, couleur, reglage = RELIEF.tissu) =>
  relief(trace(d, radial({ x: 0.3, y: 0.15, r: 1 }, clair(couleur, 0.22), couleur, ombre(couleur, 0.28))), reglage);

/** Couture en pointillés le long d'un chemin ouvert. */
export const couture = (d, couleur, e = 1.6) => ligne(d, couleur, e, `stroke-dasharray="4 4.5" opacity="0.8"`);
/** Rivet, bouton, clou. */
export const rivet = (x, y, r = 3.2, couleur = PALETTE.laiton) =>
  ovale(x + r * 0.25, y + r * 0.45, r * 1.15, r * 1.1, "#4a2338", `opacity="0.35"`) + ovale(x, y, r, r, radial({}, clair(couleur, 0.85), couleur, ombre(couleur, 0.4)));

/** Petit rouage plat, vu de face. */
export function rouage({ x = 0, y = 0, r = 20, dents = 10, h = r * 0.22, trou = r * 0.32, rayons = 0, couleur = PALETTE.laiton, rot = 0 } = {}) {
  let perce = rond(0, 0, trou);
  for (let i = 0; i < rayons; i += 1) {
    const a = (i / rayons) * Math.PI * 2;
    perce += rond(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.17);
  }
  return place(x, y, metal(dentsDeRouage(0, 0, r, h, dents) + perce, { couleur, f: Math.max(1.4, r * 0.09), plus: 'fill-rule="evenodd"' }), { rot });
}

/** Goutte d'eau en verre. */
export const goutte = (x, y, t = 8, { couleur = "#7cc4f7", rot = 0 } = {}) =>
  place(
    x,
    y,
    trace("M0 -13C3 -7 8.4 -1 8.4 4.4A8.4 8.4 0 0 1 -8.4 4.4C-8.4 -1 -3 -7 0 -13Z", radial({ x: 0.62, y: 0.78, r: 0.75 }, "#ffffff", clair(couleur, 0.5), couleur, ombre(couleur, 0.25))) +
      ovale(-3, 2.6, 1.9, 3.4, "#ffffff", `opacity="0.95" transform="rotate(18 -3 2.6)"`),
    { e: t / 9, rot },
  );

// ---------------------------------------------------------------------------------------------------
// 7. Le visage. Repère local : 0;0 au centre du visage, demi-largeur 100, menton vers y = 106.
// ---------------------------------------------------------------------------------------------------

/** Contour du crâne. m = mâchoire : -1 fine, 0 moyenne, 1 carrée. */
export const crane = (m = 0) => courbe(symetrique([[0, -106], [56, -94], [92, -50], [99, 2], [93, 44], [74 + 7 * m, 78], [40 + 9 * m, 101], [0, 107]]));

/**
 * Un œil brillant.
 *   s        -1 œil de gauche, 1 œil de droite (le coin externe est de ce côté)
 *   ouvert   1 grand ouvert, 0.45 mi-clos, 0 fermé
 *   rire     0 à 1 : la joue remonte la paupière du bas
 *   regard   [dx, dy] de l'iris
 *   lueur    couleur d'un regard magique (l'iris éclaire), null sinon
 *   cils     épaisseur du trait de cils ; `femme` : true pour les cils relevés au coin
 */
export function oeil({ x, y, s, w = 25, h = 27, iris = "#4aa564", ouvert = 1, regard = [0, 0], lueur = null, rire = 0, cils = 6, femme = false, peau = PALETTE.peauClaire, cil = "#4a2430" }) {
  const B = h * (1 - 0.3 * rire); // la paupière du bas remonte quand on sourit
  const haut = -h + (1 - ouvert) * h * 1.75; // hauteur du sommet de la paupière
  const [ix, iy] = [-s * w * 0.93, h * 0.3];
  const [ox, oy] = [s * w, h * 0.04 + (1 - ouvert) * h * 0.45];
  const arc = (sommet) =>
    `C${n(-s * w * 0.8)} ${n(iy + (sommet - iy) * 0.85)} ${n(-s * w * 0.35)} ${n(sommet)} ${n(s * w * 0.12)} ${n(sommet)}C${n(s * w * 0.62)} ${n(sommet)} ${n(s * w * 0.97)} ${n(oy + (sommet - oy) * 0.62)} ${n(ox)} ${n(oy)}`;
  const bas = `C${n(s * w * 0.95)} ${n(B * 0.7)} ${n(s * w * 0.5)} ${n(B)} ${n(0)} ${n(B)}C${n(-s * w * 0.55)} ${n(B)} ${n(-s * w * 0.85)} ${n(B * 0.75)} ${n(ix)} ${n(iy)}Z`;
  const forme = `M${n(ix)} ${n(iy)}${arc(haut)}${bas}`;
  const plein = `M${n(ix)} ${n(iy)}${arc(-h)}${bas}`;
  const r = h * 0.8;
  const [rx, ry] = [s * -1.5 + regard[0], 2 + regard[1]];
  const fondIris = lueur
    ? radial({ x: 0.5, y: 0.6, r: 0.58 }, "#ffffff", [0.5, clair(lueur, 0.45)], [0.8, lueur], [1, melange(lueur, "#2b4fc8", 0.6)])
    : droit([0.4, 0, 0.6, 1], ombre(iris, 0.62), [0.42, iris], [0.8, clair(iris, 0.45)], [1, clair(iris, 0.7)]);
  const contenu =
    ovale(0, 0, w * 1.1, h * 1.1, droit([0, 0, 0, 1], "#c9cde2", [0.4, "#fdfbf8"], "#ffffff")) +
    ovale(rx, ry, r * 0.94, r, ombre(lueur ?? iris, 0.72)) +
    ovale(rx, ry, r * 0.84, r * 0.9, fondIris) +
    ovale(rx, ry - 0.5, r * (lueur ? 0.3 : 0.42), r * (lueur ? 0.36 : 0.47), lueur ? melange(lueur, "#1b2f96", 0.8) : "#1d1330") +
    trace(`M${n(ix)} ${n(iy)}${arc(haut)}L${n(s * w * 1.3)} ${n(-h * 1.5)}L${n(-s * w * 1.3)} ${n(-h * 1.5)}Z`, "#2b1646", `opacity="0.55" filter="${flou(3)}" transform="translate(0 3.5)"`) +
    ovale(rx - r * 0.36, ry - r * 0.4, r * 0.31, r * 0.34, "#ffffff") +
    ovale(rx + r * 0.36, ry + r * 0.42, r * 0.15, r * 0.16, "#ffffff", `opacity="0.85"`);
  const e = cils;
  const pointe = femme ? [s * w * 1.3, oy - h * 0.38] : [s * w * 1.1, oy + 1];
  const trait =
    `M${n(ix)} ${n(iy)}${arc(haut)}L${n(pointe[0])} ${n(pointe[1])}` +
    `C${n(s * w * 1.05)} ${n(oy + (haut - e - oy) * 0.78)} ${n(s * w * 0.66)} ${n(haut - e)} ${n(s * w * 0.12)} ${n(haut - e)}` +
    `C${n(-s * w * 0.42)} ${n(haut - e * 0.9)} ${n(-s * w * 0.86)} ${n(iy + (haut - iy) * 0.9)} ${n(ix)} ${n(iy)}Z`;
  const paupiere =
    ouvert < 0.9
      ? trace(plein, droit([0, 0, 0, 1], melange(peau, "#d0694f", 0.12), [0.6, ombre(melange(peau, "#d0694f", 0.35), 0.12)]))
      : "";
  return place(
    x,
    y,
    ovale(0, -h * 0.1, w * 1.28, h * 1.24, ombre(melange(peau, "#c04a3a", 0.45), 0.25), `opacity="0.34" filter="${flou(6)}"`) +
      paupiere +
      (ouvert > 0.12 ? dans(forme, contenu) : "") +
      (lueur ? ovale(rx, ry, w * 1.2, h * 1.1, radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, lueur, 0.35], [1, lueur, 0])) : "") +
      trace(trait, cil) +
      ligne(`M${n(-s * w * 0.6)} ${n(B * 0.97)}Q${n(s * w * 0.1)} ${n(B * 1.17)} ${n(s * w * 0.72)} ${n(B * 0.78)}`, ombre(melange(peau, "#c04a3a", 0.5), 0.2), 1.8, `opacity="0.55"`),
  );
}

/** Sourcil sculpté. `humeur` : relève (+) ou abaisse (-) le coin interne ; abaissé = décidé. */
export function sourcil({ x, y, s, l = 44, e = 9, couleur, humeur = -3 }) {
  const [a, b] = [x - s * l * 0.5, x + s * l * 0.55];
  const d = courbe([[a, y - humeur - e * 0.5], [x + s * l * 0.02, y - e * 0.95], [b, y + 5, 1], [x + s * l * 0.05, y + e * 0.28], [a + s * 1, y - humeur + e * 0.55]]);
  return trace(d, "#7a2f3a", `opacity="0.35" filter="${flou(2.5)}" transform="translate(1 3.5)"`) + relief(trace(d, couleur), { ...RELIEF.cheveux, f: 2.4, fc: 0 });
}

/** Petit nez rond. t = taille ; tour = décalage de profil. */
export function nez({ x = 0, y = 44, t = 1, peau, tour = 0 }) {
  const rouge = melange(peau, "#cf5a44", 0.45);
  return (
    ligne(`M${n(x + 9)} ${n(y - 34 * t)}Q${n(x + 5 + tour * 0.2)} ${n(y - 18)} ${n(x + 9 * t)} ${n(y - 6)}`, ombre(rouge, 0.15), 4, `opacity="0.28" filter="${flou(3, 1.5)}"`) +
    ovale(x + 2.5, y + 7.5 * t, 13 * t, 6 * t, ombre(rouge, 0.35), `opacity="0.5" filter="${flou(2.6)}"`) +
    trace(
      courbe(symetrique([[x, y - 10 * t], [x + 7.5 * t, y - 7 * t], [x + 12.5 * t, y + 1 * t], [x + 9.5 * t, y + 7 * t], [x, y + 8.5 * t]], x)),
      radial({ x: 0.38, y: 0.3, r: 0.75 }, clair(peau, 0.55), [0.45, melange(peau, rouge, 0.12)], [1, rouge]),
    ) +
    reflet(x - 3.4 * t, y - 3 * t, 3.4 * t, 2.4 * t, { rot: -25, force: 0.85, s: 0.7 })
  );
}

/** Bouche. sorte : "sourire" (lèvres fermées), "franc" (dents), "serre" (douleur), "neutre", "coin" (demi-sourire). */
export function bouche({ x = 0, y = 70, l = 22, sorte = "sourire", peau, levre = null }) {
  const trait = ombre(melange(peau, "#9c2f38", 0.75), 0.35);
  const lisse = (d) => (levre ? trace(d, levre) : "");
  if (sorte === "franc") {
    const d = `M${n(x - l)} ${n(y - 4)}Q${n(x)} ${n(y + 4)} ${n(x + l)} ${n(y - 5)}Q${n(x + l * 0.75)} ${n(y + 13)} ${n(x)} ${n(y + 14)}Q${n(x - l * 0.75)} ${n(y + 13)} ${n(x - l)} ${n(y - 4)}Z`;
    return (
      trace(d, "#7c2433") +
      dans(d, trace(`M${n(x - l)} ${n(y - 8)}H${n(x + l)}V${n(y + 1)}Q${n(x)} ${n(y + 9)} ${n(x - l)} ${n(y + 1)}Z`, droit([0, 0, 0, 1], "#e6dcea", "#ffffff")) + ovale(x, y + 15, l * 0.55, 6, "#ef8182")) +
      ligne(`M${n(x - l - 2)} ${n(y - 6)}Q${n(x)} ${n(y + 3.5)} ${n(x + l + 2)} ${n(y - 7)}`, trait, 3) +
      ligne(`M${n(x - l * 0.45)} ${n(y + 18)}Q${n(x)} ${n(y + 21)} ${n(x + l * 0.45)} ${n(y + 18)}`, clair(peau, 0.5), 2.4, `opacity="0.4"`)
    );
  }
  if (sorte === "serre") {
    const d = `M${n(x - l * 0.85)} ${n(y + 1)}Q${n(x)} ${n(y - 7)} ${n(x + l * 0.85)} ${n(y - 1)}Q${n(x + l * 0.8)} ${n(y + 10)} ${n(x)} ${n(y + 9)}Q${n(x - l * 0.8)} ${n(y + 11)} ${n(x - l * 0.85)} ${n(y + 1)}Z`;
    return trace(d, "#fbf6f4") + dans(d, ligne(`M${n(x - l)} ${n(y + 2.5)}Q${n(x)} ${n(y)} ${n(x + l)} ${n(y + 2)}M${n(x - 8)} ${n(y - 6)}v18M${n(x)} ${n(y - 6)}v18M${n(x + 8)} ${n(y - 6)}v18`, "#b98d9b", 1.4)) + ligne(d, trait, 2.8);
  }
  const arc = {
    sourire: `M${n(x - l)} ${n(y - 3)}Q${n(x)} ${n(y + 11)} ${n(x + l)} ${n(y - 4)}`,
    coin: `M${n(x - l * 0.8)} ${n(y + 2)}Q${n(x + l * 0.2)} ${n(y + 7)} ${n(x + l)} ${n(y - 6)}`,
    neutre: `M${n(x - l * 0.7)} ${n(y + 1)}Q${n(x)} ${n(y + 3)} ${n(x + l * 0.7)} ${n(y)}`,
  }[sorte];
  return (
    (levre
      ? lisse(`${arc}Q${n(x)} ${n(y + 21)} ${n(x - l)} ${n(y - 3)}Z`) + lisse(`${arc}Q${n(x + l * 0.35)} ${n(y - 6)} ${n(x)} ${n(y - 1.5)}Q${n(x - l * 0.35)} ${n(y - 6)} ${n(x - l)} ${n(y - 3)}Z`) + reflet(x - 2, y + 8, l * 0.24, 1.4, { force: 0.5, s: 0.8 })
      : ovale(x, y + 14, l * 0.6, 3.4, ombre(melange(peau, "#c04a3a", 0.4), 0.2), `opacity="0.35" filter="${flou(2.2)}"`)) + ligne(arc, trait, 3.4)
  );
}

/** Oreille. */
export const oreille = (s, peau, { x = 97, y = 16 } = {}) => {
  const rouge = melange(peau, "#cf5a44", 0.5);
  const d = courbe([[s * (x - 8), y - 20], [s * (x + 8), y - 22], [s * (x + 15), y - 6], [s * (x + 9), y + 14], [s * (x - 2), y + 22], [s * (x - 12), y + 10]]);
  return relief(trace(d, peau), { ...RELIEF.peau, f: 5 }) + ligne(`M${n(s * (x + 3))} ${n(y - 13)}Q${n(s * (x + 10))} ${n(y - 4)} ${n(s * (x + 2))} ${n(y + 8)}`, ombre(rouge, 0.2), 4, `opacity="0.6" filter="${flou(1.4)}"`);
};

/**
 * Tête complète sans cheveux. Tout est optionnel sauf `peau` et `iris`.
 *   x, y, e, rot     position du centre du visage, échelle, inclinaison
 *   tour             tourne le visage (-10 vers la gauche … 10 vers la droite)
 *   machoire         -1 fine … 1 carrée
 *   forme            demi-contour du visage à la place du crâne standard : VISAGES.long, .rond, .carre, .coeur, .vieux
 *   oreilles         false, ou { x, y } pour les placer (x = demi-largeur du visage à cette hauteur)
 *   yeux             { ecart, y, w, h, regard, ouvertG, ouvertD, rire, lueur, cils, femme }
 *   sourcils         { couleur, e, l, y, humeur } ou null
 *   bouche           { sorte, l, y, levre }
 *   nez              { t, y }
 *   dessous          svg posé sur la peau avant les traits (barbe, peintures, taches de rousseur)
 *   dessus           svg posé après les traits
 *   ombreCheveux     chemin de l'ombre portée des cheveux sur le front, ou null
 */
export function tete({ x = 256, y = 214, e = 1, rot = 0, tour = 0, peau, iris, machoire = 0, yeux = {}, sourcils = null, bouche: b = {}, nez: z = {}, dessous = "", dessus = "", ombreCheveux = null, joues = 0.5, oreilles = true, forme: contour = null }) {
  const Y = { ecart: 42, y: 20, w: 25, h: 27, regard: [0, 0], ouvertG: 1, ouvertD: 1, rire: 0, lueur: null, cils: 6, femme: false, ...yeux };
  const S = sourcils && { couleur: PALETTE.brun, e: 9, l: 44, y: -21, humeur: -3, ...sourcils };
  const forme = contour ? courbe(symetrique(contour)) : crane(machoire);
  const O = { x: 97, y: 16, ...oreilles };
  const loin = 1 - Math.abs(tour) * 0.008; // l'œil du côté fuyant est un peu plus étroit
  const unOeil = (s) =>
    oeil({ ...Y, x: s * Y.ecart + tour, y: Y.y, s, w: Y.w * (Math.sign(tour) === s ? loin : 1), ouvert: s < 0 ? Y.ouvertG : Y.ouvertD, iris, peau });
  const rose = melange(peau, "#f0564e", 0.6);
  return place(
    x,
    y,
    (oreilles ? oreille(-1, peau, { ...O, x: O.x - tour * 0.3 }) + oreille(1, peau, { ...O, x: O.x + tour * 0.3 }) : "") +
      relief(trace(forme, radial({ x: 0.38, y: 0.34, r: 0.78 }, clair(peau, 0.42), [0.5, peau], [1, melange(peau, "#d9785a", 0.42)])), { ...RELIEF.peau, f: 16 }) +
      dans(
        forme,
        (ombreCheveux ? trace(ombreCheveux, melange(peau, "#8d3148", 0.62), `opacity="0.42" filter="${flou(5)}"`) : "") +
          (joues ? ovale(-60 + tour, 54, 25, 17, rose, `opacity="${joues}" filter="${flou(8)}"`) + ovale(60 + tour, 54, 25, 17, rose, `opacity="${joues}" filter="${flou(8)}"`) : "") +
          reflet(-52 + tour, 45, 11, 5, { rot: -24, force: 0.35, s: 3 }),
      ) +
      dessous +
      unOeil(-1) +
      unOeil(1) +
      nez({ y: 46, x: tour * 1.5, peau, tour, ...z }) +
      bouche({ x: tour * 1.1, peau, ...b }) +
      (S ? sourcil({ ...S, s: -1, x: -Y.ecart + tour }) + sourcil({ ...S, s: 1, x: Y.ecart + tour, humeur: S.humeurD ?? S.humeur }) : "") +
      dessus,
    { e, rot },
  );
}

/** Barbe courte sculptée, à passer dans `dessous` de tete(). bas = longueur sous le menton (118 courte, 170 longue). */
export function barbe({ couleur, bas = 115, tour = 0, moustache = true, joue = 0 }) {
  const dehors = [[100, -6], [100, 34], [87, 74], [56, 103], [22, bas]];
  const dedans = [[91, -6], [89, 30 - joue], [78, 58 - joue], [56, 74 - joue], [36, 66], [16, 57]];
  const masse = courbe([...dehors, [0, bas + 2], ...miroir(dehors).reverse(), ...miroir(dedans).map(([a, b]) => [a + tour * (1 - Math.abs(a) / 100), b]), [tour, 61], ...dedans.map(([a, b]) => [a + tour * (1 - Math.abs(a) / 100), b]).reverse()].reverse());
  const fond = droit([0, 0, 0.2, 1], clair(couleur, 0.14), couleur, ombre(couleur, 0.24));
  const pointes = [[-50, 86, -44, 102, -30, bas + 1, 13], [-20, 94, -14, 108, 0, bas + 8, 14], [16, 96, 21, 108, 31, bas + 3, 13], [48, 88, 53, 100, 60, 107, 11]];
  const poils = "M-80 62L-71 74M-66 77L-55 89M-46 85L-35 97M-26 93L-15 103M22 93L17 104M44 87L37 98M66 77L59 89M82 60L76 73";
  return (
    trace(masse, melange(couleur, "#b5583c", 0.4), `opacity="0.45" filter="${flou(3.5)}"`) +
    relief(trace(pointes.map(meche).join("") + masse, fond), { ...RELIEF.cheveux, f: 5, fl: 0.35 }) +
    ligne(poils, clair(couleur, 0.45), 2.6, `opacity="0.4"`) +
    (moustache
      ? relief(trace([[tour - 2, 59, tour - 18, 56, tour - 36, 68, 6.5], [tour + 2, 59, tour + 18, 56, tour + 36, 68, 6.5]].map(meche).join(""), clair(couleur, 0.1)), { ...RELIEF.cheveux, f: 2.4, fc: 0 })
      : "")
  );
}

/**
 * Cheveux sculptés en grosses mèches. `masse` : chemin du volume principal (repère du visage) ; `meches` : liste
 * [x0,y0, x1,y1, x2,y2, largeur, teinte?], de l'arrière vers l'avant. teinte > 0 éclaircit, < 0 assombrit,
 * une "#couleur" remplace.
 */
export function cheveux({ couleur, masse = null, meches = [], x = 256, y = 214, e = 1, rot = 0, brillant = 0.4, matiere = {} }) {
  const M = { ...RELIEF.cheveux, ...matiere };
  const teinte = (t) => (typeof t === "string" ? t : t > 0 ? clair(couleur, t) : ombre(couleur, -t));
  let reflets = "";
  const une = (m) => {
    const c = teinte(m[7] ?? 0);
    const [x0, y0, x1, y1, x2, y2, l] = m;
    // La racine est transparente : la mèche sort de la masse sans bord.
    const fond = droit([x0, y0, x2, y2].map(Math.round), [0, c, 0], [0.3, c]);
    // Reflet étroit sur le ventre de la mèche, du côté de la lumière.
    const [a, b] = [y1 + (y0 - y1) * 0.35 - l * 0.4, y1 + (y2 - y1) * 0.5 - l * 0.34];
    if (l > 12) reflets += `M${n05(x1 + (x0 - x1) * 0.35)} ${n05(a)}Q${n05(x1)} ${n05(y1 - l * 0.42)} ${n05(x1 + (x2 - x1) * 0.5)} ${n05(b)}`;
    return relief(trace(meche(m), fond), { ...M, f: l * 0.26, fondu: true });
  };
  return place(
    x,
    y,
    (masse ? relief(trace(masse, radial({ x: 0.36, y: 0.2, r: 0.9 }, clair(couleur, 0.16), couleur, ombre(couleur, 0.38))), { ...M, f: 12 }) : "") + meches.map(une).join("") +
      ligne(reflets, clair(couleur, 0.75), 6, `opacity="${brillant}" filter="${flou(2.2, 0.1)}"`),
    { e, rot },
  );
}

// ---------------------------------------------------------------------------------------------------
// 8. Le socle et le studio
// ---------------------------------------------------------------------------------------------------

/** Socle de laiton à dents de rouage, vu un peu de haut. y = centre du plateau. */
export function socle({ x = 256, y = 452, r = 104, plat = 0.2, h = 17, dents = 18, dent = 11, couleur = PALETTE.laiton, plateau = "#7fb2dd" } = {}) {
  const pt = (a, q, z) => `${n05(x + Math.cos(a) * q)} ${n05(y + Math.sin(a) * q * plat + z)}`;
  const face = (a) => {
    // éclairage d'une face verticale selon son orientation : clair à gauche, liseré froid à droite
    const c = Math.cos(a);
    if (c < -0.1) return clair(couleur, Math.min(0.62, 0.1 - c * 0.62));
    if (c > 0.9) return clair(couleur, 0.35);
    return ombre(melange(couleur, "#b5481c", 0.12 + c * 0.25), 0.04 + (c + 0.1) * 0.24);
  };
  const cote = `M${n(x - r)} ${n(y)}V${n(y + h)}A${n(r)} ${n(r * plat)} 0 0 0 ${n(x + r)} ${n(y + h)}V${n(y)}Z`;
  const pas = (Math.PI * 2) / dents;
  const liste = [];
  for (let i = 0; i < dents; i += 1) liste.push(i * pas + pas * 0.5);
  liste.sort((a, b) => Math.sin(a) - Math.sin(b));
  const w = pas * 0.25;
  const q = r + dent;
  const face4 = (a, b, r1, r2) => `M${pt(a, r1, 2)}L${pt(b, r2, 2)}L${pt(b, r2, h)}L${pt(a, r1, h)}Z`;
  const dessus = (l) => trace(l.map((a) => `M${pt(a - w * 1.15, r - 2, 2)}L${pt(a - w, q, 2)}L${pt(a + w, q, 2)}L${pt(a + w * 1.15, r - 2, 2)}Z`).join(""), droit([x - r, y, x + r, y], clair(couleur, 0.62), clair(couleur, 0.3)));
  const flancs = (l) => l.map((a) => {
    const s = Math.cos(a) > 0 ? 1 : -1; // flanc visible : du côté du bord
    return trace(face4(a + s * w, a + s * w, r, q), face(a + s * 1.2)) + trace(face4(a - w, a + w, q, q), face(a));
  }).join("");
  const [derriere, devant] = [liste.filter((a) => Math.sin(a) <= 0), liste.filter((a) => Math.sin(a) > 0)];
  const bandes = droit([0, 0, 1, 0], ombre(couleur, 0.3), [0.12, clair(couleur, 0.3)], [0.26, clair(couleur, 0.8)], [0.4, couleur], [0.62, ombre(melange(couleur, "#a5401c", 0.4), 0.28)], [0.84, couleur], [0.95, clair(couleur, 0.6)], [1, ombre(couleur, 0.2)]);
  return (
    ovale(x + 6, y + h + 5, r + 22, (r + 18) * plat, "#3b2a5e", `opacity="0.38" filter="${flou(8, 0.3)}"`) +
    dessus(derriere) +
    trace(cote, bandes) +
    flancs(devant) + dessus(devant) +
    ovale(x, y, r, r * plat, droit([0, 0, 1, 0.5], clair(couleur, 0.75), [0.4, clair(couleur, 0.25)], [0.7, couleur], [1, clair(couleur, 0.5)])) +
    ovale(x, y + 1.4, r - 9, (r - 9) * plat, ombre(couleur, 0.5)) +
    ovale(x, y + 2.4, r - 10, (r - 10) * plat - 0.6, droit([0, 0, 1, 0.4], clair(plateau, 0.35), plateau, ombre(plateau, 0.22)))
  );
}

/** Fond de studio pastel : lumière derrière la tête, grand rouage ton sur ton, vignette douce. */
export function studio({ teinte = "#a9d0f2", chaud = "#fff4e2", rouageFond = true, terne = 0 } = {}) {
  const t = terne ? terni(teinte, terne) : teinte;
  return (
    `<rect width="512" height="512" fill="${droit([0, 0, 0, 1], clair(t, 0.25), [0.62, t], [0.82, profond(t, 0.36)], [1, profond(t, 0.16)])}"/>` +
    (rouageFond ? trace(dentsDeRouage(256, 214, 196, 24, 16, 0.52) + rond(256, 214, 158), clair(t, 0.55), `fill-rule="evenodd" opacity="0.5"`) : "") +
    ovale(256, 200, 250, 235, radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, chaud, 0.95], [0.45, chaud, 0.5], [1, chaud, 0])) +
    `<rect width="512" height="512" fill="${radial({ x: 0.5, y: 0.45, r: 0.62 }, [0.62, profond(t), 0], [1, profond(t), 0.42])}"/>`
  );
}

// ---------------------------------------------------------------------------------------------------
// 9. Le petit corps. Repère du dessin (512 × 512) : cou vers y = 322, pieds vers y = 452, axe x = 256.
// ---------------------------------------------------------------------------------------------------

/** Jambes et bottes. ecart = distance de chaque pied à l'axe. */
export function jambes({ x = 256, ecart = 27, haut = 404, bas = 446, l = 19, couleur = "#5a6684", bottes = PALETTE.cuirSombre, revers = null }) {
  const une = (s) => {
    const px = x + s * ecart;
    const jambe = boudin([[x + s * ecart * 0.72, haut], [px, bas - 14]], l, l * 0.86);
    // La botte : tige, cheville, bout rond tourné vers l'extérieur, semelle, bride à boucle.
    const X = (v) => px + s * v;
    const contour = [[X(-15), bas - 24], [X(15), bas - 24], [X(15), bas - 11], [X(25), bas - 6], [X(29), bas + 3], [X(24), bas + 10], [X(-12), bas + 10], [X(-19), bas + 5], [X(-15), bas - 8]];
    const pied = courbe(contour);
    return (
      ovale(X(7), bas + 10, 27, 6, "#2a1f52", `opacity="0.5" filter="${flou(3)}"`) +
      etoffe(jambe, couleur, { ...RELIEF.tissu, f: 5 }) +
      etoffe(pied, bottes, { ...RELIEF.cuir, f: 6 }) +
      dans(pied, ligne(`M${n(X(-24))} ${n(bas + 9)}H${n(X(34))}`, ombre(bottes, 0.5), 6) + ligne(`M${n(X(-18))} ${n(bas - 8)}Q${n(X(2))} ${n(bas - 2)} ${n(X(17))} ${n(bas - 12)}`, clair(bottes, 0.3), 4.4)) +
      reflet(X(17) - 3, bas - 1, 6, 2.6, { rot: s * 24, force: 0.45, s: 1.4 }) +
      rivet(X(4), bas - 6, 3) +
      etoffe(cadre(px - 19, bas - 29, 38, 11, 5), revers ?? clair(bottes, 0.18), { ...RELIEF.cuir, f: 5 })
    );
  };
  return une(-1) + une(1);
}

/** Torse. l = demi-largeur d'épaules, t = demi-taille. */
export function torse({ x = 256, l = 62, t = 48, haut = 322, bas = 416, couleur = PALETTE.lin }) {
  return etoffe(courbe(symetrique([[x, haut - 4], [x + l * 0.62, haut], [x + l, haut + 18], [x + l * 0.98, haut + 44], [x + t, bas - 18], [x + t * 0.98, bas], [x, bas + 5]], x)), couleur, { ...RELIEF.tissu, f: 8 });
}

/** Bras : manche de l'épaule jusqu'au coude (ou au poignet), avant-bras nu, revers. `nu` : tout le bras est peau. points = [épaule, coude, poignet]. */
export function bras({ points, r = 17, couleur = PALETTE.lin, peau = null, revers = true, nu = false }) {
  const [a, b, c] = points;
  if (nu) return relief(trace(boudin([a, b, c], r, r * 0.8, r * 0.9), peau), { ...RELIEF.peau, f: 8 });
  if (!peau) return etoffe(boudin([a, b, c], r, r * 0.8, r), couleur, { ...RELIEF.tissu, f: r * 0.5 });
  const L = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const [ux, uy] = [(c[0] - b[0]) / L, (c[1] - b[1]) / L];
  const [mx, my] = [b[0] + ux * r * 0.75, b[1] + uy * r * 0.75];
  return (
    relief(trace(boudin([b, c], r * 0.72, r * 0.64), peau), { ...RELIEF.peau, f: 8 }) +
    etoffe(boudin([a, b], r, r, r * 1.04), couleur, { ...RELIEF.tissu, f: 8 }) +
    (revers ? etoffe(boudin([[mx - uy * r * 0.62, my + ux * r * 0.62], [mx + uy * r * 0.62, my - ux * r * 0.62]], r * 0.38), clair(couleur, 0.25), { ...RELIEF.tissu, f: 5 }) : "")
  );
}

/** Poing fermé sur un manche vertical (dessiné devant le manche). `couleur` = peau ou gant ; s = côté du pouce (-1 gauche). */
export function poing({ x, y, t = 1, rot = 0, couleur, s = -1, matiere = RELIEF.peau }) {
  // Quatre doigts inégaux qui s'enroulent vers la paume ; les creux entre eux se voient, le pouce barre l'index.
  const X = (v) => n(-s * v);
  const doigts = relief(ligne(`M${X(12)} -11.5Q${X(-1)} -15.5 ${X(-10)} -11M${X(15)} -2Q${X(0)} -6 ${X(-12)} -2.5M${X(14)} 7Q${X(0)} 4 ${X(-11)} 6M${X(10.5)} 15.4Q${X(0)} 13 ${X(-8)} 14.4`, couleur, 8.8), { ...matiere, f: 2.5, fc: 0 });
  const creux = ombre(melange(couleur, "#c04a3a", 0.45), 0.36);
  return place(
    x,
    y,
    trace(courbe([[X(-17), -13], [0, -20], [X(17), -14], [X(20), 1], [X(15), 18], [0, 21], [X(-14), 18], [X(-18), 4]].map(([a, b]) => [+a, b])), creux) +
      doigts +
      relief(trace(boudin([[-X(-17), 9], [-X(-16), -8], [-X(-1), -18]].map(([a, b]) => [-a, b]), 7, 5.6), couleur), { ...matiere, f: 2.8 }) +
      ovale(-X(0) + s * 2, -19, 3.4, 2.5, clair(couleur, 0.55), `opacity=".75"`),
    { e: t, rot },
  );
}

/** Cape, dessinée derrière le corps : silhouette [[x, y], …], plis (liste de `meche`), ourlet doré si `or` (élite).
 *  Silhouettes toutes prêtes pour un héros : CAPE_ENTIERE, CAPE_DECHIREE (blessé), avec leurs PLIS_CAPE. */
export function cape(points, plis, couleur, { or = false } = {}) {
  const d = courbe(points);
  return (
    relief(trace(d, droit([0, 0, 0.3, 1], ombre(couleur, 0.3), couleur, clair(couleur, 0.15))) + (or ? dans(d, ligne(d, "#f0b545", 15)) : ""), { ...RELIEF.tissu, f: 10 }) +
    dans(d, trace(plis.map(meche).join(""), ombre(couleur, 0.5), `opacity="0.55" filter="${flou(4, 0.1)}"`) + occlusion("M190 320H322V410H190Z", { s: 14, force: 0.5 }))
  );
}
export const CAPE_ENTIERE = [[200, 330], [256, 318], [312, 330], [352, 376], [386, 428], [368, 440], [340, 430], [312, 446], [270, 438], [226, 450], [186, 438], [148, 456], [116, 436], [74, 440], [96, 418], [126, 372], [160, 342]];
export const CAPE_DECHIREE = [[200, 330], [256, 318], [312, 330], [346, 376], [370, 418, 1], [352, 412, 1], [344, 434, 1], [322, 416, 1], [300, 444, 1], [226, 446, 1], [204, 420, 1], [180, 448, 1], [160, 414, 1], [132, 446, 1], [124, 412, 1], [90, 428, 1], [106, 402], [132, 366], [162, 342]];
export const PLIS_CAPE = [[190, 336, 140, 380, 90, 440, 10], [204, 340, 168, 396, 146, 452, 9], [220, 350, 200, 400, 188, 440, 8], [312, 340, 338, 390, 354, 436, 9]];

/** Col de cape avec capuche rabattue, posé sur les épaules. `fermoir` : svg placé au milieu du col. */
export function col({ x = 256, y = 322, l = 82, couleur, fermoir = "" }) {
  const pts = (m) => symetrique(m.map(([a, b, c]) => (c ? [x + a, y + b, c] : [x + a, y + b])), x);
  const capuche = courbe(pts([[0, -36], [46, -30], [l * 0.88, -12], [l * 0.94, 12], [l * 0.7, 26], [0, 22]]));
  const devant = courbe(pts([[0, 2], [38, -2], [l * 0.8, 0], [l, 20], [l * 0.84, 33], [44, 31], [18, 37], [0, 41]]));
  const plis = [[-60, 4, -52, 20, -58, 34, 5], [-34, 6, -26, 22, -30, 36, 5], [34, 6, 26, 22, 30, 36, 5], [62, 4, 54, 20, 60, 34, 5]].map(([a, b, c, d, e, g, w]) => [x + a, y + b, x + c, y + d, x + e, y + g, w]);
  return (
    etoffe(capuche, ombre(couleur, 0.12), { ...RELIEF.tissu, f: 8 }) +
    trace(devant, "#2a1f52", `opacity="0.4" filter="${flou(4)}" transform="translate(3 7)"`) +
    etoffe(devant, clair(couleur, 0.06), { ...RELIEF.tissu, f: 8 }) +
    dans(devant, trace(plis.map(meche).join(""), ombre(couleur, 0.5), `opacity="0.4" filter="${flou(2.5, 0.2)}"`) + ovale(x, y - 4, l * 0.7, 22, "#2a1f52", `opacity="0.55" filter="${flou(6)}"`)) +
    fermoir
  );
}

// ---------------------------------------------------------------------------------------------------
// 10. États : élite et blessé (à reprendre tels quels pour tous les héros)
// ---------------------------------------------------------------------------------------------------

/** Auréole d'élite : un anneau de rouage en or, derrière la tête, et sa lumière. Se voit à 40 px. */
export function aureole({ x = 256, y = 196, r = 146, accent = "#ffd873", metal: m = "#f6bd45", dents = 16 } = {}) {
  let rayons = "";
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + 0.224;
    const [c, q] = [Math.cos(a), Math.sin(a)];
    const [r1, r2, w] = [r + 20, r + (i % 2 ? 44 : 62), 5];
    rayons += `M${n05(x + c * r1 - q * w)} ${n05(y + q * r1 + c * w)}L${n05(x + c * r2)} ${n05(y + q * r2)}L${n05(x + c * r1 + q * w)} ${n05(y + q * r1 - c * w)}Z`;
  }
  return (
    ovale(x, y, r + 96, r + 96, radial({ x: 0.5, y: 0.5, r: 0.5 }, [0.3, "#fff6cf", 0.95], [0.62, accent, 0.6], [1, accent, 0])) +
    trace(rayons, "#fffbe6", `opacity="0.9"`) +
    relief(trace(dentsDeRouage(x, y, r + 4, 12, dents) + rond(x, y, r - 12), poli(m), 'fill-rule="evenodd"'), { ...RELIEF.metal, f: 3 })
  );
}

/** Étincelles à quatre branches : [[x, y, taille], …]. */
export const etincelles = (liste, couleur = "#fffdf0") =>
  trace(liste.map(([x, y, t]) => `M${n(x)} ${n(y - t)}Q${n(x + t * 0.12)} ${n(y - t * 0.12)} ${n(x + t)} ${n(y)}Q${n(x + t * 0.12)} ${n(y + t * 0.12)} ${n(x)} ${n(y + t)}Q${n(x - t * 0.12)} ${n(y + t * 0.12)} ${n(x - t)} ${n(y)}Q${n(x - t * 0.12)} ${n(y - t * 0.12)} ${n(x)} ${n(y - t)}Z`).join(""), couleur);

/** Bandage autour du front, noué sur le côté : la marque « blessé » de tous les héros. Repère du dessin, à poser
 *  dans le calque « blessure » ; mêmes x, y, e, rot que la tête. y0 = hauteur sur le front. */
export function bandage({ x = 256, y = 214, e = 1, rot = 0, y0 = -44, l = 104, h = 29, noeud = -1 }) {
  const B = PALETTE.bandage;
  const R = { ...RELIEF.tissu, f: 5, o: "#8a6fa8" };
  const bande = courbe([[-l, y0 + 14], [-l * 0.62, y0 - 6], [0, y0 - 14], [l * 0.62, y0 - 6], [l, y0 + 14], [l * 0.98, y0 + 12 + h], [l * 0.6, y0 - 6 + h], [0, y0 - 13 + h], [-l * 0.6, y0 - 6 + h], [-l * 0.98, y0 + 12 + h]]);
  const N = noeud * (l - 2);
  const pan = (dx, dy, w) => meche([N, y0 + 28, N + noeud * dx * 0.55, y0 + 28 + dy * 0.35, N + noeud * dx, y0 + 28 + dy, w]);
  return place(
    x,
    y,
    trace(bande, "#6b2f4a", `opacity="0.4" filter="${flou(3)}" transform="translate(1 6)"`) +
      relief(trace(pan(34, 52, 9) + pan(48, 26, 8), ombre(B, 0.06)), R) +
      relief(trace(bande, B), R) +
      ligne(`M${-l * 0.9} ${y0 + 22}Q-20 ${y0 - 12} ${l * 0.55} ${y0 + 20}M${-l * 0.5} ${y0 + 20}Q20 ${y0 - 10} ${l * 0.92} ${y0 + 18}`, "#c9b6c4", 2, `opacity="0.8"`) +
      relief(ovale(N, y0 + 29, 11, 13, B), R),
    { e, rot },
  );
}
/** Pansement en croix ou simple, sur la joue ou la tenue. */
export const pansement = (x, y, { l = 32, h = 13, rot = -18 } = {}) =>
  place(x, y, ovale(1, 3, l * 0.52, h * 0.55, "#7a3040", `opacity="0.35" filter="${flou(2)}"`) + relief(trace(cadre(-l / 2, -h / 2, l, h, h * 0.45), "#f7d9b0"), { ...RELIEF.petit, f: 1.5 }) + trace(cadre(-l * 0.16, -h * 0.36, l * 0.32, h * 0.72, 2), "#fffaf0"), { rot });

// ---------------------------------------------------------------------------------------------------
// 11. Équipement
// ---------------------------------------------------------------------------------------------------

/** Épaulière : une coquille de métal à côtes, bord riveté, bossette au sommet. s = côté (-1 gauche, 1 droite). */
export function epauliere({ x, y, t = 1, s = 1, couleur = PALETTE.laiton, bord = null }) {
  const coque = courbe([[-30, 13], [-28, -8], [-14, -25], [0, -29], [14, -25], [28, -8], [30, 13], [0, 22]]);
  const rebord = courbe([[-36, 8, 1], [0, 18], [36, 8, 1], [37, 19], [0, 30], [-37, 19]]);
  const cotes = "M-7 -27Q-20 -8 -19 17M7 -27Q20 -8 19 17M0 -28V20";
  return place(
    x,
    y,
    metal(coque, { couleur, f: 8, axe: [0.1, 0, 0.7, 1] }) +
      dans(coque, ligne(cotes, ombre(melange(couleur, "#a5401c", 0.4), 0.3), 2.6, 'opacity=".55"') + ligne(cotes, "#fff6d8", 1.2, 'opacity=".7" transform="translate(-2)"')) +
      reflet(-15, -9, 4.5, 8, { rot: 24, force: 0.8, s: 1.4 }) +
      metal(rebord, { couleur: bord ?? clair(couleur, 0.2), f: 3 }) +
      [[-27, 17], [0, 24], [27, 17]].map(([a, b]) => rivet(a, b, 2.6, clair(couleur, 0.3))).join("") +
      metal(rond(0, -27, 6), { couleur: bord ?? couleur, f: 3 }),
    { e: t, rot: s * 24 },
  );
}

/** Éclair de plastique translucide, une pièce de figurine. t = 1 : 90 de haut, pointe en bas. `tranche` : couleur
 *  de l'épaisseur (orangée par défaut ; un bleu profond pour un éclair bleu). */
export const eclair = ({ x, y, t = 1, rot = 0, couleur = "#ffdd3c", tranche = melange(couleur, "#ff7a1c", 0.55), halo = 0.6 }) =>
  place(
    x,
    y,
    (halo ? ovale(0, 0, 46, 60, radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, clair(couleur, 0.4), halo], [1, couleur, 0])) : "") +
      trace("M6 -46L-24 6L-5 5L-14 46L25 -9L6 -8L22 -46Z", tranche, `stroke="${tranche}" stroke-width="7" transform="translate(2.5 3)"`) +
      relief(trace("M6 -46L-24 6L-5 5L-14 46L25 -9L6 -8L22 -46Z", droit([0, 0, 0.4, 1], clair(couleur, 0.85), [0.5, couleur], melange(couleur, tranche, 0.6)), `stroke="${couleur}" stroke-width="5"`), { ...RELIEF.petit, o: ombre(tranche, 0.3), f: 3 }),
    { e: t, rot },
  );
/** Arc électrique qui passe par les points : ligne brisée blanche dans un halo. */
export function arc(points, { couleur = "#8fe3ff", e = 3.4 } = {}) {
  const d = `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;
  return ligne(d, couleur, e * 3.2, `opacity="0.55" filter="${flou(3.5, 0.3)}"`) + ligne(d, clair(couleur, 0.3), e * 1.5) + ligne(d, "#ffffff", e * 0.7);
}

/** Nuage de ouate : boules [[x, y, r], …] fondues en une seule masse, éclairées par le dessus. Varier les rayons
 *  (du simple au triple). Les boules ne font que la silhouette : à l'intérieur, la lumière est peinte par bosses
 *  très floues et quelques volutes. `corps`, `fil` : voir vapeur(). `reglage` corrige le relief d'ensemble. */
export const nuage = (boules, couleur = "#c9c6ee", { f = 12, haut = "#ffffff", reglage = {}, corps = "", fil = "" } = {}) => {
  // une volute (fil) se passe de découpe : ses lumières restent dans le corps, et le chemin n'est écrit qu'une fois
  const dedans = fil ? (_, contenu) => contenu : dans;
  const d = corps + boules.map(([x, y, r]) => rond(x, y, r)).join("");
  const rMax = Math.max(...boules.map((b) => b[2]));
  const y0 = Math.min(...boules.map(([, y, r]) => y - r));
  const y1 = Math.max(...boules.map(([, y, r]) => y + r));
  const grosses = boules.filter(([, , r]) => r > rMax * 0.55);
  // Chaque grosse boule porte une lumière en haut à gauche et un creux dessous, fondus dans la masse.
  const creux = grosses.map(([x, y, r]) => ovale(x + r * 0.2, y + r * 0.62, r * 0.72, r * 0.3, ombre(couleur, 0.2))).join("");
  const bosses = grosses.map(([x, y, r]) => ovale(x - r * 0.14, y - r * 0.3, r * 0.66, r * 0.46, haut)).join("");
  const volutes = grosses.filter((_, i) => i % 2 === 0).map(([x, y, r]) => `M${n(x - r * 0.5)} ${n(y + r * 0.1)}Q${n(x - r * 0.2)} ${n(y + r * 0.62)} ${n(x + r * 0.34)} ${n(y + r * 0.34)}`).join("");
  return (
    relief(trace(d, droit([0, y0, 0, y1], melange(couleur, haut, 0.62), [0.55, couleur], [1, ombre(couleur, 0.1)])), { f, o: "#4b3fa0", fo: 0.55, l: "#ffffff", fl: 0.75, c: "#ffffff", fc: 0.5, ec: 2, ...reglage }) +
    dedans(d, groupe(creux, `opacity=".4" filter="${flou(rMax * 0.22, 0.2)}"`) + groupe(bosses + (fil ? ligne(fil, haut, rMax * 0.5, `transform="translate(${n(-rMax * 0.2)} ${n(-rMax * 0.3)})"`) : ""), `opacity=".72" filter="${flou(rMax * 0.2, 0.2)}"`) + (rMax > 13 && !fil ? ligne(volutes, haut, Math.max(1.6, rMax * 0.07), `opacity=".6" filter="${flou(rMax * 0.04, 0.2)}"`) : ""))
  );
};

/** Lunettes d'atelier relevées, posées dans les cheveux ou sur les yeux. Repère du visage. */
export const lunettes = ({ x = 256, y = 214, e = 1, rot = 0, y0 = -66, ecart = 34, r = 27, verre = "#7fd6e8", sangle = PALETTE.cuirSombre }) =>
  place(
    x,
    y,
    etoffe(courbe([[-106, y0 + 18], [-60, y0 - 4], [0, y0 - 10], [60, y0 - 4], [106, y0 + 18], [106, y0 + 32], [60, y0 + 12], [0, y0 + 6], [-60, y0 + 12], [-106, y0 + 32]]), sangle, { ...RELIEF.cuir, f: 3 }) +
      metal(cadre(-ecart, y0 - 5, ecart * 2, 10, 4), { f: 3 }) +
      [-1, 1].map((s) => trace(rond(s * ecart, y0 + 5, r), "#4a2338", `opacity="0.35" filter="${flou(3)}"`) + metal(rond(s * ecart, y0, r) + rond(s * ecart, y0, r - 8), { f: 3, plus: 'fill-rule="evenodd"' }) + trace(rond(s * ecart, y0, r - 7), radial({ x: 0.65, y: 0.8, r: 0.9 }, clair(verre, 0.7), verre, ombre(verre, 0.5))) + ovale(s * ecart - 6, y0 - 7, 7, 4.5, "#ffffff", `opacity="0.9" transform="rotate(-32 ${s * ecart - 6} ${y0 - 7})"`)).join(""),
    { e, rot },
  );

/** Main ouverte, doigts écartés. rot = 0 : doigts vers le haut ; s = côté du pouce. */
export const main = ({ x, y, t = 1, rot = 0, s = 1, couleur, matiere = RELIEF.peau }) =>
  place(
    x,
    y,
    // auriculaire, annulaire, majeur, index, puis la paume et le pouce ; un pli dans la paume
    relief(ligne(`M${-s * 10} -4Q${-s * 17} -12 ${-s * 21} -20M${-s * 5} -8Q${-s * 9} -22 ${-s * 11} -31M${s * 1.5} -9L${s * 1} -36M${s * 8} -7Q${s * 11} -20 ${s * 14} -30`, couleur, 8.6) + trace(courbe([[-s * 14, -6], [-s * 2, -13], [s * 12, -9], [s * 14, 4], [s * 7, 14], [-s * 7, 14], [-s * 14, 5]]), couleur) + ligne(`M${s * 7} 6Q${s * 19} 1 ${s * 25} -10`, couleur, 9.6), { ...matiere, f: 3 }) +
      ligne(`M${-s * 9} -2Q${s * 2} 2 ${s * 8} -4`, ombre(melange(couleur, "#c04a3a", 0.45), 0.25), 1.8, 'opacity=".45"'),
    { e: t, rot },
  );

/** Câble ou fil : d = chemin ouvert. */
export const cable = (d, couleur = PALETTE.cuivre, e = 5) =>
  ligne(d, "#3a1a40", e, `opacity=".28" transform="translate(2 4)" filter="${flou(2.2, 0.2)}"`) + ligne(d, ombre(melange(couleur, "#8a2c1c", 0.3), 0.2), e) + ligne(d, couleur, e * 0.72, `transform="translate(${n(-e * 0.08)} ${n(-e * 0.12)})"`) + ligne(d, clair(couleur, 0.75), e * 0.22, `transform="translate(${n(-e * 0.2)} ${n(-e * 0.26)})"`);

/** Tresse épaisse le long des points : brins croisés sur un fond sombre, bout en pinceau, perle. */
export function tresse(points, { r = 15, couleur, brins = 10, perle = PALETTE.laiton, bout = 28 } = {}) {
  const s = epine(points, 24);
  const longueur = s.reduce((somme, p, i) => (i ? somme + Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y) : 0), 0);
  const pas = longueur / brins;
  const R = { ...RELIEF.cheveux, f: 3 };
  const d = ["", ""]; // les brins de gauche, puis ceux de droite par-dessus
  for (let i = 0; i < brins; i += 1) {
    const p = s[Math.round(((i + 0.3) / brins) * (s.length - 1))];
    const c = i % 2 ? 1 : -1;
    const [tx, ty] = [p.ny, -p.nx];
    const k = 1 - 0.2 * (i / brins);
    const pt = (dn, dt) => `${n05(p.x + p.nx * dn * k + tx * dt)} ${n05(p.y + p.ny * dn * k + ty * dt)}`;
    d[i % 2] += `M${pt(c * r * 0.6, -pas * 0.2)}Q${pt(c * r * 0.55, pas * 0.5)} ${pt(-c * r * 0.3, pas * 0.95)}`;
  }
  const z = s[s.length - 1];
  const [tx, ty] = [z.ny, -z.nx];
  const m = (k, l) => meche([z.x - tx * 4, z.y - ty * 4, z.x + tx * l * 0.5 + z.nx * k * 7, z.y + ty * l * 0.5 + z.ny * k * 7, z.x + tx * l - z.nx * k * 2, z.y + ty * l - z.ny * k * 2, r * 0.6]);
  return (
    trace(boudin(points, r * 0.7, r * 0.6), ombre(couleur, 0.42)) +
    relief(trace(m(1, bout * 0.86), couleur) + trace(m(-1, bout), couleur), R) +
    d.map((brin) => relief(ligne(brin, clair(couleur, 0.06), pas * 1.5), R)).join("") +
    (perle ? metal(cadre(z.x - r * 0.75, z.y - 7, r * 1.5, 13, 5), { couleur: perle, f: 3 }) : "")
  );
}

/** Jupe ou tunique à plis : de y0 (demi-largeur l0) à y1 (demi-largeur l1). */
export function jupe({ x = 256, y0 = 388, y1 = 432, l0 = 42, l1 = 62, couleur, plis = 7, ourlet = null }) {
  const bas = [];
  for (let i = plis; i >= 0; i -= 1) bas.push([x - l1 + (2 * l1 * i) / plis, y1 + (i % 2 ? 5 : -2) + Math.sin((i / plis) * Math.PI) * 5]);
  const d = courbe([[x - l0, y0, 1], [x, y0 - 3], [x + l0, y0, 1], ...bas]);
  let ombres = "";
  let clairs = "";
  for (let i = 1; i < plis; i += 1) {
    const [a, b] = [x - l0 + (2 * l0 * i) / plis, x - l1 + (2 * l1 * i) / plis];
    if (i % 2) clairs += `M${n(a)} ${y0 + 6}L${n(b)} ${y1 + 2}`;
    else ombres += `M${n(a)} ${y0}L${n(b)} ${y1 + 4}`;
  }
  return (
    etoffe(d, couleur, { ...RELIEF.tissu, f: 8 }) +
    dans(d, (ourlet ? ligne(courbe(bas, { ferme: false }), ourlet, 9) : "") + ligne(ombres, ombre(couleur, 0.55), 6, `opacity=".5" filter="${flou(2.2, 0.2)}"`) + ligne(clairs, clair(couleur, 0.7), 5, `opacity=".4" filter="${flou(2.2, 0.2)}"`))
  );
}

/** Plume : de la racine [x, y], longueur l, inclinée de rot (0 = vers le haut). */
export const plume = (x, y, { l = 60, rot = 0, couleur = "#fff3dc", pointe = "#e0662c" } = {}) =>
  place(x, y, relief(trace(courbe([[0, 4, 1], [-l * 0.15, -l * 0.35], [-l * 0.13, -l * 0.72], [2, -l, 1], [l * 0.15, -l * 0.66], [l * 0.12, -l * 0.3]]), droit([0, 1, 0, 0], couleur, [0.55, couleur], [0.62, pointe], [1, ombre(pointe, 0.15)])), { ...RELIEF.tissu, f: 3 }) + ligne(`M0 6L1 ${n(-l * 0.86)}`, ombre(couleur, 0.35), 1.6, 'opacity=".6"'), { rot });

/** Gantelet de métal, main ouverte. x, y = poignet ; rot = 0 : doigts vers le haut ; s = côté du pouce. */
export const gantelet = ({ x, y, t = 1, rot = 0, s = 1, couleur = "#d06a3a", manchette = PALETTE.laiton }) =>
  place(
    x,
    y,
    metal("M-13 26L-17 -4Q0 -12 17 -4L13 26Q0 32 -13 26Z", { couleur, f: 3, axe: [0, 0, 1, 0.1] }) +
      main({ x: 0, y: -21, s, t: 1.1, couleur, matiere: { ...RELIEF.metal, fl: 0.8 } }) +
      metal("M-19 -9Q0 -16 19 -9L18 0Q0 -7 -18 0Z", { couleur: manchette, f: 3 }) +
      metal("M-15 20Q0 26 15 20L14 29Q0 35 -14 29Z", { couleur: manchette, f: 3 }) +
      rivet(0, -21, 6.5, "#ffd23a"),
    { e: t, rot },
  );

// ---------------------------------------------------------------------------------------------------
// 12. Objets
// ---------------------------------------------------------------------------------------------------

/** Montre à gousset. Centre du boîtier en x;y ; r = rayon ; h, m = angles des aiguilles en degrés (0 = midi). */
export function montre({ x, y, r = 24, rot = 0, h = -60, m = 60, couleur = PALETTE.laiton, chaine = null }) {
  const main = (a, l, e) => ligne(`M0 0L${n(Math.sin((a * Math.PI) / 180) * l)} ${n(-Math.cos((a * Math.PI) / 180) * l)}`, "#3a2350", e);
  return (
    (chaine ? ligne(chaine, ombre(couleur, 0.3), r * 0.2, `stroke-dasharray="${n(r * 0.12)} ${n(r * 0.24)}"`) + ligne(chaine, clair(couleur, 0.3), r * 0.12, `stroke-dasharray="${n(r * 0.12)} ${n(r * 0.24)}"`) : "") +
    place(
      x,
      y,
      metal(rond(0, -r * 1.42, r * 0.3) + rond(0, -r * 1.42, r * 0.15), { couleur, f: 1.5, plus: 'fill-rule="evenodd"' }) +
        metal(cadre(-r * 0.16, -r * 1.24, r * 0.32, r * 0.34, r * 0.08), { couleur, f: 1.5 }) +
        metal(rond(0, 0, r), { couleur, f: 3 }) +
        trace(rond(0, 0, r * 0.76), radial({ x: 0.4, y: 0.3, r: 0.8 }, "#fffef8", "#f6ead4", "#d3bfb8")) +
        ligne([0, 90, 180, 270].map((a) => `M${n(Math.sin((a * Math.PI) / 180) * r * 0.66)} ${n(Math.cos((a * Math.PI) / 180) * r * 0.66)}L${n(Math.sin((a * Math.PI) / 180) * r * 0.54)} ${n(Math.cos((a * Math.PI) / 180) * r * 0.54)}`).join(""), "#7d5a72", r * 0.08) +
        main(h, r * 0.36, r * 0.12) + main(m, r * 0.54, r * 0.08) + rivet(0, 0, r * 0.1, couleur) +
        reflet(-r * 0.28, -r * 0.36, r * 0.3, r * 0.15, { rot: -35, force: 0.85, s: 0.8 }),
      { rot },
    )
  );
}

/** Fiole de verre bouchée de liège, remplie de lumière. x;y = centre de la panse, r son rayon. */
export function fiole({ x, y, r = 18, rot = 0, couleur = "#7fe0d0", niveau = 0.1 }) {
  const verre = `M${n(-r * 0.32)} ${n(-r * 1.7)}V${n(-r * 0.92)}A${n(r)} ${n(r)} 0 1 0 ${n(r * 0.32)} ${n(-r * 0.92)}V${n(-r * 1.7)}Z`;
  return place(
    x,
    y,
    etoffe(cadre(-r * 0.36, -r * 2.05, r * 0.72, r * 0.5, r * 0.14), "#c99263", { ...RELIEF.cuir, f: 3 }) +
      trace(verre, radial({ x: 0.5, y: 0.6, r: 0.6 }, [0, "#ffffff", 0.35], [0.8, clair(couleur, 0.6), 0.5], [1, "#ffffff", 0.9])) +
      // le liquide reste à l'horizontale, même si la fiole penche
      dans(verre, place(0, 0, `<rect x="${n(-r * 1.2)}" y="${n(-r * niveau)}" width="${n(2.4 * r)}" height="${n(r * (1.05 + niveau))}" fill="${radial({ x: 0.5, y: 0.8, r: 0.8 }, clair(couleur, 0.85), couleur, ombre(couleur, 0.25))}"/>` + ovale(0, -r * niveau, r * 1.02, r * 0.14, clair(couleur, 0.6)), { rot: -rot })) +
      metal(cadre(-r * 0.42, -r * 1.16, r * 0.84, r * 0.2, r * 0.08), { f: 1.5 }) +
      reflet(-r * 0.46, -r * 0.2, r * 0.13, r * 0.42, { rot: 16, force: 0.95, s: 0.8 }) + reflet(r * 0.42, r * 0.44, r * 0.1, r * 0.2, { rot: 38, force: 0.6, s: 0.8 }),
    { rot },
  );
}

// ---------------------------------------------------------------------------------------------------
// 13. Décor : un diorama de modéliste, tout en formes rondes
// ---------------------------------------------------------------------------------------------------

export const RELIEF_PIERRE = { f: 8, o: "#4a3a78", fo: 0.55, l: "#fffaf0", fl: 0.6, c: "#e6f0ff", fc: 0.35, ec: 1.8 };

/** Rocher poli : contour [[x, y], …], facette claire sur le dessus. */
export function rocher(points, couleur = "#b9b3cc", { f = 8 } = {}) {
  const d = courbe(points, { souplesse: 0.7 });
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return (
    relief(trace(d, droit([0.1, 0, 0.5, 1], clair(couleur, 0.45), [0.45, couleur], ombre(couleur, 0.3))), { ...RELIEF_PIERRE, f }) +
    dans(d, ovale(x0 + (x1 - x0) * 0.36, y0 + (y1 - y0) * 0.1, (x1 - x0) * 0.36, (y1 - y0) * 0.24, "#ffffff", `opacity=".4" filter="${flou(5, 0.4)}"`))
  );
}

/** Colonne cannelée. x;y = milieu du pied, h = hauteur, r = demi-largeur. `cassee` : sommet brisé, sans chapiteau. */
export function colonne({ x, y, h, r = 20, couleur = "#f1e4d2", cassee = false, base = true }) {
  const O = ombre(melange(couleur, "#a06a8a", 0.4), 0.3);
  const fut = droit([0, 0, 1, 0], ombre(couleur, 0.12), [0.22, clair(couleur, 0.6)], [0.5, couleur], [0.86, O], [0.95, melange(O, "#cfe0ff", 0.5)], [1, O]);
  const haut = y - h;
  const d = cassee
    ? `M${n(x - r)} ${n(y)}V${n(haut + r * 0.5)}L${n(x - r * 0.62)} ${n(haut - r * 0.1)}L${n(x - r * 0.2)} ${n(haut + r * 0.45)}L${n(x + r * 0.2)} ${n(haut - r * 0.3)}L${n(x + r * 0.62)} ${n(haut + r * 0.7)}L${n(x + r)} ${n(haut + r * 0.9)}V${n(y)}Z`
    : `M${n(x - r)} ${n(y)}L${n(x - r * 0.88)} ${n(haut)}H${n(x + r * 0.88)}L${n(x + r)} ${n(y)}Z`;
  const cannelures = [-0.62, -0.24, 0.16, 0.54].map((k) => `M${n(x + k * r)} ${n(y - 4)}V${n(haut + (cassee ? r * 1.1 : 6))}`).join("");
  const dalle = (yy, l, e) => relief(trace(cadre(x - l, yy, l * 2, e, Math.min(5, e * 0.35)), fut), { ...RELIEF_PIERRE, f: 3 });
  return (
    trace(d, fut) +
    ligne(cannelures, O, r * 0.09, 'opacity=".45"') + ligne(cannelures, "#ffffff", r * 0.05, `opacity=".6" transform="translate(${n(r * 0.09)})"`) +
    (cassee ? trace(`M${n(x - r)} ${n(haut + r * 0.5)}L${n(x - r * 0.62)} ${n(haut - r * 0.1)}L${n(x - r * 0.2)} ${n(haut + r * 0.45)}L${n(x + r * 0.2)} ${n(haut - r * 0.3)}L${n(x + r * 0.62)} ${n(haut + r * 0.7)}L${n(x + r)} ${n(haut + r * 0.9)}L${n(x + r * 0.5)} ${n(haut + r * 1.05)}L${n(x + r * 0.1)} ${n(haut + r * 0.25)}L${n(x - r * 0.3)} ${n(haut + r * 0.85)}Z`, clair(couleur, 0.75)) : dalle(haut - r * 0.3, r * 1.08, r * 0.36) + dalle(haut - r * 0.66, r * 1.36, r * 0.42)) +
    (base ? dalle(y - r * 0.46, r * 1.2, r * 0.36) + dalle(y - r * 0.18, r * 1.42, r * 0.42) : "")
  );
}

/** Colline bombée : ligne de crête [[x, y], …] fermée vers le bas à y = bas. */
export function colline(crete, bas, couleur, { f = 18, haut = clair(couleur, 0.4) } = {}) {
  const [a, z] = [crete[0], crete[crete.length - 1]];
  const d = `${courbe(crete, { ferme: false })}V${bas}H${a[0]}Z`;
  const y0 = Math.min(...crete.map((p) => p[1]));
  return relief(trace(d, droit([0, y0, 0, bas], haut, [0.4, couleur], ombre(couleur, 0.12)), `data-z="${n(z[0])}"`), { ...RELIEF.tissu, f, o: ombre(couleur, 0.5), fo: 0.35, fl: 0.45, fc: 0 });
}

/** Arbre de modéliste : tronc et boules de feuillage. x;y = pied, t = 1 pour 120 de haut. */
export const arbre = ({ x, y, t = 1, couleur = "#7ccb8a", tronc = "#a8734e", haut = "#f4ffd2" }) =>
  place(
    x,
    y,
    ovale(4, 2, 34, 7, "#2a2f62", `opacity=".3" filter="${flou(3.4)}"`) +
      relief(trace("M-9 2Q-5 -20 -6 -52H7Q5 -20 11 2Q0 7 -9 2Z", tronc), { ...RELIEF.cuir, f: 5 }) +
      nuage([[-24, -56, 18], [24, -54, 17], [-30, -76, 17], [30, -74, 16], [-14, -96, 21], [17, -94, 19], [0, -70, 28]], couleur, { haut, f: 8 }),
    { e: t },
  );

/** Touffes d'herbe dodue : [[x, y, taille], …]. */
export const herbes = (liste, couleur = "#7cc47f") =>
  relief(trace(liste.map(([x, y, t]) => [[-0.5, -0.75, -1.1], [0, -1, -0.25], [0.45, -0.8, 0.75]].map(([a, h, b]) => meche([x + a * t * 0.2, y + 1, x + a * t * 0.62, y + h * t * 0.5, x + b * t, y + h * t, t * 0.17])).join("")).join(""), couleur), { ...RELIEF.petit, f: 1.5, o: ombre(couleur, 0.6) });

/** Ombre portée au sol. */
export const auSol = (x, y, rx, ry = rx * 0.2, force = 0.4) => ovale(x, y, rx, ry, "#33265e", `opacity="${force}" filter="${flou(Math.max(3, ry * 0.5), 0.5)}"`);

/** Silhouette de dragon en vol vers la gauche, environ 200 × 120 autour de 100;60. Deux formes : ailes, corps. */
export const DRAGON = {
  ailes:
    courbe([[92, 74, 1], [84, 40], [98, 4, 1], [132, -8], [178, -2, 1], [160, 18], [156, 40, 1], [140, 40], [134, 60, 1], [120, 60], [116, 80, 1]]) +
    courbe([[90, 74, 1], [74, 50], [76, 16, 1], [54, 8], [28, -14, 1], [36, 14], [28, 32, 1], [44, 34], [48, 50, 1], [64, 52]]),
  corps:
    boudin([[78, 78], [104, 80], [130, 90]], 14, 10, 17) + boudin([[84, 78], [62, 72], [50, 54]], 12, 8, 9) +
    courbe([[58, 46], [48, 38], [34, 44], [18, 50], [12, 56], [18, 62], [34, 62], [48, 64], [58, 58]]) +
    meche([48, 46, 60, 34, 78, 28, 5]) + meche([54, 52, 68, 43, 84, 42, 4.6]) +
    meche([126, 88, 166, 108, 204, 76, 11]) + courbe([[204, 86, 1], [217, 76], [214, 54, 1], [195, 70], [197, 84, 1]].reverse()) +
    boudin([[122, 94], [134, 104], [148, 104]], 6, 3.5) + boudin([[86, 90], [92, 102], [104, 104]], 5, 3),
};

/** Mousse dodue : grosses boules [[x, y, r], …], piquées de plus petites pour casser le côté ballon. */
export const mousse = (liste, couleur = "#86c25a") =>
  nuage(liste.flatMap(([x, y, r], i) => [[x, y, r], [x + r * (i % 2 ? 0.75 : -0.6), y - r * 0.55, r * 0.5], [x + r * (i % 2 ? -0.5 : 0.7), y + r * 0.6, r * 0.42]]), couleur, { f: 5, haut: "#eafbae", reglage: { o: "#1f5a52", fo: 0.55, fl: 0.45, fc: 0 } });

/** Bulle de savon (ou de sommeil). */
export const bulle = (x, y, r, couleur = "#bfe9ff") =>
  ovale(x, y, r, r, radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffffff", 0.12], [0.72, couleur, 0.28], [0.94, couleur, 0.75], [1, "#ffffff", 0.95])) + ovale(x - r * 0.38, y - r * 0.42, r * 0.26, r * 0.16, "#ffffff", `transform="rotate(-38 ${n(x - r * 0.38)} ${n(y - r * 0.42)})"`) + ovale(x + r * 0.42, y + r * 0.46, r * 0.12, r * 0.08, "#ffffff", 'opacity=".8"');

// ---------------------------------------------------------------------------------------------------
// 14. Une galerie de gens : visages, âges, peaux
// ---------------------------------------------------------------------------------------------------

/** Demi-contours de visage, à passer à tete({ forme }). Avec la taille des yeux et `e`, c'est ce qui change vraiment
 *  quelqu'un : un maigre n'est pas un rond en plus petit. */
export const VISAGES = {
  long: [[0, -110], [46, -100], [76, -60], [84, -4], [81, 44], [64, 86], [32, 113], [0, 121]],
  rond: [[0, -102], [60, -90], [99, -46], [109, 8], [104, 54], [80, 88], [42, 106], [0, 110]],
  carre: [[0, -104], [58, -94], [92, -50], [96, 4], [95, 52], [85, 86], [50, 110], [0, 115]],
  coeur: [[0, -106], [58, -94], [94, -50], [98, 0], [86, 44], [60, 80], [26, 105], [0, 111]],
  vieux: [[0, -106], [54, -96], [86, -54], [92, 0], [91, 46], [80, 84], [44, 108], [0, 113]],
};

export const CHEVEUX_NOIRS = { o: "#0b0720", l: "#9fb2ff", fl: 0.55, c: "#c9d6ff", fc: 0.7 };
export const CHEVEUX_BLANCS = { o: "#6c62a4", fo: 0.6, l: "#ffffff", fl: 0.8, c: "#ffffff", fc: 0.7 };
/** Relief des peaux brunes et noires : ombre prune, lumière dorée, contre-jour franc (sinon le modelé disparaît). */
export const PEAU_SOMBRE = { ...RELIEF.peau, o: "#3a1430", fo: 0.5, l: "#ffd9a8", fl: 0.5, c: "#ffd8c0", fc: 0.55 };

/** Traits de l'âge, à glisser dans `dessous` (ou `dessus`) de tete(). Chaque élément est facultatif :
 *    front   nombre de rides, yF leur hauteur     poches   sous les yeux      pattes   au coin des yeux
 *    sillons du nez à la bouche                   force    0 à 1             ecart, y  position des yeux */
export function rides({ peau, tour = 0, front = 0, yF = -50, poches = true, pattes = true, sillons = true, force = 0.6, ecart = 42, y = 20, w = 24, sy = 0 }) {
  const c = ombre(melange(peau, "#b0463c", 0.45), 0.3);
  let fines = "";
  let molles = "";
  for (let i = 0; i < front; i += 1) fines += `M${n(tour - 34 + i * 5)} ${n(yF + i * 11)}Q${n(tour)} ${n(yF - 6 + i * 11)} ${n(tour + 34 - i * 5)} ${n(yF + i * 11)}`;
  for (const s of [-1, 1]) {
    const X = (v) => n(tour + s * v);
    if (pattes) fines += `M${X(ecart + w + 7)} ${y - 1}L${X(ecart + w + 18)} ${y - 6}M${X(ecart + w + 7)} ${y + 7}L${X(ecart + w + 17)} ${y + 9}`;
    if (poches) molles += `M${X(ecart - w * 0.8)} ${y + 32}Q${X(ecart)} ${y + 43} ${X(ecart + w * 0.8)} ${y + 31}`;
    if (sillons) molles += `M${X(17)} ${45 + sy}Q${X(33)} ${54 + sy} ${X(35)} ${73 + sy}`;
  }
  return (fines ? ligne(fines, c, 2.4, `opacity="${n3(force * 0.75)}"`) : "") + (molles ? ligne(molles, c, 4, `opacity="${n3(force * 0.7)}" filter="${flou(1.4, 0.2)}"`) + ligne(molles, clair(peau, 0.6), 2, `opacity="${n3(force * 0.5)}" transform="translate(0 4)" filter="${flou(0.8, 0.2)}"`) : "");
}

/** Chevelure d'un seul tenant, lissée : une silhouette pleine, creusée de sillons (chemins ouverts) et de lumières.
 *  Pour les coiffures tirées, plaquées, les chignons ; cheveux() reste l'outil des coiffures en mèches. */
export function chevelure({ x = 256, y = 214, e = 1, rot = 0, couleur, masse, sillons = "", matiere = {}, f = 12, creux = 0.5, eclat = 0.4 }) {
  const d = typeof masse === "string" ? masse : courbe(masse);
  return place(
    x,
    y,
    relief(trace(d, radial({ x: 0.34, y: 0.16, r: 0.95 }, clair(couleur, 0.2), couleur, ombre(couleur, 0.35))), { ...RELIEF.cheveux, ...matiere, f }) +
      (sillons ? dans(d, ligne(sillons, ombre(couleur, 0.6), 4.4, `opacity="${creux}" filter="${flou(1.4, 0.1)}"`) + ligne(sillons, clair(couleur, 0.6), 3, `opacity="${eclat}" transform="translate(3.5 4)" filter="${flou(1.4, 0.1)}"`)) : ""),
    { e, rot },
  );
}

/** Ruban plat qui flotte : points, demi-largeur, bout fourchu. */
export function ruban(points, l, couleur) {
  const s = epine(points, 3);
  const z = s[s.length - 1];
  const a = s.map((p) => [p.x + p.nx * l, p.y + p.ny * l]);
  const b = s.map((p) => [p.x - p.nx * l, p.y - p.ny * l]).reverse();
  a[a.length - 1].push(1);
  b[0].push(1);
  const d = courbe([...a, [z.x - z.ny * l * 1.1, z.y + z.nx * l * 1.1, 1], ...b]);
  return relief(trace(d, droit([0, 0, 1, 0.3], clair(couleur, 0.25), couleur, ombre(couleur, 0.18))), { ...RELIEF.tissu, f: 3 });
}

/** Taches de rousseur : [[x, y, r], …] sur une joue, reprises en miroir. */
export const rousseur = (liste, peau, tour = 0) =>
  trace(liste.flatMap(([x, y, r = 2.4]) => [rond(tour + x, y, r), rond(tour - x + 3, y + 1, r)]).join(""), ombre(melange(peau, "#c2562f", 0.7), 0.12), 'opacity=".6"');

/** Barbe de trois jours : une ombre bleutée semée de poils courts. */
export const barbeNaissante = ({ peau, tour = 0, couleur = "#6d6a86", forme = VISAGES.carre }) => {
  const d = courbe(symetrique(forme));
  let poils = "";
  for (let i = 0; i < 40; i += 1) {
    const a = 0.15 + ((i * 0.618) % 1) * (Math.PI - 0.3);
    const r = 74 + ((i * 37) % 26);
    const [x, y] = [Math.cos(a) * r * 0.94, 12 + Math.sin(a) * r * 0.98];
    if (y > 60 || Math.abs(x) > 62) poils += `M${n05(x + tour)} ${n05(y)}l${x > 0 ? -1 : 1} 3`;
  }
  return (
    dans(d, trace(`M-120 26Q-84 40 -66 58Q-40 52 ${n(tour)} 58Q40 52 66 58Q84 40 120 26V130H-120Z`, couleur, `opacity=".42" filter="${flou(8)}"`) + ligne(poils, ombre(couleur, 0.35), 2, 'opacity=".42"'))
  );
};

// ---------------------------------------------------------------------------------------------------
// 15. Costume et armes de troupe
// ---------------------------------------------------------------------------------------------------

/** Capuche relevée, en deux morceaux : `fond` (l'intérieur sombre, avant la tête) et `bord` (devant les cheveux).
 *  dehors, dedans : contours fermés [[x, y], …] dans le repère du visage. */
export function capuche({ x = 256, y = 214, e = 1, rot = 0, dehors, dedans, couleur, doublure = ombre(couleur, 0.5), lisere = null, plis = [] }) {
  const [a, b] = [courbe(dehors), courbe(dedans)];
  return {
    fond: place(x, y, trace(a, droit([0, 0, 0, 1], ombre(doublure, 0.25), doublure)), { e, rot }),
    bord: place(
      x,
      y,
      dans(b, ligne(b, "#1f1440", 26, `opacity=".45" filter="${flou(8, 0.2)}"`)) +
        relief(trace(a + b, radial({ x: 0.3, y: 0.15, r: 1 }, clair(couleur, 0.25), couleur, ombre(couleur, 0.3)), 'fill-rule="evenodd"'), { ...RELIEF.tissu, f: 12 }) +
        (plis.length ? dans(a, trace(plis.map(meche).join(""), ombre(couleur, 0.55), `opacity=".4" filter="${flou(3.4, 0.2)}"`)) : "") +
        relief(ligne(b, lisere ?? clair(couleur, 0.2), lisere ? 7 : 9), { ...RELIEF.tissu, f: 3 }),
      { e, rot },
    ),
  };
}

/** Plastron de troupe : poitrail bombé à arête, deux lames au ventre, rivets. */
export function plastron({ x = 256, haut = 330, bas = 408, l = 56, couleur = PALETTE.acier, bord = PALETTE.laiton }) {
  const m = haut + (bas - haut) * 0.6;
  const poitrail = courbe(symetrique([[x, haut + 6], [x + l * 0.5, haut - 4], [x + l * 0.94, haut + 10], [x + l, haut + 30], [x + l * 0.84, m + 4], [x, m + 14]], x));
  const lame = (y, k) => metal(courbe(symetrique([[x, y], [x + l * k, y - 8, 1], [x + l * k * 0.98, y + 10, 1], [x, y + 19]], x)), { couleur, f: 3 });
  return (
    lame(m + 22, 0.78) + lame(m + 9, 0.82) +
    metal(poitrail, { couleur, f: 8, axe: [0.1, 0, 0.6, 1] }) +
    dans(poitrail, trace(`M${n(x)} ${n(haut)}L${n(x + l)} ${n(haut)}V${n(m + 20)}H${n(x)}Z`, ombre(couleur, 0.5), 'opacity=".28"') + ligne(`M${n(x)} ${n(haut)}V${n(m + 14)}`, "#ffffff", 2, 'opacity=".7"')) +
    reflet(x - l * 0.5, haut + 22, l * 0.18, l * 0.11, { rot: -32, force: 0.8, s: 2 }) +
    relief(ligne(`M${n(x - l * 0.5)} ${n(haut - 3)}Q${n(x)} ${n(haut + 16)} ${n(x + l * 0.5)} ${n(haut - 3)}`, bord, 7), { ...RELIEF.metal, f: 3 }) +
    [-1, 1].map((s) => rivet(x + s * l * 0.78, haut + 14, 3.6, bord) + rivet(x + s * l * 0.62, m + 22, 2.8, bord)).join("")
  );
}

/** Casque de troupe : calotte d'acier, bandeau de laiton, nasal, jugulaires. Repère du visage. */
export function casque({ x = 256, y = 214, e = 1, rot = 0, couleur = PALETTE.acier, bord = PALETTE.laiton, nasal = true, cimier = null, bas = 0, bosse = false }) {
  const dome = courbe([[-106, bas], [-112, bas - 44], [-92, -100], [-48, -132], [0, -142], [48, -132], [92, -100], [112, bas - 44], [106, bas], [60, bas - 18], [0, bas - 24], [-60, bas - 18]]);
  const bandeau = `M-108 ${bas - 2}Q-60 ${bas - 22} 0 ${bas - 28}Q60 ${bas - 22} 108 ${bas - 2}`;
  return place(
    x,
    y,
    trace(dome, "#4a1c33", `opacity=".45" filter="${flou(5)}" transform="translate(0 10)"`) +
      (cimier ? relief(trace(courbe([[-8, -132, 1], [-20, -166], [6, -182], [30, -168], [52, -170, 1], [40, -146], [10, -134, 1]]), cimier), { ...RELIEF.tissu, f: 5 }) : "") +
      metal(dome, { couleur, f: 12, axe: [0.1, 0, 0.6, 1] }) +
      dans(dome, trace(`M0 -150H120V20H0Z`, ombre(couleur, 0.5), 'opacity=".22"') + (bosse ? ovale(-58, -58, 17, 11, ombre(couleur, 0.5), `opacity=".5" filter="${flou(3.4)}" transform="rotate(-30 -58 -58)"`) + ligne("M-72 -50Q-60 -44 -46 -56", "#ffffff", 3, 'opacity=".8"') : "")) +
      reflet(-48, -92, 20, 11, { rot: -38, force: 0.85, s: 3 }) +
      relief(trace(`M-9 ${bas - 26}Q-13 -90 -5 -143H5Q13 -90 9 ${bas - 26}Z`, clair(bord, 0.1)), { ...RELIEF.metal, f: 3 }) +
      (nasal ? metal(cadre(-8, bas - 36, 16, 62 - bas * 0.2, 7), { couleur: bord, f: 3 }) : "") +
      relief(ligne(bandeau, bord, 15), { ...RELIEF.metal, f: 3 }) +
      [-84, -44, 44, 84].map((v) => rivet(v, bas - 24 + (v * v) / 420, 4.4, clair(couleur, 0.3))).join(""),
    { e, rot },
  );
}

/** Pour les groupes : dessine un personnage pensé pour le gabarit d'un héros (visage en 256;214) à l'échelle e,
 *  le centre du visage en cx;cy. */
export const reduit = (contenu, cx, cy, e, rot = 0) => `<g transform="translate(${n(cx)} ${n(cy)}) scale(${n3(e)})${rot ? ` rotate(${n(rot)})` : ""} translate(-256 -214)">${arrondi(contenu)}</g>`;

/** Coordonnées des chemins à l'unité près dès 12 unités : à petite échelle cela ne se voit pas, et c'est un sixième du poids. */
const arrondi = (xml) => xml.replace(/ d="([^"]+)"/g, (_, d) => ` d="${d.replace(/(\d+)\.\d+(\.?)/g, (tout, u, point) => (+u < 12 ? tout : `${Math.round(tout.slice(0, tout.length - point.length))}${point ? " ." : ""}`))}"`);

/** Médaillon d'un bataillon : disque d'émail cerclé de laiton, à dents de rouage, sur fond uni. Va dans « fond ». */
export function medaillon({ email, teinte = clair(email, 0.5), y = 250, r = 206, couleur = PALETTE.laiton }) {
  return (
    studio({ teinte, rouageFond: false }) +
    ovale(262, y + 12, r + 14, r + 14, "#2a1f52", `opacity=".35" filter="${flou(8, 0.2)}"`) +
    metal(dentsDeRouage(256, y, r, 14, 24, 0.55), { couleur, f: 5, axe: [0, 0, 0.7, 1] }) +
    trace(rond(256, y, r - 16), radial({ x: 0.42, y: 0.3, r: 0.8 }, clair(email, 0.5), [0.5, email], [1, ombre(email, 0.35)])) +
    ligne(rond(256, y, r - 16), ombre(couleur, 0.55), 5, 'opacity=".55"') +
    ligne(rond(256, y, r - 30), clair(couleur, 0.3), 2.6, 'opacity=".75" stroke-dasharray="1 10"')
  );
}

/** Lame droite ou courbe. 0;0 = milieu de la poignée, pointe vers le haut. l = longueur totale, w = demi-largeur,
 *  courbure = flèche du sabre (0 = droite). `garde` : svg posé à la naissance de la lame. */
export function epee({ x, y, rot = 0, e = 1, l = 200, w = 10, courbure = 0, base = 24, poignee = 22, couleur = PALETTE.acier, cuir = PALETTE.cuirSombre, garde = null, pommeau = 7, gouttiere = true }) {
  // Sabre : le ventre part du côté de la courbure, la pointe revient. Lame droite : arête au milieu.
  const [k, pt] = [courbure, -courbure * 0.35];
  const lame = courbure
    ? courbe([[-w, -base, 1], [-w * 0.9 + k * 0.52, -l * 0.36], [-w * 0.7 + k * 0.62, -l * 0.62], [k * 0.3 - w * 0.3, -l * 0.84], [pt, -l, 1], [k * 0.72 + w * 0.7, -l * 0.8], [w * 1.25 + k * 0.84, -l * 0.58], [w * 1.1 + k * 0.62, -l * 0.32], [w, -base, 1]])
    : `M${n(-w)} ${n(-base)}L${n(-w * 0.86)} ${n(-l + w * 1.9)}L0 ${n(-l)}L${n(w * 0.86)} ${n(-l + w * 1.9)}L${n(w)} ${n(-base)}Z`;
  const moitie = courbure
    ? `${courbe([[0, -base], [k * 0.58, -l * 0.36], [k * 0.72, -l * 0.6], [k * 0.46, -l * 0.84], [pt, -l]], { ferme: false })}L200 ${n(-l)}V${n(-base)}Z`
    : `M0 ${n(-base)}V${n(-l)}H${n(w * 2)}V${n(-base)}Z`;
  return place(
    x,
    y,
    relief(trace(lame, droit([0, 0, 1, 0], clair(couleur, 0.75), couleur)), { ...RELIEF.acier, f: 3 }) +
      dans(lame, trace(moitie, ombre(couleur, 0.4), 'opacity=".42"') + (gouttiere && !courbure ? ligne(`M0 ${n(-base)}V${n(-l * 0.72)}`, ombre(couleur, 0.35), w * 0.34) : "")) +
      etoffe(cadre(-5, -base + 2, 10, base + poignee, 3), cuir, { ...RELIEF.cuir, f: 3 }) +
      ligne(`M-4 ${n(-base + 12)}l8 -4M-4 ${n(poignee - 6)}l8 -4M-4 ${n(poignee - 14)}l8 -4`, clair(cuir, 0.45), 1.8) +
      metal(rond(0, poignee + pommeau * 0.6, pommeau), { f: 3 }) +
      (garde ?? metal(cadre(-w * 2.4, -base - 4, w * 4.8, 10, 5), { f: 3 })),
    { e, rot },
  );
}

/** Arc droit, corde à droite si s = 1. 0;0 = la poignée ; h = demi-hauteur. */
export function arcDeBois({ x, y, rot = 0, h = 110, s = 1, creux = 44, couleur = PALETTE.bois, corde = "#fff6dc", embout = PALETTE.laiton, e: ech = 1 }) {
  const c = s * creux;
  const demi = (k) => boudin([[0, 0], [-c * 0.05, k * h * 0.34], [c * 0.4, k * h * 0.78], [c, k * h]], 7.5, 3.4, 6);
  const crosse = (k) => boudin([[c, k * h], [c * 1.16, k * h * 1.06], [c * 1.1, k * h * 1.13]], 3.6, 2.6);
  return place(
    x,
    y,
    ligne(`M${n(c)} ${n(-h)}V${n(h)}`, corde, 2) +
      relief(trace(demi(-1) + demi(1) + crosse(-1) + crosse(1), droit([0, 0, 1, 0], clair(couleur, 0.3), couleur, ombre(couleur, 0.25))), { ...RELIEF.cuir, f: 3 }) +
      [-1, 1].map((k) => metal(cadre(c - 6, k * h - 5, 12, 10, 3), { couleur: embout, f: 1.5 })).join("") +
      etoffe(cadre(-8, -20, 16, 40, 6), PALETTE.cuirSombre, { ...RELIEF.cuir, f: 3 }),
    { rot, e: ech },
  );
}

/** Carquois et flèches, penché ; 0;0 = bord du carquois. */
export const carquois = ({ x, y, rot = 0, e = 1, couleur = PALETTE.cuir, plumes = ["#ffffff", "#e8584f", "#ffffff"], h = 90 }) =>
  place(
    x,
    y,
    plumes.map((p, i) => ligne(`M${(i - 1) * 9} 10V${-20 - (i % 2) * 8}`, PALETTE.bois, 3) + relief(trace(place2([[-6, -16, 1], [-6, -36], [0, -44, 1], [6, -36], [6, -16, 1], [0, -10]], (i - 1) * 10, -(i % 2) * 8), p), { ...RELIEF.petit, f: 1.5 })).join("") +
      etoffe(courbe([[-17, 0, 1], [17, 0, 1], [15, h * 0.7], [10, h], [-10, h], [-15, h * 0.7]]), couleur, { ...RELIEF.cuir, f: 6 }) +
      etoffe(cadre(-19, -5, 38, 12, 5), clair(couleur, 0.25), { ...RELIEF.cuir, f: 3 }),
    { rot, e },
  );
const place2 = (pts, dx, dy) => courbe(pts.map(([a, b, c]) => (c ? [a + dx, b + dy, c] : [a + dx, b + dy])));

/** Bouclier rond : bois peint en quartiers ou uni, cerclage, umbo. `encoches` : angles (degrés) des entailles du bord. */
export function bouclierRond({ x, y, r = 80, rot = 0, plat = 1, couleurs = ["#d8574f", "#f6ead4"], cercle = PALETTE.acier, umbo = PALETTE.laiton, encoches = [], motif = "", quartiers = 4 }) {
  const bord = encoches.length ? bordEntaille(r, encoches) : rond(0, 0, r);
  let parts = "";
  for (let i = 0; i < quartiers; i += 1) {
    if (i % 2) continue;
    const [a, b] = [(i / quartiers) * Math.PI * 2, ((i + 1) / quartiers) * Math.PI * 2];
    parts += `M0 0L${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}A${r} ${r} 0 0 1 ${n(Math.cos(b) * r)} ${n(Math.sin(b) * r)}Z`;
  }
  const s = plat === 1 ? "" : ` scale(${n3(plat)} 1)`;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})${s}">${
    metal(bord, { couleur: cercle, f: 5, axe: [0, 0, 0.7, 1] }) +
    dans(
      bord,
      relief(trace(rond(0, 0, r * 0.84), radial({ x: 0.32, y: 0.25, r: 0.95 }, clair(couleurs[1], 0.4), couleurs[1], ombre(couleurs[1], 0.25))) , { ...RELIEF.tissu, f: 12, fl: 0.2 }) +
        dans(rond(0, 0, r * 0.84), trace(parts, radial({ x: 0.32, y: 0.25, r: 0.95 }, clair(couleurs[0], 0.25), couleurs[0], ombre(couleurs[0], 0.35))) + ligne(`M${n(-r * 0.42)} ${-r}V${r}M0 ${-r}V${r}M${n(r * 0.42)} ${-r}V${r}`, "#3a1e52", 2, 'opacity=".25"')) +
        motif,
    ) +
    (umbo ? ovale(3, 5, r * 0.3, r * 0.3, "#2a1f52", `opacity=".4" filter="${flou(3.4)}"`) + metal(rond(0, 0, r * 0.28), { couleur: umbo, f: 5 }) + metal(rond(0, 0, r * 0.13), { couleur: clair(umbo, 0.3), f: 3 }) : "")
  }</g>`;
}
function bordEntaille(r, angles) {
  const p = (a, q) => `${n((Math.cos(a) * q))} ${n(Math.sin(a) * q)}`;
  const l = angles.map((a) => (a * Math.PI) / 180).sort((a, b) => a - b);
  let d = "";
  l.forEach((a, i) => {
    const w = 0.034 + (i % 3) * 0.018;
    d += `${i ? `A${r} ${r} 0 0 1 ` : "M"}${p(a - w, r)}L${p(a + (i % 2 ? 0.02 : -0.02), r * (0.82 + (i % 3) * 0.04))}L${p(a + w, r)}`;
  });
  return `${d}A${r} ${r} 0 0 1 ${p(l[0] - 0.034, r)}Z`;
}

/** Drapeau : silhouette libre, plis, bande et motif découpés dedans. */
export const drapeau = (points, couleur, { plis = [], bande = null, motif = "" } = {}) => {
  const d = courbe(points);
  return (
    relief(trace(d, droit([0, 0, 1, 0.4], clair(couleur, 0.2), couleur, ombre(couleur, 0.15))) + dans(d, (bande ? bande : "") + motif), { ...RELIEF.tissu, f: 8 }) +
    (plis.length ? dans(d, trace(plis.map(meche).join(""), ombre(couleur, 0.6), `opacity=".38" filter="${flou(3.4, 0.1)}"`)) : "")
  );
};

/** Hampe, bâton, manche : cylindre de bois droit. haut et bas comptés depuis 0;0 (la main). */
export const hampe = (haut, bas, l = 12, couleur = PALETTE.bois) => relief(trace(cadre(-l / 2, -haut, l, haut + bas, l * 0.45), droit([0, 0, 1, 0], clair(couleur, 0.35), couleur, ombre(couleur, 0.35))), { ...RELIEF.cuir, f: 3 });

/** Volute de vapeur ou de fumée le long des points, de rayon r1 à r2 : un corps continu, des bourrelets qui alternent
 *  d'un bord à l'autre (jamais un chapelet de boules), une coulée de lumière dans le sens du mouvement. */
export const vapeur = (points, r1, r2, couleur = "#eaf8ff", force = 0.92) => {
  const L = points.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), 0);
  const pas = Math.max(2, Math.round(L / (points.length - 1) / ((r1 + r2) * 0.56)));
  const boules = epine(points, pas).map((p, i) => {
    const r = r1 + (r2 - r1) * p.t;
    const k = (i % 2 ? 1 : -1) * r * [0.5, 0.62, 0.42][i % 3];
    return [p.x + p.nx * k, p.y + p.ny * k, r * [0.72, 0.52, 0.8, 0.46, 0.62][i % 5]].map(Math.round);
  });
  const m = Math.max(r1, r2);
  return `<g opacity="${force}">${nuage(boules, couleur, { f: Math.max(3, m * 0.45), corps: boudin(points, r1 * 0.72, r2 * 0.8), fil: courbe(points, { ferme: false }), reglage: { o: ombre(couleur, 0.5), fo: 0.4, fc: 0 } })}</g>`;
};

/** Grosse natte plate : des lobes qui se croisent en épi, plus lisible que tresse() dès r = 18. */
export function natte(points, { r = 24, couleur, brins = 6, matiere = {}, perle = PALETTE.laiton, bout = 34 } = {}) {
  const s = epine(points, 24);
  const longueur = s.reduce((t, p, i) => (i ? t + Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y) : 0), 0);
  const pas = longueur / brins;
  const M = { ...RELIEF.cheveux, ...matiere };
  const lobes = ["", ""];
  for (let i = 0; i < brins * 2; i += 1) {
    const p = s[Math.min(s.length - 1, Math.round(((i + 0.6) / (brins * 2)) * (s.length - 1)))];
    const c = i % 2 ? 1 : -1;
    const k = r * (1 - 0.3 * (i / (brins * 2)));
    lobes[i % 2] += courbe([[-0.34, -0.62], [0.5, -0.6], [1, -0.08], [0.72, 0.36], [-0.16, 0.8, 1], [-0.3, 0.2]].map(([u, v, vif]) => {
      const [x, y] = [p.x + p.nx * c * u * k + p.ny * v * pas, p.y + p.ny * c * u * k - p.nx * v * pas];
      return vif ? [x, y, 1] : [x, y];
    }));
  }
  const z = s[s.length - 1];
  const [tx, ty] = [z.ny, -z.nx];
  const m = (k, l) => meche([z.x - tx * 4, z.y - ty * 4, z.x + tx * l * 0.5 + z.nx * k * 8, z.y + ty * l * 0.5 + z.ny * k * 8, z.x + tx * l, z.y + ty * l, r * 0.42]);
  const fond = radial({ x: 0.3, y: 0.2, r: 1 }, clair(couleur, 0.3), couleur, ombre(couleur, 0.12));
  return (
    trace(boudin(points, r * 0.8, r * 0.55), ombre(couleur, 0.45)) +
    relief(trace(m(1, bout * 0.86) + m(-1, bout), couleur), { ...M, f: 3 }) +
    lobes.map((d) => relief(trace(d, fond), { ...M, f: 5 })).join("") +
    (perle ? metal(cadre(z.x - r * 0.62, z.y - 6, r * 1.24, 13, 5), { couleur: perle, f: 3 }) : "")
  );
}

/** Croissant de lune, ouvert à droite ; r = rayon. */
export const croissant = (x, y, r) => `M${n(x + r * 0.45)} ${n(y - r * 0.9)}A${n(r)} ${n(r)} 0 1 0 ${n(x + r * 0.45)} ${n(y + r * 0.9)}A${n(r * 0.78)} ${n(r * 0.95)} 0 1 1 ${n(x + r * 0.45)} ${n(y - r * 0.9)}Z`;
/** Étoile à b branches (tracé seul). */
export const etoile = (x, y, r, b = 5, creux = 0.46, rot = 0) => {
  let d = "";
  for (let i = 0; i < b * 2; i += 1) {
    const a = (i / (b * 2)) * Math.PI * 2 - Math.PI / 2 + rot;
    const q = i % 2 ? r * creux : r;
    d += `${i ? "L" : "M"}${n(x + Math.cos(a) * q)} ${n(y + Math.sin(a) * q)}`;
  }
  return `${d}Z`;
};

// ---------------------------------------------------------------------------------------------------
// 16. Adversaires : peaux, crocs, flammes (640 × 640, tournés vers la gauche, pieds vers y = 590)
// ---------------------------------------------------------------------------------------------------

/** Le socle des adversaires : acier froid (le laiton est réservé aux héros). */
export const socleAcier = (plateau = "#7fae7c", o = {}) => socle({ x: 330, y: 576, r: 218, plat: 0.14, h: 18, dents: 30, dent: 13, couleur: "#9aa2cc", plateau, ...o });

/** Peau ou pelage d'une bête : rend une fonction (chemin, douceur, couleur) → forme modelée. `o` = couleur de l'ombre. */
export const chair = (couleur, { o = ombre(couleur, 0.7), ...r } = {}) => (d, f = 12, c = couleur) =>
  relief(trace(d, radial({ x: 0.32, y: 0.2, r: 0.95 }, clair(c, 0.32), c, ombre(c, 0.28))), { ...RELIEF.peau, o, fo: 0.55, fl: 0.5, c: "#e8f2ff", fc: 0.55, ec: 2.4, ...r, f });

/** Croc ou griffe d'ivoire : pointe vers le haut à rot = 0 ; h = hauteur, l = demi-largeur. */
export const croc = (x, y, h = 24, rot = 0, l = h * 0.34) =>
  place(x, y, relief(trace(`M${n(-l)} 3Q${n(-l * 0.9)} ${n(-h * 0.6)} ${n(l * 0.15)} ${n(-h)}Q${n(l)} ${n(-h * 0.5)} ${n(l)} 3Q0 6 ${n(-l)} 3Z`, droit([0, 0, 0, 1], "#fffdf2", "#e8d5b4")), { ...RELIEF.petit, f: 1.5 }), { rot });

/** Langue de feu dodue, pointe en haut : [x, y du pied, hauteur, demi-largeur, dérive de la pointe]. Tracé seul. */
export const langue = ([x, y, h, l, d = 0]) =>
  courbe([[x - l * 0.62, y], [x - l, y - h * 0.24], [x - l * 0.62 + d * 0.1, y - h * 0.52], [x - l * 0.1 + d * 0.6, y - h * 0.78], [x + d, y - h, 1], [x + l * 0.42 + d * 0.5, y - h * 0.68], [x + l * 0.78 + d * 0.15, y - h * 0.46], [x + l, y - h * 0.2], [x + l * 0.62, y]]);
/** Feu de vinyle : trois peaux emboîtées, de la plus chaude (dehors) à la plus claire (dedans). liste de langue(). */
export const feu = (liste, { dehors = "#ff7a2c", milieu = "#ffb52e", coeur = "#fff0a6", f = 8, tranche = "#d8321f" } = {}) => {
  const peau = (k, dy) => liste.map(([x, y, h, l, d = 0]) => langue([x, y - dy, h * k, l * k, d * k])).join("");
  return (
    relief(trace(peau(1, 0), droit([0, 0, 0, 1], dehors, [0.6, dehors], melange(dehors, milieu, 0.6))), { ...RELIEF.peau, f, o: tranche, fo: 0.6, l: "#ffe2a0", fl: 0.6, c: "#fff0c8", fc: 0.5 }) +
    trace(peau(0.7, 2), milieu, `filter="${flou(3.4, 0.2)}"`) +
    trace(peau(0.42, 3), coeur, `filter="${flou(3.4, 0.2)}"`)
  );
};

/** Allège un dessin chargé (un groupe) : coordonnées des chemins à l'unité près. Invisible sur de grandes formes. */
export const leger = (xml) => arrondi(xml);
