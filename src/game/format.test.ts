import {
  CHANCE_BAND_LABELS,
  chanceBand,
  chancePercent,
  formatChance,
  formatCountdown,
  formatDuration,
  formatRemaining,
  heroNameInSentence,
  splitParagraphs,
  spokenDuration,
} from "./format";

const NBSP = "\u00A0";
/** Écrit les attentes avec des espaces ordinaires : ils valent tous une espace insécable. */
const nb = (text: string) => text.replace(/ /g, NBSP);

describe("formatDuration", () => {
  it.each([
    [30, "30 s"],
    [1, "1 s"],
    [59, "59 s"],
    [60, "1 min"],
    [90, "1 min 30 s"],
    [120, "2 min"],
    [3599, "59 min 59 s"],
    [3600, "1 h"],
    [7200, "2 h"],
    [3900, "1 h 05 min"],
    [5400, "1 h 30 min"],
  ])("%d s -> « %s »", (sec, expected) => {
    expect(formatDuration(sec)).toBe(nb(expected));
  });

  it("au-delà d'une heure, les secondes sont arrondies à la minute", () => {
    expect(formatDuration(3629)).toBe(nb("1 h"));
    expect(formatDuration(3630)).toBe(nb("1 h 01 min"));
    expect(formatDuration(7199)).toBe(nb("2 h"));
  });

  it("n'est jamais négatif ni illisible", () => {
    expect(formatDuration(0)).toBe(nb("0 s"));
    expect(formatDuration(-5)).toBe(nb("0 s"));
    expect(formatDuration(NaN)).toBe(nb("0 s"));
    expect(formatDuration(29.6)).toBe(nb("30 s"));
  });

  it("n'utilise que des espaces insécables", () => {
    expect(formatDuration(3900)).not.toContain(" ");
    expect(formatDuration(90)).not.toContain(" ");
  });
});

describe("formatCountdown", () => {
  it.each([
    [24_000, "0:24"],
    [65_000, "1:05"],
    [30_000, "0:30"],
    [3_599_000, "59:59"],
    [3_600_000, "1:00:00"],
    [3_661_000, "1:01:01"],
    [7_200_000, "2:00:00"],
  ])("%d ms -> %s", (ms, expected) => {
    expect(formatCountdown(ms)).toBe(expected);
  });

  it("arrondit à la seconde supérieure : « 0:00 » n'apparaît que quand c'est vraiment fini", () => {
    expect(formatCountdown(1)).toBe("0:01");
    expect(formatCountdown(999)).toBe("0:01");
    expect(formatCountdown(1000)).toBe("0:01");
    expect(formatCountdown(1001)).toBe("0:02");
    expect(formatCountdown(59_001)).toBe("1:00");
    expect(formatCountdown(3_599_001)).toBe("1:00:00");
  });

  it("n'est jamais négatif", () => {
    expect(formatCountdown(0)).toBe("0:00");
    expect(formatCountdown(-10_000)).toBe("0:00");
    expect(formatCountdown(NaN)).toBe("0:00");
  });

  it("formatRemaining = décompte entre deux heures murales", () => {
    expect(formatRemaining(61_000, 0)).toBe("1:01");
    expect(formatRemaining(0, 10_000)).toBe("0:00");
  });
});

describe("spokenDuration", () => {
  it.each([
    [1, "1 seconde"],
    [24, "24 secondes"],
    [60, "1 minute"],
    [65, "1 minute 5 secondes"],
    [120, "2 minutes"],
    [3600, "1 heure"],
    [7260, "2 heures 1 minute"],
  ])("%d s -> « %s »", (sec, expected) => {
    // espace insécable entre le nombre et son unité, espace ordinaire entre les groupes
    expect(spokenDuration(sec).replace(/\u00A0/g, " ")).toBe(expected);
  });
});

describe("chance", () => {
  it("formatChance : pourcentage entier et espace insécable avant le signe", () => {
    expect(formatChance(0.8333)).toBe("83\u00A0%");
    expect(formatChance(15 / 18)).toBe("83\u00A0%");
    expect(formatChance(0.05)).toBe("5\u00A0%");
    expect(formatChance(0.95)).toBe("95\u00A0%");
    expect(formatChance(1)).toBe("100\u00A0%");
    expect(formatChance(0)).toBe("0\u00A0%");
  });

  it("reste dans 0–100 même avec une valeur absurde", () => {
    expect(chancePercent(-1)).toBe(0);
    expect(chancePercent(7)).toBe(100);
    expect(chancePercent(NaN)).toBe(0);
  });

  it("chanceBand : favorable ≥ 70 %, incertain 45–69 %, périlleux < 45 %", () => {
    expect(chanceBand(0.95)).toBe("favorable");
    expect(chanceBand(0.7)).toBe("favorable");
    expect(chanceBand(0.69)).toBe("incertain");
    expect(chanceBand(0.45)).toBe("incertain");
    expect(chanceBand(0.44)).toBe("perilleux");
    expect(chanceBand(0.05)).toBe("perilleux");
  });

  it("la bande suit toujours le pourcentage AFFICHÉ (jamais « 70 % » en incertain)", () => {
    for (let i = 0; i <= 1000; i++) {
      const p = i / 1000;
      const shown = chancePercent(p);
      const expected = shown >= 70 ? "favorable" : shown >= 45 ? "incertain" : "perilleux";
      expect(chanceBand(p)).toBe(expected);
    }
    expect(formatChance(0.696)).toBe("70\u00A0%");
    expect(chanceBand(0.696)).toBe("favorable");
  });

  it("chaque bande a un libellé", () => {
    expect(CHANCE_BAND_LABELS).toEqual({ favorable: "Favorable", incertain: "Incertain", perilleux: "Périlleux" });
  });
});

describe("textes", () => {
  it("heroNameInSentence : l'article d'un nom perd sa majuscule en milieu de phrase", () => {
    expect(heroNameInSentence("La Chamane")).toBe("la Chamane");
    expect(heroNameInSentence("Le Prince")).toBe("le Prince");
    expect(heroNameInSentence("Pierre")).toBe("Pierre");
    expect(heroNameInSentence("Laurent")).toBe("Laurent");
    expect(heroNameInSentence("Les Trois")).toBe("les Trois");
    expect(heroNameInSentence("L'Inconnue")).toBe("l'Inconnue");
    expect(heroNameInSentence("")).toBe("");
  });

  it("splitParagraphs : paragraphes séparés par une ligne vide", () => {
    expect(splitParagraphs("Un.\n\nDeux.\n \nTrois.")).toEqual(["Un.", "Deux.", "Trois."]);
    expect(splitParagraphs("Une ligne\nsur deux lignes.")).toEqual(["Une ligne\nsur deux lignes."]);
    expect(splitParagraphs("  \n\n ")).toEqual([]);
  });
});
