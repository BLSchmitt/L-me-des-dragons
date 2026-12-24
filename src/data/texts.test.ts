// Les textes affichés du contenu réel : typographie, longueurs, noms propres, et ce qui ne doit pas être éventé.
import { resultText, splitParagraphs } from "../game/engine";
import { CHRONICLES, CONTRACTS, INVENTED, ITEMS, STORY_MISSIONS, content } from "./index";

// Module de node, typé à la main : le projet ne charge pas les types de node.
declare const require: (name: string) => unknown;
const { createHash } = require("crypto") as { createHash(name: string): { update(text: string): { digest(format: "hex"): string } } };

/** Champs que le joueur peut lire. Les ids, les notes `origin` et les mots-clés techniques n'en sont pas. */
const DISPLAYED_KEYS = ["name", "title", "description", "text", "hint", "prompt", "label", "intro", "successText", "failureText", "resultText", "unitName"];

/** Tous les textes AFFICHÉS, avec leur chemin. */
function displayedTexts(value: unknown, path = "", key = "", out: [string, string][] = []): [string, string][] {
  if (typeof value === "string") {
    if (DISPLAYED_KEYS.includes(key)) out.push([path, value]);
  } else if (Array.isArray(value)) value.forEach((item, index) => displayedTexts(item, `${path}[${index}]`, key, out));
  else if (value !== null && typeof value === "object") {
    for (const [childKey, child] of Object.entries(value)) if (childKey !== "origin") displayedTexts(child, path === "" ? childKey : `${path}.${childKey}`, childKey, out);
  }
  return out;
}
/** Toutes les chaînes d'une valeur, notes de provenance comprises : le dépôt est public. */
function allStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => allStrings(item, out));
  else if (value !== null && typeof value === "object") Object.values(value).forEach((child) => allStrings(child, out));
  return out;
}
const words = (text: string) => text.split(/[\s\u00A0]+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
const sentences = (text: string) => (text.match(/[.!?](?=[\s\u00A0]|$)/g) ?? []).length;

const SHOWN = displayedTexts(content);
const EVERYTHING = [...allStrings(content), ...allStrings(INVENTED)];
const hits = (pattern: RegExp, texts: [string, string][] = SHOWN) => texts.filter(([, text]) => pattern.test(text)).map(([path]) => path);

describe("typographie", () => {
  /** Fautes d'espacement : espace insécable obligatoire avant ? ! ; : et à l'intérieur des guillemets. */
  function faults(text: string): string[] {
    const found: string[] = [];
    if (/(?<![\u00A0?!])[?!;:]/.test(text)) found.push("signe double sans espace insécable");
    if (/(?<!\u00A0)»|«(?!\u00A0)/.test(text)) found.push("guillemet sans espace insécable");
    if ((text.match(/«/g) ?? []).length !== (text.match(/»/g) ?? []).length) found.push("guillemets non appariés");
    if (/["“”’‘]|\.\.\./.test(text)) found.push("guillemet droit, apostrophe courbe ou points de suspension tapés");
    if (text !== text.trim() || / {2,}/.test(text)) found.push("espace en trop");
    return found;
  }

  it("le contrôle voit les fautes (témoins)", () => {
    for (const bad of ["Que faire ?", "Que faire?", "« Essai »", " Deux  espaces", "l’eau", "Ah..."]) expect(faults(bad)).not.toEqual([]);
    for (const good of ["Que faire\u00A0?", "Quoi\u00A0?!", "Le «\u00A0oui\u00A0»\u00A0: bravo\u00A0!"]) expect(faults(good)).toEqual([]);
  });

  it("aucune faute dans les textes affichés, rencontres et approches comprises", () => {
    const paths = SHOWN.map(([path]) => path);
    expect(paths).toEqual(expect.arrayContaining(["heroes.gnoll.description", "missions.pont_peage.encounter.text", "missions.pont_peage.encounter.options[2].resultText", "missions.bandits_ravin.choice.options[2].label", "abilities.fleche_unique.description"]));
    expect(SHOWN.flatMap(([path, text]) => faults(text).map((fault) => `${path} : ${fault}`))).toEqual([]);
  });
});

describe("longueurs et voix", () => {
  const check = (what: string, n: number, min: number, max: number) => {
    if (n < min || n > max) throw new Error(`${what} : ${n} (attendu : ${min} à ${max})`);
  };

  it("chroniques : 45 à 95 mots, première phrase courte, troisième personne", () => {
    for (const { id, text } of CHRONICLES) {
      check(id, words(text), 45, 95);
      const [first, ...rest] = splitParagraphs(text);
      check(`${id}, première phrase`, words(first), 1, 12);
      expect(first.endsWith(".")).toBe(true);
      expect(rest.length).toBeGreaterThanOrEqual(1);
      expect([id, /(^|[\s\u00A0'])(je|j|tu|t|te|toi|vous|nous|mon|ma|mes|ton|ta|tes)([\s\u00A0']|$)/i.test(text)]).toEqual([id, false]);
    }
  });

  it("missions, objets, héros et capacités : des descriptions courtes", () => {
    for (const m of CONTRACTS) check(m.id, words(m.description), 10, 45);
    for (const m of STORY_MISSIONS) check(m.id, words(m.description), 8, 25);
    for (const i of ITEMS) check(i.id, words(i.description), 4, 16);
    for (const h of Object.values(content.heroes)) check(h.id, words(h.description), 15, 40);
    for (const a of Object.values(content.abilities)) check(a.id, words(a.description), 5, 25);
  });

  it("noms : courts, sans point final, tous différents", () => {
    const names = [...Object.values(content.missions).map((m) => m.name), ...ITEMS.map((i) => i.name), ...CHRONICLES.map((c) => c.title)];
    for (const name of names) {
      check(name, name.length, 3, 32);
      expect(/[.!?]$/.test(name)).toBe(false);
    }
    expect(new Set(names).size).toBe(names.length);
    const abilities = Object.values(content.abilities).map((a) => a.name);
    expect(new Set(abilities).size).toBe(abilities.length);
  });

  it("chapitres : introduction de 2 à 4 phrases, réussite de 1 à 3 petits paragraphes, échec de 1 ou 2 phrases ; « je » au premier seulement", () => {
    const FIRST = /(^|[\s\u00A0'])(je|j|moi|mon|ma|mes)([\s\u00A0']|$)/i;
    for (const m of STORY_MISSIONS) {
      check(`${m.id}, introduction`, sentences(m.intro!), 2, 4);
      check(`${m.id}, introduction (mots)`, words(m.intro!), 20, 80);
      check(`${m.id}, échec`, sentences(m.failureText!), 1, 2);
      for (const text of [resultText(m, null, "success")!, ...(m.choice?.options ?? []).flatMap((o) => o.resultText ?? [])]) {
        check(`${m.id}, réussite`, splitParagraphs(text).length, 1, 3);
        for (const paragraph of splitParagraphs(text)) check(`${m.id}, paragraphe`, words(paragraph), 3, 60);
      }
      expect([m.id, FIRST.test(m.intro! + " " + m.successText!)]).toEqual([m.id, m.id === "pierre_01_serment"]);
    }
  });

  it("rencontres : un texte de 30 à 80 mots, des choix d'un coup d'œil", () => {
    for (const { encounter } of Object.values(content.missions)) {
      if (!encounter) continue;
      check(encounter.heroId, words(encounter.text), 30, 80);
      for (const option of encounter.options) {
        check(`${encounter.heroId}/${option.id}, libellé`, words(option.label), 1, 3);
        check(`${encounter.heroId}/${option.id}, description`, words(option.description), 5, 16);
        check(`${encounter.heroId}/${option.id}, suite`, words(option.resultText), 8, 40);
      }
    }
  });
});

describe("rien n'est éventé, rien n'est mal nommé", () => {
  it("noms provisoires du livre : absents partout, notes et registre compris", () => {
    const FORBIDDEN = /\bshar\b|\bavall?[ao]n\b|\bavalien(ne)?s?\b|\bagalon\b|\bavgalon\b/i;
    expect(FORBIDDEN.test("Les plaines d'Avalan")).toBe(true);
    expect(EVERYTHING.filter((text) => FORBIDDEN.test(text))).toEqual([]);
    expect(EVERYTHING.filter((text) => /déesse(?! de la nuit)/i.test(text))).toEqual([]);
    expect(hits(/telenore|plaines? d['e]|culte des (nuits|ombres)|offici[eè]r/i)).toEqual([]);
  });

  it("un nom réservé à la suite n'apparaît nulle part (il n'est pas écrit ici, seulement son empreinte)", () => {
    const RESERVED = "29a8f6eb938c2230842b9cb1c6f13b13dc1343f467ff4f309dc3860205c59e3e";
    const digest = (word: string) => createHash("sha256").update(word).digest("hex");
    const ids = [content.heroes, content.items, content.missions, content.chronicles, content.abilities].flatMap((table) => Object.keys(table));
    const seen = new Set([...EVERYTHING, ...ids].flatMap((text) => text.match(/\p{L}+/gu) ?? []).map((word) => word.toLowerCase()));
    expect(seen.size).toBeGreaterThan(1000);
    expect([...seen].filter((word) => digest(word) === RESERVED)).toEqual([]);
  });

  it("l'inconnue reste une inconnue ; la sœur de la Chamane n'est dite que dans sa fiche ; le culte n'a pas de chef connu", () => {
    expect(EVERYTHING.filter((text) => /druid|survol|planait|au-dessus des nuages|lancebo/i.test(text))).toEqual([]);
    expect(EVERYTHING.filter((text) => /esprit de (la|sa) sœur|(chef|maître|tête) du culte/i.test(text))).toEqual([]);
    expect(hits(/(?<!frères et )s(œ|oe)ur|jumelle/i)).toEqual(["chronicles.chr_deux_soeurs.title", "chronicles.chr_deux_soeurs.text"]);
  });

  it("la bénédiction dépend du choix : ni le chapitre 5 ni les fiches ne disent que Pierre voit dans le noir", () => {
    const { successText } = content.missions.pierre_05_batisseur;
    for (const text of [successText!, ...CHRONICLES.map((c) => c.text)]) expect(/l'obscurité s'ouvre|voir un peu dans le noir/.test(text)).toBe(false);
  });

  it("graphies du livre", () => {
    const SPELLINGS: [RegExp, string][] = [
      [/rusta\s?kuchek/gi, "RustaKuchek"], [/luna\s?splendida/gi, "Lunasplendida"], [/obscura\s?luna/gi, "Obscuraluna"], [/eleniusos/gi, "Eleniusos"],
      [/z[ée]krom/gi, "Zékrom"], [/route des messagers/gi, "route des Messagers"], [/dieu des tempêtes?/gi, "Dieu des tempêtes"],
    ];
    for (const [pattern, spelling] of SPELLINGS) {
      const found = SHOWN.flatMap(([, text]) => text.match(pattern) ?? []);
      expect([...new Set(found)]).toEqual([spelling]);
    }
  });

  it("noms propres : liste blanche des mots à majuscule au milieu d'une phrase", () => {
    // Un nom du livre absent de cette liste ne peut pas entrer dans un texte du jeu sans faire échouer ce test.
    const PROPER = [
      "Aldric", "Bleues", "Bâtisseur", "Chamane", "Champion", "Charpentier", "Dieu", "Eleniusos", "Faustine", "Fioles", "Gnoll", "Grands", "Lothaire", "Lunasplendida",
      "Messagers", "Obscuraluna", "Pierre", "Prince", "RustaKuchek", "Tempête", "Ulbear", "Yeux", "Ysaline", "Zékrom", "Épée",
      "Force", "Agilité", "Magie", "Meneur", "Bénédiction", // les mots du jeu
    ];
    const strangers = new Set<string>();
    const seen = new Set<string>();
    for (const [path, text] of SHOWN) {
      for (const match of text.matchAll(/\p{Lu}\p{L}*/gu)) {
        if (/\p{L}$/u.test(text.slice(0, match.index))) continue;
        seen.add(match[0]);
        const before = text.slice(0, match.index);
        const opening = before === "" || /\n$/.test(before) || /[.?!«»][\s\u00A0]*$/.test(before);
        if (!opening && !PROPER.includes(match[0])) strangers.add(`${path} : ${match[0]}`);
      }
    }
    expect([...strangers]).toEqual([]);
    expect(PROPER.filter((word) => !seen.has(word))).toEqual([]);
  });

  it("le registre parle avec les mots du jeu : « Bijou », « mission » (jamais « accessoire » ni « contrat »)", () => {
    expect(INVENTED.filter((e) => /accessoire|contrat/i.test(e.quoi + e.pourquoi)).map((e) => e.ref)).toEqual([]);
  });
});
