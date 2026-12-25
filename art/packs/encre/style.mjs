// ENCRE VIVE — la boîte à outils. Tout s'importe d'ici : import * as S from "./style.mjs".
//
// LE STYLE, EN CINQ RÈGLES
// 1. Tout passe par forme(tracé, couleur, { ombre, decal, lumiere, lisere, dedans }) : elle pose l'ombre nette,
//    l'arête éclairée et le contour d'encre gras côté ombre. La lumière vient toujours d'en haut à droite.
// 2. Une matière = { base, ombre, clair, vif } (M, PEAUX, CHEVEUX) ; l'ombre glisse vers le violet, jamais vers le gris.
// 3. Les détails sont des coups de plume qui s'affinent : trait, traits, plis, hachures. Peu, mais francs.
// 4. Un tracé s'écrit "x,y x,y! …" : courbe qui passe par les points, « ! » = angle vif. En unités du dessin.
// 5. Les adversaires regardent vers la gauche. Les portraits varient : trois quarts droite (visage()), gauche, face, plongée (tetes.mjs).
//
// UN PORTRAIT (512 × 512)
//   export function prince(o = {}) {
//     S.dessin();                                             // remet les identifiants à zéro
//     return S.portrait(o, {                                  // range les calques, gère blessé et élite
//       fond: S.fondVif(S.FONDS.guerre, { elite: o.elite, graine: 4 }),
//       cape: S.forme("…", "#c8324a", { ombre: "#6e1840", decal: 18 }) + S.plis(7, "…"),
//       corps: S.cou(S.PEAUX.claire),
//       tenue: S.forme("…", …),                               // le cou sort vers (256;330), les épaules vers y = 350
//       tete: S.visage({ peau: S.PEAUX.claire, bouche: "demi", ouvert: o.wounded ? [0.42, 0.86] : [1, 1], sourcils: false }),
//       cheveux: S.chevelure({ masse, meches: [[ligne, largeur], …], couleurs: S.CHEVEUX.noirs }) + S.sourcils({ couleur }),
//       arme: S.place(epee, { x: 400, y: 200, r: 12 }) + S.place(S.poing(), { x: 370, y: 430 }),
//       blessure: o.wounded ? S.bandeau() + S.pansement(226, 254) : "",
//       eclat: S.etincelle(400, 90, 20),
//     });
//   }
//   UNE AUTRE TÊTE (tetes.mjs) : visage() n'existe que vers la droite. Pour chaque nouveau venu, écrire SON contour et poser les pièces :
//       tete: S.oreille(317, 224, PEAU, { dir: -1 }) + S.tetePeau(FACE, PEAU, { ombres: ["…"], joues: [[x, y, rx, ry]], dedans: "…" })
//           + S.nezTourne(PEAU, { x, y, dir: -1, type: "fin" })  (ou nezFace)  + S.oeilLibre(272, 217, { dir: -1, l: 20 }) + S.oeilLibre(209, 217, { l: 14.5 })
//           + S.levres("206,278 … 262,264", PEAU)  (ou levresPleines, boucheOuverte)
//       cheveux: … + S.poil("300,192 278,183 246,197", 10) : un sourcil, après les cheveux
//       blessure: S.bande("192,170 … 338,168", 24) + S.noeud(338, 160, { dir: -1 }) : le bandage suit SA tête
//     Modèles : prince.mjs (gauche), mercenaire.mjs (face), hermance.mjs (d'en bas), apprentie.mjs (d'en haut), troupes.mjs (petites têtes rondes).
//   Élite : ne changer que les métaux (M.laiton) et ajouter une pièce ; fondVif et portrait font le halo et la couronne.
//   Les mèches vont de l'arrière vers l'avant, chacune de la racine vers la pointe ; 9 à 14 suffisent.
//
// TOUT AUTRE DESSIN : S.dessin(), puis return [S.calque("nom", svg), …]. calque() est obligatoire : elle porte les
// classes d'encre et allège le SVG (60 Ko au plus). S.repete(svg, { x, y, e }, …) répète sans réécrire.
//
// ADVERSAIRES ET DÉCORS : les pièces communes ne passent pas par ici. monstres.mjs (oeilBete, croc, membre, poigne, pied,
// fourrure, et un calque() plus léger) et decors.mjs (ciel, voile, halo, nuee, rai, etoiles, sapin, palmier).
//
// PIÈGES : contour() seul est un aplat, il se place DESSOUS la couleur ; un attribut stroke-width dans aplat() est en
// dixièmes ; le lointain se dessine avec une encre bleue (option encre) et sans noir ; montre({ anneau: false }) = horloge.
export * from "./couleurs.mjs";
export * from "./trait.mjs";
export * from "./visage.mjs";
export * from "./tetes.mjs";
export * from "./corps.mjs";
export * from "./objets.mjs";
export * from "./fonds.mjs";
