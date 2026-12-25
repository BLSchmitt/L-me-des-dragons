// Têtes de loup et de gnoll, vues de trois quarts vers la gauche. Repère : 0;0 au centre du crâne, rayon 100 environ,
// museau vers la gauche (la truffe est en -130;38).
import * as S from "../style.mjs";

const { RELIEF: R } = S;

const CRANE = [[-14, -92], [40, -88], [82, -56], [98, -4], [94, 40], [66, 74], [22, 90], [-30, 88], [-74, 64], [-94, 18], [-90, -36], [-58, -78]];
const JOUES = [[98, -4], [108, 24, 1], [88, 30], [106, 58, 1], [78, 60], [84, 92, 1], [52, 86], [36, 112, 1], [10, 96]];
const MUSEAU = [[-52, -4], [-84, 12], [-122, 24], [-142, 42], [-134, 62], [-98, 76], [-50, 86], [-4, 80], [20, 56], [8, 20], [-20, 0]];

/**
 * peau        fonction rendue par S.chair()        clair     couleur du masque et du museau
 * oreilles    "pointues" ou "rondes"               fourrure  des joues en pointes
 * gueule      "sourire", "ouverte", "hurle"        yeux      { iris, g, d (ouverture), regard, w, h }
 * humeur      sourcils : négatif = rusé            dedans    couleur de l'intérieur des oreilles
 * long        longueur du museau : 1 loup, 0.8 hyène
 * sur         svg posé sur le crâne avant les yeux (taches) ; dessus : après tout
 */
export function canide({ long = 1, x, y, e = 1, rot = 0, peau, couleur, clair, noir = "#3a2440", dedans = "#d98f8c", oreilles = "pointues", fourrure = true, gueule = "sourire", yeux = {}, humeur = -9, sourcils = noir, sur = "", dessus = "", derriere = "", crocs = true }) {
  const Y = { iris: "#e8a72c", g: 0.72, d: 0.72, regard: [-3, 2], w: 29, h: 30, ...yeux };
  const crane = S.courbe(fourrure ? [...CRANE.slice(0, 3), ...JOUES, ...CRANE.slice(7)] : CRANE);
  const X = (v) => (v < 20 ? 20 + (v - 20) * long : v); // le museau se raccourcit vers le crâne
  const court = (pts) => pts.map(([a, b, c]) => (c ? [X(a), b, c] : [X(a), b]));
  const M = (d) => d.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => `${Math.round(X(+a))} ${b}`);
  const museau = S.courbe(court(MUSEAU));
  const oreille = (pts, int) => peau(S.courbe(pts), 8) + S.trace(S.courbe(int), dedans, `opacity=".9" filter="${S.flou(3.4)}"`);
  const [loin, pres] =
    oreilles === "rondes"
      ? [oreille([[-70, -58], [-92, -104], [-100, -150], [-76, -168], [-42, -146], [-22, -88]], [[-66, -76], [-82, -112], [-84, -140], [-68, -146], [-48, -126], [-38, -90]]),
        oreille([[24, -84], [44, -138], [86, -176], [122, -168], [132, -124], [112, -72], [82, -44]], [[46, -86], [62, -128], [90, -154], [110, -144], [112, -112], [94, -72], [74, -58]])]
      : [oreille([[-78, -54], [-92, -100], [-84, -158, 1], [-52, -122], [-24, -84]], [[-70, -70], [-80, -104], [-76, -134, 1], [-54, -108], [-40, -84]]),
        oreille([[12, -82], [32, -134], [70, -182, 1], [90, -124], [88, -48]], [[34, -84], [48, -126], [66, -156, 1], [76, -112], [74, -64]])];
  const oeil = (s, px, py, w, ouvert) => S.oeil({ x: px, y: py, s, w, h: Y.h, iris: Y.iris, ouvert, regard: Y.regard, cils: 6, peau: couleur, cil: noir });
  const machoire = {
    sourire: "",
    ouverte: peau(S.courbe(court([[-104, 66], [-94, 100], [-58, 122], [-14, 118], [18, 92], [26, 62], [-30, 70]])), 5, clair) + S.trace(M("M-108 62Q-50 78 22 54Q22 92 -18 104Q-70 112 -94 92Z"), "#6b2038") + S.dans(M("M-108 62Q-50 78 22 54Q22 92 -18 104Q-70 112 -94 92Z"), S.ovale(X(-44), 106, 44, 18, "#f08a92")),
    hurle: peau(S.courbe([[-104, 66], [-108, 108], [-74, 138], [-30, 122], [18, 84], [20, 60]]), 5, clair) + S.trace("M-104 62Q-50 78 14 60Q0 96 -36 110Q-66 124 -88 108Z", "#6b2038") + S.dans("M-104 62Q-50 78 14 60Q0 96 -36 110Q-66 124 -88 108Z", S.ovale(-56, 114, 34, 20, "#f08a92")),
  }[gueule];
  const dents = gueule === "sourire"
    ? (crocs ? S.croc(X(-92), 72, -20, 0, 7) + S.croc(X(-26), 74, -16, 0, 6) : "")
    : S.croc(X(-96), 66, -22, 0, 7) + S.croc(X(-74), 70, -12, 0, 5) + S.croc(X(-26), 72, -14, 0, 5) + S.croc(X(-6), 68, -18, 0, 6) + S.croc(X(-78), 104, 14, 0, 5);
  return S.place(
    x, y,
    derriere + loin + pres + peau(crane, 18) +
      S.dans(crane, S.ovale(-58, 40, 78, 46, clair, `opacity=".9" filter="${S.flou(8)}"`) + S.ovale(-44, -40, 30, 18, clair, `opacity=".55" filter="${S.flou(5)}"`) + S.ovale(36, -44, 30, 18, clair, `opacity=".55" filter="${S.flou(5)}"`) + sur) +
      machoire +
      S.trace(museau, noir, `opacity=".32" filter="${S.flou(5)}" transform="translate(3 6)"`) + peau(museau, 12, clair) +
      dents +
      // la lèvre : un sourire qui remonte loin dans la joue
      S.ligne(M(gueule === "sourire" ? "M-134 58Q-104 82 -48 78Q2 74 24 44Q28 38 36 38" : "M-134 58Q-100 76 -48 74Q4 70 26 48Q30 42 38 42"), noir, 5) +
      S.trace(S.rond(X(-86), 48, 2.6) + S.rond(X(-74), 58, 2.6) + S.rond(X(-96), 58, 2.6), noir, 'opacity=".45"') +
      oeil(-1, -52, -14, Y.w * 0.84, Y.g) + oeil(1, 24, -14, Y.w * 1.12, Y.d) +
      S.sourcil({ x: -56, y: -46, s: -1, l: 36, e: 10, couleur: sourcils, humeur }) + S.sourcil({ x: 26, y: -48, s: 1, l: 48, e: 11, couleur: sourcils, humeur }) +
      S.relief(S.trace(S.courbe([[-22, 0], [-10, -14], [12, -12], [20, 0], [10, 16], [-10, 18]].map(([a, b]) => [X(-130) + a, 32 + b])), noir), { ...R.petit, f: 5, o: "#140820" }) + S.reflet(X(-130) - 4, 27, 9, 4.4, { rot: -12, force: 0.85 }) +
      dessus,
    { e, rot },
  );
}
