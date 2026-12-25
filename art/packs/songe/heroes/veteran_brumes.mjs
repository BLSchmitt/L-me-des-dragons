// Anselme, souffleur de verre : il enferme la brume dans des fioles et raconte qu'elle lui répond. Barbe tressée
// jusqu'à la ceinture, turban bleu nuit, canne de souffleur où grossit une bulle pleine de nuages.
import {
  CIELS, MAT, accroc, amas, bandage, barbe, constellation, cou, decoupe, ellipse, etoile, fil, fiole, forme, gelule, lueur, meche, motif, nuee, orbite, pave, place, pli,
  poing, portrait, poussiere, radial, rivets, ronde, rouet, ruban, trace, tresse, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauBrune;
const NEIGE = ["#46689C", "#86A8CC", "#D6E8F2", "#FFFFFF", "#FFFFFF"];
const PETROLE = ["#151A58", "#1F4080", "#2C6CA6", "#74BEDE", "#FFF0CC"];
const TABLIER = ["#3E2A5E", "#6A4660", "#A06E64", "#D8A584", "#FFE8C0"];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 0.95,
    machoire: 1.08,
    menton: 0,
    touches: 1,
    ombreFront: 0.8,
    morpho: { lacet: 0, hoche: 0, pommettes: 1.08 },
    yeux: { iris: "#7FD8EC", w: 18, h: 9.4, ouvert: wounded ? [0.26, 0.6] : [0.66, 0.72], regard: [3.6, -1.6], cils: 0, plisse: [0.85, 0.8], tombe: 2, cerne: wounded ? 0.9 : 0.5 },
    sourcils: { couleur: "#E6F0F8", epais: 12, leve: wounded ? [0, -1] : [2.6, 4.4], fronce: wounded ? [2, 1.4] : [-0.4, -1.2], arque: [0.5, 0.8], poils: 1 },
    nez: { large: 1.24, long: 3, bosse: 3, rouge: 0.6 },
    bouche: { sourire: wounded ? 0 : 0.9, coins: wounded ? 0 : [1, 2.4], levre: 0.5, couleur: "#B2605E", y: 0, ouverte: wounded ? 0 : 0.16 },
    rire: wounded ? 0.3 : 1,
    joues: 0.9,
  });
  const boucles = (s) => [[[0, 0], [s * 16, 10], [s * 30, 30], [s * 44, 26], 13], [[0, 2], [s * 12, 16], [s * 22, 34], [s * 38, 40], 12]].map((m) => meche(...m.slice(0, 4).map(([x, y]) => [17 + x * 1.0, 50 + y * 0.9]), m[4])).join("");
  return v.peau + barbe(NEIGE, { long: 34, dense: 1, D: v.D, graine: 21, moustache: 1 }) + v.traits + amas(boucles(-1) + boucles(1), NEIGE[3], 1, 0.4) + forme(ruban([[14, 53], [-2, 60], [-14, 74]], [0, 2.4, 0]) + ruban([[20, 53], [34, 60], [46, 72]], [0, 2.4, 0]), NEIGE[1], 0.8, 0.6);
}

/** Le turban : quatre tours d'étoffe, une épingle de verre, un pan qui retombe. */
function turban() {
  const T = PETROLE;
  const tour = (pts, w) => volume(ruban(pts, w), T, { rond: 9, contre: 4, dedans: forme(ruban(pts.map(([x, y]) => [x, y + 5]), [0, 4, 4, 0]), T[0], 0.35, 2.4) });
  return (
    volume(ruban([[-78, -26], [-104, 14], [-98, 70], [-116, 118]], [20, 32, 34, 26]), T, { rond: 8, contre: 3, dedans: pli([[-88, -10], [-104, 40], [-104, 104]], 9, T) }) +
    volume(trace([[-88, -36], [-96, -84], [-66, -132], [-8, -150], [48, -134], [76, -92], [72, -44], [0, -56]]), T, { rond: 18, contre: 5 }) +
    tour([[-66, -110], [-20, -138], [34, -132], [70, -96]], [10, 34, 32, 12]) + tour([[-92, -66], [-46, -112], [16, -116], [74, -72]], [16, 34, 34, 16]) + tour([[74, -92], [30, -92], [-38, -66], [-88, -22]], [14, 34, 36, 24]) + tour([[-84, -48], [-34, -62], [26, -62], [72, -44]], [12, 26, 26, 14]) +
    rouet(16, -84, 19, 12) + forme(ellipse(16, -84, 9.5), ronde(0.65, 0.3, 0.8, ["#FFFFFF", [0.4, "#A6F0FF"], [1, "#3C86B4"]])) + lueur(16, -84, 26, "#B8F4FF", 0.8)
  );
}

/** Canne de souffleur, poing en (0,0) : au bout, une bulle où tourne un nuage. */
function canne() {
  const bulle = ellipse(0, -236, 56, 59);
  return (
    volume(pave(-5.5, -186, 11, 300, 4), MAT.acier, { rond: 3 }) + volume(gelule(0, -30, 0, -70, 17), MAT.cuir, { rond: 4 }) + volume(pave(-9, -190, 18, 20, 5), MAT.laiton, { rond: 4 }) +
    lueur(0, -236, 120, "#BFF6FF", 0.85) + forme(bulle, radial(18, -258, 104, [[0, "#FFFFFF", 0.75], [0.45, "#A8ECFA", 0.55], [0.85, "#4FB4E0", 0.75], [1, "#FFFFFF", 0.9]])) +
    decoupe(bulle, place(-300, -500, nuee([[270, 292, 21], [302, 304, 28], [332, 288, 19], [288, 270, 21], [314, 262, 16]], ["#3E7CC0", "#6FB4E0", "#CDEFFC", "#FFFFFF", "#FFFFFF"], { s: 1 })) + etoile(-16, -262, 9, "#FFFFFF")) +
    fil(ellipse(0, -236, 55, 58), "#FFFFFF", 2.6, 0.85) + forme(ruban([[-38, -240], [-32, -266], [-12, -282]], [0, 9, 0]), "#FFFFFF", 0.95, 0.6) + forme(ruban([[42, -216], [32, -196], [16, -186]], [0, 5, 0]), "#FFFFFF", 0.8, 0.6)
  );
}

/** Un ruban de brume qui s'enroule, en volutes inégales. */
const brume = (pts, l, o) => `<g opacity="${o}">${amas(ruban(pts, l.map((v) => v * 1.7)), "#EAFBFF", 0.5, 11)}${amas(ruban(pts.map(([x, y]) => [x + 3, y + 5]), l), "#8FD4EE", 0.55, 5)}${amas(ruban(pts, l.map((v) => v * 0.62)), "#FFFFFF", 0.95, 3)}</g>`;

export function veteran_brumes({ wounded = false } = {}) {
  const petite = motif(tresse([[0, 0], [-6, 36], [2, 72], [-2, 102]], 24, NEIGE, { perles: [0.86], metal: MAT.cuivre }));
  return portrait(
    {
      ciel: CIELS.brumes,
      graine: 131,
      centre: [238, 212],
      angle: 3,
      ech: 0.96,
      rayon: 178,
      decor: orbite(256, 262, 240, 82, -14, [[196, 13, 10], [150, -7]], { couleur: "#FFE9B0" }) + constellation([[66, 104, 1], [98, 66, 0.9]], [[0, 1]], "#FFFFFF"),
      cape: brume([[452, 252], [400, 296], [330, 268], [250, 290], [160, 262], [90, 300], [44, 290], [30, 340], [66, 366]], [3, 18, 30, 20, 36, 26, 34, 24, 4], 0.85),
      corps:
        volume(trace([[196, 326], [142, 346], [84, 378], [50, 446], [44, 540], [450, 540], [440, 446], [408, 380], [346, 346], [292, 326]]), PETROLE, { rond: 24, contre: 5, dedans: [[[110, 396], [92, 460], [94, 540]], [[384, 390], [402, 450], [396, 540]]].map((p) => pli(p, 19, PETROLE)).join("") }) + place(238, 212, cou(PEAU, { large: 44, bas: 130 }), 2),
      tenue:
        // tablier de cuir épais, bandoulière de fioles
        volume(trace([[166, 392, 1], [244, 408], [324, 390, 1], [350, 540, 1], [140, 540, 1]]), TABLIER, { rond: 14, contre: 4, dedans: fil("M178 406Q244 420 314 404L334 520M178 406L156 520", TABLIER[3], 1.8, 0.8) }) +
        volume(ruban([[142, 372], [168, 430], [212, 520]], [24, 24, 24]), MAT.cuir, { rond: 6 }) + volume(ruban([[352, 366], [330, 430], [300, 520]], [24, 24, 24]), MAT.cuir, { rond: 6 }) +
        fiole(136, 440, 66, "#7FE6F6", { angle: -14 }) + fiole(164, 492, 66, "#B9A6FF", { angle: -12 }) + fiole(346, 446, 62, "#9FF0D8", { angle: 13 }) + rivets([[146, 384], [348, 380]], 5) + (wounded ? accroc(92, 454, 14, "#D8F4FA", 3) : ""),
      tete: tete({ wounded }),
      cheveux:
        turban() +
        // la barbe tressée : une grosse natte, deux petites
        petite(-20, 104, 6) + petite(38, 104, -6) + tresse([[8, 98], [10, 150], [6, 200], [10, 246]], 42, NEIGE, { perles: [0.5, 0.92] }),
      arme:
        place(404, 432, canne(), 6) + volume(ruban([[494, 600], [468, 526], [420, 464]], [92, 76, 48]), PETROLE, { rond: 13, contre: 4 }) + volume(gelule(404, 492, 446, 454, 25), MAT.cuir, { rond: 6 }) + place(404, 434, poing(0, 0, PEAU, { cote: -1, ech: 1.02 }), 6),
      eclat: brume([[22, 384], [36, 430], [92, 440], [150, 478], [226, 474], [300, 500], [372, 484]], [3, 22, 30, 18, 28, 20, 4], 0.75) + poussiere(6, 9, (h) => [60 + 400 * h(), 300 + 180 * h(), 1.3], "#FFFFFF", 1) + etoile(446, 154, 12, "#FFFFFF"),
      blessure: bandage({ pansement: [-38, 34] }),
    },
    { wounded },
  );
}
