// Hermance, porte-étendard : la quarantaine, les cheveux ras, le menton levé. La hampe porte un anneau de laiton par
// camarade tombé ; l'étoffe, trouée, claque toujours derrière elle.
import {
  CIELS, MAT, accroc, bandage, constellation, cou, ellipse, etendard, etoile, fil, forme, gelule, lueur, orbite, pave, place, pli, poing, portrait,
  poussiere, rivets, rouage, rouet, ruban, trace, visage, volume,
} from "../style.mjs";

const PEAU = MAT.peauNoire;
const IVOIRE = ["#8A5E8E", "#D2A6A0", "#FFF0D2", "#FFFFFF", "#FFFFFF"];
const BRIQUE = ["#6A2050", "#B4424A", "#E2683E", "#FFA868", "#FFE6A8"];
const OCRE = ["#7A3A5A", "#C06A3E", "#F2A63E", "#FFD880", "#FFF6C8"];
const FER = ["#434A8A", "#6E7CB4", "#A6B4D6", "#E4ECF8", "#FFFFFF"];

function tete({ wounded }) {
  const v = visage({
    peau: PEAU,
    age: 0.4,
    machoire: 0.98,
    menton: 1,
    touches: 1,
    ombreFront: 0.25,
    morpho: { lacet: 4, hoche: -4, pommettes: 1.07, front: 0.96, chauve: 1 },
    yeux: { iris: "#A9683A", w: 19.5, h: 10.6, ouvert: wounded ? [0.32, 0.86] : [0.84, 0.94], regard: [4.4, -2.4], cils: 0.8, plisse: [0.32, 0.36], tombe: -1.4, cerne: wounded ? 0.8 : 0.3 },
    sourcils: { couleur: "#2A1838", epais: 6, leve: wounded ? [-1, 1] : [2.4, 4.4], fronce: wounded ? [3, 2] : [1, 0.2], arque: [0.9, 1.3], poils: 0.5 },
    nez: { large: 1.2, long: -2, bosse: -1 },
    bouche: { sourire: wounded ? -0.2 : 0.35, coins: wounded ? [-1, 1.4] : [1, 3.4], levre: 1.05, couleur: "#B24A5C", y: -1, large: 1.06 },
    rire: wounded ? 0.2 : [0.5, 0.7],
    joues: 0.55,
  });
  // cheveux ras : une ombre douce, une lisière nette à la tempe
  const ras = trace([[59, -46], [55, -74], [32, -103], [-8, -115], [-52, -104], [-80, -74], [-86, -34], [-88, -6], [-80, 14], [-73, -16], [-62, -18], [-54, -40], [-38, -60], [-6, -73], [30, -72], [50, -62]]);
  const grains = poussiere(110, 7, (h) => {
    const t = Math.PI * (1.02 + 0.92 * h());
    const q = 0.8 + 0.2 * h();
    return [-14 + Math.cos(t) * 74 * q, -26 + Math.sin(t) * 88 * q, 0.5];
  }, "#C99A7E", 0.5);
  return (
    v.peau + forme(ras, "#2B1A40", 0.9, 1.4) + forme(ruban([[52, -80], [28, -106], [-10, -112], [-46, -100]], [0, 9, 10, 0]), "#B08070", 0.6, 3) + grains + v.traits +
    // boucle d'oreille : un petit rouage, et la perle de son bataillon
    fil("M-71 24v9", MAT.laiton[3], 2.4) + rouet(-71, 43, 11, 9)
  );
}

export function veteran_porte_etendard({ wounded = false } = {}) {
  const [px, py] = [420, 44]; // haut de l'étoffe, sur la hampe
  const emblemes =
    // un grand soleil-rouage couleur brique, un ourlet de même, et deux pièces recousues au fil des campagnes
    rouage(130, 128, 47, 14, { mat: BRIQUE, trou: 0.62 }) + forme(ellipse(130, 128, 17), BRIQUE[2]) + forme(ruban([[418, 40], [412, 120], [418, 200]], [26, 26]), BRIQUE[2], 0.95) +
    forme(trace([[330, 60, 1], [376, 66, 1], [372, 108, 1], [326, 102, 1]]), "#5FB8B0", 0.95) + fil("M324 68l12 -2M323 86l12 -1M340 55l1 11M358 57l1 12M379 78l-12 1M377 96l-12 0M340 98l-1 11M356 100l-1 12", BRIQUE[0], 2, 0.75) +
    forme(trace([[336, 138, 1], [366, 144, 1], [362, 172, 1], [332, 168, 1]]), OCRE[2], 0.95) + fil("M330 148l11 0M343 134l1 11M368 156l-11 1M346 164l-1 11", BRIQUE[0], 2, 0.75);
  return portrait(
    {
      ciel: CIELS.etendard,
      graine: 81,
      centre: [252, 226],
      angle: -3,
      ech: 0.98,
      decor: orbite(256, 270, 240, 80, 12, [[196, -7], [150, 12, 10]], { couleur: "#FFF6CC" }) + constellation([[440, 250, 0.9], [474, 220, 0.8], [468, 286, 1]], [[0, 1], [0, 2]], "#FFFFFF"),
      cape: etendard(px, py, 392, 148, IVOIRE, { vagues: 1.1, dechire: 1, dedans: emblemes, graine: 4, chute: 0.24 }) + accroc(196, 84, 11, "#FFCF6E", 3) + (wounded ? accroc(78, 170, 11, "#FFCF6E", 9) + accroc(300, 128, 9, "#FFCF6E", 5) : ""),
      corps:
        volume(trace([[204, 336], [150, 354], [96, 384], [66, 446], [58, 540], [452, 540], [440, 446], [410, 384], [352, 352], [300, 336]]), OCRE, { rond: 22, contre: 5, dedans: [[[120, 400], [104, 460], [106, 540]], [[392, 392], [410, 450], [404, 540]]].map((p) => pli(p, 18, OCRE)).join("") }) + place(252, 226, cou(PEAU, { large: 36, bas: 136 }), -1),
      tenue:
        // plastron de fantassin, cabossé, rapiécé d'un rouage ; écharpe d'ocre
        volume(trace([[160, 366, 1], [206, 376], [252, 384], [304, 374], [350, 362, 1], [372, 430], [366, 540, 1], [140, 540, 1], [138, 432]]), FER, {
          rond: 20, contre: 5,
          dedans: forme(ruban([[254, 384], [258, 450], [254, 540]], [8, 5, 8]), FER[3], 0.9, 1.6) + forme(ruban([[248, 384], [250, 450], [246, 540]], [4, 7, 5]), FER[0], 0.4, 2) + forme(ellipse(192, 448, 18, 12), FER[0], 0.45, 4) + forme(ellipse(186, 442, 11, 6), "#FFFFFF", 0.8, 2.4) + fil("M322 410L306 436L318 458", FER[0], 2, 0.7),
        }) + rouet(318, 470, 20, 11, { mat: MAT.cuivre, coeur: FER[1] }) + rivets([[164, 384], [346, 380], [150, 470]], 4.4) +
        volume(ruban([[166, 350], [158, 384], [150, 420]], [22, 24, 22]), MAT.cuir, { rond: 5 }) + volume(ruban([[340, 348], [350, 384], [360, 420]], [22, 24, 22]), MAT.cuir, { rond: 5 }) +
        volume(trace([[194, 336, 1], [222, 362], [254, 372], [290, 360], [314, 332, 1], [332, 352], [300, 392], [250, 406], [204, 390], [176, 354]]), OCRE, { rond: 10, contre: 4, dedans: pli([[196, 356], [246, 386], [306, 362]], 10, OCRE) }) +
        volume(trace([[214, 388, 1], [198, 432], [176, 470, 1], [206, 478, 1], [228, 440], [240, 398, 1]]), OCRE, { rond: 7, dedans: pli([[222, 400], [210, 440], [194, 470]], 7, OCRE) }),
      tete: tete({ wounded }),
      arme:
        // la hampe et ses anneaux
        place(420, 300, volume(pave(-7, -274, 14, 540, 5), MAT.bois, { rond: 4 }) + [-92, -78, -64, 24, 38].map((y) => volume(gelule(-7, y, 7, y, 8), MAT.laiton, { rond: 2.4, contre: 1.4 })).join("") + volume(trace([[-13, -270, 1], [0, -316, 1], [13, -270, 1], [0, -260]]), MAT.laiton, { rond: 4 }), 0) +
        volume(ruban([[500, 600], [480, 530], [434, 468]], [84, 70, 46]), OCRE, { rond: 13, contre: 4 }) + volume(gelule(420, 500, 462, 462, 25), FER, { rond: 6 }) + place(420, 436, poing(0, 0, PEAU, { cote: -1, ech: 1 }), 2),
      eclat: etoile(420, 22, 12, "#FFFFFF") + lueur(420, 24, 40, "#FFF6C0", 0.7),
      blessure: bandage({ pansement: [-32, 38] }),
    },
    { wounded },
  );
}
