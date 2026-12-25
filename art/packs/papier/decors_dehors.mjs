// Les décors de plein vent : le ravin (fin d'après-midi), les sables (midi), le point d'eau (heure bleue), les montagnes (éclaircie).
// Sur un téléphone, la scène de combat ne montre que la bande du milieu (x de 350 à 610) : elle doit se suffire.
import {
  P, alea, clair, courbe, croissant, dans, disque, eclat, feuille, fil, flamme, fuseau, goutte, herbe, lame, meches, montre, nappe, nuage, plaque, poser, rocher, rouage, ruban, sapin, sombre, tissu, volume, volute,
} from "./style.mjs";
import { finir, lueur, miettes, plis } from "./bestiaire.mjs";
import { ciel, colline, pics } from "./decors.mjs";
import { dragonLointain } from "./fond.mjs";

const monter = (liste) => finir(liste, { w: 960, h: 540 });
/** Des oiseaux de papier : [[x, y, taille], …]. */
export const oiseaux = (liste, couleur) => liste.map(([x, y, t]) => poser(feuille("M-20 -6Q-8 -12 0 0Q8 -12 20 -8Q8 -4 0 8Q-8 -2 -20 -6Z", couleur, 1), x, y, -8, t)).join("");
/** Une guirlande de fanions entre deux points. */
export const fanions = (x0, y0, x1, y1, creux, couleurs, n = 7) => {
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * creux * t * (1 - t)];
  const parCouleur = couleurs.map((c, k) => feuille(Array.from({ length: n }, (_, i) => i).filter((i) => i % couleurs.length === k).map((i) => { const [a, b] = [at((i + 0.14) / n), at((i + 0.86) / n)]; return `M${a.map(Math.round).join(" ")}L${b.map(Math.round).join(" ")}L${Math.round((a[0] + b[0]) / 2 + 2)} ${Math.round((a[1] + b[1]) / 2 + 30)}Z`; }).join(""), c, 1)).join("");
  return `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + creux * 2} ${x1} ${y1}" fill="none" stroke="${P.creme}" stroke-width="2.4"/>${parCouleur}`;
};

// ---------------------------------------------------------------------------------------------------
/** Une tente de peaux : (x, y) = le milieu du bas. */
const tente = (x, y, t, c, { m = 1, piece = "" } = {}) =>
  poser(
    feuille(ruban([[-14, -116], [8, -84]], 5) + ruban([[14, -118], [-8, -84]], 5), P.bois, 1) + volume("M-84 0L-50 -34L-10 -94H10L52 -30L84 0Z", c, { h: 2, dx: -6, dy: -5, t: 0.24 }) + feuille("M10 -94L52 -30L84 0H46L24 -40Z", sombre(c, 0.2), 0) + feuille("M-6 -78L-32 0H20Z", "#5b3f66", 0) + feuille("M-6 -78L-32 0H-46L-18 -44Z", clair(c, 0.34), 1) + (piece ? feuille(plaque(28, -28, 20, 18, 3), piece, 1) : "") + feuille(ruban([[-60, -26], [-104, 2]], 2.6) + ruban([[60, -24], [104, 2]], 2.6), P.lin, 0),
    x, y, 0, [t * m, t]);

/** Le ravin : le camp des pillards au bord du vide, un pont de cordes, la lumière de cinq heures. */
export function ravin() {
  const [LOIN, MI, PRES] = ["#e3aeb0", "#dd9478", "#cd7a64"];
  // une falaise : crête en marches, strates
  const falaise = (pts, c, bandes, h = 2) => {
    const d = `M${pts.map((p) => p.join(" ")).join("L")}Z`;
    return volume(d, c, { h, dx: -8, dy: -5, t: 0.2, dessus: bandes.map(([y, e, k]) => feuille(ruban([[-60, y], [180, y + 7], [420, y - 5], [700, y + 6], [1020, y - 4]], e), k, 0)).join("") });
  };
  const mesas = falaise([[-40, 440], [-40, 236], [40, 230], [58, 250], [120, 246], [140, 292], [206, 296], [222, 336], [300, 340], [320, 440]], LOIN, [[270, 9, clair(LOIN, 0.35)], [316, 6, sombre(LOIN, 0.14)]], 1) + falaise([[640, 440], [656, 306], [700, 300], [716, 244], [800, 238], [816, 216], [900, 212], [920, 250], [1000, 254], [1000, 440]], LOIN, [[262, 9, clair(LOIN, 0.35)], [310, 6, sombre(LOIN, 0.14)]], 1);
  const fondGorge = falaise([[330, 460], [342, 330], [392, 326], [404, 290], [452, 286], [462, 270], [520, 270], [534, 300], [590, 304], [604, 340], [660, 344], [664, 460]], clair(LOIN, 0.28), [[322, 8, clair(LOIN, 0.6)], [364, 6, LOIN]], 1) + feuille("M478 272C474 320 482 360 476 410H508C500 360 508 320 504 272Z", "#d6eef2", 1) + feuille(ruban([[486, 276], [484, 340], [488, 404]], 5) + ruban([[498, 276], [500, 340], [496, 404]], 4), "#ffffff", 0) + nappe({ x0: 330, x1: 660, y: 404, bas: 450, bosse: 18, couleur: "#fdeedb", graine: 5, h: 1 });
  const rives = falaise([[-40, 470], [-40, 322], [120, 318], [300, 324], [372, 322], [378, 348], [402, 356], [398, 392], [424, 402], [430, 470]], MI, [[352, 9, clair(MI, 0.3)], [386, 7, sombre(MI, 0.18)], [414, 10, clair(MI, 0.22)]]) + falaise([[560, 470], [568, 402], [592, 396], [588, 352], [608, 344], [612, 312], [760, 308], [1000, 314], [1000, 470]], MI, [[344, 9, clair(MI, 0.3)], [378, 7, sombre(MI, 0.18)], [410, 10, clair(MI, 0.22)]]);
  // le pont, sa barrière et son treuil
  const yPont = (t) => 320 - 8 * t + 76 * t * (1 - t);
  const pont = feuille(Array.from({ length: 19 }, (_, i) => { const t = (i + 0.5) / 19; return plaque(Math.round(368 + 246 * t - 5), Math.round(yPont(t)), 10, 7, 2); }).join(""), "#b57a4e", 1) + `<path d="M368 284Q491 356 614 276M368 320Q491 358 614 312" fill="none" stroke="#8d5a4a" stroke-width="3.4"/><path d="${Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9; return `M${Math.round(368 + 246 * t)} ${Math.round(yPont(t))}V${Math.round(284 - 8 * t + 144 * t * (1 - t))}`; }).join("")}" stroke="#8d5a4a" stroke-width="2" fill="none"/>` + feuille(plaque(360, 270, 11, 56, 3) + plaque(612, 262, 11, 54, 3), "#8d5a4a", 1) + rouage(618, 290, 15, { dents: 10, h: 1 });
  const camp = tente(92, 326, 0.72, "#c98a62", { piece: "#7fb0a4" }) + tente(196, 330, 0.86, "#e0b06c") + tente(300, 330, 0.56, "#b9695f", { m: -1 }) + tente(720, 316, 0.7, "#b9695f") + tente(812, 318, 0.86, "#c98a62", { m: -1, piece: "#e0b34f" }) +
    // la tour de guet et son drapeau
    feuille(plaque(872, 210, 7, 108, 2) + plaque(918, 210, 7, 108, 2), "#8d5a4a", 1) + feuille(ruban([[876, 312], [920, 256]], 4) + ruban([[920, 312], [876, 256]], 4), "#8d5a4a", 0) + volume("M862 214H936V196H926V186H914V196H886V186H872V196H862Z", "#b57a4e", { h: 1, dx: -3, dy: -3 }) + feuille(plaque(896, 128, 4, 66, 1), "#8d5a4a", 0) + feuille("M900 130L940 140L924 150L936 164L900 160Z", "#c0475a", 1);
  const feu = lueur(262, 452, 62, "#ffb648", 0.7) + flamme(262, 456, 0.42, { h: 1 }) + feuille(ruban([[238, 460], [286, 452]], 8) + ruban([[240, 451], [284, 461]], 8), P.cuirSombre, 1) + `<path d="M232 460L262 396L292 460" fill="none" stroke="#8d5a4a" stroke-width="4"/>` + volume("M246 418H278C280 436 272 444 262 444C252 444 244 436 246 418Z", P.fer, { h: 1, dx: -3, dy: -3 }) + volute(286, 372, 13, { suite: [[276, 392], [264, 406]], couleur: "#fff3df", e: 6 });
  const r = alea(5);
  const touffes = Array.from({ length: 13 }, () => { const x = r() * 960; return x > 330 && x < 640 ? "" : herbe(x, 420 + r() * 60, 0.45 + r() * 0.4, "#9a9a62"); }).join("");
  return monter([
    ["ciel", ciel(["#8fb0cf", "#e9cfa6", "#ffd98f", "#ffb980"], { x: 556, y: 196, r: 46, couleur: "#fff6d6", lueur: "#fff0b8" }) + nuage(250, 92, 1.0, { couleur: "#ffe6c0" }) + nuage(724, 104, 1.15, { couleur: "#ffd3b0" }) + nuage(430, 60, 0.55, { couleur: "#f7e3c8" }) + poser(dragonLointain("#a98bb8"), 448, 142, -6, 0.3)],
    ["lointain", poser(mesas + fondGorge, 0, -34) + oiseaux([[640, 208, 0.6], [668, 192, 0.45]], "#8a6a9a")],
    ["rives", poser(rives + pont + camp, 0, -34)],
    ["plaine", colline([[60, 402], [260, 410], [480, 398], [700, 410], [900, 400]], "#efc794") + touffes + poser(feu, 0, -24) + miettes([[90, 470, 7], [104, 476, 5], [716, 470, 8], [736, 476, 5], [850, 466, 6]], "#c98e6e") + colline([[80, 506], [300, 516], [520, 510], [760, 518], [900, 502]], "#dca676", 3)],
    ["coulisses", feuille("M-20 -20H66L52 36L74 84L46 128L60 190L30 238L48 300L22 352L40 410L20 460L44 500L34 560H-20Z", "#a8607a", 3) + feuille("M980 -20H890L906 30L880 92L912 140L896 208L928 250L910 316L936 372L920 430L940 486L922 560H980Z", "#a8607a", 3) + plis([[-10, 100, 44, 112, 7, 0], [-10, 250, 26, 262, 7, 0], [912, 110, 970, 96, 7, 0], [926, 330, 970, 322, 7, 0]], sombre("#a8607a", 0.2)) + fanions(60, 26, 330, -14, 34, ["#c0475a", "#e8b34f", "#5fa39c"], 7) + fanions(896, 40, 640, -14, 30, ["#5fa39c", "#c0475a", "#e8b34f"], 6)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** Les sables à midi : une montre de géant, les côtes d'un très vieux dragon, un mirage. */
export function sable() {
  const OS = "#fbefd9";
  const mirage = `<g opacity=".8">${feuille("M392 322V292H404V268L412 252L420 268V292H438V276C438 262 450 254 460 250C470 254 482 262 482 276V292H498V240L508 218L518 240V292H536V282C536 272 544 268 550 266C556 268 564 272 564 282V292H580V272L586 260L592 272V322Z", "#e9e6cf", 1)}${feuille([[412, 286, 4, 12], [460, 284, 6, 14], [508, 262, 4, 14], [508, 286, 4, 12], [550, 292, 4, 10]].map(([x, y, a, b]) => plaque(x - a / 2, y, a, b, 2)).join(""), "#bfd9d2", 0)}</g>`;
  const dune = (pts, c, ombres = []) => colline(pts, c) + ombres.map((d) => `<path d="${d}" fill="${sombre(c, 0.13)}"/>`).join("");
  const rides = (liste, c) => feuille(liste.map(([x, y, l, k]) => fuseau(x, y, x + l, y + (k ?? 4), 4, 7)).join(""), c, 0);
  // la montre de géant, à demi avalée
  const horloge = poser(
    rouage(0, 0, 128, { dents: 30, creux: 13, moyeu: 0, h: 3, couleur: "#dba552" }) + volume(disque(0, 0, 100), OS, { h: 1, dx: -5, dy: -6 }) + feuille(Array.from({ length: 12 }, (_, i) => disque(Math.round(Math.cos((i * Math.PI) / 6) * 80), Math.round(Math.sin((i * Math.PI) / 6) * 80), i % 3 ? 4.5 : 9)).join(""), P.laiton, 0) + feuille(lame(0, 14, -26, -62, 16), "#7b6aa4", 1) + feuille(lame(-8, 6, 54, -34, 15), "#7b6aa4", 1) + feuille(disque(0, 0, 11), P.laiton, 1) + feuille(ruban([[34, -96], [22, -60], [40, -34], [30, -8]], 3), sombre(OS, 0.3), 0) + feuille(plaque(-15, -158, 30, 30, 6), "#dba552", 1) + feuille(`${disque(0, -176, 30)}${disque(0, -176, 18)}`, "#c98f45", 2),
    286, 374, -20, 0.92);
  // le vieux dragon : les côtes, l'échine, le crâne qui rit encore
  const cote = (x, h, m = 1) => ruban([[x, 424], [x - 26 * m, 424 - h * 0.5], [x - 6 * m, 424 - h * 0.92], [x + 30, 424 - h]], [15, 17, 14, 8]);
  const dragon =
    feuille([[868, 96], [818, 122], [764, 134]].map(([x, h]) => cote(x + 22, h * 0.94)).join(""), sombre(OS, 0.2), 1) + feuille([[848, 104], [796, 132], [742, 146], [690, 128]].map(([x, h]) => cote(x, h)).join(""), OS, 2) + feuille([[896, 334], [872, 318], [846, 304], [818, 294], [790, 286], [762, 282], [734, 284], [708, 292]].map(([x, y]) => disque(x, y, 12, 9) + lame(x, y - 4, x + 8, y - 24, 12, 0)).join(""), OS, 2) +
    poser(volume("M-74 26C-78 6 -60 -4 -40 -8C-24 -34 6 -44 34 -34C58 -26 66 -4 60 16L34 26L18 18L-10 28L-40 30Z", OS, { h: 2, dx: -4, dy: -5, t: 0.22 }) + feuille(lame(30, -28, 92, -66, 20, 14) + lame(44, -16, 104, -36, 16, 10), OS, 2) + feuille(disque(8, -12, 12, 11) + disque(-60, 8, 4, 3), "#a8816f", 0) + feuille("M-70 24L-60 38L-50 26L-38 40L-28 27L-14 38L-4 25L10 34L20 20L-10 28L-40 30Z", OS, 1), 652, 394, 8, 0.96);
  // la caravane, minuscule, sur la crête
  const chameau = (x, y, t) => `<path transform="translate(${x} ${y}) scale(${t})" d="M-14 0V-14C-16 -20 -10 -24 -6 -20C-4 -28 4 -28 6 -20C10 -20 12 -24 14 -32L22 -33L22 -29L17 -27C16 -18 14 -14 12 -12V0H9V-11H-8V0Z" fill="#b2788a"/>`;
  const caravane = [[452, 364, -0.8], [480, 361, -0.9], [510, 360, -0.85], [538, 361, -0.8]].map(([x, y, t]) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${chameau(x, y, -t)}</g>`).join("");
  return monter([
    ["ciel", ciel(["#62b8d4", "#9ed8da", "#e9f0d4", "#ffe9b6"], { x: 494, y: 124, r: 50, couleur: "#fffdf2", anneau: "#f2c45e", lueur: "#fffbe0" }) + nuage(250, 74, 0.8, { couleur: "#f3f6e8" }) + nuage(730, 54, 0.62, { couleur: "#e3f1ea" }) + oiseaux([[628, 150, 0.6], [660, 134, 0.8], [690, 160, 0.5]], "#6f9fb4")],
    ["lointain", mirage + dune([[80, 330], [250, 306], [420, 330], [620, 320], [820, 300]], "#fbe3b0", ["M250 306C300 312 340 326 380 330C330 340 280 350 250 306Z", "M830 300C880 310 920 330 1000 340V360C920 350 860 340 830 300Z"]) + caravane],
    ["dunes", dune([[100, 372], [320, 352], [520, 368], [700, 384], [900, 356]], "#f6d293", ["M318 352C372 358 430 366 500 368C440 384 360 392 318 352Z"]) + dragon + horloge],
    ["plaine", dune([[80, 412], [240, 402], [420, 412], [640, 408], [860, 398]], "#eec07d") + rides([[330, 448, 90], [470, 456, 120], [640, 448, 80], [120, 452, 100], [760, 446, 110]], sombre("#eec07d", 0.1)) + rocher(178, 424, 44, 26, { couleur: "#e3c7a4", graine: 4 }) + rocher(628, 422, 30, 16, { couleur: "#e3c7a4", graine: 9 }) + poser(volume("M-14 0C-16 -20 -16 -46 -8 -58C0 -66 10 -60 12 -48C16 -30 14 -14 14 0Z", "#8fb98a", { h: 1, dx: -4, dy: -3 }) + volume("M12 -24C26 -22 30 -32 28 -46C36 -48 40 -38 38 -28C36 -14 24 -10 12 -12Z", "#8fb98a", { h: 1, dx: -3, dy: -3 }) + feuille(disque(2, -62, 7, 6), "#f08f9c", 1), 896, 432, 0, 1.1) + poser(volume("M-14 0C-16 -20 -16 -46 -8 -58C0 -66 10 -60 12 -48C16 -30 14 -14 14 0Z", "#8fb98a", { h: 1, dx: -4, dy: -3 }), 58, 470, 0, 0.7)],
    ["devant", dune([[80, 492], [300, 480], [520, 500], [760, 484], [900, 496]], "#e4ac6b") + rides([[180, 508, 120], [420, 518, 150], [660, 506, 120]], sombre("#e4ac6b", 0.1))],
    // les coulisses : un vélum rayé, deux mâts
    ["coulisses", feuille(plaque(20, -20, 14, 580, 4) + plaque(926, -20, 14, 580, 4), "#b77d5c", 2) + tissu("M-20 -20H330C290 20 230 40 170 40C120 90 70 110 -20 116Z", "#e8806f", [], { h: 3, dessus: [[-20, 10, 330, -26], [-20, 52, 210, 26], [-20, 92, 120, 66]].map(([a, b, c, d]) => feuille(ruban([[a, b], [(a + c) / 2, (b + d) / 2 + 12], [c, d]], 17), "#fff0d8", 0)).join("") }) + tissu("M980 -20H650C690 16 740 34 800 36C850 84 900 100 980 104Z", "#e8806f", [], { h: 3, dessus: [[980, 8, 650, -26], [980, 48, 760, 24], [980, 84, 850, 62]].map(([a, b, c, d]) => feuille(ruban([[a, b], [(a + c) / 2, (b + d) / 2 + 12], [c, d]], 17), "#fff0d8", 0)).join("") }) + fil(170, 40, 78) + rouage(170, 92, 14, { dents: 10, h: 1 }) + fil(800, 36, 64) + eclat(800, 74, 11)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** Un palmier : (x, y) = le pied, haut d'environ 250 × taille ; penche : déport de la tête. */
const palmier = (x, y, t, penche, c = "#4f8f8d", tronc = "#a9728a") => {
  const [a, b] = [penche, -236];
  const palme = (dx, dy, l, p) => lame(a, b, a + dx, b + dy, l, p);
  return poser(
    volume(ruban([[0, 0], [penche * 0.2, -90], [penche * 0.6, -170], [a, b]], [26, 20, 16, 13]), tronc, { h: 2, dx: -4, dy: 0, t: 0.26 }) + feuille([0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map((k) => { const px = penche * k * k * 1.05; return fuseau(px - 12 + k * 4, b * k, px + 12 - k * 4, b * k - 2, 5, 4); }).join(""), sombre(tronc, 0.3), 0) +
      feuille(palme(-110, 30, 40, -34) + palme(112, 26, 40, 34) + palme(-64, 76, 34, -24) + palme(70, 72, 34, 24), sombre(c, 0.24), 2) + feuille(palme(-98, -26, 38, -30) + palme(100, -30, 38, 30), c, 2) + feuille(palme(-46, -64, 32, -16) + palme(50, -66, 32, 16) + palme(6, 60, 26, 6), clair(c, 0.14), 2) + feuille(disque(a - 9, b + 10, 9) + disque(a + 9, b + 12, 9), "#d9a05f", 1),
    x, y, 0, t);
};
/** Le point d'eau, à l'heure bleue : la lune s'y baigne, et l'eau reflète un dragon que le ciel ne montre pas. */
export function oasis() {
  const EAU = "#6cc3d2";
  const mare = courbe([[196, 420], [300, 392], [480, 384], [670, 392], [770, 418], [700, 452], [500, 464], [290, 456]]);
  const eau = volume(courbe([[176, 420], [290, 384], [480, 374], [680, 384], [792, 418], [712, 462], [500, 476], [280, 466]]), "#e6b79a", { h: 1, dx: 0, dy: -4 }) + feuille(mare, EAU, 0) + dans(mare,
    feuille(ruban([[190, 398], [480, 380], [780, 400]], 20), sombre(EAU, 0.24), 0) + `<ellipse cx="486" cy="428" rx="52" ry="24" fill="#fff1d2" opacity=".95"/>` + feuille([[300, 420, 90], [560, 436, 110], [420, 452, 90], [620, 412, 70], [250, 436, 60]].map(([x, y, l]) => fuseau(x, y, x + l, y, 5, 0)).join(""), clair(EAU, 0.55), 0) + `<g opacity=".5" transform="translate(486 428) scale(1 -.62)">${`<g transform="scale(.36)">${dragonLointain("#4f6aa8")}</g>`}</g>`);
  const nenuphar = (x, y, t, f) => poser(feuille("M0 0L22 -5A24 9 0 1 1 20 6Z", "#7fc9a4", 1) + (f ? feuille(lame(-2, -2, -14, -16, 9, 0) + lame(-2, -2, 10, -16, 9, 0) + lame(-2, -2, -2, -22, 10, 0), "#ffd3dd", 1) : ""), x, y, 0, t);
  const roseaux = (x, y, t, m = 1) => poser(meches([[-10, 0, -34, -70, 9, -6], [-4, 0, -10, -96, 9, -4], [4, 0, 14, -84, 9, 5], [10, 0, 38, -58, 9, 7]], "#5c9f92", 1) + feuille(plaque(-15, -108, 8, 26, 4) + plaque(12, -98, 8, 24, 4), "#a9728a", 1), x, y, 0, [t * m, t]);
  // la noria : une roue à godets, un rouage de laiton
  const noria = `<g>${feuille(plaque(748, 300, 10, 130, 3) + plaque(842, 300, 10, 130, 3), "#8a6596", 1)}${rouage(800, 340, 74, { dents: 16, creux: 9, moyeu: 10, rayons: 8, couleur: "#c08a72", h: 2 })}${feuille(Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4 + 0.2; return plaque(Math.round(800 + Math.cos(a) * 72 - 8), Math.round(340 + Math.sin(a) * 72 - 6), 16, 13, 3); }).join(""), "#e0b06c", 1)}${rouage(800, 340, 24, { dents: 10, h: 1 })}${feuille("M716 306C740 300 752 304 762 312L760 322C748 316 736 314 718 318Z", "#d6eef2", 0)}</g>`;
  const lampe = (x, y, l) => fil(x, y - l, y - 14, P.lin) + lueur(x, y, 46, "#ffd98a", 0.8) + poser(feuille("M-11 -12H11L14 0L10 14H-10L-14 0Z", "#ffe3a0", 1) + feuille(plaque(-12, -17, 24, 6, 2) + plaque(-11, 12, 22, 5, 2), P.laiton, 1), x, y);
  const r = alea(9);
  const etoiles = Array.from({ length: 24 }, () => disque(r() * 960, r() * 130, 1 + r() * 1.4)).join("");
  return monter([
    ["ciel", ciel(["#3f86b0", "#6fbcc4", "#bfdcd0", "#ffd3b4", "#ffb9a6"], { x: 486, y: 146, r: 50, couleur: "#fffaea", anneau: "#f2d694", lueur: "#f4fbe8" }) + `<path d="${etoiles}" fill="#fff6e0" opacity=".85"/>` + eclat(330, 70, 9) + eclat(620, 60, 11) + eclat(700, 150, 7) + nuage(270, 184, 0.9, { couleur: "#f6cfc6" }) + nuage(690, 222, 0.8, { couleur: "#ffc4b4" })],
    ["lointain", poser(colline([[60, 300], [240, 276], [420, 306], [640, 292], [860, 268]], "#8fb6c0", 1) + `<path d="M240 276C290 290 330 300 390 304C330 326 270 330 240 276ZM860 268C900 276 940 296 1000 304V330C930 326 880 316 860 268Z" fill="${sombre("#8fb6c0", 0.14)}"/>` + colline([[100, 336], [300, 322], [520, 338], [720, 326], [900, 334]], "#e0b0b4") + palmier(352, 342, 0.34, -16, "#5fa09c", "#a8808e") + palmier(376, 344, 0.26, 12, "#5fa09c", "#a8808e") + palmier(604, 340, 0.3, 14, "#5fa09c", "#a8808e"), 0, -40)],
    ["rive", poser(colline([[80, 366], [300, 360], [500, 366], [700, 358], [900, 366]], "#f2c6a8") + noria + poser(eau + nenuphar(336, 432, 0.9, true) + nenuphar(382, 446, 0.7) + nenuphar(650, 432, 0.9, true) + nenuphar(604, 448, 0.65), 0, 110, 0, [1, 0.72]), 0, -40)],
    ["plaine", colline([[60, 398], [240, 406], [480, 410], [700, 406], [900, 396]], "#e8b092") + roseaux(226, 416, 0.84) + roseaux(726, 416, 0.9, -1) + rocher(282, 428, 46, 24, { couleur: "#b79ac4", graine: 3 }) + rocher(690, 430, 36, 20, { couleur: "#b79ac4", graine: 8 }) + miettes([[330, 470, 4], [604, 480, 4], [160, 474, 5], [820, 470, 5], [470, 494, 4]], "#c98a78", 0) + colline([[80, 520], [300, 526], [520, 522], [760, 528], [900, 516]], "#c98a86", 3)],
    ["coulisses", palmier(66, 560, 1.72, 60, "#3f7f8c", "#8f6390") + palmier(898, 560, 1.6, -54, "#3f7f8c", "#8f6390") + lampe(214, 224, 60) + lampe(746, 236, 66) + fil(300, -10, 40) + croissant(300, 54, 12)],
  ]);
}

// ---------------------------------------------------------------------------------------------------
/** Les montagnes Bleues entre deux averses : des gouttes au bout de fils, une nacelle, et une crête qui ressemble à quelqu'un. */
export function montagnes() {
  const arc = ["#f3a7a0", "#f9cf9a", "#f7edb0", "#b5dcb4", "#a4c8ea", "#c0b2e4"].map((c, i) => `<circle cx="500" cy="420" r="${352 - i * 13}" fill="none" stroke="${c}" stroke-width="13.500"/>`).join("");
  const pluie = [[250, 96], [318, 40], [366, 150], [424, 70], [560, 52], [606, 128], [668, 74], [716, 172], [776, 60], [186, 160], [820, 128]].map(([x, y], i) => fil(x, -10, y - 16) + goutte(x, y, i % 3 ? 0.8 : 1.05, { couleur: "#7fc0ee" })).join("");
  // la dormeuse : une échine, une tête posée sur les pattes
  const DORT = "#7f97cc";
  const dormeuse =
    feuille([[640, 344, 646, 318], [672, 326, 682, 298], [708, 308, 722, 276], [748, 296, 764, 262], [790, 292, 808, 258], [832, 298, 848, 268], [870, 314, 886, 290]].map(([a, b, c, d]) => lame(a, b + 8, c, d, 26, 0)).join(""), sombre(DORT, 0.12), 1) + volume("M556 400C566 380 584 372 604 366C632 340 680 306 740 296C806 286 876 304 920 346C950 370 980 384 1000 392V440H548C544 424 548 410 556 400Z", DORT, { h: 2, dx: -5, dy: -9, t: 0.2 }) +
    volume("M548 420C540 404 552 388 574 384C586 370 606 366 626 372C650 380 660 400 652 416C640 432 606 430 588 428C570 430 554 430 548 420Z", clair(DORT, 0.1), { h: 1, dx: -4, dy: -6 }) + feuille(lame(624, 376, 672, 352, 16, 6) + lame(612, 370, 650, 340, 13, 5), clair(DORT, 0.3), 1) + feuille(fuseau(588, 398, 612, 396, 5, 6), sombre(DORT, 0.55), 0) + feuille(disque(558, 410, 3, 2.4), sombre(DORT, 0.5), 0) + volute(530, 384, 11, { sens: -1, depart: 70, suite: [[540, 396], [548, 404]], couleur: "#ffffff", e: 5 });
  // la nacelle : deux poulies à rouages, un fil d'une cime à l'autre
  const nacelle = `<path d="M-20 214Q470 300 980 150" fill="none" stroke="#5f6fa8" stroke-width="3"/>` + poser(rouage(-14, -4, 11, { dents: 8, h: 1 }) + rouage(14, -8, 11, { dents: 8, h: 1 }) + feuille(plaque(-3, 0, 6, 26, 1), P.fer, 0) + volume("M-30 26H30L26 62C20 70 -20 70 -26 62Z", "#e58a72", { h: 2, dx: -4, dy: -4 }) + feuille(plaque(-22, 34, 18, 15, 3) + plaque(4, 34, 18, 15, 3), "#fff0c0", 0) + feuille(plaque(-33, 22, 66, 7, 3), P.laiton, 1), 392, 256, -2, 0.92);
  const chute = feuille("M300 330C296 360 304 390 298 420H326C320 390 326 360 320 330Z", "#e6f6fb", 1) + feuille(ruban([[306, 334], [305, 376], [309, 414]], 4), "#ffffff", 0);
  const r = alea(7);
  const touffes = Array.from({ length: 14 }, () => { const x = r() * 960; return x > 350 && x < 620 ? "" : herbe(x, 424 + r() * 66, 0.5 + r() * 0.4, "#6fa39a"); }).join("");
  const pave = (x, y, l, a) => poser(volume(plaque(-l / 2, -9, l, 17, 8), "#d7dcea", { h: 1, dx: -3, dy: -3 }), x, y, a);
  const cairn = [[0, 0, 62, 22], [3, -20, 48, 20], [-3, -38, 38, 18], [2, -54, 26, 16], [0, -68, 16, 13]].map(([x, y, l, h], i) => volume(courbe([[806 + x - l / 2, 470 + y - h * 0.4], [806 + x - l * 0.3, 470 + y - h], [806 + x + l * 0.3, 470 + y - h], [806 + x + l / 2, 470 + y - h * 0.4], [806 + x + l * 0.3, 470 + y], [806 + x - l * 0.3, 470 + y]]), i % 2 ? "#c8c6de" : "#b3b9da", { h: 1, dx: -3, dy: -4 })).join("");
  return monter([
    ["ciel", ciel(["#76aee4", "#a8d0ee", "#e2eef0", "#fdf2d2"], { x: 566, y: 190, r: 40, couleur: "#fffbe8", anneau: "#fff1bd", lueur: "#fff8d8" }) + `<g opacity=".62">${arc}</g>` + nuage(196, 92, 1.2, { couleur: "#dbe6f6" }) + nuage(796, 78, 1.25, { couleur: "#c9d8f0" }) + nuage(520, 40, 0.8, { couleur: "#e6eef8" })],
    ["lointain", pics([[70, 190, 170], [240, 150, 150], [420, 214, 130], [560, 236, 120], [700, 196, 150], [880, 150, 180]], "#a5bfe8", 400, "#ffffff") + nappe({ y: 316, bas: 430, bosse: 26, couleur: "#c6d6f1", graine: 6, h: 1 }) + pics([[150, 226, 170], [330, 268, 110], [20, 250, 130]], "#7f9ed8", 420, "#fdfdff") + poser(chute + dormeuse, 0, -34) + nacelle + nappe({ y: 380, bas: 440, bosse: 24, couleur: "#b3c7ea", graine: 12, h: 1 })],
    ["plaine", colline([[60, 402], [260, 410], [480, 400], [700, 412], [900, 398]], "#a9cdbd") + touffes + [[470, 462, 52, -3], [532, 470, 46, 5], [436, 484, 60, 4], [512, 492, 64, -4], [592, 486, 44, 8]].map((p) => pave(...p)).join("") + poser(cairn, 0, -34) + sapin(150, 424, 0.9, { couleur: "#6b9db0" }) + sapin(196, 434, 0.7, { couleur: "#7dadb6" }) + sapin(720, 424, 0.72, { couleur: "#7dadb6" }) + colline([[80, 512], [300, 522], [520, 516], [760, 524], [900, 506]], "#84b2a8", 3)],
    ["coulisses", feuille("M-20 -20H60L40 40L78 96L38 140L64 210L30 262L58 330L26 384L52 440L30 500L46 560H-20Z", "#5e76b4", 3) + feuille("M980 -20H900L922 36L884 90L926 150L900 216L934 266L906 336L938 392L912 446L934 500L918 560H980Z", "#5e76b4", 3) + feuille("M-20 -20H60L40 40L66 78L20 60L-20 90ZM980 -20H900L922 36L894 74L940 56L980 84Z", "#f4f7ff", 1) + pluie],
  ]);
}
