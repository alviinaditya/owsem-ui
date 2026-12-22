// Generated from core/scroll-buttons.tsx by scripts/build-tailwind.ts; do not edit.
import type { ReactElement, RefObject } from "react";
import { prefersReducedMotion } from "./reduced-motion";

// Lucide icons (ISC): chevron-left, chevron-right, chevron-up, chevron-down.
const CHEVRON = {
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  up: "m18 15-6-6-6 6",
  down: "m6 9 6 6 6-6",
} as const;

export interface ScrollButtonsProps {
  track: RefObject<HTMLElement | null>;
  vertical: boolean;
  item: string;
  /** Their `data-slot`. */
  slot: string;
  className: string;
}

/**
 * A chevron button for each end of the track, which the CSS shows where there is more. A click
 * scrolls about a page: what shows, less one item, so the one at the edge stays in sight.
 */
export function ScrollButtons({
  track,
  vertical,
  item,
  slot,
  className,
}: ScrollButtonsProps): ReactElement {
  const page = (toward: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.querySelector<HTMLElement>(item);
    const view = vertical ? el.clientHeight : el.clientWidth;
    const one = first ? (vertical ? first.offsetHeight : first.offsetWidth) : 0;
    const by = Math.max(view / 2, view - one) * toward;
    const flip = !vertical && getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const behavior = prefersReducedMotion() ? "instant" : "smooth";
    el.scrollBy(vertical ? { top: by, behavior } : { left: by * flip, behavior });
  };
  const shape = vertical
    ? ([CHEVRON.up, CHEVRON.down] as const)
    : ([CHEVRON.left, CHEVRON.right] as const);

  return (
    <>
      {(["start", "end"] as const).map((edge, i) => (
        // Out of the tab order and the tree: the items are reached with the arrow keys.
        <button
          key={edge}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          data-slot={slot}
          data-edge={edge}
          className={className}
          // What is selected keeps focus.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => page(i === 0 ? -1 : 1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={shape[i]} />
          </svg>
        </button>
      ))}
    </>
  );
}
