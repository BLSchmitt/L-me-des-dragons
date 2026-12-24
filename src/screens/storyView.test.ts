// Onglet Histoire, segment « Récit », et relecture d'un chapitre : logique pure, sur le contenu réel.
import { content } from "../data";
import { collectMission, newGame, startMission, tickMissions } from "../game/engine";
import type { GameState } from "../game/engine";
import { chronicleList } from "./shared";
import { altarsLine, altarsRaised, arcViews, chapterReading, comingHeroes, runningLabel, shownRows, storySegments } from "./storyView";

const NBSP = "\u00A0";
const T0 = 1_800_000_000_000;
const IDS = content.arcs[0].missionIds;

function after(successes: Record<string, number>): GameState {
  const stats = Object.fromEntries(Object.entries(successes).map(([id, n]) => [id, { successes: n, failures: 0, declines: 0 }]));
  return { ...newGame(content), stats };
}
const pierre = (state: GameState) => arcViews(content, state)[0];

describe("storySegments", () => {
  it("« Récit » d'abord ; le point « du nouveau » n'est que sur « Chroniques », et se dit", () => {
    expect(storySegments("recit", true)).toEqual([
      { id: "recit", label: "Récit", selected: true, dot: false, spoken: "Récit" },
      { id: "chroniques", label: "Chroniques", selected: false, dot: true, spoken: "Chroniques, du nouveau à lire" },
    ]);
    expect(storySegments("chroniques", false).map((s) => [s.selected, s.dot, s.spoken])).toEqual([
      [false, false, "Récit"],
      [true, false, "Chroniques"],
    ]);
  });
});

describe("arcViews", () => {
  it("partie neuve : le premier à lancer, le deuxième annoncé avec son verrou, les autres « ??? »", () => {
    const arc = pierre(newGame(content));
    expect(arc).toMatchObject({ title: "Le marteau et la pierre", heroId: "pierre", heroName: "Pierre", counter: `0${NBSP}/${NBSP}7`, done: 0, total: 7 });
    expect(arc.rows.map((row) => [row.number, row.state, row.opens])).toEqual([
      [1, "open", "missionDetail"],
      [2, "next", null],
      ...[3, 4, 5, 6, 7].map((n) => [n, "hidden", null]),
    ]);
    expect(arc.rows[0]).toMatchObject({ detail: "À lancer", spoken: `Chapitre${NBSP}1, ${content.missions[IDS[0]].name}, à lancer.` });
    expect(arc.rows[1].title).toBe(content.missions[IDS[1]].name);
    expect(arc.rows[1].detail).toBe(`Pour continuer${NBSP}: réussir «${NBSP}${content.missions[IDS[0]].name}${NBSP}».`);
    expect(arc.rows[1].spoken).toContain(arc.rows[1].detail!);
  });

  it("un chapitre lointain ne laisse rien filtrer : ni titre, ni condition, ni texte", () => {
    const arc = pierre(newGame(content));
    const { rows } = arc;
    for (const row of rows.slice(2)) {
      expect(row.title).toBe("???");
      expect(row.detail).toBeUndefined();
      expect(JSON.stringify({ ...row, missionId: "" })).not.toContain(content.missions[row.missionId].name);
      expect(row.spoken).toBe(`Chapitre${NBSP}${row.number}, verrouillé.`);
    }
  });

  it("le verrou nomme ce qui manque VRAIMENT : ici le contrat, plus le chapitre", () => {
    const row = pierre(after({ [IDS[0]]: 1, [IDS[1]]: 1 })).rows[2];
    expect(row.state).toBe("next");
    expect(row.detail).toBe(`Pour continuer${NBSP}: réussir «${NBSP}${content.missions.bandits_ravin.name}${NBSP}».`);
  });

  it("en cours, puis résultat à récupérer, puis terminé et relisible", () => {
    const started = startMission(content, newGame(content), IDS[0], "pierre", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(pierre(started.state).rows[0]).toMatchObject({ state: "running", detail: "En cours", opens: "missionDetail" });
    expect(runningLabel(started.state, IDS[0], T0 + 5_000)).toBe("En cours · 0:15");

    const ready = tickMissions(started.state, T0 + 20_000);
    expect(pierre(ready).rows[0]).toMatchObject({ state: "ready", detail: "Coffre à ouvrir", opens: "missionDetail" });
    expect(runningLabel(ready, IDS[0], T0 + 20_000)).toBeNull();

    const done = collectMission(content, ready, started.instance.id, T0 + 20_000).state;
    const arc = pierre(done);
    expect(arc.rows[0]).toMatchObject({ state: "done", opens: "reader", title: content.missions[IDS[0]].name });
    expect(arc.rows[0].detail).toBeUndefined();
    expect(arc.rows[1].state).toBe("open");
    expect(arc.counter).toBe(`1${NBSP}/${NBSP}7`);
    expect(arc.spoken).toBe(`Le marteau et la pierre, Pierre, 1${NBSP}chapitre terminé sur 7`);
  });

  it("arc terminé : sept chapitres relisibles ; contenu sans arc : rien", () => {
    const arc = pierre(after(Object.fromEntries(IDS.map((id) => [id, 1]))));
    expect(arc.rows.every((row) => row.opens === "reader")).toBe(true);
    expect(arc.counter).toBe(`7${NBSP}/${NBSP}7`);
    expect(arcViews({ ...content, arcs: [] }, newGame(content))).toEqual([]);
  });
});

describe("autels relevés", () => {
  it("rien avant le serment ; puis la somme des réussites, sur mille", () => {
    expect(altarsLine(newGame(content))).toBeNull();
    expect(altarsLine(after({ pierre_01_serment: 1 }))).toBe(`Autels relevés${NBSP}: 0${NBSP}/${NBSP}1${NBSP}000`);
    const state = after({ pierre_01_serment: 1, pierre_04_rustakuchek: 1, mille_autels: 4 });
    expect(altarsRaised(state)).toBe(5);
    expect(altarsLine(state)).toBe(`Autels relevés${NBSP}: 5${NBSP}/${NBSP}1${NBSP}000`);
    expect(altarsLine(after({ pierre_01_serment: 1, mille_autels: 1234 }))).toBe(`Autels relevés${NBSP}: 1${NBSP}234${NBSP}/${NBSP}1${NBSP}000`);
  });
});

describe("comingHeroes", () => {
  it("les héros sans récit, en une ligne ; null quand tous en ont un", () => {
    expect(comingHeroes(content)).toEqual({
      heroes: [
        { id: "chamane", name: "La Chamane" },
        { id: "prince", name: "Le Prince" },
      ],
      names: "La Chamane et le Prince",
    });
    const arcs = Object.keys(content.heroes).map((heroId) => ({ ...content.arcs[0], id: heroId, heroId }));
    expect(comingHeroes({ ...content, arcs })).toBeNull();
  });
});

describe("chapterReading", () => {
  it("rien ne se lit en avance : chapitre pas réussi, contrat, identifiant inconnu ou absent", () => {
    const fresh = newGame(content);
    expect(chapterReading(content, fresh, IDS[0])).toBeNull();
    expect(chapterReading(content, after({ bandits_ravin: 1 }), "bandits_ravin")).toBeNull();
    expect(chapterReading(content, fresh, "inconnu")).toBeNull();
    expect(chapterReading(content, fresh, undefined)).toBeNull();
  });

  it("introduction, puis texte de réussite, en paragraphes", () => {
    const reading = chapterReading(content, after({ [IDS[0]]: 1 }), IDS[0])!;
    const mission = content.missions[IDS[0]];
    expect(reading).toMatchObject({ overline: `Pierre · Chapitre${NBSP}1`, title: mission.name });
    expect(reading.intro.join("\n\n")).toBe(mission.intro);
    expect(reading.outcome.join("\n\n")).toBe(mission.successText);
    expect(reading.choice).toBeUndefined();
  });

  it.each(["dans_le_tas", "tireurs"])("chapitre à choix : l'option « %s » de la réussite est rappelée, avec son texte", (optionId) => {
    const id = IDS[6];
    const before = after(Object.fromEntries(IDS.slice(0, 6).map((step) => [step, 1])));
    const play = (state: GameState, option: string, roll: number, at: number): GameState => {
      const started = startMission(content, state, id, "pierre", option, at, () => roll);
      if (!started.ok) throw new Error(started.error);
      const end = started.instance.endTime;
      return collectMission(content, tickMissions(started.state, end), started.instance.id, end).state;
    };
    // Un échec avec l'AUTRE option d'abord : seul le choix de la réussite compte.
    const failed = play(before, optionId === "tireurs" ? "dans_le_tas" : "tireurs", 0.999, T0);
    const done = play(failed, optionId, 0, T0 + 3_600_000);
    const mission = content.missions[id];
    const option = mission.choice!.options.find((o) => o.id === optionId)!;
    const reading = chapterReading(content, done, id)!;
    expect(reading.choice).toBe(`Ton choix${NBSP}: ${option.label}`);
    expect(reading.outcome.join("\n\n")).toBe(option.resultText ?? mission.successText);
    // Journal tronqué : le chapitre se relit quand même, sans inventer de choix.
    const forgotten = chapterReading(content, { ...done, journal: [] }, id)!;
    expect(forgotten.choice).toBeUndefined();
    expect(forgotten.outcome.join("\n\n")).toBe(mission.successText);
  });
});

describe("shownRows", () => {
  it("toutes les fiches qu'on a, et une seule à découvrir par catégorie", () => {
    for (const group of chronicleList(content, newGame(content), []).groups) {
      const shown = shownRows(group.rows);
      expect(shown.filter((row) => row.revealed)).toHaveLength(group.revealedCount);
      expect(shown.filter((row) => !row.revealed)).toHaveLength(group.revealedCount < group.total ? 1 : 0);
    }
    expect(shownRows([])).toEqual([]);
  });
});
