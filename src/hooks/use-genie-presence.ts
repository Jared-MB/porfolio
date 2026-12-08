import { type MotionValue, useMotionValue } from "motion/react";
import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";
import { createFade } from "@/lib/fade-effect";
import {
  createGenie,
  type Genie,
  type GenieDirection,
} from "@/lib/genie-effect";

/**
 * Fired on `window` once a closing window has fully genied into its tile (or
 * faded out). The dock holds the tile until then: the genie can't land on a
 * tile, or a dock, that's already gone.
 */
export const GENIE_CLOSED_EVENT = "genie:closed";
export type GenieClosedEvent = CustomEvent<{ appId: string }>;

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
 * Plays the genie out of the app's dock tile when the window opens and back
 * into it when it minimizes, then lets DayOS remove the window. A close is
 * destructive: nobody wants to watch what they're getting rid of, so the
 * window goes at once (`instantExit`). The dock still animates its tile out.
 * Flipping direction mid-way picks up from where the genie is, velocity
 * included, instead of starting over.
 *
 * Snapshotting the window takes ~100ms, long enough to read as lag between
 * the click and the genie. So `prepareExit` takes it ahead of time, as soon
 * as the pointer or focus reaches a close/minimize button, and the click
 * plays it right away. `discardExit` drops it when they leave unclicked.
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
  discardExit: () => void;
} {
  // Hidden from the first render: every window genies in.
  const opacity = useMotionValue(0);
  const animatorRef = useRef<Genie | null>(null);
  // An exit genie snapshotted ahead of the click, and where the window was.
  const preparedRef = useRef<PreparedExit | null>(null);

  const discardExit = useCallback(() => {
    preparedRef.current?.genie.destroy();
    preparedRef.current = null;
  }, []);

  const prepareExit = useCallback(() => {
    const element = ref.current;
    // Already prepared, or mid-genie: that one carries on instead.
    if (!element || !isPresent) return;
    if (preparedRef.current || animatorRef.current) return;
    preparedRef.current = {
      genie: createAnimator(element, opacity, appId, "minimize"),
      rect: element.getBoundingClientRect(),
    };
  }, [ref, opacity, appId, isPresent]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (!isPresent && instantExit) {
      // Whatever was playing or prepared stops here: the window just goes.
      animatorRef.current?.destroy();
      animatorRef.current = null;
      discardExit();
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
      }
      animatorRef.current ??= createAnimator(
        element,
        opacity,
        appId,
        direction,
      );
      const animator = animatorRef.current;

      // `false` means a later `play` took over: that one settles instead.
      animator.play(direction).then((completed) => {
        if (!completed) return;
        setOpacity(element, opacity, isPresent ? 1 : 0);
        animator.destroy();
        animatorRef.current = null;
        if (isPresent) return;
        safeToRemove();
        window.dispatchEvent(
          new CustomEvent(GENIE_CLOSED_EVENT, { detail: { appId } }),
        );
      });
    };

    // Interrupting, or closing: the window is where it is, go now.
    if (animatorRef.current || !isPresent) return play();

    // A fresh open is measured a frame late: DayOS settles its position
    // after this effect runs. Hidden meanwhile so it doesn't flash in place.
    setOpacity(element, opacity, 0);
    const frame = requestAnimationFrame(play);
    return () => cancelAnimationFrame(frame);
  }, [ref, opacity, appId, isPresent, instantExit, safeToRemove, discardExit]);

  useLayoutEffect(
    () => () => {
      animatorRef.current?.destroy();
      animatorRef.current = null;
      discardExit();
    },
    [discardExit],
  );

  return { opacity, prepareExit, discardExit };
}
