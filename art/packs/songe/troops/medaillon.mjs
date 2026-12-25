// Les bataillons se présentent en MÉDAILLON : un anneau de laiton, trois ou quatre têtes serrées, une bannière qui
// dépasse. Un héros, lui, est seul devant un grand rouage de lumière : on ne les confond pas, même à 40 pixels.
import { MAT, RAD, amas, calque, ciel, decoupe, ellipse, fil, forme, lineaire, place, poussiere, ronde, rouet, ruban, trace, visage, volume } from "../style.mjs";

const [C, R0, R1] = [256, 212, 240];
const LAITON = lineaire(420, 40, 100, 480, [MAT.laiton[4], [0.18, MAT.laiton[3]], [0.42, MAT.laiton[2]], [0.62, MAT.laiton[3]], [0.8, MAT.laiton[2]], [1, MAT.laiton[1]]]);
const OMBRE = lineaire(420, 40, 100, 480, [MAT.laiton[1], [1, MAT.laiton[0]]]);
const point = (r, a) => [C + Math.cos(a * RAD) * r, C + Math.sin(a * RAD) * r].map((v) => Math.round(v * 10) / 10);
/** L'anneau entier, ou seulement l'arc qui va de l'angle a à l'angle b (degrés, sens horaire). */
const anneau = (a = -91, b = 270) => {
  const cercle = (r) => (b - a > 359 ? ellipse(C, C, r) : `M${point(r, a).join(" ")}A${r} ${r} 0 0 1 ${point(r, b).join(" ")}`);
  const clous = Array.from({ length: 18 }, (_, i) => i * 20 - 80).filter((t) => t > a && t < b).map((t) => point((R0 + R1) / 2 + 3, t));
  // bouts francs : l'arc du bas se raccorde à l'anneau sans qu'on voie la reprise
  const cerne = (r, c, w, o) => fil(cercle(r), c, w, o).replace("<path", '<path stroke-linecap="butt"');
  return cerne((R0 + R1) / 2, OMBRE, R1 - R0 + 6) + cerne((R0 + R1) / 2, LAITON, R1 - R0 - 1) + cerne(R0 + 7, MAT.laiton[1], 2, 0.7) + amas(clous.map(([x, y]) => ellipse(x, y, 4)).join(""), MAT.laiton[1]) + amas(clous.map(([x, y]) => ellipse(x + 1, y - 1, 2)).join(""), "#FFFFFF", 0.9);
};
// en haut, armes et bannière dépassent ; en bas, l'anneau tranche les bustes net
const DEDANS = "M-20-20H532V256H474A218 218 0 0 1 38 256H-20Z";

/** Assemble le médaillon. Tous les morceaux sont dans le repère de l'image. */
export function medaillon({ ton, graine = 1, decor = "", banniere = "", fond = "", rang = "", devant = "", armes = "", sceau = "", eclat = "" }) {
  return [
    calque("fond", ciel(ton, { graine, hx: 262, hy: 236, hr: 210 }), decor),
    calque("aura", forme(ellipse(C, C, R0), ronde(0.52, 0.42, 0.62, [ton.halo, [0.55, ton.halo2], [1, ton.halo3]])), anneau()),
    calque("cape", banniere),
    fond ? calque("corps", decoupe(DEDANS, fond)) : null,
    calque("tenue", decoupe(DEDANS, rang)),
    armes ? calque("arme", armes) : null,
    calque("tete", decoupe(DEDANS, devant)),
    calque("accessoire", anneau(18, 162), sceau, poussiere(8, graine + 3, (h) => [90 + 330 * h(), 90 + 60 * h(), 1.3], "#FFFFFF", 0.9)),
    eclat ? calque("eclat", eclat) : null,
  ].filter(Boolean);
}

/** Le sceau du bataillon, serti au bas de l'anneau. */
export const sceau = (couleur, dedans) => rouet(C, 470, 36, 14, { coeur: couleur }) + forme(ellipse(C, 470, 25), couleur) + place(C, 470, dedans);

/** Une figure entière, dans le repère de son visage. Réduite, elle se contente de coordonnées entières : un tiers du poids en moins. */
export const figure = (x, y, ech, svg, angle = 0) => place(x, y, svg.replaceAll('<path d="', '<path data-gros d="'), angle, ech);

/** Une manche, de l'épaule (cachée derrière les bustes) à la main (x, y) qui tient une arme au bord de l'anneau. */
export const manche = (x, y, mat) => volume(ruban([[x + (x < C ? 46 : -46), y + 150], [x + (x < C ? 12 : -12), y + 70], [x, y + 8]], [66, 50, 32]), mat, { rond: 11, contre: 3 });

/** Visage de troupe : le même que celui des héros, sans les détails qu'on ne voit pas à cette taille. */
export const visageDeTroupe = (o) => {
  const v = visage({ touches: 0, simple: true, ...o, sourcils: { poils: 0, epais: 8, ...o.sourcils }, yeux: { w: 22, h: 13, cils: 0.4, ...o.yeux } });
  return v.peau + v.traits;
};

/** Épaules et buste, dans le repère du visage. */
export const buste = (mat, dedans = "", l = 1) => volume(trace([[-46 * l, 98], [-112 * l, 116], [-168 * l, 158], [-196 * l, 250], [-200 * l, 460], [200 * l, 460], [196 * l, 250], [168 * l, 156], [112 * l, 114], [48 * l, 98]]), mat, { rond: 26, contre: 7, dedans });

/** L'ombre qu'une tête jette sur ce qui est derrière elle : elle décolle les silhouettes les unes des autres. */
export const ombrePortee = (couleur, rx = 128, ry = 150) => amas(ellipse(-14, 16, rx, ry), couleur, 0.42, 16);
export const hampe = (x, y0, y1) => fil(`M${x} ${y0}V${y1}`, MAT.bois[0], 12) + fil(`M${x + 1} ${y0}V${y1}`, MAT.bois[2], 8) + fil(`M${x + 3} ${y0}V${y1}`, MAT.bois[4], 2, 0.8);
