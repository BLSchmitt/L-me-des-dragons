import React, { memo, useEffect, useReducer } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { resolveSkin } from "../art/catalog";
import type { HealthBand, PackId } from "../art/catalog";
import { nextChange } from "../art/nextChange";
import { content } from "../data";
import { heroHealth, heroSkin, isHeroWounded, lookup } from "../game/engine";
import type { HeroId, SkinId } from "../game/engine";
import { useGame } from "../state/store";
import { Portrait } from "./Portrait";

export interface HeroLook {
  health: HealthBand;
  wounded: boolean;
  level: number;
  skin: SkinId;
  veteran: boolean;
}

/** Marge du réveil : la bande a bien changé quand on relit l'heure. */
const WAKE_MARGIN_MS = 50;

/**
 * L'allure d'un héros d'après la partie : vie, niveau, voie, objets portés. Un héros qui n'est pas dans
 * l'équipe est montré intact, au niveau 1. Ne bat PAS chaque seconde : un seul réveil est posé, à l'instant
 * où sa vie, en remontant, change de cadre (un écran peut montrer quatorze héros).
 */
export function useHeroLook(heroId: HeroId): HeroLook {
  const game = useGame();
  const [beat, wake] = useReducer((count: number) => count + 1, 0);
  const now = Date.now();
  const hero = lookup(game.heroes, heroId);
  const inTeam = hero !== undefined;
  const health: HealthBand = inTeam ? heroHealth(content, game, heroId, now) : "intact";
  const wounded = inTeam && isHeroWounded(content, game, heroId, now);

  useEffect(() => {
    if (!inTeam) return undefined;
    const from = Date.now();
    const at = nextChange((t) => `${heroHealth(content, game, heroId, t)} ${isHeroWounded(content, game, heroId, t)}`, from);
    if (at === null) return undefined;
    const timer = setTimeout(wake, at - from + WAKE_MARGIN_MS);
    return () => clearTimeout(timer);
  }, [beat, game, heroId, inTeam]);

  return {
    health,
    wounded,
    level: hero?.level ?? 1,
    skin: resolveSkin(heroId, { path: heroSkin(content, game, heroId), equipped: hero?.equipped }),
    veteran: lookup(content.heroes, heroId)?.role === "veteran",
  };
}

export interface HeroPortraitProps {
  heroId: HeroId;
  /** Diamètre du cadre en dp (défaut : 56). */
  size?: number;
  /** Pastille avec le niveau (défaut : faux). */
  showLevel?: boolean;
  /** Nom lu par le lecteur d'écran. Absent : décoratif. */
  name?: string;
  /** Force un paquet d'illustrations (galerie). */
  pack?: PackId;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Portrait d'un héros tel qu'il est maintenant : cadre selon sa vie, apparence selon sa voie. */
export const HeroPortrait = memo(function HeroPortrait({ heroId, ...rest }: HeroPortraitProps): React.JSX.Element {
  return <Portrait heroId={heroId} initial={lookup(content.heroes, heroId)?.name} {...useHeroLook(heroId)} {...rest} />;
});
