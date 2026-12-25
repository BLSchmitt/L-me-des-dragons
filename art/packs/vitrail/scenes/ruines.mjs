// Les ruines : un temple écroulé dans une plaine, au matin. Sa grande horloge gît dans l'herbe.
import { vitrail, ciel, oiseaux, nuee, colonne, rocher, herbe, arbre, dents, lisse, plis, pose, poly, nuance, felures, polaire } from "../style.mjs";

export function ruines() {
  const d = vitrail({ w: 960, h: 540, lumiere: [520, 150, 1000] });
  const fond = d.calque("fond");
  ciel(fond, { x: 540, y: 212, r: 48, teintes: ["#FFE48A", "#6FC6F2", "#2B78D2"], arcs: [140, 290, 460], n: 16, crans: 14 });
  nuee(fond, 214, 92, 92, 30, "givre", { bosses: 8, plomb: 4 });
  nuee(fond, 800, 132, 104, 32, "givre", { bosses: 8, tour: 12, plomb: 4 });
  oiseaux(fond, [[330, 150, 30], [364, 134, 24], [390, 158, 20]]);

  const loin = d.calque("lointain");
  const l1 = ["#A9D3F2", "#6FA3DB", "#4C78BE"];
  plis(loin, lisse([[-20, 292, 1], [90, 236], [190, 280], [300, 246], [430, 300], [560, 276], [700, 300], [820, 240], [980, 286, 1], [980, 420, 1], [-20, 420, 1]]), [[[120, 200], [160, 420]], [[290, 200], [250, 420]], [[460, 200], [500, 420]], [[690, 200], [650, 420]], [[830, 200], [870, 420]]], [l1, nuance(l1, -0.12), nuance(l1, 0.2)], { sens: "droite", plomb: 5, pli: 3, doux: true });
  const l2 = ["#BDEBB4", "#6CBF98", "#3A8E88"];
  plis(loin, lisse([[-20, 330, 1], [130, 300], [320, 332], [520, 314], [740, 334], [980, 304, 1], [980, 420, 1], [-20, 420, 1]]), [[[210, 280], [170, 420]], [[420, 280], [450, 420]], [[620, 280], [600, 420]], [[800, 280], [850, 420]]], [l2, nuance(l2, 0.2), nuance(l2, -0.1)], { sens: "droite", plomb: 5, pli: 3, doux: true });
  for (const [x, y, h] of [[372, 340, 60], [650, 340, 52]]) arbre(loin, { x, y, h, feuillages: ["emeraude", "emeraude", "feuille"], plomb: 3 });

  // Le temple, au fond à gauche : trois colonnes debout et un morceau de fronton
  const m = d.calque("milieu");
  const pi = ["#FFF1D2", "#EBCB9C", "#A98AA0"];
  colonne(m, { x: 262, y: 372, h: 128, l: 32, couleur: nuance(pi, -0.12), cassee: true, plomb: 5 });
  colonne(m, { x: 60, y: 392, h: 214, l: 44, couleur: pi });
  colonne(m, { x: 168, y: 388, h: 210, l: 42, couleur: nuance(pi, -0.05) });
  m.verre(poly([[14, 146], [222, 154], [216, 184], [16, 178]]), nuance(pi, 0.2), { plomb: 6, v: 0 });
  for (const x of [58, 104, 152, 190]) m.trait(poly([[x, 152], [x, 178]], false), { l: 3.5 });
  m.decoupe(
    poly([[8, 146], [40, 92], [92, 62], [120, 78], [136, 70], [158, 102], [182, 110], [228, 152]]),
    (c) => {
      c.verre("M-20 0L300 0L300 200L-20 200Z", pi, { plomb: 0, v: 0 });
      c.verre(poly([[36, 138], [92, 84], [178, 142]]), nuance(pi, -0.25), { plomb: 4, v: 2 });
      c.verre(poly([[120, 60], [150, 120], [240, 170], [240, 60]]), nuance(pi, -0.14), { plomb: 4, v: 1 });
    },
    { plomb: 6 },
  );
  herbe(m, 24, 150, 26, "feuille", 5, 2.5);
  // Lierre qui pend
  for (const [x, y, r] of [[196, 192, 12], [204, 212, 10], [192, 230, 9], [202, 248, 7]]) m.verre(pose("M0 -10Q12 -6 8 4L0 12L-8 4Q-12 -6 0 -10Z", { x, y, s: r / 9, r: (x * 7) % 40 }), "feuille", { plomb: 2.5, v: 0 });

  // À droite : une colonne debout, une couchée
  colonne(m, { x: 884, y: 388, h: 176, l: 44, couleur: nuance(pi, -0.08), cassee: true });
  colonne(m, { x: 760, y: 372, h: 92, l: 34, couleur: nuance(pi, -0.16), cassee: true, plomb: 5 });

  // La plaine : grands panneaux calmes en bas (un titre s'y pose)
  const sol = d.calque("sol");
  const p = "feuille";
  plis(sol, lisse([[-20, 372, 1], [160, 362], [340, 376], [520, 366], [720, 378], [980, 360, 1], [980, 560, 1], [-20, 560, 1]]), [
    [[-20, 402], [240, 392], [520, 404], [760, 394], [980, 404]],
    [[-20, 446], [260, 430], [560, 452], [980, 434]],
    [[-20, 500], [340, 482], [680, 506], [980, 486]],
  ], [["#E9F79A", "#A9D858", "#6BB04A"], ["#CDEB84", "#82C552", "#479646"], ["#A4DC82", "#57AE5E", "#2F8551"], ["#83CE8C", "#3E9966", "#236E56"]], { sens: "bas", plomb: 6, pli: 4 });
  // Le chemin
  sol.verre("M508 370Q500 392 540 410Q600 436 520 470Q440 504 420 560L640 560Q640 506 690 470Q730 434 610 406Q552 390 548 370Z", ["#FFE9B4", "#EDC987", "#C08E5C"], { plomb: 5, v: 2 });

  // Premier plan : l'horloge du temple à demi enterrée, une colonne couchée, des pierres
  const a = d.calque("avant");
  a.decoupe(
    "M600 200L980 200L980 452Q880 468 800 446Q720 456 600 440Z",
    (c) => {
      c.verre(dents(812, 420, 92, 20, 16, 6), "laiton", { plomb: 6, v: 0 });
      c.cercle(812, 420, 72, "lin", { plomb: 5, v: 0 });
      c.verre(poly([[812, 420], polaire(812, 420, 72, 20), polaire(812, 420, 72, 62), polaire(812, 420, 72, 96)]), nuance("lin", -0.3), { plomb: 3, v: 1 });
      for (const h of [-90, -60, -30, 0, 30, 60, 90]) c.verre(pose(h % 90 ? "M-2.4 -66L2.4 -66L2.4 -54L-2.4 -54Z" : "M-4.5 -67L4.5 -67L4.5 -48L-4.5 -48Z", { x: 812, y: 420, r: h }), "nuit", { plomb: 0, v: 2 });
      c.verre(pose("M-4 0L-6 -30L0 -46L6 -30L4 0Z", { x: 812, y: 420, r: -48 }), "cuivre", { plomb: 3, v: 0 });
      c.verre(pose("M-3 0L-4.5 -44L0 -60L4.5 -44L3 0Z", { x: 812, y: 420, r: 14 }), "cuivre", { plomb: 3, v: 0 });
    },
    { plomb: 0 },
  );
  // le tertre d'herbe qui l'a à demi avalée
  a.verre(lisse([[676, 450, 1], [740, 424], [820, 432], [900, 420], [980, 440, 1], [980, 478, 1], [820, 486], [690, 470, 1]]), ["#CDEB84", "#82C552", "#479646"], { plomb: 6, v: 2 });
  felures(a, [[[850, 354], [836, 380], [848, 398], [828, 424]]], { l: 2.4 });
  colonne(a, { x: 60, y: 470, h: 210, l: 46, r: 84, couleur: pi, cassee: true });
  rocher(a, 694, 452, 44, 32, pi, { forme: 1 });
  rocher(a, 922, 446, 58, 44, nuance(pi, -0.1), { forme: 3 });
  rocher(a, 312, 452, 32, 24, pi, { forme: 2, plomb: 5 });
  rocher(a, 850, 470, 26, 18, pi, { forme: 4, plomb: 5 });
  for (const [x, y, h] of [[40, 500, 44], [286, 472, 34], [742, 476, 38], [886, 484, 44]]) herbe(a, x, y, h, x % 4 ? "feuille" : "emeraude", 4, 3);
  return d.calques();
}
