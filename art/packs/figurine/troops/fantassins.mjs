// Les fantassins : trois casques, trois boucliers bord à bord, des épées levées et la bannière brique au rouage d'or.
// Une sergente au milieu, un ancien à moustache, un petit nouveau dont le casque est trop grand.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const BRIQUE = "#c94f3d";
const CREME = "#f6ead0";

export const fantassins = () => [
  S.calque("fond", () => S.medaillon({ email: "#5f83b4", teinte: "#a9c2dc" })),
  S.calque("aura", () => S.socle({ y: 440, r: 164, plat: 0.17, dents: 20, plateau: "#8f6a58" }) + banniere()),
  S.calque("corps", () =>
    S.reduit(soldat() + ancien(), 136, 238, 0.59, -6) + S.reduit(soldat() + nouveau(), 380, 244, 0.58, 6) +
    epee(80, 330, -16) + epee(432, 332, 16) +
    S.reduit(soldat(), 256, 268, 0.68) + S.reduit(sergente(), 256, 262, 0.68)),
  S.calque("arme", () => bouclier(150, 388, 56, -8) + bouclier(364, 390, 56, 10) + bouclier(257, 408, 62, 4)),
];

const epee = (x, y, rot) => S.epee({ x, y, rot, l: 176, w: 9, base: 22, poignee: 20 }) + S.poing({ x, y, t: 0.78, couleur: S.clair(P.cuir, 0.1), rot, matiere: R.cuir });

function banniere() {
  const d = [[176, 46, 1], [256, 56], [336, 46, 1], [332, 110], [338, 172, 1], [296, 158, 1], [256, 184, 1], [216, 158, 1], [174, 172, 1], [180, 110]];
  return (
    S.place(256, 300, S.hampe(272, 60, 12)) +
    S.drapeau(d, BRIQUE, { plis: [[206, 40, 200, 110, 208, 180, 9], [306, 40, 312, 110, 304, 180, 9]], bande: S.ligne("M176 146L216 132L256 156L296 132L338 146", "#f4bf55", 8), motif: S.trace(S.dentsDeRouage(256, 96, 24, 7, 10) + S.rond(256, 96, 11), "#f4bf55", 'fill-rule="evenodd"') }) +
    S.metal(S.cadre(168, 38, 176, 11, 5), { f: 3 }) + S.metal("M247 34L256 6L265 34L256 42Z", { f: 3 })
  );
}

/** Buste en cotte brique et plastron, vu derrière son bouclier. */
const soldat = () =>
  S.etoffe(S.courbe(S.symetrique([[256, 312], [310, 318], [350, 350], [352, 412], [326, 452], [256, 460]], 256)), BRIQUE, { ...R.tissu, f: 12 }) +
  S.metal(S.courbe(S.symetrique([[256, 316], [296, 316], [330, 334], [320, 372], [256, 386]], 256)), { couleur: P.acier, f: 8, axe: [0.1, 0, 0.6, 1] });

const bouclier = (x, y, r, rot) =>
  S.ovale(x + 3, y + 7, r, r, "#2a1f52", `opacity=".35" filter="${S.flou(5)}"`) + S.bouclierRond({ x, y, r, rot, couleurs: [BRIQUE, CREME] });

const sergente = () => {
  const peau = "#c98a5e";
  return (
    S.cheveux({ couleur: "#6d3a2a", meches: [[-86, 0, -116, 40, -100, 96, 20, 0], [86, 0, 116, 40, 100, 96, 20, -0.1]] }) +
    S.tete({
      peau, iris: "#6a8f3a", tour: 0, oreilles: false,
      yeux: { w: 26, h: 27, y: 24, ecart: 44, femme: true, ouvertG: 0.9, ouvertD: 0.9, rire: 0.4 },
      sourcils: { couleur: "#5a2f26", e: 9, l: 42, y: -14, humeur: -6 },
      nez: { t: 1, y: 50 }, bouche: { sorte: "franc", l: 22, y: 74 }, joues: 0.5,
    }) + S.casque({ cimier: "#f4bf55", nasal: false })
  );
};

const ancien = () => {
  const peau = "#f0b892";
  const gris = "#c9ccd8";
  return (
    S.tete({
      peau, iris: "#5f8fae", tour: 6, forme: S.VISAGES.carre, oreilles: false,
      yeux: { w: 21, h: 21, y: 22, ecart: 42, ouvertG: 0.74, ouvertD: 0.74, rire: 0.5, cils: 5 },
      sourcils: { couleur: gris, e: 12, l: 42, y: -8, humeur: 2 },
      nez: { t: 1.4, y: 48 }, bouche: { sorte: "neutre", l: 12, y: 88 }, joues: 0.6,
      dessus: S.relief(S.trace([[2, 66, -30, 62, -66, 88, 15], [10, 66, 42, 62, 78, 88, 15]].map(S.meche).join(""), gris), { ...R.cheveux, ...S.CHEVEUX_BLANCS, f: 5 }),
    }) + S.casque({ bord: P.cuivre, bosse: true })
  );
};

/** Le casque lui tombe sur un œil. */
const nouveau = () => {
  const peau = "#8f5a3e";
  return (
    S.tete({
      peau, iris: "#8a5a2c", tour: -6, oreilles: false,
      yeux: { w: 28, h: 30, y: 26, ecart: 43, ouvertG: 1, ouvertD: 1, regard: [-4, -2], cils: 5 },
      sourcils: null, nez: { t: 0.9, y: 54 }, bouche: { sorte: "coin", l: 16, y: 80 }, joues: 0.35,
    }) + S.casque({ rot: 9, e: 1.1, bas: 14, nasal: false, y: 220 })
  );
};
