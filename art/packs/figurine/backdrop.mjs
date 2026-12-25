// Le fond d'écran : la nuit qui tombe dans le studio. Nuages de ouate, grand rouage à peine visible, dragon au loin.
// Tout reste entre #1d2a55 et #4d6aa6 : un texte clair se lit partout par-dessus.
import * as S from "./style.mjs";

// (constantes en bas de fichier)
export const backdrop = () => [
  S.calque("fond", () =>
    `<rect width="720" height="1440" fill="${S.droit([0, 0, 0, 1], "#1e2b5a", [0.34, "#2c4079"], [0.6, "#405891"], [0.8, "#41528f"], [1, "#262f66"])}"/>` +
    S.ovale(520, 330, 520, 420, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#7f9fe0", 0.34], [1, "#7f9fe0", 0])) +
    S.ovale(300, 1090, 620, 260, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#9a78c4", 0.42], [1, "#9a78c4", 0]))),
  S.calque("aura", () =>
    // rouage géant : deux couronnes et leurs rayons, ton sur ton
    S.trace(S.dentsDeRouage(520, 330, 330, 40, 24) + S.rond(520, 330, 268) + RAYONS + S.rond(520, 330, 92) + S.rond(520, 330, 52), S.droit([260, 60, 760, 640], "#a9c0f6", "#5c76c6"), 'fill-rule="evenodd" opacity=".13"') +
    S.trace(ETOILES.map(([x, y, r]) => S.rond(x, y, r)).join(""), "#dfe8ff", 'opacity=".5"')),
  S.calque("corps", () =>
    `<g transform="translate(70 560) scale(1.35)" opacity=".5">${S.relief(S.trace(S.DRAGON.ailes, S.droit([0, 0, 0, 1], "#86a2e6", "#4a62ab")) + S.trace(S.DRAGON.corps, "#5b75bf"), { ...S.RELIEF.tissu, f: 3, o: "#1d2a5e", fo: 0.5, l: "#d3e2ff", fl: 0.45, fc: 0 })}</g>`),
  S.calque("eclat", () =>
    `<g opacity=".5">${S.nuage([[6, 905, 52], [70, 868, 62], [142, 850, 46], [196, 880, 54], [258, 902, 30], [298, 916, 17], [110, 905, 48]], "#4a63a4", { haut: "#7089ca", ...DOUX })}</g>` +
    `<g opacity=".5">${S.nuage([[716, 1040, 60], [652, 1000, 70], [584, 978, 42], [530, 1012, 50], [472, 1036, 28], [434, 1048, 16], [610, 1040, 50]], "#455c9d", { haut: "#667fc2", ...DOUX })}</g>` +
    `<g opacity=".85">${S.nuage([[-6, 1290, 84], [92, 1236, 96], [186, 1268, 60], [262, 1300, 74], [350, 1262, 88], [430, 1290, 54], [508, 1246, 98], [612, 1230, 66], [690, 1284, 92], [40, 1340, 70], [150, 1330, 60], [300, 1352, 66], [420, 1346, 72], [560, 1330, 70], [650, 1360, 60]], "#35498a", { haut: "#5069ae", ...DOUX })}</g>` +
    `<rect y="1220" width="720" height="220" fill="${S.droit([0, 0, 0, 1], [0, "#262f66", 0], [0.6, "#262f66", 0.9], [1, "#232b5e"])}"/>`),
];

const ETOILES = [[70, 90, 2.4], [168, 214, 1.8], [250, 70, 2], [96, 420, 2], [330, 180, 1.6], [420, 46, 2.2], [640, 120, 2], [38, 300, 1.6], [210, 560, 2], [664, 640, 2.2], [120, 700, 1.7], [350, 780, 1.8], [590, 800, 1.6], [300, 420, 1.5], [690, 420, 1.8], [470, 700, 1.6]];

/** Nuages de nuit : relief très doux, sans liseré. */
const DOUX = { f: 18, reglage: { fl: 0.22, l: "#a9c0f6", fo: 0.35, o: "#1c2860", fc: 0 } };
/** Six rayons du grand rouage, du moyeu à la couronne. */
const RAYONS = [0, 60, 120, 180, 240, 300]
  .map((a) => {
    const [c, q] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const p = (r, w) => `${Math.round(520 + c * r - q * w)} ${Math.round(330 + q * r + c * w)}`;
    return `M${p(93, 15)}L${p(266, 10)}L${p(266, -10)}L${p(93, -15)}Z`;
  })
  .join("");
