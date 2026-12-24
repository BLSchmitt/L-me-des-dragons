import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentRef, ReactNode, RefObject } from "react";
import { Animated, Easing, PanResponder, Platform, Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { motion } from "../theme";
import { DRAG_SLOP, hitZone, judgeGesture, rectCenter } from "./dragMath";
import type { GestureVerdict, Rect, ScrollAxis, ZoneRect } from "./dragMath";
import { USE_NATIVE_DRIVER } from "./nativeDriver";
import { useReduceMotion } from "./useReduceMotion";

// ============================================================================
// Glisser-déposer sans dépendance : `DragBoard` (fournisseur), `Draggable`, `DropZone`.
//
//   <DragBoard>                       enveloppe l'écran ; dessine le « fantôme » au-dessus de tout
//     <DropZone id accepts onDrop>    cible : reçoit { active, over }
//     <Draggable id payload onTap>    source : reçoit { dragging, away }
//   </DragBoard>
//
// Principe : l'élément saisi reste en place (estompé) ; une copie, le fantôme, suit le doigt.
// Les zones sont mesurées dans la fenêtre (`measureInWindow`) au début de CHAQUE glissement :
// elles restent justes après un défilement. La zone survolée est celle qui contient le CENTRE
// du fantôme (position d'origine + déplacement du doigt) : aucun mélange de repères.
//
// Glissement et défilement (prop `scrollAxis` de `Draggable`) :
//   · `vertical` (défaut) : l'élément vit dans un contenu qui défile verticalement. Un geste
//     franchement vertical (à moins de ~34° de la verticale) est laissé au défilement ; tout
//     autre geste de plus de 4 dp saisit l'élément. Pour le tirer droit vers le haut ou le bas :
//     appui maintenu (220 ms), l'élément se soulève, puis on le déplace dans n'importe quel sens.
//   · `horizontal` : réserve en bandeau qui défile horizontalement. Un geste franchement
//     horizontal fait défiler la réserve ; tirer vers le haut ou le bas saisit l'élément.
//     L'appui maintenu fonctionne aussi.
//   · `none` : rien ne défile sous l'élément (pied fixe, écran court). L'élément prend le geste
//     dès l'appui : glissement immédiat dans tous les sens, aucun défilement possible depuis lui.
//     C'est le mode le plus sûr.
// À la souris (navigateur), il n'y a pas de défilement au glisser : tous les modes se
// comportent comme `none`.
// Dès qu'un élément est saisi, `useDragActive()` passe à vrai : `ScreenFrame` s'en sert pour
// figer son défilement ; faire de même (`scrollEnabled={!useDragActive()}`) sur une réserve
// horizontale faite à la main.
// ============================================================================

/** Instance d'une `View` : pour la mesurer dans la fenêtre. */
type ViewRef = ComponentRef<typeof View>;

/** État passé aux enfants d'un `Draggable`. */
export interface DraggableState {
  /** Vrai pour la copie portée par le doigt (le fantôme dessiné par `DragBoard`). */
  dragging: boolean;
  /** Vrai pour l'élément resté en place pendant que sa copie est portée (déjà estompé). */
  away: boolean;
}

/** État passé aux enfants d'une `DropZone`. */
export interface DropZoneState {
  /** Un élément que la zone accepte est en cours de glissement. */
  active: boolean;
  /** Cet élément survole la zone : le lâcher ici le dépose. */
  over: boolean;
}

interface DragSource {
  id: string;
  payload: unknown;
  measure: (done: (rect: Rect) => void) => void;
  /** Rendu du fantôme. */
  render: () => ReactNode;
  /** Fin de la séance (déposé, ou revenu à sa place). */
  onSettle: () => void;
}

interface ZoneHandle {
  measure: (done: (rect: Rect) => void) => void;
  accepts: (payload: unknown) => boolean;
  onDrop: (payload: unknown) => void;
  setState: (state: DropZoneState) => void;
}

interface DragController {
  registerZone: (id: string, handle: RefObject<ZoneHandle>) => () => void;
  /** Saisit un élément ; rend le jeton de la séance, à passer aux appels suivants. */
  begin: (source: DragSource) => number;
  move: (token: number, dx: number, dy: number) => void;
  /** Lâcher : dépose dans la zone survolée, sinon ramène l'élément. */
  release: (token: number) => void;
  /** Geste interrompu : ramène l'élément sans rien déposer. */
  cancel: (token: number) => void;
}

interface Session {
  token: number;
  source: DragSource;
  origin: Rect | null;
  root: { x: number; y: number } | null;
  activeIds: string[];
  zoneRects: Map<string, Rect>;
  overId: string | null;
  dx: number;
  dy: number;
  returning: boolean;
}

interface Ghost {
  token: number;
  left: number;
  top: number;
  width: number;
  height: number;
  render: () => ReactNode;
}

const ZONE_IDLE: DropZoneState = { active: false, over: false };
const ZONE_ACTIVE: DropZoneState = { active: true, over: false };
const ZONE_OVER: DropZoneState = { active: true, over: true };

const DragControllerContext = createContext<DragController | null>(null);
const DragActiveContext = createContext(false);

/**
 * Vrai tant qu'un élément est porté. Faux hors d'un `DragBoard`.
 * Sert à figer un défilement pendant le glissement : `scrollEnabled={!useDragActive()}`.
 */
export function useDragActive(): boolean {
  return useContext(DragActiveContext);
}

export interface DragBoardProps {
  children: ReactNode;
  /**
   * Marge (dp) autour des zones : le centre de l'élément porté peut être à cette distance
   * du bord d'une zone et la survoler quand même (défaut : 12).
   */
  hitSlop?: number;
  /** Un élément vient d'être saisi (pour un retour visuel propre à l'écran). */
  onDragStart?: (payload: unknown) => void;
  /** Le glissement est fini ; `dropped` : l'élément a été déposé dans une zone. */
  onDragEnd?: (payload: unknown, dropped: boolean) => void;
  /** Style du conteneur (défaut : `flex: 1`). */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Agrandissement du fantôme pendant qu'il est porté. */
const GHOST_SCALE = 1.08;

/**
 * Fournisseur du glisser-déposer : enveloppe l'écran (cadre compris), connaît les zones et
 * dessine le fantôme de l'élément saisi au-dessus de tout son contenu.
 * Le fantôme est rendu ICI : il ne voit pas les contextes posés entre le `DragBoard` et le `Draggable`.
 */
export function DragBoard({
  children,
  hitSlop = 12,
  onDragStart,
  onDragEnd,
  style,
  testID,
}: DragBoardProps): React.JSX.Element {
  const reduceMotion = useReduceMotion();
  const rootRef = useRef<ViewRef>(null);
  const zones = useRef(new Map<string, RefObject<ZoneHandle>>()).current;
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lift = useRef(new Animated.Value(0)).current;
  const session = useRef<Session | null>(null);
  const lastToken = useRef(0);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [active, setActive] = useState(false);

  // Dernières valeurs des props, lues par le contrôleur (qui, lui, ne change jamais).
  const options = useRef({ hitSlop, onDragStart, onDragEnd, reduceMotion });
  options.current = { hitSlop, onDragStart, onDragEnd, reduceMotion };

  const controller = useMemo<DragController>(() => {
    const zoneState = (id: string, state: DropZoneState): void => {
      zones.get(id)?.current?.setState(state);
    };

    /** Éteint les zones et rend le défilement. */
    const quiet = (current: Session): void => {
      for (const id of current.activeIds) zoneState(id, ZONE_IDLE);
      current.activeIds = [];
      current.overId = null;
      setActive(false);
    };

    const finish = (current: Session, dropped: boolean): void => {
      if (session.current !== current) return;
      session.current = null;
      pan.stopAnimation();
      lift.stopAnimation();
      quiet(current);
      setGhost(null);
      current.source.onSettle();
      options.current.onDragEnd?.(current.source.payload, dropped);
    };

    /** Recalcule la zone survolée d'après le centre du fantôme. */
    const retarget = (current: Session): void => {
      if (current.origin === null || current.returning) return;
      const center = rectCenter(current.origin);
      const point = { x: center.x + current.dx, y: center.y + current.dy };
      const candidates: ZoneRect[] = [];
      for (const id of current.activeIds) {
        const rect = current.zoneRects.get(id);
        if (rect !== undefined) candidates.push({ id, rect });
      }
      const over = hitZone(point, candidates, options.current.hitSlop);
      if (over === current.overId) return;
      if (current.overId !== null) zoneState(current.overId, ZONE_ACTIVE);
      if (over !== null) zoneState(over, ZONE_OVER);
      current.overId = over;
    };

    const showGhost = (current: Session): void => {
      if (session.current !== current || current.origin === null || current.root === null) return;
      setGhost({
        token: current.token,
        left: current.origin.x - current.root.x,
        top: current.origin.y - current.root.y,
        width: current.origin.width,
        height: current.origin.height,
        render: current.source.render,
      });
    };

    const giveBack = (current: Session): void => {
      current.returning = true;
      quiet(current);
      if (options.current.reduceMotion) {
        finish(current, false);
        return;
      }
      Animated.parallel([
        Animated.timing(pan, {
          toValue: { x: 0, y: 0 },
          duration: motion.dragReturnMs,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(lift, {
          toValue: 0,
          duration: motion.dragReturnMs,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => finish(current, false));
    };

    return {
      registerZone(id, handle) {
        zones.set(id, handle);
        return () => {
          if (zones.get(id) === handle) zones.delete(id);
        };
      },

      begin(source) {
        if (session.current !== null) finish(session.current, false);
        lastToken.current += 1;
        const current: Session = {
          token: lastToken.current,
          source,
          origin: null,
          root: null,
          activeIds: [],
          zoneRects: new Map(),
          overId: null,
          dx: 0,
          dy: 0,
          returning: false,
        };
        session.current = current;
        pan.setValue({ x: 0, y: 0 });
        lift.setValue(0);
        setActive(true);

        // Les zones qui acceptent l'élément s'allument tout de suite ; leur mesure suit.
        zones.forEach((handle, id) => {
          const zone = handle.current;
          if (zone === null || !zone.accepts(source.payload)) return;
          current.activeIds.push(id);
          zone.setState(ZONE_ACTIVE);
          zone.measure((rect) => {
            if (session.current !== current) return;
            current.zoneRects.set(id, rect);
            retarget(current);
          });
        });
        source.measure((rect) => {
          if (session.current !== current) return;
          current.origin = rect;
          showGhost(current);
          retarget(current);
        });
        const root = rootRef.current;
        if (root !== null) {
          root.measureInWindow((x, y) => {
            current.root = { x, y };
            showGhost(current);
          });
        }

        Animated.timing(lift, {
          toValue: 1,
          duration: options.current.reduceMotion ? 0 : motion.dragLiftMs,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }).start();
        options.current.onDragStart?.(source.payload);
        return current.token;
      },

      move(token, dx, dy) {
        const current = session.current;
        if (current === null || current.token !== token || current.returning) return;
        current.dx = dx;
        current.dy = dy;
        pan.setValue({ x: dx, y: dy });
        retarget(current);
      },

      release(token) {
        const current = session.current;
        if (current === null || current.token !== token || current.returning) return;
        const target = current.overId === null ? null : (zones.get(current.overId)?.current ?? null);
        if (target === null) {
          giveBack(current);
          return;
        }
        finish(current, true);
        target.onDrop(current.source.payload);
      },

      cancel(token) {
        const current = session.current;
        if (current === null || current.token !== token || current.returning) return;
        giveBack(current);
      },
    };
  }, [lift, pan, zones]);

  useEffect(
    () => () => {
      session.current = null;
      pan.stopAnimation();
      lift.stopAnimation();
    },
    [lift, pan],
  );

  const scale = useMemo(() => lift.interpolate({ inputRange: [0, 1], outputRange: [1, GHOST_SCALE] }), [lift]);

  return (
    <View ref={rootRef} collapsable={false} testID={testID} style={[styles.board, style]}>
      <DragControllerContext.Provider value={controller}>
        <DragActiveContext.Provider value={active}>{children}</DragActiveContext.Provider>
      </DragControllerContext.Provider>
      {ghost !== null && (
        <View
          aria-hidden
          style={[StyleSheet.absoluteFill, styles.overlay]}
        >
          <Animated.View
            key={ghost.token}
            style={[
              styles.ghost,
              { left: ghost.left, top: ghost.top, width: ghost.width, height: ghost.height },
              { transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale }] },
            ]}
          >
            {ghost.render()}
          </Animated.View>
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Draggable
// ---------------------------------------------------------------------------

export interface DraggableProps {
  /** Identifiant stable de l'élément (unique dans le `DragBoard`). */
  id: string;
  /** Ce que reçoivent `accepts` et `onDrop` des zones. */
  payload: unknown;
  /** Ni glissement ni appui. */
  disabled?: boolean;
  /** Appui permis, glissement interdit (objet pris, bataillon parti) : on peut lire pourquoi. */
  locked?: boolean;
  /**
   * Appui court sans déplacement (ou activation au lecteur d'écran, au clavier) :
   * la solution de repli accessible du glisser-déposer.
   */
  onTap?: () => void;
  /**
   * Défilement auquel le glissement doit céder (voir l'en-tête du fichier). Défaut : `vertical`.
   * `horizontal` pour une réserve en bandeau, `none` quand rien ne défile sous l'élément.
   */
  scrollAxis?: ScrollAxis;
  /** Libellé lu par le lecteur d'écran (défaut : celui des enfants). */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children: ReactNode | ((state: DraggableState) => ReactNode);
}

/** Sous-ensemble du DOM dont on a besoin dans un navigateur (jamais atteint sur Android). */
interface WebTouchEvent {
  readonly touches: ArrayLike<{ readonly clientX: number; readonly clientY: number }>;
  readonly cancelable: boolean;
  preventDefault: () => void;
  stopPropagation: () => void;
}
type WebListener = (event: WebTouchEvent) => void;
interface WebNode {
  addEventListener?: (type: string, listener: WebListener, options?: { passive: boolean }) => void;
  removeEventListener?: (type: string, listener: WebListener) => void;
}

const IS_WEB = Platform.OS === "web";

/** Dans un navigateur, le premier `touchmove` arrive déjà loin de l'appui : on tranche plus tôt. */
const SLOP = IS_WEB ? 3 : DRAG_SLOP;

/** Styles propres au navigateur (ignorés des types React Native) : main qui saisit, pas de sélection. */
const WEB_GRAB = (IS_WEB ? { cursor: "grab", userSelect: "none" } : {}) as unknown as ViewStyle;

const STILL: DraggableState = { dragging: false, away: false };
const AWAY: DraggableState = { dragging: false, away: true };
const CARRIED: DraggableState = { dragging: true, away: false };

function renderDraggable(children: DraggableProps["children"], state: DraggableState): ReactNode {
  return typeof children === "function" ? children(state) : children;
}

/**
 * Élément que l'on saisit et que l'on dépose dans une `DropZone`. Hors d'un `DragBoard`,
 * il reste un simple bouton (`onTap`).
 */
export function Draggable(props: DraggableProps): React.JSX.Element {
  const { disabled = false, locked = false, accessibilityLabel, accessibilityHint, style, testID, children } = props;
  const controller = useContext(DragControllerContext);
  const viewRef = useRef<ViewRef>(null);
  const [away, setAway] = useState(false);

  // Dernières valeurs lues par les gestionnaires de geste (créés une seule fois).
  const latest = useRef({ props, controller });
  latest.current = { props, controller };

  const gesture = useRef({
    /** Séance en cours auprès du `DragBoard` (0 : aucune). */
    token: 0,
    /** L'élément est porté (entre la saisie et le lâcher). */
    carrying: false,
    /** Le conteneur tient le geste (répondeur). */
    responder: false,
    /** L'élément porté a quitté sa place : le lâcher peut le déposer. */
    moved: false,
    /** Verdict du geste en cours ; ne change plus une fois tranché. */
    verdict: "wait" as GestureVerdict,
    /** Navigateur : geste au doigt (vrai) ou à la souris (faux). */
    viaTouch: true,
    startX: 0,
    startY: 0,
    holdTimer: null as ReturnType<typeof setTimeout> | null,
    mounted: true,
  }).current;

  const handlers = useMemo(() => {
    const enabled = (): boolean => latest.current.props.disabled !== true;
    const grabbable = (): boolean => enabled() && latest.current.props.locked !== true && latest.current.controller !== null;

    const axis = (): ScrollAxis => {
      if (latest.current.controller === null) return "vertical"; // sans tableau : jamais de glissement
      if (IS_WEB && !gesture.viaTouch) return "none";
      return latest.current.props.scrollAxis ?? "vertical";
    };

    const judge = (dx: number, dy: number): GestureVerdict => {
      if (gesture.verdict === "wait") gesture.verdict = judgeGesture(dx, dy, axis(), SLOP);
      return gesture.verdict;
    };

    const clearHold = (): void => {
      if (gesture.holdTimer !== null) clearTimeout(gesture.holdTimer);
      gesture.holdTimer = null;
    };

    const pickUp = (): void => {
      const board = latest.current.controller;
      if (board === null || gesture.carrying || !grabbable() || !gesture.mounted) return;
      clearHold();
      gesture.carrying = true;
      gesture.moved = false;
      gesture.verdict = "drag";
      setAway(true);
      gesture.token = board.begin({
        id: latest.current.props.id,
        payload: latest.current.props.payload,
        measure: (done) => {
          const node = viewRef.current;
          if (node !== null) node.measureInWindow((x, y, width, height) => done({ x, y, width, height }));
        },
        render: () => renderDraggable(latest.current.props.children, CARRIED),
        onSettle: () => {
          if (gesture.mounted) setAway(false);
        },
      });
    };

    const putDown = (dropped: boolean): void => {
      clearHold();
      if (!gesture.carrying) return;
      gesture.carrying = false;
      const board = latest.current.controller;
      if (board === null) return;
      if (dropped) board.release(gesture.token);
      else board.cancel(gesture.token);
    };

    const responder = PanResponder.create({
      // Rien ne défile sous l'élément (ou souris) : on prend le geste dès l'appui.
      onStartShouldSetPanResponderCapture: () => {
        gesture.verdict = "wait";
        return grabbable() && axis() === "none";
      },
      // Sinon on attend : le geste nous revient dès qu'il n'est plus celui d'un défilement,
      // ou tout de suite si l'élément est déjà soulevé (appui maintenu).
      onMoveShouldSetPanResponderCapture: (_event, state) =>
        grabbable() && (gesture.carrying || judge(state.dx, state.dy) === "drag"),
      onPanResponderGrant: () => {
        gesture.responder = true;
        if (gesture.carrying) return;
        if (gesture.verdict === "drag") {
          pickUp();
          return;
        }
        // Geste pris dès l'appui : un appui maintenu soulève l'élément sans attendre le déplacement.
        clearHold();
        gesture.holdTimer = setTimeout(pickUp, motion.dragHoldMs);
      },
      onPanResponderMove: (_event, state) => {
        if (!gesture.carrying) {
          if (judge(state.dx, state.dy) !== "drag") return;
          pickUp();
        }
        if (Math.hypot(state.dx, state.dy) >= SLOP) gesture.moved = true;
        latest.current.controller?.move(gesture.token, state.dx, state.dy);
      },
      onPanResponderRelease: () => {
        gesture.responder = false;
        const tapped = !gesture.carrying && gesture.verdict === "wait";
        // Soulevé puis reposé sans avoir bougé : rien n'est déposé.
        putDown(gesture.moved);
        if (tapped && enabled()) latest.current.props.onTap?.();
      },
      onPanResponderTerminate: () => {
        gesture.responder = false;
        putDown(false);
      },
      // Une fois l'élément porté, on ne rend plus le geste (un défilement parent le réclamerait).
      onPanResponderTerminationRequest: () => !gesture.carrying,
      onShouldBlockNativeResponder: () => true,
    });

    return {
      enabled,
      grabbable,
      judge,
      clearHold,
      pickUp,
      putDown,
      panHandlers: responder.panHandlers,
      /** Appui court reçu par le bouton (doigt en mode défilant, lecteur d'écran, clavier). */
      press: (): void => {
        if (enabled() && !gesture.carrying) latest.current.props.onTap?.();
      },
      /** Le bouton a rendu la main : si l'élément était soulevé sans que le geste ait suivi, on le repose. */
      pressOut: (): void => {
        setTimeout(() => {
          if (gesture.carrying && !gesture.responder) putDown(false);
        }, 0);
      },
    };
  }, [gesture]);

  useEffect(() => {
    gesture.mounted = true;
    return () => {
      gesture.mounted = false;
      handlers.putDown(false);
    };
  }, [gesture, handlers]);

  // Navigateur, au doigt : c'est le premier `touchmove` qui décide si la page défile. On le
  // retient (preventDefault) dès que le geste est un glissement, on le laisse filer sinon.
  useEffect(() => {
    if (!IS_WEB) return undefined;
    const node = viewRef.current as unknown as WebNode | null;
    if (node === null || typeof node.addEventListener !== "function" || typeof node.removeEventListener !== "function") {
      return undefined;
    }
    const onTouchStart: WebListener = (event) => {
      gesture.viaTouch = true;
      gesture.verdict = "wait";
      const touch = event.touches[0];
      if (touch !== undefined) {
        gesture.startX = touch.clientX;
        gesture.startY = touch.clientY;
      }
    };
    const onTouchMove: WebListener = (event) => {
      if (!handlers.grabbable()) return;
      const touch = event.touches[0];
      if (touch === undefined) return;
      const verdict = gesture.carrying
        ? "drag"
        : handlers.judge(touch.clientX - gesture.startX, touch.clientY - gesture.startY);
      if (verdict === "drag" && event.cancelable) event.preventDefault();
    };
    const onMouseDown: WebListener = () => {
      gesture.viaTouch = false;
    };
    // Appui long au doigt : pas de menu contextuel (il interromprait le geste).
    const onContextMenu: WebListener = (event) => {
      if (!handlers.enabled() || latest.current.controller === null) return;
      event.preventDefault();
      event.stopPropagation();
    };
    node.addEventListener("touchstart", onTouchStart, { passive: true });
    node.addEventListener("touchmove", onTouchMove, { passive: false });
    node.addEventListener("mousedown", onMouseDown);
    node.addEventListener("contextmenu", onContextMenu);
    const remove = node.removeEventListener.bind(node);
    return () => {
      remove("touchstart", onTouchStart);
      remove("touchmove", onTouchMove);
      remove("mousedown", onMouseDown);
      remove("contextmenu", onContextMenu);
    };
  }, [gesture, handlers]);

  const draggable = !disabled && !locked && controller !== null;
  return (
    <View
      ref={viewRef}
      collapsable={false}
      testID={testID}
      {...handlers.panHandlers}
      style={[styles.draggable, draggable && WEB_GRAB, style]}
    >
      <Pressable
        onPress={handlers.press}
        onLongPress={draggable ? handlers.pickUp : undefined}
        onPressOut={handlers.pressOut}
        delayLongPress={motion.dragHoldMs}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
        style={away && styles.away}
      >
        {renderDraggable(children, away ? AWAY : STILL)}
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// DropZone
// ---------------------------------------------------------------------------

export interface DropZoneProps {
  /** Identifiant stable de la zone (unique dans le `DragBoard`). */
  id: string;
  /** La zone prend-elle cet élément ? Appelé au début de chaque glissement. */
  accepts: (payload: unknown) => boolean;
  /** Un élément accepté vient d'être lâché sur la zone. */
  onDrop: (payload: unknown) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children: ReactNode | ((state: DropZoneState) => ReactNode);
}

/** Cible du glisser-déposer. Hors d'un `DragBoard`, elle affiche simplement ses enfants. */
export function DropZone({ id, accepts, onDrop, style, testID, children }: DropZoneProps): React.JSX.Element {
  const controller = useContext(DragControllerContext);
  const viewRef = useRef<ViewRef>(null);
  const mounted = useRef(true);
  const [state, setState] = useState<DropZoneState>(ZONE_IDLE);

  const measure = useCallback((done: (rect: Rect) => void): void => {
    const node = viewRef.current;
    if (node !== null) node.measureInWindow((x, y, width, height) => done({ x, y, width, height }));
  }, []);
  const publish = useCallback((next: DropZoneState): void => {
    if (mounted.current) setState(next);
  }, []);

  const handle = useRef<ZoneHandle>({ measure, accepts, onDrop, setState: publish });
  handle.current = { measure, accepts, onDrop, setState: publish };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (controller === null) return undefined;
    return controller.registerZone(id, handle);
  }, [controller, id]);

  return (
    <View ref={viewRef} collapsable={false} testID={testID} style={style}>
      {typeof children === "function" ? children(state) : children}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1 },
  // Au-dessus de tout le contenu (y compris les vues à élévation, sur Android), sans prendre les appuis.
  overlay: { zIndex: 1000, elevation: 1000, pointerEvents: "none" },
  ghost: { position: "absolute" },
  draggable: { alignSelf: "flex-start" },
  away: { opacity: 0.28 },
});
