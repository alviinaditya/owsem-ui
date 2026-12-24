// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
// The calendar's days, as keys, and its events in them. A key is the local day as `YYYY-MM-DD`
// (dates.ts), so a day keeps its name in a data attribute and in a Map.

import { addDays, day, monthWeeks, sameMonth, type Weekday } from "../calendar/dates";

export interface EventCalendarEvent {
  id: string;
  /** The day, and the time of day unless `allDay`. */
  date: Date;
  /** Without a time: listed after the timed events of its day, in the given order. */
  allDay?: boolean | undefined;
}

export type EventCalendarView = "month" | "week";

/** A day's key back to its Date, at local midnight. */
export const fromKey = (key: string): Date => {
  const [y = 0, m = 1, d = 1] = key.split("-").map(Number);
  return day(y, m - 1, d);
};

/** The given day with another date's time of day. */
export const atTimeOf = (date: Date, time: Date): Date => {
  const out = new Date(date);
  out.setHours(time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds());
  return out;
};

/** The weeks that have a day of the month in them: four to six. */
export const weeksOf = (month: Date, weekStartsOn: Weekday): Date[][] =>
  monthWeeks(month, weekStartsOn).filter((week) =>
    week.some((date, i) => (i === 0 || i === 6) && sameMonth(date, month)),
  );

export const weekOf = (start: Date): Date[] =>
  Array.from({ length: 7 }, (_, i) => addDays(start, i));

/** Where an event sorts in its day: by its time, or after every timed one. */
export const timeOrder = ({ date, allDay }: EventCalendarEvent): number =>
  allDay ? 1440 : date.getHours() * 60 + date.getMinutes();
