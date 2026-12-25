// Le ciel du paquet : dégradés, soleil, nuages en boules éclairées, lignes de vent, et les fonds de portrait.
import { T, aplat, cercle, courbe, decoupe, degrade, etincelle, forme, g, halo, hasard, ident, melange, place, rond, trait } from "./style.mjs";

/** Cumulus : des boules posées sur une base presque plate. c = [lumière, ombre, creux]. */
export function nuage(x, y, l, h, graine = 1, c = ["#ffffff", "#c3d8f6", "#9fbdea"], { base = 0.16, o = 1 } = {}) {
  const a = hasard(graine);
  const B = [];
  const n = Math.max(5, Math.round(l / h * 3.4));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), dome = Math.sin(Math.PI * (0.06 + 0.88 * t)) ** 0.8, r = h * (0.2 + 0.24 * dome * a(0.75, 1.2));
    B.push([x + (t - 0.5) * l * 0.86, y - r * 0.55 - dome * h * a(0.3, 0.62), r]);
    B.push([x + (t - 0.5) * l + a(-0.05, 0.05) * l, y - r * 0.35, r * 0.8]);
  }
  const id = ident("n");
  const boules = (k, dx, dy, f = () => true) => B.filter(f).map(([bx, by, r]) => `<circle cx="${Math.round(bx + dx * r)}" cy="${Math.round(by + dy * r)}" r="${Math.round(r * k * 10) / 10}"/>`).join("");
  const plat = `<rect x="${x - l * 0.52}" y="${y - h * base}" width="${l * 1.04}" height="${h * base}" rx="${h * base * 0.5}"/>`;
  return `<clipPath id="${id}">${boules(1, 0, 0)}${plat}</clipPath><g clip-path="url(#${id})"${o < 1 ? ` opacity="${o}"` : ""}><rect x="${x - l}" y="${y - h * 2}" width="${l * 2}" height="${h * 2.2}" fill="${c[1]}"/><g fill="${c[2]}"><rect x="${x - l}" y="${y - h * 0.13}" width="${l * 2}" height="${h}"/></g><g fill="${c[0]}">${boules(0.8, 0.3, -0.34)}</g><g fill="${c[1]}" opacity=".55">${boules(0.5, -0.1, 0.5, (b) => b[2] > h * 0.24)}</g></g>`;
}
/** Traînées fines, hautes dans le ciel. */
export const cirrus = (x, y, l, c = "#fff", o = 0.6, graine = 3) => {
  const a = hasard(graine);
  let s = "";
  for (let i = 0; i < 5; i++) { const w = l * a(0.4, 1), px = x + a(-0.3, 0.3) * l, py = y + (i - 2) * l * 0.045; s += aplat(`${px - w / 2},${py + l * 0.012}! ${px - w * 0.1},${py - l * 0.012} ${px + w / 2},${py - l * 0.03}! ${px + w * 0.05},${py + l * 0.008}`, c); }
  return g(s, "", `opacity="${o}"`);
};
/** Soleil avec son éblouissement, et les pastilles de reflet qui filent vers le bas gauche. */
export const soleil = (x, y, r, { c = "#fff6c8", rais = "#ffffff", reflets = true, vers = [-0.62, 0.78], n = 14, L = 520 } = {}) => {
  let s = "";
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.13, w = 0.045 + 0.05 * (i % 3), R = L * (i % 2 ? 1 : 0.7); s += `<path d="M${x},${y}L${Math.round(x + Math.cos(a - w) * R)},${Math.round(y + Math.sin(a - w) * R)}L${Math.round(x + Math.cos(a + w) * R)},${Math.round(y + Math.sin(a + w) * R)}Z"/>`; }
  const [d, u] = degrade([[0, rais, 0.3], [0.4, rais, 0.14], [1, rais, 0]], { radial: `gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${L}"` });
  const pastilles = reflets ? [[90, 9, 0.35], [170, 20, 0.22], [230, 7, 0.4], [330, 30, 0.16], [385, 11, 0.3]].map(([k, q, o]) => rond(x + vers[0] * k, y + vers[1] * k, q, c, o)).join("") : "";
  return halo(x, y, r * 5, c, 0.75) + `${d}<g fill="${u}">${s}</g>` + rond(x, y, r, "#fffdf0") + pastilles;
};
export const vent = (l, c = "#fff", o = 0.7, w = 3) => l.map((d, i) => { const id = i; return trait(d, c, w * (id % 2 ? 0.6 : 1), o); }).join("");
export const oiseaux = (x, y, s = 1, c = "#5a78b0") => place([[0, 0, 1], [22, -10, 0.7], [-20, -14, 0.6], [40, 6, 0.5]].map(([a, b, k]) => place(trait("-10,-3 -5,-7 0,0 5,-7 10,-3", c, 2.4), a, b, 0, k)).join(""), x, y, 0, s);

/** Ambiances : [haut, milieu, bas], nuages [lumière, ombre, creux], soleil. */
export const AIRS = {
  azur: { ciel: ["#1f7be0", "#5bb4f5", "#c9f0ff"], n: ["#ffffff", "#bfd9f8", "#97bdec"], s: "#fff7cf" },
  couchant: { ciel: ["#e2563f", "#ff9a4c", "#ffe3a0"], n: ["#fff2d6", "#ffb98a", "#e88a7c"], s: "#fff3b8" },
  orage: { ciel: ["#4a3aa8", "#7f6ee0", "#cfc4ff"], n: ["#cfd2ff", "#8f8ce2", "#6a63c4"], s: "#efeaff" },
  menthe: { ciel: ["#0fa396", "#5fd8bd", "#e2fbd6"], n: ["#ffffff", "#b4ebdd", "#86d0c6"], s: "#fffbd0" },
  jaune: { ciel: ["#f39a1c", "#ffcb45", "#fff4b8"], n: ["#fffdf0", "#ffdf9a", "#f3b768"], s: "#ffffff" },
  carmin: { ciel: ["#c22a58", "#f0657a", "#ffd1bd"], n: ["#fff0e8", "#ffaeb0", "#e57f98"], s: "#fff0c0" },
  acier: { ciel: ["#5d86b8", "#9fc0de", "#eef6fb"], n: ["#ffffff", "#c6d5e8", "#9db4d2"], s: "#fffdf0" },
  feuille: { ciel: ["#3c9fd0", "#9fdcc8", "#f0fbc8"], n: ["#ffffff", "#cdebd2", "#a0d2b4"], s: "#fffbd0" },
  nuit: { ciel: ["#2b2a86", "#5a51c4", "#b9a0f0"], n: ["#cdc6ff", "#8a80dc", "#645ac0"], s: "#fff5cf" },
  ambre: { ciel: ["#d9742e", "#f7b455", "#fff0c0"], n: ["#fffaf0", "#ffd3a0", "#eba878"], s: "#fff8d8" },
  rose: { ciel: ["#b95fd0", "#f59ad0", "#ffe6d8"], n: ["#fffafc", "#ffc9e4", "#e8a0d0"], s: "#fff6d0" },
  glace: { ciel: ["#2f8fc0", "#86d6e6", "#effdf8"], n: ["#ffffff", "#c4ebf0", "#96d0de"], s: "#fffbe0" },
  lilas: { ciel: ["#7a5cd0", "#c0a0f4", "#ffeef2"], n: ["#ffffff", "#e0d0fb", "#bda8ea"], s: "#fff6d8" },
  sauge: { ciel: ["#6b9a50", "#b9cf78", "#fbf3c0"], n: ["#fffef2", "#e4e3b0", "#c0c48c"], s: "#fffbd8" },
  brique: { ciel: ["#3f78b4", "#86b8de", "#ffe6cc"], n: ["#ffffff", "#d8d4e6", "#adb2d6"], s: "#fff4cc" },
};
export const fondCiel = (air, l = 512, h = 512) => { const a = AIRS[air] ?? air; const [d, u] = degrade([[0, a.ciel[0]], [0.55, a.ciel[1]], [1, a.ciel[2]]]); return `${d}<rect x="-2" y="-2" width="${l + 4}" height="${h + 4}" fill="${u}"/>`; };

/**
 * Fond de portrait : ciel, soleil en haut à droite, grands nuages en bas, et l'engin du personnage au loin.
 * elite : un disque de lumière et une couronne de rayons dorés, visibles même en tout petit.
 */
export function fondPortrait(air, { engin = "", elite = false, graine = 5, sol = [430, 418], s = [424, 74], extra = "", mer = true } = {}) {
  const a = AIRS[air];
  let svg = "";
  if (elite) { const [d, u] = degrade([[0, "#fffdf0"], [0.3, "#ffe88e"], [0.52, "#ffd257"], [0.62, "#fff3c4"], [0.72, a.ciel[2]], [0.86, a.ciel[1]], [1, a.ciel[0]]], { radial: 'gradientUnits="userSpaceOnUse" cx="256" cy="214" r="400"' }); svg += `${d}<rect x="-2" y="-2" width="516" height="516" fill="${u}"/>`; }
  else svg += fondCiel(air) + cirrus(150, 70, 260, "#fff", 0.45, graine);
  svg += elite
    ? g(Array.from({ length: 24 }, (_, i) => `<path d="M0,0L${i % 2 ? -13 : -26},-400L${i % 2 ? 13 : 26},-400Z" transform="rotate(${i * 15 + 4})" fill="#ffffff" opacity="${i % 2 ? 0.2 : 0.42}"/>`).join(""), "translate(256 214)") + cercle(256, 214, 196, "#fff6cc", 5, 0.95) + cercle(256, 214, 212, "#ffcf4a", 3, 0.9)
    : soleil(s[0], s[1], 24, { c: a.s });
  svg += engin + extra;
  if (mer) svg += nuage(70, sol[0], 330, 130, graine, a.n) + nuage(450, sol[1], 300, 150, graine + 3, a.n) + nuage(256, 540, 700, 150, graine + 7, a.n);
  return svg;
}
export { T, courbe, decoupe, etincelle, forme, melange };
