// Les bataillons : un médaillon, trois silhouettes serrées, une bannière. On y retrouve les couleurs des vétérans.
import * as S from "./style.mjs";
const { PEAUX, M, CHEVEUX, ENCRE, forme, trait, aplat, place, plis, rivet } = S;

const OR = M.laiton;
const A = M.acier;
const BOIS = M.bois;

/** Fond de troupe : quartiers rayonnants à plat, cercle de laiton, sol. Rien à voir avec le halo d'un héros. */
function medaillon([clair, vif, profond], sol) {
  let quartiers = "";
  for (let i = 0; i < 16; i += 2) {
    const q = (k) => { const a = ((k + 0.5) / 16) * Math.PI * 2; return `${Math.round(256 + Math.cos(a) * 400)} ${Math.round(250 + Math.sin(a) * 400)}`; };
    quartiers += `M256 250L${q(i)} ${q(i + 1)}z`;
  }
  return (
    `<rect width="512" height="512" fill="${profond}"/><circle cx="256" cy="256" r="240" fill="${vif}"/>` +
    S.dedans(S.ovale(256, 256, 236, 236, 0, 20), `<path d="${quartiers}" fill="${clair}" opacity=".55"/><circle cx="256" cy="250" r="130" fill="${clair}" opacity=".7"/>` + forme("0,404! 120,384 256,378 392,384 512,404! 512,540! 0,540!", sol.base, { w: 5, ombre: sol.ombre, decal: 10, lumiere: sol.clair, lisere: 6 })) +
    `<circle cx="256" cy="256" r="244" fill="none" stroke="${ENCRE}" stroke-width="24"/><circle cx="256" cy="256" r="244" fill="none" stroke="${OR.base}" stroke-width="15"/><circle cx="256" cy="256" r="248" fill="none" stroke="${OR.ombre}" stroke-width="5"/><circle cx="256" cy="256" r="239" fill="none" stroke="${OR.clair}" stroke-width="3"/>`
  );
}

/** Petite tête ronde, centrée en (0;0), rayon 44 : assez de visage pour être quelqu'un, pas assez pour être un héros. */
function minois(peau, { vers = 0, bouche = "sourire", sourcil = ENCRE, taches = false, clos = false } = {}) {
  const v = vers * 7;
  const oeil = (x) => (clos ? S.oeilClos(x, 8, 7, 1, 3.6) : S.ellipse(x, 7, 5, 8, ENCRE) + S.cercle(x + 1.8, 4, 2.2, "#fff"));
  const b = {
    sourire: trait([[v - 11, 24], [v, 29], [v + 12, 22]], [0.6, 3.2, 0.6]),
    serree: trait([[v - 9, 26], [v + 10, 25]], [2.8, 2.8]),
    rond: S.ellipse(v, 27, 5.4, 6.4, "#5b1e35"),
    dents: S.boucheOuverte([[v - 12, 21, 1], [v, 24], [v + 13, 20, 1], [v + 8, 31], [v - 6, 32]], { fond: "#fffaf0" }),
  }[bouche];
  return (
    S.oreille(-41, 8, peau, { dir: 1, h: 26, l: 11, w: 3.6 }) + S.oreille(41, 8, peau, { dir: -1, h: 26, l: 11, w: 3.6 }) +
    forme("0,-44 -30,-36 -43,-8 -40,16 -24,38 0,47 24,38 40,16 43,-8 30,-36", peau.base, { w: 5, ombre: peau.ombre, decal: 9, dedans: aplat("-60,-60 60,-60 60,-14 0,-20 -60,-8", peau.ombre) + S.ellipse(v - 22, 19, 8, 5, peau.joue) + S.ellipse(v + 23, 19, 8, 5, peau.joue) }) +
    oeil(v - 15) + oeil(v + 16) + trait([[v - 25, -6], [v - 16, -10], [v - 6, -6]], [0.8, 4.4, 2], sourcil) + trait([[v + 7, -6], [v + 17, -10], [v + 26, -6]], [2, 4.4, 0.8], sourcil) + trait([[v + 2, 8], [v + 6, 15], [v, 17]], [0.4, 2.4, 0.6], peau.creux) + b + (taches ? S.semis([[v - 24, 14], [v - 18, 17], [v + 19, 17], [v + 25, 14]], 1.6, "#c0683f") : "")
  );
}
/** Buste : épaules et tunique sous une tête en (0;0). */
const buste = (m, l = 70, dedans = "") => forme([[-24, 34], [-l * 0.72, 52], [-l, 96], [-l * 1.14, 262, 1], [l * 1.14, 262, 1], [l, 96], [l * 0.72, 52], [24, 34], [0, 48]], m.base, { w: 5.5, ombre: m.ombre, decal: 16, lumiere: m.clair, lisere: 5, dedans });

/** Bannière de bataillon : hampe en (x), étoffe à deux pointes, emblème au centre. */
function banniere(x, etoffe, bande, embleme) {
  return (
    forme([[x - 6, 28, 1], [x + 6, 28, 1], [x + 7, 420, 1], [x - 7, 420, 1]], BOIS.base, { w: 5, ombre: BOIS.ombre, decal: 5 }) + forme([[x - 92, 54, 1], [x + 92, 54, 1], [x + 92, 66, 1], [x - 92, 66, 1]], BOIS.base, { w: 4.5, ombre: BOIS.ombre, decal: 4 }) + S.rouage(x, 34, 20, { dents: 8 }) +
    forme([[x - 82, 62, 1], [x + 82, 62, 1], [x + 78, 130], [x + 84, 232, 1], [x + 42, 206, 1], [x, 236, 1], [x - 42, 206, 1], [x - 84, 232, 1], [x - 78, 130]], etoffe.base, {
      w: 6, ombre: etoffe.ombre, decal: 12, lumiere: etoffe.clair, lisere: 4,
      dedans: aplat([[x - 90, 56, 1], [x + 90, 56, 1], [x + 90, 84, 1], [x - 90, 84, 1]], bande.base) + aplat([[x - 90, 56, 1], [x - 60, 56, 1], [x - 60, 260, 1], [x - 90, 260, 1]], bande.base) + aplat([[x + 60, 56, 1], [x + 90, 56, 1], [x + 90, 260, 1], [x + 60, 260, 1]], bande.base),
    }) + embleme
  );
}

// ---------------------------------------------------------------------------------------------------
// Fantassins : trois casques, trois boucliers ronds, un mur
// ---------------------------------------------------------------------------------------------------

const TABARD = { base: "#d9762f", ombre: "#8a3a34", clair: "#ffb469" };
const INDIGO = { base: "#3f4bb0", ombre: "#26266e", clair: "#8b9cf4" };
const CREME = { base: "#fff1d0", ombre: "#d9aa86", clair: "#ffffff" };
const BRIQUE = { base: "#dc5a3c", ombre: "#8e2c42", clair: "#ff9a6e" };

const casque = (type) => {
  const o = { w: 5.5, ombre: A.ombre, decal: 12, lumiere: A.vif, lisere: 5 };
  if (type === "chapeau") return forme("-40,-16! -36,-48 0,-66 36,-48 40,-16!", A.base, o) + forme("-68,-8! -44,-26 0,-32 44,-26 68,-8! 40,-10 0,-14 -40,-10", A.base, { ...o, decal: 6 }) + rivet(-22, -30, 3.4) + rivet(22, -30, 3.4);
  const plumet = type === "plumet" ? forme("0,-66! -12,-88 -42,-98 -66,-86! -44,-80 -30,-62 -8,-54!", BRIQUE.base, { w: 4.5, ombre: BRIQUE.ombre, decal: 6, lumiere: BRIQUE.clair, lisere: 3 }) : "";
  return plumet + forme("-50,0! -50,-36 -28,-66 0,-76 28,-66 50,-36 50,0! 34,-10 0,-14 -34,-10", A.base, o) + forme("-52,2! -52,-14! 0,-24 52,-14! 52,2! 8,-8! 6,16! -4,16! -6,-8!", OR.base, { w: 4.5, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 }) + trait("6,-70 4,-46 2,-24", [0, 4, 0], A.ombre);
};
function rondache(r, motif) {
  const f = { quart: aplat([[0, 0, 1], [0, -r, 1], [r, -r, 1], [r, 0, 1]], BRIQUE.base) + aplat([[0, 0, 1], [0, r, 1], [-r, r, 1], [-r, 0, 1]], BRIQUE.base), chevron: aplat([[-r, r * 0.5, 1], [0, -r * 0.55, 1], [r, r * 0.5, 1], [r, r, 1], [0, r * 0.05, 1], [-r, r, 1]], INDIGO.base), bande: aplat([[-r, -r * 0.26, 1], [r, -r * 0.26, 1], [r, r * 0.26, 1], [-r, r * 0.26, 1]], TABARD.base) }[motif];
  return forme(S.ovale(0, 0, r, r, 0, 12), A.base, { w: 6, ombre: A.ombre, decal: 9, lumiere: A.vif, lisere: 5 }) + S.contour(S.ovale(0, 0, r * 0.8, r * 0.8, 0, 12), { w: 3.4 }) + forme(S.ovale(0, 0, r * 0.8, r * 0.8, 0, 12), CREME.base, { w: 0, ombre: CREME.ombre, decal: 9, dedans: f }) + forme(S.ovale(0, 0, r * 0.26, r * 0.26, 0, 10), OR.base, { w: 4.5, ombre: OR.ombre, decal: 5, lumiere: OR.vif, lisere: 3 });
}
const epee = () => forme("-9,0! 9,0! 7,-120! 0,-146! -7,-120!", "#eef4ff", { w: 5, ombre: "#8fa0d0", decal: 6 }) + forme("-28,-4! 28,-4! 28,8! -28,8!", OR.base, { w: 4.5, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 }) + forme("-6,8! 6,8! 6,40! -6,40!", M.cuir.base, { w: 4.5 });

function fantassins() {
  S.dessin();
  return [
    S.calque("fond", medaillon(["#fff0d0", "#f0b45c", "#8a3a34"], { base: "#c98a4c", ombre: "#8a4a3a", clair: "#ffcf86" })),
    S.calque("cape", banniere(256, CREME, INDIGO, place(epee(), { x: 238, y: 158, r: 40, e: 0.44 }) + place(epee(), { x: 274, y: 158, r: -40, e: 0.44 })) + place(epee(), { x: 98, y: 232, r: -14 }) + place(epee(), { x: 414, y: 232, r: 14 })),
    S.calque("corps", place(buste(TABARD, 66) + minois(PEAUX.mate, { vers: -1, bouche: "serree" }) + casque("chapeau"), { x: 146, y: 262, e: 1.02 }) + place(buste(TABARD, 66) + S.tresse("40,10 52,44 46,84", 18, CHEVEUX.chatains) + minois(PEAUX.claire, { vers: 1, taches: true }) + casque("simple"), { x: 366, y: 262, e: 1.02 })),
    S.calque("tete", place(buste(TABARD, 72) + minois(PEAUX.noire, { bouche: "dents" }) + casque("plumet"), { x: 256, y: 262, e: 1.2 })),
    S.calque("arme", place(rondache(74, "chevron"), { x: 126, y: 402 }) + place(rondache(74, "bande"), { x: 386, y: 402 }) + place(rondache(86, "quart"), { x: 256, y: 418 })),
  ];
}

// ---------------------------------------------------------------------------------------------------
// Archers et chasseurs : deux capuches, un chapeau, un chien
// ---------------------------------------------------------------------------------------------------

const TURQ = { base: "#1f9e98", ombre: "#13566e", clair: "#7fe6d2" };
const FEUTRE = { base: "#6b7a3c", ombre: "#3a3f3c", clair: "#a8b85a" };
const FAUVE = { base: "#d08a4a", ombre: "#84483a", clair: "#ffc07a" };

const capuchon = (m) =>
  forme("-30,48! -56,24 -60,-16 -44,-52 -14,-74 26,-104! 28,-78 44,-54 60,-16 56,24 30,48! 44,16 42,-14 26,-36 0,-42 -26,-36 -42,-14 -44,16", m.base, { w: 5.5, ombre: m.ombre, decal: 12, lumiere: m.clair, lisere: 5 }) + plis(4, "14,-86 18,-70 30,-56");
/** Arc bandé, corde à droite (ex: -1 pour l'autre côté). */
const arc = (h) => trait([[0, -h], [-4, 0], [0, h]], [2.6, 2.6, 2.6], "#fffaf0") + forme(S.ruban([[6, -h - 8], [-12, -h * 0.9], [-40, -h * 0.4], [-46, 0], [-40, h * 0.4], [-12, h * 0.9], [6, h + 8]], [8, 12, 15, 18, 15, 12, 8], 8), BOIS.base, { w: 5, ombre: BOIS.ombre, decal: 5, lumiere: BOIS.clair, lisere: 3 }) + trait([[-45, -14], [-46, 0], [-45, 14]], [18, 19, 18], M.cuir.ombre);
function chien() {
  const f = FAUVE;
  return (
    forme("-52,40! -58,110! 58,110! 50,40! 20,20 -20,20", f.base, { w: 5.5, ombre: f.ombre, decal: 14, lumiere: f.clair, lisere: 4, dedans: aplat("-20,40 24,40 30,120 -26,120", "#fff1d8") }) +
    forme("0,-44 -26,-40 -40,-20 -38,8 -22,34 0,44 22,34 38,8 40,-20 26,-40", f.base, { w: 5.5, ombre: f.ombre, decal: 9, lumiere: f.clair, lisere: 4, dedans: aplat("-8,-60! 10,-60! 9,-6 18,14 34,28 0,60 -34,28 -18,14 -9,-6", "#fff1d8") }) +
    forme("-24,-40! -52,-44 -68,-10 -58,26! -44,16 -34,-8", f.ombre, { w: 5, ombre: "#5c2c34", decal: 6 }) + forme("26,-40! 52,-46 70,-14 62,22! 46,14 36,-8", f.ombre, { w: 5, ombre: "#5c2c34", decal: 6 }) +
    S.ellipse(-17, -6, 5.4, 7.6, ENCRE) + S.ellipse(18, -6, 5.4, 7.6, ENCRE) + S.cercle(-15, -9, 2.2, "#fff") + S.cercle(20, -9, 2.2, "#fff") + S.ellipse(1, 10, 11, 7.4, ENCRE) + S.ellipse(4, 7.6, 4, 2, "#a99ad0") +
    S.boucheOuverte("-14,22! 1,26 16,22! 12,34 1,38 -10,34", { langue: "-6,30 2,28 10,31 8,54 -2,54" }) + aplat("-4,30 8,30 9,46 2,52 -5,46", "#ff7f78", `stroke="${ENCRE}" stroke-width="30"`) +
    forme("-34,42! 0,54 34,42! 36,56! 0,68 -36,56!", BRIQUE.base, { w: 4.5, ombre: BRIQUE.ombre, decal: 4 }) + S.rouage(0, 66, 12, { dents: 8, w: 3.4 })
  );
}

/** Une flèche plantée vers le ciel : l'emblème des archers. */
const fleche = (x, y) =>
  trait([[x, y + 40], [x, y - 14]], [9, 9]) + forme([[x, y - 34, 1], [x + 18, y - 4, 1], [x, y - 12, 1], [x - 18, y - 4, 1]], OR.base, { w: 4, ombre: OR.ombre, decal: 4, lumiere: OR.vif, lisere: 2 }) +
  [-1, 1].map((k) => forme([[x + k * 3, y + 10, 1], [x + k * 19, y + 22, 1], [x + k * 19, y + 44, 1], [x + k * 3, y + 32, 1]], "#fff4dc", { w: 3.4, ombre: "#d2a184", decal: 3 })).join("");

function archers_chasseurs() {
  S.dessin();
  const plume = forme("-30,-52! -58,-76 -96,-80! -84,-64 -90,-52! -60,-42 -34,-40!", "#fff4dc", { w: 4.5, ombre: "#d2a184", decal: 5, dedans: aplat("-100,-90 -70,-90 -66,-40 -100,-40", BRIQUE.base) });
  const chapeau = forme("-36,-26! -34,-62 -14,-78 0,-66 16,-78 34,-60 38,-26!", FEUTRE.base, { w: 5.5, ombre: FEUTRE.ombre, decal: 9, lumiere: FEUTRE.clair, lisere: 5 }) + plume + forme("-72,-14! -44,-32 0,-36 46,-34 76,-24! 48,-12 0,-12 -46,-6", FEUTRE.base, { w: 5.5, ombre: FEUTRE.ombre, decal: 6, lumiere: FEUTRE.clair, lisere: 5 });
  return [
    S.calque("fond", medaillon(["#fbf6d8", "#c9bb6a", "#5f6636"], { base: "#8fae4e", ombre: "#4c7048", clair: "#cfe67a" })),
    S.calque("cape", banniere(256, TURQ, CREME, fleche(222, 124)) + place(arc(124), { x: 104, y: 290, r: 8 }) + place(arc(124), { x: 410, y: 290, r: -8, ex: -1 })),
    S.calque("corps", place(buste(TURQ, 64) + minois(PEAUX.brune, { vers: -1, bouche: "serree" }) + capuchon(TURQ), { x: 160, y: 272, e: 1.06 }) + place(buste({ base: "#8d6a3e", ombre: "#533638", clair: "#c79a5a" }, 64) + minois(PEAUX.halee, { vers: 1, bouche: "dents" }) + chapeau, { x: 352, y: 272, e: 1.06 })),
    S.calque("tete", place(buste(TURQ, 70, plis(5, "-20,70 -26,110 -24,160", "24,70 30,110 26,160")) + minois(PEAUX.claire, { bouche: "sourire" }) + S.trait("-20,-34 -8,-26 -14,-12", [8, 7, 0.4], CHEVEUX.blancs.base) + capuchon(TURQ) + rivet(0, 52, 7), { x: 256, y: 258, e: 1.16 })),
    S.calque("arme", place(chien(), { x: 256, y: 392, e: 1.12 })),
  ];
}

// ---------------------------------------------------------------------------------------------------
// Mages : trois chapeaux trop grands, trois bâtons étoilés
// ---------------------------------------------------------------------------------------------------

const NACRE = { base: "#fff3da", ombre: "#d8b4c0", clair: "#ffffff" };
const PRUNE = { base: "#6a4cc8", ombre: "#38247a", clair: "#ab94ff" };
const NUIT = { base: "#33509e", ombre: "#1f2a62", clair: "#7fa4ee" };
const MAUVE = { base: "#a84ac0", ombre: "#5c2478", clair: "#e79aff" };

/** Chapeau pointu ; bout = où tombe la pointe. */
const pointu = (m, bout = 1, bas = 0) =>
  forme([[-46, -14 + bas, 1], [-34, -60], [-14, -104], [Math.abs(bout) * 22, -132], [Math.abs(bout) * 58, -122, 1], [Math.abs(bout) * 34, -108], [20 + Math.abs(bout) * 4, -84], [36, -50], [46, -14 + bas, 1]].map(([x, y, c]) => [bout < 0 ? -x : x, y, c]), m.base, { w: 5.5, ombre: m.ombre, decal: 12, lumiere: m.clair, lisere: 5, dedans: [[-14, -44, 11], [14, -74, 8], [20, -36, 6]].map(([x, y, r]) => S.etincelle(x, y, r, "#ffe27a", { mince: 0.24 })).join("") }) +
  forme([[-78, -2 + bas, 1], [-46, -22 + bas], [0, -28 + bas], [46, -22 + bas], [78, -2 + bas, 1], [46, -4 + bas], [0, -8 + bas], [-46, -4 + bas]], m.base, { w: 5.5, ombre: m.ombre, decal: 6, lumiere: m.clair, lisere: 5 }) + S.rouage(0, -22 + bas, 11, { dents: 8, w: 3.4 });
const baton = (h, c = "#ffe27a") => forme(S.ruban([[0, 0], [5, -h * 0.35], [-4, -h * 0.7], [2, -h]], [13, 12, 12, 14], 10), BOIS.base, { w: 5, ombre: BOIS.ombre, decal: 4, lumiere: BOIS.clair, lisere: 2 }) + `<circle cx="2" cy="${-h - 14}" r="42" fill="${c}" opacity=".35"/>` + S.etincelle(2, -h - 14, 38, c, { w: 5, mince: 0.26 }) + S.etincelle(2, -h - 14, 18, "#fff", { mince: 0.3 });

function mages() {
  S.dessin();
  const barbiche = forme("-26,20! 0,30 26,20! 22,48 0,84! -22,48", CHEVEUX.blancs.base, { w: 4.5, ombre: CHEVEUX.blancs.ombre, decal: 7 }) + trait("-10,28 0,31 12,27", [0.6, 3, 0.6]);
  return [
    S.calque("fond", medaillon(["#eef4ff", "#86a8f4", "#3b3a9c"], { base: "#6f7ae0", ombre: "#4240a4", clair: "#b4c0ff" }) + S.etincelle(76, 150, 13) + S.etincelle(440, 170, 13) + S.etincelle(180, 64, 10) + S.etincelle(338, 58, 10)),
    S.calque("cape", banniere(256, NACRE, NUIT, S.etincelle(218, 122, 30, "#ffcf3a", { w: 4, mince: 0.26 }) + S.etincelle(218, 122, 13, "#fff", { mince: 0.3 })) + place(baton(196, "#ff9ad8"), { x: 86, y: 400, r: -5 }) + place(baton(196, "#8ff0ea"), { x: 434, y: 400, r: 5 })),
    S.calque("corps", place(buste(MAUVE, 62) + minois(PEAUX.claire, { vers: -1, bouche: "rond", taches: true }) + S.traits(4, "-42,6 -48,30 -40,48", "42,6 48,30 40,48") + pointu(MAUVE, -0.6), { x: 154, y: 298, e: 1.06 }) + place(buste(NUIT, 62) + minois(PEAUX.noire, { vers: 1, bouche: "sourire" }) + pointu(NUIT, 0.6, 12), { x: 360, y: 298, e: 1.06 })),
    S.calque("tete", place(buste(PRUNE, 74, aplat("-14,40! 14,40! 20,240! -20,240!", "#ffe27a") + plis(5, "-40,80 -48,130 -46,180", "40,80 50,130 46,180")) + minois(PEAUX.mate, { bouche: "serree", clos: true, sourcil: "#c8cbe6" }) + barbiche + pointu(PRUNE, 1), { x: 256, y: 290, e: 1.24 })),
    S.calque("accessoire", place(S.montre(0, 0, 24), { x: 256, y: 444 })),
  ];
}

export const troops = { fantassins, archers_chasseurs, mages };
