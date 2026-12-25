// La Chamane, le Prince, Aldric, Ysaline.
import { CORAIL, ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, broche, cercle, ellipse, etoile, feuille, g, galon, goutte, masse, meche, perles, polaire, rivet, rond, rosace, rouage, spirale, trait, traits } from "./style.mjs";
import { calque, cou, foudre, mainOuverte, manche, miroir, piece, plis, poing, portrait, sangle, virole } from "./corps.mjs";
import { eclair, fougere, laurier, plume, roseRouge, tournesol } from "./motifs.mjs";
import { bandage, barbe, pansement, profil, visage } from "./visage.mjs";

export const coiffe = (liste, c) => liste.map(([s, w, x]) => meche(s, w, c.c, { o: c.o, clair: c.clair, ...x })).join("");
/** Natte : maillons en cœur qui descendent une courbe, perles et lien de laiton. */
export function natte(s, w, c, { n = 8, bout = OR, perle } = {}) {
  const P = typeof s === "string" ? s : s, E = [];
  const pt = P.trim().split(/\s+/).map((q) => q.split(",").map(Number));
  for (let i = 0; i <= n; i += 1) {
    const t = (i / n) * (pt.length - 1), k = Math.min(pt.length - 2, Math.floor(t)), f = t - k;
    E.push([pt[k][0] + (pt[k + 1][0] - pt[k][0]) * f, pt[k][1] + (pt[k + 1][1] - pt[k][1]) * f]);
  }
  let out = "";
  const [fx, fy] = E[n], a0 = Math.atan2(fy - E[n - 1][1], fx - E[n - 1][0]) * 57.3 - 90;
  out += g([-9, 0, 9].map((k) => meche([[0, 0], [k * 0.8, 16], [k * 1.6, 34]], w * 0.42, c.c, { o: c.o, n: 0 })).join(""), fx, fy, a0);
  for (let i = n - 1; i >= 0; i -= 1) {
    const [x, y] = E[i], [x2, y2] = E[i + 1], a = Math.atan2(y2 - y, x2 - x) * 57.3 - 90, l = Math.hypot(x2 - x, y2 - y), k = (w / 2) * (1 - 0.3 * (i / n));
    out += g(masse(`0,${-l * 0.3} ${-k},${-l * 0.1} ${-k * 0.95},${l * 0.7} 0,${l * 1.2}! ${k * 0.3},${l * 0.4}`, c.c, trait([[-k * 0.6, l * 0.1], [-k * 0.3, l * 0.9]], 2.4, c.clair), 2) + masse(`0,${-l * 0.3} ${k},${-l * 0.1} ${k * 0.95},${l * 0.7} 0,${l * 1.2}! ${k * 0.1},${l * 0.4}`, c.o, "", 2), x, y, a);
    if (perle && i % 3 === 1) out += rond(x, y + 2, 5, perle, 1.8);
  }
  return out + g(`<rect x="${-w * 0.4}" y="-7" width="${w * 0.8}" height="14" rx="4" fill="${bout}" stroke="${ENCRE}" stroke-width="2"/>`, fx, fy, a0);
}

// ─── La Chamane ─────────────────────────────────────────────────────────────────────────────────
const ROUX = { c: "#EC6B35", o: "#BC4128", clair: "#FFAE66" };
export const chamane = portrait(({ wounded, elite }) => {
  const v = visage({ t: 0.6, peau: "hale", mach: 0.22, yeux: { c: ["#8A4B2A", "#E8A35A"], cils: 0.9, ouv: 1.08, gx: -0.1 }, sourcil: { c: "#A8432B", e: 6, inc: 3, h: 1 }, bouche: { s: 0.55, fard: 1 }, blesse: wounded });
  const tete = (s) => g(s, 256, elite ? 212 : 216, elite ? 4 : 1, 1.02);
  const GANT = { c: "#E08E57", o: "#AE5B3F" };
  const peinture = "#FFF8DA";
  return [
    { id: "fond", svg: rosace({ champ: "#FFCF3F", champ2: "#FFE07A", disque: "#E4F5E4", anneau: "#2E9C94", bord: "rayons", feston: "#FFF6D0", motif: (i) => (i % 3 ? eclair() : tournesol()), elite }) },
    calque("cape", tete(coiffe([
      ["-40,-70 -112,-60 -130,10 -96,70 -120,130 -170,140", 64, { n: 3 }], ["40,-74 116,-64 138,10 104,70 126,128 172,150", 64, { n: 3 }],
      ["-30,-80 -90,-110 -150,-84 -166,-34 -140,-14", 46], ["34,-80 100,-112 156,-80 170,-28 142,-8", 46], ["-60,0 -104,60 -84,130 -110,190", 56, { n: 3 }], ["62,0 106,60 88,130 112,190", 56, { n: 3 }],
    ], ROUX))),
    calque("corps",
      cou(v.T, "222,262 220,330 176,366 256,424 338,366 294,330 296,258", "214,306 262,330 304,290 306,360 256,352 224,338") +
        masse("150,380 196,356 256,404 316,356 364,380 404,430 412,560! 100,560! 108,430", v.T.c, aplat("320,360 420,400 420,560 360,560 350,440", v.T.o)) +
        // Tissu drapé, plissé, noué sur une épaule.
        masse("128,392 176,362 214,396 262,420 330,434 408,424! 424,560! 84,560! 92,440", "#FFF1CF", aplat("270,424 420,420 440,570 330,570 320,480", "#EBCF9E") + plis(["176,366 200,430 280,476 420,470", "156,374 176,450 260,508 400,508", "136,388 146,460 220,530 330,560", "116,410 112,480 150,560"], 6, "#C98F5A")) +
        masse("130,390 176,360 206,390 170,404 150,440 118,452", "#F2705C", aplat("160,390 210,390 170,430 120,460", "#C94B4A") + plis(["170,366 156,396 126,430"], 3))),
    calque("tenue",
      // Ceinture-baudrier de cuivre, le petit totem en pendentif.
      trait("196,384 226,424 250,440", 4, OR_SOMBRE, "plein") + trait("322,380 294,420 268,440", 4, OR_SOMBRE, "plein") + perles("190,376 224,424 256,444 290,424 326,374", 15, 5, "#3FB8B0") +
        g(masse("-24,-26! -30,-46 -10,-36 10,-36 30,-46 24,-26! 28,6 14,38 -14,38 -28,6", "#C98A55", aplat("4,-50 40,-40 30,40 4,44", "#8E5238"), 2.2) + ellipse(-10, -10, 8, 9, IVOIRE, 2) + ellipse(11, -10, 8, 9, IVOIRE, 2) + rond(-9, -9, 3.5, ENCRE) + rond(10, -9, 3.5, ENCRE) + masse("-5,2! 5,2! 0,12!", OR, "", 1.8) + trait("-12,22 0,27 12,22", 3.4) + trait("-20,8 -10,12", 3, "#FFE24F", "plein") + trait("20,8 10,12", 3, "#FFE24F", "plein"), 256, 476, 0, elite ? 1.08 : 0.94) +
        broche(150, 398, elite ? 25 : 19, "#FFDD3C") + (elite ? galon("196,392 262,422 330,436 408,424", 7) : ""),
      { e: 1.6 }),
    calque("tete", tete(
      masse("-64,-6 -80,-50 -58,-100 0,-122 56,-104 82,-52 70,0 62,-40 30,-74 -30,-74 -58,-42", ROUX.o, "", 2.2) + v.peau +
        // Peintures claires sur les pommettes et le front.
        traits(["-62,24 -44,30 -28,26", "-60,34 -46,40 -34,37", "56,22 40,30 22,27", "56,33 42,40 30,37"], 4.6, peinture) + rond(-10, -44, 4.6, peinture) + rond(-10, -56, 3, peinture) + traits(["-22,-40 -16,-50", "2,-40 -4,-50"], 3.4, peinture) + v.traits +
        coiffe([["-4,-84 -50,-84 -76,-46 -72,0 -84,34", 34, { profil: "dresse" }], ["0,-84 48,-84 74,-46 70,2 84,36", 34, { profil: "dresse" }], ["6,-90 -40,-116 -86,-96 -104,-52 -124,-46", 40, { n: 3, profil: "dresse" }], ["-4,-90 44,-118 88,-96 106,-50 126,-42", 40, { n: 3, profil: "dresse" }], ["-6,-92 -16,-72 -10,-60", 14, { n: 0 }]], ROUX) +
        g(rouage(0, 0, 17, { dents: 10 }), 0, -98) + g(plume("#FFE27A", "#F2A93C"), -16, -124, -28, 1.05) + g(plume("#6FD6C8", "#2E9C94"), 14, -126, 22, 1.05) +
        g(plume("#F2806C", "#C94B4A"), 0, -134, 0, 1.1) + (wounded ? bandage("-62,-38 -20,-50 30,-50 64,-34", 17) + pansement(34, 52) : ""))),
    calque("cheveux", natte("176,300 158,350 166,400 152,450 160,486", 30, ROUX, { n: 9, perle: "#3FB8B0" }) + natte("336,300 356,344 346,392", 28, ROUX, { n: 5, perle: "#FFDD3C" })),
    calque("accessoire",
      meche("428,440 468,470 452,520 400,500 350,470 330,540", 7, "#E89A66", { n: 0, profil: "plein" }) +
        g(masse("-28,12! 0,22 28,8! 44,90 40,190 -46,190 -40,90", GANT.c, aplat("8,0 60,40 60,200 14,200", GANT.o) + trait("-34,80 0,92 42,78", 4) + trait("-40,130 0,142 44,128", 4), 2.2) + mainOuverte(v.T, { gant: GANT, e: 1.02 }) + rouage(0, -34, 13, { dents: 9 }) + [[-28, 104], [0, 112], [30, 102]].map(([x, y]) => rivet(x, y, 3.6)).join(""), 420, 372, 10)),
    { id: "arme", svg: foudre([[418, 250], [404, 222], [426, 204], [412, 172]], 6, "#FFFBE0", "#FFC526") + foudre([[452, 262], [470, 238], [458, 220], [482, 196]], 5, "#FFFBE0", "#FFC526") + etoile(432, 262, 16, "#fff") },
  ];
});

// ─── Le Prince ──────────────────────────────────────────────────────────────────────────────────
const JAIS = { c: "#48427A", o: "#2B2550", clair: "#8E8AD6" };
export const prince = portrait(({ wounded, elite }) => {
  const v = visage({ t: 1, mach: 0.55, long: 4, joue: 0.25, yeux: { c: ["#3A3150", "#8C7BB0"], cils: 0.15, ouv: 0.84, gx: -0.5 }, sourcil: { c: "#2A2348", e: 8, inc: 3, h: -1 }, bouche: { s: 0.9, l: 0.92 }, blesse: wounded });
  const tete = (s) => g(s, 262, elite ? 210 : 214, elite ? -4 : 2, 1);
  const r = "#E5525C", ro = "#AE3048";
  return [
    { id: "fond", svg: rosace({ champ: "#B93A4C", champ2: "#CC5160", disque: "#FFF3E4", anneau: "#FBE3D3", bord: "ecailles", feston: "#FFE1B0", rouages: 4, motif: roseRouge, elite }) },
    calque("cape", miroir(
      masse("150,362 256,330 356,352 430,400 480,480 520,560! -10,560! 20,470 -30,380! 60,410 100,392", r, aplat("300,340 440,390 520,560 420,560 380,440", ro) + aplat("-10,560 40,460 20,410 90,410 80,560", ro) + plis(["100,396 80,470 90,550", "420,404 440,480 430,560", "380,370 398,470 380,560"], 6)) + (elite ? galon("-28,382 60,410 100,392 150,364", 8) : ""))),
    calque("corps", miroir(
      cou(v.T, "222,250 222,330 190,362 262,400 330,358 306,326 308,240", "214,296 256,326 316,274 316,360 262,372 222,338") +
        masse("164,372 214,344 262,384 310,342 358,370 396,430 404,560! 120,560! 130,430", "#3F3866", aplat("300,350 400,380 420,560 340,560 330,440", "#2A2348") + plis(["158,400 176,470 172,540", "360,396 350,470 360,540"], 4, "#1C1638")) +
        masse("222,340 262,376 304,336 308,400 262,440 214,402", "#FFFFFF", aplat("262,380 310,340 312,410 264,444", "#DCD8EE") + plis(["240,366 246,400 262,430", "286,364 280,400 264,430"], 2.6, "#9C94C4")) + [[262, 462], [262, 494]].map(([x, y]) => rond(x, y, 7, OR, 2)).join("") + galon("214,350 212,406 262,446 312,402 308,346", elite ? 6 : 3))),
    calque("tenue", miroir(
      // Grand col montant de la cape.
      masse("214,344! 206,300 160,250! 146,320 150,366 120,410 190,420 222,380", r, aplat("150,240 180,280 160,340 160,420 110,420 140,340", ro), 2.4) + masse("308,340! 318,296 372,246! 384,314 372,362 402,408 330,416 302,378", r, aplat("340,280 380,240 390,320 380,360 410,410 340,420 350,340", ro), 2.4) +
        galon("206,300 160,250 146,320 150,366", 4) + galon("318,296 372,246 384,314 372,362", 4) +
        trait("196,396 226,452 262,470", 3.4, OR_SOMBRE, "plein") + trait("330,392 300,450 262,470", 3.4, OR_SOMBRE, "plein") + perles("192,390 224,450 262,472 300,450 332,388", 11, 3.4, OR) +
        // Clef, engrenage, boussole.
        g(cercle(0, 6, 8, ENCRE, 7) + cercle(0, 6, 8, OR, 3.6) + `<rect x="-3" y="14" width="6" height="28" fill="${OR}" stroke="${ENCRE}" stroke-width="1.8"/><rect x="3" y="32" width="9" height="5" fill="${OR}" stroke="${ENCRE}" stroke-width="1.6"/>`, 222, 446, 14) + rouage(262, 492, 17, { dents: 10 }) + g(rond(0, 14, 16, OR, 2) + rond(0, 14, 11, IVOIRE, 1.6) + masse("0,5! 4,14! -4,14!", CORAIL, "", 1) + masse("0,23! 4,14! -4,14!", "#5B6BA8", "", 1), 304, 448, -10)),
      { e: 1.5 }),
    calque("tete", miroir(tete(
      coiffe([["40,-70 98,-40 104,20 78,56 92,86 120,88", 48, { n: 3 }], ["56,-50 118,-24 124,28 104,58 128,74", 34], ["30,20 74,50 66,88 84,112", 30]], JAIS) + v.oreilles + v.peau + v.traits +
        coiffe([["60,-66 82,-36 82,2 66,30 76,48", 28, { n: 2 }], ["-34,-60 10,-96 70,-88 102,-44 108,-6 128,4", 52, { n: 4 }], ["-46,-52 -40,-100 20,-124 76,-108 112,-64 136,-62", 46, { n: 3 }], ["-24,-86 -58,-74 -72,-40 -62,-10 -76,4", 24, { n: 1 }]], JAIS) + (wounded ? bandage("-60,-42 -20,-56 34,-52 78,-28", 17) + pansement(34, 40) : elite ? g(masse("-46,10! -52,-16! -28,-2! -14,-26! 2,-4! 22,-26! 32,-2! 58,-14! 50,12!", OR, aplat("4,-30 70,-20 60,20 4,20", OR_SOMBRE), 2.2) + rond(2, 2, 5, CORAIL, 1.6), 8, -106, 4, 1.05) : "")))),
    calque("arme", g(
      masse("-7,-34! -6,-330! 0,-352! 6,-330! 7,-34!", "#E4EDF6", aplat("0,-30 0,-360 12,-360 12,-30", "#A9BBD0"), 2.2) +
        // Garde en demi-engrenage, tuyaux et fioles.
        `<clipPath id="demi-garde"><rect x="-60" y="-80" width="120" height="56"/></clipPath><g clip-path="url(#demi-garde)">${rouage(0, -26, 44, { dents: 16 })}</g>` + `<rect x="-50" y="-32" width="100" height="12" rx="6" fill="${OR}" stroke="${ENCRE}" stroke-width="2.2"/>` +
        meche("-40,-20 -48,20 -30,50 -10,56", 9, "#E08E57", { n: 0, profil: "plein" }) + meche("40,-20 48,20 30,50 10,56", 9, "#E08E57", { n: 0, profil: "plein" }) + [[-48, CORAIL], [48, "#7FE0D2"]].map(([x, c]) => masse(`${x - 8},-34! ${x - 8},-60 ${x},-68 ${x + 8},-60 ${x + 8},-34!`, "#F4FBFF", aplat(`${x - 10},-50 ${x + 10},-50 ${x + 10},-30 ${x - 10},-30`, c), 2)).join("") +
        manche(-20, 70, 15, "#5A4A8A", "#3B3060") + rond(0, 76, 11, OR, 2.2) + poing(v.T, { gant: { c: "#FFF6E8", o: "#D9CDE0" }, e: 0.92 }), 404, 446, 9) ),
  ];
}, [[96, 190, 14], [150, 90, 10], [440, 300, 12]]);

// ─── Aldric ─────────────────────────────────────────────────────────────────────────────────────
const GRIS = { c: "#A9B0C2", o: "#747B98", clair: "#E3E8F2" };
export const mercenaire = portrait(({ wounded, elite }) => {
  const v = visage({ t: 0.65, peau: "mate", mach: 0.85, long: 3, age: 0.7, joue: 0.22, yeux: { c: ["#6F86A6", "#C3D6EA"], ouv: 0.76, fatigue: 1, gx: 0.05 }, sourcil: { c: "#7B7F95", e: 8, inc: -2, h: -4 }, bouche: { s: 0.1 }, nez: { l: 2, bosse: 3 }, blesse: wounded });
  const tete = (s) => g(s, 258, elite ? 214 : 222, elite ? -3 : 3, 1.02), acier = "#BCCADB", ombre = "#8396B3";
  return [
    { id: "fond", svg: rosace({ champ: "#6F86AD", champ2: "#8299BF", disque: "#F0EEF4", anneau: "#4D618C", bord: "dents", rouages: 4, motif: () => laurier(), elite }) },
    calque("arme", g(
      masse("-24,40! 24,40! 22,300! -22,300!", "#DCE6F0", aplat("0,30 40,30 40,310 0,310", "#9FB2CB"), 2.4) + masse("-26,14! 26,14! 32,46! -32,46!", "#A3623F", "", 2.4) + masse("-84,-16 -92,2 -70,12 -20,8 20,8 70,12 92,2 84,-16 60,-6 20,-10 -20,-10 -60,-6", "#D9E3EE", aplat("-90,2 90,2 90,20 -90,20", "#8396B3"), 2.4) + rond(-88, -6, 9, OR, 2.2) + rond(88, -6, 9, OR, 2.2) +
        manche(-112, -8, 21, "#8A5A4E", "#5F3D42") + [-96, -78, -60, -42, -24].map((y) => trait([[-10, y + 5], [10, y - 5]], 3.6, ENCRE, "plein")).join("") + rouage(0, -124, 21, { dents: 10 }) + rond(0, -124, 8, "#C6D0DE", 1.8) + rouage(0, 0, 15, { dents: 10 }), 392, 226, 27)),
    calque("corps",
      cou(v.T, "210,270 206,340 160,376 256,430 350,376 318,334 316,262", "204,320 262,346 322,300 330,380 256,392 208,350") +
        masse("110,388 178,356 256,420 336,352 402,382 448,436 460,560! 50,560! 64,440", "#6A5A78", aplat("330,360 450,400 470,560 380,560 370,450", "#4A3E5E") + aplat("50,560 72,440 120,430 116,560", "#4A3E5E") + plis(["112,410 134,470 128,540", "404,400 388,470 396,540"], 5)) +
        masse("188,430! 332,424! 346,560! 176,560!", acier, aplat("280,420 340,420 360,570 270,570", ombre) + trait("206,452 210,540", 6, "#fff") + trait("260,436 260,560", 3.4), 2.4)),
    calque("tenue",
      // Gorgerin d'acier cabossé.
      masse("166,344 206,322 256,350 308,318 348,338 366,378 330,418 258,438 186,420 150,384", acier, aplat("280,340 380,330 370,400 320,430 256,440 300,400", ombre) + trait("172,378 210,402 250,410", 7, "#fff") + traits(["300,372 312,384 306,396", "198,360 208,368"], 3.6, "#5F7295")) + galon("166,344 206,324 256,352 308,320 348,338", elite ? 8 : 4, elite ? OR : "#E3EAF3") + [[176, 392], [216, 414], [262, 424], [306, 412], [344, 384]].map(([x, y]) => rivet(x, y, 4)).join("") +
        // Trois rubans de trois drapeaux.
        meche("120,396 100,440 112,486 88,530", 26, "#F1806C", { o: "#C4544F", profil: "plein", n: 1 }) + meche("138,398 136,446 152,486 138,534", 26, "#F4CC62", { o: "#C9953F", profil: "plein", n: 1 }) + meche("154,396 176,436 194,478 188,530", 26, "#4FB3A6", { o: "#2F8580", profil: "plein", n: 1 }) + rouage(138, 396, 20, { dents: 10, c: "#D9A24F" }) + rond(138, 396, 7, "#C6D0DE", 1.8) + (wounded ? piece(410, 470, 8, "#8E7F9E") : "") + (elite ? broche(258, 428, 21, "#C6D0DE") : ""),
      { e: 1.6 }),
    calque("tete", tete(
      masse("-62,-24 -72,-56 -58,-100 -4,-122 58,-112 88,-72 86,-20 74,14 66,-20 60,-54 10,-70 -40,-62", GRIS.o, "", 2.2) + v.oreilles + v.peau + barbe(v, "#8E93A8", "#6B7090", { rase: 1 }) + v.traits +
        // Cicatrice au sourcil.
        trait("32,-40 26,-22 30,-8", 5, v.T.l) + trait("32,-38 26,-22 30,-10", 2.4, "#FFE9D6") +
        coiffe([["72,14 78,-20 72,-48 60,-66", 20, { n: 1, profil: "dresse" }], ["-56,-46 -70,-70 -60,-94 -72,-108", 22, { n: 1, profil: "dresse" }], ["-44,-58 -54,-88 -40,-108 -50,-118", 30, { n: 2, profil: "dresse" }], ["-18,-60 -26,-96 -8,-114 -18,-126", 34, { n: 2, profil: "dresse" }], ["10,-62 10,-100 30,-112 24,-126", 34, { n: 2, profil: "dresse" }], ["36,-58 46,-92 66,-98 66,-112", 32, { n: 2, profil: "dresse" }], ["56,-54 78,-72 94,-66 104,-72", 26, { n: 1, profil: "dresse" }]], GRIS) + (wounded ? bandage("-64,-46 -20,-62 34,-60 76,-38") + pansement(-30, 48, 14) : ""))),
  ];
}, [[92, 200, 14], [420, 130, 13], [420, 330, 10]]);

// ─── Ysaline ────────────────────────────────────────────────────────────────────────────────────
const NOIR = { c: "#40384F", o: "#282038", clair: "#8377A6" };
export const eclaireuse = portrait(({ wounded, elite }) => {
  const v = profil({ peau: "brune", yeux: { c: ["#5B8A3C", "#CDE98A"], cils: 0.7, ouv: 1.05 }, sourcil: { c: "#2E2540", e: 6.4, inc: 3 }, bouche: { s: -0.1, fard: 1 }, blesse: wounded });
  const tete = (s) => g(s, 262, elite ? 212 : 216, elite ? 5 : 0, 1.02), vert = "#74BE5C", verto = "#3F8A55";
  return [
    { id: "fond", svg: rosace({ champ: "#A6D977", champ2: "#C0E796", disque: "#FFF8DC", anneau: "#2F7F63", bord: "festons", feston: "#F9E7A9", rouages: 4, motif: () => fougere(), elite }) },
    calque("arme", g(
      // L'arc, courbe de fouet derrière l'épaule.
      meche("30,-270 70,-190 40,-90 64,0 40,90 70,190 30,270", 19, "#B9744A", { o: "#8E4E38", profil: "plein", n: 1 }) + trait("30,-270 -4,0 30,270", 2.8, IVOIRE, "plein") + [[52, -200], [52, 0]].map(([x, y]) => virole2(x, y)).join(""), 378, 296, 4)),
    calque("cape", masse("190,360 262,336 340,350 420,400 470,470 490,560! 40,560! 60,460 110,396", vert, aplat("300,340 420,390 500,560 390,560 350,450", verto) + aplat("40,560 70,450 130,400 110,560", verto) + plis(["400,396 430,470 432,550", "350,370 380,460 372,550", "120,404 104,470 110,550"], 6)) + (wounded ? piece(410, 480, 10, "#C9B06A") : "") + (elite ? galon("60,462 110,398 190,362", 7) : "")),
    calque("corps", cou(v.T, "236,280 230,340 196,370 250,420 330,372 322,300", "230,320 300,300 340,300 340,380 270,360 236,344") + masse("186,372 236,360 264,390 318,358 356,392 360,560! 150,560! 152,430", "#FFF1D2", aplat("290,370 370,380 380,560 300,560", "#E3C9A0") + traits(["232,410 236,480 230,550"], 3) + [430, 466, 502].map((y) => trait([[218, y], [250, y + 8]], 3.4, "#A3623F", "plein")).join("")) + sangle("352,372 290,440 220,500 180,550", 20, "#C98A55", { boucle: [276, 453, -46] })),
    calque("tete", tete(
      // Capuche rejetée haut, doublure claire, boucles noires.
      masse("-56,-60 -40,-96 10,-116 60,-104 90,-60 90,10 70,40 52,20 50,-20 20,-50 -20,-56", NOIR.o, "", 0) + masse("-30,-122 40,-136 108,-100 132,-30 112,50 120,110 70,140 20,134 6,96 40,60 30,-40 -10,-80", verto, aplat("60,-140 150,-100 140,120 60,150 90,40", "#2C6B4A")) +
        coiffe([["20,-60 64,-20 60,40 34,70 50,104", 46, { n: 3 }], ["40,-60 84,-10 74,50 86,86 72,116", 34]], NOIR) + v.peau + masse("-64,-34 -58,-74 -30,-100 20,-108 70,-90 94,-40 90,30 70,46 56,30 54,-10 40,-26 18,-30 12,-54 -20,-58 -46,-46", NOIR.o, "", 2) + v.oreille + v.traits +
        coiffe([["48,-20 60,10 48,40 60,60 44,74", 20, { n: 1 }], ["10,-76 38,-50 40,-24 22,-14 26,6", 24, { n: 1 }], ["-24,-96 -56,-84 -66,-58 -52,-46 -62,-32", 22, { n: 1 }], ["0,-100 -34,-82 -36,-56 -20,-48 -26,-34", 24, { n: 1 }], ["10,-96 4,-70 16,-52 4,-40", 22, { n: 1 }]], NOIR) +
        masse("-62,-88! -30,-128 30,-146 96,-126 136,-70 138,0 116,60 128,120 96,146! 92,90 98,30 100,-30 72,-82 20,-104 -26,-100", vert, aplat("60,-150 150,-110 150,150 110,150 116,40 116,-40 80,-100", verto) + plis(["40,-140 92,-104 116,-40 110,30"], 5)) +
        galon("-62,-88 -26,-101 20,-104 72,-82 100,-30 98,30 92,90 96,144", elite ? 7 : 4, elite ? OR : "#D9F0A8") + g(plume("#FFF4DC", "#E9C98A"), 86, -128, 62, 2.2) + g(feuille(0, 0, 34, 20) + feuille(0, 0, 30, 80), 62, -112) + broche(62, -110, elite ? 17 : 13, "#8FCF5F") + (wounded ? bandage("-58,-34 -30,-44 10,-44 44,-26", 17) + pansement(-16, 44, 10) : ""))),
    calque("accessoire", g(
      // La longue-vue, tenue prête.
      `<rect x="-16" y="-176" width="32" height="76" rx="4" fill="${OR_CLAIR}" stroke="${ENCRE}" stroke-width="2.4"/><rect x="2" y="-174" width="12" height="72" fill="${OR}"/><rect x="-21" y="-100" width="42" height="80" rx="4" fill="${OR}" stroke="${ENCRE}" stroke-width="2.4"/><rect x="3" y="-98" width="16" height="76" fill="${OR_SOMBRE}"/><rect x="-25" y="-30" width="50" height="110" rx="5" fill="#A3623F" stroke="${ENCRE}" stroke-width="2.4"/><rect x="4" y="-28" width="19" height="106" fill="#74402F"/>` +
        ellipse(0, -176, 20, 8, OR, 2.4) + ellipse(0, -176, 13, 4.6, "#BFF0E8", 2) + ellipse(0, -100, 23, 7, OR_CLAIR, 2.2) + ellipse(0, -26, 28, 8, OR, 2.2) + masse("20,30 56,44 90,90 70,180 -20,180 -14,70", "#FFF1D2", aplat("50,30 100,80 80,190 40,190", "#E3C9A0"), 2.2) + poing(v.T, { gant: { c: "#C98A55", o: "#9A5F3C" }, e: 1 }), 142, 452, -20)),
  ];
}, [[96, 110, 14], [150, 78, 9], [430, 250, 12]]);
const virole2 = (x, y) => `<rect x="${x - 14}" y="${y - 12}" width="28" height="24" rx="4" fill="${OR}" stroke="${ENCRE}" stroke-width="2"/>`;
