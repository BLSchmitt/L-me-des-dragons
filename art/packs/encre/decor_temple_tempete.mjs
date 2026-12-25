// Le vieux temple : au bord de la falaise, l'orage est encore loin et la mer a déjà sa couleur de citron vert.
import * as S from "./style.mjs";
import { ciel, halo, nuee, poses, rai } from "./decors.mjs";
import { calque } from "./monstres.mjs";
const { M, forme, trait, traitsC, aplat, place, cercle } = S;

const PIERRE = { base: "#e4e2d0", ombre: "#7f84b0", clair: "#fcffdc", vif: "#fff" };
const HERBE = { base: "#7cc46a", ombre: "#3a8a7c", clair: "#eaff94" };
const NUEE = { base: "#7a86cc", ombre: "#4a4f9c", clair: "#d4ecb4" };
const NUEE2 = { base: "#9aa8dc", ombre: "#6f78bc", clair: "#f0ffc0" };
const MER = "#3a7ab0";

export function temple_tempete() {
  S.dessin();
  let fond = ciel([[0, "#4a55a8"], [0.4, "#7a94cc"], [0.72, "#c4e4b4"], [1, "#faffb0"]], 330) + halo(610, 300, 360, [[0, "#ffffe0"], [0.2, "#fbffb8", 0.95], [0.55, "#e4f894", 0.45], [1, "#c4e8a4", 0]]);
  // Rais qui tombent d'une déchirure des nuages.
  fond += rai(690, 90, 30, 560, 330, 90, "#fdffc8", 0.5) + rai(720, 90, 26, 650, 330, 80, "#fdffc8", 0.42) + rai(750, 90, 30, 752, 330, 100, "#fdffc8", 0.36);
  // L'orage : une enclume au-dessus de l'eau, ses rideaux de pluie, un éclair tout au bout.
  fond += aplat("330,210! 520,214! 470,330! 270,330!", "#5f6cb4", 'opacity=".5"') + traitsC("#a8bce8", [0.4, 2.4, 0.4], "360,214 344,270 322,328", "400,214 384,270 362,328", "440,216 424,270 402,328", "480,216 466,270 444,328", "380,230 366,280 348,328", "460,230 448,280 428,328");
  fond += S.eclair("440,206! 398,252! 424,258! 380,300! 400,304! 372,336!", 17, { bord: "#ffe96a", coeur: "#ffffff", halo: "#fff6b0" });
  const w = { encre: "#4a4f9c", w: 3 };
  fond += nuee("250,216! 280,176! 330,150! 380,156! 420,120! 480,128! 520,160! 560,186! 580,214! 500,226! 420,220! 340,228!", NUEE, { ...w, decal: 20 }) + nuee("560,110! 620,84! 690,90! 750,66! 820,80! 880,60! 990,70! 990,-30! 420,-30! 470,60! 520,90!", NUEE2, { ...w, encre: "#6a72b8", decal: 20 }) + nuee("-30,130! 40,110! 100,126! 170,96! 240,112! 310,76! 380,84! 440,50! 500,40! 520,-30! -30,-30!", NUEE, { ...w, decal: 22 });
  fond += place(S.dragonLointain({ c: { base: "#5a64ac", ombre: "#4a5098", clair: "#9ab0dc" } }), { x: 560, y: 262, r: -6, e: 0.26 });

  // La mer, ses moutons, un phare sur son écueil.
  let mer = forme("-20,326! 480,324 980,326! 980,440! -20,440!", MER, { w: 2.6, encre: "#3a5a9c", dedans: aplat("-20,326! 980,326! 980,346 700,350 420,344 -20,352!", "#7ac0c0") + aplat("470,326! 760,326! 700,356 620,372 560,400 520,372 500,350!", "#f4ffb0", 'opacity=".85"') + traitsC("#d4f4d8", [0.6, 4, 0.6], "300,352 350,346 400,352", "660,362 720,356 780,362", "400,380 450,374 500,380", "590,388 640,382 700,388", "340,402 390,396 440,402", "470,358 510,354 550,358") });
  mer += forme("424,340! 438,328 470,326 486,340! 500,348! 414,348!", "#6a6ab0", { w: 2.8, encre: "#3a3f8c", ombre: "#4a4a94", decal: 6 }) + forme("446,330! 450,266! 466,266! 470,330!", "#fffbe6", { w: 2.8, encre: "#3a3f8c", ombre: "#b0acd8", decal: 5, dedans: aplat("444,284! 472,284! 472,298! 444,298!", "#e2574c") + aplat("444,312! 472,312! 472,324! 444,324!", "#e2574c") }) + forme("444,266! 446,250! 458,240! 470,250! 472,266!", "#ffe36b", { w: 2.8, encre: "#3a3f8c" }) + aplat("456,254! 240,216! 240,268!", "#fffbc0", 'opacity=".5"') + aplat("462,254! 700,226! 700,262!", "#fffbe0", 'opacity=".4"');
  mer += traitsC("#ffffff", [0.6, 5, 0.6], "404,350 430,344 456,350", "460,350 486,345 512,351");

  // Droite : la falaise continue, un autel au dragon d'orage, un étendard.
  const roc = { w: 5.5, ombre: "#5a5494", decal: 26, lumiere: "#e8eab8", lisere: 7 };
  let droite = forme("690,440! 704,372! 726,360! 730,300! 756,292! 770,250! 806,246! 820,214! 990,208! 990,440!", "#a49cc0", { ...roc, dedans: traitsC("#6f68a4", [1, 5, 1], "740,330 800,324 860,330", "780,280 850,276 940,280", "720,388 800,382 900,388", "880,340 930,336 984,340") + S.fissure("826,216 838,250 826,270 844,300", 5) }) + S.mousse("806,252! 820,228! 846,216! 880,206! 914,198! 950,196! 990,190! 990,226! 940,228! 890,232! 846,246!", { m: HERBE, decal: 9 }) + S.mousse("724,306! 744,290! 772,290! 780,304! 750,314!", { m: HERBE, decal: 6, lisere: 4 });
  droite += trait("868,216 862,60", [8, 6]) + forme("862,66! 900,74 940,60 986,70! 968,92! 990,116! 940,110 900,122 866,114!", "#ffd23a", { w: 5, ombre: "#d9762c", decal: 10, lumiere: "#fff6b0", lisere: 4 }) + aplat("916,74! 896,94! 912,94! 902,114! 932,88! 916,88!", "#3a2f7c") + cercle(862, 56, 7, M.cuivre.base, 'stroke="#1c1436" stroke-width="4"');

  // Gauche : le temple. Trois colonnes, un fronton, et un paratonnerre de cuivre.
  let gauche = forme("-30,424! 338,418! 356,434! 352,446! -30,452!", PIERRE.base, { ombre: PIERRE.ombre, decal: 9, lumiere: PIERRE.clair, lisere: 4 }) + forme("-30,402! 318,398! 326,420! -30,426!", PIERRE.base, { ombre: PIERRE.ombre, decal: 9, lumiere: PIERRE.clair, lisere: 4, dedans: S.fissure("210,400 218,410 208,420", 4) });
  gauche += forme("-30,170! 262,170! 262,402! -30,402!", "#5a5494", { w: 0 }) + forme("90,250 90,402! 180,402! 180,250 135,216", "#2c2760", { w: 5, dedans: halo(135, 370, 80, [[0, "#ffe07a", 0.95], [0.5, "#ffa84a", 0.4], [1, "#ffa84a", 0]]) }) + forme("120,402! 122,372! 148,372! 150,402!", M.laiton.base, { w: 4, ombre: M.laiton.ombre, decal: 5 }) + forme("126,372! 122,352 136,330! 148,352 144,372!", "#ffe36b", { w: 4, ombre: "#ff9a2e", decal: 6 });
  gauche += S.repete(S.colonne(48, 404, 240, 48, { m: PIERRE }), { x: -84 }, { x: 178, y: -3 }) + S.colonne(300, 400, 84, 46, { m: PIERRE, casse: true, graine: 5 });
  gauche += forme("-30,120! 284,128! 292,142! 286,166! -30,166!", PIERRE.base, { w: 5.5, ombre: PIERRE.ombre, decal: 14, lumiere: PIERRE.clair, lisere: 6, dedans: S.fissure("180,126 190,142 178,154 188,166", 5) + S.etincelle(136, 146, 11, "#8f8ac0", { mince: 0.4 }) + S.etincelle(60, 146, 11, "#8f8ac0", { mince: 0.4 }) + S.etincelle(236, 148, 11, "#8f8ac0", { mince: 0.4 }) });
  gauche += forme("-30,122! -30,46! 110,40! 298,130!", PIERRE.base, { w: 5.5, ombre: PIERRE.ombre, decal: 10, lumiere: PIERRE.clair, lisere: 6 }) + forme("-30,112! -30,62! 104,58! 232,114!", "#6a64a4", { w: 4.5 }) + S.montre(98, 90, 22, { heure: [11, 55], anneau: false });
  gauche += trait("110,42 110,-4", [8, 6]) + trait("110,42 110,-4", [3, 2.4], M.cuivre.base) + S.corde("110,30 190,62 270,104 326,150 344,240 340,340 352,430", 4, M.cuivre) + cercle(110, 14, 9, M.cuivre.base, 'stroke="#1c1436" stroke-width="4.5"') + S.mousse("246,132! 268,112! 296,118! 310,138! 292,152! 262,148!", { m: HERBE, decal: 7, lisere: 4 }) + S.liane("276,148 270,184 280,216", { m: HERBE, taille: 9 });

  // L'herbe du bord, couchée par le vent ; dalles usées.
  let sol = forme("-20,436! 160,444 340,438 440,424 560,420 680,430 840,426 980,434! 980,560! -20,560!", HERBE.base, { w: 5, lumiere: HERBE.clair, lisere: 9, dedans: aplat("-20,488 220,480 480,490 740,478 980,488 980,560 -20,560", "#54a474") + aplat("-20,522 260,512 520,520 760,510 980,520 980,560 -20,560", HERBE.ombre) });
  const dalle = forme("-46,4! -30,-8! 34,-10! 50,2! 38,11! -34,12!", PIERRE.base, { w: 4, ombre: PIERRE.ombre, decal: 5, lumiere: PIERRE.clair, lisere: 3 });
  sol += place(dalle, { x: 372, y: 458 }) + place(dalle, { x: 486, y: 450, ex: 0.86, ey: 0.8 }) + place(dalle, { x: 592, y: 458, ex: -0.9, ey: 0.9 }) + place(dalle, { x: 706, y: 452, ex: 0.7, ey: 0.7 }) + `<g opacity=".28">${S.trameDegradee([0, 486, 960, 540], "#1f4a74", (x, y) => (y - 486) / 72, { pas: 16, max: 6 })}</g>`;
  const brin = [0, 1, 2, 3, 4].map((i) => trait([[i * 5, 0], [i * 5 - 5, -12 - i * 2], [i * 5 - 20, -20 - i * 2]], [4, 3, 0.4], "#24706c")).join("");
  sol += place(S.repete(brin, ...poses([0, 0], [150, 12, 0.8], [300, -8], [430, 6, 0.8], [520, -12], [660, 0, 1.1], [740, 20, 0.8], [80, 30, 0.8], [380, 34, 0.8])), { x: 130, y: 466 });
  const vent = traitsC("#f8ffd8", [0.6, 5, 3, 0.6], "560,218 620,206 690,214", "640,396 700,388 740,400 726,412") + [[360, 250, 20], [520, 300, -30], [640, 250, 40], [580, 370, 10]].map(([x, y, r]) => place(aplat("-7,0! 0,-4 8,0! 0,4", HERBE.clair) + trait("-7,0 0,-1 8,0", 1.6, HERBE.ombre), { x, y, r, e: 1.1 })).join("");
  return [calque("ciel", fond), calque("lointain", mer), calque("droite", droite), calque("gauche", gauche), calque("sol", sol), calque("eclat", vent)];
}
