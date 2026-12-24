// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
// The events by day, the ones that are leaving, and what moves after each change: arrivals fall
// in, the rest of a day slides to make room, and the leaving ones drip away.

import { type RefObject, useCallback, useMemo, useRef, useState } from "react";
import { useBeforePaint } from "../lib/use-before-paint";
import { toISODate } from "../calendar/dates";
import type { Entry } from "./event-calendar-context";
import { type EventCalendarEvent, timeOrder } from "./event-calendar-dates";
import type { Dragger } from "./event-calendar-drag";
import { enter, flip, leave } from "./event-calendar-motion";

const byTime = (a: Entry, b: Entry) => timeOrder(a.event) - timeOrder(b.event) || a.order - b.order;

function group(entries: readonly Entry[]): Map<string, Entry[]> {
  const days = new Map<string, Entry[]>();
  for (const entry of entries) {
    const key = toISODate(entry.event.date);
    const list = days.get(key);
    if (list) list.push(entry);
    else days.set(key, [entry]);
  }
  for (const list of days.values()) list.sort(byTime);
  return days;
}

interface View {
  events: readonly EventCalendarEvent[];
  grid: string;
  /** The days whose events show. */
  inView: ReadonlySet<string>;
  /** Events a day lists. */
  max: number;
}

interface Kept {
  events: View["events"];
  grid: string;
  ghosts: Entry[];
}

/** The events gone from `next` whose chips showed, with those still leaving. */
function ghostsOf(last: Kept, next: View["events"], inView: View["inView"], max: number): Entry[] {
  const at = new Map(next.map((event, i) => [event.id, i]));
  const before = group(last.events.map((event, order) => ({ event, order, ghost: false })));
  const showing = new Set(
    [...before]
      .filter(([day]) => inView.has(day))
      .flatMap(([, list]) => list.slice(0, max).map(({ event }) => event.id)),
  );
  const ghosts = last.ghosts.filter((ghost) => !at.has(ghost.event.id));
  let previous = -1;
  for (const event of last.events) {
    const here = at.get(event.id);
    if (here !== undefined) previous = here;
    else if (showing.has(event.id)) ghosts.push({ event, order: previous + 0.5, ghost: true });
  }
  return ghosts;
}

/**
 * The events in each day. One that goes while its chip shows is kept a moment, to drip away, at
 * its place: just after what came before it and is still here.
 */
export function useDays({ events, grid, inView, max }: View): {
  byDay: Map<string, Entry[]>;
  forget: (id: string) => void;
} {
  const [kept, setKept] = useState<Kept>(() => ({ events, grid, ghosts: [] }));
  if (kept.events !== events || kept.grid !== grid) {
    // A new month drops them: only the events in view can drip away.
    const ghosts = kept.grid === grid ? ghostsOf(kept, events, inView, max) : [];
    setKept({ events, grid, ghosts });
  }
  const byDay = useMemo(
    () =>
      group([...events.map((event, order) => ({ event, order, ghost: false })), ...kept.ghosts]),
    [events, kept.ghosts],
  );
  const forget = useCallback((id: string) => {
    setKept((now) => ({ ...now, ghosts: now.ghosts.filter((ghost) => ghost.event.id !== id) }));
  }, []);
  return { byDay, forget };
}

interface Box {
  x: number;
  y: number;
}

/** Where an element is laid out in `root`, whatever animation is moving it. */
function laid(el: HTMLElement, root: HTMLElement): Box {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/** After every render: animate what arrived, moved, and left, and fly a dropped event in. */
export function useChoreography(
  root: RefObject<HTMLElement | null>,
  drag: RefObject<Dragger | null>,
  events: readonly EventCalendarEvent[],
  grid: string,
  forget: (id: string) => void,
): void {
  const book = useRef({
    boxes: new Map<string, Box>(),
    shown: new Set<string>(),
    going: new WeakMap<Element, Animation[]>(),
    grid: "",
    width: 0,
    events: null as readonly EventCalendarEvent[] | null,
  });
  useBeforePaint(() => {
    const host = root.current;
    // An unseen calendar, waiting for today, has nothing to animate from.
    if (!host || host.dataset.pending !== undefined) return;
    const last = book.current;
    // Nothing animates in as the calendar appears.
    const first = last.events === null;
    const regrid = last.grid !== grid;
    const changed = last.events !== events;
    const width = host.offsetWidth;
    const landing = drag.current?.landing() ?? null;
    const shown = new Set<string>();
    const boxes = new Map<string, Box>();
    for (const el of host.querySelectorAll<HTMLElement>(
      '[data-slot="event-calendar-day"] [data-event-id]',
    )) {
      const id = el.dataset.eventId as string;
      if (el.dataset.leaving !== undefined) {
        if (!last.going.has(el))
          last.going.set(
            el,
            leave(el, () => forget(id)),
          );
        continue;
      }
      // Back before it was gone: the leaving, which holds it out of sight, is undone.
      for (const animation of last.going.get(el) ?? []) animation.cancel();
      last.going.delete(el);
      if (el.closest("[inert]")) continue;
      const box = laid(el, host);
      boxes.set(id, box);
      shown.add(id);
      if (id === landing) continue;
      if (!first && (regrid || !last.shown.has(id))) {
        // A new month rains in, day by day; anything else just falls in.
        const day = el.closest<HTMLElement>('[data-slot="event-calendar-day"]');
        const place = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el);
        enter(el, regrid ? Number(day?.dataset.index ?? 0) * 9 + place * 40 : 0);
      } else if (changed && !first && width === last.width) {
        const old = last.boxes.get(id);
        if (old) flip(el, old.x - box.x, old.y - box.y);
      }
    }
    Object.assign(last, { boxes, shown, grid, width, events });
    drag.current?.sync(changed);
  });
}
