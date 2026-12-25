// Le cadre des portraits : un anneau de verres sertis entre deux cercles de laiton.
// Il raconte les points de vie : turquoise et entier, puis feuille et rayé, puis ambre et fendu, puis rubis en morceaux.
import { vitrail, secteur, polaire, pose, poly, rond, dents, felures, goutte, TRAIT } from "./style.mjs";

const C = 256;
const N = 24; // verres de l'anneau
const PAS = 360 / N;

const ETATS = {
  intact: { verres: [["#A8F6EE", "#2FC6C2", "#128A98"], ["#B4F5CC", "#2DBE84", "#128060"]], manque: [], fentes: [], rayures: 0 },
  raye: { verres: ["feuille", ["#F6F7A0", "#D3DB4C", "#93A52E"]], ternes: [3, 4, 14, 20], manque: [], eclat: 4, fentes: [58], rayures: 5 },
  brise: { verres: [["#FFD98A", "#FFAE3D", "#E07A1E"], ["#FFC27A", "#F58A2C", "#C2571A"]], manque: [[44, 70], [196, 206]], fentes: [18, 96, 152, 226, 268, 318], rayures: 2 },
  grave: { verres: ["rubis", ["#FF9C8A", "#EE4A48", "#A3243F"]], manque: [[28, 62], [132, 154], [226, 262], [318, 332]], fentes: [12, 84, 110, 176, 200, 286, 346], rayures: 0 },
};

export function frame({ band = "intact", tier = "simple" } = {}) {
  const e = ETATS[band];
  const orne = tier === "orne";
  const d = vitrail({ lumiere: [200, 60, 900] });
  const a = d.calque("aura");
  if (band === "grave") {
    a.def('<radialGradient id="uro" gradientUnits="userSpaceOnUse" cx="256" cy="256" r="256"><stop offset=".828" stop-color="#FF5A4A" stop-opacity=".95"/><stop offset=".9" stop-color="#FF3B3B" stop-opacity=".6"/><stop offset="1" stop-color="#FF3B3B" stop-opacity="0"/></radialGradient>');
    a.peint(`<path d="${rond(C, C, 256)}${rond(C, C, 212)}" fill="url(#uro)" fill-rule="evenodd"/>`);
  }
  const L = d.calque("corps");
  const dedans = (x) => e.manque.some(([u, v]) => x > u && x < v);
  // Portions d'anneau qui tiennent encore
  const restes = [];
  if (e.manque.length === 0) restes.push([0, 360]);
  else e.manque.forEach(([, fin], i) => restes.push([fin, i + 1 < e.manque.length ? e.manque[i + 1][0] : e.manque[0][0] + 360]));

  if (orne) {
    // dents de rouage au dehors, là où l'anneau tient
    for (let i = 0; i < 24; i += 1) {
      const x = i * 15;
      if (!dedans(x) && !dedans(x - 4) && !dedans(x + 4)) L.verre(pose("M-15 2L-10 -12L10 -12L15 2Z", { ...xy(polaire(C, C, 243, x)), r: x }), "miel", { plomb: 4, v: 0 });
    }
  }
  for (const [u, v] of restes) {
    const plein = v - u === 360;
    if (plein) L.verre(rond(C, C, 246) + rond(C, C, 212), "laiton", { plomb: 5, v: 0, troue: true });
    else L.verre(secteur(C, C, 212, 246, u, v), "laiton", { plomb: 5, v: 0 });
  }
  // Les verres
  for (let i = 0; i < N; i += 1) {
    const [u, v] = [i * PAS + 0.6, (i + 1) * PAS - 0.6];
    const coupe = e.manque.find(([m, n]) => v > m && u < n);
    const couleur = e.ternes?.includes(i) ? "miel" : e.verres[i % 2];
    if (!coupe) {
      if (e.eclat === i) {
        // un éclat : le coin du verre a sauté
        L.verre(poly([polaire(C, C, 217, u), polaire(C, C, 242, u), polaire(C, C, 242, u + 5), polaire(C, C, 229, u + 7), polaire(C, C, 231, u + 10), polaire(C, C, 217, v)]), couleur, { plomb: 3.5, v: 2 });
      } else L.verre(secteur(C, C, 217, 242, u, v), couleur, { plomb: 3, v: i % 4 });
      continue;
    }
    // un verre entamé garde un tesson pointu au bord du vide
    const [m, n] = coupe;
    if (u < m && m - u > 3) L.verre(poly([polaire(C, C, 217, u), polaire(C, C, 242, u), polaire(C, C, 242, m - 1), polaire(C, C, 229, m + 3), polaire(C, C, 217, m - 4)]), couleur, { plomb: 3.5, v: 0 });
    if (v > n && v - n > 3) L.verre(poly([polaire(C, C, 242, v), polaire(C, C, 217, v), polaire(C, C, 217, n + 1), polaire(C, C, 230, n - 3), polaire(C, C, 242, n + 4)]), couleur, { plomb: 3.5, v: 0 });
  }
  // Éclats qui se détachent dans les vides
  e.manque.forEach(([m, n], i) => {
    const c = (m + n) / 2;
    const f = (r, da) => polaire(C, C, r, c + da);
    L.verre(poly([f(222, -3.4), f(243, -1), f(236, 3.2), f(219, 1.6)]), e.verres[i % 2], { plomb: 3.5, v: 0 });
    if (n - m > 20) {
      L.verre(poly([f(230, -11), f(247, -9), f(234, -6)]), "laiton", { plomb: 3, v: 0 });
      L.verre(poly([f(218, 7), f(233, 9), f(221, 12)]), e.verres[1], { plomb: 3, v: 0 });
    }
  });

  if (orne) {
    // Aiguilles d'horloge aux quarts, montre en bas, couronne en haut
    for (const x of [90, 270]) if (!dedans(x)) L.verre(pose("M0 -26L13 0L0 21L-13 0Z", { ...xy(polaire(C, C, 230, x)), r: x }), "soleil", { plomb: 4, v: 0 });
    const bas = polaire(C, C, 232, 180);
    L.cercle(bas[0], bas[1], 22.5, "laiton", { plomb: 5, v: 0 });
    L.cercle(bas[0], bas[1], 16, "lin", { plomb: 3, v: 2 });
    L.peint(`<path d="M${bas[0]} ${bas[1]}L${bas[0]} ${bas[1] - 10}M${bas[0]} ${bas[1]}L${bas[0] + 7} ${bas[1] + 3}" stroke="${TRAIT}" stroke-width="3.2" stroke-linecap="round"/>`);
    const T = (x) => pose(x, { x: C, y: 40 });
    L.verre(T("M-54 13L-64 -24L-34 -8L-20 -36L0 -10L20 -36L34 -8L64 -24L54 13Q0 -4 -54 13Z"), band === "grave" ? "cuivre" : "miel", { plomb: 5, v: 0 });
    for (const k of [-1, 1]) L.cercle(C + k * 34, 40, 5, e.verres[1], { plomb: 2.5, v: 0 });
    L.verre(goutte(C, 31, 26), e.verres[0], { plomb: 3, v: 0 });
  }

  // Fentes et rayures
  const lignes = e.fentes.map((x, i) => [polaire(C, C, 247, x - 2), polaire(C, C, 236, x + (i % 2 ? 2.4 : -1)), polaire(C, C, 226, x + (i % 2 ? -1.6 : 2.6)), polaire(C, C, 212, x + 1)]);
  if (lignes.length) felures(L, lignes, { l: band === "raye" ? 2 : 3.4 });
  if (e.rayures) {
    let r = "";
    for (let i = 0; i < e.rayures; i += 1) {
      const x = [28, 118, 196, 246, 300][i];
      for (const k of [0, 2.6, 5]) {
        const [p, q] = [polaire(C, C, 241, x + k), polaire(C, C, 217 + k, x + k + 5)];
        r += `M${p.map((v) => v.toFixed(1)).join(" ")}L${q.map((v) => v.toFixed(1)).join(" ")}`;
      }
    }
    L.peint(`<path d="${r}" stroke="${TRAIT}" stroke-width="2.6" stroke-opacity=".55" transform="translate(1 1.4)"/><path d="${r}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`);
  }
  return d.calques();
}
const xy = ([x, y]) => ({ x, y });
