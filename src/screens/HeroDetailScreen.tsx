// Route `heroDetail` (Accueil, Résultat) : la même vue que l'onglet Héros, ouverte sur le bon héros, avec
// un retour. Les jetons restent là : on passe aux autres héros sans revenir en arrière.
import React, { useState } from "react";

import { AppHeader, EmptyState, ScreenFrame } from "../components";
import { content } from "../data";
import { lookup } from "../game/engine";
import type { HeroId, OathId } from "../game/engine";
import { useNavActions } from "../nav";
import { playSound } from "../services/gameSound";
import { collectMission, useGame } from "../state/store";
import { HeroSplit } from "./HeroesScreen";
import type { HeroPane } from "./HeroPanel";

export interface HeroDetailScreenProps {
  heroId: HeroId;
  /** Volet ouvert en arrivant (défaut : l'équipement). */
  pane?: HeroPane;
}

export function HeroDetailScreen({ heroId, pane }: HeroDetailScreenProps): React.JSX.Element {
  const game = useGame();
  const { pop, push, replace } = useNavActions();
  const [shownId, setShownId] = useState<HeroId>(heroId);
  const close = (): void => {
    playSound("back");
    pop();
  };

  if (lookup(content.heroes, shownId) === undefined || lookup(game.heroes, shownId) === undefined) {
    return (
      <ScreenFrame header={<AppHeader title="Héros" onBack={pop} />}>
        <EmptyState
          icon="alert"
          title="Contenu introuvable"
          text="Cet élément n'existe plus."
          actionLabel="Retour"
          onAction={close}
        />
      </ScreenFrame>
    );
  }

  const collect = (instanceId: string): void => {
    const result = collectMission(instanceId);
    if (result === null) return;
    // L'écran est démonté sous le résultat : la route retient le héros regardé, on y revient ensuite.
    const here = { name: "heroDetail", heroId: shownId } as const;
    replace(here);
    push({ name: "result", result, fromRoute: here });
  };

  // Démonté sous le serment, lui aussi : la route retient le volet d'où l'on est parti.
  const swear = (oathId: OathId): void => {
    replace({ name: "heroDetail", heroId: shownId, pane: "growth" });
    push({ name: "oath", oathId });
  };

  return (
    <ScreenFrame scroll={false} padded={false} header={<AppHeader title="Héros" onBack={pop} />}>
      <HeroSplit heroId={shownId} firstPane={pane} onSelect={setShownId} onCollect={collect} onOath={swear} />
    </ScreenFrame>
  );
}
