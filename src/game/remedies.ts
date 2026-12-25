// Potions : bues au camp par UN héros, elles rendent leurs points de vie peu à peu. Le héros reste au camp
// tant qu'elles agissent, jamais après avoir retrouvé toute sa vie. Rien n'avance « tout seul » : on note l'heure et
// la dose, `heroHp` fait le calcul.
import { consumableStock, spendConsumables } from "./consumables";
import { lookup } from "./lookup";
import { healingUntil, heroHp, heroMaxHp, remedyHp, settleHp } from "./progression";
import { isHeroBusy } from "./story";
import { ConsumableDef, ConsumableId, GameContent, GameState, HealError, HeroId, Remedy } from "./types";

/** Vrai pour un consommable qui se boit au camp (et ne s'emporte donc pas en mission). */
export function isPotion(def: ConsumableDef | undefined): boolean {
  return def?.effect.type === "heal";
}

/** Les potions du jeu, dans l'ordre des données. */
export function potions(content: GameContent): ConsumableDef[] {
  return Object.values(content.consumables).filter(isPotion);
}

/** Temps que met une potion à agir, en millisecondes (au moins 1 s). */
export const potionMs = (seconds: number): number => Math.max(1000, Number.isFinite(seconds) ? Math.round(seconds * 1000) : 0);

/**
 * Ce que cette potion ferait à ce héros, bue à `now` : la dose qu'il prendrait et l'heure où il serait libre. Elle
 * s'arrête dès que sa vie est pleine, repos compris (le fond de la bouteille est perdu) : une potion ne retient donc
 * jamais un héros guéri. Dose entière s'il n'est pas blessé (il ne peut pas la boire). null si ce n'est pas une
 * potion, ou si le héros n'est pas dans l'équipe.
 */
export function remedyFor(content: GameContent, state: GameState, heroId: HeroId, consumableId: ConsumableId, now: number): Remedy | null {
  const effect = lookup(content.consumables, consumableId)?.effect;
  if (effect?.type !== "heal" || !lookup(state.heroes, heroId)) return null;
  const maxHp = heroMaxHp(content, heroId);
  let ms = potionMs(effect.seconds);
  const whole: Remedy = { consumableId, hp: Math.max(1, Math.round(effect.share * maxHp)), from: now, to: now + ms };
  const hero = { ...settleHp(content, state, heroId, now), remedy: whole };
  const drunk: GameState = { ...state, heroes: { ...state.heroes, [heroId]: hero } };
  const healed = (after: number) => heroHp(content, drunk, heroId, now + after) >= maxHp;
  if (healed(0) || !healed(ms)) return whole;
  // Première milliseconde où sa vie est pleine : elle ne baisse jamais avec le temps, on la cherche par moitiés.
  for (let early = 0; ms - early > 1; ) {
    const middle = Math.floor((early + ms) / 2);
    if (healed(middle)) ms = middle;
    else early = middle;
  }
  return { ...whole, hp: Math.max(1, remedyHp(hero, now + ms)), to: now + ms };
}

/**
 * null si ce héros peut boire cette potion maintenant, sinon la raison. `potion_missing` vient en DERNIER : cette
 * raison veut dire que tout le reste est permis, et qu'il ne manque que d'acheter la potion.
 */
export function checkHeal(content: GameContent, state: GameState, heroId: HeroId, consumableId: ConsumableId, now: number): HealError | null {
  if (!lookup(content.heroes, heroId) || !lookup(state.heroes, heroId)) return "unknown_hero";
  if (!isPotion(lookup(content.consumables, consumableId))) return "unknown_potion";
  if (isHeroBusy(state, heroId)) return "hero_busy";
  if (healingUntil(state, heroId, now) !== null) return "already_healing";
  if (heroHp(content, state, heroId, now) >= heroMaxHp(content, heroId)) return "full_health";
  if (consumableStock(state, consumableId) < 1) return "potion_missing";
  return null;
}

export type HealResult = { ok: true; state: GameState; remedy: Remedy } | { ok: false; error: HealError };

/** Boit une potion du stock : elle commence à agir tout de suite, et s'ajoute à la récupération naturelle. */
export function drinkPotion(content: GameContent, state: GameState, heroId: HeroId, consumableId: ConsumableId, now: number): HealResult {
  const error = checkHeal(content, state, heroId, consumableId, now);
  const remedy = error === null ? remedyFor(content, state, heroId, consumableId, now) : null;
  if (remedy === null) return { ok: false, error: error ?? "unknown_potion" };
  const hero = { ...settleHp(content, state, heroId, now), remedy };
  return { ok: true, state: spendConsumables({ ...state, heroes: { ...state.heroes, [heroId]: hero } }, [consumableId]), remedy };
}
