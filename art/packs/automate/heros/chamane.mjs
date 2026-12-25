// La Chamane : jaune éclair. Elle danse : totem brandi, tresses qui volent, gant de cuivre tendu vers nous.
import { bille, boite, courbe, dessin, foudre, g, halo, piece, rouage, sombre, trait } from "../style.mjs";
import { bandage, ecrin, main, poing, TEINTS } from "../visage.mjs";
import { bras, coque, cou, devant, epaule, moteur } from "../bustes.mjs";
import { calotte, chaineTresse, figure, lames, poseTete } from "../figures.mjs";
import { plume } from "../objets.mjs";

const OR = "#FFDD3C", ROUX = "#e2601f", t = TEINTS.hale;
const totem = () => piece(boite(-7, 30, 14, 330, 5), "#8a5434", 3) + piece("M-38 -30L-31 -54L-14 -40H14L31 -54L38 -30V30Q0 48 -38 30Z", "#2f9c98", 6) + [-16, 16].map((x) => bille(x, -9, 14, "perle") + bille(x, -9, 7.5, "#ffb52e")).join("") + piece("M-7 4L0 18L7 4Z", "laiton", 1.6) + trait("M-19 24Q0 34 19 24", "#ffe9a6", 3.4) + piece(boite(-24, 38, 48, 12, 5), "laiton", 2.4) + g(plume(60, "#ff8a5c"), { x: -22, y: 50, r: 200 }) + g(plume(54, OR), { x: 22, y: 50, r: 160 });
export const chamane = dessin((o) => [
  ecrin("#f7c22c", "soleil", { elite: o.elite, velours: "#8a4a16", clairiere: 0.45 }),
  { id: "arme", svg: g(totem(), { x: 92, y: 96, r: -16, s: 1.12 }) },
  { id: "corps", svg: cou(262, 276, 252, 342, { r: 22, m: "cuivre" }) + coque(t.b, { x: 252, l: 88, b: 76, y: 340, pente: 8 }) },
  { id: "tenue", svg: piece(courbe([[158, 398], [204, 388], [252, 392], [306, 366], [334, 372], [338, 470], [350, 590], [152, 590], [164, 480]], true), "#1f9d98", 8) + piece("M158 372Q246 412 340 344L354 380Q258 446 160 408Z", "#fbf0dc", 5) + ["M172 388Q252 418 344 358", "M168 400Q256 432 348 372"].map((d) => trait(d, "#d8b98e", 2.6, 0.8)).join("") + moteur(248, 456, 54, OR, "eclair", { fort: o.elite ? 1.6 : 1.2, m: "cuivre", forme: "large" }) + epaule(150, 390, 30, "cuivre", { bague: "#1f9d98", elite: o.elite ? "laiton" : null }) + epaule(346, 406, 30, "cuivre", { bague: "#1f9d98", elite: o.elite ? "laiton" : null }) },
  { id: "tete", svg: poseTete(chaineTresse([[70, 10], [100, 18], [126, 6], [148, -16], [166, -42], [182, -64]], 23, ROUX, "cuivre") + bille(194, -80, 10, "#2fc0b4") + calotte("ronde", sombre(ROUX, 0.35), { h: 110 }) +
      figure({ t, forme: "ronde", tour: 0.45, iris: "#a8622a", m: "cuivre", oeil: { haut: 0.2, bas: 0.22, biais: 2, regard: [0.3, 0.1], cils: 3, fard: "#e79a5c", s: 1.05 }, sourcils: { c: "#a8421c", e: 6, a: [-3, -9], y: [-2, -5] }, levres: { type: "rire", w: 21, c: 1, biais: 0.25 }, nez: 0.9, joue: 1, trappe: { x: -58, y: 16, a: 23, b: 30, lueur: "#ffb52e" }, ouies: false, blesse: o.wounded, dessous: trait("M46 30L72 24M48 42L70 38M4 -66V-44", "#fffdf2", 5.5, 0.95) }) +
      lames([[[[60, -72], [88, -46], [88, -4], [72, 26]], [11, 17, 13, 1]], [[[-58, -72], [-86, -46], [-88, -8], [-78, 10]], [11, 17, 13, 1]], [[[0, -108], [40, -100], [74, -72], [84, -34]], [13, 22, 18, 1]], [[[0, -108], [-42, -100], [-74, -72], [-84, -34]], [13, 22, 18, 1]], [[[-2, -110], [-20, -88], [-42, -66], [-66, -48]], [10, 17, 14, 1]], [[[4, -110], [30, -90], [46, -68], [66, -52]], [10, 17, 14, 1]]], ROUX, "cuivre") +
      chaineTresse([[-76, 22], [-90, 48], [-88, 76], [-72, 102], [-50, 122]], 23, ROUX, "cuivre") + bille(-34, 136, 10, "#2fc0b4") +
      (o.wounded ? bandage(-52, 80) : piece("M-86 -40Q0 -88 86 -40L84 -26Q0 -72 -84 -26Z", "cuivre", 3) + (o.elite ? [-3, -2, -1, 0, 1, 2, 3].map((i) => g(plume(74 - Math.abs(i) * 6, i % 2 ? "#2fc0b4" : OR), { x: i * 22, y: -76 + i * i * 3.4, r: i * 15 })).join("") : g(plume(70, "#2fc0b4"), { x: 58, y: -58, r: 40 }) + g(plume(58, OR), { x: 70, y: -48, r: 66 })) + rouage(0, -68, 21, { bras: 0, dents: 12 }) + bille(0, -68, 10, OR)), { x: 262, y: 188, r: 7, s: 1.06 }) },
  { id: "accessoire", svg: bras([142, 398], [74, 372], [112, 262], t.b, { r1: 18, j: "cuivre" }) + poing(122, 224, { t, s: 1.18, r: -16, m: "cuivre" }) + trait("M306 470C360 540 470 520 456 452", "#7c3426", 8) + trait("M306 470C360 540 470 520 456 452", "#f09a62", 4.6) +
    devant(bras([354, 416], [430, 470], [412, 414], t.b, { r1: 20, r3: 18, j: "cuivre" }) + halo(402, 330, 90, OR, 0.95) + main(402, 366, { t, s: 1.75, r: 6, sens: -1, gant: "cuivre" })) + foudre([[352, 264], [372, 288], [354, 304], [380, 322]], 5, "#ffe95c") + foudre([[452, 270], [434, 296], [454, 312], [432, 334]], 5, "#ffe95c") },
]);
