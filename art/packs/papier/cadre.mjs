// Le cadre des portraits : la minuterie d'une montre, en papier crème et laiton. Il s'abîme avec les points de vie :
// intact (lumineux) → rayé (terni, un éclat) → brisé (rose éteint, une pièce manque) → grave (prune, morceaux de travers, lueur rouge).
import { P, calques, clair, collage, disque, feuille, fuseau, goutte, halo, poser, rivet, sombre, volume } from "./style.mjs";

const C = 256;
const n = (v) => Math.round(v * 10) / 10;
const at = (r, a) => `${n(C + Math.cos(a) * r)} ${n(C + Math.sin(a) * r)}`;
const RAD = Math.PI / 180;

/** Un morceau d'anneau, du rayon r1 au rayon r2, de l'angle a à b (degrés), aux bouts déchirés. */
function arc(r1, r2, a, b, dent = 2.2) {
  if (b - a >= 360) return disque(C, C, r2) + disque(C, C, r1);
  const zig = (angle, s) => [0.2, 0.45, 0.7].map((t, i) => at(r1 + (r2 - r1) * t, (angle + (i % 2 ? -1 : 1) * dent * s) * RAD));
  const long = b - a > 180 ? 1 : 0;
  return `M${at(r1, a * RAD)}L${zig(a, 1).join("L")}L${at(r2, a * RAD)}A${r2} ${r2} 0 ${long} 1 ${at(r2, b * RAD)}L${zig(b, 1).reverse().join("L")}L${at(r1, b * RAD)}A${r1} ${r1} 0 ${long} 0 ${at(r1, a * RAD)}Z`;
}

// Chaque bande : la couleur du papier et ses morceaux { de, a, dx, dy, tour }.
const BANDES = {
  intact: { papier: "#ffe7bd", laiton: "#dfae58", morceaux: [{ de: 0, a: 360 }] },
  raye: { papier: "#dcb9a4", laiton: "#b98d5c", morceaux: [{ de: -38, a: 296 }], pont: [-64, -38] },
  brise: { papier: "#c9a3b4", laiton: "#a9835f", morceaux: [{ de: -26, a: 74, dx: 2, dy: 1 }, { de: 78, a: 196, dx: -1, dy: 3, tour: 1.2 }, { de: 200, a: 298, dx: -2, dy: -2 }] },
  grave: {
    papier: "#8f6488", laiton: "#8c6660",
    morceaux: [{ de: -34, a: 14, dx: 4, dy: -2, tour: 2 }, { de: 24, a: 70, dx: 3, dy: 5, tour: -2.5 }, { de: 82, a: 128, dx: -2, dy: 5, tour: 3 }, { de: 134, a: 176, dx: -5, dy: 1, tour: -2 }, { de: 194, a: 242, dx: -3, dy: -3, tour: 2.5 }, { de: 252, a: 296, dx: 1, dy: -4, tour: -3 }],
  },
};

export function frame({ band = "intact", tier = "simple" } = {}) {
  const b = BANDES[band];
  const orne = tier === "orne";
  const bouge = ({ dx = 0, dy = 0, tour = 0 }, contenu) => `<g transform="translate(${dx} ${dy}) rotate(${tour} ${C} ${C})">${contenu}</g>`;
  const [r1, r2] = orne ? [212, 243] : [212, 245];

  const morceau = (m) => {
    const plein = m.a - m.de >= 360;
    const sous = plein ? "" : arc(r1 + 2.5, r2 - 2.5, m.de - 1.4, m.a + 1.4, 1.6); // la fibre blanche des bouts déchirés
    const pont = b.pont && !plein ? arc(r1, r1 + 12, b.pont[0] - 2, b.pont[1] + 2, 0) : "";
    // les dents de rouage du rang orné
    let dents = "";
    if (orne) {
      for (let d = Math.ceil((m.de + 3) / 12) * 12; d < m.a - (plein ? 0 : 3); d += 12) dents += `M${at(238, (d - 3.4) * RAD)}L${at(255, (d - 2.2) * RAD)}L${at(255, (d + 2.2) * RAD)}L${at(238, (d + 3.4) * RAD)}Z`;
      dents = collage(`<path d="${dents}" fill="${b.laiton}"/><path d="${arc(236, 247.5, m.de, m.a, 0)}" fill="${b.laiton}" fill-rule="evenodd"/>`, 2);
    }
    // la minuterie : un trait par minute, un gros toutes les cinq
    let minutes = "";
    let heures = "";
    for (let d = Math.ceil((m.de + 3) / 6) * 6; d < m.a - (plein ? 0 : 2); d += 6) {
      if (d % 30 === 0) heures += disque(C + Math.cos(d * RAD) * 229, C + Math.sin(d * RAD) * 229, 4.6);
      else minutes += `M${at(225, d * RAD)}L${at(233, d * RAD)}`;
    }
    return bouge(
      m,
      dents +
        (sous && feuille(sous, "#fff8ea", 2)) +
        collage(`<path d="${plein ? arc(r1, r2, 0, 360) : arc(r1, r2, m.de, m.a, 1.6)}" fill="${sombre(b.papier, 0.2)}" fill-rule="evenodd"/>${pont && `<path d="${pont}" fill="${sombre(b.papier, 0.2)}"/>`}`, plein ? 2 : 1) +
        feuille(plein ? arc(217, r2 - 4, 0, 360) : arc(217, r2 - 4, m.de + 0.6, m.a - 0.6, 1.6), b.papier, 1) +
        `<path d="${minutes}" stroke="${sombre(b.laiton, 0.25)}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` + feuille(heures, b.laiton, 1) +
        `<path d="${m.a - m.de >= 360 ? disque(C, C, 214) : `M${at(214, m.de * RAD)}A214 214 0 ${m.a - m.de > 180 ? 1 : 0} 1 ${at(214, m.a * RAD)}`}" fill="none" stroke="${b.laiton}" stroke-width="4"/>`,
    );
  };

  // rayures : la fibre claire, avec un liseré d'ombre
  const griffe = (d, l, e = 7) => {
    const [x, y] = [C + Math.cos(d * RAD) * 229, C + Math.sin(d * RAD) * 229];
    const a = (d + 52) * RAD;
    const p = (s) => [x + Math.cos(a) * l * s, y + Math.sin(a) * l * s];
    return `<path d="${fuseau(p(-1)[0] + 1.5, p(-1)[1] + 2, p(1)[0] + 1.5, p(1)[1] + 2, e, 2)}" fill="${sombre(b.papier, 0.55)}"/><path d="${fuseau(...p(-1), ...p(1), e * 0.62, 2)}" fill="#fffaf0"/>`;
  };
  const griffes = { raye: [[20, 24], [28, 18], [124, 24], [132, 16], [206, 22]], brise: [[30, 20], [146, 24], [154, 16], [236, 20]], grave: [[52, 16], [220, 18]] }[band] ?? [];
  // fissures nettes en travers de l'anneau
  const fissure = (d) => `<path d="M${at(212, d * RAD)}L${at(220, (d + 1.6) * RAD)}L${at(228, (d - 1.2) * RAD)}L${at(236, (d + 1.8) * RAD)}L${at(247, d * RAD)}L${at(236, (d + 3.6) * RAD)}L${at(227, (d + 1) * RAD)}L${at(219, (d + 3) * RAD)}Z" fill="#4a2a55"/>`;
  const fissures = { brise: [16, 112, 172, 262], grave: [-8, 104, 160, 216, 276] }[band]?.map(fissure).join("") ?? "";

  // la lueur rouge des derniers points de vie, sous les morceaux
  const lueur =
    band === "grave"
      ? `<circle cx="${C}" cy="${C}" r="256" fill="${halo([["#ff4d5e", 0, 0.76], ["#ff4d5e", 0.75, 0.86], ["#ff6a5e", 0.85, 0.93], ["#ff4d5e", 0, 1]])}"/>` + feuille(arc(219, 239, 0, 360), "#f4505f", 1)
      : "";
  // éclats détachés
  const bris = (x, y, a, t) => poser(feuille("M-9 -7L4 -10L10 3L-2 9Z", "#fff8ea", 1) + feuille("M-6 -5L4 -7L7 2L-1 6Z", b.papier, 0), x, y, a, t);
  const eclats = { raye: bris(398, 70, 20, 0.95), brise: bris(384, 52, 30, 1) + bris(410, 72, -20, 0.7), grave: bris(376, 44, 30, 1) + bris(68, 344, 50, 1) + bris(272, 492, 10, 0.9) }[band] ?? "";

  // rang orné : la couronne en haut, deux aiguilles de montre en bas
  const laitonClair = clair(b.laiton, 0.2);
  const penche = { intact: 0, raye: 0, brise: -9, grave: 17 }[band];
  const couronne = orne
    ? poser(
        volume("M-42 22L-50 -14L-27 2L-19 -20L-8 -2L0 -29L8 -2L19 -20L27 2L50 -14L42 22Q0 12 -42 22Z", b.laiton, { h: 2, dx: -3, dy: -4, t: 0.26 }) + feuille("M-42 24Q0 13 42 24L40 32Q0 21 -40 32Z", laitonClair, 1) +
          (band === "grave" ? "" : [[-50, -15], [50, -15]].map(([x, y]) => rivet(x, y, 4.5, laitonClair)).join("")) + goutte(0, 5, 0.62, { couleur: band === "grave" ? "#f4505f" : P.pluie }),
        C, 31, penche,
      )
    : "";
  const aiguille = (s, l) => poser(volume(`M0 -5L${s * l * 0.5} -3L${s * l * 0.62} -10L${s * l} 0L${s * l * 0.62} 10L${s * l * 0.5} 3L0 5Z`, b.laiton, { h: 1, dx: -1.5, dy: -2, t: 0.28 }), 0, 0, s * -9);
  const aiguilles = orne ? poser(aiguille(-1, 82) + (band === "grave" ? "" : aiguille(1, 58)) + volume(disque(0, 0, 13), b.laiton, { h: 1, dx: -2, dy: -2 }) + rivet(0, 0, 6, laitonClair), C, 486) : "";

  return calques(
    [
      ["lueur", lueur],
      ["cadre", b.morceaux.map(morceau).join("") + griffes.map((g) => griffe(...g)).join("") + fissures],
      ["ornements", eclats + aiguilles + couronne],
    ],
    { buste: false },
  );
}
