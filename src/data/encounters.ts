// Les rencontres : un compagnon croisé à la fin d'une mission (MissionDef.encounter).
// Le joueur choisit UNE fois, pour toujours : accueillir le compagnon, avec un tempérament qui lui donne
// 2 points (TEMPER), ou le laisser partir contre un vrai avantage : un objet qui sert longtemps et un peu
// d'or, ou beaucoup d'XP. Un compagnon refusé est perdu.
// Le texte de l'option de refus le dit clairement : « Choix définitif ».
// Les ids d'options sont écrits dans les sauvegardes (drapeau rencontre_<heroId>) : ne jamais les renommer.
import { giveGold, giveItem } from "../game/conditions";
import { EncounterDef } from "../game/types";
import { refusalGold, refusalXp } from "./balance";

/** Points donnés par un tempérament. */
const TEMPER = 2;

/** Ce que laisse un compagnon qu'on n'accueille pas : son objet, et un peu d'or. */
const partingGift = (itemId: string, level: number) => [giveItem(itemId), giveGold(refusalGold(level))];
/** « 30 pièces » */
const coins = (level: number): string => `${refusalGold(level)}\u00A0pièces`;

/** Paragraphes d'un texte : séparés par une ligne vide. */
const paragraphs = (...lines: string[]): string => lines.join("\n\n");

export const ENCOUNTERS = {
  mercenaire: {
    heroId: "mercenaire",
    level: 2,
    text: paragraphs(
      "Le dernier gardien du pont pose son épée. Il n'est pas blessé, seulement fatigué de son employeur, qui ne l'a pas payé depuis l'automne.",
      "«\u00A0Aldric\u00A0», dit-il. «\u00A0Je me bats bien, je mange peu, je ne chante pas. Tu m'embauches, ou je te laisse mon espadon et on est quittes.\u00A0»",
    ),
    options: [
      {
        id: "lame",
        label: "Lame",
        description: "Aldric rejoint l'équipe et se bat en première ligne.",
        recruits: true,
        bonus: { force: TEMPER },
        resultText: "Aldric crache dans sa main et la tend. «\u00A0Devant, alors. C'est là qu'on voit le mieux.\u00A0»",
      },
      {
        id: "capitaine",
        label: "Capitaine",
        description: "Aldric rejoint l'équipe et prend les troupes en main.",
        recruits: true,
        bonus: { meneur: TEMPER },
        resultText: "Aldric regarde les hommes et soupire. «\u00A0On va commencer par leur apprendre la gauche et la droite.\u00A0»",
      },
      {
        id: "refuser",
        label: "Le laisser partir",
        description: `Reçois son espadon et ${coins(2)}. Choix définitif\u00A0: Aldric ne reviendra pas.`,
        recruits: false,
        effects: partingGift("espadon", 2),
        resultText: "Aldric laisse l'espadon contre le parapet, avec la caisse du péage, et s'en va vers le sud, les mains dans les poches. Il ne se retourne pas.",
      },
    ],
    origin: { invente: "Rencontre du lot « Compagnons » : un mercenaire impayé, au bout d'un pont. Absente du livre." },
  },
  eclaireuse: {
    heroId: "eclaireuse",
    level: 3,
    text: paragraphs(
      "La piste s'arrête au pied d'un hêtre. Dans le hêtre, il y a une jeune femme, et dans ses mains, un arc bandé.",
      "«\u00A0Trois jours que j'efface ces traces, et trois jours que tu les retrouves\u00A0», dit Ysaline. Elle baisse son arc. «\u00A0Soit on travaille ensemble, soit je change de métier.\u00A0»",
    ),
    options: [
      {
        id: "chasseuse",
        label: "Chasseuse",
        description: "Ysaline rejoint l'équipe et part toujours devant.",
        recruits: true,
        bonus: { agilite: TEMPER },
        resultText: "Ysaline saute de sa branche sans faire craquer une feuille. Elle est déjà vingt pas plus loin.",
      },
      {
        id: "guide",
        label: "Guide",
        description: "Ysaline rejoint l'équipe et montre le chemin aux autres.",
        recruits: true,
        bonus: { meneur: TEMPER },
        resultText: "«\u00A0Marchez où je marche\u00A0», dit Ysaline. Tout le monde regarde ses pieds, et tout le monde passe.",
      },
      {
        id: "refuser",
        label: "La laisser partir",
        description: `Reçois sa cape et ${coins(3)}. Choix définitif\u00A0: Ysaline ne reviendra pas.`,
        recruits: false,
        effects: partingGift("cape_d_ombre", 3),
        resultText: "Ysaline laisse sur la branche sa cape et la bourse de la caravane. «\u00A0Elle te servira plus qu'à une fleuriste.\u00A0» Cette fois, sa piste est introuvable.",
      },
    ],
    origin: { invente: "Rencontre du lot « Compagnons » : une éclaireuse qui efface des traces. Absente du livre." },
  },
  champion_nuit: {
    heroId: "champion_nuit",
    level: 4,
    text: paragraphs(
      "Les tribuns balaient le plâtre. Le champion de la déesse de la nuit attend Pierre près de la grande porte, là où il fait le plus sombre.",
      "«\u00A0Elle te doit beaucoup, et moi aussi. Je peux marcher avec toi, ou te laisser ce qu'elle a de plus précieux et retourner à l'ombre. Pas les deux\u00A0: une dette ne se paie qu'une fois.\u00A0»",
    ),
    options: [
      {
        id: "ombre",
        label: "Ombre",
        description: "Le Champion rejoint l'équipe, silencieux et rapide.",
        recruits: true,
        bonus: { agilite: TEMPER },
        resultText: "Le Champion hoche la tête. À la sortie, Pierre se retourne pour lui parler\u00A0: il marche déjà devant.",
      },
      {
        id: "priere",
        label: "Prière",
        description: "Le Champion rejoint l'équipe et prie pour elle chaque soir.",
        recruits: true,
        bonus: { magie: TEMPER },
        resultText: "Le Champion s'agenouille un instant dans le noir. Quand il se relève, les torches ont baissé d'un ton.",
      },
      {
        id: "benediction",
        label: "La bénédiction",
        description: `Reçois la Bénédiction et ${coins(4)}. Choix définitif\u00A0: le Champion disparaît.`,
        recruits: false,
        effects: partingGift("benediction_nuit", 4),
        resultText: "Une main froide se pose sur les yeux de Pierre. Quand il les rouvre, l'obscurité s'ouvre un peu devant lui. Près de la porte, il ne reste qu'une bourse noire.",
      },
    ],
    origin: { invente: "Rencontre du lot « Compagnons » : dans le livre (p. 12), Pierre reçoit la bénédiction ; que le champion propose de l'accompagner est inventé." },
  },
  gnoll: {
    heroId: "gnoll",
    level: 5,
    text: paragraphs(
      "Le voleur est coincé. Il est petit, trapu, il sent très fort, et il a des yeux tout ronds. Pierre connaît ces yeux\u00A0: il les a poussés dans un ravin.",
      "Le gnoll tremble, puis tend le dernier jambon à deux mains. Il n'a pas volé tout l'hiver pour lui\u00A0: il suivait Pierre, et faisait des réserves. Il a l'air de vouloir rester.",
    ),
    options: [
      {
        id: "costaud",
        label: "Costaud",
        description: "Grands-Yeux rejoint l'équipe et tape sur ce qu'on lui montre.",
        recruits: true,
        bonus: { force: TEMPER },
        resultText: "Grands-Yeux ramasse sa massue, la soulève au-dessus de sa tête et tombe à la renverse. Il recommence. C'est mieux.",
      },
      {
        id: "fouineur",
        label: "Fouineur",
        description: "Grands-Yeux rejoint l'équipe et passe par les petits trous.",
        recruits: true,
        bonus: { agilite: TEMPER },
        resultText: "Grands-Yeux disparaît sous une clôture et revient avec les clés du village. Il faudra lui apprendre à les rendre.",
      },
      {
        id: "vaincre",
        label: "Le vaincre",
        description: "Un beau combat, et une belle leçon. Choix définitif\u00A0: Grands-Yeux ne reviendra pas.",
        recruits: false,
        xp: refusalXp(5),
        resultText: "Grands-Yeux se bat bien mieux qu'au ravin, et Pierre aussi. À la fin, le gnoll s'enfuit vers les crêtes. Le jambon est resté.",
      },
    ],
    origin: { invente: "Rencontre du lot « Compagnons » : le livre montre le gnoll aux grands yeux au bord du ravin (p. 10) ; qu'il en remonte et s'attache à Pierre est inventé." },
  },
  apprentie: {
    heroId: "apprentie",
    level: 5,
    text: paragraphs(
      "Le bâton cesse de vibrer, et toutes les cheminées du bourg se rallument en même temps. Une jeune femme sort de derrière le puits, les sourcils roussis.",
      "«\u00A0Il avait faim, je lui ai donné une bougie, et après je n'ai plus su l'arrêter\u00A0», avoue Faustine. «\u00A0Mon maître ne voudra pas me reprendre. Et toi, tu cherches quelqu'un\u00A0?\u00A0»",
    ),
    options: [
      {
        id: "fougueuse",
        label: "Fougueuse",
        description: "Faustine rejoint l'équipe. Mieux vaut se tenir derrière elle.",
        recruits: true,
        bonus: { magie: TEMPER },
        resultText: "Faustine applaudit, et ses mains font des étincelles. Quelqu'un va remplir un seau, par prudence.",
      },
      {
        id: "debrouillarde",
        label: "Débrouillarde",
        description: "Faustine rejoint l'équipe et court plus vite que ses incendies.",
        recruits: true,
        bonus: { agilite: TEMPER },
        resultText: "Faustine a déjà fait son sac. Il était prêt depuis le premier incendie, explique-t-elle.",
      },
      {
        id: "refuser",
        label: "La laisser partir",
        description: `Reçois son grimoire et ${coins(5)}. Choix définitif\u00A0: Faustine ne reviendra pas.`,
        recruits: false,
        effects: partingGift("grimoire_roussi", 5),
        resultText: "Faustine pose son grimoire sur la margelle, et ses économies pour les dégâts. «\u00A0Attention à la page douze. Enfin, à ce qu'il en reste.\u00A0» Elle prend la route, et une haie se met à fumer derrière elle.",
      },
    ],
    origin: { invente: "Rencontre du lot « Compagnons » : une apprentie et un bâton qui avale les flammes. Absente du livre, qui parle seulement d'apprentis (p. 68) et d'objets nourris de magie (p. 63)." },
  },
} satisfies Record<string, EncounterDef>;
