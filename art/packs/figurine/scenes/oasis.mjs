// L'oasis : le soleil se couche dans l'eau. Une éolienne de cuivre remonte la fraîcheur, un petit dragon boit sur l'autre
// rive, persuadé que personne ne regarde.
import * as S from "../style.mjs";
import * as C from "./commun.mjs";

const { PALETTE: P, RELIEF: R } = S;

export const oasis = () => [S.calque("fond", ciel), S.calque("lointain", lointain), S.calque("eau", eau), S.calque("rive", rive), S.calque("palmiers", palmiers), S.calque("premier", premier)];

const ciel = () =>
  C.ciel([[0, "#ff8f8a"], [0.35, "#ffae8a"], [0.7, "#ffd59a"], [1, "#fff0c0"]], 300) + C.halo(470, 236, 380, 250, "#ffe7a0", 1, "#fffdf0") + S.ovale(470, 226, 62, 62, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, "#fffef4", [0.8, "#fff6cc"], "#ffe9a0")) +
  `<g opacity=".8">${S.trace("M120 118Q200 104 300 116Q360 108 420 120Q330 128 240 124Q170 130 120 118ZM560 92Q640 78 730 92Q790 86 850 98Q760 106 690 100Q620 106 560 92ZM610 150Q660 142 720 150Q670 158 610 150ZM250 164Q300 156 350 164Q300 172 250 164Z", "#ffdcc4")}</g>` +
  S.trace([[352, 84, 1], [380, 70, 0.8], [402, 92, 0.7], [336, 104, 0.6]].map(([x, y, t]) => `M${x} ${y}q${8 * t} ${-9 * t} ${14 * t} 0q${6 * t} ${-9 * t} ${14 * t} 0q${-8 * t} ${-3 * t} ${-14 * t} ${5 * t}q${-6 * t} ${-8 * t} ${-14 * t} ${-5 * t}z`).join(""), "#c9607c");

const lointain = () =>
  `<g filter="${S.flou(1.4, 0.1)}">` + S.colline([[-20, 262], [120, 222], [260, 256], [400, 272], [560, 268], [690, 226], [840, 258], [980, 230]], 360, "#f2a08c", { f: 12, haut: "#ffd2a4" }) + S.colline([[-20, 288], [160, 274], [330, 290], [480, 286], [640, 292], [800, 272], [980, 288]], 380, "#f7bd8c", { f: 12, haut: "#ffe6b0" }) + "</g>" +
  [[356, 296, 0.42, 3], [382, 298, 0.34, -8], [604, 298, 0.4, 6], [632, 297, 0.3, -4]].map(([x, y, t, r]) => palmier(x, y, t, r, true)).join("");

/** Une palme : l'arête monte puis retombe ; dessus lisse, dessous en dents de peigne. */
function palme([x0, y0], a, l, chute, dents = 7) {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  const [mx, my, bx, by] = [x0 + c * l * 0.62, y0 + s * l * 0.62 - l * 0.22, x0 + c * l, y0 + s * l + chute];
  const pt = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * bx, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * by];
  const n = (v) => Math.round(v);
  let d = `M${n(x0)} ${n(y0 - 4)}Q${n(mx)} ${n(my - 5)} ${n(bx)} ${n(by)}`;
  for (let i = dents; i > 0; i -= 1) {
    const [t, u] = [i / (dents + 0.4), (i - 0.75) / (dents + 0.4)];
    const [px, py] = pt(t), [qx, qy] = pt(u);
    const long = l * (0.13 + 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.02)));
    d += `L${n(px + c * long * 0.34)} ${n(py + long)}Q${n(qx + c * long * 0.1)} ${n(qy + long * 0.5)} ${n(qx)} ${n(qy + 5)}`;
  }
  return d + "Z";
}
/** Un palmier : tronc annelé, neuf palmes qui retombent. `loin` : silhouette simple. */
function palmier(x, y, e, rot = 0, loin = false, courbure = 40) {
  const tete = [courbure, -258];
  const jeu = (liste) => liste.map((p) => palme(tete, ...p, loin ? 5 : 8)).join("");
  const arriere = [[-158, 128, 46], [-24, 128, 46], [-118, 104, 4], [-66, 104, 2]], avant = [[172, 122, 78], [8, 122, 78], [140, 96, 62], [42, 92, 64], [-142, 92, 0], [-40, 96, 0]];
  const tronc = S.boudin([[0, 4], [courbure * 0.2, -130], tete], 14, 8);
  if (loin) return S.place(x, y, S.trace(tronc + jeu(arriere) + jeu(avant), "#c9787c"), { e, rot });
  let anneaux = "";
  for (let i = 1; i < 12; i += 1) { const t = i / 12; const cx = 2 * t * (1 - t) * courbure * 0.2 + t * t * courbure; anneaux += `M${(cx - 15).toFixed(0)} ${(-262 * t).toFixed(0)}q15 9 30 -1`; }
  return S.place(x, y,
    S.auSol(10, 6, 60, 10) + S.relief(S.trace(jeu(arriere), S.droit([0, 0, 0, 1], "#3f9a7c", "#2a7a78")), { ...R.tissu, o: "#1f3f64", f: 5, fc: 0 }) + S.relief(S.trace(tronc, S.droit([0, 0, 1, 0], "#e0a878", "#b07458")), { ...R.cuir, f: 8 }) + S.dans(tronc, S.ligne(anneaux, "#7a4350", 4, 'opacity=".5"')) +
    S.relief(S.trace(S.rond(courbure - 11, -244, 11) + S.rond(courbure + 10, -242, 12) + S.rond(courbure, -234, 10), "#c9743c"), { ...R.petit, f: 5 }) +
    S.relief(S.trace(jeu(avant), S.droit([0, 0, 0, 1], "#b4e07a", "#4fb07c")), { ...R.tissu, o: "#1f5a64", f: 5, fc: 0 }), { e, rot });
}

const ETANG = S.courbe([[214, 330], [330, 306], [480, 300], [640, 306], [752, 330], [738, 368], [600, 392], [460, 398], [320, 390], [222, 366]]);
function eau() {
  return (
    `<rect y="292" width="960" height="250" fill="${S.droit([0, 292, 0, 540], "#ffdc9c", [0.5, "#f7be84"], "#e0987c")}"/>` +
    S.trace(ETANG, "#c97a64", `opacity=".5" filter="${S.flou(5)}" transform="translate(0 -5)"`) + S.trace(ETANG, S.droit([0, 0, 0, 1], "#ffe0a0", [0.35, "#8fd8cc"], "#3f9fb8")) +
    S.dans(ETANG, S.ovale(470, 326, 66, 80, "#fffbe0", `opacity=".8" filter="${S.flou(8)}"`) + S.ligne("M412 322H528M424 336H520M400 350H546M434 364H508M418 380H530", "#fffdf0", 5, 'opacity=".85"') + S.ligne("M250 342H330M610 338H700M290 370H360M590 372H680M330 322H380M560 320H610", "#e8fbf4", 4, 'opacity=".6"') + S.trace("M350 300L342 350H366L362 300ZM604 300L598 344H618L614 300Z", "#c9787c", `opacity=".3" filter="${S.flou(2.2)}"`)) +
    S.ligne(ETANG, "#fff3cc", 4, 'opacity=".75"') +
    // le petit dragon qui boit, son reflet
    S.place(652, 300,
      S.relief(S.trace(S.courbe([[-2, -20], [10, -56], [44, -66, 1], [34, -48], [48, -40, 1], [30, -34], [36, -24, 1], [18, -14]]), "#4f9c94"), { ...R.petit, f: 3, o: "#2a4f7c" }) +
      S.relief(S.trace(S.boudin([[24, -4], [58, 6], [74, -16]], 11, 2) + S.boudin([[-14, -8], [-34, -16], [-46, 8]], 11, 8) + S.courbe([[-20, -18], [6, -24], [28, -14], [32, 4], [24, 20], [10, 20], [4, 8], [-8, 8], [-10, 20], [-24, 20], [-26, 0]]) + S.courbe([[-62, 14], [-58, 2], [-42, -4], [-32, 6], [-40, 18], [-56, 20]]), "#7fcbb0"), { ...R.petit, f: 3, o: "#2a4f7c" }) +
      S.trace(S.meche([-38, 0, -30, -12, -18, -14, 4]) + "M-24 -16l4 -9l6 8zM-8 -22l5 -9l6 8zM8 -23l6 -8l5 9z", "#ffe0a0") + S.ovale(-48, 6, 2.2, 2.6, "#2a2a4c"), { e: 0.8 }) + S.ligne("M588 320q12 5 24 0M594 326q8 3 14 0", "#ffffff", 2.4)
  );
}

const rive = () =>
  S.colline([[-20, 372], [120, 360], [230, 382], [350, 402], [480, 406], [620, 400], [740, 380], [850, 360], [980, 370]], 560, "#f7c98c", { f: 18, haut: "#fff0bc" }) + C.arene("#fff6d0", 0.7, 432) +
  S.ligne("M60 462Q180 450 300 466M640 462Q780 446 910 464M300 498Q440 486 580 500", "#fff3c8", 8, `opacity=".45" filter="${S.flou(5, 0.3)}"`) + eolienne();

/** L'éolienne : quatre pieds, une roue à voiles, une pompe qui remplit la jarre. */
function eolienne() {
  let voiles = "";
  for (let a = 0; a < 360; a += 45) voiles += `<path d="M-4 -14L-20 -62L16 -66L6 -14Z" transform="rotate(${a})"/>`;
  return (
    S.auSol(846, 404, 70, 11) + S.relief(S.ligne("M812 402L842 176M880 402L850 176M820 340H872M826 290H866M832 240H860", "#a8644c", 9) + S.ligne("M820 340L866 290M826 290L860 240", "#a8644c", 5), { ...R.cuir, f: 3 }) + S.metal("M850 160L920 146L934 176L918 200L850 182Z", { couleur: P.cuivre, f: 5 }) +
    S.place(842, 170, S.relief(`<g fill="${S.droit([0, 0, 0, 1], "#fff0d4", "#f0a08a")}">${voiles}</g>`, { ...R.tissu, f: 5 }) + S.metal(S.rond(0, 0, 70) + S.rond(0, 0, 64), { f: 3, plus: 'fill-rule="evenodd"' }) + S.rouage({ x: 0, y: 0, r: 22, dents: 11, trou: 6 }), { rot: 12 }) +
    S.metal(S.cadre(838, 196, 9, 200, 4), { couleur: P.cuivre, f: 3 }) + S.metal("M838 366H790V382H798V376H838Z", { couleur: P.cuivre, f: 3 }) + S.goutte(794, 394, 5) + S.relief(S.trace(S.courbe([[776, 404], [784, 398, 1], [806, 398, 1], [814, 404], [822, 424], [810, 442], [782, 442], [768, 424]]), "#d9705a"), { ...R.cuir, f: 5 }) + S.ligne("M770 420Q795 428 820 420", "#fff0d4", 5, 'opacity=".8"')
  );
}

const palmiers = () => palmier(92, 420, 1.24, -6, false, 60) + palmier(206, 398, 0.86, 5, false, 36) + S.rocher([[20, 432], [36, 404], [74, 398], [108, 414], [112, 440], [60, 448]], "#f0b08a") + S.rocher([[116, 440], [128, 424], [150, 426], [158, 442], [136, 448]], "#f0b08a", { f: 5 });
const premier = () =>
  S.herbes([[176, 420, 34], [240, 412, 28], [262, 416, 20], [716, 414, 26], [742, 418, 20], [30, 476, 30], [930, 470, 34], [896, 478, 24]], "#5fb487") + C.fleurettes([[252, 402, "#ff7f8f", 1.4], [186, 404, "#fff0d8", 1.3], [728, 402, "#ff7f8f", 1.4]], "#4f9f7c") +
  S.trace([[330, 356, 1], [360, 366, 0.8], [600, 362, 1]].map(([x, y, t]) => `M${x} ${y}m${-14 * t} 0a${14 * t} ${5 * t} 0 1 0 ${28 * t} 0a${14 * t} ${5 * t} 0 1 0 ${-28 * t} 0`).join(""), "#4fb088") + S.trace(S.etoile(334, 352, 9, 7, 0.5), "#ffb4c4") + C.pied("#c9586c", 0.42);
