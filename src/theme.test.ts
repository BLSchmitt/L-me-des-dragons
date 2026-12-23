// Cohérence entre le thème (jetons visuels, sans import) et le reste du jeu : ce que le thème
// duplique par nécessité (bandes de chance, héros) doit rester aligné sur le moteur et le contenu.
import appConfig from "../app.json";
import { content } from "./data";
import { CHANCE_BAND_LABELS } from "./game/engine";
import type { ChanceBand as EngineChanceBand } from "./game/engine";
import { chanceBand, color, heroColor, heroPalette, isHeroColorKey, neutralHeroPalette, size } from "./theme";
import type { ChanceBand as ThemeChanceBand } from "./theme";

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
  it("les fonds du démarrage et de l'icône adaptative sont l'encre du thème ; thème sombre unique", () => {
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
