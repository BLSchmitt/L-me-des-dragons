// Les missions secondaires (kind "contrat"). Du niveau 1 au niveau 7, dans l'ordre des niveaux.
//   - Une mission se fait UNE fois. Chacune a son intérêt : un objet, un bataillon débloqué, une rencontre.
//   - `repeatable` : les ennemis à profusion (gnolls, golems) et les autels de Pierre se refont à volonté.
//   - `requiredHeroId` : mission propre à un héros ; elle n'apparaît que s'il est dans l'équipe.
// Difficulté, XP, or et durée viennent de `missionNumbers` ; les approches, de `campApproach` et
// `otherWay` (src/data/balance.ts). Rien n'est chiffré ici, sauf ce qui est propre à chaque approche.
// Une APPROCHE change ce que la mission demande (`asks` : une caractéristique, ou deux avec la part de la
// seconde), son risque, sa durée, son or et les blessures (`hp`) :
//   - la première est celle de la mission elle-même : rapide, bien payée, et l'on y prend des coups ;
//   - la prudente est plus sûre et blesse moins, mais elle est plus longue, et souvent moins payée ;
//   - une approche de Meneur vaut par les bataillons qu'on emmène ;
//   - `byOath("marteau")` : une approche ouverte par la voie de Pierre. Dans une mission où il n'est pas
//     obligatoire, elle tient à ce qu'il a appris aux siens, et marche donc sans lui.
// TEXTES DE FIN : une ou deux phrases courtes, sous les blessures. Toute mission a son échec (`failureText`) ; une mission
// unique a sa réussite (`successText`) ou une rencontre ; une répétable n'en a pas, on la lirait trop souvent. Comme
// aux chapitres, ces phrases restent vraies quelles que soient l'approche et l'équipe.
// Les missions s'ouvrent peu à peu avec les chapitres de Pierre (`requires`). Au départ : le camp des gnolls du
// ravin et les épées sans solde.
// Les bataillons viennent dans l'ordre : fantassins, puis archers, puis mages.
// Les ids (missions et options) sont des clés de sauvegarde : ne jamais les renommer.
// `locationId` désigne la chronique de catégorie « lieu » de src/data/chronicles.ts.
// `origin` = page du livre relue pour écrire le texte, ou ce qui est inventé.
import { all, succeeded } from "../game/conditions";
import { ChoiceDef, MissionDef, SceneDef } from "../game/types";
import { asks, campApproach, missionNumbers, otherWay } from "./balance";
import { ENCOUNTERS } from "./encounters";
import { PLAYED, byOath } from "./oaths";

/** Les décors des missions. L'écran choisit l'image d'après l'id ; le nom sert au lecteur d'écran. */
export const SCENES: SceneDef[] = [
  { id: "ravin", name: "Le ravin", origin: { invente: "Décor de jeu du lot « Équipes » : il illustre la mission « Le camp des gnolls » (p. 10)." } },
  { id: "sable", name: "Les sables", origin: { invente: "Décor de jeu du lot « Équipes » : il illustre la mission « Les golems de sable » (p. 17), que le livre situe dans les plaines." } },
  { id: "ruines", name: "Les ruines", origin: { invente: "Décor de jeu du lot « Équipes » : il illustre la mission « Le troll des ruines » (p. 11)." } },
  { id: "ville", name: "La ville", origin: { invente: "Décor de jeu du lot « Équipes » : il illustre la mission « Les assassins de la secte » (p. 10)." } },
  { id: "clairiere", name: "La clairière", origin: { invente: "Décor de jeu du lot « Équipes » : il illustre la mission « Rituel dans la clairière » (p. 20)." } },
  { id: "oasis", name: "Le point d'eau", origin: { invente: "Décor de jeu du lot « Équipes » : il illustre la mission « D'un point d'eau à l'autre » (p. 22), que le livre situe en forêt." } },
  // Jalon 2 : l'histoire de Pierre
  { id: "temple_tempete", name: "Le temple sous l'orage", origin: { invente: "Décor de jeu du Jalon 2 : il illustre le chapitre « Le serment sous l'orage » (p. 6-7) et la mission « Un millier d'autels »." } },
  { id: "montagnes", name: "Les montagnes", origin: { invente: "Décor de jeu du Jalon 2 : il illustre les chapitres « Franchir l'infranchissable » (p. 7-9) et « Les deux grolls » (p. 53-54)." } },
  { id: "temple_nuit", name: "Le temple de la nuit", origin: { invente: "Décor de jeu du Jalon 2 : il illustre le chapitre « Le Bâtisseur » (p. 12)." } },
];

/** Places d'une équipe : seul, à deux avec des troupes, ou à trois. */
const SOLO = { heroSlots: 1, troopSlots: 0, consumableSlots: 1 };
const DUO = { heroSlots: 2, troopSlots: 0, consumableSlots: 2 };
const SQUAD = { heroSlots: 2, troopSlots: 2, consumableSlots: 2 };
const WARBAND = { heroSlots: 3, troopSlots: 3, consumableSlots: 2 };

/** Les trois approches d'un camp de gnolls : l'assaut et l'encerclement ont chacun leur butin rare. */
function gnollCamp(level: number, loot: { front: string; encercler: string }): ChoiceDef {
  const front = campApproach(level, "front");
  const night = campApproach(level, "nuit");
  const ring = campApproach(level, "encercler");
  return {
    prompt: "Comment aborder le camp\u00A0?",
    options: [
      { id: "front", label: "Attaquer de front", ...front, rewards: { ...front.rewards, itemReward: loot.front } },
      { id: "nuit", label: "Attaquer de nuit", ...night },
      { id: "encercler", label: "Encercler le camp", ...ring, rewards: { ...ring.rewards, itemReward: loot.encercler } },
    ],
  };
}

const RAVINE_RING = campApproach(1, "encercler");

/**
 * Dureté des missions à plusieurs approches (1 = un héros du niveau de la mission, dans sa spécialité).
 * STAFF et STATUE sont basses : leur première voie, patiente, demande la Magie.
 */
const GOLEMS = 1.3;
const BRIDGE = 1.2;
const TROLL = 1.2;
const TRACKS = 1.1;
const HUNT = 0.8;
const ALTARS = 0.85;
const COMPANY = 1.2;
const SECT = 0.85;
const STAFF = 0.45;
const STATUE = 0.75;
const RITUAL = 1.8;
const CLAN = 0.85;
const TIDE = 1.4;
const FIRE = 1.1;
const OGRES = 2.2;

export const CONTRACTS: MissionDef[] = [
  // ---------- Niveau 1 ----------
  {
    id: "bandits_ravin",
    kind: "contrat",
    repeatable: true,
    ...missionNumbers(1, "repetable"),
    ...asks("force", "agilite", 0.2),
    name: "Le camp des gnolls",
    description:
      "Un camp de bandits gnolls s'est installé près du ravin, sur la route des Messagers. Il faut le mettre en déroute.",
    locationId: "lieu_route_des_messagers",
    ...SQUAD,
    traits: ["nombreux"],
    foe: "gnolls",
    scene: "ravin",
    itemReward: "armure_cuir",
    choice: {
      prompt: "Comment aborder le camp des gnolls\u00A0?",
      options: [
        {
          id: "front",
          label: "Attaquer de front",
          ...campApproach(1, "front"),
          origin: { invente: "Alternative de jeu : le livre ne raconte que l'attaque de nuit, pendant la tempête (p. 10)." },
        },
        { id: "nuit", label: "Attaquer de nuit", ...campApproach(1, "nuit") },
        {
          id: "encercler",
          label: "Encercler le camp",
          ...RAVINE_RING,
          rewards: { ...RAVINE_RING.rewards, itemReward: "sifflet_en_os" },
          origin: { invente: "Alternative de jeu : une approche pour le Meneur et ses bataillons ; le livre ne raconte que l'attaque de nuit (p. 10)." },
        },
      ],
    },
    failureText: "Les gnolls gardent le camp, et l'odeur aussi. On repart avec des puces.",
    origin: { livre: 10 },
  },
  {
    id: "epees_sans_solde",
    kind: "contrat",
    ...missionNumbers(1, "secondaire"),
    stat: "force",
    name: "Des épées sans solde",
    description:
      "Une troupe de fantassins sans employeur a pris ses aises à l'auberge, et ne paie plus rien. Il faut les en sortir. Ils cherchent surtout quelqu'un à suivre.",
    ...SOLO,
    traits: [],
    foe: "soudards",
    scene: "ville",
    choice: {
      prompt: "Comment vider l'auberge\u00A0?",
      options: [
        { id: "bras_de_fer", label: "Les défier au bras de fer" },
        { id: "embaucher", label: "Leur proposer du travail", ...otherWay(1, "secondaire", 1, { ...asks("meneur"), hardness: 0.2, time: 1.5, gold: 1.5, hp: 0.4 }) },
      ],
    },
    successText: "Le plus grand paie l'ardoise de tout le monde. Au matin, ils attendent dehors, en rang, à peu près droits.",
    failureText: "Les fantassins commandent une autre tournée, et la font mettre sur l'ardoise du visiteur.",
    origin: { invente: "Mission du lot « Compagnons » : elle débloque les fantassins. Absente du livre." },
  },

  // ---------- Niveau 2 ----------
  {
    id: "golems_de_sable",
    kind: "contrat",
    repeatable: true,
    ...missionNumbers(2, "repetable", GOLEMS),
    ...asks("force", "agilite", 0.2),
    name: "Les golems de sable",
    description:
      "La pluie a quitté la plaine, et d'énormes golems de sable se sont levés. Ils se dirigent vers les humains. L'eau les ramollit, la lame fait le reste\u00A0: gare à ne pas vider sa gourde en chemin.",
    locationId: "lieu_plaines",
    requires: succeeded("pierre_02_montagnes"),
    ...SQUAD,
    traits: ["solide"],
    foe: "golem",
    scene: "sable",
    itemReward: "dent_de_golem",
    choice: {
      prompt: "Par quoi commencer\u00A0?",
      options: [
        { id: "lame", label: "Frapper d'abord", hpFactor: 1.2 },
        {
          id: "gourdes",
          label: "Vider les gourdes",
          ...otherWay(2, "repetable", GOLEMS, { ...asks("agilite", "force", 0.3), hardness: 0.4, time: 2, gold: 0.6, hp: 0.5 }),
        },
      ],
    },
    failureText: "Les golems passent sans se presser. On retrouvera du sable dans les bottes jusqu'au printemps.",
    origin: { livre: 17 },
  },
  {
    id: "pont_peage",
    kind: "contrat",
    ...missionNumbers(2, "secondaire", BRIDGE),
    ...asks("force", "agilite", 0.2),
    name: "Le pont à péage",
    description:
      "Un seigneur ruiné a posté des hommes d'armes sur le vieux pont. Ils réclament une pièce par botte. Les charrettes font demi-tour, et le marché se vide.",
    requires: succeeded("pierre_02_montagnes"),
    ...SQUAD,
    traits: [],
    foe: "soudards",
    scene: "ravin",
    choice: {
      prompt: "Comment passer le pont\u00A0?",
      options: [
        { id: "duel", label: "Défier leur meilleure lame", hpFactor: 1.2 },
        { id: "gue", label: "Les prendre à revers par le gué", ...otherWay(2, "secondaire", BRIDGE, { ...asks("agilite", "force", 0.3), hardness: 0.4, time: 2, hp: 0.5 }) },
      ],
    },
    encounter: ENCOUNTERS.mercenaire,
    failureText: "Le pont tient bon, ses gardiens aussi. Ce sera deux pièces par botte, maintenant\u00A0: une pour le dérangement.",
    origin: { invente: "Mission du lot « Compagnons » : elle fait rencontrer Aldric. Absente du livre." },
  },

  // ---------- Niveau 3 ----------
  {
    id: "troll_montagne",
    kind: "contrat",
    ...missionNumbers(3, "secondaire", TROLL),
    ...asks("force", "agilite", 0.2),
    name: "Le troll des ruines",
    description:
      "À côté du village de RustaKuchek, un troll des montagnes dort derrière les ruines d'un ancien temple de Zékrom. S'il se réveille, il faudra le renvoyer à ses rêves.",
    locationId: "lieu_rustakuchek",
    requires: succeeded("pierre_03_butin"),
    ...SQUAD,
    traits: ["solide", "montagne"],
    foe: "troll",
    scene: "ruines",
    itemReward: "totem_tempete",
    choice: {
      prompt: "Que faire du troll\u00A0?",
      options: [
        { id: "cogner", label: "Cogner avant qu'il s'éveille", hpFactor: 1.3 },
        { id: "filet", label: "Tendre un filet entre les ruines", origin: PLAYED, ...otherWay(3, "secondaire", TROLL, { ...asks("agilite", "force", 0.3), hardness: 0.6, time: 1.8, hp: 0.6 }) },
        { id: "berceuse", label: "Lui chanter une berceuse", origin: PLAYED, ...otherWay(3, "secondaire", TROLL, { ...asks("magie", "meneur", 0.3), hardness: 0.35, time: 2, hp: 0.4 }) },
      ],
    },
    successText: "Le troll ronfle de nouveau, la joue sur un bloc de l'ancien temple. Au village, on parlera bas jusqu'à dimanche.",
    failureText: "Le troll s'est réveillé du mauvais pied, et c'est un grand pied. On repassera quand il ronflera.",
    origin: { livre: 11 },
  },
  {
    id: "gnolls_crete",
    kind: "contrat",
    repeatable: true,
    ...missionNumbers(3, "repetable"),
    ...asks("force", "agilite", 0.2),
    name: "Les gnolls de la crête",
    description:
      "Encore des gnolls, plus haut et mieux armés. Leurs tentes tiennent sur une crête où ne monte qu'un seul sentier. Ils le surveillent, sauf aux heures des repas.",
    requires: succeeded("pierre_03_butin"),
    ...SQUAD,
    traits: ["nombreux", "montagne"],
    foe: "gnolls",
    scene: "montagnes",
    choice: gnollCamp(3, { front: "cotte_de_mailles", encercler: "banniere_rapiecee" }),
    failureText: "Les gnolls ont tout fait rouler dans la pente\u00A0: des cailloux, des marmites, et le repas du soir.",
    origin: { invente: "Mission du lot « Compagnons » : un autre camp de gnolls, comme celui du ravin (p. 10)." },
  },
  {
    id: "chasseurs_affames",
    kind: "contrat",
    ...missionNumbers(3, "secondaire", HUNT),
    stat: "agilite",
    name: "La battue",
    description:
      "Des loups ont chassé tout le gibier, et les archers d'un hameau rentrent les mains vides. Ils suivront volontiers qui les aidera à reprendre leur forêt avant l'hiver.",
    requires: all(succeeded("pierre_03_butin"), succeeded("epees_sans_solde")),
    ...SQUAD,
    traits: ["furtif"],
    foe: "loups",
    scene: "clairiere",
    itemReward: "cor_de_chasse",
    choice: {
      prompt: "Comment mener la battue\u00A0?",
      options: [
        { id: "affut", label: "Attendre à l'affût" },
        { id: "rabattre", label: "Rabattre la meute au cor", ...otherWay(3, "secondaire", HUNT, { ...asks("meneur", "agilite", 0.3), hardness: 1.3, time: 0.75, hp: 1.5 }) },
      ],
    },
    successText: "La meute a passé la rivière. Le soir, le hameau mange chaud, et les archers demandent quand on repart.",
    failureText: "La meute a fait le tour et mangé le casse-croûte. Le hameau dînera encore de soupe claire.",
    origin: { invente: "Mission du lot « Compagnons » : elle débloque les archers-chasseurs. Absente du livre." },
  },
  {
    id: "pistes_effacees",
    kind: "contrat",
    ...missionNumbers(3, "secondaire", TRACKS),
    stat: "agilite",
    name: "Les pistes effacées",
    description:
      "Une caravane a disparu entre deux villages. Les traces commencent bien, puis s'arrêtent net, comme balayées. Quelqu'un ne veut pas qu'on la retrouve.",
    requires: succeeded("pierre_03_butin"),
    ...DUO,
    traits: ["furtif"],
    foe: "brume",
    scene: "clairiere",
    choice: {
      prompt: "Comment suivre la piste\u00A0?",
      options: [
        { id: "suivre", label: "Chercher chaque trace" },
        { id: "pluie", label: "Laisser la pluie laver la terre", ...otherWay(3, "secondaire", TRACKS, { ...asks("magie", "agilite", 0.3), hardness: 0.2, time: 2, hp: 0.5 }) },
      ],
    },
    encounter: ENCOUNTERS.eclaireuse,
    failureText: "Au soir, la piste ramène à son point de départ. Quelqu'un, quelque part, doit bien rire.",
    origin: { invente: "Mission du lot « Compagnons » : elle fait rencontrer Ysaline. Absente du livre." },
  },
  {
    id: "mille_autels",
    kind: "contrat",
    repeatable: true,
    ...missionNumbers(3, "repetable", ALTARS),
    ...asks("force", "agilite", 0.2),
    name: "Un millier d'autels",
    description:
      "À la lisière d'un village, un tas de roche que personne ne s'explique plus. Pierre sait ce que c'est\u00A0: il pose son sac, et relève un autel de Zékrom.",
    locationId: "lieu_rustakuchek",
    requiredHeroId: "pierre",
    requires: succeeded("pierre_04_rustakuchek"),
    ...SOLO,
    traits: [],
    foe: "chantier",
    scene: "temple_tempete",
    choice: {
      prompt: "Quel autel, cette fois\u00A0?",
      options: [
        { id: "murs", label: "Un gros, vite monté", hpFactor: 1.2 },
        { id: "tailler", label: "Un petit, bien taillé", origin: PLAYED, ...otherWay(3, "repetable", ALTARS, { ...asks("agilite", "force", 0.4), hardness: 0.5, time: 1.8, gold: 0.8, hp: 0.4 }) },
        { id: "d_une_traite", label: "Deux d'un coup, sans dormir", tally: 2, ...byOath("marteau"), ...otherWay(3, "repetable", ALTARS, { ...asks("force"), hardness: 1.1, time: 1, gold: 1.2, hp: 1.6 }) },
        { id: "coiffer", label: "Un autel qui attire la foudre", ...byOath("tempete"), ...otherWay(3, "repetable", ALTARS, { ...asks("magie", "agilite", 0.2), hardness: 0.75, time: 1.2, gold: 1.1, hp: 0.9 }) },
        { id: "fete", label: "Un autel pour tout le village", ...byOath("batisseur"), ...otherWay(3, "repetable", ALTARS, { ...asks("meneur", "force", 0.3), hardness: 0.6, time: 1.6, gold: 1.4, hp: 0.4 }) },
      ],
    },
    failureText: "Tout a tenu debout le temps d'un éternuement. Pierre ramasse ses pierres et relit son plan.",
    origin: { livre: 11 },
  },
  {
    id: "compagnie_perdue",
    kind: "contrat",
    ...missionNumbers(3, "secondaire", COMPANY),
    ...asks("meneur", "force", 0.2),
    name: "La compagnie perdue",
    description:
      "Aldric reconnaît un vieux drapeau à la sortie d'un village\u00A0: sa première compagnie. Ses anciens camarades vivent de pillage. Il veut leur parler avant qu'on les pende.",
    requiredHeroId: "mercenaire",
    requires: succeeded("pierre_03_butin"),
    ...SQUAD,
    traits: ["nombreux"],
    foe: "soudards",
    scene: "sable",
    itemReward: "epee_de_capitaine",
    choice: {
      prompt: "Comment Aldric les aborde-t-il\u00A0?",
      options: [
        { id: "au_garde_a_vous", label: "Leur crier de se mettre en rang" },
        { id: "feu_de_camp", label: "S'asseoir à leur feu", ...otherWay(3, "secondaire", COMPANY, { ...asks("meneur", "agilite", 0.4), hardness: 0.55, time: 2, hp: 0.4 }) },
        { id: "drapeau", label: "Reprendre le drapeau de force", ...otherWay(3, "secondaire", COMPANY, { ...asks("force", "meneur", 0.3), hardness: 1.3, time: 0.75, hp: 1.4 }) },
      ],
    },
    successText: "Aldric les met en rang et les compte. Il en manque six. Les autres jettent leur butin au fossé, et le plus vieux lui rend l'épée du capitaine.",
    failureText: "Ses anciens camarades se souviennent bien d'Aldric, et surtout des corvées. Les cailloux ont volé.",
    origin: { invente: "Mission propre à Aldric, lot « Compagnons ». Absente du livre." },
  },

  // ---------- Niveau 4 ----------
  {
    id: "assassins_secte",
    kind: "contrat",
    ...missionNumbers(4, "secondaire", SECT),
    ...asks("agilite", "force", 0.2),
    name: "Les assassins de la secte",
    description:
      "À Lunasplendida, la capitale, l'ordre règne sans partage. Des assassins y traquent pourtant la Chamane. Ils appartiennent à la secte, pas à la guilde des assassins\u00A0: d'elle, aucun secours à attendre. Il reste à leur tomber dessus.",
    locationId: "lieu_lunasplendida",
    requires: succeeded("pierre_04_rustakuchek"),
    ...SQUAD,
    traits: ["furtif"],
    foe: "assassins",
    scene: "ville",
    itemReward: "poignard_fiole",
    choice: {
      prompt: "Comment les surprendre\u00A0?",
      options: [
        { id: "toits", label: "Les suivre par les toits" },
        {
          id: "porte",
          label: "Enfoncer la porte",
          ...otherWay(4, "secondaire", SECT, { ...asks("force", "agilite", 0.2), hardness: 1.8, time: 0.6, hp: 1.4 }),
          origin: { invente: "Approche de jeu : le livre dit que la troupe des assassins se fait battre (p. 18), sans dire comment." },
        },
      ],
    },
    successText: "Cette nuit, plus personne ne suit la Chamane. Elle a quand même fait deux fois le tour du quartier.",
    failureText: "Les assassins avaient déjà déménagé. Ils ont laissé un mot poli, et un piège sous le paillasson.",
    origin: { livre: 10 },
  },
  {
    id: "cerf_blanc",
    kind: "contrat",
    ...missionNumbers(4, "secondaire"),
    ...asks("agilite", "force", 0.2),
    name: "Le cerf blanc",
    description:
      "Des braconniers ont pris le cerf que le père d'Ysaline a protégé toute sa vie. Ils campent sur la hauteur et ne dorment que d'un œil. Elle n'a pas prévu de les réveiller.",
    requiredHeroId: "eclaireuse",
    requires: succeeded("pierre_04_rustakuchek"),
    ...DUO,
    traits: ["furtif", "montagne"],
    foe: "cerf",
    scene: "montagnes",
    itemReward: "arc_long",
    choice: {
      prompt: "Comment délivrer le cerf\u00A0?",
      options: [
        { id: "corde", label: "Couper la corde sans un bruit" },
        { id: "brume", label: "Attendre la brume", ...otherWay(4, "secondaire", 1, { ...asks("agilite", "magie", 0.4), hardness: 0.6, time: 1.8, hp: 0.5 }) },
        { id: "tapage", label: "Réveiller tout le monde", ...otherWay(4, "secondaire", 1, { ...asks("force", "agilite", 0.3), hardness: 1.3, time: 0.6, hp: 1.4 }) },
      ],
    },
    successText: "Le cerf passe la crête sans un regard en arrière. Ysaline le suit longtemps des yeux, puis décroche d'un poteau le grand arc que les braconniers avaient volé à son père.",
    failureText: "Les braconniers tiennent toujours la corde. En partant, Ysaline a fait signe au cerf d'attendre.",
    origin: { invente: "Mission propre à Ysaline, lot « Compagnons ». Absente du livre." },
  },

  // ---------- Niveau 5 ----------
  {
    id: "culte_ombres",
    kind: "contrat",
    ...missionNumbers(5, "secondaire", RITUAL),
    ...asks("force", "agilite", 0.2),
    name: "Rituel dans la clairière",
    description:
      "Des sectateurs préparent un rituel de sang au cœur de la forêt. Faut-il intervenir\u00A0?",
    locationId: "lieu_clairiere_en_creux",
    requires: succeeded("pierre_05_batisseur"),
    ...WARBAND,
    traits: ["nombreux", "furtif"],
    foe: "cultistes",
    scene: "clairiere",
    itemReward: "fiole_poison",
    choice: {
      prompt: "Le rituel est sur le point de commencer. Que faire\u00A0?",
      options: [
        { id: "intervenir", label: "Intervenir immédiatement", hpFactor: 1.3 },
        { id: "observer", label: "Observer d'abord", ...otherWay(5, "secondaire", RITUAL, { ...asks("agilite", "force", 0.3), hardness: 0.8, time: 2, hp: 0.6 }) },
        // Refuser n'est jamais définitif : aucun héros envoyé, la mission reste disponible.
        { id: "ignorer", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    successText: "Le chant s'arrête au milieu d'un mot, et les torches roulent dans l'herbe. Les capuches détalent par petits groupes, comme elles étaient venues.",
    failureText: "Les capuches étaient plus nombreuses que prévu, et n'aiment pas les curieux. La clairière leur reste.",
    origin: { livre: 20 },
  },
  {
    id: "gnolls_forteresse",
    kind: "contrat",
    repeatable: true,
    ...missionNumbers(5, "repetable"),
    ...asks("force", "agilite", 0.2),
    name: "La forteresse des gnolls",
    description:
      "Les gnolls ont trouvé un fort abandonné et l'ont arrangé à leur goût. Il y a un pont-levis, des guetteurs, et une odeur qui tient lieu de second rempart.",
    requires: succeeded("pierre_05_batisseur"),
    ...WARBAND,
    traits: ["nombreux", "solide"],
    foe: "gnolls",
    scene: "ruines",
    choice: gnollCamp(5, { front: "plastron_du_chef", encercler: "tambour_de_guerre" }),
    failureText: "Le pont-levis est remonté au mauvais moment. Les gnolls saluent depuis le rempart, sans politesse.",
    origin: { invente: "Mission du lot « Compagnons » : un camp de gnolls plus grand que celui du ravin (p. 10)." },
  },
  {
    id: "gnoll_grands_yeux",
    kind: "contrat",
    ...missionNumbers(5, "secondaire"),
    ...asks("agilite", "force", 0.2),
    name: "Le voleur de jambons",
    description:
      "Partout où Pierre s'arrête, un jambon disparaît. Le voleur ne prend rien d'autre, et ses empreintes sont toutes petites. Cette fois, on l'attend.",
    requires: succeeded("pierre_05_batisseur"),
    ...DUO,
    traits: ["furtif"],
    foe: "gnolls",
    scene: "ville",
    choice: {
      prompt: "Comment attraper le voleur\u00A0?",
      options: [
        { id: "poursuivre", label: "Lui courir après" },
        { id: "piege", label: "Construire un piège à jambon", ...otherWay(5, "secondaire", 1, { ...asks("force", "agilite", 0.4), hardness: 0.95, time: 1.5, hp: 0.5 }) },
      ],
    },
    encounter: ENCOUNTERS.gnoll,
    failureText: "Le voleur court toujours, et il manque un jambon de plus. Il a même emporté le torchon.",
    origin: { livre: 10 },
  },
  {
    id: "baton_affame",
    kind: "contrat",
    ...missionNumbers(5, "secondaire", STAFF),
    stat: "magie",
    name: "Le bâton affamé",
    description:
      "Dans un bourg, plus un feu ne prend\u00A0: ni forge, ni four, ni pipe. Au milieu de la place, un bâton planté dans le sol avale chaque flamme et grandit.",
    requires: succeeded("pierre_05_batisseur"),
    ...DUO,
    traits: [],
    foe: "baton",
    scene: "ville",
    choice: {
      prompt: "Comment calmer le bâton\u00A0?",
      options: [
        { id: "nourrir", label: "Le gaver jusqu'à ce qu'il cède" },
        { id: "arracher", label: "L'arracher entre deux bouchées", ...otherWay(5, "secondaire", STAFF, { ...asks("force", "agilite", 0.2), hardness: 2.2, time: 0.75, hp: 1.4 }) },
      ],
    },
    encounter: ENCOUNTERS.apprentie,
    failureText: "Le bâton a encore pris une main de hauteur, puis fait un petit bruit, comme un rot.",
    origin: { invente: "Mission du lot « Compagnons » : elle fait rencontrer Faustine. L'idée d'un objet qui boit la magie vient de l'alchimiste (p. 63)." },
  },
  {
    id: "cercle_mages",
    kind: "contrat",
    ...missionNumbers(5, "secondaire"),
    ...asks("magie", "meneur", 0.2),
    name: "Le cercle des veilleurs",
    description:
      "Sept mages tiennent un sort depuis neuf jours et n'osent plus lâcher. S'ils tombent de sommeil, la colline tombe avec eux. Leurs apprentis cherchent de l'aide.",
    requires: all(succeeded("pierre_05_batisseur"), succeeded("chasseurs_affames")),
    ...SQUAD,
    traits: [],
    foe: "chantier",
    scene: "temple_nuit",
    itemReward: "robe_des_veilleurs",
    choice: {
      prompt: "Comment soulager les veilleurs\u00A0?",
      options: [
        { id: "relayer", label: "Entrer dans le cercle" },
        { id: "etayer", label: "Étayer la colline", ...otherWay(5, "secondaire", 1, { ...asks("force", "agilite", 0.2), hardness: 1, time: 1.5, hp: 0.5 }) },
      ],
    },
    successText: "Le sort s'éteint sans bruit, et sept mages s'endorment debout. Leurs apprentis les couchent, puis demandent s'il reste de la place dans l'équipe.",
    failureText: "La colline a glissé d'un pouce, parce que l'un des mages a bâillé. Le cercle tient, mais tout juste.",
    origin: { invente: "Mission du lot « Compagnons » : elle débloque les apprentis mages. Absente du livre, qui dit que la magie a un contrecoup (p. 68)." },
  },
  {
    id: "statue_voilee",
    kind: "contrat",
    ...missionNumbers(5, "secondaire", STATUE),
    ...asks("magie", "agilite", 0.3),
    name: "La statue voilée",
    description:
      "Le Champion connaît une dernière statue de la déesse de la nuit, cachée sous un drap dans une chapelle de la lune. Il veut la ramener chez elle, sans un bruit et sans une bougie.",
    requiredHeroId: "champion_nuit",
    requires: succeeded("pierre_05_batisseur"),
    ...DUO,
    traits: ["furtif"],
    foe: "statue",
    scene: "temple_nuit",
    itemReward: "lame_de_minuit",
    choice: {
      prompt: "Quand entrer dans la chapelle\u00A0?",
      options: [
        { id: "sans_lune", label: "Attendre une nuit sans lune" },
        { id: "releve", label: "À la relève des gardes", ...otherWay(5, "secondaire", STATUE, { ...asks("agilite", "force", 0.3), hardness: 1.6, time: 0.5, hp: 1.3 }) },
      ],
    },
    successText: "La statue pèse le poids d'un bœuf, et le Champion n'a pas dit un mot de tout le trajet. Le lendemain, une lame noire l'attend à ses pieds.",
    failureText: "Quelqu'un a rallumé une bougie. Le Champion est ressorti sans la statue, et sans saluer.",
    origin: { invente: "Mission propre au Champion, lot « Compagnons ». Le livre parle des statues cachées par les prêtres de la lune (p. 12), pas de celle-ci." },
  },

  // ---------- Niveau 6 ----------
  {
    id: "retour_au_clan",
    kind: "contrat",
    ...missionNumbers(6, "secondaire", CLAN),
    ...asks("agilite", "force", 0.2),
    name: "Le retour au clan",
    description:
      "Grands-Yeux veut rentrer chez lui, une seule fois, pour montrer qu'il est vivant. Son clan a déjà partagé ses affaires, et n'aime pas rendre. Il faudra courir.",
    requiredHeroId: "gnoll",
    requires: succeeded("pierre_06_grolls"),
    ...DUO,
    traits: ["nombreux", "montagne"],
    foe: "gnolls",
    scene: "ravin",
    itemReward: "os_de_geant",
    choice: {
      prompt: "Que fait Grands-Yeux\u00A0?",
      options: [
        { id: "filer", label: "Reprendre ses affaires et filer" },
        { id: "defier", label: "Défier le chef du clan", ...otherWay(6, "secondaire", CLAN, { ...asks("force", "meneur", 0.2), hardness: 1.4, time: 0.75, hp: 1.5 }) },
      ],
    },
    successText: "Grands-Yeux repart avec sa cuillère, son bonnet et l'os sacré du clan. Sa mère a fait semblant de ne rien voir.",
    failureText: "Son clan court vite, surtout derrière quelqu'un. Grands-Yeux n'a rapporté qu'un gros mot tout neuf.",
    origin: { invente: "Mission propre à Grands-Yeux, lot « Compagnons ». Absente du livre." },
  },
  {
    id: "maree_de_sable",
    kind: "contrat",
    repeatable: true,
    ...missionNumbers(6, "repetable", TIDE),
    ...asks("force", "meneur", 0.2),
    name: "La marée de sable",
    description:
      "Trois jours sans pluie, et ce n'est plus un golem qui se lève, c'est la plaine entière. Elle avance au pas, sans se presser, vers le premier village.",
    requires: succeeded("pierre_06_grolls"),
    ...WARBAND,
    traits: ["nombreux", "solide"],
    foe: "golem",
    scene: "sable",
    choice: {
      prompt: "Comment arrêter la marée\u00A0?",
      options: [
        { id: "digue", label: "Tenir la digue", hpFactor: 1.2 },
        { id: "averse", label: "Faire venir l'averse", ...otherWay(6, "repetable", TIDE, { ...asks("magie"), hardness: 0.7, time: 1.5, gold: 0.75, hp: 0.6 }) },
        { id: "tranchee", label: "Fendre la plaine en deux", ...byOath("marteau"), ...otherWay(6, "repetable", TIDE, { ...asks("force"), hardness: 1.3, time: 1, gold: 1.2, hp: 1.6 }) },
        { id: "cyclone", label: "Souffler le sable chez lui", ...byOath("tempete"), ...otherWay(6, "repetable", TIDE, { ...asks("magie", "agilite", 0.3), hardness: 1.2, time: 1, hp: 1.2 }) },
        { id: "sacs_de_sable", label: "Remplir des sacs, tous ensemble", ...byOath("batisseur"), ...otherWay(6, "repetable", TIDE, { ...asks("meneur", "force", 0.3), hardness: 1.1, time: 1.4, hp: 0.7 }) },
      ],
    },
    failureText: "La plaine n'a pas ralenti. Au village, on monte déjà les chaises à l'étage.",
    origin: { invente: "Mission du lot « Compagnons » : des golems de sable en grand nombre, à combattre avec des mages. Le livre n'en montre que deux, dans les plaines (p. 17)." },
  },
  {
    id: "quatrieme_incendie",
    kind: "contrat",
    ...missionNumbers(6, "secondaire", FIRE),
    ...asks("magie", "agilite", 0.2),
    name: "Le quatrième incendie",
    description:
      "Le vieux maître de Faustine s'est enfermé dans son atelier en feu et refuse d'en sortir sans ses livres. Pour une fois, elle n'y est pour rien. Elle y va quand même.",
    requiredHeroId: "apprentie",
    requires: succeeded("pierre_06_grolls"),
    ...SQUAD,
    traits: [],
    foe: "incendie",
    scene: "ville",
    itemReward: "baton_des_cendres",
    choice: {
      prompt: "Comment entrer dans l'atelier\u00A0?",
      options: [
        { id: "flammes", label: "Tout droit, dans les flammes", hpFactor: 1.3 },
        { id: "seaux", label: "Faire la chaîne des seaux", ...otherWay(6, "secondaire", FIRE, { ...asks("meneur", "force", 0.3), hardness: 0.65, time: 1.6, hp: 0.5 }) },
        { id: "toit", label: "Descendre par la cheminée", ...otherWay(6, "secondaire", FIRE, { ...asks("agilite", "magie", 0.4), hardness: 1.2, time: 0.8, hp: 0.9 }) },
      ],
    },
    successText: "Faustine ressort avec le maître sous un bras et les livres sous l'autre. Il tousse, il grogne, puis il lui tend son bâton. Il ne dit pas merci, mais il le pense fort.",
    failureText: "Le maître crie qu'il n'a pas fini sa page. Faustine ressort chercher de l'air, et ses sourcils.",
    origin: { invente: "Mission propre à Faustine, lot « Compagnons ». Absente du livre." },
  },

  // ---------- Niveau 7 ----------
  {
    id: "ogres_points_eau",
    kind: "contrat",
    ...missionNumbers(7, "secondaire", OGRES),
    ...asks("force", "agilite", 0.3),
    name: "D'un point d'eau à l'autre",
    description:
      "Des ogres se sont échappés d'Eleniusos avec la relique du rituel. Ils fuient par la forêt, d'une mare à la suivante. Il faut les rattraper avant la nuit, tous.",
    locationId: "lieu_territoire_dragon_voleur",
    requires: succeeded("pierre_07_eleniusos"),
    ...WARBAND,
    traits: ["solide", "nombreux"],
    foe: "ogres",
    scene: "oasis",
    itemReward: "relique_du_culte",
    choice: {
      prompt: "Comment arrêter les ogres\u00A0?",
      options: [
        { id: "rattraper", label: "Les rattraper au gué", hpFactor: 1.3 },
        {
          id: "crue",
          label: "Attendre l'orage et la crue",
          ...otherWay(7, "secondaire", OGRES, { ...asks("magie", "agilite", 0.2), hardness: 1.1, time: 1.75, hp: 0.6 }),
          origin: { invente: "Approche de jeu : dans le livre (p. 22), l'orage accompagne la traque sans arrêter les ogres." },
        },
        { id: "arbres", label: "Leur faire tomber les arbres", ...byOath("marteau"), ...otherWay(7, "secondaire", OGRES, { ...asks("force"), hardness: 1.9, time: 1.2, hp: 1.7 }) },
        { id: "mare", label: "Attirer la foudre sur la mare", ...byOath("tempete"), ...otherWay(7, "secondaire", OGRES, { ...asks("magie", "agilite", 0.3), hardness: 1.75, time: 1.25, hp: 1 }) },
        { id: "guetteurs", label: "Quelqu'un à chaque point d'eau", ...byOath("batisseur"), ...otherWay(7, "secondaire", OGRES, { ...asks("meneur", "agilite", 0.3), hardness: 1.6, time: 1.4, hp: 0.8 }) },
      ],
    },
    successText: "Le dernier ogre s'est arrêté pour boire\u00A0: une mare de trop. La relique était au fond de son sac, sous des os de poulet.",
    failureText: "Les ogres sont déjà à la mare suivante. De celle-ci, il ne reste que la vase, et des os de poulet.",
    origin: { livre: 22 },
  },
];
