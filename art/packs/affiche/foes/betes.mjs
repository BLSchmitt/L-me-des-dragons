// Outils des adversaires : pattes, têtes de canidés, sol fleuri.
import { ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE, aplat, contour, ellipse, feuille, fleur, g, masse, meche, rond, ruban, spirale, trait, traits } from "../style.mjs";

/** Adversaire : ombre au sol, vrilles dorées et fleurs, puis le dessin cerné d'un filet clair. */
export const adversaire = (corps, { sol = "#4F9A7C", fl = "#F1806C", large = 230, x = 320, devant = "", derriere = "", halo = "" } = {}) => [
  { id: "aura", svg: halo + ellipse(x, 602, large, 17, ENCRE, 0) .replace("/>", ' opacity=".28"/>') + contour([1, -1].map((k) => g(meche([[-large * 0.1, 4], [-large * 0.4, 12], [-large * 0.75, 2], [-large * 0.98, 0], ...spirale(-large * 1.0, -20, 21, 5, 110, 450, 9)], 11, sol, { n: 0, profil: "dresse", ew: 1.6 }) + feuille(-large * 0.72, 2, 25, -34, "#8FD0A0", sol, 1.4) + feuille(-large * 0.58, 6, 20, -70, "#8FD0A0", sol, 1.4) + fleur(-large * 0.86, -8, 14, { n: 5, p: "coeur", c: fl, coeur: OR_CLAIR, w: 1.4 }), x, 600, 0, k, 1)).join(""), { e: 1.2, filet: "#FFF3DA", fe: 1 }) + derriere },
  { id: "corps", svg: contour(corps, { e: 2.6, filet: "#FFF3DA", fe: 1.5 }) },
  ...(devant ? [{ id: "eclat", svg: devant }] : []),
];
/** Ferme un ruban par une épaule ronde plutôt qu'une coupe droite. */
export const arrondi = (r, w) => { const [x, y] = r.para(-1)[0]; return `${r.d.slice(0, -1)}A${w / 2} ${w / 2} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}Z`; };
/** Patte effilée : cuisse large, cheville fine, pied. dir : −1 pied vers la gauche. */
export function patte(s, w, c, o, { pied = 1, fin = 0.34, dir = -1, sabot } = {}) {
  const r = ruban(s, w, (u) => 1 - (1 - fin) * Math.min(1, u * 1.15) ** 0.75), [x, y] = r.points[r.points.length - 1], q = w * 0.34 * pied;
  return `<path d="${arrondi(r, w)}" fill="${c}" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round"/><path d="${r.bande(-0.05, -0.9)}" fill="${o}"/>` +
    (sabot ? masse([[x - w * 0.16, y - w * 0.16, 1], [x + w * 0.2, y - w * 0.16, 1], [x + w * 0.3, y + w * 0.16, 1], [x - w * 0.34, y + w * 0.16, 1]], sabot, trait([[x - w * 0.02, y - w * 0.1], [x - w * 0.06, y + w * 0.16]], 2.4), 2.2) : pied ? masse([[x + q * 0.8 * -dir, y - q * 0.7], [x + dir * q * 0.6, y - q * 0.9], [x + dir * q * 1.9, y - q * 0.1], [x + dir * q * 2, y + q * 0.55], [x - dir * q * 0.9, y + q * 0.6]], c, aplat([[x - q * 3, y + q * 0.1], [x + q * 3, y + q * 0.1], [x + q * 3, y + q * 2], [x - q * 3, y + q * 2]], o), 2.2) + [1.0, 1.5].map((k) => trait([[x + dir * q * k, y - q * 0.35], [x + dir * q * (k + 0.12), y + q * 0.45]], 2.2)).join("") : "");
}
/** Tête de loup de profil vers la gauche. e : { iris, gueule: 0..1, ferme } */
export function teteLoup(c, o, clair, { iris = "#FFD25C", gueule = 0, ferme, truffe = "#4A3350", oreille = "#F2B5A6" } = {}) {
  const k = gueule * 24;
  return (
    masse("26,-46 30,-92 58,-116! 66,-70 60,-36", o, "", 2.2) +
    (gueule ? masse(`-84,26! -40,22 -20,26 -24,${40 + k * 0.6} -52,${44 + k} -78,${38 + k}!`, "#8A3A55", aplat(`-70,${40 + k} -30,${30 + k * 0.6} -34,${50 + k} -70,${56 + k}`, "#F08A8A") + [[-76, 26], [-62, 26]].map(([x, y]) => aplat(`${x},${y - 3}! ${x + 5},${y + 13}! ${x + 11},${y - 3}!`, "#fff")).join(""), 2) + masse(`-80,${36 + k} -54,${42 + k} -26,${40 + k * 0.6} -6,34 6,46 -20,${54 + k * 0.8} -56,${54 + k} -80,${48 + k}`, clair, "", 2.2) : "") +
    masse(`-96,8 -92,-2 -62,-8 -36,-24 -16,-46 2,-54 14,-106! 40,-70 48,-40 78,-22 92,10! 74,14 84,44! 58,44 58,70! 34,58 20,72! 6,52 -20,${gueule ? 32 : 46} -58,${gueule ? 30 : 44} -84,${gueule ? 28 : 38} -94,24`, c,
      aplat("14,-106 60,-90 110,10 90,90 10,90 30,40 34,0 20,-44", o) + aplat(`-100,16 -60,14 -30,6 -8,20 -2,60 -30,80 -100,60`, clair) + aplat("-60,-10 -36,-26 -14,-48 -4,-30 -30,-10", clair, 0.4), 2.4) +
    masse("8,-52 16,-90 32,-64 34,-44", oreille, "", 1.8) + masse("-98,4 -90,-6 -78,-4 -78,8 -90,16", truffe, "", 2) + ellipse(-90, 0, 3.4, 2, "#fff", 0, ENCRE, -20) +
    (gueule ? "" : trait("-88,24 -60,30 -34,24 -22,14", 3.6)) +
    (ferme ? trait("-42,-8 -30,-2 -16,-8", 4.4) : masse("-44,-10! -30,-18 -12,-12! -24,-2 -36,-2", "#FFFDF4", rond(-28, -10, 7, iris) + rond(-28, -10, 3.6, ENCRE) + rond(-30, -12, 1.8, "#fff"), 1.8) + trait("-50,-14 -32,-24 -10,-16", 5.4)) +
    [[-58, 20], [-50, 26], [-46, 18]].map(([x, y]) => rond(x, y, 1.6, ENCRE)).join("")
  );
}
/** Tête d'hyène de profil vers la gauche : museau court, grandes oreilles rondes, crête. */
export function teteHyene(c, o, clair, nuit, { rire = 0.6, iris = "#FFE07A", blague } = {}) {
  const k = rire * 26;
  return (
    masse("40,-40 40,-90 64,-124 88,-108 84,-60 70,-26", o, "", 2.2) +
    [["30,-58 48,-86 78,-92", 26], ["48,-46 78,-66 106,-60", 28], ["60,-24 96,-34 122,-18", 28], ["64,4 100,4 122,26", 26]].map(([s, w]) => meche(s, w, nuit, { o: "#54303F", n: 1 })).join("") +
    masse(`-84,28! -44,22 -14,26 -20,${42 + k * 0.6} -46,${46 + k} -74,${40 + k}!`, "#7E3350", aplat(`-64,${42 + k} -30,${34 + k * 0.6} -30,${54 + k} -64,${58 + k}`, "#F08A8A") + [-78, -62, -46, -32].map((x) => aplat(`${x},22! ${x + 5},37! ${x + 11},22!`, "#fff")).join(""), 2) +
    masse(`-76,${38 + k} -50,${44 + k} -24,${42 + k * 0.6} 0,30 20,40 -4,${56 + k * 0.6} -46,${60 + k} -78,${52 + k}`, clair, "", 2.2) + [-66, -50].map((x) => masse(`${x},${41 + k}! ${x + 5},${27 + k}! ${x + 11},${43 + k}!`, "#fff", "", 1.4)).join("") +
    masse("-96,8 -88,-8 -58,-14 -34,-32 -14,-54 12,-62 10,-104 28,-134 54,-122 58,-78 50,-50 74,-20 84,20 70,60 40,76 20,56 4,34 -30,28 -84,30 -96,22", c, aplat("30,-140 100,-60 100,80 30,90 40,30 34,-30", o) + aplat("-100,20 -60,10 -20,14 10,36 -20,60 -100,50", clair) + [[24, 10, 8], [46, 30, 9], [40, -8, 7], [58, 2, 7], [30, 46, 7]].map(([x, y, r]) => ellipse(x, y, r, r * 0.75, nuit)).join("") + aplat("-60,-20 -14,-56 10,-60 -10,-36 -44,-10", nuit, 0.55), 2.4) +
    masse("18,-70 18,-102 30,-118 44,-106 44,-78 34,-62", "#F7B7A0", "", 1.8) + masse("-100,6 -92,-12 -74,-12 -74,4 -88,16", "#54303F", "", 2) + ellipse(-90, -4, 4, 2.2, "#fff", 0, ENCRE, -20) +
    ellipse(-26, -16, 17, 15, nuit, 1.8) + (blague ? trait("-40,-14 -26,-24 -12,-14", 4.6, IVOIRE) : ellipse(-27, -16, 12, 11, IVOIRE, 2) + rond(-31, -15, 6.4, iris, 1.4) + rond(-32, -15, 3.2, ENCRE)) + trait("-50,-28 -28,-40 -6,-30", 6, nuit)
  );
}
export const T_FAUVE = { c: "#F2A45C", o: "#CF7440", l: ENCRE };
export { ENCRE, IVOIRE, OR, OR_CLAIR, OR_SOMBRE };
/** Crinière : longues mèches fines qui se recouvrent. */
export const crin = (L, [c, o, cl], x) => L.map(([s, w]) => meche(s, w, c, { o, clair: cl, n: 1, profil: "dresse", ...x })).join("");
