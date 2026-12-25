// Le chantier : un autel à relever, et une pierre qui boude au bout du palan. Elle pèse son poids, elle n'ira pas là
// où on veut. Les autres attendent leur tour en ricanant.
import * as S from "../style.mjs";

const { PALETTE: P, RELIEF: R } = S;
const PIERRE = "#d9cfe0";
const DORE = "#eadcc4";
const NUIT = "#4a3560";
const RP = { ...S.RELIEF_PIERRE, o: "#4a3a78", fo: 0.6 };

export const chantier = () => [
  S.calque("aura", () => S.socleAcier("#b9a98c")),
  S.calque("cape", grue),
  S.calque("corps", autel),
  S.calque("tete", boudeuse),
  S.calque("accessoire", outils),
];

const bois = (pts, e, c = P.bois) => S.relief(S.ligne(`M${pts.map((p) => p.join(" ")).join("L")}`, c, e), { ...R.cuir, o: "#4a1f40", f: 5 }) + S.ligne(`M${pts.map(([x, y]) => `${x - e * 0.2} ${y}`).join("L")}`, S.clair(c, 0.5), 2.4, 'opacity=".55"');
const corde = (d, e = 7) => S.ligne(d, "#8a5a3c", e) + S.ligne(d, "#e8c48a", e * 0.7) + S.ligne(d, "#a8703f", e * 0.7, `stroke-dasharray="2 5" opacity=".7"`);
const lien = (x, y, rot) => S.place(x, y, S.relief(S.ligne("M-15 -8L15 -2M-15 0L15 6M-15 8L15 14", "#e8c48a", 6), { ...R.petit, f: 1.5 }), { rot });

/** La chèvre : deux jambes de bois, une flèche, la grande roue qui fait tout le travail. */
function grue() {
  return (
    bois([[566, 588], [474, 146]], 19, "#a36c44") +
    bois([[424, 590], [482, 150]], 21) + bois([[446, 440], [540, 440]], 14, "#a36c44") +
    bois([[498, 236], [160, 74]], 19, "#c98f5a") + bois([[474, 330], [330, 158]], 12, "#a36c44") +
    lien(480, 226, 26) + lien(476, 168, -10) + lien(338, 160, 26) +
    // la corde : du tambour à la flèche, de la flèche au crochet
    corde("M500 392L488 118L176 84") + corde("M176 84V188") +
    S.metal(S.rond(488, 128, 19) + S.rond(488, 128, 6), { couleur: P.cuivre, f: 3, plus: 'fill-rule="evenodd"' }) + S.metal(S.rond(176, 86, 21) + S.rond(176, 86, 6), { couleur: P.cuivre, f: 3, plus: 'fill-rule="evenodd"' }) +
    S.rouage({ x: 502, y: 402, r: 78, dents: 18, h: 14, trou: 16, rayons: 6, rot: 6 }) + S.metal(S.rond(502, 402, 24) + S.rond(502, 402, 8), { couleur: P.cuivre, f: 5, plus: 'fill-rule="evenodd"' }) +
    S.rouage({ x: 408, y: 470, r: 26, dents: 9, h: 11, trou: 7, rot: 12, couleur: P.cuivre }) + S.metal(S.cadre(-5, -5, 60, 11, 5), { couleur: P.acier, f: 3, plus: 'transform="translate(408 470) rotate(142)"' }) + S.relief(S.trace(S.cadre(-9, -20, 18, 34, 8), "#d8574f", 'transform="translate(366 502) rotate(4)"'), { ...R.cuir, f: 3 })
  );
}

const visagePierre = (d, c, f = 12) => S.relief(S.trace(d, S.droit([0.1, 0, 0.5, 1], S.clair(c, 0.5), [0.45, c], S.ombre(c, 0.24))), { ...RP, f });
const oeilDePierre = (x, y, w, h, paupiere, regard = [-5, 3]) => {
  const d = S.courbe([[x - w, y + 2], [x - w * 0.6, y - h * 0.8], [x + w * 0.5, y - h * 0.86], [x + w, y], [x + w * 0.5, y + h * 0.8], [x - w * 0.5, y + h * 0.8]]);
  return S.trace(d, NUIT, `opacity=".45" filter="${S.flou(3.4)}" transform="translate(0 -3)" stroke="${NUIT}" stroke-width="6"`) + S.trace(d, "#fffaf0") + S.dans(d, S.ovale(x + regard[0], y + regard[1], h * 0.6, h * 0.64, "#6f7fc0") + S.ovale(x + regard[0], y + regard[1], h * 0.32, h * 0.36, "#241a44") + S.trace(`M${x - w - 4} ${y - h - 4}H${x + w + 4}V${y - h + 2 * h * paupiere[1]}L${x - w - 4} ${y - h + 2 * h * paupiere[0]}Z`, S.ombre(PIERRE, 0.12))) + S.ligne(`M${x - w} ${y - h + 2 * h * paupiere[0]}L${x + w} ${y - h + 2 * h * paupiere[1]}`, NUIT, 5) + S.ovale(x + regard[0] - 5, y + regard[1] - 3, 4.4, 5, "#ffffff");
};

/** La pierre qui boude, ficelée, une goutte de sueur au front : c'est nous qui la portons, pourtant. */
function boudeuse() {
  const d = S.courbe([[62, 250, 1], [92, 226], [180, 218], [272, 224], [300, 246, 1], [308, 320], [300, 398, 1], [264, 414], [170, 420], [84, 412], [60, 392, 1], [54, 320]], { souplesse: 0.7 });
  return S.place(0, 0,
    S.metal("M168 180H184V200Q200 206 196 220Q190 234 174 230Q160 226 162 214H172Q176 220 182 216Q186 208 176 206Q168 204 168 196Z", { couleur: P.acier, f: 3 }) + corde("M176 226L78 262M176 226L286 256") +
    visagePierre(d, PIERRE, 18) +
    S.dans(d, S.ligne("M54 292L82 300L88 322M306 352L284 360L276 384L288 400M232 220L226 238L240 250", "#7a6a98", 4, 'opacity=".65"') + S.trace([[84, 390, 5], [102, 402, 3], [286, 280, 4], [270, 268, 3]].map(([x, y, r]) => S.rond(x, y, r)).join(""), "#8a7aa8", 'opacity=".5"') + S.ovale(92, 350, 22, 13, "#f08a9a", `opacity=".5" filter="${S.flou(8)}"`) + S.ovale(256, 346, 24, 14, "#f08a9a", `opacity=".5" filter="${S.flou(8)}"`)) +
    corde("M96 232Q88 320 98 416M266 224Q276 320 266 414", 9) +
    oeilDePierre(142, 306, 26, 27, [0.24, 0.52]) + oeilDePierre(214, 302, 31, 30, [0.52, 0.24]) +
    // des sourcils taillés au ciseau, une moue
    visagePierre(S.courbe([[106, 270], [112, 256], [148, 266], [172, 284], [166, 296], [136, 282]]), S.ombre(PIERRE, 0.1), 3) + visagePierre(S.courbe([[184, 288], [186, 272], [220, 256], [252, 250], [256, 264], [220, 276]]), S.ombre(PIERRE, 0.1), 3) +
    visagePierre(S.courbe([[156, 336], [160, 318], [178, 314], [190, 332], [184, 346], [164, 348]]), S.clair(PIERRE, 0.1), 5) +
    S.ligne("M142 382Q172 356 210 380", NUIT, 7) + S.ligne("M154 392Q174 386 194 392", NUIT, 3, 'opacity=".4"') +
    S.mousse([[74, 244, 9], [92, 236, 13], [112, 230, 8]], "#8cc45c") + S.goutte(284, 236, 9, { rot: 14 }), { rot: 0 });
}

/** L'autel à moitié monté : la place de la boudeuse est prête, en creux. */
function autel() {
  const bloc = (x, y, w, h, c = DORE) => S.relief(S.trace(S.cadre(x, y, w, h, 7), S.droit([0, 0, 0.1, 1], S.clair(c, 0.5), c, S.ombre(c, 0.22))), { ...RP, f: 5 });
  return (
    S.auSol(230, 590, 190, 15) +
    bloc(84, 558, 118, 38) + bloc(206, 558, 106, 38, "#e0d4d4") + bloc(316, 558, 92, 38) +
    bloc(108, 516, 70, 40, "#e0d4d4") + bloc(316, 516, 70, 40) +
    // les autres rigolent
    [[128, 536], [156, 536], [338, 532], [364, 532]].map(([x, y]) => S.ligne(`M${x - 7} ${y}Q${x} ${y - 10} ${x + 7} ${y}`, NUIT, 3.4)).join("") + S.trace("M130 543Q142 550 154 543Q152 554 142 554Q132 554 130 543ZM344 541Q351 545 358 541Q357 548 351 548Q345 548 344 541Z", NUIT) +
    // les poutres qui attendent
    S.place(0, 0, bois([[420, 592], [588, 566]], 17, "#b9794e") + bois([[440, 604], [604, 588]], 17, "#c98f5a") + S.ovale(604, 588, 6, 9, "#f0d0a0") + S.ovale(588, 566, 6, 9, "#f0d0a0"))
  );
}

/** Le fil à plomb, l'équerre, un oiseau qui supervise. */
const outils = () =>
  S.ligne("M250 118V170", "#fff1cf", 2.4) + S.metal("M245 170h10l5 9l-10 20l-10 -20z", { f: 3 }) +
  S.metal("M224 556V500H236V544H280V556Z", { f: 3 }) +
  S.relief(S.trace(S.courbe([[506, 118], [520, 98], [540, 100], [550, 116], [562, 118, 1], [548, 132], [526, 136], [510, 130]]), "#ffd34d"), { ...R.petit, f: 5, o: "#c2561f" }) + S.metal("M507 114L495 119L508 124Z", { couleur: "#f08a3c", f: 1.5 }) + S.trace(S.rond(518, 113, 3.4), "#2a1840") + S.trace(S.rond(517, 112, 1.2), "#ffffff");
