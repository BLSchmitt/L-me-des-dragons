// Le bâton affamé : un bâton de noisetier planté sur la place, devenu énorme à force d'avaler les flammes. Celle du
// réverbère s'étire déjà vers sa bouche.
import * as S from "../style.mjs";

const { RELIEF: R } = S;
const BOIS = "#a9714c";
const OMBRE = "#451f4c";
const bois = S.chair(BOIS, { o: OMBRE, l: "#ffe6bd", fl: 0.6, c: "#ffd9c0", fc: 0.6 });
const veines = (d) => S.ligne(d, "#5e3340", 5, 'opacity=".45"') + S.ligne(d, "#e8b98a", 2.6, 'opacity=".55" transform="translate(-4 1)"');

export const baton = () => [
  S.calque("aura", () => S.socleAcier("#a8a3bf") + paves()),
  S.calque("arme", reverbere),
  S.calque("corps", () => corps()),
  S.calque("tete", visage),
  S.calque("eclat", flammeAvalee),
];

/** Les pavés de la place, soulevés par les racines. */
const paves = () =>
  S.relief(S.trace([[196, 566, 44, 17, -8], [470, 566, 40, 16, 12], [150, 582, 34, 12, 2], [512, 584, 30, 11, -6]].map(([x, y, w, h]) => S.cadre(x - w / 2, y - h / 2, w, h, 6)).join(""), "#c9c3da"), { ...S.RELIEF_PIERRE, f: 3 });

function reverbere() {
  return (
    S.metal("M74 584V430H86V584ZM56 592Q58 574 80 572Q102 574 104 592Z", { couleur: "#6f78a8", f: 3 }) +
    S.metal("M56 432H104L98 416H62Z", { couleur: "#6f78a8", f: 3 }) +
    S.trace("M58 416L48 356H112L102 416Z", S.droit([0, 0, 1, 1], [0, "#ffffff", 0.75], [0.5, "#bfe0f4", 0.4], [1, "#ffffff", 0.6])) +
    S.metal("M44 358L60 336H100L116 358ZM76 336V322H84V336Z", { couleur: "#6f78a8", f: 3 }) + S.ligne("M80 358V416", "#6f78a8", 4) +
    S.ovale(80, 398, 6, 9, "#ff9a3c", 'opacity=".7"')
  );
}

function corps() {
  const tige = S.courbe([[290, 430], [298, 500], [290, 562], [282, 590], [330, 600], [386, 590], [376, 560], [372, 500], [386, 430]]);
  const tronc = S.courbe([[290, 448], [250, 404], [226, 340], [226, 262], [258, 196], [306, 166], [366, 172], [414, 216], [430, 290], [422, 356], [392, 412], [382, 450], [336, 462]]);
  // la crosse : elle s'enroule vers l'avant
  const crosse = S.boudin([[372, 206], [400, 134], [356, 72], [276, 66], [240, 116], [274, 148], [304, 122]], 38, 13, 26);
  return (
    S.ovale(330, 420, 190, 190, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffb04a", 0.5], [1, "#ff8a2c", 0])) +
    // bras de branches : l'un se frotte le ventre, l'autre en redemande
    bois(S.boudin([[412, 356], [488, 384], [524, 326]], 20, 12, 16), 8) + bois(S.meche([522, 334, 544, 306, 552, 264, 8]) + S.meche([522, 334, 524, 296, 510, 260, 8]) + S.meche([524, 338, 560, 330, 588, 306, 7]), 3) +
    bois(crosse, 12) + bois(tige, 12) + S.dans(tige, veines("M316 460Q322 530 310 596M352 456Q348 530 358 596") + S.occlusion("M270 400H400V470Q336 492 270 470Z", { s: 8, force: 0.5, couleur: OMBRE })) + bois(tronc, 26) +
    veines("M392 160Q398 114 354 90Q298 76 264 104") +
    S.dans(tronc, veines("M300 176Q262 230 262 320M352 172Q330 184 332 196M418 260Q400 330 398 400")) +
    ventre() +
    // les pavés crevés au pied, une virole de laiton : c'était un bâton de marche
    S.rocher([[232, 596], [240, 572], [276, 566], [296, 584], [288, 604], [250, 606]], "#c9c3da") + S.rocher([[372, 602], [372, 578], [404, 566], [438, 580], [440, 602], [400, 610]], "#b9b3cc") + S.rocher([[300, 610], [306, 592], [344, 588], [364, 604], [350, 616], [316, 618]], "#d6d0e4") +
    S.metal(S.courbe([[296, 500, 1], [336, 510], [374, 500, 1], [375, 528, 1], [336, 540], [295, 528, 1]]), { f: 3, axe: [0, 0, 1, 0.1] }) + S.rouage({ x: 336, y: 520, r: 17, dents: 9 }) +
    // un nœud, deux feuilles roussies
    S.trace(S.rond(404, 236, 13), OMBRE, 'opacity=".35"') + S.ligne(S.rond(404, 236, 8), "#e8b98a", 2.6, 'opacity=".6"') +
    feuille(416, 146, 62) + feuille(426, 166, 104, "#e0a03c") + feuille(594, 302, 40, "#b9c94e")
  );
}
const feuille = (x, y, rot, c = "#8cc45c") => S.place(x, y, S.relief(S.trace(S.courbe([[0, 4, 1], [-13, -14], [-9, -36], [2, -52, 1], [12, -34], [13, -12]]), c), { ...R.tissu, f: 3 }) + S.ligne("M0 2L1 -40", S.ombre(c, 0.35), 2), { rot });

/** La braise se voit par les fentes de l'écorce. */
function ventre() {
  const f = "M300 418L314 428L308 440L326 450M346 402L336 416L350 428L342 446M392 390L378 402L388 416L370 432";
  return S.ligne(f, "#ff8a2c", 17, `opacity=".75" filter="${S.flou(5)}"`) + S.ligne(f, "#7a2430", 9) + S.ligne(f, "#ffb43c", 5) + S.ligne(f, "#fff3b0", 2);
}

function visage() {
  // il aspire : les lèvres en rond, les joues gonflées
  const bouche = S.courbe([[206, 338], [216, 308], [246, 296], [284, 304], [300, 336], [290, 370], [252, 384], [216, 370]]);
  const eclat = (x, y, h, rot, l = 8) => S.place(x, y, S.relief(S.trace(`M${-l} 4L0 ${-h}L${l} 4Z`, "#f0cfa0"), { ...R.petit, f: 1.5 }), { rot });
  const oeil = (s, x, w) => S.oeil({ x, y: 240, s, w, h: 33, iris: "#ff9a2c", ouvert: 0.86, regard: [-7, 7], cils: 7, peau: BOIS, cil: "#4a2338" });
  const sourcil = (pts) => bois(S.courbe(pts), 5, "#8a5640");
  return (
    S.ovale(366, 330, 34, 26, "#ffb27a", `opacity=".6" filter="${S.flou(8)}"`) + S.ligne("M334 292Q360 300 372 330T352 384", "#5e3340", 5, 'opacity=".45"') +
    S.trace(bouche, "#3a1430", `opacity=".5" filter="${S.flou(5)}" transform="translate(6 8)" stroke="#3a1430" stroke-width="30"`) +
    bois(S.courbe([[184, 338], [200, 290], [246, 272], [300, 284], [324, 336], [308, 388], [254, 406], [198, 388]]), 8, "#c08a5e") +
    S.trace(bouche, S.radial({ x: 0.6, y: 0.55, r: 0.7 }, "#fff0a0", [0.3, "#ffb43c"], [0.65, "#d8452c"], [1, "#5a1838"])) +
    S.dans(bouche, eclat(232, 300, -22, 6) + eclat(262, 296, -28, 0, 9) + eclat(290, 314, -20, -24) + eclat(238, 384, 18, 0) + eclat(272, 382, 20, 6)) +
    oeil(-1, 262, 29) + oeil(1, 344, 36) +
    sourcil([[220, 222], [226, 200], [262, 204], [300, 222], [296, 236], [262, 222]]) + sourcil([[314, 226], [322, 210], [362, 186], [396, 190], [398, 206], [362, 208]]) +
    // le nez : un moignon de branche qui pointe
    bois(S.boudin([[306, 262], [274, 266], [242, 258]], 19, 14), 8) + S.ovale(232, 257, 9, 12, "#f0cfa0") + S.ligne(S.rond(232, 257, 4.6), "#a9714c", 2)
  );
}

/** La flamme du réverbère s'étire et file entre les lèvres, comme une nouille. */
function flammeAvalee() {
  const nouille = (k) => S.meche([82, 412, 112, 312, 272, 344, 27 * k]) + S.langue([82, 416, 96 * k, 30 * k, 16 * k]);
  return (
    S.ovale(84, 380, 84, 84, S.radial({ x: 0.5, y: 0.5, r: 0.5 }, [0, "#ffb04a", 0.65], [1, "#ff8a2c", 0])) +
    S.relief(S.trace(nouille(1), "#ff8f2c"), { ...R.peau, f: 5, o: "#d8321f", l: "#ffe2a0", fc: 0.5 }) +
    S.trace(nouille(0.62), "#ffd04e", `filter="${S.flou(1.4)}"`) + S.trace(nouille(0.32), "#fff6c8", `filter="${S.flou(1.4)}"`) +
    // de petites flammes prises dans le courant d'air
    [[186, 268, -62, 1], [150, 236, -50, 0.62], [176, 414, -118, 1.05], [128, 446, -112, 0.66], [216, 446, -146, 0.7]].map(([x, y, rot, e]) => S.place(x, y, S.relief(S.trace(S.langue([0, 0, 52, 15, 5]), "#ff8f2c"), { ...R.peau, f: 3, o: "#d8321f", l: "#fff0b0", fc: 0 }) + S.trace(S.langue([0, -3, 30, 8, 3]), "#ffe07a"), { rot, e })).join("") +
    S.etincelles([[128, 240, 8], [106, 466, 7], [196, 236, 6]], "#ffd98a")
  );
}
