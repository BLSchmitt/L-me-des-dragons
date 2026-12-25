// ENCRE VIVE — fonds : lignes de force, cadran, trames.
import { teinte } from "./couleurs.mjs";
import { ENCRE, alea, n1, radial, trait, trameDegradee } from "./trait.mjs";

// ---------------------------------------------------------------------------------------------------
// Fonds
// ---------------------------------------------------------------------------------------------------

/** Lignes de force : des éclats qui filent vers le bord depuis (cx;cy). Une seule surface. */
export function lignesDeForce(cx, cy, { n = 46, r0 = 190, r1 = 420, couleur = "#fff", opacite = 0.5, large = 0.03, graine = 1, saut = 0.25 } = {}) {
  const h = alea(graine);
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const a = ((i + h() * 0.8) / n) * Math.PI * 2;
    const dep = r0 * (1 + h() * 0.45);
    const l = large * (0.35 + h() * 1.1);
    if (h() < saut) continue;
    const q = (r, t) => [Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r)];
    const [p0, p1, p2] = [q(dep, a), q(r1, a - l), q(r1, a + l)];
    d += `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}z`;
  }
  return `<path d="${d}" fill="${couleur}" opacity="${opacite}"/>`;
}

/** Cadran de montre à gousset, vu comme un halo derrière la tête. */
export function cadran(cx, cy, r, { couleur = "#fff", opacite = 0.4 } = {}) {
  const tics = (k, h, w, nb) => `<circle r="${n1(r * k)}" stroke-width="${n1(r * h)}" pathLength="${nb}" stroke-dasharray="${w} ${1 - w}" stroke-dashoffset="${w / 2}"/>`;
  return `<g transform="translate(${cx} ${cy})" fill="none" stroke="${couleur}" opacity="${opacite}"><circle r="${r}" stroke-width="7"/><circle r="${n1(r * 0.79)}" stroke-width="2"/>${tics(0.92, 0.05, 0.12, 60)}${tics(0.895, 0.1, 0.07, 12)}</g>`;
}

/**
 * Cercle d'encre tracé d'un seul coup de pinceau, poils secs à la fin : la signature du paquet. Il entoure le héros.
 */
export function cercleEncre(cx, cy, r, { couleur = ENCRE, opacite = 0.5, l = 26, depart = 150, tour = 330, graine = 2 } = {}) {
  const h = alea(graine);
  const arc = (r0, a0, a1, w) => trait(Array.from({ length: 12 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / 11) * Math.PI) / 180;
    return [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.985];
  }), w, couleur, { pas: 24 });
  let s = arc(r, depart, depart + tour * 0.72, [l * 0.5, l, l * 0.94, l * 0.8, l * 0.55, l * 0.3, 0]);
  for (let i = 0; i < 3; i += 1) s += arc(r - l * 0.42 + i * l * 0.27, depart + tour * (0.5 + h() * 0.1), depart + tour * (0.84 + h() * 0.16), [0, l * 0.16, l * 0.12, 0]);
  return `<g opacity="${opacite}">${s}</g>`;
}

/**
 * Fond d'un portrait : couleur vive, clarté derrière la tête, lignes de force, trame, cadran.
 * teintes = [clair, vif, profond] (voir FONDS). elite : halo doré et couronne de rouage.
 */
export function fondVif([clair, vif, profond], { cx = 262, cy = 214, graine = 3, halo = "#fff", montre = 0.45, elite = false } = {}) {
  const g = radial(cx, cy, 330, elite ? [[0, "#fffef4"], [0.42, "#fff1b0"], [0.62, "#ffce4a"], [0.76, profond], [1, teinte(profond, "#3a1470", 0.62)]] : [[0, clair], [0.42, clair], [0.72, vif], [1, profond]]);
  let s = `<defs>${g.def}</defs><rect width="512" height="512" fill="${g.url}"/>`;
  s += lignesDeForce(cx, cy, { graine, couleur: elite ? "#ffce4a" : profond, opacite: elite ? 0.35 : 0.5, r0: 235, n: 34, large: 0.035 });
  s += lignesDeForce(cx, cy, { graine: graine + 9, couleur: elite ? "#fff6c8" : halo, opacite: elite ? 0.85 : 0.65, r0: 205, n: elite ? 34 : 36, large: elite ? 0.04 : 0.022 });
  if (elite) s += `<circle cx="${cx}" cy="${cy}" r="212" fill="none" stroke="#fff3bd" stroke-width="26" pathLength="28" stroke-dasharray=".52 .48" opacity=".9"/>`;
  if (montre) s += cadran(cx, cy, 196, { couleur: elite ? "#e79a2c" : halo, opacite: elite ? 0.6 : montre });
  if (elite) return s;
  s += cercleEncre(cx - 6, cy + 42, 224, { couleur: profond, opacite: 0.7, graine });
  s += `<g opacity=".55">${trameDegradee([330, 250, 512, 460], profond, (x, y) => (x + y - 700) / 170, { pas: 16, max: 6 })}${trameDegradee([0, 30, 150, 200], profond, (x, y) => (170 - x - y * 0.6) / 170, { pas: 16, max: 5.6 })}</g>`;
  return s;
}
