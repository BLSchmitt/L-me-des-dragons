// ENCRE VIVE — objets, matières et effets : rouage, montre, fiole, éclair, nuage, goutte, rocher, arbre, aura…
import { M } from "./couleurs.mjs";
import { ENCRE, alea, aplat, cercle, chemin, contour, ellipse, forme, jalons, mix, n1, ovale, place, pts, ruban, trait, traitsC } from "./trait.mjs";

/** Contour festonné : chaque côté du polygone gonfle vers l'extérieur. Nuages, feuillages, fumée, laine. */
export function festons(source, gonfle = 0.38) {
  const p = pts(source);
  const n = p.length;
  let aire = 0;
  for (let i = 0; i < n; i += 1) aire += p[i].x * p[(i + 1) % n].y - p[(i + 1) % n].x * p[i].y;
  const sens = aire > 0 ? 1 : -1;
  return p.flatMap((a, i) => {
    const b = p[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const q = (t, g) => ({ x: a.x + dx * t + sens * dy * gonfle * g, y: a.y + dy * t - sens * dx * gonfle * g });
    return [{ ...a, c: true }, q(0.18, 0.72), q(0.5, 1), q(0.82, 0.72)];
  });
}

/** Rouage plein à dents carrées. trou = rayon du moyeu (part de r) ; bras = évidements. */
export function rouage(cx, cy, r, { dents = 10, trou = 0.3, m = M.laiton, w = 4, rot = 0, bras = 0, fond = ENCRE } = {}) {
  const p = [];
  const pas = (Math.PI * 2) / dents;
  for (let i = 0; i < dents; i += 1) {
    const a = i * pas + (rot * Math.PI) / 180;
    for (const [t, k] of [[-0.3, 0.8], [-0.2, 1], [0.2, 1], [0.3, 0.8]]) p.push([cx + Math.cos(a + t * pas) * r * k, cy + Math.sin(a + t * pas) * r * k, 1]);
  }
  let trous = "";
  for (let i = 0; i < bras; i += 1) {
    const a = ((i + 0.5) / bras) * Math.PI * 2 + (rot * Math.PI) / 180;
    trous += cercle(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.15, fond);
  }
  return forme(p, m.base, { w, ombre: m.ombre, decal: Math.min(r * 0.16, 14), lumiere: m.clair, lisere: Math.min(r * 0.07, 7), dedans: `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r * 0.62)}" fill="none" stroke="${m.ombre}" stroke-width="${n1(r * 0.05)}"/>` }) + trous + (trou ? cercle(cx, cy, r * trou, ENCRE) + cercle(cx, cy, r * trou * 0.62, m.clair) : "");
}

/** Bouton, rivet : une bille de métal. */
export const rivet = (x, y, r = 5, m = M.laiton) => cercle(x, y, r + 1.2, m.base, `stroke="${ENCRE}" stroke-width="2.6"`) + cercle(x + r * 0.28, y - r * 0.3, r * 0.42, m.vif);

/** Montre à gousset. heure = [heures, minutes] ; anneau: false = horloge murale. */
export function montre(cx, cy, r, { m = M.laiton, heure = [10, 9], email = "#fff8e2", w = 4, anneau = true } = {}) {
  const aiguille = (t, l, e) => {
    const a = t * Math.PI * 2 - Math.PI / 2;
    return trait([[cx, cy], [cx + (Math.cos(a) * r * l) / 2, cy + (Math.sin(a) * r * l) / 2], [cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l]], [e, e, 0.4]);
  };
  const attache = contour(ovale(cx, cy - r * 1.36, r * 0.27), { w: r * 0.12 + 2 }) + cercle(cx, cy - r * 1.36, r * 0.27, m.base) + cercle(cx, cy - r * 1.36, r * 0.14, ENCRE) + forme([[cx - r * 0.16, cy - r * 1.2, 1], [cx + r * 0.16, cy - r * 1.2, 1], [cx + r * 0.2, cy - r * 0.9, 1], [cx - r * 0.2, cy - r * 0.9, 1]], m.base, { w });
  return (
    (anneau ? attache : "") +
    forme(ovale(cx, cy, r), m.base, { w, ombre: m.ombre, decal: r * 0.14, lumiere: m.clair, lisere: r * 0.08 }) +
    cercle(cx, cy, r * 0.76, ENCRE) + cercle(cx, cy, r * 0.71, email) +
    `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r * 0.57)}" fill="none" stroke="${ENCRE}" stroke-width="${n1(r * 0.13)}" pathLength="12" stroke-dasharray=".12 .88" stroke-dashoffset=".06"/>` +
    aiguille((heure[0] + heure[1] / 60) / 12, 0.4, r * 0.13) + aiguille(heure[1] / 60, 0.58, r * 0.09) + cercle(cx, cy, r * 0.07, m.ombre) +
    trait([[cx + r * 0.2, cy - r * 0.62], [cx + r * 0.5, cy - r * 0.42], [cx + r * 0.63, cy - r * 0.1]], [0, r * 0.12, 0], "#fff")
  );
}

/** Fiole ronde bouchée. liquide = { base, ombre, clair }. h = hauteur totale, (cx;cy) = centre du ventre. */
export function fiole(cx, cy, h, { liquide = { base: "#5fd6c8", ombre: "#1f8a92", clair: "#d8fff4" }, w = 4 } = {}) {
  const r = h * 0.32;
  const col = h * 0.1;
  const verre = [[cx - col, cy - r * 1.55, 1], [cx - col, cy - r * 0.92], [cx - r, cy], [cx - r * 0.68, cy + r * 0.76], [cx, cy + r], [cx + r * 0.68, cy + r * 0.76], [cx + r, cy], [cx + col, cy - r * 0.92], [cx + col, cy - r * 1.55, 1]];
  return (
    forme([[cx - col * 0.9, cy - r * 2.05, 1], [cx + col * 0.9, cy - r * 2.05, 1], [cx + col * 0.8, cy - r * 1.45, 1], [cx - col * 0.8, cy - r * 1.45, 1]], M.bois.base, { w: w * 0.8, ombre: M.bois.ombre, decal: 3 }) +
    forme(verre, "#e4f4ff", {
      w,
      dedans: aplat([[cx - r * 1.2, cy - r * 0.2, 1], [cx - r * 0.3, cy - r * 0.32], [cx + r * 0.4, cy - r * 0.1], [cx + r * 1.2, cy - r * 0.24, 1], [cx + r * 1.2, cy + r * 1.2, 1], [cx - r * 1.2, cy + r * 1.2, 1]], liquide.base) + aplat([[cx - r * 1.2, cy], [cx - r * 0.5, cy + r * 0.5], [cx + r * 0.6, cy + r * 0.7], [cx, cy + r * 1.3], [cx - r * 1.2, cy + r * 1.2]], liquide.ombre) + cercle(cx - r * 0.1, cy + r * 0.2, r * 0.12, liquide.clair) + cercle(cx + r * 0.3, cy + r * 0.42, r * 0.08, liquide.clair),
    }) +
    trait([[cx + r * 0.25, cy - r * 0.76], [cx + r * 0.62, cy - r * 0.42], [cx + r * 0.72, cy]], [0, r * 0.2, 0], "#fff")
  );
}

/** Ligne brisée d'un éclair entre deux points. */
export function zigzag(a, b, { n = 5, ecart = 0.13, graine = 1 } = {}) {
  const h = alea(graine);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const p = [[...a, 1]];
  for (let i = 1; i < n; i += 1) {
    const t = (i + (h() - 0.5) * 0.5) / n;
    const g = (i % 2 ? 1 : -1) * ecart * (0.6 + h() * 0.8);
    p.push([a[0] + dx * t - dy * g, a[1] + dy * t + dx * g, 1]);
  }
  p.push([...b, 1]);
  return p;
}
/** Éclair : halo, bord coloré, cœur blanc. points = zigzag(…) ou une liste. encre : épaisseur du contour (0 = pure lumière). */
export function eclair(points, l = 12, { bord = "#6fe3ff", coeur = "#ffffff", halo = "#bff3ff", encre = 0, profil = [1, 0.9, 0.6, 0] } = {}) {
  const r = (k) => ruban(points, profil.map((p) => p * l * k));
  // Le halo est un simple trait transparent autour du bord coloré.
  return (encre ? contour(r(1), { w: encre }) : "") + aplat(r(1), bord, halo && !encre ? `stroke="${halo}" stroke-width="${n1(l * 14)}" stroke-opacity=".4" paint-order="stroke"` : "") + aplat(r(0.45), coeur);
}

/** Nuage rond et franc. (cx;cy) = centre ; l × h ; c = { base, ombre, clair }. */
export function nuage(cx, cy, l, h, { c = { base: "#ffffff", ombre: "#b9cdf0", clair: "#ffffff" }, w = 4, graine = 1, n = 9, decal = 0.16, encre = ENCRE } = {}) {
  const g = alea(graine);
  const p = [];
  for (let i = 0; i < n; i += 1) {
    const a = ((i + g() * 0.5) / n) * Math.PI * 2;
    const k = 0.8 + g() * 0.25;
    p.push([cx + (Math.cos(a) * l * k) / 2.5, cy + ((Math.sin(a) > 0 ? 0.62 : 1) * Math.sin(a) * h * k) / 2.3]);
  }
  return forme(festons(p, 0.42), c.base, { w, encre, ombre: c.ombre, decal: h * decal, lumiere: c.clair, lisere: h * 0.05 });
}

/** Goutte de pluie, inclinée par le vent. */
export function goutte(x, y, h = 20, { r = 24, c = ["#aee6ff", "#3f8fe0", "#ffffff"], w = 2.6 } = {}) {
  const f = `0,${n1(-h * 0.62)}! ${n1(h * 0.2)},${n1(-h * 0.12)} ${n1(h * 0.27)},${n1(h * 0.16)} 0,${n1(h * 0.42)} ${n1(-h * 0.27)},${n1(h * 0.16)} ${n1(-h * 0.2)},${n1(-h * 0.12)}`;
  return place((w ? contour(f, { w }) : "") + aplat(f, c[0]) + aplat([[-h * 0.2, 0], [0, h * 0.22], [h * 0.24, h * 0.12], [0, h * 0.4], [-h * 0.25, h * 0.18]], c[1]) + ellipse(h * 0.08, h * 0.02, h * 0.05, h * 0.1, c[2]), { x, y, r });
}
/** Traits de pluie fins qui filent dans le sens du vent. */
export function pluie(zone, { n = 22, long = 46, angle = 112, couleur = "#fff", opacite = 0.75, w = 2.6, graine = 5 } = {}) {
  const h = alea(graine);
  const a = (angle * Math.PI) / 180;
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const x = mix(zone[0], zone[2], h());
    const y = mix(zone[1], zone[3], h());
    const l = long * (0.5 + h() * 0.8);
    const e = w * (0.6 + h() * 0.7);
    d += `M${Math.round(x)} ${Math.round(y)}l${n1(Math.cos(a) * l + e)} ${n1(Math.sin(a) * l)}l${n1(-e * 2)} ${n1(-e * 0.6)}z`;
  }
  return `<path d="${d}" fill="${couleur}" opacity="${opacite}"/>`;
}

/** Étincelle à quatre branches : le reflet franc du manga. */
export const etincelle = (x, y, r = 14, couleur = "#fff", { w = 0, mince = 0.13 } = {}) => {
  const k = r * mince;
  const f = [[x, y - r, 1], [x + k, y - k, 1], [x + r * 0.72, y, 1], [x + k, y + k, 1], [x, y + r, 1], [x - k, y + k, 1], [x - r * 0.72, y, 1], [x - k, y - k, 1]];
  return (w ? contour(f, { w }) : "") + aplat(f, couleur);
};

/**
 * Aura d'énergie : un anneau de langues de lumière qui montent autour d'une silhouette (l'intérieur reste vide).
 * (cx;cy) = centre, rx × ry = arche ; couleurs du dehors vers le dedans.
 */
export function aura(cx = 256, cy = 330, rx = 214, ry = 262, couleurs = ["#ffb92e", "#fff0a8"], { n = 17, graine = 4, vent = -0.12, longueur = 62 } = {}) {
  const arche = (k, longue, g0) => {
    const g = alea(g0);
    const sur = (t, q = k) => {
      const a = Math.PI * (1.12 - 1.24 * t);
      return [cx + Math.cos(a) * rx * q, cy - Math.sin(a) * ry * q];
    };
    const p = [];
    for (let i = 0; i < n; i += 1) {
      const gauche = i < n / 2;
      const v = sur(i / n);
      const f = sur((i + 1) / n);
      // La langue part du creux le plus bas et lèche vers le haut.
      const m = sur((i + (gauche ? 0.8 : 0.2)) / n);
      const nx = (m[0] - cx) / rx;
      const l = longue * (0.5 + g() * 0.85) * (0.75 + 0.35 * Math.abs(nx));
      const pointe = [m[0] + (nx * 0.42 + vent) * l, m[1] - l];
      const ventre = (a, t, d) => [mix(a[0], pointe[0], t) + nx * d, mix(a[1], pointe[1], t) + 3];
      p.push([...v, 1], ventre(v, 0.5, gauche ? 9 : -2), [...pointe, 1], ventre(f, 0.5, gauche ? -2 : 9));
    }
    const dedans = [];
    for (let i = 8; i >= 0; i -= 1) dedans.push(sur(i / 8, k * 0.93));
    return [...p, [...sur(1), 1], ...dedans.map((q, i) => [...q, i === 0 || i === 8 ? 1 : 0])];
  };
  return aplat(arche(1, longueur, graine), couleurs[0]) + aplat(arche(0.965, longueur * 0.6, graine + 2), couleurs[1]);
}

/** Rocher ou bloc : silhouette anguleuse, facette claire en haut, ombre en bas. */
export function rocher(source, { m = M.pierre, w = 5, decal = 14, lisere = 6, dedans = "" } = {}) {
  return forme(pts(source).map((p) => ({ ...p, c: true })), m.base, { w, ombre: m.ombre, decal, lumiere: m.clair, lisere, dedans });
}

/** Arbre rond : tronc nerveux, feuillage en trois bouquets festonnés (un seul au loin). (x;y) = pied, h = hauteur. */
export function arbre(x, y, h, { feuille = M.feuille, bois = M.bois, w = 4, graine = 1, encre = ENCRE } = {}) {
  const e = h / 100;
  const g = alea(graine);
  const bouquet = (cx, cy, r) => festons(Array.from({ length: 8 }, (_, i) => [x + (cx + Math.cos((i / 8) * 6.283 + g() * 0.3) * r) * e, y + (cy + Math.sin((i / 8) * 6.283 + g() * 0.3) * r * 0.82) * e]), 0.36);
  const f = (s) => forme(s, feuille.base, { w, encre, ombre: feuille.ombre, decal: 9 * e, lumiere: feuille.clair, lisere: 4 * e });
  if (h < 60) return trait([[x, y], [x, y - h * 0.5]], [w * 3, w * 2.4], encre) + forme(bouquet(0, -64, 32), feuille.base, { w, encre, ombre: feuille.ombre, decal: 14 * e });
  return (
    forme([[x - 7 * e, y, 1], [x - 4 * e, y - 26 * e], [x - 14 * e, y - 50 * e, 1], [x, y - 40 * e], [x + 14 * e, y - 54 * e, 1], [x + 5 * e, y - 26 * e], [x + 9 * e, y, 1]], bois.base, { w, encre, ombre: bois.ombre, decal: 4 * e }) +
    f(bouquet(-20, -52, 17)) + f(bouquet(20, -55, 18)) + f(bouquet(0, -74, 23))
  );
}

/** Touffe d'herbe en coups de plume. */
export const herbe = (x, y, h = 16, couleur = ENCRE, n = 4) => Array.from({ length: n }, (_, i) => trait([[x + i * h * 0.22, y], [x + i * h * 0.24 + (i - n / 2) * h * 0.1, y - h * 0.5], [x + i * h * 0.24 + (i - n / 2 + 0.4) * h * 0.34, y - h * (0.8 + (i % 2) * 0.25)]], [h * 0.16, h * 0.12, 0.2], couleur)).join("");

/** Corde ou chaîne simple : un trait d'encre, un trait clair, des torons. */
export function corde(source, w = 7, m = M.bois) {
  return trait(source, [w + 5, w + 5]) + trait(source, [w, w], m.base) + `<path d="${chemin(source, false)}" fill="none" stroke="${m.ombre}" stroke-width="${n1(w * 0.8)}" stroke-dasharray="2.4 ${n1(w)}"/>`;
}

/** Fissure en zigzag, pour la pierre et le métal. */
export const fissure = (source, w = 4, couleur = ENCRE) => trait(pts(source).map((p) => ({ ...p, c: true })), [w, w * 0.7, 0.2], couleur);
export const reflets = (couleur, w, ...lignes) => traitsC(couleur, w, ...lignes);

/** Goutte de pluie gravée : l'emblème de Pierre. */
export const embleme = (x, y, h, c = "#7fd4ff") => aplat([[x, y - h * 0.6, 1], [x + h * 0.32, y + h * 0.08], [x, y + h * 0.42], [x - h * 0.32, y + h * 0.08]], ENCRE) + aplat([[x, y - h * 0.42, 1], [x + h * 0.22, y + h * 0.08], [x, y + h * 0.31], [x - h * 0.22, y + h * 0.08]], c) + ellipse(x + h * 0.08, y + h * 0.02, h * 0.05, h * 0.1, "#fff");

/**
 * Dragon lointain en vol, vers la droite, envergure d'environ 270, centré en (0;0). Silhouette en deux aplats.
 * c = { base, ombre, clair } ; w = 0 pour une simple ombre dans le ciel.
 */
export function dragonLointain({ c = { base: "#24356f", ombre: "#1a2554", clair: "#4a66ae" }, w = 0 } = {}) {
  const aile = (d, nervures, couleur) => (w ? contour(d, { w }) : "") + aplat(d, couleur) + nervures.map((n) => trait(n, [3, 2, 0.4], c.clair)).join("");
  const corps = ruban("-150,34 -112,30 -74,10 -34,6 4,2 38,-14 60,-42 86,-56 106,-52", [0, 5, 9, 17, 27, 25, 15, 11, 12], 6);
  const tete = "96,-62 108,-68! 92,-84! 116,-72 126,-66 150,-54! 146,-48 128,-46! 134,-40! 112,-40 98,-44";
  return (
    aile("30,-14! 58,-62 92,-104! 128,-112 172,-98! 146,-86 138,-64! 118,-64 104,-42! 84,-40 58,-12!", ["92,-104 116,-88 138,-64", "92,-104 98,-74 104,-42"], c.ombre) +
    (w ? contour(corps, { w }) + contour(tete, { w }) : "") +
    aplat("-150,34! -176,20! -168,38 -178,52! -154,42 -140,36!", c.base) + aplat(corps, c.base) + aplat(ombreBasse(corps), c.ombre) + aplat(tete, c.base) +
    aplat("20,10! 34,22 28,38! 24,28 8,18!", c.base) + aplat("-30,10! -34,26 -50,34! -38,20 -44,10!", c.base) +
    aile("22,-8! 8,-60 4,-116! -34,-146 -88,-150! -74,-122 -86,-96! -64,-84 -72,-52! -50,-42 -52,-12! -30,-10 -14,4!", ["4,-116 -44,-112 -86,-96", "4,-116 -30,-82 -72,-52", "6,-100 -14,-56 -52,-12"], c.base) +
    trait("22,-8 8,-60 4,-116", [7, 6, 5], c.clair) + S0(c)
  );
}
const ombreBasse = (r) => ({ poly: [...r.d, ...[...r.g].reverse().map((p, i, t) => ({ x: mix(p.x, r.d[Math.min(r.d.length - 1, t.length - 1 - i)].x, 0.55), y: mix(p.y, r.d[Math.min(r.d.length - 1, t.length - 1 - i)].y, 0.55) }))] });
const S0 = (c) => cercle(122, -58, 2.4, c.clair);

/**
 * Colonne cannelée. (x;y) = milieu du pied, h = hauteur, l = largeur du fût.
 * casse : fût brisé net (sinon chapiteau) ; encre : couleur du trait, plus claire au loin.
 */
export function colonne(x, y, h, l, { m = M.pierre, casse = false, w = 5, encre = ENCRE, graine = 1 } = {}) {
  const g = alea(graine);
  const o = { w, encre, ombre: m.ombre, decal: l * 0.26, lumiere: m.clair, lisere: l * 0.09 };
  const haut = y - h;
  const socle = l * 0.22;
  const bord = casse
    ? Array.from({ length: 6 }, (_, i) => [x - l * 0.46 + (l * 0.92 * i) / 5, haut + (i % 2 ? -1 : 1) * l * (0.08 + g() * 0.16), 1])
    : [[x - l * 0.44, haut + l * 0.5, 1], [x + l * 0.44, haut + l * 0.5, 1]];
  const cannelures = [-0.24, 0, 0.24].map((k) => trait([[x + l * k, (casse ? haut + l * 0.4 : haut + l * 0.62)], [x + l * k * 1.06, y - h * 0.5], [x + l * k * 1.1, y - socle - 3]], [l * 0.03, l * 0.09, l * 0.04], encre === ENCRE ? m.ombre : encre)).join("");
  let s = forme([...bord, [x + l * 0.5, y - socle, 1], [x - l * 0.5, y - socle, 1]], m.base, { ...o, dedans: cannelures });
  s += forme([[x - l * 0.7, y - socle, 1], [x + l * 0.7, y - socle, 1], [x + l * 0.74, y, 1], [x - l * 0.74, y, 1]], m.base, { ...o, decal: l * 0.12, lisere: l * 0.06 });
  if (!casse) s += forme([[x - l * 0.46, haut + l * 0.5, 1], [x - l * 0.72, haut + l * 0.26], [x - l * 0.72, haut, 1], [x + l * 0.72, haut, 1], [x + l * 0.72, haut + l * 0.26], [x + l * 0.46, haut + l * 0.5, 1]], m.base, { ...o, decal: l * 0.14 });
  return s;
}
/** Tambour de colonne tombé au sol, vu de bout. */
export function tambour(x, y, l, r, { m = M.pierre, w = 5, rot = 0 } = {}) {
  return place(
    forme([[0, -r, 1], [l, -r * 0.94, 1], [l + r * 0.3, 0], [l, r * 0.94, 1], [0, r, 1]], m.base, { w, ombre: m.ombre, decal: r * 0.5, lumiere: m.clair, lisere: r * 0.12, dedans: [-0.45, 0, 0.45].map((k) => trait([[r * 0.3, r * k], [l * 0.6, r * k], [l + r * 0.2, r * k * 0.95]], [r * 0.03, r * 0.12, r * 0.04], m.ombre)).join("") }) +
      forme(ovale(0, 0, r * 0.42, r), m.clair, { w: w * 0.9, ombre: m.base, decal: r * 0.24 }) + trait([[-r * 0.1, -r * 0.4], [r * 0.08, 0], [-r * 0.06, r * 0.4]], [0.4, r * 0.08, 0.4]),
    { x, y, r: rot },
  );
}
/** Touffe de mousse ou buisson : contour festonné posé sur une ligne. */
export const mousse = (source, { m = M.feuille, w = 4.5, encre, decal = 9, lisere = 5 } = {}) => forme(festons(source, 0.4), m.base, { w, encre, ombre: m.ombre, decal, lumiere: m.clair, lisere });
/** Liane qui pend, avec ses feuilles. */
export function liane(ligne, { m = M.feuille, taille = 9, encre = ENCRE } = {}) {
  const j = jalons(ligne, false, taille * 1.1);
  let f = "";
  for (let i = 1; i < j.length; i += 1) {
    const k = i % 2 ? 1 : -1;
    const a = j[i];
    f += aplat([[a.x, a.y, 1], [a.x + k * taille * 0.7, a.y - taille * 0.35], [a.x + k * taille * 1.3, a.y + taille * 0.25, 1], [a.x + k * taille * 0.55, a.y + taille * 0.5]], i % 3 ? m.base : m.clair, `stroke="${encre}" stroke-width="${Math.round(taille * 2)}"`);
  }
  return trait(ligne, [taille * 0.45, taille * 0.35, 1], encre) + f;
}
