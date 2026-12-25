// Les trois bataillons, en médaillons : un bord festonné et clouté, des rayons plats (jamais le livre-tunnel des héros), une bannière, trois compagnons serrés.
import {
  P, arc, bouclier, bourrelet, calques, clair, collage, coiffure, couture, dans, degrade, disque, eclat, epee, feston, feuille, fuseau, halo, lame, meches, mix, piece, plaque, plume, poing, poser, rivet, rouage, ruban, sombre, tissu, visage, volume, courbe,
} from "./style.mjs";

/** Le fond d'un médaillon : ciel clair, rayons, bord de papier festonné à clous de laiton. */
function medaillon({ ciel, rayon, bord, coeur = "#fffaf0" }) {
  const n = 14;
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [((i - 0.25) / n) * Math.PI * 2, ((i + 0.25) / n) * Math.PI * 2];
    d += `M256 250L${Math.round(256 + Math.cos(a) * 400)} ${Math.round(250 + Math.sin(a) * 400)}L${Math.round(256 + Math.cos(b) * 400)} ${Math.round(250 + Math.sin(b) * 400)}Z`;
  }
  const clous = Array.from({ length: 28 }, (_, i) => { const a = ((i + 0.5) / 28) * Math.PI * 2; return rivet(Math.round(256 + Math.cos(a) * 243), Math.round(256 + Math.sin(a) * 243), 5); }).join("");
  const anneau = (r, k, c, h) => collage(`<path fill-rule="evenodd" d="M-20 -20H532V532H-20Z${feston(256, 256, r, 28, k, 1)}" fill="${c}"/>`, h);
  return `<rect x="-10" y="-10" width="532" height="532" fill="${ciel}"/>` + feuille(d, rayon, 1) + `<circle cx="256" cy="236" r="190" fill="${halo([[coeur, 1], [coeur, 0.55], [coeur, 0]])}"/>` + anneau(206, 9, clair(bord, 0.42), 2) + anneau(219, 9, bord, 3) + clous;
}

/** Un gonfalon pendu à sa hampe : (0, 0) = le milieu de la barre. Le motif se pose vers (0, 62). */
const gonfalon = (couleur, bande, motif, { l = 74, h = 176 } = {}) =>
  volume(plaque(-6, -34, 12, 420, 5), P.bois, { h: 2, dx: -3, dy: 0, t: 0.3 }) + volume(plaque(-l - 14, -8, 2 * l + 28, 12, 6), P.laiton, { h: 2, dx: -2, dy: -3 }) + volume(disque(-l - 14, -2, 9) + disque(l + 14, -2, 9), P.laiton, { h: 1, dx: -2, dy: -2 }) + volume("M0 -58L13 -38L0 -20L-13 -38Z", clair(P.laiton, 0.2), { h: 2, dx: -3, dy: -2 }) +
  tissu(`M${-l} 2H${l}V${h - 34}L${l * 0.5} ${h}L0 ${h - 34}L${-l * 0.5} ${h}L${-l} ${h - 34}Z`, couleur, [[-l * 0.55, 6, -l * 0.6, h - 10, 14, 4], [l * 0.6, 6, l * 0.66, h - 10, 14, -4]], { h: 2, dessus: feuille(plaque(-l, 104, 2 * l, 15, 1) + plaque(-l, 8, 2 * l, 9, 1), bande, 0) }) + motif;

/** Une petite tête simplifiée (repère de la tête, 0;0) : le visage du paquet, sans le superflu. */
const petite = (opts, dessous, dessus, buste) => {
  const v = visage({ rides: 0, joues: 0.8, ...opts });
  return buste + dessous + v.peau + (opts.barbe ? opts.barbe(v.axe) : "") + v.traits + dessus;
};
const BUSTE = "M-138 340C-140 236 -118 170 -56 142C-20 128 20 128 56 142C118 170 140 236 138 340Z";
const COU = (teint) => feuille("M-36 60H36V140Q0 180 -36 140Z", sombre(teint, 0.18), 1);

// ---------------------------------------------------------------------------------------------------
// Les fantassins : casques à nasal, mur de boucliers, lames levées
// ---------------------------------------------------------------------------------------------------

const BRIQUE = "#c4573f";
const ACIER = "#aebbd1";
const casque = (tour, crete) =>
  volume("M-78 -22C-88 -96 -48 -138 0 -146C48 -138 88 -96 78 -22C50 -40 -50 -40 -78 -22Z", ACIER, { h: 2, dx: -7, dy: -7, t: 0.28 }) + feuille(fuseau(-54, -58, -20, -124, 13, -8), clair(ACIER, 0.75), 0) + feuille(ruban([[-84, -18], [-44, -36], [0, -41], [44, -36], [84, -18]], 19), P.laiton, 1) +
  feuille(plaque(tour * 24 - 8, -46, 16, 62, 6), P.laiton, 1) + [-58, -28, 30, 58].map((x) => rivet(x, Math.round(-30 - (1 - (x / 80) ** 2) * 9), 5, "#e9c98a")).join("") + (crete ? volume("M-10 -140C-26 -176 8 -206 56 -190C40 -184 34 -168 14 -140Z", crete, { h: 1, dx: -4, dy: -3 }) : volume(disque(0, -148, 11), P.laiton, { h: 1, dx: -2, dy: -3 }));
const plastron = () => volume(BUSTE, BRIQUE, { h: 3, t: 0.22 }) + volume("M-84 166C-40 200 40 200 84 166L104 340H-104Z", ACIER, { h: 1, dx: -7, dy: -6, t: 0.26 });
const colSoldat = tissu("M-58 118C-66 134 -66 146 -58 156C-24 180 24 180 58 156C66 146 66 134 58 118C40 146 -40 146 -58 118Z", "#efb75c", [], { h: 1 });

export function fantassins() {
  const tete = (o) => petite({ sourcils: { couleur: o.poil, e: 11, l: 40, incline: o.incline ?? 3, arc: 6, y: -22 }, ...o }, COU(o.teint), colSoldat + casque(o.tour, o.crete), plastron());
  const gauche = tete({ teint: "#8a5642", forme: "ovale", tour: -0.3, poil: "#2f2436", nez: "large", yeux: { iris: "#6b3f2a", h: 14, l: 19, cils: 0.6 }, bouche: { type: "neutre", l: 19, levre: "#b45a55", trait: "#4f2231" }, crete: "" });
  const droite = tete({ teint: "#f3c5a2", forme: "carree", tour: 0.3, poil: "#c98a3c", nez: "fort", yeux: { iris: "#5d86b4", h: 13, l: 18 }, bouche: { type: "fier", l: 20 }, crete: "" });
  const milieu = tete({
    teint: "#e2a57c", forme: "large", tour: 0.05, poil: "#6b4030", nez: "droit", yeux: { iris: "#6f8a4a", h: 13, l: 18, ouvert: [0.85, 0.85] }, bouche: false, crete: "#d8475a",
    incline: 6,
  });
  const moustache = feuille("M2 44C-12 34 -36 38 -46 60C-28 68 -10 64 2 56C14 64 32 68 50 60C40 38 16 34 2 44Z", "#6b4030", 1) + feuille("M-13 68Q2 74 17 67Q8 78 2 78Q-6 78 -13 68Z", "#7a3540", 0);
  const ecu = (x, y, r) => bouclier(x, y, r, { couleur: "#6485b8" });
  return calques([
    ["fond", medaillon({ ciel: "#fbdcb2", rayon: "#f5bf8c", bord: "#b9543f" })],
    ["cape", poser(gonfalon("#fff1d6", BRIQUE, poser(bouclier(0, 0, 34, { couleur: "#5f7fae" }), 0, 58)), 256, 58)],
    ["corps", poser(epee(236, 25), 74, 372, -5) + poser(epee(236, 25), 438, 372, 5) + poser(gauche, 146, 268, -3, 0.62) + poser(droite, 366, 268, 3, 0.62)],
    ["tete", poser(milieu + moustache, 256, 262, 0, 0.7)],
    ["arme", ecu(134, 424, 76) + ecu(378, 424, 76) + ecu(256, 438, 92)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
// Les archers-chasseurs : capuches en pointe, arcs, et le chien
// ---------------------------------------------------------------------------------------------------

const CAPUCHE = "M-30 -128C0 -148 34 -152 66 -150C112 -146 146 -120 156 -66C134 -88 112 -84 102 -58C108 -14 104 52 72 112Q0 146 -74 112C-104 60 -114 14 -106 -34C-100 -78 -72 -108 -30 -128Z";
const TROU = "M0 -94C44 -94 70 -56 68 -4C66 46 40 92 -2 108C-42 92 -68 46 -70 -4C-72 -56 -44 -94 0 -94Z";
const encapuchonne = (o) => {
  const c = o.drap;
  const m = o.miroir ? -1 : 1;
  const manteau = volume(BUSTE, sombre(c, 0.12), { h: 3, t: 0.22 }) + tissu("M-70 104C-112 126 -146 160 -156 204C-100 244 100 244 156 204C146 160 112 126 70 104Q0 146 -70 104Z", c, [[-80, 130, -116, 220, 16, -6], [80, 130, 116, 220, 16, 6]], { h: 2 });
  const avant = collage(`<path fill-rule="evenodd" d="${CAPUCHE}${TROU}" fill="${degrade([clair(c, 0.14), c, sombre(c, 0.14)], 58)}"/>`, 2) + feuille(fuseau(-90, -36, -26, -120, 20, -12), clair(c, 0.35), 0) + feuille(fuseau(52, -96, 142, -88, 16, -14), sombre(c, 0.28), 0);
  return petite(o, "", "", manteau + poser(feuille(CAPUCHE, sombre(c, 0.5), 1), 0, 0, 0, [m, 1])) + (o.cheveux ?? "") + poser(avant, 0, 0, 0, [m, 1]) + (o.dessus ?? "") + volume(disque(0, 128, 15), P.laiton, { h: 1, dx: -3, dy: -3 });
};
/** Le chien de piste, de face, la langue pendante. */
const chien = () => {
  const r = "#b9764a";
  return (
    volume("M-74 150C-78 90 -56 58 0 54C56 58 78 90 74 150Z", r, { h: 3, t: 0.2 }) + feuille("M-26 66C-34 100 -22 132 0 150C22 132 34 100 26 66Z", "#fff1dc", 1) + feuille(ruban([[-46, 62], [0, 80], [46, 62]], 15), "#c9483f", 1) + rouage(0, 82, 13, { dents: 8, h: 1 }) +
    volume(courbe([[-32, -56], [0, -64], [32, -56], [50, -26], [44, 12], [26, 44], [0, 54], [-26, 44], [-44, 12], [-50, -26]]), r, { h: 2, dx: -4, dy: -5, t: 0.2 }) + feuille("M0 -62C10 -40 10 -10 26 14C36 34 18 54 0 54C-18 54 -36 34 -26 14C-10 -10 -10 -40 0 -62Z", "#fff1dc", 0) +
    volume("M-34 -54C-66 -58 -84 -28 -78 16C-74 34 -60 32 -54 16C-48 -6 -40 -24 -30 -34Z", sombre(r, 0.34), { h: 2, dx: -4, dy: -4 }) + volume("M34 -54C66 -58 84 -28 78 16C74 34 60 32 54 16C48 -6 40 -24 30 -34Z", sombre(r, 0.34), { h: 2, dx: -4, dy: -4 }) +
    feuille(disque(-21, -14, 8.5, 9.5) + disque(21, -14, 8.5, 9.5), "#33233f", 0) + feuille(disque(-24, -18, 3) + disque(18, -18, 3), "#ffffff", 0) + volume("M0 6C12 6 18 12 16 20C14 28 6 30 0 30C-6 30 -14 28 -16 20C-18 12 -12 6 0 6Z", "#3a2a45", { h: 1, dx: -2, dy: -2 }) + feuille("M-18 36Q0 46 18 36Q10 48 0 48Q-10 48 -18 36Z", "#6b2f3a", 0) + feuille("M-3 44C-4 62 4 72 12 66C18 60 14 50 13 41Z", "#f08a86", 1)
  );
};

export function archers_chasseurs() {
  const [VERT, OLIVE, SARCELLE] = ["#5a9a5b", "#a08d45", "#3f8f88"];
  const s = (couleur, incline) => ({ couleur, e: 10, l: 40, incline, arc: 6, y: -23 });
  const gauche = encapuchonne({ drap: OLIVE, miroir: true, teint: "#f3c5a2", forme: "fine", tour: -0.35, nez: "long", yeux: { iris: "#7d8a3c", h: 13, l: 18, ouvert: [0.8, 0.8] }, sourcils: s("#8a4f2c", 4), bouche: { type: "demi", l: 19 }, cheveux: meches([[-20, -84, -54, -34, 26, 8], [10, -86, -14, -44, 24, 6], [36, -72, 52, -30, 20, -4]], "#c9702f", 1) });
  const droite = encapuchonne({ drap: SARCELLE, teint: "#8a5642", forme: "ovale", tour: 0.35, nez: "large", yeux: { iris: "#8a5a30", h: 14, l: 19, cils: 0.6 }, sourcils: s("#2f2436", 3), bouche: { type: "neutre", l: 18, levre: "#b45a55", trait: "#4f2231" }, cheveux: bourrelet([[-44, -58], [-20, -76], [8, -80], [36, -66], [52, -42]], [15, 19], "#362a42", { h: 1, graine: 3 }) });
  const milieu = encapuchonne({ drap: VERT, cheveux: meches([[-30, -88, -56, -46, 24, 6], [-6, -92, -26, -60, 24, 5], [18, -90, 4, -62, 22, 4], [38, -76, 50, -40, 20, -5]], "#a5a3b2", 1), teint: "#e2a57c", forme: "carree", tour: 0.15, nez: "fort", yeux: { iris: "#5d7f9a", h: 13, l: 18, ouvert: [0.8, 0.8] }, sourcils: s("#7d7a8c", 2), bouche: { type: "fier", l: 19 }, barbe: () => feuille("M-52 30C-48 70 -22 98 6 98C34 96 54 68 56 30C44 50 30 42 6 42C-18 42 -38 50 -52 30Z", "#a5a3b2", 1), dessus: plume(-88, -50, -16, "#f08a4b", 1.05, { bout: "#fff3df" }) });
  const fleches = (x, y, a) => poser([-13, 0, 13].map((dx, i) => poser(feuille(plaque(-2.5, 0, 5, 110, 2), P.bois, 0) + feuille("M0 -22L10 -10V22L0 12L-10 22V-10Z", ["#fff3df", "#f08a4b", "#fff3df"][i], 1), dx, i === 1 ? -10 : 0, (i - 1) * 7)).join(""), x, y, a);
  return calques([
    ["fond", medaillon({ ciel: "#f3f0b4", rayon: "#d3df8b", bord: "#6d8f45" })],
    ["cape", poser(gonfalon(VERT, "#f3e2b0", poser(plume(0, 36, 24, "#fff3df", 0.86) + feuille(ruban([[-34, 34], [36, -16]], 6) + "M46 -24L22 -22L37 -4Z", "#f0bd58", 1), 0, 56)), 256, 58) + fleches(108, 176, -22) + fleches(404, 176, 22)],
    ["corps", poser(gauche, 150, 280, -3, 0.62) + poser(droite, 364, 280, 3, 0.62)],
    ["tete", poser(milieu, 250, 272, 0, 0.72)],
    ["arme", poser(arc(330, { couleur: "#a9683f" }), 72, 330, 186) + poser(arc(330, { couleur: "#a9683f" }), 440, 330, -6) + poing({ x: 72, y: 332, angle: 6, taille: 0.92, cote: -1, peau: "#f3c5a2" }) + poing({ x: 440, y: 332, angle: -6, taille: 0.92, peau: "#8a5642" })],
    ["accessoire", poser(chien(), 318, 424, 5, 0.92)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
// Les apprentis mages : chapeaux trop grands, robes trop longues, bâtons étoilés
// ---------------------------------------------------------------------------------------------------

const etoile = (x, y, r, c = "#ffd766") => Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; const b = a + Math.PI / 5; return `${i ? "L" : "M"}${Math.round((x + Math.cos(a) * r) * 10) / 10} ${Math.round((y + Math.sin(a) * r) * 10) / 10}L${Math.round((x + Math.cos(b) * r * 0.48) * 10) / 10} ${Math.round((y + Math.sin(b) * r * 0.48) * 10) / 10}`; }).join("") + "Z";
const chapeau = (c, m, penche = 0) =>
  poser(
    volume("M-72 -44C-56 -110 -30 -170 18 -214C40 -232 84 -228 104 -196C80 -200 66 -190 62 -172C66 -124 72 -84 76 -44C40 -26 -40 -26 -72 -44Z", c, { h: 2, dx: -7, dy: -5, t: 0.24 }) + feuille(etoile(4, -112, 17) + etoile(38, -168, 10) + etoile(-32, -74, 8), "#ffd766", 0) + feuille(ruban([[-74, -52], [0, -38], [77, -52]], 16), P.laiton, 1) +
      volume("M-138 -30C-90 -66 -60 -52 0 -40C60 -52 92 -66 140 -32C104 -4 50 6 0 4C-50 6 -100 -2 -138 -30Z", c, { h: 3, dx: -4, dy: -6, t: 0.24 }),
    0, -15, penche, [m, 1]);
const robe = (c) => volume("M-166 360C-164 240 -130 168 -62 138C-20 124 20 124 62 138C130 168 164 240 166 360Z", c, { h: 3, t: 0.22 }) + feuille(etoile(-92, 226, 14) + etoile(84, 262, 12) + etoile(-34, 290, 10) + etoile(96, 200, 8), "#ffd766", 0);
const colRobe = (c, h = 0) => volume(`M-66 ${104 - h}C-84 130 -84 156 -70 172C-26 200 26 200 70 172C84 156 84 130 66 ${104 - h}C40 ${140 - h} -40 ${140 - h} -66 ${104 - h}Z`, clair(c, 0.22), { h: 1, dx: -4, dy: -5 });
const baton = (l) => volume(plaque(-7, -l, 14, l + 170, 6), P.bois, { h: 2, dx: -3, dy: 0, t: 0.3 }) + feuille(plaque(-11, -l + 26, 22, 9, 3), P.cuivre, 1) + `<circle cx="0" cy="${-l - 26}" r="62" fill="${halo([["#fff0a8", 0.95], ["#ffd766", 0]])}"/>` + volume(etoile(0, -l - 24, 36), "#ffd766", { h: 2, dx: -3, dy: -4 });

export function mages() {
  const [INDIGO, VIOLET, ROSE] = ["#5d62b8", "#8a5fc4", "#c06bb0"];
  const s = (couleur, incline, y = -28) => ({ couleur, e: 9, l: 36, incline, arc: 7, y });
  const mage = (o) => petite(o, COU(o.teint) + (o.nuque ?? ""), (o.lunettes ?? "") + colRobe(o.drap, o.haut ?? 0) + chapeau(o.drap, o.m ?? 1, o.penche ?? 0), robe(o.drap));
  const gauche = mage({ drap: ROSE, m: -1, penche: -4, teint: "#8a5642", forme: "ronde", tour: -0.3, nez: "menu", yeux: { iris: "#6b3f2a", h: 16, l: 19, cils: 0.7 }, sourcils: s("#2f2436", -3), bouche: { type: "sourire", l: 18, levre: "#b45a55", trait: "#4f2231" }, nuque: bourrelet([[-70, 0], [-78, 34], [-62, 66], [70, 0], [76, 34], [60, 62]], [22, 28], "#3a2c42", { h: 2, graine: 5 }) });
  const droite = mage({ drap: INDIGO, penche: 5, teint: "#fcd7bd", forme: "ovale", tour: 0.3, nez: "retrousse", taches: true, yeux: { iris: "#5aa3a0", h: 15, l: 18, regard: [-3, -3] }, sourcils: s("#c9702f", -6, -30), bouche: { type: "ouverte", l: 9 }, nuque: meches([[-50, -10, -82, 40, 26, 6], [-46, 10, -66, 66, 24, 4], [50, -10, 78, 38, 24, -6]], "#d9793a", 2) });
  // le plus petit : le col lui monte au menton, le chapeau lui tombe sur l'œil, de grosses lunettes
  const milieu = mage({
    drap: VIOLET, penche: 6, haut: 22, teint: "#efb98f", forme: "ronde", tour: -0.05, nez: "menu", yeux: { iris: "#6d4a2f", h: 15, l: 18, regard: [0, -1] }, sourcils: false, bouche: { type: "demi", l: 15 },
    nuque: meches([[-46, -10, -84, 30, 30, 6], [-50, 10, -76, 56, 26, 5], [46, -10, 84, 30, 30, -6], [50, 10, 76, 56, 26, -5]], "#4a3a52", 2),
    lunettes: feuille(`${disque(-31, 2, 28)}${disque(-31, 2, 22)}${disque(28, 2, 28)}${disque(28, 2, 22)}${plaque(-6, -3, 6, 6, 2)}`, P.laiton, 1) + feuille(fuseau(-44, 10, -30, -14, 6, -3) + fuseau(15, 10, 29, -14, 6, -3), "#ffffff", 0, 'opacity=".7"'),
  });
  // les manches pendent bien plus bas que les mains
  const manche = (x, y, m, c) => poser(tissu("M-20 -34C6 -48 34 -34 44 -6C60 40 62 86 44 124C22 132 -2 126 -14 112C2 74 -6 22 -20 -34Z", c, [[14, -26, 22, 110, 14, 4]], { h: 2 }) + feuille("M44 124C22 132 -2 126 -14 112L-10 98C4 110 26 114 48 108Z", P.laiton, 1), x, y, 0, [m, 1]);
  return calques([
    ["fond", medaillon({ ciel: "#f2dcfa", rayon: "#d9bdf2", bord: "#6b4fb0" })],
    ["cape", poser(gonfalon("#5b4fae", "#ffd766", poser(rouage(0, 0, 33, { dents: 12, moyeu: 0, h: 1 }) + feuille(etoile(0, 1, 24, ""), "#fff3c4", 1), 0, 54), { l: 62, h: 160 }), 256, 58)],
    ["corps", poser(gauche, 148, 290, -3, 0.6) + poser(droite, 366, 290, 3, 0.6)],
    ["tete", poser(milieu, 256, 332, 0, 0.66)],
    ["arme", poser(baton(210), 66, 366, -3, 0.96) + manche(74, 356, -0.86, clair(ROSE, 0.08)) + poser(baton(210), 446, 366, 3, 0.96) + manche(438, 356, 0.86, clair(INDIGO, 0.08))],
  ]);
}
