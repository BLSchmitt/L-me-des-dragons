// Onglet Histoire, segment « Récit », et relecture d'un chapitre : logique pure, sur le contenu réel.
import { content } from "../data";
import { collectMission, formatCountdown, missionTexts, newGame, startMission, tickMissions } from "../game/engine";
import type { GameContent, GameState, MissionDef } from "../game/engine";
import { chronicleList } from "./shared";
import { altarsAfter, altarsLine, altarsRaised, arcViews, chapterReading, comingHeroes, runningLabel, shownRows, sideTales, storySegments } from "./storyView";

const NBSP = "\u00A0";
const T0 = 1_800_000_000_000;
const IDS = content.arcs[0].missionIds;
const TOTAL = IDS.length;
/** Durée du premier chapitre. */
const FIRST_MS = content.missions[IDS[0]].durationSec * 1000;

function after(successes: Record<string, number>): GameState {
  const stats = Object.fromEntries(Object.entries(successes).map(([id, n]) => [id, { successes: n, failures: 0, declines: 0 }]));
  return { ...newGame(content), stats };
}
const pierre = (state: GameState) => arcViews(content, state)[0];
/** Les serments prononcés, un par chapitre qui en ouvre un (id du serment -> id de la réponse). */
function swear(state: GameState, oaths: Record<string, string>): GameState {
  return { ...state, flags: { ...state.flags, ...Object.fromEntries(Object.entries(oaths).map(([id, option]) => [`serment_${id}`, option])) } };
}
const ALL_SWORN = { pierre_vent: "vent", pierre_autel: "muraille", pierre_foudre: "tenir" };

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
    expect(arc).toMatchObject({ title: "Le marteau et la pierre", heroId: "pierre", heroName: "Pierre", counter: `0${NBSP}/${NBSP}${TOTAL}`, done: 0, total: TOTAL });
    expect(arc.rows.map((row) => [row.number, row.state, row.opens])).toEqual([
      [1, "open", "missionDetail"],
      [2, "next", null],
      ...IDS.slice(2).map((_, index) => [index + 3, "hidden", null]),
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

  it("le verrou nomme ce qui manque VRAIMENT : ici la mission secondaire, plus le chapitre", () => {
    const gated: GameContent = {
      ...content,
      missions: { ...content.missions, [IDS[1]]: { ...content.missions[IDS[1]], requires: { type: "missionSucceeded", missionId: "bandits_ravin" } } },
    };
    const row = arcViews(gated, after({ [IDS[0]]: 1 }))[0].rows[1];
    expect(row.state).toBe("next");
    expect(row.detail).toBe(`Pour continuer${NBSP}: réussir «${NBSP}${content.missions.bandits_ravin.name}${NBSP}».`);
  });

  it("seulement les récits des héros de l'équipe", () => {
    const arcs = [...content.arcs, { ...content.arcs[0], id: "arc_chamane", heroId: "chamane" }];
    const state = newGame(content);
    expect(arcViews({ ...content, arcs }, state).map((arc) => arc.heroId)).toEqual(["pierre"]);
    const joined = { ...state, heroes: { ...state.heroes, chamane: state.heroes.pierre } };
    expect(arcViews({ ...content, arcs }, joined).map((arc) => arc.heroId)).toEqual(["pierre", "chamane"]);
  });

  it("en cours, puis résultat à récupérer, puis terminé et relisible", () => {
    const started = startMission(content, newGame(content), IDS[0], "pierre", null, T0, () => 0);
    if (!started.ok) throw new Error(started.error);
    expect(pierre(started.state).rows[0]).toMatchObject({ state: "running", detail: "En cours", opens: "missionDetail" });
    expect(runningLabel(started.state, IDS[0], T0 + 5_000)).toBe(`En cours · ${formatCountdown(FIRST_MS - 5_000)}`);

    const ready = tickMissions(started.state, T0 + FIRST_MS);
    expect(pierre(ready).rows[0]).toMatchObject({ state: "ready", detail: "Coffre à ouvrir", opens: "missionDetail" });
    expect(runningLabel(ready, IDS[0], T0 + FIRST_MS)).toBeNull();

    const done = collectMission(content, ready, started.instance.id, T0 + FIRST_MS).state;
    const arc = pierre(done);
    expect(arc.rows[0]).toMatchObject({ state: "done", opens: "reader", title: content.missions[IDS[0]].name });
    expect(arc.rows[0].detail).toBeUndefined();
    expect(arc.rows[1].state).toBe("open");
    expect(arc.counter).toBe(`1${NBSP}/${NBSP}${TOTAL}`);
    expect(arc.spoken).toBe(`Le marteau et la pierre, Pierre, 1${NBSP}chapitre terminé sur ${TOTAL}`);
  });

  it("arc terminé : tous les chapitres relisibles ; contenu sans arc : rien", () => {
    const arc = pierre(after(Object.fromEntries(IDS.map((id) => [id, 1]))));
    expect(arc.rows.every((row) => row.opens === "reader")).toBe(true);
    expect(arc.counter).toBe(`${TOTAL}${NBSP}/${NBSP}${TOTAL}`);
    expect(arcViews({ ...content, arcs: [] }, newGame(content))).toEqual([]);
  });
});

describe("les serments, entre deux chapitres", () => {
  const withOath = IDS.filter((id) => content.missions[id].oath !== undefined);
  const [first] = withOath;
  const { oath } = content.missions[first];
  const upTo = (id: string): GameState => after(Object.fromEntries(IDS.slice(0, IDS.indexOf(id) + 1).map((step) => [step, 1])));
  const oathOf = (state: GameState, id: string) => pierre(state).rows.find((row) => row.missionId === id)!.oath;

  it("rien avant la réussite du chapitre, et rien ne trahit ceux qui viennent", () => {
    expect(pierre(newGame(content)).rows.every((row) => row.oath === undefined)).toBe(true);
    const rows = JSON.stringify(pierre(upTo(first)).rows);
    withOath.slice(1).forEach((id) => expect(rows).not.toContain(content.missions[id].oath!.title));
  });

  it("il attend, puis porte la phrase choisie et la caractéristique de sa voie", () => {
    const waiting = upTo(first);
    expect(oathOf(waiting, first)).toMatchObject({ oathId: oath!.id, state: "pending", title: "Pierre doit choisir", stat: null, hint: "Ouvre le serment" });
    for (const option of oath!.options) {
      const sworn = oathOf(swear(waiting, { [oath!.id]: option.id }), first)!;
      expect(sworn).toMatchObject({ state: "sworn", title: option.label, stat: content.heroes.pierre.paths!.find(({ id }) => id === option.pathId)!.stat });
      expect(sworn.spoken).toContain(option.label);
    }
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

describe("au retour d'une mission", () => {
  it("le compte ne se rappelle que si un autel vient d'être relevé", () => {
    const state = after({ pierre_01_serment: 1, mille_autels: 2 });
    expect(altarsAfter(state, { missionId: "mille_autels", success: true })).toBe(altarsLine(state));
    expect(altarsAfter(state, { missionId: "mille_autels", success: false })).toBeNull();
    expect(altarsAfter(state, { missionId: "bandits_ravin", success: true })).toBeNull();
  });
});

describe("comingHeroes", () => {
  it("les protagonistes annoncés, en une ligne ; jamais un compagnon à rencontrer", () => {
    const secret = { ...content.heroes.pierre, id: "secret", name: "Le Secret", role: "compagnon" as const };
    expect(comingHeroes({ ...content, heroes: { ...content.heroes, secret } }, newGame(content))).toEqual({
      heroes: [
        { id: "chamane", name: "La Chamane" },
        { id: "prince", name: "Le Prince" },
      ],
      names: "La Chamane et le Prince",
    });
  });

  it("null quand ils sont tous dans l'équipe", () => {
    const state = newGame(content);
    const { pierre: hero } = state.heroes;
    expect(comingHeroes(content, { ...state, heroes: { pierre: hero, chamane: hero, prince: hero } })).toBeNull();
  });
});

describe("missions secondaires à relire", () => {
  const tale: MissionDef = {
    ...content.missions.bandits_ravin,
    id: "essai_unique",
    name: "Une seule fois",
    repeatable: false,
    choice: undefined,
    intro: undefined,
    successText: "C'est fait.",
  };
  const made: GameContent = {
    ...content,
    missions: {
      ...content.missions,
      essai_unique: tale,
      essai_muet: { ...tale, id: "essai_muet", successText: undefined },
      essai_repetable: { ...tale, id: "essai_repetable", repeatable: true },
    },
  };

  it("uniques, réussies et racontées : elles seules", () => {
    expect(sideTales(made, after({}))).toEqual([]);
    expect(sideTales(made, after({ essai_unique: 1, essai_muet: 1, essai_repetable: 3, [IDS[0]]: 1 }))).toEqual([
      { missionId: "essai_unique", title: "Une seule fois" },
    ]);
  });

  it("se relisent comme un chapitre, sans introduction si elles n'en ont pas", () => {
    const reading = chapterReading(made, after({ essai_unique: 1 }), "essai_unique")!;
    expect(reading).toMatchObject({ title: "Une seule fois", intro: [], outcome: ["C'est fait."] });
    expect(chapterReading(made, after({ essai_repetable: 1 }), "essai_repetable")).toBeNull();
  });
});

describe("chapterReading", () => {
  it("rien ne se lit en avance : chapitre pas réussi, mission répétable, identifiant inconnu ou absent", () => {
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

  // Le dernier chapitre a un choix.
  it.each(["dans_le_tas", "tireurs"])("chapitre à choix : l'option « %s » de la réussite est rappelée, avec son texte", (optionId) => {
    const id = "pierre_07_eleniusos";
    const before = swear(after(Object.fromEntries(IDS.slice(0, IDS.indexOf(id)).map((step) => [step, 1]))), ALL_SWORN);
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
    // Sans texte à elle, l'option garde celui du chapitre, tel que les serments l'ont écrit.
    const { successText } = missionTexts(content, done, mission);
    expect(reading.outcome.join("\n\n")).toBe(option.resultText ?? successText);
    // Journal tronqué : le chapitre se relit quand même, sans inventer de choix.
    const forgotten = chapterReading(content, { ...done, journal: [] }, id)!;
    expect(forgotten.choice).toBeUndefined();
    expect(forgotten.outcome.join("\n\n")).toBe(successText);
  });
});

describe("shownRows", () => {
  it("toutes les fiches qu'on a, et une seule à découvrir par catégorie", () => {
    for (const group of chronicleList(content, newGame(content), []).groups) {
      const shown = shownRows(content, group.rows);
      expect(shown.filter((row) => row.revealed)).toHaveLength(group.revealedCount);
      expect(shown.filter((row) => !row.revealed)).toHaveLength(group.revealedCount < group.total ? 1 : 0);
    }
    expect(shownRows(content, [])).toEqual([]);
  });

  it("une fiche de voie n'est jamais annoncée ; révélée, elle est là", () => {
    const paths = Object.values(content.chronicles).filter(({ revealedWhen }) => revealedWhen?.type === "heroPath");
    expect(paths.length).toBeGreaterThan(0);
    const ids = (state: GameState): string[] => chronicleList(content, state, []).groups.flatMap((group) => shownRows(content, group.rows).map(({ id }) => id));
    const everything = after(Object.fromEntries(Object.keys(content.missions).map((id) => [id, 1])));
    paths.forEach(({ id }) => expect(ids(everything)).not.toContain(id));
    // Trois serments pour le marteau : ses fiches, et pas celles des autres voies.
    const hammer = ids(swear(everything, { pierre_vent: "mains", pierre_autel: "muraille", pierre_foudre: "tenir" }));
    expect(hammer).toEqual(expect.arrayContaining(["chr_marteau_2", "chr_marteau_3"]));
    expect(hammer).not.toContain("chr_tempete_2");
  });
});
