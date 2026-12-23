// L'effet de lancement est joué par la racine de l'application, pas par l'écran de mission : à mi-effet
// (`onCovered`) cet écran se ferme, et l'effet doit continuer par-dessus celui qu'on retrouve dessous.
import React, { useEffect, useState } from "react";

import { LaunchFx } from "../components";
import type { LaunchFxKind } from "../components";

interface FxRequest {
  id: number;
  kind: LaunchFxKind;
  onCovered: () => void;
}

let nextId = 1;
let show: ((request: FxRequest) => void) | null = null;

/** Joue l'effet ; `onCovered` est appelé une fois, quand l'écran est le plus couvert (tout de suite sans hôte monté). */
export function playLaunchFx(kind: LaunchFxKind, onCovered: () => void): void {
  if (show === null) {
    onCovered();
    return;
  }
  show({ id: nextId, kind, onCovered });
  nextId += 1;
}

/** À poser une fois, en dernier enfant de la racine. */
export function LaunchFxHost(): React.JSX.Element | null {
  const [request, setRequest] = useState<FxRequest | null>(null);
  useEffect(() => {
    show = setRequest;
    return () => {
      show = null;
    };
  }, []);
  if (request === null) return null;
  return <LaunchFx key={request.id} kind={request.kind} onCovered={request.onCovered} onDone={() => setRequest(null)} testID="launch-fx" />;
}
