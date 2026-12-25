// La meute : ils ont mangé tout le gibier et s'attablent déjà. Le chef a noué sa serviette, le deuxième appelle les
// autres, le petit a trouvé un os plus grand que lui.
import * as S from "../style.mjs";
import { canide } from "./canide.mjs";

const { RELIEF: R } = S;
const GRIS = "#7f8fbd";
const LILAS = "#a596c8";
const ARDOISE = "#5f6aa0";
const CREME = "#eef0fb";
const NOIR = "#2f2850";

export const loups = () => [
  S.calque("aura", () => S.socleAcier("#6f9a86")),
  S.calque("corps", () => hurleur() + chef() + petit()),
];

const patte = (peau, pts, r1, r2, c) => {
  const [x, y] = pts[pts.length - 1];
  return (
    peau(S.boudin(pts, r1, r2), 8, c) +
    peau(S.courbe([[x - 26, y + 2], [x - 18, y - 12], [x + 4, y - 14], [x + 17, y], [x + 15, y + 14], [x - 20, y + 14]]), 5, c) +
    S.ligne(`M${x - 15} ${y + 12}v-9M${x - 4} ${y + 13}v-9`, NOIR, 2.6, 'opacity=".55"')
  );
};
const plastron = (liste) => S.relief(S.trace(liste.map(S.meche).join(""), CREME), { ...R.cheveux, o: "#6a68a8", f: 3, fc: 0 });

/** Debout, de trois quarts, sûr de lui. */
function chef() {
  const peau = S.chair(GRIS, { o: "#33306e" });
  const tronc = S.courbe([[204, 392], [240, 330], [310, 326], [392, 344], [446, 372], [456, 430], [424, 470], [360, 474], [300, 498], [232, 494], [198, 450]]);
  return (
    peau(S.courbe([[428, 398], [478, 392], [528, 354], [560, 292, 1], [578, 356], [552, 414], [496, 446], [440, 438]]), 12) +
    S.trace(S.courbe([[540, 330], [560, 292, 1], [574, 342], [556, 376]]), CREME, `opacity=".9" filter="${S.flou(3.4)}"`) +
    patte(peau, [[404, 446], [420, 510], [404, 572]], 26, 15, S.ombre(GRIS, 0.2)) +
    patte(peau, [[260, 470], [262, 520], [256, 572]], 22, 16, S.ombre(GRIS, 0.2)) +
    peau(tronc, 18) +
    peau(S.boudin([[418, 420], [444, 480], [436, 520]], 42, 20), 12) + patte(peau, [[436, 506], [452, 540], [440, 578]], 18, 14) +
    patte(peau, [[226, 452], [214, 520], [204, 578]], 27, 18) +
    plastron([[216, 398, 190, 440, 206, 496, 17], [246, 404, 228, 456, 238, 512, 18], [272, 400, 274, 440, 268, 488, 16]]) +
    canide({
      x: 214, y: 292, e: 1.16, rot: 2, peau, couleur: GRIS, clair: CREME, noir: NOIR, dedans: "#c98fa8", yeux: { iris: "#f2b233", g: 0.52, d: 0.56, regard: [-5, 1] }, humeur: -17,
      derriere: criniere(),
      dessus: S.relief(S.trace([[8, -84, 22, -106, 16, -128, 12], [-10, -84, -4, -106, -16, -122, 11], [26, -80, 46, -96, 50, -116, 11]].map(S.meche).join(""), S.clair(GRIS, 0.15)), { ...R.cheveux, o: "#33306e", f: 3 }) +
        // une vieille cicatrice, une encoche à l'oreille
        S.trace(S.meche([64, 14, 66, 34, 74, 52, 5]) + S.meche([78, 8, 80, 24, 86, 38, 4]), CREME, 'opacity=".85"') + S.metal(S.rond(84, -104, 11) + S.rond(84, -104, 5.6), { couleur: "#8f98b8", f: 3, plus: 'fill-rule="evenodd"' }),
    }) +
    serviette()
  );
}

/** Le collier de fourrure, en deux rangs, qui descend sur l'épaule. */
const criniere = () =>
  [[[[60, -20, 130, 0, 150, 52, 30], [58, 20, 128, 58, 138, 112, 30], [44, 44, 100, 100, 100, 156, 30], [16, 60, 58, 120, 48, 170, 28]], S.ombre(GRIS, 0.2)], [[[60, 10, 108, 34, 116, 84, 26], [44, 40, 84, 82, 82, 130, 26], [20, 60, 42, 104, 34, 150, 24]], S.clair(GRIS, 0.06)]]
    .map(([l, c]) => S.relief(S.trace(l.map(S.meche).join(""), c), { ...R.cheveux, o: "#33306e", f: 5 })).join("");

/** Serviette à carreaux, nouée derrière la nuque : on passe à table. */
function serviette() {
  const d = S.courbe([[176, 392, 1], [240, 414], [312, 384, 1], [300, 440], [262, 478], [240, 510, 1], [212, 474], [182, 440]]);
  let carreaux = "";
  for (let i = -3; i < 9; i += 1) carreaux += `M${150 + i * 26} 380L${190 + i * 26} 520M150 ${330 + i * 26}L330 ${360 + i * 26 - 60}`;
  return S.trace(d, NOIR, `opacity=".4" filter="${S.flou(5)}" transform="translate(4 7)"`) + S.relief(S.trace(d, "#fff3e6") + S.dans(d, S.ligne(carreaux, "#e2564f", 10, 'opacity=".62"')), { ...R.tissu, f: 8 });
}

/** Assis en arrière, la gueule vers le ciel. */
function hurleur() {
  const peau = S.chair(ARDOISE, { o: "#241f58" });
  return (
    peau(S.courbe([[424, 330], [470, 286], [520, 312], [548, 392], [552, 480], [520, 556], [430, 560], [402, 470]]), 18) +
    patte(peau, [[446, 460], [440, 520], [434, 566]], 22, 15) +
    plastron([[436, 320, 420, 370, 432, 430, 17], [462, 326, 452, 390, 464, 440, 18]]) +
    canide({ x: 474, y: 236, e: 0.8, rot: 46, peau, couleur: ARDOISE, clair: "#c9cff0", noir: "#221c4c", dedans: "#a87aa8", gueule: "hurle", yeux: { g: 0, d: 0 }, humeur: 6 })
  );
}

/** Le petit, langue pendante, un os en travers. */
function petit() {
  const peau = S.chair(LILAS, { o: "#4a3478" });
  return (
    peau(S.meche([536, 552, 580, 548, 598, 498, 15]), 5) +
    peau(S.courbe([[456, 500], [500, 480], [544, 500], [556, 552], [536, 584], [470, 586], [446, 550]]), 12) +
    patte(peau, [[480, 540], [476, 578]], 15, 12) + patte(peau, [[528, 546], [532, 580]], 15, 12) +
    plastron([[472, 508, 462, 530, 470, 556, 11], [492, 510, 490, 534, 494, 560, 11]]) +
    canide({ x: 498, y: 456, e: 0.6, rot: -4, peau, couleur: LILAS, clair: CREME, noir: "#3a2a5c", yeux: { iris: "#7fc4e8", g: 1, d: 1, regard: [-5, 0], w: 32, h: 34 }, humeur: 6, crocs: false,
      // l'os : presque aussi long que lui
      dessus: S.place(-92, 76, S.relief(S.trace(S.boudin([[-74, 0], [74, 0]], 11) + S.rond(-80, -11, 15) + S.rond(-80, 11, 15) + S.rond(80, -11, 15) + S.rond(80, 11, 15), "#fff6e2"), { ...R.petit, o: "#8a5a78", f: 5 }), { rot: -8 }) + S.relief(S.trace(S.courbe([[-120, 58], [-92, 74], [-50, 72], [-52, 62], [-90, 62], [-116, 48]]), CREME), { ...R.petit, o: "#4a3478", f: 3 }) })
  );
}
