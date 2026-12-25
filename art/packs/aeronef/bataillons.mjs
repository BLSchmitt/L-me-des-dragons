// Les trois bataillons : équipages serrés, lisibles en rond.
import * as S from "./style.mjs";
import { fondPortrait } from "./ciel.mjs";
import { dirigeable, ile, navire, planeur } from "./engins.mjs";
import { barbeCourte, casque, coiffe, cou, ombreCoiffe, visage } from "./visage.mjs";
const { M, T, PEAUX, forme, trait, traits, place, aplat, g, poing, echarpe, sangle, boucle, rivet, rivets, ruban, rond, lunettes, rouage, helice, halo, etincelle, eclair, cercle } = S;

/** Un membre d'équipage : buste dans le repère 512, tête, couvre-chef, puis ce qu'il tient. */
const membre = ({ peau, tete = [256, 214, 0, 1], v, corps, coiffure = "", avant = "", derriere = "", l = 0.9 }) =>
  derriere + place(cou(peau, { l, tour: v.tour ?? 0.6 }), ...tete) + corps + place(visage({ peau, ...v }).tout + coiffure, ...tete) + avant;
const BUSTE = "222,330 164,346 112,376 84,440 70,640 450,640 436,440 406,376 350,346 298,330 260,360";

// ---------------------------------------------------------------------------------------------------
// Fantassins : infanterie de pont, casques de laiton, boucliers à hélice
// ---------------------------------------------------------------------------------------------------
const BLEU = T("#4f7fc8", { o: "#34549a", l: "#bfe0ff", t: "#1c2656" });
const heaume = (m, plumet) => (plumet ? forme("-10,-116 -40,-150 -90,-156 -128,-132! -96,-128 -110,-106! -78,-112 -50,-96", plumet, { o: 8, w: 3 }) : "") + forme("-84,-14 -90,-60 -62,-104 0,-120 52,-102 72,-60 72,-34! 20,-46 -34,-38! -40,-6 -40,34 -62,48 -80,28", m, { o: 15, r: 6, w: 3.2, dedans: trait("-14,-122 -28,-84 -34,-38", m.t, 2.4) }) + forme(ruban("-46,-30 0,-46 74,-32", 13, "bande"), m, { o: 4, w: 2.8 }) + rivets("-34,-36 0,-44 36,-41 66,-34", 3.6, M.acier) + rouage(-52, -28, 13, M.cuivre, { n: 8 });
const ecu = (x, y, r, m = BLEU, s = 1) => { const d = (q) => `M${-q},0A${q},${q} 0 1 1 ${q},0A${q},${q} 0 1 1 ${-q},0Z`; return place(forme(d(r), M.laiton, { o: r * 0.16, r: 4, w: 3.4 }) + forme(d(r * 0.8), m, { o: r * 0.22, r: 4, w: 2.8 }) + helice(0, 0, r * 0.66, { n: 3, a: 14, m: M.toile }) + rivets([0, 60, 120, 180, 240, 300].map((a) => `${Math.round(Math.cos((a * Math.PI) / 180) * r * 0.9)},${Math.round(Math.sin((a * Math.PI) / 180) * r * 0.9)}`).join(" "), r * 0.045, M.acier), x, y, 0, s); };
const epee = (x, y, r, s = 1) => place(forme("-11,0! 11,0! 9,-190 0,-222! -9,-190", M.acier, { o: [7, 0], w: 3, dedans: aplat("1,0! 11,0! 9,-190! 0,-222!", M.acier.l) }) + forme("-32,-6! 32,-6! 32,8! -32,8!", M.laiton, { o: 5, w: 3 }) + forme("-7,8! 7,8! 7,60! -7,60!", M.cuirSombre, { o: 3 }) + poing(0, 34, M.cuir, { s: 1.15, manchette: M.cuirSombre }), x, y, r, s);
export function fantassins() {
  const tunique = (m) => forme(BUSTE, m, { o: 20, r: 6, w: 3.2 }) + forme("176,380 256,410 340,376! 372,440 366,640 150,640 146,440", M.acier, { o: 16, r: 6, w: 3.2, dedans: trait("256,408 256,640", M.acier.t, 2.6) }) + echarpe("206,344 230,368 262,376 298,366 322,342", 40, T("#e8574f"), { profil: (t) => 0.62 + 0.4 * Math.sin(Math.PI * t) });
  const gauche = membre({ peau: PEAUX.brune, corps: tunique(BLEU), coiffure: heaume(M.laiton), l: 0.9, v: { tour: 0.8, machoire: 0.6, encre: "#24142e", oeil: { w: 32, h: 20, iris: ["#a5642c", "#4a2016", "#ffcf85"], regard: [0.6, -0.3] }, sourcil: { epais: 8, froncer: 0.8 }, bouche: "neutre" }, derriere: epee(120, 330, -14, 1.06) });
  const droite = membre({ peau: PEAUX.rosee, corps: tunique(BLEU), coiffure: heaume(M.laiton), l: 0.75, v: { tour: 0.8, machoire: 0.2, menton: -3, cils: 0.9, sourcils: "#b0562c", taches: true, joues: 0.6, oeil: { w: 34, h: 24, iris: ["#3f9ed0", "#1f5488", "#b8f0ff"], regard: [0.6, -0.3] }, sourcil: { epais: 6, froncer: 0.6 }, bouche: "dents" } });
  const chef = membre({ peau: PEAUX.claire, corps: tunique(BLEU), coiffure: heaume(M.laiton, T("#e8574f")), l: 1.05, v: { tour: 0.8, machoire: 0.9, menton: 2, sourcils: "#8a5a2c", barbe: barbeCourte(T("#c98a3c", { o: "#8f5636" }), { tour: 0.8, menton: 2 }), oeil: { w: 32, h: 18, iris: ["#4a9a6a", "#1d5a44", "#b8f5c0"], regard: [0.5, -0.4] }, sourcil: { epais: 9, froncer: 0.9 }, bouche: "sourire" } });
  return [
    { id: "fond", svg: fondPortrait("azur", { graine: 151, sol: [420, 400], s: [440, 58], engin: navire(96, 84, 0.62, { a: "#a8d8fb", k: 0.2, r: -5 }) }) },
    { id: "corps", svg: place(gauche, -28, 112, 0, 0.72) + S.miroir(place(droite, -28, 122, 0, 0.7)) },
    { id: "arme", svg: epee(424, 268, 20, 0.86) + place(chef, 62, 130, 0, 0.78) + ecu(110, 456, 88) + ecu(404, 460, 86) },
    { id: "eclat", svg: etincelle(482, 96, 18) + etincelle(68, 130, 14) },
  ];
}

// ---------------------------------------------------------------------------------------------------
// Chasseurs : capuches, arcs, planeurs, et la chienne de bord
// ---------------------------------------------------------------------------------------------------
const VERT = T("#5fa84a", { o: "#357050", l: "#d6f59a", t: "#143830" });
const capuche = (m) => ["66,-46! 74,-98 30,-140 -34,-148 -92,-126 -120,-74 -116,-10 -98,48 -70,86! -66,40 -80,-10 -80,-54 -54,-90 0,-102 46,-90!"].map((d) => forme(d, m, { o: 12, r: 6, w: 3.2, dedans: trait("-86,-124 -74,-104 -62,-86", m.t, 2.2, 0.6) })).join("");
const fondCapuche = (m) => place(forme("60,-54 24,-130 -34,-140 -90,-120 -118,-74 -150,-70 -182,-46! -126,-30 -112,40 -78,100 0,116! 30,20!", { ...m, b: m.o }, { o: 0, w: 3.2 }), 256, 214);
const arcs = (x, y, r, s = 1) => place(`<path d="M0,-200C78,-146 40,-40 34,0C40,40 78,146 0,200" fill="none" stroke="${M.bois.t}" stroke-width="19"/><path d="M0,-200C78,-146 40,-40 34,0C40,40 78,146 0,200" fill="none" stroke="${M.bois.b}" stroke-width="12"/>` + trait("0,-200 0,200", "#fffbe8", 3) + rouage(6, -188, 16, M.laiton, { n: 8 }) + rouage(6, 188, 16, M.laiton, { n: 8 }), x, y, r, s);
export function chien(x, y, s) {
  const F = T("#d99a5a", { o: "#a4604a", l: "#ffdca0", t: "#4e2430" }), C = T("#fff1da", { o: "#dcb6a4", t: "#5e3440" });
  return place(
    forme("-70,60 -96,130 -104,260! 110,260! 104,120 70,56", F, { o: 16, r: 4, w: 3.2, dedans: aplat("-20,70 40,70 60,140 40,260! -30,260! -40,140", C.b) }) + echarpe("-64,72 -20,96 30,96 76,68", 34, T("#e8574f"), { profil: (t) => 0.66 + 0.36 * Math.sin(Math.PI * t) }) + echarpe("-60,74 -110,66 -150,86 -200,62", 26, T("#e8574f"), { franges: 4 }) +
      forme("-52,-44! -96,-60 -130,-20 -126,34 -96,40! -76,10 -60,-8", F, { o: 9, w: 3.2 }) + forme("0,-78 50,-66 74,-24 100,6 134,14 142,34 122,58 70,72 10,78 -44,60 -66,10 -50,-52", F, { o: 14, r: 5, w: 3.2, dedans: aplat("30,-80! 52,-40 60,0 90,60 40,90! 160,90! 160,-10! 100,0 74,-30", C.b) + aplat("60,30 90,52 60,80! 160,80! 140,50 100,44", C.o) }) + forme("116,4 138,6 146,20 134,32 118,26", T("#4a2a3a"), { o: 3 }) + trait("134,32 124,50 96,52 78,44", F.t, 3) + forme("92,54! 112,54! 110,78 100,86 92,74", T("#f5808a"), { o: 4, w: 2.6 }) + rond(34, -6, 12, "#fffdf5") + rond(38, -6, 9.4, "#4a2a1c") + rond(42, -10, 3.4, "#fff") + trait("16,-14 34,-22 50,-12", F.t, 4) +
      forme("-40,-56! -46,-96 -70,-116! -30,-126 6,-100 20,-70!", F, { o: 9, w: 3.2 }) + lunettes(14, -56, { r: 10, s: 0.94, tour: 1, verre: ["#c8f0a0", "#4f9a5a"] }),
    x, y, 0, s,
  );
}
export function archers_chasseurs() {
  const tenue = (m) => forme("176,392! 262,428 346,392! 372,470 380,640 142,640 152,470", M.cuir, { o: 14, w: 3.2 }) + forme("196,330 148,338 124,374! 200,400 262,404 330,394 384,368! 358,334 312,326 262,356", m, { o: 11, r: 5, w: 3.2 }) + rivet(262, 392, 9);
  const LIN = T("#f0e2c0", { o: "#cba78e" });
  const N = T("#4a3444", { o: "#2c1c2e", l: "#a07c94", t: "#1a1020" }), BO = T("#e0a848", { o: "#a86a3c", l: "#ffe8a8", t: "#5a3028" });
  const fr = "0,-104 44,-96 62,-66 62,-26! 50,-44! 34,-26! 14,-50! -8,-26! -28,-46! -48,-10! -66,4 -80,-40 -56,-92";
  const chasse = membre({ peau: PEAUX.halee, corps: fondCapuche(VERT) + place(cou(PEAUX.halee, { l: 0.8 }), 256, 214) + forme(BUSTE, LIN, { o: 20, w: 3.2 }) + tenue(VERT), coiffure: coiffe(BO, [fr], { o: 9 }) + capuche(VERT) + lunettes(2, -114, { r: -6, tour: 0.9 }), l: 0.8, v: { tour: 0.95, machoire: 0.25, cils: 0.8, sourcils: "#9a6a34", oeil: { w: 34, h: 23, iris: ["#5aa84a", "#25603a", "#d8ff9a"], regard: [0.7, -0.4] }, sourcil: { epais: 6.5, froncer: 0.8 }, bouche: "sourire" } });
  const BR = T("#a8783c", { o: "#73503c", l: "#f0cc84", t: "#3a2424" });
  const autre = membre({ peau: PEAUX.mate, corps: fondCapuche(BR) + place(cou(PEAUX.mate, { l: 1 }), 256, 214) + forme(BUSTE, LIN, { o: 20, w: 3.2 }) + tenue(BR), coiffure: coiffe(N, [fr], { o: 9 }) + capuche(BR) + lunettes(2, -114, { r: -6, tour: 0.9 }), v: { tour: 0.95, machoire: 0.7, sourcils: "#33222c", barbe: barbeCourte(N, {}), oeil: { w: 31, h: 17, iris: ["#b07a30", "#5a3018", "#ffd890"], regard: [0.7, -0.4] }, sourcil: { epais: 9, froncer: 0.9 }, bouche: "neutre" } });
  return [
    { id: "fond", svg: fondPortrait("feuille", { graine: 161, sol: [420, 408], s: [420, 54], engin: planeur(230, 74, 0.9, { a: "#c8efd8", k: 0.1, c: "#e8574f" }) + planeur(330, 40, 0.45, { a: "#c8efd8", k: 0.3, c: "#f2b63c" }) }) },
    { id: "corps", svg: arcs(58, 230, -10, 0.92) + place(autre, -44, 84, 0, 0.8) },
    { id: "arme", svg: g(arcs(0, 0, 8, 0.96), "translate(456 250)") + place(chasse, 126, 118, 0, 0.82) + chien(110, 372, 0.86) },
  ];
}

// ---------------------------------------------------------------------------------------------------
// Mages : apprentis des étoiles, robes trop longues, bâtons-astrolabes
// ---------------------------------------------------------------------------------------------------
const robe = (m, c) => forme("214,336 160,348 96,392 52,480 30,640 490,640 470,480 420,392 356,348 306,336 260,372", m, { o: 22, r: 7, w: 3.2, dedans: traits(["176,420 160,520 150,640", "340,420 356,520 366,640"], m.t, 2.6, 0.7) + [[120, 470, 13], [400, 480, 11], [210, 560, 12], [318, 540, 9], [150, 580, 9]].map(([x, y, r]) => etincelle(x, y, r, "#fff3b0")).join("") }) + forme("190,340 172,376! 256,430! 344,376! 326,340 256,384", c, { o: 9, r: 4, w: 3 }) + rouage(256, 420, 17, M.laiton, { n: 8 });
const chapeau = (m, c, p = 1) => forme(`-62,-64! -50,-120 -30,-176 -${70 * p},-226 -${118 * p},-222! -${74 * p},-252 ${4},-226 30,-160 54,-110 64,-64!`, m, { o: 15, r: 6, w: 3.2, dedans: etincelle(4, -130, 15, "#fff3b0") + etincelle(-22, -188, 9, "#fff3b0") + traits(["-30,-176 -6,-184 14,-196"], m.t, 2.4) }) + forme(ruban("-66,-68 0,-80 68,-66", 20, "bande"), c, { o: 5, w: 3 }) + forme("-112,-44 -70,-68 0,-70 74,-64 104,-44! 60,-50 0,-54 -60,-46", m, { o: [5, -9], r: 5, w: 3.2 });
const baton = (x, y, r, c, s = 1) => halo(x + Math.sin((r * Math.PI) / 180) * 210 * s, y - Math.cos((r * Math.PI) / 180) * 210 * s, 80 * s, c, 0.8) + place(forme("-7,-170! 7,-170! 7,260! -7,260!", M.bois, { o: 4, w: 3 }) + `<circle cx="0" cy="-210" r="36" fill="none" stroke="${M.laiton.t}" stroke-width="13"/><circle cx="0" cy="-210" r="36" fill="none" stroke="${M.laiton.b}" stroke-width="7"/><ellipse cx="0" cy="-210" rx="36" ry="12" fill="none" stroke="${M.laiton.t}" stroke-width="8" transform="rotate(-28 0 -210)"/><ellipse cx="0" cy="-210" rx="36" ry="12" fill="none" stroke="${M.laiton.l}" stroke-width="3.6" transform="rotate(-28 0 -210)"/>` + etincelle(0, -210, 28, "#fff") + etincelle(0, -210, 18, c) + forme("-13,-176! 13,-176! 9,-158! -9,-158!", M.laiton, { o: 3, w: 2.6 }), x, y, r, s);
export function mages() {
  const V = T("#7d5ad6", { o: "#4d3a9c", l: "#e0caff", t: "#24164e" }), T1 = T("#3aa6b8", { o: "#22708e", l: "#bff6ee", t: "#0f3650" }), RO = T("#e0689a", { o: "#a03f82", l: "#ffc6dc", t: "#4e164a" }), OR = T("#ffd65a", { o: "#d89040", t: "#6a3a28" });
  const ch = (c, l) => coiffe(c, [l ? "60,-30 58,-60 0,-74 -54,-58 -66,-20! -84,-10 -98,40 -92,96! -72,70 -64,30 -56,-20! 0,-46 40,-50" : "62,-40! 50,-30! 40,-46! 22,-28! 6,-46! -14,-24! -30,-42! -50,-6! -62,-14! -72,16! -84,-10 -76,-56 0,-74 56,-62"], { o: 6 });
  const moyen = membre({ peau: PEAUX.noire, corps: robe(V, OR), coiffure: ch(T("#33263c", { o: "#1e1428", l: "#8a72a0", t: "#140c1c" }), 0) + chapeau(V, OR) + lunettes(6, -62, { s: 0.86, r: -2, tour: 0.7, bandeau: false }), l: 0.8, v: { tour: 0.7, machoire: 0.35, encre: "#1e0f1c", sourcils: "#1e1428", oeil: { w: 34, h: 25, iris: ["#b0702c", "#4a2412", "#ffd78a"], regard: [0.3, -0.7] }, sourcil: { epais: 7, froncer: -0.2, lever: 0.8 }, bouche: "dents" } });
  const fille = membre({ peau: PEAUX.rosee, corps: robe(T1, OR), coiffure: ch(T("#f0b04a", { o: "#c06e3c", l: "#ffeaa8", t: "#6a3428" }), 1) + chapeau(T1, OR, 0.8), l: 0.72, v: { tour: 0.7, machoire: 0.2, menton: -5, cils: 0.9, taches: true, joues: 0.7, sourcils: "#a8683a", oeil: { w: 36, h: 27, iris: ["#5a8ae0", "#28449a", "#c0e6ff"], regard: [0.5, -0.6] }, sourcil: { epais: 5.4, froncer: 0.2, lever: 0.8 }, bouche: "sourire" } });
  const petit = membre({ peau: PEAUX.halee, corps: robe(RO, OR), coiffure: ch(T("#8a4a34", { o: "#5a2c34", l: "#e09a68", t: "#30141e" }), 0) + chapeau(RO, OR, 0.7), l: 0.74, v: { tour: 0.7, machoire: 0.25, menton: -7, joues: 0.8, sourcils: "#5a2c2c", oeil: { w: 36, h: 28, iris: ["#4ab06a", "#1c5a48", "#c8ffb0"], regard: [0, -0.8] }, sourcil: { epais: 6, froncer: -0.4, lever: 1.4 }, bouche: "surprise" } });
  return [
    { id: "fond", svg: fondPortrait("lilas", { graine: 171, sol: [430, 420], s: [250, 36], engin: dirigeable(90, 92, 0.6, { a: "#d8c0f8", k: 0.2, c: "#7d5ad6", c2: "#ffd65a", r: -5 }) + ile(438, 116, 0.42, { a: "#e6d6fb", k: 0.35 }) }) },
    { id: "corps", svg: place(fille, -52, 140, 0, 0.7) + S.miroir(place(petit, -58, 176, 0, 0.66)) },
    { id: "arme", svg: baton(52, 330, -6, "#9af0ff", 0.86) + baton(462, 350, 8, "#ffb0e0", 0.78) + place(moyen, 62, 150, 0, 0.76) + baton(330, 390, 14, "#ffe27a", 0.9) + poing(332, 452, PEAUX.noire, { r: 14, s: 0.92, manchette: V }) },
    { id: "eclat", svg: etincelle(196, 120, 10) + etincelle(410, 196, 8) },
  ];
}
export { sangle, boucle, eclair, cercle, casque, ombreCoiffe };
