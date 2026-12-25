// Cohérence entre le thème (jetons visuels, sans import) et le reste du jeu : ce que le thème
// duplique par nécessité (bandes de chance, héros) doit rester aligné sur le moteur et le contenu.
import appConfig from "../app.json";
import type { PackId } from "./art/catalog";
import { content } from "./data";
import { CHANCE_BAND_LABELS } from "./game/engine";
import type { ChanceBand as EngineChanceBand } from "./game/engine";
import { STAT_LOOK } from "./screens/statView";
import { chanceBand, color, heroColor, heroPalette, isHeroColorKey, neutralHeroPalette, rarity, size, verdict, veteranColor } from "./theme";
import type { ChanceBand as ThemeChanceBand, ColorToken } from "./theme";

// Modules de Node, déclarés à la main : le projet n'installe pas ses types.
declare const __dirname: string;
const { readFileSync } = require("fs") as { readFileSync(path: string, encoding: "utf8"): string };

// ---------- Mesures de couleur ----------
interface Rgba {
  rgb: number[];
  alpha: number;
}

function parse(value: string): Rgba {
  if (value.startsWith("#")) return { rgb: [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)), alpha: 1 };
  const [r, g, b, alpha] = value.replace(/[^0-9.,]/g, "").split(",").map(Number);
  return { rgb: [r, g, b], alpha };
}

/** Couleur vue quand `top` (opaque à `alpha` près) est posé sur `under`. */
function over(top: string, under: string, alpha = parse(top).alpha): string {
  const below = parse(under).rgb;
  const mixed = parse(top).rgb.map((value, i) => Math.round(below[i] + (value - below[i]) * alpha));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function luminance(value: string): number {
  const [r, g, b] = parse(value).rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Rapport de contraste WCAG (1 à 21). */
function contrast(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/** Texte courant (AA) ; grand texte, pictogramme et filet porteur de sens. */
const TEXT = 4.5;
const GRAPHIC = 3;
/**
 * L'endroit le plus clair du décor de chaque paquet : MESURÉ sur des photos du jeu (360 × 740, interface cachée),
 * par blocs de 12 dp, voile compris, au pire moment (un nuage devant la lune ou l'horloge). À refaire dès qu'un
 * fond, une « lampe » de Backdrop.tsx, le voile, ou l'opacité des nuages et des roues change.
 */
const BRIGHTEST: Record<PackId, string> = {
  vitrail: "#505581",
  papier: "#5C5C81",
  encre: "#4E5C8A",
  songe: "#565D83",
  figurine: "#525B8E",
  affiche: "#59567D",
  aeronef: "#5C587E",
  vapeur: "#575676",
  automate: "#5D5A80",
  machine: "#58567C",
};
/** Le voile en place le jour de la mesure : plus léger, elle ne vaut plus rien. */
const MEASURED_VEIL = 0.34;

/** Paires [texte, fond] trop peu contrastées : la liste doit rester vide. */
function weak(texts: readonly (readonly [string, string])[], backgrounds: readonly (readonly [string, string])[], least: number): string[] {
  return texts.flatMap(([name, text]) =>
    backgrounds.flatMap(([under, background]) => {
      const ratio = contrast(text, background);
      return ratio < least ? [`${name} sur ${under} : ${ratio.toFixed(2)}`] : [];
    }),
  );
}

const tokens = (...names: ColorToken[]) => names.map((name) => [name, color[name]] as const);

describe("contrastes", () => {
  it("les couleurs de texte se lisent sur tous les fonds unis", () => {
    const texts = tokens("parch100", "parch300", "parch500", "brass300", "brass500", "copper300", "verd300", "rust300", "dawn300");
    expect(weak(texts, tokens("ink950", "ink900", "ink800"), TEXT)).toEqual([]);
    expect(weak(tokens("parch100", "parch300", "parch500", "brass300", "verd300", "rust300"), tokens("ink700", "pressed"), TEXT)).toEqual([]);
  });

  it("sur un fond teinté : tous les textes, sauf le tertiaire", () => {
    const tints = tokens("tintBrass", "tintCopper", "tintVerd", "tintRust");
    expect(weak(tokens("parch100", "parch300", "brass300", "copper300", "verd300", "rust300"), tints, TEXT)).toEqual([]);
  });

  it("le texte foncé se lit sur chaque aplat clair (boutons, badges, pastilles)", () => {
    const fills = tokens("brass300", "brass500", "verd500", "copper500", "rust500", "parch300");
    expect(weak(tokens("ink900"), fills, TEXT)).toEqual([]);
  });

  it.each(Object.entries(BRIGHTEST))("paquet %s : cartes, feuilles, barres et textes nus se lisent sur l'endroit le plus clair du décor", (_, sky) => {
    expect(parse(color.backdropVeil).alpha).toBeGreaterThanOrEqual(MEASURED_VEIL);
    const surfaces = (["card", "cardSunk", "sheet", "bar"] as const).map((name) => [name, over(color[name], sky)] as const);
    expect(weak(tokens("parch100", "parch300", "parch500", "brass300", "copper300", "verd300", "rust300"), surfaces, TEXT)).toEqual([]);
    // Posés à même le décor (titres, intertitres, récits) : ces trois couleurs seulement.
    expect(weak(tokens("parch100", "parch300", "brass300"), [["le décor", sky]], TEXT)).toEqual([]);
  });

  it("identités, raretés, bandes de chance, caractéristiques et verdicts se distinguent d'une carte", () => {
    const looks = [
      ...Object.entries({ ...heroColor, ...veteranColor }).map(([id, { accent }]) => [id, accent] as const),
      ...Object.entries(rarity).map(([id, look]) => [id, look.color] as const),
      ...Object.entries(chanceBand).map(([id, look]) => [id, look.color] as const),
      ...Object.entries(STAT_LOOK).map(([id, look]) => [id, look.color] as const),
      ...Object.entries(verdict),
      ...tokens("disabled", "brass700"),
    ];
    expect(weak(looks, tokens("ink900", "ink800"), GRAPHIC)).toEqual([]);
  });

  it.each(["HeroPanel", "HeroesScreen", "OathScreen", "EncounterScreen", "StartScreen", "HomeScreen", "CampScreen", "StoryScreen"])(
    "%s : ces couleurs-là vont aux icônes et aux bordures, jamais à un mot",
    (screen) => {
      const source = readFileSync(`${__dirname}/screens/${screen}.tsx`, "utf8");
      const texts = source.match(/<AppText\b[^\n]*/g) ?? [];
      expect(texts.length).toBeGreaterThan(0);
      expect(texts.filter((tag) => /color=\{[^>]*(STAT_LOOK|rarityLook|\.accent)/.test(tag))).toEqual([]);
    },
  );
});

describe("teintes", () => {
  it("chaque fond teinté est son accent à 14 % sur la couleur des cartes", () => {
    const tint = (accent: string): string => over(accent, color.ink800, 0.14);
    expect([color.tintBrass, color.tintCopper, color.tintVerd, color.tintRust]).toEqual(
      [color.brass500, color.copper500, color.verd500, color.rust500].map(tint),
    );
    for (const look of [...Object.values(heroColor), ...Object.values(veteranColor)]) expect(look.tint).toBe(tint(look.accent));
    for (const look of Object.values(rarity)) expect(look.tint).toBe(tint(look.color));
  });

  it("chaque voile est la version translucide d'un fond uni", () => {
    const solid = (value: string): string => over(value, value, 1);
    expect([color.card, color.sheet].map(solid)).toEqual([color.ink800, color.ink800]);
    expect([color.cardSunk, color.veil, color.backdropVeil].map(solid)).toEqual([color.ink900, color.ink900, color.ink900]);
    expect([color.bar, color.scrim].map(solid)).toEqual([color.ink950, color.ink950]);
  });
});

describe("bandes de chance", () => {
  it("mêmes bandes et mêmes libellés dans le thème et dans le moteur", () => {
    // Les deux types doivent rester identiques : chaque affectation ci-dessous cesse de compiler sinon.
    const fromEngine: ThemeChanceBand = "favorable" as EngineChanceBand;
    const fromTheme: EngineChanceBand = "favorable" as ThemeChanceBand;
    expect(fromEngine).toBe(fromTheme);
    expect(Object.keys(chanceBand).sort()).toEqual(Object.keys(CHANCE_BAND_LABELS).sort());
    for (const band of Object.keys(CHANCE_BAND_LABELS) as EngineChanceBand[]) {
      expect(chanceBand[band].label).toBe(CHANCE_BAND_LABELS[band]);
    }
  });
});

describe("héros", () => {
  it("chaque héros du contenu a son accent dans le thème (jamais la palette de repli)", () => {
    for (const heroId of Object.keys(content.heroes)) {
      expect(isHeroColorKey(heroId)).toBe(true);
      expect(heroPalette(heroId)).not.toBe(neutralHeroPalette);
    }
  });

  it("un identifiant inconnu du thème reçoit la palette de repli, sans erreur", () => {
    expect(heroPalette("inconnu")).toBe(neutralHeroPalette);
    expect(heroPalette("toString")).toBe(neutralHeroPalette);
    expect(heroPalette(Object.keys(heroColor)[0])).not.toBe(neutralHeroPalette);
  });
});

describe("configuration de l'application", () => {
  it("les fonds du démarrage et de l'icône adaptative sont le fond du thème ; thème unique", () => {
    const expo = appConfig.expo;
    expect(expo.userInterfaceStyle).toBe("dark");
    expect(expo.android.adaptiveIcon.backgroundColor.toLowerCase()).toBe(color.ink900.toLowerCase());
    const splash = expo.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === "expo-splash-screen");
    expect(Array.isArray(splash)).toBe(true);
    const splashOptions = (splash as [string, { backgroundColor?: string }])[1];
    expect(splashOptions.backgroundColor?.toLowerCase()).toBe(color.ink900.toLowerCase());
  });

  it("identité du projet inchangée (slug, paquet Android, propriétaire, projet EAS : NE PAS MODIFIER)", () => {
    const expo = appConfig.expo;
    expect(expo.slug).toBe("l-me-des-dragons");
    expect(expo.android.package).toBe("com.blschmitt.lmedesdragons");
    expect(expo.owner).toBe("molomo");
    expect(expo.extra.eas.projectId).toBe("07999a9f-63f5-4a44-8e26-8d83ff6f0542");
  });
});

describe("tailles", () => {
  it("cibles tactiles d'au moins 48 dp", () => {
    for (const key of ["touch", "button", "buttonLarge", "iconButton", "heroRow", "listRow", "tabBar"] as const) {
      expect(size[key]).toBeGreaterThanOrEqual(48);
    }
  });
});
