import { Platform } from "react-native";

/**
 * Pilote natif des animations (opacité, transformations) : partout sauf dans un navigateur,
 * où il n'existe pas — `Animated` y retombe sur son pilote JavaScript, sans avertissement.
 */
export const USE_NATIVE_DRIVER = Platform.OS !== "web";
