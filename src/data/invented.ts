// Registre de tout ce que le jeu INVENTE, DÉDUIT ou MODIFIE par rapport au livre, à faire valider par l'auteur.
// Chaque entrée dit QUOI s'écarte du livre et POURQUOI, page à l'appui, pour que l'auteur puisse trancher.
// Les tests échouent si une donnée d'origine « invente » manque ici, si une entrée ne désigne plus rien,
// ou s'il manque l'entrée d'un contrat, d'un objet donné par un contrat ou d'une fiche à indice.
// Vocabulaire : ce registre emploie les mots de l'interface (« Arme », « Armure », « Bijou »).
// Références : heros:<id> | objet:<id> | chronique:<id> | mission:<id> | option:<mission>/<option> | arc:<id>
//   | caracteristique:<id> | capacite:<id> | troupe:<id> | consommable:<id> | decor:<id> | regle:<nom dans RULES>
// Lot « Équipes » : tout ce qui touche aux équipes (points de vie, bataillons, capacités, consommables,
// décors, emplacements) est une proposition de jeu ; le livre n'en dit rien.
// Ce fichier n'est jamais affiché dans le jeu.

export interface InventedEntry {
  ref: string;
  /**
   * invente = absent du livre ; ecart = présent dans le livre, mais déduit, déplacé ou modifié par le jeu ;
   * regle = un chiffre des règles du jeu (src/data/balance.ts), que le livre ne donne pas.
   */
  nature: "invente" | "ecart" | "regle";
  quoi: string;
  pourquoi: string;
}

/** La convention de jeu commune aux six fiches de lieu à gagner. */
const FICHE_A_GAGNER =
  "Convention de jeu du Jalon 1 : le nom du lieu se voit dès le départ sur le contrat, la fiche se gagne à la première réussite ; l'indice est un texte d'interface, absent du livre.";

export const INVENTED: InventedEntry[] = [
  // ---------- Inventions (absentes du livre) ----------
  {
    ref: "objet:armure_cuir",
    nature: "invente",
    quoi: "L'objet « Armure de cuir » (armure, +2).",
    pourquoi: "Objet générique du Jalon 0, sans source dans le livre ; conservé car c'est une clé de sauvegarde.",
  },
  {
    ref: "option:bandits_ravin/front",
    nature: "invente",
    quoi: "L'option « Attaquer de front » du camp des gnolls.",
    pourquoi: "Alternative de jeu du Jalon 0 : le livre ne raconte que l'attaque de nuit, pendant la tempête (p. 10).",
  },

  // ---------- Inventions du lot « Équipes » : caractéristiques des affrontements ----------
  {
    ref: "caracteristique:nombreux",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « En grand nombre ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre une bande (gnolls, sectateurs, ogres).",
  },
  {
    ref: "caracteristique:solide",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « Solides ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des monstres résistants (golems, troll, ogres).",
  },
  {
    ref: "caracteristique:furtif",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « Furtifs ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle distingue les affrontements contre des ennemis cachés (assassins, sectateurs).",
  },
  {
    ref: "caracteristique:montagne",
    nature: "invente",
    quoi: "La caractéristique d'affrontement « En montagne ».",
    pourquoi: "Caractéristique de jeu du lot « Équipes » : elle décrit le terrain du troll des montagnes ; aucune capacité n'y répond encore.",
  },

  // ---------- Inventions du lot « Équipes » : capacités des héros et des bataillons ----------
  {
    ref: "capacite:brise_roc",
    nature: "invente",
    quoi: "La capacité « Brise-roc » et son chiffre (+6 de puissance).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée à Pierre : +6 de puissance contre les adversaires « Solides ».",
  },
  {
    ref: "capacite:foudre_en_chaine",
    nature: "invente",
    quoi: "La capacité « Foudre en chaîne » et son chiffre (+6 de puissance).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée à la Chamane : +6 de puissance contre les ennemis « En grand nombre ».",
  },
  {
    ref: "capacite:general",
    nature: "invente",
    quoi: "La capacité « Général » et son chiffre (+2 de puissance par bataillon).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée au Prince : +2 de puissance par bataillon présent dans l'équipe.",
  },
  {
    ref: "capacite:duelliste",
    nature: "invente",
    quoi: "La capacité « Duelliste » et son chiffre (+4 de puissance).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée au Prince : +4 de puissance contre les ennemis « Furtifs ».",
  },
  {
    ref: "capacite:pisteurs",
    nature: "invente",
    quoi: "La capacité « Pisteurs » et son chiffre (+4 de puissance).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée aux archers-chasseurs : +4 de puissance contre les ennemis « Furtifs ».",
  },
  {
    ref: "capacite:mur_de_boucliers",
    nature: "invente",
    quoi: "La capacité « Mur de boucliers » et son chiffre (+4 de puissance).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée aux fantassins : +4 de puissance contre les ennemis « En grand nombre ».",
  },
  {
    ref: "capacite:eclats",
    nature: "invente",
    quoi: "La capacité « Éclats » et son chiffre (+4 de puissance).",
    pourquoi: "Capacité de jeu du lot « Équipes », donnée aux apprentis mages : +4 de puissance contre les adversaires « Solides ».",
  },

  // ---------- Inventions du lot « Équipes » : bataillons ----------
  {
    ref: "troupe:archers_chasseurs",
    nature: "invente",
    quoi: "Le bataillon « Archers-chasseurs » et tous ses chiffres : coût 15, effectif 10, puissance 5, limite 3 puis 5 au plus.",
    pourquoi: "Bataillon de jeu du lot « Équipes » : 15 pièces, 10 archers, puissance 5, limite de 3 bataillons (5 au plus), capacité « Pisteurs ».",
  },
  {
    ref: "troupe:fantassins",
    nature: "invente",
    quoi: "Le bataillon « Fantassins » et tous ses chiffres : coût 12, effectif 10, puissance 6, limite 3 puis 5 au plus.",
    pourquoi: "Bataillon de jeu du lot « Équipes » : 12 pièces, 10 fantassins, puissance 6, limite de 3 bataillons (5 au plus), capacité « Mur de boucliers ».",
  },
  {
    ref: "troupe:mages",
    nature: "invente",
    quoi: "Le bataillon « Apprentis mages » et tous ses chiffres : coût 25, effectif 6, puissance 7, limite 2 puis 4 au plus.",
    pourquoi: "Bataillon de jeu du lot « Équipes » : 25 pièces, 6 apprentis, puissance 7, limite de 2 bataillons (4 au plus), capacité « Éclats ».",
  },

  // ---------- Inventions du lot « Équipes » : consommables ----------
  {
    ref: "consommable:parchemin_raccourci",
    nature: "invente",
    quoi: "Le consommable « Parchemin du raccourci », son prix (8 pièces) et son effet.",
    pourquoi: "Consommable de jeu du lot « Équipes » : 8 pièces, durée de la mission × 0,7.",
  },
  {
    ref: "consommable:huile_affutage",
    nature: "invente",
    quoi: "Le consommable « Huile d'affûtage », son prix (8 pièces) et son effet.",
    pourquoi: "Consommable de jeu du lot « Équipes » : 8 pièces, +3 de puissance par héros qui porte une arme.",
  },
  {
    ref: "consommable:bandages",
    nature: "invente",
    quoi: "Le consommable « Bandages », son prix (6 pièces) et son effet.",
    pourquoi: "Consommable de jeu du lot « Équipes » : 6 pièces, pertes des bataillons × 0,5.",
  },

  // ---------- Inventions du lot « Équipes » : décors ----------
  {
    ref: "decor:ravin",
    nature: "invente",
    quoi: "Le décor « Le ravin » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre le contrat « Le camp des gnolls » (p. 10).",
  },
  {
    ref: "decor:sable",
    nature: "invente",
    quoi: "Le décor « Les sables » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre le contrat « Les golems de sable » (p. 17), que le livre situe dans les plaines.",
  },
  {
    ref: "decor:ruines",
    nature: "invente",
    quoi: "Le décor « Les ruines » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre le contrat « Le troll des ruines » (p. 11).",
  },
  {
    ref: "decor:ville",
    nature: "invente",
    quoi: "Le décor « La ville » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre le contrat « Les assassins de la secte » (p. 10).",
  },
  {
    ref: "decor:clairiere",
    nature: "invente",
    quoi: "Le décor « La clairière » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre le contrat « Rituel dans la clairière » (p. 20).",
  },
  {
    ref: "decor:oasis",
    nature: "invente",
    quoi: "Le décor « Le point d'eau » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du lot « Équipes » : il illustre le contrat « D'un point d'eau à l'autre » (p. 22), que le livre situe en forêt.",
  },

  // ---------- Règles chiffrées du lot « Équipes » (src/data/balance.ts) ----------
  {
    ref: "regle:startingGold",
    nature: "regle",
    quoi: "L'or est commun aux trois héros ; la partie commence avec 33 pièces.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : 33 est la somme de l'or que les trois héros avaient chacun au Jalon 0 (10 + 8 + 15). L'or sert surtout à recruter des bataillons.",
  },
  {
    ref: "regle:heroHpLossOnFailure",
    nature: "regle",
    quoi: "Un héros perd 40 % de ses points de vie quand la mission échoue (rien quand elle réussit) ; il ne meurt jamais.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : un échec doit coûter quelque chose au héros sans jamais le retirer du jeu.",
  },
  {
    ref: "regle:heroHpRegenPerMinute",
    nature: "regle",
    quoi: "Un héros au repos récupère 20 % de ses points de vie par minute.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : à ce rythme, un héros blessé repart au bout de deux minutes et demie au plus et retrouve tous ses points de vie en cinq.",
  },
  {
    ref: "regle:heroMinHpToStart",
    nature: "regle",
    quoi: "Sous 50 % de ses points de vie, un héros est « blessé » et ne peut pas partir en mission.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : deux échecs de suite imposent un court repos.",
  },
  {
    ref: "regle:troopPowerPerLevel",
    nature: "regle",
    quoi: "Un bataillon gagne 1 de puissance par niveau au-delà du premier.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : un bataillon aguerri vaut un peu plus qu'une recrue, sans rattraper un héros.",
  },
  {
    ref: "regle:maxTroopsTotal",
    nature: "regle",
    quoi: "Le camp accueille 10 bataillons au plus, tous types confondus.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : une limite d'ensemble, en plus de la limite par type.",
  },
  {
    ref: "regle:capUpgradeCost",
    nature: "regle",
    quoi: "Agrandir de 1 la limite d'un type de bataillon coûte 40 pièces, puis 80, puis 120.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : un second usage de l'or, de plus en plus cher.",
  },
  {
    ref: "regle:troopXpShare",
    nature: "regle",
    quoi: "Chaque bataillon présent reçoit la moitié de l'XP de la mission (le tiers de cette moitié en cas d'échec).",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : les bataillons progressent moins vite que les héros.",
  },
  {
    ref: "regle:troopMaxLevel",
    nature: "regle",
    quoi: "Un bataillon ne dépasse pas le niveau 6.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : au niveau 6, la réduction des pertes atteint son plancher.",
  },
  {
    ref: "regle:troopLossOnSuccess",
    nature: "regle",
    quoi: "Un bataillon perd définitivement 10 % de son effectif quand la mission réussit.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : même une victoire coûte des hommes, mais peu.",
  },
  {
    ref: "regle:troopLossOnFailure",
    nature: "regle",
    quoi: "Un bataillon perd définitivement 40 % de son effectif quand la mission échoue (au moins un homme) ; à 0, il est dissous.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : contrairement aux héros, les bataillons peuvent disparaître.",
  },
  {
    ref: "regle:troopLossReductionPerLevel",
    nature: "regle",
    quoi: "Chaque niveau d'un bataillon au-delà du premier retire 10 % à ses pertes.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : un bataillon aguerri perd moins d'hommes.",
  },
  {
    ref: "regle:troopLossMinFactor",
    nature: "regle",
    quoi: "La réduction des pertes par le niveau ne descend pas sous la moitié.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : un bataillon, même au niveau maximum, perd toujours des hommes.",
  },
  {
    ref: "regle:minBoostedDurationSec",
    nature: "regle",
    quoi: "Une mission raccourcie par un consommable dure au moins 5 secondes.",
    pourquoi: "Proposition de jeu du lot « Équipes », absente du livre : un plancher technique, pour qu'une mission ne soit jamais instantanée.",
  },
  {
    ref: "regle:chestGold",
    nature: "regle",
    quoi: "Les coffres de récompense et leurs couleurs : vert, bleu, violet, or. La couleur est celle de la meilleure récompense : la rareté de l'objet encore à gagner (champ `rarity` de src/data/items.ts), ou l'or (12, 25 et 60 pièces).",
    pourquoi: "Règle absente du livre. Demande de l'auteur (coffre coloré selon la récompense) ; la répartition des objets et les seuils d'or sont des propositions : vert jusqu'à +2, bleu de +2 à +4, violet de +4 à +6, or pour la Relique du culte (+8).",
  },

  // ---------- Écarts : héros ----------
  {
    ref: "heros:pierre",
    nature: "ecart",
    quoi: "30 points de vie, et la capacité « Brise-roc ».",
    pourquoi: "Le livre ne chiffre pas la résistance de Pierre : 30 est une proposition de jeu du lot « Équipes » (le plus endurant des trois). La capacité est consignée à part (capacite:brise_roc).",
  },
  {
    ref: "heros:chamane",
    nature: "ecart",
    quoi: "Le sous-titre « Totems et Tempête » ; 24 points de vie, et la capacité « Foudre en chaîne ».",
    pourquoi: "Formule descriptive du Jalon 0 ; le livre ne donne pas de sous-titre au personnage. Le livre ne chiffre pas non plus sa résistance : 24 est une proposition de jeu du lot « Équipes » (la plus fragile des trois). La capacité est consignée à part (capacite:foudre_en_chaine).",
  },
  {
    ref: "heros:prince",
    nature: "ecart",
    quoi: "Le sous-titre « L'Épée à Fioles » ; 28 points de vie, et les capacités « Général » et « Duelliste ».",
    pourquoi: "Formule descriptive du Jalon 0 ; le livre ne donne pas de sous-titre au personnage. Le livre ne chiffre pas non plus sa résistance : 28 est une proposition de jeu du lot « Équipes ». Les capacités sont consignées à part (capacite:general, capacite:duelliste).",
  },

  // ---------- Écarts : objets ----------
  {
    ref: "objet:marteau_fer",
    nature: "ecart",
    quoi: "Le marteau ne peut être équipé que par Pierre, alors que l'inventaire est commun aux trois héros.",
    pourquoi: "Dans le livre (p. 9), c'est le marteau de charpentier de Pierre ; en faire un objet exclusif est une règle de jeu du lot « Équipes », comme l'inventaire commun lui-même.",
  },
  {
    ref: "objet:gant_cuivre",
    nature: "ecart",
    quoi: "Le gant est rangé dans l'emplacement « Bijou », pas dans celui de l'arme ; il ne peut être équipé que par la Chamane.",
    pourquoi: "Dans le livre (p. 3), le gant est l'arme de la Chamane ; l'emplacement du Jalon 0 est conservé pour ne pas modifier les sauvegardes. En faire un objet exclusif est une règle de jeu du lot « Équipes », l'inventaire étant désormais commun.",
  },
  {
    ref: "objet:epee_steampunk",
    nature: "ecart",
    quoi: "L'épée ne peut être équipée que par le Prince, alors que l'inventaire est commun aux trois héros.",
    pourquoi: "Dans le livre (p. 2), c'est l'épée du Prince ; en faire un objet exclusif est une règle de jeu du lot « Équipes », comme l'inventaire commun lui-même.",
  },
  {
    ref: "objet:fiole_poison",
    nature: "ecart",
    quoi: "Une fiole de poison portée en bijou (+4) par n'importe quel héros, butin du rituel dans la clairière.",
    pourquoi: "Dans le livre (p. 2), les fioles se logent dans l'épée du Prince ou dans le poignard des assassins ; rien n'en fait un bijou, ni le butin d'un rituel. Objet, emplacement et bonus du Jalon 0, gelés (clé de sauvegarde).",
  },
  {
    ref: "objet:totem_tempete",
    nature: "ecart",
    quoi: "Le totem de tempête est le butin du troll des ruines, et n'importe quel héros peut le porter.",
    pourquoi: "Dans le livre (p. 14), la Chamane tient ce totem de sa sœur : ce n'est pas le butin d'un troll. Le lien avec le troll vient du Jalon 0 (récompense gelée) ; depuis le Jalon 1 la description ne dit plus d'où vient le totem, pour ne plus contredire le livre. À trancher : le laisser au troll, ou le réserver à la Chamane.",
  },
  {
    ref: "objet:dent_de_golem",
    nature: "ecart",
    quoi: "Un héros prend une dent sur les golems de sable des plaines (objet du contrat « Les golems de sable », bijou +3).",
    pourquoi: "Le livre montre des dents de golem parmi les trophées pendus chez le dragon guerrier (p. 39) ; il ne dit pas qu'un héros en prend une sur les golems des plaines (p. 17). Lien objet-contrat déduit, bonus de jeu.",
  },
  {
    ref: "objet:poignard_fiole",
    nature: "ecart",
    quoi: "Le nom « Poignard à fiole », et le fait qu'un héros en récupère un sur les assassins de la secte (arme +4).",
    pourquoi: "Le livre décrit le mécanisme (p. 2 : les assassins ont une fiole dans leurs poignards, qui change un simple couteau en arme empoisonnée) sans nommer l'objet ni le donner à un héros. Lien objet-contrat déduit, bonus de jeu.",
  },
  {
    ref: "objet:relique_du_culte",
    nature: "ecart",
    quoi: "Les ogres du contrat « D'un point d'eau à l'autre » détiennent une relique, et un héros peut la porter en bijou (+8).",
    pourquoi: "Dans le livre (p. 74), la relique est aux mains de sectateurs, lors d'un autre rituel : c'est l'objet qui leur permet de lancer un sort qui n'est pas le leur. Rien ne dit que les ogres en ont une, ni ce qu'elle apporte à qui la porte. Lien objet-contrat inventé (variante possible : aucun objet pour ce contrat).",
  },

  // ---------- Écarts : contrats ----------
  {
    ref: "mission:bandits_ravin",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable ; il donne l'« Armure de cuir », une seule fois. Lot « Équipes » : une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « En grand nombre » ; décor « Le ravin ».",
    pourquoi: "Dans le livre (p. 10), Pierre met le camp en déroute en chemin, une seule fois. L'armure de cuir n'a pas de source dans le livre : la donner ici est une décision de jeu du Jalon 1, pour que cet objet du Jalon 0 soit enfin obtenable. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu du lot « Équipes », absentes du livre.",
  },
  {
    ref: "mission:golems_de_sable",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable, avec une issue (réussite ou échec) ; il donne la « Dent de golem ». Lot « Équipes » : une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « Solides » ; décor « Les sables ».",
    pourquoi: "Dans le livre (p. 16-17), c'est une scène du Prince, vécue une fois, et le chapitre s'arrête quand un second golem arrive : l'issue n'est pas écrite. Le livre dit aussi que les golems se lèvent « suite à la pluie » et sortent quand elle cesse : le texte du jeu garde cet ordre. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu du lot « Équipes », absentes du livre.",
  },
  {
    ref: "mission:troll_montagne",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable ; il donne le « Totem de tempête » (voir l'entrée de cet objet). Lot « Équipes » : une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « Solides » et « En montagne » ; décor « Les ruines ».",
    pourquoi: "Dans le livre (p. 11), la rencontre avec le troll n'arrive qu'à Pierre, une seule fois, et le livre ne prête aucun butin au troll : Pierre le renvoie à ses rêves, puis relève les ruines. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu du lot « Équipes », absentes du livre.",
  },
  {
    ref: "mission:assassins_secte",
    nature: "ecart",
    quoi: "L'affrontement est situé à Lunasplendida ; contrat ouvert aux trois héros et rejouable ; il donne le « Poignard à fiole » ; le texte dit « la secte », et « la guilde des assassins ». Lot « Équipes » : une équipe de 2 héros, 2 bataillons et 2 consommables au plus ; affrontement « Furtifs » ; décor « La ville ».",
    pourquoi: "Le livre dit qu'à la capitale la Chamane cherche à comprendre les assassins de la secte lancés à sa poursuite, sans secours de la guilde (p. 10), et que leur troupe se fait battre plus tard, sans dire où (p. 18). Le lieu de l'affrontement est donc déduit ; il n'est pas à Obscuraluna, qui est la ville de la guilde et non de la secte. Le mot « la secte » est celui de la p. 10, pour l'organisation que le jeu appelle ailleurs « le culte » (voir l'entrée mission:ogres_points_eau, où la question est posée à l'auteur) ; « la guilde » est celle des assassins, qui gouverne Obscuraluna (p. 10). Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu du lot « Équipes », absentes du livre.",
  },
  {
    ref: "mission:culte_ombres",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros et rejouable ; il donne la « Fiole de poison ». Lot « Équipes » : une équipe de 3 héros, 3 bataillons et 2 consommables au plus ; affrontement « En grand nombre » et « Furtifs » ; décor « La clairière ».",
    pourquoi: "Dans le livre (p. 20), la scène n'est vécue qu'une fois, par un seul personnage qui choisit d'observer ; la fiole de poison vient de l'équipement du Prince et des assassins (p. 2), pas de ce rituel. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu du lot « Équipes », absentes du livre.",
  },
  {
    ref: "mission:ogres_points_eau",
    nature: "ecart",
    quoi: "Contrat ouvert aux trois héros, rejouable, sans choix ; il donne la « Relique du culte » ; le texte dit « le culte », sans complément. Lot « Équipes » : une équipe de 3 héros, 3 bataillons et 2 consommables au plus ; affrontement « Solides » et « En grand nombre » ; décor « Le point d'eau ».",
    pourquoi: "Dans le livre (p. 21-23), c'est un épisode unique de Pierre et de l'inconnue, qui s'achève aux ruines d'Eleniusos : le contrat n'en garde que la traque des ogres, pour laisser la scène des ruines à l'histoire de Pierre. Le livre écrit ici « culte des nuits » (p. 22) et ailleurs « culte des ombres » (p. 19), « assassins du culte » (p. 13) ou « la secte » (p. 10), pour la même organisation. Le jeu dit « le culte » (ogres, relique, « sectateurs » du rituel) et « la secte » (assassins, comme à la p. 10), jamais « culte des nuits », pour ne pas le confondre avec la déesse de la nuit. À trancher par l'auteur : un seul mot dans tout le jeu, ou les deux. Les emplacements de l'équipe, les caractéristiques de l'affrontement et le décor sont des propositions de jeu du lot « Équipes », absentes du livre.",
  },

  // ---------- Écarts : fiches de lieu ----------
  {
    ref: "chronique:chr_pays_de_pierre",
    nature: "ecart",
    quoi: "Le titre « Le pays de Pierre » est une périphrase.",
    pourquoi: "Le livre décrit ce lieu reculé sans le nommer (p. 8). Le jeu n'écrit pas qu'il s'appelle Telenore : ce nom n'apparaît qu'une fois (p. 5), sans dire s'il désigne une région, un pays ou le monde. À trancher par l'auteur.",
  },
  {
    ref: "chronique:lieu_route_des_messagers",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le camp des gnolls ») ; la majuscule de « Messagers » ; « Au-delà des montagnes ».",
    pourquoi: `${FICHE_A_GAGNER} Le livre écrit « la route des messagers », tout en minuscules (p. 10). « Au-delà des montagnes » est déduit : Pierre franchit la chaîne qui coupe son pays du monde (p. 8-9) avant de demander son chemin pour la capitale (p. 10). La précision évite de lire « la capitale » comme celle du pays de Pierre. À valider par l'auteur.`,
  },
  {
    ref: "chronique:lieu_plaines",
    nature: "ecart",
    quoi: "Le titre « Les plaines », sans nom de pays ; l'indice et la condition de révélation (réussir « Les golems de sable ») ; les « rôdeurs de sable » y sont dits golems.",
    pourquoi: `${FICHE_A_GAGNER} Le livre dit seulement que le Prince « arpente les plaines » (p. 16) ; le jeu n'y accole pas le nom de son pays, dont le livre hésite encore sur la graphie (p. 16 et 33). Le livre appelle les mêmes créatures « rôdeurs de sable » (p. 16) puis « golems de sable » (p. 17) : la fiche emploie les deux mots, pour que le joueur y retrouve ce qu'il vient d'affronter.`,
  },
  {
    ref: "chronique:lieu_rustakuchek",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le troll des ruines ») ; « au nord du pays que Pierre traverse », sans nommer ce pays ; « Pierre, venu de loin ».",
    pourquoi: `${FICHE_A_GAGNER} Le livre situe le village « dans le nord du pays » (p. 11) sans nommer ce pays. D'après les p. 8 à 11, c'est celui où Pierre voyage après avoir franchi les montagnes, et non le lieu reculé d'où il vient : il s'étonne d'y découvrir d'anciens temples (p. 11). La fiche le dit pour qu'on ne lise pas « le pays de Pierre » ; à valider par l'auteur. Le livre parle des temples « du dieu des tempêtes », que la fiche appelle aussi Zékrom (nom donné p. 6).`,
  },
  {
    ref: "chronique:lieu_lunasplendida",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les assassins de la secte ») ; « au-delà des montagnes ».",
    pourquoi: `${FICHE_A_GAGNER} Le texte de la fiche suit la p. 10 et nomme Obscuraluna, décrite sur la même page ; il n'en garde que la capitale, la Chamane et ses poursuivants. « Au-delà des montagnes » est déduit des p. 8 à 10 (voir la fiche de la route des Messagers) : la capitale n'est pas celle du pays de Pierre. À valider par l'auteur.`,
  },
  {
    ref: "chronique:lieu_clairiere_en_creux",
    nature: "ecart",
    quoi: "Le titre « La clairière en creux » est une périphrase ; l'indice et la condition de révélation (réussir « Rituel dans la clairière »).",
    pourquoi: `${FICHE_A_GAGNER} Le livre ne donne pas de nom à cette clairière (p. 20) ; la fiche s'arrête aux flammes vertes et ne raconte pas la fin du rituel.`,
  },
  {
    ref: "chronique:lieu_territoire_dragon_voleur",
    nature: "ecart",
    quoi: "Fiche composée pour le jeu ; elle nomme les ruines d'Eleniusos ; l'indice et la condition de révélation (réussir « D'un point d'eau à l'autre »).",
    pourquoi: `${FICHE_A_GAGNER} Le livre n'emploie « le territoire du dragon voleur » qu'une fois (p. 21) et ne le décrit pas : la fiche assemble ce que la scène en montre (p. 21-23 : forêt, points d'eau, rivière et ruines au nord-ouest, rencontre de Pierre et de l'inconnue). Elle ne dit pas si le dragon voleur est le dragon du pays cité dans la fiche de Lunasplendida. À trancher : nommer Eleniusos dès maintenant, ou attendre l'histoire de Pierre.`,
  },
];
