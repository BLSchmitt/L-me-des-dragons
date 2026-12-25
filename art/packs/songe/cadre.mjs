// Le cadre des portraits : un anneau de laiton lumineux (trou de rayon 212). Quatre bandes de santé, deux rangs.
//   intact : or et turquoise, serti d'étoiles ; raye : rayures et un éclat ; brise : fissures, une pièce manque ;
//   grave : la moitié de l'anneau en morceaux, lueur rouge et braises.
import {
  alea, calque, droite, ellipse, etoile, f, fil, flou, forme, lineaire, lueur, melange, motif, place, RAD, rivets, ronde, ruban, trace, volume,
} from "./style.mjs";

const C = 256;
const pt = (r, a) => [C + Math.cos(a * RAD) * r, C + Math.sin(a * RAD) * r];
/** Secteur d'anneau de l'angle a à b (degrés), rayons r0 à r1 ; bords cassés si `casse`. */
function secteur(a, b, r0, r1, casse = 0, graine = 1) {
  const h = alea(graine);
  const arc = (r, de, vers, sens) => {
    const [x, y] = pt(r, vers);
    return `A${r} ${r} 0 ${Math.abs(vers - de) > 180 ? 1 : 0} ${sens} ${f(x)} ${f(y)}`;
  };
  const dents = (r2, r3, angle) =>
    casse ? [0.25, 0.5, 0.75].map((t, i) => pt(r2 + (r3 - r2) * t, angle + (i % 2 ? -1 : 1) * casse * h.entre(0.5, 1))).map(([x, y]) => `L${f(x)} ${f(y)}`).join("") : "";
  const [x0, y0] = pt(r1, a);
  const [x2, y2] = pt(r0, b);
  return `M${f(x0)} ${f(y0)}${arc(r1, a, b, 1)}${dents(r1, r0, b)}L${f(x2)} ${f(y2)}${arc(r0, b, a, 0)}${dents(r0, r1, a)}Z`;
}

const TONS = {
  intact: { metal: ["#8A4A5E", "#C98238", "#F6BE4E", "#FFE9A0", "#FFFFFF"], coeur: ["#2C5FC0", "#46C8DC", "#B8FFF2"], halo: "#8FF0FF" },
  raye: { metal: ["#6E4264", "#A8764C", "#D6A65C", "#F3D79E", "#FFFFFF"], coeur: ["#565E94", "#8A9ABF", "#D5DEEA"], halo: "#C9D2F0" },
  brise: { metal: ["#5F3F6E", "#8E6470", "#B98F86", "#E4C6B4", "#FFF2E0"], coeur: ["#A85A48", "#F2A64C", "#FFE6A4"], halo: "#FFB45A" },
  grave: { metal: ["#4A2F62", "#7C5066", "#AA7A78", "#D8AC9C", "#FFDCC0"], coeur: ["#7A1F50", "#F0503C", "#FFC07A"], halo: "#FF4A38" },
};

export function cadre({ band = "intact", tier = "simple" } = {}) {
  const ton = TONS[band];
  const orne = tier === "orne";
  // Les morceaux de l'anneau qui restent, en degrés (0 = droite, 90 = bas).
  const morceaux = {
    intact: [[0, 359.99]],
    raye: [[0, 359.99]],
    brise: [[-34, 108], [114, 196], [236, 318]],
    grave: [[-30, 22, 3], [38, 92, -2], [104, 128, 5], [150, 196, -4], [226, 262, 4], [278, 318, -3]],
  }[band];
  const entier = morceaux.length === 1;
  const casse = entier ? 0 : 2.4;
  const piece = ([a, b, derive = 0], i) => {
    const milieu = ((a + b) / 2) * RAD;
    const corps = entier
      ? // un disque percé : deux cercles
        `${ellipse(C, C, 246)}${ellipse(C, C, 212)}`
      : secteur(a, b, 212, 246, casse, i + 3);
    const gorge = entier ? "" : secteur(a + 2.5, b - 2.5, 223, 235, casse * 0.6, i + 20);
    const contenu = entier ? anneau(ton) : volume(corps, ton.metal, { rond: 7, contre: 3 }) + forme(gorge, lineaire(420, 90, 90, 420, [ton.coeur[2], [0.4, ton.coeur[1]], [1, ton.coeur[0]]])) + fil(gorge, ton.metal[0], 1.4, 0.55);
    const dx = derive ? Math.cos(milieu) * derive : 0;
    const dy = derive ? Math.sin(milieu) * derive : 0;
    return derive ? `<g transform="translate(${f(dx)} ${f(dy)})rotate(${derive * 0.7} ${C} ${C})">${contenu}</g>` : contenu;
  };
  const gemmes = { intact: [-90, 0, 90, 180], raye: [-90, 0, 90, 180], brise: [0, 90, 180], grave: [0, 180] }[band];
  const sertis = gemmes
    .map((a) => {
      const [x, y] = pt(229, a);
      return volume(ellipse(x, y, 13), ton.metal, { rond: 4, contre: 2 }) + forme(ellipse(x, y, 8), ronde(0.62, 0.3, 0.75, ["#FFFFFF", [0.35, ton.coeur[2]], [0.7, ton.coeur[1]], [1, ton.coeur[0]]]));
    })
    .join("");
  return [
    calque("lueur", `<circle cx="${C}" cy="${C}" r="229" fill="none" stroke="${ton.halo}" stroke-width="${band === "grave" ? 30 : 22}" opacity="${{ intact: 0.75, raye: 0.5, brise: 0.55, grave: 0.95 }[band]}" ${flou(band === "grave" ? 9 : 7)}/>`),
    orne ? calque("ornements", ornements(band, ton)) : null,
    calque("anneau", morceaux.map(piece).join(""), sertis),
    calque("degats", degats(band, ton)),
    orne ? calque("couronne", couronne(band, ton)) : null,
  ].filter(Boolean);
}

/** L'anneau entier : laiton bombé, gorge d'émail où courent des heures et des étoiles. */
function anneau(ton) {
  const cercle = (r, w, c, o = 1, s = 0) => `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${flou(s)}/>`;
  const metal = lineaire(430, 80, 90, 430, [ton.metal[4], [0.14, ton.metal[3]], [0.4, ton.metal[2]], [0.72, ton.metal[1]], [0.88, ton.metal[2]], [1, ton.metal[1]]]);
  const inverse = lineaire(430, 80, 90, 430, [ton.metal[1], [0.5, ton.metal[1]], [1, ton.metal[3]]]);
  const email = lineaire(420, 90, 90, 420, [ton.coeur[2], [0.35, ton.coeur[1]], [1, ton.coeur[0]]]);
  const heures = Array.from({ length: 60 }, (_, i) => (i % 15 ? `M${pt(i % 5 ? 226 : 224, i * 6).map(f).join(" ")}L${pt(i % 5 ? 232 : 234, i * 6).map(f).join(" ")}` : "")).join("");
  return (
    cercle(229, 34, metal) + cercle(213.6, 3, inverse) + cercle(244.6, 2.6, ton.metal[4], 0.55) + cercle(229, 16.5, ton.metal[0], 0.75, 1.2) + cercle(229, 13.5, email) + cercle(223.4, 2, ton.coeur[0], 0.6, 1) +
    fil(heures, "#FFFFFF", 1.8, 0.75) + forme(ruban(Array.from({ length: 9 }, (_, i) => pt(240.5, -78 + i * 8)), [0, 4, 5, 4, 0]), "#FFFFFF", 0.95, 0.7)
  );
}

function degats(band, ton) {
  const h = alea(5);
  if (band === "intact") return [[-62, 11], [28, 7], [118, 8], [214, 9]].map(([a, r]) => etoile(...pt(229, a), r, "#FFFFFF")).join("");
  if (band === "raye") {
    // rayures claires bordées d'ombre, et un éclat arraché au bord
    const raie = (a, l) => {
      const [x0, y0] = pt(249, a);
      const [x1, y1] = pt(210, a + l);
      const m = [(x0 + x1) / 2 + 2, (y0 + y1) / 2 - 2];
      return forme(ruban([[x0 + 2, y0 + 2], [m[0] + 2, m[1] + 2], [x1 + 2, y1 + 2]], [2, 8, 0]), ton.metal[0]) + forme(ruban([[x0, y0], m, [x1, y1]], [1, 4.6, 0]), "#FFFFFF");
    };
    const raies = [[-60, 10], [-53, 12], [-46, 10], [20, -10], [27, -12], [134, 12], [141, 10], [200, -10], [207, -12], [214, -9]].map(([a, l]) => raie(a, l)).join("");
    const bord = [[250, 56], [238, 59], [228, 64], [233, 68], [226, 72], [238, 76], [250, 79]].map(([r, a]) => [...pt(r, a), 1]);
    const eclat = trace(bord);
    return raies + forme(eclat, "#3B2A5C") + fil(trace(bord.slice(0, -1), false), ton.metal[3], 2.6);
  }
  // fissures nettes : un trait sombre, une arête claire
  const fissure = (a, l) => {
    const pts = Array.from({ length: 6 }, (_, i) => [...pt(247 - i * 7, a + l * (i / 5) + (i % 2 ? 2.4 : -2.4)), 1]);
    return forme(ruban(pts, [9, 6, 3.4], 1), band === "grave" ? "#5A1238" : "#3B2358") + fil(trace(pts.map(([x, y]) => [x + 1.8, y - 1.2, 1]), false), band === "grave" ? "#FFD0A0" : ton.metal[4], 1.3, 0.9);
  };
  if (band === "brise") {
    const debris = [[207, 236, 11, 20], [218, 244, 8, 60], [227, 228, 6, 110]].map(([a, r, t, rot]) => place(...pt(r, a), volume(trace([[-t, -t * 0.6, 1], [t * 0.7, -t, 1], [t, t * 0.5, 1], [-t * 0.3, t, 1]]), ton.metal, { rond: 3, contre: 1.6 }), rot)).join("");
    return debris + [[-14, 9], [40, -9], [84, 9], [150, 9], [262, 9], [298, -9]].map(([a, l]) => fissure(a, l)).join("");
  }
  const debris = Array.from({ length: 15 }, (_, i) => {
    const zone = [[24, 36], [94, 104], [130, 148], [198, 224], [264, 276], [320, 328]][i % 6];
    const t = h.entre(3.5, 8);
    return place(...pt(h.entre(220, 248), h.entre(...zone)), volume(trace([[-t, -t * 0.6, 1], [t * 0.7, -t, 1], [t, t * 0.5, 1], [-t * 0.3, t, 1]]), ton.metal, { rond: 2.6, contre: 1.6, lueur: "#FFB080" }), h() * 360);
  }).join("");
  const braises = Array.from({ length: 9 }, () => lueur(...pt(h.entre(216, 246), h() * 360), h.entre(6, 13), "#FF7A3C", 1)).join("");
  return debris + [[-10, 8], [56, -7], [76, 7], [170, 8], [244, -7], [298, 7]].map(([a, l]) => fissure(a, l)).join("") + braises;
}

/** Rang « orné » : des dents de rouage tout autour et quatre aiguilles. */
function ornements(band, ton) {
  const dent = motif(forme("M-7 -243L-5 -255H5L7 -243Z", droite(0.8, 0, 0.2, 1, [ton.metal[4], [0.4, ton.metal[2]], [1, ton.metal[1]]])));
  const manque = { brise: [[196, 236], [318, 326], [108, 114]], grave: [[196, 226], [22, 38], [92, 104], [128, 150], [262, 278], [318, 330]] }[band] ?? [];
  const dents = Array.from({ length: 36 }, (_, i) => i * 10 + 5)
    .filter((a) => !manque.some(([x, y]) => (a > x && a < y) || (a - 360 > x && a - 360 < y)))
    .map((a) => dent(C, C, a + 90))
    .join("");
  return dents;
}

/** Couronne de laiton au sommet : un bandeau, cinq pointes, une grosse gemme ; et des aiguilles d'horloge en bas. */
function couronne(band, ton) {
  const or = band === "intact" || band === "raye" ? ton.metal : ton.metal.map((c, i) => (i > 1 ? melange(c, "#FFC05A", 0.35) : c));
  const pointe = (a, large, haut) => {
    const [g, d, h] = [pt(226, a - large), pt(226, a + large), pt(haut, a)];
    return volume(trace([[...g, 1], pt(238, a - large * 0.42), [...h, 1], pt(238, a + large * 0.42), [...d, 1]]), or, { rond: 3, contre: 2 });
  };
  const absentes = { grave: [-106.5, -81], brise: [-73.5] }[band] ?? [];
  const penche = band === "grave" ? 8 : band === "brise" ? 3 : 0;
  const aiguilles = { intact: [135, 45], raye: [135, 45], brise: [45], grave: [] }[band]
    .map((a) => place(...pt(231, a), volume(trace([[0, 27, 1], [-9, 0], [0, -27, 1], [9, 0]]), or, { rond: 3.4, contre: 2.2 }) + rivets([[0, 0]], 5), a + 90))
    .join("");
  return (
    aiguilles +
    `<g transform="rotate(${penche} ${C} ${C})">${[-114, -106.5, -99, -81, -73.5, -66].filter((a) => !absentes.includes(a)).map((a) => pointe(a, 4.4, 256)).join("")}` +
    `${volume(secteur(-119, -61, 213, 233), or, { rond: 6, contre: 3 })}${rivets([-114, -106.5, -73.5, -66].map((a) => pt(223, a)), 4.6, [or[0], ton.coeur[0], ton.coeur[1], ton.coeur[2], "#FFFFFF"])}` +
    `${lueur(C, 27, 34, ton.halo, 0.9)}${volume(ellipse(C, 27, 24), or, { rond: 6, contre: 2.6 })}${forme(ellipse(C, 27, 16), ronde(0.62, 0.28, 0.8, ["#FFFFFF", [0.3, ton.coeur[2]], [0.65, ton.coeur[1]], [1, ton.coeur[0]]]))}${etoile(C + 4, 22, 9, "#FFFFFF")}</g>`
  );
}
