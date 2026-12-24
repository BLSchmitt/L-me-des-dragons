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

/** La convention de jeu commune aux fiches ouvertes au Jalon 2. */
const FICHE_JALON_2 = "Convention de jeu du Jalon 2 : la fiche s'ouvre par l'histoire, un contrat ou un niveau ; l'indice est un texte d'interface, absent du livre.";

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

  // ---------- Inventions du Jalon 2 : décors ----------
  {
    ref: "decor:temple_tempete",
    nature: "invente",
    quoi: "Le décor « Le temple sous l'orage » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du Jalon 2 : il illustre le chapitre « Le serment sous l'orage » (p. 6-7) et le contrat « Un millier d'autels ».",
  },
  {
    ref: "decor:montagnes",
    nature: "invente",
    quoi: "Le décor « Les montagnes » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du Jalon 2 : il illustre les chapitres « Franchir l'infranchissable » (p. 7-9) et « Les deux grolls » (p. 53-54).",
  },
  {
    ref: "decor:temple_nuit",
    nature: "invente",
    quoi: "Le décor « Le temple de la nuit » (identifiant d'image et nom lu par le lecteur d'écran).",
    pourquoi: "Décor de jeu du Jalon 2 : il illustre le chapitre « Le Bâtisseur » (p. 12).",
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
    pourquoi: "Règle absente du livre. Demande de l'auteur (coffre coloré selon la récompense) ; la répartition des objets et les seuils d'or sont des propositions : vert jusqu'à +2, bleu de +2 à +4, violet de +4 à +6, or pour la Relique du culte et la Bénédiction de la nuit (+8).",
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

  // ---------- Écarts du Jalon 2 : objets de l'histoire de Pierre ----------
  {
    ref: "objet:cape_toute_epreuve",
    nature: "ecart",
    quoi: "La cape est une armure (+4, coffre violet), gagnée au premier chapitre ; elle ne peut être équipée que par Pierre.",
    pourquoi: "Dans le livre (p. 9), Pierre met la cape, orgueil de sa famille, avant de repartir vers le temple ; elle n'est la récompense de rien et n'a pas de chiffre. Le bonus et le choix d'en faire un objet exclusif sont des règles de jeu du Jalon 2.",
  },
  {
    ref: "objet:benediction_nuit",
    nature: "ecart",
    quoi: "La bénédiction de la déesse de la nuit est un bijou (+8, coffre or), gagné au chapitre « Le Bâtisseur » ; elle ne peut être équipée que par Pierre.",
    pourquoi: "Dans le livre (p. 12), c'est un don et non un objet : Pierre y gagne de voir un peu dans le noir. En faire un bijou, le chiffrer (autant que la Relique du culte, le meilleur bijou déjà accessible) et en faire un objet exclusif sont des règles de jeu du Jalon 2.",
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

  // ---------- Écarts du Jalon 2 : l'histoire de Pierre ----------
  {
    ref: "arc:arc_pierre",
    nature: "ecart",
    quoi: "L'histoire de Pierre en sept chapitres, tous réservés à Pierre, dans cet ordre ; son titre, « Le marteau et la pierre » ; la ligne « Autels relevés : n / 1 000 ».",
    pourquoi: "Le titre est celui d'une partie du livre (p. 32) ; le découpage, l'ordre des chapitres 6 et 7 et les contrats à réussir entre deux chapitres sont des choix du jeu. Le compte des autels additionne les réussites du chapitre « L'autel de RustaKuchek » et du contrat « Un millier d'autels » : le livre promet mille autels (p. 7) sans les compter.",
  },
  {
    ref: "mission:pierre_01_serment",
    nature: "ecart",
    quoi: "Chapitre 1 de l'histoire de Pierre. Le texte resserre en une seule prière les trois promesses ; le texte d'échec et la réplique finale sur la cape.",
    pourquoi: "Dans le livre (p. 5-9), Pierre surenchérit trois fois avant que l'éclair ne tombe, puis rentre après trois jours et trois nuits ; le jeu garde l'ordre et la voix (« je »), et regroupe. Le livre ne raconte aucun échec : ici, Pierre se relève et recommence. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_02_montagnes",
    nature: "ecart",
    quoi: "Chapitre 2. La glissade rattrapée par une rafale, l'étape au premier village racontée comme une scène, et le texte d'échec (un sentier effondré).",
    pourquoi: "Le livre (p. 7-9) dit seulement que le pouvoir de Pierre se réveille dans les montagnes sans qu'il le remarque, puis que la tempête se calme au premier village : la glissade est inventée pour le montrer. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_03_butin",
    nature: "ecart",
    quoi: "Chapitre 3, ouvert par la réussite du contrat « Le camp des gnolls ». Le retour au village devient une mission, avec ses gains en pièces et un texte d'échec (la sangle qui casse) ; le passage à Obscuraluna suit aussitôt.",
    pourquoi: "Dans le livre (p. 10), la bataille et le butin rendu tiennent en quelques lignes ; le jeu laisse la bataille au contrat. Pierre y reçoit de l'argent, que le jeu compte en or. La rencontre du nécromancien, située entre les deux, est renvoyée à une chronique. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_04_rustakuchek",
    nature: "ecart",
    quoi: "Chapitre 4, ouvert par la réussite du contrat « Le troll des ruines » ; il ouvre le contrat « Un millier d'autels ». Le troll s'y est rendormi ; le compte « neuf cent quatre-vingt-dix-neuf » ; le texte d'échec.",
    pourquoi: "Dans le livre (p. 11), la rencontre du troll et la réparation du temple forment une seule scène ; le jeu en fait un contrat puis un chapitre, d'où un troll qui se réveille une seconde fois. Le livre ne dit pas que cet autel est le premier des mille : c'est la ligne « Autels relevés » du jeu qui commence là. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_05_batisseur",
    nature: "ecart",
    quoi: "Chapitre 5, ouvert par une réussite du contrat « Un millier d'autels ». Le joueur peut refuser (« Ne pas faire cette mission ») sans rien perdre ; un second héros et des bataillons peuvent accompagner Pierre ; le texte d'échec.",
    pourquoi: "Dans le livre (p. 12), Pierre accepte, et ce sont les tribuns de la nuit qui se battent avec lui. Le refus est une règle de jeu demandée pour toutes les propositions. Le nom de la déesse de la nuit, provisoire dans le livre, n'est jamais écrit : le jeu garde cette périphrase, et dit « les prêtres de la lune » et « le champion ». Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_06_grolls",
    nature: "ecart",
    quoi: "Chapitre 6, placé entre le temple de la nuit et les ruines d'Eleniusos. Pierre y attend la pluie ; le texte d'échec.",
    pourquoi: "Dans le livre, l'épisode est raconté bien plus loin (p. 53-54), sans date : sa place dans l'arc est un choix du jeu, à valider par l'auteur. Le livre précise que l'odorat des grolls ne les sert que par temps sec ; le jeu en tire l'idée d'attendre la pluie. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:pierre_07_eleniusos",
    nature: "ecart",
    quoi: "Chapitre 7, dernier de l'arc. Le choix « Sauter dans le tas » (plus difficile) ou « S'occuper des tireurs » (plus facile), sans récompense propre ; un second héros et des bataillons peuvent accompagner Pierre ; le texte de réussite du premier choix et le texte d'échec.",
    pourquoi: "Dans le livre (p. 21-23), c'est l'inconnue qui saute dans la mêlée et Pierre qui s'occupe des tireurs : l'autre option est inventée. Pierre et elle y sont seuls. Le jeu ne dit rien de plus sur l'inconnue, dont l'identité est réservée à la suite. Finir l'arc sur cette scène est un choix du jeu, à valider par l'auteur. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
  },
  {
    ref: "mission:mille_autels",
    nature: "ecart",
    quoi: "Contrat réservé à Pierre et rejouable, ouvert par le chapitre « L'autel de RustaKuchek » ; il ne donne aucun objet. Lot « Équipes » : une équipe de 1 héros, sans bataillon, et 1 consommable au plus ; décor « Le temple sous l'orage ».",
    pourquoi: "Dans le livre, Pierre promet mille autels (p. 7) et relève d'anciens temples à la lisière des villages (p. 11) : le jeu en fait un contrat qu'on peut refaire. Il se passe toujours à RustaKuchek, faute d'autre village nommé par le livre. Les emplacements de l'équipe, les caractéristiques, la difficulté, les gains et le décor sont des propositions de jeu, absentes du livre.",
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

  // ---------- Écarts du Jalon 2 : chroniques ----------
  {
    ref: "chronique:lieu_temple_de_zekrom",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 1) ; le titre est une périphrase.",
    pourquoi: `${FICHE_JALON_2} Le livre ne nomme pas ce temple (p. 6) ; qu'il soit le dernier sanctuaire du dieu vient de la p. 8.`,
  },
  {
    ref: "chronique:lieu_montagnes_bleues",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble la réputation des montagnes (p. 7) et la traversée (p. 9).`,
  },
  {
    ref: "chronique:chr_obscuraluna",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 3).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 10 ; les signes par lesquels la guilde se comprend viennent des p. 52 et 71.`,
  },
  {
    ref: "chronique:chr_anciens_temples",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 4) ; la fiche est rangée dans les lieux.",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 11 : des tas de roche que les habitants ne s'expliquent plus.`,
  },
  {
    ref: "chronique:lieu_temple_de_la_nuit",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 5) ; le titre est une périphrase.",
    pourquoi: `${FICHE_JALON_2} Le livre ne nomme ni le temple ni la ville (p. 12).`,
  },
  {
    ref: "chronique:lieu_ville_des_pretres_du_soleil",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 6) ; le titre est une périphrase.",
    pourquoi: `${FICHE_JALON_2} Le livre ne nomme pas cette ville du nord-ouest (p. 53).`,
  },
  {
    ref: "chronique:lieu_ruines_eleniusos",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 7) ; les ruines sont dites sur les terres du dragon voleur.",
    pourquoi: `${FICHE_JALON_2} Le livre situe la scène de la forêt chez le dragon voleur (p. 21) et les ruines au nord-ouest, vers la rivière (p. 22) : le rapprochement est déduit.`,
  },
  {
    ref: "chronique:chr_serment",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 1).",
    pourquoi: `${FICHE_JALON_2} Le texte récapitule les trois promesses des p. 6 et 7.`,
  },
  {
    ref: "chronique:chr_gnolls",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Le camp des gnolls »).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble l'attaque du camp (p. 10) et la description des gnolls (p. 74).`,
  },
  {
    ref: "chronique:chr_necromancien",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 3) ; le silence de Pierre, et l'annonce que l'histoire n'est pas finie.",
    pourquoi: `${FICHE_JALON_2} Le livre ne lui consacre que deux phrases (p. 10), sans raconter l'issue : la fiche reste en attente de la suite.`,
  },
  {
    ref: "chronique:chr_vent_de_face",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 4) ; la fiche est rangée dans les personnages.",
    pourquoi: `${FICHE_JALON_2} Le livre en fait une courte scène (p. 11), après la séparation d'avec la Chamane.`,
  },
  {
    ref: "chronique:chr_lothaire",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les golems de sable », ou le Prince au niveau 2) ; le frère est dit retrouvé.",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 15, 16 et 34. Le livre laisse planer le doute sur ce qui lui est arrivé : la fiche aussi.`,
  },
  {
    ref: "chronique:chr_ulbear",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir deux fois « Les golems de sable », ou le Prince au niveau 3).",
    pourquoi: `${FICHE_JALON_2} Le texte résume la légende de la p. 17, sans nommer le pays, dont la graphie n'est pas arrêtée.`,
  },
  {
    ref: "chronique:chr_deux_soeurs",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (la Chamane au niveau 3).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 13 et 14. Dans le livre, la Chamane cache la mort de sa jumelle à Pierre (p. 10) : la fiche n'est donc pas liée à l'histoire de Pierre, et dit seulement qu'une seule a continué. À valider par l'auteur.`,
  },
  {
    ref: "chronique:chr_grolls",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 6).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 53 et 54.`,
  },
  {
    ref: "chronique:chr_inconnue",
    nature: "ecart",
    quoi: "Le titre « L'inconnue de la forêt » est une périphrase ; l'indice et la condition de révélation (chapitre 7).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 21 à 23 et s'arrête à ce que Pierre a vu ; l'identité de l'inconnue est réservée à la suite.`,
  },
  {
    ref: "chronique:chr_zekrom",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 1).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 8, 9 et 12 (un dieu qui ne venge que les injustices).`,
  },
  {
    ref: "chronique:chr_deesse_de_la_nuit",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 5) ; la déesse de la nuit n'est pas nommée.",
    pourquoi: `${FICHE_JALON_2} Le nom de la p. 12 est provisoire, l'auteur l'a noté : le jeu attend le nom définitif.`,
  },
  {
    ref: "chronique:chr_temple_des_tempetes",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 6).",
    pourquoi: `${FICHE_JALON_2} Le texte suit les p. 53 et 54 ; « quelqu'un à revoir » reste sans nom, comme dans le livre.`,
  },
  {
    ref: "chronique:chr_culte",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Rituel dans la clairière »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 20 et dit « le culte », sans complément ; il ne dit pas qui le dirige.`,
  },
  {
    ref: "chronique:chr_double_rituel",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Rituel dans la clairière », quel que soit le choix).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 20. Dans le livre, il faut avoir observé pour comprendre : le jeu ne l'exige pas, pour qu'aucune fiche ne se perde.`,
  },
  {
    ref: "chronique:chr_pieces_manquantes",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 7).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 23 : des informations incomplètes, et chacun repart de son côté.`,
  },
  {
    ref: "chronique:chr_magie_du_vent",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble la p. 80 (la magie du vent) et la p. 9 (Pierre ne s'aperçoit de rien).`,
  },
  {
    ref: "chronique:chr_dragon_du_pays",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir « Les assassins de la secte »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 36 ; il dit que la guilde paierait pour connaître le nom du dragon, sans donner ce nom.`,
  },
  {
    ref: "chronique:chr_chevaliers_dragons",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (réussir deux fois « Les assassins de la secte »).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 24 et ne nomme aucun des sept chevaliers.`,
  },
  {
    ref: "chronique:chr_chamanisme",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (la Chamane au niveau 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 3 (le fil de cuivre et les crampons) et 69 (le prix du chamanisme).`,
  },
  {
    ref: "chronique:chr_necromancie",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (chapitre 3).",
    pourquoi: `${FICHE_JALON_2} Le texte suit la p. 70 ; il s'ouvre avec la fiche du nécromancien.`,
  },
  {
    ref: "chronique:chr_contrecoup",
    nature: "ecart",
    quoi: "L'indice et la condition de révélation (un héros au niveau 2).",
    pourquoi: `${FICHE_JALON_2} Le texte assemble les p. 68 à 71.`,
  },
];
