// Generated from components/calendar by scripts/build-tailwind.ts; do not edit.
// Calendar.Root's state: the value, the month shown, the focused day, and what each day is.

import { type RefObject, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useBeforePaint } from "../lib/use-before-paint";
import type {
  CalendarChangeEventDetails,
  CalendarDayState,
  CalendarLabels,
  CalendarRootProps,
} from "./calendar";
import type { CalendarSize } from "./calendar-variants";
import { changeDetails } from "./change-details";
import {
  addMonths,
  clampDay,
  type DateRange,
  day,
  dayKey,
  daysBetween,
  endOfMonth,
  monthWeeks,
  orderRange,
  sameDay,
  sameMonth,
  startOfDay,
  startOfMonth,
  type Weekday,
  weekStartOf,
} from "./dates";

interface Formats {
  month: Intl.DateTimeFormat;
  full: Intl.DateTimeFormat;
  medium: Intl.DateTimeFormat;
  short: Intl.DateTimeFormat;
  long: Intl.DateTimeFormat;
  number: Intl.NumberFormat;
}

export interface CalendarContextValue {
  id: string;
  size: CalendarSize;
  range: boolean;
  months: Date[];
  weeks: (month: Date) => Date[][];
  weekStart: Weekday;
  format: Formats;
  labels: CalendarLabels;
  disabled: boolean;
  readOnly: boolean;
  outsideDays: boolean;
  /** A range's two ends differ, so a band joins them; a preview while the end is being chosen. */
  band: "chosen" | "preview" | undefined;
  renderDay: CalendarRootProps["renderDay"];
  direction: Direction;
  /** The one day Tab stops at. */
  tabbable: Date;
  state: (date: Date, month: Date) => CalendarDayState;
  press: (date: Date, event: Event) => void;
  hover: (date: Date | null) => void;
  /** The grid's focus landed on a day. */
  focused: (date: Date) => void;
  move: (date: Date) => void;
  step: (months: number) => void;
  canStep: (months: -1 | 1) => boolean;
}

type Direction = "next" | "previous" | undefined;
type Value = Date | DateRange | null;

const EMPTY: DateRange = { start: null, end: null };
const EPOCH = day(2000, 0, 1);
const NO_LABELS: CalendarLabels = {};

const never = () => () => {};
const readToday = () => dayKey(new Date());

/** Today is the browser's: `null` while the server renders and React hydrates its markup, so a
 * page built or served on another day never disagrees with it. */
function useToday(): Date | null {
  const key = useSyncExternalStore(never, readToday, () => 0);
  return key ? startOfDay(new Date()) : null;
}

function useFormats(locale: string): Formats {
  return useMemo(() => {
    const date = (options: Intl.DateTimeFormatOptions) =>
      // The grid counts Gregorian months, so the names follow it in every locale.
      new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options });
    return {
      month: date({ month: "long", year: "numeric" }),
      full: date({ dateStyle: "full" }),
      medium: date({ dateStyle: "medium" }),
      short: date({ weekday: "short" }),
      long: date({ weekday: "long" }),
      number: new Intl.NumberFormat(locale),
    };
  }, [locale]);
}

/** Which way the month last went, for the slide; none on the first one shown (key 0). */
function useDirection(key: number): Direction {
  const [seen, setSeen] = useState<{ key: number; direction: Direction }>({
    key,
    direction: undefined,
  });
  if (seen.key !== key) {
    const direction = key > seen.key ? "next" : "previous";
    setSeen({ key, direction: seen.key ? direction : undefined });
  }
  return seen.direction;
}

function useShownMonth(
  {
    month: controlled,
    defaultMonth,
    onMonthChange,
    min,
    max,
    numberOfMonths = 1,
  }: CalendarRootProps,
  chosen: Date | null,
  range: boolean,
  today: Date | null,
) {
  const [own, setOwn] = useState<Date | null>(null);
  const anchor = defaultMonth ?? chosen ?? today;
  const initial = () => {
    if (defaultMonth) return startOfMonth(defaultMonth);
    const shown = startOfMonth(anchor ? clampDay(anchor, min, max) : EPOCH);
    if (!range) return shown;
    // A range's end, or today, sits in the last month shown, with the earlier days beside it,
    // unless there is nothing to choose before `min`.
    const first = addMonths(shown, 1 - numberOfMonths);
    return min && dayKey(first) < dayKey(startOfMonth(min)) ? startOfMonth(min) : first;
  };
  const month = startOfMonth(controlled ?? own ?? initial());
  // Nothing says which month until the browser gives today: the days keep their room, unseen.
  const pendingMonth = !controlled && !own && !anchor;
  // Set once, so a later choice does not move the view.
  if (!own && !controlled && anchor) setOwn(month);
  const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(month, i));
  const show = (next: Date) => {
    if (dayKey(next) === dayKey(month)) return;
    if (controlled === undefined) setOwn(next);
    onMonthChange?.(next);
  };
  return { month, months, pendingMonth, show };
}

function outOfBounds(
  date: Date,
  min: Date | undefined,
  max: Date | undefined,
  reach: { from: Date; days: number | undefined } | null,
): boolean {
  if (min && dayKey(date) < dayKey(min)) return true;
  if (max && dayKey(date) > dayKey(max)) return true;
  return !!reach?.days && Math.abs(daysBetween(reach.from, date)) >= reach.days;
}

/** Whether there is a month before or after the shown ones with a day in bounds. */
function hasMonth(by: -1 | 1, months: Date[], min?: Date, max?: Date): boolean {
  if (by < 0) return !min || dayKey(endOfMonth(addMonths(months[0] as Date, -1))) >= dayKey(min);
  return !max || dayKey(addMonths(months[months.length - 1] as Date, 1)) <= dayKey(max);
}

interface DayRules {
  range: boolean;
  start: Date | null;
  end: Date | null;
  single: Date | null;
  today: Date | null;
  /** The range drawn: the chosen one, or from the start to the day under the pointer or focus. */
  drawn: { start: Date; end: Date } | null;
  /** The start is chosen and the end is not. */
  open: boolean;
  hovered: Date | null;
  isDisabled: (date: Date) => boolean;
  format: Formats;
}

function dayState(date: Date, shownIn: Date, rules: DayRules): CalendarDayState {
  const { range, start, end, single, today, drawn, open, hovered, format } = rules;
  const outside = !sameMonth(date, shownIn);
  const span = !outside && range ? drawn : null;
  const key = dayKey(date);
  const rangeStart = !!span && sameDay(date, span.start);
  const rangeEnd = !!span && sameDay(date, span.end) && (!open || !!hovered);
  const rangeMiddle = !!span && key > dayKey(span.start) && key < dayKey(span.end);
  const chosen = range
    ? sameDay(date, start) || (!!end && (rangeMiddle || rangeEnd))
    : sameDay(date, single);
  return {
    date,
    text: format.number.format(date.getDate()),
    fullText: format.full.format(date),
    today: !outside && sameDay(date, today),
    selected: !outside && chosen,
    rangeStart,
    rangeMiddle,
    rangeEnd,
    preview: open && !sameDay(date, start) && (rangeMiddle || rangeEnd),
    outside,
    disabled: rules.isDisabled(date),
  };
}

/** The props with their defaults, and what follows from them alone. */
function settingsOf({
  locale = "en-US",
  numberOfMonths = 1,
  disabled = false,
  readOnly = false,
  labels = NO_LABELS,
  size = "md",
  showOutsideDays = numberOfMonths === 1,
  weekStartsOn = weekStartOf(locale),
}: CalendarRootProps) {
  const outsideDays = showOutsideDays;
  return { locale, numberOfMonths, disabled, readOnly, labels, size, outsideDays, weekStartsOn };
}

/** The range as drawn: the chosen one, or from the start to the day under the pointer or focus. */
function rangeView(range: boolean, start: Date | null, end: Date | null, hovered: Date | null) {
  const open = range && !!start && !end;
  const drawn = start ? orderRange(start, (open ? hovered : end) ?? start) : null;
  const joined = drawn && !sameDay(drawn.start, drawn.end);
  const band: CalendarContextValue["band"] = joined ? (open ? "preview" : "chosen") : undefined;
  return { open, drawn, band };
}

/** What a press on `date` makes the value: the date, or a range's start, then its end. */
function pressed(date: Date, range: boolean, start: Date | null, open: boolean): Date | DateRange {
  if (!range) return date;
  return open && start ? orderRange(start, date) : { start: date, end: null };
}

/** What a choice announces in a range calendar. */
function announce({ start, end }: DateRange, labels: CalendarLabels, format: Formats): string {
  if (!start) return "";
  if (end) {
    const text = `${format.medium.format(start)} – ${format.medium.format(end)}`;
    return labels.rangeSelected ? labels.rangeSelected(text) : `Selected ${text}`;
  }
  const text = format.medium.format(start);
  return labels.startSelected
    ? labels.startSelected(text)
    : `${text} selected. Choose the end date.`;
}

function useValue({ mode, value, defaultValue }: CalendarRootProps) {
  const range = mode === "range";
  const [own, setOwn] = useState<Value>(defaultValue ?? (range ? EMPTY : null));
  const current: Value = value === undefined ? own : value;
  return {
    range,
    single: range ? null : (current as Date | null),
    ...(range ? (current as DateRange) : EMPTY),
    set: (next: Value) => {
      if (value === undefined) setOwn(next);
    },
  };
}

export function useCalendarState(
  props: CalendarRootProps,
  root: RefObject<HTMLDivElement | null>,
): { context: CalendarContextValue; pendingMonth: boolean; said: string } {
  const { min, max, maxDays, isDateDisabled } = props;
  const settings = settingsOf(props);
  const { locale, numberOfMonths, disabled, readOnly, labels } = settings;
  const id = useId();
  const { range, single, start, end, set } = useValue(props);
  const today = useToday();
  const format = useFormats(locale);
  const chosen = single ?? end ?? start;
  const { month, months, pendingMonth, show } = useShownMonth(props, chosen, range, today);
  const direction = useDirection(pendingMonth ? 0 : dayKey(month));
  const [focus, setFocus] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);
  const [said, setSaid] = useState("");
  // Set when the focused day's element is about to be replaced, so focus is put back on it.
  const pending = useRef(false);
  useBeforePaint(() => {
    if (!pending.current) return;
    pending.current = false;
    root.current?.querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]')?.focus();
  });

  const inView = (d: Date) => months.some((m) => sameMonth(m, d));
  const tabbable =
    [focus, single, start, end, today].find((d): d is Date => !!d && inView(d)) ??
    clampDay(month, min, max);
  // Brings `to` into view: first when it is earlier, last when later.
  const reveal = (to: Date) => {
    pending.current = true;
    if (inView(to)) return;
    const first = dayKey(to) < dayKey(month) ? to : addMonths(to, 1 - numberOfMonths);
    show(startOfMonth(first));
  };

  // While a range is open, ends too far from its start cannot be chosen either.
  const reach = start && !end ? { from: start, days: maxDays } : null;
  const isDisabled = (d: Date) =>
    disabled || outOfBounds(d, min, max, reach) || !!isDateDisabled?.(d);

  const { open, drawn, band } = rangeView(range, start, end, hovered);
  const rules: DayRules = {
    range,
    start,
    end,
    single,
    today,
    drawn,
    open,
    hovered,
    isDisabled,
    format,
  };

  const press = (date: Date, event: Event) => {
    if (readOnly || isDisabled(date)) return;
    const next = pressed(date, range, start, open);
    const details = changeDetails("day-press", event);
    const change = props.onValueChange as
      | ((value: Date | DateRange, details: CalendarChangeEventDetails) => void)
      | undefined;
    change?.(next, details);
    if (details.isCanceled) return;
    set(next);
    setFocus(date);
    setHovered(null);
    if (range) setSaid(announce(next as DateRange, labels, format));
    // A day of a neighboring month brings its month into view.
    if (!inView(date)) reveal(date);
  };

  const context: CalendarContextValue = {
    id,
    size: settings.size,
    range,
    months,
    weeks: (m) => monthWeeks(m, settings.weekStartsOn),
    weekStart: settings.weekStartsOn,
    format,
    labels,
    disabled,
    readOnly,
    outsideDays: settings.outsideDays,
    band,
    renderDay: props.renderDay,
    direction,
    tabbable,
    state: (date, shownIn) => dayState(date, shownIn, rules),
    press,
    hover: (date) => {
      if (open) setHovered(date);
    },
    focused: (date) => {
      setFocus(date);
      if (open) setHovered(date);
    },
    move: (to) => {
      const next = clampDay(to, min, max);
      setFocus(next);
      setHovered(open ? next : null);
      reveal(next);
    },
    step: (by) => {
      // Tab goes back to the same day of the month now shown.
      setFocus(clampDay(addMonths(tabbable, by), min, max));
      setHovered(null);
      show(startOfMonth(addMonths(month, by)));
    },
    canStep: (by) => !disabled && hasMonth(by, months, min, max),
  };
  return { context, pendingMonth, said };
}
