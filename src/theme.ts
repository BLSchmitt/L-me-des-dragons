// ============================================================================
// Thème « crépuscule et laiton » — source unique des jetons visuels.
// L'heure bleue, juste après le coucher du soleil : des indigos profonds mais vivants, une aube rosée,
// du laiton chaud, du vert-de-gris. Jamais noir, jamais gris.
// AUCUN import (ni React Native, ni le jeu) : ce fichier se lit depuis n'importe où.
// Aucun hex ni taille en dur dans les écrans : tout passe par ici.
// theme.test.ts vérifie les contrastes (4,5 pour un texte courant) et le calcul des teintes.
// ============================================================================

// ---------- Couleurs ----------
export const color = {
  // Crépuscule (fonds) ; « ink » est resté leur nom de jeton
  ink950: "#1A1F4B", // le plus profond : pieds fixes, colonnes, barre système
  ink900: "#242B60", // fond de l'application ; texte posé sur un aplat clair (laiton, vert-de-gris…)
  ink800: "#303974", // cartes, feuilles, jetons
  ink700: "#404A8C", // éléments relevés, rails des barres
  ink600: "#6672B6", // bordures et filets décoratifs
  // Parchemin (textes)
  parch100: "#FFF3DF", // texte principal
  parch300: "#E6D9DE", // texte secondaire
  parch500: "#C6BEDA", // texte tertiaire, icônes inactives (jamais sur fond teinté)
  disabled: "#A0A3CB", // texte désactivé
  // Laiton : « à toi d'agir »
  brass300: "#FFD88C",
  brass500: "#EDB458",
  brass600: "#D9A24C",
  brass700: "#C08E48", // filets, rivets, dents de rouage
  // Cuivre : histoire et nouveauté
  copper300: "#FFB294",
  copper500: "#E88D68",
  // Aube : lueurs roses du décor (jamais un état)
  dawn300: "#FFC9C2",
  dawn500: "#E79AB0",
  // Vert-de-gris : positif
  verd300: "#8DE4D0",
  verd500: "#5AC4AE",
  // Rouille : risque, échec, destruction
  rust300: "#FFAD9A",
  rust500: "#F27A60",
  // Fonds teintés (accent à 14 % sur ink800, opaques)
  tintBrass: "#4A4A70",
  tintCopper: "#4A4572",
  tintVerd: "#364C7C",
  tintRust: "#4B4271",
  // Translucides : le décor de l'écran (`Backdrop`) se devine derrière
  card: "rgba(48,57,116,0.6)", // carte (ink800)
  cardSunk: "rgba(36,43,96,0.54)", // carte en creux, contenu verrouillé (ink900)
  sheet: "rgba(48,57,116,0.96)", // feuille de détail (ink800)
  bar: "rgba(26,31,75,0.82)", // barre d'onglets, pied fixe (ink950)
  backdropVeil: "rgba(36,43,96,0.34)", // voile posé sur le décor pour la lisibilité (ink900)
  // Divers
  pressed: "#3D4781", // carte pressée
  scrim: "rgba(26,31,75,0.72)", // voile de feuille
  ripple: "rgba(255,243,223,0.14)", // onde Android sur fond sombre
  rippleOnBrass: "rgba(36,43,96,0.18)", // onde Android sur aplat laiton
  veil: "rgba(36,43,96,0.5)", // voile d'un avatar occupé
  // Effets de lancement (`LaunchFx`)
  night: "#1B2C66", // bleu-nuit : fondu de la pluie
  flash: "#FFFFFF", // éclair, tranchant d'une lame
  transparent: "transparent",
} as const;

export type ColorToken = keyof typeof color;

// ---------- Accents des héros (livre p. 1 ; art/README.md) ----------
// L'accent sert à l'identité seulement (anneau, emblème, ornement), jamais à un état.
// Teinte : accent à 14 % sur ink800, comme les fonds teintés.
export const heroColor = {
  pierre: { accent: "#5FAEEA", tint: "#374985" },
  chamane: { accent: "#FFDD3C", tint: "#4D506C" },
  prince: { accent: "#F2727A", tint: "#4B4175" },
  // Compagnons
  mercenaire: { accent: "#C6D0DE", tint: "#454E83" }, // acier
  eclaireuse: { accent: "#8FCF5F", tint: "#3D4E71" }, // feuillage
  apprentie: { accent: "#F08FD0", tint: "#4B4581" }, // étincelle rose
  gnoll: { accent: "#EE9A4D", tint: "#4B476F" }, // fauve
  champion_nuit: { accent: "#A88BFF", tint: "#414487" }, // violet de nuit
} as const;

/** Vétérans : un bataillon devenu héros. À part, car eux n'ont pas d'emblème dessiné. */
export const veteranColor = {
  veteran_porte_etendard: { accent: "#E8B25A", tint: "#4A4A70" }, // hampe dorée
  veteran_bouclier: { accent: "#9FB4C8", tint: "#404A80" }, // fer poli
  veteran_oeil_de_faucon: { accent: "#7FD1C1", tint: "#3B4E7F" }, // lentille
  veteran_braconnier: { accent: "#B7A05A", tint: "#434770" }, // sous-bois
  veteran_horlogere: { accent: "#D9A7FF", tint: "#484887" }, // heure mauve
  veteran_brumes: { accent: "#9AD8E8", tint: "#3F4F84" }, // brume
} as const;

const HERO_PALETTES = { ...heroColor, ...veteranColor };

export type HeroColorKey = keyof typeof HERO_PALETTES;

export interface HeroPalette {
  readonly accent: string;
  readonly tint: string;
}

/** Palette de repli pour un identifiant de héros inconnu du thème. */
export const neutralHeroPalette: HeroPalette = { accent: color.brass500, tint: color.tintBrass };

export function isHeroColorKey(heroId: string): heroId is HeroColorKey {
  return Object.prototype.hasOwnProperty.call(HERO_PALETTES, heroId);
}

/** Accent et teinte d'un héros ; palette neutre si l'identifiant n'a pas d'accent déclaré. */
export function heroPalette(heroId: string): HeroPalette {
  return isHeroColorKey(heroId) ? HERO_PALETTES[heroId] : neutralHeroPalette;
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
export const verdict = { success: "#5CC46C", failure: "#F0604A" } as const;

// ---------- Raretés (objets et coffres) ----------
// Teintes de la gemme des coffres (scripts/make_chests.py) ; le violet est éclairci pour rester lisible.
export type RarityKey = "vert" | "bleu" | "violet" | "or";

export const rarity: Record<RarityKey, { readonly label: string; readonly color: string; readonly tint: string }> = {
  vert: { label: "Coffre vert", color: "#78D682", tint: "#3A4F76" },
  bleu: { label: "Coffre bleu", color: "#6EB2FF", tint: "#394A87" },
  violet: { label: "Coffre violet", color: "#C99DFF", tint: "#454787" },
  or: { label: "Coffre d'or", color: "#FFD660", tint: "#4D4F71" },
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
  | "readingLarge"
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
  readingLarge: { fontFamily: font.serif, fontSize: 20, lineHeight: 32, fontWeight: "400" },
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
  readingLarge: fontScale.reading,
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
  /** Portrait : le cadre se fend (ou se répare) en fondu quand la vie change de bande. */
  frameChangeMs: 520,
  /** Fond d'écran : un cinquième de tour de la grande roue ; traversée d'un nuage ; d'un dragon au suivant ; un coup d'aile. */
  backdropGearMs: 54000,
  backdropCloudMs: 130000,
  backdropDragonMs: 70000,
  backdropWingMs: 900,
  /** Un paragraphe, une réponse qui s'ouvre : fondu. */
  appearMs: 320,
  /** Serment : le doigt maintenu qui confirme (la montre fait un tour), son retour s'il lâche, la métamorphose. */
  oathHoldMs: 1200,
  oathReleaseMs: 260,
  oathChangeMs: 2600,
  /** Onglet : la roue avance d'un cran. */
  tabWheelMs: 420,
} as const;

/** Durées d'affichage d'un toast (ms). */
export const toastDuration = { plain: 3500, withAction: 5000 } as const;
