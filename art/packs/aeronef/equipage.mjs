// Assemble un portrait : ciel, ailes d'élite, étoffes, corps, tête, objets — et ses états (blessé, élite).
import { M, T, aplat, etincelle, forme, g, miroir, place, rivets, rond, ruban, trait, traits } from "./style.mjs";
import { fondPortrait } from "./ciel.mjs";
import { bandage, pansement } from "./visage.mjs";

/** Grandes ailes de toile et de laiton : la marque des équipages d'élite. */
export function ailes(x, y, s = 1, toile = T("#fff4d8", { o: "#eebf86" })) {
  const plume = [["0,0 60,-70 130,-120 214,-150", 40], ["0,10 70,-44 146,-78 226,-92", 40], ["0,22 74,-14 150,-32 224,-32", 38], ["0,34 70,16 134,10 200,24", 34]];
  const aile = plume.slice().reverse().map(([p, l]) => forme(ruban(p, l, (t) => 0.4 + 0.6 * Math.sin(Math.min(1, t * 1.25) * 2.2)), toile, { o: 9, r: 4 }) + trait(p, M.laiton.o, 3.4)).join("") + forme("-14,-20 20,-30 60,-90 84,-104! 74,-70 40,-10 20,34 -12,40", M.laiton, { o: 10, r: 4 }) + rivets("8,2 24,-18 42,-44", 5, M.cuivre);
  return place(aile, x + 62, y, 0, s) + place(aile, x - 62, y, 0, -s, s);
}
export const eteint = `<filter id="eteint" color-interpolation-filters="sRGB"><feColorMatrix values=".72 .2 .08 0 .02 .12 .78 .1 0 .015 .12 .2 .68 0 .035 0 0 0 1 0"/></filter>`;

/**
 * Morceaux attendus (tous facultatifs sauf la tête) :
 * tete [x, y, rotation, taille], arriere (cheveux derrière), cape, corps, tenue, peau, cheveux, accessoire, arme, eclat ; retourne : portrait en miroir.
 */
export function equipage(p) {
  const { elite, wounded, tete: [tx, ty, tr = 0, ts = 1] } = p;
  const tourne = (s) => (s && p.retourne ? miroir(s) : s);
  const calques = [
    ["fond", fondPortrait(p.air, { engin: p.engin, extra: p.fondExtra ?? "", elite, graine: p.graine ?? 5, sol: p.sol, s: p.soleil })],
    ["aura", (p.aura ?? "") + (elite ? tourne(ailes(p.ailes?.[0] ?? tx - 4, p.ailes?.[1] ?? 340, p.ailes?.[2] ?? 1, p.toileAiles)) : "")],
    ["cape", p.cape],
    ["corps", (p.arriere ? place(p.arriere, tx, ty, tr, ts) : "") + (p.corps ?? "")],
    ["tenue", p.tenue],
    ["tete", place(p.peau, tx, ty, tr, ts)],
    ["cheveux", p.cheveux ? place(p.cheveux, tx, ty, tr, ts) : ""],
    ["accessoire", p.accessoire],
    ["arme", p.arme],
    ["blessure", wounded ? (p.sansBandage ? "" : place(bandage(p.bandage ?? 0) + pansement(p.pansement?.[0] ?? -22, p.pansement?.[1] ?? 34), tx, ty, tr, ts)) + (p.blessure ?? "") : ""],
    ["eclat", (p.eclat ?? "") + (elite ? [[92, 150, 15], [420, 176, 11], [136, 74, 9], [388, 92, 16]].map(([x, y, r]) => etincelle(x, y, r, "#fffbe0")).join("") : "")],
  ].filter(([, s]) => s);
  return calques.map(([id, s], i) => {
    const svg = id === "fond" ? s : tourne(s);
    return wounded ? { id, svg: g(svg, "", 'filter="url(#eteint)"'), ...(i === 0 ? { defs: eteint } : {}) } : { id, svg };
  });
}
export { aplat, rond, traits };
