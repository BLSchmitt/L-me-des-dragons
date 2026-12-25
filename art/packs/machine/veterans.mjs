// Les six vétérans : survivants d'un bataillon, l'armure usée, un souvenir de ceux d'avant.
import * as S from "./style.mjs";
import * as A from "./armure.mjs";
import { visage, PEAUX, tourne } from "./visage.mjs";
const { M, plaque, poly, rect, ngone, tube, poutre, piston, rouage, lampe, fournaise, cadran, tuyau, lueur, avec, paire, suite, j, clair, fonce, mel, ligne, etoile } = S;
const devant = (l, t, f) => avec({ f: tourne(l, t, 92, 175) }, f);
/** Vieilles rayures : la tôle a vécu. */
const usure = (L) => L.map(([x, y, l]) => ligne([[x, y], [x + l, y - l * 0.7]], "#ffffff", 2, { op: 0.55 }));

export const veteran_porte_etendard = (opts) => {
  const o = "#ee9a3a", T = { x: 258, y: 220, s: 1.06 };
  return A.monte(opts, {
    fond: () => A.fond("turbine", ["#f2fbff", "#7fb6ea", "#2d5fa6"], { n: 12, a: 8, metal: M.laiton }),
    cape: () => j( // étendard-voile : hampe à vapeur, tôle souple déchirée, soleil denté
      tube(92, 560, 130, -40, 17, M.cuivre), S.pans([[126, 6], [64, 22], [10, 6], [-44, 26]], [[104, 262], [70, 236], [28, 288], [-44, 240]], "#e2483c", { ouvre: 0.22 }), S.pans([[134, 6], [186, 16], [232, 2]], [[116, 226], [166, 250], [206, 196]], "#e2483c", { ouvre: 0.22 }), rouage(78, 118, 46, 12, M.or, { creux: "#e2483c", rayons: 6 }), plaque([[120, -2], [142, -2], [136, -46], [130, -58], [124, -46]], M.or, { b: 4 }), paire((k) => k > 0 && A.echappement(402, 286, -76, 2, M.cuivre, 104, 32))),
    corps: () => j(A.colDos(o), A.cou(PEAUX.noire, { ...T, l: 30 })),
    dos: () => avec(T, () => A.coque(fonce(o, 0.25), { l: 76, h: 96, bas: 40 })),
    tenue: () => j(A.plastron(o, { bord: M.acierC }), lueur(256, 360, 120, M.feu, 0.4), paire((cote) => A.epauliere(o, { cote, x: 404, y: 346, s: 1.02, bord: M.acierC, lampeC: M.cyan })), A.colDevant(M.acier, { l: 100, y: 306, bord: M.laiton }), usure([[330, 330, 26], [70, 330, 22], [200, 470, 24]])),
    tete: () => avec(T, () => visage({ femme: true, peau: "noire", iris: "#6a3f1e", lacet: 14, tangage: 5, machoire: 0.85, age: 0.35, sourcil: { c: "#241528", a: 3, e: 6 }, bouche: { s: 0.35, l: 14 }, joues: 0.3 })),
    cheveux: () => avec(T, () => devant(14, 5, () => j(poly([[-60, -22], [-68, -60], [-50, -102], [-18, -120], [22, -120], [54, -102], [70, -60], [62, -22], [55, -56], [34, -76], [-30, -76], [-52, -56]], "#3a2540"), poly([[-60, -22], [-68, -60], [-50, -102], [-18, -120], [0, -120], [-14, -78], [-30, -76], [-52, -56]], "#5a3f60"), paire(() => A.oreille(o, { x: 74, y: 10, bord: M.acierC }), 0)))),
    main: () => avec({ x: 106, y: 392, r: 4, s: 0.96 }, () => [tube(0, 90, 0, -70, 17, M.cuivre), A.poing(o, { bras: 22, articul: M.acierC })]),
  });
};

export const veteran_bouclier = (opts) => {
  const g = "#7f9fc0", roux = "#d9632a", T = { x: 236, y: 204, s: 1.1 };
  return A.monte(opts, {
    fond: () => A.fond("orgue", ["#fff8dc", "#f3c25c", "#a9642c"], { metal: M.cuivre }),
    cape: () => paire((k) => A.echappement(412, 262, -74, 2, M.cuivre, 96, 40)),
    corps: () => j(A.colDos(g, { l: 120, h: 40 }), A.cou(PEAUX.claire, { x: 240, y: 204, l: 50 })),
    tenue: () => j(A.plastron(g, { l: 136, cy: 440 }), paire(() => piston(320, 480, 350, 370, 32, M.cuivre)), lueur(240, 360, 120, M.feu, 0.4), paire((cote) => A.epauliere(g, { cote, x: 428, y: 330, s: 1.32, bord: M.cuivre, lampeC: M.feu, riv: 4.6 })), A.colDevant(g, { l: 124, y: 300, h: 44, bord: M.cuivre }), usure([[70, 300, 30], [96, 350, 22]])),
    tete: () => avec(T, () => j(
      // crâne nu et oreilles, avant le visage
      avec({ f: tourne(-10, 2, 92, 175) }, () => paire(() => poly([[58, -14], [74, -22], [78, 0], [68, 22], [56, 20]], "#d99a80", { t: "#97586a", w: 1.6 }), 0)),
      visage({ chauve: true, peau: "claire", iris: "#4d86b8", lacet: -10, tangage: 2, machoire: 1.4, nez: 1.25, age: 0.5, sourcil: { c: "#b04f22", a: 1, e: 10 }, bouche: { s: 0.1, l: 13 }, ouvre: [0.88, 0.88], joues: 0.6,
        sur: () => S.lumiere({ cleC: "#ffd9a0", force: 0.6 }, () => paire((k) => [plaque([[0, 38], [18, 40], [40, 50], [62, 44], [72, 28], [70, 52], [48, 70], [20, 66], [0, 54]], roux, { b: 4, t: 1.4 }), plaque([[4, 42], [18, 45], [38, 56], [58, 52], [40, 62], [18, 58]], clair(roux, 0.15), { b: 2, t: 0 })], 0)) }))),
    cheveux: () => avec(T, () => devant(-10, 2, () => paire(() => j(plaque([[60, -4], [82, -10], [84, 34], [66, 40]], g, { b: 4 }), lampe(74, 14, 7, M.feu, { douille: null })), 0))),
    // porte de coffre-fort : neuf encoches, une par ami
    main: () => avec({ x: 376, y: 420, s: 1 }, () => j(
      plaque(ngone(0, 0, 150, 16, 11), M.acier, { b: 13, refl: 0.24, riv: 4.6 }), plaque(ngone(0, 0, 112, 16, 11), M.cuivre, { b: 8 }), plaque(ngone(0, 0, 96, 16, 11), g, { b: 7, refl: 0.3 }),
      suite(9, (i) => { const a = S.rad(178 + i * 19), c = Math.cos(a), n = Math.sin(a), P = (r, d) => [c * r - n * d, n * r + c * d]; return poly([P(152, -9), P(152, 9), P(124, 0)], "#22345e", { t: "#dff1ff", w: 1.6 }); }),
      suite(6, (i) => { const a = S.rad(i * 60 + 10); return poutre(0, 0, Math.cos(a) * 78, Math.sin(a) * 78, 15, M.laiton, 10); }), suite(6, (i) => { const a = S.rad(i * 60 + 10); return plaque(ngone(Math.cos(a) * 80, Math.sin(a) * 80, 11, 8), M.cuivre, { b: 3 }); }), lampe(0, 0, 21, M.feu, { halo: 3.4 }))),
  });
};

export const veteran_oeil_de_faucon = (opts) => {
  const v = "#2fb3a2", blanc = "#e9edf8", T = { x: 258, y: 218, s: 1.05 };
  return A.monte(opts, {
    fond: () => A.fond("radar", ["#fff2fa", "#dba3de", "#7a4aa8"], { n: 24, metal: M.or }),
    cape: () => j(paire((k) => suite(3, (i) => avec({ x: 396, y: 330, r: 22 + i * 26 }, () => plaque([[-22, 0], [-26, -120 + i * 14], [0, -164 + i * 18], [26, -120 + i * 14], [22, 0]], i % 2 ? M.acierC : v, { b: 6, refl: 0.2 }))))),
    corps: () => j(A.colDos(v, { l: 80, h: 46 }), A.cou(PEAUX.pale, { ...T, l: 27 })),
    dos: () => avec(T, () => poly([[-64, 40], [-74, -20], [-66, -74], [-38, -110], [38, -110], [66, -74], [74, -20], [64, 40]], "#8f98bd")),
    tenue: () => j(A.plastron(v, { bord: M.cuivre, feu: ["#f0fff8", "#7df0d8", "#1f9a94"] }), A.sangle(172, 344, 252, 530, 22), paire((cote) => A.epauliere(v, { cote, x: 394, y: 352, s: 0.88, lames: 3, bord: M.cuivre, lampeC: M.cyan })), A.colDevant(M.acierC, { l: 88, y: 304, h: 28, bord: M.cuivre }), usure([[340, 336, 20], [96, 330, 22]])),
    tete: () => avec(T, () => visage({ femme: true, jeune: 0.3, peau: "pale", iris: "#2f9a9a", lacet: -12, tangage: 2, machoire: 0.7, sourcil: { c: "#9aa2c0", a: 4, e: 5 }, bouche: { s: 0.1 }, joues: 0.25 })),
    cheveux: () => j(A.tresse(A.courbe([316, 188], [366, 330], [334, 462], 13), 40, blanc, { b: 5, bague: v, eclat: "#ffffff" }), avec(T, () => devant(-12, 2, () => j(poly([[-74, -34], [-20, -14], [-20, -4], [-76, -22]], "#7a4a38"), poly([[-16, -10], [66, -44], [68, -34], [-12, 0]], "#7a4a38"), A.meches([[-30, -94, -70, -78, -64, -8, 34], [30, -94, 70, -78, 64, -12, 32], [-8, -106, -46, -104, -52, -48, 34], [10, -106, 46, -104, 54, -48, 34], [0, -112, 14, -90, -26, -52, 30]], blanc, "#ffffff", 0.5, "#c9a0e8"),
      // l'œil droit : trois lentilles sur tourelle
      plaque(ngone(-29, 0, 30, 10, 18), M.laiton, { b: 7, riv: 2 }), poly(ngone(-29, 0, 19, 10, 18), S.gradR([[0, "#eaffff"], [0.5, "#4fe6ff"], [1, "#0f5f9a"]])), poly(ngone(-29, 0, 8, 8), "#0f3a6a"), poly(ngone(-36, -8, 5, 6), "#ffffff"), lueur(-29, 0, 52, M.cyan, 0.55),
      [[-62, -34, 14, "#ff8fb0"], [-70, 4, 12, "#ffd35c"]].map(([x, y, r, c]) => [poutre(-40, 0, x, y, 7, M.cuivre), plaque(ngone(x, y, r, 8, 22), M.cuivre, { b: 3.6 }), poly(ngone(x, y, r * 0.62, 8, 22), S.gradR([[0, "#ffffff"], [1, c]]))]))))),
    main: () => avec({ x: 104, y: 372, r: -8, s: 0.98 }, () => j(ligne([[30, -206], [52, 0], [30, 206]], "#ffffff", 3), S.trace("M30 -206Q-50 -150 -6 -40L-6 40Q-50 150 30 206", "none", { t: "#134a58", w: 24 }), S.trace("M30 -206Q-50 -150 -6 -40L-6 40Q-50 150 30 206", "none", { t: M.acierC, w: 18 }), S.trace("M27 -204Q-46 -150 -10 -44", "none", { t: "#ffffff", w: 5 }), rouage(30, -204, 22, 10, M.cuivre), rouage(30, 204, 22, 10, M.cuivre), lampe(-16, -106, 9, M.cyan), A.poing(v, { bras: 34, articul: M.cuivre }))),
  });
};

export const veteran_braconnier = (opts) => {
  const k = "#b0983e", rouge = "#d8503c", T = { x: 256, y: 224, s: 1.03 }, ch = "#7d5a34";
  const machoires = (r) => j(suite(9, (i) => { const a = S.rad(200 + i * 17.5); return plaque([[Math.cos(a - 0.11) * r, Math.sin(a - 0.11) * r], [Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.42], [Math.cos(a + 0.11) * r, Math.sin(a + 0.11) * r]], M.acierC, { b: 2.6 }); }), S.trace(`M${-r} 6Q${-r} ${-r} 0 ${-r}Q${r} ${-r} ${r} 6`, "none", { t: fonce(M.acier, 0.7), w: 19 }), S.trace(`M${-r} 6Q${-r} ${-r} 0 ${-r}Q${r} ${-r} ${r} 6`, "none", { t: M.acier, w: 14 }), paire(() => plaque(ngone(r, 8, 13, 8, 22), M.cuivre, { b: 4 }), 0));
  return A.monte(opts, {
    fond: () => A.fond("ruche", ["#f2feff", "#86cbe0", "#2f6c94"], { metal: M.laiton }),
    cape: () => j(paire((c) => avec({ x: 404, y: 300, r: 22 }, () => machoires(58))), tube(60, 420, 28, 250, 14, M.cuivre)),
    corps: () => A.cou(PEAUX.claire, { ...T, l: 24 }),
    dos: () => avec(T, () => A.meches([[-46, -30, -80, 10, -66, 62, 30], [46, -30, 80, 10, 66, 58, 30], [-30, -20, -60, 30, -40, 76, 28]], ch)),
    tenue: () => j(A.plastron(k, { l: 106, cy: 456 }), paire((cote) => A.epauliere(k, { cote, x: 390, y: 364, s: 0.84, lames: 3, bord: M.cuivre, lampeC: "#b8ff7a" })),
      // foulard de mailles
      plaque([[172, 300], [214, 312], [256, 332], [298, 312], [340, 300], [348, 338], [300, 366], [256, 380], [212, 366], [164, 338]], rouge, { b: 6 }), plaque([[212, 366], [256, 380], [250, 440], [226, 462], [204, 424]], fonce(rouge, 0.12), { b: 5 }), suite(5, (i) => poly(ngone(186 + i * 35, 336 + (2 - Math.abs(i - 2)) * 9, 5, 6), "#ffd9a0")),
      // collet et petit piège à la ceinture
      avec({ x: 342, y: 476, s: 0.6 }, () => machoires(54)), S.trace("M150 440C110 460 128 520 164 500C188 486 172 450 150 440L176 412", "none", { t: "#ffe9a8", w: 4 }), usure([[80, 350, 20], [350, 350, 18]])),
    tete: () => avec(T, () => visage({ peau: "claire", iris: "#7a8a2a", lacet: 18, tangage: -1, machoire: 0.5, nez: 1.2, sourcil: { c: "#5e4022", a: 3, e: 6.5, d: 5 }, bouche: { s: 0.65, biais: 1, l: 17 }, ouvre: [0.78, 0.84], regard: [2, 0], joues: 0.35, barbe: { t: 1, c: "#7d5a34" } })),
    cheveux: () => avec(T, () => devant(18, 1, () => j(A.meches([[-48, -52, -72, -26, -58, 16, 24], [50, -52, 74, -26, 60, 14, 24], [-26, -58, -44, -42, -54, -26, 22]], ch),
      plaque([[-54, -64], [-48, -120], [-22, -142], [30, -138], [52, -116], [56, -64]], k, { b: 7, refl: 0.24 }), plaque([[-56, -62], [-54, -82], [56, -82], [58, -62]], rouge, { b: 3 }), plaque([[-116, -46], [-62, -70], [62, -70], [112, -58], [70, -44], [0, -36], [-70, -38]], fonce(k, 0.08), { b: 6, riv: 2.2 }),
      // plume cassée, retenue par un rouage
      avec({ x: 48, y: -80, r: 22 }, () => j(meche2([0, 0], [8, -44], [2, -74], 24, M.acierC), avec({ x: 2, y: -70, r: 98 }, () => meche2([0, 0], [6, -26], [0, -56], 20, "#ffffff")))), rouage(46, -74, 15, 8, M.cuivre, { plein: 1 })))),
    main: () => avec({ x: 98, y: 420, r: -14, s: 0.86 }, () => j(tube(0, 60, 0, -46, 14, M.cuivre), S.trace("M0 -44C-54 -70 -40 -150 6 -146C50 -142 48 -78 0 -44Z", "none", { t: "#8a5a1a", w: 9 }), S.trace("M0 -44C-54 -70 -40 -150 6 -146C50 -142 48 -78 0 -44Z", "none", { t: M.or, w: 5.5 }), A.poing(k, { bras: 26, articul: M.cuivre }))),
  });
};
const meche2 = (a, b, c, w, coul) => S.meche(...a, ...b, ...c, w, coul, { t: 1.2 });

export const veteran_horlogere = (opts) => {
  const l = "#a878ea", gris = "#c3c7dc", T = { x: 256, y: 224, s: 1.02 };
  const montre = (x, y, r, a, c = M.or) => j(S.trace(`M${x} ${y - r * 1.5}Q${x + r * 1.2} ${y - r * 2.4} ${x + r * 0.5} ${y - r * 3.2}`, "none", { t: c, w: 3 }), poly(ngone(x, y - r * 1.36, r * 0.26, 8), "none", { t: c, w: 4 }), tube(x, y - r * 0.9, x, y - r * 1.18, r * 0.3, c), cadran(x, y, r, a, { c, aig: "#5a3aa8" }), lueur(x, y, r * 1.9, "#ffe59a", 0.45));
  // quatre bras d'horlogère, fins comme des pattes, chacun avec son outil
  const bras = (pts, fin) => j(poutre(...pts[0], ...pts[1], 15, M.laiton, 11), poutre(...pts[1], ...pts[2], 11, M.laiton, 7), [0, 1].map((i) => plaque(ngone(...pts[i], 12 - i * 2, 8, 22), M.cuivre, { b: 3.4 })), fin);
  return A.monte(opts, {
    fond: () => A.fond("rouages", ["#fffbe4", "#f3cf7c", "#b0713a"], { metal: M.laiton }),
    cape: () => j(bras([[170, 330], [70, 250], [92, 150]], montre(96, 118, 30, -50)), bras([[342, 330], [446, 240], [410, 132]], montre(408, 98, 32, 30)), bras([[160, 370], [40, 370], [48, 290]], tube(48, 296, 46, 262, 8, M.acierC, 4)), bras([[352, 370], [474, 366], [462, 286]], rouage(462, 270, 20, 9, M.cuivre))),
    corps: () => j(A.colDos(l, { l: 78, h: 50 }), A.cou(PEAUX.claire, { ...T, l: 24 })),
    dos: () => avec(T, () => j(poly([[-60, 16], [-72, -26], [-64, -78], [-36, -108], [36, -108], [64, -78], [72, -26], [60, 16]], "#8b90b4"), avec({ y: -120 }, () => j(plaque(ngone(0, 0, 34, 9), gris, { b: 9 }), tube(-50, 12, 52, -20, 6, M.or), plaque(ngone(54, -21, 8, 6), l, { b: 3 }))))),
    tenue: () => j(A.plastron(l, { foyer: false, l: 102 }), paire((cote) => A.epauliere(l, { cote, x: 384, y: 362, s: 0.8, lames: 3, bord: M.or, lampeC: "#ffd9ff" })), plaque(ngone(256, 430, 58, 12, 15), M.or, { b: 8, riv: 2.6 }), cadran(256, 430, 44, -70, { c: M.laiton, aig: "#5a3aa8" }), A.colDevant("#f6ecff", { l: 82, y: 308, h: 26, bord: M.or })),
    tete: () => avec(T, () => visage({ femme: true, peau: "claire", iris: "#7a5ab8", lacet: 12, tangage: 1, machoire: 0.7, age: 0.85, sourcil: { c: "#a3a7c2", a: -2, e: 5, d: 4 }, bouche: { s: 0.6, l: 14 }, joues: 0.45, ouvre: [0.9, 0.95] })),
    cheveux: () => avec(T, () => devant(12, 2, () => j(A.meches([[-6, -100, -56, -104, -62, -26, 36], [6, -100, 58, -104, 64, -26, 36], [0, -106, -30, -88, -46, -58, 30], [4, -106, 34, -88, 48, -58, 30]], gris, "#ffffff", 0.4, "#c9a0e8"),
      // monocle
      poly(ngone(29, 0, 25, 14), "#cfeaff", { op: 0.25 }), poly(ngone(29, 0, 25, 14), "none", { t: "#8a5a1a", w: 7 }), poly(ngone(29, 0, 25, 14), "none", { t: M.or, w: 4.4 }), S.trace("M53 6Q78 40 62 92", "none", { t: M.or, w: 2.6 }), poly([[14, -10], [20, -16], [24, 8], [18, 12]], "#ffffff", { op: 0.4 })))),
    main: () => j(montre(74, 420, 30, 80), avec({ x: 408, y: 412, r: 8, s: 0.84 }, () => A.mainOuverte(l, { bras: 4, articul: M.or })), montre(414, 300, 27, 10, M.cuivre)),
  });
};

export const veteran_brumes = (opts) => {
  const b = "#4fb4d4", barbe = "#b98a5e", T = { x: 256, y: 206, s: 1.03 }, brume = { c: "#ffffff", o: "#8fd8ee" };
  const fiole = (x, y, r, a = 0) => avec({ x, y, r: a }, () => j(lueur(0, 0, r * 2, "#8ff0ff", 0.5), poly(ngone(0, 0, r, 10), S.gradR([[0, "#ffffff", 0.95], [0.6, "#a8f0ff", 0.85], [1, "#3fb0d8", 0.9]], 40, 40, 62), { t: "#1f6f9a", w: 2 }), poly(ngone(-r * 0.36, -r * 0.4, r * 0.26, 6), "#ffffff"), tube(0, -r * 0.9, 0, -r * 1.5, r * 0.62, "#c9f4ff"), tube(0, -r * 1.4, 0, -r * 1.85, r * 0.72, M.cuivre)));
  return A.monte(opts, {
    fond: () => A.fond("iris", ["#fff6e6", "#f4b088", "#a8505a"], { n: 10, metal: M.laiton }),
    // deux grandes cornues dorsales pleines de brume
    cape: () => j(paire((k) => j(tube(420, 420, 420, 300, 40, M.cuivre), poly(ngone(420, 216, 74, 12, 15), S.gradR([[0, "#ffffff"], [0.55, "#b4f0ff"], [1, "#4ab4dc"]], 40, 40, 62), { t: "#1f6f9a", w: 3 }), poly([[376, 196], [390, 166], [402, 172], [388, 204]], "#ffffff", { op: 0.9 }), S.vapeur([[404, 240, 26], [436, 228, 30], [420, 262, 24]], { ...brume, op: 0.9 }), tube(420, 146, 420, 122, 34, M.laiton), plaque(ngone(420, 294, 32, 8, 22), M.laiton, { b: 6 }), lueur(420, 216, 110, "#8ff0ff", 0.4)))),
    corps: () => j(A.colDos(b, { l: 90, h: 40 }), A.cou(PEAUX.claire, { ...T, l: 32 })),
    dos: () => avec(T, () => A.meches([[-46, -34, -84, 0, -74, 58, 34], [46, -34, 84, 0, 74, 58, 34]], barbe)),
    tenue: () => j(A.plastron(b, { bord: M.cuivre, foyer: false }), paire((cote) => A.epauliere(b, { cote, x: 402, y: 356, s: 0.94, bord: M.cuivre, lampeC: "#c9f8ff" })), A.colDevant(M.cuivre, { l: 100, y: 304, h: 34 }), usure([[326, 344, 22]])),
    tete: () => avec(T, () => visage({ peau: "claire", iris: "#3f9ac0", lacet: -10, tangage: 2, machoire: 0.9, nez: 1.2, age: 0.8, barbe: { c: barbe, f: 0.9 }, sourcil: { c: "#a87a50", a: -3, e: 9 }, bouche: { s: 0.5, l: 13 }, ouvre: [0.85, 0.85], joues: 0.6 })),
    cheveux: () => j(avec(T, () => devant(-10, 2, () => j(poly([[-58, -20], [-66, -56], [-50, -100], [0, -118], [50, -100], [68, -56], [58, -20], [52, -56], [0, -72], [-50, -56]], b), plaque([[-68, -54], [-56, -100], [-26, -126], [26, -126], [56, -100], [70, -54], [0, -72]], b, { b: 8, refl: 0.26 }), plaque([[-72, -50], [0, -72], [72, -50], [70, -38], [0, -58], [-70, -38]], M.cuivre, { b: 4, riv: 2 }), lampe(0, -92, 10, "#c9f8ff"), plaque([[-10, -134], [10, -134], [8, -112], [-8, -112]], M.cuivre, { b: 3 })))),
      A.tresse(A.courbe([250, 296], [240, 380], [258, 484], 10), 62, barbe, { b: 5, bague: M.or }), paire(() => A.tresse(A.courbe([290, 288], [316, 340], [302, 412], 7), 30, barbe, { b: 6 }))),
    accessoire: () => j(S.vapeur([[60, 470, 30], [96, 450, 34], [138, 462, 30], [176, 480, 32]], { ...brume, op: 0.88 }), S.vapeur([[448, 470, 28], [414, 486, 30], [370, 476, 28], [336, 494, 28]], { ...brume, op: 0.88 }), S.trace("M96 440C40 380 70 330 40 280", "none", { t: "#ffffff", w: 9, op: 0.6 })),
    main: () => avec({ x: 402, y: 400, r: 10, s: 0.88 }, () => j(tube(0, 96, 0, -120, 13, M.laiton), fiole(0, -156, 34, 180), S.vapeur([[-14, -196, 12], [6, -212, 15], [-8, -234, 17]], { ...brume, op: 0.85 }), A.poing(b, { bras: 10, articul: M.cuivre }))),
  });
};
