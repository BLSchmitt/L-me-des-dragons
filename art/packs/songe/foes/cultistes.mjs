// Les sectateurs : quatre fidèles autour d'une lueur verte. Leur chef désigne l'intrus ; un petit a mis la robe de
// quelqu'un d'autre ; un myope suit le rituel dans son livre ; le dernier regarde ailleurs.
import { MAT, amas, decoupe, ellipse, ensemble, etoile, fil, forme, gelule, lineaire, lueur, meche, motif, pave, place, pli, poussiere, radial, relief, rouage, rouet, ruban, touche, trace } from "../style.mjs";
import { brume, capuchon, griffe, membre, recadre, sol, yeuxLuisants } from "./atelier.mjs";

const LIE = ["#35195C", "#6E2C74", "#A84C88", "#E090B2", "#FFE0DC"];
const AMETHYSTE = ["#2A2268", "#51409E", "#8068CC", "#BCA6F2", "#FFE8D8"];
const SAPIN = ["#1C3062", "#2F5E78", "#4E938A", "#9AD6B4", "#F4FFD0"];
const VERT = "#86F59A";

/** Robe évasée, debout sur y = 0 : demi-largeurs en haut et en bas, hauteur h. */
const robe = (h, l, b, mat, dedans = "") =>
  relief(trace([[-l, -h], [0, -h - l * 0.25], [l, -h], [l * 1.25, -h * 0.6], [b, -14], [b + 6, 0, 1], [0, 5], [-b - 6, 0, 1], [-b, -14], [-l * 1.2, -h * 0.6]]), mat, { rond: 18, contre: 4.5, dedans: pli([[l * 0.2, -h], [l * 0.4, -h * 0.5], [b * 0.35, 0]], l * 0.5, mat) + pli([[-l * 0.5, -h * 0.9], [-l * 0.6, -h * 0.5], [-b * 0.6, 0]], l * 0.4, mat) + dedans });
const manche = (pts, mat) => membre(pts, [44, 46, 56], mat, { rond: 10, contre: 3.4 });
/** Le reflet vert du brasier sur un corps : une nappe de lumière du côté du feu. */
const vert = (x, y, rx, ry, o = 0.6) => forme(ellipse(x, y, rx, ry), VERT, o, 16);
const yeux = yeuxLuisants([[-36, 2, 14, 11, 4], [8, 0, 16, 12, -4]], VERT);
const medaille = (x, y) => touche(ruban([[x - 34, y - 46], [x, y - 10], [x + 34, y - 46]], [4, 5, 4]), MAT.laiton) + rouet(x, y, 17, 10, { coeur: "#3FBF7A" });

/** Le grand prêtre : ramure de bois mort, bras tendu vers l'intrus. */
const pretre = () =>
  // bâton-lune
  fil("M98 0L84 -470", MAT.bois[0], 12) + fil("M98 0L84 -470", MAT.bois[2], 8) + relief(trace([[84, -470, 1], [50, -492], [44, -536], [78, -568, 1], [68, -526], [92, -500], [122, -520], [118, -568, 1], [140, -524], [116, -480]]), MAT.laiton, { rond: 5, contre: 2.6 }) + lueur(92, -540, 44, VERT, 0.9) + etoile(92, -540, 13, "#FFFFFF") +
  robe(330, 58, 104, LIE, vert(-70, -90, 60, 110) + forme(trace([[-24, -330], [18, -330], [22, 0], [-26, 0]]), AMETHYSTE[1], 0.9)) + forme(ruban([[-26, -330], [-28, -160], [-30, 0]], [5, 5, 5]) + ruban([[20, -330], [24, -160], [26, 0]], [5, 5, 5]), MAT.laiton[2]) + medaille(-4, -268) +
  manche([[52, -302], [92, -270], [92, -228]], LIE) + griffe(90, -210, MAT.peauMate, { ech: 0.6 }) +
  // ramure sur la capuche
  [[-34, -462, -22, -1], [30, -468, 14, 1]].map(([x, y, a, sx]) => place(x, y, touche(ruban([[0, 10], [6, -34], [30, -66], [28, -104]], [15, 13, 9, 1]) + ruban([[10, -44], [-16, -66], [-18, -92]], [9, 7, 1]) + ruban([[28, -66], [54, -78], [60, -100]], [8, 6, 1]), MAT.bois), a, [sx, 1])).join("") +
  forme(ellipse(0, -332, 60, 18), LIE[0], 0.7, 8) + place(-4, -396, capuchon(LIE, { bec: [118, -62], dedans: yeux, galon: MAT.laiton[2] }), -2, 0.86) +
  manche([[-50, -300], [-112, -304], [-152, -316]], LIE) + touche(gelule(-168, -320, -214, -334, 11), MAT.peauMate) + relief(trace([[-150, -336], [-176, -336], [-184, -318], [-172, -304], [-148, -302]]), MAT.peauMate, { rond: 5, contre: 2 });

/** Le myope : gros verres ronds, gros livre. */
const myope = () =>
  robe(250, 54, 92, AMETHYSTE, vert(-60, -80, 60, 90)) + forme(ellipse(0, -252, 54, 16), AMETHYSTE[0], 0.7, 7) +
  place(-2, -308, capuchon(AMETHYSTE, { bec: [96, -118], dedans: forme(ellipse(-12, 44, 34, 30), "#C99A8C", 1, 3) + touche(trace([[-34, 18], [-48, 40], [-32, 50], [-14, 40], [-14, 18]]), MAT.peauMate) + fil("M-26 64Q-10 70 8 60", "#5A2A50", 3.4) + [[-38, 4, 19], [10, 2, 23]].map(([x, y, r]) => lueur(x, y, r * 1.8, VERT, 0.6) + touche(ellipse(x, y, r + 4), MAT.laiton) + forme(ellipse(x, y, r), radial(x + 5, y - 6, r * 1.4, ["#FFFFFF", [0.4, "#D8FFDC"], [1, "#4CCB84"]])) + forme(ellipse(x - 5, y + 3, 4), "#1E1648")).join("") }), 4, 0.86) +
  manche([[-44, -226], [-76, -178], [-54, -150]], AMETHYSTE) + manche([[48, -226], [66, -170], [30, -146]], AMETHYSTE) +
  // le livre
  relief(trace([[-86, -190, 1], [-34, -178, 1], [22, -192, 1], [30, -132, 1], [-32, -116, 1], [-92, -130, 1]]), MAT.cuir, { rond: 5, contre: 2.4 }) + rouet(-32, -150, 17, 10) + touche(gelule(-92, -152, -76, -150, 13) + gelule(-93, -140, -77, -138, 13) + gelule(14, -154, 32, -158, 13) + gelule(15, -141, 33, -145, 13), MAT.peauMate);

/** Le petit : capuche sur le nez, bougie de travers, robe qui traîne. */
const petit = () =>
  relief(trace([[-44, -150], [0, -166], [46, -150], [66, -80], [92, -20], [150, -2, 1], [60, 6], [-70, 6], [-112, 0, 1], [-74, -26], [-58, -80]]), SAPIN, { rond: 15, contre: 4, dedans: pli([[6, -150], [14, -80], [40, 0]], 20, SAPIN) + pli([[-24, -140], [-30, -70], [-50, 0]], 16, SAPIN) + vert(70, -90, 40, 70) }) +
  forme(ellipse(0, -152, 46, 14), SAPIN[0], 0.7, 6) +
  place(0, -206, capuchon(SAPIN, { bec: [120, -40], dedans: yeuxLuisants([[-34, 14, 13, 13], [10, 12, 15, 15]], VERT) }), 6, 0.86) +
  // la bougie, plantée sur sa tête, qui coule
  place(-2, -300, relief(trace([[-13, 6, 1], [-12, -38, 1], [12, -40, 1], [13, 8, 1]]), MAT.lin, { rond: 4, contre: 2 }) + touche(trace([[-24, 9, 1], [-17, -3], [-9, -2], [-6, -22], [0, -24], [3, -6], [9, -14], [13, -4], [24, 8, 1], [0, 13]]), MAT.lin) + lueur(0, -58, 40, VERT, 0.9) + touche(trace([[0, -80, 1], [9, -58], [0, -42], [-9, -58]]), ["#2E9E6A", "#3FCB82", "#86F59A", "#E8FFE0", "#FFFFFF"]), 8) +
  manche([[-34, -130], [-62, -104], [-70, -84]], SAPIN) + touche(ellipse(-74, -78, 11, 9), MAT.peauClaire) + manche([[38, -130], [70, -104], [84, -88]], SAPIN) + touche(ellipse(90, -84, 11, 9), MAT.peauClaire);

/** Le distrait, de dos : on ne voit que sa capuche et son sac de provisions. */
const distrait = () =>
  robe(196, 58, 96, LIE, vert(-70, -100, 40, 90)) +
  relief(trace([[-66, -186], [-74, -250], [-30, -300], [34, -304], [82, -334, 1], [80, -262], [74, -190], [6, -170]]), LIE, { rond: 18, contre: 5, dedans: pli([[60, -310], [20, -260], [4, -180]], 18, LIE) + vert(-70, -230, 26, 50, 0.55) }) +
  touche(ruban([[-52, -178], [0, -110], [62, -60]], [10, 10, 10]), MAT.cuir) + relief(trace([[24, -92], [66, -104], [100, -84], [104, -34], [70, -18], [28, -30]]), MAT.cuirClair, { rond: 9, contre: 3 }) + touche(ruban([[26, -78], [64, -70], [102, -80]], [6, 8, 6]), MAT.cuir) + place(56, -100, touche(gelule(0, 0, 14, -52, 21), ["#8A4A5C", "#C08050", "#EDB878", "#FFE4B0", "#FFF8DC"]) + fil("M-6 -14L10 -20M-2 -30L14 -36", "#A8683F", 3), 10);

export function cultistes() {
  const cercle = (...svg) => recadre(svg.join(""), 0.955, -4);
  const langue = (x, y, h, l, c, o = 1) => forme(trace([[x, y], [x - l, y - h * 0.24], [x - l * 0.5, y - h * 0.56], [x - l * 0.7, y - h * 0.78, 1], [x - l * 0.1, y - h * 0.66], [x + l * 0.16, y - h, 1], [x + l * 0.5, y - h * 0.6], [x + l * 0.86, y - h * 0.72, 1], [x + l, y - h * 0.24]]), c, o, 1);
  return ensemble([
    ["aura", lueur(320, 380, 320, VERT, 0.45, 0.9), sol(320, 290, { couleur: "#1E3A5E", o: 0.4 }), forme(ellipse(320, 590, 210, 30), VERT, 0.35, 12)],
    ["cape", cercle(place(250, 566, pretre()), place(480, 570, myope()))],
    [
      "accessoire",
      cercle(
        // cadran gravé au sol, vasque, flamme
        place(330, 588, `<g transform="scale(1 .17)">${rouage(0, 0, 190, 30, { trou: 0.86, creux: 0.93, o: 0.9 })}${fil(ellipse(0, 0, 140), "#D8FFDC", 7, 0.8)}</g>`) +
          lueur(330, 452, 170, VERT, 0.95) + langue(330, 520, 210, 58, "#3FD488", 0.9) + langue(326, 516, 150, 42, "#96FAA6") + langue(334, 514, 92, 26, "#F2FFE6") +
          // deux yeux dans la flamme : elle écoute
          forme(ellipse(314, 466, 5, 9) + ellipse(340, 466, 5, 9), "#1F7A62") +
          relief(trace([[262, 508], [330, 520], [398, 508], [390, 540], [356, 558], [350, 576], [372, 592, 1], [288, 592, 1], [310, 576], [304, 558], [270, 540]]), MAT.laiton, { rond: 11, contre: 4, dedans: forme(ellipse(330, 510, 70, 12), "#DFFFD8", 0.9, 5) }) + rouet(330, 542, 14, 9, { mat: MAT.cuivre }),
      ),
    ],
    ["corps", cercle(place(120, 602, petit(), 0, 1.02), place(548, 604, distrait(), 0, 0.98))],
    ["eclat", etoile(232, 330, 9, "#FFFFFF") + etoile(420, 280, 8, "#FFFFFF"), poussiere(34, 14, (h) => [150 + 360 * h(), 120 + 420 * h(), 1.6], "#C6FFC8", 0.95), brume([[320, 604, 240]], "#BFFFD0", 0.4)],
  ]);
}
