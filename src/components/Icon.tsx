import React from "react";
import { Image } from "react-native";
import type { ImageSourcePropType, ImageStyle, StyleProp } from "react-native";

import { color, size as sizes } from "../theme";

// PNG générés par scripts/make_icons.py : blanc sur transparent, teintés par `tintColor`.
// require() statiques : Metro doit pouvoir les résoudre à la compilation.
const ICON_SOURCES = {
  home: require("../../assets/ui/home.png"),
  heroes: require("../../assets/ui/heroes.png"),
  missions: require("../../assets/ui/missions.png"),
  story: require("../../assets/ui/story.png"),
  settings: require("../../assets/ui/settings.png"),
  back: require("../../assets/ui/back.png"),
  lock: require("../../assets/ui/lock.png"),
  check: require("../../assets/ui/check.png"),
  close: require("../../assets/ui/close.png"),
  clock: require("../../assets/ui/clock.png"),
  coin: require("../../assets/ui/coin.png"),
  xp: require("../../assets/ui/xp.png"),
  power: require("../../assets/ui/power.png"),
  pin: require("../../assets/ui/pin.png"),
  weapon: require("../../assets/ui/weapon.png"),
  armor: require("../../assets/ui/armor.png"),
  trinket: require("../../assets/ui/trinket.png"),
  alert: require("../../assets/ui/alert.png"),
  bell: require("../../assets/ui/bell.png"),
  camp: require("../../assets/ui/camp.png"),
  heart: require("../../assets/ui/heart.png"),
  troop: require("../../assets/ui/troop.png"),
  scroll: require("../../assets/ui/scroll.png"),
  merge: require("../../assets/ui/merge.png"),
  plus: require("../../assets/ui/plus.png"),
  stat_force: require("../../assets/ui/stat_force.png"),
  stat_agilite: require("../../assets/ui/stat_agilite.png"),
  stat_magie: require("../../assets/ui/stat_magie.png"),
  stat_meneur: require("../../assets/ui/stat_meneur.png"),
  sound: require("../../assets/ui/sound.png"),
  main_quest: require("../../assets/ui/main_quest.png"),
  side_quest: require("../../assets/ui/side_quest.png"),
  repeat: require("../../assets/ui/repeat.png"),
} satisfies Record<string, ImageSourcePropType>;

const EMBLEM_SOURCES = {
  pierre: require("../../assets/emblems/pierre.png"),
  chamane: require("../../assets/emblems/chamane.png"),
  prince: require("../../assets/emblems/prince.png"),
  mercenaire: require("../../assets/emblems/mercenaire.png"),
  eclaireuse: require("../../assets/emblems/eclaireuse.png"),
  apprentie: require("../../assets/emblems/apprentie.png"),
  gnoll: require("../../assets/emblems/gnoll.png"),
  champion_nuit: require("../../assets/emblems/champion_nuit.png"),
  archers: require("../../assets/emblems/archers.png"),
  fantassins: require("../../assets/emblems/fantassins.png"),
  mages: require("../../assets/emblems/mages.png"),
  parchemin: require("../../assets/emblems/parchemin.png"),
  huile: require("../../assets/emblems/huile.png"),
  bandages: require("../../assets/emblems/bandages.png"),
  potion: require("../../assets/emblems/potion.png"),
  grande_potion: require("../../assets/emblems/grande_potion.png"),
  robustesse: require("../../assets/emblems/robustesse.png"),
} satisfies Record<string, ImageSourcePropType>;

export type IconName = keyof typeof ICON_SOURCES;
export type EmblemName = keyof typeof EMBLEM_SOURCES;

export const ICON_NAMES = Object.keys(ICON_SOURCES) as IconName[];
export const EMBLEM_NAMES = Object.keys(EMBLEM_SOURCES) as EmblemName[];

export function isEmblemName(value: string): value is EmblemName {
  return Object.prototype.hasOwnProperty.call(EMBLEM_SOURCES, value);
}

export interface IconProps {
  name: IconName;
  /** Côté en dp (défaut : 24). */
  size?: number;
  /** Teinte (défaut : `parch100`). */
  color?: string;
  /** Miroir horizontal : `back` retourné = chevron de ligne. */
  flip?: boolean;
  style?: StyleProp<ImageStyle>;
}

/** Pictogramme d'interface. Décoratif : le libellé d'accessibilité est porté par le parent. */
export function Icon({ name, size = sizes.icon, color: tint = color.parch100, flip = false, style }: IconProps): React.JSX.Element {
  return (
    <Image
      source={ICON_SOURCES[name]}
      tintColor={tint}
      fadeDuration={0}
      resizeMode="contain"
      accessible={false}
      importantForAccessibility="no"
      style={[{ width: size, height: size }, flip && { transform: [{ scaleX: -1 }] }, style]}
    />
  );
}

export interface EmblemProps {
  name: EmblemName;
  /** Côté en dp. */
  size: number;
  /** Teinte : l'accent du héros, ou la couleur du type de bataillon ou de consommable. */
  color: string;
  style?: StyleProp<ImageStyle>;
}

/**
 * Emblème : héros (goutte, éclair, épée à garde en engrenage), compagnon (épées croisées, traces de bottes,
 * livre, tête de gnoll, croissant et lame), bataillon (arc, bouclier, bâton étoilé) ou consommable
 * (parchemin, fiole, bandages). Décoratif.
 */
export function Emblem({ name, size, color: tint, style }: EmblemProps): React.JSX.Element {
  return (
    <Image
      source={EMBLEM_SOURCES[name]}
      tintColor={tint}
      fadeDuration={0}
      resizeMode="contain"
      accessible={false}
      importantForAccessibility="no"
      style={[{ width: size, height: size }, style]}
    />
  );
}
