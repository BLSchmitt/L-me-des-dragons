// Les visages : humains, taillés en plans francs comme une pierre fine. Un seul crâne, tourné dans l'espace
// (lacet et tangage), que chaque personnage règle : peau, regard, sourcils, bouche, barbe, âge.
import * as S from "./style.mjs";
const { poly, trace, rond, ligne, mel, j } = S;

/** Peaux : éclat, clair, base, ombre, creux, lèvre. */
export const PEAUX = {
  claire: ["#fff0df", "#fbd9bd", "#f0bd9b", "#cf8f79", "#97586a", "#cf7468"],
  pale: ["#fff5ec", "#fce4d4", "#f1cbb8", "#cb9a99", "#8c6284", "#cf6f77"],
  hale: ["#ffe6c4", "#f6c894", "#e0a26c", "#b97355", "#7e4553", "#c4604f"],
  mate: ["#f8dcb8", "#e3b98c", "#c89568", "#9b6750", "#653f50", "#a65f50"],
  brune: ["#e8b98c", "#c98f62", "#a86d47", "#7b4a3f", "#4c2c42", "#96504a"],
  noire: ["#d79c78", "#a96c50", "#83503f", "#5b3440", "#38203c", "#8a4650"],
};

/** Volume du crâne : un œuf qui tourne. lacet > 0 : vers la droite ; tangage > 0 : menton levé. */
export function tourne(lacet = 0, tangage = 0, rx = 62, ry = 128, D = 58) {
  const c = Math.cos(S.rad(lacet)), s = Math.sin(S.rad(lacet)), t = Math.sin(S.rad(tangage)), k = Math.cos(S.rad(tangage));
  return (x, y) => { const z = D * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2)); return [x * c + z * s - D * s * 0.45, y * k - z * t + D * t * 0.6]; };
}

/**
 * Visage centré sur (0, 0) = entre les yeux ; menton vers 88, front vers -80, demi-largeur 58.
 * o : peau, femme, lacet, tangage, iris, regard [dx, dy], ouvre [g, d], brille, sourcil { c, a, e, dy, d }, bouche { s, o, l },
 *     barbe { c, f }, age, joues, nez, machoire, sous (dessins posés sur la peau avant les yeux), sur (après).
 */
export function visage(o = {}) {
  const w = S.etat().wounded;
  const { femme = false, lacet = 14, tangage = 3, iris = "#4d9a5e", regard = [0, 0], brille, age = 0, joues = 0.3, nez = 1, machoire = femme ? 0.55 : 1, barbe, sous, sur } = o;
  const jeune = o.jeune ?? 0, P0 = PEAUX[o.peau ?? "claire"];
  const [H, C, B, O, D, LV] = P0.map((c, i) => (i === 3 ? mel(c, P0[2], 0.42 * jeune) : i === 4 ? mel(c, P0[3], 0.3 * jeune) : c));
  const ouvre = w ? [o.ouvre?.[0] ?? 0.9, 0.34] : o.ouvre ?? [1, 1];
  const m = machoire, R = tourne(lacet, tangage);
  const mj = 38 + 11 * m + 3 * jeune, ch = 12 + 9 * m, my = (femme ? 84 : 88) - 5 * jeune;
  const face = [[-40, -86], [-57, -44], [-60, -6], [-57, 18], [-mj, 54], [-ch, my], [ch, my], [mj, 54], [57, 18], [60, -6], [57, -44], [40, -86], ...(o.chauve ? [[52, -92], [30, -117], [-30, -117], [-52, -92]] : [])];
  if (o.chauve) { face[0] = [-58, -62]; face[11] = [58, -62]; }
  return S.avec({ f: R }, () => j(
    poly(face, B, { t: D, w: 1.6 }),
    o.chauve && [poly([[-44, -70], [-46, -90], [-26, -110], [16, -112], [22, -70]], C), poly([[-34, -80], [-22, -104], [4, -106], [8, -80]], H), poly([[57, -44], [58, -62], [52, -92], [30, -117], [16, -115], [36, -90], [42, -40]], O)],
    // côté du feu : ombre chaude ; côté de la lampe : simple passage
    poly([[57, -44], [60, -6], [57, 18], [mj, 54], [ch, my], [5, my], [22, 60], [33, 26], [47, 4], [42, -26], [44, -52], [30, -86], [40, -86]], O),
    poly([[57, 18], [mj, 54], [ch, my], [ch - 2, my - 5], [mj - 8, 50], [48, 18]], mel(O, "#ff9a4a", 0.5)),
    poly([[-40, -86], [-57, -44], [-60, -6], [-57, 18], [-mj, 54], [-mj + 8, 52], [-48, 16], [-47, -8], [-45, -42], [-32, -86]], mel(B, O, 0.45)),
    poly([[-34, -80], [14, -84], [24, -40], [6, -26], [-6, -25], [-40, -36]], C),
    poly([[-24, -80], [2, -82], [9, -48], [-12, -36], [-28, -46]], H, { op: 0.5 }),
    // orbites
    poly([[-48, -17], [-12, -20], [-7, 2], [-14, 13], [-40, 14], [-50, 2]], mel(B, O, 0.55)),
    poly([[48, -17], [12, -20], [7, 2], [14, 13], [40, 14], [50, 2]], mel(O, D, 0.18)),
    // pommettes et joues
    poly([[-50, 13], [-15, 15], [-17, 36], [-34, 46], [-46, 30]], C),
    poly([[-46, 15], [-20, 16], [-26, 27], [-42, 25]], H, { op: 0.75 }),
    poly([[15, 16], [40, 15], [36, 28], [22, 42], [15, 32]], mel(C, B, 0.5)),
    joues && [poly([[-50, 20], [-22, 24], [-30, 41], [-44, 36]], LV, { op: joues * 0.6 }), poly([[20, 23], [44, 20], [38, 36], [26, 41]], LV, { op: joues * 0.7 })],
    // museau, menton
    poly([[-16, 38], [15, 38], [21, 58], [12, 68], [-13, 68], [-22, 58]], mel(C, B, 0.4)),
    poly([[-ch + 2, my - 6], [-6, my - 14], [6, my - 14], [ch - 5, my - 7], [ch - 6, my - 2], [-ch + 4, my - 2]], C),
    barbe && laBarbe(barbe, mj, ch, my),
    age > 0 && rides(age, D),
    sous?.({ H, C, B, O, D, LV }),
    leNez(nez, femme, [H, C, B, O, D]),
    laBouche({ s: 0, o: 0, l: femme ? 13 : 15, ...o.bouche }, femme, [H, C, B, O, D, LV], w, barbe),
    S.avec({ x: -28, s: 1 + 0.09 * jeune }, () => oeil(-1, ouvre[0], iris, regard, femme, brille, D, B)),
    S.avec({ x: 28, s: 1 + 0.09 * jeune }, () => oeil(1, ouvre[1], iris, regard, femme, brille, D, O)),
    sourcils({ c: "#4a2c22", a: 0, e: femme ? 4.5 : 7.5, dy: 0, d: 0, ...o.sourcil }, w),
    sur?.({ H, C, B, O, D, LV }),
    w && pansement(),
  ));
}

function oeil(cote, k, iris, [dx, dy], femme, brille, D, P) {
  const f = (d) => S.avec({ sx: cote }, d); // coin du nez du côté négatif
  const hh = (femme ? 11.5 : 10) * k, bb = 7 * Math.min(1, k + 0.25), r = femme ? 9 : 8.4;
  if (k < 0.12) return f(() => trace("M-17 3Q0 9 18 0", "none", { t: "#3a2038", w: 3.4 }));
  const forme = `M-16 3.5Q-9 ${-hh * 0.95} 2 ${-hh}Q12 ${-hh * 0.9} 17.5 -1.5Q11 ${bb} 0 ${bb}Q-9 ${bb} -16 3.5Z`;
  // l'iris est rogné par les paupières : on le dessine puis on recouvre
  const X = dx * cote, haut = -hh * 0.98, y = Math.min(bb - 5, dy + 0.2);
  const cote0 = (x, q) => (r * r - (q - y) ** 2 > 0 ? Math.sqrt(r * r - (q - y) ** 2) : 0);
  const a = Math.max(-r, haut + 1 - y), b = Math.min(r, bb - 0.6 - y), arc = S.suite(13, (i) => { const v = a + ((b - a) * i) / 12; return [cote0(0, y + v), y + v]; });
  const disque = (q) => [...arc.map(([u, v]) => [X - u * q, y + (v - y) * q]), ...arc.slice().reverse().map(([u, v]) => [X + u * q, y + (v - y) * q])];
  return j(
    f(() => j(
      trace(forme, brille ? mel(brille, "#ffffff", 0.75) : S.grad([[0, "#b9c4e0"], [0.4, "#ffffff"], [1, "#f1f4fb"]]), {}),
      poly(disque(1), mel(iris, "#121a3a", 0.55)),
      poly(disque(0.84), S.grad([[0, mel(iris, "#10204a", 0.35)], [0.55, iris], [1, mel(iris, "#ffffff", 0.45)]])),
      !brille && poly(S.ngone(X, y + 0.3, r * 0.4, 10), "#141a34"),
      trace(`M-17 4.5Q-10 ${-hh * 1.02 - 1} 2 ${-hh - 1.8}Q13 ${-hh - 0.8} ${femme ? "22 -5" : "19 -2"}Q12 ${-hh * 0.86 + 1.6} 2 ${-hh + 2}Q-9 ${-hh * 0.82 + 1.6} -17 4.5Z`, "#2c1c34", { t: "#2c1c34", w: femme ? 1.6 : 1 }),
      trace(`M-9 ${bb + 0.6}Q3 ${bb + 2} 15 1.5`, "none", { t: D, w: 1.5, op: 0.65 }),
      trace(`M-14 ${-hh * 0.8 - 3}Q-4 ${-hh - 7.5} 13 ${-hh - 3.5}`, "none", { t: D, w: 1.8, op: 0.55 }),
    )),
    poly(S.ngone(dx - 3.2, y - 3.2 * Math.min(1, k), 2.9, 6), "#ffffff"), poly(S.ngone(dx + 3.4, y + 3, 1.5, 6), "#ffffff", { op: 0.8 }),
    brille && S.lueur(dx, y, 30, brille, 0.9),
  );
}
const leNez = (k, femme, [H, C, B, O, D]) => { const l = femme ? 0.8 : k; return j(
  poly([[3 * l, -20], [9 * l, -14], [7 * l, 14], [16 * l, 32], [6 * l, 38], [3 * l, 10]], mel(O, D, 0.12)),
  poly([[-5 * l, -20], [4 * l, -20], [5 * l, 14], [8 * l, 31], [2, 36], [-6 * l, 32], [-5 * l, 10]], C),
  poly([[-3 * l, -12], [2 * l, -12], [3.5 * l, 16], [5 * l, 29], [-2 * l, 31], [-3 * l, 14]], H),
  poly([[-6 * l, 31], [-13 * l, 36], [-4, 40], [4, 41.5], [14 * l, 37], [8 * l, 31], [1, 35.5]], mel(O, D, 0.35)),
  poly([[-10 * l, 36.5], [-4 * l, 36.5], [-5 * l, 39]], D), poly([[11 * l, 37], [5 * l, 37], [6 * l, 39.5]], D)); };

/** s : sourire (-1 à 1), o : ouverture, l : demi-largeur, biais : un coin plus haut. */
function laBouche({ s, o, l, biais = 0 }, femme, [H, C, B, O, D, LV], w, barbe) {
  if (w) { s = Math.min(s, 0) - 0.25; o = 0; }
  const y = 57, g = y - s * 5, d = y - s * 5 - biais * 6, ep = femme ? 6.5 : 4;
  const levre = femme ? LV : mel(LV, O, 0.35);
  const ligneB = `M${-l} ${g}Q${-l * 0.4} ${y + s * 2.5} 0 ${y + s * 1.6}Q${l * 0.5} ${y + s * 2.5} ${l} ${d}`;
  return j(
    !barbe && poly([[-9, y + 9 + o * 9], [10, y + 9 + o * 9], [6, y + 14 + o * 9], [-6, y + 14 + o * 9]], O, { op: 0.75 }),
    o > 0 ? [
      trace(`${ligneB}Q${l * 0.6} ${y + 6 + o * 13} 0 ${y + 6 + o * 14}Q${-l * 0.6} ${y + 6 + o * 13} ${-l} ${g}Z`, "#5a2038"),
      trace(`M${-l * 0.82} ${g + 1}Q${-l * 0.4} ${y + s * 2.6} 0 ${y + s * 2}Q${l * 0.4} ${y + s * 2.6} ${l * 0.82} ${d + 1}Q${l * 0.4} ${y + 5 + o * 4} 0 ${y + 5.5 + o * 4}Q${-l * 0.4} ${y + 5 + o * 4} ${-l * 0.82} ${g + 1}Z`, "#fffaf4"),
    ] : trace(`M${-l * 0.75} ${g + 1}Q0 ${y + s * 3} ${l * 0.75} ${d + 1}Q${l * 0.4} ${y + ep + 4} 0 ${y + ep + 4.5}Q${-l * 0.4} ${y + ep + 4} ${-l * 0.75} ${g + 1}Z`, mel(levre, C, 0.25)),
    trace(`M${-l} ${g}Q${-l * 0.5} ${y - ep * 0.9} ${-3.5} ${y - ep}L0 ${y - ep + 1.8}L3.5 ${y - ep}Q${l * 0.5} ${y - ep * 0.9} ${l} ${d}Q${l * 0.5} ${y + s * 2.5} 0 ${y + s * 1.6}Q${-l * 0.4} ${y + s * 2.5} ${-l} ${g}Z`, mel(levre, D, 0.3)),
    trace(ligneB, "none", { t: "#4a2038", w: 2.2 }),
  );
}
function sourcils({ c, a, e, dy, d }, w) {
  const f = (k, o) => S.avec({ x: 28 * k, y: -20 + dy + o, sx: k }, () => { const i = a + (w ? 3 : 0); // a > 0 : coin intérieur bas (décidé)
    return j(poly([[-17, i * 0.8 - 1], [-15, i * 0.8 + e * 0.85], [6, -4 + e * 0.75 - i * 0.2], [20, 2], [7, -6.5 - i * 0.2]], c), poly([[-17, i * 0.8 - 1], [-15.5, i * 0.8 + e * 0.3], [6, -4.5 - i * 0.2], [7, -6.5 - i * 0.2]], S.clair(c, 0.28))); });
  return j(f(-1, 0), f(1, -d));
}
/** Barbe courte à facettes. f : fournie (0 à 1) ; t : trois jours seulement. */
function laBarbe({ c, f = 0.6, t }, mj, ch, my) {
  if (t) return poly([[-55, 22], [-mj, 54], [-ch, my], [ch, my], [mj, 54], [55, 22], [40, 34], [22, 44], [0, 41], [-22, 44], [-42, 36]], c, { op: 0.34 });
  const b = 5 + f * 13, q = mel(c, "#ffc890", 0.16), clair = (v, t) => mel(v, "#ffd9ae", t);
  return j(
    poly([[-59, 4], [-mj - 3, 56], [-ch - 3, my + b * 0.7], [0, my + b], [ch + 3, my + b * 0.7], [mj + 3, 56], [59, 4], [50, 24], [41, 40], [22, 47], [15, 42], [0, 45], [-15, 42], [-23, 47], [-42, 40], [-51, 24]], c),
    poly([[-59, 4], [-mj - 3, 56], [-ch - 3, my + b * 0.7], [-16, 66], [-34, 50], [-46, 30]], clair(q, 0.1)),
    poly([[-22, 49], [-13, 43], [-1, 46], [-1, 51], [-19, 58]], clair(q, 0.2)),
    poly([[22, 49], [13, 43], [1, 46], [1, 51], [19, 58]], S.fonce(c, 0.12)),
    poly([[59, 4], [mj + 3, 56], [ch + 3, my + b * 0.7], [0, my + b], [8, 78], [30, 56], [46, 30]], S.fonce(c, 0.32)),
    poly([[-13, 73], [0, 70], [12, 73], [5, my + b - 2], [-6, my + b - 2]], clair(q, 0.08)),
  );
}
const rides = (k, D) => j([[[-47, 14], [-36, 19], [-22, 18]], [[47, 14], [36, 19], [22, 18]], [[-24, 34], [-29, 48]], [[24, 34], [29, 48]], [[-26, -52], [0, -55], [22, -52]], [[-20, -62], [0, -65], [18, -62]]].map((p) => ligne(p, D, 1.8, { op: 0.5 * k })), k > 0.8 && [ligne([[-54, 4], [-48, 2]], D, 1.6, { op: 0.6 }), ligne([[-54, 10], [-48, 7]], D, 1.6, { op: 0.6 })]);
/** Bande de toile rivetée et rustine : blessé, sans une goutte de sang. */
const pansement = () => j(
  poly([[-58, -40], [40, -72], [56, -52], [57, -40], [-59, -18]], S.grad([[0, "#ffffff"], [1, "#d5dcea"]]), { t: "#8a94b4", w: 1.6 }),
  ligne([[-58, -29], [56, -49]], "#b4bdd4", 1.6), ligne([[-10, -53], [-4, -30]], "#b4bdd4", 1.6),
  poly([[-46, 26], [-25, 21], [-22, 32], [-43, 37]], "#f3efe6", { t: "#9a90a4", w: 1.4 }), S.rivet(-41, 31, 1.8, "#c6b89a"), S.rivet(-27, 27, 1.8, "#c6b89a"));
