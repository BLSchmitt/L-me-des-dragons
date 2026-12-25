// Le chantier : un autel à relever qui n'a aucune envie de l'être. Linteau en sourcils, poutres croisées comme des bras, un bloc en guise de poing.
import * as S from "./style.mjs";
import { calque } from "./monstres.mjs";
const { M, ENCRE, forme, trait, traits, traitsC, aplat, place, rivet, ellipse } = S;

const P = { base: "#ded2cc", ombre: "#8b80a6", clair: "#fff6e6" };
const P2 = { base: "#c4b8c6", ombre: "#766b98", clair: "#ece4ec" };
const bloc = (d, x = {}, m = P) => forme(d, m.base, { w: 7, ombre: m.ombre, decal: 16, lumiere: m.clair, lisere: 7, ...x });
const eclats = (...l) => l.map((d) => trait(d, [0.6, 5, 0.6], P.ombre)).join("");

export function chantier() {
  S.dessin();
  // Le palan : deux jambes de bois, un treuil à rouages, une flèche qui passe au-dessus.
  const bois = { w: 6, ombre: M.bois.ombre, decal: 8, lumiere: M.bois.clair, lisere: 4 };
  let grue = forme("604,602! 578,602! 520,60! 540,54!", M.bois.base, bois) + forme("470,602! 498,602! 552,60! 534,54!", M.bois.base, { ...bois, dedans: "" });
  grue += forme("494,470! 588,470! 588,488! 492,488!", M.bois.base, bois) + forme("70,66! 72,46! 560,62! 560,88!", M.bois.base, { ...bois, dedans: traits(3.6, "120,58 240,62 360,66", "300,72 420,76 520,78") });
  grue += forme("70,38! 104,40! 104,76! 70,76!", M.cuivre.base, { w: 5.5, ombre: M.cuivre.ombre, decal: 7, lumiere: M.cuivre.clair, lisere: 4 }) + S.corde("88,84 250,92 420,100 540,92", 5) + S.rouage(540, 74, 40, { dents: 11, w: 6 }) + S.corde("540,110 544,300 540,420", 6);
  grue += S.rouage(540, 444, 48, { dents: 12, m: M.cuivre, w: 6, trou: 0.26, bras: 5, fond: "#5b2c3a" }) + S.rouage(596, 414, 26, { dents: 8, w: 5.5 }) + trait("540,444 588,520 612,522", [11, 10, 10]) + S.cercle(614, 522, 10, M.laiton.base, `stroke="${ENCRE}" stroke-width="5"`);

  // L'autel : assises, joues, bouche, yeux.
  let autel = bloc("108,520! 236,514! 240,602! 100,602!", { dedans: eclats("130,560 160,556 180,562") }) + bloc("240,516! 372,516! 376,602! 242,602!", { dedans: eclats("300,580 330,576 350,582") }, P2) + bloc("376,512! 478,520! 486,602! 378,602!", { dedans: S.fissure("440,520 432,544 446,558 436,584", 5) });
  autel += forme("170,270! 440,266! 446,520! 160,520!", "#4a3a66", { w: 7 });
  autel += bloc("120,300! 196,290! 200,400! 116,408!", { dedans: eclats("136,350 156,346 176,352") }, P2) + bloc("412,290! 480,296! 486,404! 408,400!", { dedans: S.fissure("486,340 466,346 470,362 452,372", 5) });
  autel += bloc("110,408! 204,400! 212,520! 104,522!") + bloc("404,400! 490,404! 494,520! 400,516!", { dedans: eclats("430,470 450,466 470,472") }, P2);
  // Nez, bouche boudeuse de travers.
  autel += bloc("262,300! 336,298! 350,404! 330,418! 262,418! 246,404!", { decal: 20 }) + bloc("204,430! 402,418! 404,452! 206,462!", { decal: 10, dedans: "" }, P2) + bloc("206,470! 300,464! 304,522! 206,524!", { decal: 12 }) + bloc("306,464! 402,456! 402,520! 308,522!", { decal: 12 }, P2);
  // Deux lanternes au fond des orbites.
  const oeil = (x, y, r, k) => ellipse(x, y, r * 1.7, r * 1.7, "#7a4a78") + ellipse(x, y, r, r * k, "#ffd23a") + ellipse(x - 1, y + 2, r * 0.66, r * 0.66 * k, "#fff3a8") + ellipse(x - r * 0.3, y, r * 0.28, r * 0.5 * k, ENCRE);
  autel += oeil(230, 350, 17, 0.9) + oeil(376, 346, 20, 0.9);
  // Le linteau : un sourcil d'un seul tenant, froncé, avec l'éclair de Zékrom.
  autel += bloc("92,262! 226,274! 254,318! 336,316! 372,270! 504,250! 508,300! 392,322! 350,350! 246,352! 206,326! 90,314!", { w: 7.5, decal: 18, dedans: eclats("120,292 150,296 170,292", "430,290 456,284 478,286") });
  autel += bloc("132,196! 460,184! 474,262! 366,284! 334,326! 256,326! 226,282! 122,264!", { w: 7.5, decal: 20, dedans: S.fissure("180,190 190,212 178,226 190,250", 5) }) + aplat("314,206! 276,256! 298,254! 284,300! 326,244! 302,246!", "#7fe4ff", `stroke="${ENCRE}" stroke-width="60" paint-order="stroke" stroke-linejoin="round"`);
  autel += place(bloc("-130,-24! 104,-34! 132,18! -112,30!", { decal: 12, dedans: eclats("-80,2 -40,-2 -10,2") }, P2), { x: 306, y: 164, r: -7 });
  autel += S.mousse("402,140! 424,120! 452,116! 474,130! 466,150! 436,158! 410,156!") + S.liane("452,150 462,186 450,220", { taille: 9 }) + S.herbe(206, 146, 22, M.feuille.ombre, 4);
  // Le plan cloué, que l'autel n'a pas lu.
  autel += place(forme("-34,-26! 34,-28! 36,26! 14,30! -34,28!", "#5b86cc", { w: 5, ombre: "#33487c", decal: 7, dedans: traitsC("#e6f3ff", 3, "-20,14 -20,-6 0,-18 20,-6 20,14", "-26,16 0,16 26,15", "-8,14 -8,0 8,0 8,14") }) + rivet(0, -20, 5), { x: 446, y: 446, r: 6 });

  // Les bras : deux poutres croisées, liées d'une corde.
  const poutre = (r, x, y) => place(forme("-190,-20! 190,-20! 194,20! -188,20!", M.bois.base, { ...bois, w: 6.5, decal: 12, dedans: traits(4, "-170,-6 -90,-2 -30,-8", "20,6 90,2 160,8", "-120,10 -60,8 -10,12") }) + forme("-190,-20! -168,-20! -168,20! -188,20!", "#e8c08a", { w: 5.5, ombre: M.bois.base, decal: 5 }), { x, y, r });
  let bras = poutre(16, 296, 528) + poutre(-15, 300, 526);
  bras += [[-12, -26], [0, -30], [12, -26]].map(([dx]) => S.corde([[298 + dx * 1.4 - 20, 496], [298 + dx, 528], [298 + dx * 1.4 + 20, 560]], 7)).join("");

  // Le poing : un bloc suspendu qui se balance vers la gauche.
  let poing = S.corde("88,78 78,130 66,184", 7) + trait("66,176 28,226", [6, 6]) + trait("66,176 112,222", [6, 6]) + forme("52,170 66,160 80,172 74,188 58,188", M.cuivre.base, { w: 5, ombre: M.cuivre.ombre, decal: 5 });
  poing += place(bloc("-54,-48! 52,-52! 56,46! -52,52!", { w: 7, decal: 20, dedans: [[-16, 12], [18, 11]].map(([x, y]) => ellipse(x, y, 11, 12, "#fff6e0") + ellipse(x - 4, y + 2, 4.4, 5.6, ENCRE)).join("") + trait("-32,-8 -18,-4 -6,6", [4, 9, 4]) + trait("8,6 20,-6 34,-10", [4, 9, 4]) + trait("-14,36 0,32 16,35", [2, 6, 2]) + S.fissure("30,-52 22,-34 36,-22", 5) }, { base: "#efc08a", ombre: "#a86a62", clair: "#ffe9b8" }) + S.corde("-56,-24 0,-20 56,-28", 7), { x: 70, y: 272, r: 9 }) + traitsC("#fff", 5, "142,322 122,340 98,344", "150,340 132,354 114,358");
  const cadre = (svg) => place(svg, { e: 0.97, cx: 320, cy: 602, x: 2 });
  return [calque("cape", cadre(grue)), calque("corps", cadre(autel)), calque("tenue", cadre(bras)), calque("arme", cadre(poing))];
}
