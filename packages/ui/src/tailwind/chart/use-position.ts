// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
import { type KeyboardEvent, type PointerEvent, type SVGProps, useState } from "react";

/** The position the tooltip shows, and whether a key took it there, so it is announced. */
export interface Position {
  index: number | undefined;
  keys: boolean;
  /** What the surface listens to. */
  handlers: SVGProps<SVGSVGElement>;
}

export function usePosition({
  count,
  rtl,
  indexAt,
}: {
  /** How many positions there are to read; none while there is nothing to. */
  count: number;
  rtl: boolean;
  /** The position nearest a fraction of the plot's width, from the left. */
  indexAt: (fraction: number) => number;
}): Position {
  const [at, setAt] = useState<{ index: number; keys: boolean }>();
  // Data may have shrunk since the position was taken.
  const index = at && at.index < count ? at.index : undefined;

  const show = (next: number, keys: boolean) => {
    const held = Math.min(count - 1, Math.max(0, next));
    setAt((now) => (now?.index === held && now.keys === keys ? now : { index: held, keys }));
  };
  const hide = () => setAt(undefined);

  const pointAt = (event: PointerEvent<SVGSVGElement>) => {
    if (count === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    show(indexAt((event.clientX - rect.left) / rect.width), false);
  };

  // The arrows go the way they point: mirrored right to left.
  const move = (key: string): number | undefined => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[key as "ArrowRight"];
    if (!step) return { Home: 0, End: count - 1 }[key as "Home"];
    const forward = rtl ? -step : step;
    if (index === undefined) return forward > 0 ? 0 : count - 1;
    return index + forward;
  };

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (count === 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const next = move(event.key);
    if (next !== undefined) show(next, true);
    else if (event.key === "Escape" && index !== undefined) {
      // Only the tooltip closes, not the dialog around the chart.
      event.stopPropagation();
      hide();
    } else return;
    event.preventDefault();
  };

  return {
    index,
    keys: at?.keys ?? false,
    handlers: {
      onKeyDown,
      onBlur: hide,
      onPointerMove: pointAt,
      onPointerDown: (event) => {
        pointAt(event);
        // A tap holds the tooltip until something else takes the focus.
        if (event.pointerType === "touch") event.currentTarget.focus({ preventScroll: true });
      },
      onPointerLeave: (event) => {
        if (event.pointerType !== "touch") hide();
      },
      // The finger turned out to be scrolling.
      onPointerCancel: hide,
    },
  };
}
