// Les arcs narratifs (suite ordonnée de missions d'histoire d'un protagoniste) et leurs missions.
// Jalon 2 : l'arc de Pierre, « Le marteau et la pierre » (titre du livre, p. 32), sept chapitres linéaires.
// Un chapitre s'ouvre quand le précédent est réussi (le moteur le déduit de l'ordre de `missionIds`) ;
// `requires` n'ajoute que les missions secondaires qui ouvrent les chapitres 3, 4 et 5.
// Un chapitre raté se retente autant qu'on veut ; il n'est réussi qu'une fois.
// Les chapitres 2, 4 et 6 finissent par un SERMENT (`oath`, src/data/oaths.ts) ; le suivant attend ce choix.
// Les chapitres 3 à 7 en gardent la trace : `variants` change l'intro et la réussite selon la voie dominante de
// Pierre. Le texte de base sert à qui n'a rien juré (une partie plus ancienne). Un chapitre n'écrit donc jamais
// de `resultText` d'approche : il cacherait la variante. L'écran affiche l'approche choisie juste au-dessus du
// récit : une réussite dit donc ce qui arrive, jamais par quelle porte on est entré, à quelle heure ni avec qui.
// Ces mêmes chapitres ont deux approches ouvertes à tous, et une propre à chaque voie (`byOath`).
// Voix : « je » au chapitre 1, « il » ensuite. Textes neufs, courts, d'après les faits du livre
// (`origin` = page relue). Ce qui est déduit ou déplacé est dit dans src/data/invented.ts.
// Niveaux 1, 1, 2, 3, 4, 5, 6 : difficulté, XP, or et durée viennent de `missionNumbers`
// (src/data/balance.ts). Seule la dureté propre à un chapitre est écrite ici ;
// le dernier rapporte bien plus (`finaleRewards`).
// Le chapitre 5 finit par une rencontre : accueillir le Champion, ou recevoir la bénédiction.
// Les ids sont des clés de sauvegarde : ne jamais les renommer.
import { succeeded } from "../game/conditions";
import { ArcDef, MissionDef } from "../game/types";
import { asks, finaleRewards, missionNumbers, otherWay } from "./balance";
import { ENCOUNTERS } from "./encounters";
import { OATHS, PLAYED, byOath, pierreOn } from "./oaths";

/** Paragraphes d'un texte : séparés par une ligne vide. */
const paragraphs = (...lines: string[]): string => lines.join("\n\n");

/** Dureté des chapitres (1 = un héros du niveau du chapitre, seul, dans sa spécialité). */
const MOUNTAINS = 0.8;
const LOOT = 1.1;
const ALTAR = 1.1;
const TEMPLE = 1.4;
const GROLLS = 1;
const ELENIUSOS = 1.65;

/** Paragraphes communs à toutes les versions d'un même chapitre. */
const OBSCURALUNA =
  "Sa route passe ensuite par Obscuraluna, la ville des assassins. Une moitié des habitants bénit les nuages noirs qu'il traîne\u00A0; l'autre garde ses volets clos et réclame les couleurs. Pierre y fait ses preuves, car on n'écoute pas un prêcheur qui n'a rien accompli.";
const SLEEPING_TROLL =
  "À la première averse, le troll ouvre un gros œil gris et cherche son toit. Son toit est debout, à côté de Pierre. Un coup de marteau, un pilier bien placé, et le dormeur retourne à ses songes sans avoir compris.";
const ONE_DOWN = "Le soir, l'autel est debout. Plus que neuf cent quatre-vingt-dix-neuf.";
const TOUGH = "Un groll ne tombe pas du premier coup. L'un y a laissé une épaule, l'autre un pied, et cela n'a fait que les fâcher.";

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
    foe: "tempete",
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
    ...missionNumbers(1, "chapitre", MOUNTAINS),
    ...asks("agilite", "force", 0.2),
    name: "Franchir l'infranchissable",
    description: "Personne ne passe les montagnes Bleues. Pierre a promis de le faire.",
    locationId: "lieu_montagnes_bleues",
    requiredHeroId: "pierre",
    heroSlots: 1,
    troopSlots: 0,
    consumableSlots: 1,
    traits: ["montagne"],
    foe: "tempete",
    scene: "montagnes",
    choice: {
      prompt: "Comment passer\u00A0?",
      options: [
        { id: "paroi", label: "Grimper tout droit", hpFactor: 1.2 },
        { id: "pitons", label: "Planter des pitons", origin: PLAYED, ...otherWay(1, "chapitre", MOUNTAINS, { ...asks("force", "agilite", 0.4), hardness: 0.75, time: 1.6, hp: 0.5 }) },
      ],
    },
    oath: OATHS.pierre_vent,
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
    ...missionNumbers(2, "chapitre", LOOT),
    ...asks("force", "agilite", 0.2),
    name: "Le butin rendu",
    description: "Les gnolls sont partis, leur butin est resté. Il n'est pas à Pierre\u00A0: il le rapporte au village.",
    locationId: "lieu_route_des_messagers",
    requiredHeroId: "pierre",
    requires: succeeded("bandits_ravin"),
    heroSlots: 1,
    troopSlots: 1,
    consumableSlots: 1,
    traits: [],
    foe: "tempete",
    scene: "ravin",
    choice: {
      prompt: "Comment rapporter tout ça\u00A0?",
      options: [
        { id: "d_un_coup", label: "Tout porter d'un coup", hpFactor: 1.2 },
        { id: "deux_voyages", label: "Faire deux voyages", origin: PLAYED, ...otherWay(2, "chapitre", LOOT, { ...asks("agilite", "force", 0.4), hardness: 0.6, time: 1.8, hp: 0.5 }) },
        { id: "charrette", label: "S'atteler à la charrette", ...byOath("marteau"), ...otherWay(2, "chapitre", LOOT, { ...asks("force"), hardness: 0.8, time: 1, hp: 1.6 }) },
        { id: "brise", label: "Confier les sacs au vent", ...byOath("tempete"), ...otherWay(2, "chapitre", LOOT, { ...asks("magie", "agilite", 0.3), hardness: 0.45, time: 1.2, hp: 0.9 }) },
        { id: "embaucher", label: "Embaucher des bras", ...byOath("batisseur"), ...otherWay(2, "chapitre", LOOT, { ...asks("meneur", "force", 0.3), hardness: 0.7, time: 1.4, gold: 0.7, hp: 0.8 }) },
      ],
    },
    variants: [
      {
        when: pierreOn("marteau"),
        intro:
          "Au bord du ravin, il ne reste des gnolls que des tentes couchées et un tas de sacs. Tout cela appartient à quelqu'un. Depuis les montagnes, Pierre s'est mis en tête que ses bras suffisent à tout\u00A0: il rapportera jusqu'au dernier sac et, pour faire bonne mesure, l'enclume.",
        successText: paragraphs(
          "Le dernier sac est posé, puis l'enclume, et la place du village descend d'un pouce. Chacun retrouve son bien. On lui glisse quelques piécettes d'argent, et les enfants font la queue pour tâter son bras.",
          OBSCURALUNA,
        ),
      },
      {
        when: pierreOn("tempete"),
        intro:
          "Au bord du ravin, il ne reste des gnolls que des tentes couchées et un tas de sacs. Tout cela appartient à quelqu'un. Pierre charge le butin et tend la paume, pour voir. Une brise se glisse sous les sacs\u00A0: elle n'aide pas beaucoup, mais elle aide, et il se surprend à lui dire merci.",
        successText: paragraphs(
          "Chacun retrouve son bien au sec, alors qu'il pleut depuis le matin. On glisse à Pierre quelques piécettes d'argent. Un gamin demande à qui il disait merci, sur la route, le nez en l'air. Pierre montre le ciel. Le gamin réfléchit, puis dit merci aussi.",
          OBSCURALUNA,
        ),
      },
      {
        when: pierreOn("batisseur"),
        intro:
          "Au bord du ravin, il ne reste des gnolls que des tentes couchées et un tas de sacs. Tout cela appartient à quelqu'un. Les deux bûcherons sont encore là, avec leur corde, par curiosité. Pierre leur tend un sac chacun, et le chemin du village paraît tout de suite moins long.",
        successText: paragraphs(
          "Les sacs s'ouvrent sur la place, et chacun retrouve son bien. On glisse aux porteurs quelques piécettes d'argent, et Pierre les partage. Le soir, à l'auberge, il sait onze prénoms de plus et une chanson sur les haches.",
          OBSCURALUNA,
        ),
      },
    ],
    intro:
      "Au bord du ravin, il ne reste des gnolls que des tentes couchées et un tas de sacs. Tout cela appartient à quelqu'un. Pierre charge le butin sur son dos et prend le chemin du village, sous la pluie.",
    successText: paragraphs(
      "Il pose les sacs, et chacun retrouve son bien. On lui glisse quelques piécettes d'argent\u00A0: de quoi boire un coup et dormir au sec, ce qui ne lui arrive pas tous les jours.",
      OBSCURALUNA,
    ),
    failureText: "Une sangle casse, et la boue avale la moitié des sacs. Il faudra tout ramasser et refaire les nœuds.",
    origin: { livre: 10 },
  },
  {
    id: "pierre_04_rustakuchek",
    kind: "histoire",
    ...missionNumbers(3, "chapitre", ALTAR),
    ...asks("force", "agilite", 0.2),
    name: "L'autel de RustaKuchek",
    description: "Un temple de Zékrom attend qu'on le relève. Derrière, un troll fait la sieste.",
    locationId: "lieu_rustakuchek",
    requiredHeroId: "pierre",
    requires: succeeded("troll_montagne"),
    heroSlots: 1,
    troopSlots: 1,
    consumableSlots: 1,
    traits: ["solide"],
    foe: "troll",
    scene: "ruines",
    choice: {
      prompt: "Comment mener le chantier\u00A0?",
      options: [
        { id: "vite", label: "Bâtir vite, tant qu'il dort", hpFactor: 1.2 },
        { id: "sans_bruit", label: "Sur la pointe des pieds", ...otherWay(3, "chapitre", ALTAR, { ...asks("agilite", "force", 0.4), hardness: 0.5, time: 1.8, hp: 0.5 }) },
        { id: "sur_son_dos", label: "Tout monter sur son dos", ...byOath("marteau"), ...otherWay(3, "chapitre", ALTAR, { ...asks("force"), hardness: 0.8, time: 1, hp: 1.6 }) },
        { id: "bercer", label: "Laisser le vent bercer le troll", ...byOath("tempete"), ...otherWay(3, "chapitre", ALTAR, { ...asks("magie", "agilite", 0.3), hardness: 0.6, time: 1.2, hp: 0.9 }) },
        { id: "village", label: "Faire la chaîne avec le village", ...byOath("batisseur"), ...otherWay(3, "chapitre", ALTAR, { ...asks("meneur", "force", 0.3), hardness: 0.65, time: 1.4, hp: 0.8 }) },
      ],
    },
    oath: OATHS.pierre_autel,
    variants: [
      {
        when: pierreOn("marteau"),
        intro:
          "Personne, à RustaKuchek, ne sait plus ce que fait là ce tas de roche. Pierre le sait\u00A0: c'est un temple de Zékrom, et il a promis. Il soupèse le plus gros bloc, juste pour voir\u00A0: il vient. Reste à le poser sans réveiller le troll, qui s'est rendormi derrière.",
        successText: paragraphs(
          SLEEPING_TROLL,
          "Reste le bloc du sommet, le plus gros. Pierre le charge sur son dos et grimpe. C'est là-haut qu'il s'aperçoit que plus un outil ne bouge\u00A0: tout le monde, en bas, s'est arrêté pour le regarder.",
          ONE_DOWN,
        ),
      },
      {
        when: pierreOn("tempete"),
        intro:
          "Personne, à RustaKuchek, ne sait plus ce que fait là ce tas de roche. Pierre le sait\u00A0: c'est un temple de Zékrom, et il a promis. Le troll s'est rendormi derrière les ruines. Le vent lui passe sur les paupières, tout doucement, comme pour rendre service.",
        successText: paragraphs(
          SLEEPING_TROLL,
          "Le reste du chantier se fait dans un drôle de silence. Chaque fois qu'un outil tombe, un courant d'air le rattrape juste avant le sol. Pierre finit par en lâcher un exprès.",
          ONE_DOWN,
        ),
      },
      {
        when: pierreOn("batisseur"),
        intro:
          "Personne, à RustaKuchek, ne sait plus ce que fait là ce tas de roche. Pierre le sait\u00A0: c'est un temple de Zékrom. Cette fois il l'explique, à voix basse, à tous ceux qui passent. Ils ne comprennent pas tout, mais ils retirent leurs sabots, à cause du troll.",
        successText: paragraphs(
          SLEEPING_TROLL,
          "Le reste du chantier se fait en chaussettes. Quand un bloc grince, tout le village retient son souffle au même moment, et l'on entend le troll se retourner.",
          ONE_DOWN,
        ),
      },
    ],
    intro:
      "Personne, à RustaKuchek, ne sait plus ce que fait là ce tas de roche. Pierre le sait\u00A0: c'est un temple de Zékrom, et il a promis. Le troll s'est rendormi derrière les ruines. Il va falloir charpenter sans bruit.",
    successText: paragraphs(
      SLEEPING_TROLL,
      "Le reste du chantier se fait d'un œil, l'autre surveille le troll. Avant de soulever une pierre, Pierre regarde toujours dessous.",
      ONE_DOWN,
    ),
    failureText: "Le troll s'est réveillé trop tôt, et de mauvaise humeur. Pierre attendra qu'il ronfle de nouveau.",
    origin: { livre: 11 },
  },
  {
    id: "pierre_05_batisseur",
    kind: "histoire",
    ...missionNumbers(4, "chapitre", TEMPLE),
    ...asks("force", "agilite", 0.2),
    name: "Le Bâtisseur",
    description: "Un temple de la nuit est aux mains des prêtres de la lune. Le champion de la déesse de la nuit demande justice.",
    locationId: "lieu_temple_de_la_nuit",
    requiredHeroId: "pierre",
    requires: succeeded("mille_autels"),
    heroSlots: 2,
    troopSlots: 2,
    consumableSlots: 2,
    traits: ["nombreux", "solide"],
    foe: "statue",
    scene: "temple_nuit",
    choice: {
      prompt: "Le champion attend une réponse. Que fait Pierre\u00A0?",
      options: [
        { id: "accepter", label: "Entrer par la grande porte", hpFactor: 1.2 },
        { id: "cloitre", label: "Se glisser par le cloître", origin: PLAYED, ...otherWay(4, "chapitre", TEMPLE, { ...asks("agilite", "force", 0.3), hardness: 0.9, time: 1.6, hp: 0.5 }) },
        { id: "mur_porteur", label: "Frapper le mur porteur", ...byOath("marteau"), ...otherWay(4, "chapitre", TEMPLE, { ...asks("force"), hardness: 1.1, time: 1, hp: 1.6 }) },
        { id: "nef", label: "Ouvrir la nef à l'orage", ...byOath("tempete"), ...otherWay(4, "chapitre", TEMPLE, { ...asks("magie", "agilite", 0.2), hardness: 1, time: 1.2, hp: 0.9 }) },
        { id: "tribuns", label: "Rallier les tribuns", ...byOath("batisseur"), ...otherWay(4, "chapitre", TEMPLE, { ...asks("meneur", "force", 0.3), hardness: 0.9, time: 1.3, hp: 0.8 }) },
        { id: "ignorer", label: "Ne pas faire cette mission", decline: true },
      ],
    },
    variants: [
      {
        when: pierreOn("marteau"),
        intro:
          "Des autels de Pierre, on dit qu'un attelage de bœufs ne les ferait pas bouger. Le champion de la déesse de la nuit l'a entendu dire. Les prêtres de la lune ont pris un temple de la nuit, bâti le leur par-dessus et plâtré les statues\u00A0: il demande justice. Il lui faut quelqu'un qui sache casser aussi bien que bâtir.",
        successText: paragraphs(
          "Dans la cathédrale, Pierre ne s'arrête plus. Un archiprêtre s'envole, la grande statue se fend, et sous le plâtre apparaît un autre visage. Au coup suivant, c'est tout le mur de la lune qui vient.",
          "Il brise les fausses statues une à une, monte trop haut, tombe. Des bras de pierre le reçoivent. Dans les yeux de la statue, le temps d'un souffle, il voit de l'or, et un peu d'inquiétude pour le plafond.",
          "Les tribuns l'appellent le Bâtisseur, en regardant les gravats. C'est plus poli que l'autre nom qui leur venait.",
        ),
      },
      {
        when: pierreOn("tempete"),
        intro:
          "Depuis quelque temps, les oiseaux font un détour quand Pierre passe, et ses cheveux ne retombent plus. Le champion de la déesse de la nuit s'approche quand même. Les prêtres de la lune ont pris un temple de la nuit, bâti le leur par-dessus et plâtré les statues\u00A0: il demande justice. L'orage, qui n'aime pas la lune, a déjà fait demi-tour.",
        successText: paragraphs(
          "Les vitraux éclatent vers l'intérieur. Le vent fait le tour de la nef, couche les prêtres de la lune et mouche toutes leurs bougies. Puis un éclair, un seul, descend sur la grande statue. Le plâtre tombe d'un bloc. Dessous, il y a un autre visage.",
          "Pierre grimpe jeter bas les fausses statues, monte trop haut, tombe. Le vent arrive en retard\u00A0: ce sont des bras de pierre qui le reçoivent. Dans les yeux de la statue, le temps d'un souffle, il voit de l'or.",
          "Les tribuns l'appellent le Bâtisseur, d'un peu loin. Personne ne lui serre la main\u00A0: le premier a pris une étincelle.",
        ),
      },
      {
        when: pierreOn("batisseur"),
        intro:
          "On reconnaît les autels de Pierre à ce qu'il y a toujours quelqu'un d'assis devant. Un soir, au bout du banc, c'est le champion de la déesse de la nuit. Les prêtres de la lune ont pris un temple de la nuit, bâti le leur par-dessus et plâtré les statues\u00A0: il demande justice. On voit qu'il n'a pas l'habitude de demander.",
        successText: paragraphs(
          "Les prêtres de la lune attendaient un prêcheur. Ils se retrouvent nez à nez avec toute une rue\u00A0: des tribuns, des maçons, et la vieille femme de RustaKuchek avec son balai. Beaucoup posent leur cierge.",
          "Tous ensemble, ils déshabillent les statues, écaille par écaille. Pierre monte trop haut, tombe, et des bras de pierre l'attrapent avant ceux des autres. Dans les yeux de la statue, le temps d'un souffle, il voit de l'or.",
          "Les tribuns l'appellent le Bâtisseur. Pierre se retourne pour voir de qui l'on parle. Derrière lui, tout le monde a du plâtre dans les cheveux.",
        ),
      },
    ],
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
    ...missionNumbers(5, "chapitre", GROLLS),
    ...asks("force", "agilite", 0.2),
    name: "Les deux grolls",
    description: "Pour bâtir un temple chez les prêtres du soleil, Pierre doit d'abord les débarrasser de deux grolls.",
    locationId: "lieu_ville_des_pretres_du_soleil",
    requiredHeroId: "pierre",
    heroSlots: 1,
    troopSlots: 1,
    consumableSlots: 2,
    traits: ["solide", "montagne"],
    foe: "grolls",
    scene: "montagnes",
    choice: {
      prompt: "Comment prendre deux grolls\u00A0?",
      options: [
        { id: "rochers", label: "Leur faire tomber la montagne", hpFactor: 1.2 },
        { id: "pluie", label: "Attendre la pluie", ...otherWay(5, "chapitre", GROLLS, { ...asks("agilite", "force", 0.3), hardness: 0.55, time: 1.8, hp: 0.5 }) },
        { id: "bras_le_corps", label: "Les prendre à bras-le-corps", ...byOath("marteau"), ...otherWay(5, "chapitre", GROLLS, { ...asks("force"), hardness: 0.65, time: 1, hp: 1.6 }) },
        { id: "precipice", label: "Les souffler dans le vide", ...byOath("tempete"), ...otherWay(5, "chapitre", GROLLS, { ...asks("magie", "agilite", 0.3), hardness: 0.75, time: 1.2, hp: 0.9 }) },
        { id: "bergers", label: "Lever les bergers", ...byOath("batisseur"), ...otherWay(5, "chapitre", GROLLS, { ...asks("meneur", "agilite", 0.2), hardness: 0.7, time: 1.4, hp: 0.7 }) },
      ],
    },
    oath: OATHS.pierre_foudre,
    variants: [
      {
        when: pierreOn("marteau"),
        intro:
          "Dans la ville des prêtres du soleil, on regarde Pierre se baisser pour passer la porte. Le grand conseil veut une preuve de sa valeur, et en a justement une à proposer\u00A0: deux grolls, que ni le feu ni le soleil n'arrêtent. Ils mangent le bétail, et parfois les gens. Le marteau, personne n'avait encore essayé.",
        successText: paragraphs(
          TOUGH,
          "Au bord du précipice, Pierre n'appelle personne. Il plante ses talons, empoigne le premier par la fourrure et le fait passer par-dessus lui. Le second hésite, ce qu'un groll ne fait jamais. Il a raison d'hésiter.",
          "Le conseil touche la preuve, puis les mains de Pierre. Il aura son temple des tempêtes, en pleine ville du soleil. Il s'y met le jour même, et la ville apprend à dormir en mesure.",
        ),
      },
      {
        when: pierreOn("tempete"),
        intro:
          "Quatre jours que la ville des prêtres du soleil n'a pas vu le soleil, et chacun sait très bien depuis quand. Le grand conseil supportera Pierre s'il sert à quelque chose. Dans une caverne vivent deux grolls, que ni le feu ni la lumière n'arrêtent, et qui mangent le bétail, parfois les gens. Reste à savoir si le vent compte pour une arme.",
        successText: paragraphs(
          "Un groll ne tombe pas du premier coup. Ceux-là se relèvent, plus fâchés qu'avant, et Pierre recule. Derrière lui, il n'y a plus que le précipice, et le vent, qui attendait qu'on lui demande.",
          "Il ouvre la main. Une rafale prend le premier sous le ventre, et l'on entend longtemps tomber quelque chose. Le second s'accroche. Un éclair règle la question, et Pierre met une heure à retrouver ses oreilles.",
          "Le conseil soupire vers le ciel. Pierre aura son temple des tempêtes, en pleine ville du soleil, contre la promesse d'une éclaircie de temps en temps. Il s'y met le jour même.",
        ),
      },
      {
        when: pierreOn("batisseur"),
        intro:
          "Dans la ville des prêtres du soleil, Pierre a demandé où l'on mangeait bien, et la moitié de la rue a répondu. Le grand conseil s'en méfie et veut une preuve de sa valeur\u00A0: deux grolls, que ni le feu ni le soleil n'arrêtent. Ils mangent le bétail, et parfois les gens. Les bergers connaissent leurs habitudes, mais on ne leur a jamais posé la question.",
        successText: paragraphs(
          "Un groll ne tombe pas du premier coup, et ceux-là se relèvent, plus fâchés qu'avant. Mais Pierre a écouté les bergers avant de monter. Ils sont tous venus voir, un par rocher, chacun avec la cloche de sa meilleure bête.",
          "Alors toutes les cloches sonnent à la fois. Les grolls, qui ont l'oreille fine, courent du seul côté où l'on se tait. C'est celui du précipice. Le second avait presque compris\u00A0; Pierre l'aide à finir.",
          "Le conseil attendait un homme seul, il reçoit un cortège. Pierre aura son temple des tempêtes, en pleine ville du soleil. Le chantier s'ouvre le jour même, avec déjà trop de volontaires.",
        ),
      },
    ],
    intro:
      "Dans la ville des prêtres du soleil, on se méfie d'un prêcheur que la pluie suit partout. Le grand conseil veut une preuve de sa valeur. Elle habite une caverne\u00A0: deux grolls, que ni le feu ni le soleil n'arrêtent. Ils descendent manger le bétail, et parfois les gens.",
    successText: paragraphs(
      TOUGH,
      "Ils connaissent chaque pierre, et leur nez ne perd personne. Mais il pleut. Au bord du précipice, Pierre appelle le vent, file entre leurs jambes et pousse\u00A0: le premier bascule. Le second lui coûte bien plus de sueur.",
      "Le conseil regarde la preuve, puis le ciel. Pierre aura son temple des tempêtes, en pleine ville du soleil. Il s'y met le jour même.",
    ),
    failureText: "Pierre redescend plus vite qu'il n'était monté, avec des bleus. Là-haut, les grolls se partagent son repas.",
    origin: { livre: 54 },
  },
  {
    id: "pierre_07_eleniusos",
    kind: "histoire",
    ...missionNumbers(6, "chapitre", ELENIUSOS),
    ...finaleRewards(6),
    ...asks("force", "agilite", 0.2),
    name: "Avant le crépuscule",
    description: "Des ogres du culte préparent un rituel aux ruines d'Eleniusos. Il faut y être avant la nuit.",
    locationId: "lieu_ruines_eleniusos",
    requiredHeroId: "pierre",
    heroSlots: 2,
    troopSlots: 2,
    consumableSlots: 2,
    traits: ["nombreux", "solide"],
    foe: "ogres",
    scene: "clairiere",
    choice: {
      prompt: "L'inconnue attaque de son côté. Et Pierre\u00A0?",
      options: [
        { id: "dans_le_tas", label: "Sauter dans le tas", hpFactor: 1.2 },
        { id: "tireurs", label: "S'occuper des tireurs", ...otherWay(6, "chapitre", ELENIUSOS, { ...asks("agilite", "force", 0.3), hardness: 1.2, time: 1.6, hp: 0.5 }) },
        { id: "autel_noir", label: "Marcher droit sur l'autel", ...byOath("marteau"), ...otherWay(6, "chapitre", ELENIUSOS, { ...asks("force"), hardness: 1.2, time: 1, hp: 1.6 }) },
        { id: "orage", label: "Faire descendre l'orage", ...byOath("tempete"), ...otherWay(6, "chapitre", ELENIUSOS, { ...asks("magie", "agilite", 0.2), hardness: 1.3, time: 1.2, hp: 0.9 }) },
        { id: "lanternes", label: "Encercler les ruines", ...byOath("batisseur"), ...otherWay(6, "chapitre", ELENIUSOS, { ...asks("meneur", "force", 0.3), hardness: 1.05, time: 1.4, hp: 0.7 }) },
      ],
    },
    variants: [
      {
        when: pierreOn("marteau"),
        intro:
          "Trois jours que Pierre suit une bande d'ogres, et les arbres qui gênaient ne gênent plus. Sous l'orage, une inconnue l'attend, assise sur l'un d'eux\u00A0: elle aussi cherche le culte. Ils vont aux ruines d'Eleniusos, et le crépuscule est dans trois heures. Elle regarde le marteau, et trouve qu'à deux, ils ont une chance.",
        successText: paragraphs(
          "Les ogres sont vingt, et Pierre avance comme dans un tas de planches. Flèches, sortilèges, rien ne l'arrête assez longtemps. L'inconnue finit par marcher dans son sillage, faute de place ailleurs.",
          "Au milieu des ruines, il y a la pierre du rituel. Il la frappe une fois. Elle se fend, le sol avec elle, et ce qui montait redescend. Les derniers ogres choisissent la forêt.",
          "Sous les gravats, il ne reste que des réponses en miettes. Chacun repart avec sa moitié. Le crépuscule tombe sur des ruines ordinaires, et Pierre, pour la première fois, se demande s'il fallait vraiment tout casser.",
        ),
      },
      {
        when: pierreOn("tempete"),
        intro:
          "Trois jours que Pierre suit une bande d'ogres, et l'orage marche devant. En pleine forêt, une inconnue attend sous le seul arbre que la foudre évite\u00A0: elle aussi cherche le culte. Elle a senti venir l'éclair, et ce n'était pas le sien. Les ogres vont aux ruines d'Eleniusos, et le crépuscule est dans trois heures.",
        successText: paragraphs(
          "Le vent attrape les flèches et les rapporte à ceux qui les tirent. Puis Pierre lève la main, et le soir s'allume, une fois, deux fois. Les ogres courent vite. Pas assez.",
          "Quand on y voit de nouveau, le rituel n'est plus qu'une tache noire. L'inconnue baisse le bras\u00A0: la même lumière tremblait au bout de ses doigts. C'est la sienne, depuis toujours. Elle ignorait qu'on pouvait l'apprendre.",
          "«\u00A0Elle rend service, puis elle présente la note\u00A0», dit-elle avant de partir. Pierre regarde ses mains, qui ne sentent plus la pluie. Le ciel, au-dessus de lui, marche un peu plus près qu'avant.",
        ),
      },
      {
        when: pierreOn("batisseur"),
        intro:
          "Trois jours que Pierre suit une bande d'ogres, et dans chaque hameau quelqu'un lui montre par où. En pleine forêt, sous l'orage, une inconnue fait de même\u00A0: elle aussi cherche le culte. Ils vont aux ruines d'Eleniusos, et le crépuscule est dans trois heures. À deux, dit-elle, ils ont une chance\u00A0; Pierre demande qu'on attende les autres.",
        successText: paragraphs(
          "La mêlée a commencé quand ils arrivent, par petits groupes, trempés, avec des fourches et des lanternes\u00A0: tous ceux qui ont un jour porté une pierre avec lui. La lisière s'allume d'un bout à l'autre, et les ogres renoncent à compter.",
          "Quelques-uns s'enfuient, les autres posent leur massue. Quelqu'un leur tend un bol de soupe, et ils parlent\u00A0: mal, longtemps, tous en même temps. L'inconnue n'avait jamais pensé à cette méthode.",
          "Il manque encore des pièces, et elle part les chercher seule. Pierre a quarante personnes à ramener. Avant de quitter la clairière, il les compte, comme il comptait ses frères et sœurs. Elles sont toutes là.",
        ),
      },
    ],
    intro:
      "Trois jours que Pierre suit une bande d'ogres. En pleine forêt, sous l'orage, une inconnue lui dit par où ils sont passés\u00A0: elle aussi cherche le culte. Ils vont aux ruines d'Eleniusos, et le crépuscule est dans trois heures. À deux, ils ont une chance.",
    successText: paragraphs(
      "L'inconnue attaque d'un côté, Pierre de l'autre, et l'on entend surtout les ogres. Flèches empoisonnées, sortilèges\u00A0: le vent en détourne beaucoup, pas toutes. Les tireurs se taisent l'un après l'autre.",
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
