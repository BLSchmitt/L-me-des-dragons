// Ce que les trois bataillons partagent. Un bataillon se lit comme une médaille, pas comme un portrait :
// large tranche de laiton perlée, étendard au milieu, trois petites têtes serrées.
import { tete, lueur, rond, poly, polaire, nuance, verreDe, melange, plis, lisse, ruban, dents } from "./style.mjs";

/** Le champ de la médaille : des rayons de verre, une tranche de laiton et ses perles. Calque « fond ». */
export function medaille(L, { couleur, soleil = "#FFF6D6", rayons = 20, y = 236 } = {}) {
  const [a, b, c] = verreDe(couleur);
  const pale = lueur(256, y, 270, [[0.1, soleil], [0.42, a], [0.8, melange(a, b, 0.75)], [1, b]]);
  const franc = lueur(256, y, 270, [[0.1, melange(soleil, a, 0.3)], [0.42, melange(a, b, 0.5)], [0.8, b], [1, melange(b, c, 0.6)]]);
  for (let i = 0; i < rayons; i += 1) L.verre(poly([[256, y], polaire(256, y, 620, (i * 360) / rayons), polaire(256, y, 620, ((i + 1) * 360) / rayons)]), i % 2 ? franc : pale, { plomb: 3.5 });
  L.verre("M-10 -10L522 -10L522 522L-10 522Z" + rond(256, 256, 226), nuance("laiton", -0.1), { plomb: 6, v: 0, troue: true });
  L.verre(rond(256, 256, 234) + rond(256, 256, 226), "soleil", { plomb: 2.5, v: 0, troue: true });
  for (let i = 0; i < 28; i += 1) L.cercle(...polaire(256, 256, 245, (i * 360) / 28), 5.5, "miel", { plomb: 2.5, v: 0 });
  return L;
}

/** Gonfalon pendu à sa traverse, au milieu, derrière les têtes. embleme : (calque, x, y). */
export function gonfalon(L, { x = 256, y = 52, l = 168, h = 190, couleurs, embleme } = {}) {
  const g = l / 2;
  plis(L, lisse([[x - g, y, 1], [x + g, y, 1], [x + g - 4, y + h * 0.5], [x + g + 2, y + h, 1], [x + g * 0.5, y + h - 26, 1], [x, y + h, 1], [x - g * 0.5, y + h - 26, 1], [x - g - 2, y + h, 1], [x - g + 4, y + h * 0.5]]), [[[x - g * 0.45, y - 20], [x - g * 0.4, y + h / 2], [x - g * 0.5, y + h + 20]], [[x + g * 0.45, y - 20], [x + g * 0.4, y + h / 2], [x + g * 0.5, y + h + 20]]], couleurs, { sens: "droite", plomb: 7 });
  L.verre(ruban([x - g - 16, y], [x, y - 3], [x + g + 16, y], 13), "bois", { plomb: 6, v: 0 });
  for (const k of [-1, 1]) L.cercle(x + k * (g + 18), y, 9, "laiton", { plomb: 4, v: 0 });
  L.verre(poly([[x, y - 34], [x + 11, y - 14], [x, y + 4], [x - 11, y - 14]]), "or", { plomb: 4, v: 0 });
  embleme?.(L, x, y + 46);
  return L;
}

/** Un petit visage : deux verres, de grands yeux. `cle` : différente pour chaque visage d'un même calque. */
export function minois(L, { cle, iris = "#8A5A2A", sourcil = {}, ouverture = 0.95, regard = [0, 0], taille = 1.3, bouche = "sourire", taches = false, joues = true, yeux = true, cou = true, ...pose }) {
  const T = tete({ s: 0.52, tourne: 0.1, ...pose });
  if (cou) L.verre(T.G(lisse([[-34, 70, 1], [-34, 130], [-52, 190, 1], [58, 190, 1], [42, 130], [42, 70, 1]])), T.teint.ombre, { plomb: 5, v: 0 });
  L.decoupe(
    T.contour,
    (c) => {
      c.verre("M-50 -50L600 -50L600 600L-50 600Z", T.teint.lum, { plomb: 0, v: 0 });
      c.verre(T.G("M120 -140L30 -140Q58 -60 40 -10Q66 40 24 130L120 130Z"), T.teint.base, { plomb: 0, v: 1 });
    },
    { plomb: 5 },
  );
  if (joues) L.peint(`<g fill="${T.teint.rose[2]}" opacity=".38"><path d="${T.F(rond(-46, 36, 17, 12))}"/><path d="${T.F(rond(46, 36, 17, 12))}"/></g>`);
  L.peint(`<path d="${T.F("M4 4Q12 26 14 38Q10 48 0 48")}" fill="none" stroke="${T.teint.trait}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`);
  if (taches) T.taches(L);
  if (yeux) T.yeux(L, { cle, iris, ouverture, regard, taille, sourcil });
  T.bouche(L, { type: bouche, large: 1.15 });
  return T;
}

/** Emblème en rouage, commun aux trois étendards : seul le cœur change. */
export function rouageEmbleme(L, x, y, r, coeur) {
  L.verre(dents(x, y, r, 12, r * 0.28), "or", { plomb: 4.5, v: 0 });
  L.cercle(x, y, r * 0.66, coeur, { plomb: 3.5, v: 0 });
}
