// Onglet Héros : une carte par héros (statut, niveau, puissance, barre d'XP). Appui : Détail héros.
import React from "react";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader, AppText, Badge, Card, HeroAvatar, ProgressBar, ScreenFrame } from "../components";
import type { ScreenScrollRef } from "../components";
import { content } from "../data";
import { activeInstanceOfHero, formatCountdown, heroPower, heroStatus, lookup } from "../game/engine";
import type { HeroStatus, MissionInstance } from "../game/engine";
import { useNavActions } from "../nav";
import { useGame, useNow } from "../state/store";
import { color, space } from "../theme";
import { instanceRemainingMs, xpRatio } from "./shared";

function CountdownBadge({ instance }: { instance: MissionInstance }): React.JSX.Element {
  const now = useNow();
  return <Badge tone="brass" label={`En mission · ${formatCountdown(instanceRemainingMs(instance, now))}`} />;
}

export interface HeroStatusBadgeProps {
  /** Instance active du héros (`activeInstanceOfHero`), ou `undefined` s'il est libre. */
  instance: MissionInstance | undefined;
}

/** Statut d'un héros : « Disponible » / « En mission · m:ss » / « De retour ». Seul le décompte bat chaque seconde. */
export function HeroStatusBadge({ instance }: HeroStatusBadgeProps): React.JSX.Element {
  if (instance === undefined) return <Badge tone="verd" label="Disponible" />;
  if (instance.status === "ready") return <Badge tone="brass" variant="solid" label="De retour" />;
  return <CountdownBadge instance={instance} />;
}

const SPOKEN_STATUS: Record<HeroStatus, string> = {
  available: "disponible",
  in_mission: "en mission",
  returned: "de retour",
};

export interface HeroesScreenProps {
  /** Accès au défilement (l'application le remonte quand l'onglet actif est rechoisi). */
  scrollRef?: Ref<ScreenScrollRef>;
}

export function HeroesScreen({ scrollRef }: HeroesScreenProps): React.JSX.Element {
  const game = useGame();
  const { push } = useNavActions();

  return (
    <ScreenFrame
      scrollRef={scrollRef}
      bottomInset={false}
      header={<AppHeader large title="Héros" subtitle="Gère ton équipe et leur équipement" />}
    >
      <View style={styles.list}>
        {Object.values(content.heroes).map((def) => {
          const hero = lookup(game.heroes, def.id);
          if (hero === undefined) return null;
          const instance = activeInstanceOfHero(game, def.id);
          const power = heroPower(content, game, def.id);
          const status = heroStatus(game, def.id);
          return (
            <Card
              key={def.id}
              onPress={() => push({ name: "heroDetail", heroId: def.id })}
              accessibilityLabel={`${def.name}, niveau ${hero.level}, puissance ${power}, ${SPOKEN_STATUS[status]}.`}
            >
              <View style={styles.row}>
                <HeroAvatar heroId={def.id} name={def.name} size={56} busy={status === "in_mission"} decorative />
                <View style={styles.texts}>
                  <HeroStatusBadge instance={instance} />
                  <AppText variant="h3" numberOfLines={2}>
                    {def.name}
                  </AppText>
                  <AppText variant="caption" color={color.parch300}>
                    {def.title}
                  </AppText>
                  <AppText variant="caption" color={color.parch300} style={styles.stats}>
                    {`Niv.\u00A0${hero.level} · Puissance\u00A0${power}`}
                  </AppText>
                  <ProgressBar tone="xp" value={xpRatio(content, hero.level, hero.xp)} style={styles.bar} />
                </View>
              </View>
            </Card>
          );
        })}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s12, paddingTop: space.s8 },
  row: { flexDirection: "row", gap: space.s16, alignItems: "flex-start" },
  texts: { flex: 1, gap: space.s4 },
  stats: { fontVariant: ["tabular-nums"] },
  bar: { marginTop: space.s4 },
});
