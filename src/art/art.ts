// Du sujet à l'image : le paquet choisi, puis les replis (voir ./catalog.ts), puis `null` — l'écran montre
// alors l'emblème. Les images sont des require() statiques : la même image rend toujours le même numéro,
// React Native ne la charge donc qu'une fois, quel que soit le nombre de portraits.
import { useMemo } from "react";
import type { ImageSourcePropType } from "react-native";

import type { FoeId, HeroId, SceneId, SkinId, TroopTypeId } from "../game/types";
import { usePrefs } from "../state/store";
import {
  BACKDROP_NAMES,
  cutoutNames,
  findArt,
  findInPack,
  foeKey,
  foeNames,
  frameNames,
  heroKey,
  packFor,
  portraitNames,
  sceneKey,
  sceneNames,
  troopCutoutNames,
  troopKey,
  troopNames,
} from "./catalog";
import type { ArtChoice, ArtKey, FrameTier, HealthBand, PackId, PortraitLook } from "./catalog";
import { ART_IMAGES } from "./images";

type Source = ImageSourcePropType | null;

export interface Art {
  portrait(heroId: HeroId, look?: PortraitLook): Source;
  /** Silhouette détourée, sans fond. */
  cutout(heroId: HeroId, skin?: SkinId): Source;
  troop(typeId: TroopTypeId): Source;
  troopCutout(typeId: TroopTypeId): Source;
  foe(foeId: FoeId): Source;
  /** Décor du paquet choisi SEULEMENT : `SceneBanner` a son propre repli. */
  scene(sceneId: SceneId): Source;
  frame(band: HealthBand, tier: FrameTier): Source;
  backdrop(): Source;
}

type Find = (key: ArtKey, names: readonly string[]) => Source;

const artWith = (find: Find, scene: Art["scene"]): Art => ({
  portrait: (heroId, look) => find(heroKey(heroId), portraitNames(heroId, look)),
  cutout: (heroId, skin) => find(heroKey(heroId), cutoutNames(heroId, skin)),
  troop: (typeId) => find(troopKey(typeId), troopNames(typeId)),
  troopCutout: (typeId) => find(troopKey(typeId), troopCutoutNames(typeId)),
  foe: (foeId) => find(foeKey(foeId), foeNames(foeId)),
  scene,
  frame: (band, tier) => find("frame", frameNames(band, tier)),
  backdrop: () => find("backdrop", BACKDROP_NAMES),
});

/** Les images selon le choix du joueur : un paquet incomplet emprunte aux autres. */
export function artOf(choice: ArtChoice): Art {
  return artWith(
    (key, names) => findArt(ART_IMAGES, choice, key, names),
    (sceneId) => findInPack(ART_IMAGES, packFor(choice, sceneKey(sceneId)), sceneNames(sceneId)),
  );
}

/** Les images d'UN paquet, sans rien emprunter aux autres (galerie : on y voit ce qui manque). */
export function artOfPack(pack: PackId): Art {
  const find: Find = (_key, names) => findInPack(ART_IMAGES, pack, names);
  return artWith(find, (sceneId) => find(sceneKey(sceneId), sceneNames(sceneId)));
}

/** Les images à montrer, d'après les préférences ; `pack` force un paquet (galerie). */
export function useArt(pack?: PackId): Art {
  const { art } = usePrefs();
  return useMemo(() => (pack === undefined ? artOf(art) : artOfPack(pack)), [art, pack]);
}
