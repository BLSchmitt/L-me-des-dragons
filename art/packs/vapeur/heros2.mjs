// Le Champion, Grands-Yeux, Faustine.
import { G, angles, aplat, boulon, boulons, calque, cercle, chaudiere, coup, cylindre, eclair, etincelle, fuseau, lueur, manometre, masse, meches, panache, piston, plis, pose, rouage, tuyau } from "./style.mjs";
import { atelier, automail, cheminee, poing, quartier, verriere } from "./machines.mjs";
import { aura, capuche, eclats, epauliere, lunettes, sangle } from "./tenues.mjs";
import { bandeau, cou, pansement, visage } from "./visage.mjs";
import { reprise, use } from "./heros1.mjs";

// ------------------------------------------------------------------------------------------- le Champion
export function champion_nuit({ wounded, elite }) {
  const N = use(["#1f1c48", "#332e70", "#564fa6", "#8d85d6", "#e2dcff"], wounded, 0.16);
  const C = capuche(N, { pointe: [-34, -168], creux: "#14143a" });
  const porcelaine = ["#7f86b8", "#b9bfdd", "#ece9ee", "#fff8e6", "#ffffff"];
  const fente = (x, l, r) => pose(() => aplat([[-l, 0, 1], [0, -7.5], [l, -1, 1], [0, 6]], "#2a2352") + lueur(0, 0, l * 1.9, "#ffb92c", 1) + aplat([[-l * 0.8, 0, 1], [0, -5], [l * 0.8, -0.6, 1], [0, 4]], "#ffd75a") + aplat([[-l * 0.45, 0, 1], [0, -2.6], [l * 0.45, -0.3, 1], [0, 2.2]], "#fffbe0"), { x, y: -8, r });
  const masque = () => masse([[8, -88], [46, -70], [61, -34], [59, 6], [50, 46], [30, 78], [12, 90], [-14, 76], [-42, 42], [-56, 0], [-56, -40], [-36, -76]], porcelaine, { r: 56, w: 8, contraste: 0.8, n: 2 }) +
    aplat([[-60, -60], [-32, -80], [-40, -30], [-36, 20], [-10, 80], [-20, 90], [-60, 30]], porcelaine[0], 0.45) +
    coup([[18, -28], [23, 6], [30, 26], [20, 32], [10, 30]], 5, porcelaine[1], 0.9) + coup([[22, -24], [27, 6], [33, 22]], 5, "#ffffff", 0.9) +
    fente(-17, 19, 5) + fente(41, 14, -7) +
    // Croissant de lune en laiton et filets ajourés.
    masse([[30, -76, 1], [10, -72], [2, -58], [10, -44], [30, -40, 1], [20, -48], [16, -58], [20, -68]], G.laiton, { biseau: 1.4, w: 3 }) + coup([[-50, -36], [-36, 14], [-14, 50], [12, 74]], 3.4, G.laiton[2], 0.9, { debut: 0.4 }) + coup([[56, 0], [48, 36], [30, 64]], 3, G.laiton[2], 0.9) + coup([[-2, 54], [10, 57], [20, 56], [32, 53]], 3.4, porcelaine[0], 0.9) + coup([[4, 64], [16, 66], [26, 63]], 4, "#ffffff", 0.7) + boulons([[-44, -8], [54, -18]], 3.4) +
    (wounded ? coup([[-44, -62], [-34, -40], [-40, -26], [-24, 8], [-30, 24]], 5, "#3a3470", 0.95, { debut: 0.3 }) + coup([[-34, -40], [-20, -46], [-12, -60]], 3.6, "#3a3470", 0.9) + pose(() => cylindre(-13, -4, 26, 8, G.laiton, 1) + boulon(-8, 0, 2.4, G.acier) + boulon(8, 0, 2.4, G.acier), { x: -34, y: -20, r: -28 }) : "");
  const tete = () => C.derriere + tuyau([[-40, 50], [-62, 84], [-50, 124]], 9, G.cuivre, { brides: [0.1, 0.55] }) + tuyau([[44, 56], [58, 86], [44, 122]], 8, G.cuivre, { brides: [0.1, 0.55] }) + masque() + C.devant;
  const etoile = (l) => l.map(([x, y, r]) => `<path d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z" fill="#fff1b0"/>`).join("");
  const lame = () => masse([[-10, 0, 1], [-26, -90], [-16, -190], [30, -276], [70, -306, 1], [44, -220], [22, -120], [14, 0, 1]], ["#4a5a94", "#8090c4", "#c2cdea", "#f0f2f6", "#fffef2"], { plat: 0.4, contraste: 1.4, sens: 86, biseau: 2.6 }) + rouage(2, 4, 26, { dents: 12, g: G.laiton }) + cylindre(-30, 0, 64, 11, G.laiton, 1) + tuyau([[2, 12], [2, 92]], 9, G.fonte, { droit: 1, brides: [0.96] });
  return [
    quartier("#8a74dc", ({ A, B, L }) => `<circle cx="330" cy="170" r="150" fill="#fff3c4" opacity=".9"/>` + rouage(330, 170, 176, { dents: 30, trous: 0, moyeu: 0, g: L, prof: 0.08 }).replace(/^/, '<g opacity=".55">') + `</g><circle cx="330" cy="170" r="140" fill="#fff3cf"/>` + atelier(-20, 330, 130, 220, B, { toit: "dome", vitre: "#ffdc8a" }) + cheminee(136, 260, 24, 270, B, { fume: 4 }) + cheminee(484, 300, 30, 230, A, { fume: 2 }) + panache(20, 480, 5, 40, { dx: 50, dy: -8 }), { nuit: "#262a66", or: "#ffdcc0", soleil: [330, 170] }),
    ...(elite ? [calque("aura", aura("#A88BFF", { x: 270, y: 200, r: 222 }))] : []),
    calque("cape", masse([[140, 340], [256, 296], [372, 340], [450, 410], [490, 570], [20, 570], [62, 410]], N, { w: 16 })),
    calque("corps", pose(tete, { x: 252, y: 222, s: 1.13 }), { tremble: 3, strie: 0.12 }),
    calque("tenue", masse([[176, 344], [212, 372], [256, 384], [300, 372], [334, 344], [396, 376], [452, 460], [476, 570], [36, 570], [60, 460], [116, 376]], N, { w: 15, contraste: 1.2, sens: (x) => 90 + (256 - x) * 0.2 }) + plis([[[[150, 384], [110, 470], [90, 566]], 12, 0.06], [[[360, 384], [400, 470], [416, 566]], 12, 0.08], [[[230, 392], [214, 480], [196, 566]], 9, 0.1], [[[290, 392], [306, 480], [326, 566]], 7, 0.75]], N) +
      etoile([[120, 440, 8], [176, 420, 6], [160, 500, 9], [236, 470, 6], [342, 440, 8], [376, 500, 6], [300, 520, 8], [90, 520, 6], [420, 540, 8], [262, 530, 5]]) +
      masse([[196, 356], [256, 382], [316, 356], [330, 376], [256, 410], [182, 376]], G.laiton, { biseau: 2.4 }) + rouage(256, 400, 27, { dents: 12 }) + aplat([[266, 386, 1], [250, 390], [246, 402], [254, 414], [268, 414, 1], [258, 402]], "#3a3470") + (elite ? pose(() => epauliere(G.laiton, { orne: 1 }), { x: 404, y: 404, r: 18 }) + pose(() => epauliere(G.laiton, { orne: 1 }), { x: 104, y: 404, r: -18, flip: 1 }) : "") + (wounded ? reprise([[200, 450, 30], [360, 540, -20]], "#1f1c48") : "")),
    calque("arme", pose(lame, { x: 414, y: 420, r: 8 }) + automail([[480, 520], [500, 620], [444, 486]], { w: 27, g: G.fonte, epaule: 0 }) + pose(() => poing(G.fonte, { meca: 1, s: 1.08 }), { x: 412, y: 460, r: 8, flip: 1 })),
    calque("eclat", panache(154, 344, 4, 10, { dx: -14, dy: -16, graine: 2, o: 0.85 }) + (elite ? eclats([[90, 100, 16], [150, 200, 12], [430, 60, 15], [470, 330, 12]]) : eclats([[92, 118, 12], [146, 60, 9]])), { brut: 1 }),
  ];
}

// ------------------------------------------------------------------------------------------- Grands-Yeux
const FAUVE = ["#7a3f36", "#b86a38", "#ea9c4a", "#fbca7e", "#fff0c2"];
const BRUN = ["#36222e", "#573440", "#7f4d42", "#a87652", "#e4bd86"];
const CREME = ["#a98a72", "#d9bb92", "#f7e2ba", "#fff3d6", "#fffdf2"];
export function gnoll({ wounded, elite }) {
  const F = use(FAUVE, wounded);
  const oreille = (dech) => masse(dech ? [[-34, 20], [-56, -40], [-52, -96], [-26, -122, 1], [-14, -98, 1], [-2, -118, 1], [6, -86, 1], [26, -76, 1], [36, -26], [30, 20]] : [[-34, 20], [-58, -36], [-56, -100], [-24, -140], [18, -120], [40, -60], [32, 20]], F, { w: 10 }) + masse(dech ? [[-20, 14], [-36, -40], [-32, -84], [-16, -88], [6, -70], [18, -30], [16, 14]] : [[-20, 14], [-38, -36], [-36, -88], [-18, -112], [8, -94], [22, -50], [16, 14]], ["#8a3f4c", "#bf6a63", "#eb9c84", "#fbc9a4", "#ffe9cc"], { w: 7, val: -0.06 });
  const oeil = (x, y, r, ouv, dx) => {
    const id = `go${x > 0 ? 1 : 0}`;
    const iris = ouv < 0.7 ? 0 : 1;
    return masse(cercle(x, y, r + 9), BRUN, { w: 5, val: -0.05 }) + `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff8e4"/><circle cx="${x - r * 0.3}" cy="${y + r * 0.3}" r="${r}" fill="#fffdf4"/><circle cx="${x + dx}" cy="${y}" r="${r * 0.66}" fill="#b85a1c"/><circle cx="${x + dx}" cy="${y + 1}" r="${r * 0.58}" fill="#f2a02c"/><ellipse cx="${x + dx - 3}" cy="${y + r * 0.3}" rx="${r * 0.36}" ry="${r * 0.2}" fill="#ffe27a"/><circle cx="${x + dx}" cy="${y}" r="${r * 0.32}" fill="#241a2e"/><circle cx="${x + dx + r * 0.24}" cy="${y - r * 0.26}" r="${r * 0.19}" fill="#fff"/><circle cx="${x + dx - r * 0.26}" cy="${y + r * 0.24}" r="${r * 0.08}" fill="#fff"/>` +
      (iris ? aplat([[x - r, y - r], [x + r, y - r], [x + r, y - r * 0.62], [x, y - r * 0.82], [x - r, y - r * 0.58]], F[1], 0.9) : aplat([[x - r, y - r], [x + r, y - r], [x + r, y - r * 0.05], [x, y + r * 0.12], [x - r, y - r * 0.02]], F[2]) + coup([[x - r, y], [x, y + r * 0.14], [x + r, y - r * 0.03]], 5, BRUN[0], 1, { debut: 0.8, fin: 0.8 })) + "</g>";
  };
  const tete = () =>
    pose(() => oreille(0), { x: -62, y: -66, r: -36, s: 1.12 }) + pose(() => oreille(1) + masse([[-8, -64], [22, -70], [30, -32], [2, -26]], G.laiton, { plat: 1, biseau: 2, w: 5 }) + boulons([[-1, -58], [18, -62], [23, -38], [4, -33]], 3.4, G.cuivre), { x: 70, y: -62, r: 36, s: 1.02 }) +
    meches([[[-50, -60], [-60, -90], [-52, -120], [-70, -142]], [[-20, -80], [-26, -114], [-10, -140], [-24, -166]], [[14, -84], [18, -122], [34, -146], [30, -172]], [[42, -70], [54, -100], [74, -112], [80, -134]]], BRUN, { n: 4, w: 17, jeu: 10, val: (t) => 0.2 + 0.4 * t }) +
    masse([[4, -96], [54, -84], [88, -46], [96, 0], [84, 48], [56, 84], [12, 98], [-36, 88], [-76, 54], [-94, 4], [-86, -48], [-46, -86]], F, { w: 11, l: 34 }) +
    meches([[[-88, -10], [-104, 14], [-112, 44]], [[-82, 24], [-102, 54], [-106, 84]], [[-64, 58], [-80, 90], [-76, 116]]], F, { n: 3, w: 14, val: () => 0.35 }) + meches([[[92, -6], [106, 20], [112, 44]], [[86, 30], [100, 58], [100, 84]], [[66, 62], [76, 90], [70, 112]]], F, { n: 3, w: 13, val: () => 0.6 }) +
    [[-66, -40, 8], [-54, -62, 6], [-74, 20, 8], [-60, 44, 6], [-80, -8, 5], [76, -36, 7], [80, 24, 7], [66, 48, 5], [62, -62, 6]].map(([x, y, r]) => masse(cercle(x, y, r, r * 0.8), BRUN, { w: 3 })).join("") +
    // Museau, truffe, sourire étonné et ses deux petits crocs.
    masse([[14, 8], [48, 16], [66, 42], [56, 74], [18, 88], [-20, 76], [-32, 44], [-16, 16]], CREME, { w: 8 }) + aplat([[-14, 58, 1], [4, 66], [16, 62], [32, 66], [50, 56, 1], [42, 80], [18, 90], [-4, 80]], "#74283c") + aplat([[4, 78], [18, 73], [32, 77], [20, 88]], "#ee7f7a") + aplat(angles([[-4, 62], [5, 64], [1, 74]]), "#fffaf0") + aplat(angles([[33, 65], [42, 61], [39, 73]]), "#fffaf0") + coup([[-16, 56], [4, 66], [17, 60], [32, 66], [52, 54]], 4.4, BRUN[0], 1, { debut: 0.8, fin: 0.8 }) + coup([[17, 44], [17, 60]], 4, BRUN[0], 0.8, { debut: 1, fin: 1 }) +
    masse([[16, 20], [34, 20], [42, 30], [32, 44], [18, 49], [2, 44], [-6, 30], [2, 20]], ["#1d1626", "#33263a", "#4e3c50", "#7d6880", "#d8cce0"], { w: 5 }) + coup([[22, 25], [30, 25], [35, 29]], 4, "#fff", 0.8) +
    oeil(-34, -20, 33, wounded ? 0.4 : 1, 5) + oeil(48, -20, 30, 1, 1) +
    coup([[-68, -60], [-42, -72 - (wounded ? -6 : 6)], [-14, -62]], 9, BRUN[0], 1, { debut: 0.5, fin: 0.5 }) + coup([[30, -62], [54, -74], [76, -58]], 9, BRUN[0], 1, { debut: 0.5, fin: 0.5 }) + (wounded ? pansement(-62, 38, -30) + pose(() => bandeau(-70, -52, 1), { x: 0, y: -26, s: 1.18 }) : "");
  const massue = () => tuyau([[0, 150], [0, -20]], 13, G.bois, { droit: 1, brides: [0.98] }) + masse([[-22, 0], [-40, -60], [-52, -130], [-34, -184], [0, -198], [34, -184], [52, -130], [40, -60], [22, 0]], G.bois, { sens: 86, w: 9 }) + cylindre(-47, -88, 94, 20, G.cuivre, 0, { bombe: 5 }) + cylindre(-53, -148, 106, 20, G.cuivre, 0, { bombe: 5 }) +
    [[-34, -112, -70], [30, -112, 70], [-44, -166, -60], [44, -166, 60], [0, -118, 0], [0, -176, 0], [-24, -58, -80], [24, -58, 80]].map(([x, y, r]) => (r ? pose(() => masse(angles([[-9, 4], [0, -24], [9, 4]]), G.acier, { w: 4 }), { x: x + Math.sign(r) * 14, y, r }) : boulon(x, y, 9, G.acier))).join("") + piston([-20, 40], [-28, -20], 7);
  return [
    quartier("#ee9a52", ({ A, B, C }) => atelier(-10, 300, 120, 240, B, { toit: "pignon" }) + tuyau([[-10, 250], [110, 250], [150, 330], [150, 460]], 17, A, { brides: [0.25, 0.7] }) + cheminee(200, 80, 26, 300, A, { fume: 3 }) + rouage(448, 420, 90, { g: C, dents: 14 }), { nuit: "#7a3f52" }),
    ...(elite ? [calque("aura", aura("#EE9A4D"))] : []),
    calque("cape", chaudiere(340, 262, 128, 210, { cheminees: [[0.28, 44, 0.2], [0.7, 74, 0.2]], cadran: 0.45 }) + panache(376, 206, 4, 16, { dx: 6, graine: 4 }) + panache(430, 176, 5, 18, { dx: 12, graine: 2 }) + pose(massue, { x: 98, y: 372, r: -14, s: 1.06 })),
    calque("corps", masse([[150, 350], [256, 320], [364, 350], [424, 430], [440, 570], [70, 570], [90, 430]], F, { w: 14 }) + masse([[196, 380], [256, 366], [318, 380], [340, 470], [320, 570], [190, 570], [170, 470]], CREME, { w: 12 }) + pose(tete, { x: 252, y: 232, s: 1.06 }), { tremble: 4, strie: 0.14 }),
    calque("tenue", sangle([178, 356], [300, 560], 16) + sangle([340, 356], [330, 560], 14) + rouage(262, 480, 30, { dents: 11 }) + masse([[176, 350], [214, 382], [256, 392], [300, 382], [340, 350], [346, 376], [302, 408], [256, 418], [208, 408], [170, 376]], ["#1c6470", "#2c908f", "#52b8a8", "#9ddcc0", "#effbdc"], { w: 7 }) +
      pose(() => masse([[-34, -8], [-20, -32], [12, -34], [34, -12], [30, 18], [4, 34], [-24, 22]], ["#8a3640", "#c25a4c", "#ec8a68", "#fdbd92", "#ffe9cc"], { w: 7 }) + tuyau([[26, 16], [52, 40]], 7, CREME, { droit: 1 }) + masse(cercle(56, 38, 8), CREME) + masse(cercle(50, 46, 8), CREME) + masse(cercle(-6, -4, 12, 10), CREME, { w: 4 }), { x: 392, y: 480, r: -20 }) +
      (elite ? pose(() => epauliere(G.laiton, { orne: 1 }), { x: 116, y: 420, r: -20, flip: 1 }) + pose(() => epauliere(G.laiton, { orne: 1 }), { x: 400, y: 414, r: 20 }) : "") + (wounded ? reprise([[250, 540, 10]], BRUN[1]) : "")),
    calque("arme", masse(fuseau([90, 580], [118, 480], 32, 27), F, { w: 9 }) + pose(() => tuyau([[0, -40], [0, 60]], 13.5, G.bois, { droit: 1 }) + poing(F, { s: 1.24 }), { x: 114, y: 446, r: -14 })),
    ...(elite ? [calque("eclat", eclats([[170, 60, 14], [350, 60, 13], [40, 330, 13], [470, 330, 14]]), { brut: 1 })] : []),
  ];
}

// ------------------------------------------------------------------------------------------- Faustine
const CHATAIN = ["#4a2633", "#7a4032", "#ae653a", "#dc9a58", "#fbdca0"];
export function apprentie({ wounded, elite }) {
  const P = G.peauClaire;
  const R = use(["#8a3a6e", "#c25c96", "#ee8fc0", "#fcc0d2", "#fff0ea"], wounded);
  const T = use(G.cuir, wounded);
  const tete = () =>
    masse([[52, -72], [24, -114], [-30, -118], [-74, -86], [-84, -30], [-76, 14], [-60, 10], [-50, -40], [4, -80]], CHATAIN, { w: 9, val: -0.08 }) + cou(P, { w: 0.82 }) +
    // Le chignon qui fume.
    masse([[-46, -104], [-60, -138], [-40, -168], [-2, -174], [30, -154], [30, -120], [4, -100]], CHATAIN, { w: 10 }) + meches([[[-50, -114], [-50, -150], [-10, -164], [22, -140]], [[-40, -108], [-30, -140], [0, -148], [16, -126]], [[-22, -104], [-10, -126], [4, -130], [8, -114]]], CHATAIN, { n: 3, w: 10, jeu: 3, val: (t) => 0.7 - 0.35 * t }) + coup([[26, -130], [46, -132], [56, -120]], 7, CHATAIN[2]) + coup([[-50, -124], [-72, -122], [-82, -108]], 7, CHATAIN[1]) + tuyau([[-66, -112], [30, -166]], 3.4, G.cuivre, { droit: 1, brides: [0, 1] }) +
    visage({ g: P, forme: { m: 0.4, c: 0.6, j: 1.3 }, rousseur: 1, joue: 1, yeux: { iris: "#6a8f4e", taille: 1.14, cils: 0.4, ouvert: wounded ? [1, 0.42] : [1.04, 1.04], regard: [-3, -0.6] }, sourcils: { c: CHATAIN[1], ep: 6, haut: wounded ? [4, -2] : [7, 2], fronce: wounded ? [-4, 4] : [-5, -3], arc: 3 }, nez: { w: 0.85, l: 0.94 }, bouche: { sourire: wounded ? 0.2 : 0.9, ouvre: wounded ? 0 : 0.45, w: 0.95, c: "#cf6a66" }, sale: coup([[34, 26], [44, 30], [54, 25]], 6, "#7a5a58", 0.45) + coup([[-46, -44], [-34, -46]], 6, "#7a5a58", 0.35) + (wounded ? pansement(-34, 30, -12) : "") }) +
    meches([[[-52, -16], [-60, -4], [-62, 26], [-54, 52]], [[-52, -44], [-72, -36], [-80, -4], [-74, 26]], [[-34, -70], [-66, -78], [-84, -48], [-88, -14]], [[0, -84], [-34, -110], [-66, -102], [-84, -70]], [[34, -84], [10, -112], [-26, -116], [-56, -106]], [[54, -66], [46, -98], [20, -114], [-10, -116]]], CHATAIN, { n: 4, w: 11, jeu: 6, val: (t) => 0.25 + 0.5 * t }) +
    meches([[[8, -90], [-12, -80], [-26, -60], [-24, -44]], [[48, -82], [58, -66], [66, -50], [62, -30]]], CHATAIN, { n: 1, w: 12, val: () => 0.6 }) + (wounded ? bandeau(-62, -44) : "") +
    pose(() => lunettes({ verre: ["#a03a78", "#f07fc0", "#ffe0f0"] }), { x: -2, y: -84, r: -4, s: 1.02 });
  const baton = () => tuyau([[4, 260], [-4, 160], [6, 60], [0, -40]], 9, G.bois) + tuyau([[4, 100], [26, 76], [30, 56]], 5, G.bois) + masse([[30, 56], [48, 40], [44, 22], [28, 36]], ["#2f6a4a", "#4f9a52", "#86c860", "#c8ec8c", "#f6ffd0"], { w: 4 }) +
    // Une bougie d'allumage en guise d'étoile.
    cylindre(-14, -56, 28, 22, G.laiton) + cylindre(-19, -70, 38, 15, G.acier) + cylindre(-12, -104, 24, 36, G.lin) + cylindre(-15, -110, 30, 8, G.laiton) + tuyau([[14, -108], [26, -128], [4, -136]], 4, G.acier) + tuyau([[0, -110], [0, -122]], 4, G.acier, { droit: 1 });
  return [
    quartier("#ee8cc8", ({ A, B, C, L }) => verriere(-40, 160, 220, 370, { fer: A, verre: ["#c48ac0", "#f6b8cc", "#ffecc0"], n: 5, o: 0.85 }) + tuyau([[520, 200], [440, 200], [430, 300], [500, 320]], 15, C, { brides: [0.2, 0.55, 0.9] }) + rouage(420, 420, 60, { g: L, dents: 12 }) + cheminee(216, 40, 22, 200, B), { nuit: "#6a4a94", soleil: [370, 90] }),
    ...(elite ? [calque("aura", aura("#F08FD0", { y: 216 }))] : []),
    calque("cape", chaudiere(66, 290, 104, 190, { cheminees: [[0.3, 40, 0.2], [0.72, 66, 0.22]], feu: 1 }) + panache(98, 238, 4, 14, { dx: -12, graine: 2 }) + panache(142, 212, 4, 15, { dx: -10, graine: 5 }) + panache(262, 66, 5, 13, { dx: 16, dy: -15, graine: 3 })),
    calque("corps", pose(tete, { x: 258, y: 226, s: 1, r: 5 }), { tremble: 3, strie: 0.13 }),
    calque("tenue", masse([[186, 356], [256, 340], [330, 356], [396, 400], [430, 570], [80, 570], [118, 400]], R, { w: 13, contraste: 1.05 }) + masse([[204, 346], [256, 372], [308, 346], [322, 366], [286, 402], [256, 384], [226, 402], [190, 366]], G.lin, { w: 7 }) +
      masse([[184, 430], [214, 418], [300, 418], [334, 430], [360, 570], [156, 570]], T, { w: 12 }) + sangle([196, 356], [206, 432], 10, T) + sangle([318, 356], [308, 432], 10, T) + boulons([[206, 430], [308, 430]], 8) +
      [[226, 480, 17], [306, 512, 13], [280, 456, 8]].map(([x, y, r]) => masse(cercle(x, y, r, r * 0.8, 9), ["#2c1c2a", "#3c2430", "#553038", "#8a4a38", "#e08a4a"], { w: 4 }) + lueur(x, y, r * 1.5, "#ff9a4a", 0.35)).join("") + manometre(256, 540, 22, { aiguille: 110 }) + rouage(256, 392, 15, { dents: 9 }) +
      (elite ? pose(() => epauliere(G.laiton, { orne: 1, lames: 2 }), { x: 116, y: 420, r: -22, flip: 1 }) + pose(() => epauliere(G.laiton, { orne: 1, lames: 2 }), { x: 392, y: 418, r: 22 }) : "") + (wounded ? reprise([[134, 480, -60], [380, 500, 60]], "#8a3a6e") : "")),
    calque("arme", pose(baton, { x: 414, y: 250, r: 7 }) + tuyau([[440, 580], [440, 520], [414, 446]], 25, R) + cylindre(392, 446, 50, 20, G.cuivre) + pose(() => poing(P, { s: 1.02 }), { x: 408, y: 410, r: 6, flip: 1 })),
    calque("eclat", lueur(430, 120, 80, "#fff2a0", 0.9) + [[430, 112, 26], [392, 84, 12], [472, 90, 14], [396, 146, 10], [470, 146, 12], [430, 60, 10]].map(([x, y, r]) => etincelle(x, y, r)).join("") + eclair([[430, 112], [452, 84], [446, 66], [470, 40]], 3.4, "#fff", "#ffb0e0") + eclair([[428, 112], [404, 104], [400, 88], [374, 80]], 3, "#fff", "#ffb0e0") + (elite ? eclats([[90, 100, 15], [150, 60, 12], [50, 250, 12]]) : ""), { brut: 1 }),
  ];
}

