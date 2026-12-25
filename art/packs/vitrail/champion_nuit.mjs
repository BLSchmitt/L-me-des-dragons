// Le Champion de la nuit : on ne voit pas son visage. Capuche profonde, masque de nacre au croissant, deux lueurs d'or.
import {
  vitrail, rosace, aura, tete, lisse, nuance, pose, rond, plis, poing, etoile, felures, poly, fil,
} from "./style.mjs";

const NUIT = ["#8088DC", "#3D409C", "#252666"];
const NACRE = ["#FFFFFF", "#E4E2FA", "#B4AEE4"];

/** Croissant de lune, cornes vers la droite. */
const croissant = (x, y, r, tour = 0) => pose("M42 -91C-18 -112 -96 -62 -100 0C-96 62 -18 112 42 91C-10 70 -40 40 -40 0C-40 -40 -10 -70 42 -91Z", { x, y, s: r / 100, r: tour });

export function championNuit({ wounded = false, elite = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#F1E9FF", "#C9B4FF", "#A88BFF"], soleil: "#FFFBE8", dehors: ["#B79BFF", "#8462E0", "#5636A8"], petales: 10, heure: null });
  if (elite) aura(d.calque("aura"));
  const T = tete({ x: 252, y: elite ? 212 : 218, s: 0.98, r: elite ? 0 : 2, tourne: 0.1 });
  const g = (pts) => pts.map(([a, b, c]) => [...T.g(a, b), c]);

  const dehors = [[-126, 158, 1], [-146, 70], [-138, -48], [-98, -132], [-30, -196, 1], [60, -152], [122, -64], [142, 50], [126, 158, 1]];
  const dedans = [[84, 150, 1], [96, 50], [90, -40], [58, -98], [0, -120], [-58, -98], [-90, -40], [-96, 50], [-84, 150, 1]];
  const cape = d.calque("cape");
  cape.verre(T.G(lisse(dehors)), ["#4A4694", "#2B2A66", "#1E1C4C"], { plomb: 7, v: 2 });

  const corps = d.calque("corps");
  plis(
    corps,
    lisse([[36, 540, 1], [54, 440], [104, 382], [184, 352], [320, 352], [400, 382], [450, 440], [470, 540, 1]]),
    [
      [[150, 350], [110, 440], [108, 540]],
      [[206, 350], [186, 440], [190, 540]],
      [[300, 350], [322, 440], [320, 540]],
      [[354, 350], [396, 440], [398, 540]],
    ],
    [nuance(NUIT, 0.16), NUIT, nuance(NUIT, -0.28), NUIT, nuance(NUIT, 0.12)],
    { sens: "droite" },
  );
  // Le manteau est piqué d'étoiles
  for (const [x, y, r, t] of [[92, 452, 14, 1], [142, 408, 9, 0], [136, 488, 9, 0], [352, 414, 12, 1], [300, 486, 9, 0], [218, 478, 10, 0], [370, 484, 9, 0], [256, 444, 8, 0], [178, 436, 7, 0]]) corps.verre(etoile(x, y, r * (elite ? 1.3 : 1)), t || elite ? "or" : "givre", { plomb: 2, v: 0 });

  // Le masque, lisse comme une lune
  const L = d.calque("tete");
  L.decoupe(
    T.G(lisse([[2, -104], [48, -88], [72, -36], [68, 22], [44, 78], [4, 112], [-40, 78], [-66, 22], [-70, -36], [-46, -88]])),
    (c) => {
      c.verre("M0 0L512 0L512 512L0 512Z", NACRE, { plomb: 0, v: 0 });
      c.verre(T.G("M70 -140Q-8 -60 22 0Q30 76 -10 150L160 150L160 -140Z"), nuance(["#E3DCFF", "#B9ACF0", "#8878D2"], 0), { plomb: 3, v: 1, doux: true });
      c.verre(T.G("M-9 4Q4 -4 12 4L18 44Q6 56 -10 46Z"), nuance(NACRE, 0.4), { plomb: 2.6, v: 2, doux: true });
      c.verre(T.G("M-90 60Q-30 74 4 70Q40 74 90 60L90 150L-90 150Z"), ["#F3EFFF", "#C9C0F2", "#9A90DA"], { plomb: 2.6, v: 3, doux: true });
    },
    { plomb: 6 },
  );
  L.verre(T.G(croissant(2, -62, 30, -90)), elite ? "or" : "miel", { plomb: 4, v: 0 });
  if (elite) L.verre(T.G(etoile(2, -66, 12)), "givre", { plomb: 2.5, v: 0 });
  // Deux lueurs dorées dans l'ombre du masque
  L.def('<radialGradient id="tlueur"><stop stop-color="#FFF8D0"/><stop offset=".45" stop-color="#FFD24A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB52E" stop-opacity="0"/></radialGradient><radialGradient id="tiris"><stop stop-color="#FFFFFF"/><stop offset=".4" stop-color="#FFF0A0"/><stop offset="1" stop-color="#FFB52E"/></radialGradient>');
  let yeux = "";
  for (const k of [-1, 1]) {
    const eteinte = wounded && k > 0;
    const [x, y] = T.g(k * 31 + 2, -4);
    const fente = T.G(`M${k * 10 + 2} 4Q${k * 26 + 2} -20 ${k * 56 + 2} -14Q${k * 46 + 2} 14 ${k * 10 + 2} 4Z`);
    yeux += `<path d="${fente}" fill="#2A2460" stroke="#6A4A3A" stroke-width="3" stroke-linejoin="round"/>`;
    yeux += eteinte
      ? `<path d="${T.G(`M${k * 20 + 2} 1Q${k * 32 + 2} -5 ${k * 46 + 2} -5`)}" fill="none" stroke="#E0A93A" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="${elite ? 44 : 34}" ry="${elite ? 34 : 26}" fill="url(#tlueur)" opacity=".85"/><ellipse cx="${x}" cy="${y}" rx="10.5" ry="8.5" fill="url(#tiris)"/>`;
  }
  L.peint(yeux);

  // Capuche
  const h = d.calque("accessoire");
  const rayon = [[-170, 190], [-190, 20], [-150, -120], [-60, -230], [40, -230], [150, -120], [190, 20], [170, 190]];
  h.decoupe(T.G(lisse([...dehors, ...dedans])), (c) => {
    const t = [NUIT, nuance(NUIT, 0.16), nuance(NUIT, 0.34), nuance(NUIT, 0.2), NUIT, nuance(NUIT, -0.14), nuance(NUIT, -0.26)];
    for (let i = 0; i < 7; i += 1) c.verre(poly(g([[0, 0], rayon[i].map((v) => v * 1.4), rayon[i + 1].map((v) => v * 1.4)])), t[i], { plomb: 4, v: i % 4 });
  }, { plomb: 7 });
  if (elite) {
    const bord = dedans.map(([a, b, c]) => [a * 1.1, b < 0 ? b * 1.08 : b, c]);
    h.verre(T.G(lisse([...bord.reverse(), ...dedans])), "or", { plomb: 4, v: 0 });
  }
  for (const [x, y, r] of [[-112, 10, 8], [-86, -104, 9], [30, -150, 8], [112, -10, 8]]) h.verre(T.G(etoile(x, y, r)), "givre", { plomb: 2, v: 0 });
  // Le col du manteau passe devant les pans de la capuche
  for (const k of [-1, 1]) {
    const e = (pts) => lisse(pts.map(([a, b, v]) => [256 + k * a, b, v]));
    h.verre(e([[0, 420, 1], [44, 386], [96, 352], [146, 340, 1], [176, 372], [186, 420, 1], [120, 408], [58, 432], [10, 470, 1]]), nuance(NUIT, k < 0 ? 0.3 : 0.06), { plomb: 7, v: k < 0 ? 0 : 1 });
  }
  // Agrafe : lune et chaînette
  fil(h, [[164, 388], [206, 420], [256, 432], [306, 420], [348, 388]], { l: 5, couleur: "laiton" });
  h.verre(rond(256, 432, 23), "laiton", { plomb: 5, v: 0 });
  h.verre(croissant(258, 432, 14, 0), "givre", { plomb: 2.5, v: 0 });

  // Lame courbe
  const arme = d.calque("arme");
  const S = { x: 404, y: 414, r: 10 };
  const q = (dd) => pose(dd, S);
  arme.verre(q(lisse([[-13, -20, 1], [-12, -110], [-2, -200], [-20, -290], [-74, -356, 1], [16, -310], [44, -220], [36, -120], [16, -20, 1]])), nuance("acier", 0.3), { plomb: 7, v: 0 });
  arme.verre(q(lisse([[2, -20, 1], [12, -120], [22, -210], [4, -290], [-74, -356, 1], [16, -310], [44, -220], [36, -120], [16, -20, 1]])), ["#D9D6FF", "#A9A2E8", "#6F66C0"], { plomb: 4, v: 1 });
  arme.verre(q(croissant(0, -14, 34, -90)), elite ? "or" : "laiton", { plomb: 5, v: 0 });
  arme.verre(q("M-8 -8L8 -8L8 66L-8 66Z"), "prune", { plomb: 5, v: 0 });
  arme.verre(q(rond(0, 72, 11)), "or", { plomb: 4, v: 0 });
  arme.verre(lisse([[366, 440, 1], [424, 446, 1], [474, 540, 1], [352, 540, 1]]), nuance(NUIT, 0.05), { plomb: 7, v: 1 });
  arme.verre(lisse([[362, 432, 1], [428, 440, 1], [432, 466, 1], [358, 458, 1]]), "laiton", { plomb: 5, v: 0 });
  poing(arme, { x: 398, y: 406, r: 10, s: 0.94, verre: ["#B49BDC", "#7455A8", "#4C3480"] });
  if (wounded) {
    const b = d.calque("blessure");
    // Le masque a un éclat en moins, l'avant-bras est bandé
    b.verre(T.G("M74 -30L52 -20L42 -44L60 -66Z"), ["#4A4694", "#2B2A66", "#1E1C4C"], { plomb: 3, v: 0 });
    b.verre("M366 468L434 474L444 496L362 490Z", "lin", { plomb: 4, v: 0 });
    b.verre("M360 494L448 500L456 520L356 514Z", nuance("lin", 0.4), { plomb: 4, v: 0 });
    felures(b, [[T.g(42, -44), T.g(22, -30), T.g(26, 0), T.g(8, 30), T.g(16, 60), T.g(-4, 96)], [T.g(26, 0), T.g(48, 26), T.g(62, 30)], [T.g(8, 30), T.g(-26, 44)]]);
    felures(b, [[[0, 330], [50, 352], [74, 400], [118, 420], [134, 470], [170, 512]], [[74, 400], [60, 450], [86, 512]]]);
  }
  return d.calques();
}
