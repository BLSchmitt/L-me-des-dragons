// Tout ce qui vole : dirigeables, navires à ballon, îles à hélices, planeurs, montgolfières. Centre en (0;0), nez à droite.
import { M, T, aplat, courbe, decoupe, forme, g, helice, loin, place, rond, ruban, trait, traits } from "./style.mjs";
import { nuage } from "./ciel.mjs";

const air = (m, a, k) => (a ? loin(m, a, k) : m);

/** Dirigeable effilé : enveloppe à fuseaux, nacelle, gouvernes, hélice. */
export function dirigeable(x, y, s = 1, { c = "#e8574f", c2 = "#fbf1da", a = null, k = 0.35, r = 0, w = 2.6, emblem = "" } = {}) {
  const E = air(T(c), a, k), F = air(T(c2), a, k), L = air(M.laiton, a, k), B = air(M.bois, a, k);
  const env = "-104,0 -80,-24 -30,-38 30,-38 80,-24 106,0 80,22 30,34 -30,34 -80,22";
  const fus = [-0.62, -0.2, 0.2, 0.62].map((t) => `<path d="M-104,0Q0,${t * 116} 106,0" fill="none" stroke="${E.t}" stroke-width="1.8" opacity=".55"/>`).join("");
  return place(
    forme("-70,-20! -112,-54 -126,-50 -112,-14!", F, { o: 6, w }) + forme("-70,16! -112,46 -124,40 -112,8!", F, { o: 6, w }) +
      forme(env, E, { o: [10, -20], r: 5, w, dedans: `<path d="M-104,0Q0,-23 106,0Q0,23 -104,0Z" fill="${F.b}"/><path d="M-104,0Q0,23 106,0Q-10,12 -104,0Z" fill="${F.o}"/>` + fus + emblem }) + forme("84,-18 106,0 84,17 92,0", L, { o: 3, w: w * 0.8 }) +
      forme("-124,-7! -78,-9 -78,7 -124,6!", E, { o: 4, w }) +
      traits(["-34,34 -30,50", "0,36 0,50", "34,33 30,50"], B.t, 2.2) + forme("-48,48! 50,48! 40,66 24,72 -30,72 -44,64", B, { o: [4, -10], w, dedans: [-30, -12, 6, 24].map((q) => `<rect x="${q}" y="52" width="10" height="9" rx="2" fill="${a ? L.l : "#fff0a8"}"/>`).join("") }) + helice(-56, 60, 17, { n: 2, a: 12, m: F }),
    x, y, r, s,
  );
}
/** Navire volant : coque de galion sous un ballon, voiles latérales. */
export function navire(x, y, s = 1, { c = "#3f8fd8", voile = "#fbf1da", a = null, k = 0.35, r = 0, w = 2.6, pavillon = "#e8574f" } = {}) {
  const C = air(M.bois, a, k), V = air(T(voile), a, k), B = air(T(c), a, k), L = air(M.laiton, a, k), P = air(T(pavillon), a, k);
  return place(
    traits(["-56,-40 -50,24", "0,-36 0,20", "56,-42 58,22", "-20,-34 -30,22", "24,-34 30,20"], C.t, 2) +
      forme("-86,-70 -56,-104 0,-116 56,-104 88,-70 60,-42 0,-34 -58,-42", B, { o: [14, -20], r: 6, w, dedans: ["-86,-70 -50,-100 0,-116", "-24,-116 -34,-70 -24,-34", "24,-116 32,-70 24,-34"].map((d) => trait(d, B.t, 1.8, 0.5)).join("") + forme(ruban("-90,-66 0,-60 92,-66", 13, "bande"), L, { o: 3, w: 1.6 }) }) +
      forme("-34,24! -96,-12 -132,8 -118,22 -92,24 -84,38 -56,36!", V, { o: 9, w, dedans: traits(["-38,28 -92,2 -126,10", "-44,32 -88,14 -116,20"], V.t, 1.6, 0.6) }) +
      forme("-88,10 -70,16 0,24 66,14 104,-6! 92,34 58,58 0,66 -50,60 -80,40", C, { o: [6, -18], r: 4, w, dedans: ["-86,26 0,40 96,16", "-76,42 0,52 80,34"].map((d) => trait(d, C.t, 1.8, 0.6)).join("") + [-54, -28, -2, 24, 50].map((q) => rond(q, 33 - Math.abs(q) * 0.05, 5, L.t) + rond(q, 33 - Math.abs(q) * 0.05, 3.2, a ? L.l : "#fff0a8")).join("") }) +
      forme(ruban("-90,8 0,22 106,-8", 7, "bande"), L, { o: 0, w: 1.8 }) + forme("100,-6 124,-20 134,-14 110,8", L, { o: 3, w: 2 }) + helice(-90, 34, 22, { n: 3, m: V, a: 8 }) + trait("66,14 70,-30", C.t, 3) + forme("70,-30 52,-34 34,-24 50,-20 70,-14!", P, { o: 4, w: 2 }),
    x, y, r, s,
  );
}
/** Île-navire : un morceau de terre, des maisons, des hélices dessous. */
export function ile(x, y, s = 1, { a = null, k = 0.3, toit = "#e8674f", herbe = "#7fce5a", r = 0, w = 2.6, voile = "#ffffff", phare = true } = {}) {
  const R = air(T("#b58a78"), a, k), H = air(T(herbe), a, k), D = air(T(toit), a, k), W = air(T("#fff3dc"), a, k), V = air(T(voile), a, k), L = air(M.laiton, a, k);
  const maison = (q, b, l, h) => forme(`${q},${b}! ${q},${b - h}! ${q + l},${b - h}! ${q + l},${b}!`, W, { o: [5, 0], w: 2 }) + forme(`${q - 5},${b - h}! ${q + l * 0.5},${b - h - l * 0.62}! ${q + l + 5},${b - h}!`, D, { o: 5, w: 2 }) + `<rect x="${q + l * 0.4}" y="${b - h * 0.72}" width="6" height="8" rx="1" fill="${a ? L.l : "#ffdf7a"}" stroke="${W.t}" stroke-width="1.4"/>`;
  return place(
    helice(-44, 74, 26, { n: 2, a: 90, m: V, sy: 0.4 }) + helice(40, 78, 26, { n: 2, a: 80, m: V, sy: 0.4 }) + traits(["-44,36 -44,74", "40,40 40,78"], L.t, 7) + traits(["-44,36 -44,74", "40,40 40,78"], L.b, 3.4) +
      forme("-104,0 -60,8 0,10 60,8 106,0 84,26 60,30 44,54 18,50 0,84 -18,56 -44,58 -58,32 -86,26", R, { o: [16, -14], w, dedans: traits(["-60,20 -40,28 -36,46", "10,24 4,50", "50,16 40,30"], R.t, 2, 0.5) }) +
      trait("0,-12 0,-108", R.t, 6) + trait("0,-12 0,-106", air(M.bois, a, k).b, 3) + forme("4,-104! 40,-82 50,-46 40,-22 4,-18!", V, { o: 9, w: 2.2 }) + forme("-4,-92! -30,-66 -36,-34 -4,-20!", V, { o: 7, w: 2.2 }) +
      maison(-74, -2, 26, 20) + maison(54, -1, 24, 18) + (phare ? forme("-42,0! -38,-46! -24,-46! -20,0!", W, { o: [6, 0], w: 2 }) + forme("-42,-46! -31,-64! -20,-46!", D, { o: 4, w: 2 }) : "") +
      forme("-108,0 -84,-12 -40,-8 0,-14 50,-8 88,-12 110,0 80,10 60,6 40,14 10,8 -20,15 -44,8 -80,12", H, { o: [5, -9], w }),
    x, y, r, s,
  );
}
/** Petit avion à hélice, vu de profil. */
export function avion(x, y, s = 1, { c = "#e8574f", c2 = "#fbf1da", a = null, k = 0.3, r = 0, w = 2.6, fumee = null } = {}) {
  const C = air(T(c), a, k), V = air(T(c2), a, k), L = air(M.laiton, a, k);
  return place(
    (fumee ? `<path d="M-60,2Q-180,14 -420,0Q-180,30 -60,8Z" fill="${fumee}" opacity=".7"/>` : "") + forme("-60,-4! -78,-34 -92,-32 -82,2!", C, { o: 5, w }) + forme("-20,-6! 6,-10! -26,-50 -46,-48!", V, { o: 6, w }) +
      forme("-86,-4 -40,-12 10,-18 48,-14 60,0 46,14 0,16 -50,8", C, { o: [5, -12], r: 3, w, dedans: aplat("-90,2 0,4 70,2 70,8 0,10 -90,8", V.b) }) + forme("-6,-16 4,-30 20,-28 26,-16", air(T("#8fdcf4"), a, k), { o: 4, w: 2 }) + forme("48,-13 60,-10 64,0 60,10 48,13", L, { o: 4, w: 2 }) +
      `<ellipse cx="68" cy="0" rx="5" ry="32" fill="#fff" opacity=".55"/><ellipse cx="68" cy="0" rx="5" ry="32" fill="none" stroke="${C.t}" stroke-width="1.6" opacity=".5"/>` + rond(67, 0, 5, L.t) + forme("-26,8! 24,8! 6,46 -20,54 -34,46!", V, { o: 7, w, dedans: trait("-30,40 14,34", C.b, 6) }),
    x, y, r, s,
  );
}
export function montgolfiere(x, y, s = 1, { c = "#f2b63c", c2 = "#fbf1da", a = null, k = 0.3, r = 0, w = 2.6 } = {}) {
  const C = air(T(c), a, k), V = air(T(c2), a, k), B = air(M.bois, a, k);
  const env = "0,-86 40,-76 60,-40 46,-2 16,30! -16,30! -46,-2 -60,-40 -40,-76";
  return place(forme(env, C, { o: [16, -12], r: 6, w, dedans: "" }) + decoupe(env, `<path d="M0,-88Q-34,-40 -8,32H8Q34,-40 0,-88Z" fill="${V.b}"/><path d="M0,-88Q-34,-40 -8,32H0Q-16,-40 0,-88Z" fill="${V.o}"/><path d="M0,-88Q-70,-40 -14,34M0,-88Q70,-40 14,34" fill="none" stroke="${C.t}" stroke-width="1.8" opacity=".5"/>`) + `<path d="${courbe(env)}" fill="none" stroke="${C.t}" stroke-width="${w}"/>` + traits(["-14,31 -11,52", "14,31 11,52"], B.t, 2) + forme("-14,52! 14,52! 11,70! -11,70!", B, { o: 5, w }), x, y, r, s);
}
/** Planeur-aile : une toile tendue et un petit pilote suspendu. */
export function planeur(x, y, s = 1, { c = "#5faeea", a = null, k = 0.3, r = -8, w = 2.6 } = {}) {
  const C = air(T(c), a, k), P = air(M.cuirSombre, a, k);
  return place(traits(["-10,-4 0,26", "24,-6 4,26"], P.t, 2) + forme("-14,30 6,24 26,28 30,34 6,38 -30,40", P, { o: 3, w: 2 }) + rond(33, 29, 6.5, P.t) + rond(33, 29, 4.4, P.b) + forme("52,0 0,-22 -86,-34! -60,-12 -42,-10 -28,2 -8,0 4,8", C, { o: [6, -8], r: 3, w, dedans: traits(["50,0 0,-12 -60,-12", "50,0 6,-4 -28,2"], C.t, 1.8, 0.6) }), x, y, r, s);
}
/** Vol de baleine : le rêve du paquet, un grand dragon-cerf-volant au loin. */
export function dragonToile(x, y, s = 1, { c = "#ffffff", a = "#bfe4ff", k = 0.5, r = 0 } = {}) {
  const C = air(T(c), a, k);
  return place(forme(ruban("70,-6 30,2 -20,-6 -70,8 -120,-6 -160,4", 26, (t) => Math.sin(Math.min(1, t * 4 + 0.35) * 1.571) * (1 - t) ** 0.7), C, { o: [4, -9] }) + forme("30,-6! 10,-60 -50,-86! -44,-60 -60,-50 -50,-32 -58,-18 -20,-6!", C, { o: 10, dedans: traits(["26,-8 -4,-50 -46,-82", "20,-8 -14,-38 -56,-50", "10,-6 -20,-24 -54,-20"], C.t, 2, 0.6) }) + forme("66,-16 86,-22 112,-8! 104,4 78,6 64,4", C, { o: 5 }) + forme("72,-18! 58,-34 40,-36! 60,-14!", C, { o: 2 }) + rond(90, -10, 2.6, C.t), x, y, r, s);
}
export { air, g, nuage };
