import { boltPath, noise, rainStreaks, segmentBetween, sparks } from "./fxMath";

describe("noise", () => {
  it("déterministe, dans [0, 1[", () => {
    for (let k = 0; k < 200; k += 1) {
      const value = noise(k, 3);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(noise(k, 3)).toBe(value);
    }
  });
});

describe("segmentBetween", () => {
  it("une barre verticale pivotée de `angle` autour de son centre relie bien les deux points", () => {
    const cases = [
      [{ x: 0, y: 0 }, { x: 0, y: 100 }],
      [{ x: 50, y: 10 }, { x: 120, y: 90 }],
      [{ x: 300, y: -20 }, { x: -10, y: 640 }],
      [{ x: 10, y: 10 }, { x: 200, y: 10 }],
    ] as const;
    for (const [from, to] of cases) {
      const segment = segmentBetween(from, to);
      // Extrémité basse de la barre avant rotation : (0, +length/2) ; après rotation horaire de `angle`.
      const half = segment.length / 2;
      const endX = segment.cx - Math.sin(segment.angle) * half;
      const endY = segment.cy + Math.cos(segment.angle) * half;
      expect(endX).toBeCloseTo(to.x, 6);
      expect(endY).toBeCloseTo(to.y, 6);
      expect(segment.cx * 2 - endX).toBeCloseTo(from.x, 6);
      expect(segment.cy * 2 - endY).toBeCloseTo(from.y, 6);
    }
  });
});

describe("boltPath", () => {
  it.each([
    [360, 760],
    [412, 915],
    [1280, 720],
  ])("traverse un écran de %i × %i de haut en bas, sans en sortir sur les côtés", (width, height) => {
    const path = boltPath(width, height, 9);
    expect(path).toHaveLength(10);
    expect(path[0].y).toBeLessThanOrEqual(0);
    expect(path[path.length - 1].y).toBeGreaterThanOrEqual(height);
    for (let k = 1; k < path.length; k += 1) {
      expect(path[k].y).toBeGreaterThan(path[k - 1].y);
    }
    for (const point of path) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(width);
    }
    // Un vrai zigzag : la direction horizontale change plusieurs fois.
    let turns = 0;
    for (let k = 2; k < path.length; k += 1) {
      const before = path[k - 1].x - path[k - 2].x;
      const after = path[k].x - path[k - 1].x;
      if (before * after < 0) turns += 1;
    }
    expect(turns).toBeGreaterThanOrEqual(4);
    expect(boltPath(width, height, 9)).toEqual(path);
  });
});

describe("rainStreaks", () => {
  it("le bon nombre de traits, tous dans la nappe, répartis sur toute sa surface", () => {
    const width = 700;
    const height = 1600;
    const streaks = rainStreaks(width, height, 60, 1);
    expect(streaks).toHaveLength(60);
    for (const streak of streaks) {
      expect(streak.x).toBeGreaterThanOrEqual(0);
      expect(streak.x).toBeLessThanOrEqual(width);
      expect(streak.y).toBeGreaterThanOrEqual(0);
      expect(streak.y).toBeLessThanOrEqual(height);
      expect(streak.opacity).toBeGreaterThan(0.4);
      expect(streak.opacity).toBeLessThanOrEqual(1);
    }
    // Chaque quart de la nappe reçoit des traits.
    for (const [x0, y0] of [[0, 0], [width / 2, 0], [0, height / 2], [width / 2, height / 2]]) {
      const inside = streaks.filter((s) => s.x >= x0 && s.x < x0 + width / 2 && s.y >= y0 && s.y < y0 + height / 2);
      expect(inside.length).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("étincelles d'un coffre", () => {
  it("restent dans l'éclat, montent plus qu'elles ne descendent, et sont toujours les mêmes", () => {
    const list = sparks(26);
    expect(list).toHaveLength(26);
    expect(sparks(26)).toEqual(list);
    for (const spark of list) {
      expect(Math.hypot(spark.x, spark.y)).toBeLessThanOrEqual(1);
      expect(spark.size).toBeGreaterThanOrEqual(4);
    }
    expect(Math.min(...list.map((s) => s.y))).toBeLessThan(-0.5);
    expect(Math.max(...list.map((s) => s.y))).toBeLessThanOrEqual(0.45);
    expect(sparks(0)).toEqual([]);
  });
});
