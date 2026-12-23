// Confirmation d'une action définitive (effacer la partie).
// Android : boîte de dialogue native. Navigateur : `Alert.alert` de react-native-web n'affiche rien,
// la fenêtre de confirmation du navigateur la remplace.
import { Alert, Platform } from "react-native";

export interface DestructiveConfirmOptions {
  title: string;
  message: string;
  /** Libellé du bouton qui confirme (« Tout effacer »). */
  confirmLabel: string;
  onConfirm: () => void;
}

export function confirmDestructive({ title, message, confirmLabel, onConfirm }: DestructiveConfirmOptions): void {
  if (Platform.OS === "web") {
    const ask = (globalThis as { confirm?: (text: string) => boolean }).confirm;
    // Sans fenêtre de confirmation disponible, rien n'est effacé.
    if (typeof ask === "function" && ask(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(
    title,
    message,
    [
      { text: "Annuler", style: "cancel" },
      { text: confirmLabel, style: "destructive", onPress: onConfirm },
    ],
    { cancelable: true },
  );
}
