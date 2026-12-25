// La boîte à outils du paquet « vitrail ».
//
// L'IDÉE. Tout dessin est un vitrail : des VERRES (formes colorées, traversées par la lumière) sertis de
// PLOMBS de laiton. On ne dessine jamais une ombre ni un contour à la main : on pose des verres les uns
// sur les autres, du fond vers l'avant, et le style s'ajoute tout seul (dégradé de chaque verre, grain,
// lumière générale, relief du laiton, ombre et reflet le long des plombs).
//
//   const d = vitrail();                         // un dessin de 512 × 512 (vitrail({ w, h }) sinon)
//   const cape = d.calque("cape");               // un calque nommé (voir art/README.md)
//   cape.verre("M100 100L200 100L150 200Z", "azur");   // un verre et son plomb
//   return d.calques();                          // ce que le paquet doit rendre
//
// UN PORTRAIT, PAS À PAS (pierre.mjs et chamane.mjs sont les modèles)
//   1. rosace(fond)            accent du héros, motif "cadran" ou "rouage". Deux héros voisins : deux accents.
//   2. aura(aura)              seulement si elite
//   3. cape                    ce qui passe derrière : plis(), nuee(), tresses, bannière, rouleaux
//   4. T = tete({ … })         centre des yeux vers 256;206 ; r = port de tête ; tourne = trois quarts ;
//                              large, haut, machoire, nez (voir NEZ) : c'est là que se joue la ressemblance
//   5. corps, tenue            buste(), T.cou(), capeEpaules(), colCape(), epauliere()…
//   6. tete                    T.nuque, T.oreilles, T.visage, (T.barbe, T.moustache, T.chaume, T.rides, T.taches), T.yeux, T.bouche
//                              visage({ jeune: true }) rajeunit de vingt ans ; bouches vivantes : franc, narquois, rire, gene
//   7. cheveux, accessoire     coiffure(), tresse(), lunettes(), capuche()
//   8. arme, eclat             marteau(), epee(), arc(), bouclier() puis poing() par-dessus ; foudre(), gouttes()
//   9. blessure                si wounded : vitrail({ eteint: true }), T.bandage(), felures(), œil mi-clos, "douleur"
//
// CE QUI FAIT TENIR LE STYLE
//   - Trois épaisseurs de plomb : 7 pour une silhouette (il devient plus foncé), 4 ou 5 pour un panneau, 2 à 3
//     pour un détail. `doux` pour les plans d'un visage et les lointains. Sans cette hiérarchie, tout s'emmêle.
//   - Chaud sur froid : le fond derrière la tête est toujours d'une autre température que les cheveux.
//   - 4 à 7 panneaux par grande forme, pas plus : à 40 px on ne voit que les silhouettes et les couleurs.
//   - Les verres voisins d'une même matière alternent nuance(c, 0.2), c, nuance(c, -0.15).
//   - Pas de petit disque derrière la tête (auréole) : la rosace est grande et entoure aussi les épaules.
//   - 60 Ko au plus par dessin : une forme pèse environ 200 octets, une tresse 3 Ko, une rosace 11 Ko.
//
// PIÈGES
//   - Chemins : commandes ABSOLUES et majuscules seulement (M L C Q S T Z), une espace entre x et y.
//   - peint() interdit à l'intérieur d'une decoupe() ; pas de def() dont l'identifiant ne commence pas par
//     celui du calque (L.id).
//   - plis() : les lignes vont dans l'ordre, de gauche à droite ou de haut en bas ; préciser `sens` au moindre doute.
//   - Plusieurs têtes dans un même calque (bataillon.mjs) : donner à chaque T.yeux() une `cle` différente.
//   - Une tête en miroir retourne aussi ses lignes de plis : passer par crins(), qui s'en charge.
//   - Un accessoire de héros élite ou blessé s'ajoute, il ne remplace rien : c'est le même personnage.
//
// SOMMAIRE
//   1. Couleurs      VERRES, PEAUX, trio, nuance, teinter, melange, lueur
//   2. Tracés        pose, poseur, polaire, poly, lisse, rond, plaque, secteur, meche, ruban, dents, goutte, etoile
//   3. Atelier       vitrail → calque → verre, cercle, decoupe, trait, peint, def
//   4. Objets        plis (tissus, sols), rivets, rouage, montre, fiole, compas, lunettes, rouleau, banniere, plume,
//                    perles, tresse, fil, marteau, epee, arc, bouclier, epauliere, poing, mainOuverte, eclair, nuage,
//                    nuee, rocher, colonne, arbre, herbe, fuseau, jalons, oeilRond, dragon
//   5. Fonds, effets rosace, ciel, oiseaux, ombreSol, aura, felures, blesser, gouttes, foudre
//   6. Personnages   tete, coiffure, crins, capuche, buste, capeEpaules, colCape

// ===================================================================================================
// 1. COULEURS — chaque verre est un trio [clair, franc, profond], du plus éclairé au plus dense
// ===================================================================================================
// Règles : couleurs de pierres précieuses, jamais de noir ni de gris sale. Un « noir » est un bleu nuit ou
// un prune ; un « gris » est un bleu d'acier. Le « profond » reste nettement plus clair que le plomb.

export const VERRES = {
  // bleus
  pluie: ["#D3F0FF", "#6DBBF2", "#2F7CC4"],
  azur: ["#B5E3FF", "#3F9BE6", "#1F5FB0"],
  ardoise: ["#B9D3EA", "#6C92BC", "#3E638F"],
  orage: ["#8FB4E2", "#456FA8", "#2A487F"],
  nuit: ["#8FA8E8", "#4A62B8", "#2C3E86"],
  givre: ["#FFFFFF", "#DDF1FF", "#A4CEEE"],
  acier: ["#F2F8FF", "#AFC3DA", "#6F89A8"],
  // verts
  emeraude: ["#BDF5D0", "#3FBF86", "#1B8060"],
  feuille: ["#E2F7A8", "#8FCF5F", "#4A9440"],
  turquoise: ["#C6FAF2", "#4CC9C0", "#1F8E94"],
  // chauds
  miel: ["#FFF6CF", "#FFD56B", "#EDA234"],
  or: ["#FFFBE0", "#FFE07A", "#F5AE33"],
  soleil: ["#FFFDEB", "#FFEFA6", "#FFD35C"],
  ambre: ["#FFD98F", "#F0993A", "#BE611F"],
  corail: ["#FFD0BB", "#F58466", "#C94F4A"],
  rubis: ["#FF9FA0", "#E0455C", "#A3243F"],
  rose: ["#FFE0F0", "#F08FD0", "#C0569F"],
  amethyste: ["#E3D2FF", "#A07BEA", "#6A48B8"],
  prune: ["#C2A5DC", "#7F5BA6", "#543A78"],
  // matières
  laiton: ["#FFF0B8", "#E9B552", "#B5782A"],
  cuivreRouge: ["#FFC2A6", "#DB6A4C", "#97392F"],
  cuivre: ["#FFD3AE", "#E08A54", "#A9552F"],
  bois: ["#F0C48C", "#C28348", "#8C5529"],
  cuir: ["#E8AC76", "#B36B3C", "#7E4425"],
  lin: ["#FFFAEC", "#F3E2BF", "#D3B686"],
  pierre: ["#EFEAE0", "#C9C3C4", "#8F8EA3"],
  // cheveux
  brun: ["#C98B56", "#8E5431", "#5F3423"],
  noisette: ["#DBA470", "#A06A42", "#6E422B"],
  chatain: ["#E3AC6E", "#B0713C", "#7C4827"],
  carotte: ["#FFC98A", "#F58A42", "#C4522A"],
  roux: ["#FFB36B", "#EA6E2E", "#B0401F"],
  cobalt: ["#A9C4FA", "#5277DE", "#3348AC"],
  jais: ["#8C93C9", "#4B4F8A", "#34345F"],
  argent: ["#FFFFFF", "#D5DEEA", "#98A8BF"],
};

/** Peaux : quatre plans de verre par carnation. `lum` au soleil, `base`, `rose` (joues, nez), `ombre`. */
export const PEAUX = {
  claire: { lum: ["#FFE6D0", "#FFD0AE", "#F3B38C"], base: ["#FFD8BC", "#F5BE98", "#E49E7A"], rose: ["#FFD2B8", "#F3B294", "#E0917A"], ombre: ["#EDB295", "#D79279", "#B87264"], trait: "#8A4634" },
  halee: { lum: ["#FFE5C2", "#F9C893", "#E9A76C"], base: ["#FBD3A4", "#EBAE78", "#D28B58"], rose: ["#FBC39C", "#E89770", "#CC7355"], ombre: ["#DDA070", "#BF7A50", "#9C5A3E"], trait: "#713822" },
  mate: { lum: ["#FBDDB8", "#EDBE90", "#D79E70"], base: ["#F0C79A", "#DDA577", "#BF8258"], rose: ["#EEB694", "#D78E6E", "#B86C54"], ombre: ["#CF9670", "#AF7353", "#8C543F"], trait: "#67341F" },
  brune: { lum: ["#EFBE8C", "#D4955F", "#B57544"], base: ["#DFA673", "#BF7F4D", "#9C5F38"], rose: ["#DE9A74", "#BE7050", "#9A523C"], ombre: ["#B87A4E", "#945836", "#74422C"], trait: "#542A19" },
  // pour la statue voilée : l'or dessous
  or: { lum: ["#FFFBE2", "#FFE58A", "#F2B544"], base: ["#FFF0AE", "#F7C957", "#D28E2E"], rose: ["#FFE79C", "#EDB548", "#BF7A2A"], ombre: ["#EFC565", "#CC8E38", "#955C28"], trait: "#7A4318" },
  noire: { lum: ["#D9A077", "#B0734A", "#8E5535"], base: ["#C08A62", "#955C3A", "#74432C"], rose: ["#BE7D60", "#96543F", "#743C30"], ombre: ["#946044", "#6F4230", "#563026"], trait: "#3F1F17" },
};

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbHex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
/** Un verre éclairé depuis un point du dessin : lueur(x, y, rayon, [[0, "#…"], [1, "#…"]]). Partagé par plusieurs
 *  verres voisins, il donne une seule lumière qui les traverse tous (rosace, ciel, aura). */
export const lueur = (x, y, r, teintes) => ({ lueur: [x, y, r], teintes });
/** Mélange de deux couleurs « #rrggbb » : k = 0 donne a, k = 1 donne b. */
export const melange = (a, b, k) => rgbHex(hexRgb(a).map((v, i) => v + (hexRgb(b)[i] - v) * k));
/** Un trio de verre tiré d'une seule couleur (accent d'un héros, par exemple). */
export const trio = (hex) => [melange(hex, "#FFFFFF", 0.6), hex, melange(melange(hex, "#2A2F7A", 0.32), hex, 0.25)];
/** Accepte un nom de VERRES, un trio ou une couleur « #rrggbb ». */
export const verreDe = (c) => (Array.isArray(c) ? c : c.startsWith("#") ? trio(c) : VERRES[c] ?? raler(`verre inconnu : ${c}`));
/** Chaque verre d'un trio tiré vers une même teinte : brume du lointain, reflet d'un incendie, nuit… */
export const teinter = (c, vers, k) => verreDe(c).map((h) => melange(h, vers, k));
/** Le même verre plus clair (k > 0) ou plus dense (k < 0), sans quitter sa teinte. Utile de -0.4 à 0.6. */
export const nuance = (c, k) => {
  const [a, b, p] = verreDe(c);
  const vers = k >= 0 ? melange(a, "#FFF9E8", 0.3) : melange(p, "#2A1F4A", 0.42);
  return [a, b, p].map((h) => melange(h, vers, Math.abs(k)));
};
function raler(message) {
  throw new Error(`vitrail — ${message}`);
}

/** Teinte des plombs : laiton patiné, brun chaud. `TRAIT` sert aux détails peints (cils, bouche). */
export const PLOMB = "#C98F4C";
const PATINE = "#7A4A2A";
export const TRAIT = "#4A2A1C";

// ===================================================================================================
// 2. TRACÉS — des fonctions qui fabriquent des chemins SVG (toujours en coordonnées absolues)
// ===================================================================================================

const r1 = (v) => String(Math.round(v * 10) / 10);
/** Applique f(x, y) → [x, y] à tous les points d'un chemin (commandes absolues M L C Q S T Z, jamais A H V). */
export const mapD = (d, f) =>
  d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => {
    const p = f(Number(x), Number(y));
    return `${r1(p[0])} ${r1(p[1])}`;
  });
/** Place un chemin dessiné autour de 0;0 : échelle s (ou sx, sy), rotation r en degrés, miroir, puis x;y. */
export function pose(d, { x = 0, y = 0, s = 1, sx = s, sy = s, r = 0, miroir = false } = {}) {
  const f = poseur({ x, y, sx, sy, r, miroir });
  return mapD(d, f);
}
/** La même chose sous forme de fonction (x, y) → [x, y]. */
export function poseur({ x = 0, y = 0, s = 1, sx = s, sy = s, r = 0, miroir = false } = {}) {
  const a = (r * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return (px, py) => {
    const u = px * sx * (miroir ? -1 : 1);
    const v = py * sy;
    return [x + u * cos - v * sin, y + u * sin + v * cos];
  };
}
/** Point à la distance `rayon` et à l'angle `deg` (0 = midi, sens horaire) de cx;cy. */
export const polaire = (cx, cy, rayon, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + rayon * Math.cos(a), cy + rayon * Math.sin(a)];
};
const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
/** Polygone par ses points [[x, y], …]. */
export const poly = (pts, ferme = true) => `M${pts.map(P).join("L")}${ferme ? "Z" : ""}`;
/**
 * Courbe souple passant PAR les points. Un point [x, y, 1] est un angle vif.
 * C'est l'outil principal : on donne une dizaine de points du contour, la courbe suit.
 */
export function lisse(pts, ferme = true, tension = 0.17) {
  const n = pts.length;
  const at = (i) => (ferme ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) * tension, p1[1] + (p2[1] - p0[1]) * tension];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) * tension, p2[1] - (p3[1] - p1[1]) * tension];
    d += `C${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return ferme ? `${d}Z` : d;
}
/** Cercle ou ellipse, en courbes (donc utilisable avec pose et mapD). */
export function rond(cx, cy, rx, ry = rx) {
  if (rx <= 16 && ry <= 26) {
    // petit : deux courbes suffisent
    const k = (4 / 3) * rx;
    return `M${r1(cx)} ${r1(cy - ry)}C${r1(cx + k)} ${r1(cy - ry)} ${r1(cx + k)} ${r1(cy + ry)} ${r1(cx)} ${r1(cy + ry)}C${r1(cx - k)} ${r1(cy + ry)} ${r1(cx - k)} ${r1(cy - ry)} ${r1(cx)} ${r1(cy - ry)}Z`;
  }
  const k = 0.5523;
  return `M${r1(cx + rx)} ${r1(cy)}C${r1(cx + rx)} ${r1(cy + ry * k)} ${r1(cx + rx * k)} ${r1(cy + ry)} ${r1(cx)} ${r1(cy + ry)}C${r1(cx - rx * k)} ${r1(cy + ry)} ${r1(cx - rx)} ${r1(cy + ry * k)} ${r1(cx - rx)} ${r1(cy)}C${r1(cx - rx)} ${r1(cy - ry * k)} ${r1(cx - rx * k)} ${r1(cy - ry)} ${r1(cx)} ${r1(cy - ry)}C${r1(cx + rx * k)} ${r1(cy - ry)} ${r1(cx + rx)} ${r1(cy - ry * k)} ${r1(cx + rx)} ${r1(cy)}Z`;
}
/** Rectangle à coins adoucis centré sur cx;cy. */
export function plaque(cx, cy, w, h, c = 6) {
  const [x0, x1, y0, y1] = [cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2];
  return `M${r1(x0 + c)} ${r1(y0)}L${r1(x1 - c)} ${r1(y0)}Q${r1(x1)} ${r1(y0)} ${r1(x1)} ${r1(y0 + c)}L${r1(x1)} ${r1(y1 - c)}Q${r1(x1)} ${r1(y1)} ${r1(x1 - c)} ${r1(y1)}L${r1(x0 + c)} ${r1(y1)}Q${r1(x0)} ${r1(y1)} ${r1(x0)} ${r1(y1 - c)}L${r1(x0)} ${r1(y0 + c)}Q${r1(x0)} ${r1(y0)} ${r1(x0 + c)} ${r1(y0)}Z`;
}
/** Portion d'anneau entre deux rayons et deux angles (degrés, 0 = midi) : pétales, cadrans, cadres. */
export function secteur(cx, cy, r0, r1_, a0, a1) {
  const pas = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 45));
  const arc = (rayon, de, a) => {
    let d = "";
    for (let i = 0; i < pas; i += 1) {
      const u = de + ((a - de) * i) / pas;
      const v = de + ((a - de) * (i + 1)) / pas;
      const k = (4 / 3) * Math.tan((((v - u) * Math.PI) / 180) / 4) * rayon;
      const [pu, pv] = [polaire(cx, cy, rayon, u), polaire(cx, cy, rayon, v)];
      const tu = polaire(0, 0, k, u + 90);
      const tv = polaire(0, 0, k, v + 90);
      d += `C${P([pu[0] + tu[0], pu[1] + tu[1]])} ${P([pv[0] - tv[0], pv[1] - tv[1]])} ${P(pv)}`;
    }
    return d;
  };
  return `M${P(polaire(cx, cy, r1_, a0))}${arc(r1_, a0, a1)}L${P(polaire(cx, cy, r0, a1))}${arc(r0, a1, a0)}Z`;
}
/** Une mèche (cheveux, flamme, plume, herbe) : de la racine à la pointe, courbée par un point de contrôle. */
export function meche([x0, y0], [cx, cy], [x1, y1], largeur, ventre = 1) {
  const nx = -(cy - y0);
  const ny = cx - x0;
  const l = Math.hypot(nx, ny) || 1;
  const mx = -(y1 - y0);
  const my = x1 - x0;
  const m = Math.hypot(mx, my) || 1;
  const a = [(nx / l) * largeur * 0.5, (ny / l) * largeur * 0.5];
  const b = [(mx / m) * largeur * 0.62 * ventre, (my / m) * largeur * 0.62 * ventre];
  return `M${P([x0 + a[0], y0 + a[1]])}Q${P([cx + b[0], cy + b[1]])} ${P([x1, y1])}Q${P([cx - b[0], cy - b[1]])} ${P([x0 - a[0], y0 - a[1]])}Z`;
}
/** Une sangle, un tuyau, un manche : bande d'épaisseur constante le long d'une courbe [p0, contrôle, p1]. */
export function ruban([x0, y0], [cx, cy], [x1, y1], l0, l1 = l0) {
  const nor = (ax, ay, bx, by, l) => {
    const m = Math.hypot(bx - ax, by - ay) || 1;
    return [(-(by - ay) / m) * l * 0.5, ((bx - ax) / m) * l * 0.5];
  };
  const a = nor(x0, y0, cx, cy, l0);
  const b = nor(cx, cy, x1, y1, l1);
  const c = nor(x0, y0, x1, y1, (l0 + l1) / 2);
  return `M${P([x0 + a[0], y0 + a[1]])}Q${P([cx + c[0], cy + c[1]])} ${P([x1 + b[0], y1 + b[1]])}L${P([x1 - b[0], y1 - b[1]])}Q${P([cx - c[0], cy - c[1]])} ${P([x0 - a[0], y0 - a[1]])}Z`;
}
/** Contour d'un rouage : `dents` dents entre les rayons r et r + h. */
export function dents(cx, cy, r, nombre, h = r * 0.18, phase = 0) {
  const pas = 360 / nombre;
  const pts = [];
  for (let i = 0; i < nombre; i += 1) {
    const a = phase + i * pas;
    pts.push(polaire(cx, cy, r, a - pas * 0.32), polaire(cx, cy, r + h, a - pas * 0.2), polaire(cx, cy, r + h, a + pas * 0.2), polaire(cx, cy, r, a + pas * 0.32));
  }
  return poly(pts);
}
/** Goutte d'eau, pointe en haut, hauteur h, posée au centre x;y. */
export const goutte = (x, y, h, r = 0) => pose("M0 -50C6 -30 30 -10 30 16C30 36 17 50 0 50C-17 50 -30 36 -30 16C-30 -10 -6 -30 0 -50Z", { x, y, s: h / 100, r });

/** Étoile à `branches` pointes : étincelle (4), étoile de bâton (5 à 8). creux : rayon des creux, de 0 à 1. */
export const etoile = (x, y, r, { branches = 4, creux = 0.32, tour = 0 } = {}) =>
  poly(Array.from({ length: branches * 2 }, (_, i) => polaire(x, y, i % 2 ? r * creux : r, tour + (i * 180) / branches)));

// ===================================================================================================
// 3. ATELIER — calques, verres, plombs
// ===================================================================================================
// calque.verre(d, couleur, { plomb, v, op })
//     plomb : largeur du sertissage. 7 = silhouette, 5 = panneau (par défaut), 3 = détail, 0 = sans.
//     doux  : plomb clair et fondu (plans d'un visage) ;  troue : le chemin contient un trou (anneaux).
//     v     : sens de la lumière dans le verre (0 à 5 ; choisi tout seul, différent d'un verre au suivant).
// calque.decoupe(contour, (c) => { c.verre(…) … }, { plomb })
//     les verres posés dans la fonction sont coupés net par le contour, puis le contour est serti.
//     C'est la bonne façon de partager une cape ou une pierre en panneaux : on déborde sans crainte.
// calque.trait(d, { l })          un plomb seul, sur une ligne ouverte.
// calque.peint(svg)               du SVG brut par-dessus (yeux, bouche, étincelles) : ni grain ni plomb.
// calque.cercle(x, y, r, couleur, opts)   raccourci de verre(rond(…)).

const SENS = [
  [0.15, 0, 0.75, 1],
  [0.85, 0, 0.3, 1],
  [0.5, 0, 0.5, 1],
  [0, 0.25, 1, 0.8],
  [0.3, 0, 0.6, 1],
  [1, 0.1, 0.1, 0.9],
];

/** Récrit un chemin absolu en coordonnées relatives : même dessin au dixième près, un tiers plus léger. */
function compact(d) {
  let [cx, cy, mx, my] = [0, 0, 0, 0];
  let svg = "";
  for (const [, c, reste] of d.matchAll(/([MLCQSTZ])([^MLCQSTZ]*)/g)) {
    if (c === "Z") {
      svg += "z";
      [cx, cy] = [mx, my];
      continue;
    }
    const n = (reste.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const pas = { M: 2, L: 2, T: 2, S: 4, Q: 4, C: 6 }[c];
    svg += c.toLowerCase();
    let colle = true;
    for (let i = 0; i < n.length; i += pas) {
      for (let k = 0; k < pas; k += 1) {
        const v = Math.round((n[i + k] - (k % 2 ? cy : cx)) * 10) / 10;
        const t = String(v).replace(/^(-?)0\./, "$1.");
        svg += colle || t[0] === "-" ? t : ` ${t}`;
        colle = false;
      }
      cx = n[i + pas - 2];
      cy = n[i + pas - 1];
      if (c === "M" && i === 0) [mx, my] = [cx, cy];
    }
  }
  return svg;
}

/** Points d'une grande forme ramenés à l'unité entière (un quart de poids en moins) ; les petites restent fines. */
function arrondi(d) {
  const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  return Math.max(...xs) - Math.min(...xs) < 30 ? d : mapD(d, (x, y) => [Math.round(x), Math.round(y)]);
}

/** Attributs d'un plomb. Rouge = épaisseur visible, vert = clarté : dès 7, un plomb de silhouette est plus foncé. */
const serti = (l, doux = false) => `${l === 5 ? "" : ` stroke-width="${r1(l)}"`}${doux ? ' stroke="#aaa"' : l >= 7 ? ' stroke="#f00"' : ""}`;

/** Met en facteur les largeurs identiques de plombs voisins : <g stroke-width> au lieu d'un attribut chacun. */
function regrouper(plombs) {
  let svg = "";
  for (let i = 0; i < plombs.length; ) {
    const largeur = / stroke-width="[^"]+"(?: stroke="[^"]+")?/.exec(plombs[i])?.[0];
    let j = i;
    while (largeur && j < plombs.length && plombs[j].startsWith("<use") && plombs[j].includes(`${largeur}/>`)) j += 1;
    if (j - i > 2) {
      svg += `<g${largeur}>${plombs.slice(i, j).map((x) => x.replace(largeur, "")).join("")}</g>`;
      i = j;
    } else {
      svg += plombs[i];
      i += 1;
    }
  }
  return svg;
}

/** Préfixes courts des identifiants, un par calque : le SVG reste léger et deux calques ne se gênent jamais. */
const COURT = { fond: "f", aura: "u", cape: "c", corps: "o", tenue: "n", tete: "t", cheveux: "h", accessoire: "s", arme: "r", blessure: "b", eclat: "e" };

class Calque {
  constructor(dessin, id) {
    this.nom = id;
    this.id = COURT[id] ?? id;
    this.dessin = dessin;
    this.n = 0;
    this.degrades = new Map();
    this.formes = [];
    this.passes = [];
    this.courante = null;
  }

  passe() {
    if (!this.courante) {
      this.courante = { verre: [], plomb: [] };
      this.passes.push(this.courante);
    }
    return this.courante;
  }

  forme(d) {
    this.n += 1;
    const id = `${this.id}${this.n}`;
    this.formes.push(`<path id="${id}" d="${compact(this.dessin.entier ? arrondi(d) : d)}"/>`);
    return id;
  }

  /** Dégradé (partagé) d'une couleur de verre ; rend « url(#…) ». */
  degrade(couleur, v) {
    if (couleur.lueur) {
      const [cx, cy, r] = couleur.lueur;
      const cle = JSON.stringify(couleur);
      if (!this.degrades.has(cle)) {
        const id = `${this.id}g${this.degrades.size}`;
        const stops = couleur.teintes.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
        this.degrades.set(cle, { id, def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops}</radialGradient>` });
      }
      return `url(#${this.degrades.get(cle).id})`;
    }
    const [a, b, c] = verreDe(couleur);
    const teinte = `${a}${b}${c}`;
    const cle = `${teinte}${v}`;
    if (!this.degrades.has(cle)) {
      const id = `${this.id}g${this.degrades.size}`;
      const [x1, y1, x2, y2] = SENS[v];
      const axe = `id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
      // Le même verre sous une autre lumière reprend les teintes du premier (href) : le SVG reste léger.
      const def = this.degrades.has(teinte)
        ? `<linearGradient ${axe} href="#${this.degrades.get(teinte).id}"/>`
        : `<linearGradient ${axe}><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
      this.degrades.set(cle, { id, def });
      if (!this.degrades.has(teinte)) this.degrades.set(teinte, { id, def: "" });
    }
    return `url(#${this.degrades.get(cle).id})`;
  }

  verre(d, couleur, { plomb = 5, v, op, doux = false, troue = false } = {}) {
    const passe = this.passe();
    const id = this.forme(d);
    const sens = v ?? (this.n * 7) % SENS.length;
    passe.verre.push(`<use href="#${id}" fill="${this.degrade(couleur, sens)}"${op ? ` opacity="${op}"` : ""}${troue ? ' fill-rule="evenodd"' : ""}/>`);
    passe.plomb.push(plomb > 0 ? `<use href="#${id}"${serti(plomb, doux)}${troue ? ' fill-rule="evenodd"' : ""}/>` : op ? "" : `<use href="#${id}" stroke="none"/>`);
    return this;
  }

  cercle(x, y, r, couleur, opts) {
    return this.verre(rond(x, y, r), couleur, opts);
  }

  decoupe(contour, remplir, { plomb = 6, doux = false } = {}) {
    const passe = this.passe();
    const id = this.forme(contour);
    this.formes.push(`<clipPath id="${id}c"><use href="#${id}"/></clipPath>`);
    const ouvre = `<g clip-path="url(#${id}c)">`;
    passe.verre.push(ouvre);
    passe.plomb.push(ouvre);
    remplir(this);
    if (this.courante !== passe) raler("pas de peint() à l'intérieur d'une decoupe()");
    passe.verre.push("</g>");
    passe.plomb.push("</g>");
    if (plomb > 0) passe.plomb.push(`<use href="#${id}" fill="none"${serti(plomb, doux)}/>`);
    return this;
  }

  trait(d, { l = 4, doux = false } = {}) {
    this.passe().plomb.push(`<path d="${d}" fill="none"${serti(l, doux)}/>`);
    return this;
  }

  peint(svg) {
    this.courante = null;
    this.passes.push(svg);
    return this;
  }

  /** Définition libre (dégradé, découpe…) ; les identifiants doivent commencer par le nom du calque. */
  def(svg) {
    this.formes.push(svg);
    return this;
  }

  rendu() {
    const { w, h, lumiere, eteint } = this.dessin;
    const zone = `filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"`;
    // Les deux filtres pèsent 2 Ko : on ne les écrit que dans les calques toujours présents, à l'identique.
    // Un calque venu d'un autre dessin (une cape de saison) trouve donc toujours les siens.
    const v = eteint ? "ve" : "vv";
    const premier = this.dessin.premier() === this.nom;
    const filtres = !premier && !["fond", "corps"].includes(this.nom)
      ? ""
      : // Le verre : grain étiré du verre coulé × lumière du soleil qui baisse en s'éloignant.
        `<filter id="${v}" ${zone}><feTurbulence type="fractalNoise" baseFrequency=".011 .034" numOctaves="2" seed="7"/><feColorMatrix values="1.6 0 0 0 .2 1.6 0 0 0 .2 1.6 0 0 0 .2 0 0 0 0 1" result="g"/><feDiffuseLighting in="SourceAlpha" surfaceScale="0" diffuseConstant="1.05" lighting-color="#FFFAF0"><fePointLight x="${lumiere[0]}" y="${lumiere[1]}" z="${lumiere[2]}"/></feDiffuseLighting><feComposite in2="g" operator="arithmetic" k1=".17" k2=".83" result="l"/><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.13" k2=".02"/>${eteint ? '<feColorMatrix type="saturate" values=".7"/>' : ""}<feComposite in2="SourceAlpha" operator="in"/></filter>` +
        // Le plomb : le rouge de la source est le dessin des plombs. Ombre portée dans le verre, reflet
        // décalé le long du sertissage, puis relief de laiton.
        `<filter id="lp" ${zone}><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0"/><feComposite in2="SourceAlpha" operator="in" result="m"/><feGaussianBlur stdDeviation="6"/><feColorMatrix values="0 0 0 0 .26 0 0 0 0 .09 0 0 0 0 .19 0 0 0 .56 0"/><feComposite in2="SourceAlpha" operator="in" result="o"/><feOffset in="m" dx="2.2" dy="3"/><feGaussianBlur stdDeviation=".9"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .98 0 0 0 0 .9 0 0 0 .5 0"/><feComposite in2="SourceAlpha" operator="in" result="r"/><feGaussianBlur in="m" stdDeviation="1.5" result="h"/><feDiffuseLighting surfaceScale="4" diffuseConstant=".95" lighting-color="${PLOMB}" result="q"><feDistantLight azimuth="235" elevation="45"/></feDiffuseLighting><feFlood flood-color="${PATINE}" result="t"/><feComposite in="q" in2="t" operator="arithmetic" k2=".72" k3=".62"/><feComposite in2="m" operator="in" result="l"/><feColorMatrix in="SourceGraphic" values="0 0 0 0 .2 0 0 0 0 .07 0 0 0 0 .08 .5 -.5 0 0 0"/><feComposite in2="SourceAlpha" operator="in" result="k"/><feMerge><feMergeNode in="o"/><feMergeNode in="r"/><feMergeNode in="l"/><feMergeNode in="k"/></feMerge></filter>`;
    const svg = this.passes
      .map((p) =>
        typeof p === "string"
          ? p
          : `<g filter="url(#${v})">${p.verre.join("")}</g><g filter="url(#lp)" fill="#000" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${regrouper(p.plomb)}</g>`,
      )
      .join("");
    return { id: this.nom, svg, defs: filtres + [...this.degrades.values()].map((g) => g.def).join("") + this.formes.join("") };
  }
}

/**
 * Un dessin. `lumiere` = [x, y, hauteur] du soleil ; plus la hauteur est grande, plus la lumière est égale.
 * `eteint` baisse la saturation de tous les verres (personnage blessé).
 * `entier` arrondit les grandes formes à l'unité : pour les grands dessins très peuplés (bandes d'adversaires, décors).
 */
export function vitrail({ w = 512, h = 512, lumiere = [w * 0.4, h * 0.2, w * 0.85], eteint = false, entier = false } = {}) {
  const calques = [];
  const dessin = {
    w,
    h,
    lumiere: lumiere.map(Math.round),
    eteint,
    entier,
    calque(id) {
      if (calques.some((c) => c.nom === id)) raler(`calque « ${id} » déjà ouvert`);
      const calque = new Calque(dessin, id);
      calques.push(calque);
      return calque;
    },
    /** Tous les calques, dans l'ordre où ils ont été ouverts ; les calques vides sont retirés. */
    premier: () => calques.find((c) => c.passes.length > 0 && c.nom !== "fond")?.nom,
    calques: () => calques.filter((c) => c.passes.length > 0).map((c) => c.rendu()),
  };
  return dessin;
}

// ===================================================================================================
// 4. OBJETS
// ===================================================================================================

/**
 * Un tissu, un rocher, une aile : un contour partagé en panneaux par des lignes de pli.
 * `lignes` : listes de points [[x, y], …], dans l'ordre (de gauche à droite, ou de haut en bas si elles sont
 * couchées ; `sens`: "droite" ou "bas" pour l'imposer). `couleurs[0]` est le premier panneau, `couleurs[i]` celui qui suit la ligne i ; la liste tourne.
 * plomb : contour ; pli : lignes intérieures ; doux : plombs fondus (lointains).
 */
export function plis(L, contour, lignes, couleurs, { plomb = 7, pli = 4, v, sens, doux = false } = {}) {
  L.decoupe(
    contour,
    (c) => {
      c.verre("M-400 -400L1600 -400L1600 1900L-400 1900Z", couleurs[0], { plomb: 0, v: v ?? 0 });
      lignes.forEach((ligne, i) => {
        const [a, b] = [ligne[0], ligne[ligne.length - 1]];
        const debout = sens ? sens === "droite" : Math.abs(b[1] - a[1]) >= Math.abs(b[0] - a[0]);
        const suite = debout ? `L1600 ${r1(b[1])}L1600 ${r1(a[1])}Z` : `L${r1(b[0])} 1900L${r1(a[0])} 1900Z`;
        c.verre(lisse(ligne, false) + suite, couleurs[(i + 1) % couleurs.length], { plomb: pli, v, doux });
      });
    },
    { plomb, doux },
  );
  return L;
}

// Les objets se dessinent autour de 0;0 puis se posent avec { x, y, s, r }. Chacun rend le calque.

/** Rivets, têtes de vis : petites pastilles de laiton. pts = [[x, y], …]. */
export function rivets(L, pts, { r = 4.5, couleur = "laiton" } = {}) {
  for (const [x, y] of pts) L.cercle(x, y, r, couleur, { plomb: 2.5, v: 0 });
  return L;
}

/** Rouage : couronne dentée, bras et moyeu. */
export function rouage(L, { x, y, r = 40, nombre = 12, couleur = "laiton", trou = "ambre", bras = 5, phase = 0, plomb = 4 } = {}) {
  L.verre(dents(x, y, r * 0.86, nombre, r * 0.2, phase), couleur, { plomb, v: 0 });
  if (bras > 0) {
    for (let i = 0; i < bras; i += 1) L.verre(secteur(x, y, r * 0.32, r * 0.66, phase + (i * 360) / bras + 9, phase + ((i + 1) * 360) / bras - 9), trou, { plomb: plomb * 0.6, v: 2 });
  }
  L.cercle(x, y, r * 0.16, trou, { plomb: plomb * 0.6 });
  return L;
}

/**
 * Le marteau de Pierre. x;y = centre de la masse, le manche descend de `long`.
 * type : "charpente" (acier et laiton), "piston" (énorme, à vapeur), "paratonnerre" (cuivre).
 */
export function marteau(L, { x, y, r = 0, s = 1, long = 380, type = "charpente", orne = false } = {}) {
  const p = (d) => pose(d, { x, y, s, r });
  if (type === "charpente") {
    const fer = ["#DCE8F7", "#7F9BC0", "#4C6795"];
    L.verre(p(ruban([0, 20], [3, long * 0.5], [0, long], 21, 24)), "bois", { plomb: 7, v: 3 });
    L.verre(p("M-34 -27L34 -27L34 27L-34 27Z"), nuance(fer, -0.12), { plomb: 7, v: 2 });
    L.verre(p("M-34 -31L-46 -31L-60 -36L-64 0L-60 36L-46 31L-34 31Z"), fer, { plomb: 7, v: 0 });
    L.verre(p("M34 -31L46 -31L60 -36L64 0L60 36L46 31L34 31Z"), fer, { plomb: 7, v: 1 });
    L.verre(p("M-16 -34L16 -34L16 36L10 46L-10 46L-16 36Z"), "laiton", { plomb: 4.5, v: 0 });
    if (orne) for (const k of [-1, 1]) L.verre(p(pose("M-7 -33L7 -33L7 33L-7 33Z", { x: k * 40 })), "miel", { plomb: 3.5, v: 0 });
    L.verre(goutteEn(p, 0, 0, orne ? 42 : 34), orne ? "givre" : "pluie", { plomb: 3.5, v: 0 });
  }
  if (type === "piston") {
    const fer = ["#DCE8F7", "#7F9BC0", "#4C6795"];
    L.verre(p(ruban([0, 30], [0, long * 0.5], [0, long], 24, 26)), "bois", { plomb: 7, v: 3 });
    for (const k of [0.34, 0.62]) L.verre(p(plaque(0, long * k, 32, 20, 4)), "laiton", { plomb: 4, v: 0 });
    for (const k of [-18, 18]) L.verre(p(plaque(56, k, 60, 13, 3)), fer, { plomb: 4, v: 2 });
    L.verre(p("M74 -40L98 -46Q108 0 98 46L74 40Z"), "cuivre", { plomb: 7, v: 1 });
    L.verre(p("M-98 -54L-58 -48L-58 48L-98 54Q-112 0 -98 -54Z"), fer, { plomb: 7, v: 0 });
    L.trait(p("M-78 -50L-78 50"), { l: 4 });
    L.verre(p("M-60 -40L36 -40Q46 -40 46 -30L46 30Q46 40 36 40L-60 40Z"), "laiton", { plomb: 7, v: 0 });
    L.verre(p("M-60 -40L-46 -40L-46 40L-60 40ZM32 -40L36 -40Q46 -40 46 -30L46 30Q46 40 36 40L32 40Z"), "cuivre", { plomb: 4, v: 2 });
    L.verre(p("M-34 -40L-30 -58L-6 -58L-2 -40Z"), "cuivre", { plomb: 5, v: 0 });
    // manomètre
    L.verre(p(rond(-7, 0, 29)), "miel", { plomb: 5, v: 0 });
    L.verre(p(rond(-7, 0, 21)), "lin", { plomb: 3, v: 2 });
    const c = poseur({ x, y, s, r });
    const t = (a, b) => `M${P(c(...a))}L${P(c(...b))}`;
    L.peint(`<path d="${[-120, -75, -30, 15, 60, 105].map((a) => t(polaire(-7, 0, 13, a), polaire(-7, 0, 18, a))).join("")}" stroke="${TRAIT}" stroke-width="${2 * s}"/><path d="${t([-10, 5], polaire(-7, 0, 16, 62))}" stroke="#D8354A" stroke-width="${3.4 * s}" stroke-linecap="round"/>`);
  }
  if (type === "paratonnerre") {
    // la même masse que « charpente », devenue cuivre, coiffée d'une pointe et bobinée d'une spire
    L.verre(p(ruban([0, 20], [0, long * 0.5], [0, long], 17, 20)), "cuivre", { plomb: 7, v: 3 });
    for (let i = 0; i < 4; i += 1) L.verre(p(pose(plaque(0, 0, 42 - i * 4, 14, 6), { y: 58 + i * 18, r: -12 })), i % 2 ? "miel" : "cuivre", { plomb: 4, v: 0 });
    L.verre(p("M-8 -30L-5 -62L0 -104L5 -62L8 -30Z"), "miel", { plomb: 6, v: 1 });
    L.verre(p(rond(0, -50, 13)), "givre", { plomb: 5, v: 0 });
    L.verre(p("M-34 -27L34 -27L34 27L-34 27Z"), nuance("cuivre", -0.2), { plomb: 7, v: 2 });
    for (const k of [-1, 1]) L.verre(p(pose("M-34 -31L-46 -31L-64 -42Q-56 0 -64 42L-46 31L-34 31Z", { miroir: k > 0 })), "cuivre", { plomb: 7, v: k < 0 ? 0 : 1 });
    L.verre(p("M-17 -35L17 -35L17 37L10 46L-10 46L-17 37Z"), "miel", { plomb: 4.5, v: 0 });
    L.verre(goutteEn(p, 0, 0, 38), "givre", { plomb: 3.5, v: 0 });
  }
  return L;
}
const goutteEn = (p, x, y, h) => p(goutte(x, y, h));

/** Épée, pointe en haut, poignée en 0;0. garde : "droite", "rouage" (demi-engrenage) ; large : 18 rapière, 40 espadon. */
export function epee(L, { x, y, r = 0, s = 1, long = 300, large = 30, garde = "droite", metal = "acier", ornement = "laiton" } = {}) {
  const p = (d) => pose(d, { x, y, s, r });
  const l = large / 2;
  L.verre(p(poly([[-l, -26], [-l * 0.86, -long + large * 1.4], [0, -long], [0, -26]])), nuance(metal, 0.25), { plomb: 6, v: 0 });
  L.verre(p(poly([[l, -26], [l * 0.86, -long + large * 1.4], [0, -long], [0, -26]])), nuance(metal, -0.16), { plomb: 6, v: 1 });
  L.verre(p(plaque(0, 22, 13, 56, 4)), "cuir", { plomb: 5, v: 0 });
  for (const k of [8, 22, 36]) L.trait(p(`M-6 ${k + 3}L6 ${k - 3}`), { l: 2.5 });
  if (garde === "rouage") {
    L.verre(p(dents(0, -14, 30, 12, 7, 15)), ornement, { plomb: 5, v: 0 });
    L.verre(p(rond(0, -14, 15)), "rubis", { plomb: 4, v: 0 });
  } else L.verre(p(lisse([[-large * 1.7, -18, 1], [0, -26], [large * 1.7, -18, 1], [large * 1.5, -4, 1], [0, -8], [-large * 1.5, -4, 1]])), ornement, { plomb: 5, v: 0 });
  L.verre(p(rond(0, 58, 12)), ornement, { plomb: 5, v: 0 });
  return L;
}

/** Arc bandé vers la droite (miroir pour la gauche), centré sur la poignée ; fleche : posée sur la corde. */
export function arc(L, { x, y, r = 0, s = 1, miroir = false, bois = "bois", fleche = false } = {}) {
  const o = { x, y, s, r, miroir };
  const p = (d) => pose(d, o);
  const c = poseur(o);
  L.peint(`<path d="M${P(c(-34, -148))}L${P(c(fleche ? -92 : -34, 0))}L${P(c(-34, 148))}" fill="none" stroke="#FFF6DC" stroke-width="${r1(3 * s)}"/>`);
  for (const k of [-1, 1]) L.verre(p(fuseau([[6, k * 14], [22, k * 70], [-8, k * 122], [-38, k * 152]], [17, 18, 12, 5], 9)), k < 0 ? bois : nuance(bois, -0.12), { plomb: 6, v: 0 });
  L.verre(p(plaque(5, 0, 19, 44, 5)), "cuir", { plomb: 5, v: 0 });
  for (const k of [-1, 1]) L.verre(p(plaque(5, k * 24, 23, 9, 3)), "laiton", { plomb: 4, v: 0 });
  if (fleche) {
    L.verre(p("M-92 -3L64 -3L64 3L-92 3Z"), "lin", { plomb: 3, v: 0 });
    L.verre(p("M60 -10L92 0L60 10Z"), "acier", { plomb: 4, v: 0 });
  }
  return L;
}

/**
 * Bouclier rond : large jante de métal rivetée, champ partagé en quartiers cintrés, umbo en rouage.
 * encoches : entailles taillées dans la jante, serrées en haut comme des marques qu'on compte (`de` : angle de la
 * première, `ecart` : degrés entre deux) ; use : griffures et bosse (bouclier qui a servi).
 */
export function bouclier(L, { x, y, r = 90, tour = 0, couleurs = ["rubis", "lin"], quartiers = 6, encoches = 0, de = -56, ecart = 14, metal = "laiton", umbo = "miel", use = false } = {}) {
  const q = (a, k) => polaire(x, y, r * k, a);
  L.cercle(x, y, r, metal, { plomb: 8, v: 0 });
  L.verre(rond(x, y, r * 0.95) + rond(x, y, r * 0.86), nuance(metal, 0.35), { plomb: 0, v: 1, troue: true, op: 0.6 });
  L.decoupe(
    rond(x, y, r * 0.79),
    (c) => {
      for (let i = 0; i < quartiers; i += 1) {
        const [a, b] = [tour + (i * 360) / quartiers, tour + ((i + 1) * 360) / quartiers];
        const m = 360 / quartiers;
        // le trait de coupe s'incurve : les quartiers tournent comme les pales d'une roue
        c.verre(`M${P([x, y])}Q${P(q(a + 20, 0.5))} ${P(q(a, 0.9))}L${P(q(a + m / 3, 1.1))}L${P(q(a + (2 * m) / 3, 1.1))}L${P(q(b, 0.9))}Q${P(q(b + 20, 0.5))} ${P([x, y])}Z`, i % 2 ? couleurs[1] : nuance(couleurs[0], i % 4 ? -0.1 : 0.12), { plomb: 4, v: i % 4 });
      }
    },
    { plomb: 5 },
  );
  if (use) for (const [a, b] of [[[118, 0.42], [100, 0.72]], [[126, 0.46], [110, 0.76]], [[222, 0.5], [236, 0.74]]]) L.trait(`M${P(q(...a))}L${P(q(...b))}`, { l: 2.5, doux: true });
  L.verre(dents(x, y, r * 0.27, 10, r * 0.07, tour), metal, { plomb: 5, v: 0 });
  L.cercle(x, y, r * 0.185, umbo, { plomb: 4, v: 0 });
  const [d0, d1] = [de - ecart * 0.7, de + ecart * (encoches - 0.3)];
  const clous = Array.from({ length: 12 }, (_, i) => tour + 15 + i * 30).filter((a) => !encoches || [a, a - 360].every((u) => u < d0 || u > d1));
  rivets(L, clous.map((a) => q(a, 0.895)), { r: r * 0.042, couleur: "soleil" });
  for (let i = 0; i < encoches; i += 1) {
    const a = de + i * ecart;
    const [g, h] = [(ecart * 0.31), 0.035];
    L.verre(`M${P(q(a - g, 1 + h))}L${P(q(a - g * 0.3, 0.83))}L${P(q(a + g * 0.45, 0.835))}L${P(q(a + g, 1 + h))}Z`, ["#6E4A3A", "#543426", "#43281F"], { plomb: 3, v: 0 });
  }
  return L;
}

/**
 * Main ouverte, paume vers nous, doigts vers le haut (sorts, saluts, « ce n'est pas moi »). Pouce à gauche ;
 * `miroir` l'inverse. ecart : 1 = détendue, 1.6 = doigts en éventail. verre : gant.
 */
export function mainOuverte(L, { x, y, r = 0, s = 1, miroir = false, peau = "claire", verre = null, ecart = 1 } = {}) {
  const t = PEAUX[peau];
  const [clair, base, rose, creux] = verre ? [nuance(verre, 0.25), verreDe(verre), nuance(verre, -0.14), nuance(verre, -0.5)[2]] : [t.lum, t.base, t.rose, t.trait];
  const o = { x, y, s, r, miroir };
  const p = (d) => pose(d, o);
  let traits = "";
  // un doigt : base large, léger galbe à la deuxième phalange, bout rond ; deux plis de peinture
  const doigt = (bx, by, long, l, a, c) => {
    const d = (q) => p(pose(q, { x: bx, y: by, r: a * ecart }));
    L.verre(d(lisse([[-l * 0.5, 12, 1], [-l * 0.47, -long * 0.25], [-l * 0.5, -long * 0.5], [-l * 0.42, -long * 0.82], [0, -long], [l * 0.42, -long * 0.82], [l * 0.5, -long * 0.5], [l * 0.47, -long * 0.25], [l * 0.5, 12, 1]])), c, { plomb: 4, v: 0 });
    for (const k of [0.33, 0.63]) traits += d(`M${r1(-l * 0.28)} ${r1(-long * k)}Q0 ${r1(-long * k + 3)} ${r1(l * 0.28)} ${r1(-long * k)}`);
  };
  doigt(26, -14, 50, 16, 17, base);
  doigt(-23, -19, 62, 18, -11, base);
  doigt(10, -23, 66, 18, 6, clair);
  doigt(-7, -23, 71, 19, -3, clair);
  // paume, talon, puis le pouce et son renflement
  L.decoupe(
    p(lisse([[-33, -22], [-16, -31], [8, -32], [31, -23], [36, -2], [31, 24], [22, 48, 1], [-20, 48, 1], [-30, 24], [-35, 0]])),
    (c) => {
      c.verre(p("M-90 -90L90 -90L90 90L-90 90Z"), clair, { plomb: 0, v: 0 });
      c.verre(p("M60 -26Q16 -4 14 60L70 60Z"), base, { plomb: 2.5, doux: true, v: 1 });
    },
    { plomb: 5 },
  );
  L.verre(p(lisse([[-14, 34, 1], [-34, 24], [-50, 2], [-68, -20], [-72, -34], [-61, -39], [-49, -28], [-36, -12], [-22, -8], [-8, 6], [-4, 24]])), rose, { plomb: 4, v: 2 });
  traits += p("M-26 -10Q-2 -14 24 -12M-52 -14Q-48 -18 -45 -24");
  return L.peint(`<path d="${traits}" fill="none" stroke="${creux}" stroke-width="${r1(1.9 * s)}" stroke-linecap="round" opacity=".6"/>`);
}

/**
 * Poing fermé sur un manche vertical (tourner avec r). Le dos de la main est à droite ; `miroir` l'inverse.
 * `verre` : gant ou gantelet de cette couleur (rivets : phalanges boulonnées), sinon main nue de la `peau`.
 */
export function poing(L, { x, y, r = 0, s = 1, miroir = false, verre = null, peau = "claire", rivets: boulons = false } = {}) {
  const t = PEAUX[peau];
  const [clair, base, ombre] = verre ? [nuance(verre, 0.2), verreDe(verre), nuance(verre, -0.12)] : [t.lum, t.base, t.ombre];
  const p = (d) => pose(d, { x, y, s, r, miroir });
  L.verre(p(lisse([[2, -34, 1], [24, -36], [42, -20], [46, 6], [38, 30], [18, 38, 1], [0, 36, 1]])), ombre, { plomb: 4.5, v: 1 });
  const doigts = [[-3, -21, 47], [-2, -5, 51], [-1, 11, 49], [2, 26, 42]];
  doigts.forEach(([fx, fy, l], i) => L.verre(p(plaque(fx, fy, l, 16, 7.5)), i % 2 ? base : clair, { plomb: 3.5, v: 2 }));
  L.verre(p(lisse([[34, -28], [20, -42], [-2, -44], [-22, -37], [-25, -29], [-14, -26], [6, -28], [20, -22]])), clair, { plomb: 3.5, v: 2 });
  if (boulons) rivets(L, doigts.map(([fx, fy, l]) => poseur({ x, y, s, r, miroir })(fx + l * 0.3, fy)), { r: 3.6 * s, couleur: "soleil" });
  return L;
}

/** Épaulière de laiton riveté : trois lames et un dôme. À gauche de l'image ; `miroir` pour l'autre épaule. */
export function epauliere(L, { x, y, s = 1, r = 0, miroir = false, couleur = "laiton", gemme = null } = {}) {
  const p = (d) => pose(d, { x, y, s, r, miroir });
  L.verre(p(lisse([[-66, 40, 1], [-88, 104, 1], [-18, 118, 1], [24, 66, 1]])), nuance(couleur, -0.24), { plomb: 6, v: 1 });
  L.verre(p(lisse([[-70, 6, 1], [-84, 70, 1], [4, 86, 1], [44, 34, 1]])), nuance(couleur, -0.1), { plomb: 6, v: 0 });
  L.verre(p(lisse([[-78, 42, 1], [-74, -10], [-36, -52], [16, -58], [62, -34], [70, 2, 1], [20, 24], [-26, 40]])), couleur, { plomb: 7, v: 0 });
  L.verre(p(lisse([[-78, 42, 1], [-26, 40], [20, 24], [70, 2, 1], [68, -16, 1], [16, 4], [-30, 20], [-78, 22, 1]])), nuance(couleur, 0.35), { plomb: 4, v: 0 });
  const c = poseur({ x, y, s, r, miroir });
  rivets(L, [[-66, 31], [-28, 30], [14, 15], [52, 0], [-72, 88], [-22, 101]].map((q) => c(...q)), { r: 4.4 * s, couleur: "soleil" });
  if (gemme) L.verre(p(goutte(-6, -20, 34)), gemme, { plomb: 4, v: 0 });
  return L;
}

/** Rouleau de plan : cylindre de papier le long de a → b, bout enroulé en b. */
export function rouleau(L, a, b, l = 30, { couleur = "lin", ruban: noeud = "azur" } = {}) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  L.verre(ruban(a, m, b, l), couleur, { plomb: 6, v: 0 });
  const r = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  L.verre(pose(rond(0, 0, l * 0.3, l * 0.52), { x: b[0], y: b[1], r }), nuance(couleur, 0.5), { plomb: 5, v: 0 });
  L.verre(pose(rond(0, 0, l * 0.13, l * 0.25), { x: b[0], y: b[1], r }), nuance(couleur, -0.4), { plomb: 3, v: 0 });
  if (noeud) L.verre(pose(plaque(0, 0, 10, l + 3, 2), { x: m[0], y: m[1], r }), noeud, { plomb: 4, v: 0 });
  return L;
}

/** Compas de laiton, charnière en 0;0, pointes vers le bas ; ouvert de `angle` degrés. */
export function compas(L, { x, y, s = 1, r = 0, angle = 34 } = {}) {
  for (const k of [-1, 1]) {
    const q = (d) => pose(pose(d, { r: (-k * angle) / 2 }), { x, y, s, r });
    L.verre(q("M-9 0L9 0L7 92L-7 92Z"), k < 0 ? "laiton" : nuance("laiton", -0.15), { plomb: 5, v: 3 });
    L.verre(q("M-6 92L6 92L0 130Z"), "acier", { plomb: 4, v: 0 });
  }
  const c = (d) => pose(d, { x, y, s, r });
  L.verre(c(secteur(0, 0, 52, 60, 180 - angle / 2 - 5, 180 + angle / 2 + 5)), "cuivre", { plomb: 3.5, v: 0 });
  L.verre(c("M-5 -30L5 -30L6 -10L-6 -10Z"), "laiton", { plomb: 4, v: 0 });
  L.verre(c(rond(0, 0, 14)), "laiton", { plomb: 5, v: 0 });
  L.verre(c(rond(0, 0, 5)), "rubis", { plomb: 2.5, v: 0 });
  return L;
}

/** Montre à gousset. heure = [petite, grande] aiguille en degrés. Anneau en haut. */
export function montre(L, { x, y, r = 30, tour = 0, heure = [-60, 60], boitier = "laiton", cadran = "lin" } = {}) {
  const c = poseur({ x, y, r: tour });
  const p = (d) => mapD(d, c);
  L.verre(p(rond(0, -r * 1.36, r * 0.24) + rond(0, -r * 1.36, r * 0.12)), boitier, { plomb: r > 24 ? 3.5 : 2.5, v: 0, troue: true });
  L.verre(p(plaque(0, -r * 1.07, r * 0.36, r * 0.26, 2)), boitier, { plomb: r > 24 ? 3.5 : 2.5, v: 0 });
  L.cercle(x, y, r, boitier, { plomb: r > 24 ? 5 : 3.5, v: 0 });
  L.cercle(x, y, r * 0.76, cadran, { plomb: r > 24 ? 3 : 2, v: 2 });
  const t = (a, b) => `M${P(c(...a))}L${P(c(...b))}`;
  const heures = Array.from({ length: 12 }, (_, i) => t(polaire(0, 0, r * (i % 3 ? 0.6 : 0.5), i * 30), polaire(0, 0, r * 0.66, i * 30))).join("");
  L.peint(`<g stroke="#3A4A8C" stroke-linecap="round"><path d="${heures}" stroke-width="${r1(r * 0.05)}"/><path d="${t([0, 0], polaire(0, 0, r * 0.34, heure[0]))}" stroke-width="${r1(r * 0.13)}"/><path d="${t([0, 0], polaire(0, 0, r * 0.54, heure[1]))}" stroke-width="${r1(r * 0.09)}"/></g>`);
  return L;
}

/** Fiole de verre bouchée, à moitié pleine. h : hauteur totale. */
export function fiole(L, { x, y, h = 60, r = 0, liquide = "emeraude", ronde = true } = {}) {
  const p = (d) => pose(d, { x, y, s: h / 100, r });
  const corps = ronde ? "M-11 -34L-11 -14Q-34 0 -34 20Q-34 50 0 50Q34 50 34 20Q34 0 11 -14L11 -34Z" : "M-13 -34L-13 -22L-17 -14L-17 42Q-17 50 -9 50L9 50Q17 50 17 42L17 -14L13 -22L13 -34Z";
  L.decoupe(
    p(corps),
    (c) => {
      c.verre(p("M-60 -60L60 -60L60 60L-60 60Z"), "givre", { plomb: 0, v: 0 });
      c.verre(p("M-60 6Q-20 -4 0 6Q20 14 60 4L60 60L-60 60Z"), liquide, { plomb: 3, v: 2 });
    },
    { plomb: h > 44 ? 5 : 3.5 },
  );
  L.verre(p("M-9 -50L9 -50L12 -34L-12 -34Z"), "bois", { plomb: h > 44 ? 4 : 3, v: 0 });
  return L;
}

/** Fanion : hampe de a (bas) à b (haut) et flamme de tissu qui flotte vers `sens` ; emblème : (calque, x, y). */
export function banniere(L, { bas, haut, l = 130, h = 110, sens = 1, couleur = "azur", hampe = "bois", embleme = null } = {}) {
  const [x, y] = haut;
  L.verre(ruban(bas, [(bas[0] + x) / 2, (bas[1] + y) / 2], haut, 12, 11), hampe, { plomb: 6, v: 3 });
  const k = sens;
  plis(
    L,
    lisse([[x, y + 12, 1], [x + k * l * 0.35, y + 2], [x + k * l * 0.7, y + 18], [x + k * l, y + 6, 1], [x + k * l * 0.82, y + h * 0.5, 1], [x + k * l * 0.98, y + h * 0.92, 1], [x + k * l * 0.66, y + h + 4], [x + k * l * 0.33, y + h * 0.9], [x, y + h, 1]]),
    [
      [[x + k * l * (k > 0 ? 0.24 : 0.76), y - 20], [x + k * l * (k > 0 ? 0.3 : 0.7), y + h * 0.5], [x + k * l * (k > 0 ? 0.22 : 0.78), y + h + 20]],
      [[x + k * l * (k > 0 ? 0.72 : 0.28), y - 20], [x + k * l * (k > 0 ? 0.66 : 0.34), y + h * 0.5], [x + k * l * (k > 0 ? 0.72 : 0.28), y + h + 20]],
    ],
    [nuance(couleur, -0.12), nuance(couleur, 0.14), couleur],
    { sens: "droite" },
  );
  L.cercle(x, y, 9, "laiton", { plomb: 4, v: 0 });
  if (embleme) embleme(L, x + k * l * 0.46, y + h * 0.52);
  return L;
}

/** Lunettes d'atelier : deux verres cerclés de laiton. Se placent par une fonction p (T.G, T.F, pose…). */
export function lunettes(L, p, { y = 0, ecart = 34, r = 24, verre = "turquoise", sangle = "cuir" } = {}) {
  L.verre(p(lisse([[-96, y - 4, 1], [-50, y - 13], [0, y - 15], [50, y - 13], [96, y - 4, 1], [94, y + 12, 1], [50, y + 6], [0, y + 4], [-50, y + 6], [-94, y + 12, 1]])), sangle, { plomb: 5, v: 2 });
  L.verre(p(plaque(0, y - 2, ecart, 11, 3)), "laiton", { plomb: 4, v: 0 });
  for (const k of [-1, 1]) {
    L.verre(p(rond(k * ecart, y, r)), "laiton", { plomb: 5, v: 0 });
    L.verre(p(rond(k * ecart, y, r * 0.72)), verre, { plomb: 4, v: 0 });
    L.verre(p(`M${k * ecart - r * 0.5} ${y + r * 0.1}L${k * ecart - r * 0.05} ${y - r * 0.6}L${k * ecart + r * 0.24} ${y - r * 0.55}L${k * ecart - r * 0.34} ${y + r * 0.38}Z`), "givre", { plomb: 0, v: 0 });
  }
  return L;
}

/** Contour d'un éclair, de a à b. amp : ampleur des zigzags ; crans : nombre de cassures (3 ou 4 : lisible en petit). */
export function eclair([x0, y0], [x1, y1], { l = 16, amp = 16, crans = 5, sens = 1 } = {}) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const m = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / m, dx / m];
  const gauche = [];
  const droite = [];
  for (let i = 0; i <= crans; i += 1) {
    const t = i / crans;
    const o = i === 0 || i === crans ? 0 : (i % 2 ? 1 : -1) * amp * sens * (0.75 + 0.35 * Math.sin(i * 2.4));
    const e = (l / 2) * (1 - t) * (i === 0 ? 0.8 : 1);
    // chaque cassure est décalée le long du trait : l'éclair garde ses angles vifs
    const g = i % 2 ? 0.05 : -0.05;
    gauche.push([x0 + dx * (t + g * 0.6) + nx * (o + e), y0 + dy * (t + g * 0.6) + ny * (o + e)]);
    droite.push([x0 + dx * (t - g * 0.6) + nx * (o - e), y0 + dy * (t - g * 0.6) + ny * (o - e)]);
  }
  gauche[crans] = [x1, y1];
  return poly([...gauche, ...droite.slice(0, -1).reverse()]);
}

/** Contour festonné : nuage, fumée, mousse, feuillage. bosses : nombre de festons, creux : leur rondeur. */
export function nuage(x, y, rx, ry, { bosses = 7, creux = 0.42, tour = 0, plat = false } = {}) {
  const pts = [];
  for (let i = 0; i < bosses; i += 1) {
    const a = tour + (i * 360) / bosses + (i % 2 ? 7 : -5);
    const [px, py] = polaire(0, 0, 1, a);
    pts.push([x + px * rx * 0.86, y + py * ry * 0.86 * (plat && py > 0 ? 0.45 : 1)]);
  }
  let d = `M${P(pts[0])}`;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % bosses];
    const mx = (p[0] + q[0]) / 2 - x;
    const my = (p[1] + q[1]) / 2 - y;
    const k = 1 + creux;
    d += `C${P([x + mx * k + (p[0] - x - mx) * 0.9, y + my * k + (p[1] - y - my) * 0.9])} ${P([x + mx * k + (q[0] - x - mx) * 0.9, y + my * k + (q[1] - y - my) * 0.9])} ${P(q)}`;
  });
  return `${d}Z`;
}

/** Un nuage en verre : son contour et deux ou trois boucles intérieures. */
export function nuee(L, x, y, rx, ry, couleur, { bosses = 8, tour = 0, plomb = 7, v = 0 } = {}) {
  L.decoupe(
    nuage(x, y, rx, ry, { bosses, tour }),
    (c) => {
      c.verre(poly([[x - 2 * rx, y - 2 * ry], [x + 2 * rx, y - 2 * ry], [x + 2 * rx, y + 2 * ry], [x - 2 * rx, y + 2 * ry]]), couleur, { plomb: 0, v });
      c.verre(nuage(x + rx * 0.3, y + ry * 0.62, rx * 0.66, ry * 0.62, { bosses: 7, tour: 20 }), nuance(couleur, -0.16), { plomb: 3.5, v });
      c.verre(nuage(x - rx * 0.52, y + ry * 0.5, rx * 0.44, ry * 0.42, { bosses: 6, tour: 40 }), nuance(couleur, 0.16), { plomb: 3.5, v });
    },
    { plomb },
  );
  return L;
}

/** Points régulièrement espacés sur une courbe passant par pts : [{ x, y, r }], r = direction en degrés. */
export function jalons(pts, nombre) {
  const fin = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i += 1) {
    const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n - 1, i + 2)]];
    for (let k = 0; k < 24; k += 1) {
      const t = k / 24;
      fin.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t ** 3)));
    }
  }
  fin.push(pts[n - 1]);
  const cumul = [0];
  for (let i = 1; i < fin.length; i += 1) cumul.push(cumul[i - 1] + Math.hypot(fin[i][0] - fin[i - 1][0], fin[i][1] - fin[i - 1][1]));
  return Array.from({ length: nombre }, (_, q) => {
    const but = (cumul[cumul.length - 1] * q) / Math.max(1, nombre - 1);
    const trouve = cumul.findIndex((c) => c >= but);
    const i = trouve < 0 ? fin.length - 2 : Math.min(fin.length - 2, Math.max(0, trouve - 1));
    const t = (but - cumul[i]) / (cumul[i + 1] - cumul[i] || 1);
    return {
      x: fin[i][0] + (fin[i + 1][0] - fin[i][0]) * t,
      y: fin[i][1] + (fin[i + 1][1] - fin[i][1]) * t,
      r: (Math.atan2(fin[i + 1][1] - fin[i][1], fin[i + 1][0] - fin[i][0]) * 180) / Math.PI,
    };
  });
}

/** Tresse le long d'une courbe, du haut vers le bas. perles : verres des bagues, réparties sur la longueur. */
export function tresse(L, pts, l = 30, couleur = "roux", { perles = [], plomb = 3.5 } = {}) {
  const longueur = pts.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const n = Math.round(longueur / (l * 0.47));
  const js = jalons(pts, n + 1);
  js.forEach(({ x, y, r }, i) => {
    if (i === n) return;
    const k = i % 2 ? 1 : -1;
    L.verre(pose(rond(0, 0, l * 0.33, l * 0.56), { x: x + Math.cos(((r - 90) * Math.PI) / 180) * k * l * 0.2, y: y + Math.sin(((r - 90) * Math.PI) / 180) * k * l * 0.2, r: r - 90 - k * 40 }), i % 4 < 2 ? couleur : nuance(couleur, 0.18), { plomb, v: k < 0 ? 0 : 1 });
  });
  const b = js[n];
  L.verre(pose(`M${-l * 0.28} ${-l * 0.2}L${l * 0.28} ${-l * 0.2}Q${l * 0.36} ${l * 0.5} 0 ${l * 1.1}Q${-l * 0.36} ${l * 0.5} ${-l * 0.28} ${-l * 0.2}Z`, { x: b.x, y: b.y, r: b.r - 90 }), couleur, { plomb, v: 2 });
  perles.forEach((verre, i) => {
    const j = js[Math.round(((i + 1) * n) / perles.length)];
    L.verre(pose(plaque(0, 0, l * 0.86, l * 0.42, 4), { x: j.x, y: j.y, r: j.r - 90 }), verre, { plomb: plomb + 0.5, v: 0 });
  });
  return L;
}

/** Collier de perles : couleurs répétées le long de la courbe ; r peut être une liste de rayons. */
export function perles(L, pts, nombre, couleurs = ["laiton"], r = 6, plomb = 3) {
  jalons(pts, nombre).forEach(({ x, y }, i) => L.cercle(x, y, Array.isArray(r) ? r[i % r.length] : r, couleurs[i % couleurs.length], { plomb, v: 0 }));
  return L;
}

/** Fil de cuivre (ou corde, tuyau fin) le long d'une courbe passant par pts. */
export function fil(L, pts, { l = 6, couleur = "cuivre" } = {}) {
  const d = lisse(pts, false);
  const [a, b, c] = verreDe(couleur);
  return L.peint(`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${melange(c, TRAIT, 0.75)}" stroke-width="${l + 3}"/><path d="${d}" stroke="${b}" stroke-width="${l}"/><path d="${d}" stroke="${a}" stroke-width="${r1(l * 0.35)}" transform="translate(-.8 -1)"/></g>`);
}

/** Plume : de la base à la pointe, avec sa hampe. */
export function plume(L, a, c, b, l = 22, couleur = "givre", { bout = null, plomb = 3.5 } = {}) {
  L.decoupe(
    meche(a, c, b, l, 1.5),
    (q) => {
      q.verre("M-400 -400L1600 -400L1600 1900L-400 1900Z", couleur, { plomb: 0, v: 0 });
      if (bout) q.cercle(b[0], b[1], Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.36, bout, { plomb: 2.5 });
      q.trait(`M${P(a)}Q${P(c)} ${P(b)}`, { l: 2 });
    },
    { plomb },
  );
  return L;
}

/** Rocher taillé à facettes, posé autour de x;y. forme : 0 à 5, pour varier la silhouette. */
export function rocher(L, x, y, rx, ry, couleur = "pierre", { forme = 0, plomb = 6, plat = true } = {}) {
  const n = 7;
  const bord = Array.from({ length: n }, (_, i) => {
    const a = -90 + (i * 360) / n + 11 * Math.sin(i * 2.3 + forme * 1.7);
    const k = 0.88 + 0.13 * Math.sin(i * 3.1 + forme * 2.9);
    const [px, py] = polaire(0, 0, k, a);
    return [x + px * rx, y + (plat ? Math.min(py, 0.62) : py) * ry];
  });
  // le dessus, au soleil, est un polygone plus petit décalé en haut à gauche ; les flancs l'entourent
  const haut = bord.map(([px, py]) => [x - rx * 0.16 + (px - x) * 0.5, y - ry * 0.3 + (py - y) * 0.42]);
  L.decoupe(
    poly(bord),
    (q) => {
      bord.forEach((b, i) => {
        const j = (i + 1) % n;
        const [mx, my] = [(b[0] + bord[j][0]) / 2 - x, (b[1] + bord[j][1]) / 2 - y];
        const k = Math.round((-mx / rx - (1.4 * my) / ry) * 2) * 0.15;
        q.verre(poly([b, bord[j], haut[j], haut[i]]), nuance(couleur, Math.max(-0.45, Math.min(0.2, k))), { plomb: plomb * 0.5, v: i % 4 });
      });
      q.verre(poly(haut), nuance(couleur, 0.5), { plomb: plomb * 0.6, v: 0 });
    },
    { plomb },
  );
  return L;
}

/** Colonne de temple. x;y = milieu du pied, h = hauteur ; cassee : sommet brisé, sans chapiteau. */
export function colonne(L, { x, y, h = 200, l = 44, r = 0, couleur = "pierre", cassee = false, plomb = 6 } = {}) {
  const p = (d) => pose(d, { x, y, r });
  const haut = cassee ? [[-l / 2, -h + l * 0.1], [-l * 0.22, -h + l * 0.42], [l * 0.04, -h - l * 0.12], [l * 0.24, -h + l * 0.3], [l / 2, -h - l * 0.02]] : [[-l / 2, -h + l * 0.4], [l / 2, -h + l * 0.4]];
  L.decoupe(
    p(poly([[-l * 0.54, -l * 0.3], ...haut, [l * 0.54, -l * 0.3]])),
    (c) => {
      [[-0.6, 0.3], [-0.22, 0.12], [0.1, -0.12], [0.34, -0.3]].forEach(([k, t], i) => c.verre(p(poly([[k * l, 4], [k * l, -h * 1.2], [l, -h * 1.2], [l, 4]])), nuance(couleur, t), { plomb: i ? plomb * 0.5 : 0, v: 2 }));
    },
    { plomb },
  );
  L.verre(p(plaque(0, -l * 0.18, l * 1.4, l * 0.38, 4)), nuance(couleur, 0.15), { plomb, v: 0 });
  if (!cassee) {
    L.verre(p(poly([[-l * 0.5, -h + l * 0.44], [-l * 0.74, -h + l * 0.1], [l * 0.74, -h + l * 0.1], [l * 0.5, -h + l * 0.44]])), nuance(couleur, -0.06), { plomb, v: 1 });
    L.verre(p(plaque(0, -h, l * 1.6, l * 0.3, 3)), nuance(couleur, 0.25), { plomb, v: 0 });
  }
  return L;
}

/** Arbre : tronc et trois masses de feuillage. x;y = pied, h = hauteur. feuillages : verres, du fond à l'avant.
 *  Sous 100 de haut, il se simplifie (arbre lointain). */
export function arbre(L, { x, y, h = 200, tronc = "bois", feuillages = ["emeraude", "feuille", "feuille"], penche = 0, plomb = 6 } = {}) {
  const s = h / 200;
  const cime = [x + penche * s, y - h * 0.62];
  L.verre(fuseau([[x, y], [x + penche * 0.2 * s, y - h * 0.3], cime], [30 * s, 18 * s, 12 * s], 5), tronc, { plomb, v: 0 });
  const masse = (dx, dy, rx, ry, c, o) =>
    h < 100 ? L.verre(nuage(cime[0] + dx * s, cime[1] + dy * s, rx * s, ry * s, { bosses: 6, ...o }), c, { plomb: plomb * 0.8, v: 0 }) : nuee(L, cime[0] + dx * s, cime[1] + dy * s, rx * s, ry * s, c, { bosses: 7, plomb, ...o });
  masse(28, -2, 56, 44, nuance(feuillages[0], -0.2), {});
  masse(-30, 0, 54, 42, feuillages[1], { tour: 25 });
  masse(2, -38, 58, 44, nuance(feuillages[2], 0.12), { tour: 12 });
  return L;
}

/** Touffe d'herbe : brins en éventail depuis x;y. */
export function herbe(L, x, y, h = 40, couleur = "feuille", brins = 5, plomb = 3) {
  for (let i = 0; i < brins; i += 1) {
    const k = brins > 1 ? i / (brins - 1) - 0.5 : 0;
    const g = h * (1 - Math.abs(k) * 0.7 + 0.12 * Math.sin(i * 4 + x));
    L.verre(meche([x + k * h * 0.4, y], [x + k * h * 0.55, y - g * 0.6], [x + k * h * 1.3, y - g], h * 0.22), i % 2 ? couleur : nuance(couleur, -0.18), { plomb, v: 2 });
  }
  return L;
}

/**
 * Gros œil rond de créature. paupiere : 0 grand ouvert … 1 fermé ; bas : paupière du dessous (0 à 0.4) ;
 * regard : [-1..1, -1..1] ; peau : verre des paupières ; brille : la pupille devient une étoile.
 */
export function oeilRond(L, { x, y, r = 30, iris = "acier", blanc = "lin", paupiere = 0.3, bas = 0.1, pente = 0, regard = [-0.3, 0], peau = "turquoise", pupille = 0.42, brille = false, plomb = 5 } = {}) {
  const ix = x + regard[0] * r * 0.32;
  const iy = y + regard[1] * r * 0.32 + paupiere * r * 0.22;
  L.decoupe(
    rond(x, y, r),
    (c) => {
      c.verre(poly([[x - r * 2, y - r * 2], [x + r * 2, y - r * 2], [x + r * 2, y + r * 2], [x - r * 2, y + r * 2]]), nuance(blanc, 0.5), { plomb: 0, v: 2 });
      c.cercle(ix, iy, r * 0.66, iris, { plomb: plomb * 0.6, v: 2 });
      c.cercle(ix, iy, r * 0.66 * pupille, brille ? "soleil" : ["#5A3E7A", "#3A2A58", "#2C2148"], { plomb: 0, v: 0 });
      c.cercle(ix - r * 0.22, iy - r * 0.24, r * 0.15, "givre", { plomb: 0 });
      c.cercle(ix + r * 0.24, iy + r * 0.26, r * 0.08, "givre", { plomb: 0 });
      const h = y - r + paupiere * 2 * r;
      if (paupiere > 0) c.verre(`M${r1(x - 2 * r)} ${r1(y - 2 * r)}L${r1(x + 2 * r)} ${r1(y - 2 * r)}L${r1(x + 1.1 * r)} ${r1(h + pente * r)}Q${r1(x)} ${r1(h + r * 0.22)} ${r1(x - 1.1 * r)} ${r1(h - pente * r)}Z`, nuance(peau, 0.18), { plomb, v: 2 });
      if (bas > 0) c.verre(`M${r1(x - 2 * r)} ${r1(y + 2 * r)}L${r1(x + 2 * r)} ${r1(y + 2 * r)}L${r1(x + 1.1 * r)} ${r1(y + r - bas * 2 * r)}Q${r1(x)} ${r1(y + r * 1.16 - bas * 2 * r)} ${r1(x - 1.1 * r)} ${r1(y + r - bas * 2 * r)}Z`, nuance(peau, -0.1), { plomb: plomb * 0.7, v: 2 });
    },
    { plomb: plomb + 1 },
  );
  return L;
}

/** Fuseau : corps souple d'épaisseur variable le long d'une courbe (queue, cou, tentacule, fumée, racine). */
export function fuseau(pts, largeurs, pas = 12) {
  const js = jalons(pts, pas + 1);
  const cote = (k) =>
    js.map(({ x, y, r }, i) => {
      const t = (i / pas) * (largeurs.length - 1);
      const j = Math.min(largeurs.length - 2, Math.floor(t));
      const l = (largeurs[j] + (largeurs[j + 1] - largeurs[j]) * (t - j)) / 2;
      const a = ((r + 90 * k) * Math.PI) / 180;
      return [x + Math.cos(a) * l, y + Math.sin(a) * l];
    });
  const [g, d] = [cote(-1), cote(1).reverse()];
  for (const c of [g, d]) for (const i of [0, c.length - 1]) c[i] = [...c[i], 1];
  return lisse([...g, ...d]);
}

/**
 * Un dragon en vol, vu de profil, tête à gauche (sx négatif pour le retourner), ailes levées.
 * Environ 460 de large et 380 de haut autour de 0;0.
 */
export function dragon(L, { x, y, s = 1, sx = s, r = 0, couleur = "turquoise", aile = "amethyste", ventre = "miel", oeil = "soleil", plomb = 5 } = {}) {
  const p = (d) => pose(d, { x, y, sx, sy: s, r });
  const fin = plomb * 0.7;
  // Une aile : épaule, poignet, pointes des doigts, attache au flanc.
  const voile = (e, w, pointes, flanc, k) => {
    const creux = (a, b) => [(a[0] + b[0]) / 2 + (w[0] - (a[0] + b[0]) / 2) * 0.26, (a[1] + b[1]) / 2 + (w[1] - (a[1] + b[1]) / 2) * 0.26];
    const fins = [...pointes, flanc];
    fins.forEach((b, i) => {
      if (i === 0) return;
      const a2 = fins[i - 1];
      const c = creux(a2, b);
      L.verre(p(`M${P(w)}L${P(a2)}Q${P(c)} ${P(b)}${i === fins.length - 1 ? `L${P(e)}` : ""}Z`), nuance(aile, k + [0.12, -0.06, 0.2, -0.14][i % 4]), { plomb: fin, v: i % 4 });
    });
    for (const t of pointes) L.verre(p(fuseau([w, [(w[0] + t[0]) / 2 + (t[1] - w[1]) * 0.06, (w[1] + t[1]) / 2 - (t[0] - w[0]) * 0.06], t], [9, 6, 1], 4)), nuance(couleur, k), { plomb: fin * 0.7, v: 0 });
    L.verre(p(fuseau([e, [(e[0] + w[0]) / 2 - 10, (e[1] + w[1]) / 2], w], [26, 16, 12], 4)), nuance(couleur, k), { plomb: fin, v: 0 });
  };
  voile([-58, -8], [-78, -136], [[-34, -252], [-124, -238], [-186, -176]], [-104, -36], -0.22);
  const dos = [[-134, -74], [-108, -28], [-52, 14], [30, 14], [100, 36], [164, 10], [204, -44], [250, -52]];
  const large = [26, 34, 60, 52, 30, 18, 10, 3];
  L.decoupe(
    p(fuseau(dos, large, 16)),
    (c) => {
      c.verre("M-400 -400L1600 -400L1600 1900L-400 1900Z", couleur, { plomb: 0, v: 2 });
      c.verre(p("M-160 -40Q-124 -8 -92 18Q-40 40 30 26Q70 30 110 54L60 90L-140 80Z"), ventre, { plomb: fin, v: 2 });
      for (const [a, b] of [[-96, -30], [-20, -14], [64, 10], [128, 30], [176, 6]]) c.trait(p(`M${a - 16} ${b - 40}Q${a + 12} ${b} ${a - 6} ${b + 60}`), { l: fin * 0.8 });
    },
    { plomb },
  );
  L.verre(p("M240 -54L262 -84L276 -46L252 -34Z"), aile, { plomb: fin, v: 0 });
  L.verre(p("M32 34Q60 46 50 70L78 84L50 84L36 98L34 76Q16 60 12 40Z"), nuance(couleur, -0.16), { plomb: fin, v: 1 });
  L.verre(p("M-50 40Q-42 62 -60 76L-46 94L-68 88L-84 96L-78 72Q-80 54 -76 38Z"), nuance(couleur, -0.16), { plomb: fin, v: 1 });
  // tête : cornes couchées, collerette, mâchoire, crâne, œil
  const t = (d) => p(pose(d, { x: -134, y: -74, r: -6 }));
  L.verre(t("M-20 -28Q8 -62 64 -58Q28 -44 10 -14Z"), nuance(ventre, -0.15), { plomb: fin, v: 0 });
  L.verre(t("M-10 8L34 20L4 26L10 40L-26 20Z"), aile, { plomb: fin, v: 0 });
  L.verre(t("M-100 4L-62 9L-30 8L-8 14L-30 27L-78 21Z"), nuance(couleur, -0.2), { plomb: fin, v: 1 });
  L.verre(t("M12 -14L-8 -34L-38 -41L-60 -27L-86 -30L-108 -16L-106 -2L-62 1L-32 4L-10 16L14 18Z"), couleur, { plomb, v: 0 });
  L.verre(t("M-26 -34Q-4 -74 56 -84Q22 -58 2 -20Z"), ventre, { plomb: fin, v: 0 });
  L.verre(t("M-60 -27L-38 -41L-8 -34L-26 -30Z"), nuance(couleur, 0.35), { plomb: fin * 0.7, v: 0 });
  L.verre(t("M-52 -23L-28 -27L-34 -14Z"), oeil, { plomb: plomb * 0.4, v: 0 });
  voile([-30, -2], [22, -138], [[106, -258], [182, -196], [206, -112], [158, -38]], [38, 6], 0.1);
  return L;
}

// ===================================================================================================
// 5. FONDS ET EFFETS
// ===================================================================================================

/**
 * Le fond d'un portrait : une grande fenêtre ronde qui est aussi une horloge. Le soleil est derrière le
 * personnage ; une seule lueur traverse tous les pétales. La couronne est large (elle entoure la tête ET les
 * épaules) : surtout pas un petit disque derrière la tête, qui ferait une auréole.
 *   accent  : couleur du héros        motif : "cadran" (heures et aiguilles) ou "rouage" (dents)
 *   dehors  : couleur des grands rayons du bord (l'accent par défaut)
 *   petales : pétales de la rosace    soleil : couleur du centre     heure : [petite, grande] aiguille, en degrés
 */
export function rosace(L, { cx = 256, cy = 246, accent = "pluie", soleil = "#FFF3B8", motif = "cadran", petales = 12, tour = 0, heure = [112, 66], aiguille = "nuit", dehors: bord = accent } = {}) {
  const [a1, a2, a3] = verreDe(accent);
  const pas = 360 / petales;
  const part = (i, n, r) => poly([[cx, cy], polaire(cx, cy, r, tour + (i * 360) / n), polaire(cx, cy, r, tour + ((i + 1) * 360) / n)]);
  const [b1, b2, b3] = verreDe(bord);
  const dehors = lueur(cx, cy, 380, [[0.5, melange(b2, b3, 0.35)], [0.72, b3], [1, melange(b3, "#2B2A66", 0.4)]]);
  const dehors2 = lueur(cx, cy, 380, [[0.5, melange(b2, b1, 0.12)], [0.75, melange(b2, b3, 0.5)], [1, b3]]);
  const dedans = lueur(cx, cy - 34, 218, [[0.34, soleil], [0.5, melange(a1, soleil, 0.35)], [0.7, melange(a1, a2, 0.75)], [1, melange(a2, a3, 0.3)]]);
  const dedans2 = lueur(cx, cy - 34, 218, [[0.34, melange(soleil, "#FFFFFF", 0.4)], [0.52, a1], [0.76, melange(a1, a2, 0.5)], [1, melange(a1, a2, 0.95)]]);
  for (let i = 0; i < petales * 2; i += 1) L.verre(part(i, petales * 2, 560), i % 2 ? dehors : dehors2, { plomb: 4 });
  if (motif === "rouage") L.verre(dents(cx, cy, 199, 24, 13, 0), "laiton", { plomb: 4, v: 0 });
  else L.cercle(cx, cy, 204, "laiton", { plomb: 4, v: 0 });
  L.cercle(cx, cy, 186, dedans, { plomb: 4 });
  if (motif === "cadran") {
    for (let i = 0; i < 12; i += 1) L.verre(pose(i % 3 ? "M-2 -200L2 -200L2 -191L-2 -191Z" : "M-5 -201L5 -201L5 -189L-5 -189Z", { x: cx, y: cy, r: i * 30 }), "nuit", { plomb: 0, v: 2 });
  }
  for (let i = 0; i < petales; i += 1) {
    const a = tour + (i + 0.5) * pas;
    const p = (r, da) => polaire(cx, cy, r, a + da);
    L.verre(lisse([[...p(80, 0), 1], p(124, -pas * 0.42), p(156, -pas * 0.34), [...p(184, 0), 1], p(156, pas * 0.34), p(124, pas * 0.42)]), i % 2 ? dedans : dedans2, { plomb: 3.5 });
  }
  if (heure) {
    L.verre(pose("M-6 -60L-9 -128L0 -150L9 -128L6 -60Z", { x: cx, y: cy, r: heure[0] }), aiguille, { plomb: 3 });
    L.verre(pose("M-4 -60L-6 -150L0 -176L6 -150L4 -60Z", { x: cx, y: cy, r: heure[1] }), aiguille, { plomb: 3 });
  }
  return L;
}

/**
 * Ciel de décor : un soleil (ou une lune) d'où partent des rayons de verre, coupés par des arcs.
 *   teintes : [près, milieu, loin], trois couleurs « #… » ; soleil : verre du disque (null : pas de disque)
 *   n : nombre de rayons ; arcs : rayons des cercles qui recoupent les panneaux ; dents : disque en rouage
 */
export function ciel(L, { w = 960, h = 540, x = w / 2, y = h * 0.4, r = 46, teintes = ["#FFF1B8", "#9BDCF5", "#4C97DC"], soleil = "soleil", n = 22, arcs = [150, 300, 470], crans = 0, tour = 0, plomb = 4, doux = true } = {}) {
  const loin = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const [a, b, c] = teintes;
  const verres = [0, 0.5, 1].map((k) => {
    const t = (u) => melange(u, k < 0.5 ? "#FFFFFF" : "#3A3F9A", k === 0.5 ? 0 : 0.13);
    return lueur(x, y, Math.round(loin), [[0.04, t(a)], [0.42, t(b)], [1, t(c)]]);
  });
  const rayons = [r * 0.8, ...arcs, loin + 40];
  for (let j = rayons.length - 1; j > 0; j -= 1) {
    for (let i = 0; i < n; i += 1) {
      const u = tour + ((i + (j % 2) * 0.5) * 360) / n;
      const [p1, p2] = [polaire(x, y, rayons[j - 1], u + 180 / n), polaire(x, y, rayons[j], u + 180 / n)];
      const dedans = ([px, py]) => px > -60 && px < w + 60 && py > -60 && py < h + 60;
      if (dedans(p1) || dedans(p2)) L.verre(secteur(x, y, rayons[j - 1], rayons[j], u, u + 360 / n), verres[(i * 2 + j) % 3], { plomb, doux });
    }
  }
  if (soleil) {
    if (crans) L.verre(dents(x, y, r, crans, r * 0.22), soleil, { plomb: plomb + 1.5, v: 0 });
    else L.cercle(x, y, r, soleil, { plomb: plomb + 1.5, v: 0 });
    L.cercle(x, y, r * 0.72, nuance(soleil, 0.45), { plomb: plomb * 0.7, v: 0 });
  }
  return L;
}

/** Ombre douce sous un personnage ou un objet posé au sol (à mettre dans son premier calque). */
export function ombreSol(L, x, y, rx, ry = rx * 0.12, op = 0.38) {
  L.def(`<radialGradient id="${L.id}os${Math.round(x)}"><stop stop-color="#2A1F4A" stop-opacity="${op}"/><stop offset=".6" stop-color="#2A1F4A" stop-opacity="${r1(op * 6) / 10}"/><stop offset="1" stop-color="#2A1F4A" stop-opacity="0"/></radialGradient>`);
  return L.peint(`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${L.id}os${Math.round(x)})"/>`);
}

/** Vol d'oiseaux au loin : pts = [[x, y, envergure], …]. */
export function oiseaux(L, pts, { couleur = "nuit" } = {}) {
  for (const [x, y, l] of pts) L.verre(pose("M-50 -14Q-26 -26 0 2Q26 -26 50 -14Q24 -10 0 18Q-24 -10 -50 -14Z", { x, y, s: l / 100, r: (x % 13) - 6 }), couleur, { plomb: 2, v: 0 });
  return L;
}

/** Aura d'élite : un grand rouage d'or allumé derrière le personnage, et sa lueur. Calque « aura ». */
export function aura(L, { cx = 256, cy = 246, couleur = "or", nombre = 16, r = 192 } = {}) {
  L.def(`<radialGradient id="${L.id}lu" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r + 62}"><stop offset=".45" stop-color="#FFF3C4" stop-opacity="0"/><stop offset=".78" stop-color="#FFEFAE" stop-opacity="1"/><stop offset=".9" stop-color="#FFDF80" stop-opacity=".8"/><stop offset="1" stop-color="#FFD35C" stop-opacity="0"/></radialGradient>`);
  L.peint(`<circle cx="${cx}" cy="${cy}" r="${r + 62}" fill="url(#${L.id}lu)"/>`);
  L.verre(dents(cx, cy, r + 18, nombre, 24) + rond(cx, cy, r - 6), couleur, { plomb: 6, v: 0, troue: true });
  L.verre(rond(cx, cy, r + 9) + rond(cx, cy, r + 1), "soleil", { plomb: 2.5, v: 0, troue: true });
  return L;
}

/** Fêlures du verre (personnage blessé, objet fendu). lignes = [[[x, y], …], …] ; ni trou ni sang. */
export function felures(L, lignes, { l = 2.6 } = {}) {
  const d = lignes.map((pts) => poly(pts, false)).join("");
  return L.peint(`<path d="${d}" fill="none" stroke="${TRAIT}" stroke-opacity=".8" stroke-width="${l + 1.6}" stroke-linejoin="bevel" transform="translate(1.2 1.6)"/><path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${l}" stroke-linejoin="bevel"/>`);
}

/** Blessé, en une ligne : calque « blessure » avec le bandeau, le pansement et le verre fêlé. */
export function blesser(d, T, lignes, opts) {
  const L = d.calque("blessure");
  if (T) T.bandage(L, opts);
  return felures(L, lignes);
}

/** Gouttes de pluie, étincelles rondes… : pts = [[x, y, hauteur], …]. */
export function gouttes(L, pts, { couleur = "givre", r = 14, plomb = 3 } = {}) {
  for (const [x, y, h] of pts) L.verre(goutte(x, y, h, r), couleur, { plomb, v: 0 });
  return L;
}

/** Éclairs allumés : verre jaune pâle, liseré clair et halo. traits = contours rendus par eclair(). */
export function foudre(L, traits, { halo = "#8FEBFF", couleur = "soleil", plomb = 3 } = {}) {
  L.def(`<filter id="${L.id}fo" x="-.6" y="-.6" width="2.2" height="2.2"><feGaussianBlur stdDeviation="8"/></filter>`);
  L.peint(`<path d="${traits.join("")}" fill="${halo}" stroke="${halo}" stroke-width="10" filter="url(#${L.id}fo)"/>`);
  for (const t of traits) L.verre(t, couleur, { plomb, v: 0 });
  return L;
}

// ===================================================================================================
// 6. PERSONNAGES
// ===================================================================================================
// Une tête se dessine dans SON repère : 0;0 entre les yeux, le crâne vers y = -112, le menton vers y = 114,
// les tempes à x = ±76. `tete()` place ce repère dans l'image et le tourne un peu de trois quarts.
//
//   const T = tete({ x: 250, y: 204, r: -3, tourne: 0.18, peau: "claire", genre: "h" });
//   T.visage(calque);                          // les plans de verre du visage
//   T.yeux(calque, { iris: "#3FBF86" });       // yeux + sourcils
//   T.bouche(calque, { type: "sourire" });
//   T.barbe(calque, "brun");
//   tete({ miroir: true }) retourne toute la tête (elle regarde à gauche, le vent change de côté).
//   T.G(d) et T.F(d) placent un chemin à soi dans le repère de la tête : G pour ce qui entoure la tête
//   (cheveux, chapeau), F pour ce qui est posé sur le visage (peintures, cicatrice, lunettes).

/** Nez : demi-largeur du haut et des narines, y de la pointe, bosse de l'arête. Avec `large` et `haut` de tete(),
 *  c'est ce qui change le plus un visage. */
const NEZ = {
  droit: [9, 18, 53, 0],
  fin: [7, 14, 52, 0],
  fort: [12, 25, 55, 0],
  busque: [9, 17, 58, 6],
  pointu: [7, 13, 63, 3],
  retrousse: [7, 15, 46, 0],
  rond: [10, 20, 51, 0],
  casse: [11, 22, 55, 9],
};

export function tete({ x = 256, y = 205, s = 1, r = 0, tourne = 0.18, peau = "claire", genre = "h", machoire = 1, menton = 1, miroir = false, large = 1, haut: etire = 1, nez = "droit" } = {}) {
  const teint = PEAUX[peau] ?? raler(`peau inconnue : ${peau}`);
  const [nb, nl, ny, nz] = NEZ[nez] ?? raler(`nez inconnu : ${nez}`);
  const place = poseur({ x, y, sx: s * large, sy: s * etire, r, miroir });
  const R = 92;
  // Trois quarts : le visage est posé sur un cylindre qui tourne.
  const cyl = (px, py) => [R * Math.sin(tourne + Math.asin(Math.max(-1, Math.min(1, px / R)))), py];
  const G = (d) => mapD(d, place);
  const F = (d) => mapD(d, (px, py) => place(...cyl(px, py)));
  const f = (px, py) => place(...cyl(px, py));
  const g = place;
  const femme = genre === "f";
  const dm = tourne * 46; // le bas du visage part du côté où l'on regarde
  const demi = femme
    ? [[42, -101], [68, -62], [72, -14], [68, 22], [55, 60], [32, 92], [12, 108]]
    : [[46, -101], [72, -62], [76, -12], [73, 26], [64, 66], [43, 97], [18, 113]];
  const bas = femme ? 110 : 115;
  const cote = (sens) =>
    demi.map(([px, py]) => {
      const k = Math.max(0, (py + 10) / 120);
      const joue = py > 40 ? machoire : 1;
      return [sens * px * joue + dm * k, py > 80 ? py * menton : py];
    });
  const contour = lisse([[0, -112], ...cote(1), [dm, bas * menton], ...cote(-1).reverse()]);

  return {
    F,
    G,
    f,
    g,
    s,
    miroir,
    teint,
    contour: G(contour),
    /** Oreille proche (côté opposé au regard) et bout de l'oreille lointaine. */
    oreilles(L, { loin = true } = {}) {
      const o = (sens, k) => lisse([[sens * 70, -14], [sens * (76 + 12 * k), -22], [sens * (80 + 15 * k), -6], [sens * (77 + 12 * k), 18], [sens * (72 + 6 * k), 36], [sens * 66, 34]]);
      const pres = tourne >= 0 ? -1 : 1;
      if (loin) L.verre(G(o(-pres, 0.35)), teint.ombre, { plomb: 4 });
      L.verre(G(o(pres, 1)), teint.rose, { plomb: 4 });
      L.trait(G(lisse([[pres * 86, -8], [pres * 82, 2], [pres * 85, 14], [pres * 78, 22]], false)), { l: 2.5 });
      return this;
    },
    /** Les plans de verre du visage. jeune : pas de plomb du nez à la mâchoire (ce pli donne vingt ans de plus). */
    visage(L, { plomb = femme ? 5.5 : 7, jeune = false } = {}) {
      const pli = jeune ? { plomb: 0 } : { plomb: 3, doux: true };
      L.decoupe(
        G(contour),
        (c) => {
          c.verre(F("M-91 -130L91 -130L91 130L-91 130Z"), teint.base, { plomb: 0, v: 0 });
          // front
          c.verre(F("M-91 -130L91 -130L91 -18Q60 -34 34 -26Q12 -20 0 -17Q-12 -20 -34 -26Q-60 -34 -91 -18Z"), teint.lum, { plomb: 3, doux: true, v: 2 });
          // joues : pommette au soleil, pommette à l'ombre
          c.verre(F("M-91 -4L-60 14Q-36 26 -14 18L-17 44L-27 60Q-52 54 -91 30Z"), teint.lum, { plomb: 3, doux: true, v: 3 });
          c.verre(F("M91 -4L60 14Q36 26 14 18L17 44L27 60Q52 54 91 30Z"), teint.rose, { plomb: 3, doux: true, v: 5 });
          // bas des joues
          c.verre(F("M-91 30Q-52 54 -27 60L-33 88L-22 130L-91 130Z"), jeune ? teint.base : teint.rose, { ...pli, v: 1 });
          c.verre(F("M91 30Q52 54 27 60L33 88L22 130L91 130Z"), jeune ? teint.base : teint.ombre, { ...pli, v: 0 });
          // nez : arête claire, flanc à l'ombre
          const flanc = `Q${nb - 3 + nz * 1.4} -4 ${nb + nz} 16Q${nb + 4 + nz * 0.4} ${ny - 21} ${nl} ${ny - 11}Q${nl + 1} ${ny - 1} ${nl - 8} ${ny}`;
          c.verre(F(`M${-nb} -20Q${3 - nb} -4 ${-nb} 16Q${-nb - 4} ${ny - 21} ${-nl} ${ny - 11}Q${-nl - 1} ${ny - 1} ${8 - nl} ${ny}Q0 ${ny + 7} ${nl - 8} ${ny}Q${nl + 1} ${ny - 1} ${nl} ${ny - 11}Q${nb + 4 + nz * 0.4} ${ny - 21} ${nb + nz} 16Q${nb - 3 + nz * 1.4} -4 ${nb} -20Q0 -14 ${-nb} -20Z`), teint.lum, { plomb: 2.6, doux: true, v: 2 });
          c.verre(F(`M${nb} -20${flanc}Q4 ${ny + 3} 1 ${ny + 2}Q7 ${ny - 9} 4 ${ny - 23}Q1 8 3 -17Z`), teint.ombre, { plomb: 0, v: 1 });
        },
        { plomb },
      );
      return this;
    },
    /**
     * Les yeux et les sourcils (peints par-dessus le verre).
     * iris : couleur ; ouverture : 1 = ouvert, 0.4 = mi-clos ([gauche, droite] possible) ;
     * cernes : fatigue ; regard : [-1..1, -1..1] ; brille : l'œil s'allume (halo, étoile à la place de la pupille) ;
     * sourcil : { couleur, epais, colere (-1 inquiet … 1 décidé), haut }.
     */
    yeux(L, { iris = "#3FBF86", ouverture = 1, regard = [0.15, 0], brille = false, taille = 1, cernes = false, sourcil = {}, cle: suffixe = "" } = {}) {
      const ouv = Array.isArray(ouverture) ? ouverture : [ouverture, ouverture];
      const { couleur = "#6B3C24", epais = 1, colere = 0.25, haut = 0 } = sourcil;
      const id = L.id + suffixe; // plusieurs visages dans un même calque : une `cle` différente pour chacun
      L.def(
        `<radialGradient id="${id}-iris" cx=".5" cy=".62" r=".6"><stop stop-color="${melange(iris, "#FFFFFF", 0.62)}"/><stop offset=".55" stop-color="${iris}"/><stop offset="1" stop-color="${melange(iris, "#1D2350", 0.55)}"/></radialGradient><radialGradient id="${id}-halo"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="${melange(iris, "#FFFFFF", 0.5)}" stop-opacity=".7"/><stop offset="1" stop-color="${iris}" stop-opacity="0"/></radialGradient><linearGradient id="${id}-blanc" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#C3D3E8"/><stop offset=".5" stop-color="#FFFFFF"/></linearGradient>`,
      );
      let svg = "";
      for (const c of [-1, 1]) {
        const o = ouv[c < 0 ? 0 : 1];
        const [ex, ey] = [c * 34, 0];
        const q = (px, py) => {
          const p = f(ex + c * px * taille, ey + py * taille);
          return `${r1(p[0])} ${r1(p[1])}`;
        };
        const hautY = -14.5 * o + 3 * (1 - o);
        const basY = 9.5;
        // amande : du coin intérieur (px négatif) au coin extérieur
        const amande = `M${q(-19, 5)}C${q(-14, hautY * 0.8)} ${q(-5, hautY * 1.12)} ${q(4, hautY * 1.05)}C${q(13, hautY * 0.98)} ${q(19, -6 * o)} ${q(21, -0.5)}C${q(17, basY - 1)} ${q(-4, basY + 5)} ${q(-19, 5)}Z`;
        const cle = `${id}-oeil${c < 0 ? "g" : "d"}`;
        L.def(`<clipPath id="${cle}"><path d="${amande}"/></clipPath>`);
        const [ix, iy] = f(ex + 0.5 * c + regard[0] * 7, ey - 1.5 + regard[1] * 4 + (1 - o) * 4);
        const ri = 11.8 * s * taille;
        svg += `<path d="${amande}" fill="url(#${id}-blanc)"/><g clip-path="url(#${cle})"><ellipse cx="${r1(ix)}" cy="${r1(iy)}" rx="${r1(ri * 0.95)}" ry="${r1(ri)}" fill="url(#${id}-iris)" stroke="${melange(iris, "#1D2350", 0.62)}" stroke-width="${r1(1.6 * s)}"/>`;
        svg += brille
          ? `<path d="${pose("M0 -10Q1.6 -1.6 10 0Q1.6 1.6 0 10Q-1.6 1.6 -10 0Q-1.6 -1.6 0 -10Z", { x: ix, y: iy, s: ri * 0.085 })}" fill="#fff"/>`
          : `<circle cx="${r1(ix)}" cy="${r1(iy)}" r="${r1(ri * 0.45)}" fill="#2A1A2E"/><circle cx="${r1(ix - ri * 0.36)}" cy="${r1(iy - ri * 0.36)}" r="${r1(ri * 0.3)}" fill="#fff"/><circle cx="${r1(ix + ri * 0.38)}" cy="${r1(iy + ri * 0.44)}" r="${r1(ri * 0.15)}" fill="#fff" opacity=".8"/>`;
        svg += "</g>";
        if (brille) svg = `<ellipse cx="${r1(ix)}" cy="${r1(iy)}" rx="${r1(34 * s)}" ry="${r1(24 * s)}" fill="url(#${id}-halo)"/>${svg}`;
        // paupière et cils : un seul trait plein, fin au coin intérieur, épais vers l'extérieur
        const bout = femme ? [28, -9] : [23.5, -3];
        svg += `<path d="M${q(-20.5, 6)}C${q(-14.5, hautY * 0.8 - 2.4)} ${q(-5, hautY * 1.12 - 3.4)} ${q(4, hautY * 1.05 - 3.8)}C${q(13, hautY * 0.98 - 3.8)} ${q(19, -6 * o - 4)} ${q(...bout)}L${q(20.5, 1)}C${q(18.5, -5 * o)} ${q(12.5, hautY * 0.9)} ${q(4, hautY * 1.02)}C${q(-5, hautY * 1.08)} ${q(-13.5, hautY * 0.76)} ${q(-20.5, 6)}Z" fill="${TRAIT}"/>`;
        svg += `<path d="M${q(18, 4.5)}Q${q(7, 12.5)} ${q(-7, 11)}" fill="none" stroke="${teint.trait}" stroke-width="${r1(1.5 * s)}" stroke-linecap="round" opacity=".7"/>`;
        svg += `<path d="M${q(-12, hautY * 0.95 - 5)}Q${q(2, hautY * 1.05 - 9.5)} ${q(18, hautY * 0.5 - 7)}" fill="none" stroke="${teint.trait}" stroke-width="${r1(1.6 * s)}" stroke-linecap="round" opacity=".55"/>`;
        if (cernes) svg += `<path d="M${q(-15, 12)}Q${q(3, 21)} ${q(20, 9)}Q${q(4, 16)} ${q(-15, 12)}Z" fill="#8A4A78" opacity=".5"/>`;
        // sourcil : épais au milieu, effilé au bout
        const b = (px, py) => q(px, (py - haut * 6) / 1);
        const i0 = -23 + 7 * colere; // hauteur du bout intérieur : plus bas quand il est décidé
        const e = 5.2 * epais;
        svg += `<path d="M${b(-22, i0 - e * 0.6)}C${b(-10, i0 - 6 - e)} ${b(4, -29 - e)} ${b(13, -27 - e * 0.8)}C${b(20, -25 - e * 0.4)} ${b(25, -20)} ${b(28, -14)}C${b(20, -20)} ${b(14, -22 + e * 0.2)} ${b(8, -22.5 + e * 0.3)}C${b(-2, -23 + e * 0.5)} ${b(-12, i0 + e * 0.5)} ${b(-21, i0 + e * 0.9)}Z" fill="${couleur}" stroke="${melange(couleur, TRAIT, 0.6)}" stroke-width="${r1(1.4 * s)}" stroke-linejoin="round"/>`;
      }
      // narines
      const [n1, n2] = [nl - 5, ny - 4];
      svg += `<path d="${F(`M${-n1} ${n2}Q-8 ${n2 - 4} -4 ${n2 + 1}M5 ${n2 + 1}Q9 ${n2 - 4} ${n1} ${n2}`)}" fill="none" stroke="${teint.trait}" stroke-width="${r1(2.4 * s)}" stroke-linecap="round"/>`;
      L.peint(svg);
      return this;
    },
    /** type : "sourire", "coin" (demi-sourire), "calme", "decide", "douleur", "etonne" ; et les bouches vivantes :
     *  "franc" (large sourire fermé, fossettes), "narquois" (un seul coin monte), "rire" (dents, bouche ouverte),
     *  "gene" (sourire crispé, toutes les dents). */
    bouche(L, { type = "calme", levres = femme, y: by = 0, large = 1 } = {}) {
      const l = 22 * large;
      const C = { sourire: [-4, 5], coin: [-5, 3], calme: [-0.5, 2], decide: [2, -1], douleur: [4, -4], etonne: [0, 0], franc: [-7, 6], narquois: [-11, 3], rire: [-9, 0], gene: [-6, 0] }[type] ?? raler(`bouche inconnue : ${type}`);
      const [coin, creux] = C;
      const gauche = type === "coin" || type === "narquois" ? 1 : coin;
      const Y = 74 + by;
      const ton = melange(teint.ombre[1], "#C2434E", levres ? 0.55 : 0.3);
      let svg = "";
      if (type === "etonne") {
        svg += `<path d="${F(rond(0, Y, 9, 11))}" fill="${melange(TRAIT, "#A3243F", 0.4)}"/>`;
      } else if (type === "rire" || type === "gene") {
        // lèvres, creux, dents, puis la lèvre du bas
        const [bas, dessus] = type === "rire" ? [21, 1] : [12, -2];
        const trou = `M${-l} ${Y + coin}Q0 ${Y + dessus + 4} ${l} ${Y + coin}Q${l * 0.72} ${Y + bas} 0 ${Y + bas}Q${-l * 0.72} ${Y + bas} ${-l} ${Y + coin}Z`;
        svg += `<path d="${F(trou)}" fill="${melange(TRAIT, "#8E2438", 0.45)}" stroke="${ton}" stroke-width="${r1(5 * s)}" stroke-linejoin="round"/>`;
        const db = type === "rire" ? 9 : 10;
        svg += `<path d="${F(`M${-l * 0.86} ${Y + coin + 2}Q0 ${Y + dessus + 5.5} ${l * 0.86} ${Y + coin + 2}Q${l * 0.62} ${Y + db - 1} 0 ${Y + db}Q${-l * 0.62} ${Y + db - 1} ${-l * 0.86} ${Y + coin + 2}Z`)}" fill="#FFFDF4"/>`;
        if (type === "gene") svg += `<path d="${F(`M${-l * 0.8} ${Y + 1.5}Q0 ${Y + 7} ${l * 0.8} ${Y + 1.5}${[-0.5, -0.2, 0.12, 0.44].map((k) => `M${l * k} ${Y - 1}L${l * k} ${Y + 10}`).join("")}`)}" fill="none" stroke="#B9A79C" stroke-width="${r1(1.3 * s)}"/>`;
        else svg += `<path d="${F(`M${-l * 0.42} ${Y + bas - 2}Q0 ${Y + 9} ${l * 0.42} ${Y + bas - 2}Q0 ${Y + bas + 2} ${-l * 0.42} ${Y + bas - 2}Z`)}" fill="#E0707C"/>`;
      } else {
        svg += `<path d="${F(`M${-l} ${Y + gauche}Q-9 ${Y - 6 + creux * 0.4} -3 ${Y - 5.5 + creux * 0.5}Q0 ${Y - 4 + creux * 0.5} 3 ${Y - 5.5 + creux * 0.5}Q9 ${Y - 6 + creux * 0.4} ${l} ${Y + coin}Q0 ${Y + creux * 2 + 1} ${-l} ${Y + gauche}Z`)}" fill="${ton}"/>`;
        svg += `<path d="${F(`M${-l * 0.8} ${Y + gauche * 0.7 + creux * 0.4}Q0 ${Y + creux * 2} ${l * 0.8} ${Y + coin * 0.7 + creux * 0.4}Q${l * 0.35} ${Y + (levres ? 11 : 8) + creux} 0 ${Y + (levres ? 11 : 8) + creux}Q${-l * 0.35} ${Y + (levres ? 11 : 8) + creux} ${-l * 0.8} ${Y + gauche * 0.7 + creux * 0.4}Z`)}" fill="${melange(ton, teint.lum[1], levres ? 0.35 : 0.62)}"/>`;
        svg += `<path d="${F(`M${-l - 2} ${Y + gauche - 1}Q0 ${Y + creux * 2 + 1} ${l + 2} ${Y + coin - 1}`)}" fill="none" stroke="${melange(TRAIT, "#7A2A2A", 0.35)}" stroke-width="${r1(2.8 * s)}" stroke-linecap="round"/>`;
      }
      if (["franc", "narquois", "rire", "gene"].includes(type)) {
        // fossettes : là où la joue se plisse
        const plisse = (k, y0) => `M${k * (l + 4)} ${y0 - 7}Q${k * (l + 9)} ${y0 - 1} ${k * (l + 4)} ${y0 + 5}`;
        svg += `<path d="${F((type === "narquois" ? "" : plisse(-1, Y + coin)) + plisse(1, Y + coin))}" fill="none" stroke="${teint.trait}" stroke-width="${r1(2.2 * s)}" stroke-linecap="round" opacity=".75"/>`;
      }
      L.peint(svg);
      return this;
    },
    /** Barbe courte en verres : collier, bouc, moustache. À poser après visage(), avant bouche(). */
    barbe(L, couleur = "brun", { moustache = true, longueur = 0 } = {}) {
      const c2 = nuance(couleur, 0.14);
      const b = 118 + longueur;
      // collier : deux pans de mâchoire puis le bouc
      const pan = (k) => {
        const e = (px, py) => g(k * px * (py > 40 ? machoire : 1) + dm * Math.max(0, (py + 10) / 120), py);
        const i = (px, py) => f(k * px, py);
        return lisse([[...e(78, -16), 1], e(79, 28), e(71, 70), [...e(50, 104 + longueur * 0.5), 1], [...i(27, 98), 1], i(31, 80), i(45, 62), i(62, 42), i(70, 16)]);
      };
      L.verre(pan(-1), c2, { plomb: 4, v: 0 });
      L.verre(pan(1), couleur, { plomb: 4, v: 1 });
      const m = (px, py) => g(px + dm * 0.95, py);
      L.verre(lisse([[...m(-50, 103 + longueur * 0.5), 1], [...f(-27, 98), 1], [...f(-15, 90), 1], f(0, 93), [...f(15, 90), 1], [...f(27, 98), 1], [...m(50, 103 + longueur * 0.5), 1], m(28, b), [...m(0, b + 7), 1], m(-28, b)]), couleur, { plomb: 4, v: 2 });
      if (moustache) {
        for (const k of [-1, 1]) L.verre(lisse([[...f(k * 1, 59), 1], f(k * 13, 56.5), f(k * 27, 60), [...f(k * 41, 57), 1], f(k * 33, 68), f(k * 18, 69), [...f(k * 1, 66), 1]]), k < 0 ? c2 : couleur, { plomb: 3, v: 2 });
      }
      return this;
    },
    /**
     * Blessé : bandeau de lin en travers du front (calque « blessure », après les cheveux) et pansement
     * sur la pommette. Penser aussi à yeux({ ouverture: [1, 0.5], cernes: true }), bouche "douleur",
     * vitrail({ eteint: true }) et felures().
     */
    bandage(L, { pansement = true, noeud = 1, toile = "lin" } = {}) { // toile : plus foncée sur des cheveux blancs
      const k = noeud; // 1 : le nœud part à droite, la bande descend vers le sourcil gauche
      L.verre(G(meche([k * 76, -92], [k * 116, -86], [k * 138, -44], 22)), nuance(toile, -0.2), { plomb: 4, v: 1 });
      L.verre(G(meche([k * 78, -98], [k * 124, -124], [k * 158, -104], 22)), toile, { plomb: 4, v: 0 });
      const h = (px) => -70 - 24 * (1 - (px / 92) ** 2) - 0.4 * px * k;
      const x = [-90, -48, 0, 48, 90];
      L.decoupe(
        G(lisse([...x.map((px, i) => [px, h(px), i % 4 ? 0 : 1]), ...x.map((px, i) => [px, h(px) + 33, i % 4 ? 0 : 1]).reverse()])),
        (c) => {
          c.verre(G("M-130 -170L130 -170L130 20L-130 20Z"), toile, { plomb: 0, v: 0 });
          for (const [i, a] of [-70, -28, 20, 62].entries()) c.verre(G(`M${a - 16} -150L${a + 10} -150L${a + 40} 20L${a + 10} 20Z`), i % 2 ? nuance(toile, 0.5) : nuance(toile, -0.16), { plomb: 3, v: i });
        },
        { plomb: 6 },
      );
      if (pansement) {
        const pb = (d) => F(pose(d, { x: -44, y: 38, r: -20 }));
        L.verre(pb("M-17 -7L17 -7Q21 0 17 7L-17 7Q-21 0 -17 -7Z"), "lin", { plomb: 2.6, v: 0 });
        L.verre(pb("M-6 -7L6 -7L6 7L-6 7Z"), nuance("lin", 0.6), { plomb: 1.6, v: 0 });
      }
      return this;
    },
    /** Barbe de trois jours : une ombre et des poils courts peints sur la mâchoire. Après visage(). */
    chaume(L, { couleur = "#6E7890", op = 0.3 } = {}) {
      const d = F("M-84 6Q-70 44 -50 60Q-34 54 -28 58Q-14 52 0 58Q14 52 28 58Q34 54 50 60Q70 44 84 6L78 50L60 92L30 112L0 118L-30 112L-60 92L-78 50Z");
      let poils = "";
      for (let i = 0; i < 46; i += 1) {
        const px = -66 + ((i * 37) % 133);
        const py = 60 + ((i * 23) % 47);
        if (Math.abs(px) * 0.8 + py * 0.75 > 118 || (Math.abs(px) < 24 && py > 66 && py < 90)) continue;
        poils += `M${px} ${py}L${px + (px > 0 ? 2 : -2)} ${py + 5}`;
      }
      L.def(`<clipPath id="${L.id}-chaume"><path d="${G(contour)}"/></clipPath>`);
      L.peint(`<g clip-path="url(#${L.id}-chaume)"><path d="${d}" fill="${couleur}" opacity="${op}"/><path d="${F(poils)}" stroke="${couleur}" stroke-width="${r1(2 * s)}" stroke-linecap="round" opacity="${op + 0.35}"/></g>`);
      return this;
    },
    /** L'arrière de la chevelure : à poser en premier dans « tete », avant les oreilles et le visage. */
    nuque(L, couleur) {
      return L.verre(G(lisse([[-82, 6], [-92, -50], [-66, -116], [0, -132], [66, -116], [92, -50], [82, 6], [60, 40], [-60, 40]])), couleur, { plomb: 7 });
    },
    /** Moustache seule. largeur : 1 = courte, 1.6 = en guidon ; pointes relevées de `leve`. */
    moustache(L, couleur = "carotte", { largeur = 1.3, leve = 10, epais = 1 } = {}) {
      for (const k of [-1, 1]) L.verre(lisse([[...f(k, 56), 1], f(k * 16 * largeur, 56 - 3 * epais), f(k * 32 * largeur, 66 - leve * 0.3), [...f(k * 44 * largeur, 66 - leve), 1], f(k * 30 * largeur, 76 + 4 * epais), f(k * 12, 74 + 5 * epais), [...f(k, 66), 1]]), k < 0 ? nuance(couleur, 0.2) : couleur, { plomb: 4, v: 2 });
      return this;
    },
    /** Taches de rousseur (peintes), sur le nez et les pommettes. */
    taches(L, { couleur = teint.ombre[2] } = {}) {
      const pts = [[-48, 26], [-40, 33], [-33, 25], [-26, 32], [-54, 34], [-4, 26], [4, 31], [48, 26], [40, 33], [33, 25], [26, 32], [54, 34]];
      L.peint(`<path d="${pts.map(([px, py], i) => F(rond(px, py, 1.7 + (i % 3) * 0.5))).join("")}" fill="${couleur}" opacity=".6"/>`);
      return this;
    },
    /** Rides : front, pattes d'oie, sillons du nez. age : 1 = la cinquantaine, 2 = la soixantaine. */
    rides(L, { age = 1 } = {}) {
      let r = "M-58 -4L-67 -9M-58 3L-67 4M58 -4L67 -9M58 3L67 4M-22 44Q-33 54 -32 70M22 44Q33 54 32 70M-22 -44Q0 -50 24 -44";
      if (age > 1) r += "M-30 -56Q0 -63 32 -56M-46 16Q-32 22 -20 16M46 16Q32 22 20 16M-34 88Q-28 94 -26 100M34 88Q28 94 26 100";
      L.peint(`<path d="${F(r)}" fill="none" stroke="${teint.trait}" stroke-width="${r1(2 * s)}" stroke-linecap="round" opacity=".6"/>`);
      return this;
    },
    /** Cicatrice : un trait clair, de a à b dans le repère du visage (par défaut en travers d'un sourcil). */
    cicatrice(L, a = [-50, -36], b = [-24, 22], l = 1) {
      const d = F(`M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + 5} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`);
      L.peint(`<path d="${d}" fill="none" stroke="${teint.trait}" stroke-width="${r1(6 * s * l)}" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="${teint.lum[0]}" stroke-width="${r1(3.2 * s * l)}" stroke-linecap="round"/>`);
      return this;
    },
    /** Cou, de la mâchoire au creux des épaules (à dessiner dans le calque « corps », avant la tête). */
    cou(L, { large = 40, bas: yb = 170 } = {}) {
      const c = lisse([[-large + dm * 0.3, 60, 1], [-large + dm * 0.2, 112], [-large - 14, yb, 1], [large + 18, yb, 1], [large + dm * 0.4, 112], [large + dm * 0.4, 60, 1]]);
      L.decoupe(
        G(c),
        (q) => {
          q.verre(G(`M-90 40L90 40L90 200L-90 200Z`), teint.base, { plomb: 0, v: 3 });
          q.verre(G(`M-90 40L90 40L90 200L20 200Q30 140 -90 112Z`), teint.ombre, { plomb: 3, v: 2 });
        },
        { plomb: 5 },
      );
      return this;
    },
  };
}

/**
 * Coiffures : listes de mèches [racine, contrôle, pointe, largeur, teinte, sens de la lumière], dans le repère de
 * la tête, de la première posée à la dernière. Pour en inventer une : les tempes, la frange, puis les grandes
 * mèches du dessus, qui cachent les racines de la frange.
 */
const COIFFURES = {
  vent: [
    [[-64, -66], [-92, -36], [-78, 14], 28, 2, 0],
    [[60, -66], [92, -52], [84, 6], 30, 2, 1],
    [[-60, -88], [-84, -52], [-68, -16], 28, 2, 0],
    [[-50, -100], [-70, -62], [-44, -24], 32, 0, 0],
    [[-30, -104], [-38, -60], [-6, -38], 36, 1, 2],
    [[40, -100], [60, -74], [62, -26], 34, 2, 1],
    [[-4, -106], [8, -62], [38, -42], 38, 0, 1],
    [[50, -84], [108, -80], [128, -30], 34, 2, 1],
    [[40, -98], [112, -108], [152, -62], 36, 0, 3],
    [[4, -100], [92, -142], [152, -104], 40, 1, 3],
    [[-34, -96], [44, -166], [132, -146], 44, 0, 3],
    [[-62, -76], [-44, -164], [68, -170], 46, 1, 0],
    [[-76, -44], [-112, -112], [-24, -160], 38, 0, 0],
  ],
  dresse: [
    [[-64, -60], [-96, -40], [-82, 12], 28, 0, 0],
    [[62, -60], [94, -46], [84, 8], 28, 2, 1],
    [[-66, -56], [-128, -80], [-140, -36], 34, 1, 0],
    [[64, -56], [124, -74], [146, -28], 34, 0, 1],
    [[-60, -72], [-130, -116], [-156, -92], 36, 3, 0],
    [[58, -72], [128, -112], [160, -82], 36, 1, 3],
    [[-50, -86], [-104, -150], [-136, -158], 40, 0, 0],
    [[50, -86], [106, -146], [146, -146], 40, 3, 3],
    [[-34, -96], [-60, -170], [-88, -196], 42, 1, 0],
    [[36, -96], [70, -170], [104, -190], 42, 0, 3],
    [[-6, -100], [-30, -180], [-34, -210], 44, 3, 2],
    [[14, -100], [34, -180], [46, -208], 40, 1, 1],
    [[-56, -80], [-86, -58], [-70, -22], 28, 2, 0],
    [[-30, -96], [-64, -72], [-46, -34], 32, 0, 0],
    [[-4, -100], [-26, -70], [-4, -46], 30, 3, 2],
    [[22, -100], [20, -70], [40, -42], 32, 1, 1],
    [[44, -92], [66, -72], [66, -26], 32, 0, 1],
  ],
  peigne: [
    [[-66, -66], [-94, -36], [-80, 10], 28, 2, 0],
    [[62, -66], [94, -46], [84, 8], 30, 2, 1],
    [[64, -70], [112, -66], [118, -18], 32, 0, 1],
    [[48, -88], [114, -98], [134, -50], 36, 1, 1],
    [[26, -96], [92, -140], [136, -90], 40, 0, 3],
    [[-10, -98], [50, -166], [122, -130], 44, 1, 3],
    [[-42, -92], [-20, -168], [76, -160], 46, 0, 0],
    [[-68, -64], [-90, -148], [4, -158], 44, 1, 0],
    [[-24, -96], [-54, -76], [-38, -44], 26, 0, 0],
    [[14, -98], [-4, -72], [22, -50], 26, 1, 1],
  ],
  longs: [
    [[58, -72], [92, -40], [80, 34], 32, 0, 1],
    [[-60, -72], [-94, -40], [-80, 30], 32, 2, 0],
    [[20, -100], [58, -90], [80, -36], 38, 1, 1],
    [[14, -100], [-44, -96], [-78, -38], 40, 1, 0],
    [[24, -108], [84, -112], [100, -22], 40, 0, 1],
    [[14, -110], [-70, -122], [-102, -26], 42, 0, 0],
    [[12, -122], [106, -146], [126, -34], 42, 1, 3],
    [[30, -118], [-72, -166], [-128, -36], 44, 1, 0],
    [[-34, -140], [58, -168], [116, -112], 36, 0, 1],
  ],
};
/**
 * Pose une coiffure (calque « cheveux »).
 *   type : "vent" (en bataille, couchée par le vent), "dresse" (électrique), "peigne" (en arrière),
 *          "court", "longs" (raie au milieu, les pointes tombent : ajouter tresses ou crinière derrière)
 *   teintes : [franche, claire, dense, spéciale] ; la quatrième ne sert qu'à "dresse" (mèches blanches)
 * Avant le visage, poser T.nuque(calque « tete », teinte) : l'arrière de la chevelure.
 */
export function coiffure(L, T, type, [franche, claire = nuance(franche, 0.25), dense = nuance(franche, -0.2), speciale = "givre"]) {
  const t = [franche, claire, dense, speciale];
  if (type === "court") {
    // une calotte taillée court : une seule forme, peignée de côté depuis l'épi du sommet
    const bord = [[-74, 14, 1], [-85, -10], [-91, -52], [-84, -88], [-68, -118], [-40, -136, 1], [-20, -136], [4, -146, 1], [22, -138], [48, -138, 1], [66, -118], [84, -98, 1], [90, -56], [85, -10], [74, 12, 1]];
    const front = [[69, -26, 1], [66, -52], [58, -72, 1], [44, -66], [30, -58, 1], [18, -68], [2, -57, 1], [-12, -69], [-28, -60, 1], [-44, -72], [-58, -70, 1], [-66, -50], [-69, -24, 1]];
    crins(L, T, [...bord, ...front], [
      [[-100, -34], [-80, -36], [-60, -44]],
      [[-104, -84], [-76, -92], [-52, -62]],
      [[-66, -140], [-40, -110], [-28, -52]],
      [[-22, -156], [-6, -112], [2, -50]],
      [[20, -156], [28, -112], [30, -50]],
      [[62, -150], [56, -112], [54, -60]],
      [[98, -106], [78, -90], [62, -56]],
      [[104, -40], [82, -40], [60, -40]],
    ], [t[2], t[0], t[1], t[0], t[1], t[0], t[1], t[0], t[2]], { plomb: 5, pli: 3 });
    return L;
  }
  for (const [a, b, c, l, i, v] of COIFFURES[type] ?? raler(`coiffure inconnue : ${type}`)) L.verre(T.G(meche(a, b, c, l)), t[i], { plomb: 3.5, v });
  return L;
}

/**
 * Une chevelure d'un seul tenant, partagée en grandes mèches : coupe rase, cheveux lissés, chignon, barbe.
 * Contour et lignes en points du repère de la tête ; lignes de gauche à droite (voir plis()).
 */
export function crins(L, T, contour, lignes, couleurs, { plomb = 6, pli = 3.5, sens = "droite", v } = {}) {
  const poses = lignes.map((l) => l.map(([px, py]) => T.g(px, py)));
  const verres = Array.from({ length: lignes.length + 1 }, (_, i) => couleurs[i % couleurs.length]);
  // tête retournée : la première ligne est devenue la dernière
  const envers = T.miroir && sens === "droite";
  return plis(L, T.G(lisse(contour)), envers ? poses.reverse() : poses, envers ? verres.reverse() : verres, { plomb, pli, sens, v });
}

/** Capuche : dos(calque) avant le visage, devant(calque) après les cheveux. ombre : teinte du creux. */
export function capuche(T, couleur, { ombre = nuance(couleur, -0.5), pointe = 0, lisere = null } = {}) {
  const dehors = [[-96, 132, 1], [-118, 40], [-112, -50], [-70, -124], [pointe, -158], [70, -124], [112, -50], [118, 40], [96, 132, 1]];
  const dedans = [[62, 122, 1], [84, 40], [82, -36], [56, -92], [0, -112], [-56, -92], [-82, -36], [-84, 40], [-62, 122, 1]];
  const pli = [[[-70, -34], [-150, -30]], [[-34, -90], [-60, -170]], [[34, -90], [60, -170]], [[70, -34], [150, -30]]];
  return {
    dos: (L) => L.verre(T.G(lisse(dehors)), ombre, { plomb: 7, v: 2 }),
    devant: (L) => {
      L.decoupe(
        T.G(lisse([...dehors, ...dedans])),
        (c) => {
          const centre = [0, -20];
          const bouts = [[-150, 200], ...pli.map(([, b]) => b), [150, 200]];
          const teintes = [couleur, nuance(couleur, 0.2), nuance(couleur, 0.36), couleur, nuance(couleur, -0.18)];
          for (let i = 0; i < 5; i += 1) c.verre(T.G(poly([centre, [bouts[i][0] * 2, bouts[i][1] * 2], [bouts[i + 1][0] * 2, bouts[i + 1][1] * 2]])), teintes[i], { plomb: 4, v: i });
        },
        { plomb: 7 },
      );
      // galon le long de l'ouverture (tenue d'élite)
      if (lisere) {
        const bord = dedans.map(([px, py, a]) => [px * 1.1, py < 0 ? py * 1.08 : py, a]);
        L.verre(T.G(lisse([...bord.reverse(), ...dedans])), lisere, { plomb: 4, v: 0 });
      }
      return L;
    },
  };
}

/** Buste drapé : épaules et chemise, plis verticaux. x = milieu du cou, y = creux des épaules, large = demi-carrure. */
export function buste(L, { x = 264, y = 354, large = 164, couleur = "lin" } = {}) {
  const k = large / 164;
  const q = (pts) => pts.map(([a, b, c]) => [x + a * k, y + b, c]);
  return plis(L, lisse(q([[-164, 186, 1], [-156, 86], [-124, 34], [-64, 2], [46, 0], [112, 26], [154, 76], [166, 186, 1]])), [q([[-46, -4], [-28, 66], [-42, 186]]), q([[20, -4], [14, 66], [28, 186]]), q([[70, -4], [58, 66], [76, 186]])], [nuance(couleur, -0.1), couleur, nuance(couleur, 0.2), nuance(couleur, -0.06)], { sens: "droite" });
}

/** Pans d'une cape sur les épaules, ouverts sur la poitrine. x;y = l'agrafe. Poser colCape() ensuite. */
export function capeEpaules(L, { x = 264, y = 404, s = 1, couleur = "orage" } = {}) {
  const q = (pts) => pts.map(([a, b, c]) => [x + a * s, y + b * s, c]);
  plis(L, lisse(q([[-42, -72, 1], [-104, -54], [-160, -20], [-194, 40], [-208, 136, 1], [-114, 136, 1], [-104, 66], [-64, 20], [0, 0, 1]])), [q([[-48, -60], [-136, 8], [-168, 136]]), q([[-26, -32], [-102, 16], [-136, 136]])], [nuance(couleur, 0.16), couleur, nuance(couleur, -0.16)], { sens: "droite" });
  return plis(L, lisse(q([[40, -72, 1], [100, -56], [154, -28], [188, 28], [200, 136, 1], [112, 136, 1], [102, 62], [66, 18], [0, 0, 1]])), [q([[24, -32], [98, 16], [132, 136]]), q([[42, -60], [134, 6], [164, 136]])], [nuance(couleur, -0.2), couleur, nuance(couleur, 0.16)], { sens: "droite" });
}

/** Col ou capuche roulée autour du cou, au-dessus des pans. x;y = l'agrafe. */
export function colCape(L, { x = 264, y = 404, s = 1, couleur = "orage" } = {}) {
  const q = (pts) => lisse(pts.map(([a, b, c]) => [x + a * s, y + b * s, c]));
  L.verre(q([[-56, -88], [-80, -62], [-64, -26], [-26, 2], [4, 12, 1], [4, -18, 1], [-26, -40], [-42, -68]]), nuance(couleur, 0.3), { plomb: 7, v: 0 });
  return L.verre(q([[52, -90], [78, -64], [62, -26], [32, 0], [0, 12, 1], [2, -18, 1], [28, -40], [42, -68]]), nuance(couleur, 0.06), { plomb: 7, v: 1 });
}
