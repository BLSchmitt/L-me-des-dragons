// ENCRE VIVE — corps : cou, mains, vêtements, états (blessé, élite).
import { M, PEAUX } from "./couleurs.mjs";
import { ENCRE, LUMIERE, aplat, calque, contour, forme, mix, place, pts, ruban, trait, traits, traitsC, uid } from "./trait.mjs";
import { aura, rivet } from "./objets.mjs";
import { ombreDeRuban } from "./visage.mjs";

/** Cou et haut du torse, sous visage(). l = 1 cou d'homme, 0.8 cou fin. */
export function cou(peau = PEAUX.claire, l = 1) {
  const x = (v) => 254 + (v - 254) * l;
  const q = (s) => pts(s).map((p) => ({ ...p, x: x(p.x) }));
  return forme(q("198,262 202,300 188,344 170,400 340,400 312,340 302,296"), peau.base, {
    w: 4.5,
    // Sous le menton : une ombre nette, puis une seconde, presque encre, qui détache la mâchoire ; son bord est peigné à la plume.
    dedans: aplat(q("180,250 206,300 240,334 280,336 308,306 308,360 262,354 226,346 206,400 160,400"), peau.ombre) + aplat(q("180,250 206,300 240,326 280,328 312,300 312,318 284,338 252,337 226,326 212,340 200,330"), peau.creux) + traits(2.4, q("218,330 217,342 212,354"), q("228,330 229,342 227,350"), q("292,336 295,344 295,352"), q("284,340 285,347 284,354")) + traits(2, q("236,360 246,374 252,392"), q("290,356 280,370 270,386")),
  });
}

/**
 * Poing qui serre un manche vertical (le manche passe en x = 0). Poignet en bas à droite ; ex: -1 pour l'autre main.
 * doigts et dos : matières (peau nue, cuir, laiton…).
 */
export function poing({ doigts = PEAUX.claire, dos = M.cuir, w = 4 } = {}) {
  let s = forme("6,-34 30,-32 48,-10 56,24 34,44 8,34", dos.base, { w: w + 1, ombre: dos.ombre, decal: 10, lumiere: dos.clair, lisere: 3 });
  s += forme("8,-46 -10,-50 -22,-42 -18,-30 0,-28 12,-32", doigts.base, { w, ombre: doigts.ombre, decal: 5 });
  for (let i = 3; i >= 0; i -= 1) {
    const y = -24 + i * 16;
    const r = 19 - Math.abs(i - 1.2) * 1.5;
    s += forme([[-r, y], [-r + 5, y - 8], [6, y - 9], [21, y - 6], [25, y + 2], [18, y + 8], [2, y + 8], [-r + 5, y + 7]], doigts.base, { w: w * 0.9, ombre: doigts.ombre, decal: 5 });
  }
  return s;
}

/**
 * Main ouverte, doigts écartés vers le haut (geste de magie), paume au centre (0;0), haute d'environ 120. Pouce à droite ; ex: -1 pour l'autre main.
 * griffe = 0 (doigts droits) à 1 (repliés) ; m = matière des doigts, paume = matière de la paume ; metal : gantelet articulé et luisant.
 */
export function mainOuverte({ m = PEAUX.claire, paume = m, griffe = 0.4, metal = false, w = 4.5 } = {}) {
  const g = griffe;
  const doigt = (x0, y0, x1, y1, x2, y2, l) => ruban([[x0, y0], [x1, y1], [x2, y2]], [l * 0.92, l, l * 0.98, l * 0.92, l * 0.55], 5);
  const D = [
    doigt(-20, -8, -40 - 4 * g, -30, -44 + 12 * g, -54 + 12 * g, 14),
    doigt(-9, -16, -20 - 5 * g, -50, -18 + 12 * g, -80 + 16 * g, 16),
    doigt(5, -18, 5 - 3 * g, -56, 10 + 6 * g, -88 + 18 * g, 16.5),
    doigt(18, -14, 28, -48, 38 - 4 * g, -74 + 16 * g, 15.5),
    doigt(20, 16, 44, 2, 58 - 6 * g, -22 + 6 * g, 16),
  ];
  const P = "-26,-12 -8,-24 16,-24 28,-6 30,16 20,40 -14,42 -28,20";
  let s = D.map((d) => contour(d, { w })).join("") + contour(P, { w });
  for (const d of D) s += aplat(d, m.base, `stroke="${ENCRE}" stroke-width="30"`) + aplat(ombreDeRuban(d, metal ? 0.22 : 0.34), m.ombre);
  if (metal) {
    for (const d of D) {
      const n = d.d.length;
      const entre = (i, k) => ({ x: mix(d.g[i].x, d.d[i].x, k), y: mix(d.g[i].y, d.d[i].y, k) });
      for (const i of [Math.round(n * 0.42), Math.round(n * 0.74)]) s += trait([entre(i, 0), { ...entre(i - 1, 0.5) }, entre(i, 1)], [2.6, 2.2, 2.6]);
      const clair = (d.g[2].x - d.d[2].x) * LUMIERE[0] + (d.g[2].y - d.d[2].y) * LUMIERE[1] > 0 ? 0.26 : 0.74;
      s += trait([entre(Math.round(n * 0.28), clair), entre(Math.round(n * 0.5), clair), entre(Math.round(n * 0.86), clair)], [0, 3.4, 0], m.vif);
    }
  }
  s += forme(P, paume.base, { w: 0, ombre: paume.ombre, decal: 12 });
  if (metal) return s + forme("-14,0 2,-8 16,0 18,16 4,28 -10,20", m.clair, { w: 3, ombre: m.base, decal: 8 }) + rivet(2, 9, 6, M.laiton) + trait("-22,-6 -4,-16 14,-16 24,-4", [0, 3.4, 0], m.vif);
  s += traits(2.4, "-18,4 -4,10 8,24", "24,2 10,8 2,20 2,36") + traits(1.8, "-24,-8 -14,-16 -10,-22", "-2,-22 2,-26 10,-24", "14,-22 20,-20 26,-10");
  return s;
}

/** Bandage autour du front, par-dessus les cheveux, avec son nœud qui claque au vent. À mettre dans le calque « blessure ». */
export function bandeau({ m = M.bandage, y = 0 } = {}) {
  const q = (s) => pts(s).map((p) => ({ ...p, y: p.y + y }));
  return (
    forme(q("184,166! 158,158 130,166 112,184! 134,182 146,192! 168,178 186,184!"), m.base, { w: 4, ombre: m.ombre, decal: 7 }) +
    forme(q("186,176! 170,196 160,222 142,238! 168,238 176,246! 188,220 196,190!"), m.base, { w: 4, ombre: m.ombre, decal: 7 }) +
    forme(q("180,164! 206,164 260,152 304,136 336,124! 341,138 338,154! 306,168 262,182 210,194 184,194!"), m.base, {
      w: 4.5,
      ombre: m.ombre,
      decal: 8,
      dedans: traits(2.2, q("190,184 230,178 262,164 290,146"), q("240,158 270,162 300,166"), q("206,166 214,178 212,194")),
    }) +
    forme(q("190,162 178,168 176,184 188,196 200,186 200,170"), m.base, { w: 3.5, ombre: m.ombre, decal: 5 })
  );
}

/** Petit pansement en croix. */
export const pansement = (x, y, { r = -20, e = 1, m = M.bandage } = {}) =>
  place(forme("-15,-5! 15,-5! 16,5! -15,5!", m.base, { w: 2.4, ombre: m.ombre, decal: 3 }) + place(forme("-13,-5! 13,-5! 13,5! -13,5!", m.base, { w: 2.4, ombre: m.ombre, decal: 3 }), { r: 84 }), { x, y, r, e });

/** Couleurs éteintes d'un blessé : enveloppe le contenu de chaque calque. */
export function eteindre(svg, force = 0.3) {
  const id = uid("e");
  const v = (1 - force).toFixed(2);
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${v}"/><feColorMatrix values=".94 0 0 0 0 0 .95 0 0 0 0 0 1 0 .02 0 0 0 1 0"/></filter><g filter="url(#${id})">${svg}</g>`;
}

/** Sangle de cuir entre deux points, avec sa couture et deux rivets. */
export function sangle(source, l = 20, { m = M.cuir, w = 4, rivets = true } = {}) {
  const p = pts(source);
  const r = ruban(p, [l, l]);
  return forme(r, m.base, { w, ombre: m.ombre, decal: l * 0.3 }) + trait(p, [1.6, 1.6], m.clair) + (rivets ? rivet(p[0].x, p[0].y, l * 0.24) + rivet(p[p.length - 1].x, p[p.length - 1].y, l * 0.24) : "");
}
/** Plis d'encre : des taches effilées, pas des lignes. */
export const plis = (w, ...lignes) => lignes.map((d) => trait(d, [w * 0.1, w * 0.5, w, w * 0.4, 0.1])).join("");
export const coutures = (m, ...lignes) => traitsC(m.clair, 1.8, ...lignes);

/** Accroc : trois coups de griffe dans un tissu, bord effiloché clair. */
export const accroc = (x, y, { r = 0, e = 1, dessous = "#241a48", fil = "#f4ead8" } = {}) =>
  place([[-15, 2, 0.8], [0, 0, 1], [15, 4, 0.72]].map(([dx, dy, k]) => trait([[dx - 4, dy - 24 * k], [dx - 1, dy - 6], [dx + 5, dy + 24 * k]], [0.5, 5, 8 * k, 4, 0.3], fil) + trait([[dx - 3, dy - 22 * k], [dx, dy - 5], [dx + 5, dy + 21 * k]], [0.4, 3.4, 6 * k, 3, 0.2], dessous)).join(""), { x, y, r, e });

const ORDRE = ["fond", "aura", "cape", "corps", "tenue", "tete", "cheveux", "accessoire", "arme", "blessure", "eclat"];
/**
 * Assemble un portrait et ses états. contenu = { fond, cape, corps, … } (chaînes SVG, dans l'ordre voulu).
 * - tete, cheveux et blessure penchent ensemble de `incline` degrés ; l'élite relève la tête, le blessé la baisse ;
 * - blessé : les couleurs s'éteignent toutes seules (sauf blessure et eclat) ;
 * - élite : ajoute l'aura si le héros n'en fournit pas une.
 */
export function portrait({ wounded = false, elite = false } = {}, contenu, { incline = 0, auraElite = ["#ffb92e", "#fff0a8"] } = {}) {
  const c = { ...contenu };
  if (elite && !c.aura) c.aura = aura(256, 336, 226, 268, auraElite);
  const angle = incline + (elite ? -2.5 : 0) + (wounded ? 3.5 : 0);
  return ORDRE.filter((id) => c[id]).map((id) => {
    let svg = c[id];
    if (angle && ["tete", "cheveux", "blessure"].includes(id)) svg = place(svg, { r: angle, cx: 250, cy: 312, y: wounded ? 4 : 0 });
    if (wounded && !["blessure", "eclat"].includes(id)) svg = eteindre(svg, id === "fond" ? 0.55 : 0.28);
    return calque(id, svg);
  });
}
