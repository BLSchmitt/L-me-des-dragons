// Pierre, le charpentier de la pluie : quatre apparences, quatre silhouettes.
import { CORAIL, ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, broche, contour, etoile, g, galon, goutte, masse, meche, rivet, rond, rosace, rouage, trait, traits } from "./style.mjs";
import { cou, foudre, lunettes, mainOuverte, manche, piece, plis, portrait, poing, sangle, virole } from "./corps.mjs";
import { iris, pluie } from "./motifs.mjs";
import { bandage, barbe, pansement, visage } from "./visage.mjs";

const BRUN = { c: "#8C573A", o: "#5B3632", clair: "#D39C62" };
const YEUX = { c: ["#4F9A62", "#B4E89A"] };

/** Mèches : [points, largeur, options]. */
const coiffe = (liste, c = BRUN) => liste.map(([s, w, x]) => meche(s, w, c.c, { o: c.o, clair: c.clair, ...x })).join("");

function base({ wounded, elite }) {
  const v = visage({ t: 1, mach: 0.75, yeux: YEUX, sourcil: { c: "#5A352C", e: 8, inc: 1 }, bouche: { s: 0.7 }, blesse: wounded });
  const X = 244, Y = 220, tete = (s) => g(s, X, Y, elite ? -5 : -1, 1.05);
  const cape = wounded ? ["#7E9DB8", "#5C7897"] : ["#7FA9D0", "#5580B0"];
  const marteau = g(
    manche(-330, 90, 20) + virole(-6 + 96, 26, 16) + virole(-262, 28, 12) +
      masse("-66,-338! 62,-338! 66,-326 66,-284 62,-272! -66,-272! -70,-284 -70,-326", "#B97B4E", aplat("-80,-296 80,-296 80,-260 -80,-260", "#8E5238") + traits(["-40,-326 0,-322 40,-327", "-46,-312 -8,-308 44,-313"], 2, "#8E5238"), 2.4) +
      masse("-66,-346! -42,-346! -42,-264! -66,-264! -76,-280 -76,-330", OR, aplat("-80,-300 -40,-300 -40,-260 -80,-260", OR_SOMBRE), 2.4) + masse("62,-346! 40,-346! 40,-264! 62,-264! 72,-280 72,-330", OR, aplat("80,-300 40,-300 40,-260 80,-260", OR_SOMBRE), 2.4) +
      rouage(0, -305, 19, { dents: 10 }) + [[-54, -334], [-54, -276], [52, -334], [52, -276]].map(([x, y]) => rivet(x, y)).join(""),
    196, 462, 41,
  );
  return [
    { id: "fond", svg: rosace({ champ: "#2F8F9E", champ2: "#3FA6B0", disque: "#CFF0EE", anneau: "#BFE3F7", feston: "#F6D28C", motif: (i) => (i % 3 === 0 ? iris() : pluie()), elite }) + [[92, 120, 9, 16], [408, 74, 8, 16], [150, 66, 6, 16], [52, 262, 8, 16], [452, 300, 7, 16]].map(([x, y, r, a]) => goutte(x, y, r, "#D8F3FF", a)).join("") },
    {
      id: "cape",
      svg: contour(
        masse("150,372 236,330 330,340 420,360 470,330 540,270! 520,350 556,420 520,440 548,560! 20,560! 40,470 80,410", cape[0], aplat("300,330 420,372 470,340 545,275 520,352 550,420 500,430 470,400 420,420 380,560 330,560 330,420", cape[1]) + aplat("30,560 60,450 130,392 100,470 90,560", cape[1])) +
          plis(["420,362 452,400 470,470", "470,336 500,372 520,440", "80,412 64,470 60,540", "330,346 392,402 420,500"], 5) + galon("150,374 80,412 42,470 24,560", elite ? 9 : 4, elite ? OR : "#CFE3F2") + galon("420,362 470,332 538,272", elite ? 9 : 4, elite ? OR : "#CFE3F2") +
          (wounded ? piece(462, 440, 12, "#E3B46E") : ""),
      ),
    },
    { id: "arme", svg: contour(marteau) },
    {
      id: "corps",
      svg: contour(
        cou(v.T, "206,268 204,330 176,362 256,410 326,360 302,330 306,250", "196,300 240,326 310,280 316,380 256,372 214,334") +
          masse("180,350 204,336 256,392 306,332 336,344 398,372 426,440 434,560! 66,560! 78,440 112,382", IVOIRE, aplat("310,340 380,356 440,400 450,560 366,560 372,470 340,410", "#E7D3BF") + aplat("60,560 90,440 132,430 130,560", "#E7D3BF") + plis(["112,400 128,440 132,500", "398,392 384,440 386,500"], 4, "#B98F86")) +
          masse("180,350! 202,326 216,352 256,402! 212,436! 176,394", IVOIRE, "", 2.2) + masse("306,322 338,344! 340,392 302,434! 256,402! 294,362", IVOIRE, aplat("300,352 330,350 322,390 284,418", "#E7D3BF"), 2.2) +
          masse("158,428! 352,428! 372,560! 138,560!", "#C27F51", aplat("290,420 370,420 380,570 270,570", "#9A5A3C") + traits(["170,444 342,444"], 2.4, OR_CLAIR), 2.4) + sangle("136,372 164,408 184,440", 22) + sangle("376,364 350,404 328,440", 22) + rond(184, 440, 9, OR, 2) + rond(328, 440, 9, OR, 2),
      ),
    },
    {
      id: "tenue",
      // L'équerre de laiton dans la poche et la broche-rouage de la cape.
      svg: contour(
        masse("262,512! 262,440! 274,440! 274,498! 340,498! 340,512!", OR, aplat("262,506 344,506 344,516 262,516", OR_SOMBRE), 2.2) + masse("250,500! 356,500! 362,560! 246,560!", "#A3623F", trait("254,508 354,508", 2.4, OR_CLAIR, "plein"), 2.2) +
          broche(378, 366, elite ? 26 : 21, "#5FAEEA") + (elite ? galon("206,334 220,360 256,402 292,364 306,332", 5) + galon("170,444 342,444", 6) : ""),
        { e: 1.4 },
      ),
    },
    {
      id: "tete",
      svg: contour(
        tete(
          coiffe([["48,-70 96,-52 112,-8 106,34 124,52", 40], ["30,-84 100,-84 132,-50 160,-46 176,-62", 40, { n: 3 }]]) +
            v.oreilles + v.peau + barbe(v, BRUN.c, BRUN.o, { l: 7 }) + v.traits +
            coiffe([
              ["62,-60 80,-36 80,-10 72,10", 24, { n: 1 }],
              ["20,-78 74,-82 104,-56 122,-20 144,-10", 40],
              ["-48,-48 -30,-84 34,-100 92,-92 130,-104 142,-126", 46, { n: 3 }],
              ["-58,-42 -62,-82 -26,-112 32,-122 84,-120 108,-142", 44, { n: 3 }],
              ["-30,-92 -58,-80 -72,-54 -66,-28 -74,-18", 20, { n: 1 }],
              ["-8,-98 -30,-80 -38,-58 -30,-40", 17, { n: 1 }],
            ]) +
            goutte(100, -118, 6) + goutte(-70, -4, 4.5, "#BFE6FF") + goutte(134, 6, 5.5) + (wounded ? bandage("-62,-44 -20,-62 34,-60 78,-36") + pansement(34, 40) : ""),
        ),
      ),
    },
    {
      id: "accessoire",
      svg: contour(masse("250,560! 262,500 246,470 214,476 196,520 180,560!", IVOIRE, aplat("236,470 270,490 260,560 226,560", "#E7D3BF"), 2.2) + g(manche(-30, 92, 20) + poing(v.T, { e: 0.98 }), 196, 462, 41)),
    },
  ];
}

/** Marteau : massif, de face, l'énorme marteau à piston levé contre l'épaule. */
function marteau({ wounded, elite }) {
  const v = visage({ t: 0.22, mach: 1, yeux: { ...YEUX, ouv: 0.86, gx: 0 }, sourcil: { c: "#5A352C", e: 10, inc: 5, h: -3 }, bouche: { s: 0.25, l: 0.9 }, blesse: wounded });
  const tete = (s) => g(s, 270, elite ? 214 : 220, elite ? 0 : 1, 1.04), GANT = { c: OR, o: OR_SOMBRE };
  const plaque = (x, y, k) => g(
    masse("-100,34 -84,-40 -30,-74 36,-62 84,-10 96,50 50,30 -10,26 -60,30", OR, aplat("10,-80 110,-60 110,70 60,40 60,-10", OR_SOMBRE) + trait("-82,2 -62,-38 -14,-58", 8, OR_CLAIR), 2.4) + masse("-108,72 -100,30 -50,14 14,12 70,24 104,54 110,104 60,84 -10,76 -60,78", "#D99B45", aplat("40,0 120,20 120,110 70,90", OR_SOMBRE) + trait("-90,44 -40,28 20,26", 6, OR_CLAIR), 2.4) + masse("-104,112 -98,72 -50,62 20,62 80,76 112,102 114,150 60,128 -20,120 -64,122", OR, aplat("40,50 120,70 120,160 70,134", OR_SOMBRE) + trait("-88,88 -40,76 20,76", 6, OR_CLAIR), 2.4) +
      rouage(-10, -22, 21, { dents: 10 }) + [[-88, 56], [-30, 46], [36, 50], [86, 72], [-84, 98], [-20, 94], [44, 100], [92, 124]].map(([a, b]) => rivet(a, b, 4)).join(""), x, y, 0, k, Math.abs(k));
  const tetem =
    masse("-78,-56! 70,-56! 78,-44 78,44 70,56! -78,56!", "#C9D8E6", aplat("-90,10 90,10 90,70 -90,70", "#8FA6C0") + trait("-70,-40 0,-44 66,-40", 6, "#FFFFFF"), 2.6) + [-44, 34].map((x) => `<rect x="${x - 10}" y="-60" width="24" height="120" rx="5" fill="${OR}" stroke="${ENCRE}" stroke-width="2.4"/><rect x="${x + 3}" y="-57" width="9" height="114" fill="${OR_SOMBRE}"/>`).join("") +
    `<rect x="78" y="-22" width="30" height="44" fill="#A9BBD0" stroke="${ENCRE}" stroke-width="2.4"/>` + masse("104,-50! 126,-50! 134,-38 134,38 126,50! 104,50!", CORAIL, aplat("100,6 140,6 140,60 100,60", "#C4544F"), 2.4) + rouage(-5, 0, 30, { dents: 12 }) + masse("-78,-50! -96,-36 -96,36 -78,50!", OR_SOMBRE, "", 2.4) + g(masse("-12,0! -12,-34! 12,-34! 12,0!", OR, "", 2.2) + masse("-18,-34 -18,-44 18,-44 18,-34", OR_CLAIR, "", 2.2), -5, -56);
  const hampe = (s) => g(s, 104, 398, 4);
  return [
    { id: "fond", svg: rosace({ champ: "#F0826B", champ2: "#F79A82", disque: "#FFE6C4", anneau: "#FFF1D6", bord: "dents", rouages: 2, n: 16, tr: 20, motif: () => iris(), elite }) },
    { id: "cape", svg: contour(masse("120,360 256,318 400,350 474,404 500,560! 20,560! 40,410", "#5F93C8", aplat("256,340 420,360 500,420 520,560 380,560 340,430", "#3F6CA3") + plis(["420,400 456,470 462,540"], 5))) },
    { id: "arme", svg: contour(hampe(manche(-232, 170, 26, "#B8744A", "#8A4F38") + virole(-196, 38, 22) + virole(60, 36, 16) + g(tetem, 12, -262, 0, 0.92))) },
    { id: "corps", svg: contour(cou(v.T, "210,256 200,330 150,372 256,420 380,366 334,330 328,250", "206,300 268,336 334,296 340,360 256,380 200,350") + masse("150,366 204,340 262,408 326,336 392,362 470,420 480,560! 50,560! 66,420", "#F7E7CF", aplat("330,340 480,380 500,560 380,560 380,430", "#E1C7AE") + aplat("50,560 80,430 140,440 130,560", "#E1C7AE")) + masse("146,418! 212,436 262,440 316,436 392,412! 410,560! 128,560!", "#B8714A", aplat("300,430 410,410 430,570 320,570", "#8E4E38") + traits(["154,436 262,458 386,430"], 3, OR_CLAIR), 2.4) + sangle("174,356 176,396 178,430", 26, "#A3623F") + sangle("350,350 354,390 352,428", 26, "#A3623F")) },
    { id: "tenue", svg: contour(plaque(408, 414, wounded ? 0.86 : 0.92) + rouage(262, 486, 34, { dents: 14 }) + rond(262, 486, 13, "#5FAEEA", 2) + (elite ? galon("204,342 262,408 326,338", 6) + broche(174, 372, 24, "#5FAEEA") : broche(172, 372, 18, "#5FAEEA")) + (wounded ? traits(["392,366 408,388 400,404 416,420", "408,388 424,384"], 4) : "")) },
    { id: "tete", svg: contour(tete(
      masse("-66,20 -86,-20 -84,-76 -44,-118 10,-128 62,-112 90,-70 90,-14 70,24", BRUN.o, "", 2.4) + v.oreilles + v.peau + barbe(v, BRUN.c, BRUN.o, { l: 17 }) + v.traits +
        coiffe([["-54,-44 -78,-38 -84,-8 -76,18 -90,40", 28, { profil: "dresse" }], ["56,-44 82,-36 88,-6 80,20 96,40", 28, { profil: "dresse" }], ["-50,-60 -80,-70 -104,-54 -112,-26 -126,-20", 36, { profil: "dresse" }], ["54,-60 88,-72 110,-54 116,-24 132,-16", 36, { profil: "dresse" }], ["-34,-66 -50,-108 -88,-116 -108,-92 -128,-92", 44, { n: 3, profil: "dresse" }], ["40,-66 60,-108 96,-114 114,-88 134,-86", 44, { n: 3, profil: "dresse" }], ["-4,-66 -14,-112 -46,-138 -80,-130 -96,-140", 46, { n: 3, profil: "dresse" }], ["10,-66 26,-114 60,-138 92,-126 110,-134", 46, { n: 3, profil: "dresse" }], ["-14,-70 -28,-58 -30,-42 -22,-32", 15, { n: 1 }]]) +
        goutte(-74, -60, 5) + goutte(78, 0, 5.5) + (wounded ? bandage("-66,-42 -24,-58 30,-58 68,-42", 22) + pansement(-34, 40, 20) : ""))) },
    { id: "accessoire", svg: contour(hampe(manche(-46, 60, 26, "#B8744A", "#8A4F38") + g(masse("20,0 64,22 84,60 70,150 -30,150 -34,70 -20,40", OR, aplat("40,0 100,40 90,170 30,170 40,60", OR_SOMBRE) + trait("-22,70 10,62 60,72", 5, OR_CLAIR) + trait("-26,112 20,104 70,112", 4), 2.4) + poing(v.T, { gant: GANT, e: 1.28 }) + [[-10, 86], [20, 82], [52, 90]].map(([x, y]) => rivet(x, y, 4)).join(""), 0, 6)) ) },
  ];
}

/** Tempête : cheveux soulevés, mèches blanches, foudre au bout des doigts, cape de nuages. */
function tempete({ wounded, elite }) {
  const v = visage({ t: 0.85, mach: 0.65, yeux: { c: ["#35BDF2", "#D8FBFF"], ouv: 1.12, gy: -0.6, gx: -0.4, lueur: 1 }, sourcil: { c: "#5A352C", e: 8, inc: 3, h: 2 }, bouche: { s: 0.2, ouv: 0.28 }, blesse: wounded });
  const tete = (s) => g(s, 286, 236, elite ? -9 : -6, 1);
  const nuage = (l, c, o) => l.map(([x, y, r, k]) => masse(`${x - r},${y + r * 0.7} ${x - r * 1.05},${y - r * 0.2} ${x - r * 0.2},${y - r} ${x + r * 0.8},${y - r * 0.6} ${x + r * 1.05},${y + r * 0.3} ${x + r * 0.7},${y + r * 1.1} ${x - r * 0.5},${y + r * 1.2}`, c, aplat(`${x - r},${y + r * 0.6} ${x},${y + r * 0.35} ${x + r * 1.2},${y} ${x + r * 1.2},${y + r * 1.5} ${x - r},${y + r * 1.5}`, o), 2.2) + trait([...Array.from({ length: 12 }, (_, i) => { const a = (k * (i * 38 - 160)) / 57.3, q = r * (0.66 - i * 0.045); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })], 3.6)).join("");
  const blanc = { c: "#F4F1FF", o: "#B9C6F2", clair: "#FFFFFF" };
  return [
    { id: "fond", svg: rosace({ champ: "#5A4FC0", champ2: "#6D62D2", disque: "#DAD6FF", disque2: "#F4FBFF", anneau: "#8C82E6", feston: "#BFEFFF", bord: "rayons", motif: (i) => (i % 3 ? goutte(0, 3, 13, "#CDEFFF") : masse("6,-22! -13,3! -2,3! -7,22! 13,-5! 2,-5!", "#FFE884", "", 1.8)), elite }) },
    { id: "cape", svg: contour(masse("180,372 300,330 420,366 480,440 520,560! 40,560! 70,450", "#7E86C8", aplat("300,350 440,380 520,470 520,560 400,560 380,440", "#5A60A6")) + nuage([[86, 500, 44, 1], [150, 430, 40, -1], [470, 470, 50, 1], [410, 404, 36, -1]], "#A9B2EA", "#7780C6")) },
    { id: "arme", svg: contour(g(manche(-250, 130, 20, "#DB8A5A", "#A85B44") + virole(-170, 32, 14, OR) + virole(-150, 26, 8, OR_CLAIR) + [-206, -226, -246].map((y, i) => `<ellipse cx="0" cy="${y}" rx="${26 - i * 5}" ry="8" fill="#E89A66" stroke="${ENCRE}" stroke-width="2.2"/>`).join("") + masse("-6,-250! 0,-330! 6,-250!", OR_CLAIR, "", 2.2) + rond(0, -258, 13, "#8FF0FF", 2.2) + masse("-54,-196! 54,-196! 60,-186 60,-160 54,-150! -54,-150! -60,-160 -60,-186", "#DB8A5A", aplat("-70,-172 70,-172 70,-140 -70,-140", "#A85B44"), 2.4) + rouage(0, -173, 17, { dents: 10 }), 390, 420, 7)) + foudre([[446, 66], [468, 96], [450, 112], [476, 150]], 6) },
    { id: "corps", svg: contour(cou(v.T, "236,280 238,342 200,380 290,424 366,372 344,336 344,270", "234,312 280,344 350,300 350,380 290,390 236,350") + masse("196,374 238,350 292,416 346,344 392,370 440,430 452,560! 120,560! 140,440", "#F4EFFF", aplat("350,350 460,400 470,560 380,560 390,460", "#C9C6EE") + aplat("120,560 140,440 186,440 176,560", "#C9C6EE")) + masse("200,432! 292,446 384,428! 400,560! 186,560!", "#A9694F", aplat("320,440 400,430 420,570 330,570", "#7F4742") + traits(["210,452 292,464 376,448"], 2.6, OR_CLAIR)) + sangle("202,378 212,410 222,438", 20) + sangle("376,366 372,400 362,436", 20)) },
    { id: "tenue", svg: contour(masse("60,470 120,404 196,366 250,398 236,420 190,412 150,450 120,560! 40,560!", "#8E97D8", aplat("190,380 260,390 240,430 190,416 150,456 130,560 100,560 130,440", "#6A72B8"), 2.4) + masse("400,364 462,410 500,560! 430,560! 410,460 372,416 352,392", "#8E97D8", aplat("440,400 520,500 520,570 460,570 440,470", "#6A72B8"), 2.4) + broche(246, 402, elite ? 27 : 21, "#59E0FF") + (elite ? galon("238,352 292,416 346,346", 6) : "")) },
    { id: "tete", svg: contour(tete(
      coiffe([["40,-64 92,-60 116,-94 104,-136 124,-170", 40, { n: 3 }], ["50,-40 104,-30 132,-58 160,-62 170,-90", 36], ["58,-10 100,8 126,-10 150,-6", 28]]) + coiffe([["46,-56 98,-50 128,-84 126,-128", 16]], blanc) +
        v.oreilles + v.peau + barbe(v, BRUN.c, BRUN.o, { l: 6 }) + v.traits +
        masse("-60,-26 -76,-70 -50,-116 20,-130 80,-112 98,-56 88,0 74,16 72,-24 56,-54 20,-66 -20,-62 -46,-48", BRUN.o, "", 2.2) + coiffe([["66,-50 84,-28 82,0 74,14", 20, { n: 1 }], ["-55,-36 -72,-90 -44,-130 -58,-170 -38,-198", 46, { n: 3, profil: "dresse" }], ["48,-56 74,-100 66,-150 98,-190", 48, { n: 3, profil: "dresse" }], ["-28,-54 -40,-118 -8,-156 -16,-206", 50, { n: 3, profil: "dresse" }], ["14,-60 14,-124 46,-154 38,-208", 50, { n: 3, profil: "dresse" }], ["-6,-60 -18,-96 4,-126 -2,-168", 36, { profil: "dresse" }]]) +
        coiffe([["30,-60 34,-112 58,-146 44,-190", 22, { n: 1, profil: "dresse" }], ["-46,-46 -56,-96 -28,-130 -40,-172", 17, { n: 1, profil: "dresse" }]], blanc) + (wounded ? bandage("-62,-44 -20,-60 34,-58 76,-36") + pansement(32, 42) : ""))) },
    { id: "accessoire", svg: contour(g(masse("-24,8! 0,14 24,6! 40,80 60,200 -40,200 -34,90", "#F4EFFF", aplat("10,0 60,60 70,210 20,210", "#C9C6EE") + plis(["-14,40 0,90 -4,140"], 3, "#A79FD6"), 2.2) + masse("-28,14 -22,-4 0,2 22,-6 30,10 0,22", OR, "", 2.2) + mainOuverte(v.T, { e: 1.02 }), 104, 374, -8)) },
    { id: "eclat", svg: foudre([[92, 262], [70, 226], [96, 206], [72, 168], [92, 140]], 8) + foudre([[116, 264], [140, 236], [124, 212], [150, 186]], 6) + foudre([[70, 290], [44, 270], [50, 246], [26, 226]], 5) + etoile(96, 250, 22, "#FFFFFF") + (elite ? etoile(180, 110, 14, "#FFFBE6") + etoile(400, 300, 10, "#FFFBE6") : "") },
  ];
}

/** Bâtisseur : le maître d'œuvre, redingote, plans et compas, la bannière à la goutte. */
function batisseur({ wounded, elite }) {
  const v = visage({ t: 0.75, mach: 0.6, yeux: { ...YEUX, gx: 0.1 }, sourcil: { c: "#5A352C", e: 7.5, inc: -1, h: 1 }, bouche: { s: 1 }, blesse: wounded });
  const M = (s) => g(s, 512, 0, 0, -1, 1), tete = (s) => g(s, 262, elite ? 212 : 216, elite ? -3 : 1, 1.04);
  const bleu = "#2F6F9F", bleuo = "#1F4F7E";
  return [
    { id: "fond", svg: rosace({ champ: "#F4CF86", champ2: "#FADFA6", disque: "#D9F1E6", anneau: "#4E9DBD", bord: "ecailles", feston: "#FFF1CC", rouages: 4, motif: (i) => (i % 2 ? pluie() : iris("#F7FBFF", "#BFDDF5", "#FFE7A3")), elite }) },
    {
      id: "arme",
      svg: contour(M(
        g(manche(-420, 80, 13, "#C98A55", "#9A5F3C") + rond(0, -424, 11, OR, 2.2), 452, 500, 2) +
          masse("470,78! 436,70 390,88 350,78! 342,150 354,226 344,276! 370,266 388,304! 410,266 452,276! 462,200 456,140", "#5FAEEA", aplat("420,70 462,84 456,280 410,270 424,170", "#3F86C6") + plis(["400,90 392,150 402,230"], 4), 2.4) + galon("470,78 436,70 390,88 350,78", 5) + goutte(420, 176, 27, "#EAF8FF", 0, 2.2),
      )),
    },
    {
      id: "corps",
      svg: contour(M(
        cou(v.T, "222,262 220,326 180,360 262,404 336,356 316,326 318,250", "216,300 258,328 322,284 330,370 262,376 224,340") +
          masse("168,356 214,336 262,380 312,332 350,346 424,380 456,460 466,560! 50,560! 62,460 96,388", bleu, aplat("340,340 440,380 480,560 380,560 372,460", bleuo) + aplat("40,560 70,440 120,440 116,560", bleuo) + plis(["108,400 128,470 124,540", "410,396 392,460 398,540"], 5)) +
          masse("212,338 262,372 314,334 340,420 330,560! 196,560! 186,420", "#FFF8E8", aplat("290,360 350,350 350,570 290,570", "#E4D8D6"), 2.2) +
          masse("214,346 240,352 262,366 288,350 312,342 306,372 286,384 300,440 262,470 228,442 240,384 220,374", "#FFFFFF", aplat("262,366 320,340 306,440 264,474 276,410", "#D5E4F0") + plis(["262,384 256,420 262,456", "246,384 240,420 244,446"], 3, "#8FA6C8"), 2.2) +
          masse("168,356 214,336 206,400 232,560! 150,560! 130,470", "#3E86B8", aplat("180,360 214,340 206,400 226,560 190,560", bleu), 2.4) + masse("350,346 312,330 326,400 298,560! 384,560! 394,460", "#3E86B8", aplat("330,340 326,400 298,560 330,560 356,440", bleu), 2.4) +
          galon("168,358 134,466 148,560", elite ? 7 : 3.4) + galon("350,348 392,458 380,560", elite ? 7 : 3.4) + [[176, 470], [180, 514], [348, 470], [342, 514]].map(([x, y]) => rond(x, y, 8, OR, 2) + rond(x - 2, y - 2, 2.4, OR_CLAIR)).join("") + broche(262, 372, elite ? 24 : 17, "#5FAEEA"),
      )),
    },
    {
      id: "tenue",
      svg: contour(M(g([[0, 0, -150, 1], [22, 26, -168, 0], [-24, 24, -138, 0]].map(([x, y, h, k]) => `<rect x="${x - 15}" y="${h}" width="30" height="280" fill="${k ? "#FFF6E3" : "#D9ECF7"}" stroke="${ENCRE}" stroke-width="2.4"/><rect x="${x + 3}" y="${h}" width="11" height="280" fill="${k ? "#E7D3BF" : "#A9CDE6"}"/>` + ellipse2(x, h)).join("") + `<rect x="-46" y="-56" width="92" height="13" rx="4" fill="${CORAIL}" stroke="${ENCRE}" stroke-width="2.2"/>`, 408, 498, 20))),
    },
    {
      id: "tete",
      svg: contour(M(tete(
        coiffe([["44,-70 88,-56 98,-14 86,22 96,40", 36], ["30,-84 86,-80 108,-46 116,-22 130,-22", 36]]) + v.oreilles + v.peau + barbe(v, BRUN.c, BRUN.o, { l: 5 }) + v.traits +
          coiffe([["64,-56 82,-34 80,-6 72,10", 22, { n: 1 }], ["-54,-50 -48,-88 10,-104 66,-98 96,-74 112,-76", 46, { n: 3 }], ["-50,-54 -64,-90 -26,-124 40,-128 82,-112 106,-114", 46, { n: 3 }], ["-40,-84 -62,-70 -66,-46 -58,-34 -66,-26", 17, { n: 1 }]]) +
          g(lunettes({ k: 0.8, verre: "#9BE3DE" }), 4, -78, 5, 0.98) + (wounded ? bandage("-62,-34 -20,-50 34,-48 78,-26", 16) + pansement(34, 40) : ""),
      ))),
    },
    {
      id: "accessoire",
      // Le compas de laiton, tenu devant la poitrine.
      svg: contour(M(
        masse("80,570! 104,520 140,500 180,512 190,570!", bleu, aplat("150,500 200,510 200,570 160,570", bleuo), 2.4) + masse("104,520 118,492 160,492 184,508 180,524 140,512", "#FFFFFF", "", 2.2) +
          g(masse("-8,0! -66,168! -72,184! -56,170! 6,8!", OR, "", 2.2) + masse("8,0! 34,176! 30,192! 20,178! -6,8!", OR, aplat("14,-10 50,190 30,190 6,20", OR_SOMBRE), 2.2) + trait("-46,112 -10,98 24,106", 6, OR_SOMBRE, "plein") + trait("-46,112 -10,98 24,106", 2.6, OR_CLAIR, "plein") + rouage(0, -4, 22, { dents: 10 }) + `<rect x="-6" y="-48" width="12" height="24" rx="4" fill="${OR}" stroke="${ENCRE}" stroke-width="2"/>`, 118, 330, 6) +
          g(poing(v.T, { e: 0.86 }), 138, 462, 14),
      )),
    },
  ];
}
const ellipse2 = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="6" fill="#FFFDF6" stroke="${ENCRE}" stroke-width="2.2"/><ellipse cx="${x}" cy="${y}" rx="7" ry="2.6" fill="#C9A98A" stroke="${ENCRE}" stroke-width="1.4"/>`;

const SKINS = { base, marteau, tempete, batisseur };
export const pierre = portrait((opts) => (SKINS[opts.skin] ?? base)(opts), [[96, 150, 15], [420, 116, 12], [404, 330, 10]]);
