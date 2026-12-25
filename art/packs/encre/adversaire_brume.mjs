// La piste perdue : une brume qui efface les traces derrière la caravane, un doigt sur les lèvres.
import * as S from "./style.mjs";
import { calque, membre } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, aplat, place, ellipse, cercle, radial } = S;

const BRUME = { base: "#dfe9fb", ombre: "#9aa9e2", clair: "#ffffff" };
const LOIN = { base: "#aebcec", ombre: "#7584cc", clair: "#d2ddfb" };
const TERRE = "#6d4a5e";
const o = (m, decal = 22) => ({ w: 7, ombre: m.ombre, decal, lumiere: m.clair, lisere: 7 });
/** Volute : un ruban qui s'enroule sur lui-même. */
const volute = (l, w, m, x = {}) => forme(S.ruban(l, w, 14), m.base, { w: 6, ombre: m.ombre, decal: 10, lumiere: m.clair, lisere: 4, ...x });
const boucle = (...l) => l.map((d) => trait(d, [1, 6, 7, 5, 0.6], "#7f90d8")).join("");

export function brume() {
  S.dessin();
  const h = radial(322, 326, 316, [[0, "#f4fbff", 0.9], [0.55, "#c9dcff", 0.4], [1, "#c9dcff", 0]]);
  const aura = `<defs>${h.def}</defs><circle cx="322" cy="326" r="316" fill="${h.url}"/>`;

  // Poteau indicateur, à moitié avalé : ses flèches se contredisent.
  const planche = (d) => forme(d, M.bois.base, { w: 5.5, ombre: M.bois.ombre, decal: 7, lumiere: M.bois.clair, lisere: 4 });
  let fond = place(forme("-9,-190! 9,-190! 11,190! -11,190!", M.bois.base, { w: 6, ombre: M.bois.ombre, decal: 7 }) + planche("-12,-172! 66,-178! 88,-158! 66,-138! -12,-142!") + planche("14,-124! -62,-130! -84,-112! -62,-92! 14,-96!") + traits(4, "2,-160 30,-162 56,-160", "-52,-112 -30,-113 -4,-111"), { x: 524, y: 410, r: 6 });
  fond += volute("584,580 606,520 570,470 536,500 560,524", [4, 40, 44, 32, 4], LOIN);

  // Le corps : une robe de brume, en volutes, qui se défait au ras du sol.
  let corps = volute("250,544 160,572 96,546 110,502 150,510", [70, 48, 36, 24, 4], LOIN) + volute("470,530 556,574 600,542 582,506 556,520", [70, 50, 36, 24, 4], LOIN);
  corps += forme("236,300 226,380 236,450 214,520 170,560 130,574! 180,602! 540,602! 590,570! 556,560 528,510 520,430 500,350 470,300", BRUME.base, { ...o(BRUME, 30), w: 7.5, dedans: aplat("210,560 270,540 340,570 420,540 500,566 580,560 580,620 170,620", LOIN.base, 'opacity=".7"') + boucle("300,520 360,560 430,540 420,500 384,506", "462,370 490,420 474,466 440,458 448,432", "262,470 256,510 230,540") });
  corps += forme("196,602! 214,570 250,560 270,580! 300,556 340,566 352,586! 386,562 424,574 440,590! 476,574 506,588 520,602!", "#fff", { w: 6, ombre: BRUME.base, decal: 10 });
  // Au creux, une petite boussole affolée.
  corps += aplat(S.ovale(372, 446, 58, 60), "#ffffff", 'opacity=".55"') + place(S.montre(0, 0, 38, { heure: [0, 0], email: "#fff8e2" }) + cercle(0, 0, 22, "#fff8e2") + forme("0,-24! 7,0! 0,24! -7,0!", "#e2574c", { w: 3 }) + forme("-24,0! 0,-7! 24,0! 0,7!", "#8fa0d8", { w: 3 }) + cercle(0, 0, 4, ENCRE) + S.traitsC("#5b6cc0", 4, "-60,-16 -56,-34 -44,-46", "60,16 56,34 44,46"), { x: 372, y: 452, r: 18 });

  // Tête : un capuchon de brume, de grands yeux creux, un sourire en coin.
  let tete = forme("470,300 480,220 450,140 420,96 440,44 500,26 530,60 510,84! 512,56 484,56 474,86 500,150 512,230 500,320!", BRUME.base, { ...o(BRUME, 14), w: 7 });
  // Capuchon effiloché : des mèches de brume partent vers l'arrière.
  tete += forme("470,190! 520,176 566,196 590,170! 592,216 556,240 508,238!", LOIN.base, { ...o(LOIN, 9), w: 6 }) + forme("480,260! 522,262 552,286 580,272! 572,308 530,322 474,306!", LOIN.base, { ...o(LOIN, 9), w: 6 });
  tete += forme("300,86 226,110 178,170 160,244 176,300! 150,318 130,310! 146,350 190,356! 236,372 300,376 390,366 440,340! 470,356 500,346! 482,316 496,256 480,170 424,106 362,82", BRUME.base, { ...o(BRUME, 28), w: 8, dedans: aplat("180,170 226,150 300,140 380,150 440,196 452,260 430,330 380,372 250,372 190,340 176,250", "#f1f6ff") + boucle("452,280 470,236 452,196 420,206 430,234", "250,104 214,134 196,172") });
  const creux = (x, y, rx, ry, r) => aplat(S.ovale(x, y, rx, ry, r), "#3b2f78", `stroke="${ENCRE}" stroke-width="50" paint-order="stroke"`) + aplat(S.ovale(x + 3, y + ry * 0.3, rx * 0.8, ry * 0.62, r), "#6a5cc0") + ellipse(x - rx * 0.32, y - ry * 0.04, rx * 0.34, ry * 0.34, "#fff") + ellipse(x + rx * 0.22, y + ry * 0.42, rx * 0.14, ry * 0.14, "#fff");
  tete += creux(236, 212, 25, 34, -6) + creux(336, 208, 33, 42, 6) + trait("198,158 230,152 262,172", [2, 11, 3]) + trait("300,168 336,142 380,146", [3, 12, 2]);
  tete += S.boucheOuverte("214,288! 250,300 310,298 372,266! 352,304 306,324 252,320!", { fond: "#3b2f78", langue: "250,318 290,300 340,304 320,330 270,332" }) + trait("362,258 378,264 384,276", [1, 6, 1]) + ellipse(196, 262, 13, 7, "#c7b0f0") + ellipse(396, 246, 15, 8, "#c7b0f0");

  // Bras droit de l'image : un doigt sur les lèvres.
  let bras = membre("486,408 566,418 560,344 470,336 396,352", [92, 80, 60, 46, 40], BRUME, { w: 7, decal: 16, lisere: 5 });
  bras += forme("414,322 372,320 338,330 330,352 342,376 378,386 416,378", BRUME.base, { ...o(BRUME, 10), w: 6, dedans: S.traitsC("#5b6cc0", 4.4, "338,350 358,346 372,350", "344,366 362,362 376,366") }) + forme("352,336 330,300 308,262 296,258 290,270 306,308 326,346", BRUME.base, { ...o(BRUME, 7), w: 6 });

  // Bras gauche : il balaie les empreintes.
  let geste = forme("24,604! 60,578 140,568 230,578 300,604!", "#c99a6c", { w: 6, ombre: "#8f5f55", decal: 7, lumiere: "#efcb94", lisere: 5 });
  const pas = (x, y, e, op) => `<g opacity="${op}">${place(aplat("-13,-6 0,-9 14,-6 16,2 2,5 -12,3", TERRE) + aplat("20,-7 28,-5 28,1 20,2", TERRE), { x, y, e })}</g>`;
  geste += pas(62, 590, 0.95, 1) + pas(104, 582, 0.9, 1) + pas(268, 588, 0.8, 0.28);
  geste += membre("282,424 190,410 126,462 136,520 172,548", [92, 80, 58, 46, 46], BRUME, { w: 7, decal: 16, lisere: 5 });
  geste += forme("150,520 188,520 214,546 246,560 236,574 212,572 216,588 196,588 178,576 170,590 152,584 146,566 128,572 122,556 134,536", BRUME.base, { ...o(BRUME, 9), w: 6, dedans: S.traitsC("#5b6cc0", 4, "182,574 184,562 180,552", "210,570 206,558 198,550") });
  geste += trait("250,590 284,574 316,580 338,566", [1, 7, 5, 0.5], "#fff") + trait("236,602 262,596 290,600", [1, 5, 0.5], "#fff") + [[262, 560, 5], [288, 552, 4], [304, 564, 3]].map(([x, y, r]) => cercle(x, y, r, "#fff", `stroke="${ENCRE}" stroke-width="3"`)).join("");
  const cadre = (svg) => place(svg, { e: 0.95, cx: 300, cy: 602, x: 4, y: -2 });
  return [calque("aura", aura), calque("cape", cadre(fond)), calque("corps", cadre(corps)), calque("tete", cadre(tete)), calque("tenue", cadre(geste)), calque("accessoire", cadre(bras))];
}
