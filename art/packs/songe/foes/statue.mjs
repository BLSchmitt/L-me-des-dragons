// La statue de la Nuit : un doigt sur les lèvres, les yeux clos — presque. Le plâtre s'écaille et, dessous, tout est d'or.
import { MAT, constellation, decoupe, ellipse, ensemble, etoile, fil, forme, gelule, halo, lueur, orbite, pave, place, pli, poussiere, relief, rouet, ruban, touche, trace } from "../style.mjs";
import { membre, sol } from "./atelier.mjs";

const PLATRE = ["#5E4E9C", "#A296CC", "#DED4EA", "#FCF6F4", "#FFFFFF"];
const VOILE = ["#3A3C92", "#666CBC", "#9CA6E2", "#D8DEFA", "#FFFFFF"];
const ORO = ["#A4523E", "#E39A3E", "#FFD05E", "#FFF0A8", "#FFFFFF"];

/** Écaille tombée : un éclat de plâtre qui laisse voir l'or. */
const ecaille = (pts) => { const d = trace(pts.map(([x, y]) => [x, y, 1])); return forme(d, PLATRE[0], 0.7, 1.4) + `<g transform="translate(1.4 1.6)">${touche(d, ORO)}</g>`; };
const fente = (d) => fil(d, PLATRE[0], 3, 0.6) + fil(d, ORO[2], 1.6, 0.95);
/** Phase de lune : k de -1 (croissant gauche) à 1. */
const lune = (x, y, r, k) => forme(ellipse(x, y, r), "#4A4A9C") + forme(`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}A${Math.max(0.1, Math.abs(k) * r).toFixed(1)} ${r} 0 0 ${k > 0 ? 1 : 0} ${x} ${y - r}Z`, "#FFF4C8");

export function statue() {
  return ensemble([
    [
      "aura",
      lueur(320, 260, 320, "#D8D4FF", 0.6, 0.98), lueur(320, 170, 200, "#FFE9A8", 0.5), halo(320, 180, 168, { dents: 30, o: 0.75 }), sol(320, 230),
      orbite(320, 180, 232, 62, -14, [[200, 11, 9], [338, -8]], { couleur: "#FFE29A", o: 0.85 }),
    ],
    [
      "cape",
      // le voile, ouvert derrière elle comme un ciel
      relief(trace([[320, 60], [404, 82], [446, 160], [462, 250], [520, 330], [548, 430], [540, 500], [492, 520], [470, 470], [170, 470], [148, 520], [100, 500], [92, 430], [120, 330], [178, 250], [194, 160], [236, 82]]), VOILE, {
        rond: 28, contre: 7,
        dedans: pli([[440, 200], [478, 330], [490, 510]], 22, VOILE) + pli([[200, 200], [162, 330], [150, 510]], 22, VOILE) + pli([[506, 340], [520, 430], [516, 510]], 14, VOILE) + pli([[134, 340], [120, 430], [124, 510]], 14, VOILE),
      }),
      constellation([[130, 380, 1.6], [152, 438, 1], [118, 462, 1.3], [180, 330, 1]], [[0, 1], [1, 2], [0, 3]], "#FFF0B4"), constellation([[500, 370, 1.2], [524, 424, 1.8], [486, 462, 1], [470, 320, 1]], [[0, 1], [1, 2], [0, 3]], "#FFF0B4"),
    ],
    [
      "jambes",
      // le socle et son cadran des lunes
      relief(pave(128, 566, 384, 38, 5), PLATRE, { rond: 9, contre: 4 }), relief(pave(156, 500, 328, 70, 5), PLATRE, { rond: 10, contre: 4 }), relief(pave(142, 488, 356, 20, 5), PLATRE, { rond: 5, contre: 3 }),
      touche(pave(178, 516, 284, 42, 20), MAT.laiton) + forme(pave(184, 521, 272, 32, 15), "#38388E") + [[-0.9, 212], [-0.4, 254]].map(([k, x]) => lune(x, 537, 12, k)).join("") + forme(ellipse(320, 537, 14), "#FFF4C8") + lueur(320, 537, 34, "#FFE9A8", 0.8) + place(386, 537, lune(0, 0, 12, -0.4), 180) + place(428, 537, lune(0, 0, 12, -0.9), 180) +
        fil("M296 537h-28M344 537h28", "#FFE29A", 2, 0.6),
      ecaille([[156, 520], [172, 512], [178, 540], [166, 566], [154, 560]]), fente("M470 508L462 524L476 540L466 562"),
    ],
    [
      "corps",
      // la robe tombe droit, en plis de colonne
      relief(trace([[240, 256], [320, 236], [400, 256], [408, 330], [396, 390], [430, 470], [440, 494, 1], [200, 494, 1], [210, 470], [244, 390], [232, 330]]), PLATRE, {
        rond: 26, contre: 6,
        dedans: [[262, 300, 240, 490, 14], [290, 330, 280, 490, 13], [322, 340, 322, 490, 14], [354, 330, 364, 490, 13], [384, 300, 404, 490, 14]].map(([x1, y1, x2, y2, w]) => pli([[x1, y1], [(x1 + x2) / 2, (y1 + y2) / 2 - 10], [x2, y2]], w, PLATRE)).join("") + forme(ruban([[240, 268], [320, 330], [400, 268]], [6, 18, 6]), PLATRE[1], 0.55, 6),
      }),
      touche(ruban([[240, 384], [320, 404], [400, 384]], [15, 17, 15]), ORO) + rouet(320, 402, 21, 11),
      // drapé de l'encolure
      relief(trace([[232, 250], [282, 232], [320, 262], [358, 232], [408, 250], [392, 300], [320, 334], [248, 300]]), PLATRE, { rond: 12, contre: 4, dedans: pli([[250, 262], [320, 310], [392, 262]], 12, PLATRE) }),
      ecaille([[372, 400], [398, 392], [408, 424], [396, 456], [380, 440], [384, 420]]), ecaille([[254, 432], [270, 420], [276, 446], [262, 470], [248, 462]]), fente("M398 456L406 476L400 492M262 418L256 400L266 386"),
    ],
    [
      "arme",
      // la main ouverte qui porte la lune
      membre([[394, 288], [448, 322], [470, 286], [462, 246]], [52, 44, 34, 24], PLATRE, { rond: 10, contre: 4, dedans: pli([[420, 300], [450, 330], [476, 320]], 12, PLATRE) }),
      lueur(470, 176, 78, "#FFF0B4", 0.9) + relief(ellipse(470, 180, 35), ["#C49A5E", "#EFD08E", "#FFF0C4", "#FFFFFF", "#FFFFFF"], { rond: 9, contre: 3, dedans: forme(ellipse(458, 172, 8, 7) + ellipse(480, 190, 10, 8) + ellipse(466, 198, 5), "#E6C68A", 0.7, 1.2) }),
      touche(gelule(446, 234, 436, 204, 11) + gelule(482, 234, 500, 208, 11) + trace([[438, 230], [460, 218], [488, 228], [486, 250], [462, 260], [444, 250]]) + gelule(458, 226, 456, 214, 12) + gelule(470, 226, 474, 214, 12), PLATRE),
    ],
    [
      "tete",
      // cou, visage de trois quarts
      forme(ellipse(316, 246, 50, 16), PLATRE[0], 0.5, 7), touche(trace([[294, 200, 1], [342, 200, 1], [346, 246], [360, 262, 1], [280, 262, 1], [292, 246]]), PLATRE),
      relief(trace([[256, 150], [262, 106], [304, 78], [352, 88], [376, 130], [372, 180], [346, 216], [308, 230], [276, 208], [260, 180]]), PLATRE, { rond: 13, contre: 4, dedans: forme(ellipse(342, 184, 22, 14), "#FFD8E4", 0.5, 8) + forme(trace([[250, 170], [274, 190], [300, 226], [260, 240], [240, 200]]), PLATRE[1], 0.5, 8) }),
      // sourcils, nez, paupières : l'une se soulève, et derrière il y a de l'or
      forme(ruban([[268, 146], [284, 137], [302, 144]], [2, 5, 2]) + ruban([[322, 143], [344, 133], [366, 142]], [2, 5.4, 2]), PLATRE[0], 0.7, 0.6),
      forme(ruban([[310, 142], [304, 166], [298, 180], [308, 186]], [2, 5, 5, 2]), PLATRE[1], 0.8, 1.4) + forme(ellipse(309, 176, 4, 5), "#FFFFFF", 0.8, 1.6),
      forme(ruban([[270, 164], [284, 170], [300, 164]], [2, 4.4, 2]), PLATRE[0], 0.9, 0.4) + fil("M274 168l-4 5M283 171l-1 6M293 169l3 5", PLATRE[0], 2, 0.7),
      forme(trace([[322, 162, 1], [340, 153], [364, 161, 1], [346, 171]]), PLATRE[0]) + decoupe(trace([[322, 162, 1], [340, 153], [364, 161, 1], [346, 171]]), forme(ellipse(338, 162, 9), ORO[2]) + forme(ellipse(337, 162, 3, 6), "#5A1E4A")) + forme(ruban([[320, 162], [340, 151], [366, 161]], [2, 5, 2]), PLATRE[0], 0.9, 0.4) + lueur(340, 162, 24, ORO[2], 0.7),
      forme(trace([[294, 200, 1], [304, 196], [310, 198], [316, 195], [328, 199, 1], [310, 208]]), "#8A6CB4", 0.75, 0.6),
      // cheveux en bandeaux, couronne de croissant
      relief(trace([[252, 160], [250, 104], [296, 66], [356, 70], [392, 118], [388, 176], [376, 150], [364, 112], [324, 100], [290, 108], [268, 130]]), VOILE, { rond: 10, contre: 4, dedans: pli([[262, 140], [300, 84], [370, 100]], 7, VOILE) + pli([[384, 160], [380, 110], [340, 78]], 7, VOILE) }),
      relief(trace([[270, 16, 1], [256, 52], [276, 86], [318, 98], [362, 84], [382, 50], [366, 14, 1], [402, 44], [398, 92], [360, 120], [318, 128], [276, 120], [240, 94], [236, 46]]), ORO, { rond: 6, contre: 3 }) + etoile(319, 46, 25, "#FFF6D0") + lueur(319, 46, 44, "#FFE9A8", 0.8) + touche(ellipse(318, 110, 8), ["#1E4A8C", "#3F8FD0", "#7FD8F0", "#D8FFFF", "#FFFFFF"]),
      // l'écaille de la joue
      ecaille([[350, 186], [366, 172], [374, 178], [366, 202], [350, 214], [342, 204]]), fente("M366 172L360 160M342 206L332 214L336 224"),
    ],
    [
      "main",
      // « chut »
      membre([[250, 276], [212, 316], [184, 356]], [56, 52, 46], PLATRE, { rond: 10, contre: 3 }) + membre([[182, 358], [214, 312], [270, 240]], [50, 44, 24], PLATRE, { rond: 10, contre: 4.5, dedans: pli([[176, 336], [206, 338], [226, 322]], 9, PLATRE) }), touche(ruban([[238, 246], [254, 254], [264, 272]], [7, 9, 7]), ORO),
      touche(gelule(296, 222, 304, 186, 11), PLATRE) + relief(trace([[268, 238], [276, 218], [296, 210], [314, 220], [316, 238], [298, 252], [280, 252]]), PLATRE, { rond: 6, contre: 2.6 }) + forme(gelule(292, 226, 312, 222, 1.8) + gelule(292, 235, 313, 232, 1.8), PLATRE[0], 0.6),
    ],
    [
      "eclat",
      // les écailles qui tombent
      [[392, 236, 20, 1], [420, 392, -30, 0.8], [232, 356, 50, 0.7], [380, 470, 12, 0.8], [450, 470, -14, 0.6], [560, 560, 0, 1.1], [90, 590, 30, 1.2], [560, 594, 40, 0.8]].map(([x, y, a, e]) => place(x, y, touche(trace([[-9, 4, 1], [-5, -7, 1], [6, -6, 1], [9, 4, 1], [0, 8, 1]]), PLATRE) + forme("M-9 4L0 8L9 4L9 7L0 11L-9 7Z", ORO[1]), a, e)).join(""),
      etoile(150, 120, 9, "#FFFFFF") + etoile(552, 250, 8, "#FFFFFF"), poussiere(44, 14, (h) => [60 + 520 * h(), 40 + 520 * h(), 1.7], "#FFE9A0", 1),
    ],
  ]);
}
