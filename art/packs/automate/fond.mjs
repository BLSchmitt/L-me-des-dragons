// Fond d'écran : ciel de velours, grands rouages à peine dessinés, dragon d'horlogerie au loin.
import { aplat, bille, boite, cercle, courbe, dessin, eclat, ellipse, flou, fuseau, g, halo, lin, nuage, piece, plafond, roue, serie, trait } from "./style.mjs";

const GR = "#4d5796";
export const backdrop = dessin(() => {
  const etoiles = [[92, 210, 9], [214, 120, 6], [330, 262, 8], [468, 96, 7], [600, 214, 9], [664, 372, 6], [70, 420, 6], [540, 340, 5], [396, 150, 5], [150, 330, 5]];
  const ailes = (q) => piece(courbe([[0, 0], [q * 34, -92], [q * 118, -128], [q * 168, -70], [q * 122, -76], [q * 112, -34], [q * 74, -48], [q * 56, -8]], true, 1 / 10), "#5d67a6", 5) + [[34, -92, 118, -128], [30, -70, 112, -34], [30, -60, 74, -48]].map(([a, b, c, d]) => trait(`M0 0Q${q * a} ${b} ${q * c} ${d}`, "#7480b4", 3.4, 0.55)).join("");
  const dragon = g(ailes(-1) + ailes(1) + piece(fuseau([[-10, 20], [-60, 62], [-130, 60], [-176, 96], [-150, 120], [-140, 104]], [20, 17, 12, 8, 4, 1], 34), "#5a64a2", 4) + piece(ellipse(6, 12, 42, 26), "#5d67a6", 5) + piece(fuseau([[30, 4], [70, -20], [84, -62], [112, -76]], [19, 14, 11, 12], 24), "#5d67a6", 4) + piece(courbe([[98, -92], [122, -96], [164, -72], [160, -60], [120, -56], [100, -64]], true), "#626cab", 4) + piece("M108 -90L92 -118L122 -96Z", "#626cab", 2) + aplat(cercle(126, -78, 4.4), "#8d95bd", 0.9) + trait(cercle(6, 12, 17), "#7480b4", 3, 0.6) + aplat(roue(6, 12, 13, 9, 4), "#7480b4", 0.5), { x: 356, y: 660, s: 1.12, r: -7 });
  const calques = [
    { id: "ciel", svg: `<rect width="720" height="1440" fill="${lin([[0, "#252b5e"], [0.32, "#323a78"], [0.52, "#434b8c"], [0.7, "#363d7c"], [1, "#20264f"]], 0, 0, 0.06, 1)}"/>` + serie(9, (i) => aplat(`M${i * 90 - 20} 0C${i * 90 + 14} 420 ${i * 90 - 40} 900 ${i * 90 + 6} 1440H${i * 90 + 34}C${i * 90 + 4} 900 ${i * 90 + 52} 420 ${i * 90 + 12} 0Z`, i % 2 ? "#5b66a6" : "#161b42", 0.13)) },
    { id: "rouages", svg: `<g opacity=".4">` + [[600, 560, 300, 9], [70, 830, 210, 3], [388, 1010, 130, 0], [36, 160, 150, 5], [700, 1300, 210, 8]].map(([x, y, r, a]) => piece(roue(x, y, r, Math.round(r / 9), 6, r * 0.09, a), GR, 7) + trait(cercle(x, y, r * 0.8), "#6d78ae", 2, 0.6)).join("") + "</g>" + halo(360, 640, 300, "#6873ad", 0.42) },
    { id: "astres", svg: `<g opacity=".62">` + etoiles.map(([x, y, r]) => trait(`M${x} 0V${y - r}`, "#7580b4", 1.2, 0.5) + eclat(x, y, r, "#8b95c4")).join("") + trait("M196 0V430M236 0V430", "#7580b4", 1.4, 0.5) + "</g>" },
    { id: "dragon", svg: `<g opacity=".8">` + trait("M300 0V600M420 0V590", "#7580b4", 1.4, 0.4) + dragon + "</g>" },
    { id: "nuages", svg: `<g opacity=".62">` + nuage(214, 470, 1.25, "#525c9b", 8) + nuage(610, 806, 1.7, "#4e5897", 9) + nuage(110, 842, 1.9, "#4a5391", 9) + nuage(380, 880, 2.3, "#454e8b", 10) + nuage(650, 936, 2, "#414a85", 10) + nuage(70, 960, 2.1, "#3e467f", 10) + "</g>" },
    // Tambour de boîte à musique, tout en bas, presque éteint.
    { id: "tambour", svg: `<g opacity=".42">` + piece(boite(-30, 1236, 780, 150, 40), "#3b4380", 12) + serie(6, (l) => serie(13, (i) => ((i * 5 + l * 3) % 4 ? "" : bille(20 + i * 57, 1260 + l * 21, 5, "#5a64a0")))) + serie(18, (i) => piece(boite(i * 41 - 6, 1180, 26, 66 - Math.abs(i - 9) * 2, 5), "#464f8e", 3)) + "</g>" + `<rect y="1050" width="720" height="390" fill="${lin([[0, "#20264f", 0], [1, "#1c2148", 0.75]], 0, 0, 0, 1)}"/>` },
  ];
  return calques.map(({ id, svg }) => ({ id, svg: `<g filter="${plafond()}">${svg}</g>` }));
});
