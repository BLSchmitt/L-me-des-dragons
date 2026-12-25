// Le fond d'écran : un crépuscule bleu, calme, sous toute l'interface. Rien n'y dépasse une clarté moyenne : le texte clair se lit partout.
import * as S from "./style.mjs";
const { trait, aplat, place, festons, cercle, trameDegradee, lineaire, radial } = S;

/** Banc de nuages : une rive festonnée en haut, plate en bas ; un trait d'encre bleue et des volutes. */
function banc(y, h, graine, [corps, bas, encre, clair], pas = 92) {
  const g = S.alea(graine);
  const p = [];
  for (let x = -60; x <= 860; x += pas * (0.7 + g() * 0.6)) p.push([x, y - g() * h]);
  const rive = festons([...p, [960, y + 420], [-80, y + 420]], 0.46);
  let s = S.contour(rive, { w: 3.4, encre }) + S.forme(rive, corps, { w: 0, lumiere: clair, lisere: 9, dedans: "" });
  // Volutes à la plume.
  for (let i = 1; i < p.length - 1; i += 2) {
    const [x, v] = p[i];
    s += trait([[x - 34, v + 46], [x + 4, v + 26], [x + 34, v + 44], [x + 16, v + 62], [x, v + 50]], [0.4, 3.4, 4, 2.4, 0.2], encre);
  }
  return s + aplat([[-80, y + 90, 1], [140, y + 60], [360, y + 96], [580, y + 64], [800, y + 92, 1], [800, y + 430, 1], [-80, y + 430, 1]], bas, 'opacity=".55"');
}

export function backdrop() {
  S.dessin();
  const ciel = lineaire(0, 0, 0, 1440, [[0, "#1c2656"], [0.3, "#2a4384"], [0.58, "#3b5a9c"], [0.72, "#4c5a9c"], [1, "#232c62"]]);
  const lune = radial(470, 330, 420, [[0, "#8fb4f0", 0.5], [0.4, "#6f98e0", 0.24], [1, "#6f98e0", 0]]);
  let s = `<defs>${ciel.def}${lune.def}</defs><rect width="720" height="1440" fill="${ciel.url}"/><rect width="720" height="800" fill="${lune.url}"/>`;
  // Grand rouage à peine visible et lune-cadran.
  s += `<g opacity=".16">${place(S.rouage(0, 0, 330, { dents: 18, trou: 0, w: 0, m: { base: "#7fa6ea", ombre: "#5f86cc", clair: "#b4d0ff" } }), { x: 470, y: 330, r: 6 })}</g>`;
  s += `<g opacity=".26">${cercle(470, 330, 168, "#a9c6f4")}</g>${S.cadran(470, 330, 160, { couleur: "#dbe8ff", opacite: 0.26 })}`;
  s += `<g opacity=".4">${trait([[470, 330], [430, 284], [404, 256]], [9, 7, 1], "#dbe8ff")}${trait([[470, 330], [506, 270], [536, 214]], [7, 5, 1], "#dbe8ff")}${cercle(470, 330, 8, "#dbe8ff")}</g>`;
  s += S.cercleEncre(470, 330, 214, { couleur: "#1c2656", opacite: 0.5, l: 24, depart: 120, graine: 3 });
  // Trames : ciel haut et pied de l'image.
  s += `<g opacity=".3">${trameDegradee([0, 0, 720, 260], "#141c44", (x, y) => 0.9 - y / 230 - x / 1500, { pas: 22, max: 7 })}</g>`;
  // Étoiles.
  for (const [x, y, r] of [[86, 96, 13], [214, 188, 8], [150, 330, 9], [640, 84, 9], [52, 470, 7], [300, 70, 7], [676, 560, 9], [250, 470, 6]]) s += `<g opacity=".65">${S.etincelle(x, y, r, "#dfeaff")}</g>`;
  // Le dragon, au loin, passe devant la lune.
  s += place(S.dragonLointain({ c: { base: "#223066", ombre: "#1a2450", clair: "#3f5796" } }), { x: 330, y: 452, r: -10, e: 0.66 });
  // Nuages, du plus loin au plus proche.
  s += banc(700, 60, 7, ["#4a68ac", "#3d5698", "#3a5294", "#5f80c4"], 110);
  s += banc(880, 70, 12, ["#3f579c", "#354a8a", "#2f4482", "#5370b6"], 120);
  // Dernière lueur du couchant derrière les cimes.
  const lueur = radial(520, 1120, 420, [[0, "#d79ad8", 0.42], [0.5, "#9a7fd0", 0.2], [1, "#7a6fc8", 0]]);
  s += `<defs>${lueur.def}</defs><rect y="800" width="720" height="640" fill="${lueur.url}"/>`;
  // Montagnes et tours de la vallée.
  const mont = (d, c, clair) => S.forme(d, c, { w: 0, lumiere: clair, lisere: 6 });
  s += mont("-20,1130! 70,1040! 120,1084! 210,980! 300,1090! 372,1034! 470,1120! 560,1010! 650,1096! 740,1040! 740,1460! -20,1460!", "#33457f", "#4b64a8") +
    aplat("70,1046! 60,1090! 84,1128! 40,1260! -20,1260! -20,1130!", "#2c3b74") + aplat("210,986! 196,1046! 222,1092! 180,1260! 128,1260! 124,1084!", "#2c3b74") + aplat("372,1040! 362,1078! 380,1116! 340,1260! 300,1260! 304,1090!", "#2c3b74") + aplat("560,1016! 546,1064! 566,1108! 530,1260! 474,1260! 474,1118!", "#2c3b74");
  s += place(tour(), { x: 610, y: 1168 }) + mont("-20,1230! 90,1160 180,1206 300,1150 420,1216 560,1166 740,1220! 740,1460! -20,1460!", "#2a386e", "#40569a");
  s += banc(1290, 50, 21, ["#2c3a74", "#242f64", "#1f2958", "#3c5096"], 130);
  s += `<g opacity=".35">${trameDegradee([0, 1240, 720, 1440], "#141c44", (x, y) => (y - 1250) / 230, { pas: 22, max: 7 })}</g>`;
  return [S.calque("fond", s)];
}
/** Une tour d'horloge minuscule, seule lumière chaude de l'image. */
function tour() {
  return aplat("-16,40! -13,-70! -20,-76! 0,-118! 20,-76! 13,-70! 16,40!", "#25326a") + cercle(0, -52, 8, "#c9a66a") + trait("0,-52 0,-58", [1.6, 1]) + trait("0,-52 4,-50", [1.6, 1]) + aplat("-4,-26! 4,-26! 4,-14! -4,-14!", "#c9a66a");
}
