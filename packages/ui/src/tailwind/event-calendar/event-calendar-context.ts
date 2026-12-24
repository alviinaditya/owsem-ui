// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
import {
  type Context,
  type CSSProperties,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
} from "react";
import type { EventCalendarEvent, EventCalendarView } from "./event-calendar-dates";
import type { Dragger } from "./event-calendar-drag";

export interface EventCalendarLabels {
  /** The calendar's name, without an `aria-label`. @default "Calendar" */
  calendar?: string | undefined;
  /** @default "Today" */
  today?: string | undefined;
  /** @default "Previous month" */
  previousMonth?: string | undefined;
  /** @default "Previous week" */
  previousWeek?: string | undefined;
  /** @default "Next month" */
  nextMonth?: string | undefined;
  /** @default "Next week" */
  nextWeek?: string | undefined;
  /** @default "Month" */
  month?: string | undefined;
  /** @default "Week" */
  week?: string | undefined;
  /** Names the month and week switch. @default "View" */
  views?: string | undefined;
  /** @default (count) => `+${count} more` */
  more?: ((count: number) => string) | undefined;
  /** The "+N more" button's name. @default (count, day) => `${count} more on ${day}` */
  moreLabel?: ((count: number, day: string) => string) | undefined;
  /** A day's name. `day` is its full date. @default (day, count) => `${day}, ${count} events` */
  dayLabel?: ((day: string, count: number) => string) | undefined;
  /** How to move an event with the keyboard; each event is described by it. */
  instructions?: string | undefined;
  /** What a movable event is called. @default "movable event" */
  eventRole?: string | undefined;
  /** @default (event, day) => `${event} picked up. ${day}.` */
  picked?: ((event: string, day: string) => string) | undefined;
  /** Announced for each day a carried event passes. @default (day) => day */
  over?: ((day: string) => string) | undefined;
  /** @default (event, day) => `${event} moved to ${day}.` */
  dropped?: ((event: string, day: string) => string) | undefined;
  /** @default (event) => `${event} put back.` */
  cancelled?: ((event: string) => string) | undefined;
  /** The close button of the "+N more" list. @default "Close" */
  close?: string | undefined;
}

export type Labels = Required<{
  [K in keyof EventCalendarLabels]: NonNullable<EventCalendarLabels[K]>;
}>;

export const LABELS: Labels = {
  calendar: "Calendar",
  today: "Today",
  previousMonth: "Previous month",
  previousWeek: "Previous week",
  nextMonth: "Next month",
  nextWeek: "Next week",
  month: "Month",
  week: "Week",
  views: "View",
  more: (count) => `+${count} more`,
  moreLabel: (count, day) => `${count} more on ${day}`,
  dayLabel: (day, count) => (count ? `${day}, ${count} ${count === 1 ? "event" : "events"}` : day),
  instructions:
    "Press Space or Enter to pick up an event. Use the arrow keys to move it a day or a week, Space or Enter to put it down, Escape to put it back.",
  eventRole: "movable event",
  picked: (event, day) => `${event} picked up. ${day}.`,
  over: (day) => day,
  dropped: (event, day) => `${event} moved to ${day}.`,
  cancelled: (event) => `${event} put back.`,
  close: "Close",
};

export interface Entry {
  event: EventCalendarEvent;
  /** Its place among the events, for two at the same time. */
  order: number;
  /** Gone from the events, and still dripping away. */
  ghost: boolean;
}

export interface Formats {
  long: Intl.DateTimeFormat;
  month: Intl.DateTimeFormat;
  week: Intl.DateTimeFormat;
  weekday: Intl.DateTimeFormat;
  time: Intl.DateTimeFormat;
  number: Intl.NumberFormat;
}

export interface Pop {
  day: string;
  closing: boolean;
}

export interface EventCalendarContextValue {
  labels: Labels;
  formats: Formats;
  view: EventCalendarView;
  setView: (view: EventCalendarView) => void;
  goToday: () => void;
  shift: (by: -1 | 1) => void;
  title: string;
  /** Which month is drawn; a new one is a new set of rows. */
  grid: string;
  weeks: Date[][];
  /** The week the week view shows. */
  week: number;
  month: number;
  today: string;
  maxPerDay: number;
  byDay: ReadonlyMap<string, readonly Entry[]>;
  movable: boolean;
  helpId: string;
  getLabel: (event: EventCalendarEvent) => string;
  getTone: ((event: EventCalendarEvent) => string | undefined) | undefined;
  renderEvent: ((event: EventCalendarEvent) => ReactNode) | undefined;
  drag: RefObject<Dragger | null>;
  pop: Pop | null;
  openDay: (day: string) => void;
  closeDay: () => void;
  /** The list has poured back: it goes, unless a drag from it is still on. */
  dayClosed: () => void;
  carrying: boolean;
}

export const EventCalendarContext: Context<EventCalendarContextValue | null> =
  createContext<EventCalendarContextValue | null>(null);

export function useEventCalendar(): EventCalendarContextValue {
  const context = useContext(EventCalendarContext);
  if (!context) throw new Error("EventCalendar parts must be inside EventCalendar.Root.");
  return context;
}

/** The chip's color: the event's tone, or the muted text color. */
export const toneStyle = (tone: string | undefined): CSSProperties =>
  ({ "--_tone": tone ?? "var(--ow-muted)" }) as CSSProperties;
