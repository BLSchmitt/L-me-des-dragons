// Ruines : un temple écroulé dans une plaine, à l'aube. Des blocs flottent encore, comme si le temps s'était arrêté.
// Le centre reste libre (l'adversaire s'y tient) et le tiers bas est calme (un titre s'y pose).
import {
  alea, arbre, calque, ciel, CIELS, colonne, dragon, ellipse, fil, forme, halo, lineaire, lueur, MAT, motif, nuage, PAL, pave, pierre, place,
  poussiere, radial, rouet, teinter, trace, volume,
} from "../style.mjs";

const [W, H] = [960, 540];
const LOIN = teinter(MAT.pierre, "#A9B8F0", 0.55);
const MOYEN = teinter(MAT.pierre, "#B9C0F0", 0.25);

const colline = (points, haut, bas, o = 1, s = 0) => forme(trace([[-20, H + 20, 1], ...points, [W + 20, H + 20, 1]], true), lineaire(W * 0.6, Math.min(...points.map((p) => p[1])), W * 0.45, H, [haut, bas]), o, s);

/** Fronton brisé, posé sur des colonnes : coin bas gauche en (x, y), large de l. */
function fronton(x, y, l, mat) {
  return (
    volume(trace([[x - 8, y, 1], [x - 8, y - 22, 1], [x + l, y - 22, 1], [x + l * 1.02, y - 8, 1], [x + l * 0.96, y, 1]]), mat, { rond: 6, contre: 3 }) +
    volume(trace([[x - 14, y - 22, 1], [x + l * 0.5, y - l * 0.33, 1], [x + l * 0.6, y - l * 0.3, 1], [x + l * 0.64, y - l * 0.2, 1], [x + l * 0.74, y - l * 0.19, 1], [x + l * 0.8, y - 22, 1]]), mat, { rond: 9, contre: 4 }) +
    forme(trace([[x + 22, y - 28, 1], [x + l * 0.48, y - l * 0.27, 1], [x + l * 0.6, y - l * 0.2, 1], [x + l * 0.7, y - 28, 1]]), mat[1], 0.6, 1.5) +
    rouet(x + l * 0.45, y - l * 0.145, l * 0.075, 12, { mat: MAT.laiton })
  );
}

export function ruines() {
  const h = alea(7);
  // une colonne ne se dessine qu'une fois : les autres sont des copies
  const petite = motif(colonne(0, 0, 82, 15, { mat: LOIN }));
  const brisee = motif(colonne(0, 0, 60, 15, { mat: LOIN, cassee: 0.7, graine: 4 }));
  const grande = motif(colonne(0, 0, 214, 34, { mousse: 0.6, graine: 2 }));
  // l'ancienne voie sacrée : des dalles usées, en perspective vers le soleil
  const dalles = Array.from({ length: 7 }, (_, i) => {
    const y = 398 + 5 * i + 3.1 * i * i;
    const l = 26 + (y - 396) * 1.15;
    const e = 3 + i * 2.1;
    return [-1, 0, 1].filter((k) => (i * 3 + k) % 5 !== 2).map((k) => {
      const [x, d] = [500 + k * l * 0.98 + h.entre(-4, 4) + (y - 396) * -0.1, l * 0.45];
      return trace([[x - d, y], [x - d * 0.88, y - e], [x + d * 0.86, y - e], [x + d, y], [x + d * 0.8, y + e * 0.9], [x - d * 0.84, y + e]]);
    }).join("");
  }).join("");
  const herbe = (n, y0, y1, g, couleur, o) => {
    const a = alea(g);
    let d = "";
    for (let i = 0; i < n; i += 1) {
      const [x, y] = [a() * W, a.entre(y0, y1)];
      const t = a.entre(7, 15) * (y / 480);
      d += `M${Math.round(x)} ${Math.round(y)}Q${Math.round(x + 1)} ${Math.round(y - t * 0.6)} ${Math.round(x + a.entre(-6, 4))} ${Math.round(y - t)}`;
    }
    return fil(d, couleur, 1.8, o);
  };
  return [
    calque(
      "fond",
      ciel({ ...CIELS.aube, haut: "#4A62CC", milieu: "#8FB0F0", bas: "#FFD2C4", sol: "#FFE6B4", aurore: ["#FFE3A0", "#9FE4F0"] }, { w: W, h: H, hx: 500, hy: 262, hr: 230, graine: 5 }),
      halo(500, 250, 176, { dents: 40, o: 0.5 }),
      dragon(742, 92, 0.42, { couleur: "#EAF0FF", ombre: "#8FA8EC", o: 0.75, angle: -6 }),
      nuage(150, 210, 300, 60, { graine: 3, o: 0.75, s: 5 }) + nuage(820, 190, 280, 54, { graine: 9, o: 0.7, s: 5 }) + nuage(560, 318, 420, 40, { graine: 12, o: 0.6, s: 7 }),
    ),
    calque(
      "lointain",
      colline([[-20, 300], [70, 252], [130, 276], [210, 232], [300, 290], [420, 312], [560, 306], [660, 268], [740, 292], [830, 240], [910, 274], [980, 254]], "#A9B4F0", "#D9C6E8", 0.85, 1),
      colline([[-20, 340], [120, 320], [300, 336], [500, 326], [720, 338], [860, 316], [980, 330]], "#B7C4E8", "#BFD8D4", 0.95, 1.5),
      petite(330, 340, 0, 0.9) + petite(688, 341) + petite(724, 341) + volume(pave(676, 238, 60, 10, 2), LOIN, { rond: 2 }) + brisee(362, 341, 0, 0.88) + brisee(652, 340),
      nuage(480, 348, 900, 46, { graine: 6, o: 0.75, s: 9 }),
    ),
    calque(
      "plaine",
      colline([[-20, 372], [140, 356], [340, 366], [520, 360], [700, 368], [880, 352], [980, 362]], "#C6E6B4", "#58A492"),
      // la lumière rase coule au milieu de la plaine
      `<ellipse cx="500" cy="402" rx="330" ry="60" fill="${radial(500, 402, 330, [[0, "#FFF6C8", 0.85], [0.5, "#FFE9B0", 0.35], [1, "#FFE9B0", 0]], 0.18)}"/>`,
      forme(trace([[380, 540], [430, 450], [470, 400], [530, 400], [580, 450], [660, 540]]), lineaire(500, 392, 500, 540, [["0", "#FFF4D4"], [1, "#9FC9C0"]].map(([o, c]) => [Number(o), c])), 0.4, 12),
      forme(dalles, lineaire(500, 396, 470, 520, ["#FFF6DC", [0.4, "#D9DDEA"], [1, "#8FB2BE"]]), 0.62, 0.8),
      herbe(110, 384, 452, 3, "#F2F8C4", 0.55) + herbe(70, 392, 500, 8, "#2F7F86", 0.4),
    ),
    calque(
      "temple",
      forme(ellipse(170, 424, 210, 22) + ellipse(820, 430, 170, 18), PAL.ombre, 0.28, 9),
      volume(pave(18, 398, 300, 20, 4), MOYEN, { rond: 5, contre: 2.4 }) + volume(pave(-10, 414, 350, 24, 4), MAT.pierre, { rond: 6, contre: 3 }),
      grande(66, 400) + grande(140, 400) + grande(214, 400) + colonne(284, 400, 112, 34, { cassee: 0.9, mousse: 0.7, graine: 8 }),
      fronton(34, 180, 226, MAT.pierre),
      // lierre qui retombe du fronton
      [[54, 182, 60], [92, 182, 34], [178, 180, 46], [232, 180, 74]].map(([x, y, l]) => fil(`M${x} ${y}Q${x + 7} ${y + l * 0.5} ${x - 2} ${y + l}`, MAT.mousse[1], 3, 0.9) + forme(Array.from({ length: 6 }, (_, i) => ellipse(x + 3 + (i % 2 ? 5 : -4), y + (l * (i + 0.6)) / 6, 5, 3.6)).join(""), lineaire(x + 20, y, x - 20, y + l, [MAT.mousse[3], MAT.mousse[1]]))).join(""),
    ),
    calque(
      "arche",
      arbre(900, 420, 200, { graine: 4 }),
      colonne(772, 424, 150, 32, { cassee: 0.7, graine: 11, mousse: 0.6 }) + colonne(856, 430, 96, 32, { cassee: 0.5, graine: 14, mousse: 0.9 }),
      // tambours de colonne tombés
      place(700, 428, volume(pave(-34, -15, 68, 30, 5), MAT.pierre, { rond: 8, contre: 3, dedans: fil("M-34 -7H34M-34 1H34M-34 8H34", MAT.pierre[1], 2, 0.6) }) + volume(ellipse(34, 0, 9, 15), MOYEN, { rond: 4 }), -7),
      pierre([[806, 420], [842, 414], [848, 444], [802, 446]], { graine: 3, mousse: 0.8 }) + pierre([[330, 420], [366, 414], [374, 440], [326, 442]], { graine: 6, mousse: 0.7 }) + pierre([[368, 430], [392, 428], [396, 444], [366, 445]], { graine: 9 }),
    ),
    calque(
      "flottants",
      // les blocs que le temps a oubliés en l'air
      [[330, 150, 26, 14], [394, 98, 17, -20], [612, 78, 20, 18], [668, 168, 30, -10], [722, 236, 17, 24], [310, 232, 15, -14]].map(([x, y, r, t], i) => lueur(x, y + r * 0.9, r * 1.7, PAL.or, 0.7) + place(x, y, pierre([[-r, -r * 0.6], [r * 0.9, -r * 0.75], [r, r * 0.5], [-r * 0.8, r * 0.65]], { graine: i + 20, mousse: i % 2 ? 0.8 : 0 }), t)).join(""),
      poussiere(46, 31, (a) => [260 + 500 * a(), 90 + 330 * a(), 1.4], "#FFF1C0", 0.95),
    ),
    calque(
      "avant",
      nuage(90, 486, 420, 44, { graine: 15, o: 0.4, s: 12 }) + nuage(880, 492, 420, 44, { graine: 17, o: 0.4, s: 12 }),
      `<rect y="396" width="${W}" height="150" fill="${lineaire(0, 396, 0, 540, [[0, "#3B8C86", 0], [1, "#38609A", 0.6]])}"/>`,
      forme(Array.from({ length: 26 }, () => ellipse(h() * W, h.entre(452, 520), h.entre(1.4, 3))).join(""), "#FFF0B8", 0.8, 0.6),
    ),
  ];
}
