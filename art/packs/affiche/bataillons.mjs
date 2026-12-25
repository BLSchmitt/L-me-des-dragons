// Les trois bataillons : frises de profils et de trois quarts, comme sur une affiche de théâtre.
import { CORAIL, ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, broche, etoile, feuille, g, galon, lueur, masse, meche, rivet, rond, rosace, rouage, trait, traits } from "./style.mjs";
import { calque, cou, lunettes, manche, miroir, plis, poing, sangle, virole } from "./corps.mjs";
import { chardon, etincelle, fougere, laurier, lune, plume } from "./motifs.mjs";
import { teteLoup } from "./foes/betes.mjs";
import { barbe, profil, visage } from "./visage.mjs";

const tete = (o, x, y, e, sx = 1, rot = 0) => (avant = "", apres = "", b) => { const v = visage(o); return g(avant + v.oreilles + v.peau + (b ? b(v) : "") + v.traits + apres, x, y, rot, e * sx, e); };

/** Fantassins : trois casques à cimier, trois boucliers ronds, les épées en faisceau. */
export function fantassins() {
  const casque = (cim, cimo) =>
    masse("-80,-20 -88,-70 -50,-118 10,-130 74,-108 100,-50 92,30 70,44 66,-10 50,-44 -10,-54 -56,-46", "#C6D3E2", aplat("30,-140 120,-60 100,50 60,40 70,-40 40,-80", "#8296B6") + trait("-66,-64 -40,-98 0,-108", 8, "#fff"), 3) + galon("-80,-24 -58,-46 -10,-54 50,-44 68,-8 70,40", 8) + rouage(76, -18, 15, { dents: 9 }) +
    meche("-34,-118 10,-178 90,-170 140,-110 150,-40 176,-10", 54, cim, { o: cimo, n: 3 }) + masse("-44,-112 -8,-128 34,-126 30,-140 -10,-146 -48,-128", OR, "", 2.6);
  const ecu = (x, y, r, a, b, c) => g(rond(0, 0, r, OR, 3) + rond(0, 0, r * 0.86, a, 2.4) + `<clipPath id="ec${x}"><circle r="${r * 0.86}"/></clipPath><g clip-path="url(#ec${x})">${aplat([[0, -r], [r, -r], [r, r], [-r * 0.6, r], [r * 0.3, r * 0.3]], b)}${Array.from({ length: 6 }, (_, i) => g(masse([[0, -r * 0.22, 1], [-r * 0.16, -r * 0.5], [0, -r * 0.8, 1], [r * 0.16, -r * 0.5]], c, "", 2), 0, 0, i * 60)).join("")}</g>` + rouage(0, 0, r * 0.3, { dents: 12 }) + rond(0, 0, r * 0.12, c, 2) + [30, 90, 150, 210, 270, 330].map((q) => rivet(Math.cos(q / 57.3) * r * 0.93, Math.sin(q / 57.3) * r * 0.93, 3.6)).join(""), x, y);
  const epee = (x, y, a) => g(masse("-8,0! -7,-200! 0,-226! 7,-200! 8,0!", "#E9F0F8", aplat("0,10 0,-230 14,-200 14,10", "#A9BBD0"), 2.4) + `<rect x="-28" y="-6" width="56" height="12" rx="6" fill="${OR}" stroke="${ENCRE}" stroke-width="2.4"/>`, x, y, a);
  return [
    { id: "fond", svg: rosace({ champ: "#F0826B", champ2: "#F79A82", disque: "#FFF1CF", anneau: "#3F6CA3", bord: "dents", rouages: 3, n: 15, motif: () => laurier("#F4E6CC", "#D9BE94") }) },
    calque("arme", epee(118, 330, -13) + epee(256, 260, 0) + epee(396, 330, 13)),
    calque("cape",
      masse("30,420 90,366 180,366 220,420 220,560! 0,560!", "#5F93C8", aplat("130,370 230,420 230,560 130,560", "#3F6CA3")) + cou({ c: "#B9794F", o: "#8A5238" }, "106,308 104,386 134,414 166,386 164,308", "106,346 164,332 168,372 128,386") + tete({ t: 1, peau: "brune", mach: 0.5, yeux: { c: ["#5A3420", "#C08040"], gx: -0.4 }, sourcil: { c: "#2E2540", e: 8, inc: 2 }, bouche: { s: 0.1 } }, 132, 268, 0.72)("", casque("#F6D06A", "#D99B45")) +
      masse("482,420 422,366 332,366 292,420 292,560! 512,560!", "#5F93C8", aplat("420,370 520,420 520,560 420,560", "#3F6CA3")) + cou({ c: "#FFD9C6", o: "#F0AE96" }, "350,308 348,386 378,414 410,386 408,308", "350,346 408,332 412,372 372,386") + tete({ t: 1, peau: "rose", mach: 0.9, yeux: { c: ["#4F7FA6", "#B8DCF5"], gx: -0.4 }, sourcil: { c: "#B3602F", e: 9, inc: 2 }, bouche: { s: 0.4 } }, 380, 268, 0.72, -1)("", casque("#F6D06A", "#D99B45"), (v) => barbe(v, "#D9783F", "#A84F2F", { l: 8 }))),
    calque("corps", masse("130,470 190,396 256,384 324,396 384,470 390,560! 122,560!", "#5F93C8", aplat("270,390 390,440 400,560 300,560", "#3F6CA3")) + cou({ c: "#FFE3CC", o: "#F3BE9F" }, "222,330 216,390 256,420 300,390 292,330", "220,360 290,350 296,400 250,400") + masse("190,392 256,418 324,392 340,430 256,456 174,430", "#C6D3E2", aplat("262,410 340,390 340,440 256,460", "#8296B6"), 2.4) + tete({ t: 0.5, peau: "claire", mach: 0.6, yeux: { c: ["#4F9A62", "#B4E89A"], ouv: 0.95 }, sourcil: { c: "#6B4030", e: 8, inc: 3 }, bouche: { s: 0.45 } }, 254, 256, 0.88)("", casque(CORAIL, "#C4544F"), (v) => barbe(v, "#8C573A", "#5B3632", { rase: 1 }))),
    calque("accessoire", ecu(98, 480, 92, "#F6D06A", "#D99B45", "#FFF6E3") + ecu(414, 480, 92, "#F6D06A", "#D99B45", "#FFF6E3") + ecu(256, 500, 104, CORAIL, "#C4544F", "#FFF1CF")),
  ];
}

/** Archers et chasseurs : trois profils en échelon sous leurs capuches, et le chien. */
export function archers_chasseurs() {
  const archer = (x, y, e, peau, vert, verto, cheveux, yeux, fard) => {
    const v = profil({ peau, yeux: { c: yeux, cils: fard ? 0.7 : 0 }, sourcil: { c: cheveux.o, e: 6.5, inc: 3 }, bouche: { s: 0.1, fard } });
    return g(
      masse("-40,90 40,70 130,110 190,190 230,460! -130,460! -90,190", vert, aplat("60,70 210,190 240,470 100,470 100,200", verto) + plis(["-20,120 -50,220 -40,320", "110,130 140,230 130,320"], 6), 2.8) + masse("-24,60 -20,120 20,146 70,110 60,50", v.T.c, aplat("-20,90 30,100 60,50 80,120 20,150", v.T.o), 2.4) +
        masse("-52,-50 -30,-104 40,-116 96,-70 100,20 80,90 36,96 40,20 20,-20 -20,-40", cheveux.o, "", 2.4) + v.peau + v.traits + meche("-20,-92 -58,-84 -64,-50 -52,-36", 24, cheveux.c, { o: cheveux.o, n: 1 }) + meche("6,-90 -30,-72 -28,-40 -10,-24", 24, cheveux.c, { o: cheveux.o, n: 1 }) + meche("20,-80 10,-40 28,-10 20,30", 24, cheveux.c, { o: cheveux.o, n: 1 }) +
        masse("-66,-78! -34,-122 40,-146 108,-110 136,-30 130,60 90,130 20,140! 40,96 66,60 74,0 58,-60 10,-92 -30,-94", vert, aplat("60,-150 150,-90 150,80 80,150 40,140 90,60 100,-30", verto) + plis(["30,-132 96,-84 110,20"], 6), 2.8) + galon("-66,-78 -30,-94 10,-92 58,-60 74,0 66,60 40,96 24,134", 6, OR_CLAIR),
      x, y, 0, e);
  };
  const N = { c: "#4A4060", o: "#2C2440" }, R = { c: "#D9703A", o: "#A8472E" }, B = { c: "#E9C27A", o: "#B98A4A" };
  const arc = (x, y, a, k = 1) => g(meche("20,-210 60,-150 28,-70 50,0 28,70 60,150 20,210", 17, "#B9744A", { o: "#8E4E38", profil: "plein", n: 1 }) + trait("20,-210 -10,0 20,210", 2.8, IVOIRE, "plein") + `<rect x="30" y="-22" width="30" height="44" rx="7" fill="${OR}" stroke="${ENCRE}" stroke-width="2.4"/>`, x, y, a, k);
  return [
    { id: "fond", svg: rosace({ champ: "#F6CF72", champ2: "#FADD98", disque: "#E4F5E4", anneau: "#2F7F63", bord: "festons", feston: "#8FCF8A", rouages: 3, n: 15, motif: () => fougere() }) },
    calque("arme", arc(452, 250, 14) + [[60, 190, -20], [84, 170, -12], [40, 214, -28]].map(([x, y, a], i) => g(manche(0, 200, 7, "#C98A55", "#8E5A3E") + masse("0,-14 -15,6 -13,40 0,54 13,40 15,6", [CORAIL, OR_CLAIR, "#7FD1C1"][i], trait("0,-10 0,52", 2), 2), x, y, a)).join("")),
    calque("cape", archer(150, 236, 0.76, "rose", "#58B7AE", "#33858A", R, ["#4F7FA6", "#B8DCF5"], 1) + g(archer(140, 236, 0.76, "brune", "#8FCF6A", "#4F9A58", N, ["#5A3420", "#D08A48"], 0), 512, 0, 0, -1, 1)),
    calque("corps",
      masse("110,560! 126,450 190,400 256,392 322,400 386,450 402,560!", "#4F9A6A", aplat("270,390 390,420 410,560 300,560", "#2F6F58") + plis(["200,420 170,500 176,556", "312,420 342,500 336,556"], 6), 2.8) +
        tete({ t: 0.4, peau: "claire", mach: 0.25, yeux: { c: ["#4F9A62", "#B4E89A"], cils: 0.7 }, sourcil: { c: "#A8743A", e: 6.5, inc: 3 }, bouche: { s: 0.4, fard: 1 } }, 256, 272, 0.84)(
          masse("-60,130 -112,60 -112,-50 -56,-130 0,-150 56,-130 112,-50 112,60 60,130", "#2F6F58", "", 3) + cou({ c: "#FFE3CC", o: "#F3BE9F" }, "-34,80 -36,130 0,160 36,130 34,80", "-34,100 34,90 40,120 -10,136"),
          meche("4,-88 -44,-70 -64,-30 -58,30", 34, B.c, { o: B.o, n: 2 }) + meche("-4,-88 44,-72 66,-30 62,40", 34, B.c, { o: B.o, n: 2 }) + meche("8,-86 -14,-66 -20,-46 -34,-38", 20, B.c, { o: B.o, n: 1 }) +
            masse("-50,150! -112,84 -118,-40 -64,-128 0,-158! 64,-128 118,-40 112,84 50,150! 78,70 84,-10 50,-78 0,-98 -50,-78 -84,-10 -78,70", "#4F9A6A", aplat("0,-160 130,-120 130,160 50,150 90,60 90,-20 50,-80 0,-98", "#2F6F58") + plis(["-14,-140 -80,-90 -102,-20", "60,-116 98,-40 98,50"], 5), 3) + galon("-52,142 -78,70 -84,-10 -50,-78 0,-98 50,-78 84,-10 78,70 52,142", 7, OR_CLAIR)) + broche(256, 408, 20, "#8FCF8A")),
    // Le chien de piste, museau levé.
    calque("accessoire", masse("346,470 410,440 470,450 510,500 510,560! 300,560! 316,510", "#C98A55", aplat("400,410 520,460 520,560 400,560 440,490", "#8E5A3E")) + g(teteLoup("#D9985E", "#9A6240", "#FFE9C8", { oreille: "#F2B5A6", iris: "#8FE0D2" }), 366, 440, 6, 0.86) + rouage(372, 512, 20, { dents: 10 }) + rond(372, 512, 7, "#7FD1C1", 1.6)),
  ];
}

/** Mages : trois apprentis aux manches trop longues, bâtons étoilés et chapeaux qui tombent. */
export function mages() {
  const chapeau = (c, o, pointe) => masse(pointe, c, aplat("20,-300 160,-300 200,-40 40,-40 60,-140", o), 3) + masse("-112,-30 -60,-62 10,-72 80,-60 128,-26 100,-14 40,-32 -30,-34 -90,-14", c, aplat("10,-50 130,-40 130,-10 20,-20", o), 3) + galon("-74,-52 0,-70 84,-52", 9) + rouage(4, -66, 18, { dents: 10 });
  const baton = (x, y, a, col, h = 330) => g(manche(-h, 120, 13, "#A97A4E", "#754A38") + meche([[0, -h + 6], [-24, -h - 14], [-22, -h - 50], [4, -h - 60], [26, -h - 42], [18, -h - 20]], 12, "#A97A4E", { o: "#754A38", n: 0, profil: "queue" }) + etoile(2, -h - 34, 27, col, 2.4) + etoile(2, -h - 34, 11, "#fff"), x, y, a);
  const robe = (x, y, e, c, o) => g(masse("-40,-10 0,-20 46,-10 100,30 130,130 150,270! -150,270! -126,130 -96,30", c, aplat("20,-20 140,60 160,280 40,280 60,120", o) + plis(["-60,40 -84,150 -80,260", "0,30 -6,150 4,260", "70,40 90,150 88,260"], 6), 2.8) + galon("-44,-6 0,26 48,-6", 9), x, y, 0, e);
  const manchon = (x, y, a, c, o, k = 1) => g(masse("-30,-40 0,-54 34,-40 52,20 60,110! 30,96! 6,116! -20,98! -48,112! -46,20", c, aplat("8,-56 60,-30 66,120 14,120 24,30", o) + plis(["-10,-20 -16,60", "20,-10 28,70"], 5), 2.8) + galon("-48,110 -20,97 6,114 30,95 58,108", 6), x, y, a, 0.86 * k, 0.86);
  return [
    { id: "fond", svg: rosace({ champ: "#7FC6D9", champ2: "#9BD5E4", disque: "#FFF3D6", anneau: "#7A5BC0", bord: "rayons", feston: "#FFE9A8", rouages: 3, n: 15, motif: (i) => (i % 2 ? etincelle() : lune()) }) },
    calque("arme", baton(72, 420, -6, "#FFE27A", 250) + baton(442, 420, 6, "#FFB3E0", 250)),
    calque("cape",
      cou({ c: "#FFD9C6", o: "#F0AE96" }, "106,308 104,386 134,414 166,386 164,308", "106,346 164,332 168,372 128,386") + robe(130, 372, 0.92, "#3FA39D", "#26777B") + g(meche("40,-60 90,-30 86,40 110,90", 44, "#D9703A", { o: "#A8472E", n: 2 }) + meche("-40,-60 -76,-20 -72,40 -96,80", 36, "#D9703A", { o: "#A8472E", n: 2 }), 136, 274, 0, 0.7) + tete({ t: 0.9, peau: "rose", mach: 0.2, yeux: { c: ["#4F9A62", "#B4E89A"], cils: 0.8, gx: -0.2, ouv: 1.1 }, sourcil: { c: "#A8472E", e: 5.5, inc: -4 }, bouche: { s: 0.8, fard: 1 } }, 136, 274, 0.7)("", chapeau("#3FA39D", "#26777B", "-78,-46! -56,-120 -20,-190 20,-220 90,-216 130,-180! 80,-176 70,-120 86,-46!")) +
      cou({ c: "#7A4A3A", o: "#56302E" }, "354,308 352,386 382,414 414,386 412,308", "354,346 412,332 416,372 376,386") + robe(386, 372, 0.92, "#E0719A", "#AE4676") + tete({ t: 0.9, peau: "noire", mach: 0.35, yeux: { c: ["#5A3420", "#D08A48"], gx: -0.2, ouv: 1.05 }, sourcil: { c: "#2E1C2C", e: 7, inc: -2 }, bouche: { s: 0.9, ouv: 0.25 } }, 380, 274, 0.7, -1)("", g(lunettes({ k: 0.8, e: 0.98, cuir: "#6B4B8E", verre: "#D9F6FF" }), 0, -46) + chapeau("#E0719A", "#AE4676", "-78,-56! -50,-130 -40,-190 0,-230 60,-214 74,-176! 30,-190 50,-120 84,-56!"))),
    calque("corps", cou({ c: "#F2C49A", o: "#D9996C" }, "228,318 226,396 256,424 288,396 286,318", "228,356 286,342 290,382 250,396") + robe(256, 392, 1.02, "#6B58B5", "#4B3C90") + tete({ t: 0.35, peau: "hale", mach: 0.3, yeux: { c: ["#7A5BC0", "#D8C2FF"], ouv: 1.12, gy: -0.7, gx: 0 }, sourcil: { c: "#4A3350", e: 7, inc: -3, h: 3 }, bouche: { s: 0.6, ouv: 0.2 } }, 256, 268, 0.84)(meche("36,-60 82,-20 74,40 96,80", 44, "#5A4060", { o: "#3A2848", n: 2 }) + meche("-36,-60 -82,-20 -74,40 -96,80", 44, "#5A4060", { o: "#3A2848", n: 2 }), meche("0,-80 -40,-60 -56,-30 -70,-20", 28, "#5A4060", { o: "#3A2848", n: 1 }) + meche("0,-80 40,-62 54,-32 70,-24", 28, "#5A4060", { o: "#3A2848", n: 1 }) + chapeau("#6B58B5", "#4B3C90", "-80,-52! -50,-130 -14,-200 36,-236 110,-210 128,-150! 84,-176 56,-150 88,-52!") + [[-20, -110, 12], [30, -150, 9], [40, -100, 8]].map(([x, y, r]) => etoile(x, y, r, OR_CLAIR)).join(""))),
    calque("tenue", broche(256, 418, 18, "#8FE3F0")),
    calque("accessoire", g(manche(-60, 130, 14, "#A97A4E", "#754A38") + etoile(0, -74, 42, "#FFE27A", 2.6) + etoile(0, -74, 18, "#fff") + g(masse("-20,-26! -12,-48 0,-34 12,-48 20,-26!", OR, "", 2.2), 0, 0), 256, 470) + manchon(196, 470, -34, "#6B58B5", "#4B3C90") + manchon(316, 470, 34, "#6B58B5", "#4B3C90", -1) + manchon(66, 452, -10, "#3FA39D", "#26777B") + manchon(446, 452, 10, "#E0719A", "#AE4676", -1)),
  ];
}
