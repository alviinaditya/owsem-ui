// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, useCallback, useEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { X_GLYPH } from "../lib/x-glyph";
import { IconButton } from "../button/button";
import { toISODate } from "../calendar/dates";
import {
  PopoverClose,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverRoot,
  PopoverTrigger,
} from "../popover/popover";
import type { EventCalendarPartProps } from "./event-calendar";
import { type Entry, toneStyle, useEventCalendar } from "./event-calendar-context";
import { type EventCalendarEvent, fromKey } from "./event-calendar-dates";
import { enter, pourIn, pourOut, reduced } from "./event-calendar-motion";
import { eventCalendarSlots as slots } from "./event-calendar-variants";

function Chip({ entry, day }: { entry: Entry; day: string }): ReactElement {
  const calendar = useEventCalendar();
  const { event, ghost } = entry;
  const { movable, labels } = calendar;
  const name = calendar.getLabel(event);
  const time = event.allDay ? "" : calendar.formats.time.format(event.date);
  const live = movable && !ghost;
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: a button when it moves, a group when not
    <div
      data-slot="event-calendar-event"
      data-event-id={event.id}
      data-leaving={ghost ? "" : undefined}
      className={slots.event}
      style={toneStyle(calendar.getTone?.(event))}
      role={live ? "button" : "group"}
      tabIndex={live ? 0 : undefined}
      aria-hidden={ghost || undefined}
      aria-roledescription={live ? labels.eventRole : undefined}
      aria-describedby={live ? calendar.helpId : undefined}
      aria-label={time ? `${name}, ${time}` : name}
      onPointerDown={
        live
          ? (e) => calendar.drag.current?.press(event.id, day, e.currentTarget, e.nativeEvent)
          : undefined
      }
      onKeyDown={
        live
          ? (e) => {
              if (e.key !== " " && e.key !== "Enter") return;
              if (e.target !== e.currentTarget) return;
              e.preventDefault();
              e.stopPropagation();
              calendar.drag.current?.pickUp(event.id, day, e.currentTarget);
            }
          : undefined
      }
      // A long press is the drag's, and a link or image inside is not dragged by the browser.
      onContextMenu={
        live
          ? (e) => {
              if ((e.nativeEvent as PointerEvent).pointerType === "touch") e.preventDefault();
            }
          : undefined
      }
      onDragStart={(e) => e.preventDefault()}
    >
      <EventContent event={event} />
    </div>
  );
}

export function EventContent({ event }: { event: EventCalendarEvent }): ReactElement {
  const { renderEvent, getLabel } = useEventCalendar();
  return (
    <>
      {renderEvent ? (
        renderEvent(event)
      ) : (
        <span data-slot="event-calendar-label" className={slots.label}>
          {getLabel(event)}
        </span>
      )}
    </>
  );
}

/** A day's events in a popover over the day, poured out of the "+N more" button. */
function DayPanel({
  day,
  entries,
  button,
}: {
  day: string;
  entries: readonly Entry[];
  button: () => HTMLElement | null;
}): ReactElement {
  const calendar = useEventCalendar();
  const { labels, formats, pop, dayClosed, drag } = calendar;
  const panel = useRef<HTMLDivElement | null>(null);
  const closing = pop?.closing ?? false;
  const date = fromKey(day);
  const anchor = () => button()?.closest<HTMLElement>('[data-slot="event-calendar-day"]') ?? null;

  const keep = useCallback(
    (el: HTMLDivElement) => {
      panel.current = el;
      const unblock = drag.current?.block(el);
      // Once the positioner has placed it, and before it is painted.
      const frame = requestAnimationFrame(() => {
        const from = button();
        if (!from || reduced(el)) return;
        pourOut(el, from);
        el.querySelectorAll<HTMLElement>("[data-event-id]").forEach((chip, i) => {
          enter(chip, 130 + i * 45);
        });
      });
      return () => {
        cancelAnimationFrame(frame);
        unblock?.();
        panel.current = null;
      };
    },
    [button, drag],
  );

  useEffect(() => {
    if (!closing) return;
    const el = panel.current;
    const from = button();
    if (!el || !from || reduced(el)) {
      dayClosed();
      return;
    }
    const pour = pourIn(el, from);
    pour.onfinish = dayClosed;
    return () => {
      pour.onfinish = null;
      pour.cancel();
    };
  }, [closing, button, dayClosed]);

  return (
    <PopoverPortal>
      <PopoverPositioner
        className={slots.positioner}
        anchor={anchor}
        side="bottom"
        align="start"
        // Over its day, a little larger than it.
        sideOffset={({ anchor: box }) => -box.height - 6}
        alignOffset={-8}
        collisionPadding={4}
      >
        <PopoverPopup
          data-slot="event-calendar-popover"
          aria-label={formats.long.format(date)}
          className={slots.popover}
          ref={keep}
        >
          <div data-slot="event-calendar-popover-header" className={slots.popoverHeader}>
            <span
              data-slot="event-calendar-popover-weekday"
              aria-hidden="true"
              className={slots.popoverWeekday}
            >
              {formats.weekday.format(date)}
            </span>
            <span
              data-slot="event-calendar-popover-day"
              aria-hidden="true"
              className={slots.popoverDay}
            >
              {formats.number.format(date.getDate())}
            </span>
            <PopoverClose
              render={
                <IconButton
                  data-slot="event-calendar-popover-close"
                  size="sm"
                  icon={X_GLYPH}
                  aria-label={labels.close}
                  className={slots.popoverClose}
                />
              }
            />
          </div>
          <div data-slot="event-calendar-popover-list" className={slots.popoverList}>
            {entries.map((entry) => (
              <Chip key={entry.event.id} entry={entry} day={day} />
            ))}
          </div>
        </PopoverPopup>
      </PopoverPositioner>
    </PopoverPortal>
  );
}

function More({
  day,
  count,
  entries,
}: {
  day: string;
  count: number;
  entries: readonly Entry[];
}): ReactElement {
  const { labels, formats, pop, openDay, closeDay } = useEventCalendar();
  const ref = useRef<HTMLButtonElement | null>(null);
  const button = useCallback(() => ref.current, []);
  const open = pop?.day === day;
  return (
    <PopoverRoot
      open={open}
      onOpenChange={(next, details) => {
        // Pressed again while it pours back, it pours out again; Escape again only closes.
        if (next || (pop?.closing && details.reason === "trigger-press")) openDay(day);
        else closeDay();
      }}
    >
      <PopoverTrigger
        ref={ref}
        data-slot="event-calendar-more"
        className={slots.more}
        aria-label={labels.moreLabel(count, formats.long.format(fromKey(day)))}
        // What a day too narrow for the words shows.
        data-short={`+${formats.number.format(count)}`}
      >
        {labels.more(count)}
      </PopoverTrigger>
      {open ? <DayPanel day={day} entries={entries} button={button} /> : null}
    </PopoverRoot>
  );
}

function Day({ date, index, inert }: { date: Date; index: number; inert: boolean }): ReactElement {
  const { byDay, view, maxPerDay, month, today, formats, labels, movable } = useEventCalendar();
  const key = toISODate(date);
  const entries = byDay.get(key) ?? [];
  const here = entries.filter((entry) => !entry.ghost);
  const max = view === "month" ? maxPerDay : Number.POSITIVE_INFINITY;
  let shown = 0;
  // A leaving event takes no place of the day's.
  const chips = entries.filter((entry) => entry.ghost || shown++ < max);
  const more = here.length - Math.min(here.length, max);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a grid of divs, so a week can open up
    // biome-ignore lint/a11y/useFocusableInteractive: the events in it take focus, not the day
    <div
      role="gridcell"
      data-slot="event-calendar-day"
      data-date={key}
      data-index={index}
      data-outside={date.getMonth() !== month ? "" : undefined}
      data-today={key === today ? "" : undefined}
      className={slots.day}
    >
      <div data-slot="event-calendar-date" className={slots.date}>
        <span
          data-slot="event-calendar-number"
          className={slots.number}
          aria-current={key === today ? "date" : undefined}
        >
          <span data-slot="event-calendar-digit" aria-hidden="true" className={slots.digit}>
            {formats.number.format(date.getDate())}
          </span>
          {/* The day's name: its full date and how much is on it. */}
          <span data-slot="event-calendar-day-name" className={slots.hidden}>
            {labels.dayLabel(formats.long.format(date), here.length)}
          </span>
        </span>
      </div>
      <div
        data-slot="event-calendar-list"
        className={slots.list}
        // A week's day scrolls; with nothing in it to focus, the list itself does.
        tabIndex={view === "week" && !movable && !inert ? 0 : undefined}
      >
        {chips.map((entry) => (
          <Chip key={entry.event.id} entry={entry} day={key} />
        ))}
        {more > 0 ? <More day={key} count={more} entries={here} /> : null}
      </div>
    </div>
  );
}

/** The weekday names and the month's weeks; in the week view, one week opens up to fill it. */
export function EventCalendarGrid({
  className,
  render,
  ref,
  ...props
}: EventCalendarPartProps): ReactElement {
  const { grid, weeks, week, view, formats, title } = useEventCalendar();
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "event-calendar-grid",
        role: "grid",
        "aria-label": title,
        className: cn(slots.grid, className),
        children: (
          <>
            {/* biome-ignore lint/a11y/useSemanticElements: a grid of divs, as the days are */}
            {/* biome-ignore lint/a11y/useFocusableInteractive: a header row takes no focus */}
            <div role="row" data-slot="event-calendar-weekdays" className={slots.weekdays}>
              {(weeks[0] as Date[]).map((date) => (
                // biome-ignore lint/a11y/useSemanticElements: see above
                // biome-ignore lint/a11y/useFocusableInteractive: a header takes no focus
                <div
                  key={date.getDay()}
                  role="columnheader"
                  data-slot="event-calendar-weekday"
                  className={slots.weekday}
                >
                  {formats.weekday.format(date)}
                </div>
              ))}
            </div>
            {weeks.map((days, row) => {
              const hidden = view === "week" && row !== week;
              return (
                // biome-ignore lint/a11y/useSemanticElements: see above
                // biome-ignore lint/a11y/useFocusableInteractive: a row takes no focus
                <div
                  // A new month is a new set of rows, whose events rain in.
                  // biome-ignore lint/suspicious/noArrayIndexKey: a row is its place in the month
                  key={`${grid}:${row}`}
                  role="row"
                  data-slot="event-calendar-week"
                  data-hidden={hidden ? "" : undefined}
                  className={slots.week}
                  inert={hidden}
                  aria-hidden={hidden || undefined}
                >
                  {days.map((date, i) => (
                    <Day key={date.getDate()} date={date} index={row * 7 + i} inert={hidden} />
                  ))}
                </div>
              );
            })}
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
}
