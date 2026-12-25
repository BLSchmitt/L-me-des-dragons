// Le fond de l'interface : la Cité-vapeur au crépuscule, tout en bleus sourds.
import { G, angles, gouache, lavis, masse, panache, pose, rouage, tuyau, vapeur, vers } from "./style.mjs";
import { atelier, cheminee, pont, verriere } from "./machines.mjs";

const N = ["#1c2650", "#26335f", "#334474", "#41568a", "#52699a"];
const ton = (g, c, t) => vers(g, c, t);
const NUEE = ["#2c3a6c", "#364779", "#435689", "#516697", "#5f74a4"];

export const backdrop = () => {
  const L = "#3a4d80";
  const cuivre = ton(["#4a3a58", "#5f4a62", "#7a5c68", "#8c6e74", "#9a7f80"], "#3a4a7a", 0.4);
  const mur = (t) => ton(["#1d2850", "#27345f", "#33426f", "#435481", "#566a94"], L, t);
  const op = { fume: 0 };
  let s = pose(() => rouage(0, 0, 250, { dents: 30, trous: 7, g: ton(N, "#3c5084", 0.55), tourne: 0.1 }), { x: 560, y: 560 }) + pose(() => rouage(0, 0, 120, { dents: 16, trous: 5, g: ton(N, "#3c5084", 0.5) }), { x: 232, y: 720 });
  s += vapeur([[30, 740, 50], [80, 716, 44], [130, 748, 46], [180, 772, 38], [226, 784, 30], [690, 770, 56], [640, 748, 44], [590, 790, 46], [540, 804, 36], [490, 812, 30]], { g: NUEE, voile: 0, o: 0.55 });
  // Dirigeable lointain.
  s += pose(() => masse([[-74, 0], [-46, -24], [10, -28], [62, -12], [78, 0], [62, 12], [10, 26], [-46, 22]], ton(NUEE, "#6a7aa8", 0.25), { sens: 0 }) + tuyau([[-22, 34], [24, 34]], 7, cuivre, { droit: 1 }), { x: 214, y: 500 });
  // La ville, par plans ; le tiers bas reste calme.
  [[-10, 860, 110], [90, 830, 90], [190, 870, 110], [470, 850, 100], [570, 820, 90], [660, 860, 100]].forEach(([x, y, w], i) => { s += atelier(x, y, w, 300, mur(0.6), { toit: ["pignon", "scie"][i % 2], fenetres: [3, 4], vitre: "#5c679a" }); });
  s += [[60, 720, 26, 170], [330, 740, 24, 180], [610, 690, 28, 170]].map(([x, y, w, h], i) => cheminee(x, y, w, h, cuivre, { ...op, s: i, bague: ton(G.laiton, "#4a5680", 0.72) }) + panache(x, y - 10, 5, 17, { g: NUEE, voile: 0, o: 0.7, graine: i + 2, dx: 12, dy: -30 })).join("");
  s += verriere(280, 850, 180, 140, { fer: ton(G.sarcelle, "#33487c", 0.72), verre: ["#3a5a86", "#456a92", "#50789a"], n: 7, o: 0.55 }) + pont(-20, 990, 760, 90, ton(cuivre, "#33426f", 0.35), { n: 14 });
  s += masse(angles([[-20, 1000], [740, 1000], [740, 1460], [-20, 1460]]), ["#1c2650", "#222e5a", "#2a3866", "#334474", "#3c4f80"], { plat: 1, sens: 1, w: 26, l: 150, contraste: 0.55, val: -0.12, jeu: 0.05 }) + vapeur([[50, 1040, 34], [90, 1024, 28], [130, 1044, 30], [170, 1052, 22], [620, 1040, 36], [662, 1026, 28], [576, 1046, 28], [540, 1056, 20]], { g: NUEE, voile: 0, o: 0.5 });
  return [
    { id: "fond", svg: gouache("g-fond", lavis({ x: -10, y: -10, w: 740, h: 1460 }, (u, v) => 0.9 - Math.hypot((u - 0.55) * 0.9, (v - 0.44) * 1.75), ["#1b2550", "#26356a", "#344a80", "#465f94", "#5a70a0"], { t: 34, l: 140, sens: (u, v) => (Math.atan2((v - 0.44) * 2, u - 0.55) * 180) / Math.PI + 90, jeu: 0.04 }), { tremble: 8, strie: 0.06 }) },
    { id: "corps", svg: gouache("g-corps", s, { tremble: 6, strie: 0.07, graine: 5 }) },
    // Un voile bleu rassemble tout et plafonne les clairs.
    { id: "eclat", defs: `<linearGradient id="f-v" x2="0" y2="1"><stop offset="0" stop-color="#1c2752" stop-opacity=".55"/><stop offset=".3" stop-color="#2c3d70" stop-opacity=".2"/><stop offset=".6" stop-color="#2c3d70" stop-opacity=".25"/><stop offset="1" stop-color="#18224a" stop-opacity=".7"/></linearGradient>`, svg: `<rect width="720" height="1440" fill="url(#f-v)"/>` },
  ];
};
