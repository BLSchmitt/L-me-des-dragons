// Les arcs narratifs (suite ordonnée de missions d'histoire d'un protagoniste) et leurs missions.
// Jalon 2 : l'arc de Pierre, « Le marteau et la pierre » (titre du livre, p. 32), sept chapitres linéaires.
// Un chapitre s'ouvre quand le précédent est réussi (le moteur le déduit de l'ordre de `missionIds`) ;
// `requires` n'ajoute que les missions secondaires qui ouvrent les chapitres 3, 4 et 5.
// Un chapitre raté se retente autant qu'on veut ; il n'est réussi qu'une fois.
// Voix : « je » au chapitre 1, « il » ensuite. Textes neufs, courts, d'après les faits du livre
// (`origin` = page relue). Ce qui est déduit ou déplacé est dit dans src/data/invented.ts.
// Niveaux 1, 1, 2, 3, 4, 5, 6 : difficulté, XP, or et durée viennent de `missionNumbers`
// (src/data/balance.ts). Seule la dureté propre à un chapitre est écrite ici ;
// le dernier rapporte bien plus (`finaleRewards`).
// Le chapitre 5 finit par une rencontre : accueillir le Champion, ou recevoir la bénédiction.
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { succeeded } from "../game/conditions";
import { ArcDef, MissionDef } from "../game/types";
import { finaleRewards, missionNumbers, otherWay } from "./balance";
import { ENCOUNTERS } from "./encounters";

/** Paragraphes d'un texte : séparés par une ligne vide. */
const paragraphs = (...lines: string[]): string => lines.join("\n\n");

/** Dureté des deux chapitres d'équipe (1 = un héros du niveau du chapitre, seul, dans sa spécialité). */
const TEMPLE = 1.4;
const ELENIUSOS = 1.65;

export const STORY_MISSIONS: MissionDef[] = [
  {
    id: "pierre_01_serment",
    kind: "histoire",
    ...missionNumbers(1, "chapitre"),
    stat: "force",
    name: "Le serment sous l'orage",
    description: "La tempête arrive, et mes frères et sœurs sont dehors. Au bord de la falaise, il reste un vieux temple.",
    locationId: "lieu_temple_de_zekrom",
    itemReward: "cape_toute_epreuve",
    requiredHeroId: "pierre",
    heroSlots: 1,
    troopSlots: 0,
    consumableSlots: 0,
    traits: [],
    scene: "temple_tempete",
    intro:
      "J'étais sur un toit, des clous plein les doigts, quand l'horizon est devenu noir. En bas, les parents pleurent\u00A0: neuf frères et sœurs dehors, et la pire tempête qu'on ait vue. Je n'ai pas de dieu, mais il y a un temple oublié au bout du sentier, contre la falaise. J'y cours avec mon marteau, le repas du soir et une gourde\u00A0; la cape, j'y penserai plus tard.",
    successText: paragraphs(
      "J'ai offert le repas, et le tonnerre a grondé. J'ai offert de relever l'autel, puis de passer les montagnes Bleues et d'en bâtir mille autres. Il en voulait encore.",
      "Alors j'ai crié le nom de Zékrom à m'en arracher la voix, et je lui ai donné tout ce qui me restait\u00A0: ma vie, sous une tempête comme celle-ci, tant que le monde l'aura oublié.",
      "Trois jours et trois nuits à genoux. Puis le vent est tombé, je suis rentré, et ils étaient là. Tous les neuf. Cette fois, je n'ai pas oublié la cape.",
    ),
    failureText: "Le vent me couche avant la fin de la prière, et personne n'a répondu. Je me relève\u00A0: ils sont toujours dehors.",
    origin: { livre: 7 },
  },
  {
    id: "pierre_02_montagnes",
    kind: "histoire",
    ...missionNumbers(1, "chapitre", 0.8),
    stat: "agilite",
    name: "Franchir l'infranchissable",
    description: "Personne ne passe les montagnes Bleues. Pierre a promis de le faire.",
    locationId: "lieu_montagnes_bleues",
    requiredHeroId: "pierre",
    heroSlots: 1,
    troopSlots: 0,
    consumableSlots: 1,
    traits: ["montagne"],
    scene: "montagnes",
    intro:
      "Pierre salue le temple une dernière fois et prend la route\u00A0; la tempête lui emboîte le pas. Devant lui se dressent les montagnes Bleues. On les dit infranchissables, mais voilà longtemps que personne n'a insisté.",
    successText: paragraphs(
      "Il pleut, il grimpe. Son pied glisse, et une rafale le plaque contre la paroi juste à temps. Pierre remercie sa bonne étoile. Il n'a pas remarqué que le vent s'était rangé de son côté.",
      "Après les cimes viennent des plaines, des forêts, quelques rencontres peu recommandables. Au premier village, l'orage se fait discret, comme un chien qu'on prie d'attendre dehors. Pierre s'assoit et raconte\u00A0: son village, ce nuage qui le suit, et combien son dieu est grand.",
    ),
    failureText: "Le sentier s'est effondré, et Pierre redescend trempé jusqu'aux os. Les montagnes n'ont pas bougé\u00A0; sa promesse non plus.",
    origin: { livre: 9 },
  },
  {
    id: "pierre_03_butin",
    kind: "histoire",
    ...missionNumbers(2, "chapitre", 1.1),
    stat: "force",
    name: "Le butin rendu",
    description: "Les gnolls sont partis, leur butin est resté. Il n'est pas à Pierre\u00A0: il le rapporte au village.",
    locationId: "lieu_route_des_messagers",
    requiredHeroId: "pierre",
    requires: succeeded("bandits_ravin"),
    heroSlots: 1,
    troopSlots: 0,
    consumableSlots: 1,
    traits: [],
    scene: "ravin",
    intro:
      "Au bord du ravin, il ne reste des gnolls que des tentes couchées et un tas de sacs. Tout cela appartient à quelqu'un. Pierre charge le butin sur son dos et prend le chemin du village, sous la pluie.",
    successText: paragraphs(
      "Il pose les sacs, et chacun retrouve son bien. On lui glisse quelques piécettes d'argent\u00A0: de quoi boire un coup et dormir au sec, ce qui ne lui arrive pas tous les jours.",
      "Sa route passe ensuite par Obscuraluna, la ville des assassins. Une moitié des habitants bénit les nuages noirs qu'il traîne\u00A0; l'autre garde ses volets clos et réclame les couleurs. Pierre y fait ses preuves, car on n'écoute pas un prêcheur qui n'a rien accompli.",
    ),
    failureText: "Une sangle casse, et la boue avale la moitié des sacs. Il faudra tout ramasser et refaire les nœuds.",
    origin: { livre: 10 },
  },
  {
    id: "pierre_04_rustakuchek",
    kind: "histoire",
    ...missionNumbers(3, "chapitre", 1.1),
    stat: "force",
    name: "L'autel de RustaKuchek",
    description: "Un temple de Zékrom attend qu'on le relève. Derrière, un troll fait la sieste.",
    locationId: "lieu_rustakuchek",
    requiredHeroId: "pierre",
    requires: succeeded("troll_montagne"),
    heroSlots: 1,
    troopSlots: 0,
    consumableSlots: 1,
    traits: ["solide"],
    scene: "ruines",
    intro:
      "Personne, à RustaKuchek, ne sait plus ce que fait là ce tas de roche. Pierre, lui, le sait\u00A0: c'est un temple de Zékrom, et il a promis. Le troll s'est rendormi derrière les ruines. Il va falloir charpenter sans bruit.",
    successText: paragraphs(
      "À la première averse, le troll ouvre un gros œil gris et cherche son toit. Son toit est debout, à côté de Pierre. Un coup de marteau, un pilier bien placé, et le dormeur retourne à ses songes sans avoir compris.",
      "Le reste du chantier se fait sur la pointe des pieds. Avant de soulever une pierre, Pierre regarde toujours dessous.",
      "Le soir, l'autel est debout. Plus que neuf cent quatre-vingt-dix-neuf.",
    ),
    failureText: "Le troll s'est réveillé trop tôt, et de mauvaise humeur. Pierre attendra qu'il ronfle de nouveau.",
    origin: { livre: 11 },
  },
  {
    id: "pierre_05_batisseur",
    kind: "histoire",
    ...missionNumbers(4, "chapitre", TEMPLE),
    stat: "force",
    name: "Le Bâtisseur",
    description: "Un temple de la nuit est aux mains des prêtres de la lune. Le champion de la déesse de la nuit demande justice.",
    locationId: "lieu_temple_de_la_nuit",
    requiredHeroId: "pierre",
    requires: succeeded("mille_autels"),
    heroSlots: 2,
    troopSlots: 2,
    consumableSlots: 2,
    traits: ["nombreux", "solide"],
    scene: "temple_nuit",
    choice: {
      prompt: "Le champion attend une réponse. Que fait Pierre\u00A0?",
      options: [
        { id: "accepter", label: "Accepter de venger l'injustice" },
        { id: "ignorer", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    encounter: ENCOUNTERS.champion_nuit,
    intro:
      "À force de relever des autels, Pierre s'est fait remarquer. Le champion de la déesse de la nuit l'a aidé plus d'une fois, sans rien réclamer. Aujourd'hui, il a une demande\u00A0: les prêtres de la lune ont pris un temple de la nuit, bâti le leur par-dessus et plâtré les statues. Zékrom ne venge que les injustices, et celle-ci en est une.",
    successText: paragraphs(
      "Dans la cathédrale, chaque coup de Pierre porte le tonnerre. L'un d'eux soulève un archiprêtre et le jette contre la grande statue. Le plâtre éclate. Dessous, il y a un autre visage.",
      "Restent les fausses statues. Pierre les brise une à une, monte trop haut, tombe. Des bras de pierre le reçoivent, et dans les yeux de la statue, le temps d'un souffle, il voit de l'or.",
      "Pour les tribuns, il est désormais le Bâtisseur. La lune lui en veut\u00A0; de toute façon, il la cache sous ses nuages.",
    ),
    failureText: "Les prêtres de la lune tiennent bon, et les portes se referment. Le champion aide Pierre à se relever\u00A0: ils reviendront.",
    origin: { livre: 12 },
  },
  {
    id: "pierre_06_grolls",
    kind: "histoire",
    ...missionNumbers(5, "chapitre"),
    stat: "force",
    name: "Les deux grolls",
    description: "Pour bâtir un temple chez les prêtres du soleil, Pierre doit d'abord les débarrasser de deux grolls.",
    locationId: "lieu_ville_des_pretres_du_soleil",
    requiredHeroId: "pierre",
    heroSlots: 1,
    troopSlots: 0,
    consumableSlots: 2,
    traits: ["solide", "montagne"],
    scene: "montagnes",
    intro:
      "Dans la ville des prêtres du soleil, on se méfie d'un prêcheur que la pluie suit partout. Le grand conseil veut une preuve de sa valeur. Elle habite une caverne\u00A0: deux grolls, que ni le feu ni le soleil n'arrêtent. Ils descendent manger le bétail, et parfois les gens.",
    successText: paragraphs(
      "Au-dessus de la caverne, un grand coup de marteau, et les rochers dévalent. L'un des grolls y laisse une épaule, l'autre un pied. Cela ne fait que les fâcher.",
      "Ils connaissent chaque pierre, et leur nez ne perd personne. Mais il pleut. Au bord du précipice, Pierre appelle le vent, file entre leurs jambes et pousse\u00A0: le premier bascule. Le second lui coûte bien plus de sueur.",
      "Le conseil regarde la preuve, puis le ciel. Pierre aura son temple des tempêtes, en pleine ville du soleil. Il le bâtit, et s'en va.",
    ),
    failureText: "Les grolls ont senti Pierre bien avant de le voir. Il s'en tire avec des bleus\u00A0: la prochaine fois, il attendra la pluie.",
    origin: { livre: 54 },
  },
  {
    id: "pierre_07_eleniusos",
    kind: "histoire",
    ...missionNumbers(6, "chapitre", ELENIUSOS),
    ...finaleRewards(6),
    stat: "force",
    name: "Avant le crépuscule",
    description: "Des ogres du culte préparent un rituel aux ruines d'Eleniusos. Il faut y être avant la nuit.",
    locationId: "lieu_ruines_eleniusos",
    requiredHeroId: "pierre",
    heroSlots: 2,
    troopSlots: 2,
    consumableSlots: 2,
    traits: ["nombreux", "solide"],
    scene: "clairiere",
    choice: {
      prompt: "Le rituel a commencé, et l'inconnue attaque de son côté. Que fait Pierre\u00A0?",
      options: [
        {
          id: "dans_le_tas",
          label: "Sauter dans le tas",
          resultText: paragraphs(
            "Pierre n'attend pas. Il tombe au milieu des ogres en même temps que l'inconnue, et l'on ne sait plus lequel des deux fait le plus de bruit. Les flèches sifflent\u00A0; le vent en détourne beaucoup, pas toutes.",
            "Les derniers s'enfuient. Un seul grand coup de marteau les cueille au passage, porté par une rafale. L'inconnue l'a remarqué. Elle ne dit rien.",
            "Des ogres, ils tirent des réponses, mais pas toutes. Chacun repart de son côté chercher les pièces qui manquent.",
          ),
        },
        { id: "tireurs", label: "S'occuper des tireurs", ...otherWay(6, "chapitre", ELENIUSOS, { stat: "agilite", hardness: 1.3, time: 1.5 }) },
      ],
    },
    intro:
      "Trois jours que Pierre suit une bande d'ogres. En pleine forêt, sous l'orage, une inconnue lui dit par où ils sont passés\u00A0: elle aussi cherche le culte. Ils vont aux ruines d'Eleniusos, et le crépuscule est dans trois heures. À deux, ils ont une chance.",
    successText: paragraphs(
      "L'inconnue saute dans la mêlée, et l'on entend surtout les ogres. Pierre, lui, longe les murs. Flèches empoisonnées, sortilèges\u00A0: les tireurs se taisent l'un après l'autre, sans avoir vu venir le marteau.",
      "Les derniers s'enfuient. Un seul grand coup les cueille au passage, porté par une rafale. L'inconnue l'a remarqué. Elle ne dit rien.",
      "Des ogres, ils tirent des réponses, mais pas toutes. Chacun repart de son côté chercher les pièces qui manquent.",
    ),
    failureText: "Les ogres ont tenu les ruines, et la nuit les a couverts. Leur piste est encore fraîche.",
    origin: { livre: 23 },
  },
];

export const ARCS: ArcDef[] = [
  {
    id: "arc_pierre",
    title: "Le marteau et la pierre",
    heroId: "pierre",
    missionIds: STORY_MISSIONS.map((mission) => mission.id),
    origin: { livre: 32 },
  },
];
