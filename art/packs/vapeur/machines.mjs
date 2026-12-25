// Bras d'automate, mains, et tout ce qui pousse dans la Cité-vapeur : cheminées, verrières, ponts, grues.
import { G, aplat, boite, boulon, boulons, cercle, coup, cylindre, dans, fuseau, gouache, lavis, ligne, lueur, masse, mele, panache, piston, pose, rais, rouage, tuyau, vapeur, vers, angles, manometre } from "./style.mjs";

// ------------------------------------------------------------------------------------------- mains
/**
 * Un poing serré sur un manche. Repère : la hampe passe par (0,0), verticale ; les doigts viennent de la gauche et
 * s'enroulent devant. meca : main de métal (phalanges articulées).
 */
export const poing = (g, { meca = 0, s = 1 } = {}) => pose(() => {
  let v = masse([[-38, -26], [-20, -36], [6, -34], [14, 0], [6, 34], [-20, 38], [-40, 26]], g, { w: 7, val: -0.12 });
  // Quatre doigts : première phalange (de l'arête des jointures) puis seconde, repliée derrière la hampe.
  [[-24, 0, 9.5], [-7, 4, 10], [11, 3, 9.6], [27, -2, 8]].forEach(([y, dx, h], i) => {
    v += masse([[2, y - h * 0.9], [18 + dx, y - h * 0.85], [24 + dx, y], [18 + dx, y + h * 0.85], [2, y + h * 0.9]], g, { w: 4, val: -0.14, contraste: 1.1 }) +
      masse([[-26, y - h * 0.86], [-8, y - h], [7 + dx, y - h * 0.9], [11 + dx, y], [7 + dx, y + h * 0.9], [-8, y + h], [-26, y + h * 0.86]], g, { w: 5, contraste: meca ? 1.35 : 1, val: 0.05 }) +
      coup([[-26, y + h * 0.98], [-8, y + h * 1.08], [10 + dx, y + h * 0.95]], 2.6, g[0], i < 3 ? 0.75 : 0.3);
    if (meca) v += boulon(8 + dx, y, 3.4, G.laiton) + coup([[-13, y - h * 0.9], [-11, y], [-13, y + h * 0.9]], 2.2, g[0], 0.8);
  });
  v += masse([[-34, -26], [-22, -42], [-2, -47], [16, -42], [19, -34], [8, -29], [-10, -28], [-24, -16]], g, { w: 5, contraste: meca ? 1.35 : 1, val: 0.06 }) + (meca ? boulon(-14, -35, 3.4, G.laiton) + coup([[2, -46], [4, -38], [2, -29]], 2.2, g[0], 0.8) : coup([[9, -42], [15, -38], [12, -33]], 4, g[4], 0.75));
  return v;
}, { s });
/** Main ouverte vue de face, paume en avant ; doigts : ouverture. */
export const main = (g, { meca = 0, s = 1, ecart = 1, gant = null } = {}) => pose(() => {
  const m = gant ?? g;
  let v = "";
  const doigts = [[-20, -14, -30 * ecart - 4, 40, 7], [-7, -20, -10 * ecart, 50, 7.6], [7, -20, 8 * ecart, 49, 7.6], [20, -13, 26 * ecart + 3, 38, 6.6]];
  for (const [x, y, a, l, w] of doigts) {
    const t = ((a - 90) * Math.PI) / 180;
    const p = (k) => [x + Math.cos(t) * l * k, y + Math.sin(t) * l * k];
    v += masse(fuseau(p(-0.2), p(0.55), w, w * 0.95), m, { w: 4, contraste: meca ? 1.4 : 1 }) + masse(fuseau(p(0.55), p(1), w * 0.92, w * 0.78), g, { w: 4, contraste: meca ? 1.4 : 1 }) + (meca ? boulon(...p(0.5), w * 0.42, G.laiton) + boulon(...p(0.05), w * 0.42, G.laiton) : coup([p(0.44), p(0.52)], w * 1.2, m[0], 0.18));
  }
  v += masse(fuseau([-18, 18], [-42, -6], 9, 8), m, { w: 4 }) + masse(fuseau([-42, -6], [-50, -20], 8, 6.5), g, { w: 4 });
  v += masse([[-27, -14], [-8, -24], [10, -24], [27, -12], [27, 14], [18, 34], [-16, 34], [-28, 12]], m, { w: 7, contraste: meca ? 1.3 : 0.9 });
  return v + (meca ? masse(cercle(0, 5, 13), G.laiton, { plat: 1, biseau: 1.5 }) + lueur(0, 5, 14, "#ffd86a", 0.9) : coup([[-22, 12], [-10, 6], [-6, 26]], 3, g[1], 0.5) + coup([[-16, -8], [4, -4], [22, -8]], 2.4, g[1], 0.45));
}, { s });

/** Bras d'automate, de l'épaule au poignet : plaques de cuivre, rotule-rouage, piston apparent. */
export function automail([e, c, p], { w = 34, g = G.cuivre, os = G.acier, or = G.laiton, epaule = 1, rouages = 1 } = {}) {
  const v = (a, b, t, d = 0) => {
    const k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / k) * d, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / k) * d];
  };
  let s = masse(fuseau(e, c, w * 0.62, w * 0.5), os, { contraste: 1.3 }) + piston(v(e, c, 0.1, w * 0.72), v(e, c, 0.92, w * 0.6), w * 0.17);
  s += masse([v(e, c, 0.04, -w * 0.9), v(e, c, 0.45, -w * 1.02), v(e, c, 0.8, -w * 0.72), v(e, c, 0.82, w * 0.1), v(e, c, 0.4, w * 0.4), v(e, c, 0.04, w * 0.3)], g, { contraste: 1.35, biseau: 2 }) + boulons([v(e, c, 0.2, -w * 0.55), v(e, c, 0.62, -w * 0.5)], w * 0.09, or);
  // Avant-bras : une grande coque et deux bagues.
  s += masse(fuseau(c, p, w * 0.55, w * 0.42), os, { contraste: 1.3 });
  s += masse([v(c, p, 0.12, -w * 0.72), v(c, p, 0.4, -w * 0.98), v(c, p, 0.86, -w * 0.62), v(c, p, 0.88, w * 0.62), v(c, p, 0.4, w * 0.92), v(c, p, 0.12, w * 0.66)], g, { contraste: 1.35, biseau: 2.4 });
  s += coup([v(c, p, 0.2, 0), v(c, p, 0.5, -w * 0.06), v(c, p, 0.82, 0)], w * 0.12, g[0], 0.75) + boulons([v(c, p, 0.26, -w * 0.4), v(c, p, 0.26, w * 0.4), v(c, p, 0.74, -w * 0.32), v(c, p, 0.74, w * 0.32)], w * 0.085, or);
  s += tuyau([v(c, p, 0.84, -w * 0.68), v(c, p, 0.84, w * 0.68)], w * 0.13, or, { droit: 1 }) + tuyau([v(c, p, 0.98, -w * 0.55), v(c, p, 0.98, w * 0.55)], w * 0.11, or, { droit: 1 });
  s += masse(cercle(c[0], c[1], w * 0.66), or, { contraste: 1.3 }) + (rouages ? rouage(c[0], c[1], w * 0.56, { dents: 10, g: G.acier, trous: 0, moyeu: 0.4 }) : "");
  if (epaule) s += masse([v(e, c, -0.18, -w * 1.2), v(e, c, 0.12, -w * 1.42), v(e, c, 0.34, -w * 1.1), v(e, c, 0.36, 0), v(e, c, 0.32, w * 0.9), v(e, c, 0, w * 1.1), v(e, c, -0.34, w * 0.5), v(e, c, -0.4, -w * 0.5)], g, { contraste: 1.3, biseau: 2.6 }) + boulons([v(e, c, 0.2, -w * 0.9), v(e, c, 0.24, -w * 0.2), v(e, c, 0.2, w * 0.55)], w * 0.1, or);
  return s;
}

// ------------------------------------------------------------------------------------------- la cité
/** Estompe une gamme dans la brume : perspective de vapeur. */
export const loin = (g, brume, t) => vers(g, brume, t);
/** Cheminée effilée, avec ses bagues ; fume : nombre de bouffées. */
export const cheminee = (x, y, w, h, g, { fume = 0, s = 1, bague = G.laiton, dx = 10, o = 0.9 } = {}) =>
  (fume ? panache(x, y - w * 0.4, fume, w * 0.55, { dx: dx * (w / 26), dy: -w * 0.8, graine: s, o, voile: 0 }) : "") +
  masse(angles([[x - w * 0.36, y], [x + w * 0.36, y], [x + w * 0.5, y + h], [x - w * 0.5, y + h]]), g, { sens: 88, r: w * 0.5, contraste: 1.2, w: Math.max(3, w * 0.2) }) +
  cylindre(x - w * 0.47, y - w * 0.06, w * 0.94, w * 0.2, bague) + cylindre(x - w * 0.41, y + h * 0.24, w * 0.82, w * 0.12, bague);
/** Verrière : arche de verre et ses nervures. */
export function verriere(x, y, w, h, { fer = G.sarcelle, verre = ["#5fb0b4", "#a7dbc9", "#ffe9b0"], n = 5, o = 1 } = {}) {
  const arc = [[x, y + h, 1], [x, y + h * 0.45, 1], [x + w * 0.15, y + h * 0.16], [x + w * 0.5, y], [x + w * 0.85, y + h * 0.16], [x + w, y + h * 0.45, 1], [x + w, y + h, 1]];
  let s = masse(arc, [verre[0], mele(verre[0], verre[1], 0.5), verre[1], mele(verre[1], verre[2], 0.6), verre[2]], { plat: 1, contraste: 1.2, sens: 60, w: Math.max(4, w * 0.05) });
  const T = Math.max(1.6, w * 0.018);
  for (let i = 1; i < n; i += 1) {
    const u = i / n;
    const top = y + h * 0.45 - Math.sin(Math.acos(Math.abs(2 * u - 1))) * h * 0.45;
    s += ligne([[x + w * u, y + h], [x + w * u, top + h * 0.02]], fer[1], T);
  }
  for (const v of [0.45, 0.72]) s += ligne([[x, y + h * v], [x + w, y + h * v]], fer[1], T);
  s += ligne([[x + w * 0.18, y + h * 0.45], [x + w * 0.3, y + h * 0.26], [x + w * 0.5, y + h * 0.18], [x + w * 0.7, y + h * 0.26], [x + w * 0.82, y + h * 0.45]], fer[1], T);
  s += `<path d="M${x} ${y + h}V${y + h * 0.45}C${x + w * 0.04} ${y - h * 0.15} ${x + w * 0.96} ${y - h * 0.15} ${x + w} ${y + h * 0.45}V${y + h}" fill="none" stroke="${fer[2]}" stroke-width="${T * 2.2}"/>`;
  return o < 1 ? `<g opacity="${o}">${s}</g>` : s;
}
/** Pont à treillis entre deux rives. */
export function pont(x, y, w, h, g, { n = 8, arche = 1 } = {}) {
  let s = "";
  const T = Math.max(2, h * 0.09);
  const bas = (u) => (arche ? y + h - Math.sin(u * Math.PI) * h * 0.72 : y + h * 0.7);
  for (let i = 0; i < n; i += 1) {
    const [u, v] = [i / n, (i + 1) / n];
    s += ligne([[x + w * u, y], [x + w * v, bas(v)]], g[1], T * 0.7) + ligne([[x + w * v, y], [x + w * u, bas(u)]], g[1], T * 0.7) + ligne([[x + w * u, y], [x + w * u, bas(u)]], g[2], T * 0.8);
  }
  s += ligne(Array.from({ length: 9 }, (_, i) => [x + (w * i) / 8, bas(i / 8)]), g[1], T * 1.6) + ligne(Array.from({ length: 9 }, (_, i) => [x + (w * i) / 8 + 1, bas(i / 8) - T * 0.3]), g[3], T * 0.5);
  return s + cylindre(x, y - T * 1.4, w, T * 2.8, g, 1);
}
/** Grue de chantier à rouage. */
export const grue = (x, y, h, l, g, { sens = 1 } = {}) => {
  let s = "";
  const T = Math.max(2, h * 0.018);
  for (let i = 0; i < 7; i += 1) s += ligne([[x - h * 0.03, y - (h * i) / 7], [x + h * 0.03, y - (h * (i + 1)) / 7]], g[1], T * 0.8) + ligne([[x + h * 0.03, y - (h * i) / 7], [x - h * 0.03, y - (h * (i + 1)) / 7]], g[1], T * 0.8);
  s += ligne([[x - h * 0.035, y], [x - h * 0.03, y - h]], g[1], T * 1.4) + ligne([[x + h * 0.035, y], [x + h * 0.03, y - h]], g[2], T * 1.4);
  const b = [x + sens * l, y - h * 1.12];
  s += ligne([[x - sens * l * 0.35, y - h * 0.92], b], g[2], T * 2.4) + ligne([[x, y - h * 1.2], b], g[1], T * 0.8) + ligne([[x, y - h * 1.2], [x - sens * l * 0.35, y - h * 0.92]], g[1], T * 0.8) + ligne([[x, y - h], [x, y - h * 1.2]], g[1], T * 1.6);
  return s + ligne([b, [b[0], b[1] + h * 0.4]], g[1], T * 0.7) + rouage(x, y - h, h * 0.075, { dents: 9, g, trous: 0 });
};
/** Immeuble d'atelier : façade, fenêtres allumées, toit. */
export const atelier = (x, y, w, h, g, { toit = "pignon", fenetres = [3, 3], vitre = "#ffd982", o = 0.9 } = {}) => {
  const t = w * 0.28;
  const p = toit === "pignon" ? [[x, y], [x + w / 2, y - t], [x + w, y]] : toit === "scie" ? [[x, y - t * 0.8], [x + w * 0.33, y], [x + w * 0.33, y - t * 0.8], [x + w * 0.66, y], [x + w * 0.66, y - t * 0.8], [x + w, y]] : toit === "dome" ? [] : [[x, y], [x + w, y]];
  let s = toit === "dome" ? masse([[x, y + 4], [x + w * 0.06, y - w * 0.28], [x + w * 0.5, y - w * 0.52], [x + w * 0.94, y - w * 0.28], [x + w, y + 4]], G.cuivre.map((c, i) => mele(c, g[i], 0.45)), { contraste: 1.2 }) : "";
  s += masse(angles([...(p.length ? p : [[x, y], [x + w, y]]), [x + w, y + h], [x, y + h]]), g, { plat: 1, contraste: 0.9, sens: 88, w: Math.max(4, w * 0.09), ombreY: 0.15 });
  const [nx, ny] = fenetres;
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
    const [a, b] = [w / nx, h / ny];
    s += aplat(boite(x + a * (i + 0.28), y + b * (j + 0.25), a * 0.44, Math.min(b * 0.5, a * 0.8)), (i * 3 + j * 5) % 4 ? vitre : g[0], o);
  }
  return s;
};

/** Fond d'un portrait : la cité dans la lumière, teintée par l'accent du personnage. motif : la silhouette du quartier. */
export function quartier(accent, motif, { graine = 1, soleil = [388, 96], nuit = "#24506e", or = "#ffe6a0", clair = "#fffbe6" } = {}) {
  const g = [mele(accent, nuit, 0.62), mele(accent, nuit, 0.3), accent, mele(accent, or, 0.55), mele(or, clair, 0.5)];
  const [sx, sy] = soleil;
  let s = lavis({ x: -4, y: -4, w: 520, h: 520 }, (u, v) => {
    const d = Math.hypot((u * 512 - sx) / 400, (v * 512 - sy) / 430);
    return 1 - d * 0.98;
  }, g, { t: 26, l: 74, graine, sens: (u, v) => (Math.atan2(v * 512 - sy, u * 512 - sx) * 180) / Math.PI + 90, jeu: 0.06 });
  const brume = mele(accent, or, 0.42);
  s += lueur(sx, sy, 210, "#fff6cf", 0.95);
  s += motif({ A: loin(G.sarcelle, brume, 0.62), B: loin(G.sarcelle, mele(accent, nuit, 0.35), 0.45), C: loin(G.cuivre, brume, 0.35), L: loin(G.laiton, brume, 0.3), brume });
  s += rais(sx, sy, [[116, 11, 560, 0.55], [137, 8, 600, 0.5], [158, 12, 560, 0.45], [98, 7, 520, 0.4], [178, 7, 440, 0.35]]);
  return { id: "fond", svg: gouache("g-fond", s, { strie: 0.08 }) };
}



export { G, pose, vapeur, manometre, dans };
