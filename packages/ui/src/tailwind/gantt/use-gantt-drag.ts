// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
import { type PointerEvent as ReactPointerEvent, type RefObject, useRef, useState } from "react";
import { useBeforePaint } from "../lib/use-before-paint";

export type DragMode = "move" | "start" | "end";

/** A bar held by the pointer: its days when it was picked up, and how far it has gone. */
export interface GanttDrag {
  id: string;
  mode: DragMode;
  start: number;
  end: number;
  /** In days, not yet whole. */
  delta: number;
}

/** Where the bar is now, in days: whole ones once `snap` is set. */
export function draggedDays(drag: GanttDrag, snap = false): { start: number; end: number } {
  const delta = snap ? Math.round(drag.delta) : drag.delta;
  return {
    start: drag.mode === "end" ? drag.start : drag.start + delta,
    end: drag.mode === "start" ? drag.end : drag.end + delta,
  };
}

/** How far a bar may go, in days, among the days shown. One already sticking out of them may
 * stay there: it never jumps in when grabbed. */
export function dragLimits(
  mode: DragMode,
  start: number,
  end: number,
  { first, count }: { first: number; count: number },
): [low: number, high: number] {
  const before = Math.min(0, first - start);
  const after = Math.max(0, first + count - 1 - end);
  if (mode === "start") return [before, end - start];
  return mode === "end" ? [start - end, after] : [before, after];
}

// Before a press is a drag: how far a mouse goes, how far a finger may stray, and how long it rests.
const SLOP = 3;
const TOUCH_SLOP = 8;
const HOLD_MS = 250;
// How close to an edge the grid starts to scroll, and how fast (px per frame).
const EDGE = 40;
const SPEED = 12;

export interface DragHost {
  chart: RefObject<HTMLElement | null>;
  /** 100 days wide in layout px, to read an ancestor's scale from. */
  probe: RefObject<HTMLElement | null>;
  /** Layout px. */
  dayPx: number;
  sidePx: number;
  /** The days shown, read when the pointer moves. */
  days: RefObject<{ first: number; count: number }>;
  onEnd: (id: string, start: number, end: number) => void;
}

/** A px of the chart is this many of the screen, under a scaled ancestor. */
function scaleOf(probe: HTMLElement | null): number {
  if (!probe) return 1;
  const layout = Number.parseFloat(getComputedStyle(probe).width) || 1;
  return probe.getBoundingClientRect().width / layout || 1;
}

/** Dragging bars by the pointer. Escape and a lost pointer put them back. */
export function useGanttDrag(host: DragHost): {
  drag: GanttDrag | null;
  press: (event: ReactPointerEvent<HTMLElement>, held: Omit<GanttDrag, "delta">) => void;
  /** Whether the click that follows a drag should be ignored. */
  swallowed: () => boolean;
  cancel: () => void;
} {
  const [drag, setDrag] = useState<GanttDrag | null>(null);
  const latest = useRef(host);
  const swallow = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  // Waits for the release that follows a cancelled drag.
  const waiting = useRef<AbortController | null>(null);

  const cancel = () => stop.current?.();
  useBeforePaint(() => {
    latest.current = host;
  });
  useBeforePaint(
    () => () => {
      stop.current?.();
      waiting.current?.abort();
    },
    [],
  );

  /** Ignores the click of the release at hand. */
  const rest = () =>
    setTimeout(() => {
      swallow.current = false;
    });
  /** The same, for a button still held: its release may come much later. */
  const restOnRelease = (pointerId: number) => {
    const watch = new AbortController();
    waiting.current = watch;
    const released = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      watch.abort();
      rest();
    };
    const options = { capture: true, signal: watch.signal };
    window.addEventListener("pointerup", released, options);
    window.addEventListener("pointercancel", released, options);
  };

  const press = (event: ReactPointerEvent<HTMLElement>, held: Omit<GanttDrag, "delta">) => {
    const chart = latest.current.chart.current;
    if (event.button !== 0 || !chart || stop.current) return;
    waiting.current?.abort();
    swallow.current = false;
    const el = event.currentTarget;
    const rtl = getComputedStyle(chart).direction === "rtl";
    const touch = event.pointerType === "touch";
    const { pointerId } = event;
    const from = { x: event.clientX, y: event.clientY, scroll: chart.scrollLeft };
    const at = { x: from.x, y: from.y };
    let live: GanttDrag | null = null;
    // The ancestor's scale and the chart's box, read once the bar is up.
    let k = 1;
    let box: DOMRect | null = null;
    let frame = 0;
    let timer = 0;
    const select = document.documentElement.style.userSelect;

    const update = () => {
      if (!live) return;
      const { dayPx, days } = latest.current;
      const px = (at.x - from.x) / k + (chart.scrollLeft - from.scroll);
      const [low, high] = dragLimits(live.mode, live.start, live.end, days.current);
      const delta = Math.min(high, Math.max(low, (rtl ? -px : px) / (dayPx || 1)));
      if (delta === live.delta) return;
      live = { ...live, delta };
      setDrag(live);
    };

    // Scrolls along the days while the pointer is near or past an end; rows cannot change.
    const scroll = () => {
      box ??= chart.getBoundingClientRect();
      const side = latest.current.sidePx * k;
      const left = box.left + (rtl ? 0 : side);
      const right = box.right - (rtl ? side : 0);
      // Only towards an edge: a bar picked up beside one does not run away.
      const push =
        at.x < Math.min(from.x, left + EDGE * k)
          ? -1
          : at.x > Math.max(from.x, right - EDGE * k)
            ? 1
            : 0;
      if (push) {
        const x = chart.scrollLeft;
        chart.scrollLeft += push * SPEED;
        if (chart.scrollLeft !== x) update();
      }
      frame = requestAnimationFrame(scroll);
    };
    // The page moved the chart.
    const moved = (next: Event) => {
      if (next.target !== chart) box = null;
    };

    const lift = () => {
      live = { ...held, delta: 0 };
      setDrag(live);
      k = scaleOf(latest.current.probe.current);
      box = chart.getBoundingClientRect();
      window.addEventListener("scroll", moved, true);
      window.addEventListener("resize", moved);
      document.documentElement.style.userSelect = "none";
      document.getSelection()?.removeAllRanges();
      try {
        el.setPointerCapture(pointerId);
      } catch {
        // A pointer that is already up, or a synthetic one.
      }
      frame = requestAnimationFrame(scroll);
    };

    /** `released` once the pointer is up, or gone. */
    const end = (drop: boolean, released = false) => {
      stop.current = null;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("scroll", moved, true);
      window.removeEventListener("resize", moved);
      el.removeEventListener("touchmove", still);
      el.removeEventListener("contextmenu", still);
      if (!live) return;
      document.documentElement.style.userSelect = select;
      if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
      swallow.current = true;
      if (released) rest();
      else restOnRelease(pointerId);
      setDrag(null);
      const { start, end: last } = draggedDays(live, true);
      if (drop && Math.round(live.delta) !== 0) latest.current.onEnd(live.id, start, last);
    };

    const move = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      at.x = next.clientX;
      at.y = next.clientY;
      if (live) return update();
      const gone = Math.hypot(at.x - from.x, at.y - from.y);
      // A finger that moves before the hold is over is scrolling.
      if (touch) {
        if (gone > TOUCH_SLOP) end(false);
      } else if (gone > SLOP) {
        lift();
        update();
      }
    };
    const up = (next: PointerEvent) => {
      if (next.pointerId === pointerId) end(true, true);
    };
    const leave = (next: PointerEvent) => {
      if (next.pointerId === pointerId) end(false, true);
    };
    const key = (next: KeyboardEvent) => {
      if (next.key !== "Escape" || !live) return;
      // The key ends the drag only, not a dialog around the chart.
      next.preventDefault();
      next.stopPropagation();
      end(false);
    };
    // Once the bar is up, the finger carries it instead of scrolling.
    const still = (next: Event) => {
      if (live) next.preventDefault();
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("keydown", key, true);
    if (touch) {
      el.addEventListener("touchmove", still, { passive: false });
      el.addEventListener("contextmenu", still);
      timer = window.setTimeout(lift, HOLD_MS);
    }
    stop.current = () => end(false);
  };

  return { drag, press, swallowed: () => swallow.current, cancel };
}
