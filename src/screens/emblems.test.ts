import { heroColor } from "../theme";
import { EMBLEMS, emblemForId } from "./emblems";

describe("emblèmes", () => {
  it("chaque héros du thème a son propre emblème", () => {
    const heroIds = Object.keys(heroColor);
    expect(heroIds.map((id) => EMBLEMS[id])).toEqual(heroIds);
  });

  it("un identifiant inconnu reçoit le repli, même s'il porte le nom d'une propriété d'objet", () => {
    expect(emblemForId("inconnu", "fantassins")).toBe("fantassins");
    expect(emblemForId("toString", "parchemin")).toBe("parchemin");
    expect(emblemForId("gnoll", "prince")).toBe("gnoll");
  });
});
