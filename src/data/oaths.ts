// Les trois serments de Pierre (`MissionDef.oath`, src/data/arcs.ts) : trois moments de lecture, trois choix
// définitifs. Chacun ajoute un rang à l'une de ses voies (`HeroDef.paths`, src/data/heroes.ts).
//   pierre_vent   (après le chapitre 2) : à qui confier sa vie ?
//   pierre_autel  (après le chapitre 4) : à quoi sert un autel ?
//   pierre_foudre (après le chapitre 6) : et quand c'est la vie d'un autre ?
// Ils se répondent : les bras, le vent et la corde du premier reviennent au troisième. Les récits du deuxième
// et du troisième restent vrais quel que soit le choix d'avant.
// Aucun chiffre dans ces textes : l'effet se devine en lisant. L'ordre des options est toujours le même
// (marteau, tempête, Bâtisseur).
// L'objet d'une voie est donné au deuxième serment, ou au troisième si le deuxième allait ailleurs (le jeu ne
// donne jamais deux fois le même).
// Les ids (serments et options) sont des clés de sauvegarde (drapeau serment_<id>) : ne jamais les renommer.
import { giveItem, onPath } from "../game/conditions";
import { Condition, OathDef, Origin } from "../game/types";

type PierrePath = "marteau" | "tempete" | "batisseur";
const PATH_LABELS: Record<PierrePath, string> = { marteau: "du marteau", tempete: "de la tempête", batisseur: "du Bâtisseur" };

/** Vrai quand cette voie domine chez Pierre, au rang `rank` au moins (un rang = un serment). */
export const pierreOn = (pathId: PierrePath, rank?: number): Condition => onPath("pierre", pathId, rank);

/** Une approche qui n'existe que si cette voie de Pierre domine : sa condition, et son origine. */
export const byOath = (pathId: PierrePath): { when: Condition; origin: Origin } => ({
  when: pierreOn(pathId),
  origin: { invente: `Approche de jeu du lot « Serments », ouverte par la voie ${PATH_LABELS[pathId]}. Absente du livre.` },
});

/** Origine d'une approche que le livre ne raconte pas, dans une mission qui, elle, en vient. */
export const PLAYED: Origin = { invente: "Approche de jeu du lot « Serments » : elle change ce que la mission demande. Le livre ne la raconte pas." };

/** Paragraphes d'un texte : séparés par une ligne vide. */
const paragraphs = (...lines: string[]): string => lines.join("\n\n");

export const OATHS: Record<"pierre_vent" | "pierre_autel" | "pierre_foudre", OathDef> = {
  pierre_vent: {
    id: "pierre_vent",
    heroId: "pierre",
    title: "La rafale",
    text: paragraphs(
      "Le village dort. Pierre, non. Ses paumes sont à vif, et dès qu'il ferme les yeux, son pied glisse de nouveau.",
      "Il refait le compte, comme pour une charpente. La roche était lisse, la pluie tombait droit. Puis cette rafale, venue du vide, qui l'a poussé du bon côté. Le vent ne pousse pas les gens contre les murs. D'habitude, il les décroche.",
      "Derrière la porte, quelque chose souffle, s'arrête, attend.",
      "Sur la table, il y a son marteau, et le pain que l'aubergiste a laissé sans rien demander. Elle a seulement dit qu'une corde, là-haut, ça se tient à deux.",
      "Il reste mille autels à bâtir, et au moins autant de précipices. Il glissera encore. Avant de repartir, Pierre voudrait savoir à qui confier sa vie, la prochaine fois.",
    ),
    options: [
      {
        id: "mains",
        label: "À ses deux mains",
        description: "«\u00A0Le vent tourne, les gens s'en vont. Mes mains, je les ai toujours sur moi.\u00A0»",
        pathId: "marteau",
        resultText:
          "Avant l'aube, Pierre grimpe sans corde au rocher qui domine le village, redescend, et recommence jusqu'à ce que ses doigts ne tremblent plus. Le forgeron, qui a tout vu, cercle son marteau de fer neuf et refuse d'être payé. Derrière la porte, le souffle s'est tu.",
      },
      {
        id: "vent",
        label: "Au vent",
        description: "«\u00A0S'il voulait ma peau, il l'aurait déjà. Autant apprendre sa langue.\u00A0»",
        pathId: "tempete",
        resultText:
          "Pierre ouvre la porte, tend la paume, et se sent un peu bête. Le vent s'y pose, léger comme un oiseau, et ne repart pas. Au matin, il a deux mèches blanches. Son marteau lui paraît plus lourd que la veille, et le chemin deux fois plus court.",
      },
      {
        id: "corde",
        label: "À qui tient la corde",
        description: "«\u00A0Une corde a deux bouts. Il serait temps que je regarde qui est à l'autre.\u00A0»",
        pathId: "batisseur",
        resultText:
          "Au petit déjeuner, Pierre raconte sa chute sans rien arranger. Personne ne rit. L'aubergiste décroche une corde neuve, et deux bûcherons proposent de la porter un bout de chemin. Ils ne savent pas prier, mais ils savent faire un nœud. Pierre leur demande leurs prénoms.",
      },
    ],
    origin: {
      invente:
        "Premier serment du lot « Serments » : la nuit d'après les montagnes, Pierre se demande qui l'a sauvé. Dans le livre, il ne remarque pas le vent qui l'aide (p. 9) ; ici, le doute lui vient au village, et le joueur choisit.",
    },
  },

  pierre_autel: {
    id: "pierre_autel",
    heroId: "pierre",
    title: "Le premier autel",
    text: paragraphs(
      "Maintenant que l'autel est debout, personne n'ose plus s'en approcher. Tout RustaKuchek regarde Pierre ranger ses outils, à bonne distance, les bras croisés.",
      "Une vieille femme se décide. Elle pose la main sur la pierre mouillée. «\u00A0C'est joli. Et ça sert à quoi\u00A0?\u00A0»",
      "Pierre ouvre la bouche. La réponse, il la donne à qui veut depuis trois jours. Ce soir, elle ne vient pas. Il a promis des autels\u00A0; il n'a jamais dit lesquels.",
      "Dans les gravats, il a retrouvé la pointe de cuivre qui coiffait l'ancien toit. Le troll s'en servait de cure-dents. Quand Pierre la lève, les poils de ses bras se dressent.",
      "Un peu plus loin, trois enfants empilent des cailloux\u00A0: leur autel à eux, tout de travers, avec une place pour s'asseoir.",
      "Il reste une nuit avant la route. Tous les suivants ressembleront à celui-ci.",
    ),
    options: [
      {
        id: "muraille",
        label: "Un mur qui tient",
        description: "«\u00A0À rester debout. Le jour où tout s'envole, il faut bien que quelque chose soit cloué.\u00A0»",
        pathId: "marteau",
        effects: [giveItem("marteau_a_piston")],
        resultText:
          "Pierre défait l'autel et le remonte deux fois plus épais. Il y passe la nuit. Au matin, le troll s'y appuie de tout son poids pour se gratter le dos, et rien ne bouge. Le forgeron descend de la colline avec un marteau à piston trop lourd pour lui. «\u00A0Tiens. Moi, il me fait peur.\u00A0»",
      },
      {
        id: "pointe",
        label: "Une pointe vers le ciel",
        description: "«\u00A0À ce que le ciel réponde. Un autel où rien ne tombe, c'est une table.\u00A0»",
        pathId: "tempete",
        effects: [giveItem("paratonnerre_de_cuivre")],
        resultText:
          "Pierre plante la pointe de cuivre au sommet et recule. Le vent monte d'abord, il tourne, il cherche. Puis tout devient blanc. Quand le village rouvre les yeux, la pointe fume, et Pierre rit tout seul. Il la démonte et la fixe au bout d'un manche\u00A0: il en aura besoin pour les autres.",
      },
      {
        id: "seuil",
        label: "Une porte ouverte",
        description: "«\u00A0À s'y retrouver. Si je suis le seul à venir, j'ai bâti une cabane.\u00A0»",
        pathId: "batisseur",
        effects: [giveItem("compas_du_batisseur")],
        resultText:
          "Pierre range son plan et va s'asseoir avec les enfants. Au matin, l'autel a un banc, un auvent et un clou pour les manteaux. La vieille femme apporte une soupe, puis le compas de son mari, qui était maçon. «\u00A0Il mesurait tout. Il disait que c'était pour que les gens tiennent dedans.\u00A0»",
      },
    ],
    origin: {
      invente:
        "Deuxième serment du lot « Serments » : une vieille femme demande à quoi sert un autel. Le livre dit que les gens de RustaKuchek ne savent plus à quoi servent ces roches (p. 11) ; la scène, la pointe de cuivre et les enfants sont inventés.",
    },
  },

  pierre_foudre: {
    id: "pierre_foudre",
    heroId: "pierre",
    title: "La nuit du toit",
    text: paragraphs(
      "Le temple des tempêtes est presque fini quand l'orage arrive. Le sien, Pierre le connaît\u00A0: beaucoup de pluie, beaucoup de bruit, et personne n'est blessé. Celui-ci n'est pas venu pour lui. Il apporte une lumière blanche, et une odeur de cuivre chaud.",
      "Le premier éclair fend l'échafaudage. Tout en haut, à cheval sur la poutre du toit, il y a encore l'apprenti couvreur. Il voulait finir son rang de tuiles.",
      "La ville est sortie. Les vieux prêtres du soleil, qui n'y voient plus, tendent l'oreille. On entend la poutre glisser.",
      "Pierre a ses bras, qui n'ont jamais lâché. Il a ce vent, qui tourne autour de la foudre comme s'il l'avait toujours connue. Et il a, derrière lui, toute une rue qui n'attend peut-être qu'un mot.",
      "Le ciel se rallume. Il n'aura le temps que d'une seule chose.",
    ),
    options: [
      {
        id: "tenir",
        label: "Tenir la poutre",
        description: "«\u00A0Descends doucement, petit. Je suis dessous.\u00A0»",
        pathId: "marteau",
        effects: [giveItem("marteau_a_piston")],
        resultText:
          "La poutre tombe sur ses épaules, et ne va pas plus loin. L'apprenti descend, tuile en main. Pierre tient encore un peu, parce qu'il ne sait plus comment on lâche. On remet la poutre en place le lendemain, à coups de marteau à piston. Elle garde l'empreinte de deux mains, et personne ne propose de la raboter.",
      },
      {
        id: "appeler",
        label: "Appeler l'éclair",
        description: "«\u00A0Pas sur lui. Ici. Sur moi.\u00A0»",
        pathId: "tempete",
        effects: [giveItem("paratonnerre_de_cuivre")],
        resultText:
          "Il lève bien haut une pointe de cuivre. Le vent se dresse d'abord, et la foudre le suit. Elle passe par Pierre, elle entre dans la terre, et l'apprenti n'a rien, à part le hoquet. Au matin, les cheveux de Pierre se dressent encore. Les chats de la ville font un détour, et son marteau lui crépite dans la main.",
      },
      {
        id: "chaine",
        label: "Crier à l'aide",
        description: "«\u00A0Tout le monde à la corde\u00A0! Vous aussi, mon père, elle est devant vous\u00A0!\u00A0»",
        pathId: "batisseur",
        effects: [giveItem("compas_du_batisseur")],
        resultText:
          "Cent mains attrapent la corde. Des calleuses, des dorées, des toutes petites. Le toit s'écroule, l'apprenti est en bas, et personne n'a lâché. Ils rebâtissent ensemble jusqu'au soir, compas en main, sous la pluie. Un vieux prêtre du soleil, à tâtons, demande où l'on range les clous.",
      },
    ],
    origin: {
      invente:
        "Troisième serment du lot « Serments » : un apprenti couvreur sur un toit, dans l'orage, chez les prêtres du soleil. Le temple est dans le livre (p. 54), pas cette nuit-là. La foudre y vient après le vent, parce que l'éclair est le signe de la Chamane.",
    },
  },
};
