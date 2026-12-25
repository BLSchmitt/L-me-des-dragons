// Les signes ronds d'une mission, partagés par la liste et la fiche : son niveau, le cadran de ce qu'elle
// demande, « à répétition », le héros à qui elle est propre. Décoratifs : la carte ou le bouton qui les
// contient porte le libellé lu.
import { DEV_TOOLS } from "../devTools";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Emblem, Icon } from "../components";
import { DemandDial } from "../components/DemandDial";
import type { DemandDialProps, DialPart } from "../components/DemandDial";
import type { MissionDef, StatDemand } from "../game/engine";
import { isRepeatable } from "../game/engine";
import { FAST_MISSIONS_SCALE } from "../state/createGameStore";
import { usePrefs } from "../state/store";
import { border, color, heroPalette, size } from "../theme";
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

const partsOf = (demand: readonly StatDemand[]): DialPart[] =>
  demand.map(({ stat, share }) => ({ id: stat, share, icon: STAT_LOOK[stat].icon, color: STAT_LOOK[stat].color }));

interface DemandProps extends Omit<DemandDialProps, "parts"> {
  /** Ce qui est demandé (`demandOf`) : la principale d'abord. */
  demand: readonly StatDemand[];
}

/** Le cadran de ce qu'une mission ou une approche demande, aux couleurs des caractéristiques. */
export function Demand({ demand, ...dial }: DemandProps): React.JSX.Element {
  const key = demand.map(({ stat, share }) => `${stat}${share}`).join("|");
  // Les écrans se redessinent chaque seconde : le cadran, lui, ne se refait que si la demande change.
  const parts = useMemo(() => partsOf(demand), [key]);
  return <DemandDial parts={parts} {...dial} />;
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
  disc: { alignItems: "center", justifyContent: "center", borderWidth: border.thick, backgroundColor: color.ink900 },
  number: { includeFontPadding: false, fontVariant: ["tabular-nums"] },
});
