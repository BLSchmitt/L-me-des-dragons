// Faustine, apprentie sans maître : chignon qui fume, sourcils roussis, grosses lunettes, tablier troué par les braises, et une excuse toute prête.
import {
  P, bandage, bourrelet, brasLeve, calques, clair, cou, couture, dechirure, disque, eclat, fanee, feuille, fil, fuseau, galon, gloire, lame, meches, montre, piece, plaque, poser, rivet, rouage, ruban, sombre, theatre, tissu, visage, volume, volute,
} from "./style.mjs";

const CHATAIN = "#a9693f";
const ROSE = "#ef8fcb";
const CUIR = "#8d5a45";

/** Un rond de brûlure, au bord de braise. */
const brulure = (x, y, r) => feuille(disque(x, y, r, r * 0.8), "#4a2c3c", 0) + feuille(disque(x, y, r, r * 0.8) + disque(x + 1, y - 1, r * 0.72, r * 0.55), "#ff9b52", 0);

export function apprentie({ wounded = false, elite = false } = {}) {
  const teint = "#fcd7bd";
  const v = visage({
    forme: "ronde", tour: 0.34, teint, joues: 0.9, taches: true, nez: "retrousse",
    yeux: { iris: "#5aa3a0", h: 14.5, l: 18, cils: 0.5, ouvert: wounded ? [0.32, 0.9] : [1, 1], regard: [-4.5, -1.5] },
    sourcils: { couleur: "#b9602c", e: 10, l: 33, incline: wounded ? [-6, -6] : [-6, -3], arc: 5, y: wounded ? -26 : -31 },
    bouche: { type: wounded ? "sourire" : "franc", l: 20, levre: "#e07f86", trait: "#7a2c48" },
  });
  const pose = wounded ? [248, 236, 8, 1.06] : elite ? [248, 222, -2, 1.06] : [248, 229, 6, 1.06];
  const suie = `<path opacity=".34" fill="#5d4760" d="${disque(45, 30, 9, 6)}${disque(54, 24, 6, 5)}${disque(37, 37, 5, 3.6)}${disque(49, 39, 3, 2.4)}M-46 40L-34 34L-32 37L-44 44ZM-40 46L-30 41L-28 43L-38 49Z"/>`;
  const roussi = feuille([[v.axe.yeux[0][0] + 6, -40], [v.axe.yeux[0][0] - 5, -41], [v.axe.yeux[1][0] + 2, -40]].map(([x, y]) => lame(x, y, x + 3, y - 9, 5, 1)).join(""), "#5a3a44", 0);

  // le chignon, tout de travers, planté d'un tournevis et d'un crayon
  const outils = poser(volume(plaque(-4, -58, 8, 76, 2), "#f0bd58", { h: 1, dx: -2, dy: 0 }) + feuille("M-4 -58L0 -70L4 -58Z", CUIR, 0), -32, -130, -58) + poser(volume(plaque(-3, -30, 6, 50, 2), "#c8d1e4", { h: 1, dx: -1, dy: 0 }) + volume(plaque(-8, -66, 16, 38, 6), "#5fb0a6", { h: 1, dx: -3, dy: -1 }), 22, -128, 48);
  const nuque =
    outils + volume(disque(-10, -124, 43, 36), CHATAIN, { h: 2, dx: -5, dy: -5 }) + feuille(fuseau(-46, -136, 24, -104, 12, 15) + fuseau(-34, -152, 30, -130, 9, 8), clair(CHATAIN, 0.25), 0) + meches([[-32, -146, -58, -164, 13, -4], [12, -152, 28, -174, 12, 3], [26, -138, 52, -148, 11, 3]], CHATAIN, 1) +
    feuille(disque(-2, -34, 71, 70), sombre(CHATAIN, 0.3), 2) + feuille(lame(-58, 6, -84, 54, 12, -8) + lame(58, 0, 80, 34, 10, 6), CHATAIN, 1);
  const dessus =
    meches([[-56, -48, -62, 38, 24, 7], [56, -52, 58, 22, 18, -5], [-60, -44, -94, -52, 13, 5], [-56, -62, -88, -84, 12, 4]], CHATAIN, 2, ["M61 -30C74 -84 40 -118 -8 -115C-56 -112 -82 -78 -77 -28C-76 -12 -72 2 -66 8C-63 -6 -62 -18 -57 -32C-48 -54 -26 -60 -6 -70C16 -60 46 -54 61 -30Z"]) +
    feuille(fuseau(58, -44, -6, -116, 26, 12) + fuseau(-60, -36, -14, -114, 24, -12), clair(CHATAIN, 0.16), 1);
  const lunettes =
    feuille(ruban([[-80, -40], [-46, -66], [0, -76], [44, -70], [68, -50]], 15), P.cuirSombre, 1) +
    [[-29, -74, -12], [30, -80, 5]].map(([x, y, a], i) => poser(volume(disque(0, 0, 32, 29), P.laiton, { h: 2, dx: -3, dy: -4 }) + feuille(disque(0, 0, 22.5, 20), "#7fd0d8", 0) + feuille(lame(-13, 9, 5, -15, 11, -4), "#eafcff", 0) + (i && wounded ? feuille("M-14 -12L-2 -2L-8 6L6 2L14 14L4 6L-4 12L0 2L-16 -4Z", "#4a5f7a", 0) : "") + [0, 90, 180, 270].map((r) => rivet(Math.round(Math.cos((r + 45) * 0.01745) * 27), Math.round(Math.sin((r + 45) * 0.01745) * 24.5), 2.6)).join(""), x, y, a)).join("") + feuille(plaque(-6, -82, 13, 9, 4), P.laiton, 1);
  // la fumée du chignon
  const fumee = bourrelet([[262, 66], [286, 48], [312, 56], [306, 34], [336, 40], [346, 58]], [15, 23], "#d9c6dd", { h: 2, graine: 6 }) + bourrelet([[266, 60], [296, 42], [328, 42]], [9, 14], "#fff1f4", { h: 0, graine: 3 }) + volute(186, 52, 20, { sens: 1, depart: 80, e: 10, couleur: "#efe2ee", suite: [[204, 76], [222, 92]] });

  const corps = volume("M78 530C78 456 98 394 146 368C184 350 222 342 256 342C292 342 330 350 366 368C414 394 434 456 434 530Z", ROSE, { h: 3, t: 0.2 }) + cou(teint, -5);
  const tablier =
    tissu("M182 424Q256 444 330 424L352 530H160Z", CUIR, [[236, 444, 228, 526, 12, 3]], { h: 2 }) + feuille(ruban([[178, 360], [190, 400], [198, 436]], 17) + ruban([[334, 360], [322, 400], [314, 436]], 17), CUIR, 1) + couture("M190 438Q256 456 322 438", clair(CUIR, 0.45)) + rivet(198, 434, 6) + rivet(314, 434, 6) +
    brulure(214, 470, 11) + brulure(300, 486, 15) + brulure(278, 456, 6) + feuille("M172 470L184 474L176 486L188 494L172 506L164 512Z", "#4a2c3c", 0);
  const colB = tissu("M206 338C188 350 180 362 184 376L240 398L256 372L272 398L328 376C332 362 324 350 306 338C300 358 280 368 256 368C232 368 212 358 206 338Z", "#fff0e6", [], { h: 2 }) + rouage(256, 392, 15, { dents: 9, h: 1 }) + (elite ? galon([[186, 378], [240, 400], [256, 378], [272, 400], [326, 378]], 6) : "");

  // le bâton de noisetier : tordu, une fourche, des étincelles
  const baton =
    volume("M-9 120L-7 -60C-10 -120 6 -160 -6 -206C-12 -230 -30 -240 -44 -262L-34 -268C-18 -252 -4 -246 6 -230C12 -250 26 -262 42 -270L48 -260C32 -248 22 -234 18 -208C22 -160 8 -120 10 -60L9 120Z", "#b98253", { h: 2, dx: -4, dy: 0, t: 0.3 }) + feuille([[-1, -110], [4, -170], [1, -40]].map(([x, y]) => disque(x, y, 4, 7)).join(""), sombre("#b98253", 0.35), 0) + feuille(plaque(-12, -92, 24, 8, 3) + plaque(-12, -78, 24, 5, 2), P.cuivre, 1) + feuille(lame(8, -140, 40, -156, 14, -4), P.feuille, 1);
  const gerbe =
    eclat(2, -294, 38, "#fff6c9") + eclat(2, -294, 20, "#ff9bd2", 1) + [[-52, -300, 13, "#ffd35c"], [50, -312, 15, "#ff7fc4"], [-30, -340, 11, "#fff6c9"], [34, -352, 10, "#ffd35c"], [-66, -256, 9, "#ff7fc4"], [72, -268, 10, "#fff6c9"]].map(([x, y, r, c]) => eclat(x, y, r, c)).join("");

  return calques([
    ["fond", theatre({ couleurs: ["#fffbe9", "#ffeedd", "#ffd6de", "#fbb5d3", "#ea8fc0", "#c76aa6"], motif: "eclats", graine: 31 }) + fil(120, -10, 96) + montre(120, 122, 16, { h: 1, heure: [150, 20] })],
    ["aura", elite && gloire({ cx: 250, cy: 208, r: 158 })],
    ["cape", fumee],
    ["corps", corps],
    ["tenue", tablier + colB + (wounded ? dechirure(128, 446, 1.45, 22, sombre(ROSE, 0.55)) + piece(300, 512, 0.9, -8, "#d9a27c") : "")],
    ["tete", poser(nuque + v.oreille + v.peau + suie + v.traits + roussi, ...pose)],
    ["cheveux", poser(dessus + lunettes, ...pose)],
    ["arme", poser(baton + gerbe, 390, 420, 8, 0.98) + brasLeve(388, 440, { angle: 8, manche: ROSE, bracelet: CUIR, main: teint })],
    ["blessure", wounded && poser(bandage({ large: 60, y: -44, pente: -6, joue: [-30, 34] }) + feuille(lame(-52, -50, -78, 20, 22, 6), fanee(CHATAIN), 1), ...pose)],
    ["eclat", elite && eclat(96, 214, 14) + eclat(150, 82, 11) + eclat(330, 118, 9)],
  ], { wounded });
}
