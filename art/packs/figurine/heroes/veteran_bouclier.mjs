// Gaspard, le bouclier : une armoire. Petite tête chauve sur des épaules immenses, moustache rousse en guidon, yeux
// doux. Neuf encoches au bord de son bouclier : neuf fois où quelqu'un, derrière, n'a rien eu.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PEAU = "#f4bd98";
const ROUX = "#cf5f2a";
const TETE = { y: 184, e: 0.8 };
const VISAGE = [[0, -100], [52, -92], [88, -54], [98, 0], [103, 48], [92, 88], [54, 112], [0, 118]];

export function veteran_bouclier({ wounded = false } = {}) {
  const c = (couleur) => (wounded ? S.terni(couleur, 0.32) : couleur);
  const peau = wounded ? S.terni(PEAU, 0.18) : PEAU;
  const roux = wounded ? S.terni(ROUX, 0.2) : ROUX;
  const tete = { ...TETE, rot: wounded ? -5 : 3 };
  return [
    S.calque("fond", () => S.studio({ teinte: "#9fbad6", chaud: "#fbfaf2", terne: wounded ? 0.45 : 0 })),
    S.calque("aura", () => S.socle({ plateau: "#5f7fa6", r: 124 })),
    S.calque("corps", () =>
      S.jambes({ ecart: 44, l: 30, haut: 398, couleur: c("#5a5f7c"), bottes: c("#5a3d34") }) +
      S.bras({ points: [[346, 316], [400, 362], [352, 398]], r: 33, peau, nu: true }) +
      S.torse({ l: 112, t: 94, haut: 270, bas: 424, couleur: c("#c94f3d") }) +
      S.bras({ points: [[166, 316], [124, 352], [150, 384]], r: 32, peau, nu: true })),
    S.calque("tenue", () => cotte(c)),
    S.calque("tete", () =>
      S.tete({
        ...tete, peau, iris: "#4f8fc0", tour: -5, forme: VISAGE, oreilles: { x: 98, y: 12 },
        yeux: { w: 19, h: 20, y: 14, ecart: 40, cils: 5, ouvertG: 0.94, ouvertD: wounded ? 0.36 : 0.94, rire: 0.7 },
        sourcils: { couleur: roux, e: 14, l: 46, y: -20, humeur: wounded ? 8 : 5 },
        nez: { t: 1.55, y: 42 },
        bouche: { sorte: wounded ? "serre" : "franc", l: 18, y: 88 },
        dessous: S.dans(S.courbe(S.symetrique(VISAGE)), S.reflet(-30, -72, 26, 12, { rot: -24, force: 0.85, s: 3 }) + S.reflet(28, -84, 8, 4, { rot: 18, force: 0.6, s: 1.4 })) + S.rides({ peau, tour: -5, front: 2, yF: -46, ecart: 40, w: 19, y: 14, sillons: false, force: 0.55 }),
        dessus: moustache(roux),
        joues: wounded ? 0.3 : 0.75,
      })),
    S.calque("accessoire", () => S.poing({ x: 350, y: 398, t: 1.45, couleur: peau, rot: -16, s: -1 })),
    S.calque("arme", () => bouclier(c, wounded)),
    wounded && S.calque("blessure", () => S.bandage({ ...tete, y0: -56, noeud: 1 }) + S.place(398, 352, S.relief(S.ligne("M-30 -12Q0 6 28 -16M-28 0Q0 18 30 -4", P.bandage, 12), { ...R.tissu, f: 3, o: "#8a6fa8" }))),
  ].filter(Boolean);
}

/** La moustache en guidon : deux grands crocs relevés, une bague de laiton à chaque pointe. */
const moustache = (roux) =>
  S.trace(S.courbe([[-5, 56], [40, 66], [84, 84], [60, 92], [-5, 80], [-70, 92], [-94, 84], [-50, 66]]), "#7a2a2a", `opacity=".4" filter="${S.flou(5)}" transform="translate(0 6)"`) +
  S.relief(
    S.trace(
      S.courbe([[-5, 56], [16, 54], [46, 64], [76, 72], [104, 54], [112, 32, 1], [118, 62], [98, 90], [62, 98], [24, 90], [-5, 78, 1], [-34, 90], [-72, 98], [-108, 90], [-128, 62], [-122, 32, 1], [-114, 54], [-86, 72], [-56, 64], [-26, 54]]),
      S.droit([0, 0, 0.1, 1], S.clair(roux, 0.25), roux, S.ombre(roux, 0.3))),
    { ...R.cheveux, f: 8 }) +
  S.ligne("M6 64Q46 74 78 84M2 72Q34 86 66 90M96 72Q108 62 112 48M-16 64Q-56 74 -88 84M-12 72Q-44 86 -76 90M-106 72Q-118 62 -122 48", S.ombre(roux, 0.45), 3, 'opacity=".45"') +
  [-1, 1].map((s) => S.metal(S.cadre(-5 + s * 118 - 7, 40, 14, 9, 3), { f: 1.5 })).join("");

/** Surcot de fantassin tendu sur la bedaine, col de mailles, baudrier. */
function cotte(c) {
  const cuir = c(P.cuir);
  const torse = S.courbe(S.symetrique([[256, 266], [325, 270], [368, 288], [366, 314], [350, 406], [348, 424], [256, 429]], 256));
  const col = S.courbe(S.symetrique([[256, 262], [306, 262], [350, 280], [360, 302], [316, 314], [256, 326]], 256));
  let mailles = "";
  for (let r = 0; r < 4; r += 1) for (let i = -7; i <= 7; i += 1) mailles += `M${256 + i * 14 + (r % 2) * 7 - 5} ${276 + r * 11 + Math.abs(i) * -1.2}q5 7 10 0`;
  return (
    S.dans(torse, S.trace("M256 262H380V430H256Z", c("#f2e2c4"), 'opacity=".95"') + S.occlusion("M150 262H370V312Q256 346 150 312Z", { s: 8, force: 0.45 }) + S.occlusion("M360 300L330 440H380Z", { s: 8, force: 0.4 }) + S.ligne("M256 320V430", "#7a4a3a", 2, 'opacity=".5"')) +
    S.metal(col, { couleur: c("#a9b6cb"), f: 8 }) + S.dans(col, S.ligne(mailles, "#4d5880", 2.2, 'opacity=".65"') + S.ovale(256, 262, 64, 22, "#2a1f52", `opacity=".5" filter="${S.flou(5)}"`)) +
    S.etoffe(S.courbe([[160, 388], [256, 402], [352, 388], [352, 408], [256, 423], [160, 408]]), cuir, { ...R.cuir, f: 5 }) +
    S.metal(S.cadre(278, 389, 34, 30, 7) + S.cadre(286, 397, 18, 14, 3), { plus: 'fill-rule="evenodd"', f: 3 }) +
    S.montre({ x: 292, y: 436, r: 14, h: 90, m: 0, chaine: "M268 416Q276 428 290 418" })
  );
}

/** Le grand bouclier rond et ses neuf encoches. */
const bouclier = (c, fendu) =>
  S.ovale(172, 366, 98, 98, "#2a1f52", `opacity=".35" filter="${S.flou(8)}"`) +
  S.bouclierRond({
    x: 164, y: 356, r: 100, rot: 8, couleurs: [c("#c94f3d"), c("#f6ead0")], cercle: c("#a9b6cb"),
    encoches: [172, 197, 224, 250, 276, 304, 333, 120, 146],
    motif: S.trace([45, 135, 225, 315].map((a) => S.rond(Math.cos((a * Math.PI) / 180) * 62, Math.sin((a * Math.PI) / 180) * 62, 5)).join(""), "#f2bd52") + (fendu ? S.ligne("M20 -90L34 -60L20 -44L40 -24", "#4a1c33", 5) + S.ligne("M-60 40L-42 54L-50 72", "#4a1c33", 4) : ""),
  });
