// Gaspard, colosse chauve à moustache rousse. Neuf encoches au bord du grand bouclier rond : neuf fois où il n'a pas
// reculé. Il a l'air terrible jusqu'à ce qu'il plisse les yeux.
import {
  CIELS, MAT, accroc, amas, bandage, constellation, cou, ellipse, etoile, fil, forme, lueur, meche, orbite, place, pli, poing, portrait, RAD,
  rivets, rouet, ruban, teinter, trace, visage, volume,
} from "../style.mjs";

const PEAU = teinter(MAT.peauClaire, "#F0A088", 0.22);
const ROUX = ["#6B2455", "#B0443E", "#E8743A", "#FFB060", "#FFE9A8"];
const ACIER = ["#3A4480", "#6076A4", "#9FB4C8", "#E0ECF4", "#FFFFFF"];
const PEINT = ["#2A3A78", "#3F6294", "#6F9CC0", "#B8DCEC", "#FFF4D8"];

function moustache() {
  const g = trace([[17, 46, 1], [2, 46], [-20, 52], [-40, 68], [-58, 66], [-68, 50, 1], [-68, 70], [-54, 86], [-30, 86], [-6, 74], [16, 62, 1]]);
  const d = trace([[17, 46, 1], [30, 46], [46, 54], [58, 68], [70, 64], [78, 50, 1], [80, 68], [68, 84], [50, 84], [32, 74], [16, 62, 1]]);
  const poils = (s, x) => [[0, 0], [1, 5], [2, 10]].map(([k, dy]) => ruban([[17 + s * 4, 50 + dy], [x + s * (14 - k * 3), 60 + dy * 0.8], [x + s * 30, 76 - k * 3]], [0, 2.6, 0])).join("");
  return (
    forme(trace([[-60, 62], [16, 60], [72, 62], [52, 92], [16, 84], [-34, 94]]), PEAU[0], 0.5, 5) +
    volume(g, ROUX, { rond: 9, contre: 3, dedans: forme(poils(-1, -10), ROUX[3], 0.8, 0.5) + forme(ruban([[8, 56], [-22, 66], [-44, 80]], [0, 3, 0]), ROUX[0], 0.5, 0.6) }) +
    volume(d, ROUX, { rond: 8, contre: 3, dedans: forme(poils(1, 26), ROUX[4], 0.8, 0.5) + forme(ruban([[24, 56], [42, 68], [58, 78]], [0, 3, 0]), ROUX[0], 0.5, 0.6) })
  );
}

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 0.55,
    machoire: 1.24,
    menton: 2,
    touches: 1,
    ombreFront: 0,
    morpho: { lacet: -1, pommettes: 1.1, front: 0.95, chauve: 1, hoche: 1 },
    yeux: { iris: "#5FA8D8", w: 16.5, h: 9.4, ouvert: wounded ? [0.24, 0.7] : [0.74, 0.8], regard: [-2, 0.2], cils: 0, plisse: wounded ? [0.5, 0.4] : [0.75, 0.7], cerne: wounded ? 0.8 : 0.35 },
    sourcils: { couleur: "#C2552F", epais: 10.5, leve: wounded ? [-3, 0] : [-1, 2.6], fronce: wounded ? [3, 1] : [1.2, -0.8], arque: [0, 0.3], poils: 1, ride: 0.4 },
    nez: { large: 1.4, long: 2, devie: 3, rouge: 0.9 },
    bouche: { sourire: wounded ? 0 : 0.8, coins: [0, 0], levre: 0.4, y: 11 },
    rire: wounded ? 0.3 : 1,
    joues: 1,
  });
  return (
    v.peau +
    // le crâne luit ; une couture ancienne au-dessus de l'oreille
    forme(trace([[-6, -100], [28, -92], [40, -74], [16, -78], [-12, -86]]), "#FFFFFF", 0.75, 3) + forme(ruban([[-66, -66], [-54, -52], [-50, -36]], [0, 3, 0]), PEAU[0], 0.6, 0.6) + fil("M-68 -56l10 -5M-61 -46l11 -4", PEAU[0], 1.6, 0.6) +
    v.traits + moustache() + rouet(-72, 33, 9, 8)
  );
}

/** Le bouclier : planches peintes, cercle de fer à neuf encoches, umbo-rouage. Centre en (0,0), rayon r. */
function bouclier(r) {
  const encoches = [200, 222, 246, 268, 291, 316, 338, 2, 24].map((a) => a * RAD);
  const tour = Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * Math.PI * 2;
    return [Math.cos(t) * r, Math.sin(t) * r];
  });
  // le bord est entamé : à chaque encoche, un V jusqu'au bois
  const pts = [];
  for (const p of tour) {
    const t = Math.atan2(p[1], p[0]);
    if (!encoches.some((e) => Math.abs(Math.atan2(Math.sin(t - e), Math.cos(t - e))) < 0.085)) pts.push([t < -0.001 ? t + Math.PI * 2 : t, p]);
  }
  for (const e of encoches) for (const [de, q] of [[-0.062, 1], [0.012, 0.86], [0.07, 1]]) pts.push([(e + de + Math.PI * 2) % (Math.PI * 2), [Math.cos(e + de) * r * q, Math.sin(e + de) * r * q, 1]]);
  const contour = trace(pts.sort((a, b) => a[0] - b[0]).map((p) => p[1]));
  const planches = [-0.6, -0.2, 0.2, 0.6].map((k) => `M${Math.round(k * r)} ${-r}V${r}`).join("");
  const quart = (a) => `M0 0L${Math.cos(a) * r} ${Math.sin(a) * r}A${r} ${r} 0 0 1 ${Math.cos(a + Math.PI / 2) * r} ${Math.sin(a + Math.PI / 2) * r}Z`;
  const dansLeCercle = ellipse(0, 0, r * 0.83);
  return (
    volume(contour, ACIER, { rond: 13, contre: 5 }) +
    volume(dansLeCercle, PEINT, { rond: 15, contre: 2.4, dedans: forme(quart(0.3) + quart(0.3 + Math.PI), "#F4EADB", 0.92) + fil(planches, PEINT[0], 2.6, 0.4) + fil("M-70 -40L-30 -12M-62 -30L-40 -14M46 52L84 74M30 -84L40 -52", PEINT[0], 3, 0.45) + forme(ellipse(0, 6, r * 0.42), PEINT[0], 0.5, 9) }) +
    rivets(Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236 + 0.12) * r * 0.9, Math.sin(i * 0.5236 + 0.12) * r * 0.9]), 4.2) +
    volume(ellipse(0, 0, r * 0.33), ACIER, { rond: 12, contre: 4 }) + rouet(0, 0, r * 0.25, 14) + volume(ellipse(0, 0, r * 0.12), MAT.laiton, { rond: 6, contre: 2.6 })
  );
}

export function veteran_bouclier({ wounded = false } = {}) {
  const CHEMISE = ["#4A2A62", "#7C4660", "#B0705E", "#E2AA7E", "#FFEABF"];
  return portrait(
    {
      ciel: CIELS.ardoise,
      graine: 91,
      centre: [276, 186],
      angle: 3,
      ech: 0.92,
      rayon: 180,
      decor: orbite(256, 250, 240, 78, -14, [[18, 13, 10], [330, -7]], { couleur: "#FFE2B4" }) + constellation([[74, 92, 1.1], [110, 130, 0.8], [66, 150, 0.9]], [[0, 1], [1, 2]], "#FFF0D0"),
      corps:
        // des épaules qui débordent du cadre
        volume(trace([[214, 292], [150, 306], [70, 336], [16, 400], [0, 540], [512, 540], [506, 410], [466, 340], [390, 304], [330, 290]]), CHEMISE, { rond: 28, contre: 6, dedans: [[[380, 330], [404, 420], [390, 540]], [[440, 350], [460, 430], [452, 540]], [[318, 340], [326, 430], [316, 540]]].map((p) => pli(p, 22, CHEMISE)).join("") }) +
        place(276, 186, cou(PEAU, { large: 62, bas: 132 }), 2, 0.95),
      tenue:
        volume(trace([[196, 292, 1], [232, 324], [280, 336], [328, 322], [356, 288, 1], [382, 310], [344, 356], [280, 376], [212, 358], [170, 312]]), MAT.cuir, { rond: 11, contre: 4 }) + rivets([[204, 322], [240, 346], [286, 356], [332, 342], [362, 314]], 4.4) +
        volume(ruban([[420, 318], [440, 380], [430, 470]], [40, 42, 38]), MAT.cuir, { rond: 8, contre: 3 }) + rivets([[430, 340], [438, 384], [434, 430]], 5) + (wounded ? accroc(372, 396, 15, "#F0D8D0", 4) : ""),
      tete: tete({ wounded }),
      arme: place(170, 430, (wounded ? "" : lueur(20, -20, 200, "#EAF6FF", 0.35)) + bouclier(148), -8) +
        // l'avant-bras et le poing qui tiennent le bord
        volume(ruban([[540, 560], [450, 520], [356, 456]], [110, 88, 62]), PEAU, { rond: 16, contre: 5, dedans: amas([[[430, 500], [420, 492], [414, 488], [404, 486], 4], [[450, 516], [442, 506], [434, 502], [426, 500], 4], [[412, 512], [402, 504], [396, 500], [388, 500], 4]].map((m) => meche(...m)).join(""), ROUX[2], 0.7, 0.5) }) + volume(ruban([[402, 520], [420, 486], [442, 456]], [26, 28, 26]), MAT.cuir, { rond: 7, contre: 3 }) +
        place(320, 432, poing(0, 0, PEAU, { cote: -1, ech: 1.26 }), -10),
      eclat: etoile(262, 330, 13, "#FFFFFF"),
      blessure: bandage({ pansement: [-46, 30] }),
    },
    { wounded },
  );
}
