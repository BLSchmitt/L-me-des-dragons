// Têtes d'automates : masque de porcelaine cerclé de laiton, paupières à clapet, mâchoire de marionnette,
// trappe ouverte sur le mouvement, chevelure en lames d'émail cloisonné ou en copeaux de cuivre.
import { aplat, bille, boite, cercle, clair, clip, courbe, ellipse, f1, filet, flou, fuseau, g, halo, lustre, mix, piece, polaire, portee, rad, rouage, serie, sombre, trait, vis } from "./style.mjs";
import { peau, TEINTS } from "./visage.mjs";

/** Formes de tête : demi-largeurs au front, à la tempe, à la joue, à la mâchoire, au menton ; bas du menton. */
export const FORMES = {
  ronde: [66, 82, 84, 62, 32, 90], carree: [70, 77, 78, 73, 50, 95], pointe: [70, 78, 71, 54, 27, 99], large: [72, 86, 94, 84, 50, 91],
  coeur: [76, 84, 80, 58, 29, 91], longue: [62, 70, 68, 54, 30, 108], oeuf: [68, 80, 78, 58, 28, 98], poire: [60, 76, 88, 80, 46, 94], bloc: [72, 80, 82, 78, 60, 100],
};
const contour = ([f, t, j, m, n, bas], tour) => {
  const a = Math.abs(tour), q = tour < 0 ? -1 : 1, pres = 1 + 0.04 * a, loin = 1 - 0.15 * a, dx = tour * 20;
  const c = [[f * 0.62, -90], [f, -60], [t, -14], [j, 28], [m, 62], [n, 84 + (bas - 92) * 0.7]];
  const bord = (s) => c.map(([w, y], i) => [s * w * (s === q ? loin : pres) + dx * [0.1, 0.1, 0.15, 0.3, 0.5, 0.75][i], y]);
  return courbe([[0, -98], ...bord(1), [dx * 0.85, bas], ...bord(-1).reverse()], true);
};

/** Œil de verre à paupières mobiles. haut/bas : fermeture des clapets (0 ouvert, 1 clos). */
const verre = (x, y, { s = 1, sx = 1, sens = 1, iris, haut = 0.24, bas = 0.1, biais = 0, regard = [0, 0], cils = 0, t, fard, lueur = 0 }) => {
  const e = ellipse(0, 0, 25, 22), c = clip(`<path d="${e}"/>`), rx = regard[0] * 9 * sens, ry = regard[1] * 7 + 1, yh = -23 + haut * 44, yb = 22 - bas * 34, R = 15.5;
  const lid = `M-30 ${f1(yh + 5 - biais)}Q0 ${f1(yh - 9)} 30 ${f1(yh + 4 + biais)}`, lidb = `M-30 ${f1(yb + 2)}Q0 ${f1(yb + 6 - bas * 24)} 30 ${f1(yb)}`;
  return g(aplat(ellipse(0, 1, 29, 26), t.o, 0.42) + `<path d="${e}" fill="${rad([[0, "#ffffff"], [0.7, "#fdf8f4"], [1, "#d9cbe2"]])}"/><g clip-path="${c}">` +
    `<circle cx="${f1(rx)}" cy="${f1(ry)}" r="${R}" fill="${rad([[0, clair(iris, 0.5)], [0.45, iris], [0.82, sombre(iris, 0.3)], [1, sombre(iris, 0.7)]], 0.5, 0.62, 0.6)}"/>` +
    serie(12, (i) => { const [p, q] = [polaire(rx, ry, 8.4, i * 30), polaire(rx, ry, 13, i * 30)]; return trait(`M${p.map(f1).join(" ")}L${q.map(f1).join(" ")}`, "#ffe9a6", 1.5, 0.6); }) +
    (lueur ? halo(rx, ry, 13, "#ffffff", 1) : `<circle cx="${f1(rx)}" cy="${f1(ry)}" r="7.6" fill="#1b0d26"/>`) +
    `<circle cx="${f1(rx - 5.5 * sens)}" cy="${f1(ry - 6)}" r="5.2" fill="#fff"/><circle cx="${f1(rx + 6 * sens)}" cy="${f1(ry + 6)}" r="2.4" fill="#fff" opacity=".9"/>` +
    aplat(lid + "V-14L30 -4L-30 -2Z", t.c, 0.22) + `<path d="${lid}V-34H-30Z" fill="${fard}" filter="${lustre(3, { ombre: t.o, o: 0.6, sp: 0.5 })}"/>` + (bas > 0.02 ? `<path d="${lidb}V34H-30Z" fill="${t.b}"/>` + trait(lidb, t.o, 2, 0.9) : "") + "</g>" +
    `<g clip-path="${clip(`<path d="${ellipse(0, 0, 27.5, 24.5)}"/>`)}">` + trait(lid, t.c, 5) + "</g>" + trait(e, t.c, 1.6, 0.5) +
    (cils ? serie(cils, (i) => { const u = 25 - i * 7.5, v = yh + 3 + biais * (u / 30) - (900 - u * u) / 110 + 3; return trait(`M${f1(u - 1)} ${f1(v)}q5 -2 ${f1(8 - i)} ${f1(-7 - i * 1.4)}`, t.c, 3); }) : ""), { x, y, s: s * sens * sx, sy: s });
};
const sourcil = (x, y, c, e, a, q, sx = 1) => g(piece(`M-22 1C-12 ${f1(-7 - e * 0.5)} 8 ${f1(-7 - e * 0.6)} 26 5C12 ${f1(-1 + e * 0.3)} -6 ${f1(-2 + e * 0.6)} -20 ${f1(1 + e)}Q-25 ${f1(3 + e * 0.4)} -22 1Z`, c, 1.6), { x, y, r: a * q, s: q * sx, sy: 1 });

/** Bouches peintes sur le clapet de la mâchoire. */
const bouche = ({ type = "sourire", w = 20, c = 1, biais = 0, levre = 0 }, t) => {
  const g0 = -c * 7 + biais * 6, d0 = -c * 7 - biais * 8, m = c * 8;
  const ligne = `M${-w} ${f1(g0)}Q${f1(-biais * 5)} ${f1(m + 2)} ${w} ${f1(d0)}`;
  if (type === "rire" || type === "o") {
    const h = type === "o" ? 13 : 17 + c * 4, d = type === "o" ? ellipse(0, 3, w * 0.55, h * 0.75) : `M${-w} ${f1(g0)}Q0 ${f1(m * 0.7)} ${w} ${f1(d0)}Q${f1(w * 0.7)} ${h + 4} 0 ${h + 4}Q${f1(-w * 0.7)} ${h + 4} ${-w} ${f1(g0)}Z`, k = clip(`<path d="${d}"/>`);
    return `<path d="${d}" fill="#7a2338"/><g clip-path="${k}"><ellipse cx="0" cy="${h + 5}" rx="${w * 0.62}" ry="9" fill="#f0808a"/>` + (type === "o" ? "" : aplat(`M${-w} -14H${w}V${f1(m * 0.35 + 2)}Q0 ${f1(m * 0.7 + 7)} ${-w} ${f1(m * 0.35 + 2)}Z`, "#fffaf2")) + "</g>" + trait(d, t.c, 2.4, 0.85) + trait(`M${-w - 4} ${f1(g0 - 3)}q1 4 6 5M${w + 4} ${f1(d0 - 3)}q-1 4 -6 5`, t.c, 2.4, 0.7);
  }
  return aplat(`M${f1(-w * 0.62)} ${f1((g0 + m) * 0.5)}Q0 ${f1(m + 13 + levre * 3)} ${f1(w * 0.62)} ${f1((d0 + m) * 0.5)}Q0 ${f1(m * 0.8)} ${f1(-w * 0.62)} ${f1((g0 + m) * 0.5)}Z`, t.l, 0.55 + 0.4 * levre) + (levre ? aplat(`M${-w} ${f1(g0)}Q${f1(-w * 0.4)} ${f1(-7 * levre)} -4 ${f1(-6 * levre)}Q0 ${f1(-3 * levre)} 4 ${f1(-6 * levre)}Q${f1(w * 0.4)} ${f1(-7 * levre)} ${w} ${f1(d0)}Q0 ${f1(m + 2)} ${-w} ${f1(g0)}Z`, sombre(t.l, 0.12)) : "") +
    trait(ligne, t.c, 3.4) + trait(`M${-w - 3} ${f1(g0 - 3)}q0 4 5 5M${w + 3} ${f1(d0 - 3)}q0 4 -5 5`, t.c, 2.2, 0.6) + `<ellipse cx="-4" cy="${f1(m + 5.5)}" rx="6" ry="1.8" fill="#fff" opacity=".7"/>`;
};

/**
 * Visage centré en 0;0. forme : clé de FORMES ; tour : −1 (vers la gauche) … 1 (vers la droite).
 * oeil : { haut, bas, biais, regard, s, cils, fard } ; clin : [fermeture gauche, droite] en plus ; sourcils : { c, e, a:[g,d], y:[g,d] }.
 * trappe : { cote, x, y, a, b, r, lueur } ouverture sur le mouvement ; barbe : { c, l, style }.
 */
export const figure = ({ t = TEINTS.clair, forme = "oeuf", tour = 0, iris = "#4f9a63", oeil = {}, clin = [0, 0], sourcils = {}, levres = {}, nez = 1, nezc = null, joue = 1, rousseur = 0, rides = 0, trappe: T0 = {}, barbe = null, ouies = true, dessous = "", dessus = "", blesse = false, elite = false, lueur = 0, m = "laiton" }) => {
  const F = FORMES[forme], bas = F[5], d = contour(F, tour), a = Math.abs(tour), q = tour < 0 ? -1 : 1, dx = tour * 21, c = clip(`<path d="${d}"/>`);
  const os = oeil.s ?? 1, ec = 35.5, yo = 6, by = 57 + (bas - 94) * 0.35, bx = dx * 1.05;
  const S = { c: "#5d3524", e: 7, a: [0, 0], y: [0, 0], ...sourcils };
  if (blesse) S.a = [Math.max(6, S.a[0] + 6), Math.max(8, S.a[1] + 8)];
  const L = blesse ? { ...levres, type: "sourire", c: -0.35, biais: 0.1, w: (levres.w ?? 20) * 0.8 } : levres;
  const yeux = [-1, 1].map((s, i) => { const sx = s === q ? 1 - 0.2 * a : 1, k = s === q ? 1 - 0.12 * a : 1; return verre(dx + s * ec * k, yo, { iris, t, fard: oeil.fard ?? mix(t.b, t.o, 0.35), lueur, ...oeil, s: os, sx, sens: s, regard: [(oeil.regard ?? [0, 0])[0], (oeil.regard ?? [0, 0])[1]], haut: Math.min(1, (oeil.haut ?? 0.24) + clin[i] + (blesse && s > 0 ? 0.36 : 0)), bas: (oeil.bas ?? 0.1) + clin[i] * 0.4 }); }).join("");
  const brows = [-1, 1].map((s, i) => sourcil(dx + s * (ec + 1) * (s === q ? 1 - 0.12 * a : 1), yo - 31 * os + S.y[i], S.c, S.e, S.a[i], s, s === q ? 1 - 0.16 * a : 1)).join("");
  // mâchoire de marionnette : deux fentes du coin des lèvres au menton
  const w = (levres.w ?? 20) + 9, xm = (s) => bx + s * w * (s === q ? 1 - 0.12 * a : 1);
  const fentes = [-1, 1].map((s) => { const p = `M${f1(xm(s))} ${f1(by - 9)}C${f1(xm(s) + s * 2)} ${f1(by + 12)} ${f1(xm(s) - s * 1)} ${f1(by + 26)} ${f1(xm(s) - s * 5)} ${bas + 6}`; return trait(p, barbe ? sombre(barbe.c, 0.75) : mix(t.c, t.o, 0.25), 3.6, 0.9) + trait(p, "#ffffff", 1.5, 0.55, `transform="translate(${2.4} 0)"`); }).join("");
  const T = { cote: -q, x: 0, y: -34, a: 26, b: 30, r: 0, lueur: "#ffb040", r: 0, ...T0 };
  const tx = T.x || T.cote * (F[1] - 24) + dx * 0.2;
  const nx = dx * 1.45, N = nezc ?? t.b;
  return peau(d, t, 10) + `<g clip-path="${c}"><g filter="${flou(8)}">` + [-1, 1].map((s) => `<ellipse cx="${f1(dx * 0.9 + s * 47)}" cy="38" rx="20" ry="14" fill="${t.j}" opacity="${0.6 * joue}"/>`).join("") + `<ellipse cx="${f1(dx)}" cy="-66" rx="80" ry="24" fill="${t.o}" opacity=".5"/></g>` +
    aplat(`M${-F[1] + 9} -10C${-F[2] + 6} 20 ${-F[2] + 12} 42 ${-F[3] + 8} 60C${-F[2] + 16} 40 ${-F[2] + 15} 16 ${-F[1] + 16} -8Z`, "#ffffff", 0.65) +
    (rousseur ? serie(14, (i) => `<circle cx="${f1(dx + (i % 2 ? 1 : -1) * (22 + ((i * 7) % 30)))}" cy="${f1(33 + ((i * 11) % 15))}" r="2" fill="#c8704a" opacity=".65"/>`) : "") + dessous + "</g>" + filet(d, 4.6, m) +
    (barbe ? menton(barbe, F, tour, bx, by, w) : "") + `<g clip-path="${c}">${barbe ? "" : fentes}</g>` + (barbe && barbe.fentes !== false ? fentes : "") +
    (T.a ? trappe(tx, T.y, T.a, T.b, { r: T.r, lueur: T.lueur, m }) : "") +
    (rides ? trait(`M${f1(dx - 66)} 22q8 7 18 6M${f1(dx + 66)} 22q-8 7 -18 6`, t.o, 2.4, 0.9) + (barbe ? "" : trait(`M${f1(dx - 27)} 38Q${f1(dx - 36)} 46 ${f1(dx - 34)} 56M${f1(dx + 27)} 38Q${f1(dx + 36)} 46 ${f1(dx + 34)} 56`, t.o, 2.4, 0.9)) : "") +
    // nez : arête éclairée, bout bombé
    trait(`M${f1(dx * 1.1 + q * 7)} 4Q${f1(nx + q * 7)} 16 ${f1(nx + q * 9 * nez)} 27`, t.o, 2.6, 0.6) + `<path d="${ellipse(nx, 30, 10.5 * nez, 8.6 * nez)}" fill="${rad([[0, clair(N, 0.6)], [0.55, N], [1, mix(N, t.o, 0.75)]], 0.4, 0.34, 0.62)}"/>` + trait(`M${f1(nx - 10 * nez)} ${f1(31 + nez)}Q${f1(nx)} ${f1(30 + 11.5 * nez)} ${f1(nx + 10 * nez)} ${f1(31 + nez)}`, mix(t.o, t.c, 0.4), 2.2, 0.8) + `<ellipse cx="${f1(nx - 3 * nez)}" cy="${f1(29 - 3 * nez)}" rx="${f1(3.6 * nez)}" ry="${f1(2.6 * nez)}" fill="#fff" opacity=".9"/>` +
    g(bouche({ ...L }, t), { x: bx, y: by }) + yeux + brows + dessus +
    (ouies ? [-1, 1] : []).filter((s) => a < 0.25 || s !== q).map((s) => { const x = s * (F[2] - 1) + dx * 0.25; return bille(x, 30, 13, m) + trait(`M${f1(x - 7)} 30h14`, "#5b2c1c", 3); }).join("") +
    (blesse ? trait(`M${f1(dx - 74)} 34l14 6l3 14l13 5l1 11M${f1(dx - 57)} 54l-9 10`, "#ffffff", 5, 0.7, 'transform="translate(1.4 1.6)"') + trait(`M${f1(dx - 74)} 34l14 6l3 14l13 5l1 11M${f1(dx - 57)} 54l-9 10`, t.c, 2.8) + g(piece(boite(-17, -10, 34, 20, 6), m, 2.4) + vis(-10, 0, 3.6) + vis(10, 0, 3.6, 70), { x: dx + 48, y: 46, r: -18 }) : "");
};

/** Trappe ouverte dans la porcelaine : grosses roues dorées en pleine lumière. À poser aussi par-dessus les cheveux. */
export const trappe = (x, y, a = 32, b = 36, { r = 0, lueur = "#ffb040", m = "laiton" } = {}) => {
  const d = courbe([[-a, 3], [-a * 0.6, -b * 0.86], [a * 0.35, -b], [a, -b * 0.2], [a * 0.72, b * 0.8], [-a * 0.35, b]], true);
  return g(halo(0, 0, a * 1.7, lueur, 0.7) + `<path d="${d}" fill="${rad([[0, "#fff6c8"], [0.45, lueur], [1, sombre(lueur, 0.62)]])}"/><g clip-path="${clip(`<path d="${d}"/>`)}">` + rouage(a * 0.6, b * 0.62, a * 0.72, { dents: 9, bras: 4, m: "orrose" }) + rouage(-a * 0.2, -b * 0.16, a * 0.86, { dents: 10, bras: 5, a: 6 }) + "</g>" + filet(d, 6.5, m) + vis(-a - 1, 3, 4.4, 20) + vis(a * 0.76, b * 0.86, 4.4, 70) + vis(a * 0.4, -b - 1, 4.4, 40), { x, y, r });
};

/** Barbe en lames : flancs et bloc du menton, articulés avec la mâchoire. */
const menton = ({ c, l = 14, style = "lames" }, F, tour, bx, by, w) => {
  const dx = tour * 20, q = tour < 0 ? -1 : 1, a = Math.abs(tour), W = (s, v) => s * v * (s === q ? 1 - 0.15 * a : 1.04), bas = F[5];
  const cotes = [-1, 1].map((s) => { const x0 = W(s, F[2]) + dx * 0.3, xb = bx + s * w * (s === q ? 0.88 : 1); return piece(courbe([[x0 + s * 3, 18], [x0 - s * 1, 48], [W(s, F[3]) + dx * 0.5 + s * 5, 72], [W(s, F[4]) + dx * 0.7 + s * 9, 92 + l * 0.6], [xb - s * 2, bas + l], [xb, by + 2], [xb + s * 3, by - 12], [xb + s * 15, 45], [x0 - s * 10, 40]], true, 1 / 7), c, 5) + [0.25, 0.5, 0.75].map((k) => trait(`M${f1(x0 - s * 4 + (xb - x0) * k * 0.6)} ${f1(48 + k * 6)}Q${f1(x0 + (xb - x0) * (k + 0.05))} ${f1(72 + k * 10)} ${f1(x0 + (xb - x0) * (k + 0.12))} ${f1(84 + k * (l + 6))}`, k === 0.5 ? clair(c, 0.45) : sombre(c, 0.45), 2.4, 0.7)).join(""); }).join("");
  const bloc = piece(courbe([[bx - w + 3, by + 13], [bx, by + 17], [bx + w - 3, by + 13], [bx + w - 5, bas + l * 0.8], [bx, bas + l + 8], [bx - w + 5, bas + l * 0.8]], true, 1 / 8), c, 5) + [-0.5, 0, 0.5].map((k) => trait(`M${f1(bx + k * w)} ${by + 20}V${f1(bas + l - Math.abs(k) * 8)}`, k ? sombre(c, 0.45) : clair(c, 0.45), 2.4, 0.7)).join("");
  const mous = [-1, 1].map((s) => piece(fuseau([[bx + s * 1, by - 14], [bx + s * w * 0.6, by - 13], [bx + s * (w + 5), by - 1]], [5, 7.5, 2]), c, 3)).join("");
  return cotes + bloc + (style === "sans-moustache" ? "" : mous);
};

// ------------------------------------------------------------------ chevelures
/** Lame de cheveux : émail cloisonné entre deux filets de laiton. */
export const lame = (pts, w, c, m = "laiton") => piece(fuseau(pts, w.map((v) => v + 2.4), 14), m, 2) + piece(fuseau(pts, w.map((v) => Math.max(0.3, v - 1)), 14), c, 3.4, { sp: 1 }) + (Math.max(...w) > 9 ? trait(courbe(pts.map(([x, y], i) => [x - (i && i < pts.length - 1 ? w[Math.min(i, w.length - 1)] * 0.35 : 0), y - (i && i < pts.length - 1 ? w[Math.min(i, w.length - 1)] * 0.3 : 0)])), clair(c, 0.7), 2.2, 0.55) : "");
export const lames = (l, c, m) => l.map(([p, w, cc]) => lame(p, w, cc ?? c, m)).join("");
/** Copeau de cuivre : ruban enroulé en spirale. s : taille ; sens. */
export const copeau = (x, y, s, r, c, sens = 1) => g(piece(fuseau([[0, 0], [26, -16], [44, 4], [32, 26], [10, 20], [12, 4], [24, 4]], [4, 11, 11, 10, 8, 6, 2.5], 30), c, 3, { sp: 1.1 }) + trait(courbe([[4, -4], [26, -20], [48, 2], [34, 30]]), clair(c, 0.75), 2, 0.7), { x, y, r, s: s * sens, sy: s });
/** Calotte derrière le visage. */
export const calotte = (F, c, { h = 116, l = 8, bas = 26 } = {}) => { const [f, t, j] = FORMES[F]; return piece(courbe([[-j - l + 4, bas], [-t - l, -20], [-f - l - 2, -72], [-f * 0.5, -h + 4], [f * 0.5, -h + 4], [f + l + 2, -72], [t + l, -20], [j + l - 4, bas], [t - 20, -30], [-t + 20, -30]], true), c, 8); };
/** Tresse d'anneaux articulés. */
export const chaineTresse = (pts, w, c, m = "laiton") => pts.map(([x, y], i) => { const p = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)], a = (Math.atan2(n[1] - p[1], n[0] - p[0]) * 180) / Math.PI - 90, k = w * (1 - (0.3 * i) / pts.length); return g(bille(0, -k * 0.95, k * 0.42, m) + piece(`M0 ${f1(-k * 0.8)}C${f1(k * 1.4)} ${f1(-k * 0.8)} ${f1(k * 1.1)} ${f1(k * 0.7)} 0 ${f1(k)}C${f1(-k * 1.1)} ${f1(k * 0.7)} ${f1(-k * 1.4)} ${f1(-k * 0.8)} 0 ${f1(-k * 0.8)}Z`, m, 2) + piece(`M0 ${f1(-k * 0.58)}C${f1(k * 1.05)} ${f1(-k * 0.6)} ${f1(k * 0.8)} ${f1(k * 0.5)} 0 ${f1(k * 0.72)}C${f1(-k * 0.8)} ${f1(k * 0.5)} ${f1(-k * 1.05)} ${f1(-k * 0.6)} 0 ${f1(-k * 0.58)}Z`, i % 2 ? c : clair(c, 0.12), 2.6), { x, y, r: f1(a) }); }).join("");
export const poseTete = (contenu, { x = 256, y = 190, s = 1.1, r = 0 } = {}) => g(contenu, { x, y, s, r, attr: `filter="${portee(4, 9, 7, "#2a1040", 0.42)}"` });
export { bille, cercle, rouage };
