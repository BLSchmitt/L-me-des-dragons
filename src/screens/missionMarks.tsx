// Les signes ronds d'une mission, partagés par la liste et la fiche : son niveau, la caractéristique
// demandée, « à répétition », le héros à qui elle est propre. Décoratifs : la carte ou le bouton qui les
// contient porte le libellé lu.
import { DEV_TOOLS } from "../devTools";
import React from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Emblem, Icon } from "../components";
import type { MissionDef, Stat } from "../game/engine";
import { isRepeatable } from "../game/engine";
import { FAST_MISSIONS_SCALE } from "../state/createGameStore";
import { usePrefs } from "../state/store";
import { border, color, heroPalette, size, space } from "../theme";
import { STAT_LOOK } from "./statView";
import { emblemOf } from "./teamView";

/** Facteur des durées affichées : celui que le lancement appliquera (réglage « missions plus courtes »). */
export function useTimeScale(): number {
  const { fastMissions } = usePrefs();
  return DEV_TOOLS && fastMissions ? FAST_MISSIONS_SCALE : 1;
}

const DISC = { md: 34, sm: 26 } as const;

/** Niveau de la mission : laiton au niveau du joueur, rouille au-dessus, éteint en dessous. */
export function LevelDisc({ level, heroLevel, small = false }: { level: number; heroLevel: number; small?: boolean }): React.JSX.Element {
  const tone = level > heroLevel ? color.rust300 : level === heroLevel ? color.brass300 : color.parch500;
  const side = small ? DISC.sm : DISC.md;
  return (
    <View style={[styles.disc, { width: side, height: side, borderRadius: side / 2, borderColor: tone }]}>
      <AppText variant={small ? "smallStrong" : "bodyStrong"} color={tone} maxFontSizeMultiplier={1.15} style={styles.number}>
        {level}
      </AppText>
    </View>
  );
}

interface StatIconsProps {
  stats: readonly Stat[];
  /** Celle qui compte : les autres s'effacent. null ou absent : toutes comptent. */
  active?: Stat | null;
  iconSize?: number;
}

/** Les caractéristiques demandées, côte à côte. */
export function StatIcons({ stats, active = null, iconSize = 18 }: StatIconsProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {stats.map((stat) => (
        <View key={stat} style={active !== null && active !== stat && styles.faded}>
          <Icon name={STAT_LOOK[stat].icon} size={iconSize} color={STAT_LOOK[stat].color} />
        </View>
      ))}
    </View>
  );
}

/** Signe « à répétition », et emblème du héros à qui la mission est propre. Une mission unique n'a pas de signe. */
export function MissionSigns({ mission }: { mission: MissionDef }): React.JSX.Element {
  const owner = mission.kind === "contrat" ? mission.requiredHeroId : undefined;
  return (
    <>
      {isRepeatable(mission) && <Icon name="repeat" size={size.iconSmall} color={color.parch300} />}
      {owner !== undefined && <Emblem name={emblemOf({ family: "hero", id: owner })} size={20} color={heroPalette(owner).accent} />}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.s4 },
  faded: { opacity: 0.25 },
  disc: { alignItems: "center", justifyContent: "center", borderWidth: border.thick, backgroundColor: color.ink900 },
  number: { includeFontPadding: false, fontVariant: ["tabular-nums"] },
});
