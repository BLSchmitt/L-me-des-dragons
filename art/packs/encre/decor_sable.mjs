// Les sables : midi, un azur sans un pli, et les côtes d'un dragon que les dunes n'ont pas fini d'avaler.
import * as S from "./style.mjs";
import { ciel, halo, palmier, poses } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { M, forme, trait, traitsC, aplat, place, cercle } = S;

const OR = { base: "#ffd57a", ombre: "#e79a5a", clair: "#fff2b8" };
const PIERRE = { base: "#f6dfb8", ombre: "#b0859a", clair: "#fff8e2", vif: "#fff" };
const OS = { base: "#fff6e2", ombre: "#c9a9bc", clair: "#ffffff" };
const VIOLET = "#b06a86";
const dune = (d, creux, c, x = {}) => forme(d, c.base, { w: 4, encre: "#9a5a72", lumiere: c.clair, lisere: 7, dedans: aplat(creux, c.ombre), ...x });

export function sable() {
  S.dessin();
  let fond = ciel([[0, "#0f7fd8"], [0.45, "#36b4ee"], [0.8, "#9ee8f2"], [1, "#fdf6d2"]], 340) + S.lignesDeForce(560, 60, { n: 36, r0: 100, r1: 900, large: 0.03, graine: 5, opacite: 0.24 }) + halo(560, 60, 250, [[0, "#ffffff"], [0.2, "#fffbe0", 0.95], [0.26, "#fff6c4", 0.5], [1, "#fff6c4", 0]]);
  fond += `<g opacity=".35">${S.trameDegradee([660, 0, 960, 150], "#0a5cb0", (x, y) => (x - 640) / 330 - y / 170, { pas: 16, max: 6 })}</g>`;
  fond += traitsC("#ffffff", [1, 9, 6, 1], "120,96 190,90 260,98", "170,112 230,108 290,114", "700,150 770,144 850,152", "750,166 810,162 860,168");
  fond += place(S.dragonLointain({ c: { base: "#2a86c8", ombre: "#1f6cb0", clair: "#7fc8ee" } }), { x: 398, y: 120, r: -8, e: 0.3 });

  // Lointain : aiguilles, cité dans l'air qui tremble, caravane sur la crête.
  const f = (d) => forme(d, "#b9d6e6", { w: 2.2, encre: "#6f9cc8", ombre: "#8fb4d8", decal: 9 });
  let loin = f("386,330! 392,276! 400,268! 406,232! 412,268! 422,278! 426,330!") + f("430,330! 432,262! 446,240 460,262! 462,330!") + f("468,330! 470,214! 478,196! 486,214! 488,330!") + f("494,330! 496,270! 516,248 536,270! 538,330!") + f("546,330! 550,288! 558,280! 564,254! 570,280! 580,290! 582,330!") + cercle(478, 226, 4.4, "#fff8e2") + cercle(516, 280, 3.4, "#fff8e2");
  loin += dune("-20,330! 140,300 300,322 420,316 560,326 700,296 860,316 980,300! 980,440! -20,440!", "-20,360 160,330 330,346 470,330 620,350 760,322 980,340 980,440 -20,440", { base: "#ffe3a0", ombre: "#f7c084", clair: "#fff6cc" }, { w: 3 });
  const dromadaire = "-12,0! -11,-10 -8,-14 -3,-20 2,-14 8,-16 12,-24! 18,-25 19,-21! 14,-20 12,-10 9,-8! 9,0! 7,0! 6,-7! -8,-7! -9,0!";
  loin += place(S.repete(aplat(dromadaire, "#a0607c"), { x: -30, y: 0, e: 0.96 }, { x: -60, y: 1 }, { x: -92, y: 1, e: 0.92 }), { x: 560, y: 326 }) + aplat("562,306! 568,298! 576,306!", "#e2574c") + aplat("500,306! 508,296! 516,306!", "#5a6fc0");
  loin += dune("-20,372! 100,346 220,340! 330,362 460,372 600,360 720,340! 860,352 980,372! 980,470! -20,470!", "220,340! 250,366 330,392 460,400 330,410 120,392 160,362! 720,340! 740,366 820,392 980,404 980,470 600,440 640,390 690,358", OR);

  // Droite : les côtes et la patte du dragon.
  const cote = (x, y, h, l) => forme(S.ruban([[x, y], [x - l * 0.2, y - h * 0.5], [x + l * 0.3, y - h * 0.9], [x + l, y - h], [x + l * 1.5, y - h * 0.86]], [30, 28, 22, 14, 2], 12), OS.base, { w: 5.5, ombre: OS.ombre, decal: 8, lumiere: OS.clair, lisere: 4 });
  let droite = cote(690, 420, 150, 70) + cote(752, 420, 212, 90) + cote(822, 420, 250, 96) + cote(896, 420, 262, 96);
  droite += S.mousse("886,166! 906,150! 936,150! 950,164! 930,176! 900,178!", { decal: 6, lisere: 4 }) + S.liane("906,176 900,206 910,232", { taille: 8 });
  droite += S.rouage(662, 408, 52, { dents: 11, w: 5.5, bras: 5, fond: "#7a4032", rot: 12, m: M.cuivre });
  // Gauche : portique et rouage à demi bus par le sable, un palmier.
  let gauche = palmier(296, 410, 214, { vent: 0.14 }) + S.repete(S.colonne(30, 420, 250, 50, { m: PIERRE }), { x: 146, y: 6 }) + forme("-30,120! 214,130! 236,142! 226,154! 244,162! 236,178! -30,172!", PIERRE.base, { w: 5.5, ombre: PIERRE.ombre, decal: 16, lumiere: PIERRE.clair, lisere: 6, dedans: S.fissure("120,126 130,142 118,154 132,172", 5) }) + forme("-30,86! 150,100! 166,112! 158,126! -30,122!", PIERRE.base, { w: 5.5, ombre: PIERRE.ombre, decal: 10, lumiere: PIERRE.clair, lisere: 5 });
  gauche += S.rouage(104, 152, 20, { dents: 9, w: 4 }) + forme("0,176! 60,176! 56,250 50,300! 38,284! 28,304! 16,286! 4,300!", "#3fb0b8", { w: 5, ombre: "#1f6f92", decal: 10, lumiere: "#a5f0e4", lisere: 4, dedans: S.traitsC("#ffd23a", [6, 6], "0,196 60,196") + S.etincelle(29, 236, 17, "#ffd23a", { mince: 0.3 }) });

  // Le sol : une dune lisse, trois rides de vent, une boussole perdue.
  let sol = forme("-20,398! 120,384 300,410 480,424 640,412 800,392 980,404! 980,560! -20,560!", "#ffcf72", { w: 5, encre: "#6a3452", lumiere: "#fff0ae", lisere: 9, dedans: aplat("-20,440 160,430 340,462 560,466 760,446 980,456 980,560 -20,560", "#f7b266") + aplat("-20,500 240,492 500,508 740,492 980,506 980,560 -20,560", "#dd8a66") });
  sol += traitsC("#e39a5e", [0.6, 4, 0.6], "330,436 420,446 520,442", "560,436 640,430 720,420", "80,416 160,418 230,428") + traitsC(VIOLET, [0.6, 4, 0.6], "120,486 240,482 340,490", "600,486 720,478 820,482") + `<g opacity=".22">${S.trameDegradee([0, 480, 960, 540], "#8a3f6a", (x, y) => (y - 480) / 74, { pas: 16, max: 6 })}</g>`;
  sol += place(S.repete(S.herbe(0, 0, 18, "#a8743a"), ...poses([0, 0], [420, -14, 0.8], [560, 6], [-80, 30, 0.8])), { x: 270, y: 440 });
  // Le crâne, posé là depuis mille ans : il regarde passer les caravanes.
  sol += forme("990,372! 960,360 934,372! 916,352! 910,378 884,392 852,398! 838,386! 834,404 826,418! 836,430! 880,434 930,436! 990,444!", OS.base, { w: 5.5, ombre: OS.ombre, decal: 14, lumiere: OS.clair, lisere: 6, dedans: aplat(S.ovale(928, 402, 17, 13, -14), "#5a2f5a") + aplat(S.ovale(848, 408, 6, 4), "#5a2f5a") + trait("838,422 880,418 940,424 990,420", [1, 5, 4, 2], "#8a5a7a") }) + place(S.repete(forme("-6,0! 0,14! 6,0!", OS.clair, { w: 4 }), { x: 20, y: 2 }, { x: 42, y: 3 }, { x: 64, y: 4, e: 0.8 }), { x: 848, y: 430 });
  const vent = traitsC("#fff6cc", [0.6, 5, 0.6], "360,382 420,372 500,380 560,374", "600,398 680,386 740,392", "260,398 300,392 350,400");
  return [calque("ciel", fond), calque("lointain", loin), calque("droite", droite), calque("gauche", gauche), calque("sol", sol), calque("eclat", vent)];
}
