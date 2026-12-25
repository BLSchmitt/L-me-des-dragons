// Les fantassins : casques bosselés, boucliers ronds, et la bannière au soleil-rouage qu'Hermance portera un jour.
import { MAT, RAD, amas, cou, ellipse, etendard, etoile, fil, forme, lame, lineaire, meche, motif, place, pli, poing, rivets, rouage, rouet, ruban, trace, volume } from "../style.mjs";
import { buste, figure, hampe, manche, medaillon, ombrePortee, sceau, visageDeTroupe } from "./medaillon.mjs";

const TON = { haut: "#6A2350", milieu: "#C04A44", bas: "#FFA562", sol: "#FFE0A8", halo: "#FFF4D6", halo2: "#FFCF8E", halo3: "#EC7A54", aurore: ["#FFC27A", "#FF8E8E"] };
const IVOIRE = ["#8A5E8E", "#D2A6A0", "#FFF0D2", "#FFFFFF", "#FFFFFF"];
const BRIQUE = ["#6A2050", "#B4424A", "#E2683E", "#FFA868", "#FFE6A8"];
const OCRE = ["#7A3A5A", "#C06A3E", "#F2A63E", "#FFD880", "#FFF6C8"];
const FER = ["#434A8A", "#6E7CB4", "#A6B4D6", "#E4ECF8", "#FFFFFF"];
const PEINT = ["#2A3A78", "#3F6294", "#6F9CC0", "#B8DCEC", "#FFF4D8"];

/** La brosse de crin rouge de la recrue, derrière le casque. */
const crete = () => volume(trace([[-108, -48], [-120, -110], [-78, -166], [-8, -190], [56, -168], [84, -112], [62, -96], [-2, -130], [-70, -106], [-92, -44]]), BRIQUE, { rond: 13, contre: 5, dedans: fil("M-112 -80L-88 -76M-104 -118L-80 -102M-76 -154L-58 -124M-34 -178L-26 -138M12 -180L12 -138M50 -164L40 -124M76 -128L58 -108", BRIQUE[0], 4, 0.5) });
/** Casque rond à nasal, repère du visage. */
const casque = () =>
  volume(trace([[-90, -22], [-94, -70], [-66, -120], [0, -142], [52, -118], [74, -70], [72, -28], [0, -44]]), FER, { rond: 19, contre: 6, dedans: forme(ellipse(-44, -92, 13, 9), FER[0], 0.4, 4) + forme(ruban([[2, -146], [10, -90], [12, -40]], [9, 12, 12]), MAT.laiton[2]) + forme(ruban([[6, -146], [14, -90], [16, -40]], [2, 4, 4]), MAT.laiton[4]) }) +
  volume(trace([[-92, -34, 1], [-60, -42], [-58, 20], [-46, 62], [-62, 74], [-82, 44]]), FER, { rond: 8, contre: 2 }) +
  volume(ruban([[-94, -24], [-40, -42], [20, -46], [76, -32]], [17, 19, 19, 15]), MAT.laiton, { rond: 5, contre: 3 }) + volume(trace([[6, -44, 1], [22, -44, 1], [22, 10], [15, 22], [8, 10]]), MAT.laiton, { rond: 4, contre: 2 });

const plastron = () =>
  buste(OCRE) + volume(trace([[-112, 130, 1], [0, 158], [112, 128, 1], [136, 230], [130, 460, 1], [-130, 460, 1], [-140, 232]]), FER, { rond: 26, contre: 6, dedans: forme(ruban([[6, 150], [12, 260], [6, 460]], [12, 9, 12]), FER[4], 0.9, 2) }) +
  volume(trace([[-70, 92, 1], [-30, 126], [4, 134], [44, 124], [72, 88, 1], [92, 116], [48, 164], [0, 178], [-56, 162], [-92, 118]]), OCRE, { rond: 13, contre: 4, dedans: pli([[-70, 122], [0, 158], [72, 118]], 13, OCRE) });

function bouclier(r) {
  const quart = (a) => `M0 0L${Math.cos(a) * r} ${Math.sin(a) * r}A${r} ${r} 0 0 1 ${Math.cos(a + Math.PI / 2) * r} ${Math.sin(a + Math.PI / 2) * r}Z`;
  return (
    volume(ellipse(0, 0, r), FER, { rond: 13, contre: 5 }) +
    volume(ellipse(0, 0, r * 0.82), PEINT, { rond: 14, contre: 2, dedans: forme(quart(0.3) + quart(0.3 + Math.PI), IVOIRE[2], 0.95) + fil(`M${-0.35 * r} ${-r}V${r}M${0.3 * r} ${-r}V${r}M-40 -52L-16 -22M34 40L62 56`, PEINT[0], 3, 0.4) }) +
    rivets(Array.from({ length: 8 }, (_, i) => [Math.cos(i * 45 * RAD) * r * 0.91, Math.sin(i * 45 * RAD) * r * 0.91]), 4.6) + volume(ellipse(0, 0, r * 0.32), FER, { rond: 11, contre: 4 }) + rouet(0, 0, r * 0.24, 12)
  );
}

export function fantassins() {
  // tout l'équipement est réglementaire : un seul modèle, posé plusieurs fois
  const [armure, tetiere, ecu] = [motif(plastron()), motif(casque()), motif(bouclier(86))];

  const epee = motif(place(0, -14, lame(176, 26, { ebreche: [0.6] })) + volume(ruban([[-34, -8], [0, -18], [34, -8]], [11, 14, 11]), MAT.laiton, { rond: 4 }) + poing(0, 14, MAT.cuir, { ech: 0.6 }));
  // derrière, à gauche : une grande gaillarde à la peau brune ; à droite : un vieux de la vieille, moustache grise
  const gauche =
    armure(0, 0) + cou(MAT.peauNoire, { large: 34, bas: 140 }) +
    visageDeTroupe({ peau: MAT.peauNoire, machoire: 0.98, yeux: { iris: "#A9683A", regard: [5, -1], h: 11 }, sourcils: { couleur: "#241636", leve: [0, 2], fronce: [2.6, 1.6] }, nez: { large: 1.14 }, bouche: { sourire: 0.1, coins: [0, 3], levre: 1, couleur: "#B24A5C" } }) + tetiere(0, 0);
  const droite =
    armure(0, 0) + cou(MAT.peauHalee, { large: 44, bas: 140 }) +
    visageDeTroupe({ peau: MAT.peauHalee, age: 0.7, machoire: 1.12, yeux: { iris: "#5F88B8", regard: [-5, 0], h: 10, plisse: [0.6, 0.6] }, sourcils: { couleur: "#C9C6DC", epais: 11, leve: [1, 0], fronce: [1, 1.4] }, nez: { large: 1.3, rouge: 0.8, long: 3 }, bouche: { sourire: 0.4 }, rire: 0.8 }) +
    amas([[[14, 48], [-12, 44], [-40, 58], [-58, 84], 24], [[18, 48], [40, 44], [60, 58], [74, 82], 22]].map((m) => meche(...m)).join(""), lineaire(60, 40, -40, 90, ["#FFFFFF", [0.5, "#D4D2E8"], [1, "#8B88B8"]]), 1, 0.6) + tetiere(0, 0);
  // devant : la jeune recrue, casque trop grand, qui sourit de toutes ses dents
  const recrue =
    ombrePortee("#3B1A52") + crete() + armure(0, -22) + cou(MAT.peauClaire, { large: 36, bas: 118 }) +
    visageDeTroupe({ peau: MAT.peauClaire, machoire: 1.02, menton: -8, yeux: { iris: "#4C9A6A", regard: [2, -1], h: 15, w: 23 }, sourcils: { couleur: "#A85A34", epais: 9, leve: [3, 5], fronce: [0, -1] }, nez: { large: 0.95, long: -6, rouge: 0.7 }, bouche: { sourire: 1.1, ouverte: 0.5, dents: 1, coins: [2, 3], large: 1.1 }, rire: 1, joues: 1 }) +
    amas([[[-58, -30], [-76, 0], [-62, 24], [-78, 48], 15], [[62, -30], [78, -8], [70, 14], [80, 30], 11]].map((m) => meche(...m)).join(""), "#D2703C", 1, 0.5) + tetiere(0, 0);
  const soleil = rouage(196, 96, 40, 12, { mat: BRIQUE, trou: 0.62 }) + forme(ellipse(196, 96, 15), BRIQUE[2]);
  return medaillon({
    ton: TON,
    graine: 5,
    banniere: hampe(316, 14, 330) + volume(trace([[304, 20, 1], [316, -12, 1], [328, 20, 1], [316, 30]]), MAT.laiton, { rond: 4 }) + etendard(312, 38, 216, 104, IVOIRE, { vagues: 1, dechire: 0.35, graine: 3, chute: 0.1, dedans: soleil + forme(ruban([[310, 30], [306, 90], [310, 150]], [26, 26]), BRIQUE[2], 0.95) }),
    rang: manche(74, 262, OCRE) + manche(438, 262, OCRE) + figure(146, 238, 0.62, gauche, -5) + figure(370, 238, 0.62, droite, 5),
    armes: epee(72, 256, -7) + epee(440, 256, 7),
    devant: figure(256, 280, 0.7, recrue, 2) + ecu(166, 430, -8) + ecu(354, 440, 10, 0.92),
    sceau: sceau(BRIQUE[2], place(0, 14, lame(30, 7, { gouttiere: 0 })) + fil("M-9 10H9M0 10V19", "#FFFFFF", 4)),
    eclat: etoile(112, 92, 12, "#FFFFFF") + etoile(200, 376, 11, "#FFFFFF"),
  });
}
