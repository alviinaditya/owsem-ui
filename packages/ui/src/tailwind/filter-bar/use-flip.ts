// Generated from components/filter-bar by scripts/build-tailwind.ts; do not edit.
import { type RefObject, useRef } from "react";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";

interface Box {
  node: HTMLElement;
  x: number;
  y: number;
  width: number;
  height: number;
}

const ITEM = "[data-flip]:not([data-leaving])";
// The library's --ow-ease-out; WAAPI does not read custom properties.
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/** Where a node lies from the root's padding edge, whatever is positioned in between. */
function place(node: HTMLElement, root: HTMLElement): { x: number; y: number } {
  let x = 0;
  let y = 0;
  let at: Element | null = node;
  while (at instanceof HTMLElement && at !== root && root.contains(at)) {
    x += at.offsetLeft;
    y += at.offsetTop;
    const parent: Element | null = at.offsetParent;
    if (parent && parent !== root && root.contains(parent)) {
      x += parent.clientLeft;
      y += parent.clientTop;
    }
    at = parent;
  }
  // A root that is not positioned is no offset parent: take its own place away.
  if (at !== root) {
    x -= root.offsetLeft + root.clientLeft;
    y -= root.offsetTop + root.clientTop;
  }
  return { x, y };
}

function measure(root: HTMLElement): Map<string, Box> {
  const boxes = new Map<string, Box>();
  for (const node of root.querySelectorAll<HTMLElement>(ITEM)) {
    // Offsets are where the layout puts it, which a running animation does not move.
    const { offsetWidth: width, offsetHeight: height } = node;
    boxes.set(node.dataset.flip as string, { node, ...place(node, root), width, height });
  }
  return boxes;
}

/**
 * When `key` changes, items in `ref` marked `data-flip` that are new scale and fade in, those that
 * moved slide from where they were, and those that left fade out as a copy. Nothing moves on
 * mount, and with reduced motion it only fades.
 */
export function useFlip(ref: RefObject<HTMLElement | null>, key: string): void {
  const seen = useRef<Map<string, Box> | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  useBeforePaint(
    () => () => {
      observer.current?.disconnect();
      observer.current = null;
    },
    [],
  );

  useBeforePaint(() => {
    const root = ref.current;
    if (!root) return;
    const now = measure(root);
    const before = seen.current;
    seen.current = now;
    // Chips wrap anew, or grow, with no change of filters: they did not move for one.
    observer.current ??= new ResizeObserver(() => {
      seen.current = measure(root);
    });
    observer.current.observe(root);
    for (const { node } of now.values()) observer.current.observe(node);
    if (!before) return;
    const still = prefersReducedMotion();
    const away = still ? { opacity: 0 } : { opacity: 0, scale: "0.96" };
    const here = still ? { opacity: 1 } : { opacity: 1, scale: "1" };
    for (const [id, box] of now) {
      const old = before.get(id);
      if (!old) box.node.animate?.([away, here], { duration: 180, easing: EASE });
      else if (!still && (old.x !== box.x || old.y !== box.y)) {
        box.node.animate?.(
          [{ translate: `${old.x - box.x}px ${old.y - box.y}px` }, { translate: "0px 0px" }],
          // On top of a slide still running, so it goes on from where the chip is.
          { duration: 220, easing: EASE, composite: "add" },
        );
      }
    }
    for (const [id, old] of before) {
      if (now.has(id) || !old.node.animate) continue;
      // A copy that React does not know of, where the item was.
      const ghost = old.node.cloneNode(true) as HTMLElement;
      ghost.dataset.leaving = "";
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, {
        position: "absolute",
        left: `${old.x}px`,
        top: `${old.y}px`,
        width: `${old.width}px`,
        height: `${old.height}px`,
        margin: "0",
      });
      root.append(ghost);
      const gone = () => ghost.remove();
      ghost
        .animate([here, away], { duration: 140, easing: EASE, fill: "forwards" })
        .finished.then(gone, gone);
    }
  }, [key]);
}
