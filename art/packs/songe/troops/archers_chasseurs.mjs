// Les archers et chasseurs : capuches, grands arcs, une flamme verte au vent, et Broussaille, le chien, qui a déjà
// senti quelque chose.
import { MAT, amas, arc, capuche, cou, ellipse, etendard, etoile, fil, forme, lineaire, meche, motif, place, poing, ruban, trace, volume } from "../style.mjs";
import { buste, figure, hampe, manche, medaillon, ombrePortee, sceau, visageDeTroupe } from "./medaillon.mjs";

const TON = { haut: "#0F3D4E", milieu: "#1F7A66", bas: "#8CC878", sol: "#F4EFA8", halo: "#FBFFDC", halo2: "#CDEB9A", halo3: "#5DB08A", aurore: ["#C8F59A", "#6FE3C4"] };
const VERT = ["#17335A", "#24625A", "#459A56", "#93CF72", "#FFF8BE"];
const SARCELLE = ["#1C3F74", "#27788E", "#4FBDB4", "#ACF0DC", "#FFF6CF"];
const MOUSSE = ["#36335A", "#5F5C56", "#94905A", "#CDC684", "#FFF4BC"];
const POIL = ["#4A2F5C", "#8A5A5C", "#C99468", "#F2CC98", "#FFF6D4"];
const CREME = ["#8E6A8E", "#D0AA9C", "#FFEBCB", "#FFFFFF", "#FFFFFF"];

/** Broussaille : une oreille droite, l'autre cassée, des sourcils en broussaille, la langue de côté. */
function chien() {
  const oreille = (pts, dedans) => volume(trace(pts), POIL, { rond: 12, contre: 5 }) + forme(trace(dedans), "#C9797E", 0.75, 4);
  const touffe = (liste, c) => amas(liste.map((m) => meche(...m)).join(""), c, 1, 0.6);
  const poil = lineaire(90, -80, -90, 100, [POIL[3], [0.5, POIL[2]], [1, POIL[1]]]);
  const creme = lineaire(80, 0, -60, 130, [CREME[3], [0.5, CREME[2]], [1, CREME[1]]]);
  return (
    // l'encolure hirsute et le collier
    volume(trace([[-86, 40], [-128, 120], [-150, 320], [170, 320], [142, 120], [92, 40]]), POIL, { rond: 24, contre: 6 }) +
    touffe([[[-60, 80], [-70, 130], [-40, 160], [-60, 210], 44], [[-20, 90], [-20, 150], [4, 180], [-6, 236], 48], [[24, 90], [34, 150], [22, 180], [44, 226], 46], [[62, 80], [82, 130], [66, 160], [92, 200], 42]], creme) +
    volume(ruban([[-92, 92], [-20, 132], [50, 130], [104, 86]], [20, 22, 22, 20]), MAT.cuir, { rond: 6, contre: 3 }) + volume(ellipse(16, 150, 19), MAT.laiton, { rond: 6, contre: 3 }) + forme(ellipse(16, 150, 7), MAT.laiton[0], 0.6) +
    oreille([[-40, -66], [-78, -92], [-104, -160, 1], [-118, -84], [-88, -18]], [[-60, -66], [-84, -92], [-98, -132, 1], [-100, -80], [-82, -40]]) +
    oreille([[42, -74], [66, -118], [112, -120], [142, -74, 1], [112, -78], [92, -28]], [[66, -80], [84, -102], [108, -104], [98, -82], [86, -56]]) +
    volume(trace([[-88, 10], [-92, -44], [-56, -88], [6, -98], [66, -86], [98, -40], [92, 14], [66, 62], [6, 84], [-58, 62]]), POIL, { rond: 20, contre: 6, dedans: forme(trace([[-16, -100], [30, -100], [26, -40], [20, 10], [0, 10], [-6, -40]]), CREME[2], 0.85, 6) }) +
    touffe([[[-76, 4], [-108, 10], [-112, 34], [-136, 40], 30], [[-70, 30], [-98, 48], [-94, 70], [-114, 84], 30], [[80, 6], [108, 12], [112, 34], [132, 36], 26], [[74, 32], [98, 48], [96, 68], [114, 80], 28]], poil) +
    // museau, truffe, langue
    forme(trace([[18, 62, 1], [50, 58, 1], [56, 104], [40, 122], [22, 108]]), "#F2788C") + forme(ruban([[36, 66], [40, 92], [38, 110]], [2, 4, 0]), "#B84A70", 0.6) +
    volume(trace([[-42, 32], [-22, -2], [14, -14], [54, -4], [74, 30], [58, 60], [16, 74], [-26, 62]]), CREME, { rond: 14, contre: 4 }) +
    fil("M16 34Q16 52 14 56Q-6 68 -26 54M14 56Q36 66 58 48", "#4A2440", 5) + volume(trace([[-12, 4], [16, -8], [44, 2], [42, 20], [18, 36], [-8, 22]]), ["#160F34", "#2A1E48", "#4A3A64", "#9C88AC", "#FFE6D0"], { rond: 8, contre: 3 }) + forme(ellipse(26, 3, 8, 4), "#FFFFFF", 0.85, 0.8) +
    // yeux d'ambre, l'un caché à demi
    [[-42, -26, 15], [56, -30, 14]].map(([x, y, r]) => forme(ellipse(x, y, r + 3), "#2A1838") + forme(ellipse(x + 1, y, r), "#B86A28") + forme(ellipse(x + 3, y + 1, r * 0.55), "#1A0E2C") + forme(ellipse(x + 6, y - 6, 4.6), "#FFFFFF")).join("") +
    touffe([[[-80, -46], [-58, -66], [-34, -62], [-18, -34], 20], [[-70, -54], [-50, -76], [-28, -76], [-14, -56], 14], [[30, -40], [46, -70], [70, -72], [92, -48], 18], [[34, -56], [50, -82], [68, -82], [84, -66], 13]], CREME[2])
  );
}

export function archers_chasseurs() {
  const dos = motif(buste(VERT, "", 0.98));

  const encapuchonne = (mat, peau, pointe, molle, o, avant = "") => {
    const c = capuche(mat, { pointe, molle, ouvert: 1.06, doublure: "#152A44", bas: 126, plis: false });
    return c.fond + cou(peau, { large: 32, bas: 122 }) + avant + visageDeTroupe({ peau, ...o }) + (o.apres ?? "") + c.bord;
  };
  const gauche =
    dos(0, 0) + encapuchonne(SARCELLE, MAT.peauMate, [-60, -186], false, {
      machoire: 0.94, yeux: { iris: "#2FA8A0", regard: [6, 0], h: 12 }, sourcils: { couleur: "#3A2444", leve: [1, 3], fronce: [1.6, 1] }, bouche: { sourire: 0, coins: [0, 2.6], levre: 0.9, couleur: "#C2616A" },
      apres: amas([[[2, -112], [-40, -100], [-50, -60], [-74, -10], 34], [[4, -112], [50, -104], [60, -70], [66, -26], 28]].map((m) => meche(...m)).join(""), "#8A3F38", 1, 0.8),
    });
  const droite =
    dos(0, 0) + encapuchonne(MOUSSE, MAT.peauClaire, [-90, -168], false, {
      age: 0.4, machoire: 1.06, yeux: { iris: "#6A7A3A", regard: [-5, 0.6], h: 10.5, plisse: [0.5, 0.5] }, sourcils: { couleur: "#8A4A30", epais: 10, leve: [0, 3], fronce: [1, 0] }, nez: { large: 1.16, rouge: 0.8 }, bouche: { sourire: 0.7, coins: [1, 3] }, rire: 0.8,
      apres: amas([[[20, -112], [-30, -108], [-40, -70], [-70, -30], 40], [[0, -112], [50, -106], [40, -76], [66, -44], 34], [[4, -112], [20, -100], [6, -80], [20, -54], 26]].map((m) => meche(...m)).join(""), "#A8502F", 1, 0.8) + amas(trace([[-60, 26], [-50, 70], [-24, 104], [6, 126], [36, 108], [56, 72], [62, 24], [46, 48], [36, 52], [18, 48], [0, 52], [-20, 50], [-42, 50]]), lineaire(60, 30, -50, 110, ["#F0A05A", [0.5, "#C4623C"], [1, "#7A3048"]]), 1, 1.4) + forme(ruban([[2, 63], [18, 66], [36, 60]], [2, 7, 2]), "#7A2F3E", 0.95),
    });
  // au fond, le guetteur : on ne voit que son sourire sous la capuche
  const fond = dos(0, 0) + encapuchonne(VERT, MAT.peauBrune, [-186, -118], true, { yeux: { iris: "#86B84A", regard: [6, -3], h: 11 }, sourcils: { couleur: "#1F1838", leve: [2, 4], fronce: [0, 0] }, bouche: { sourire: 0.6, coins: [0, 4], levre: 0.6 }, apres: amas(trace([[-70, -20], [-64, -80], [0, -112], [60, -84], [66, -28], [48, -56], [30, -48], [14, -62], [-6, -46], [-24, -58], [-44, -34], [-56, -40]]), "#2C1E48", 1, 0.8) });
  const main = motif(poing(0, 0, MAT.cuir, { ech: 0.56 }));
  const arme = motif(arc(300, { w: 17 }));
  return medaillon({
    ton: TON,
    graine: 7,
    banniere: hampe(196, 20, 330) + volume(trace([[186, 26, 1], [196, -4, 1], [206, 26, 1], [196, 36]]), MAT.laiton, { rond: 4 }) + etendard(200, 34, -206, 78, VERT, { vagues: 1, chute: 0.3, dedans: forme(trace([[250, 80], [280, 50, 1], [326, 62], [350, 88, 1], [310, 104], [274, 104]]), "#F2F7C0", 0.95) + fil("M236 84L340 87M282 84L300 64M300 85L318 100", "#2B7062", 4) }),
    fond: figure(262, 170, 0.5, fond, 2),
    rang: manche(50, 262, SARCELLE) + manche(464, 262, MOUSSE) + figure(140, 244, 0.62, gauche, -6) + figure(376, 244, 0.62, droite, 6),
    armes: arme(48, 262, 176) + arme(464, 262, 4) + main(50, 268, -4) + place(464, 268, main(0, 0), 4, [-1, 1]),
    devant: figure(256, 380, 0.76, ombrePortee("#102A44", 110, 120) + chien(), -3),
    sceau: sceau("#2F8A5E", forme(trace([[-15, 13, 1], [-13, -6], [2, -15], [16, -15, 1], [14, 2], [2, 12]]), "#FFFFFF") + fil("M-13 11L9 -9M-3 2L-4 -6M2 -2L9 -1", "#2F8A5E", 2.6)),
    eclat: etoile(66, 118, 11, "#FFFFFF") + etoile(456, 118, 11, "#FFFFFF"),
  });
}
