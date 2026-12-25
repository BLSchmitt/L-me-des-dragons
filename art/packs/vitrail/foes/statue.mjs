// La statue voilée : du plâtre de lune par-dessus, la déesse de la nuit dessous. Elle a déjà ouvert un œil, et tend la main.
import { vitrail, lisse, nuance, poly, rond, ombreSol, tete, etoile, plis, plaque, felures, lueur, mainOuverte, dents, polaire, pose } from "../style.mjs";
import { ici, taille, halo, membre } from "./etabli.mjs";

const PLATRE = ["#FFFFFF", "#EDE9F2", "#B7B3D0"];
const OR = ["#FFF9D2", "#F9CD5E", "#CF8A2E"];
const NUIT = ["#8FA2F0", "#4553B8", "#2A2F80"];
const dense = (c) => nuance(c, -0.2);

export function statue() {
  const d = vitrail({ w: 640, h: 640, lumiere: [230, 100, 640], entier: true });
  const f = d.calque("cape");
  ombreSol(f, 330, 600, 260, 28);
  halo(f, 312, 260, 280, 290, "#FFE79A", 0.42);

  // ----- le nimbe : un cadran d'étoiles, dont la moitié est encore sous le plâtre
  const n = d.calque("aura");
  const anneau = dents(330, 170, 134, 18, 14, 4) + rond(330, 170, 100);
  n.verre(anneau, OR, { plomb: 6, v: 0, troue: true });
  n.decoupe(poly([[330, 0], [344, 30], [326, 52], [350, 80], [420, 170], [404, 236], [424, 262], [400, 290], [420, 330], [560, 330], [560, 0]]), (c) => c.verre(anneau, PLATRE, { plomb: 6, v: 1, troue: true }), { plomb: 0 });
  for (const a of [-120, -92, -64, -36, -8]) n.verre(etoile(...polaire(330, 170, 118, a), 9, { creux: 0.4 }), "nuit", { plomb: 2, v: 0 });

  // ----- le socle
  const s = d.calque("fondation");
  taille(s, poly([[176, 520], [474, 520], [492, 602], [158, 602]]), PLATRE, [
    [poly([[360, 500], [372, 620], [520, 620], [520, 500]]), dense(PLATRE), { v: 1 }],
    [poly([[150, 500], [260, 500], [250, 548], [274, 570], [248, 620], [150, 620]]), NUIT, { v: 0 }],
  ], { plomb: 7.5 });
  s.verre(plaque(326, 512, 326, 26, 6), nuance(PLATRE, 0.2), { plomb: 7, v: 0 });
  s.verre(pose("M10 -30A0 0 0 0 0 0 0Z".replace("A0 0 0 0 0 0 0", "Q-26 -22 -26 0Q-26 24 10 30Q-8 18 -8 0Q-8 -18 10 -30"), { x: 330, y: 562, s: 0.86 }), "laiton", { plomb: 4, v: 0 });
  for (const [x, y, r] of [[200, 556, 9], [222, 584, 7], [232, 546, 6]]) s.verre(etoile(x, y, r, { creux: 0.4 }), "or", { plomb: 2, v: 0 });

  // ----- la robe : à gauche la nuit étoilée est sortie, à droite le voile de plâtre tient encore
  const c = d.calque("corps");
  plis(c, lisse([[252, 270, 1], [330, 256], [410, 280], [440, 360], [452, 440], [476, 512, 1], [180, 512, 1], [206, 430], [216, 350]]), [[[286, 240], [262, 380], [236, 540]], [[318, 240], [304, 380], [294, 540]], [[352, 240], [352, 380], [360, 540]], [[392, 240], [404, 380], [424, 540]]], [NUIT, nuance(NUIT, 0.22), NUIT, nuance(PLATRE, 0.2), dense(PLATRE)], { sens: "droite", plomb: 8 });
  for (const [x, y, r] of [[238, 340, 9], [280, 320, 7], [260, 400, 12], [300, 430, 8], [222, 452, 8], [268, 480, 9], [328, 360, 7], [334, 470, 9]]) c.verre(etoile(x, y, r, { creux: 0.36 }), "or", { plomb: 2.2, v: 0 });
  // la cassure du plâtre, en dents
  c.verre(poly([[352, 300], [370, 330], [350, 352], [378, 384], [356, 414], [384, 446], [362, 476], [372, 512], [476, 512], [452, 440], [440, 360], [410, 280], [372, 262]]), PLATRE, { plomb: 5.5, v: 0 });
  c.trait("M410 290L424 380L418 508M388 400L402 450", { l: 3.5 });
  c.verre(lisse([[230, 366, 1], [300, 384], [360, 372, 1], [362, 394, 1], [300, 406], [226, 390, 1]]), "laiton", { plomb: 5, v: 0 });
  c.cercle(292, 394, 16, "soleil", { plomb: 4.5, v: 0 });

  // ----- le voile, derrière la tête
  const t = d.calque("tete");
  plis(t, lisse([[196, 250, 1], [214, 150], [254, 76], [326, 50], [400, 78], [440, 160], [452, 260], [470, 330, 1], [400, 318], [330, 300], [250, 300]]), [[[300, 30], [262, 160], [240, 340]], [[360, 30], [380, 160], [372, 340]], [[404, 40], [424, 180], [432, 360]]], [NUIT, dense(NUIT), PLATRE, dense(PLATRE)], { sens: "droite", plomb: 7.5 });
  const T = tete({ x: 312, y: 172, s: 0.74, r: -4, tourne: -0.36, genre: "f", peau: "or", nez: "fin" });
  t.verre(T.G(lisse([[-34, 80, 1], [-32, 130], [-58, 172, 1], [64, 172, 1], [40, 126], [42, 74, 1]])), dense(OR), { plomb: 6, v: 0 });
  T.visage(t, { jeune: true, plomb: 6.5 });
  T.yeux(t, { iris: "#F2B23A", brille: true, ouverture: [0.92, 0.9], regard: [-0.5, 0.1], taille: 1.1, sourcil: { couleur: "#8A5426", epais: 0.8, colere: 0 } });
  T.bouche(t, { type: "coin", levres: true });
  // le plâtre : il couvre encore la joue droite et une paupière close
  taille(t, T.G(lisse([[-8, -120, 1], [-20, -90, 1], [-6, -62, 1], [-28, -40, 1], [-18, -14, 1], [-32, 10, 1], [-10, 30, 1], [-16, 52, 1], [4, 66, 1], [-4, 90, 1], [12, 114, 1], [56, 76], [74, 20], [74, -40], [56, -92]])), PLATRE, [[T.G("M52 -120L44 -30L54 40L42 120L120 120L120 -120Z"), dense(PLATRE), { v: 1 }]], { plomb: 5.5, pli: 3 });
  t.trait(T.F("M20 0Q38 16 60 -2M22 -26Q42 -36 62 -22"), { l: 4 });
  // voile de dessus, tombé sur l'épaule ; diadème
  taille(t, T.G(lisse([[-78, 30, 1], [-94, -40], [-66, -112], [-10, -142], [56, -128], [98, -70], [104, 10], [120, 110], [138, 176, 1], [84, 168, 1], [84, 60], [78, -20], [52, -84], [6, -106], [-44, -92], [-72, -40]])), NUIT, [
    [T.G(poly([[14, -200], [10, -120], [24, -104], [12, -90], [60, -60], [84, 200], [200, 200], [200, -200]])), PLATRE, { v: 0, plomb: 5 }],
    [T.G(poly([[92, -120], [96, 20], [104, 200], [200, 200], [200, -120]])), dense(PLATRE), { v: 1 }],
  ], { plomb: 7 });
  for (const [x, y, r] of [[-66, -78, 8], [-34, -114, 9], [-82, -30, 7]]) t.verre(etoile(...T.g(x, y), r, { creux: 0.38 }), "or", { plomb: 2.2, v: 0 });
  t.verre(T.G("M-40 -92Q-22 -96 -4 -104L-14 -140L-26 -122L-46 -138L-46 -112L-66 -112Q-56 -98 -40 -92Z"), OR, { plomb: 5, v: 0 });
  t.verre(etoile(...T.g(-28, -104), 9, { creux: 0.45 }), "givre", { plomb: 2.5, v: 0 });

  // ----- le bras d'or, tendu, paume ouverte ; à droite, la main de plâtre tient encore son croissant
  const b = d.calque("arme");
  membre(b, [[396, 316], [462, 372], [414, 436]], [62, 52, 34], PLATRE, { v: 1 });
  // une main de plâtre à plat sur le ventre, qui n'a pas encore bougé
  b.verre(lisse([[420, 420], [430, 444], [408, 462], [378, 456], [362, 440], [384, 422]]), PLATRE, { plomb: 5, v: 0 });
  for (const [y, k] of [[428, 0.2], [440, 0], [452, -0.12]]) b.verre(plaque(358, y - 2, 42, 12.5, 6), nuance(PLATRE, k), { plomb: 3.8, v: 0 });
  membre(b, [[258, 306], [186, 336], [128, 268]], [58, 48, 30], OR);
  taille(b, lisse([[276, 272, 1], [300, 304], [290, 356], [256, 410], [206, 462, 1], [202, 408], [172, 352, 1], [204, 314], [236, 284]]), NUIT, [[lisse([[196, 330, 1], [226, 356], [250, 400], [196, 470, 1], [320, 470, 1], [320, 300, 1], [262, 330]]), dense(NUIT), { v: 1 }]], { plomb: 6.5 });
  for (const [x, y, r] of [[222, 326, 8], [256, 304, 7]]) b.verre(etoile(x, y, r, { creux: 0.36 }), "or", { plomb: 2.2, v: 0 });
  b.verre(ici({ x: 144, y: 284, r: -42 })(plaque(0, 0, 40, 16, 5)), "laiton", { plomb: 4.5, v: 0 });
  mainOuverte(b, { x: 108, y: 226, r: -26, s: 0.84, peau: "or", ecart: 1.2 });
  // l'étoile au creux de la main
  halo(b, 100, 150, 74, 74, "#FFF3B0", 0.9);
  b.verre(etoile(98, 136, 34, { branches: 8, creux: 0.42 }), lueur(98, 136, 36, [[0, "#FFFFFF"], [0.6, "#FFF0A0"], [1, "#FFC94A"]]), { plomb: 4.5 });

  // ----- éclats de plâtre
  const e = d.calque("eclat");
  for (const [x, y, r, w] of [[196, 220, 20, 15], [176, 430, -14, 17], [152, 486, 30, 13], [206, 494, 50, 11], [508, 330, 12, 14], [524, 420, -30, 12], [226, 60, 10, 12]]) e.verre(pose("M-10 -8L4 -12L12 2L2 12L-12 6Z", { x, y, r, s: w / 10 }), PLATRE, { plomb: 4, v: 0 });
  felures(e, [[[420, 96], [432, 120], [424, 140], [440, 162]], [[430, 330], [418, 352], [432, 372]], [[400, 530], [410, 552], [398, 570], [412, 596]]], { l: 2.4 });
  return d.calques();
}
