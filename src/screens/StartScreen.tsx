// Première image d'une partie neuve : « Choisis ton personnage ». Le portrait du personnage regardé, qui
// il est en quelques mots, ses caractéristiques, et les personnages en ronds. Ceux qu'on ne joue pas
// encore se regardent aussi : gris, « Bientôt », et le bouton reste éteint. Un seul bouton.
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

import { AppText, Button, HeroAvatar, ScreenFrame, USE_NATIVE_DRIVER, useReduceMotion } from "../components";
import type { HeroAvatarSize } from "../components";
import { StatDiscs } from "../components/StatRow";
import { content } from "../data";
import type { HeroId } from "../game/engine";
import { playSound, soundForHero } from "../services/gameSound";
import { chooseStart } from "../state/store";
import { border, color, heroPalette, size, space } from "../theme";
import { spokenStats, startCards } from "./companionView";
import { shortName } from "./teamView";

/** Le personnage dit d'abord son nom, puis l'aventure commence. */
const JOIN_DELAY_MS = 350;
/** Sous cette hauteur, le portrait se resserre pour que tout tienne sans défiler. */
const TALL_SCREEN = 720;

/** Portrait dans deux cercles à sa couleur ; il se pose en douceur quand on change de personnage. */
function Portrait({ heroId, name, locked, diameter }: { heroId: HeroId; name: string; locked: boolean; diameter: HeroAvatarSize }): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      rise.setValue(1);
      return undefined;
    }
    const run = Animated.timing(rise, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE_DRIVER });
    run.start();
    return () => run.stop();
  }, [reduceMotion, rise]);
  const tone = locked ? color.ink600 : heroPalette(heroId).accent;
  return (
    <Animated.View style={{ opacity: rise, transform: [{ scale: rise.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
      <View style={[styles.ring, { borderColor: tone }]}>
        <HeroAvatar heroId={heroId} name={name} size={diameter} locked={locked} />
      </View>
    </Animated.View>
  );
}

export function StartScreen(): React.JSX.Element {
  const cards = startCards(content);
  const tall = useWindowDimensions().height >= TALL_SCREEN;
  const [heroId, setHeroId] = useState<HeroId>(cards[0]?.heroId ?? "");
  const card = cards.find((c) => c.heroId === heroId) ?? cards[0];

  const look = (id: HeroId): void => {
    playSound(soundForHero(id));
    setHeroId(id);
  };
  const start = (): void => {
    if (card === undefined || !card.playable) return;
    if (!chooseStart(card.heroId)) {
      playSound("deny");
      return;
    }
    playSound(soundForHero(card.heroId));
    // L'écran est déjà remplacé quand ce son part : il ne touche à rien d'autre.
    setTimeout(() => playSound("join"), JOIN_DELAY_MS);
  };

  return (
    <ScreenFrame
      footer={<Button size="lg" label={card?.buttonLabel ?? "Bientôt"} disabled={card === undefined || !card.playable} onPress={start} testID="start-confirm" />}
      contentStyle={styles.content}
      testID="start-screen"
    >
      <AppText variant="h1" align="center" accessibilityRole="header">
        Choisis ton personnage
      </AppText>

      {card !== undefined && (
        <View style={styles.hero}>
          <Portrait key={card.heroId} heroId={card.heroId} name={card.name} locked={!card.playable} diameter={tall ? 152 : 120} />
          <View style={styles.names}>
            <AppText variant="readingTitle" align="center">
              {card.name}
            </AppText>
            <AppText variant="caption" color={card.playable ? heroPalette(card.heroId).accent : color.parch500} align="center">
              {card.title}
            </AppText>
          </View>
          <AppText variant="body" color={color.parch300} align="center">
            {card.description}
          </AppText>
          <StatDiscs discs={card.discs} accessibilityLabel={spokenStats(card.discs)} style={styles.stats} />
        </View>
      )}

      <View accessibilityRole="radiogroup" accessibilityLabel="Personnages" style={styles.choices}>
        {cards.map((c) => (
          <Pressable
            key={c.heroId}
            onPress={() => look(c.heroId)}
            accessibilityRole="radio"
            accessibilityLabel={c.spoken}
            accessibilityState={{ checked: c.heroId === card?.heroId }}
            style={styles.choice}
            testID={`start-${c.heroId}`}
          >
            <View style={[styles.choiceRing, c.heroId === card?.heroId && styles.choiceOn]}>
              <HeroAvatar heroId={c.heroId} name={c.name} size={56} locked={!c.playable} decorative />
            </View>
            <AppText variant="small" color={c.playable ? color.parch100 : color.parch500} align="center" numberOfLines={1}>
              {c.playable ? shortName(c.name) : "Bientôt"}
            </AppText>
          </Pressable>
        ))}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: "space-between", gap: space.s12, paddingTop: space.s16 },
  hero: { alignItems: "center", gap: space.s12 },
  ring: { padding: 6, borderRadius: 999, borderWidth: border.thin },
  names: { alignItems: "center" },
  stats: { alignSelf: "stretch" },
  choices: { flexDirection: "row", justifyContent: "center", gap: space.s16 },
  choice: { minWidth: 80, minHeight: size.touch, alignItems: "center", gap: space.s4 },
  choiceRing: { padding: 3, borderRadius: 999, borderWidth: border.thick, borderColor: color.transparent },
  choiceOn: { borderColor: color.brass300 },
});
