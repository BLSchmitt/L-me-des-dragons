// Le fond d'écran : un grand vitrail de crépuscule, calme, qui passe derrière toute l'interface.
import { vitrail, lueur, melange, nuee, dragon, dents, secteur, rond, poly, polaire, teinter } from "./style.mjs";

export function backdrop() {
  const [w, h] = [720, 1440];
  const d = vitrail({ w, h, lumiere: [420, 300, 1500] });
  const L = d.calque("fond");
  // Ciel : grands arcs concentriques autour d'une lune basse, comme un cadran immense
  const [cx, cy] = [470, 560];
  const teintes = (k) => [[0, melange("#8FA9E6", "#5670BC", k)], [0.28, melange("#5C78C6", "#3C5096", k)], [0.6, melange("#4A5AA6", "#333F80", k)], [1, "#28315F"]];
  const ciel = (k) => lueur(cx, cy, 1000, teintes(k));
  const couchant = (k) => lueur(cx, 1240, 620, [[0, melange("#D79CC0", "#A874B0", k)], [0.42, melange("#8470B8", "#6A5CA6", k)], [1, melange("#4E5CAA", "#38478C", k)]]);
  L.verre(`M0 0L${w} 0L${w} ${h}L0 ${h}Z`, ciel(0.2), { plomb: 0 });
  // Grands arcs autour de la lune, comme un cadran immense ; les plus bas prennent la couleur du couchant
  [1000, 800, 620, 455, 310].forEach((r, i) => {
    const n = [16, 14, 12, 10, 8][i];
    for (let k = 0; k < n; k += 1) {
      const a = (k * 360) / n + i * 9;
      const [, my] = polaire(cx, cy, r - 90, a + 180 / n);
      const t = ((k * 5 + i * 3) % 7) / 8;
      if (my > -60 && my < 1420) L.verre(secteur(cx, cy, r - 210, r, a, a + 360 / n), my > 860 ? couchant(t) : ciel(t), { plomb: 3.5, doux: true });
    }
  });
  L.cercle(cx, cy, 152, lueur(cx, cy, 170, [[0, "#DCE8FF"], [0.6, "#AFC6F4"], [1, "#7F9DDE"]]), { plomb: 3.5, doux: true });
  // Le grand rouage, à peine visible, tourne devant la lune
  L.verre(dents(cx, cy, 206, 22, 24) + rond(cx, cy, 168), teinter("laiton", "#5670BC", 0.66), { plomb: 3.5, doux: true, troue: true });
  for (let i = 0; i < 6; i += 1) L.verre(secteur(cx, cy, 34, 170, i * 60 - 4 + 14, i * 60 + 4 + 14), teinter("laiton", "#5670BC", 0.66), { plomb: 3, doux: true });
  L.cercle(cx, cy, 34, teinter("laiton", "#5670BC", 0.6), { plomb: 3.5, doux: true });

  const n = d.calque("accessoire");
  const brume = (k) => teinter("orage", "#5566B0", k);
  nuee(n, 60, 372, 170, 56, brume(0.5), { bosses: 9, plomb: 4 });
  nuee(n, 690, 806, 180, 62, brume(0.5), { bosses: 9, tour: 12, plomb: 4 });
  nuee(n, 96, 962, 210, 66, teinter("orage", "#8470B8", 0.6), { bosses: 10, tour: 5, plomb: 4 });

  dragon(d.calque("corps"), { x: 330, y: 640, s: 1.06, r: -6, couleur: teinter("turquoise", "#33508F", 0.5), aile: teinter("amethyste", "#3A4A8C", 0.5), ventre: teinter("miel", "#5670BC", 0.5), plomb: 4 });

  // Montagnes taillées à facettes
  const m = d.calque("tenue");
  const cime = (pts, clair, fonce) => {
    const base = 1470;
    for (let i = 1; i < pts.length - 1; i += 2) {
      const [g, s2, dr] = [pts[i - 1], pts[i], pts[i + 1]];
      const q = [s2[0] + (dr[0] - s2[0]) * 0.18, s2[1] + (base - s2[1]) * 0.42];
      m.verre(poly([g, s2, q, [q[0] - 24, base], [g[0], base]]), clair, { plomb: 3.5, v: 0 });
      m.verre(poly([s2, dr, [dr[0], base], [q[0] - 24, base], q]), fonce, { plomb: 3.5, v: 1 });
    }
  };
  cime([[-60, 1240], [70, 1090], [170, 1230], [290, 1040], [420, 1220], [540, 1100], [650, 1210], [730, 1120], [800, 1230]], ["#7C78BE", "#5E5FA8", "#444C90"], ["#5F62AC", "#474F94", "#363F7C"]);
  cime([[-40, 1330], [150, 1210], [330, 1340], [470, 1230], [610, 1330], [710, 1260], [800, 1340]], ["#4E5EA6", "#3E4D90", "#2F3C74"], ["#3D4C8E", "#313E78", "#273262"]);
  // Voile : tout s'apaise pour laisser parler l'interface
  const v = d.calque("eclat");
  v.def('<linearGradient id="evo" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1E2750" stop-opacity=".6"/><stop offset=".4" stop-color="#263468" stop-opacity=".5"/><stop offset="1" stop-color="#1B2348" stop-opacity=".66"/></linearGradient>');
  let etoiles = "";
  for (let i = 0; i < 46; i += 1) etoiles += rond((i * 263 + 71) % 720, (i * 397 + 53) % 1040, 1.1 + (i % 4) * 0.55);
  v.peint(`<path d="M0 0H${w}V${h}H0Z" fill="url(#evo)"/><path d="${etoiles}" fill="#DCE8FF" opacity=".6"/>`);
  return d.calques();
}
