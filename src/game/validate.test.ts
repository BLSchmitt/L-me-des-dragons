import { cloneContent, FIXTURE, newTeam, withRules } from "./__fixtures__/content";
import { SAGA } from "./__fixtures__/saga";
import { all, flagIs, heroOwned, not, onPath, succeeded } from "./conditions";
import { Condition, GameContent, GameState, MissionDef, MissionInstance, TroopState } from "./types";
import {
  MAX_CONSUMABLE_SLOTS,
  MAX_HERO_SLOTS,
  MAX_MISSION_DURATION_SEC,
  MAX_TROOP_SLOTS,
  checkInvariants,
  contentElements,
  exploreStory,
  inventedElements,
  listInvented,
  validateContent,
} from "./validate";

/** Fabrique un contenu cassé à partir du contenu d'essai. */
function broken(mutate: (content: GameContent) => void): GameContent {
  const content = cloneContent();
  mutate(content);
  return content;
}

describe("intégrité du contenu", () => {
  it("le contenu d'essai est valide et son histoire est entièrement atteignable", () => {
    expect(validateContent(FIXTURE)).toEqual([]);
    expect(exploreStory(FIXTURE)).toEqual([]);
  });

  const cases: [string, (c: GameContent) => void, string][] = [
    ["clé différente de l'id", (c) => { c.items.arme_a.id = "autre"; }, "objet arme_a : clé ≠ id (autre)"],
    ["id hors format", (c) => { c.items["Arme-B"] = { ...c.items.arme_a, id: "Arme-B" }; }, "objet Arme-B : id hors format a-z0-9_"],
    ["aucun héros", (c) => { c.heroes = {}; c.arcs = []; }, "aucun héros jouable au départ"],
    ["aucun héros jouable au départ", (c) => { c.heroes.h_a.role = "bientot"; }, "aucun héros jouable au départ"],
    ["rôle de héros inconnu", (c) => { (c.heroes.h_a as { role: string }).role = "figurant"; }, "héros h_a : rôle inconnu"],
    ["description de héros vide", (c) => { c.heroes.h_a.description = " "; }, "héros h_a : description vide"],
    ["héros sans aucune caractéristique", (c) => { c.heroes.h_a.stats = { force: 0, agilite: 0, magie: 0, meneur: 0 }; }, "héros h_a : aucune caractéristique"],
    ["caractéristique de héros absente", (c) => { delete (c.heroes.h_a.stats as { magie?: unknown }).magie; }, "héros h_a : caractéristiques incomplètes"],
    ["caractéristique de héros négative", (c) => { c.heroes.h_a.stats.magie = -1; }, "héros h_a : caractéristique négative ou illisible"],
    ["héros qui ne progresse jamais", (c) => { c.heroes.h_a.growth = { force: 0, agilite: 0, magie: 0, meneur: 0 }; }, "héros h_a (croissance) : aucune caractéristique"],
    ["compagnon que l'on ne rencontre jamais", (c) => { delete c.missions.c_rencontre.encounter; }, "héros h_b : un compagnon se rencontre dans exactement une mission (et lui seul)"],
    ["compagnon rencontré deux fois", (c) => { c.missions.c_unique.encounter = c.missions.c_rencontre.encounter; }, "héros h_b : un compagnon se rencontre dans exactement une mission (et lui seul)"],
    ["rencontre d'un héros de départ", (c) => { c.missions.c_rencontre.encounter!.heroId = "h_a"; }, "mission c_rencontre / rencontre : h_a n'est pas un compagnon"],
    ["objet de départ inconnu", (c) => { c.heroes.h_c.startingEquipment = { weapon: "fantome" }; }, "héros h_c : objet de départ inconnu fantome"],
    ["objet équipé au mauvais emplacement", (c) => { c.heroes.h_a.startingEquipment = { armor: "arme_a" }; }, "héros h_a : arme_a équipé dans le mauvais emplacement (armor)"],
    ["objet de départ réservé à un autre héros", (c) => { c.heroes.h_c.startingEquipment = { trinket: "bijou_b" }; }, "héros h_c : bijou_b est réservé à un autre héros"],
    ["objet exclusif à un héros inconnu", (c) => { c.items.arme_a.exclusiveTo = "personne"; }, "objet arme_a : exclusif à un héros inconnu personne"],
    // points de vie et capacités des héros
    ["points de vie nuls", (c) => { c.heroes.h_a.maxHp = 0; }, "héros h_a : maxHp doit être un entier > 0"],
    ["points de vie non entiers", (c) => { c.heroes.h_a.maxHp = 12.5; }, "héros h_a : maxHp doit être un entier > 0"],
    ["capacité de héros inconnue", (c) => { c.heroes.h_a.abilities = [{ abilityId: "fantome", level: 1 }]; }, "héros h_a : capacité inconnue fantome"],
    ["capacité de héros en double", (c) => { c.heroes.h_a.abilities = [{ abilityId: "cap_gros", level: 1 }, { abilityId: "cap_gros", level: 2 }]; }, "héros h_a : capacité en double"],
    ["capacité au-dessus du niveau maximum", (c) => { c.heroes.h_a.abilities = [{ abilityId: "cap_gros", level: 6 }]; }, "héros h_a : niveau de cap_gros invalide"],
    ["capacités dans le désordre", (c) => { c.heroes.h_a.abilities.reverse(); }, "héros h_a : capacités à ranger par niveau"],
    ["capacité sur une caractéristique de héros inconnue", (c) => { (c.abilities.cap_magie.effect as { stat: string }).stat = "chance"; }, "capacité cap_magie : caractéristique de héros inconnue chance"],
    // DÉFAUT RÉEL (validate.ts, boucle des héros) : `hero.abilities.map` lève avant que checkAbilities ne signale la liste absente.
    ["liste de capacités absente", (c) => { delete (c.heroes.h_a as { abilities?: unknown }).abilities; }, "héros h_a : liste de capacités absente"],
    // caractéristiques, capacités
    ["nom de caractéristique vide", (c) => { c.traits.t_gros.name = " "; }, "caractéristique t_gros : nom vide"],
    ["description de caractéristique vide", (c) => { c.traits.t_gros.description = ""; }, "caractéristique t_gros : description vide"],
    ["capacité sans nom", (c) => { c.abilities.cap_gros.name = ""; }, "capacité cap_gros : nom vide"],
    ["capacité de puissance nulle", (c) => { c.abilities.cap_gros.effect.power = 0; }, "capacité cap_gros : la puissance doit être > 0"],
    ["capacité contre une caractéristique inconnue", (c) => { c.abilities.cap_gros.effect = { type: "vsTrait", trait: "fantome", power: 2 }; }, "capacité cap_gros : caractéristique inconnue fantome"],
    ["capacité liée à un héros inconnu", (c) => { c.abilities.cap_avec_a.effect = { type: "withHero", heroId: "personne", power: 2 }; }, "capacité cap_avec_a : héros inconnu personne"],
    ["capacité d'un type d'effet inconnu", (c) => { (c.abilities.cap_gros.effect as { type: string }).type = "magie"; }, "capacité cap_gros : type d'effet inconnu"],
    // bataillons
    ["bataillon sans nom d'unité", (c) => { c.troopTypes.tr_a.unitName = ""; }, "troupe tr_a : nom d'unité vide"],
    ["bataillon sans emblème", (c) => { c.troopTypes.tr_a.emblem = ""; }, "troupe tr_a : emblème vide"],
    ["coût de bataillon négatif", (c) => { c.troopTypes.tr_a.cost = -1; }, "troupe tr_a : le coût doit être un entier ≥ 0"],
    ["effectif de bataillon nul", (c) => { c.troopTypes.tr_a.size = 0; }, "troupe tr_a : l'effectif doit être un entier ≥ 1"],
    ["bataillon sans caractéristique", (c) => { c.troopTypes.tr_a.stats = { force: 0, agilite: 0, magie: 0, meneur: 0 }; }, "troupe tr_a : aucune caractéristique"],
    ["bataillon verrouillé par une mission inconnue", (c) => { c.troopTypes.tr_c.requires = succeeded("fantome"); }, "troupe tr_c : condition sur mission inconnue fantome"],
    ["limite de départ négative", (c) => { c.troopTypes.tr_a.startCap = -1; }, "troupe tr_a : la limite de départ doit être un entier ≥ 0"],
    ["limite maximale sous la limite de départ", (c) => { c.troopTypes.tr_a.maxCap = 1; }, "troupe tr_a : la limite maximale doit être un entier ≥ la limite de départ"],
    ["capacité de bataillon inconnue", (c) => { c.troopTypes.tr_b.abilities = ["fantome"]; }, "troupe tr_b : capacité inconnue fantome"],
    // consommables
    ["consommable sans description", (c) => { c.consumables.co_force.description = ""; }, "consommable co_force : description vide"],
    ["coût de consommable non entier", (c) => { c.consumables.co_force.cost = 1.5; }, "consommable co_force : le coût doit être un entier ≥ 0"],
    ["facteur de durée nul", (c) => { c.consumables.co_duree.effect = { type: "duration", factor: 0 }; }, "consommable co_duree : le facteur de durée doit être dans ]0 ; 1]"],
    ["facteur de durée qui rallonge", (c) => { c.consumables.co_duree.effect = { type: "duration", factor: 1.5 }; }, "consommable co_duree : le facteur de durée doit être dans ]0 ; 1]"],
    ["consommable de puissance nulle", (c) => { c.consumables.co_force.effect = { type: "power", amount: 0 }; }, "consommable co_force : la puissance doit être > 0"],
    ["consommable d'armes de puissance nulle", (c) => { c.consumables.co_armes.effect = { type: "weapons", perHero: 0 }; }, "consommable co_armes : la puissance par héros armé doit être > 0"],
    ["facteur de pertes au-dessus de 1", (c) => { c.consumables.co_pertes.effect = { type: "troopLosses", factor: 2 }; }, "consommable co_pertes : le facteur de pertes doit être entre 0 et 1"],
    ["consommable d'un type d'effet inconnu", (c) => { (c.consumables.co_force.effect as { type: string }).type = "magie"; }, "consommable co_force : type d'effet inconnu"],
    // décors
    ["décor sans nom", (c) => { c.scenes.s_essai.name = ""; }, "décor s_essai : nom vide"],
    ["décor : clé différente de l'id", (c) => { c.scenes.s_essai.id = "autre"; }, "décor s_essai : clé ≠ id (autre)"],
    ["origine de bataillon absente", (c) => { delete (c.troopTypes.tr_a as { origin?: unknown }).origin; }, "troupe tr_a : origine absente"],
    // équipe d'une mission
    ["aucun emplacement de héros", (c) => { c.missions.c_simple.heroSlots = 0; }, "mission c_simple : il faut de 1 à 3 emplacements de héros"],
    ["trop d'emplacements de héros", (c) => { c.missions.c_equipe.heroSlots = 4; }, "mission c_equipe : il faut de 1 à 3 emplacements de héros"],
    ["emplacements de bataillons hors bornes", (c) => { c.missions.c_equipe.troopSlots = 4; }, "mission c_equipe : il faut de 0 à 3 emplacements de bataillons"],
    ["emplacements de bataillons non entiers", (c) => { c.missions.c_equipe.troopSlots = 1.5; }, "mission c_equipe : il faut de 0 à 3 emplacements de bataillons"],
    ["emplacements de consommables hors bornes", (c) => { c.missions.c_equipe.consumableSlots = 3; }, "mission c_equipe : il faut de 0 à 2 emplacements de consommables"],
    ["emplacements absents", (c) => { delete (c.missions.c_simple as { troopSlots?: unknown }).troopSlots; }, "mission c_simple : il faut de 0 à 3 emplacements de bataillons"],
    ["caractéristique de mission inconnue", (c) => { c.missions.c_equipe.traits = ["t_gros", "fantome"]; }, "mission c_equipe : caractéristique inconnue fantome"],
    ["caractéristique de mission en double", (c) => { c.missions.c_equipe.traits = ["t_gros", "t_gros"]; }, "mission c_equipe : caractéristique en double"],
    ["liste de caractéristiques absente", (c) => { delete (c.missions.c_simple as { traits?: unknown }).traits; }, "mission c_simple : liste de caractéristiques absente"],
    ["décor de mission inconnu", (c) => { c.missions.c_simple.scene = "nulle_part"; }, "mission c_simple : décor inconnu nulle_part"],
    ["points d'objet négatifs", (c) => { c.items.arme_a.stats = { force: -1 }; }, "objet arme_a : caractéristique négative ou illisible"],
    ["objet sans aucun point", (c) => { c.items.arme_a.stats = {}; }, "objet arme_a : aucune caractéristique"],
    // niveau, caractéristique, répétition
    ["niveau de mission au-dessus du maximum", (c) => { c.missions.c_simple.level = 6; }, "mission c_simple : le niveau doit être un entier de 1 à 5"],
    ["niveau de mission nul", (c) => { c.missions.c_simple.level = 0; }, "mission c_simple : le niveau doit être un entier de 1 à 5"],
    ["caractéristique demandée inconnue", (c) => { (c.missions.c_simple as { stat: string }).stat = "chance"; }, "mission c_simple : caractéristique demandée inconnue"],
    ["chapitre répétable", (c) => { c.missions.h1.repeatable = true; }, "mission h1 : un chapitre ne se refait pas"],
    ["emplacement d'objet inconnu", (c) => { (c.items.arme_a as { slot: string }).slot = "tete"; }, "objet arme_a : emplacement inconnu"],
    // A5 — chroniques et lieux
    ["A5 — catégorie de chronique inconnue", (c) => { (c.chronicles.perso_x as { category: string }).category = "bestiaire"; }, "chronique perso_x : catégorie inconnue"],
    ["A5 — titre de chronique vide", (c) => { c.chronicles.perso_x.title = " "; }, "chronique perso_x : titre vide"],
    ["A5 — texte de chronique vide", (c) => { c.chronicles.perso_x.text = ""; }, "chronique perso_x : texte vide"],
    ["A5 — lieu de mission inconnu", (c) => { c.missions.c_simple.locationId = "nulle_part"; }, "mission c_simple : lieu inconnu nulle_part"],
    ["A5 — lieu de mission qui n'est pas une chronique « lieu »", (c) => { c.missions.c_simple.locationId = "perso_x"; }, "mission c_simple : perso_x n'est pas une chronique de catégorie « lieu »"],
    // A10 / A11 — durées
    ["A10 — durée nulle", (c) => { c.missions.c_simple.durationSec = 0; }, "mission c_simple : la durée doit être un entier > 0"],
    ["A10 — durée négative", (c) => { c.missions.c_simple.durationSec = -3; }, "mission c_simple : la durée doit être un entier > 0"],
    ["A10 — durée non entière", (c) => { c.missions.c_simple.durationSec = 1.5; }, "mission c_simple : la durée doit être un entier > 0"],
    ["A11 — durée au-dessus de 7 200 s", (c) => { c.missions.c_simple.durationSec = 7201; }, "mission c_simple : durée au-dessus de 7200 s"],
    ["difficulté nulle", (c) => { c.missions.c_simple.difficulty = 0; }, "mission c_simple : difficulté doit être > 0"],
    ["option qui annule la difficulté", (c) => { c.missions.c_choix.choice!.options[1].difficultyModifier = -12; }, "mission c_choix / doux : difficulté ≤ 0"],
    ["récompense négative", (c) => { c.missions.c_simple.goldReward = -1; }, "mission c_simple : récompense négative"],
    ["objet de récompense inconnu", (c) => { c.missions.c_objet.itemReward = "fantome"; }, "mission c_objet : objet inconnu fantome"],
    ["héros requis inconnu", (c) => { c.missions.c_simple.requiredHeroId = "personne"; }, "mission c_simple : héros requis inconnu"],
    ["effet giveItem sur objet inconnu", (c) => { c.missions.h4.onSuccess = [{ type: "giveItem", itemId: "fantome" }]; }, "mission h4 : effet giveItem sur objet inconnu fantome"],
    ["effet giveGold nul", (c) => { c.missions.h4.onSuccess = [{ type: "giveGold", amount: 0 }]; }, "mission h4 : giveGold doit être un entier > 0"],
    // chiffres entiers : une valeur décimale donnerait de l'or non entier et une XP affichée ≠ XP ajoutée
    ["XP de récompense non entière", (c) => { c.missions.c_simple.xpReward = 20.7; }, "mission c_simple : XP et or doivent être des entiers"],
    ["or de récompense non entier", (c) => { c.missions.c_simple.goldReward = 2.5; }, "mission c_simple : XP et or doivent être des entiers"],
    ["effet giveGold non entier", (c) => { c.missions.h4.onSuccess = [{ type: "giveGold", amount: 0.5 }]; }, "mission h4 : giveGold doit être un entier > 0"],
    // conditions
    ["condition sur mission inconnue", (c) => { c.missions.c_simple.requires = succeeded("fantome"); }, "mission c_simple : condition sur mission inconnue fantome"],
    ["réussir N fois une mission unique", (c) => { c.missions.c_simple.requires = succeeded("h1", 2); }, "mission c_simple : h1 est unique, atLeast > 1 impossible"],
    ["mission qui se requiert elle-même", (c) => { c.missions.c_simple.requires = succeeded("c_simple"); }, "mission c_simple : se requiert elle-même"],
    ["condition sur héros inconnu", (c) => { c.chronicles.magie_x.revealedWhen = { type: "heroLevel", heroId: "personne", atLeast: 2 }; }, "chronique magie_x : condition sur héros inconnu personne"],
    ["A3 — niveau requis au-dessus du niveau maximum des règles", (c) => { c.chronicles.magie_x.revealedWhen = { type: "heroLevel", heroId: "h_a", atLeast: 6 }; }, "chronique magie_x : niveau requis au-dessus du niveau maximum"],
    ["drapeau lu mais jamais écrit", (c) => { c.missions.c_drapeau.requires = flagIs("inconnu", "x"); }, "mission c_drapeau : drapeau inconnu lu mais jamais écrit"],
    ["drapeau jamais mis à cette valeur", (c) => { c.missions.c_drapeau.requires = flagIs("voie", "z"); }, 'mission c_drapeau : drapeau voie n\'est jamais mis à "z"'],
    ["all vide", (c) => { c.missions.c_drapeau.requires = { type: "all", of: [] }; }, "mission c_drapeau : all/any vide"],
    ["drapeau à plusieurs valeurs hors des options d'une mission d'histoire", (c) => { c.missions.c_simple.onSuccess = [{ type: "setFlag", key: "voie", value: "c" }]; }, "drapeau voie : plusieurs valeurs possibles hors des options d'une même mission unique"],
    // choix
    ["ids d'options en double", (c) => { c.missions.c_choix.choice!.options[1].id = "dur"; }, "mission c_choix : ids d'options en double"],
    ["aucune option ne lance la mission", (c) => { c.missions.c_choix.choice!.options = [{ id: "refus", label: "Non", decline: true }]; }, "mission c_choix : aucune option ne lance la mission"],
    ["A2 — un refus n'a aucun effet (même pas un drapeau)", (c) => { c.missions.h3.choice!.options[2].effects = [{ type: "setFlag", key: "voie", value: "a" }]; }, "mission h3 / non : un refus n'a aucun effet"],
    ["A2 — un refus n'a pas de difficulté", (c) => { c.missions.c_choix.choice!.options[2].difficultyModifier = 0; }, "mission c_choix / refus : un refus n'a ni condition, ni difficulté, ni durée, ni récompense"],
    ["un refus n'a pas de récompense", (c) => { c.missions.c_choix.choice!.options[2].rewards = { gold: 5 }; }, "mission c_choix / refus : un refus n'a ni condition, ni difficulté, ni durée, ni récompense"],
    // approches
    ["approche : caractéristique inconnue", (c) => { (c.missions.c_approches.choice!.options[1] as { stat: string }).stat = "chance"; }, "mission c_approches / nuit : caractéristique demandée inconnue"],
    ["approche : facteur de durée nul", (c) => { c.missions.c_approches.choice!.options[1].durationFactor = 0; }, "mission c_approches / nuit : facteur de durée invalide"],
    ["approche : trop longue", (c) => { c.missions.c_approches.choice!.options[1].durationFactor = 1000; }, "mission c_approches / nuit : durée au-dessus de 7200 s"],
    ["approche : or non entier", (c) => { c.missions.c_approches.choice!.options[1].rewards = { gold: 1.5 }; }, "mission c_approches / nuit : récompense invalide"],
    ["approche : objet inconnu", (c) => { c.missions.c_approches.choice!.options[1].rewards = { itemReward: "fantome" }; }, "mission c_approches / nuit : objet inconnu fantome"],
    // rencontres
    ["rencontre dans une mission répétable", (c) => { c.missions.c_rencontre.repeatable = true; }, "mission c_rencontre / rencontre : une rencontre n'arrive que dans une mission unique"],
    ["rencontre que l'on ne peut pas refuser", (c) => { c.missions.c_rencontre.encounter!.options.pop(); }, "mission c_rencontre / rencontre : il faut pouvoir accepter ET refuser"],
    ["rencontre : ids d'options en double", (c) => { c.missions.c_rencontre.encounter!.options[1].id = "ruse"; }, "mission c_rencontre / rencontre : ids d'options en double"],
    ["rencontre : accueillir rapporte de l'or", (c) => { c.missions.c_rencontre.encounter!.options[0].effects = [{ type: "giveGold", amount: 5 }]; }, "mission c_rencontre / rencontre / ruse : accueillir un compagnon ne rapporte rien d'autre"],
    ["rencontre : refus sans contrepartie", (c) => { c.missions.c_rencontre_d.encounter!.options[1].effects = []; }, "mission c_rencontre_d / rencontre / bourse : un refus doit rapporter quelque chose"],
    ["rencontre : don sans compagnon", (c) => { c.missions.c_rencontre_d.encounter!.options[1].bonus = { force: 1 }; }, "mission c_rencontre_d / rencontre / bourse : don sans compagnon"],
    ["rencontre : niveau du compagnon invalide", (c) => { c.missions.c_rencontre.encounter!.level = 9; }, "mission c_rencontre / rencontre : niveau invalide"],
    ["rencontre : texte vide", (c) => { c.missions.c_rencontre.encounter!.text = ""; }, "mission c_rencontre / rencontre : texte vide"],
    ["A2 — une seule option de refus", (c) => { c.missions.c_choix.choice!.options.push({ id: "refus2", label: "Non plus", decline: true }); }, "mission c_choix : plusieurs options de refus"],
    // les effets d'une approche se limitent aux drapeaux : ce qu'elle rapporte est annoncé par `rewards`
    ["option qui donne de l'or", (c) => { c.missions.c_choix.choice!.options[0].effects = [{ type: "giveGold", amount: 50 }]; }, "mission c_choix / dur : or et objets d'une approche se déclarent dans rewards"],
    ["option qui donne un objet", (c) => { c.missions.h3.choice!.options[0].effects = [{ type: "setFlag", key: "voie", value: "a" }, { type: "giveItem", itemId: "armure_x" }]; }, "mission h3 / voie_a : or et objets d'une approche se déclarent dans rewards"],
    ["libellé d'option vide", (c) => { c.missions.c_choix.choice!.options[0].label = ""; }, "mission c_choix / dur : libellé vide"],
    // histoire et arcs
    ["mission d'histoire hors de tout arc", (c) => { c.arcs[0].missionIds = ["h1", "h2", "h3"]; }, "mission h4 : une mission d'histoire appartient à exactement un arc"],
    ["contrat rangé dans un arc", (c) => { c.arcs[0].missionIds.push("c_simple"); }, "mission c_simple : un contrat n'appartient à aucun arc"],
    ["mission d'histoire sans texte", (c) => { delete c.missions.h1.failureText; }, "mission h1 : intro / successText / failureText obligatoires"],
    ["arc d'un héros inconnu", (c) => { c.arcs[0].heroId = "personne"; }, "arc arc_a : héros inconnu personne"],
    ["étape d'arc non réservée au héros de l'arc", (c) => { c.missions.h2.requiredHeroId = "h_b"; }, "arc arc_a : h2 doit être réservée à h_a"],
    ["arc vide", (c) => { c.arcs.push({ id: "arc_b", title: "Vide", heroId: "h_b", missionIds: [], origin: { livre: 1 } }); }, "arc arc_b : vide"],
    ["ids d'arcs en double", (c) => { c.arcs.push({ ...c.arcs[0], missionIds: [] }); }, "ids d'arcs en double"],
    ["arc vers une mission inconnue", (c) => { c.arcs[0].missionIds.push("fantome"); }, "arc arc_a : mission inconnue fantome"],
    // A3 — règles
    ["A3 — niveau maximum nul", (c) => { c.rules.maxLevel = 0; }, "règles : maxLevel doit être un entier ≥ 1"],
    ["A3 — XP par niveau nulle", (c) => { c.rules.xpPerLevel = 0; }, "règles : xpPerLevel doit être un entier ≥ 1"],
    ["hausse d'XP négative", (c) => { c.rules.xpRise = -1; }, "règles : xpRise doit être un entier ≥ 0"],
    ["A3 — diviseur d'échec nul", (c) => { c.rules.failureXpDivisor = 0; }, "règles : failureXpDivisor doit être ≥ 1"],
    ["bonus de meneur négatif", (c) => { c.rules.leadershipPerPoint = -0.1; }, "règles : leadershipPerPoint doit être ≥ 0"],
    ["A3 — chance minimale au-dessus de la maximale", (c) => { c.rules.minChance = 0.95; }, "règles : il faut 0 ≤ minChance ≤ maxChance ≤ 1 (et maxChance > 0)"],
    ["A3 — chance maximale au-dessus de 1", (c) => { c.rules.maxChance = 1.2; }, "règles : il faut 0 ≤ minChance ≤ maxChance ≤ 1 (et maxChance > 0)"],
    // règles du lot « Équipes »
    ["or de départ négatif", (c) => { c.rules.startingGold = -1; }, "règles : startingGold doit être un entier ≥ 0"],
    ["perte de points de vie au-dessus de 1", (c) => { c.rules.heroHpLossOnFailure = 1.2; }, "règles : heroHpLossOnFailure doit être entre 0 et 1"],
    ["aucune récupération : un héros blessé le resterait", (c) => { c.rules.heroHpRegenPerMinute = 0; }, "règles : heroHpRegenPerMinute doit être > 0 (sinon un héros blessé le reste)"],
    ["seuil de départ au-dessus du maximum : personne ne partirait", (c) => { c.rules.heroMinHpToStart = 1.1; }, "règles : heroMinHpToStart doit être entre 0 et 1"],
    ["puissance par niveau de bataillon négative", (c) => { c.rules.troopPowerPerLevel = -1; }, "règles : troopPowerPerLevel doit être ≥ 0"],
    ["nombre maximal de bataillons non entier", (c) => { c.rules.maxTroopsTotal = 2.5; }, "règles : maxTroopsTotal doit être un entier ≥ 0"],
    ["prix d'agrandissement négatif", (c) => { c.rules.capUpgradeCost = -5; }, "règles : capUpgradeCost doit être un entier ≥ 0"],
    ["part d'XP des bataillons négative", (c) => { c.rules.troopXpShare = -0.5; }, "règles : troopXpShare doit être ≥ 0"],
    ["niveau maximum de bataillon nul", (c) => { c.rules.troopMaxLevel = 0; }, "règles : troopMaxLevel doit être un entier ≥ 1"],
    ["pertes au-dessus de 1", (c) => { c.rules.troopLossOnFailure = 1.5; }, "règles : les pertes des bataillons doivent être entre 0 et 1"],
    ["plus de pertes à la réussite qu'à l'échec", (c) => { c.rules.troopLossOnSuccess = 0.8; }, "règles : un bataillon ne perd pas plus à une réussite qu'à un échec"],
    ["réduction des pertes hors bornes", (c) => { c.rules.troopLossReductionPerLevel = -0.1; }, "règles : troopLossReductionPerLevel et troopLossMinFactor doivent être entre 0 et 1"],
    ["durée minimale nulle", (c) => { c.rules.minBoostedDurationSec = 0; }, "règles : minBoostedDurationSec doit être un entier ≥ 1"],
    // origine
    ["origine absente", (c) => { delete (c.items.arme_a as { origin?: unknown }).origin; }, "objet arme_a : origine absente"],
    ["page du livre invalide", (c) => { c.missions.c_simple.origin = { livre: 0 }; }, "mission c_simple : page du livre invalide"],
    ["raison d'invention vide", (c) => { c.heroes.h_a.origin = { invente: " " }; }, "héros h_a : raison d'invention vide"],
    ["origine d'option invalide", (c) => { c.missions.c_choix.choice!.options[0].origin = { invente: "" }; }, "mission c_choix / dur : raison d'invention vide"],
    ["origine d'arc absente", (c) => { delete (c.arcs[0] as { origin?: unknown }).origin; }, "arc arc_a : origine absente"],
  ];
  it.each(cases)("détecte : %s", (_name, mutate, expected) => {
    expect(validateContent(broken(mutate))).toContain(expected);
  });

  const secondStat = (over: object) => (c: GameContent) => { c.missions.c_simple.second = { stat: "agilite", share: 0.3, ...over } as never; };
  const sagaCases: [string, (c: GameContent) => void, string][] = [
    // seconde caractéristique
    ["seconde caractéristique inconnue", secondStat({ stat: "chance" }), "mission c_simple : seconde caractéristique inconnue"],
    ["deux fois la même caractéristique", secondStat({ stat: "force" }), "mission c_simple : la seconde caractéristique est la même que la principale"],
    ["seconde part trop petite", secondStat({ share: 0.19 }), "mission c_simple : la part de la seconde caractéristique doit être entre 0.2 et 0.5"],
    ["seconde part trop grande", secondStat({ share: 0.51 }), "mission c_simple : la part de la seconde caractéristique doit être entre 0.2 et 0.5"],
    ["seconde part illisible", secondStat({ share: NaN }), "mission c_simple : la part de la seconde caractéristique doit être entre 0.2 et 0.5"],
    ["approche : deux fois la même caractéristique", (c) => { c.missions.c_approches.choice!.options[1].second = { stat: "agilite", share: 0.3 }; }, "mission c_approches / nuit : la seconde caractéristique est la même que la principale"],
    ["approche : facteur de blessures négatif", (c) => { c.missions.c_approches.choice!.options[1].hpFactor = -1; }, "mission c_approches / nuit : facteur de blessures invalide"],
    // approches sous condition, variantes de texte
    ["approche : condition sur une voie inconnue", (c) => { c.missions.c_approches.choice!.options[0].when = onPath("h_a", "vent"); }, "mission c_approches / front : condition sur une voie inconnue h_a/vent"],
    ["condition : rang impossible", (c) => { c.missions.c_simple.requires = onPath("h_a", "roc", 4); }, "mission c_simple : rang requis invalide"],
    ["toutes les approches sont sous condition", (c) => { for (const o of c.missions.c_approches.choice!.options) o.when = onPath("h_a", "roc"); }, "mission c_approches : il faut une approche toujours proposée (sans condition)"],
    ["un refus sous condition", (c) => { c.missions.c_choix.choice!.options[2].when = onPath("h_a", "roc"); }, "mission c_choix / refus : un refus n'a ni condition, ni difficulté, ni durée, ni récompense"],
    ["variante sans aucun texte", (c) => { c.missions.h4.variants = [{ when: onPath("h_a", "roc") }]; }, "mission h4 / variante 1 : il faut une condition et au moins un texte"],
    ["variante au texte vide", (c) => { c.missions.h4.variants![0].intro = " "; }, "mission h4 / variante 1 : il faut une condition et au moins un texte"],
    ["variante : condition sur un héros inconnu", (c) => { c.missions.h4.variants![0].when = onPath("personne", "roc"); }, "mission h4 / variante 1 : condition sur une voie inconnue personne/roc"],
    // adversaires
    ["adversaire de mission inconnu", (c) => { c.missions.c_simple.foe = "fantome"; }, "mission c_simple : adversaire inconnu fantome"],
    ["mission sans adversaire", (c) => { delete (c.missions.c_simple as { foe?: string }).foe; }, "mission c_simple : adversaire inconnu undefined"],
    ["adversaire sans nom", (c) => { c.foes.f_bete.name = ""; }, "adversaire f_bete : nom vide"],
    ["adversaire d'un genre inconnu", (c) => { (c.foes.f_bete as { kind: string }).kind = "dragon"; }, "adversaire f_bete : genre inconnu"],
    // voies
    ["voie à deux rangs", (c) => { c.heroes.h_a.paths![0].ranks.pop(); }, "héros h_a / voie roc : il faut 3 rangs"],
    ["voie : rang qui n'apporte rien", (c) => { c.heroes.h_a.paths![0].ranks[1] = { bonus: { agilite: -2 } }; }, "héros h_a / voie roc / rang 2 : ce rang n'apporte rien"],
    ["voie : bonus non entier", (c) => { c.heroes.h_a.paths![0].ranks[1] = { bonus: { force: 1.5 } }; }, "héros h_a / voie roc / rang 2 : bonus illisible (entiers seulement)"],
    ["voie : capacité de rang inconnue", (c) => { c.heroes.h_a.paths![0].ranks[2].abilityId = "fantome"; }, "héros h_a / voie roc / rang 3 : capacité inconnue fantome"],
    ["voie sans titre", (c) => { c.heroes.h_a.paths![0].title = ""; }, "héros h_a / voie roc : nom, titre, description et apparence obligatoires"],
    ["voies en double", (c) => { c.heroes.h_a.paths![1].id = "roc"; }, "héros h_a : ids de voies en double"],
    ["voie qu'aucun serment ne donne", (c) => { for (const id of ["h1", "h2", "h3"]) c.missions[id].oath!.options.pop(); }, "héros h_a / voie lien : aucun serment n'y mène"],
    ["voie sans origine", (c) => { delete (c.heroes.h_a.paths![0] as { origin?: unknown }).origin; }, "héros h_a / voie roc : origine absente"],
    // serments
    ["serment d'un héros inconnu", (c) => { c.missions.h1.oath!.heroId = "personne"; }, "mission h1 / serment s_un : héros inconnu personne"],
    ["serment vers une voie inconnue", (c) => { c.missions.h1.oath!.options[0].pathId = "vent"; }, "mission h1 / serment s_un / o_roc : voie inconnue vent"],
    ["serment à un seul choix", (c) => { c.missions.h1.oath!.options.splice(1); }, "mission h1 / serment s_un : il faut au moins deux choix"],
    ["serment : choix en double", (c) => { c.missions.h1.oath!.options[1].id = "o_roc"; }, "mission h1 / serment s_un : ids d'options en double"],
    ["serment : texte vide", (c) => { c.missions.h1.oath!.options[1].resultText = ""; }, "mission h1 / serment s_un / o_ciel : texte vide"],
    ["deux serments de même id", (c) => { c.missions.h2.oath!.id = "s_un"; }, "ids de serments en double"],
    ["serment après un contrat", (c) => { c.missions.c_simple.oath = { ...c.missions.h1.oath!, id: "s_contrat" }; }, "mission c_simple / serment s_contrat : un serment ne se prononce qu'après un chapitre"],
    // vétérans
    ["type de bataillon sans vétéran", (c) => { c.troopTypes.tr_b.veterans = []; }, "troupe tr_b : aucun vétéran"],
    ["vétéran qui n'en est pas un", (c) => { c.troopTypes.tr_b.veterans = ["h_c"]; }, "troupe tr_b : h_c n'est pas un vétéran"],
    ["vétéran inconnu", (c) => { c.troopTypes.tr_b.veterans = ["personne"]; }, "troupe tr_b : personne n'est pas un vétéran"],
    ["vétéran de deux types à la fois", (c) => { c.troopTypes.tr_b.veterans = ["v_b1", "v_a1"]; }, "héros v_a1 : un vétéran naît d'exactement un type de bataillon (et lui seul)"],
    ["vétéran d'aucun type", (c) => { c.troopTypes.tr_a.veterans = ["v_a1"]; }, "héros v_a2 : un vétéran naît d'exactement un type de bataillon (et lui seul)"],
    // potions et protections
    ["potion qui ne rend rien", (c) => { c.consumables.po_petite.effect = { type: "heal", share: 0, seconds: 60 }; }, "consommable po_petite : la part de vie rendue doit être dans ]0 ; 1]"],
    ["potion qui rend trop", (c) => { c.consumables.po_petite.effect = { type: "heal", share: 1.1, seconds: 60 }; }, "consommable po_petite : la part de vie rendue doit être dans ]0 ; 1]"],
    ["potion immédiate", (c) => { c.consumables.po_petite.effect = { type: "heal", share: 0.5, seconds: 0 }; }, "consommable po_petite : le temps que met la potion à agir doit être > 0"],
    ["facteur de blessures au-dessus de 1", (c) => { c.consumables.co_cuir.effect = { type: "heroLosses", factor: 1.5 }; }, "consommable co_cuir : le facteur de blessures doit être entre 0 et 1"],
    // règles
    ["perte à la réussite illisible", (c) => { c.rules.heroHpLossOnSuccess = NaN; }, "règles : heroHpLossOnSuccess doit être entre 0 et 1"],
    ["une réussite plus chère qu'un échec", (c) => { c.rules.heroHpLossOnSuccess = 0.5; }, "règles : un héros ne perd pas plus de vie à une réussite qu'à un échec"],
    ["premier palier de bataillon nul", (c) => { c.rules.troopXpPerLevel = 0; }, "règles : troopXpPerLevel doit être un entier ≥ 1"],
    ["hausse des paliers de bataillon négative", (c) => { c.rules.troopXpRise = -1; }, "règles : troopXpRise doit être un entier ≥ 0"],
    ["niveau de vétéran au-dessus du maximum", (c) => { c.rules.veteranMinLevel = 6; }, "règles : veteranMinLevel doit être un entier de 1 à maxLevel"],
    ["héritage négatif", (c) => { c.rules.veteranLegacy = -1; }, "règles : veteranLegacy doit être un entier ≥ 0"],
  ];
  it.each(sagaCases)("détecte dans la saga : %s", (_name, mutate, expected) => {
    const content = cloneContent(SAGA);
    mutate(content);
    expect(validateContent(content)).toContain(expected);
  });

  it("un bataillon doit pouvoir atteindre le niveau où il devient un héros", () => {
    expect(validateContent(withRules({ troopHeroLevel: 4 })).filter((p) => p.includes("troopHeroLevel"))).toHaveLength(1);
    expect(validateContent(withRules({ troopHeroLevel: 0 })).filter((p) => p.includes("troopHeroLevel"))).toHaveLength(1);
    expect(validateContent(withRules({ troopHeroLevel: 1 }))).toEqual([]);
  });

  it("la saga d'essai (voies, serments, approches réservées, variantes) est valide et entièrement atteignable", () => {
    expect(validateContent(SAGA)).toEqual([]);
    expect(exploreStory(SAGA)).toEqual([]);
  });

  it("A11 — une durée de 7 200 s exactement est permise", () => {
    expect(MAX_MISSION_DURATION_SEC).toBe(7200);
    expect(validateContent(broken((c) => { c.missions.c_simple.durationSec = 7200; }))).toEqual([]);
  });

  it("emplacements : les bornes sont celles que l'écran sait afficher, et les extrêmes sont permis", () => {
    expect([MAX_HERO_SLOTS, MAX_TROOP_SLOTS, MAX_CONSUMABLE_SLOTS]).toEqual([3, 3, 2]);
    expect(validateContent(broken((c) => { Object.assign(c.missions.c_equipe, { heroSlots: 1, troopSlots: 0, consumableSlots: 0, traits: [] }); }))).toEqual([]);
    expect(validateContent(broken((c) => { Object.assign(c.missions.c_equipe, { heroSlots: 3, troopSlots: 3, consumableSlots: 2 }); }))).toEqual([]);
  });

  it("un contenu sans bataillon, consommable, capacité ni caractéristique d'affrontement est valide", () => {
    const content = broken((c) => {
      c.traits = {};
      c.abilities = {};
      c.troopTypes = {};
      c.consumables = {};
      for (const id of ["v_a1", "v_a2", "v_b1", "v_c1"]) delete c.heroes[id]; // sans bataillon, pas de vétéran
      for (const hero of Object.values(c.heroes)) hero.abilities = [];
      delete c.missions.c_equipe;
    });
    expect(validateContent(content)).toEqual([]);
    expect(checkInvariants(content, newTeam(content))).toEqual([]);
  });

  it("A5 — le lieu d'une mission est facultatif", () => {
    expect(validateContent(broken((c) => { delete c.missions.c_simple.locationId; delete c.missions.h2.locationId; }))).toEqual([]);
  });

  it("un contenu sans chronique ni arc est valide", () => {
    const content = broken((c) => {
      c.chronicles = {};
      c.arcs = [];
      for (const id of ["h1", "h2", "h3", "h4", "c_drapeau"]) delete c.missions[id];
      for (const m of Object.values(c.missions)) {
        delete m.locationId;
        delete m.requires;
      }
    });
    expect(validateContent(content)).toEqual([]);
    expect(exploreStory(content)).toEqual([]);
  });
});

describe("atteignabilité de l'histoire", () => {
  it("détecte un cul-de-sac : la suite exige une voie que le joueur a pu ne pas choisir", () => {
    const content = broken((c) => { c.missions.h4.requires = flagIs("voie", "a"); });
    expect(validateContent(content)).toEqual([]);
    const problems = exploreStory(content);
    // Le même cul-de-sac, pour chaque suite possible des deux rencontres : pas décidée, acceptée, refusée.
    expect(problems).toHaveLength(3 * 3);
    for (const problem of problems) {
      expect(problem).toContain("cul-de-sac : histoire bloquée avant h4");
      expect(problem).toContain('"voie":"b"');
    }
  });

  it("A2 — un refus n'ouvre ni ne ferme aucun chemin (il n'est pas exploré)", () => {
    // Si un refus pouvait clore h3, cette histoire aurait un cul-de-sac ; ce n'est pas le cas.
    expect(exploreStory(FIXTURE)).toEqual([]);
  });

  it("détecte un cul-de-sac ouvert par un refus : la suite exige un compagnon que le joueur a pu perdre", () => {
    const content = broken((c) => { c.missions.h4.requires = heroOwned("h_b"); });
    expect(validateContent(content)).toEqual([]);
    const problems = exploreStory(content);
    expect(problems.length).toBeGreaterThan(0);
    for (const problem of problems) expect(problem).toContain('"rencontre_h_b":"adieu"');
  });

  it("une mission propre à un compagnon est atteignable (en l'accueillant)", () => {
    expect(exploreStory(broken((c) => { c.missions.c_rencontre.requires = all(succeeded("h1"), not(succeeded("h1"))); }))).toContain("mission c_de_b jamais disponible");
  });

  it("détecte une mission et une chronique jamais atteignables", () => {
    const never = all(succeeded("h1"), not(succeeded("h1")));
    const content = broken((c) => {
      const extra: MissionDef = { ...c.missions.c_simple, id: "c_jamais", requires: never };
      c.missions.c_jamais = extra;
      c.chronicles.perso_x.revealedWhen = never;
    });
    expect(validateContent(content)).toEqual([]);
    expect(exploreStory(content).sort()).toEqual(["chronique perso_x jamais révélée", "mission c_jamais jamais disponible"]);
  });

  it("gère une condition « réussir N fois un contrat »", () => {
    const content = broken((c) => {
      c.missions.h2.requires = succeeded("c_simple", 3);
      c.chronicles.perso_x.revealedWhen = succeeded("c_objet", 5);
    });
    expect(validateContent(content)).toEqual([]);
    expect(exploreStory(content)).toEqual([]);
  });

  it("suit les voies : un chapitre réservé à une voie est un cul-de-sac, une approche impossible est signalée", () => {
    const blocked = cloneContent(SAGA);
    blocked.missions.h4.requires = onPath("h_a", "ciel", 3);
    expect(validateContent(blocked)).toEqual([]);
    expect(exploreStory(blocked).some((p) => p.includes("cul-de-sac : histoire bloquée avant h4"))).toBe(true);
    const never = cloneContent(SAGA);
    never.missions.c_approches.choice!.options[3].when = all(onPath("h_a", "ciel", 3), onPath("h_a", "roc", 1));
    expect(validateContent(never)).toEqual([]);
    expect(exploreStory(never)).toEqual(["approche c_approches / foudre jamais proposée"]);
  });

  it("juge à part les fiches et les approches : une voie ou une suite de contrats possible est trouvée, une impossible est signalée", () => {
    const saga = cloneContent(SAGA);
    const sides = Object.values(saga.missions).filter((m) => m.kind === "contrat" && !m.encounter && !m.oath).slice(0, 2).map((m) => m.id);
    expect(sides).toHaveLength(2);
    const reveal = (cond: Condition) => {
      const content = cloneContent(saga);
      content.chronicles.perso_x.revealedWhen = cond;
      return exploreStory(content);
    };
    expect(reveal(all(onPath("h_a", "ciel", 3), ...sides.map((id) => succeeded(id))))).toEqual([]);
    expect(reveal(all(onPath("h_a", "ciel", 2), onPath("h_a", "roc", 2)))).toEqual(["chronique perso_x jamais révélée"]);
    // « Tant que ce contrat n'est pas fait » : le contrat est alors déroulé, dans tous les ordres.
    expect(reveal(all(succeeded("h1"), not(succeeded(sides[0]))))).toEqual([]);
    expect(reveal(all(succeeded(sides[0]), not(succeeded(sides[0]))))).toEqual(["chronique perso_x jamais révélée"]);
  });

  it("reste rapide quand des fiches citent beaucoup de contrats", () => {
    const content = broken((c) => {
      for (let i = 0; i < 40; i++) {
        c.missions[`c_extra_${i}`] = { ...c.missions.c_simple, id: `c_extra_${i}` };
        c.chronicles[`fiche_${i}`] = { ...c.chronicles.perso_x, id: `fiche_${i}`, revealedWhen: succeeded(`c_extra_${i}`) };
      }
    });
    const startedAt = Date.now();
    expect(exploreStory(content)).toEqual([]);
    expect(Date.now() - startedAt).toBeLessThan(2000);
  });

  it("suppose que les niveaux requis finissent par être atteints (niveau maximum des règles par défaut)", () => {
    expect(exploreStory(FIXTURE, 1)).toContain("mission h2 jamais disponible");
    expect(exploreStory(withRules({ maxLevel: 2 }))).toEqual([]);
  });

  it("reste rapide avec beaucoup de contrats sans influence sur l'histoire", () => {
    const content = broken((c) => {
      for (let i = 0; i < 300; i++) c.missions[`c_extra_${i}`] = { ...c.missions.c_simple, id: `c_extra_${i}` };
    });
    const startedAt = Date.now();
    expect(exploreStory(content)).toEqual([]);
    expect(Date.now() - startedAt).toBeLessThan(2000);
  });
});

describe("invariants de l'état", () => {
  const fresh = newTeam(FIXTURE);
  const instance: MissionInstance = {
    id: "i1",
    missionId: "c_simple",
    heroId: "h_a",
    heroIds: ["h_a"],
    troopIds: [],
    consumableIds: [],
    optionId: null,
    startTime: 0,
    endTime: 10_000,
    status: "in_progress",
    willSucceed: true,
  };
  /** La même instance, menée par un autre héros seul. */
  const led = (heroId: string, over: Partial<MissionInstance> = {}): MissionInstance => ({ ...instance, heroId, heroIds: [heroId], ...over });
  const team: MissionInstance = { ...instance, missionId: "c_equipe", heroIds: ["h_a", "h_b"], troopIds: ["t1"], consumableIds: ["co_force"] };
  const t1: TroopState = { id: "t1", typeId: "tr_a", count: 8, level: 1, xp: 0 };
  const withTroops = (troops: TroopState[], over: Partial<GameState> = {}): GameState => ({ ...fresh, troops, nextTroopSeq: troops.length + 1, ...over });

  it("une partie neuve les respecte", () => {
    expect(checkInvariants(FIXTURE, fresh)).toEqual([]);
    expect(checkInvariants(FIXTURE, { ...fresh, missions: [instance], nextInstanceSeq: 2 })).toEqual([]);
  });

  it("une équipe en vol, des bataillons, des consommables et une limite agrandie les respectent", () => {
    const state = withTroops([t1, { ...t1, id: "t2", count: 3, level: 3 }, { ...t1, id: "t3" }], {
      missions: [team],
      nextInstanceSeq: 2,
      consumables: { co_duree: 2 },
      troopCaps: { tr_a: 3, tr_b: 1, tr_c: 1 },
      gold: 0,
      inventory: { ...fresh.inventory, armure_x: 2 },
    });
    expect(checkInvariants(FIXTURE, state)).toEqual([]);
  });

  const hero = (over: object): GameState => ({ ...fresh, heroes: { ...fresh.heroes, h_a: { ...fresh.heroes.h_a, ...over } } });
  const cases: [string, GameState, string][] = [
    ["équipe vide", { ...fresh, heroes: {} }, "I1 : l'équipe a au moins un héros"],
    ["héros inconnu du contenu", { ...fresh, heroes: { ...fresh.heroes, intrus: fresh.heroes.h_a } }, "I1 : héros inconnu intrus"],
    ["objet inconnu dans l'inventaire commun", { ...fresh, inventory: { ...fresh.inventory, fantome: 1 } }, "I2 : objet inconnu fantome dans l'inventaire"],
    ["nombre d'exemplaires nul (une clé à 0 ne se garde pas)", { ...fresh, inventory: { ...fresh.inventory, armure_x: 0 } }, "I2 : nombre d'exemplaires de armure_x"],
    ["nombre d'exemplaires non entier", { ...fresh, inventory: { ...fresh.inventory, armure_x: 1.5 } }, "I2 : nombre d'exemplaires de armure_x"],
    ["objet de départ perdu", { ...fresh, inventory: { arme_a: 1 } }, "I2 : objet de départ bijou_b manquant"],
    ["objet équipé que personne ne possède", hero({ equipped: { weapon: "arme_z" } }), "I3 : arme_z est porté 1 fois pour 0 exemplaire(s)"],
    [
      "un seul exemplaire porté par deux héros",
      { ...fresh, inventory: { ...fresh.inventory, armure_x: 1 }, heroes: { ...fresh.heroes, h_a: { ...fresh.heroes.h_a, equipped: { weapon: "arme_a", armor: "armure_x" } }, h_c: { ...fresh.heroes.h_c, equipped: { armor: "armure_x" } } } },
      "I3 : armure_x est porté 2 fois pour 1 exemplaire(s)",
    ],
    ["objet équipé au mauvais emplacement", hero({ equipped: { armor: "arme_a" } }), "I3 : h_a équipe arme_a dans armor"],
    [
      "objet exclusif porté par un autre héros",
      { ...fresh, heroes: { ...fresh.heroes, h_b: { ...fresh.heroes.h_b, equipped: {} }, h_c: { ...fresh.heroes.h_c, equipped: { trinket: "bijou_b" } } } },
      "I3 : h_c équipe bijou_b, réservé à un autre héros",
    ],
    ["niveau nul", hero({ level: 0 }), "I4 : niveau de h_a"],
    ["A3 — niveau au-dessus du maximum", hero({ level: 6 }), "I4 : niveau de h_a"],
    ["XP au-dessus du seuil", hero({ xp: 50 }), "I4 : xp de h_a"],
    ["A3 — XP non nulle au niveau maximum", hero({ level: 5, xp: 1 }), "I4 : xp de h_a"],
    ["or commun négatif", { ...fresh, gold: -1 }, "I4 : or commun"],
    ["or commun non entier", { ...fresh, gold: 2.5 }, "I4 : or commun"],
    ["points de vie au-dessus du maximum", hero({ hp: 21 }), "I11 : points de vie de h_a"],
    ["points de vie négatifs", hero({ hp: -1 }), "I11 : points de vie de h_a"],
    ["points de vie non entiers", hero({ hp: 4.5 }), "I11 : points de vie de h_a"],
    ["heure des points de vie illisible", hero({ hpAt: NaN }), "I11 : heure des points de vie de h_a"],
    ["consommable inconnu en stock", { ...fresh, consumables: { fantome: 1 } }, "I12 : consommable inconnu fantome"],
    ["stock de consommable nul", { ...fresh, consumables: { co_force: 0 } }, "I12 : stock de co_force"],
    ["ids de bataillon en double", withTroops([t1, t1], { nextTroopSeq: 2 }), "I13 : ids de bataillon uniques"],
    ["trop de bataillons au camp", withTroops([1, 2, 3, 4, 5].map((n) => ({ ...t1, id: `t${n}` }))), "I13 : trop de bataillons"],
    ["bataillon d'un type inconnu", withTroops([{ ...t1, typeId: "fantome" }]), "I13 : bataillon t1 de type inconnu"],
    ["id de bataillon hors format", withTroops([{ ...t1, id: "x1" }]), "I13 : id du bataillon x1"],
    ["compteur de bataillons en retard", withTroops([t1], { nextTroopSeq: 1 }), "I13 : id du bataillon t1"],
    ["effectif nul (un bataillon vide est retiré)", withTroops([{ ...t1, count: 0 }]), "I13 : effectif de t1"],
    ["effectif au-dessus du bataillon complet", withTroops([{ ...t1, count: 9 }]), "I13 : effectif de t1"],
    ["niveau de bataillon au-dessus du maximum", withTroops([{ ...t1, level: 4 }]), "I13 : niveau de t1"],
    ["XP de bataillon au-dessus du seuil", withTroops([{ ...t1, xp: 50 }]), "I13 : xp de t1"],
    ["XP non nulle au niveau maximum de bataillon", withTroops([{ ...t1, level: 3, xp: 1 }]), "I13 : xp de t1"],
    ["limite absente pour un type", { ...fresh, troopCaps: { tr_a: 2 } }, "I14 : limite de tr_b"],
    ["limite sous la limite de départ", { ...fresh, troopCaps: { tr_a: 1, tr_b: 1 } }, "I14 : limite de tr_a"],
    ["limite au-dessus du maximum", { ...fresh, troopCaps: { tr_a: 4, tr_b: 1 } }, "I14 : limite de tr_a"],
    ["plus de bataillons que la limite du type", withTroops([{ ...t1, typeId: "tr_b", count: 5 }, { ...t1, id: "t2", typeId: "tr_b", count: 5 }]), "I14 : trop de bataillons tr_b"],
    ["limite sur un type inconnu", { ...fresh, troopCaps: { ...fresh.troopCaps, fantome: 2 } }, "I14 : limite sur un type inconnu fantome"],
    ["ids d'instance en double", { ...fresh, missions: [instance, led("h_b")], nextInstanceSeq: 2 }, "I5 : ids d'instance uniques"],
    ["deux instances pour un héros", { ...fresh, missions: [instance, { ...instance, id: "i2" }], nextInstanceSeq: 3 }, "I5 : au plus une instance par héros"],
    ["instance sur mission inconnue", { ...fresh, missions: [{ ...instance, missionId: "fantome" }], nextInstanceSeq: 2 }, "I6 : instance i1 référence mission/héros inconnus"],
    ["heure de fin avant le début", { ...fresh, missions: [{ ...instance, endTime: -1 }], nextInstanceSeq: 2 }, "I6 : horaires de i1"],
    ["option inconnue", { ...fresh, missions: [{ ...instance, optionId: "zzz" }], nextInstanceSeq: 2 }, "I6 : option de i1"],
    ["A2 — instance lancée avec une option de refus", { ...fresh, missions: [{ ...instance, missionId: "c_choix", optionId: "refus" }], nextInstanceSeq: 2 }, "I6 : option de i1"],
    ["héros imposé absent de l'équipe", { ...fresh, missions: [led("h_b", { missionId: "h1" })], nextInstanceSeq: 2 }, "I6 : héros imposé absent de i1"],
    ["un héros dans deux équipes", withTroops([t1], { missions: [team, led("h_b", { id: "i2" })], nextInstanceSeq: 3, consumables: {} }), "I5 : au plus une instance par héros"],
    ["un bataillon dans deux équipes", withTroops([t1], { missions: [team, led("h_c", { id: "i2", missionId: "c_equipe", troopIds: ["t1"] })], nextInstanceSeq: 3 }), "I5 : au plus une instance par bataillon"],
    ["le chef n'est pas le premier héros de l'équipe", { ...fresh, missions: [{ ...instance, heroIds: ["h_b", "h_a"] }], nextInstanceSeq: 2 }, "I6 : le chef de i1 est le premier héros de l'équipe"],
    ["équipe sans héros", { ...fresh, missions: [{ ...instance, heroIds: [] }], nextInstanceSeq: 2 }, "I6 : le chef de i1 est le premier héros de l'équipe"],
    ["équipier inconnu", { ...fresh, missions: [{ ...team, heroIds: ["h_a", "personne"], troopIds: [], consumableIds: [] }], nextInstanceSeq: 2 }, "I6 : instance i1 référence mission/héros inconnus"],
    ["bataillon d'équipe inconnu", { ...fresh, missions: [team], nextInstanceSeq: 2 }, "I6 : instance i1 référence un bataillon inconnu"],
    ["consommable d'équipe inconnu", withTroops([t1], { missions: [{ ...team, consumableIds: ["fantome"] }], nextInstanceSeq: 2 }), "I6 : instance i1 référence un consommable inconnu"],
    ["consommable d'équipe en double", withTroops([t1], { missions: [{ ...team, consumableIds: ["co_force", "co_force"] }], nextInstanceSeq: 2 }), "I6 : consommable en double dans i1"],
    ["équipe plus grande que les emplacements", { ...fresh, missions: [{ ...instance, heroIds: ["h_a", "h_b"] }], nextInstanceSeq: 2 }, "I6 : équipe de i1 plus grande que les emplacements"],
    ["mission unique lancée deux fois", { ...fresh, missions: [{ ...instance, missionId: "c_rencontre" }, led("h_b", { id: "i2", missionId: "c_rencontre" })], nextInstanceSeq: 3 }, "I7 : mission unique c_rencontre lancée deux fois"],
    ["A7 — mission d'histoire déjà réussie encore en vol", { ...fresh, missions: [{ ...instance, missionId: "h1" }], stats: { h1: { successes: 1, failures: 0, declines: 0 } }, nextInstanceSeq: 2 }, "I7 : mission unique h1 déjà réussie et encore en vol"],
    ["compteur d'instances en retard", { ...fresh, missions: [instance], nextInstanceSeq: 1 }, "I8 : nextInstanceSeq ≤ id existant i1"],
    ["compteur sur mission inconnue", { ...fresh, stats: { fantome: { successes: 1, failures: 0, declines: 0 } } }, "I9 : compteur sur mission inconnue fantome"],
    ["compteur négatif", { ...fresh, stats: { c_simple: { successes: -1, failures: 0, declines: 0 } } }, "I9 : compteur de c_simple"],
    ["vécu de bataillon illisible", withTroops([{ ...t1, deeds: { force: 0 } }]), "I13 : vécu de t1"],
    ["vécu sur une caractéristique inconnue", withTroops([{ ...t1, deeds: { chance: 2 } as never }]), "I13 : vécu de t1"],
    ["potion en cours inconnue", hero({ remedy: { consumableId: "co_force", hp: 5, from: 0, to: 10 } }), "I15 : potion inconnue bue par h_a"],
    ["dose de potion trop forte", hero({ remedy: { consumableId: "po_petite", hp: 21, from: 0, to: 10 } }), "I15 : dose de la potion de h_a"],
    ["horaires de potion à l'envers", hero({ remedy: { consumableId: "po_petite", hp: 5, from: 10, to: 10 } }), "I15 : horaires de la potion de h_a"],
    ["en mission avec une potion en cours", { ...hero({ remedy: { consumableId: "po_petite", hp: 5, from: 0, to: 10 } }), missions: [instance], nextInstanceSeq: 2 }, "I15 : h_a est en mission avec une potion en cours"],
    ["héritage sans être un vétéran", hero({ legacy: { stat: "force", points: 4 } }), "I16 : h_a a un héritage sans être un vétéran"],
  ];
  it.each(cases)("détecte : %s", (_name, state, expected) => {
    expect(checkInvariants(FIXTURE, state)).toContain(expected);
  });

  it("détecte un serment prononcé pour un choix qui n'existe pas", () => {
    expect(checkInvariants(SAGA, { ...newTeam(SAGA), flags: { depart: "h_a", serment_s_un: "o_vent" } })).toContain("I17 : serment s_un sur un choix inconnu");
    expect(checkInvariants(SAGA, { ...newTeam(SAGA), flags: { depart: "h_a", serment_s_un: "o_roc" } })).toEqual([]);
  });

  it("A7 — plusieurs instances d'un même contrat (héros différents) sont permises", () => {
    const state = { ...fresh, missions: [instance, led("h_b", { id: "i2" }), led("h_c", { id: "i3" })], nextInstanceSeq: 4 };
    expect(checkInvariants(FIXTURE, state)).toEqual([]);
  });
});

describe("traçabilité vis-à-vis du livre", () => {
  it("contentElements : une référence stable par élément, options comprises", () => {
    const refs = contentElements(FIXTURE).map((e) => e.ref);
    expect(new Set(refs).size).toBe(refs.length);
    expect(refs).toEqual(expect.arrayContaining(["heros:h_a", "objet:arme_a", "chronique:lieu_depart", "mission:c_choix", "option:c_choix/dur", "option:c_choix/refus", "arc:arc_a"]));
    expect(refs).toEqual(
      expect.arrayContaining(["caracteristique:t_gros", "capacite:cap_gros", "troupe:tr_a", "consommable:co_force", "decor:s_essai", "regle:startingGold", "regle:maxLevel", "rencontre:h_b", "option:c_approches/nuit"])
    );
    // héros, objets, chroniques, missions, options, rencontres, arc ; puis caractéristiques, capacités, troupes, consommables, décors, adversaires ; puis une ligne par règle
    expect(refs).toHaveLength(8 + 6 + 5 + 15 + 11 + 2 + 1 + 3 + 6 + 3 + 7 + 2 + 3 + Object.keys(FIXTURE.rules).length);
    // la saga ajoute trois voies, trois serments et une approche
    const saga = contentElements(SAGA).map((e) => e.ref);
    expect(saga.filter((ref) => !refs.includes(ref)).sort()).toEqual([
      "option:c_approches/foudre", "serment:s_deux", "serment:s_trois", "serment:s_un", "voie:h_a/ciel", "voie:h_a/lien", "voie:h_a/roc",
    ]);
  });

  it("contentElements : une règle n'a pas d'origine propre (elle ne peut pas être déclarée « invente » dans les données)", () => {
    const rules = contentElements(FIXTURE).filter((e) => e.ref.startsWith("regle:"));
    expect(rules.map((e) => e.ref.slice("regle:".length))).toEqual(Object.keys(FIXTURE.rules));
    expect(rules.every((e) => e.origin === undefined)).toBe(true);
  });

  it("inventedElements / listInvented : tout ce qui est déclaré inventé, et rien d'autre", () => {
    expect(inventedElements(FIXTURE).map((e) => e.ref)).toEqual([
      "heros:h_a",
      "heros:h_b",
      "heros:h_d",
      "heros:v_a1",
      "heros:v_a2",
      "heros:v_b1",
      "heros:v_c1",
      "objet:arme_a",
      "objet:bijou_b",
      "objet:arme_nuit",
      "chronique:perso_x",
      "option:c_choix/dur",
      "mission:c_drapeau",
      "mission:c_equipe",
      "mission:c_approches",
      "mission:c_meneur",
      "mission:c_unique",
      "mission:c_rencontre",
      "rencontre:h_b",
      "mission:c_rencontre_d",
      "rencontre:h_d",
      "mission:c_de_b",
      "caracteristique:t_gros",
      "caracteristique:t_foule",
      "capacite:cap_gros",
      "capacite:cap_avec_a",
      "capacite:cap_par_troupe",
      "capacite:cap_foule",
      "capacite:cap_magie",
      "troupe:tr_a",
      "troupe:tr_b",
      "troupe:tr_c",
      "consommable:co_duree",
      "consommable:co_force",
      "consommable:co_armes",
      "consommable:co_cuir",
      "consommable:po_petite",
      "consommable:po_grande",
      "decor:s_essai",
      "adversaire:f_bete",
      "adversaire:f_bande",
    ]);
    expect(listInvented(FIXTURE)).toContain("mission c_choix / option dur « À la dure » — contenu d'essai des tests");
    expect(listInvented(FIXTURE)).toContain("troupe tr_a « Troupe A » — contenu d'essai des tests");
    expect(listInvented(FIXTURE)).toHaveLength(41);
  });
});
