// Décors : oasis, temple de la tempête, montagnes, temple de la nuit.
import * as S from "./style.mjs";
import { calque } from "./betes.mjs";
import { cirrus, fondCiel, nuage, oiseaux, soleil, vent, AIRS } from "./ciel.mjs";
import { avion, dirigeable, ile, montgolfiere, navire, planeur } from "./engins.mjs";
import { calme, colonne, herbe, palmier, rocher, sapin, tente, terrain } from "./paysage.mjs";
const { M, T, aplat, corde, cercle, decoupe, eclair, etincelle, forme, g, halo, hasard, loin, melange, place, rivets, rond, rouage, ruban, trait, traits, helice, tuyau } = S;

export function oasis() {
  const A = AIRS.rose, D = T("#f7bd80", { o: "#d47a80", l: "#fff0c0", t: "#7c3458" }), D2 = loin(D, "#ffe6d8", 0.45), E = T("#4fc4d8", { o: "#2f86c0", l: "#e8ffff", t: "#24508c" });
  return calque(
    ["fond", fondCiel("rose", 960, 540) + soleil(730, 210, 52, { c: A.s, L: 760, n: 18, reflets: false }) + cirrus(300, 60, 560, "#fff", 0.6, 5) + nuage(200, 280, 460, 130, 7, A.n) + nuage(860, 300, 360, 110, 3, A.n)],
    ["cape", terrain("-20,330 180,290 330,322 520,300 700,326 860,286 980,310", D2, { w: 2 }) + montgolfiere(330, 128, 1.16, { c: "#e8574f", r: -4 }) + montgolfiere(610, 96, 0.62, { c: "#4a9ad8", a: "#ffd0e0", k: 0.2 }) + dirigeable(500, 214, 0.86, { c: "#3fb0a8", r: 3, a: "#ffd8dc", k: 0.1 }) + tuyau("452,264 440,310 470,360 452,404", 9, M.cuivre)],
    ["corps", terrain("-20,376 160,350 340,372 640,372 800,346 980,370", D, { o: [12, -14], r: 6 }) + forme("190,420 260,392 400,382 560,382 710,394 780,424 700,462 480,476 270,462", E, { o: 0, w: 3.6, dedans: aplat("180,380! 800,380! 780,402 600,392 400,392 200,412!", E.o) + rond(660, 420, 60, "#ffe9b0", 0.9, 7) + rond(660, 434, 40, "#ffe9b0", 0.7, 5) + rond(660, 446, 24, "#ffe9b0", 0.6, 4) + g(aplat("430,398 500,394 560,398 500,412", "#2f9a9a", 0.5)) + traits(["300,430 360,426 420,432", "460,446 540,442 600,448", "250,414 280,412"], "#ffffff", 4, 0.8) }) + tente(836, 372, 0.72, "#7a5ac8") + rocher(764, 408, 0.6, T("#d08a80")) + rocher(206, 412, 0.5, T("#d08a80"))],
    ["accessoire", palmier(112, 432, 1.5, { r: 4 }) + palmier(196, 410, 1.06, { r: 10 }) + place(g(palmier(0, 0, 1.4, { r: 5 }), "scale(-1 1)"), 878, 432) + g(palmier(0, 0, 0.92, { r: 8 }), "translate(786 404) scale(-1 1)") + [[250, 446], [300, 462], [700, 456], [740, 440], [160, 440]].map(([x, y]) => herbe(x, y, 1.5, "#2f8468")).join("") + place(rouage(0, 0, 32, M.laiton, { n: 12 }), 446, 408, 0, 0) + place(S.boules([[-14, 0, 9], [0, 4, 11], [14, 0, 9]], T("#ffffff", { o: "#a8e0f0", t: E.t }), { w: 2.4 }), 452, 408)],
    ["arme", terrain("-20,470 200,464 480,488 760,466 980,472", loin(D, "#a8487c", 0.35), { o: [8, -12], r: 5 }) + calme("#5c1c5c", 390, 0.45)],
    ["eclat", vent(["60,150 180,138 260,146", "690,130 800,120 880,128"], "#fff", 0.6) + oiseaux(440, 90, 1.1, "#a04a90")],
  );
}

export function temple_tempete() {
  const N = ["#b8b4f4", "#746ccc", "#4c44a0"], N2 = ["#8a84dc", "#524aa8", "#38307c"], P = T("#d8cdea", { o: "#8478b8", l: "#fff3d0", t: "#2c225e" }), R = T("#7a68b8", { o: "#4a3c8a", l: "#d8c8ff", t: "#20184e" }), Tt = T("#3f8a98", { o: "#28587c", l: "#c8f8e8", t: "#142a4e" });
  return calque(
    ["fond", fondCiel({ ciel: ["#2e2880", "#6a5ac8", "#ffc8a8"] }, 960, 540) + halo(820, 320, 300, "#ffe0a0", 0.7) + nuage(120, 130, 520, 190, 5, N2) + nuage(420, 70, 460, 130, 9, N2) + eclair("176,150 140,214 176,220 126,300 160,306 120,372", 8) + eclair("604,70 576,132 602,138 562,220 588,226 556,292", 7) + nuage(60, 210, 380, 130, 15, N)],
    ["cape", nuage(300, 420, 560, 130, 3, ["#f0dcf4", "#a898dc", "#7a6cc0"]) + navire(392, 196, 1.34, { r: -14, c: "#e0a03c", pavillon: "#e8574f" }) + nuage(420, 330, 260, 56, 21, ["#f0dcf4", "#b8a8e4", "#8a7ccc"], { o: 0.92 })],
    ["corps", terrain("560,560! 566,470 596,440! 584,400 610,372! 700,358 860,350 980,346", R, { o: [20, -14], r: 7, dedans: traits(["590,450 700,470 960,456", "572,510 720,524 960,510"], R.o, 6, 0.6) }) + terrain("-20,470 60,440 140,452 190,500! 230,560!", R, { o: [16, -12], r: 6 }) +
      forme("630,362! 636,342! 948,336! 956,356!", P, { o: 6, w: 3.4 }) + forme("668,340! 940,336! 936,216! 672,216!", T("#4a3c7c", { o: "#30245e", t: P.t }), { o: [24, 0], w: 3, dedans: halo(800, 300, 90, "#ffd070", 0.9) }) + rond(800, 296, 17, "#fff2b0") + [660, 724, 800, 876, 940].map((x, i) => colonne(x, 342, 126, 32, P, { casse: i === 1, bague: i === 0 || i === 4 ? M.laiton : null })).join("") + forme("632,214! 632,192! 968,188! 968,212!", P, { o: 6, r: 4, w: 3.4 }) + forme("636,192! 800,112! 970,188!", P, { o: [12, -8], r: 6, w: 3.4 }) + forme("742,150! 750,92 800,60 850,92 858,148! 800,128!", Tt, { o: [14, -10], r: 6, w: 3.4 }) + trait("800,62 800,20", M.laiton.t, 8) + trait("800,60 800,20", M.laiton.b, 4) + place(helice(0, 0, 40, { n: 4, a: 20, m: M.toile, sy: 0.5 }), 800, 20) + place(rouage(0, 0, 25, M.laiton, { n: 12, fond: "#ffe89a" }), 802, 166) + place(forme("-14,0! 14,0! 18,-40 0,-52 -18,-40", P, { o: 5, w: 3 }), 600, 372)],
    ["accessoire", forme("612,372! 612,300! 606,300! 606,372!", M.bois, { o: 2, w: 2.6 }) + forme("606,302! 560,310 520,294 490,306! 520,322 560,334 606,330!", T("#d8504a"), { o: 7, w: 3 }) + rocher(576, 456, 0.5, R)],
    ["arme", nuage(480, 560, 1100, 110, 31, ["#8a7ccc", "#5c50a8", "#443a8c"]) + calme("#1c144c", 390, 0.5)],
    ["eclat", Array.from({ length: 26 }, (_, i) => { const a = hasard(i + 3), x = a(0, 560), y = a(230, 440); return trait(`${x},${y} ${x - 10},${y + 26}`, "#d8d4ff", 2.4, 0.6); }).join("") + vent(["480,250 580,236 640,244", "220,330 320,318"], "#fff", 0.55)],
  );
}

export function montagnes() {
  const B = T("#5f8fd0", { o: "#3a5ca8", l: "#eaf6ff", t: "#1e2c6c" }), F = loin(B, "#c4e0f4", 0.55), F2 = loin(B, "#c4e0f4", 0.28), N = ["#f0f6ff", "#a8c0e4", "#7f9cd0"];
  const pic = (d, m, neige, w = 3.2, o = [30, -10]) => forme(d, m, { o, r: 8, w, dedans: neige.map((n) => aplat(n, "#ffffff")).join("") });
  return calque(
    ["fond", fondCiel({ ciel: ["#3c6cb8", "#86b8e0", "#eef8f4"] }, 960, 540) + halo(700, 90, 300, "#fffbe0", 0.8) + rond(700, 86, 30, "#fffdf0") + nuage(250, 110, 560, 130, 5, ["#dce8f8", "#9ab2dc", "#7690c8"]) + nuage(860, 130, 340, 110, 9, N)],
    ["cape", pic("180,470! 300,240 372,150! 430,230 480,300 560,470!", F, ["340,190! 372,146! 410,200! 390,220! 376,200! 356,230!"], 2.4) + pic("420,470! 520,290 596,196! 660,290 740,470!", F, ["566,232! 596,190! 634,248! 612,262! 598,240! 582,262!"], 2.4) + nuage(480, 420, 700, 110, 13, N) + g(dirigeable(0, 0, 1.36, { c: "#f2983c", r: 0 }), "translate(498 196) rotate(-7)") + planeur(664, 268, 0.9, { c: "#e8574f" }) + planeur(716, 236, 0.62, { c: "#ffd45a" })],
    ["corps", pic("-60,500! 20,300 96,170 158,62! 200,130 236,220! 290,300 380,500!", B, ["118,132! 158,54! 212,156! 190,196! 172,160! 150,210! 134,160! 110,190!"], 3.6) + pic("600,500! 700,330 762,230 824,104! 880,190 910,260! 960,330 1040,500!", B, ["780,186! 824,96! 884,196! 862,230! 842,196! 820,250! 804,204! 776,232!"], 3.6) +
      // Phare du col et sa roue à vent
      forme("66,306! 72,226! 104,226! 110,306!", T("#fbf1da", { o: "#b8a8cc", t: B.t }), { o: [8, 0], w: 3, dedans: aplat("60,250! 120,250! 120,268! 60,268!", "#e8574f") }) + halo(88, 214, 70, "#ffe89a", 0.9) + forme("74,226! 74,204! 102,204! 102,226!", T("#fff0a0", { t: B.t }), { o: 0, w: 3 }) + forme("66,206! 88,182! 110,206!", T("#e8574f"), { o: 4, w: 3 }) + rocher(88, 320, 1, F2) + place(helice(0, 0, 58, { n: 4, a: 12, m: M.toile }), 868, 300) + trait("868,300 866,384", M.bois.t, 11) + trait("868,300 866,384", M.bois.b, 6) + rocher(866, 396, 0.8, F2)],
    ["accessoire", nuage(180, 462, 560, 130, 23, N) + nuage(800, 466, 520, 120, 27, N) + terrain("-20,460 120,440 300,466 480,476 680,462 860,438 980,456", T("#5a9a98", { o: "#36687c", l: "#e0ffd8", t: "#1c3a5c" }), { o: [12, -12], r: 6 }) + [[40, 462, 0.86], [104, 456, 0.64], [170, 462, 0.76], [800, 460, 0.76], [868, 452, 0.62], [926, 462, 0.9]].map(([x, y, s]) => sapin(x, y, s, T("#3c8a84", { o: "#245a70", l: "#d0ffd0", t: "#122e50" }))).join("")],
    ["arme", terrain("-20,500 240,486 560,500 980,484", T("#376a84", { o: "#27507a", l: "#7ab8c0", t: "#122e50" }), { o: [8, -10], r: 4 }) + calme("#10244e", 390, 0.5)],
    ["eclat", Array.from({ length: 34 }, (_, i) => { const a = hasard(i * 7 + 2), x = a(-10, 470), y = a(120, 420), k = a(0.7, 1.2); return trait(`${x},${y} ${x - 9 * k},${y + 26 * k}`, "#ffffff", 2.4, 0.65); }).join("") + vent(["540,130 640,118 720,126", "300,250 380,242"], "#fff", 0.6)],
  );
}

export function temple_nuit() {
  const P = T("#5a56b4", { o: "#38327e", l: "#ffd98a", t: "#17124a" }), P2 = T("#7670cc", { o: "#4a4498", l: "#fff0b0", t: "#1c1654" }), O = M.laiton, F = loin(P, "#a89cf0", 0.35), V = T("#9a94e4", { o: "#625ab4", l: "#fff3c4", t: "#241c60" });
  /** Statue ailée voilée, hélice au dos, lampe entre les mains. */
  const gardienne = (x, y, s, flip = 1) => place(g(
    place(rouage(0, 0, 98, O, { n: 22 }), 0, -284) + forme("-14,-230! -70,-250 -120,-220 -140,-150! -96,-164 -104,-110! -70,-130 -72,-80! -30,-120", V, { o: 9, r: 4, w: 3 }) + forme("14,-230! 70,-250 120,-220 140,-150! 96,-164 104,-110! 70,-130 72,-80! 30,-120", V, { o: 9, r: 4, w: 3 }) + forme("-34,-236 -60,-180 -58,-100 -72,0! 72,0! 58,-100 60,-180 34,-236", V, { o: [20, 0], r: 7, w: 3.4, dedans: traits(["-24,-150 -30,-70 -36,0", "24,-150 30,-70 36,0", "0,-130 0,0"], V.t, 2.6, 0.45) }) + forme("-44,-230! -54,-290 -30,-336 0,-346 30,-336 54,-290 44,-230! 0,-214", V, { o: [16, -6], r: 6, w: 3.4 }) + forme("-28,-250 -30,-290 0,-312 30,-290 28,-250 0,-232", P, { o: [12, 0], w: 2.6 }) + traits(["-18,-274 -8,-270 -2,-274", "4,-274 10,-270 20,-274"], "#ffe89a", 3.4) + forme("-46,-190 -40,-150 0,-140 40,-150 46,-190! 20,-172 -20,-172", V, { o: 6, w: 3 }) + halo(0, -168, 70, "#ffd45a", 0.95) + rond(0, -168, 17, O.t) + rond(0, -168, 13, "#fff3b0") + forme("-84,0! -84,40! 84,40! 84,0!", P2, { o: 9, w: 3.4 }) + place(rouage(0, 0, 17, O, { n: 10 }), 0, 20), `scale(${flip} 1)`), x, y, 0, s);
  const arche = (x0, x1, y, h, m, e) => { const c = (x0 + x1) / 2; const d = (k) => `M${x0 + k},560L${x0 + k},${y}Q${x0 + k},${y - h + k} ${c},${y - h + k}Q${x1 - k},${y - h + k} ${x1 - k},${y}L${x1 - k},560`; return `<path d="${d(e / 2)}" fill="none" stroke="${m.t}" stroke-width="${e + 6}"/><path d="${d(e / 2)}" fill="none" stroke="${m.b}" stroke-width="${e}"/><path d="${d(e * 0.86)}" fill="none" stroke="${m.o}" stroke-width="${e * 0.28}"/><path d="${d(e * 0.1)}" fill="none" stroke="${m.l}" stroke-width="${e * 0.08}" opacity=".8"/>`; };
  return calque(
    ["fond", fondCiel({ ciel: ["#1f1c70", "#5248bc", "#e0a8f0"] }, 960, 540) + Array.from({ length: 46 }, (_, i) => { const a = hasard(i + 40); return etincelle(a(260, 700), a(10, 250), a(2.4, 6), "#fff6d0"); }).join("") + halo(560, 110, 200, "#fff3c4", 0.7) + rond(560, 108, 50, "#fff8dc") + rond(544, 118, 9, "#f0dca8") + rond(574, 94, 6, "#f0dca8") + rond(580, 124, 5, "#f0dca8") + nuage(480, 330, 460, 110, 6, AIRS.nuit.n)],
    ["cape", dirigeable(470, 206, 1.24, { c: "#e8a83c", c2: "#5a4ac0", r: -4 }) + arche(236, 724, 300, 330, F, 34) + terrain("230,400 480,392 730,400", F, { w: 2.4 })],
    ["corps", arche(110, 850, 300, 420, P, 56) + gardienne(296, 372, 0.72) + gardienne(664, 372, 0.72, -1) + `<path d="M-20,-20H980V560H876V300Q860,-150 480,-150Q100,-150 84,300V560H-20Z" fill="${P.o}" stroke="${P.t}" stroke-width="4"/>` + [[10, 60], [28, 150], [934, 60], [916, 150]].map(([x, y]) => trait(`${x},${y} ${x},${y + 60}`, P.t, 3, 0.5)).join("")],
    ["accessoire", gardienne(104, 430, 1.08) + gardienne(856, 430, 1.08, -1) + `<path d="M-20,404H980V560H-20Z" fill="${P2.o}"/>` + aplat("360,404! 600,404! 780,560! 180,560!", "#7c70d0") + aplat("440,404! 520,404! 580,560! 380,560!", "#ffd070", 0.32) + traits(["-20,404 980,404"], P.t, 4) + traits(["360,404 180,560", "600,404 780,560", "-20,436 980,436", "-20,486 980,486"], P.t, 2.6, 0.45) + [[210, 418, 0.8], [750, 418, 0.8], [330, 408, 0.5], [630, 408, 0.5]].map(([x, y, s]) => halo(x, y - 40 * s, 70 * s, "#ffc84a", 0.9) + place(forme("-5,0! 5,0! 5,-34! -5,-34!", O, { o: 2, w: 2.6 }) + forme("-22,-44! 22,-44! 12,-28 -12,-28", O, { o: 4, w: 2.8 }) + forme("0,-84! 9,-64 13,-52 0,-44 -13,-52 -7,-66", T("#ffd45a", { o: "#ff9a3c", t: "#8a3a2c" }), { o: 4, w: 2.4 }), x, y, 0, s)).join("")],
    ["arme", calme("#120c40", 400, 0.55)],
    ["eclat", [[360, 320, 7], [600, 300, 8], [430, 360, 6], [540, 350, 6], [220, 260, 7], [760, 250, 7]].map(([x, y, r]) => etincelle(x, y, r, "#ffe9a0")).join("")],
  );
}
export { avion, cercle, corde, decoupe, ile, melange, rivets, ruban, tente };
