// ============================================================================
// Thème « encre et laiton » — source unique des jetons visuels.
// AUCUN import (ni React Native, ni le jeu) : ce fichier se lit depuis n'importe où.
// Aucun hex ni taille en dur dans les écrans : tout passe par ici.
// ============================================================================

// ---------- Couleurs ----------
export const color = {
  // Encres (fonds)
  ink950: "#0B0E13", // barre d'onglets, pieds fixes, barre système
  ink900: "#10141B", // fond de l'application
  ink800: "#1A202B", // cartes
  ink700: "#252D3B", // éléments relevés, rails des barres
  ink600: "#36404F", // bordures et filets décoratifs
  // Parchemin (textes)
  parch100: "#EFE6D2", // texte principal
  parch300: "#C4B9A3", // texte secondaire
  parch500: "#A39A88", // texte tertiaire, icônes inactives (jamais sur fond teinté)
  disabled: "#737D90", // texte désactivé
  // Laiton : « à toi d'agir »
  brass300: "#E8C67A",
  brass500: "#D1A24A",
  brass600: "#BA9144",
  brass700: "#9A7430",
  // Cuivre : histoire et nouveauté
  copper300: "#E09A6E",
  copper500: "#C4764A",
  // Vert-de-gris : positif
  verd300: "#7FD1C1",
  verd500: "#4FB3A1",
  // Rouille : risque, échec, destruction
  rust300: "#EE8468",
  rust500: "#D4583C",
  // Fonds teintés (accent à 14 % sur ink800, opaques)
  tintBrass: "#34322F",
  tintCopper: "#322C2F",
  tintVerd: "#21353C",
  tintRust: "#34282D",
  // Divers
  pressed: "#2B3038", // carte pressée
  scrim: "rgba(11,14,19,0.72)", // voile de feuille
  ripple: "rgba(239,230,210,0.12)", // onde Android sur fond sombre
  rippleOnBrass: "rgba(16,20,27,0.18)", // onde Android sur aplat laiton
  veil: "rgba(16,20,27,0.45)", // voile d'un avatar occupé
  // Effets de lancement (`LaunchFx`)
  night: "#0D1830", // bleu-nuit : fondu de la pluie
  flash: "#FFFFFF", // éclair, tranchant d'une lame
  transparent: "transparent",
} as const;

export type ColorToken = keyof typeof color;

// ---------- Accents des héros (livre p. 1) ----------
// L'accent sert à l'identité seulement (anneau, emblème, ornement), jamais à un état.
export const heroColor = {
  pierre: { accent: "#5FAEEA", tint: "#243446" },
  chamane: { accent: "#FFDD3C", tint: "#3A3A2D" },
  prince: { accent: "#F2727A", tint: "#382B36" },
  // Compagnons (teinte : accent à 14 % sur ink800, comme ci-dessus)
  mercenaire: { accent: "#C6D0DE", tint: "#323944" }, // acier
  eclaireuse: { accent: "#8FCF5F", tint: "#2A3832" }, // feuillage
  apprentie: { accent: "#F08FD0", tint: "#383042" }, // étincelle rose
  gnoll: { accent: "#EE9A4D", tint: "#383130" }, // fauve
  champion_nuit: { accent: "#A88BFF", tint: "#2E2F49" }, // violet de nuit
} as const;

export type HeroColorKey = keyof typeof heroColor;

export interface HeroPalette {
  readonly accent: string;
  readonly tint: string;
}

/** Palette de repli pour un identifiant de héros inconnu du thème. */
export const neutralHeroPalette: HeroPalette = { accent: color.brass500, tint: color.tintBrass };

export function isHeroColorKey(heroId: string): heroId is HeroColorKey {
  return Object.prototype.hasOwnProperty.call(heroColor, heroId);
}

/** Accent et teinte d'un héros ; palette neutre si l'identifiant n'a pas d'accent déclaré. */
export function heroPalette(heroId: string): HeroPalette {
  return isHeroColorKey(heroId) ? heroColor[heroId] : neutralHeroPalette;
}

// ---------- Bandes de chance (DECISIONS §4) ----------
// La bande est calculée par l'écran (≥ 70 % / 45–69 % / < 45 %) ; ici seulement son habillage.
export type ChanceBand = "favorable" | "incertain" | "perilleux";

export const chanceBand: Record<ChanceBand, { readonly label: string; readonly color: string }> = {
  favorable: { label: "Favorable", color: color.verd300 },
  incertain: { label: "Incertain", color: color.brass300 },
  perilleux: { label: "Périlleux", color: color.rust300 },
};

// ---------- Verdict d'une mission (coche ou croix au-dessus du coffre) ----------
export const verdict = { success: "#3E9E4F", failure: "#C23B2E" } as const;

// ---------- Raretés (objets et coffres) ----------
// Mêmes teintes que la gemme des coffres (scripts/make_chests.py).
export type RarityKey = "vert" | "bleu" | "violet" | "or";

export const rarity: Record<RarityKey, { readonly label: string; readonly color: string; readonly tint: string }> = {
  vert: { label: "Coffre vert", color: "#78D682", tint: "#22362D" },
  bleu: { label: "Coffre bleu", color: "#6EB2FF", tint: "#21324A" },
  violet: { label: "Coffre violet", color: "#BE8CFF", tint: "#2F2A4B" },
  or: { label: "Coffre d'or", color: "#FFD660", tint: "#393524" },
};

// ---------- Espacements, rayons, bordures, hauteurs ----------
export const space = { s4: 4, s8: 8, s12: 12, s16: 16, s20: 20, s24: 24, s32: 32, s40: 40 } as const;

export const radius = { bar: 4, badge: 6, tile: 8, card: 12, plate: 16, pill: 999 } as const;

export const border = { thin: 1, medium: 1.5, thick: 2 } as const;

export const size = {
  /** Cible tactile minimale (dp). */
  touch: 48,
  tabBar: 64,
  header: 56,
  button: 48,
  buttonLarge: 52,
  iconButton: 48,
  heroRow: 64,
  listRow: 56,
  listRowStatic: 44,
  chip: 28,
  badge: 20,
  icon: 24,
  iconSmall: 16,
  /** Diamètre d'un emplacement de mission (`Slot`) et d'un jeton (`Token`). */
  slot: 64,
  token: 56,
  /** Hauteur du bandeau de décor (`SceneBanner`). */
  sceneBanner: 184,
  /** Largeur maximale de la colonne de contenu (tablettes, pliables). */
  contentMaxWidth: 560,
  screenMargin: 16,
  readingMargin: 24,
} as const;

// ---------- Typographie (polices système uniquement) ----------
export const font = {
  /** Android : Noto Serif. Titres et lecture. */
  serif: "serif",
  /** Police système (Roboto) : ne pas poser de fontFamily. */
  sans: undefined,
} as const;

/** Sous-ensemble de TextStyle, sans dépendre de React Native. Graisses 400 et 700 seulement. */
export interface TextToken {
  fontFamily?: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: "400" | "700";
  letterSpacing?: number;
  textTransform?: "uppercase";
  fontVariant?: "tabular-nums"[];
}

export type TypographyKey =
  | "h1"
  | "h2"
  | "h3"
  | "readingTitle"
  | "reading"
  | "section"
  | "overline"
  | "badge"
  | "body"
  | "bodyStrong"
  | "caption"
  | "small"
  | "smallStrong"
  | "button"
  | "stat";

export const typography: Record<TypographyKey, TextToken> = {
  h1: { fontFamily: font.serif, fontSize: 24, lineHeight: 30, fontWeight: "700" },
  h2: { fontFamily: font.serif, fontSize: 20, lineHeight: 26, fontWeight: "700" },
  h3: { fontFamily: font.serif, fontSize: 17, lineHeight: 22, fontWeight: "700" },
  readingTitle: { fontFamily: font.serif, fontSize: 26, lineHeight: 32, fontWeight: "700" },
  reading: { fontFamily: font.serif, fontSize: 18, lineHeight: 29, fontWeight: "400" },
  section: { fontSize: 13, lineHeight: 18, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  badge: { fontSize: 11, lineHeight: 14, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: "700" },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
  small: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
  smallStrong: { fontSize: 12, lineHeight: 16, fontWeight: "700" },
  button: { fontSize: 16, lineHeight: 20, fontWeight: "700" },
  stat: { fontSize: 20, lineHeight: 24, fontWeight: "700", fontVariant: ["tabular-nums"] },
};

/** Plafonds d'agrandissement système (`maxFontSizeMultiplier`). */
export const fontScale = { ui: 1.3, body: 1.6, reading: 1.3 } as const;

/** Plafond d'agrandissement conseillé pour chaque style de texte. */
export const fontScaleFor: Record<TypographyKey, number> = {
  h1: fontScale.ui,
  h2: fontScale.ui,
  h3: fontScale.ui,
  readingTitle: fontScale.reading,
  reading: fontScale.reading,
  section: fontScale.ui,
  overline: fontScale.ui,
  badge: fontScale.ui,
  body: fontScale.body,
  bodyStrong: fontScale.body,
  caption: fontScale.body,
  small: fontScale.ui,
  smallStrong: fontScale.ui,
  button: fontScale.ui,
  stat: fontScale.ui,
};

// ---------- Mouvements ----------
export const motion = {
  /** Pas de la barre de mission : une seconde, linéaire, relancée à chaque battement. */
  progressStepMs: 1000,
  /** Transition d'une barre statique (XP). */
  progressValueMs: 600,
  toastInMs: 200,
  toastOutMs: 150,
  toastRise: 12,
  /** Glisser-déposer : soulèvement du jeton saisi, retour d'un jeton lâché hors zone. */
  dragLiftMs: 120,
  dragReturnMs: 180,
  /** Appui maintenu qui saisit un élément sans attendre le déplacement. */
  dragHoldMs: 220,
  /** Effet de lancement d'une mission, et son repli quand les animations sont réduites. */
  launchFxMs: 1100,
  launchFxReducedMs: 360,
  /** Ouverture d'un coffre : secousse, éclat, récompenses. */
  chestOpenMs: 1300,
  /** Balancement d'un coffre qui attend qu'on l'ouvre. */
  chestIdleMs: 2200,
} as const;

/** Durées d'affichage d'un toast (ms). */
export const toastDuration = { plain: 3500, withAction: 5000 } as const;
