// Le temple de la nuit : une nef indigo, démesurée. Au bout, la rose de lune est une horloge ; tout l'or vient d'elle.
import * as S from "./style.mjs";
import { ciel, etoiles, halo, rai } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { ENCRE, forme, trait, traitsC, aplat, place, cercle } = S;

const MARBRE = { base: "#7f86d8", ombre: "#3f3f98", clair: "#cfe0ff", vif: "#fff" };
const LOIN = { base: "#7a86dc", ombre: "#5a5cbc", clair: "#b4c8ff", vif: "#fff" };
const PALE = { base: "#a2aaf0", ombre: "#5e60b8", clair: "#dfe6ff" };
const OR = { base: "#ffcc52", ombre: "#c4702c", clair: "#fff4b0", vif: "#fff" };
const [VX, VY] = [480, 214]; // point de fuite : la rose

/** Déesse voilée, une lumière entre les mains. (0;0) = pied, 260 de haut. Le voile tombe des épaules en pointe. */
function statue() {
  const o = { w: 5, ombre: PALE.ombre, decal: 12, lumiere: PALE.clair, lisere: 5 };
  const pli = (...l) => l.map((d) => trait(d, [1, 6, 1], PALE.ombre)).join("");
  let s = forme("-54,0! 54,0! 50,-26! -50,-26!", MARBRE.base, { w: 5, ombre: MARBRE.ombre, decal: 8, lumiere: MARBRE.clair, lisere: 4 }) + forme("-60,-24! 60,-24! 60,-36! -60,-36!", MARBRE.base, { w: 5, ombre: MARBRE.ombre, decal: 5, lumiere: MARBRE.clair, lisere: 3 });
  s += forme("0,-190 -34,-184 -46,-150 -40,-110 -50,-34! 50,-34! 40,-110 46,-150 34,-184", PALE.base, { ...o, dedans: pli("-24,-100 -30,-66 -32,-36", "-8,-92 -10,-60 -8,-36", "10,-92 12,-60 12,-36", "26,-100 32,-66 34,-36") });
  s += forme("0,-262 -22,-250 -30,-222 -28,-200 -58,-176 -72,-130 -80,-84! -62,-92 -52,-76! -44,-120 -30,-160 0,-176 30,-160 44,-120 52,-76! 62,-92 80,-84! 72,-130 58,-176 28,-200 30,-222 22,-250", PALE.base, { ...o, w: 5.5, dedans: pli("-40,-180 -58,-140 -66,-96", "40,-180 58,-140 66,-96") });
  s += forme("0,-246 -15,-238 -18,-216 -11,-196 0,-188 11,-196 18,-216 15,-238", "#7f86d8", { w: 4, ombre: PALE.ombre, decal: 6 }) + trait("-12,-214 -7,-211 -2,-213", [1, 3.6, 1], "#33308c") + trait("2,-213 7,-211 12,-214", [1, 3.6, 1], "#33308c") + trait("-4,-200 0,-198 4,-200", [1, 3, 1], "#33308c");
  s += halo(0, -132, 66, [[0, "#fffbe0"], [0.3, "#ffe07a", 0.85], [1, "#ffc04a", 0]]) + cercle(0, -142, 13, OR.clair, `stroke="${ENCRE}" stroke-width="4"`);
  s += forme("-44,-136 -30,-124 -12,-124 -2,-116! -14,-108 -34,-106 -50,-116", PALE.base, { ...o, w: 4.5, decal: 5, lisere: 3 }) + forme("44,-136 30,-124 12,-124 2,-116! 14,-108 34,-106 50,-116", PALE.base, { ...o, w: 4.5, decal: 5, lisere: 3 });
  return s + forme("-20,-284! -20,-262 0,-250 20,-262 20,-284! 12,-268 0,-262 -12,-268", OR.base, { w: 4, ombre: OR.ombre, decal: 4 });
}

export function temple_nuit() {
  S.dessin();
  let fond = ciel([[0, "#2f2a8c"], [0.5, "#4a4cb8"], [1, "#7a7ce0"]], 420) + etoiles([200, 0, 760, 150], 40, 6, "#e6ecff");
  // Mur du fond : grande baie, rose de lune.
  fond += forme("300,410! 300,150 330,80 400,22 480,2 560,22 630,80 660,150 660,410!", "#5f62cc", { w: 3, encre: "#33308c", ombre: "#4a48b0", decal: 14 }) + halo(VX, VY, 260, [[0, "#fffbe0"], [0.3, "#ffe89a", 0.85], [0.6, "#ffc86a", 0.35], [1, "#ffb84a", 0]]);
  fond += S.montre(VX, 186, 92, { heure: [12, 0], email: "#fff8d8", anneau: false, m: OR, w: 5 });
  // Pétales de la rose : douze croisées d'indigo, un croissant au centre.
  fond += Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return cercle(VX + Math.cos(a) * 60, 186 + Math.sin(a) * 60, 12, i % 2 ? "#8fb4ff" : "#c4a0f4", `stroke="#5a3f8c" stroke-width="3"`); }).join("") + cercle(VX, 186, 38, "#3f43b0", `stroke="#5a3f8c" stroke-width="4"`) + aplat(`${VX + 8},156 ${VX - 20},168 ${VX - 26},192 ${VX - 10},212 ${VX + 16},214! ${VX - 2},200 ${VX - 6},182 ${VX + 2},166`, OR.clair) + S.etincelle(VX + 14, 184, 11, OR.clair, { mince: 0.3 });
  // Autel, marches, deux lampes au loin.
  fond += [[410, 550, 384], [396, 564, 396], [380, 580, 408]].map(([a, b, y]) => forme([[a, y - 12, 1], [b, y - 12, 1], [b + 4, y + 2, 1], [a - 4, y + 2, 1]], LOIN.base, { w: 2.8, encre: "#33308c", ombre: LOIN.ombre, decal: 5, lumiere: "#ffe9b0", lisere: 3 })).join("") + forme("446,372! 450,338! 510,338! 514,372!", LOIN.base, { w: 2.8, encre: "#33308c", ombre: LOIN.ombre, decal: 7, lumiere: "#ffe9b0", lisere: 3 }) + S.etincelle(480, 326, 13, "#fffbe0", { mince: 0.3 });

  // Colonnade en perspective, du fond vers nous.
  const paire = (dx, h, l, y, m, w, encre) => S.colonne(VX - dx, y, h, l, { m, w, encre }) + S.colonne(VX + dx, y, h, l, { m, w, encre });
  const nervure = (l, w) => forme(S.ruban(l, w, 14), LOIN.base, { w: 2.8, encre: "#33308c", ombre: LOIN.ombre, decal: 4, lumiere: "#b4c8ff", lisere: 2 });
  let nef = paire(164, 236, 26, 412, LOIN, 2.8, "#33308c") + paire(212, 286, 34, 418, teintee(0.4), 3.6, "#2a2678");
  nef = nervure("316,184 326,110 380,50 480,14", [10, 9, 8, 6]) + nervure("644,184 634,110 580,50 480,14", [10, 9, 8, 6]) + nervure("268,140 280,60 350,-10 480,-50", [14, 13, 12, 9]) + nervure("692,140 680,60 610,-10 480,-50", [14, 13, 12, 9]) + nef;
  // Lustre-astrolabe, suspendu dans le vide.
  nef += trait("480,-10 480,52", [2.6, 2.6], "#33308c") + S.rouage(480, 60, 15, { dents: 9, w: 3, m: OR });

  // Premier plan : deux statues, deux colonnes coupées par le bord.
  const niche = (x, s) => place(statue(), { x, y: 436, ex: s, ey: Math.abs(s) });
  let gauche = S.colonne(52, 446, 470, 92, { m: MARBRE, w: 6 }) + niche(186, 1.1);
  let droite = S.colonne(908, 446, 470, 92, { m: MARBRE, w: 6 }) + niche(774, -1.1);
  // Tentures bleu nuit semées d'étoiles, cordon d'or.
  const tenture = (s) => place(forme("-30,-30! 250,-30! 214,40 150,74 96,60 60,110 -30,150!", "#3f49b8", { w: 6, ombre: "#262a78", decal: 18, lumiere: "#8fa4ff", lisere: 6, dedans: [[24, 24, 11], [200, 26, 9], [20, 92, 9], [60, 74, 7], [222, -6, 7]].map(([x, y, r]) => S.etincelle(x, y, r, OR.clair, { mince: 0.26 })).join("") }) + S.corde("250,-28 214,42 150,76 96,62 60,112 -30,152", 6, OR), s);
  gauche += tenture({ x: 0, y: 0 });
  droite += tenture({ x: 960, y: 0, ex: -1, ey: 1 });
  // Un dragon d'or brodé sur la tenture : on le cherche.
  gauche += place(S.dragonLointain({ c: { base: "#ffc94d", ombre: "#d9862e", clair: "#fff0a0" } }), { x: 122, y: 44, r: -10, e: 0.36 });

  // Le dallage : damier très doux, un chemin d'or au milieu, calme en bas.
  let sol = forme("-20,430! 300,412! 660,412! 980,430! 980,560! -20,560!", "#6a6cd4", { w: 5, lumiere: "#c4ccff", lisere: 6, dedans: aplat("390,410! 570,410! 700,560! 260,560!", "#ffd98a", 'opacity=".55"') + aplat("440,410! 520,410! 570,560! 390,560!", "#fff3c0", 'opacity=".5"') + traitsC("#4a48b0", [3, 4], "390,412 260,560", "570,412 700,560", "310,412 70,560", "650,412 890,560", "480,412 480,560", "230,416 -120,560", "730,416 1080,560") + traitsC("#4a48b0", [3, 3], "-20,438 480,430 980,438", "-20,462 480,454 980,462", "-20,500 480,492 980,500") + aplat("-20,500 240,490 480,500 720,490 980,500 980,560 -20,560", "#3f3f9c", 'opacity=".7"') });
  sol += `<g opacity=".35">${S.trameDegradee([0, 484, 960, 540], "#231f6c", (x, y) => (y - 484) / 72, { pas: 16, max: 6 })}</g>`;
  const cierge = (h) => halo(0, -h - 14, 34, [[0, "#fff6c0", 0.95], [0.4, "#ffd76a", 0.45], [1, "#ffd76a", 0]]) + forme([[-8, 0, 1], [-7, -h, 1], [8, -h + 2, 1], [9, 0, 1]], "#fff6e0", { w: 4, ombre: "#c4a0d4", decal: 5 }) + aplat([[0, -h - 26, 1], [-6, -h - 10], [0, -h - 3], [6, -h - 10]], "#ffb43a") + aplat([[0, -h - 19, 1], [-3, -h - 9], [0, -h - 4], [3, -h - 9]], "#fffbe0");
  sol += [[262, 446, 34], [284, 452, 22], [242, 454, 18], [698, 446, 30], [720, 452, 40], [676, 454, 16]].map(([x, y, h]) => place(cierge(h), { x, y })).join("");
  const lumiere = rai(480, 186, 60, 480, 412, 220, "#fff3b0", 0.16) + [[360, 250, 2.4], [420, 300, 3], [540, 280, 2.6], [600, 220, 2.4], [510, 340, 2.2], [450, 120, 2.2], [330, 330, 2.6], [640, 310, 2.8]].map(([x, y, r]) => cercle(x, y, r, "#fff3b0")).join("");
  return [calque("ciel", fond), calque("lointain", nef), calque("gauche", gauche), calque("droite", droite), calque("sol", sol), calque("eclat", lumiere)];
}
const teintee = (t) => S.teinter(MARBRE, "#7a86dc", t);
