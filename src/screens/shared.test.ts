// Aides pures des écrans : testées sur le contenu d'essai du moteur (verrous, arc, niveaux), sur le
// contenu d'essai des écrans (chroniques, lieux, objets, approches : ./__fixtures__/storyContent) et, pour
// ce qui doit tenir quel que soit le contenu, sur le contenu réel. Aucun import de React Native.
import appConfig from "../../app.json";
import { content as realContent } from "../data";
import { FIXTURE, newTeam } from "../game/__fixtures__/content";
import {
  CHEAT_FLAG,
  CHRONICLE_CATEGORIES,
  EQUIPMENT_SLOTS,
  collectMission,
  diffUnlocks,
  effectiveMission,
  equipItem,
  estimateChance,
  formatDuration,
  isCheating,
  isRepeatable,
  missionStatus,
  newGame,
  startMission,
  tickMissions,
  unlockSnapshot,
  validateContent,
  xpForLevel,
} from "../game/engine";
import { GameContent, GameState, MissionDef, MissionInstance, MissionResult, Stat } from "../game/types";
import { STORY_FIXTURE, storyStart, storySworn, storyTeam } from "./__fixtures__/storyContent";
import {
  CHRONICLE_CATEGORY_LABELS,
  GAME_TITLE,
  ITEM_ALREADY_OWNED_NOTE,
  ITEM_ONCE_NOTE,
  LOCKED_CHRONICLE_TITLE,
  NEW_BADGE_LABEL,
  SLOT_LABELS,
  START_ERROR_TEXT,
  STORY_EMPTY_TEXT,
  STORY_TAB_NEW_LABEL,
  allowedHeroes,
  bestTeam,
  chronicleExcerpt,
  chronicleHintLine,
  chronicleList,
  contractList,
  contractSpokenLabel,
  countLabel,
  demandText,
  describeLock,
  duplicateItemLine,
  endsMission,
  gainedItemView,
  hasItemReward,
  hasUnreadChronicle,
  heroLabel,
  heroReserve,
  instanceRemainingMs,
  lockOathId,
  lockReason,
  lockedContractSpokenLabel,
  mainHeroId,
  mainHeroLevel,
  missionBoard,
  missionLocationName,
  missionOffer,
  missionOverline,
  notificationStatusText,
  optionHint,
  permissionToast,
  piecesLabel,
  readerView,
  readyToast,
  repeatLabel,
  resultOffersRetry,
  resultsLabel,
  rewardAlreadyOwned,
  scaledDurationMs,
  soonestInstance,
  spokenGold,
  spokenLocation,
  spokenRewards,
  statsText,
  storySubtitle,
  tabBadges,
  unlockLines,
  woundedLine,
  xpRatio,
} from "./shared";
import { approachViews } from "./teamView";

const NBSP = "\u00A0";

function withSuccess(state: GameState, missionId: string, successes = 1): GameState {
  return { ...state, stats: { ...state.stats, [missionId]: { successes, failures: 0, declines: 0 } } };
}

describe("libellés", () => {
  it("le nom affiché est celui d'app.json", () => {
    expect(GAME_TITLE).toBe("L'Âme des Dragons");
    expect(appConfig.expo.name).toBe(GAME_TITLE);
  });

  it("sous-titre de l'onglet Histoire : des chapitres seulement s'il y a un récit", () => {
    expect(FIXTURE.arcs.length).toBeGreaterThan(0);
    expect(storySubtitle(FIXTURE)).toBe("Le livre, chapitre après chapitre");
    expect(storySubtitle({ ...FIXTURE, arcs: [] })).toBe("Le livre, fiche après fiche");
    expect(storySubtitle({ ...FIXTURE, arcs: [] })).not.toMatch(/chapitre/i);
  });

  it("chaque emplacement et chaque catégorie de chronique a son libellé", () => {
    expect(Object.keys(SLOT_LABELS).sort()).toEqual([...EQUIPMENT_SLOTS].sort());
    expect(SLOT_LABELS).toEqual({ weapon: "Arme", armor: "Armure", trinket: "Bijou" });
    expect(Object.keys(CHRONICLE_CATEGORY_LABELS).sort()).toEqual([...CHRONICLE_CATEGORIES].sort());
  });

  it("pièces : le pluriel commence à deux, espace insécable entre le nombre et le nom", () => {
    expect(piecesLabel(0)).toBe(`0${NBSP}pièce`);
    expect(piecesLabel(1)).toBe(`1${NBSP}pièce`);
    expect(piecesLabel(2)).toBe(`2${NBSP}pièces`);
    expect(spokenGold(5)).toBe(`5${NBSP}pièces d'or`);
    expect(spokenGold(1)).toBe(`1${NBSP}pièce d'or`);
  });

  it("points d'un objet ou d'un don : du plus fort au plus faible, rien pour un objet sans points", () => {
    expect(statsText({ force: 1, agilite: 3 })).toBe(`+3${NBSP}Agilité · +1${NBSP}Force`);
    expect(statsText({ meneur: 2 })).toBe(`+2${NBSP}Meneur`);
    expect(statsText({ magie: -1 })).toBe(`−1${NBSP}Magie`);
    expect(statsText({})).toBe("");
    expect(statsText(undefined)).toBe("");
  });

  it("durée raccourcie : le même calcul que le lancement", () => {
    for (const scale of [1, 0.1]) {
      const started = startMission(FIXTURE, newTeam(), "c_choix", "h_a", "doux", 0, () => 0, scale);
      if (!started.ok) throw new Error(started.error);
      expect(scaledDurationMs(20_000, scale)).toBe(started.instance.endTime);
    }
    expect(scaledDurationMs(3_000, 0.1)).toBe(1_000); // jamais moins d'une seconde
  });
});

describe("instanceRemainingMs", () => {
  const instance: MissionInstance = {
    id: "i1",
    missionId: "c_simple",
    heroId: "h_a",
    heroIds: ["h_a"],
    troopIds: [],
    consumableIds: [],
    optionId: null,
    startTime: 1_000,
    endTime: 11_000,
    status: "in_progress",
    willSucceed: true,
  };

  it("décompte entre le début et la fin", () => {
    expect(instanceRemainingMs(instance, 1_000)).toBe(10_000);
    expect(instanceRemainingMs(instance, 6_500)).toBe(4_500);
    expect(instanceRemainingMs(instance, 11_000)).toBe(0);
  });

  it("jamais négatif, jamais supérieur à la durée de l'instance (horloge reculée)", () => {
    expect(instanceRemainingMs(instance, 99_000)).toBe(0);
    expect(instanceRemainingMs(instance, -50_000)).toBe(10_000);
    expect(instanceRemainingMs({ ...instance, endTime: 500 }, 0)).toBe(0); // fin avant le début : rien à attendre
  });
});

describe("xpRatio", () => {
  it("part de l'XP requise par les règles du contenu, bornée entre 0 et 1", () => {
    // contenu d'essai : 50 XP × niveau
    expect(xpRatio(FIXTURE, 1, 0)).toBe(0);
    expect(xpRatio(FIXTURE, 1, 25)).toBe(0.5);
    expect(xpRatio(FIXTURE, 2, 25)).toBe(0.25);
    expect(xpRatio(FIXTURE, 1, 999)).toBe(1);
    expect(xpRatio(FIXTURE, 1, -5)).toBe(0);
    // contenu réel : l'XP du niveau 1 vient des règles
    expect(xpRatio(realContent, 1, 20)).toBe(20 / xpForLevel(realContent, 1));
  });

  it("pleine au niveau maximum", () => {
    expect(xpRatio(FIXTURE, FIXTURE.rules.maxLevel, 0)).toBe(1);
  });
});

describe("missionOverline", () => {
  it("mission secondaire, propre à un héros ou non ; mission inconnue", () => {
    expect(missionOverline(FIXTURE, "c_simple")).toBe("Mission secondaire");
    expect(missionOverline(FIXTURE, "c_de_b")).toBe("Mission secondaire · Héros B");
    expect(missionOverline(FIXTURE, "inconnue")).toBe("Mission secondaire");
  });

  it("mission d'histoire : héros de l'arc et rang du chapitre", () => {
    expect(missionOverline(FIXTURE, "h1")).toBe(`Héros A · Chapitre${NBSP}1`);
    expect(missionOverline(FIXTURE, "h3")).toBe(`Héros A · Chapitre${NBSP}3`);
  });

  it("mission d'histoire hors de tout arc", () => {
    const orphan = { ...FIXTURE, arcs: [] };
    expect(missionOverline(orphan, "h1")).toBe("Histoire");
  });
});

describe("describeLock", () => {
  const fresh = newTeam();

  it("null quand la mission n'a pas de condition, ou que sa condition est remplie", () => {
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.c_simple)).toBeNull();
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.h1)).toBeNull();
    expect(describeLock(FIXTURE, withSuccess(fresh, "h1"), FIXTURE.missions.c_simple)).toBeNull();
  });

  it("contenu réel, partie neuve : ce qui est ouvert n'a pas de verrou, tout le reste dit le sien en clair", () => {
    const state = newGame(realContent);
    for (const mission of Object.values(realContent.missions)) {
      const lock = describeLock(realContent, state, mission);
      if (missionStatus(realContent, state, mission.id) === "available") expect(lock).toBeNull();
      else expect(lock).toMatch(/^Pour (continuer|débloquer)\u00A0: .+\.$/);
    }
  });

  it("mission propre à un héros absent : l'avoir dans l'équipe ; en mode triche, plus aucun verrou", () => {
    const alone = newGame(FIXTURE);
    expect(describeLock(FIXTURE, alone, FIXTURE.missions.c_de_b)).toBe(`Pour débloquer${NBSP}: avoir Héros B dans l'équipe.`);
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.c_de_b)).toBeNull();
    const cheating: GameState = { ...alone, flags: { ...alone.flags, [CHEAT_FLAG]: "1" } };
    expect(isCheating(cheating)).toBe(true);
    for (const mission of Object.values(FIXTURE.missions)) expect(describeLock(FIXTURE, cheating, mission)).toBeNull();
  });

  it("chapitre : l'étape précédente de l'arc, citée par son nom", () => {
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.h2)).toBe(`Pour continuer${NBSP}: réussir «${NBSP}Étape 1${NBSP}».`);
  });

  it("chapitre lointain : dit par son numéro, jamais par son titre", () => {
    const state = newGame(realContent);
    const far = realContent.arcs.flatMap((arc) => arc.missionIds.slice(2)).map((id) => realContent.missions[id].name);
    expect(far.length).toBeGreaterThan(0);
    const locks = Object.values(realContent.missions).map((mission) => describeLock(realContent, state, mission) ?? "");
    for (const lock of locks) for (const name of far) expect(lock).not.toContain(`«${NBSP}${name}${NBSP}»`);
    const [, second, third, fourth] = realContent.arcs[0].missionIds.map((id) => realContent.missions[id]);
    expect(describeLock(realContent, state, third)).toBe(`Pour continuer${NBSP}: réussir «${NBSP}${second.name}${NBSP}».`);
    expect(describeLock(realContent, state, fourth)).toBe(`Pour continuer${NBSP}: réussir le chapitre${NBSP}3.`);
  });

  it("chapitre : étape précédente réussie, il reste la condition propre à la mission (niveau du héros)", () => {
    const state = withSuccess(fresh, "h1");
    expect(describeLock(FIXTURE, state, FIXTURE.missions.h2)).toBe(`Pour continuer${NBSP}: amener Héros A au niveau${NBSP}2.`);
    const leveled: GameState = { ...state, heroes: { ...state.heroes, h_a: { ...state.heroes.h_a, level: 2 } } };
    expect(describeLock(FIXTURE, leveled, FIXTURE.missions.h2)).toBeNull();
  });

  it("contrat verrouillé par un drapeau : formule générale, sans éventer la condition", () => {
    expect(describeLock(FIXTURE, fresh, FIXTURE.missions.c_drapeau)).toBe(`Pour débloquer${NBSP}: avancer dans l'histoire.`);
    const flagged: GameState = { ...fresh, flags: { voie: "b" } };
    expect(describeLock(FIXTURE, flagged, FIXTURE.missions.c_drapeau)).toBeNull();
  });

  it("nombre de réussites exigé, nom du héros en milieu de phrase, branche « any »", () => {
    const times = { ...FIXTURE.missions.c_simple, requires: { type: "missionSucceeded" as const, missionId: "c_objet", atLeast: 3 } };
    expect(describeLock(FIXTURE, fresh, times)).toBe(`Pour débloquer${NBSP}: réussir 3${NBSP}fois «${NBSP}Contrat à objet${NBSP}».`);
    expect(describeLock(FIXTURE, withSuccess(fresh, "c_objet", 3), times)).toBeNull();

    const level = { ...FIXTURE.missions.c_simple, requires: { type: "heroLevel" as const, heroId: "h_c", atLeast: 4 } };
    expect(describeLock(FIXTURE, fresh, level)).toBe(`Pour débloquer${NBSP}: amener le Héros C au niveau${NBSP}4.`);

    const either = {
      ...FIXTURE.missions.c_simple,
      requires: {
        type: "any" as const,
        of: [
          { type: "missionSucceeded" as const, missionId: "c_objet" },
          { type: "missionSucceeded" as const, missionId: "c_choix" },
        ],
      },
    };
    expect(describeLock(FIXTURE, fresh, either)).toBe(`Pour débloquer${NBSP}: réussir «${NBSP}Contrat à objet${NBSP}».`);
    expect(describeLock(FIXTURE, withSuccess(fresh, "c_choix"), either)).toBeNull();
  });

  it("condition qui cite une mission ou un héros inconnu : formule générale, jamais d'exception", () => {
    const ghost = { ...FIXTURE.missions.c_simple, requires: { type: "missionSucceeded" as const, missionId: "fantome" } };
    expect(describeLock(FIXTURE, fresh, ghost)).toBe(`Pour débloquer${NBSP}: avancer dans l'histoire.`);
  });
});

// ---------------------------------------------------------------------------------------------------
// Décisions et textes des écrans (extraits des composants pour être exécutés sous node)
// ---------------------------------------------------------------------------------------------------

const T0 = 1_800_000_000_000;

/** Lance une mission du contenu d'essai (issue réussie : hasard à 0) et rend l'état. */
function launched(state: GameState, missionId: string, heroId: string, optionId: string | null, now = T0): GameState {
  const started = startMission(FIXTURE, state, missionId, heroId, optionId, now, () => 0);
  if (!started.ok) throw new Error(`lancement refusé : ${started.error}`);
  return started.state;
}

describe("optionHint — indice d'une approche", () => {
  const { c_premier: mission } = STORY_FIXTURE.missions;
  const base = { id: "o", label: "Option" };

  it("difficulté et durée, d'après leurs chiffres ; rien quand rien ne change", () => {
    expect(optionHint(mission, { ...base, difficultyModifier: -6 })).toEqual({ hint: "Plus sûr", tone: "safer" });
    expect(optionHint(mission, { ...base, difficultyModifier: 8, durationFactor: 0.5 })).toEqual({ hint: "Plus risqué, plus court", tone: "riskier" });
    expect(optionHint(mission, { ...base, durationFactor: 2 })).toEqual({ hint: "Plus long", tone: "neutral" });
    expect(optionHint(mission, { ...base, difficultyModifier: 0 })).toEqual({ tone: "neutral" });
    expect(optionHint(mission, base)).toEqual({ tone: "neutral" });
  });

  it("autre caractéristique que la mission : le risque dépend de l'équipe, l'indice n'en dit rien", () => {
    expect(optionHint(mission, { ...base, stat: "agilite", difficultyModifier: -6 })).toEqual({ tone: "neutral" });
    expect(optionHint(mission, { ...base, stat: mission.stat, difficultyModifier: -6 })).toEqual({ hint: "Plus sûr", tone: "safer" });
  });
});

describe("héros et refus", () => {
  it("allowedHeroes : le héros imposé seul, sinon toute l'équipe, dans l'ordre des données ; jamais un absent", () => {
    const team = newTeam();
    expect(allowedHeroes(FIXTURE, team, FIXTURE.missions.h1)).toEqual(["h_a"]);
    expect(allowedHeroes(FIXTURE, team, FIXTURE.missions.c_simple)).toEqual(["h_a", "h_b", "h_c"]);
    expect(allowedHeroes(FIXTURE, newGame(FIXTURE), FIXTURE.missions.c_simple)).toEqual(["h_a"]);
    expect(allowedHeroes(FIXTURE, newGame(FIXTURE), FIXTURE.missions.c_de_b)).toEqual([]);
  });

  it("héros blessé, héros inconnu", () => {
    expect(woundedLine(FIXTURE, "h_a")).toBe("Héros A a besoin de repos avant de repartir.");
    expect(heroLabel(FIXTURE, "h_a")).toBe("Héros A");
    expect(heroLabel(FIXTURE, "inconnu")).toBe("Ce héros");
  });

  it("chaque raison de refus du moteur a un texte, en français, terminé par un point", () => {
    for (const text of Object.values(START_ERROR_TEXT)) expect(text).toMatch(/^[A-ZÀ-Ý].*\.$/);
  });
});

describe("toasts", () => {
  it("fin de mission, jeu ouvert : « {héros} est de retour · {Mission} », ou le nombre de héros", () => {
    const one = launched(newTeam(), "c_simple", "h_a", null);
    const two = launched(one, "c_objet", "h_b", null);
    expect(readyToast(FIXTURE, one.missions)).toBe("Héros A est de retour · Contrat simple");
    expect(readyToast(FIXTURE, two.missions)).toBe(`2${NBSP}héros sont de retour.`);
    expect(readyToast(FIXTURE, [{ ...one.missions[0], heroId: "disparu" }])).toBe("Un héros est de retour.");
    expect(readyToast(FIXTURE, [])).toBe("Un héros est de retour.");
    // Une équipe : c'est le chef qui est nommé ; avec d'autres retours, on compte tous les héros.
    const team = startMission(FIXTURE, newTeam(), "c_equipe", { heroIds: ["h_c", "h_a"] }, null, T0, () => 0);
    if (!team.ok) throw new Error(team.error);
    expect(readyToast(FIXTURE, team.state.missions)).toBe("Le Héros C et son équipe sont de retour · Contrat d'équipe");
    expect(readyToast(FIXTURE, launched(team.state, "c_simple", "h_b", null).missions)).toBe(`3${NBSP}héros sont de retour.`);
  });

  it("permission : un texte par réponse", () => {
    expect(permissionToast("granted")).toBe("Notifications activées.");
    expect(permissionToast("denied")).toBe("Notifications désactivées. Tu peux changer d'avis dans Réglages.");
  });
});

describe("notificationStatusText — carte « Notifications » des Réglages", () => {
  it("pas encore demandée : « Pas encore activées », bouton d'activation", () => {
    expect(notificationStatusText({ status: "undetermined", canAskAgain: true })).toEqual({
      title: "Pas encore activées",
      text: "Active-les pour être prévenu quand un héros est de retour.",
      canAsk: true,
      settingsOnly: false,
    });
  });

  it("refusée : redemandable, ou seulement par les réglages du téléphone", () => {
    expect(notificationStatusText({ status: "denied", canAskAgain: true })).toMatchObject({
      title: "Désactivées",
      canAsk: true,
      settingsOnly: false,
    });
    expect(notificationStatusText({ status: "denied", canAskAgain: false })).toMatchObject({
      title: "Désactivées",
      text: "Pour les activer, passe par les réglages du téléphone.",
      canAsk: false,
      settingsOnly: true,
    });
  });

  it("accordée ou pas encore lue : rien à demander", () => {
    expect(notificationStatusText({ status: "granted", canAskAgain: true })).toMatchObject({ title: "Activées", canAsk: false, settingsOnly: false });
    expect(notificationStatusText({ status: "unknown", canAskAgain: true })).toMatchObject({ title: "Vérification…", canAsk: false, settingsOnly: false });
  });
});

describe("resultOffersRetry — pied de l'écran Résultat", () => {
  /** Lance, termine et collecte une mission avec un hasard donné (1 = échec, 0 = réussite). */
  function played(missionId: string, heroId: string, optionId: string | null, rng: number): { state: GameState; result: MissionResult } {
    const started = startMission(FIXTURE, newGame(FIXTURE), missionId, heroId, optionId, T0, () => rng);
    if (!started.ok) throw new Error(started.error);
    const end = started.instance.endTime;
    const collected = collectMission(FIXTURE, tickMissions(started.state, end), started.instance.id, end);
    if (collected.result === null) throw new Error("collecte refusée");
    return { state: collected.state, result: collected.result };
  }

  it("mission secondaire échouée : « Continuer » seul (pas de second bouton), même s'il est de nouveau lançable", () => {
    const failed = played("c_simple", "h_a", null, 0.999);
    expect(failed.result.success).toBe(false);
    expect(missionStatus(FIXTURE, failed.state, "c_simple")).toBe("available");
    expect(resultOffersRetry(FIXTURE, failed.state, failed.result)).toBe(false);
  });

  it("chapitre échoué et de nouveau lançable : « Réessayer » / « Plus tard »", () => {
    const failed = played("h1", "h_a", null, 0.999);
    expect(failed.result.success).toBe(false);
    expect(resultOffersRetry(FIXTURE, failed.state, failed.result)).toBe(true);
    // Relancé entre-temps (plus « available ») : seulement « Continuer ».
    const relaunched = launched(failed.state, "h1", "h_a", null, T0 + 60_000);
    expect(resultOffersRetry(FIXTURE, relaunched, failed.result)).toBe(false);
  });

  it("réussite (mission secondaire ou chapitre), mission inconnue : « Continuer » seul", () => {
    const contract = played("c_simple", "h_a", null, 0);
    expect(contract.result.success).toBe(true);
    expect(resultOffersRetry(FIXTURE, contract.state, contract.result)).toBe(false);
    const chapter = played("h1", "h_a", null, 0);
    expect(resultOffersRetry(FIXTURE, chapter.state, chapter.result)).toBe(false);
    const failed = played("h1", "h_a", null, 0.999);
    expect(resultOffersRetry(FIXTURE, failed.state, { ...failed.result, missionId: "disparue" })).toBe(false);
  });
});

// ===================================================================================================
// Histoire (chroniques), lieux, objets et rangement des missions, section « Débloqué »
// Contenu d'essai LOCAL (./__fixtures__/storyContent) : aucune attente ne dépend du contenu réel.
// ===================================================================================================

const S = STORY_FIXTURE;

/** Joue une mission du contenu d'essai des écrans jusqu'à la collecte (hasard 0 = réussite, 0,999 = échec). */
function playStory(
  state: GameState,
  missionId: string,
  heroId: string,
  optionId: string | null,
  rng: number,
  now = T0,
): { before: GameState; state: GameState; result: MissionResult } {
  const started = startMission(S, state, missionId, heroId, optionId, now, () => rng);
  if (!started.ok) throw new Error(`lancement refusé : ${started.error}`);
  const end = started.instance.endTime;
  const ready = tickMissions(started.state, end);
  const collected = collectMission(S, ready, started.instance.id, end);
  if (collected.result === null) throw new Error("collecte refusée");
  return { before: ready, state: collected.state, result: collected.result };
}

describe("contenu d'essai des écrans", () => {
  it("est un contenu valide pour le moteur", () => {
    expect(validateContent(S)).toEqual([]);
  });

  it("couvre les cas des écrans : sans verrou, verrouillée, sans lieu, à objet, propre à un héros, rencontre, chapitres", () => {
    const missions = Object.values(S.missions);
    const ids = (keep: (mission: MissionDef) => boolean) => missions.filter(keep).map((m) => m.id);
    expect(ids((m) => m.kind === "histoire")).toEqual(["h_un", "h_deux", "h_trois"]);
    expect(ids((m) => m.kind === "contrat" && m.locationId === undefined)).toContain("c_sans_lieu");
    expect(ids((m) => m.itemReward !== undefined)).toEqual(["c_plaine", "c_tour"]);
    expect(ids((m) => m.kind === "contrat" && m.requires !== undefined)).toEqual(["c_verrou"]);
    expect(ids((m) => m.kind === "contrat" && m.requiredHeroId !== undefined)).toEqual(["c_propre_b"]);
    expect(ids((m) => m.encounter !== undefined)).toEqual(["c_rencontre_b", "c_rencontre_c"]);
    expect(ids((m) => m.kind === "contrat" && m.repeatable === true)).toEqual(["c_premier", "c_plaine", "c_sans_lieu"]);
  });
});

describe("chronicleList — bloc « Chroniques » de l'onglet Histoire", () => {
  const fresh = storyTeam();

  it("compteur général « n / total », insécable, et sa version lue", () => {
    const list = chronicleList(S, fresh, []);
    expect([list.revealedCount, list.total]).toEqual([2, 6]);
    expect(list.counter).toBe(`2${NBSP}/${NBSP}6`);
    expect(list.spokenCounter).toBe("Chroniques, 2 sur 6");
    expect(countLabel(0, 7)).toBe(`0${NBSP}/${NBSP}7`);
  });

  it("un groupe par catégorie dans l'ordre du moteur ; une catégorie sans chronique est masquée", () => {
    const list = chronicleList(S, fresh, []);
    expect(list.groups.map((group) => group.category)).toEqual(["lieu", "personnage", "magie"]); // pas de « culte »
    expect(list.groups.map((group) => group.heading)).toEqual([
      `Lieux · 1${NBSP}/${NBSP}4`,
      `Personnages et créatures · 1${NBSP}/${NBSP}1`,
      `Magie et dragons · 0${NBSP}/${NBSP}1`,
    ]);
    expect(list.groups.map((group) => group.spokenHeading)).toEqual([
      "Lieux, 1 sur 4",
      "Personnages et créatures, 1 sur 1",
      "Magie et dragons, 0 sur 1",
    ]);
    expect(list.groups.map((group) => [group.revealedCount, group.total])).toEqual([[1, 4], [1, 1], [0, 1]]);
  });

  it("lignes révélées d'abord (même déclarées après une verrouillée), puis verrouillées dans l'ordre des données", () => {
    const places = chronicleList(S, fresh, []).groups[0];
    expect(Object.keys(S.chronicles).slice(0, 2)).toEqual(["lieu_plaine", "lieu_depart"]); // la verrouillée est déclarée avant
    expect(places.rows.map((row) => [row.id, row.revealed])).toEqual([
      ["lieu_depart", true],
      ["lieu_plaine", false],
      ["lieu_tour", false],
      ["lieu_gue", false],
    ]);
  });

  it("ligne révélée : titre, première ligne du texte, pastille « Nouveau » tant qu'elle n'a pas été ouverte", () => {
    const row = chronicleList(S, fresh, []).groups[0].rows[0];
    expect(row).toEqual({
      id: "lieu_depart",
      revealed: true,
      title: "Le lieu de départ",
      detail: "Premier paragraphe du lieu de départ.",
      isNew: true,
      spoken: "Le lieu de départ, nouveau",
    });
    const seen = chronicleList(S, fresh, ["lieu_depart"]).groups[0].rows[0];
    expect([seen.isNew, seen.spoken]).toEqual([false, "Le lieu de départ"]);
    // l'autre chronique visible n'est pas concernée ; un identifiant inconnu des préférences est sans effet
    expect(chronicleList(S, fresh, ["lieu_depart", "disparue"]).groups[1].rows[0].isNew).toBe(true);
    expect(NEW_BADGE_LABEL).toBe("Nouveau");
  });

  it("ligne verrouillée : « ??? » et « Indice : … », jamais le titre ni le texte, jamais « Nouveau »", () => {
    const list = chronicleList(S, fresh, []);
    const locked = list.groups.flatMap((group) => group.rows).filter((row) => !row.revealed);
    expect(locked.map((row) => row.id)).toEqual(["lieu_plaine", "lieu_tour", "lieu_gue", "magie_secret"]);
    expect(locked[0]).toEqual({
      id: "lieu_plaine",
      revealed: false,
      title: "???",
      detail: `Indice${NBSP}: Réussis «${NBSP}Le contrat des plaines${NBSP}».`,
      isNew: false,
      spoken: `Chronique verrouillée. Indice${NBSP}: Réussis «${NBSP}Le contrat des plaines${NBSP}».`,
    });
    expect(LOCKED_CHRONICLE_TITLE).toBe("???");
    for (const row of locked) {
      const chronicle = S.chronicles[row.id];
      expect(row.title).toBe("???");
      expect(row.isNew).toBe(false);
      const shown = JSON.stringify({ ...row, id: "" });
      expect(shown).not.toContain(chronicle.title);
      expect(shown).not.toContain(chronicle.text.slice(0, 12));
    }
  });

  it("chronique verrouillée sans indice : « ??? » seul", () => {
    const row = chronicleList(S, fresh, []).groups[0].rows[3];
    expect(row).toMatchObject({ id: "lieu_gue", title: "???", isNew: false, spoken: "Chronique verrouillée." });
    expect(row.detail).toBeUndefined();
    expect(chronicleHintLine(S.chronicles.lieu_gue)).toBeUndefined();
    expect(chronicleHintLine({ ...S.chronicles.lieu_gue, hint: "   " })).toBeUndefined();
    expect(chronicleHintLine(S.chronicles.lieu_tour)).toBe(`Indice${NBSP}: Réussis «${NBSP}Le contrat de la tour${NBSP}».`);
  });

  it("première ligne : le premier paragraphe ; rien si le texte est vide", () => {
    expect(chronicleExcerpt(S.chronicles.lieu_plaine)).toBe("La plaine s'étend à perte de vue.");
    expect(chronicleExcerpt({ ...S.chronicles.lieu_plaine, text: "\n\n  " })).toBeUndefined();
  });

  it("une réussite révèle la fiche du lieu : elle passe en tête, « Nouveau », et les compteurs montent", () => {
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    const list = chronicleList(S, won, ["lieu_depart"]);
    expect(list.counter).toBe(`3${NBSP}/${NBSP}6`);
    const places = list.groups[0];
    expect(places.heading).toBe(`Lieux · 2${NBSP}/${NBSP}4`);
    // révélées dans l'ordre des données (la plaine est déclarée avant le lieu de départ), puis verrouillées
    expect(places.rows.map((row) => [row.id, row.revealed, row.isNew])).toEqual([
      ["lieu_plaine", true, true],
      ["lieu_depart", true, false],
      ["lieu_tour", false, false],
      ["lieu_gue", false, false],
    ]);
    expect(places.rows[0]).toMatchObject({ title: "La plaine d'essai", detail: "La plaine s'étend à perte de vue.", spoken: "La plaine d'essai, nouveau" });
  });

  it("un échec ne révèle rien", () => {
    const lost = playStory(fresh, "c_plaine", "h_a", null, 0.999);
    expect(lost.result.success).toBe(false);
    expect(chronicleList(S, lost.state, []).counter).toBe(`2${NBSP}/${NBSP}6`);
  });

  it("contenu sans chronique : aucun groupe (état vide) ; aucune chronique révélée : la phrase d'attente", () => {
    const none: GameContent = { ...S, chronicles: {}, arcs: [], missions: { c_sans_lieu: S.missions.c_sans_lieu } };
    expect(chronicleList(none, newGame(none), [])).toEqual({ revealedCount: 0, total: 0, counter: `0${NBSP}/${NBSP}0`, spokenCounter: "Chroniques, 0 sur 0", groups: [] });
    const { lieu_depart: _a, perso_guide: _b, ...lockedOnly } = S.chronicles;
    const allLocked: GameContent = { ...S, chronicles: lockedOnly, missions: { ...S.missions, c_premier: { ...S.missions.c_premier, locationId: undefined } } };
    const list = chronicleList(allLocked, newGame(allLocked), []);
    expect([list.revealedCount, list.total]).toEqual([0, 4]);
    expect(list.groups.flatMap((group) => group.rows).every((row) => !row.revealed)).toBe(true);
    expect(STORY_EMPTY_TEXT).toBe(`Rien à lire pour l'instant. Envoie un héros${NBSP}: il reviendra avec des histoires.`);
  });
});

describe("point « du nouveau » de l'onglet Histoire et pastilles des onglets", () => {
  const fresh = storyTeam();

  it("vrai tant qu'une chronique révélée n'a pas été ouverte", () => {
    expect(hasUnreadChronicle(S, fresh, [])).toBe(true);
    expect(hasUnreadChronicle(S, fresh, ["lieu_depart"])).toBe(true); // il reste « Le guide d'essai »
    expect(hasUnreadChronicle(S, fresh, ["lieu_depart", "perso_guide"])).toBe(false);
  });

  it("une chronique verrouillée ne compte pas ; révélée par une réussite, elle rallume le point jusqu'à sa lecture", () => {
    const seen = ["lieu_depart", "perso_guide"];
    expect(hasUnreadChronicle(S, fresh, seen)).toBe(false); // quatre chroniques verrouillées, jamais vues : pas de point
    const won = playStory(fresh, "c_plaine", "h_b", null, 0).state;
    expect(hasUnreadChronicle(S, won, seen)).toBe(true);
    expect(hasUnreadChronicle(S, won, [...seen, "lieu_plaine"])).toBe(false);
    const lost = playStory(fresh, "c_plaine", "h_b", null, 0.999).state;
    expect(hasUnreadChronicle(S, lost, seen)).toBe(false);
  });

  it("le point suit exactement les pastilles « Nouveau » de la liste", () => {
    const won = playStory(fresh, "c_tour", "h_c", null, 0).state;
    for (const state of [fresh, won]) {
      for (const seen of [[], ["lieu_depart"], ["lieu_depart", "perso_guide"], ["lieu_depart", "perso_guide", "lieu_tour"]]) {
        const anyNew = chronicleList(S, state, seen).groups.some((group) => group.rows.some((row) => row.isNew));
        expect(hasUnreadChronicle(S, state, seen)).toBe(anyNew);
      }
    }
  });

  it("tabBadges : point et libellé lu sur Histoire, nombre de résultats sur l'Accueil, rien sinon", () => {
    expect(tabBadges(S, fresh, [])).toEqual({ story: { dot: true, label: "du nouveau à lire" } });
    expect(STORY_TAB_NEW_LABEL).toBe("du nouveau à lire");
    expect(tabBadges(S, fresh, ["lieu_depart", "perso_guide"])).toEqual({});
    const one = startMission(S, fresh, "c_sans_lieu", "h_a", null, T0, () => 0);
    const two = one.ok ? startMission(S, one.state, "c_sans_lieu", "h_b", null, T0, () => 0) : one;
    if (!two.ok) throw new Error("lancement refusé");
    expect(tabBadges(S, two.state, ["lieu_depart", "perso_guide"])).toEqual({}); // en cours : pas de pastille
    const ready = tickMissions(two.state, T0 + 15_000);
    expect(tabBadges(S, ready, ["lieu_depart", "perso_guide"])).toEqual({ home: { count: 2, label: `2${NBSP}résultats à récupérer` } });
    expect(tabBadges(S, ready, [])).toEqual({
      home: { count: 2, label: `2${NBSP}résultats à récupérer` },
      story: { dot: true, label: "du nouveau à lire" },
    });
    expect(resultsLabel(1)).toBe(`1${NBSP}résultat à récupérer`);
  });
});

describe("readerView — lecteur d'une chronique", () => {
  const fresh = storyTeam();

  it("chronique révélée : sur-titre « Chronique · {catégorie} », titre, un paragraphe par ligne vide", () => {
    expect(readerView(S, fresh, "lieu_depart")).toEqual({
      id: "lieu_depart",
      overline: "Chronique · Lieux",
      title: "Le lieu de départ",
      paragraphs: ["Premier paragraphe du lieu de départ.", "Second paragraphe du lieu de départ."],
    });
    expect(readerView(S, fresh, "perso_guide")?.overline).toBe("Chronique · Personnages et créatures");
  });

  it("chronique verrouillée, inconnue ou absente : rien à lire (même si une route la désigne)", () => {
    expect(readerView(S, fresh, "lieu_plaine")).toBeNull();
    expect(readerView(S, fresh, "inconnue")).toBeNull();
    expect(readerView(S, fresh, "constructor")).toBeNull();
    expect(readerView(S, fresh, undefined)).toBeNull();
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    expect(readerView(S, won, "lieu_plaine")).toMatchObject({ title: "La plaine d'essai", overline: "Chronique · Lieux" });
  });
});

describe("missions — lieu, objet, libellés lus", () => {
  const fresh = storyTeam();

  it("le nom du lieu s'affiche dès le départ, même si sa fiche est encore verrouillée", () => {
    expect(missionLocationName(S, "c_plaine")).toBe("La plaine d'essai");
    expect(chronicleList(S, fresh, []).groups[0].rows.find((row) => row.id === "lieu_plaine")?.title).toBe("???");
    expect(missionLocationName(S, "c_premier")).toBe("Le lieu de départ");
    expect(missionLocationName(S, "c_sans_lieu")).toBeUndefined();
    expect(missionLocationName(S, "inconnue")).toBeUndefined();
    expect(spokenLocation("La plaine d'essai")).toBe(`Lieu${NBSP}: La plaine d'essai`);
  });

  it("pastille « Objet » : seulement si la récompense existe dans le contenu", () => {
    expect(hasItemReward(S, S.missions.c_plaine)).toBe(true);
    expect(hasItemReward(S, S.missions.c_gue)).toBe(false);
    expect(hasItemReward(S, { ...S.missions.c_gue, itemReward: "disparu" })).toBe(false);
  });

  it("légende « Objet déjà obtenu » : pour toute l'équipe, dès la première réussite d'un héros (inventaire commun)", () => {
    expect(ITEM_ALREADY_OWNED_NOTE).toBe("Objet déjà obtenu");
    expect(ITEM_ONCE_NOTE).toBe(`Objet${NBSP}: une seule fois.`); // l'inventaire est commun : une fois pour l'équipe
    const plaine = S.missions.c_plaine;
    expect(rewardAlreadyOwned(S, fresh, plaine)).toBe(false);
    const won = playStory(fresh, "c_plaine", "h_b", null, 0).state;
    expect(rewardAlreadyOwned(S, won, plaine)).toBe(true);
    expect(rewardAlreadyOwned(S, equipItem(S, won, "h_a", "bijou_plaine"), plaine)).toBe(true); // porté par un héros, il est toujours à l'équipe
    const lost = playStory(fresh, "c_plaine", "h_b", null, 0.999).state;
    expect(rewardAlreadyOwned(S, lost, plaine)).toBe(false);
    // contrat sans objet, objet disparu du contenu : jamais de légende
    expect(rewardAlreadyOwned(S, won, S.missions.c_gue)).toBe(false);
    expect(rewardAlreadyOwned(S, { ...won, inventory: { ...won.inventory, disparu: 1 } }, { ...plaine, itemReward: "disparu" })).toBe(false);
    // un objet de départ compte aussi (l'équipe ne le recevrait pas une seconde fois)
    expect(rewardAlreadyOwned(S, fresh, { ...plaine, itemReward: "arme_a" })).toBe(true);
  });

  const chanceOf = (state: GameState, mission: MissionDef, now = T0) => missionOffer(S, state, mission, now).chance;

  it("meilleure chance : le meilleur héros libre et la meilleure approche, d'après le moteur", () => {
    // sans choix : Le Héros C (20 en Force) contre la difficulté 5
    expect(chanceOf(fresh, S.missions.c_plaine)).toBe(estimateChance(S, fresh, "c_plaine", "h_c", null));
    // avec choix : le meilleur couple héros et approche (La Héroïne B, 9 en Agilité contre 3) ; le refus n'est pas une approche
    expect(chanceOf(fresh, S.missions.c_premier)).toBe(estimateChance(S, fresh, "c_premier", "h_b", "doux"));
    // Le Héros C parti : le meilleur des héros restants (Héros A, 10 + 2)
    const away = startMission(S, fresh, "c_sans_lieu", "h_c", null, T0, () => 0);
    if (!away.ok) throw new Error(away.error);
    expect(chanceOf(away.state, S.missions.c_plaine)).toBe(estimateChance(S, away.state, "c_plaine", "h_a", null));
    // personne de libre : plus de chance, mais la même approche qu'avant les départs
    let busy = away.state;
    for (const heroId of ["h_a", "h_b"]) {
      const next = startMission(S, busy, "c_sans_lieu", heroId, null, T0, () => 0);
      if (!next.ok) throw new Error(next.error);
      busy = next.state;
    }
    expect(chanceOf(busy, S.missions.c_plaine)).toBeNull();
    expect(missionOffer(S, busy, S.missions.c_premier, T0)).toEqual({ ...missionOffer(S, fresh, S.missions.c_premier, T0), chance: null });
  });

  it("meilleure équipe : les plus forts dans la caractéristique demandée, dans la limite des places, héros imposé compris", () => {
    const squad: MissionDef = { ...S.missions.c_premier, heroSlots: 2, troopSlots: 1 };
    const troop = (id: string, typeId: string) => ({ id, typeId, count: 10, level: 1, xp: 0 });
    const state: GameState = { ...fresh, troops: [troop("t1", "t_arcs"), troop("t2", "t_epees"), troop("t3", "disparu")] };
    const all = ["h_a", "h_b", "h_c"];
    expect(bestTeam(S, state, squad, all)).toEqual({ heroIds: ["h_c", "h_a"], troopIds: ["t2"], consumableIds: [] }); // Force
    expect(bestTeam(S, state, effectiveMission(squad, "doux"), all)).toMatchObject({ heroIds: ["h_b", "h_a"], troopIds: ["t1"] }); // Agilité
    expect(bestTeam(S, state, { ...squad, requiredHeroId: "h_b" }, all).heroIds).toEqual(["h_b", "h_c"]); // le plus faible en Force, mais imposé
    expect(bestTeam(S, state, { ...squad, heroSlots: 1, troopSlots: 0 }, all)).toEqual({ heroIds: ["h_c"], troopIds: [], consumableIds: [] });
    expect(bestTeam(S, state, squad, [])).toEqual({ heroIds: [], troopIds: [], consumableIds: [] }); // un bataillon ne part pas sans héros
    // un bataillon en route n'est pas compté
    const chapter = startMission(S, state, "h_un", { heroIds: ["h_a"], troopIds: ["t2"] }, null, T0, () => 0);
    if (!chapter.ok) throw new Error(chapter.error);
    expect(bestTeam(S, chapter.state, squad, ["h_b", "h_c"]).troopIds).toEqual(["t1"]);
  });

  it("mission d'équipe : la chance de la carte est celle de l'équipe, pas d'un héros seul", () => {
    const content: GameContent = { ...S, missions: { ...S.missions, c_plaine: { ...S.missions.c_plaine, heroSlots: 3, difficulty: 40 } } };
    const { chance } = missionOffer(content, fresh, content.missions.c_plaine, T0);
    expect(chance).toBe(estimateChance(content, fresh, "c_plaine", { heroIds: ["h_c", "h_a", "h_b"] }, null));
    expect(chance!).toBeGreaterThan(estimateChance(content, fresh, "c_plaine", "h_c", null));
  });

  it("offre gardée en mémoire : la même tant qu'aucun héros ne se remet, recalculée sinon", () => {
    const { c_plaine: plaine } = S.missions;
    const hurt: GameState = { ...fresh, heroes: { ...fresh.heroes, h_c: { ...fresh.heroes.h_c, hp: 1, hpAt: T0 } } };
    const first = missionOffer(S, hurt, plaine, T0);
    expect(missionOffer(S, hurt, plaine, T0 + 1_000)).toBe(first);
    expect(first.chance).toBe(estimateChance(S, hurt, "c_plaine", "h_a", null));
    const healed = missionOffer(S, hurt, plaine, T0 + 3_600_000);
    expect(healed.chance).toBe(estimateChance(S, hurt, "c_plaine", "h_c", null));
    // ni l'état, ni le contenu, ni le réglage de durée ne se mélangent
    expect(missionOffer(S, hurt, plaine, T0 + 3_600_000, 0.1).duration).not.toBe(healed.duration);
    expect(missionOffer(S, fresh, plaine, T0)).not.toBe(first);
    expect(missionOffer({ ...S, rules: { ...S.rules, maxChance: 0.5 } }, hurt, plaine, T0 + 3_600_000).chance).toBe(0.5);
  });

  it("contenu réel : la chance, la durée et le coffre d'une carte sont ceux d'une même approche", () => {
    const state = newGame(realContent);
    for (const mission of Object.values(realContent.missions)) {
      const offer = missionOffer(realContent, state, mission, T0);
      const { chance, chest, duration } = offer;
      const labels = { vert: "", bleu: "", violet: "", or: "" };
      const team = bestTeam(realContent, state, offer.played, Object.keys(state.heroes));
      const shown = approachViews(realContent, state, mission, team, labels).map((v) => ({ chance: v.chance, chest: v.chest, duration: formatDuration(v.durationMs / 1000) }));
      if (shown.length > 0 && chance !== null) expect(shown).toContainEqual({ chance, chest, duration });
    }
  });

  it("deux équipes sur la même mission : la première qui revient, pas la première partie", () => {
    const night = startMission(S, fresh, "c_premier", "h_b", "doux", T0, () => 0); // 1 min
    if (!night.ok) throw new Error(night.error);
    const front = startMission(S, night.state, "c_premier", "h_c", "dur", T0 + 5_000, () => 0); // 15 s
    if (!front.ok) throw new Error(front.error);
    expect(soonestInstance(front.state.missions)?.heroId).toBe("h_c");
    expect(soonestInstance([])).toBeUndefined();
  });

  it("récompenses lues : XP, or (singulier, pluriel, absent), objet", () => {
    expect(spokenRewards(S, S.missions.c_plaine)).toBe(
      `Récompenses${NBSP}: 30${NBSP}XP, 8${NBSP}pièces d'or, un objet`,
    );
    expect(spokenRewards(S, S.missions.c_tour)).toBe(
      `Récompenses${NBSP}: 60${NBSP}XP, 1${NBSP}pièce d'or, un objet`,
    );
    expect(spokenRewards(S, S.missions.c_gue)).toBe(`Récompenses${NBSP}: 25${NBSP}XP`);
  });

  it("ce qu'une carte montre : toutes les caractéristiques possibles, et une seule approche", () => {
    // À la dure : Force, 15 s, 14 pièces. En douceur : Agilité, 1 min, un objet bleu ; c'est la plus sûre.
    expect(missionOffer(S, fresh, S.missions.c_premier, T0)).toMatchObject({
      demands: [[{ stat: "force", share: 1 }], [{ stat: "agilite", share: 1 }]],
      demand: [{ stat: "agilite", share: 1 }], // celle de l'approche montrée
      approach: { id: "doux" },
      chest: "bleu",
      duration: `1${NBSP}min`,
      spokenDuration: `1${NBSP}minute`,
    });
    // La Héroïne B partie, Le Héros C (20 en Force) passe en force : la durée et le coffre suivent.
    const away = startMission(S, fresh, "c_sans_lieu", "h_b", null, T0, () => 0);
    if (!away.ok) throw new Error(away.error);
    expect(missionOffer(S, away.state, S.missions.c_premier, T0)).toMatchObject({ approach: { id: "dur" }, chest: "bleu", duration: `15${NBSP}s` });
    const plain = missionOffer(S, fresh, S.missions.c_gue, T0);
    expect(plain).toMatchObject({ demands: [[{ stat: "force", share: 1 }]], demand: [{ stat: "force", share: 1 }], approach: null, chest: "vert", duration: `1${NBSP}min`, spokenDuration: `1${NBSP}minute` });
    expect(missionOffer(S, fresh, S.missions.c_gue, T0, 0.1).duration).toBe(`6${NBSP}s`);
  });

  it("libellé lu d'une carte : nom, genre, niveau, lieu, caractéristique, durée, récompenses, meilleure chance", () => {
    // 20 / (20 + 5) = 80 %
    expect(contractSpokenLabel(S, fresh, S.missions.c_plaine, T0)).toBe(
      `Le contrat des plaines. Mission secondaire. Niveau${NBSP}1. À répétition. Lieu${NBSP}: La plaine d'essai. Demande${NBSP}: Force. ` +
        `Durée${NBSP}: 45${NBSP}secondes. Récompenses${NBSP}: 30${NBSP}XP, 8${NBSP}pièces d'or, un objet. Meilleure chance${NBSP}: 80${NBSP}%, Favorable.`,
    );
    // deux approches : 9 / (9 + 8 − 5) = 75 %, et la durée et les récompenses sont celles de cette approche
    expect(contractSpokenLabel(S, fresh, S.missions.c_premier, T0)).toBe(
      `Le premier contrat. Mission secondaire. Niveau${NBSP}1. À répétition. Lieu${NBSP}: Le lieu de départ. Demande${NBSP}: Force, ou Agilité. ` +
        `Approche${NBSP}: En douceur. Durée${NBSP}: 1${NBSP}minute. Récompenses${NBSP}: 25${NBSP}XP, 5${NBSP}pièces d'or, un objet. Meilleure chance${NBSP}: 75${NBSP}%, Favorable.`,
    );
    // un chapitre ne dit pas « une seule fois » : cela va de soi
    expect(contractSpokenLabel(S, fresh, S.missions.h_un, T0)).toContain(`Héros A · Chapitre${NBSP}1. Niveau${NBSP}1. `);
    expect([repeatLabel(S.missions.c_plaine), repeatLabel(S.missions.c_gue)]).toEqual(["À répétition", "Une seule fois"]);
  });

  it("libellé lu d'une carte : réussites, instance en cours puis prête, aucun héros libre", () => {
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    expect(contractSpokenLabel(S, won, S.missions.c_plaine, T0)).toContain(`Favorable. Réussie 1${NBSP}fois.`);
    const flying = startMission(S, won, "c_plaine", "h_c", null, T0 + 100_000, () => 0);
    if (!flying.ok) throw new Error(flying.error);
    // Le Héros C est parti : meilleure chance = Héros A, 12 / (12 + 5) = 71 %
    expect(contractSpokenLabel(S, flying.state, S.missions.c_plaine, T0 + 100_000)).toMatch(
      new RegExp(`Meilleure chance${NBSP}: 71${NBSP}%, Favorable\\. Réussie 1${NBSP}fois\\. En cours${NBSP}: Le Héros C\\.$`),
    );
    const ready = tickMissions(flying.state, T0 + 200_000);
    expect(contractSpokenLabel(S, ready, S.missions.c_plaine, T0 + 200_000)).toMatch(new RegExp(`Coffre à ouvrir${NBSP}: Le Héros C\\.$`));
    let busy = ready;
    for (const heroId of ["h_a", "h_b"]) {
      const next = startMission(S, busy, "c_sans_lieu", heroId, null, T0 + 200_000, () => 0);
      if (!next.ok) throw new Error(next.error);
      busy = next.state;
    }
    expect(contractSpokenLabel(S, busy, S.missions.c_gue, T0 + 200_000)).toMatch(/Aucun héros libre pour l'instant\.$/);
  });

  it("mission verrouillée : nom, niveau, lieu, condition écrite en clair", () => {
    expect(lockReason(S, fresh, S.missions.c_verrou)).toBe(`Pour débloquer${NBSP}: réussir «${NBSP}Le contrat de la tour${NBSP}».`);
    expect(lockedContractSpokenLabel(S, fresh, S.missions.c_verrou)).toBe(
      `Le contrat verrouillé. Mission secondaire, verrouillée. Niveau${NBSP}2. Lieu${NBSP}: La tour d'essai. ` +
        `Pour débloquer${NBSP}: réussir «${NBSP}Le contrat de la tour${NBSP}».`,
    );
    // phrase de repli si le moteur ne donne pas de condition (cas limite)
    expect(lockReason(S, fresh, S.missions.c_sans_lieu)).toBe(START_ERROR_TEXT.locked);
  });
});

describe("un chapitre qui attend un serment", () => {
  const last = S.missions.h_trois;

  it("dit lequel, et sait y mener ; plus rien une fois le serment prononcé", () => {
    const waiting = storySworn(null);
    expect(describeLock(S, waiting, last)).toBe(`Pour continuer${NBSP}: prononcer le serment «${NBSP}Le serment d'essai${NBSP}».`);
    expect(lockOathId(S, waiting, last)).toBe("essai");
    for (const option of ["roc", "vent"] as const) {
      expect(describeLock(S, storySworn(option), last)).toBeNull();
      expect(lockOathId(S, storySworn(option), last)).toBeNull();
    }
  });

  it("tant que le chapitre du serment n'est pas réussi, c'est lui qu'il faut réussir : aucun serment à ouvrir", () => {
    const early = withSuccess(storyTeam(), "h_un");
    expect(describeLock(S, early, last)).toContain("réussir");
    expect(lockOathId(S, early, last)).toBeNull();
    // un autre verrou n'est pas un serment, et la triche n'en a pas
    expect(lockOathId(S, storyTeam(), S.missions.c_verrou)).toBeNull();
    expect(lockOathId(S, { ...storySworn(null), flags: { [CHEAT_FLAG]: "1" } }, last)).toBeNull();
  });
});

describe("ce qu'une mission demande", () => {
  const last = S.missions.h_trois;

  it("en toutes lettres", () => {
    expect(demandText([{ stat: "force", share: 1 }])).toBe("Force");
    expect(demandText([{ stat: "agilite", share: 0.7 }, { stat: "force", share: 0.3 }])).toBe(`Agilité 70${NBSP}% et Force 30${NBSP}%`);
  });

  it("l'approche d'une voie n'est comptée que pour le héros qui la suit", () => {
    const demands = (state: GameState) => missionOffer(S, state, last, T0).demands.map(demandText);
    const open = [`Force 70${NBSP}% et Agilité 30${NBSP}%`, `Agilité 70${NBSP}% et Force 30${NBSP}%`];
    expect(demands(storySworn("roc"))).toEqual(open);
    expect(demands(storySworn("vent"))).toEqual([...open, "Magie"]);
    expect(contractSpokenLabel(S, storySworn("roc"), last, T0)).toContain(`Demande${NBSP}: ${open.join(", ou ")}. `);
  });

  it("la meilleure équipe se choisit sur les deux caractéristiques", () => {
    // Force 70 %, Agilité 30 % : B (8 et 9) passe devant A quand la seconde pèse assez.
    const mission = { ...S.missions.c_gue, heroSlots: 1, stat: "force" as const, second: { stat: "agilite" as const, share: 0.5 } };
    const alone = (m: MissionDef) => bestTeam(S, storyTeam(), m, ["h_a", "h_b"]).heroIds;
    expect(alone({ ...S.missions.c_gue, heroSlots: 1 })).toEqual(["h_a"]);
    expect(alone(mission)).toEqual(["h_b"]);
  });

  it("indice d'une approche : rien n'est dit du risque dès que la demande change, même par la seconde", () => {
    const [front, shadow] = last.choice!.options;
    expect(optionHint(last, { ...front, difficultyModifier: -6 })).toEqual({ hint: "Plus sûr", tone: "safer" });
    expect(optionHint(last, { ...shadow, difficultyModifier: -6 }).tone).toBe("neutral");
    expect(optionHint(last, { ...front, second: { stat: "magie", share: 0.3 }, difficultyModifier: -6 }).tone).toBe("neutral");
  });
});

describe("rangement de l'onglet Missions", () => {
  const ids = (missions: readonly MissionDef[]) => missions.map((m) => m.id);
  const shape = (state: GameState) => {
    const { level, main, near, below, locked, replay } = missionBoard(S, state);
    return { level, main: ids(main), near: ids(near), below: ids(below), locked: ids(locked), replay: ids(replay) };
  };
  const atLevel = (state: GameState, heroId: string, level: number): GameState => ({
    ...state,
    heroes: { ...state.heroes, [heroId]: { ...state.heroes[heroId], level } },
  });
  const cheat = (state: GameState): GameState => ({ ...state, flags: { ...state.flags, [CHEAT_FLAG]: "1" } });

  it("partie neuve : le chapitre ouvert, puis les missions de la plus proche à la plus lointaine ; rien d'un héros absent", () => {
    expect(shape(storyStart())).toEqual({
      level: 1,
      main: ["h_un"],
      near: ["c_premier", "c_plaine", "c_sans_lieu", "c_gue", "c_rencontre_b", "c_tour", "c_rencontre_c"],
      below: [],
      locked: ["c_verrou"],
      replay: [],
    });
  });

  it("le niveau du personnage principal range la liste ; celui d'un compagnon ne compte pas", () => {
    const start = storyTeam();
    expect([mainHeroId(start), mainHeroLevel(atLevel(start, "h_c", 9))]).toEqual(["h_a", 1]);
    const grown = shape(atLevel(start, "h_a", 3));
    expect(grown.near).toEqual(["c_tour", "c_propre_b", "c_rencontre_c"]);
    expect(grown.below).toEqual(["c_gue", "c_rencontre_b", "c_premier", "c_plaine", "c_sans_lieu"]); // les plus proches d'abord
  });

  it("une mission unique faite disparaît ; une mission à répétition reste ; ce qu'elle ouvre apparaît", () => {
    const won = playStory(playStory(storyTeam(), "c_tour", "h_c", null, 0).state, "c_plaine", "h_c", null, 0, T0 + 200_000).state;
    const board = shape({ ...won, heroes: storyTeam().heroes });
    expect(board.near).toEqual(["c_premier", "c_plaine", "c_sans_lieu", "c_verrou", "c_gue", "c_rencontre_b", "c_propre_b", "c_rencontre_c"]);
    expect([board.locked, board.replay]).toEqual([[], []]);
  });

  it("une mission unique en cours reste dans la liste, et y revient après un échec", () => {
    const flying = startMission(S, storyTeam(), "c_tour", "h_a", null, T0, () => 0);
    if (!flying.ok) throw new Error(flying.error);
    expect(shape(flying.state).near).toContain("c_tour");
    expect(shape(playStory(storyTeam(), "c_tour", "h_a", null, 0.999).state).near).toContain("c_tour");
  });

  it("quête principale : le chapitre suivant, même verrouillé ; plus rien quand le récit est fini", () => {
    const first = withSuccess(storyTeam(), "h_un");
    expect(shape(first).main).toEqual(["h_deux"]);
    expect(missionStatus(S, first, "h_deux")).toBe("locked"); // il faut encore un niveau
    const second = withSuccess(first, "h_deux");
    expect(shape(second).main).toEqual(["h_trois"]);
    expect(missionStatus(S, second, "h_trois")).toBe("locked"); // il attend un serment
    expect(shape(withSuccess(second, "h_trois")).main).toEqual([]);
    // le récit d'un héros absent n'est pas annoncé
    const { h_a: _absent, ...others } = storyTeam().heroes;
    expect(shape({ ...storyTeam(), heroes: others }).main).toEqual([]);
  });

  it("mode triche : rien n'est verrouillé, et les missions uniques faites se relancent dans leur groupe", () => {
    const won = withSuccess(withSuccess(storyTeam(), "c_tour"), "h_un");
    expect(shape(won).replay).toEqual([]);
    const board = shape(cheat(won));
    expect(board.locked).toEqual([]);
    expect(board.replay).toEqual(["c_tour", "h_un"]);
    expect([...board.near, ...board.below]).not.toContain("c_tour");
    // même en trichant, la mission d'un héros absent n'apparaît pas
    expect(shape(cheat(storyStart())).near).not.toContain("c_propre_b");
  });

  it("chaque mission secondaire apparaît une fois au plus", () => {
    for (const state of [storyStart(), storyTeam(), cheat(withSuccess(storyTeam(), "c_tour"))]) {
      const { near, below, locked, replay } = shape(state);
      const all = [...near, ...below, ...locked, ...replay];
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it("contractList : ouvertes et verrouillées, dans l'ordre des données", () => {
    const list = contractList(S, storyStart());
    expect(ids(list.open)).toEqual(["c_premier", "c_plaine", "c_tour", "c_gue", "c_sans_lieu", "c_rencontre_b", "c_rencontre_c"]);
    expect(ids(list.locked)).toEqual(["c_verrou"]);
  });
});

describe("résultat — objet gagné, objet déjà obtenu, section « Débloqué »", () => {
  const fresh = storyTeam();

  it("première réussite : l'objet est gagné, « Équiper » puis « Équipé », et la fiche du lieu est annoncée", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    expect(first.result.success).toBe(true);
    expect(first.result.itemsGained).toEqual(["bijou_plaine"]);
    expect(duplicateItemLine(S, first.result)).toBeNull();
    expect(unlockLines(S, first.result.unlocked)).toEqual([
      { key: "chronicle:lieu_plaine", kind: "chronicle", text: `Nouvelle chronique${NBSP}: La plaine d'essai` },
    ]);
    expect(gainedItemView(S, first.state, ["h_a"], "bijou_plaine")).toEqual({
      itemId: "bijou_plaine",
      name: "Bijou des plaines",
      slot: "trinket",
      detail: `Bijou · +3${NBSP}Force`,
      spoken: `Objet gagné${NBSP}: Bijou des plaines, Bijou · +3${NBSP}Force`,
      wearerId: "h_a",
      equipped: false,
      buttonLabel: "Équiper",
      buttonSpoken: "Équiper Bijou des plaines",
    });
    const equipped = equipItem(S, first.state, "h_a", "bijou_plaine");
    expect(gainedItemView(S, equipped, ["h_a"], "bijou_plaine")).toMatchObject({
      wearerId: "h_a",
      equipped: true,
      buttonLabel: "Équipé",
      buttonSpoken: "Bijou des plaines, objet équipé",
    });
  });

  it("le calcul avant / après du moteur donne la même annonce que le résultat de la collecte", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    const diff = diffUnlocks(unlockSnapshot(S, first.before), unlockSnapshot(S, first.state));
    expect(diff).toEqual(first.result.unlocked);
    expect(diff).toEqual({ missionIds: [], chronicleIds: ["lieu_plaine"], troopTypeIds: [] });
    expect(unlockLines(S, diff).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: La plaine d'essai`]);
  });

  it("« Objet déjà obtenu » : neutre en genre, juste avec tous les noms du contenu réel", () => {
    const { result } = playStory(fresh, "c_plaine", "h_a", null, 0);
    for (const item of Object.values(realContent.items)) {
      expect(duplicateItemLine(realContent, { ...result, duplicateItem: item.id })).toBe(`${ITEM_ALREADY_OWNED_NOTE}${NBSP}: ${item.name}.`);
    }
  });

  it("deuxième réussite du même héros : « déjà obtenu », pas d'objet, plus d'annonce de chronique", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    const second = playStory(first.state, "c_plaine", "h_a", null, 0, T0 + 100_000);
    expect(second.result.success).toBe(true);
    expect(second.result.itemsGained).toEqual([]);
    expect(duplicateItemLine(S, second.result)).toBe(`Objet déjà obtenu${NBSP}: Bijou des plaines.`);
    expect(unlockLines(S, second.result.unlocked)).toEqual([]);
  });

  it("réussite d'un autre héros : l'équipe a déjà l'objet, il n'est pas redonné ; la fiche est déjà révélée", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    const other = playStory(first.state, "c_plaine", "h_b", null, 0, T0 + 100_000);
    expect(other.result.success).toBe(true);
    expect(other.result.itemsGained).toEqual([]);
    expect(duplicateItemLine(S, other.result)).toBe(`Objet déjà obtenu${NBSP}: Bijou des plaines.`);
    expect(other.state.inventory).toEqual({ arme_a: 1, bijou_plaine: 1 });
    expect(unlockLines(S, other.result.unlocked)).toEqual([]);
  });

  it("un seul exemplaire pour l'équipe : gagné par l'un, un autre peut l'équiper ; une fois porté, il n'est plus proposé", () => {
    const won = playStory(fresh, "c_plaine", "h_a", null, 0).state;
    const reserve = (state: GameState, heroId: string) => heroReserve(S, state, heroId).map((item) => item.id);
    expect(gainedItemView(S, won, ["h_b"], "bijou_plaine")).toMatchObject({ wearerId: "h_b", equipped: false });
    expect([reserve(won, "h_a"), reserve(won, "h_b")]).toEqual([["bijou_plaine"], ["bijou_plaine"]]);
    const worn = equipItem(S, won, "h_b", "bijou_plaine");
    expect(gainedItemView(S, worn, ["h_b"], "bijou_plaine")).toMatchObject({ wearerId: "h_b", equipped: true });
    expect(gainedItemView(S, worn, ["h_a"], "bijou_plaine")).toMatchObject({ wearerId: null, equipped: false });
    expect([reserve(worn, "h_a"), reserve(worn, "h_b"), reserve(worn, "inconnu")]).toEqual([[], [], []]);
  });

  it("objet exclusif : proposé à son seul héros, même s'il est libre ; la réserve va par emplacement, du plus fort au plus faible", () => {
    const bare: GameState = {
      ...fresh,
      inventory: { arme_a: 1, bijou_plaine: 1, arme_tour: 1 },
      heroes: { ...fresh.heroes, h_a: { ...fresh.heroes.h_a, equipped: {} } },
    };
    const team = ["h_a", "h_b", "h_c"];
    expect(team.map((id) => gainedItemView(S, bare, [id], "arme_a")?.wearerId)).toEqual(["h_a", null, null]);
    expect(heroReserve(S, bare, "h_a").map((item) => item.id)).toEqual(["arme_tour", "arme_a", "bijou_plaine"]);
    expect(heroReserve(S, bare, "h_b").map((item) => item.id)).toEqual(["arme_tour", "bijou_plaine"]);
    expect(gainedItemView(S, bare, ["h_b"], "arme_tour")?.detail).toBe(`Arme · +3${NBSP}Agilité · +1${NBSP}Force`);
  });

  it("à plusieurs : l'objet va à qui y gagne le plus, quel que soit le chef, et le bouton dit à qui", () => {
    const state: GameState = { ...fresh, inventory: { ...fresh.inventory, bijou_plaine: 1, plume: 1 } };
    const more: GameContent = { ...S, items: { ...S.items, plume: { ...S.items.bijou_plaine, id: "plume", stats: { agilite: 3 } } } };
    for (const team of [["h_a", "h_b"], ["h_b", "h_a"]]) {
      expect(gainedItemView(more, state, team, "bijou_plaine")?.wearerId).toBe("h_a"); // le plus fort en Force
      expect(gainedItemView(more, state, team, "plume")?.wearerId).toBe("h_b"); // la plus forte en Agilité
    }
    const who = "la Héroïne B";
    expect(gainedItemView(more, state, ["h_a", "h_b"], "plume")).toMatchObject({
      buttonLabel: `Équiper ${who}`,
      buttonSpoken: `Équiper Bijou des plaines, ${who}`,
    });
    const worn = equipItem(more, state, "h_b", "plume");
    expect(gainedItemView(more, worn, ["h_a", "h_b"], "plume")).toMatchObject({
      wearerId: "h_b",
      equipped: true,
      buttonLabel: `Porté par ${who}`,
      buttonSpoken: `Bijou des plaines, objet équipé, ${who}`,
    });
  });

  it("jamais proposé à qui y perdrait : un échange doit gagner sans rien retirer", () => {
    const weapon = (id: string, stats: Partial<Record<Stat, number>>) => ({ ...S.items.arme_tour, id, stats });
    const more: GameContent = { ...S, items: { ...S.items, moins: weapon("moins", { force: 1 }), pareil: weapon("pareil", { force: 2 }), plus: weapon("plus", { force: 3 }) } };
    const state: GameState = { ...fresh, inventory: { ...fresh.inventory, arme_tour: 1, moins: 1, pareil: 1, plus: 1 } };
    expect(state.heroes.h_a.equipped.weapon).toBe("arme_a");
    // arme_tour : +3 Agilité, mais −1 Force
    expect(["arme_tour", "moins", "pareil", "plus"].map((id) => gainedItemView(more, state, ["h_a"], id)?.wearerId)).toEqual([null, null, null, "h_a"]);
  });

  it("réussie et unique : la mission est finie ; échouée, répétable ou inconnue : non", () => {
    const { result } = playStory(fresh, "c_plaine", "h_a", null, 0);
    const repeatable = Object.values(realContent.missions).find((mission) => isRepeatable(mission));
    const unique = Object.values(realContent.missions).find((mission) => !isRepeatable(mission));
    if (repeatable === undefined || unique === undefined) throw new Error("contenu réel sans mission répétable ou unique");
    expect(endsMission(realContent, { ...result, missionId: unique.id })).toBe(true);
    expect(endsMission(realContent, { ...result, missionId: unique.id, success: false })).toBe(false);
    expect(endsMission(realContent, { ...result, missionId: repeatable.id })).toBe(false);
    expect(endsMission(realContent, { ...result, missionId: "inconnue" })).toBe(false);
  });

  it("échec : ni objet, ni « déjà obtenu », ni chronique", () => {
    const failed = playStory(fresh, "c_plaine", "h_a", null, 0.999);
    expect(failed.result.success).toBe(false);
    expect(failed.result.itemsGained).toEqual([]);
    expect(duplicateItemLine(S, failed.result)).toBeNull();
    expect(unlockLines(S, failed.result.unlocked)).toEqual([]);
    // l'échec ne consomme pas la révélation : la réussite suivante l'annonce
    const retry = playStory(failed.state, "c_plaine", "h_a", null, 0, T0 + 100_000);
    expect(unlockLines(S, retry.result.unlocked).map((line) => line.text)).toEqual([`Nouvelle chronique${NBSP}: La plaine d'essai`]);
  });

  it("tout débloqué par la même collecte : la mission, puis le bataillon, puis la chronique", () => {
    const tower = playStory(fresh, "c_tour", "h_c", null, 0);
    expect(unlockLines(S, tower.result.unlocked)).toEqual([
      { key: "mission:c_verrou", kind: "contract", text: `Débloqué${NBSP}: mission «${NBSP}Le contrat verrouillé${NBSP}»` },
      { key: "troop:t_arcs", kind: "troop", text: `Nouveau bataillon${NBSP}: Arcs d'essai` },
      { key: "chronicle:lieu_tour", kind: "chronicle", text: `Nouvelle chronique${NBSP}: La tour d'essai` },
    ]);
  });

  it("contrat sans lieu ni objet : aucune section « Débloqué »", () => {
    const plain = playStory(fresh, "c_sans_lieu", "h_a", null, 0);
    expect(plain.result.success).toBe(true);
    expect(unlockLines(S, plain.result.unlocked)).toEqual([]);
    expect(duplicateItemLine(S, plain.result)).toBeNull();
  });

  it("chapitre débloqué (contenu d'essai du moteur), identifiants disparus du contenu ignorés", () => {
    expect(unlockLines(FIXTURE, { missionIds: ["h2", "inconnue"], chronicleIds: ["inconnue", "lieu_cache"], troopTypeIds: ["inconnu"] })).toEqual([
      { key: "mission:h2", kind: "chapter", text: `Débloqué${NBSP}: chapitre${NBSP}2 — Étape 2` },
      { key: "chronicle:lieu_cache", kind: "chronicle", text: `Nouvelle chronique${NBSP}: Lieu caché` },
    ]);
    expect(unlockLines(S, { missionIds: [], chronicleIds: [], troopTypeIds: [] })).toEqual([]);
  });

  it("objet disparu du contenu, héros inconnu : pas de ligne, pas de bouton", () => {
    const first = playStory(fresh, "c_plaine", "h_a", null, 0);
    expect(gainedItemView(S, first.state, ["h_a"], "disparu")).toBeNull();
    expect(gainedItemView(S, first.state, ["inconnu"], "bijou_plaine")).toMatchObject({ wearerId: null, equipped: false });
    expect(gainedItemView(S, fresh, ["h_b"], "bijou_plaine")).toMatchObject({ wearerId: null }); // pas dans l'inventaire commun
    expect(duplicateItemLine(S, { ...first.result, duplicateItem: "disparu" })).toBeNull();
  });
});
