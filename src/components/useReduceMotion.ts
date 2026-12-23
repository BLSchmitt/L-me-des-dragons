import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/**
 * Vrai quand le réglage système « Supprimer les animations » est actif :
 * plus de translation ni de séquence, les barres sautent à leur valeur.
 */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduce(enabled);
      })
      .catch(() => {
        // Réglage illisible : on garde les animations.
      });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduce;
}
