// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { GooFilter } from "../lib/goo";
import { useMergedRefs } from "../lib/merge-refs";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";
import {
  addDays,
  addMonths,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toISODate,
  type Weekday,
  weekStartOf,
} from "../calendar/dates";
import { EventCalendarHeader } from "./event-calendar";
import {
  EventCalendarContext,
  type EventCalendarContextValue,
  type EventCalendarLabels,
  type Formats,
  LABELS,
  type Labels,
  type Pop,
  toneStyle,
} from "./event-calendar-context";
import {
  atTimeOf,
  type EventCalendarEvent,
  type EventCalendarView,
  fromKey,
  weekOf,
  weeksOf,
} from "./event-calendar-dates";
import { createDrag, type Dragger } from "./event-calendar-drag";
import { EventCalendarGrid, EventContent } from "./event-calendar-grid";
import { eventCalendarSlots as slots } from "./event-calendar-variants";
import { useChoreography, useDays } from "./use-events";

export interface EventCalendarMove {
  id: string;
  from: Date;
  /** The new day, at the event's time of day. */
  to: Date;
}

export interface EventCalendarRootProps<T extends EventCalendarEvent = EventCalendarEvent>
  extends Omit<useRender.ComponentProps<"div">, "className" | "children" | "defaultValue"> {
  className?: string | undefined;
  events: readonly T[];
  /** An event's content in its chip. @default its label */
  renderEvent?: ((event: T) => ReactNode) | undefined;
  /** A short name for the event, for screen readers. */
  getLabel: (event: T) => string;
  /** The event's color, any CSS color: its chip is tinted with it. */
  getTone?: ((event: T) => string | undefined) | undefined;
  /** An event was dragged to another day; update `events` to keep it there. Without it, none move. */
  onEventMove?: ((move: EventCalendarMove) => void) | undefined;
  /** Any day of the month or week in view, controlled. */
  date?: Date | undefined;
  /** @default today */
  defaultDate?: Date | undefined;
  onDateChange?: ((date: Date) => void) | undefined;
  view?: EventCalendarView | undefined;
  /** @default "month" */
  defaultView?: EventCalendarView | undefined;
  onViewChange?: ((view: EventCalendarView) => void) | undefined;
  /** @default the current day */
  today?: Date | undefined;
  /** The first day of the week, 0 for Sunday; the locale's when left out. */
  weekStartsOn?: Weekday | undefined;
  /** Events a day shows in the month view before "+N more". @default 3 */
  maxPerDay?: number | undefined;
  /** For the names, the dates, the digits, and the first day of the week. @default "en-US" */
  locale?: string | undefined;
  labels?: EventCalendarLabels | undefined;
  /** Replaces the default header and grid. */
  children?: ReactNode;
}

function useControlled<T>(
  controlled: T | undefined,
  initial: () => T,
  onChange: ((value: T) => void) | undefined,
): [T, (value: T) => void] {
  const [own, setOwn] = useState(initial);
  const set = (value: T) => {
    if (controlled === undefined) setOwn(value);
    onChange?.(value);
  };
  return [controlled ?? own, set];
}

/** The "+N more" list, which closes with the month or view it was opened in. */
function useDayList(at: string) {
  const [opened, setOpened] = useState<(Pop & { at: string }) | null>(null);
  return {
    pop: opened?.at === at ? opened : null,
    openDay: (day: string) => setOpened({ day, closing: false, at }),
    closeDay: () => setOpened((now) => now && { ...now, closing: true }),
    setOpened,
  };
}

/** A carried event: its face, crisp, over the goo that is its liquid. */
function Carried({
  event,
  tone,
  face,
  layer,
}: {
  event: EventCalendarEvent;
  tone: CSSProperties;
  face: RefObject<HTMLDivElement | null>;
  layer: RefObject<HTMLDivElement | null>;
}): ReactElement {
  const goo = `event-calendar-goo-${useId().replace(/[^\w-]/g, "")}`;
  // Only a drag renders this, so it is never read on the server.
  return (
    <>
      {prefersReducedMotion() ? null : (
        <>
          <GooFilter id={goo} blur={5} />
          <div
            ref={layer}
            data-slot="event-calendar-goo"
            className={slots.goo}
            style={{ ...tone, filter: `url(#${goo})` }}
            aria-hidden="true"
          />
        </>
      )}
      <div
        ref={face}
        data-slot="event-calendar-drag"
        className={slots.drag}
        style={tone}
        aria-hidden="true"
        inert
      >
        <div className={slots.event} style={tone}>
          <EventContent event={event} />
        </div>
      </div>
    </>
  );
}

function useFormats(locale: string): Formats {
  return useMemo(
    () => ({
      long: new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      week: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      time: new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }),
      number: new Intl.NumberFormat(locale),
    }),
    [locale],
  );
}

interface Carry {
  id: string;
  /** As it was picked up, should the app take it out of the events meanwhile. */
  event: EventCalendarEvent;
}

/**
 * The drag controller, made once, and the calendar it asks: what it reads is always the last
 * render's.
 */
function useDragger(
  root: { current: HTMLElement | null },
  host: {
    max: number;
    inView: ReadonlySet<string>;
    announce: (what: "picked" | "over" | "dropped" | "cancelled", id: string, day: string) => void;
    pick: (id: string, fromList: boolean) => void;
    move: (id: string, to: string) => void;
    end: () => void;
  },
  face: { current: HTMLElement | null },
  layer: { current: HTMLElement | null },
) {
  const latest = useRef(host);
  const drag = useRef<Dragger | null>(null);
  useBeforePaint(() => {
    latest.current = host;
  });
  useBeforePaint(() => {
    const dragger = createDrag({
      root: () => root.current,
      face: () => face.current,
      layer: () => layer.current,
      blob: slots.blob,
      max: () => latest.current.max,
      inView: (day) => latest.current.inView.has(day),
      announce: (what, id, day) => latest.current.announce(what, id, day),
      pick: (id, fromList) => latest.current.pick(id, fromList),
      move: (id, to) => latest.current.move(id, to),
      end: () => latest.current.end(),
    });
    drag.current = dragger;
    const unblock = root.current ? dragger.block(root.current) : undefined;
    return () => {
      unblock?.();
      dragger.destroy();
      drag.current = null;
    };
  }, []);
  return drag;
}

/**
 * A month and week planner: events sit in their days and move between them by dragging or with the
 * keyboard. Without children it draws the header and the grid. Name it with `aria-label`.
 */
export function EventCalendarRoot<T extends EventCalendarEvent>({
  events,
  renderEvent,
  getLabel,
  getTone,
  onEventMove,
  date,
  defaultDate,
  onDateChange,
  view: viewProp,
  defaultView = "month",
  onViewChange,
  today: todayProp,
  weekStartsOn,
  maxPerDay = 3,
  locale = "en-US",
  labels: labelsProp,
  className,
  style,
  render,
  ref,
  children,
  ...props
}: EventCalendarRootProps<T>): ReactElement {
  const labels = { ...LABELS, ...labelsProp } as Labels;
  const formats = useFormats(locale);
  const now = startOfDay(todayProp ?? new Date());
  const [cursor, setCursor] = useControlled(date, () => defaultDate ?? now, onDateChange);
  const [view, setView] = useControlled<EventCalendarView>(
    viewProp,
    () => defaultView,
    onViewChange,
  );

  const firstDay = weekStartsOn ?? weekStartOf(locale);
  const weeks = weeksOf(cursor, firstDay);
  const weekStart = toISODate(startOfWeek(cursor, firstDay));
  const week = Math.max(
    0,
    weeks.findIndex((days) => toISODate(days[0] as Date) === weekStart),
  );
  const grid = `${cursor.getFullYear()}-${cursor.getMonth()}`;
  const inView = new Set(
    (view === "week" ? weekOf(fromKey(weekStart)) : weeks.flat()).map(toISODate),
  );
  const title =
    view === "month"
      ? formats.month.format(cursor)
      : formats.week.formatRange(fromKey(weekStart), addDays(fromKey(weekStart), 6));
  const max = view === "month" ? maxPerDay : Number.POSITIVE_INFINITY;
  const { byDay, forget } = useDays({ events, grid, inView, max });

  const { pop, openDay, closeDay, setOpened } = useDayList(`${view}:${grid}`);
  const [carry, setCarry] = useState<Carry | null>(null);
  const [said, setSaid] = useState("");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const merged = useMergedRefs<HTMLDivElement>(rootRef, ref);
  const face = useRef<HTMLDivElement | null>(null);
  const layer = useRef<HTMLDivElement | null>(null);
  const find = (id: string) => events.find((event) => event.id === id);

  // The list stays while an event picked from it is carried: it is where the event is from.
  const dayClosed = useCallback(() => {
    if (!rootRef.current?.hasAttribute("data-carrying")) setOpened(null);
  }, [setOpened]);

  const drag = useDragger(
    rootRef,
    {
      max,
      inView,
      announce: (what, id, day) => {
        const event = find(id) ?? carry?.event;
        const name = event ? getLabel(event as T) : "";
        const full = formats.long.format(fromKey(day));
        setSaid(
          what === "over"
            ? labels.over(full)
            : what === "cancelled"
              ? labels.cancelled(name)
              : labels[what](name, full),
        );
      },
      pick: (id, fromList) => {
        const event = find(id);
        if (event) setCarry({ id, event });
        if (fromList) closeDay();
      },
      move: (id, to) => {
        const event = find(id);
        if (!event) return;
        onEventMove?.({ id, from: event.date, to: atTimeOf(fromKey(to), event.date) });
      },
      end: () => {
        setCarry(null);
        setOpened((now) => (now?.closing ? null : now));
      },
    },
    face,
    layer,
  );
  useChoreography(rootRef, drag, events, grid, forget);
  // The face has just appeared: draw it where the event is.
  useBeforePaint(() => {
    if (carry) drag.current?.sync(false);
  }, [carry]);
  const helpId = useId();

  const go = (to: Date) => {
    setOpened(null);
    setCursor(to);
  };
  const context: EventCalendarContextValue = {
    labels,
    formats,
    view,
    setView: (next) => {
      setOpened(null);
      setView(next);
    },
    goToday: () => go(now),
    shift: (by) =>
      go(
        view === "week" ? addDays(fromKey(weekStart), by * 7) : startOfMonth(addMonths(cursor, by)),
      ),
    title,
    grid,
    weeks,
    week,
    month: cursor.getMonth(),
    today: toISODate(now),
    maxPerDay,
    byDay,
    movable: !!onEventMove,
    helpId,
    getLabel: getLabel as (event: EventCalendarEvent) => string,
    getTone: getTone as ((event: EventCalendarEvent) => string | undefined) | undefined,
    renderEvent: renderEvent as ((event: EventCalendarEvent) => ReactNode) | undefined,
    drag,
    pop,
    openDay,
    closeDay,
    dayClosed,
    carrying: !!carry,
  };
  const carried = carry ? (find(carry.id) ?? carry.event) : null;

  const element = useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: mergeProps<"div">(
      {
        "data-slot": "event-calendar",
        role: "region",
        "aria-label": props["aria-labelledby"] ? undefined : labels.calendar,
        "data-view": view,
        "data-carrying": carry ? "" : undefined,
        "data-readonly": onEventMove ? undefined : "",
        className: cn(slots.root, className),
        // How many chips a day of the month has room for.
        style: { "--_max": maxPerDay, ...style } as CSSProperties,
        children: (
          <>
            {children ?? (
              <>
                <EventCalendarHeader />
                <EventCalendarGrid />
              </>
            )}
            {carried ? (
              <Carried
                event={carried}
                tone={toneStyle(getTone?.(carried as T))}
                face={face}
                layer={layer}
              />
            ) : null}
            <span data-slot="event-calendar-instructions" id={helpId} className={slots.hidden}>
              {labels.instructions}
            </span>
            <span data-slot="event-calendar-status" aria-live="assertive" className={slots.hidden}>
              {said}
            </span>
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
  return <EventCalendarContext value={context}>{element}</EventCalendarContext>;
}
