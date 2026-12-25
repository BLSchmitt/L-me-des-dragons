// Les cimes bleues : une averse passe, le soleil est déjà revenu et l'arc-en-ciel aussi. Sur l'alpage, un refuge fume ;
// l'une des montagnes, si l'on regarde bien, est un dragon qui dort.
import { MAT, alea, calque, ciel, CIELS, ellipse, fil, forme, lineaire, nuage, nuee, pave, pierre, place, poussiere, relief, rouet, ruban, touche, trace, vapeur } from "../style.mjs";
import { H, W, clairiere, colline, herbe, sapin, voile } from "./atelier.mjs";

/** Cime : contour [x, y] de gauche à droite, face au soleil à droite, neige en haut. */
function cime(pts, base, [clair, sombre], neige = 0.4) {
  const sommet = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  const [g, d] = [pts[0], pts.at(-1)];
  const h = base - sommet[1];
  const contour = trace([...pts.map(([x, y]) => [x, y, 1]), [d[0], base, 1], [g[0], base, 1]]);
  const v = (dx, k) => [sommet[0] + dx * h, sommet[1] + k * h, 1];
  return (
    forme(contour, lineaire(sommet[0] + h * 0.5, sommet[1], sommet[0] - h * 0.1, base, [clair, [1, "#B4D2F0"]])) +
    forme(trace([[sommet[0], sommet[1], 1], ...pts.filter((p) => p[0] < sommet[0]).reverse().map(([x, y]) => [x, y, 1]), [g[0], base, 1], [sommet[0] - h * 0.06, base, 1], v(0.06, 0.72), v(-0.05, 0.5), v(0.05, 0.28)]), lineaire(sommet[0], sommet[1], sommet[0] - h * 0.2, base, [sombre, [1, "#A9C4EA"]]), 0.95) +
    (neige ? touche(trace([v(0, 0), v(0.13, 0.2), v(0.21, neige * 0.86), v(0.12, neige * 0.7), v(0.07, neige), v(0.01, neige * 0.7), v(-0.06, neige * 0.96), v(-0.1, neige * 0.66), v(-0.17, neige * 0.8), v(-0.11, 0.2)]), ["#8FA6E8", "#B9CDF8", "#EAF2FF", "#FFFFFF", "#FFFFFF"]) : "")
  );
}

export function montagnes() {
  const a = alea(5);
  const pin = sapin(["#23507C", "#2F7F86", "#5AB08C", "#B4E6A4", "#FFF6C4"]);
  const pinLoin = sapin(["#4A78B0", "#5F9CBC", "#86C4C4", "#C4EAD4", "#FFFFFF"]);
  const arcs = ["#FF8FA6", "#FFC27A", "#FFF09A", "#9FEBB0", "#8FD0FF", "#C4A4FF"];
  const pluie = (n, x1, x2, y1, y2, o) => fil(Array.from({ length: n }, () => { const [x, y, l] = [a.entre(x1, x2), a.entre(y1, y2), a.entre(16, 34)]; return `M${Math.round(x)} ${Math.round(y)}l${Math.round(-l * 0.3)} ${Math.round(l)}`; }).join(""), "#F0FAFF", 1.8, o);
  return [
    calque(
      "fond",
      ciel({ ...CIELS.pluie, haut: "#4A78D8", milieu: "#7FB8F0", bas: "#D4F0F8", sol: "#FFF2D8", halo: "#FFFFF0", halo2: "#FFF4CC", halo3: "#CDEBFF", aurore: ["#E4F8FF", "#A8D4FF"] }, { w: W, h: H, hx: 770, hy: 96, hr: 120, graine: 9 }),
      // l'arc-en-ciel
      `<g opacity=".62" filter="blur(1.6px)">${arcs.map((c, i) => `<circle cx="410" cy="400" r="${330 - i * 11}" fill="none" stroke="${c}" stroke-width="12"/>`).join("")}</g>`,
    ),
    calque(
      "cimes",
      cime([[-60, 330], [30, 210], [96, 250], [170, 150], [226, 214], [270, 196], [340, 300], [400, 340]], 400, ["#8DB4EC", "#5C80D4"]),
      cime([[560, 340], [650, 230], [700, 262], [790, 168], [856, 232], [900, 206], [1000, 320]], 400, ["#98BEF0", "#668AD8"]),
      nuage(480, 352, 900, 40, { graine: 5, o: 0.75, s: 8 }),
      cime([[300, 390], [392, 238], [430, 262], [506, 116], [560, 196], [596, 178], [690, 340], [740, 390]], 420, ["#7AA4E8", "#3F60C4"], 0.46),
    ),
    calque(
      "dragon",
      // la crête de gauche : un dragon endormi, le museau sur les pattes
      colline([[-30, 316], [40, 300], [90, 288], [140, 296], [190, 318], [240, 330], [300, 356], [420, 384], [620, 384], [760, 350], [860, 330], [990, 300]], ["#7FB6D8", [0.4, "#6FB4B4"]], [[1, "#4E9A92"]]),
      relief(trace([[-30, 330, 1], [-20, 262], [24, 226], [40, 206, 1], [54, 222], [74, 196, 1], [90, 218], [114, 198, 1], [126, 226], [152, 214, 1], [160, 242], [196, 258], [214, 250, 1], [222, 272], [250, 286], [278, 306], [296, 322], [276, 334], [228, 334], [170, 344], [60, 356, 1], [-30, 360, 1]]), ["#2F4FB0", "#4676C4", "#6FA6DA", "#B4DCEC", "#FFF6D0"], { rond: 14, contre: 5, dedans: fil("M216 296Q228 303 242 298M262 322Q276 326 288 322", "#3F62B8", 4, 0.7) + forme(ellipse(280, 312, 3.4), "#3F62B8", 0.7) + forme(ruban([[30, 260], [90, 246], [170, 270]], [4, 16, 4]), "#FFFFFF", 0.4, 5) }),
      forme([[60, 212, 12], [112, 206, 14], [30, 224, 10], [158, 226, 10]].map(([x, y, r]) => ellipse(x, y, r * 1.6, r * 0.6)).join(""), "#FFFFFF", 0.85, 1.6),
      vapeur(300, 300, 40, { graine: 6, o: 0.8 }),
    ),
    calque(
      "forets",
      [[318, 372, 0.44], [342, 378, 0.5], [366, 380, 0.4], [636, 380, 0.42], [662, 376, 0.52], [688, 370, 0.46], [712, 364, 0.4], [400, 386, 0.32], [612, 386, 0.32]].map(([x, y, k]) => pinLoin(x, y, 0, k)).join(""),
      nuage(230, 372, 420, 34, { graine: 11, o: 0.8, s: 8 }) + nuage(800, 366, 380, 34, { graine: 14, o: 0.8, s: 8 }),
      // cascade qui descend du glacier
      forme(ruban([[476, 292], [472, 316], [466, 332], [468, 360], [462, 400]], [2, 5, 9, 12, 22]), "#FFFFFF", 0.9, 1.2), forme(ellipse(464, 398, 44, 8), "#FFFFFF", 0.85, 6),
    ),
    calque(
      "alpage",
      colline([[-30, 404], [120, 390], [280, 398], [430, 406], [540, 404], [700, 394], [860, 384], [990, 394]], ["#D4F0A4", [0.3, "#86CC9A"]], [[1, "#3F82A4"]]), fil("M0 401Q120 388 280 398T540 404T860 384T960 391", "#FBFFD4", 3.4, 0.9, 1.2), clairiere(490, 440, 330, "#FBFFD0", 0.8),
      // sentier
      forme(trace([[470, 404], [500, 404], [520, 430], [470, 462], [520, 500], [560, 560, 1], [380, 560, 1], [420, 500], [400, 460], [470, 430]]), "#FFF4D0", 0.55, 4),
      herbe(130, 404, 520, 3, "#F2FFC0", 0.6) + herbe(70, 404, 500, 8, "#2F7F86", 0.4),
    ),
    calque(
      "refuge",
      forme(ellipse(836, 408, 130, 12), "#1F4A7C", 0.3, 7),
      relief(pave(780, 340, 112, 66, 3), MAT.bois, { rond: 8, contre: 3, dedans: fil("M780 354H892M780 370H892M780 386H892", MAT.bois[0], 2.6, 0.4) }) + touche(pave(800, 358, 26, 24, 2) + pave(858, 358, 26, 48, 2), MAT.cuir) + forme(pave(803, 361, 20, 18, 1), "#FFE58A") + fil("M813 361v18M803 370h20", MAT.bois[1], 2) +
        touche(pave(866, 282, 16, 36, 2), MAT.pierre) + relief(trace([[762, 348, 1], [800, 300, 1], [876, 300, 1], [912, 348, 1]]), ["#3F3A8E", "#5F62B0", "#8F98D4", "#CBD4F4", "#FFFFFF"], { rond: 7, contre: 3 }) + vapeur(874, 278, 80, { graine: 2, o: 0.75 }) + rouet(838, 322, 11, 9),
      pin(730, 408, 0, 0.92) + pin(938, 414, 0, 1.5) + pin(700, 404, 0, 0.66) + pin(56, 420, 0, 1.7) + pin(116, 414, 0, 1.2) + pin(14, 424, 0, 1.3) + pin(178, 408, 0, 0.8),
      pierre([[262, 402], [306, 398], [314, 424], [256, 426]], { graine: 4, mousse: 0.7 }) + pierre([[310, 412], [334, 410], [338, 426], [306, 427]], { graine: 7, mousse: 0.4 }),
      // fleurs
      [[210, 440], [240, 452], [330, 448], [640, 438], [676, 452], [760, 444], [890, 450], [130, 456], [600, 460], [380, 470]].map(([x, y], i) => place(x, y, fil("M0 0v-11", "#2F7F86", 2) + forme(ellipse(0, -13, 4.6) + ellipse(-5, -10, 3.4) + ellipse(5, -10, 3.4), ["#FF9EC4", "#FFFFFF", "#FFD25E", "#C4A4FF"][i % 4]) + forme(ellipse(0, -11, 2), "#FFF6C0"), 0, 1.1)).join(""),
    ),
    calque(
      "pluie",
      nuee([[40, 30, 46], [100, 16, 54], [170, 26, 46], [230, 12, 40], [-10, 14, 44]], ["#6A7CC4", "#93A6E0", "#C0D0F4", "#EEF4FF", "#FFFFFF"], { o: 0.95 }), nuee([[900, 6, 40], [950, 20, 46], [850, 0, 34]], ["#7A8CD0", "#A3B6E8", "#CBDAF8", "#F4F8FF", "#FFFFFF"], { o: 0.95 }),
      pluie(80, 0, 360, 60, 420, 0.6), pluie(60, 340, 980, 40, 420, 0.4), voile("#2F62A0", 0.5, 430), poussiere(34, 21, (h) => [h() * W, 200 + 300 * h(), 1.3], "#FFFFFF", 0.95),
    ),
  ];
}
