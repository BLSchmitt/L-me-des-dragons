// Les chroniques de l'écran Histoire. Jalon 1 : les sept fiches de catégorie « lieu ».
// Un lieu est une chronique de catégorie « lieu » ; c'est elle que désigne `MissionDef.locationId`.
// Le NOM d'un lieu se voit dès le départ sur son contrat ; c'est la FICHE (le texte) qui se gagne,
// à la première réussite du contrat, quel que soit le héros. Tant qu'elle est verrouillée, l'écran
// montre « ??? » et l'indice (`hint`), qui nomme le contrat à réussir.
// Textes : troisième personne, adaptations condensées du livre (paragraphes séparés par une ligne vide).
// `origin` = page du livre relue pour écrire la fiche. Ordre : « Le pays de Pierre », puis l'ordre des contrats.
import { ChronicleDef } from "../game/types";

export const CHRONICLES: ChronicleDef[] = [
  {
    id: "chr_pays_de_pierre",
    category: "lieu",
    title: "Le pays de Pierre",
    text: [
      "Un pays reculé, à l'écart du monde.",
      "Ce fut autrefois une puissante place de commerce. Puis les tempêtes sont venues\u00A0: les navires ont cessé d'y accoster, et le négoce avec le dehors s'est éteint. À pied, on n'y entre guère, car une chaîne de montagnes le coupe de tout le reste.",
      "Le Dieu des tempêtes y est encore vénéré\u00A0; en tout cas, il lui reste là-bas au moins un temple. Dans le monde, ses temples sont presque plus rares que ses fidèles.",
    ].join("\n\n"),
    origin: { livre: 8 },
  },
  {
    id: "lieu_route_des_messagers",
    category: "lieu",
    title: "La route des Messagers",
    text: [
      "Au-delà des montagnes, la route qui mène à Lunasplendida, la capitale.",
      "Pierre la prend après avoir demandé son chemin au premier village humain qu'il rencontre\u00A0: c'est la plus fiable, la moins dangereuse, et surtout la plus courte.",
      "C'est pourtant en chemin, au bord d'un ravin, que des bandits gnolls ont dressé leur camp de tentes.",
    ].join("\n\n"),
    hint: "Réussis le contrat «\u00A0Le camp des gnolls\u00A0».",
    revealedWhen: { type: "missionSucceeded", missionId: "bandits_ravin" },
    origin: { livre: 10 },
  },
  {
    id: "lieu_plaines",
    category: "lieu",
    title: "Les plaines",
    text: [
      "Des plaines que le Prince arpente, seul face au monde.",
      "Quand la pluie se lasse et que les nuages partent chercher une autre terre, le pays s'éclaire. Au milieu, un village a l'air de régner sur toute la contrée\u00A0: là où la fumée s'échappe des cheminées, la vie demeure.",
      "Mais sitôt la pluie partie, les rôdeurs de sable sortent\u00A0: d'énormes golems. Que viennent-ils chercher si loin dans les terres\u00A0? On raconte que les monstres se sont mis à bouger en prélude à la guerre.",
    ].join("\n\n"),
    hint: "Réussis le contrat «\u00A0Les golems de sable\u00A0».",
    revealedWhen: { type: "missionSucceeded", missionId: "golems_de_sable" },
    origin: { livre: 16 },
  },
  {
    id: "lieu_rustakuchek",
    category: "lieu",
    title: "RustaKuchek",
    text: [
      "Un petit village, au nord du pays que Pierre traverse.",
      "Les gens d'ici sont remarquablement ouverts aux autres religions. À la lisière de leurs villages, et parfois dans des endroits improbables, on trouve d'étranges tas de roche dont ils ne savent plus la raison\u00A0: d'anciens temples de Zékrom, le Dieu des tempêtes. Pierre, venu de loin, ne s'attendait pas à en trouver là.",
      "Derrière les ruines de celui de RustaKuchek, un troll des montagnes dort d'un sommeil de cimetière. Ce qu'un troll des montagnes fait dans une plaine, personne ne le comprend.",
    ].join("\n\n"),
    hint: "Réussis le contrat «\u00A0Le troll des ruines\u00A0».",
    revealedWhen: { type: "missionSucceeded", missionId: "troll_montagne" },
    origin: { livre: 11 },
  },
  {
    id: "lieu_lunasplendida",
    category: "lieu",
    title: "Lunasplendida",
    text: [
      "La capitale, au-delà des montagnes.",
      "On la gagne par la route des Messagers. L'ordre y règne sans partage\u00A0: tout le contraire d'Obscuraluna, la ville que gouverne la guilde des assassins.",
      "C'est à Lunasplendida que Pierre rencontre la Chamane. Elle veut entrer en contact avec le dragon du pays, et percer à jour les assassins qui la traquent. Ils sont de la secte, pas de la guilde\u00A0: celle-ci ne lui sera d'aucune aide.",
    ].join("\n\n"),
    hint: "Réussis le contrat «\u00A0Les assassins de la secte\u00A0».",
    revealedWhen: { type: "missionSucceeded", missionId: "assassins_secte" },
    origin: { livre: 10 },
  },
  {
    id: "lieu_clairiere_en_creux",
    category: "lieu",
    title: "La clairière en creux",
    text: [
      "Une clairière en creux, à plusieurs heures de marche d'un village.",
      "Des sectateurs encapuchonnés s'y retrouvent à la nuit, par petits groupes, torches à la main. Ils disposent des pierres avec précision pour tracer sur le sol un cercle de runes\u00A0: vu d'en haut, le résultat est flagrant.",
      "Viennent ensuite les bougies, le chant, le sang. Alors les flammes changent de couleur, peu à peu, jusqu'à devenir vertes.",
    ].join("\n\n"),
    hint: "Réussis le contrat «\u00A0Rituel dans la clairière\u00A0».",
    revealedWhen: { type: "missionSucceeded", missionId: "culte_ombres" },
    origin: { livre: 20 },
  },
  {
    id: "lieu_territoire_dragon_voleur",
    category: "lieu",
    title: "Le territoire du dragon voleur",
    text: [
      "Une forêt, sur les terres du dragon voleur.",
      "Des ogres du culte s'y déplacent de point d'eau en point d'eau. Au nord-ouest coule une rivière\u00A0; de ce côté se trouvent aussi les ruines d'Eleniusos.",
      "C'est là que Pierre, au beau milieu d'une tempête, croise une inconnue à l'air féroce et distingué, elle aussi sur la piste du culte. Elle se méfie de ce voyageur si à l'aise dans l'obscurité\u00A0: et si c'était lui, le dragon voleur\u00A0?",
    ].join("\n\n"),
    hint: "Réussis le contrat «\u00A0D'un point d'eau à l'autre\u00A0».",
    revealedWhen: { type: "missionSucceeded", missionId: "ogres_points_eau" },
    origin: { livre: 21 },
  },
];
