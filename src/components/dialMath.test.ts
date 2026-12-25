import { ARC_GAP, arcPieces, dialArcs, turnDegrees } from "./dialMath";

describe("dialArcs — les arcs du cadran", () => {
  it("70 % et 30 % : la principale est centrée en haut, la seconde en bas", () => {
    const [main, second] = dialArcs([0.7, 0.3]);
    expect(main.mid).toBeCloseTo(0);
    expect(second.mid).toBeCloseTo(180);
    expect(main.sweep).toBeCloseTo(0.7 * 360 - ARC_GAP);
    expect(second.sweep).toBeCloseTo(0.3 * 360 - ARC_GAP);
    // un jour entre les deux, de chaque côté
    expect(second.from - (main.from + main.sweep)).toBeCloseTo(ARC_GAP);
    expect(main.from + 360 - (second.from + second.sweep)).toBeCloseTo(ARC_GAP);
  });

  it("une seule caractéristique : l'anneau entier, sans jour", () => {
    expect(dialArcs([1])).toEqual([{ from: -180, sweep: 360, mid: 0 }]);
  });

  it("trois parts égales : réparties tout autour, la première en haut", () => {
    expect(dialArcs([1, 1, 1]).map((arc) => Math.round(arc.mid))).toEqual([0, 120, 240]);
  });

  it("rien à montrer, ou des parts illisibles : aucun arc, jamais d'exception", () => {
    expect(dialArcs([])).toEqual([]);
    expect(dialArcs([0, Number.NaN]).every((arc) => arc.sweep === 0)).toBe(true);
    const [only] = dialArcs([1, -3]);
    expect(only.sweep).toBe(360);
  });
});

describe("arcPieces — un arc se dessine par demi-tours", () => {
  it("un morceau jusqu'à 180° ; deux au-delà, sans jour entre eux ni débord au bout", () => {
    expect(arcPieces({ from: 10, sweep: 90 })).toEqual([{ from: 10, sweep: 90 }]);
    for (const sweep of [181, 240, 252, 344]) {
      const [first, second, ...rest] = arcPieces({ from: -120, sweep });
      expect(rest).toEqual([]);
      expect(first).toEqual({ from: -120, sweep: 180 });
      expect(second.sweep).toBeLessThanOrEqual(180);
      expect(second.from).toBeLessThan(first.from + first.sweep); // ils se chevauchent
      expect(second.from + second.sweep).toBeCloseTo(-120 + sweep); // et l'arc finit où il doit
    }
    expect(arcPieces({ from: 0, sweep: 0 })).toEqual([]);
  });
});

test("le cadran fait un demi-tour quand la principale change, un tour entier sinon", () => {
  expect(turnDegrees("force", "agilite")).toBe(180);
  expect(turnDegrees("force", "force")).toBe(360);
  expect(turnDegrees(undefined, "force")).toBe(180);
});
