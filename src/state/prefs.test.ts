// Tests PURS des préférences (clé lmd_prefs_v1) : stockage simulé, aucun import de React Native.
import { DEFAULT_ART } from "../art/catalog";
import { KeyValueStorage, PREFS_KEY, SAVE_KEY } from "./createGameStore";
import {
  DEFAULT_PREFS,
  MAX_SEEN_IDS,
  Prefs,
  applyPrefsPatch,
  createPrefsStore,
  parsePrefs,
  prefsForNewGame,
  serializePrefs,
  withChroniclesSeen,
} from "./prefs";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  const log: string[] = [];
  const control = { failRead: false, failWrite: false, readGate: null as Promise<void> | null };
  const storage: KeyValueStorage = {
    async getItem(key) {
      log.push(`get ${key}`);
      if (control.readGate) await control.readGate;
      if (control.failRead) throw new Error("lecture impossible");
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      log.push(`set ${key}`);
      if (control.failWrite) throw new Error("écriture impossible");
      data.set(key, value);
    },
  };
  return { storage, data, log, control };
}

function setup(initial: Record<string, string> = {}) {
  const mem = memoryStorage(initial);
  const warnings: string[] = [];
  const make = () => createPrefsStore({ storage: mem.storage, warn: (message) => warnings.push(message) });
  return { ...mem, warnings, make, prefs: make() };
}

const stored = (mem: { data: Map<string, string> }): unknown => JSON.parse(mem.data.get(PREFS_KEY)!);

describe("parsePrefs — tolérance aux données invalides", () => {
  const defaults: Prefs = { seenChronicleIds: [], notifPermissionAsked: false, notifBannerDismissed: false, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART };

  it("valeurs par défaut de la décision", () => {
    expect(DEFAULT_PREFS).toEqual(defaults);
    expect(parsePrefs(null)).toEqual(defaults);
    expect(parsePrefs(undefined)).toEqual(defaults);
    expect(parsePrefs("")).toEqual(defaults);
  });

  it.each([
    ["du texte qui n'est pas du JSON", "{pas du json"],
    ["null", "null"],
    ["un nombre", "42"],
    ["une chaîne", '"bonjour"'],
    ["un tableau", "[1,2,3]"],
    ["un objet vide", "{}"],
    ["des champs du mauvais type", '{"seenChronicleIds":"a","notifPermissionAsked":"oui","notifBannerDismissed":1}'],
    ["des champs nuls", '{"seenChronicleIds":null,"notifPermissionAsked":null,"notifBannerDismissed":null}'],
  ])("%s : valeurs par défaut, sans exception", (_label, raw) => {
    expect(parsePrefs(raw)).toEqual(defaults);
  });

  it("chaque champ est repris ou réparé indépendamment des autres", () => {
    expect(parsePrefs('{"seenChronicleIds":["a"],"notifPermissionAsked":true,"notifBannerDismissed":"x"}')).toEqual({
      seenChronicleIds: ["a"],
      notifPermissionAsked: true,
      notifBannerDismissed: false,
      chestAnimation: true,
      sound: true,
      fastMissions: false,
      art: DEFAULT_ART,
    });
  });

  it("la liste des chroniques vues est nettoyée : non-chaînes, vides, doublons, démesure", () => {
    const raw = JSON.stringify({ seenChronicleIds: ["a", 3, null, "", "b", "a", { id: "c" }, "x".repeat(101)] });
    expect(parsePrefs(raw).seenChronicleIds).toEqual(["a", "b"]);
    const huge = JSON.stringify({ seenChronicleIds: Array.from({ length: 5000 }, (_, i) => `c${i}`) });
    expect(parsePrefs(huge).seenChronicleIds).toHaveLength(MAX_SEEN_IDS);
  });

  it("les champs inconnus sont ignorés et ne sont pas réécrits", () => {
    const prefs = parsePrefs('{"notifPermissionAsked":true,"welcomeDismissed":true,"textSize":"grande"}');
    expect(Object.keys(JSON.parse(serializePrefs(prefs))).sort()).toEqual([
      "art",
      "chestAnimation",
      "fastMissions",
      "notifBannerDismissed",
      "notifPermissionAsked",
      "seenChronicleIds",
      "sound",
    ]);
  });

  it("aller-retour : ce qui est écrit se relit à l'identique", () => {
    const prefs: Prefs = { seenChronicleIds: ["lieu_a", "lieu_b"], notifPermissionAsked: true, notifBannerDismissed: true, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART };
    expect(parsePrefs(serializePrefs(prefs))).toEqual(prefs);
  });

  it("ne partage aucun tableau avec les valeurs par défaut", () => {
    const a = parsePrefs(null);
    a.seenChronicleIds.push("x");
    expect(parsePrefs(null).seenChronicleIds).toEqual([]);
    expect(DEFAULT_PREFS.seenChronicleIds).toEqual([]);
  });
});

describe("modifications pures", () => {
  const base: Prefs = { seenChronicleIds: ["a"], notifPermissionAsked: true, notifBannerDismissed: true, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART };

  it("même référence quand rien ne change (aucun rendu, aucune écriture)", () => {
    expect(applyPrefsPatch(base, {})).toBe(base);
    expect(applyPrefsPatch(base, { notifPermissionAsked: true })).toBe(base);
    expect(withChroniclesSeen(base, ["a"])).toBe(base);
    expect(withChroniclesSeen(base, [])).toBe(base);
  });

  it("chronique vue : ajoutée une seule fois, l'original n'est pas modifié", () => {
    const next = withChroniclesSeen(base, ["b", "b", "a", "c"]);
    expect(next.seenChronicleIds).toEqual(["a", "b", "c"]);
    expect(base.seenChronicleIds).toEqual(["a"]);
  });

  it("une valeur mal typée dans une modification est ignorée", () => {
    const patch = { notifBannerDismissed: "non" } as unknown as Partial<Prefs>;
    expect(applyPrefsPatch(base, patch)).toBe(base);
  });

  it("partie remise à zéro : tout repart, SAUF la mémoire de la demande de permission", () => {
    expect(prefsForNewGame(base)).toEqual({ seenChronicleIds: [], notifPermissionAsked: true, notifBannerDismissed: false, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART });
    const fresh = parsePrefs(null);
    expect(prefsForNewGame(fresh)).toBe(fresh);
  });
});

describe("magasin de préférences", () => {
  it("lit lmd_prefs_v1 et rien d'autre ; ne touche jamais à la sauvegarde", async () => {
    const t = setup({ [PREFS_KEY]: '{"seenChronicleIds":["a"],"notifPermissionAsked":true}', [SAVE_KEY]: "intacte" });
    expect(t.prefs.isLoaded()).toBe(false);
    expect(await t.prefs.load()).toEqual({ seenChronicleIds: ["a"], notifPermissionAsked: true, notifBannerDismissed: false, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART });
    expect(t.prefs.isLoaded()).toBe(true);
    t.prefs.markChronicleSeen("b");
    await t.prefs.idle();
    expect(t.log).toEqual([`get ${PREFS_KEY}`, `set ${PREFS_KEY}`]);
    expect(t.data.get(SAVE_KEY)).toBe("intacte");
  });

  it("load est idempotent : une seule lecture", async () => {
    const t = setup();
    await Promise.all([t.prefs.load(), t.prefs.load()]);
    await t.prefs.load();
    expect(t.log).toEqual([`get ${PREFS_KEY}`]);
  });

  it("première ouverture : valeurs par défaut, et RIEN n'est écrit tant que rien ne change", async () => {
    const t = setup();
    await t.prefs.load();
    await t.prefs.idle();
    expect(t.prefs.get()).toEqual(DEFAULT_PREFS);
    expect(t.data.has(PREFS_KEY)).toBe(false);
  });

  it("données invalides : valeurs par défaut, sans exception ; elles ne sont écrasées qu'à la première modification", async () => {
    const t = setup({ [PREFS_KEY]: "{abîmé" });
    await expect(t.prefs.load()).resolves.toEqual(DEFAULT_PREFS);
    expect(t.data.get(PREFS_KEY)).toBe("{abîmé");
    t.prefs.update({ notifBannerDismissed: true });
    await t.prefs.idle();
    expect(stored(t)).toEqual({ seenChronicleIds: [], notifPermissionAsked: false, notifBannerDismissed: true, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART });
  });

  it("lecture impossible : valeurs par défaut, signalée, jamais d'exception", async () => {
    const t = setup({ [PREFS_KEY]: '{"notifPermissionAsked":true}' });
    t.control.failRead = true;
    await expect(t.prefs.load()).resolves.toEqual(DEFAULT_PREFS);
    expect(t.prefs.isLoaded()).toBe(true);
    expect(t.warnings).toEqual(["Préférences : lecture impossible"]);
  });

  it("chaque modification est écrite et relue par la session suivante", async () => {
    const t = setup();
    await t.prefs.load();
    t.prefs.update({ notifPermissionAsked: true });
    t.prefs.markChronicleSeen("lieu_a");
    t.prefs.markChronicleSeen("lieu_b", "lieu_a");
    t.prefs.update({ notifBannerDismissed: true });
    await t.prefs.idle();
    const expected: Prefs = { seenChronicleIds: ["lieu_a", "lieu_b"], notifPermissionAsked: true, notifBannerDismissed: true, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART };
    expect(stored(t)).toEqual(expected);
    expect(await t.make().load()).toEqual(expected);
  });

  it("abonnés prévenus seulement quand quelque chose change ; même référence sinon", async () => {
    const t = setup();
    await t.prefs.load();
    let calls = 0;
    const off = t.prefs.subscribe(() => {
      calls += 1;
    });
    const before = t.prefs.get();
    t.prefs.update({ notifPermissionAsked: false });
    t.prefs.markChronicleSeen();
    expect(calls).toBe(0);
    expect(t.prefs.get()).toBe(before);
    t.prefs.markChronicleSeen("a");
    t.prefs.markChronicleSeen("a");
    expect(calls).toBe(1);
    expect(t.prefs.get()).not.toBe(before);
    off();
    t.prefs.markChronicleSeen("b");
    expect(calls).toBe(1);
    await t.prefs.idle();
    expect(t.log.filter((l) => l.startsWith("set"))).toHaveLength(2);
  });

  it("modification AVANT la fin de la lecture : rien n'est écrit avant d'avoir lu, puis elle est rejouée par-dessus", async () => {
    const t = setup({ [PREFS_KEY]: '{"seenChronicleIds":["ancien"],"notifBannerDismissed":true}' });
    let open: () => void = () => undefined;
    t.control.readGate = new Promise<void>((resolve) => {
      open = resolve;
    });
    const loading = t.prefs.load();
    t.prefs.markChronicleSeen("nouveau");
    t.prefs.update({ notifPermissionAsked: true });
    expect(t.prefs.get()).toEqual({ seenChronicleIds: ["nouveau"], notifPermissionAsked: true, notifBannerDismissed: false, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART });
    await Promise.resolve();
    expect(t.log.some((l) => l.startsWith("set"))).toBe(false);
    open();
    await loading;
    await t.prefs.idle();
    const expected: Prefs = { seenChronicleIds: ["ancien", "nouveau"], notifPermissionAsked: true, notifBannerDismissed: true, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART };
    expect(t.prefs.get()).toEqual(expected);
    expect(stored(t)).toEqual(expected);
  });

  it("remise à zéro de la partie : seule la mémoire de la demande de permission survit", async () => {
    const t = setup({ [PREFS_KEY]: '{"seenChronicleIds":["a","b"],"notifPermissionAsked":true,"notifBannerDismissed":true}' });
    await t.prefs.load();
    t.prefs.resetForNewGame();
    await t.prefs.idle();
    expect(stored(t)).toEqual({ seenChronicleIds: [], notifPermissionAsked: true, notifBannerDismissed: false, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART });
  });

  it("écriture impossible : pas d'exception, l'état reste en mémoire, l'écriture suivante réessaie", async () => {
    const t = setup();
    await t.prefs.load();
    t.control.failWrite = true;
    expect(() => t.prefs.markChronicleSeen("a")).not.toThrow();
    await t.prefs.idle();
    expect(t.prefs.get().seenChronicleIds).toEqual(["a"]);
    expect(t.prefs.getWriteError()).toBeInstanceOf(Error);
    expect(t.warnings).toEqual(["Préférences : écriture impossible"]);
    t.control.failWrite = false;
    t.prefs.markChronicleSeen("b");
    await t.prefs.idle();
    expect(t.prefs.getWriteError()).toBeNull();
    expect(stored(t)).toEqual({ seenChronicleIds: ["a", "b"], notifPermissionAsked: false, notifBannerDismissed: false, chestAnimation: true, sound: true, fastMissions: false, art: DEFAULT_ART });
  });

  it("un abonné qui lève ne casse ni les autres ni la modification", async () => {
    const t = setup();
    await t.prefs.load();
    let calls = 0;
    t.prefs.subscribe(() => {
      throw new Error("abonné défaillant");
    });
    t.prefs.subscribe(() => {
      calls += 1;
    });
    expect(() => t.prefs.update({ notifBannerDismissed: true })).not.toThrow();
    expect(calls).toBe(1);
  });
});

describe("ouverture animée des coffres", () => {
  it("active par défaut ; le réglage survit à l'enregistrement et à une nouvelle partie", () => {
    expect(parsePrefs("{}").chestAnimation).toBe(true);
    expect(parsePrefs('{"chestAnimation":"non"}').chestAnimation).toBe(true);
    const off = applyPrefsPatch(DEFAULT_PREFS, { chestAnimation: false });
    expect(parsePrefs(serializePrefs(off)).chestAnimation).toBe(false);
    expect(prefsForNewGame(off).chestAnimation).toBe(false);
  });
});

describe("sons et missions rapides", () => {
  it("sons actifs et missions à durée normale par défaut, même si le champ est mal typé", () => {
    expect(parsePrefs("{}")).toMatchObject({ sound: true, fastMissions: false, art: DEFAULT_ART });
    expect(parsePrefs('{"sound":"non","fastMissions":"oui"}')).toMatchObject({ sound: true, fastMissions: false, art: DEFAULT_ART });
  });

  it("les deux réglages survivent à l'enregistrement et à une nouvelle partie", () => {
    const changed = applyPrefsPatch(DEFAULT_PREFS, { sound: false, fastMissions: true });
    expect(parsePrefs(serializePrefs(changed))).toMatchObject({ sound: false, fastMissions: true });
    expect(prefsForNewGame(changed)).toMatchObject({ sound: false, fastMissions: true });
  });

  it("chacun se change seul, et rien ne bouge quand la valeur est la même", () => {
    const muted = applyPrefsPatch(DEFAULT_PREFS, { sound: false });
    expect(muted).toEqual({ ...DEFAULT_PREFS, sound: false });
    expect(applyPrefsPatch(muted, { sound: false, fastMissions: false })).toBe(muted);
  });
});

describe("illustrations", () => {
  it("paquet « papier », aucun choix particulier, par défaut et pour toute valeur abîmée", () => {
    expect(DEFAULT_PREFS.art).toEqual({ pack: "papier", picks: {} });
    for (const art of ["songe", null, 3, [], { pack: "aquarelle" }, { pack: 1, picks: "x" }, { picks: ["encre"] }]) {
      expect(parsePrefs(JSON.stringify({ art })).art).toEqual(DEFAULT_ART);
    }
  });

  it("chaque choix est repris ou écarté indépendamment des autres", () => {
    const raw = '{"art":{"pack":"songe","picks":{"hero:pierre":"encre","foe:troll":"aquarelle","frame":"vitrail","n_importe":"encre","__proto__":"encre","scene:ravin":"songe"}}}';
    expect(parsePrefs(raw).art).toEqual({ pack: "songe", picks: { "hero:pierre": "encre", frame: "vitrail" } });
  });

  it("changer de paquet efface les choix particuliers ; un choix se retire avec null", async () => {
    const t = setup();
    await t.prefs.load();
    t.prefs.setArtPick("hero:pierre", "encre");
    t.prefs.setArtPick("frame", "vitrail");
    t.prefs.setArtPick("frame", null);
    await t.prefs.idle();
    expect(t.prefs.get().art).toEqual({ pack: "papier", picks: { "hero:pierre": "encre" } });
    expect((await t.make().load()).art).toEqual(t.prefs.get().art);
    t.prefs.setArtPack("figurine");
    expect(t.prefs.get().art).toEqual({ pack: "figurine", picks: {} });
  });

  it("même référence tant que les illustrations ne changent pas, même quand un autre réglage change", async () => {
    const t = setup();
    await t.prefs.load();
    const before = t.prefs.get();
    t.prefs.setArtPack("papier");
    t.prefs.setArtPick("n_importe", "encre");
    expect(t.prefs.get()).toBe(before);
    t.prefs.update({ sound: false });
    expect(t.prefs.get()).not.toBe(before);
    expect(t.prefs.get().art).toBe(before.art);
  });

  it("choisies avant la fin de la lecture, elles s'ajoutent à ce qui était enregistré", async () => {
    const t = setup({ [PREFS_KEY]: '{"art":{"pack":"songe","picks":{"frame":"encre"}}}' });
    t.prefs.setArtPick("hero:pierre", "vitrail");
    await t.prefs.load();
    expect(t.prefs.get().art).toEqual({ pack: "songe", picks: { frame: "encre", "hero:pierre": "vitrail" } });
  });

  it("survivent à une nouvelle partie", () => {
    const changed = applyPrefsPatch(DEFAULT_PREFS, { art: { pack: "encre", picks: { backdrop: "songe" } } });
    expect(prefsForNewGame(changed).art).toBe(changed.art);
  });
});
