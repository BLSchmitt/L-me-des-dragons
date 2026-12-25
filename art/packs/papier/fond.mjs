// Le fond d'écran : un vallon de papier au crépuscule. Tout y est bleu, proche en valeur : l'interface se pose dessus.
import {
  alea, bourrelet, calques, clair, collage, courbe, degrade, disque, eclat, feuille, fuseau, halo, lame, mix, nappe, nuage, poser, ruban, sombre, traceRouage, volume,
} from "./style.mjs";

/** Un dragon au loin, en quelques feuilles : il vole vers la gauche. Centre (0, 0), large d'environ 350. */
export function dragonLointain(couleur) {
  const ombre = sombre(couleur, 0.24);
  const lumiere = clair(couleur, 0.07);
  const corps = ruban([[-124, -50], [-104, -47], [-82, -26], [-46, -2], [0, 6], [44, 0], [86, 10], [124, 28], [158, 20], [176, -6]], [11, 13, 17, 28, 34, 25, 15, 10, 6, 3]);
  const tete = "M-114 -60C-124 -68 -138 -64 -152 -54L-164 -48C-164 -43 -158 -42 -150 -42C-140 -38 -126 -40 -114 -43Z";
  const cornes = lame(-120, -60, -92, -78, 8, 3) + lame(-114, -56, -88, -64, 7, 2);
  const crete = [[-94, -38, -86, -54], [-74, -18, -62, -34], [22, -10, 36, -24], [56, -8, 70, -20], [90, 4, 102, -8]].map((c) => lame(...c, 12, 0)).join("");
  const aile = "M-34 -2C-38 -40 -20 -78 8 -100L4 -112L18 -106C52 -128 92 -136 128 -130C112 -120 104 -106 108 -90C92 -90 82 -78 84 -62C66 -62 56 -48 58 -32C38 -34 22 -22 14 -4Z";
  const aileLoin = "M-40 -6C-62 -40 -66 -80 -52 -110L-58 -122L-44 -118C-26 -138 0 -152 28 -154C16 -142 12 -128 18 -114C2 -112 -6 -100 -2 -84C-14 -78 -20 -60 -14 -40Z";
  return (
    feuille(aileLoin, ombre, 2) + collage([corps, tete, "M174 -2L184 -26L198 -8L186 8Z"].map((d) => `<path d="${d}" fill="${couleur}"/>`).join("") + `<path d="${crete}${cornes}" fill="${ombre}"/>`, 2) +
    feuille("M-40 8L-52 34L-36 28L-28 40L-18 12ZM48 8L44 34L58 26L68 36L66 10Z", ombre, 1) + feuille(aile, lumiere, 2) +
    `<path d="${fuseau(-26, -8, 14, -104, 5, -8)}${fuseau(12, -102, 106, -90, 4, -8)}${fuseau(10, -98, 82, -62, 4, -6)}${fuseau(6, -92, 56, -32, 4, -4)}" fill="${ombre}" opacity=".7"/>` + `<path d="${disque(-134, -54, 2.8)}" fill="#ffe9b8"/>`
  );
}

export function backdrop() {
  const r = alea(21);
  const [H, L] = [1440, 720];
  const etoiles = Array.from({ length: 46 }, () => disque(r() * L, r() * r() * 820, 1 + r() * 1.5)).join("");
  // un relief : une ligne de crête souple ou en dents, fermée vers le bas
  const relief = (y, creux, n, graine, pointu) => {
    const h = alea(graine);
    const pts = Array.from({ length: n + 1 }, (_, i) => [(i / n) * (L + 80) - 40, y + (h() - 0.5) * creux * 2 + (pointu && i % 2 ? -creux : 0)]);
    return pointu ? `M${pts.map((p) => p.map(Math.round).join(" ")).join("L")}V${H + 20}H-40Z` : `${courbe(pts, false)}V${H + 20}H-40Z`;
  };
  const sapin = (x, y, t, c) => poser(feuille("M0 -60L13 -34H8L20 -10H13L26 16H-26L-13 -10H-20L-8 -34H-13Z", c, 1), x, y, 0, t);
  const C = { ciel: ["#2b3566", "#3a4680", "#505a96", "#6a6aa4"], rouage: "#46528c" };
  const nuages = (y, c, graine, bosse) => nappe({ x1: L + 40, y, bas: H, bosse, couleur: c, graine, h: 2 });
  const tour = (x, y, c) =>
    poser(feuille("M-16 0V-70H-22V-86H-14V-78H-6V-86H6V-78H14V-86H22V-70H16V0Z", c, 1) + feuille("M22 0V-46H40V-64H48V-46H56V0Z", c, 1) + feuille(disque(0, -52, 7), "#ffdca0", 0) + feuille("M34 -30H40V-20H34ZM46 -30H52V-20H46Z", "#ffdca0", 0, 'opacity=".7"'), x, y);
  return calques(
    [
      ["fond", `<rect width="${L}" height="${H}" fill="${degrade([[C.ciel[0], 1, 0], [C.ciel[1], 1, 0.35], [C.ciel[2], 1, 0.62], [C.ciel[3], 1, 0.74], [C.ciel[2], 1, 1]], 90)}"/><path d="${etoiles}" fill="#dfe6ff" opacity=".5"/>`],
      [
        "ciel",
        // le grand rouage, à peine plus clair que le ciel, et la lune qui lui sert de moyeu
        `<g opacity=".55">${feuille(traceRouage(500, 420, 292, { dents: 28, creux: 26, moyeu: 150 }), C.rouage, 2)}${feuille(traceRouage(500, 420, 150, { dents: 20, creux: 16, moyeu: 92 }), mix(C.rouage, "#6d78b8", 0.3), 2)}</g>` +
          `<circle cx="500" cy="420" r="230" fill="${halo([["#bfc8ff", 0.26], ["#bfc8ff", 0]])}"/>` + volume(disque(500, 420, 62), "#6f7ab8", { h: 2, t: 0.14 }) +
          nuage(150, 316, 1.05, { couleur: "#3b4780" }) + nuage(640, 640, 1.2, { couleur: "#45518d" }) + nuage(96, 772, 0.8, { couleur: "#4b5794" }) +
          eclat(150, 180, 9, "#c6cdf5", 0) + eclat(286, 96, 6, "#c6cdf5", 0) + eclat(610, 130, 7, "#c6cdf5", 0),
      ],
      ["dragon", poser(dragonLointain("#2d376c"), 300, 548, -7, 1)],
      [
        "vallon",
        feuille(relief(1000, 46, 12, 5, true), "#5a63a1", 2) + feuille(relief(1040, 34, 9, 12, true), "#525c99", 2) + nuages(1088, "#4d5794", 8, 40) + feuille(relief(1110, 34, 5, 9), "#465089", 2) + tour(560, 1100, "#3c467c") + nuages(1186, "#424c86", 12, 34) + feuille(relief(1220, 36, 4, 15), "#39437a", 3) +
          [[60, 1226, 1], [104, 1238, 0.8], [640, 1232, 1.05], [686, 1246, 0.85]].map(([x, y, t]) => sapin(x, y, t, "#333c70")).join("") + feuille(relief(1330, 26, 4, 19), "#303967", 3),
      ],
      // les bords du théâtre : deux coulisses de nuages, en haut et sur les côtés
      ["coulisses", bourrelet([[-20, 30], [60, -6], [140, -20], [230, -30], [330, -36], [430, -34], [530, -28], [620, -14], [700, 16], [740, 80], [-30, 110]], [44, 74], "#2a3362", { h: 3, graine: 6 })],
    ],
    { w: L, h: H },
  );
}
