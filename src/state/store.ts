// État applicatif : câblage RÉEL (AsyncStorage, Date.now, Math.random, contenu du jeu, expo-notifications,
// AppState) du runtime pur de ./runtime.ts, plus les hooks React. C'est le SEUL module que les écrans
// importent pour lire ou modifier la partie : jamais d'accès direct à AsyncStorage ni aux fonctions
// d'écriture du moteur (les fonctions de lecture du moteur, elles, s'utilisent librement avec `content`).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { AppState, Platform } from "react-native";

import type { PackId } from "../art/catalog";
import { content } from "../data";
import type { LoadResult } from "../game/save";
import type {
  ConsumableId,
  EquipmentSlot,
  GameState,
  HeroId,
  ItemId,
  MissionId,
  MissionResult,
  OathId,
  OptionId,
  PartyInput,
  TroopTypeId,
} from "../game/types";
import { expoNotifications, isAppActive, openSystemSettings } from "../services/notifications";
import type { NotificationPermission } from "../services/missionNotifications";
import { PREFS_KEY, SAVE_KEY } from "./createGameStore";
import type {
  BuyOutcome,
  CapUpgradeOutcome,
  GameEvent,
  HealOutcome,
  Hydration,
  LaunchResult,
  MergeOutcome,
  EncounterOutcome,
  OathOutcome,
  PromoteOutcome,
  RecruitOutcome,
} from "./createGameStore";
import type { Prefs } from "./prefs";
import { createGameRuntime } from "./runtime";
import type { PermissionNotice } from "./runtime";

export type { LoadResult, SaveOrigin } from "../game/save";
export type { NotificationPermission, NotificationPermissionStatus } from "../services/missionNotifications";
export type {
  BuyOutcome,
  CapUpgradeOutcome,
  EncounterOutcome,
  GameEvent,
  HealOutcome,
  Hydration,
  LaunchResult,
  MergeOutcome,
  NotHydrated,
  OathOutcome,
  PromoteOutcome,
  RecruitOutcome,
} from "./createGameStore";
export type { Prefs } from "./prefs";
export type { PermissionNotice } from "./runtime";

const runtime = createGameRuntime({
  content,
  storage: AsyncStorage,
  now: Date.now,
  rng: Math.random,
  notifications: expoNotifications,
  isForeground: isAppActive,
  setInterval: (callback, ms) => setInterval(callback, ms),
  clearInterval: (handle) => clearInterval(handle as ReturnType<typeof setInterval>),
  warn: (message, error) => {
    if (__DEV__) console.warn(message, error);
  },
});
const { store, prefs, ticker, notifications } = runtime;

// ---------------------------------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------------------------------

let appStateWired = false;
/** Un autre onglet a écrit la partie : celui-ci se recharge et ne doit plus rien écrire. */
let staleTab = false;

/**
 * Version web : le jeu ouvert dans DEUX onglets partage une seule sauvegarde. Dès qu'un autre onglet
 * l'écrit, celui-ci est périmé : il se recharge pour relire la partie, au lieu de réécrire plus tard son
 * ancien état par-dessus. (L'événement « storage » n'est émis que dans les AUTRES onglets.)
 */
function wireOtherTabs(): void {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  window.addEventListener("storage", (event) => {
    if (event.key !== SAVE_KEY && event.key !== PREFS_KEY && event.key !== null) return;
    staleTab = true;
    window.location.reload();
  });
}

/**
 * À appeler une fois par App.tsx (idempotent, ne rejette jamais) : gestionnaire de notifications et canal
 * Android, écoute d'AppState (premier plan : battement + replanification ; arrière-plan : écriture),
 * lecture des préférences et de la sauvegarde. Ne demande aucune permission.
 * Suivre l'avancement avec `useHydration()`.
 */
export function initGame(): Promise<void> {
  if (!appStateWired) {
    appStateWired = true;
    AppState.addEventListener("change", (state) => {
      // Le rechargement d'un onglet périmé le fait passer en arrière-plan, ce qui écrirait son ancien état.
      if (!staleTab) runtime.setForeground(state === "active");
    });
    wireOtherTabs();
  }
  return runtime.init();
}

// ---------------------------------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------------------------------

/** L'état de la partie ; l'écran est redessiné à chaque changement. */
export function useGame(): GameState {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

/** "loading" : écran de chargement ; "error" : écran « Sauvegarde illisible » ; "ready" : le jeu. */
export function useHydration(): Hydration {
  return useSyncExternalStore(store.subscribe, store.getHydration, store.getHydration);
}

/**
 * Heure courante (ms), rafraîchie une fois par seconde par un battement PARTAGÉ, arrêté en arrière-plan.
 * À n'utiliser que dans les composants qui affichent un décompte ou une barre de mission.
 */
export function useNow(): number {
  return useSyncExternalStore(ticker.subscribe, ticker.getNow, ticker.getNow);
}

/** Préférences d'interface (`lmd_prefs_v1`) ; jamais dans une condition de jeu. */
export function usePrefs(): Prefs {
  return useSyncExternalStore(prefs.subscribe, prefs.get, prefs.get);
}

/**
 * État de la permission de notification À AFFICHER ("unknown" tant qu'elle n'a pas été lue).
 * « undetermined » tant que le jeu ne l'a pas demandée : Android répond « denied » dès l'installation,
 * c'est la mémoire de la demande qui distingue « pas encore activées » de « désactivées ».
 */
export function useNotificationPermission(): NotificationPermission {
  return useSyncExternalStore(
    runtime.subscribeNotificationPermission,
    runtime.getNotificationPermission,
    runtime.getNotificationPermission,
  );
}

/**
 * Résultat du dernier chargement (null avant). `origin === "corrupt"` : l'ancienne sauvegarde était
 * illisible, une partie neuve a commencé (bannière d'information de l'Accueil).
 */
export function useLoadResult(): LoadResult | null {
  return useSyncExternalStore(store.subscribe, store.getLastLoad, store.getLastLoad);
}

const getSaveFailed = (): boolean => store.getPersistError() !== null;

/** true tant que la dernière écriture de la sauvegarde a échoué (bannière « Sauvegarde impossible »). */
export function useSaveFailed(): boolean {
  return useSyncExternalStore(store.subscribe, getSaveFailed, getSaveFailed);
}

// ---------------------------------------------------------------------------------------------------
// Actions du jeu (aucune ne lève)
// ---------------------------------------------------------------------------------------------------

/**
 * Lance une mission avec une équipe : `party` est un id de héros (seul, comme avant les équipes) ou
 * `{ heroIds, troopIds?, consumableIds? }` (chef en premier). Les consommables sont consommés au lancement.
 * La notification de fin est programmée en tâche de fond (elle ne bloque ni ne fait échouer le
 * lancement) ; au tout premier lancement, la permission de notification est demandée.
 * Avant de lancer, `teamBreakdown(content, state, missionId, party, optionId, now)` (moteur) donne la
 * chance, la durée et la raison d'un refus.
 */
export function launchMission(missionId: MissionId, party: PartyInput, optionId: OptionId | null): LaunchResult {
  return runtime.launchMission(missionId, party, optionId);
}

/** « Ne pas faire cette mission » : true si le refus a été enregistré. Jamais définitif. */
export function declineMission(missionId: MissionId, optionId: OptionId): boolean {
  return runtime.declineMission(missionId, optionId);
}

/** Récupère le résultat d'une instance prête (null si inconnue, pas prête, ou double appui). */
export function collectMission(instanceId: string): MissionResult | null {
  return runtime.collectMission(instanceId);
}

/**
 * Équipe un exemplaire LIBRE de l'inventaire commun (l'objet déjà porté dans cet emplacement y retourne).
 * true si l'équipement a changé ; la raison d'un refus se lit avec `checkEquip` (moteur) : objet
 * exclusif à un autre héros, aucun exemplaire libre…
 */
export function equip(heroId: HeroId, itemId: ItemId): boolean {
  return runtime.equip(heroId, itemId);
}

/** Rend l'objet de cet emplacement à l'inventaire commun. true si l'équipement a changé. */
export function unequip(heroId: HeroId, slot: EquipmentSlot): boolean {
  return runtime.unequip(heroId, slot);
}

/** Recrute un bataillon complet de ce type contre de l'or (raison d'un refus prévisible : `checkRecruit`). */
export function recruitTroop(typeId: TroopTypeId): RecruitOutcome {
  return runtime.recruitTroop(typeId);
}

/** Fusion de renfort : `aId` reçoit les effectifs de `bId`, qui disparaît (aperçu : `mergePreview`, refus : `checkMerge`). */
export function mergeTroops(aId: string, bId: string): MergeOutcome {
  return runtime.mergeTroops(aId, bId);
}

/** Agrandit de 1 la limite d'un type de bataillon contre de l'or (prix : `capUpgradePrice`, refus : `checkUpgradeCap`). */
export function upgradeTroopCap(typeId: TroopTypeId): CapUpgradeOutcome {
  return runtime.upgradeTroopCap(typeId);
}

/** Achète un exemplaire d'un consommable contre de l'or (refus : `checkBuyConsumable`). */
export function buyConsumable(consumableId: ConsumableId): BuyOutcome {
  return runtime.buyConsumable(consumableId);
}

/** Fait boire à un héros une potion du stock (refus : `checkHeal` ; s'il ne manque que la potion : `buyConsumable` d'abord). */
export function drinkPotion(heroId: HeroId, consumableId: ConsumableId): HealOutcome {
  return runtime.drinkPotion(heroId, consumableId);
}

/** Un bataillon expérimenté devient un héros (refus : `checkPromote`). */
export function promoteTroop(troopId: string): PromoteOutcome {
  return runtime.promoteTroop(troopId);
}

/** Prononce un serment ouvert (`pendingOaths`), définitivement. */
export function swearOath(oathId: OathId, optionId: OptionId): OathOutcome {
  return runtime.swearOath(oathId, optionId);
}

/** Choisit le personnage de départ. */
export function chooseStart(heroId: HeroId): boolean {
  return runtime.chooseStart(heroId);
}

/** Décide d'une rencontre, définitivement. */
export function resolveEncounter(heroId: HeroId, optionId: OptionId): EncounterOutcome {
  return runtime.resolveEncounter(heroId, optionId);
}

/** Outil de développement (Réglages) : tout au maximum. */
export function cheatMax(): boolean {
  return runtime.cheatMax();
}

/**
 * Repart d'une partie neuve : notifications annulées et retirées, préférences remises à zéro (sauf la
 * mémoire de la demande de permission). À n'appeler qu'après la confirmation du joueur.
 */
export function resetGame(): Promise<void> {
  return runtime.resetGame();
}

/** « Réessayer » de l'écran d'erreur : relit la sauvegarde ; null si la lecture échoue encore. */
export function retryLoad(): Promise<LoadResult | null> {
  return runtime.retryLoad();
}

/** « Réessayer » de la bannière « Sauvegarde impossible » : relance l'écriture. */
export function retrySave(): Promise<void> {
  return runtime.retrySave();
}

/** Événements du jeu, émis après la mise à jour de l'état (toast « {Héros} est de retour » sur "ready"). */
export function onGameEvent(listener: (event: GameEvent, state: GameState) => void): () => void {
  return store.onEvent(listener);
}

// ---------------------------------------------------------------------------------------------------
// Préférences
// ---------------------------------------------------------------------------------------------------

/** Note une ou plusieurs chroniques comme vues (la pastille « Nouveau » disparaît). */
export function markChronicleSeen(...chronicleIds: string[]): void {
  prefs.markChronicleSeen(...chronicleIds);
}

/** Masque définitivement la bannière « Notifications désactivées » de l'Accueil. */
export function dismissNotifBanner(): void {
  prefs.update({ notifBannerDismissed: true });
}

/** Ouverture animée des coffres, ou récompenses montrées tout de suite (Réglages). */
export function setChestAnimation(on: boolean): void {
  prefs.update({ chestAnimation: on });
}

/** Bruitages du jeu (Réglages). */
export function setSound(on: boolean): void {
  prefs.update({ sound: on });
}

/** Réglage de développement : missions dix fois plus courtes. */
export function setFastMissions(on: boolean): void {
  prefs.update({ fastMissions: on });
}

/** Paquet d'illustrations, pour tout (les choix particuliers sont effacés). Lecture : `useArt()` (src/art/art.ts). */
export function setArtPack(pack: PackId): void {
  prefs.setArtPack(pack);
}

/** Paquet d'un seul sujet (`heroKey("pierre")`, `"frame"`… : src/art/catalog.ts) ; `null` le rend au paquet général. */
export function setArtPick(key: string, pack: PackId | null): void {
  prefs.setArtPick(key, pack);
}

/** Préférences courantes, HORS d'un composant (dans un composant : `usePrefs`). */
export function getPrefs(): Prefs {
  return prefs.get();
}

// ---------------------------------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------------------------------

/**
 * Demande explicite de la permission (Réglages, bouton « Activer » de la bannière). Si le résultat est
 * refusé avec `canAskAgain === false`, proposer `openNotificationSettings()`.
 */
export function requestNotificationPermission(): Promise<NotificationPermission> {
  return runtime.requestNotificationPermission();
}

/**
 * Annonce à afficher (toast) : réponse du joueur à la demande de permission, ou changement fait dans les
 * réglages du téléphone. Jamais émise pour la première lecture de l'état.
 */
export function onNotificationPermissionNotice(listener: (notice: PermissionNotice) => void): () => void {
  return runtime.onPermissionNotice(listener);
}

/** Relit l'état de la permission sans rien demander (fait d'office au retour au premier plan). */
export function refreshNotificationPermission(): Promise<NotificationPermission> {
  return notifications.refreshPermission();
}

/** Ouvre les réglages du téléphone pour cette application. */
export function openNotificationSettings(): Promise<void> {
  return openSystemSettings();
}

/**
 * Appui sur une notification de mission : `listener(instanceId)`, y compris pour l'appui qui a ouvert
 * l'application à froid (une seule fois). L'application y répond en ouvrant l'Accueil.
 */
export function onNotificationTap(listener: (instanceId: string) => void): () => void {
  return notifications.onTap(listener);
}
