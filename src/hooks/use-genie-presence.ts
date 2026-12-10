import { type MotionValue, useMotionValue } from "motion/react";
import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";
import { createFade } from "@/lib/fade-effect";
import {
  createGenie,
  type Genie,
  type GenieDirection,
  type GenieSnapshot,
} from "@/lib/genie-effect";

/**
 * Fired on `window` once a closing window has fully genied into its tile (or
 * faded out). The dock holds the tile until then: the genie can't land on a
 * tile, or a dock, that's already gone.
 */
export const GENIE_CLOSED_EVENT = "genie:closed";
export type GenieClosedEvent = CustomEvent<{ appId: string }>;

// How long the pointer has to rest on a minimize control before the window is
// snapshotted. Taking one blocks the main thread in chunks of ~50-80ms, so a
// pointer only passing over the button (say, on its way to maximize) mustn't
// start one: that stutters whatever animates next.
const HOVER_INTENT_MS = 100;

const PREPARE_EXIT_EVENT = "genie:prepare-exit";
const DISCARD_EXIT_EVENT = "genie:discard-exit";
type ExitEvent = CustomEvent<{ appId: string; soon: boolean }>;

/**
 * `prepareExit` for a window from outside it: the dock tile minimizes the
 * window at the front, so it snapshots it ahead of the click just like the
 * window's own minimize button. `soon` waits for the pointer to rest first.
 */
export function prepareGenieExit(appId: string, { soon = false } = {}) {
  window.dispatchEvent(
    new CustomEvent(PREPARE_EXIT_EVENT, { detail: { appId, soon } }),
  );
}

/** `discardExit` for a window from outside it. */
export function discardGenieExit(appId: string) {
  window.dispatchEvent(
    new CustomEvent(DISCARD_EXIT_EVENT, { detail: { appId, soon: false } }),
  );
}

function findDockTile(appId: string) {
  return document.querySelector(`[data-genie-target="${CSS.escape(appId)}"]`);
}

// The window's `layout` projection rewrites its inline opacity on every
// render, wiping any opacity set from outside. So it goes through the motion
// value motion renders from, and inline too: motion only renders on its next
// frame, while the genie's canvas comes and goes in this one.
function setOpacity(
  element: HTMLElement,
  opacity: MotionValue<number>,
  value: number,
) {
  opacity.jump(value);
  element.style.opacity = String(value);
}

function createAnimator(
  element: HTMLElement,
  opacity: MotionValue<number>,
  appId: string,
  direction: GenieDirection,
  snapshots: RefObject<GenieSnapshot | null>,
): Genie {
  const fade = createFade(opacity);
  const target = findDockTile(appId);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!target || reduceMotion) return fade;

  return createGenie({
    source: element,
    target,
    progress: direction === "open" ? 1 : 0,
    hideSource: () => setOpacity(element, opacity, 0),
    fallback: fade,
    cached: snapshots.current,
    onSnapshot: (snapshot) => {
      snapshots.current = snapshot;
    },
  });
}

type PreparedExit = { genie: Genie; rect: DOMRect };

/**
 * Hands over the exit genie snapshotted ahead of the click, if any. It only
 * holds while the window hasn't moved or resized since.
 */
function takePrepared(
  preparedRef: RefObject<PreparedExit | null>,
  element: HTMLElement,
) {
  const prepared = preparedRef.current;
  preparedRef.current = null;
  if (!prepared) return null;
  const { x, y, width, height } = element.getBoundingClientRect();
  const { rect } = prepared;
  if (
    rect.x === x &&
    rect.y === y &&
    rect.width === width &&
    rect.height === height
  ) {
    return prepared.genie;
  }
  prepared.genie.destroy();
  return null;
}

/**
 * Plays the genie into the app's dock tile when the window minimizes and back
 * out of it when it's restored, then lets DayOS hide the window. Opening an
 * app doesn't genie, as in any OS: a window that mounts open is just there.
 * Minimizing keeps the window mounted (`keepMounted`), so only a window that
 * was already mounted sees `isPresent` change, and that's what animates.
 *
 * A close is destructive: nobody wants to watch what they're getting rid of,
 * so the window goes at once (`instantExit`). The dock still animates its
 * tile out. Flipping direction mid-way picks up from where the genie is,
 * velocity included, instead of starting over.
 *
 * Snapshotting the window takes a few hundred ms, long enough to read as lag
 * between the click and the genie. So `prepareExit` takes it ahead of time,
 * as soon as the pointer or focus reaches a minimize control (the window's
 * button or its dock tile), and the click plays it right away.
 * `prepareExitSoon` waits for the pointer to rest there first, and
 * `discardExit` drops it when they leave unclicked.
 *
 * A minimized window can't change, so its snapshot is kept and the restore
 * warps that same image instead of taking another one: restoring from the
 * dock starts at once too. It's dropped once the window is back.
 *
 * Returns the window's opacity: pass it to the window's `style`.
 */
export function useGeniePresence({
  ref,
  appId,
  isPresent,
  instantExit,
  safeToRemove,
}: {
  ref: RefObject<HTMLElement | null>;
  appId: string;
  isPresent: boolean;
  /** Leave without the genie when `isPresent` turns false (a close). */
  instantExit: boolean;
  safeToRemove: () => void;
}): {
  opacity: MotionValue<number>;
  prepareExit: () => void;
  prepareExitSoon: () => void;
  discardExit: () => void;
} {
  // Visible from the first render, server render included: opening doesn't
  // genie, only restoring from the dock does.
  const opacity = useMotionValue(isPresent ? 1 : 0);
  // The last `isPresent` acted on. Starting at the mount's value, the first
  // run sees no change, and StrictMode's second mount doesn't either.
  const lastPresentRef = useRef(isPresent);
  const animatorRef = useRef<Genie | null>(null);
  // A restore waiting a frame to start. In a ref, not the effect's cleanup:
  // the effect reruns for other deps before that frame, and those reruns
  // return early without starting another one.
  const frameRef = useRef(0);
  // An exit genie snapshotted ahead of the click, and where the window was.
  const preparedRef = useRef<PreparedExit | null>(null);
  const intentRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The last snapshot taken, kept while the window is minimized.
  const snapshotRef = useRef<GenieSnapshot | null>(null);

  const discardExit = useCallback(() => {
    clearTimeout(intentRef.current);
    intentRef.current = undefined;
    if (!preparedRef.current) return;
    preparedRef.current.genie.destroy();
    preparedRef.current = null;
    // Taken of a window that stays open: it can change from here on.
    snapshotRef.current = null;
  }, []);

  const prepareExit = useCallback(() => {
    clearTimeout(intentRef.current);
    intentRef.current = undefined;
    const element = ref.current;
    // Already prepared, or mid-genie: that one carries on instead.
    if (!element || !isPresent) return;
    if (preparedRef.current || animatorRef.current) return;
    // A snapshot from before is of whatever the window showed back then.
    snapshotRef.current = null;
    preparedRef.current = {
      genie: createAnimator(element, opacity, appId, "minimize", snapshotRef),
      rect: element.getBoundingClientRect(),
    };
  }, [ref, opacity, appId, isPresent]);

  const prepareExitSoon = useCallback(() => {
    if (intentRef.current !== undefined || preparedRef.current) return;
    intentRef.current = setTimeout(prepareExit, HOVER_INTENT_MS);
  }, [prepareExit]);

  useLayoutEffect(() => {
    const onPrepare = (event: Event) => {
      const { detail } = event as ExitEvent;
      if (detail.appId !== appId) return;
      if (detail.soon) prepareExitSoon();
      else prepareExit();
    };
    const onDiscard = (event: Event) => {
      if ((event as ExitEvent).detail.appId === appId) discardExit();
    };
    window.addEventListener(PREPARE_EXIT_EVENT, onPrepare);
    window.addEventListener(DISCARD_EXIT_EVENT, onDiscard);
    return () => {
      window.removeEventListener(PREPARE_EXIT_EVENT, onPrepare);
      window.removeEventListener(DISCARD_EXIT_EVENT, onDiscard);
    };
  }, [appId, prepareExit, prepareExitSoon, discardExit]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Only a change animates. The effect also reruns when `instantExit`
    // flips (restoring takes the window off the minimized list), and that
    // mustn't start a genie or interrupt one.
    if (lastPresentRef.current === isPresent) return;
    lastPresentRef.current = isPresent;
    cancelAnimationFrame(frameRef.current);
    // A snapshot waiting on the pointer to rest is moot now.
    clearTimeout(intentRef.current);
    intentRef.current = undefined;

    if (!isPresent && instantExit) {
      // Whatever was playing or prepared stops here: the window just goes.
      animatorRef.current?.destroy();
      animatorRef.current = null;
      discardExit();
      snapshotRef.current = null;
      setOpacity(element, opacity, 0);
      safeToRemove();
      window.dispatchEvent(
        new CustomEvent(GENIE_CLOSED_EVENT, { detail: { appId } }),
      );
      return;
    }

    const direction: GenieDirection = isPresent ? "open" : "minimize";

    const play = () => {
      if (!animatorRef.current && direction === "minimize") {
        animatorRef.current = takePrepared(preparedRef, element);
        // Minimizing without a prepared genie needs a fresh snapshot.
        if (!animatorRef.current) snapshotRef.current = null;
      }
      animatorRef.current ??= createAnimator(
        element,
        opacity,
        appId,
        direction,
        snapshotRef,
      );
      const animator = animatorRef.current;

      // `false` means a later `play` took over: that one settles instead.
      animator.play(direction).then((completed) => {
        if (!completed) return;
        setOpacity(element, opacity, isPresent ? 1 : 0);
        animator.destroy();
        animatorRef.current = null;
        // Back in place, the window can change again.
        if (isPresent) {
          snapshotRef.current = null;
          return;
        }
        safeToRemove();
        window.dispatchEvent(
          new CustomEvent(GENIE_CLOSED_EVENT, { detail: { appId } }),
        );
      });
    };

    // Interrupting, or closing: the window is where it is, go now.
    if (animatorRef.current || !isPresent) return play();

    // A restore is measured a frame late: DayOS settles its position after
    // this effect runs. Hidden meanwhile so it doesn't flash in place.
    setOpacity(element, opacity, 0);
    frameRef.current = requestAnimationFrame(play);
  }, [ref, opacity, appId, isPresent, instantExit, safeToRemove, discardExit]);

  useLayoutEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      animatorRef.current?.destroy();
      animatorRef.current = null;
      discardExit();
    },
    [discardExit],
  );

  return { opacity, prepareExit, prepareExitSoon, discardExit };
}
