// L'oasis : nuit claire, turquoise. La lune s'est posée au bord de l'eau, les lanternes attendent quelqu'un.
import * as S from "./style.mjs";
import { ciel, etoiles, halo, palmier, poses, voile } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traitsC, aplat, place, cercle, ellipse } = S;

const PALME = { base: "#3fb08a", ombre: "#1d5f7e", clair: "#a8f4b8" };
const ECORCE = { base: "#a87c8a", ombre: "#54407e", clair: "#f0c8a4" };
const SABLE = { base: "#b9a4e8", ombre: "#7a6ac4", clair: "#fff0d8" };
const TOILE = { base: "#e86a8a", ombre: "#8a3480", clair: "#ffb4a4" };
const LUEUR = "#ffd76a";

export function oasis() {
  S.dessin();
  const [lx, ly] = [520, 206];
  let fond = ciel([[0, "#1f3a9c"], [0.35, "#2a78c4"], [0.7, "#4cc4cc"], [1, "#c4f6d8"]], 340) + `<g opacity=".4">${S.trameDegradee([0, 0, 960, 130], "#16267a", (x, y) => 0.9 - y / 120, { pas: 16, max: 6 })}</g>` + etoiles([0, 0, 960, 250], 80, 11);
  // La constellation du dragon, en haut à gauche.
  const constel = [[250, 92], [286, 70], [322, 78], [350, 54], [386, 62], [400, 40], [428, 48], [386, 62], [372, 96], [340, 120]];
  fond += traitsC("#bff6f4", [1.6, 1.6], constel.map((q) => q.join(",")).join(" ").replace(/(\S+)/g, "$1!")) + traitsC("#bff6f4", [1.6, 1.6], "322,78! 300,36! 350,54!") + [...constel, [300, 36]].map(([x, y]) => S.etincelle(x, y, 8, "#ffffff", { mince: 0.26 })).join("");
  // La lune, démesurée, et ses mers en rouages.
  fond += halo(lx, ly, 290, [[0, "#fffde8", 0.9], [0.45, "#e6fff0", 0.5], [1, "#bff6e8", 0]]) + cercle(lx, ly, 118, "#fff7d2", 'stroke="#ffffff" stroke-width="5"') + S.dedans(S.ovale(lx, ly, 118, 118), ellipse(lx - 46, ly + 20, 118, 126, "#f6dfb0") + ellipse(lx + 14, ly - 14, 112, 114, "#fff7d2") + `<g opacity=".5">${S.rouage(lx + 36, ly - 34, 34, { dents: 10, w: 0, m: { base: "#eccf9c", ombre: "#e2c08c", clair: "#f4dcb0", vif: "#f4dcb0" }, fond: "#fff7d2" }).replaceAll(ENCRE, "#e2c08c")}</g>` + ellipse(lx - 40, ly - 40, 18, 13, "#f0d8a8", -20) + ellipse(lx - 10, ly + 48, 26, 15, "#eccf9c", 10) + ellipse(lx + 60, ly + 34, 12, 9, "#f0d8a8") + ellipse(lx - 72, ly + 16, 9, 7, "#eccf9c"));
  fond += place(S.dragonLointain({ c: { base: "#5a9cc4", ombre: "#4a86b4", clair: "#a4dce0" } }), { x: 590, y: 116, r: -10, e: 0.3 });

  // Dunes au loin, bosquet, puis l'eau et son reflet.
  const dune = (d, c, o) => forme(d, c, { w: 2.8, encre: "#5a6ac0", ombre: o, decal: 12, lumiere: "#e8f8e8", lisere: 5 });
  let loin = dune("-20,330! 120,276 230,286 330,314 440,300 560,318 700,280 820,266 980,300! 980,360! -20,360!", "#8fb0e4", "#7088d4") + dune("-20,340! 100,316 240,322 380,336 520,328 680,336 820,312 980,326! 980,450! -20,450!", "#a4a0e4", "#7f7cd0");
  loin += [[420, 330, 40, 0.16], [444, 332, 54, -0.12], [622, 334, 46, 0.14]].map(([x, y, h, v]) => palmier(x, y, h, { vent: v, w: 2, encre: "#2a5a94", m: { base: "#4aa89c", ombre: "#2f7a9c", clair: "#a4ecc4" }, bois: { base: "#7a78b4", ombre: "#5a5aa0", clair: "#a8a8d8" } })).join("");
  const rive = "150,352! 300,336 480,332 660,336 830,350! 860,392 760,430 480,440 200,430 104,392";
  loin += forme(rive, "#3fb4d4", { w: 4, encre: "#2a4a9c", dedans: voile([90, 330, 870, 440], [[0, "#c4fbe4"], [0.4, "#5fd4dc"], [1, "#2a86c8"]]) + ellipse(lx, 352, 104, 17, "#fffbe0") + ellipse(lx, 374, 84, 6.4, "#fff7d2") + ellipse(lx + 8, 390, 62, 5, "#fff7d2") + ellipse(lx - 6, 405, 42, 4, "#fff7d2") + ellipse(lx + 4, 419, 26, 3, "#fff7d2") + traitsC("#dffcf4", [0.6, 4, 0.6], "210,372 260,368 320,372", "690,366 740,362 796,368", "250,402 300,398 350,402", "660,404 720,400 770,404", "330,384 370,381 404,384") });

  // Gauche : palmiers et tente de voyageur.
  let gauche = palmier(116, 430, 330, { vent: 0.22, m: PALME, bois: ECORCE, w: 5.5 }) + palmier(38, 440, 250, { vent: 0.02, m: PALME, bois: ECORCE, w: 5.5 });
  const lanterne = (fil, e = 1) => halo(0, 22, 58, [[0, "#fff3b0", 0.95], [0.4, LUEUR, 0.5], [1, LUEUR, 0]]) + trait([[0, -fil], [0, 6]], [2.4, 3]) + forme("-12,8! 0,-2! 12,8! 14,30! 8,38! -8,38! -14,30!", LUEUR, { w: 4 / e, ombre: "#ff9d4a", decal: 5, dedans: traitsC("#a8522e", [2.6, 2.6], "-5,8 -5,38", "5,8 5,38") }) + forme("-13,8! 0,-4! 13,8!", M.cuivre.base, { w: 4 / e, ombre: M.cuivre.ombre, decal: 3 });
  // Droite : la tente, un palmier penché, la guirlande de lanternes.
  let droite = palmier(886, 440, 340, { vent: -0.2, m: PALME, bois: ECORCE, w: 5.5 });
  droite += forme("742,436! 764,366 792,320 838,276! 894,316 934,360 990,392! 990,440!", TOILE.base, { w: 5.5, ombre: TOILE.ombre, decal: 26, lumiere: TOILE.clair, lisere: 7, dedans: aplat("838,276! 806,340 794,440! 826,440! 830,340!", "#ffd9a0", 'opacity=".9"') + aplat("838,276! 880,340 916,440! 956,440! 912,340!", "#ffd9a0", 'opacity=".9"') }) + forme("826,440! 838,330! 880,440!", LUEUR, { w: 4.5, ombre: "#ff9d4a", decal: 8 }) + forme("838,330! 816,380 800,440! 828,440! 834,390!", TOILE.base, { w: 4.5, ombre: TOILE.ombre, decal: 5 }) + trait("838,278 838,246", [6, 5]) + forme("838,248! 858,250 880,244! 872,256! 880,268! 856,266 838,270!", "#5fd6c8", { w: 4, ombre: "#1f8a92", decal: 5 });
  gauche += place(lanterne(56), { x: 268, y: 178, e: 1.1 }) + place(lanterne(44), { x: 132, y: 196, e: 0.86 });
  droite += place(lanterne(50), { x: 716, y: 176, e: 1.1 }) + place(lanterne(0), { x: 734, y: 404, e: 0.9 });

  // La rive : un sable lilas, calme ; roseaux, nénuphars.
  let sol = forme("-20,428! 110,418 230,436 400,448 560,448 720,440 840,424 980,432! 980,560! -20,560!", SABLE.base, { w: 5, lumiere: SABLE.clair, lisere: 9, dedans: aplat("-20,484 220,476 480,490 740,476 980,486 980,560 -20,560", "#9a86dc") + aplat("-20,520 260,510 520,518 760,508 980,518 980,560 -20,560", SABLE.ombre) + traitsC("#a08ae0", [0.6, 4, 0.6], "330,462 420,468 520,464", "600,466 690,460 760,462") + aplat("400,447! 640,446! 700,480 520,492 340,482!", "#ffe9d0", 'opacity=".35"') });
  sol += `<g opacity=".25">${S.trameDegradee([0, 484, 960, 540], "#3a2f94", (x, y) => (y - 484) / 72, { pas: 16, max: 6 })}</g>`;
  const roseau = [[-22, -62, 4], [-8, -92, 5], [8, -76, 4], [22, -54, 4]].map(([x, y, w]) => trait([[x * 0.3, 0], [x * 0.6, y * 0.5], [x, y]], [w + 2, w, 2], "#1d5f7e")).join("") + forme("-14,-88 -12,-112 -5,-112 -3,-88 -8,-84", ECORCE.base, { w: 4, ombre: ECORCE.ombre, decal: 3 }) + forme("4,-72 5,-94 12,-94 14,-72 9,-68", ECORCE.base, { w: 4, ombre: ECORCE.ombre, decal: 3 });
  sol += place(roseau, { x: 226, y: 446 }) + place(roseau, { x: 706, y: 452, ex: -0.8, ey: 0.8 });
  const nenuphar = forme("-26,0 0,-8 28,-1 20,8 -12,9", PALME.base, { w: 3.6, ombre: PALME.ombre, decal: 4 }) + forme("-10,-3! -12,-16! -3,-10! 2,-22! 7,-10! 16,-15! 12,-2!", "#ffd6ea", { w: 3.4, ombre: "#e88ac4", decal: 4 });
  sol += place(nenuphar, { x: 306, y: 416 }) + place(nenuphar, { x: 640, y: 420, e: 0.86 }) + place(S.repete(S.herbe(0, 0, 18, "#4a3f9c"), ...poses([0, 0], [420, 8, 0.8], [560, -10], [90, 20, 0.8])), { x: 300, y: 474 });
  const lucioles = [[300, 300, 3], [360, 250, 2.6], [660, 270, 3], [430, 310, 2.4], [600, 320, 2.6], [250, 250, 2.6], [700, 330, 2.4]].map(([x, y, r]) => cercle(x, y, r * 2.8, LUEUR, 'opacity=".4"') + cercle(x, y, r, "#fffbe0")).join("");
  return [calque("ciel", fond), calque("lointain", loin), calque("gauche", gauche), calque("droite", droite), calque("sol", sol), calque("eclat", lucioles)];
}
