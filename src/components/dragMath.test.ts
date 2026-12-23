import { DRAG_SLOP, hitZone, judgeGesture, rectCenter, rectContains } from "./dragMath";
import type { ZoneRect } from "./dragMath";

describe("judgeGesture", () => {
  it("attend sous le seuil, quel que soit l'axe", () => {
    expect(judgeGesture(0, 0, "vertical")).toBe("wait");
    expect(judgeGesture(2, -2, "none")).toBe("wait");
    expect(judgeGesture(0, DRAG_SLOP - 0.5, "horizontal")).toBe("wait");
    expect(judgeGesture(Number.NaN, 40, "none")).toBe("wait");
  });

  it("sans défilement à respecter, tout geste au-delà du seuil est un glissement", () => {
    expect(judgeGesture(0, -40, "none")).toBe("drag");
    expect(judgeGesture(40, 0, "none")).toBe("drag");
  });

  it("contenu vertical : le geste franchement vertical défile, les autres glissent", () => {
    expect(judgeGesture(0, -40, "vertical")).toBe("scroll");
    expect(judgeGesture(10, 40, "vertical")).toBe("scroll");
    expect(judgeGesture(30, -30, "vertical")).toBe("drag"); // diagonale
    expect(judgeGesture(-40, 5, "vertical")).toBe("drag");
  });

  it("réserve horizontale : le geste franchement horizontal défile, tirer vers le haut glisse", () => {
    expect(judgeGesture(40, 0, "horizontal")).toBe("scroll");
    expect(judgeGesture(-40, 10, "horizontal")).toBe("scroll");
    expect(judgeGesture(0, -40, "horizontal")).toBe("drag");
    expect(judgeGesture(30, -30, "horizontal")).toBe("drag");
  });

  it("le seuil est réglable (navigateur : premier touchmove déjà loin de l'appui)", () => {
    expect(judgeGesture(3.5, 0, "none", 3)).toBe("drag");
    expect(judgeGesture(3.5, 0, "none")).toBe("wait");
  });
});

describe("hitZone", () => {
  const zones: ZoneRect[] = [
    { id: "a", rect: { x: 0, y: 0, width: 60, height: 60 } },
    { id: "b", rect: { x: 70, y: 0, width: 60, height: 60 } },
    { id: "vide", rect: { x: 300, y: 300, width: 0, height: 0 } },
  ];

  it("rend la zone qui contient le point, null ailleurs", () => {
    expect(hitZone({ x: 30, y: 30 }, zones)).toBe("a");
    expect(hitZone({ x: 100, y: 10 }, zones)).toBe("b");
    expect(hitZone({ x: 200, y: 200 }, zones)).toBeNull();
    expect(hitZone({ x: 30, y: 30 }, [])).toBeNull();
  });

  it("la marge élargit les zones ; entre deux zones, la plus proche l'emporte", () => {
    expect(hitZone({ x: 64, y: 30 }, zones)).toBeNull();
    expect(hitZone({ x: 64, y: 30 }, zones, 12)).toBe("a"); // centre de a à 34, centre de b à 36
    expect(hitZone({ x: 66, y: 30 }, zones, 12)).toBe("b");
    expect(hitZone({ x: 30, y: 70 }, zones, 12)).toBe("a");
    expect(hitZone({ x: 30, y: 73 }, zones, 12)).toBeNull();
  });

  it("ignore une zone sans surface (pas encore mise en page)", () => {
    expect(hitZone({ x: 300, y: 300 }, zones, 12)).toBeNull();
  });
});

describe("rectangles", () => {
  it("centre et appartenance", () => {
    const rect = { x: 10, y: 20, width: 40, height: 60 };
    expect(rectCenter(rect)).toEqual({ x: 30, y: 50 });
    expect(rectContains(rect, { x: 10, y: 20 })).toBe(true);
    expect(rectContains(rect, { x: 51, y: 20 })).toBe(false);
    expect(rectContains(rect, { x: 51, y: 20 }, 2)).toBe(true);
  });
});
