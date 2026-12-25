// Têtes adultes de trois quarts, tournées vers la droite. Repère : (0;0) entre les yeux, sommet du crâne vers -96, menton vers +90.
import { M, T, aplat, boules, courbe, decoupe, degrade, forme, g, lunettes, masse, melange, pas, place, rivets, rond, ruban, trait, traits } from "./style.mjs";

const mix = (a, b, k) => a + (b - a) * k;
//            haut       ↗         tempe D    arcade D   pommette D  mâchoire D menton D  menton   menton G   angle G    bas oreille haut oreille tempe G   ↖
const FACE = [[0, -96], [46, -78], [64, -36], [66, -6], [62, 24], [46, 60], [18, 86], [0, 90], [-18, 86], [-46, 60], [-62, 24], [-66, -6], [-64, -36], [-46, -78]];
const QUART = [[4, -96], [46, -78], [57, -40], [52, -8], [54, 18], [44, 52], [33, 80], [21, 90], [4, 86], [-38, 60], [-58, 26], [-68, -6], [-72, -36], [-52, -80]];

/**
 * Construit une tête et rend ses morceaux : { peau, traits, contour, x(k) } à empiler dans le bon ordre.
 * tour 0 (face) → 1 (trois quarts) ; machoire 0 (fine) → 1 (carrée) ; oeil : { w, h, iris, regard, cils, tombe }.
 */
export function visage(o) {
  const { peau: P, tour = 1, large = 1, machoire = 0.5, menton = 0, oeil = {}, sourcil = {}, bouche = "sourire", nez = 1, rides = 0, joues = 0.35, levres = null, barbe = null, sousYeux = "", surPeau = "", blesse = false, lueur = null, taches = false, cils = 0, nu = false } = o;
  const pts = FACE.map((f, i) => {
    let x = mix(f[0], QUART[i][0], tour) * large, y = mix(f[1], QUART[i][1], tour);
    if (i === 5 || i === 9) { x *= 0.86 + machoire * 0.3; y += (machoire - 0.4) * 10; }
    if (i === 6 || i === 8) { const c = mix(0, 20, tour); x = c + (x - c) * (0.66 + machoire * 0.72); }
    if (i >= 6 && i <= 8) y += menton;
    return { x, y };
  });
  const contour = courbe(pts);
  const cx = mix(0, 20, tour), my = 57 + menton * 0.5;                        // axe du visage, hauteur de bouche
  const eg = mix(-29, -17, tour) * large, ed = mix(29, 40, tour) * large;      // centres des yeux
  const { w = 30, h = 18, iris = ["#3f9a5c", "#155040", "#a8f0a0"], regard = [0.35, 0], ouvert = 1, incline = 2, blanc = "#ffffff", paupiere = 0 } = oeil;
  const enc = o.encre ?? "#3a1a38";
  const sc = o.sourcils ?? enc;

  const unOeil = (x0, k, dedans, ouv) => {
    const W = w * k * 0.5, H = h * ouv, hi = -H * 0.56, lo = H * 0.44, s = dedans;                // s : +1 si le coin intérieur est à droite
    const ext = -s * W, int = s * W, y1 = -incline;                                               // coin extérieur un peu plus haut
    const haut = `${ext},${y1}! ${ext * 0.62},${hi * 0.82 + y1 * 0.5} ${int * 0.1},${hi} ${int * 0.72},${hi * 0.5} ${int},${H * 0.12}!`;
    const forme_ = `${haut} ${int * 0.5},${lo * 0.86} ${ext * 0.3},${lo} ${ext * 0.84},${lo * 0.42 + y1 * 0.4}`;
    const rx = h * 0.44 * (0.86 + 0.14 * k), ry = h * 0.56, ix = regard[0] * W * 0.34, iy = regard[1] * 4 - h * 0.03;
    const [dg, ug] = degrade([[0, iris[1]], [0.42, iris[0]], [1, iris[2]]]);
    const globe = lueur
      ? rond(ix, iy, rx * 1.05, "#1468c8", 1, ry * 1.05) + rond(ix, iy, rx * 0.8, lueur[0], 1, ry * 0.8) + rond(ix, iy, rx * 0.4, "#fff", 1, ry * 0.45)
      : dg + rond(ix, iy, rx, enc, 1, ry) + rond(ix, iy, rx * 0.88, ug, 1, ry * 0.9) + rond(ix, iy - ry * 0.08, rx * 0.44, enc, 1, ry * 0.46) + aplat(`${-W},${hi - 2}! ${W},${hi - 2}! ${W},${hi + H * 0.26} ${-W},${hi + H * 0.26}`, "#4a2a70", 0.3) + rond(ix + rx * 0.36, iy - ry * 0.4, rx * 0.34, "#fff", 1, ry * 0.3) + rond(ix - rx * 0.36, iy + ry * 0.42, rx * 0.17, "#fff", 0.85);
    const cil = pas(haut.replace(/!/g, ""), 12).map((p, i) => { const t = i / 12, e = 2.4 + 2.6 * (1 - t) * (1 + cils * 0.5); return [{ x: p.x, y: p.y + 1.2 }, { x: p.x, y: p.y - e }]; });
    const pointe = { x: ext - s * (3 + cils * 5), y: y1 - 3 - cils * 4 };
    const paup = courbe([{ ...cil[0][0], coin: true }, ...cil.slice(1).map((c) => c[0]), ...cil.slice().reverse().map((c) => c[1]), { ...pointe, coin: true }]);
    return g(
      decoupe(forme_, `<rect x="-40" y="-40" width="80" height="80" fill="${lueur ? "#c9f4ff" : blanc}"/>` + globe) +
        (lueur ? `<path d="${courbe(forme_)}" fill="none" stroke="${lueur[0]}" stroke-width="2"/>` : "") +
        aplat(paup, enc) +
        trait(`${int * 0.35},${lo * 0.92} ${ext * 0.3},${lo + 0.6} ${ext * 0.8},${lo * 0.46 + y1 * 0.4}`, enc, 1.8, 0.75) +
        trait(`${ext * 0.86},${hi * 0.95 + y1 - 4.5} ${0},${hi - 6.5 - paupiere} ${int * 0.72},${hi * 0.62 - 5}`, P.t, 1.7, 0.7) +
        (cils > 0.6 ? traits([`${ext * 0.9},${y1 - 2} ${ext * 1.22},${y1 - 9}`, `${ext * 0.6},${hi * 0.8} ${ext * 0.8},${hi * 0.9 - 8}`], enc, 1.8) : ""),
      `translate(${x0} 0)`,
    );
  };
  const { epais = 7, froncer = 0.3, lever = 0, long = 1.18 } = sourcil;
  const unSourcil = (x0, k, s, extra = 0) => {
    const W = w * k * 0.5 * long, y0 = -h * 0.56 - 12 - lever * 4 - extra;
    return aplat(ruban(`${x0 + s * W * 0.92},${y0 + 3 + froncer * 6} ${x0 + s * W * 0.1},${y0 - 2 + froncer} ${x0 - s * W * 1.02},${y0 + 3 - froncer * 2}`, epais * (0.8 + 0.2 * k), (t) => (t < 0.12 ? 0.7 : 1 - 0.75 * ((t - 0.12) / 0.88) ** 1.4), 8), sc);
  };

  const nx = mix(0, 33, tour), ny = 33;
  const nezDessin = (tour > 0.4
    ? aplat(`${nx - 9},${-6} ${nx - 13},14 ${nx - 16 * nez},${ny - 1}! ${nx - 7},${ny + 3} ${nx - 1},${ny + 4}! ${nx - 6},${ny - 6} ${nx - 6},10`, P.o, 0.8) + trait(`${nx - 6},4 ${nx - 1},16 ${nx + 5 * nez},${ny - 7} ${nx + 3},${ny + 1} ${nx - 6},${ny + 3}`, P.t, 2.3) + trait(`${nx - 15 * nez},${ny - 3} ${nx - 14 * nez},${ny + 2} ${nx - 10},${ny + 2}`, P.t, 2)
    : aplat(`${-3},8 ${-9 * nez},${ny - 2} ${-2},${ny + 5} ${7},${ny + 1}! 0,${ny - 4}`, P.o, 0.85) + trait(`${-8 * nez},${ny - 1} ${-3},${ny + 3} ${4},${ny + 3} ${8 * nez},${ny - 1}`, P.t, 2.1)) + rond(nx + (tour > 0.4 ? -1 : 2), ny - 9, 2.6, P.l, 0.9);

  const mw = 21 * (0.92 + machoire * 0.16), g0 = cx - mw + tour * 1, d0 = cx + mw * mix(1, 0.72, tour), rouge = "#8e2f48";
  const B = {
    sourire: trait(`${g0 - 1},${my - 4} ${g0 + 5},${my} ${cx},${my + 4} ${d0 - 3},${my} ${d0 + 1},${my - 4}`, enc, 2.6) + trait(`${cx - 7},${my + 11} ${cx + 7},${my + 11}`, P.o, 2.6),
    demi: trait(`${g0 + 3},${my + 2} ${cx},${my + 4} ${d0 - 2},${my - 1} ${d0 + 4},${my - 6}`, enc, 2.6) + trait(`${cx - 5},${my + 11} ${cx + 7},${my + 10}`, P.o, 2.6),
    neutre: trait(`${g0 + 3},${my + 1} ${cx},${my + 1.6} ${d0 - 1},${my}`, enc, 2.6) + trait(`${cx - 7},${my + 9} ${cx + 6},${my + 9}`, P.o, 2.6),
    lasse: trait(`${g0 + 1},${my + 4} ${cx - 5},${my + 0.5} ${cx + 5},${my + 0.5} ${d0},${my + 3}`, enc, 2.6) + trait(`${cx - 6},${my + 9} ${cx + 6},${my + 9}`, P.o, 2.6),
    dents: (() => { const d = `${g0 - 2},${my - 6}! ${cx},${my - 1} ${d0 + 2},${my - 7}! ${d0 - 3},${my + 7} ${cx},${my + 13} ${g0 + 5},${my + 7}`; return `<path d="${courbe(d)}" fill="${rouge}"/>` + decoupe(d, aplat(`${g0 - 6},${my - 12}! ${d0 + 6},${my - 12}! ${d0 + 4},${my + 1} ${cx},${my + 5} ${g0 - 2},${my + 2}`, "#fff") + rond(cx, my + 14, 11, "#f08a86", 1, 6)) + `<path d="${courbe(d)}" fill="none" stroke="${enc}" stroke-width="2.5" stroke-linejoin="round"/>`; })(),
    // Grand rire malicieux : coins très hauts, l'un plus que l'autre, fossettes, une seule bande de dents
    rire: (() => { const g1 = g0 - 5, d1 = d0 + 5, d = `${g1},${my - 9}! ${g1 + 12},${my - 3} ${cx + 1},${my - 1} ${d1 - 9},${my - 5} ${d1},${my - 14}! ${d1 - 1},${my + 1} ${d1 - 9},${my + 14} ${cx},${my + 19} ${g1 + 11},${my + 13} ${g1 + 3},${my + 2}`; return `<path d="${courbe(d)}" fill="${rouge}"/>` + decoupe(d, aplat(`${g1 - 6},${my - 18}! ${d1 + 6},${my - 20}! ${d1 + 2},${my - 4} ${d1 - 10},${my + 3} ${cx},${my + 6} ${g1 + 11},${my + 4} ${g1 - 2},${my - 3}`, "#fff") + rond(cx + 1, my + 21, 13, "#f58f90", 1, 9)) + `<path d="${courbe(d)}" fill="none" stroke="${enc}" stroke-width="2.6" stroke-linejoin="round"/>` + traits([`${g1 - 5},${my - 7} ${g1 - 2},${my - 12} ${g1 + 3},${my - 12}`, `${d1 - 4},${my - 17} ${d1 + 1},${my - 17} ${d1 + 4},${my - 12}`], enc, 2.4); })(),
    surprise: rond(cx, my + 3, 8, enc, 1, 9) + rond(cx, my + 4, 5.6, rouge, 1, 6.4) + rond(cx, my + 8, 4.4, "#f08a86", 1, 3),
    grimace: (() => { const d = `${g0 + 1},${my - 3} ${cx},${my - 1} ${d0 - 1},${my - 4} ${d0},${my + 5} ${cx},${my + 8} ${g0 + 2},${my + 6}`; return `<path d="${courbe(d)}" fill="#fff" stroke="${enc}" stroke-width="2.4"/>` + trait(`${g0 + 3},${my + 2} ${d0 - 2},${my + 1}`, enc, 1.5) + traits([cx - 9, cx, cx + 9].map((x) => `${x},${my - 1} ${x},${my + 6}`), enc, 1.2); })(),
  };
  const L = levres ? aplat(`${g0 + 4},${my} ${cx - 6},${my - 5} ${cx},${my - 3} ${cx + 6},${my - 5} ${d0 - 2},${my - 1} ${cx},${my + 3}`, levres) + aplat(`${g0 + 7},${my + 2} ${cx},${my + 4} ${d0 - 4},${my + 1} ${cx + 2},${my + 10}`, levres, 0.75) : "";

  // Ombre franche : tout le côté de la joue et de la mâchoire, et sous l'arcade.
  const ombreJoue = `-90,-100! ${mix(-52, -46, tour)},-100! ${mix(-56, -44, tour)},-30 ${mix(-54, -40, tour)},4 ${mix(-46, -28, tour)},30 ${mix(-38, -26, tour)},52 ${mix(-16, 0, tour)},${78 + menton} ${mix(6, 24, tour)},${93 + menton} ${cx},130! -90,130!`;
  const joue = (x, k) => rond(x, 27, 13 * k, "#ff6a5a", joues * 0.55, 7.5);
  const T3 = taches ? [[-12, 20], [-4, 25], [-20, 26], [38, 21], [44, 26], [4, 19], [30, 15], [-28, 20]].map(([x, y]) => rond(x + (tour - 1) * 8, y, 1.9, melange(P.o, "#a04a38", 0.45))).join("") : "";
  const vieux = rides ? traits([`${eg - w * 0.45},${h * 0.72} ${eg},${h * 0.98} ${eg + w * 0.36},${h * 0.72}`, `${ed - 8},${h * 0.95} ${ed + 8},${h * 0.75}`], P.o, 2.4) + trait(`${g0 - 3},${my - 18} ${g0 - 8},${my - 8} ${g0 - 7},${my + 2}`, P.o, 2.6) + (rides > 1 ? traits([`${eg - 20},${-h - 24} ${cx},${-h - 28} ${ed + 4},${-h - 25}`, `${eg - w * 0.62},-2 ${eg - w * 0.8},-6`, `${eg - w * 0.62},3 ${eg - w * 0.84},5`], P.o, 2.2) : "") : "";
  const oreille = nu ? "" : forme(`${mix(-60, -62, tour) * large},-14 ${mix(-76, -80, tour) * large},-20 ${mix(-80, -84, tour) * large},0 ${mix(-72, -74, tour) * large},24 ${mix(-60, -60, tour) * large},28`, P, { o: 5, w: 2.6, dedans: trait(`${-66 * large},-8 ${-75 * large},-8 ${-72 * large},10`, P.t, 2) }) + (tour < 0.4 ? forme(`${62 * large},-14 ${76 * large},-20 ${79 * large},0 ${70 * large},24 ${60 * large},28`, P, { o: 0, w: 2.6 }) : "");

  const peauDessin = oreille + `<path d="${contour}" fill="${P.b}"/>` + decoupe(contour, aplat(ombreJoue, P.o) + joue(eg - 2, 1) + joue(ed + 1, 0.7) + T3 + vieux + surPeau + (barbe ?? "")) + `<path d="${contour}" fill="none" stroke="${P.t}" stroke-width="2.8" stroke-linejoin="round"/>`;
  const oG = blesse ? 0.4 : ouvert;
  const traitsDessin = sousYeux + nezDessin + L + (B[blesse ? "grimace" : bouche] ?? bouche) + unOeil(eg, 1, 1, oG) + unOeil(ed, mix(1, 0.72, tour), -1, blesse ? 0.8 : ouvert) + unSourcil(eg, 1, 1, blesse ? -3 : sourcil.dissym ?? 0) + unSourcil(ed, mix(1, 0.74, tour), -1, blesse ? 2 : 0);
  return { peau: peauDessin, traits: traitsDessin, contour, tout: peauDessin + traitsDessin, eg, ed, cx, my };
}

/** Barbe courte taillée : à passer dans « barbe ». */
export const barbeCourte = (c, { tour = 1, menton = 0, haut = 24, ombre = true, moustache = true } = {}) => {
  const cx = mix(0, 20, tour), my = 57 + menton * 0.5, k = mix(1, 0.8, tour);
  c = { ...c, o: melange(c.o, c.b, 0.42) };
  const d = `-100,${haut - 34}! ${mix(-56, -56, tour)},${haut - 34}! ${mix(-52, -44, tour)},${haut} ${mix(-42, -28, tour)},${my - 8}! ${cx - 27},${my - 17} ${cx - 10},${my - 15}! ${cx - 3},${my - 12} ${cx + 5},${my - 15}! ${cx + 22 * k},${my - 16} ${cx + 31 * k},${my - 4}! ${mix(52, 48, tour)},${haut + 4} ${mix(58, 60, tour)},${haut - 26}! 110,${haut - 30}! 110,160! -100,160!`;
  const trou = `M${cx - 17},${my + 1}Q${cx},${my + 5} ${cx + 15 * k},${my}Q${cx + 4},${my + 13} ${cx - 17},${my + 1}Z`;
  return aplat(d, c.b) + (ombre ? aplat(`-100,-60! ${mix(-54, -46, tour)},-20! ${mix(-46, -32, tour)},30 ${cx - 30},${my + 16} ${cx - 4},${my + 27} ${cx + 16},${my + 42}! 0,180! -100,160!`, c.o) : "") + aplat(trou, c.o) + traits([`${cx - 34},${my + 4} ${cx - 28},${my + 16}`, `${cx + 20},${my + 12} ${cx + 22},${my + 22}`, `${cx - 12},${my + 20} ${cx - 8},${my + 28}`, `${cx + 6},${my + 20} ${cx + 8},${my + 27}`], c.t, 2, 0.55) + (moustache ? "" : aplat(`${cx - 26},${my - 20}! ${cx + 24},${my - 20}! ${cx + 18},${my - 3} ${cx},${my + 1} ${cx - 20},${my - 2}`, "#0000", 0));
};

/** Chevelure : mèches [points, largeur, profil?] unies sous un même contour, reflets en éclats. */
/** Coiffure dessinée d'une pièce : grandes formes à pointes vives, lignes intérieures, éclats de lumière. */
export const coiffe = (m, formes, { reflets = [], fils = [], o = 9, r = 0, w = 2.8 } = {}) =>
  masse(formes, m, { o, r, w }) + traits(fils, m.t, 2.2, 0.75) + reflets.map(([p, l]) => aplat(ruban(p, l * 0.62, "feuille", 8), m.l, 0.9)).join("");
/** Ombre portée d'une frange dessinée d'une pièce. */
export const ombreCoiffe = (P, d, dx = -5, dy = 9) => g(aplat(d, P.o), `translate(${dx} ${dy})`);
export function cheveux(m, meches, { fond = [], reflets = [], fils = [], o = 5, w = 2.8, r = 0 } = {}) {
  return masse([...fond, ...meches.map(([p, l, f = "meche"]) => ruban(p, l, f, 12))], m, { o, w, r }) + traits(fils, m.t, 2.2, 0.8) + reflets.map(([p, l]) => aplat(ruban(p, l, "feuille", 8), m.l, 0.9)).join("");
}
/** Ombre portée de la frange sur le front (coupée par le visage). */
export const ombreFrange = (P, meches, dx = -5, dy = 8) => g(meches.map(([p, l, f = "meche"]) => aplat(ruban(p, l, f, 10), P.o)).join(""), `translate(${dx} ${dy})`);

/** Cou, dans le repère de la tête, avec l'ombre franche du menton. */
export const cou = (P, { l = 1, bas = 150, tour = 1 } = {}) => {
  const c = mix(0, -10, tour);
  return forme(`${c - 40 * l},20 ${c - 42 * l},70 ${c - 52 * l},${bas - 30} ${c - 80 * l},${bas}! ${c + 74 * l},${bas}! ${c + 44 * l},${bas - 32} ${c + 38 * l},76 ${c + 36 * l},20`, P, { o: 0, dedans: aplat(`${c - 90},0! ${c + 80},0! ${c + 60},78 ${c + 34},98 ${c + 4},112 ${c - 18},${bas - 20} ${c - 30},${bas + 10}! ${c - 90},${bas + 10}!`, P.o) + trait(`${c + 6},118 ${c + 20},${bas - 14} ${c + 24},${bas}`, P.o, 3) });
};
/** Casque d'aviateur en cuir : calotte, couture, rabat d'oreille. lun : lunettes relevées. */
export function casque(m = M.cuir, { lun = true, verre, rabat = true, couture = true, laine = null, laiton = M.laiton, dedans = "" } = {}) {
  const calotte = "-80,-6 -86,-48 -66,-92 -14,-114 34,-104 58,-72 60,-38! 30,-50 -10,-50 -36,-40! -44,-12 -46,8!";
  return (
    (rabat ? forme("-84,-14! -44,-26 -36,0 -34,34 -44,66 -58,72 -74,48 -86,16", m, { o: 9, dedans: trait("-76,-6 -68,36 -56,58", m.o, 2.4) }) + rivets("-58,46", 4.4, laiton) : "") +
    forme(calotte, m, { o: 13, r: 5, dedans: (couture ? trait("-20,-118 -28,-84 -32,-44", m.t, 2.2, 0.8) + `<path d="M-13,-118C-22,-90 -25,-70 -25,-44" fill="none" stroke="${m.l}" stroke-width="2" stroke-dasharray="5 5"/>` : "") + dedans }) +
    (laine ? boules([[-44, 2, 10], [-44, -14, 11], [-38, -30, 12], [-24, -41, 13], [-6, -46, 13], [12, -48, 13], [30, -46, 13], [46, -41, 12], [57, -34, 10]], laine, { w: 2.6 }) : forme(ruban("-46,8 -40,-34 -10,-48 28,-49 60,-36", 9, "bande", 12), m, { o: 3 })) +
    (lun ? lunettes(8, -76, { r: -4, s: 1, verre, m: laiton }) : "")
  );
}
export const bandage = (r = 0) => {
  const t = T("#fbf4ea", { o: "#cdbdd8", t: "#7a6488" });
  return g(forme("-76,-52 -40,-50 10,-54 60,-62! 62,-40! 14,-30 -36,-26 -78,-28", t, { o: [0, -9], dedans: traits(["-70,-34 -20,-42 60,-58", "-60,-52 0,-36 50,-40"], t.o, 2.4) }) + forme("-72,-44 -96,-52 -112,-38 -96,-34", t, { o: 4 }) + forme("-72,-38 -92,-26 -98,-6 -80,-18", t, { o: 4 }) + forme("-82,-48 -66,-50 -64,-32 -80,-30", t, { o: 3 }), `rotate(${r})`);
};
export const pansement = (x, y, r = -20) => place(`<rect x="-15" y="-6" width="30" height="12" rx="6" fill="#f7dcae" stroke="#8a5a50" stroke-width="2.2"/><rect x="-5.5" y="-5" width="11" height="10" fill="#fff6e2"/>`, x, y, r);
export { mix };
