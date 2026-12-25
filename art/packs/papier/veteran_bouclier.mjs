// Gaspard, le Dernier Rempart : colosse chauve à moustache rousse. Neuf encoches au bouclier, une par camarade.
import {
  P, bandage, bouche, calques, clair, cou, dans, dechirure, disque, feuille, fil, fuseau, piece, plaque, poser, rivet, rouage, sombre, sourcil, theatre, tissu, visage, volume, couture, courbe,
} from "./style.mjs";

const ROUX = "#d9652f";
const TUNIQUE = "#b9604a";
const BLEU = "#7d97bd";

/** Le bouclier rond : neuf encoches taillées dans le bord d'en haut. */
function trace(cx, cy, r, prof, brise) {
  const at = (rr, a) => `${Math.round((cx + Math.cos(a) * rr) * 10) / 10} ${Math.round((cy + Math.sin(a) * rr) * 10) / 10}`;
  // trois paquets de trois, comme on compte sur ses doigts
  const [a0, a1] = [-2.98, -0.42];
  const pas = (i) => a0 + ((a1 - a0) * (0.5 + i + (Math.floor(i / 3) - 1) * 0.75 - (i - 4) * 0.13)) / 9;
  let d = `M${at(r, a0 - 0.1)}`;
  for (let i = 0; i < 9; i += 1) {
    const a = pas(i);
    d += `A${r} ${r} 0 0 1 ${at(r, a - 0.034)}L${at(r - prof * (i % 3 === 1 ? 1.12 : 0.92), a + (i % 2 ? 0.02 : -0.02))}L${at(r, a + 0.034)}`;
  }
  d += brise ? `A${r} ${r} 0 0 1 ${at(r, a1 + 0.1)}L${at(r * 0.84, a1 + 0.2)}L${at(r * 0.88, a1 + 0.3)}L${at(r * 0.66, a1 + 0.42)}L${at(r * 0.8, a1 + 0.56)}L${at(r, a1 + 0.62)}` : `A${r} ${r} 0 0 1 ${at(r, a1 + 0.1)}`;
  return `${d}A${r} ${r} 0 1 1 ${at(r, a0 - 0.1)}Z`;
}

export function veteran_bouclier({ wounded = false } = {}) {
  const teint = "#f4bf9a";
  const v = visage({
    forme: "lourde", tour: -0.24, teint, joues: 1, nez: "fort", rides: 0.55, ecart: 27,
    yeux: { iris: "#5d86b4", h: 10, l: 14.5, ouvert: wounded ? [0.8, 0.1] : [0.78, 0.78], regard: [-1.5, 0.5] },
    sourcils: { couleur: ROUX, e: 14, l: 40, incline: wounded ? [-6, -6] : [-3, -4], arc: 6, y: wounded ? -21 : -23 },
    bouche: false,
  });
  const pose = wounded ? [230, 214, 7, 1.14] : [232, 203, 3, 1.14];
  const [bx, by] = v.axe.bouche;
  const moustache = poser(
    bouche({ x: 0, y: 14, l: 17, type: wounded ? "neutre" : "paisible", levre: "#d98573", trait: "#7a3540" }) +
      volume("M0 -16C-16 -24 -38 -16 -52 0C-64 14 -80 8 -84 -10C-86 -20 -78 -24 -74 -18C-96 -30 -104 2 -90 18C-74 36 -46 30 -26 18C-14 10 -6 6 0 6C6 6 14 10 26 18C46 30 74 36 90 18C104 2 96 -30 74 -18C78 -24 86 -20 84 -10C80 8 64 14 52 0C38 -16 16 -24 0 -16Z", ROUX, { h: 2, dx: -3, dy: -5, t: 0.22 }) +
      feuille(fuseau(-8, -8, -66, 14, 9, -9) + fuseau(8, -8, 62, 14, 9, 9), clair(ROUX, 0.3), 0) + feuille(fuseau(-10, 2, -52, 20, 5, -6) + fuseau(10, 2, 50, 20, 5, 6), sombre(ROUX, 0.25), 0),
    bx, by - 2);
  const crane = feuille(fuseau(-34, -62, 30, -74, 15, -10), clair(teint, 0.55), 0) + feuille(fuseau(-54, -34, -44, -58, 7, -3), clair(teint, 0.45), 0);
  const oreilleG = volume(disque(-74, 8, 12, 20), teint, { h: 1, dx: -2, dy: -3, t: 0.22 });
  const mouche = feuille("M-9 84C-8 78 8 78 9 84C8 98 2 104 0 106C-3 104 -8 98 -9 84Z", ROUX, 1);

  const corps = volume("M8 530C10 446 36 380 104 350C160 330 210 326 250 326C300 326 350 332 402 352C470 382 500 446 504 530Z", TUNIQUE, { h: 3, t: 0.22 }) + cou(teint, 22);
  // le camail de mailles : trois rangs d'écailles d'acier
  const rang = (y, l, n, c) => Array.from({ length: n }, (_, i) => { const t = (i / (n - 1)) * 2 - 1; return disque(244 + t * l, y - t * t * (l * 0.2), 13, 14); }).join("");
  const camail = [[406, 150, 15, 0.12], [388, 132, 13, 0.02], [370, 112, 11, -0.1]].map(([y, l, n, t]) => feuille(rang(y, l, n), t < 0 ? clair("#a3b1c9", 0.22) : sombre("#a3b1c9", t), 1)).join("");
  const colC = tissu("M150 312C142 330 142 346 150 358C200 392 290 392 342 358C350 346 350 330 340 312C312 356 180 356 150 312Z", "#8a5a45", [], { h: 2 }) + couture("M158 350C206 380 286 380 334 350", clair("#8a5a45", 0.4)) + [168, 206, 246, 286, 322].map((x, i) => rivet(x, [342, 360, 366, 360, 344][i], 5)).join("");

  const [cx, cy, r] = [346, 428, 128];
  const D = trace(cx, cy, r, 20, wounded);
  const bouclierR =
    volume(D, "#c9a15a", { h: 3, dx: -6, dy: -6, t: 0.3 }) +
    volume(disque(cx, cy, r * 0.8), BLEU, { h: 1, dx: -7, dy: -7, t: 0.22, dessus: [0, 1, 2, 3].map((i) => poser(feuille("M0 0L-26 -120H26Z", "#f6ead2", 0), cx, cy, i * 90 + 45)).join("") }) +
    [0.35, 1.15, 1.95, 2.75].map((a) => rivet(Math.round(cx + Math.cos(a) * r * 0.9), Math.round(cy + Math.sin(a) * r * 0.9), 5.5)).join("") + rouage(cx, cy, 45, { dents: 14, h: 2 , moyeu: 0 }) + volume(disque(cx, cy, 25), "#d7dfec", { h: 1, dx: -4, dy: -5, t: 0.3 }) +
    (wounded ? feuille("M388 336L376 366L392 384L372 408L386 416L402 386L388 368L398 340Z", "#3a3157", 0) + feuille("M302 462L280 478L286 490L262 512L274 516L296 492L290 480Z", "#3a3157", 0) : "") + feuille("M286 470L300 456L303 460L290 475ZM384 372L402 366L403 371L386 378Z", sombre(BLEU, 0.45), 0);
  // la main posée sur le bord : quatre doigts épais
  const main = [0, 1, 2, 3].map((i) => poser(volume(plaque(-10, -10, 20, 44, 9), teint, { h: 1, dx: -3, dy: -3, t: 0.2 }), 214 + i * 2, 372 + i * 21, -64 - i * 7)).join("");

  return calques([
    ["fond", theatre({ couleurs: ["#ffffff", "#f7f3ea", "#e6ebf0", "#cedae5", "#b4c6d8", "#94abc4"], motif: "rouages", graine: 44, soleil: "#ffeccb" }) + [[402, 70], [432, 104]].map(([x, y]) => fil(x, -10, y) + rivet(x, y + 6, 8, "#d9a653")).join("")],
    ["cape", ""],
    ["corps", corps],
    ["tenue", camail + colC + (wounded ? dechirure(92, 446, 1.5, 24, sombre(TUNIQUE, 0.55)) + piece(154, 480, 1.05, -10, "#e9c9a0") : couture("M96 420L84 470L92 512", clair(TUNIQUE, 0.4), 2.4))],
    ["tete", poser(oreilleG + v.oreille + v.peau + crane + mouche + v.traits + moustache, ...pose)],
    ["arme", bouclierR + main],
    ["blessure", wounded && poser(bandage({ large: 63, y: -46, pente: 5, noeud: 1, joue: [36, 34] }), ...pose)],
  ], { wounded });
}
