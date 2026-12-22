// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
import { type KeyboardEvent, type PointerEvent, type SVGProps, useState } from "react";

/** The slice the tooltip shows, and whether a key took it there, so it is announced. */
export interface Position {
  name: string | undefined;
  keys: boolean;
  /** What the surface listens to. */
  handlers: SVGProps<SVGSVGElement>;
}

export function usePosition({
  names,
  rtl,
  nameAt,
}: {
  /** The slices there are to read, in order; none while there is nothing to. */
  names: readonly string[];
  rtl: boolean;
  /** The slice at a point from the surface's center. */
  nameAt: (x: number, y: number) => string | undefined;
}): Position {
  const [at, setAt] = useState<{ name: string; keys: boolean }>();
  // The slice may be hidden or gone since.
  const index = at ? names.indexOf(at.name) : -1;
  const name = names[index];

  const show = (next: string | undefined, keys: boolean) => {
    setAt((now) => {
      if (next === undefined) return undefined;
      return now?.name === next && now.keys === keys ? now : { name: next, keys };
    });
  };

  const pointAt = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next = nameAt(
      event.clientX - rect.left - rect.width / 2,
      event.clientY - rect.top - rect.height / 2,
    );
    show(next, false);
    return next;
  };

  // The arrows go the way they point: the slices run the other way right to left.
  const move = (key: string): number | undefined => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[key as "ArrowRight"];
    if (!step) return { Home: 0, End: names.length - 1 }[key as "Home"];
    const forward = rtl ? -step : step;
    if (name === undefined) return forward > 0 ? 0 : names.length - 1;
    return Math.min(names.length - 1, Math.max(0, index + forward));
  };

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (names.length === 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const next = move(event.key);
    if (next !== undefined) show(names[next], true);
    else if (event.key === "Escape" && name !== undefined) {
      // Only the tooltip closes, not the dialog around the pie.
      event.stopPropagation();
      setAt(undefined);
    } else return;
    event.preventDefault();
  };

  return {
    name,
    keys: at?.keys ?? false,
    handlers: {
      onKeyDown,
      onBlur: () => setAt(undefined),
      onPointerMove: pointAt,
      onPointerDown: (event) => {
        // A tap holds the tooltip until something else takes the focus.
        if (pointAt(event) !== undefined && event.pointerType === "touch") {
          event.currentTarget.focus({ preventScroll: true });
        }
      },
      onPointerLeave: (event) => {
        if (event.pointerType !== "touch") setAt(undefined);
      },
      // The finger turned out to be scrolling.
      onPointerCancel: () => setAt(undefined),
    },
  };
}
