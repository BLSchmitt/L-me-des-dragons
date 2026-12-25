// L'établi des décors : ce que les huit scènes de scenes/ partagent.
// Le téléphone tenu droit ne montre que la bande x = 358 à 602 : ce qui raconte le lieu y tient, au-dessus de y = 260 ;
// le sol commence avant y = 370, et ses grands panneaux calmes laissent la place aux personnages et au titre.
import { lisse, poly, plis, nuance, meche } from "../style.mjs";
import { ici } from "../foes/etabli.mjs";

/** Sol en grands panneaux calmes : crete = points du haut, couleurs = du plus loin au plus proche. */
export function terrain(L, crete, couleurs, { bas = [402, 446, 500], plomb = 6, pli = 4 } = {}) {
  const pts = crete.map(([x, y], i) => (i === 0 || i === crete.length - 1 ? [x, y, 1] : [x, y]));
  return plis(
    L,
    lisse([...pts, [980, 560, 1], [-20, 560, 1]]),
    bas.map((y, i) => (i % 2 ? [[-20, y], [300, y - 16], [640, y + 4], [980, y - 12]] : [[-20, y], [240, y - 10], [520, y + 2], [760, y - 8], [980, y + 2]])),
    couleurs,
    { sens: "bas", plomb, pli },
  );
}
/** Une chaîne au loin (collines, dunes, falaises) : crete, puis des coupures obliques [x haut, x bas]. */
export function chaine(L, crete, coupes, couleurs, { bas = 420, plomb = 5, pli = 3, anguleux = false } = {}) {
  const pts = [...crete, [980, bas, 1], [-20, bas, 1]].map(([x, y, a]) => [x, y, anguleux || a || x < 0 || x >= 980 ? 1 : 0]);
  const h = Math.min(...crete.map((p) => p[1])) - 20;
  return plis(L, anguleux ? poly(pts) : lisse(pts), coupes.map(([a, b]) => [[a, h], [b, bas + 10]]), couleurs, { sens: "droite", plomb, pli, doux: true });
}
/** Un sapin en trois jupes : x;y = pied. */
export function sapin(L, x, y, h, couleur = "emeraude", { plomb = 5, etages = 3 } = {}) {
  const l = h * 0.34;
  L.verre(poly([[x - h * 0.045, y - h * 0.2], [x + h * 0.045, y - h * 0.2], [x + h * 0.055, y], [x - h * 0.055, y]]), "bois", { plomb: plomb * 0.8, v: 1 });
  for (let i = 0; i < etages; i += 1) {
    const [b, t, w] = [y - h * (0.14 + i * 0.25), y - h * (0.6 + i * (0.4 / (etages - 1))), l * (1 - i * 0.26)];
    L.verre(lisse([[x, t, 1], [x + w * 0.4, (b + t) / 2], [x + w, b, 1], [x, b + h * 0.045], [x - w, b, 1], [x - w * 0.4, (b + t) / 2]]), nuance(couleur, i * 0.12 - 0.08), { plomb, v: i % 2 });
  }
  return L;
}
/** Une tente rapiécée : x;y = milieu du bas. */
export function tente(L, x, y, l, h, toile, { plomb = 5 } = {}) {
  const q = ici({ x, y, s: l / 100, sy: h / 100 });
  L.verre(q(poly([[-4, -100], [-10, -116], [-4, -118], [2, -104], [8, -120], [13, -117], [6, -98]])), "bois", { plomb: plomb * 0.7, v: 0 });
  L.verre(q(lisse([[0, -100, 1], [-18, -46], [-52, 0, 1], [18, 0, 1]])), toile, { plomb, v: 0 });
  L.verre(q(lisse([[0, -100, 1], [26, -48], [58, -6, 1], [18, 0, 1]])), nuance(toile, -0.25), { plomb, v: 1 });
  L.verre(q(lisse([[-8, -52, 1], [-26, 0, 1], [4, 0, 1]])), ["#7A4A6A", "#4F2D52", "#38204A"], { plomb: plomb * 0.7, v: 0 });
  return L;
}
/** Fenêtre allumée, à petits bois. */
export function fenetre(L, x, y, l, h, { ronde = true, couleur = "soleil", plomb = 3.5 } = {}) {
  L.verre(ronde ? lisse([[x - l / 2, y + h / 2, 1], [x - l / 2, y - h * 0.16, 1], [x, y - h / 2], [x + l / 2, y - h * 0.16, 1], [x + l / 2, y + h / 2, 1]]) : poly([[x - l / 2, y - h / 2], [x + l / 2, y - h / 2], [x + l / 2, y + h / 2], [x - l / 2, y + h / 2]]), couleur, { plomb, v: 0 });
  return L;
}
export const croisees = (L, fs, l = 2.4) => L.trait(fs.map(([x, y, w, h]) => `M${x} ${y - h / 2 + 1}L${x} ${y + h / 2}M${x - w / 2} ${y + 1}L${x + w / 2} ${y + 1}`).join(""), { l });
/** Lueur ronde et douce, peinte (vitres, lucioles, lune). Tous les points d'un même appel partagent un seul dégradé. */
export function lueurs(L, pts, couleur = "#FFF1A8", op = 0.8, id = "lu") {
  L.def(`<radialGradient id="${L.id}${id}"><stop stop-color="${couleur}" stop-opacity="${op}"/><stop offset=".45" stop-color="${couleur}" stop-opacity="${Math.round(op * 40) / 100}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0"/></radialGradient>`);
  return L.peint(pts.map(([x, y, r, ry = r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${L.id}${id})"/>`).join(""));
}
/** Rideau de pluie : traits fins et clairs, peints d'un coup. */
export function pluie(L, n, { x0 = 0, x1 = 960, y0 = 0, y1 = 380, l = 34, pente = 0.32, op = 0.5, graine = 7 } = {}) {
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const a = Math.sin((i + 1) * 12.9898 * graine) * 43758.5453;
    const b = Math.sin((i + 1) * 78.233 * graine) * 12543.123;
    const x = Math.round(x0 + (a - Math.floor(a)) * (x1 - x0));
    const y = Math.round(y0 + (b - Math.floor(b)) * (y1 - y0));
    const h = Math.round(l * (0.7 + ((i * 37) % 10) / 16));
    d += `M${x} ${y}L${Math.round(x - h * pente)} ${y + h}`;
  }
  return L.peint(`<path d="${d}" fill="none" stroke="#F4FBFF" stroke-width="2.6" stroke-linecap="round" opacity="${op}"/>`);
}
/** Palme : une nervure et ses folioles d'un seul tenant. */
export const palme = (L, a, c, b, l, couleur, { plomb = 5 } = {}) => {
  L.verre(meche(a, c, b, l, 1.3), couleur, { plomb, v: 0 });
  L.trait(`M${a.join(" ")}Q${c.join(" ")} ${b.join(" ")}`, { l: plomb * 0.55 });
};
