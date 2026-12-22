// Generated from components/calendar by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import type { BaseUIChangeEventDetails } from "@base-ui/react/types";
import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
} from "react";
import { cn } from "../lib/cn";
import { Glyph } from "../lib/glyph";
import { useMergedRefs } from "../lib/merge-refs";
import { IconButton, type IconButtonProps } from "../button/button";
import { type CalendarVariantProps, calendarSlots, calendarVariants } from "./calendar-variants";
import {
  addDays,
  addMonths,
  type DateRange,
  dayKey,
  endOfMonth,
  sameDay,
  startOfWeek,
  type Weekday,
} from "./dates";
import { type CalendarContextValue, useCalendarState } from "./use-calendar";

export interface CalendarLabels {
  /** @default "Previous month" */
  previousMonth?: string | undefined;
  /** @default "Next month" */
  nextMonth?: string | undefined;
  /** A day's name. `formatted` is its full date. @default (date, formatted) => formatted */
  day?: ((date: Date, formatted: string) => string) | undefined;
  /**
   * Announced after the first day of a range is chosen.
   * @default (start) => `${start} selected. Choose the end date.`
   */
  startSelected?: ((start: string) => string) | undefined;
  /** Announced after a range is chosen. @default (range) => `Selected ${range}` */
  rangeSelected?: ((range: string) => string) | undefined;
}

/** What a day is, for `renderDay`, the Grid's function, and the data attributes. */
export interface CalendarDayState {
  date: Date;
  /** The day of the month, in the locale's digits. */
  text: string;
  /** The full date, in the locale: its name for assistive technology. */
  fullText: string;
  today: boolean;
  /** Chosen: the date, or any day of a chosen range. */
  selected: boolean;
  rangeStart: boolean;
  rangeMiddle: boolean;
  rangeEnd: boolean;
  /** In the range that a click on the hovered or focused day would choose. */
  preview: boolean;
  /** Belongs to the month before or after the one shown. */
  outside: boolean;
  disabled: boolean;
}

export type CalendarChangeEventDetails = BaseUIChangeEventDetails<"day-press">;

interface CommonProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "children" | "defaultValue">,
    CalendarVariantProps {
  className?: string | undefined;
  /** The earliest day that can be chosen. */
  min?: Date | undefined;
  /** The latest day that can be chosen. */
  max?: Date | undefined;
  /** Days that cannot be chosen; they can still be focused. */
  isDateDisabled?: ((date: Date) => boolean) | undefined;
  /** For the month and weekday names, the digits, and the first day of the week. @default "en-US" */
  locale?: string | undefined;
  /** The first day of the week, 0 for Sunday; the locale's when left out. */
  weekStartsOn?: Weekday | undefined;
  /** The first month shown, controlled. */
  month?: Date | undefined;
  /** The month shown at first. @default the value's month, or today's */
  defaultMonth?: Date | undefined;
  onMonthChange?: ((month: Date) => void) | undefined;
  /** @default 1 */
  numberOfMonths?: 1 | 2 | undefined;
  /** Days of the neighboring months, muted. @default true with one month */
  showOutsideDays?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Months can be browsed, but nothing chosen. */
  readOnly?: boolean | undefined;
  /** Replaces a day's content, such as to add a dot under the number (`day.text`). */
  renderDay?: ((day: CalendarDayState) => ReactNode) | undefined;
  labels?: CalendarLabels | undefined;
  /** Replaces the default header buttons and months. */
  children?: ReactNode;
}

interface SingleProps {
  /** @default "single" */
  mode?: "single" | undefined;
  value?: Date | null | undefined;
  defaultValue?: Date | null | undefined;
  onValueChange?: ((value: Date | null, details: CalendarChangeEventDetails) => void) | undefined;
  maxDays?: never;
}

interface RangeProps {
  mode: "range";
  value?: DateRange | undefined;
  defaultValue?: DateRange | undefined;
  /** After each click: the first sets `start`, the second `end`, swapped when it is earlier. */
  onValueChange?: ((value: DateRange, details: CalendarChangeEventDetails) => void) | undefined;
  /** The longest range, in days counting both ends. */
  maxDays?: number | undefined;
}

export type CalendarRootProps = CommonProps & (SingleProps | RangeProps);

const CalendarContext = createContext<CalendarContextValue | null>(null);
const MonthContext = createContext<{ month: Date; titleId: string } | null>(null);

function useCalendar(): CalendarContextValue {
  const context = useContext(CalendarContext);
  if (!context) throw new Error("Calendar parts must be inside Calendar.Root.");
  return context;
}

/**
 * A month grid for one date or a range, on `Date` and `Intl` only. Without children it draws the
 * previous and next buttons and the month (two with `numberOfMonths={2}`).
 */
export function CalendarRoot(props: CalendarRootProps): ReactElement {
  const {
    mode,
    value,
    defaultValue,
    onValueChange,
    maxDays,
    min,
    max,
    isDateDisabled,
    locale,
    weekStartsOn,
    month,
    defaultMonth,
    onMonthChange,
    numberOfMonths = 1,
    showOutsideDays,
    disabled = false,
    readOnly = false,
    renderDay,
    labels,
    size = "md",
    className,
    render,
    ref,
    children,
    ...rest
  } = props;
  const root = useRef<HTMLDivElement | null>(null);
  const merged = useMergedRefs<HTMLDivElement>(root, ref);
  const { context, pendingMonth, said } = useCalendarState(props, root);

  const defaults = {
    "data-slot": "calendar",
    className: cn(calendarVariants({ size }), className),
    "data-size": size,
    "data-months": numberOfMonths,
    "data-pending": pendingMonth ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-readonly": readOnly ? "" : undefined,
    onPointerLeave: () => context.hover(null),
    children: (
      <>
        {children ?? (
          <>
            <CalendarPrevious />
            <CalendarNext />
            <CalendarMonth />
            {context.months.length > 1 ? <CalendarMonth index={1} /> : null}
          </>
        )}
        {context.range ? (
          <span data-slot="calendar-status" role="status" className={calendarSlots.status}>
            {said}
          </span>
        ) : null}
      </>
    ),
  };

  const element = useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: mergeProps<"div">(defaults, rest),
  });
  return <CalendarContext value={context}>{element}</CalendarContext>;
}

export interface CalendarNavProps extends Omit<IconButtonProps, "icon" | "aria-label"> {
  "aria-label"?: string | undefined;
  icon?: ReactNode;
}

// Lucide icons (ISC): chevron-left and chevron-right.
const BEFORE = (
  <Glyph>
    <path d="m15 18-6-6 6-6" />
  </Glyph>
);
const AFTER = (
  <Glyph>
    <path d="m9 18 6-6-6-6" />
  </Glyph>
);

function Nav({
  by,
  className,
  onClick,
  icon,
  "aria-label": label,
  ...props
}: CalendarNavProps & { by: -1 | 1 }): ReactElement {
  const { size, labels, canStep, step } = useCalendar();
  const name =
    label ??
    (by < 0 ? (labels.previousMonth ?? "Previous month") : (labels.nextMonth ?? "Next month"));
  const can = canStep(by);
  return (
    <IconButton
      data-slot={by < 0 ? "calendar-previous" : "calendar-next"}
      size={size}
      {...props}
      icon={icon ?? (by < 0 ? BEFORE : AFTER)}
      aria-label={name}
      className={cn(by < 0 ? calendarSlots.previous : calendarSlots.next, className)}
      // Focus stays on a button that has nowhere left to go.
      disabled={!can}
      focusableWhenDisabled
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) step(by);
      }}
    />
  );
}

/** Shows the month before. */
export function CalendarPrevious(props: CalendarNavProps): ReactElement {
  return <Nav {...props} by={-1} />;
}

/** Shows the month after. */
export function CalendarNext(props: CalendarNavProps): ReactElement {
  return <Nav {...props} by={1} />;
}

export interface CalendarMonthProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
  /** Which of the shown months, from 0. @default 0 */
  index?: number | undefined;
}

/** One month: without children, its Title and Grid. */
export function CalendarMonth({
  index = 0,
  className,
  render,
  ref,
  children,
  ...props
}: CalendarMonthProps): ReactElement {
  const { id, months } = useCalendar();
  const month = months[index] ?? (months[0] as Date);
  const titleId = `${id}-title-${index}`;
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "calendar-month",
        className: cn(calendarSlots.month, className),
        children: children ?? (
          <>
            <CalendarTitle />
            <CalendarGrid />
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
  const context = useMemo(() => ({ month, titleId }), [month, titleId]);
  return <MonthContext value={context}>{element}</MonthContext>;
}

function useMonth() {
  const context = useContext(MonthContext);
  const { id, months } = useCalendar();
  return context ?? { month: months[0] as Date, titleId: `${id}-title-0` };
}

export interface CalendarTitleProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** The month and year, which names the grid and is announced when it changes. */
export function CalendarTitle({
  className,
  render,
  ref,
  ...props
}: CalendarTitleProps): ReactElement {
  const { format } = useCalendar();
  const { month, titleId } = useMonth();
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "calendar-title",
        id: titleId,
        "aria-live": "polite",
        className: cn(calendarSlots.title, className),
        children: format.month.format(month),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
}

export interface CalendarGridProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "children"> {
  className?: string | undefined;
  /** Draws each day: return a `Calendar.Day` for it. */
  children?: ((day: CalendarDayState) => ReactNode) | undefined;
}

/** The weekday names and six weeks of days, with the WAI-ARIA grid's keys. */
export function CalendarGrid({
  className,
  render,
  ref,
  children,
  onKeyDown,
  ...props
}: CalendarGridProps): ReactElement {
  const calendar = useCalendar();
  const { month, titleId } = useMonth();
  const { format, weekStart, tabbable, direction } = calendar;
  const weeks = calendar.weeks(month);

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? -1 : 1;
    // The day that has focus, which the state follows.
    const from = tabbable;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(from, -forward),
      ArrowRight: () => addDays(from, forward),
      ArrowUp: () => addDays(from, -7),
      ArrowDown: () => addDays(from, 7),
      Home: () => startOfWeek(from, weekStart),
      End: () => addDays(startOfWeek(from, weekStart), 6),
      PageUp: () => addMonths(from, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(from, event.shiftKey ? 12 : 1),
    };
    const to = moves[event.key];
    if (!to) return;
    event.preventDefault();
    calendar.move(to());
  };

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "calendar-grid",
        role: "grid",
        "aria-labelledby": titleId,
        "aria-readonly": calendar.readOnly || undefined,
        "aria-disabled": calendar.disabled || undefined,
        "aria-multiselectable": calendar.range || undefined,
        className: cn(calendarSlots.grid, className),
        onKeyDown: keys,
        children: (
          <>
            {/* biome-ignore lint/a11y/useSemanticElements: a grid of divs, so the weeks can slide */}
            {/* biome-ignore lint/a11y/useFocusableInteractive: the days take focus */}
            <div role="row" data-slot="calendar-weekdays" className={calendarSlots.weekdays}>
              {(weeks[0] as Date[]).map((date) => (
                // biome-ignore lint/a11y/useSemanticElements: see above
                // biome-ignore lint/a11y/useFocusableInteractive: a header takes no focus
                <span
                  key={date.getDay()}
                  role="columnheader"
                  data-slot="calendar-weekday"
                  className={calendarSlots.weekday}
                >
                  <span aria-hidden="true">{format.short.format(date)}</span>
                  <span className={calendarSlots.hidden}>{format.long.format(date)}</span>
                </span>
              ))}
            </div>
            {/* biome-ignore lint/a11y/useSemanticElements: see above */}
            <div
              // A new month is a new element, so it slides in.
              key={dayKey(month)}
              role="rowgroup"
              data-slot="calendar-weeks"
              data-direction={direction}
              className={calendarSlots.weeks}
            >
              {weeks.map((week) => (
                // biome-ignore lint/a11y/useSemanticElements: see above
                // biome-ignore lint/a11y/useFocusableInteractive: the days take focus
                <div
                  key={dayKey(week[0] as Date)}
                  role="row"
                  data-slot="calendar-week"
                  className={calendarSlots.week}
                >
                  {week.map((date) => {
                    const state = calendar.state(date, month);
                    const shown = !state.outside || calendar.outsideDays;
                    const band = calendar.band ? bandOf(state) : undefined;
                    return (
                      // biome-ignore lint/a11y/useSemanticElements: see above
                      // biome-ignore lint/a11y/useFocusableInteractive: the day in it takes focus
                      <span
                        key={dayKey(date)}
                        role="gridcell"
                        aria-selected={shown ? state.selected : undefined}
                        data-slot="calendar-cell"
                        data-band={band}
                        data-preview={band && calendar.band === "preview" ? "" : undefined}
                        // The band ends softly where the month does.
                        data-first={band && date.getDate() === 1 ? "" : undefined}
                        data-last={
                          band && date.getDate() === endOfMonth(date).getDate() ? "" : undefined
                        }
                        className={calendarSlots.cell}
                      >
                        {shown ? (children?.(state) ?? <CalendarDay day={state} />) : null}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
}

/** Which part of the range's band a day's cell draws. */
const bandOf = (state: CalendarDayState): "start" | "middle" | "end" | undefined => {
  if (state.rangeMiddle) return "middle";
  // A range of one day is its pill alone.
  if (state.rangeStart === state.rangeEnd) return undefined;
  return state.rangeStart ? "start" : "end";
};

export interface CalendarDayProps extends Omit<useRender.ComponentProps<"button">, "className"> {
  className?: string | undefined;
  /** The day, from the Grid's function. */
  day: CalendarDayState;
}

/** A day button. Its content is the number, or `renderDay`'s, or your children. */
export function CalendarDay({
  day: state,
  className,
  render,
  ref,
  children,
  ...props
}: CalendarDayProps): ReactElement {
  const calendar = useCalendar();
  const { date } = state;
  const tab = !state.outside && sameDay(date, calendar.tabbable);
  const flag = (on: boolean) => (on ? "" : undefined);
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: mergeProps<"button">(
      {
        type: "button",
        "data-slot": "calendar-day",
        "data-today": flag(state.today),
        "data-selected": flag(state.selected),
        "data-range-start": flag(state.rangeStart),
        "data-range-middle": flag(state.rangeMiddle),
        "data-range-end": flag(state.rangeEnd),
        "data-preview": flag(state.preview),
        "data-outside": flag(state.outside),
        "data-disabled": flag(state.disabled),
        className: cn(calendarSlots.day, className),
        "aria-label": calendar.labels.day?.(date, state.fullText) ?? state.fullText,
        "aria-current": state.today ? "date" : undefined,
        "aria-disabled": state.disabled || undefined,
        disabled: calendar.disabled,
        tabIndex: tab ? 0 : -1,
        onClick: (event) => calendar.press(date, event.nativeEvent),
        onFocus: () => {
          if (!state.outside) calendar.focused(date);
        },
        onPointerEnter: (event) => {
          if (event.pointerType === "mouse" && !state.disabled) calendar.hover(date);
        },
        children: children ?? calendar.renderDay?.(state) ?? state.text,
      } as useRender.ElementProps<"button">,
      props,
    ),
  });
}

export declare namespace CalendarRoot {
  type Props = CalendarRootProps;
  type ChangeEventDetails = CalendarChangeEventDetails;
  type Labels = CalendarLabels;
}
export declare namespace CalendarPrevious {
  type Props = CalendarNavProps;
}
export declare namespace CalendarNext {
  type Props = CalendarNavProps;
}
export declare namespace CalendarMonth {
  type Props = CalendarMonthProps;
}
export declare namespace CalendarTitle {
  type Props = CalendarTitleProps;
}
export declare namespace CalendarGrid {
  type Props = CalendarGridProps;
}
export declare namespace CalendarDay {
  type Props = CalendarDayProps;
  type State = CalendarDayState;
}
