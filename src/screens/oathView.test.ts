// Écran du serment : logique pure, sur le contenu réel.
import { content } from "../data";
import { newGame, oathSteps, swearOath, unlockedAbilities } from "../game/engine";
import type { GameState } from "../game/engine";
import { OATH_SCENES, chapterAfter, isAssistedPress, oathView } from "./oathView";

const NBSP = "\u00A0";
const STEPS = oathSteps(content);
const IDS = content.arcs[0].missionIds;
const [VENT, AUTEL, FOUDRE] = STEPS.map(({ oath }) => oath);

/** Partie où tous les chapitres jusqu'à celui de ce serment sont réussis, avec ces réponses (id -> réponse). */
function reached(oathId: string, sworn: Record<string, string> = {}): GameState {
  const last = STEPS.find(({ oath }) => oath.id === oathId)!.mission.id;
  const game = newGame(content);
  return {
    ...game,
    heroes: { ...game.heroes, pierre: { ...game.heroes.pierre, level: 8 } },
    stats: Object.fromEntries(IDS.slice(0, IDS.indexOf(last) + 1).map((id) => [id, { successes: 1, failures: 0, declines: 0 }])),
    flags: { ...game.flags, ...Object.fromEntries(Object.entries(sworn).map(([id, option]) => [`serment_${id}`, option])) },
  };
}
const view = (state: GameState, oathId: string) => oathView(content, state, oathId)!;
const effectOf = (state: GameState, oathId: string, optionId: string) => view(state, oathId).options.find(({ id }) => id === optionId)!.effect;

describe("oathView", () => {
  it("rien ne se lit en avance : serment inconnu, ou chapitre pas encore réussi", () => {
    expect(oathView(content, newGame(content), VENT.id)).toBeNull();
    expect(oathView(content, reached(VENT.id), AUTEL.id)).toBeNull();
    expect(oathView(content, reached(VENT.id), "inconnu")).toBeNull();
  });

  it("il attend : tout le récit, les trois réponses, aucune de choisie", () => {
    const waiting = view(reached(VENT.id), VENT.id);
    expect(waiting).toMatchObject({ heroId: "pierre", heroName: "Pierre", title: VENT.title, chosen: null });
    expect(waiting.paragraphs.join("\n\n")).toBe(VENT.text);
    expect(waiting.options.map(({ id, label, voice }) => [id, label, voice])).toEqual(VENT.options.map((o) => [o.id, o.label, o.description]));
  });

  it("le décor est celui du chapitre, sauf pour les scènes de nuit et d'orage", () => {
    const scenes = STEPS.map(({ oath }) => view(reached(oath.id), oath.id).scene);
    expect(scenes).toEqual(["ville", STEPS[1].mission.scene, "temple_tempete"]);
    const ids = STEPS.map(({ oath }) => oath.id);
    for (const id of Object.keys(OATH_SCENES)) expect(ids).toContain(id);
  });

  it("une réponse fermée ne dit rien de ses effets", () => {
    for (const { oath } of STEPS) {
      for (const option of view(reached(oath.id), oath.id).options) {
        expect(option.spoken).toBe(`${option.label}. ${option.voice}`);
        expect(option.spoken).not.toContain(option.effect.title);
      }
    }
  });

  it("ce qui est annoncé est exactement ce que le moteur donnera", () => {
    for (const { oath } of STEPS) {
      const before = reached(oath.id);
      for (const { id, effect, spokenEffect } of view(before, oath.id).options) {
        const result = swearOath(content, before, oath.id, id, 0);
        if (!result.ok) throw new Error(result.error);
        for (const { stat, amount } of [...effect.gains, ...effect.losses]) {
          expect(result.statsAfter[stat] - result.statsBefore[stat]).toBe(amount);
        }
        expect(effect.gains.every(({ amount }) => amount > 0)).toBe(true);
        expect(effect.losses.every(({ amount }) => amount < 0)).toBe(true);
        expect(effect.items.map((item) => item.id)).toEqual(result.itemsGained);
        const has = unlockedAbilities(content, result.state, "pierre");
        effect.abilitiesGained.forEach((ability) => expect(has).toContain(ability.id));
        effect.abilitiesLost.forEach((ability) => expect(has).not.toContain(ability.id));
        // Gagnée ou laissée, une capacité dit ce qu'elle fait, et son nom est lu.
        for (const { name, description, effect: does } of [...effect.abilitiesGained, ...effect.abilitiesLost]) {
          expect(description).not.toBe("");
          expect(does).toMatch(/^\+\d+ de puissance/);
          expect(spokenEffect).toContain(name);
        }
        expect(spokenEffect).toContain(`${effect.title}, rang${NBSP}1 sur 3.`);
      }
    }
  });

  it("premier serment : la voie choisie l'emporte, l'apparence change", () => {
    const effect = effectOf(reached(VENT.id), VENT.id, "vent");
    expect(effect).toMatchObject({ pathId: "tempete", stat: "magie", rank: 1, ranks: 3, stays: null, titleLost: null, skinBefore: "base", skinAfter: "tempete" });
    expect(effect.becomes).toEqual({ title: effect.title, stat: "magie" });
  });

  it("une voie qui domine encore garde son titre ; une voie qui cède laisse le sien", () => {
    const builder = effectOf(reached(FOUDRE.id, { pierre_vent: "corde", pierre_autel: "seuil" }), FOUDRE.id, "appeler");
    expect(builder).toMatchObject({ pathId: "tempete", stays: "le Bâtisseur", titleLost: null, skinBefore: "batisseur", skinAfter: "batisseur" });
    expect(builder.becomes).toEqual({ title: "Le Bâtisseur", stat: "meneur" });

    const turned = effectOf(reached(AUTEL.id, { pierre_vent: "vent" }), AUTEL.id, "muraille");
    expect(turned).toMatchObject({ stays: null, titleLost: "l'Enfant de l'orage", skinBefore: "tempete", skinAfter: "marteau" });
  });

  it("prononcé : il se relit, avec la réponse et sa suite, et sans rien à choisir", () => {
    for (const { oath } of STEPS) {
      for (const option of oath.options) {
        const again = view(reached(oath.id, { [oath.id]: option.id }), oath.id);
        expect(again.options).toEqual([]);
        expect(again.paragraphs.join("\n\n")).toBe(oath.text);
        expect(again.chosen).toMatchObject({ label: option.label, voice: option.description });
        expect(again.chosen!.paragraphs.join("\n\n")).toBe(option.resultText);
      }
    }
  });
});

describe("chapterAfter", () => {
  it("le premier chapitre prêt à partir ; rien tant que la suite est fermée", () => {
    expect(chapterAfter(content, reached(FOUDRE.id), FOUDRE.id)).toBeNull();
    const sworn = reached(FOUDRE.id, { pierre_vent: "vent", pierre_autel: "muraille", pierre_foudre: "tenir" });
    const next = IDS[IDS.length - 1];
    expect(chapterAfter(content, sworn, FOUDRE.id)).toEqual({ missionId: next, number: IDS.length, name: content.missions[next].name });
    expect(chapterAfter(content, sworn, "inconnu")).toBeNull();
  });
});

describe("isAssistedPress", () => {
  it("un appui sans doigt posé vient du clavier ou d'un lecteur d'écran ; celui qui suit un doigt, non", () => {
    expect(isAssistedPress(false, null, 1000)).toBe(true);
    expect(isAssistedPress(true, null, 1000)).toBe(false);
    expect(isAssistedPress(false, 990, 1000)).toBe(false);
    expect(isAssistedPress(false, 1000, 1401)).toBe(true);
  });
});
