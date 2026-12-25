// Les archers-chasseurs : trois capuches, deux arcs, et le chien qui a déjà senti quelque chose.
import { vitrail, lisse, nuance, arc, meche, plis, rond, pose, capuche, plume, TRAIT } from "./style.mjs";
import { gonfalon, medaille, minois, rouageEmbleme } from "./bataillon.mjs";

const VERT = ["#B5EBB0", "#3FA66A", "#1F6B50"];
const MOUSSE = ["#DDE3A0", "#95A24E", "#5C6A30"];
const TERRE = ["#F0C48C", "#B97B43", "#7E4E2A"];

/** Le chien de tête : une oreille levée, une oreille qui tombe. */
function chien(L, x, y, s) {
  const p = (dd) => pose(dd, { x, y, s, r: -4 });
  const roux = ["#FFC58A", "#CC7A3E", "#8E4C28"];
  L.verre(p(lisse([[-66, 130, 1], [-54, 60], [-30, 30], [30, 30], [54, 60], [66, 130, 1]])), "lin", { plomb: 7, v: 0 });
  L.verre(p(lisse([[24, -52, 1], [44, -112, 1], [74, -60], [58, -14, 1]])), nuance(roux, -0.15), { plomb: 6, v: 1 });
  L.decoupe(
    p(lisse([[0, -70], [40, -60], [60, -22], [54, 22], [34, 58], [0, 74], [-34, 58], [-54, 22], [-60, -22], [-40, -60]])),
    (c) => {
      c.verre("M0 0L512 0L512 512L0 512Z", roux, { plomb: 0, v: 0 });
      c.verre(p("M-8 -90L10 -90L16 -6L34 20L44 90L-44 90L-34 20L-14 -6Z"), "lin", { plomb: 3, v: 0 });
    },
    { plomb: 7 },
  );
  L.verre(p(lisse([[-28, -62, 1], [-66, -60], [-88, -20], [-78, 28], [-58, 34, 1], [-54, -10]])), nuance(roux, -0.3), { plomb: 6, v: 0 });
  L.verre(p("M-18 14Q0 6 18 14Q18 30 0 36Q-18 30 -18 14Z"), ["#8A5E6A", "#573647", "#3C2436"], { plomb: 4, v: 0 });
  L.verre(p(lisse([[-12, 52, 1], [14, 52, 1], [14, 78], [0, 88], [-10, 76]])), "rose", { plomb: 3.5, v: 0 });
  const oeil = (k) => `<path d="${p(rond(k * 26, -14, 9.5, 11))}" fill="#3A2430"/><path d="${p(rond(k * 26 - 3, -18, 3.6))}" fill="#fff"/>`;
  L.peint(`${oeil(-1)}${oeil(1)}<path d="${p("M0 36L0 46M-26 46Q-14 58 0 47Q14 58 26 46")}" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/><path d="${p(rond(-7, 17, 4, 2.4))}" fill="#fff" opacity=".7"/>`);
}

export function archersChasseurs() {
  const d = vitrail();
  medaille(d.calque("fond"), { couleur: ["#FFF3B4", "#E8CB5E", "#B08A2E"], soleil: "#FFFDE8" });
  gonfalon(d.calque("cape"), {
    couleurs: [nuance(VERT, 0.05), "lin", nuance(VERT, -0.12)],
    embleme: (L, x, y) => {
      rouageEmbleme(L, x, y - 4, 24, "emeraude");
      L.verre(pose("M0 -24L9 -8L3 -8L3 20L-3 20L-3 -8L-9 -8Z", { x, y: y - 4 }), "givre", { plomb: 3, v: 0 });
    },
  });

  const corps = d.calque("corps");
  arc(corps, { x: 58, y: 300, r: 0, s: 1.02, miroir: true });
  arc(corps, { x: 454, y: 300, r: 0, s: 1.02 });

  const tetes = d.calque("tete");
  const personne = (opts, couleur) => minoisDansCapuche(tetes, opts, couleur);
  personne({ cle: "g", x: 132, y: 270, s: 0.54, r: -4, genre: "f", tourne: 0.12, peau: "halee", iris: "#5A7A2A", bouche: "calme", regard: [0.3, 0], sourcil: { couleur: "#5F3423", colere: 0.45 } }, MOUSSE);
  personne({ cle: "d", x: 382, y: 270, s: 0.54, r: 4, tourne: -0.1, peau: "noire", iris: "#7A4A22", bouche: "coin", sourcil: { couleur: "#2E2340", epais: 1.2, colere: 0.2 } }, TERRE);
  for (const [x, c] of [[128, MOUSSE], [386, TERRE]]) plis(tetes, lisse([[x - 92, 540, 1], [x - 84, 386], [x - 44, 330], [x, 340], [x + 44, 330], [x + 84, 386], [x + 92, 540, 1]]), [[[x - 12, 310], [x - 26, 440], [x - 22, 540]], [[x + 14, 310], [x + 30, 440], [x + 26, 540]]], [nuance(c, 0.12), nuance(c, -0.2), c], { sens: "droite" });
  const devant = () => plis(tetes, lisse([[152, 540, 1], [164, 394], [206, 330], [256, 342], [306, 330], [348, 394], [360, 540, 1]]), [[[236, 330], [214, 430], [218, 540]], [[276, 330], [300, 430], [294, 540]]], [VERT, nuance(VERT, -0.25), nuance(VERT, 0.1)], { sens: "droite" });
  const C = personne({ cle: "c", x: 256, y: 238, s: 0.62, tourne: 0.1, peau: "claire", iris: "#4F95DC", bouche: "narquois", sourcil: { couleur: "#8E5431", epais: 1.2, colere: 0.3 } }, VERT);
  devant();
  plume(d.calque("accessoire"), C.g(74, -96), C.g(120, -130), C.g(150, -196), 26, "lin", { bout: "corail", plomb: 4.5 });

  chien(d.calque("arme"), 256, 428, 0.9);
  return d.calques();
}

/** Un visage au fond d'une capuche, avec une frange. */
function minoisDansCapuche(L, opts, couleur) {
  const T = minois(muet(), opts);
  const cap = capuche(T, couleur, { pointe: -10 });
  cap.dos(L);
  minois(L, opts);
  for (const [a, b, c] of [[[-36, -100], [-60, -70], [-46, -40]], [[4, -106], [-20, -70], [-6, -44]], [[40, -98], [30, -68], [48, -38]]]) L.verre(T.G(meche(a, b, c, 38)), opts.sourcil.couleur === "#2E2340" ? "jais" : "brun", { plomb: 3.5, v: 0 });
  cap.devant(L);
  return T;
}
/** Un calque qui n'enregistre rien : il sert à connaître le repère d'une tête avant de la peindre. */
function muet() {
  const rien = new Proxy({ id: "x" }, { get: (o, k) => (k === "id" ? "x" : () => rien) });
  return rien;
}
