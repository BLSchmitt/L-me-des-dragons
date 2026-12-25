// Isaure, œil de faucon : sa troupe est restée dans la neige d'un col. Trois lentilles, pour ne plus jamais voir trop tard.
import {
  vitrail, rosace, blesser, tete, crins, lisse, nuance, ruban, rond, rivets, arc, tresse, meche, nuee, buste,
} from "./style.mjs";

const BLANC = ["#FFFFFF", "#E6EDF7", "#AFC0D8"];
const PETROLE = ["#8ED6DC", "#2B8E9E", "#1A5870"];

/** Une lentille cerclée de laiton, avec son reflet. */
function lentille(L, x, y, r, verre) {
  L.verre(rond(x, y, r), "laiton", { plomb: 5, v: 0 });
  L.verre(rond(x, y, r * 0.76), verre, { plomb: 3.5, v: 0 });
  L.peint(`<path d="M${x - r * 0.52} ${y - r * 0.02}Q${x - r * 0.44} ${y - r * 0.5} ${x + r * 0.06} ${y - r * 0.56}Q${x - r * 0.24} ${y - r * 0.3} ${x - r * 0.32} ${y + r * 0.06}Z" fill="#fff" opacity=".85"/>`);
}

export function isaure({ wounded = false } = {}) {
  const d = vitrail({ eteint: wounded });
  rosace(d.calque("fond"), { accent: ["#B9F0E6", "#6CCBBF", "#3AA39C"], soleil: "#DDFBEF", dehors: ["#A4EADD", "#4DB5AC", "#22767F"], heure: [-60, 66] });
  const T = tete({ x: 256, y: 208, s: 0.94, r: wounded ? 4 : -2, tourne: 0.17, genre: "f", large: 0.98, nez: "busque", peau: "mate" });

  const cape = d.calque("cape");
  arc(cape, { x: 76, y: 262, r: -12, s: 1.3, miroir: true, bois: "cuir" });
  // Masse de cheveux blancs dans le dos
  cape.verre(T.G(meche([-50, -60], [-128, -10], [-100, 150], 74)), nuance(BLANC, -0.16), { plomb: 5, v: 0 });
  cape.verre(T.G(meche([50, -60], [124, -20], [104, 130], 70)), nuance(BLANC, -0.1), { plomb: 5, v: 1 });

  const corps = d.calque("corps");
  buste(corps, { x: 262, y: 360, large: 156, couleur: PETROLE });
  T.cou(corps, { large: 32 });
  const tenue = d.calque("tenue");
  tenue.verre(ruban([166, 400], [250, 460], [330, 540], 24), "cuir", { plomb: 5, v: 0 });
  // Col de mouton retourné, pour les cols enneigés
  const laine = ["#FBE3C0", "#D9AC7C", "#A27650"];
  for (const [x, y, rx, ry, k, tour] of [[172, 388, 40, 30, -0.2, 0], [352, 388, 40, 30, -0.3, 30], [206, 412, 42, 32, 0.02, 20], [320, 412, 42, 32, -0.12, 10], [262, 426, 46, 34, 0.22, 40]]) nuee(tenue, x, y, rx, ry, nuance(laine, k), { bosses: 7, tour, plomb: 5.5 });
  tenue.verre(rond(262, 424, 16), "laiton", { plomb: 5, v: 0 });
  tenue.verre(rond(262, 424, 8.5), "turquoise", { plomb: 3, v: 0 });

  const L = d.calque("tete");
  T.nuque(L, nuance(BLANC, -0.3));
  T.oreilles(L);
  T.visage(L, { jeune: true });
  T.yeux(L, { iris: "#3E9C92", taille: 1.04, regard: [0.2, 0], ouverture: wounded ? [0.8, 0.42] : 0.86, cernes: wounded, sourcil: { couleur: "#A3B2C8", epais: 0.8, colere: wounded ? -0.4 : 0.15 } });
  T.bouche(L, { type: wounded ? "douleur" : "calme", large: 0.9 });

  const h = d.calque("cheveux");
  crins(
    h, T,
    [[-76, 40, 1], [-94, -10], [-96, -66], [-70, -116], [-18, -138], [36, -134], [80, -104], [96, -52], [92, 0], [76, 36, 1], [72, -14, 1], [54, -52], [14, -86, 1], [-28, -66], [-60, -36], [-71, 0, 1]],
    [[[-140, -30], [-96, -40], [-50, -30]], [[-120, -120], [-76, -88], [-40, -46]], [[-40, -170], [-34, -116], [-14, -70]], [[14, -170], [16, -120], [14, -70]], [[70, -160], [52, -108], [32, -60]], [[140, -80], [88, -66], [50, -36]]],
    [nuance(BLANC, -0.15), BLANC, nuance(BLANC, -0.08), BLANC, nuance(BLANC, -0.12), BLANC, nuance(BLANC, -0.2)],
  );
  // La grande tresse, ramenée sur l'épaule
  tresse(h, [T.g(96, 14), T.g(116, 84), T.g(98, 164), T.g(112, 262)], 50, BLANC, { perles: ["laiton", "turquoise", "laiton"] });

  // La lunette à trois lentilles, sur son bandeau de cuir
  const acc = d.calque("accessoire");
  acc.verre(T.G(lisse([[-92, -34, 1], [-60, -26], [-34, -22, 1], [-34, -8, 1], [-62, -12], [-93, -18, 1]])), "cuir", { plomb: 4, v: 0 });
  acc.verre(T.G(lisse([[-20, -30, 1], [30, -62], [86, -74, 1], [88, -60, 1], [34, -48], [-12, -18, 1]])), "cuir", { plomb: 4, v: 0 });
  const [ox, oy] = T.f(-34, -1);
  acc.verre(ruban([ox - 8, oy - 24], [ox - 34, oy - 54], [ox - 64, oy - 56], 8), "cuivre", { plomb: 4, v: 0 });
  acc.verre(ruban([ox - 26, oy + 8], [ox - 52, oy + 24], [ox - 70, oy + 14], 8), "cuivre", { plomb: 4, v: 0 });
  lentille(acc, ox - 66, oy - 54, 21, "miel");
  lentille(acc, ox - 74, oy + 6, 17, "corail");
  lentille(acc, ox, oy, 38, "turquoise");
  acc.peint(`<circle cx="${ox + 3}" cy="${oy + 1}" r="11" fill="#1D5E68" opacity=".75"/><circle cx="${ox + 3}" cy="${oy + 1}" r="5" fill="#123A48"/><circle cx="${ox - 2}" cy="${oy - 4}" r="3.4" fill="#fff"/>`);
  rivets(acc, [[ox - 24, oy - 24], [ox + 24, oy - 24], [ox + 24, oy + 24], [ox - 24, oy + 24]], { r: 4, couleur: "soleil" });

  if (wounded) blesser(d, T, [[[512, 330], [470, 352], [446, 398], [410, 418], [396, 470], [360, 512]], [[446, 398], [456, 450], [430, 512]]], { pansement: false, toile: ["#FFE7B4", "#E2BA78", "#B48648"] });
  return d.calques();
}
