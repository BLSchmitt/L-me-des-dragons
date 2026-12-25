// L'incendie : il s'est assis sur les toits comme sur un canapé, et il lit les livres du vieux maître. Il tourne les
// pages en se léchant le doigt.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const FEU = { dehors: "#ff7430", milieu: "#ffae32", coeur: "#ffe98c", tranche: "#c92a2a" };
const NUIT = "#5a1838";

export const incendie = () => [
  S.calque("aura", () => S.ovale(320, 330, 310, 300, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffc04a", 0.6], [0.5, "#ff8a2c", 0.22], [1, "#ff8a2c", 0])) + S.socleAcier("#b9a7b8")),
  S.calque("cape", fumee),
  S.calque("corps", () => S.feu([[330, 470, 440, 142, -26], [216, 474, 290, 66, -62], [446, 474, 320, 70, 44], [150, 480, 170, 42, -40], [516, 480, 180, 42, 30]], { ...FEU, f: 18 }) + bras()),
  S.calque("tenue", toits),
  S.calque("tete", visage),
  S.calque("arme", livre),
  S.calque("eclat", () => S.relief(S.trace([[92, 250, 34, 10, -8], [566, 214, 30, 9, 8], [122, 168, 24, 8, 6], [470, 108, 26, 8, -4]].map(S.langue).join(""), "#ff9a3c"), { ...R.peau, f: 3, o: "#c92a2a", l: "#fff0b0" }) + S.etincelles([[60, 320, 8], [596, 300, 9], [180, 110, 7], [402, 60, 8]], "#ffe08a")),
];

const fumee = () => S.vapeur([[470, 250], [520, 170], [488, 104], [540, 46]], 30, 52, "#b7a6cf", 0.9);

function bras() {
  const m = (pts, r1, r2) => S.relief(S.trace(S.boudin(pts, r1, r2), S.droit([0, 0, 1, 0], "#ffa23a", "#ff7430")), { ...R.peau, f: 8, o: "#c92a2a", l: "#ffe2a0", fc: 0.5 });
  return m([[430, 350], [510, 392], [470, 430]], 30, 18) + m([[222, 370], [130, 372], [110, 316]], 28, 17);
}

/** Trois maisons serrées, des pignons à colombages. */
function toits() {
  const maison = (x, l, haut, mur, tuile, bas = 588) => {
    const pignon = `M${x - l} ${haut + 62}L${x} ${haut}L${x + l} ${haut + 62}V${bas}H${x - l}Z`;
    let rangs = "";
    for (let i = 0; i < 5; i += 1) rangs += S.cadre(-l * 0.1 + i * l * 0.27, -9, l * 0.25, 20, 6);
    const pente = (s) => {
      const a = (Math.atan2(62, l) * 180) / Math.PI;
      const L = Math.hypot(62, l) + 16;
      let d = "";
      for (let i = 0; i < 5; i += 1) d += S.cadre((s < 0 ? -L : 0) + (i * L) / 5, -10, L / 5 - 1.5, 22, 6);
      return `<g transform="translate(${x} ${haut - 6}) rotate(${s < 0 ? -a : a})">${S.relief(S.trace(d, s < 0 ? S.clair(tuile, 0.12) : tuile), { ...R.cuir, f: 5, o: "#7a2348" })}</g>`;
    };
    const bois = "#7d4a3c";
    return (
      S.relief(S.trace(pignon, S.droit([0, 0, 0, 1], S.clair(mur, 0.3), mur, S.ombre(mur, 0.15))), { ...R.tissu, f: 5 }) +
      S.dans(pignon, S.ligne(`M${x - l} ${haut + 66}H${x + l}M${x - l + 5} ${haut + 60}V${bas}M${x + l - 5} ${haut + 60}V${bas}M${x} ${haut}V${haut + 66}`, bois, 9) + S.trace(`M${x - l} ${haut}H${x + l}V${haut + 44}H${x - l}Z`, "#ff8a3c", `opacity=".5" filter="${S.flou(8)}"`)) +
      fenetre(x, haut + 96) + pente(1) + pente(-1)
    );
  };
  const fenetre = (x, y) => S.trace(S.cadre(x - 17, y - 18, 34, 38, 9), "#7d4a3c") + S.trace(S.cadre(x - 12, y - 13, 24, 28, 5), S.droit([0, 0, 0, 1], "#fff6c0", "#ffb43c")) + S.ligne(`M${x} ${y - 13}V${y + 15}M${x - 12} ${y}H${x + 12}`, "#7d4a3c", 3);
  return (
    S.relief(S.trace(S.cadre(452, 416, 30, 70, 4) + S.cadre(446, 410, 42, 14, 4), "#b56a5c"), { ...S.RELIEF_PIERRE, f: 3 }) +
    maison(196, 78, 444, "#f0dcc0", "#d9604a") + maison(470, 82, 440, "#e9d0c0", "#c9584f") + maison(334, 84, 462, "#fbe9cc", "#e2745a", 596) +
    // une porte ; personne n'a pensé à la fermer
    S.trace("M316 596V562A18 18 0 0 1 352 562V596Z", "#8a4f3c") + S.rivet(345, 578, 3)
  );
}

function visage() {
  const oeil = (s, x, w, h, o) => S.oeil({ x, y: 246, s, w, h, iris: "#c23a3a", ouvert: o, regard: [2, 8], cils: 8, peau: "#ffb84a", cil: NUIT });
  const gueule = "M236 312Q312 346 398 304Q392 372 326 380Q256 378 236 312Z";
  return (
    oeil(-1, 266, 34, 38, 0.74) + oeil(1, 362, 40, 42, 0.74) +
    S.trace(S.langue([236, 206, 44, 18, -26]) + S.langue([266, 204, 36, 17, -14]) + S.langue([354, 198, 38, 18, 16]) + S.langue([388, 200, 48, 20, 28]), NUIT, 'opacity=".85"') +
    S.trace(gueule, S.droit([0, 0, 0, 1], NUIT, "#a8283c")) + S.dans(gueule, S.trace("M232 306Q312 344 402 298L396 322Q320 362 244 328Z", "#fff6e0") + S.ligne("M262 312V350M290 322V354M318 326V356M346 322V354M372 312V348", "#e0b8a0", 2.6) + S.ovale(326, 384, 40, 18, "#ff9a5c")) +
    S.ligne("M226 306Q312 346 408 296", NUIT, 7) + S.ligne("M222 296Q222 306 230 310M412 288Q414 298 404 302", NUIT, 5)
  );
}

/** Le livre, ouvert sur ses genoux ; une main tient, l'autre va tourner la page. */
function livre() {
  const doigt = (x, y, rot, e = 1) => S.place(x, y, S.relief(S.trace(S.langue([0, 22, 70, 26, 0]) + S.boudin([[-20, 10], [-30, -14]], 9, 6) + S.boudin([[16, 12], [30, -8]], 9, 6), S.droit([0, 0, 0, 1], "#ffc04a", "#ff7f30")), { ...R.peau, f: 5, o: "#c92a2a", l: "#fff0b0" }), { rot, e });
  return (
    S.place(430, 418,
      S.relief(S.trace("M-74 -30L0 -16L74 -34V24L0 42L-74 26Z", "#5a6fb0"), { ...R.cuir, f: 5 }) +
      S.relief(S.trace("M-66 -38Q-34 -50 0 -26V32Q-34 10 -66 20Z", "#fff6e2") + S.trace("M66 -42Q34 -52 0 -26V32Q34 8 66 16Z", "#fbeacb"), { ...R.tissu, f: 3 }) +
      S.ligne("M-56 -28Q-34 -34 -12 -20M-56 -16Q-34 -22 -12 -8M-56 -4Q-34 -10 -12 4M12 -20Q34 -36 56 -30M12 -8Q34 -24 56 -18", "#b99a8a", 3, 'opacity=".7"') + S.trace(S.dentsDeRouage(36, 4, 8, 3, 8), "#d8974a", 'opacity=".8"') +
      S.trace(S.langue([64, -34, 30, 10, 5]) + S.langue([52, -42, 20, 7, -3]), "#ff8a3c"), { rot: 6 }) +
    doigt(496, 438, -58, 0.9) + doigt(108, 296, 12, 1.05)
  );
}
