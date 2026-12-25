// Cadres de portrait (hublot de laiton et d'émail bleu) et fond d'écran.
import * as S from "./style.mjs";
import { calque } from "./betes.mjs";
import { nuage } from "./ciel.mjs";
import { avion, dirigeable, ile, montgolfiere, navire, planeur } from "./engins.mjs";
const { M, T, forme, g, degrade, etincelle, hasard, place, rond, rouage, rivet, trait, traits, aplat, halo, helice } = S;

const C = 256, rad = (a) => ((a - 90) * Math.PI) / 180;
const pt = (a, r) => `${Math.round((C + Math.cos(rad(a)) * r) * 10) / 10},${Math.round((C + Math.sin(rad(a)) * r) * 10) / 10}`;
/** Secteur d'anneau, angles en degrés depuis midi, sens horaire. */
const secteur = (a, b, r0, r1) => { const G = b - a > 180 ? 1 : 0; return `M${pt(a, r0)}L${pt(a, r1)}A${r1},${r1} 0 ${G} 1 ${pt(b, r1)}L${pt(b, r0)}A${r0},${r0} 0 ${G} 0 ${pt(a, r0)}Z`; };
const autour = (svg, a, r) => g(svg, `rotate(${a} 256 256) translate(256 ${256 - r})`);
const ETATS = {
  intact: { m: M.laiton, e: T("#3f9ff0", { o: "#2568c4", l: "#d8f6ff", t: "#1c3a80" }), v: M.cuivre },
  raye: { m: T("#d9a24a", { o: "#9c6438", l: "#fbe2a6", t: "#5a3024" }), e: T("#a9b9c6", { o: "#76889c", l: "#ffffff", t: "#2a3e6c" }), v: M.cuivre },
  brise: { m: T("#b07250", { o: "#744440", l: "#e8bc94", t: "#3c1e2c" }), e: T("#7f87a4", { o: "#565c80", l: "#c4cce0", t: "#2c2c50" }), v: M.fer },
  grave: { m: T("#74586c", { o: "#483450", l: "#ff9a7c", t: "#26142c" }), e: T("#d83c3c", { o: "#90243c", l: "#ffb07c", t: "#3c1024" }), v: M.fer },
};
export function frame({ band = "intact", tier = "simple" } = {}) {
  const { m, e, v } = ETATS[band], n = 8, pas = 360 / n, orne = tier === "orne", grave = band === "grave", brise = band === "brise";
  // Le morceau manquant : en bas à droite, jamais sous un ornement
  const absent = brise ? [1.5] : grave ? [1.5, 5.5] : [];
  const penche = grave ? { 0.5: 3, 2.5: -4, 4.5: 4, 6.5: -3 } : {};
  let dents = "", anneau = "", clous = "", marques = "";
  if (orne) for (let i = 0; i < 36; i++) { const a = i * 10; if (absent.some((k) => Math.abs(a - k * pas) < pas / 2) || (grave && i % 5 === 2)) continue; dents += forme(secteur(a - 2.7, a + 2.7, 238, 254), m, { o: 4, w: 2.6 }); }
  for (let i = 0; i < n; i++) {
    const k = i + 0.5, a = k * pas, bas = a > 150 && a < 330;
    if (absent.includes(k)) {
      // Il reste un moignon dentelé et l'armature de fer
      anneau += `<path d="${secteur(a - pas / 2, a + pas / 2, 225, 232)}" fill="${grave ? "#ff5a3c" : M.fer.o}" stroke="${m.t}" stroke-width="3"/>`;
      anneau += [[-1, 1], [1, -1]].map(([q, s]) => { const b = a + q * pas / 2; return forme(`M${pt(b, 214)}L${pt(b, 246)}L${pt(b + s * 7, 243)}L${pt(b + s * 4, 236)}L${pt(b + s * 10, 230)}L${pt(b + s * 5, 224)}L${pt(b + s * 8, 217)}L${pt(b + s * 3, 214)}Z`, m, { o: 3, w: 3.4 }); }).join("");
      continue;
    }
    const s = forme(secteur(a - pas / 2, a + pas / 2, 214, 246), bas ? { ...m, b: S.melange(m.b, m.o, 0.45) } : m, { o: 0, r: 0, w: 3.8, dedans: `<path d="${secteur(a - 24, a + 24, 214, 219)}" fill="${m.o}"/><path d="${secteur(a - 24, a + 24, 241, 247)}" fill="${bas ? m.b : m.l}"/>` }) +
      `<path d="${secteur(a - 16.5, a + 16.5, 222.5, 238)}" fill="${bas ? S.melange(e.b, e.o, 0.5) : e.b}" stroke="${m.t}" stroke-width="3.2" stroke-linejoin="round"/><path d="${secteur(a - 14, a + 6, 232.5, 235.5)}" fill="${e.l}" opacity="${bas ? 0.45 : 0.95}"/>`;
    anneau += penche[k] ? g(s, `rotate(${penche[k]} ${pt(a, 230).replace(",", " ")})`) : s;
  }
  for (let i = 0; i < n; i++) { if (orne && i % 2 === 0) continue; if (absent.some((k) => Math.abs(k - i) < 0.6 || (i === 0 && k > n - 0.6))) continue; clous += autour(rivet(0, 0, 8, v), i * pas, 230); }
  const raies = (l, w = 3) => l.map(([a, r0, b, r1]) => `<path d="M${pt(a, r0)}L${pt(b, r1)}" stroke="${m.t}" stroke-width="${w + 2.4}" stroke-linecap="round"/><path d="M${pt(a, r0)}L${pt(b, r1)}" stroke="#fff4dc" stroke-width="${w * 0.75}" stroke-linecap="round"/>`).join("");
  const fissure = (a) => `<path d="M${pt(a, 247)}L${pt(a + 3, 239)}L${pt(a - 2, 232)}L${pt(a + 4, 224)}L${pt(a + 1, 213)}M${pt(a - 2, 232)}L${pt(a - 7, 227)}" fill="none" stroke="${m.t}" stroke-width="6" stroke-linejoin="round"/>` + (grave ? `<path d="M${pt(a, 247)}L${pt(a + 3, 239)}L${pt(a - 2, 232)}L${pt(a + 4, 224)}L${pt(a + 1, 213)}" fill="none" stroke="#ff7a4c" stroke-width="2.4"/>` : "");
  if (band === "raye") marques = raies([[20, 244, 36, 218], [28, 245, 43, 220], [196, 217, 214, 243], [205, 216, 221, 240], [284, 244, 300, 217], [106, 217, 120, 243]], 5) + autour(trait("-17,-16 -11,-5! -3,1! 4,-7! 11,-2! 17,-16", m.t, 5), 146, 230);
  if (brise) marques = [24, 118, 160, 204, 292, 336].map(fissure).join("") + raies([[250, 219, 262, 241]]);
  if (grave) marques = [20, 112, 158, 204, 290, 338].map(fissure).join("") + [[44, 252, 14], [92, 251, -30], [226, 252, 40], [268, 251, 10]].map(([a, r, q]) => autour(place(forme("-6,-3! 4,-5! 6,4! -4,5!", m, { o: 2, w: 2 }), 0, 0, q), a, r)).join("");
  let orn = "";
  if (orne) {
    const aile = (f) => g(forme("8,-14! 30,-22 62,-20 80,-8! 62,-6 70,2! 50,2 56,10! 34,8 10,8!", grave ? m : M.blanc, { o: 4, w: 3 }) + traits(["18,-12 40,-14 66,-11"], m.t, 2, 0.5), `scale(${f} 1)`);
    const manque = brise || grave;
    orn = autour((manque ? "" : aile(-1)) + g(aile(1), grave ? "rotate(9)" : "") + forme("-26,14! -31,-13! -15,-1! 0,-23! 15,-1! 31,-13! 26,14!", band === "intact" ? { ...m, b: "#ffd45a" } : m, { o: [6, -2], w: 3.4 }) + rond(0, 3, 8.4, m.t) + rond(0, 3, 5.8, grave ? "#ff5a3c" : e.b) + rond(1.6, 1, 2, "#fff") + [[-30, -13], [0, -22], [30, -13]].map(([x, y]) => rond(x, y, 4.6, m.t) + rond(x, y, 2.6, m.l)).join(""), 0, 232) +
      g(rond(0, 0, 24, m.t) + rond(0, 0, 21, m.b) + rond(0, 0, 15.5, m.t) + rond(0, 0, 13.4, grave ? "#ffcaa0" : "#fff6dc") + traits(["-10,0 -7,0", "0,-10 0,-7", "10,0 7,0"], m.t, 2.4) + trait("0,0 " + { intact: "6,-8", raye: "1,-10", brise: "-8,-5", grave: "-9,4" }[band], grave ? "#c0202c" : "#d8402c", 3.6) + rond(0, 0, 3, m.t), "translate(256 486)") +
      [90, 270].map((a, i) => autour(place(grave && i ? "" : helice(0, 0, 23, { n: 3, a: grave ? 40 : 0, m: grave ? M.fer : M.laiton }), 0, 0), a, 231)).join("");
  }
  const lueur = grave ? `${degrade([[0, "#ff3c2c", 0], [0.79, "#ff3c2c", 0], [0.86, "#ff4a34", 0.85], [0.93, "#ff4a34", 0.6], [1, "#ff3c2c", 0]], { radial: 'gradientUnits="userSpaceOnUse" cx="256" cy="256" r="256"' }).reduce((d, u) => `${d}<path d="${secteur(0, 179.9, 212, 256)}${secteur(180, 359.9, 212, 256)}" fill="${u}"/>`)}` : "";
  return calque(["aura", lueur], ["corps", band === "raye" ? `<mask id="eclatCadre"><rect width="512" height="512" fill="#fff"/>${autour(aplat("-18,-30! 18,-30! 17,-16! 11,-2! 4,-7! -3,1! -11,-5! -17,-16!", "#000"), 146, 230)}</mask>` + g(dents + anneau, "", `mask="url(#eclatCadre)"`) : dents + anneau], ["blessure", marques], ["accessoire", clous + orn]);
}

/** Fond d'écran : la flotte au crépuscule, ton sur ton. Haut et bas calmes, tout sous #6A74A8. */
export function backdrop() {
  const a = "#3c4584", N1 = ["#4a5494", "#3e4786", "#363e7a"], N2 = ["#434c8a", "#38407c", "#30376f"], N3 = ["#353c78", "#2c326a", "#262b5e"];
  const [d, u] = degrade([[0, "#1f2358"], [0.3, "#2f3672"], [0.52, "#4c5592"], [0.68, "#3a4280"], [1, "#1d204e"]]);
  const f = { a, k: 0.72, w: 2.2 };
  const roue = (x, y, r, c, o) => g(rouage(0, 0, r, T(c, { o: c, l: c, t: "#1a1d4a" }), { n: 20, trou: 0.62 }), `translate(${x} ${y})`, `opacity="${o}"`);
  const etoiles = Array.from({ length: 34 }, (_, i) => { const h = hasard(i * 3 + 5); return etincelle(h(10, 710), h(20, 520), h(2.4, 6.5), "#6a74a8"); }).join("");
  return calque(
    ["fond", `${d}<rect width="720" height="1440" fill="${u}"/>` + etoiles + halo(520, 640, 420, "#6a74a8", 0.6) + roue(660, 120, 190, "#2a3068", 0.5) + roue(40, 1330, 220, "#262b60", 0.6) + roue(262, 1420, 110, "#262b60", 0.5)],
    ["cape", nuage(560, 640, 520, 170, 4, N1) + nuage(120, 560, 420, 130, 9, N2) + g(ile(0, 0, 1.36, { ...f, k: 0.78 }), "translate(560 520)") + dirigeable(236, 716, 1.8, { ...f, c: "#c8566a", c2: "#b0a8d0", r: -5 }) + montgolfiere(108, 470, 0.86, { ...f, c: "#c08a4c", c2: "#a8a0cc", k: 0.8 }) + planeur(420, 420, 0.8, { ...f, c: "#7a8ac8", k: 0.7 }) + g(avion(330, 540, 0.6, { ...f, c: "#a85a70", c2: "#a8a0cc", r: -6 }), "", `opacity="0.55"`)],
    ["corps", nuage(170, 1000, 720, 150, 14, N1) + navire(536, 856, 1.5, { ...f, c: "#6a5ab8", voile: "#a8a0cc", pavillon: "#c8566a", r: 3 }) + nuage(610, 1100, 640, 150, 19, N2) + nuage(90, 1130, 560, 140, 23, N2)],
    ["accessoire", nuage(360, 1240, 1000, 180, 31, N3) + `<rect y="1232" width="720" height="210" fill="#262b5e"/>` + roue(40, 1330, 200, "#2e346c", 0.8) + roue(250, 1400, 92, "#2e346c", 0.8) + roue(690, 1420, 150, "#2e346c", 0.6)],
    ["eclat", traits(["300,800 380,790 450,798", "60,860 160,850 240,856"], "#6a74a8", 3, 0.7)],
  );
}
