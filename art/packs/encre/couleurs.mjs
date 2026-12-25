// ENCRE VIVE — la palette. Chaque matière tient en quatre aplats : base, ombre, clair, vif (le reflet franc).

const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Mélange deux couleurs "#rrggbb" : t = 0 rend a, t = 1 rend b. */
export const teinte = (a, b, t) => `#${rvb(a).map((v, i) => Math.round(v + (rvb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
/** Teinte une matière entière : vieillir du laiton, salir un tissu, passer une peau au clair de lune. */
export const teinter = (m, couleur, t) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, teinte(v, couleur, t)]));

/** Peaux : base, ombre (aplat net), creux (paupière, lèvre), clair (reflet), joue, lèvre. */
export const PEAUX = {
  claire: { base: "#ffd9b6", ombre: "#f0a987", creux: "#cc7767", clair: "#fff3df", joue: "#ff9c86", levre: "#cf6a5c" },
  halee: { base: "#f6bd88", ombre: "#d58a60", creux: "#a4553f", clair: "#ffe3b8", joue: "#f27f5c", levre: "#b5493e" },
  mate: { base: "#e3aa7c", ombre: "#b57455", creux: "#8a4a41", clair: "#ffd6a8", joue: "#d97659", levre: "#9d4a42" },
  brune: { base: "#b97a52", ombre: "#84493d", creux: "#5e2c33", clair: "#e4a674", joue: "#c9604a", levre: "#7d3438" },
  noire: { base: "#8a5540", ombre: "#5a2f35", creux: "#3f1d2c", clair: "#c08361", joue: "#a94d44", levre: "#6b2c37" },
};

/** Matières. */
export const M = {
  laiton: { base: "#f2b33d", ombre: "#a65a22", clair: "#ffe08a", vif: "#fffbe0" },
  cuivre: { base: "#e07f45", ombre: "#8f3a2e", clair: "#ffb98a", vif: "#fff0dc" },
  acier: { base: "#b4c4de", ombre: "#5c6a98", clair: "#e6f0ff", vif: "#ffffff" },
  cuir: { base: "#a9602f", ombre: "#63301f", clair: "#d99150", vif: "#ffd49a" },
  lin: { base: "#f7e9cf", ombre: "#c4a190", clair: "#fffaf0", vif: "#ffffff" },
  bois: { base: "#b87a44", ombre: "#6d3c2a", clair: "#e3ac6c", vif: "#ffe0ac" },
  bleu: { base: "#5c86b4", ombre: "#33487c", clair: "#94bfe4", vif: "#d8f0ff" },
  marine: { base: "#34508f", ombre: "#1f2a5c", clair: "#6f93d6", vif: "#bcd6ff" },
  orage: { base: "#6a6fb4", ombre: "#373a7c", clair: "#a5b4f0", vif: "#e6f0ff" },
  pierre: { base: "#c9c2c4", ombre: "#7f7898", clair: "#f3ecdf", vif: "#ffffff" },
  feuille: { base: "#6db651", ombre: "#2f6a4c", clair: "#b6e56c", vif: "#eaffb0" },
  bandage: { base: "#fffaf0", ombre: "#c3b9cf", clair: "#ffffff", vif: "#ffffff" },
};

/** Cheveux : base, ombre, clair (reflet). */
export const CHEVEUX = {
  bruns: { base: "#8a4d2a", ombre: "#4c2538", clair: "#d08a44" },
  noirs: { base: "#3a3358", ombre: "#1c1436", clair: "#7a86c8" },
  roux: { base: "#e0592a", ombre: "#8c2438", clair: "#ffa94f" },
  chatains: { base: "#a8683a", ombre: "#5f2f34", clair: "#e2a661" },
  gris: { base: "#a9adc0", ombre: "#5f6286", clair: "#e4e8f4" },
  blancs: { base: "#e6ebf6", ombre: "#9aa3cc", clair: "#ffffff" },
};

/** Fonds de portrait par accent : [clair, vif, profond]. */
export const FONDS = {
  pluie: ["#e4f7ff", "#5faeea", "#2b62c4"],
  eclair: ["#fffbe0", "#ffd936", "#f08a24"],
  guerre: ["#ffe9e2", "#f2727a", "#b02a58"],
  acier: ["#f4f8ff", "#a9b8d2", "#5a6a98"],
  feuillage: ["#f6ffe0", "#8fcf5f", "#2f8a5c"],
  nuit: ["#efe6ff", "#a88bff", "#5a3cc0"],
  fauve: ["#fff2dc", "#ee9a4d", "#b4502c"],
  rose: ["#fff0f8", "#f08fd0", "#b4469c"],
  braise: ["#fff3cc", "#ffa63d", "#dd4f2a"],
  orage: ["#e8ecff", "#7f7cf0", "#3b2f9c"],
  menthe: ["#ecfff4", "#4cc9ad", "#127a80"],
  ambre: ["#fff6dc", "#f0bd62", "#b8662e"],
  ardoise: ["#eaf4ff", "#7199c4", "#294a80"],
  turquoise: ["#e9fff8", "#74d2c0", "#177f86"],
  kaki: ["#fbf6d8", "#c4ae62", "#6f6a34"],
  lilas: ["#fbf0ff", "#d9a7ff", "#8a4cc4"],
  brume: ["#f6feff", "#a4dfee", "#4596bd"],
};
