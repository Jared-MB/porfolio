// macOS-style "genie": the window pinches into a curved funnel toward its
// dock tile and slides down through it. A bend like that isn't affine, so no
// CSS transform can draw it: the window is snapshotted once and the snapshot
// is warped on the GPU (see `genie-renderer.ts`).

import { domToCanvas } from "modern-screenshot";
import { motionValue } from "motion";
import {
  createGenieRenderer,
  type GenieFrame,
  type GenieRect,
  type GenieRenderer,
} from "@/lib/genie-renderer";
import {
  type InterruptibleAnimation,
  interruptibleAnimate,
} from "@/lib/interruptible-animate";

// Critically damped (`bounce: 0`) and settling in ~480ms. Physical values and
// not a `duration`: a duration-based spring ignores the starting velocity,
// which an interrupted genie needs to carry over.
const GENIE_STIFFNESS = 420;
const GENIE_DAMPING = 2 * Math.sqrt(GENIE_STIFFNESS);
// A slow image shouldn't hold the window up: past this, it fades instead.
const SNAPSHOT_TIMEOUT_MS = 2000;

export type GenieDirection = "minimize" | "open";

/** Progress 0 is the window in place, 1 is the window inside its tile. */
const PROGRESS_TARGET: Record<GenieDirection, number> = {
  open: 0,
  minimize: 1,
};

export type Genie = {
  /**
   * Springs toward the window (`open`) or the tile (`minimize`) from wherever
   * the genie is now, keeping its velocity. Resolves `true` once it lands,
   * `false` if another `play` or `destroy` took over first.
   */
  play: (direction: GenieDirection) => Promise<boolean>;
  destroy: () => void;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

function genieFrame(
  from: GenieRect,
  to: GenieRect,
  progress: number,
): GenieFrame {
  // The funnel forms first, then the content slides down through it. The
  // bottom edge lands sooner than the top, so the window compresses. Both
  // phases are linear in `progress`: the spring already eases it.
  const bend = clamp01(progress / 0.45);
  const slide = clamp01((progress - 0.2) / 0.8);

  return {
    from,
    to,
    bend,
    top: lerp(from.top, to.top, slide),
    bottom: lerp(from.bottom, to.bottom, clamp01(slide * 1.4)),
  };
}

function createOverlay(target: Element) {
  // On the dock's layer, which sits above every window, and just before it
  // in the DOM: the window slides *into* the tile instead of over it, and
  // never behind another open window.
  const dock = target.closest("nav") ?? target;
  const overlay = document.createElement("canvas");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: getComputedStyle(dock).zIndex,
    pointerEvents: "none",
  });

  if (dock.parentElement) dock.parentElement.insertBefore(overlay, dock);
  else document.body.append(overlay);
  return overlay;
}

type Offset = { x: number; y: number };

const SCROLLED_ATTRIBUTE = "data-genie-scrolled";
const STUCK_ATTRIBUTE = "data-genie-stuck";

/**
 * The snapshot is of a clone, and a clone starts scrolled to the top:
 * `scrollTop` is layout state, not an attribute or a style. Left alone, a
 * window reopened halfway down an article genies in showing its top, then
 * jumps once the real window takes over.
 *
 * So scrolled elements and stuck sticky ones are tagged and measured on the
 * live DOM, and `restore` gives their clones the offset back: a scroller's
 * children are translated by its scroll, and a sticky element is pinned where
 * it's stuck, since in an unscrolled clone it would sit at its natural place.
 */
function captureScroll(source: HTMLElement) {
  const scrolled = new Map<string, Offset>();
  const stuck = new Map<string, Offset>();
  const tagged: [Element, string][] = [];
  const sticky: HTMLElement[] = [];

  const tag = (
    element: Element,
    attribute: string,
    offsets: Map<string, Offset>,
    offset: Offset,
  ) => {
    const key = String(tagged.length);
    element.setAttribute(attribute, key);
    offsets.set(key, offset);
    tagged.push([element, attribute]);
  };

  const walker = document.createTreeWalker(source, NodeFilter.SHOW_ELEMENT);
  for (let node: Node | null = source; node; node = walker.nextNode()) {
    const element = node as Element;
    if (element.scrollTop || element.scrollLeft) {
      tag(element, SCROLLED_ATTRIBUTE, scrolled, {
        x: element.scrollLeft,
        y: element.scrollTop,
      });
    }
    if (
      element instanceof HTMLElement &&
      getComputedStyle(element).position === "sticky"
    ) {
      sticky.push(element);
    }
  }

  // How far each sticky element is from where it would be unstuck. Batched,
  // and restored before anything paints, so it costs a single extra layout.
  if (sticky.length > 0) {
    const stuckRects = sticky.map((element) => element.getBoundingClientRect());
    const positions = sticky.map((element) => element.style.position);
    for (const element of sticky) element.style.position = "static";
    const naturalRects = sticky.map((element) =>
      element.getBoundingClientRect(),
    );
    sticky.forEach((element, i) => {
      element.style.position = positions[i];
      const x = stuckRects[i].left - naturalRects[i].left;
      const y = stuckRects[i].top - naturalRects[i].top;
      if (x || y) tag(element, STUCK_ATTRIBUTE, stuck, { x, y });
    });
  }

  return {
    restore(cloned: Node) {
      if (!(cloned instanceof Element)) return;

      const scrolledKey = cloned.getAttribute(SCROLLED_ATTRIBUTE);
      const scroll =
        scrolledKey === null ? undefined : scrolled.get(scrolledKey);
      if (scroll) {
        cloned.removeAttribute(SCROLLED_ATTRIBUTE);
        // Prepended so the child's own transform still applies on top. Text
        // laid out straight in the scroller can't be moved this way, but no
        // window scrolls bare text.
        for (const child of cloned.children) {
          const { style } = child as HTMLElement | SVGElement;
          const own = style.transform === "none" ? "" : style.transform;
          style.transform = `translate(${-scroll.x}px, ${-scroll.y}px) ${own}`;
        }
      }

      const stuckKey = cloned.getAttribute(STUCK_ATTRIBUTE);
      const offset = stuckKey === null ? undefined : stuck.get(stuckKey);
      if (offset) {
        cloned.removeAttribute(STUCK_ATTRIBUTE);
        Object.assign((cloned as HTMLElement).style, {
          position: "relative",
          top: `${offset.y}px`,
          left: `${offset.x}px`,
          bottom: "auto",
          right: "auto",
        });
      }
    },
    /** Untags the live DOM. */
    release() {
      for (const [element, attribute] of tagged) {
        element.removeAttribute(attribute);
      }
    },
  };
}

/**
 * modern-screenshot waits for every `<img>` in the window to load before
 * cloning, up to `timeout`. A lazy image scrolled out of view never loads,
 * least of all in a window hidden for its genie, so one of those held every
 * open for the full timeout.
 *
 * Unloaded images outside the window's visible area lose their `src` for that
 * wait: an image without one counts as loaded, and it wouldn't show in the
 * snapshot anyway. They're cloned like that too, so nothing fetches and
 * inlines them, and get their sources back once the window is cloned.
 * Visible ones still loading are waited on as before, so the genie shows them.
 */
function skipHiddenUnloadedImages(source: HTMLElement, visible: GenieRect) {
  const skipped: [HTMLImageElement, string | null, string | null][] = [];

  for (const image of source.querySelectorAll("img")) {
    if (image.complete) continue;
    const box = image.getBoundingClientRect();
    const inView =
      box.bottom > visible.top &&
      box.top < visible.bottom &&
      box.right > visible.left &&
      box.left < visible.right;
    if (inView) continue;

    skipped.push([
      image,
      image.getAttribute("src"),
      image.getAttribute("srcset"),
    ]);
    image.removeAttribute("srcset");
    image.removeAttribute("src");
  }

  let released = false;
  /** Gives the images their sources back. Safe to call twice. */
  return function release() {
    if (released) return;
    released = true;
    for (const [image, src, srcset] of skipped) {
      // `srcset` first: setting `src` starts the load, and it should pick
      // the right candidate.
      if (srcset !== null) image.setAttribute("srcset", srcset);
      if (src !== null) image.setAttribute("src", src);
    }
  };
}

async function snapshot(
  source: HTMLElement,
  rect: GenieRect,
  renderer: GenieRenderer,
) {
  const longestSide = Math.max(rect.width, rect.height, 1);
  const scale = Math.min(
    window.devicePixelRatio,
    renderer.maxTextureSize / longestSide,
  );
  const scroll = captureScroll(source);
  const releaseImages = skipHiddenUnloadedImages(source, rect);
  try {
    const image = await domToCanvas(source, {
      scale,
      timeout: SNAPSHOT_TIMEOUT_MS,
      // The window may be hidden or mid-maximize when it's captured.
      style: { opacity: "1", transform: "none" },
      onCloneEachNode: scroll.restore,
      // The whole window is cloned, after the wait for images and before
      // anything is fetched: the live DOM can have its sources back.
      onCloneNode: releaseImages,
    });
    renderer.setImage(image);
  } finally {
    releaseImages();
    scroll.release();
  }
}

export function createGenie({
  source,
  target,
  progress,
  hideSource,
  fallback,
}: {
  source: HTMLElement;
  target: Element;
  /** Where the genie starts: 0 over the window, 1 inside the tile. */
  progress: number;
  /**
   * Hides the real window, synchronously. Runs once the first `play` draws
   * the genie over it; the window comes back once the genie lands on it.
   */
  hideSource: () => void;
  /** Plays instead when the window can't be snapshotted or drawn. */
  fallback: Genie;
}): Genie {
  // Measured and snapshotted once: an interrupted genie reuses the image.
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  const overlay = createOverlay(target);
  const value = motionValue(progress);
  let renderer: GenieRenderer | undefined;
  let animation: InterruptibleAnimation | undefined;
  let unsubscribe = () => {};
  // Bumped by every `play` and by `destroy`: a play that's been overtaken
  // while waiting on the snapshot settles `false` without running.
  let generation = 0;
  let destroyed = false;

  // Snapshotting starts right away, but nothing is drawn and the window stays
  // put until the first `play`: a genie can be created ahead of a click (see
  // `prepare` in `use-genie-presence.ts`) and thrown away unplayed.
  const ready = (async () => {
    renderer = createGenieRenderer(overlay);
    await snapshot(source, from, renderer);
    if (destroyed) throw new Error("Genie: destroyed while snapshotting");
  })();
  // A failed snapshot is handled by `play`, which fades instead.
  ready.catch(() => {});

  let shown = false;
  function show() {
    if (shown) return;
    shown = true;
    const draw = (latest: number) =>
      renderer?.draw(genieFrame(from, to, latest));
    draw(value.get());
    unsubscribe = value.on("change", draw);
    hideSource();
  }

  function spring(direction: GenieDirection) {
    show();
    animation?.stop();
    // Animating the same motion value carries its velocity over.
    animation = interruptibleAnimate(value, PROGRESS_TARGET[direction], {
      type: "spring",
      stiffness: GENIE_STIFFNESS,
      damping: GENIE_DAMPING,
      restDelta: 0.001,
      restSpeed: 0.01,
    });
    return animation.finished;
  }

  return {
    play(direction) {
      const current = ++generation;
      const isCurrent = () => current === generation;

      return ready.then(
        () => (isCurrent() ? spring(direction) : false),
        () => (isCurrent() ? fallback.play(direction) : false),
      );
    },
    destroy() {
      destroyed = true;
      generation++;
      animation?.stop();
      unsubscribe();
      fallback.destroy();
      renderer?.destroy();
      overlay.remove();
    },
  };
}
