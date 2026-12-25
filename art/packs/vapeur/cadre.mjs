// Le cadre : une conduite de cuivre en couronne, brides de laiton, émaux sarcelle ; elle cède peu à peu.
import { G, alea, aplat, boulon, coup, gouache, ligne, lueur, manometre, masse, pose, rouage, vapeur, vers } from "./style.mjs";

const C = 256;
const pt = (r, a) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
const arc = (r, a, b, n = 9) => Array.from({ length: n }, (_, i) => pt(r, a + ((b - a) * i) / (n - 1)));
const secteur = (r1, r2, a, b, n = 7) => [...arc(r2, a, b, n), ...arc(r1, b, a, n)].map(([x, y], i) => (i % n === 0 || i % n === n - 1 ? [x, y, 1] : [x, y]));
const PAS = Math.PI / 4;

// Dégâts par bande : segments absents, de travers, fêlures.
const ETATS = {
  intact: { absents: [], devies: {}, felures: [], g: G.cuivre, email: G.sarcelle },
  raye: { absents: [], devies: {}, felures: [], g: vers(G.cuivre, "#8a6a60", 0.34), email: vers(G.sarcelle, "#4a7080", 0.25) },
  brise: { absents: [6], devies: { 1: [4, 3] }, felures: [0, 2, 3, 5], g: vers(G.cuivre, "#7a5a5c", 0.32), email: vers(G.sarcelle, "#3c5468", 0.3) },
  grave: { absents: [6, 1], devies: { 0: [7, -5], 3: [-7, 6], 5: [-6, -6], 7: [5, 6] }, felures: [0, 2, 3, 4, 5, 7], g: vers(G.cuivre, "#5a2f3c", 0.46), email: vers(G.sarcelle, "#3a2f48", 0.5) },
};

export const frame = ({ band, tier }) => {
  const e = ETATS[band];
  const h = alea(77);
  const orne = tier === "orne";
  const grave = band === "grave";
  const laiton = band === "intact" ? G.laiton : vers(G.laiton, "#8a6a58", { raye: 0.2, brise: 0.25, grave: 0.4 }[band]);
  const angle = (i) => i * PAS - Math.PI / 2 - PAS / 2;
  let fond = "";
  let corps = "";
  // Là où la conduite manque : l'âme de fonte, la braise si tout lâche.
  for (const i of e.absents) {
    const [a, b] = [angle(i), angle(i) + PAS];
    if (grave) fond += `<path d="M${pt(229, a)}A229 229 0 0 1 ${pt(229, b)}" fill="none" stroke="#ff4a2c" stroke-width="30" opacity=".5"/>` + arc(229, a, b, 5).map(([x, y]) => lueur(x, y, 27, "#ff5a30", 0.9)).join("");
    corps += ligne(arc(219, a, b), "#33405c", 6) + ligne(arc(236, a + 0.1, b - 0.16), "#33405c", 4) + ligne(arc(219, a, b), grave ? "#ff8a4a" : "#7f93a8", 2);
  }
  if (orne) for (let k = 0; k < 48; k += 1) { const a = (k / 48) * 2 * Math.PI + 0.065; const i = Math.floor((((a + Math.PI / 2 + PAS / 2) / PAS) % 8 + 8) % 8); if (!e.absents.includes(i) && !(band !== "intact" && k % (grave ? 5 : 11) === 3)) corps += masse(secteur(238, 254, a - 0.036, a + 0.036, 2), laiton, { plat: 1, w: 4 }); }
  for (let i = 0; i < 8; i += 1) {
    if (e.absents.includes(i)) continue;
    const [a, b] = [angle(i), angle(i) + PAS];
    const m = (a + b) / 2;
    const [dr, da] = e.devies[i] ?? [0, 0];
    const [cx, cy] = pt(229, m);
    corps += pose(() => {
      const L = (l) => l.map(([x, y, c]) => (c ? [x - cx, y - cy, c] : [x - cx, y - cy]));
      let s = masse(L(secteur(213, 245, a + 0.01, b - 0.01, 9)), e.g, { r: 16, contraste: 1.35, biseau: 3, w: 6 }) + ligne(L(arc(234, a + 0.04, b - 0.04)), e.g[4], 3.6, grave ? 0.35 : 0.75) + ligne(L(arc(214.5, a + 0.01, b - 0.01)), laiton[2], 3.4) + ligne(L(arc(216.6, a + 0.01, b - 0.01)), laiton[0], 1.6, 0.7) + ligne(L(arc(244, a + 0.01, b - 0.01)), laiton[1], 3);
      // Cartouche d'émail au milieu du segment.
      s += masse(L(secteur(220, 239, m - 0.2, m + 0.2, 7)), laiton, { plat: 0.7, biseau: 2, w: 4 }) + masse(L(secteur(223, 236, m - 0.175, m + 0.175, 7)), e.email, { plat: 0.7, contraste: 1.3, w: 4 }) + ligne(L(arc(233, m - 0.14, m + 0.04)), "#f0fff0", 2.4, grave ? 0.25 : 0.8);
      if (e.felures.includes(i)) {
        const q = m + (i % 2 ? 0.12 : -0.1);
        const z = [pt(246, q - 0.03), pt(238, q + 0.025), pt(231, q - 0.02), pt(223, q + 0.03), pt(212, q)].map(([x, y]) => [x, y, 1]);
        s += ligne(L(z), "#2a1c30", grave ? 8 : 6) + ligne(L(z), grave ? "#ff6a3a" : "#120f22", grave ? 3.4 : 2) + ligne(L([pt(231, q - 0.02), pt(228, q + 0.09), pt(234, q + 0.13)]), "#2a1c30", 3.6);
      }
      if (band === "raye" || band === "brise") for (let k = 0; k < 3; k += 1) { const q = a + 0.1 + h() * 0.5; s += coup(L([pt(243, q), pt(229, q + 0.04), pt(216, q + 0.09)]), 6.4, "#fff8e8", 1) + coup(L([pt(243, q + 0.016), pt(229, q + 0.056), pt(216, q + 0.106)]), 3.4, "#3a2030", 0.9); }
      return s;
    }, { x: cx, y: cy, r: da }).replace(/^<g/, `<g data-i="${i}"`);
    if (dr) { const [vx, vy] = [Math.cos(m) * dr * 0.5, Math.sin(m) * dr * 0.5]; corps = corps.replace(new RegExp(`<g data-i="${i}" transform="translate\\(([-\\d.]+)[ ,]([-\\d.]+)\\)`), (_, x, y) => `<g transform="translate(${(+x + vx).toFixed(1)} ${(+y + vy).toFixed(1)})`); }
    corps = corps.replace(` data-i="${i}"`, "");
  }
  // Un éclat franc dans la bande rayée.
  if (band === "raye") {
    const z = [[249, 0.4], [234, 0.44], [240, 0.52], [221, 0.6], [231, 0.68], [224, 0.76], [238, 0.82], [249, 0.88]].map(([r, a]) => [...pt(r, a), 1]);
    corps += aplat(z, "#2a1c38") + ligne(z, "#ffe2b8", 2.6);
  }
  // Brides boulonnées aux jonctions.
  for (let i = 0; i < 8; i += 1) {
    const voisin = [i, (i + 7) % 8].filter((k) => e.absents.includes(k)).length;
    if (grave && voisin && i % 2) continue;
    const a = angle(i);
    const [x, y] = pt(229, a);
    corps += pose(() => masse([[-8, -18, 1], [8, -18, 1], [8, 17, 1], [-8, 17, 1]], laiton, { plat: 0.4, contraste: 1.4, biseau: 3, w: 5 }) + boulon(0, -10, 3.6, G.cuivre) + boulon(0, 9, 3.6, G.cuivre), { x, y, r: (a * 180) / Math.PI + 90 + (grave && i % 3 === 0 ? 14 : 0) });
  }
  if (orne) {
    // Rouages d'épaule, couronne de laiton, manomètre dont l'aiguille s'affole.
    corps += (grave ? [3] : band === "brise" ? [1, 3] : [1, 3, 5, 7]).map((k) => { const [x, y] = pt(233, (k * Math.PI) / 4); return rouage(x, y, 21, { dents: 10, g: laiton }) + boulon(x, y, 5, G.sarcelle); }).join("");
    corps += pose(() => masse([[-46, 21, 1], [-52, -14, 1], [-27, 3, 1], [-15, -20, 1], [0, -2, 1], [15, -20, 1], [27, 3, 1], [52, -14, 1], [46, 21, 1]], laiton, { plat: 0.5, contraste: 1.35, biseau: 4, w: 6 }) + [[-24, 11], [0, 9], [24, 11]].map(([x, y]) => boulon(x, y, 5.4, k(band))).join("") + (band === "brise" || grave ? ligne([[-15, -20, 1], [-9, -4, 1], [-16, 8, 1], [-10, 21, 1]], grave ? "#ff6a3a" : "#2a1c30", 4) : ""), { x: C, y: 23, r: grave ? 5 : 0 });
    corps += manometre(C, 484, 23, { aiguille: { intact: -30, raye: 20, brise: 75, grave: 125 }[band], g: laiton });
  }
  if (grave) corps += lueur(...pt(229, 2.2), 30, "#ff5a30", 0.75) + lueur(...pt(229, -0.5), 30, "#ff5a30", 0.75) + lueur(...pt(229, 1.2), 26, "#ff5a30", 0.6);
  const [vx, vy] = pt(234, angle(6) + 0.1);
  const fuite = band === "brise" || grave ? vapeur([[vx, vy, 10], [vx - 8, vy - 10, 8], [vx - 2, vy + 9, 7]], { voile: 0, o: 0.9 }) : "";
  // Rien ne déborde dans le trou.
  return [{
    id: "corps",
    defs: `<mask id="c-m" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><circle cx="256" cy="256" r="256" fill="#fff"/><circle cx="256" cy="256" r="212" fill="#000"/></mask>`,
    svg: `<g mask="url(#c-m)">${fond}${gouache("g-corps", corps + fuite, { tremble: 3, strie: 0.12 })}</g>`,
  }];
};
const k = (band) => (band === "grave" ? ["#7a1f2c", "#c8372c", "#ff6a3a", "#ffa86a", "#ffe0b0"] : G.sarcelle);

