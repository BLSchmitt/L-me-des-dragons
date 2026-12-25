// Le cadre des portraits (laiton, émail, tiges fleuries) et le fond d'écran.
import { CORAIL, ENCRE, OR, OR_CLAIR, OR_SOMBRE, aplat, cercle, contour, degrade, etoile, feuille, fleur, g, lueur, masse, meche, nom, rond, rouage, ruban, spirale, tige, trait } from "./style.mjs";
import { nuage, tour } from "./decor.mjs";

const P = (r, a) => tour(256, 256, r, a);
/** Couronne ou secteur de couronne, angles depuis le haut. */
const arc = (r0, r1, a0, a1) => {
  const n = Math.ceil((a1 - a0) / 6), L = [];
  for (let i = 0; i <= n; i += 1) L.push(P(r1, a0 + ((a1 - a0) * i) / n));
  for (let i = n; i >= 0; i -= 1) L.push(P(r0, a0 + ((a1 - a0) * i) / n));
  return `M${L.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
};
const EMAIL = { intact: ["#3FA39D", "#2A7F85"], raye: ["#55908F", "#3D7078"], brise: ["#5D8E93", "#42707A"], grave: ["#7A6478", "#5A465E"] };

/** Décor de l'anneau entier ; les états le découpent ensuite. */
function anneau(band, orne) {
  const [e, eo] = EMAIL[band], grave = band === "grave", or = grave ? "#C98F55" : OR, clair = grave ? "#E9BF8A" : OR_CLAIR, sombre = grave ? "#85513A" : OR_SOMBRE;
  const id = nom("om"), motifs = Array.from({ length: 24 }, (_, i) => i * 15).filter((a) => a % 90 !== 0);
  return (
    `<clipPath id="${id}"><path d="M256 256L520 60V520H60Z"/></clipPath>` +
    (orne ? Array.from({ length: 36 }, (_, i) => { const [x, y] = P(247, i * 10); return `<rect x="-6.5" y="-8.5" width="13" height="16" rx="3" fill="${i > 4 && i < 23 ? sombre : or}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 10})"/>`; }).join("") : "") +
    `<path d="${arc(215, 245, 0, 180)}${arc(215, 245, 180, 360)}" fill="${or}"/><g clip-path="url(#${id})"><path d="${arc(215, 245, 60, 235)}" fill="${sombre}"/></g>` +
    `<path d="${arc(222, 238, 0, 180)}${arc(222, 238, 180, 360)}" fill="${e}"/><g clip-path="url(#${id})"><path d="${arc(222, 238, 60, 235)}" fill="${eo}"/></g>` +
    cercle(256, 256, 238, ENCRE, 1.8) + cercle(256, 256, 222, ENCRE, 1.8) + `<path d="${arc(240.4, 243, 285, 415)}" fill="${clair}"/>` +
    // Rinceau : une onde d'or, une feuille à chaque creux.
    `<path d="${ruban(Array.from({ length: 73 }, (_, i) => P(230 + 4.6 * Math.sin(i * 1.0472), i * 5)), 2.6, "plein").d}" fill="${clair}"/>` + motifs.map((a, i) => { const [x, y] = P(i % 2 ? 234 : 226, a + 4); return feuille(x, y, 13, a + (i % 2 ? 60 : 120), "#A8E0B8", "#6FB89A", 1); }).join("")
  );
}
function bijoux(orne, band) {
  const f = (a, r, c) => { const [x, y] = P(230, a); return fleur(x, y, r, { n: 6, p: "coeur", c, o: "#C4544F", coeur: OR_CLAIR, rot: a, w: 2 }); };
  const crn = g(masse("-40,16! -46,-10 -40,-26! -24,-10 -20,-8 -14,-22 0,-36! 14,-22 20,-8 24,-10 40,-26! 46,-10 40,16! 0,8", OR, aplat("6,-40 50,-30 50,20 10,20 14,-6", OR_SOMBRE) + trait("-38,12 0,3 38,12", 3, OR_CLAIR), 2.4) + rond(-40, -26, 5, CORAIL, 1.8) + rond(40, -26, 5, CORAIL, 1.8) + rond(0, -35, 5.4, "#8FE3F0", 1.8) + fleur(0, -4, 11, { n: 5, p: "coeur", c: CORAIL, coeur: OR_CLAIR, w: 1.6 }), 256, 39, 0, 0.94);
  if (!orne) return f(0, 19, CORAIL) + f(90, 14, "#F6D27A") + f(180, 17, CORAIL) + f(270, 14, "#F6D27A");
  // Orné : couronne en haut, rouages aux flancs, aiguilles d'horloge en bas.
  const aig = [[-26, 1.1], [26, 1.1]].map(([a, k]) => g(masse("0,6! -5,-8 -8,-26 0,-52! 8,-26 5,-8", OR, aplat("0,8 0,-54 10,-26 8,0", OR_SOMBRE) + rond(0, -25, 2.6, ENCRE, 0), 2), 256, 484, a > 0 ? 78 : -78, k)).join("");
  return [90, 270].map((a) => { const [x, y] = P(232, a); return rouage(x, y, 22, { dents: 12 }) + rond(x, y, 8, "#8FE3F0", 2); }).join("") + (band === "brise" || band === "grave" ? [48, 312, 228] : [48, 312, 132, 228]).map((a) => f(a, 12, "#F6D27A")).join("") + aig + rond(256, 484, 17, "#FFF6E0", 2.6) + [0, 90, 180, 270].map((a) => { const [x, y] = tour(256, 484, 11.5, a); return rond(x, y, 1.6, ENCRE, 0); }).join("") + trait("256,484 256,474", 3.4, ENCRE, "dresse") + trait("256,484 263,487", 3.4, "#C4544F", "dresse") + (band === "x" ? "" : crn);
}

/** Zigzag de fissure en travers de l'anneau. */
const fente = (a, k = 1, r0 = 210, r1 = 250) => [[r0, 0], [r0 + 9, 2.4], [r0 + 17, -1.6], [r0 + 26, 2.2], [r0 + 33, -1], [r1, 1.4]].map(([r, d]) => [...P(r, a + d * k), 1]);
const crevasse = (a, w, k) => trait(fente(a, k), w, ENCRE, (u) => 0.45 + 0.55 * Math.sin(u * 3.1));

/** Secteurs rendus : [début, fin, dx, dy, rotation] ; les trous sont ce qui manque. */
const ECLATS = {
  brise: [[-34, 118, 0, 0, 0], [141, 326, 0, 0, 0]],
  grave: [[-38, 34, 0, 1, -1.4], [37, 96, 2, -2, 2.4], [124, 176, 1, 3, -2.6], [179, 236, -2, 2, 2], [254, 318, -2, -1, -2.4]],
};
const dentele = (a0, a1) => { // Bords de cassure en dents de scie.
  const L = []; for (let i = 0; i <= 8; i += 1) L.push(P(200 + i * 8, a0 + (i % 2 ? 1.7 : -0.6))); 
  for (let a = a0 + 6; a < a1; a += 6) L.push(P(272, a)); for (let i = 8; i >= 0; i -= 1) L.push(P(200 + i * 8, a1 + (i % 2 ? -1.7 : 0.6))); for (let a = a1 - 6; a > a0; a -= 6) L.push(P(200, a));
  return `M${L.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
};

export function frame({ band, tier }) {
  const orne = tier === "orne", corps = anneau(band, orne), deco = bijoux(orne, band);
  const parts = ECLATS[band];
  let svg = corps + (band === "grave" ? "" : deco);
  if (parts) svg = parts.map(([a, b, x, y, r]) => { const id = nom("ec"); return `<clipPath id="${id}"><path d="${dentele(a, b)}"/></clipPath><g transform="translate(${x} ${y}) rotate(${r} 256 256)"><g clip-path="url(#${id})">${corps}</g></g>`; }).join("") + (band === "brise" ? deco : "");
  if (band === "grave") svg += g(deco, 256, 256, 0, 1).replace("translate(256 256)", "translate(0 0)");
  if (band === "raye") { // Deux morsures au bord et des griffures claires.
    const id = nom("mo"), mord = [[64, 1.25], [147, 1.6], [318, 1]].map(([a, k]) => `<path d="M${[[262, -7], [240, -5], [234, -2], [238, 0.5], [229, 2.5], [241, 5], [262, 7]].map(([r, q]) => P(r, a + q * k).map((v) => v.toFixed(1)).join(" ")).join("L")}Z" fill="#000"/>`).join("");
    svg = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="532" height="532"><rect x="-10" y="-10" width="532" height="532" fill="#fff"/>${mord}</mask><g mask="url(#${id})">${svg}</g>` +
      [[22, 1], [29, 1.15], [36, 0.9], [200, 1], [207, 1.1], [280, 1], [287, 0.8]].map(([a, k]) => { const [x0, y0] = P(214, a - 7 * k), [x1, y1] = P(246, a + 8 * k); return trait([[x0, y0], [x1, y1]], 11, ENCRE, "fuseau") + trait([[x0 + 1, y0 + 1], [x1 - 1, y1 - 1]], 5.6, "#FFF6DC", "fuseau"); }).join("");
  }
  if (band === "brise") svg += crevasse(40, 7, 1.4) + crevasse(76, 5.5, -1) + crevasse(164, 6, 1) + crevasse(205, 7, -1.4) + crevasse(246, 5.5, 1) + crevasse(300, 7, 1.3);
  if (band === "grave") svg += [12, 62, 78, 148, 206, 222, 272, 300].map((a, i) => crevasse(a, 7, i % 2 ? 1.4 : -1.4)).join("") + [[110, 236, 20], [245, 238, -30], [327, 230, 10]].map(([a, r, q]) => { const [x, y] = P(r, a); return g(masse("-8,-5! 5,-8! 9,5! -3,8!", OR, aplat("0,-8 10,-8 10,8 0,8", "#85513A"), 1.8), x, y, q); }).join("");
  const id = nom("rg"), braise = band === "grave" ? [{ id: "braise", svg: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="256" cy="256" r="256"><stop offset=".81" stop-color="#FF4A3A" stop-opacity="0"/><stop offset=".85" stop-color="#FF4A3A" stop-opacity=".95"/><stop offset=".93" stop-color="#FF5A3A" stop-opacity=".9"/><stop offset="1" stop-color="#FF4A3A" stop-opacity="0"/></radialGradient><circle cx="256" cy="256" r="256" fill="url(#${id})"/>` }] : [];
  // Le trou central reste net, même quand un éclat bouge.
  const trou = nom("tr");
  return [...braise, { id: "anneau", svg: `<mask id="${trou}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><circle cx="256" cy="256" r="212" fill="#000"/></mask><g mask="url(#${trou})">${contour(svg, { e: 1.1, boite: [-10, -10, 532, 532] })}</g>` }];
}

/** Fond d'écran : crépuscule bleu, grande rosace-rouage à demi effacée, dragon au loin. */
export function backdrop() {
  const id = nom("nuit"), T = "#56619F", t2 = "#4A5592", or = "#6870A0";
  const motif = (i) => { const a = i * 20; const [x, y] = tour(360, 600, 262, a); return i % 2 ? g(`<path d="M0 -20C14 -12 12 8 0 18C-12 8 -14 -12 0 -20Z" fill="${T}"/><path d="M-20 -2C-8 -6 -2 6 0 18C-14 16 -22 8 -20 -2ZM20 -2C8 -6 2 6 0 18C14 16 22 8 20 -2Z" fill="${t2}"/>`, x, y, a) : rond(x, y, 13, t2, 0) + cercle(x, y, 13, T, 2.4) + cercle(x, y, 5, T, 2.4); };
  const dents = Array.from({ length: 36 }, (_, i) => { const [x, y] = tour(360, 600, 306, i * 10); return `<rect x="-13" y="-14" width="26" height="28" rx="6" fill="${t2}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 10})"/>`; }).join("");
  const bras = Array.from({ length: 6 }, (_, i) => { const a = i * 60, q = [tour(360, 600, 56, a), tour(360, 600, 130, a + 16), tour(360, 600, 226, a + 6)]; return `<path d="${ruban(q, 20, "plein").d}" fill="${t2}"/>`; }).join("");
  // Dragon en coup de fouet, tourné vers la gauche.
  const c = "#5A66A8", co = "#465090", cl = "#6670A6";
  const corps = ruban("250,540 300,520 330,560 380,590 440,580 480,620 460,680 400,690 380,740 430,768 470,760", 46, (u) => 0.34 + 0.66 * Math.sin(Math.min(1, u * 1.05 + 0.1) * 3.1) ** 0.9);
  const aile = (s) => `<path d="${s}" fill="${co}"/>`;
  const dragon =
    aile("M400 580C430 500 510 440 600 430C580 460 590 490 604 512C570 508 548 520 540 546C516 540 494 552 486 580C460 572 430 576 400 580Z") + `<path d="${corps.d}" fill="${c}"/><path d="${corps.bande(0.1, 1)}" fill="${co}"/>` +
    `<path d="M356 574C330 490 360 400 430 350C426 390 446 420 474 436C444 446 430 470 434 500C410 504 396 526 396 556C382 556 366 562 356 574Z" fill="${c}"/><path d="${ruban("360,570 356,480 428,356", 5, "queue").d}${ruban("362,566 390,490 470,438", 4, "queue").d}${ruban("368,566 396,524 432,500", 4, "queue").d}" fill="${cl}"/>` +
    `<path d="M272 520C250 512 222 522 196 546C206 552 218 552 228 550C222 558 218 562 210 566C234 574 262 566 282 552Z" fill="${c}"/><path d="${ruban("262,520 280,496 312,488", 11, "queue").d}${ruban("270,526 296,508 326,508", 9, "queue").d}" fill="${cl}"/><circle cx="242" cy="535" r="3.6" fill="#6A74A8"/>` + `<path d="${ruban([[430, 768], [476, 758], [522, 746], ...spirale(540, 716, 28, 5, 90, -260, 10)], 16, "queue").d}" fill="${c}"/>`;
  const nu = (x, y, k, a, b, tr, s) => nuage(x, y, k, a, b, tr, undefined, s);
  const etoiles = [[80, 120, 5], [210, 70, 4], [360, 150, 5], [520, 84, 4], [640, 170, 5], [120, 260, 4], [600, 290, 4], [300, 250, 3.4], [60, 420, 4], [670, 440, 4], [460, 220, 3.4]].map(([x, y, r]) => etoile(x, y, r * 1.6, "#6670A4", 0)).join("");
  return [
    { id: "fond", svg: `<defs>${degrade(id, [[0, "#29305F"], [0.35, "#364180"], [0.62, "#3F4A88"], [1, "#282F5E"]])}</defs><rect width="720" height="1440" fill="url(#${id})"/>` + etoiles },
    { id: "rosace", svg: `<g opacity=".62">${dents}${cercle(360, 600, 262, t2, 70)}${cercle(360, 600, 262, "#434E8C", 58)}${bras}${cercle(360, 600, 54, t2, 22)}${cercle(360, 600, 226, T, 2.6)}${cercle(360, 600, 298, T, 2.6)}${Array.from({ length: 18 }, (_, i) => motif(i)).join("")}</g>` },
    { id: "dragon", svg: `<g opacity=".92">${dragon}</g>` },
    { id: "nuages", svg: `<g opacity=".85">${nu(120, 880, 1.5, "#445093", "#3A4584", "#58639F")}${nu(610, 930, 1.6, "#445093", "#3A4584", "#58639F", -1)}${nu(340, 1010, 1.9, "#3C4785", "#343E78", "#4F5A97")}</g>` },
    { id: "sol", svg: `<path d="M0 1100C140 1040 260 1050 380 1090C520 1130 620 1080 720 1060V1440H0Z" fill="#323B74"/><path d="M0 1190C160 1150 300 1180 420 1200C560 1220 640 1180 720 1170V1440H0Z" fill="#2B3367"/>` + [[70, 1184, 1, 1], [650, 1190, 1.1, -1]].map(([x, y, k, s]) => g(["0,0 -20,-60 10,-120 -10,-170", "0,0 30,-50 26,-100 60,-130", "0,0 -40,-30 -50,-70 -84,-84"].map((q) => `<path d="${ruban(q, 9, "dresse").d}" fill="#465190"/>`).join("") + [[-10, -172, 17], [62, -132, 14], [-86, -86, 13]].map(([a, b, r]) => [0, 60, 120, 180, 240, 300].map((q) => `<path d="M0 0C${-r * 0.7} ${-r * 0.7} ${-r * 0.4} ${-r * 1.5} 0 ${-r * 1.2}C${r * 0.4} ${-r * 1.5} ${r * 0.7} ${-r * 0.7} 0 0Z" fill="${q % 120 ? "#4C5796" : "#535F9E"}" transform="translate(${a} ${b}) rotate(${q})"/>`).join("") + rond(a, b, r * 0.3, "#666FA0", 0)).join(""), x, y, 0, k * s, k)).join("") },
  ];
}
