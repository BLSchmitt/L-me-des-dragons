// La statue voilée : la déesse de la nuit sous son drap de plâtre. Le masque se fend, l'or paraît, un œil s'ouvre et
// vous regarde. Elle n'est pas fâchée ; elle attend qu'on finisse le travail.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PLATRE = "#e6e0f0";
const OR = "#f2b53f";
const NUIT = "#3d3a8c";
const RP = { ...R.tissu, o: "#5a4c98", fo: 0.6, l: "#ffffff", fl: 0.8, c: "#fff0d8", fc: 0.6 };
const TETE = [286, 212];

export const statue = () => [
  S.calque("aura", () => S.ovale(310, 270, 280, 280, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffe6a0", 0.6], [0.5, "#ffe6a0", 0.2], [1, "#ffe6a0", 0])) + S.socleAcier("#7a74b8")),
  S.calque("cape", () => couronne() + drapDerriere()),
  S.calque("corps", corps),
  S.calque("tete", tete),
  S.calque("cheveux", voile),
  S.calque("arme", main),
  S.calque("eclat", eclats),
];

const platre = (d, f = 12, c = PLATRE) => S.relief(S.trace(d, S.radial({ x: 0.3, y: 0.15, r: 1 }, S.clair(c, 0.6), c, S.ombre(c, 0.22))), { ...RP, f });
/** Une fêlure : l'or luit au fond. */
const felure = (d, e = 5) => S.ligne(d, "#ffc84a", e * 2.6, `opacity=".6" filter="${S.flou(3.4)}"`) + S.ligne(d, "#7a4a7c", e * 1.5) + S.ligne(d, "#ffdf7a", e * 0.8);

/** Un halo d'horlogerie : douze crans, un croissant épais qui luit, les phases de la lune. */
const couronne = () =>
  S.place(300, 172,
    S.metal(S.dentsDeRouage(0, 0, 158, 9, 36, 0.4) + S.rond(0, 0, 143), { couleur: S.ombre(OR, 0.1), f: 3, plus: 'fill-rule="evenodd"' }) +
    S.relief(S.trace(S.rond(0, 0, 146) + S.rond(-15, 12, 124), S.droit([0, 0, 1, 1], "#fff0b8", OR, "#c9802c"), 'fill-rule="evenodd"'), { ...R.metal, f: 5 }) +
    S.trace([-64, -32, 0, 32, 64].map((a) => { const t = ((a - 78) * Math.PI) / 180; return S.rond(Math.cos(t) * 134, Math.sin(t) * 134, 7.4 - Math.abs(a) / 24); }).join(""), "#fffbe6") + S.etincelles([[48, -142, 15], [-136, -52, 10]], "#ffffff"), { e: 0.97 });

const drapDerriere = () => platre(S.courbe([[196, 150], [290, 92], [390, 140], [430, 250], [452, 380], [488, 520], [470, 556], [180, 560], [150, 520], [180, 380], [168, 260]]), 18, S.ombre(PLATRE, 0.22));

function corps() {
  const robe = S.courbe([[232, 326], [300, 306], [368, 330], [404, 420], [440, 540], [452, 566], [330, 580], [200, 568], [206, 540], [226, 420]]);
  const plis = [[262, 350, 244, 450, 232, 580, 13], [312, 370, 306, 470, 300, 590, 13], [356, 360, 376, 460, 392, 580, 13]];
  return (
    platre(robe, 18) +
    S.dans(robe, S.trace(plis.map(S.meche).join(""), "#7a6cb0", `opacity=".5" filter="${S.flou(5, 0.2)}"`) + S.ligne("M280 390Q276 480 264 580M334 390Q344 480 350 580", "#ffffff", 7, `opacity=".7" filter="${S.flou(2.2, 0.2)}"`) +
      // un grand pan de plâtre est tombé : la robe d'or et de nuit, dessous
      S.trace("M330 452L356 440L372 462L400 456L420 500L452 516V600H318L330 560L312 536L336 512L318 480Z", "#5a3c80") +
      S.dans("M334 458L356 446L370 468L398 462L416 504L452 522V600H324L336 560L318 536L342 512L324 482Z", `<rect x="300" y="430" width="170" height="170" fill="${S.droit([0, 0, 1, 0.3], "#5a56c4", NUIT)}"/>` + S.ligne("M352 440Q356 520 344 600M396 450Q408 520 412 600", "#8f8af0", 6, `opacity=".6" filter="${S.flou(2.2)}"`) + S.trace(S.etoile(368, 492, 9) + S.etoile(396, 540, 11) + S.etoile(352, 552, 7) + S.etoile(424, 548, 6), "#ffdf7a"))) +
    // ceinture : les phases de la lune
    S.relief(S.ligne("M230 412Q310 438 398 408", OR, 13), { ...R.metal, f: 3 }) + S.metal(S.rond(312, 426, 20), { couleur: OR, f: 3 }) + S.trace(S.rond(312, 426, 14), NUIT) + S.trace(S.croissant(314, 426, 9.5), "#fff0b8") +
    felure("M242 470L256 486L246 506L264 524L258 546") + felure("M352 344L340 362L356 376L346 394", 4) +
    // le socle de temple
    platre(S.cadre(176, 548, 300, 26, 8), 5) + platre(S.cadre(156, 570, 340, 22, 8), 5)
  );
}

function tete() {
  const [x, y] = TETE;
  const commun = { x, y, e: 0.98, rot: -3, tour: -9, forme: S.VISAGES.coeur, oreilles: false, joues: 0 };
  const cil = "#5a4c80";
  const masque = S.tete({ ...commun, peau: PLATRE, iris: "#a9a4c8", yeux: { ouvertG: 0, ouvertD: 0, femme: true, w: 26, h: 27, y: 14, cil }, sourcils: { couleur: S.ombre(PLATRE, 0.22), e: 7, l: 44, y: -24, humeur: 3 }, bouche: { sorte: "coin", l: 18, y: 72, levre: S.ombre(PLATRE, 0.16) }, nez: { t: 0.9, y: 44 } });
  const or = S.tete({ ...commun, peau: OR, iris: "#ffcf4a", yeux: { ouvertG: 0.9, ouvertD: 0.9, lueur: "#ffd84a", femme: true, w: 27, h: 29, y: 14, regard: [-4, 1] }, sourcils: { couleur: "#8a5a2c", e: 7, l: 44, y: -24, humeur: -2 }, bouche: { sorte: "coin", l: 18, y: 72, levre: "#d98a2c" }, nez: { t: 0.9, y: 44 } });
  const bord = "M300 90L292 124L306 146L294 172L310 192L296 214L312 236L304 258L322 274L314 296L330 310L322 344H440V90Z";
  return masque + S.dans(bord, `<rect x="280" y="90" width="160" height="260" fill="#7a5a3a"/>`.replace(/<rect[^>]+>/, "") + or) + S.ligne("M300 96L292 124L306 146L294 172L310 192L296 214L312 236L304 258L322 274L314 296L330 310", "#6a4a86", 8) + S.ligne("M300 96L292 124L306 146L294 172L310 192L296 214L312 236L304 258L322 274L314 296L330 310", "#ffffff", 3.4, 'transform="translate(-4 0)" opacity=".9"') + felure("M294 172L270 164L256 176L238 168", 3.4) + felure("M304 258L280 264L270 280", 3);
}

/** Le voile, devant : il tombe du front et encadre le visage. */
function voile() {
  const cap = S.capuche({
    x: TETE[0], y: TETE[1], rot: -3, couleur: PLATRE, doublure: "#6a5ca8", lisere: null,
    dehors: [[-112, 150], [-130, 60], [-126, -30], [-92, -104], [-20, -140], [66, -128], [116, -70], [132, 20], [140, 110], [126, 170], [96, 130], [60, 118], [0, 124], [-60, 118], [-88, 140]],
    dedans: [[-86, 40], [-92, -16], [-76, -66], [-34, -90], [24, -92], [74, -66], [95, -14], [90, 44], [62, 90], [6, 112], [-52, 92]],
    plis: [[-20, -138, -86, -80, -112, 60, 9], [40, -136, 100, -70, 124, 60, 9], [90, -90, 116, 0, 122, 130, 7]],
  });
  return cap.bord.replace("fill-rule", "fill-rule") +
    S.relief(S.ligne("M188 152Q282 92 386 142", OR, 11), { ...R.metal, f: 3 }) + S.metal("M284 96L298 116L284 140L268 118Z", { couleur: OR, f: 3 }) + S.trace("M284 106L291 117L284 129L276 118Z", "#7f86ea");
}

/** Le bras tendu, une petite lune au creux de la paume. */
function main() {
  return (
    platre(S.courbe([[226, 336], [196, 372], [140, 396], [128, 424], [150, 470], [196, 460], [240, 440], [266, 390], [262, 344]]), 12) + S.trace([[210, 372, 190, 410, 190, 456, 8], [240, 360, 224, 400, 226, 440, 8]].map(S.meche).join(""), "#7a6cb0", `opacity=".45" filter="${S.flou(3.4)}"`) +
    S.metal(S.cadre(126, 392, 14, 34, 5), { couleur: OR, f: 3 }) +
    S.place(108, 398, S.main({ x: 0, y: 0, t: 1.5, rot: -72, s: 1, couleur: PLATRE, matiere: RP }), {}) +
    S.ovale(78, 340, 62, 62, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#fff3b8", 0.9], [1, "#ffe08a", 0])) + S.relief(S.trace(S.croissant(80, 340, 30), S.droit([0, 0, 0, 1], "#fffbe0", "#ffc84a")), { ...R.metal, f: 3 }) + S.trace(S.etoile(96, 336, 8), "#ffffff")
  );
}

const eclats = () =>
  [[404, 214, 1, 20], [424, 262, 0.8, -30], [392, 300, 0.6, 50], [474, 470, 0.9, 10], [488, 520, 0.7, 70], [220, 520, 0.5, 0]].map(([x, y, e, rot]) => S.place(x, y, S.relief(S.trace("M-14 6L-6 -14L12 -10L16 6L2 14Z", PLATRE), { ...RP, f: 3 }), { e, rot })).join("") +
  S.etincelles([[430, 170, 11], [470, 420, 9], [160, 250, 8], [140, 520, 7]], "#ffe9a0");
