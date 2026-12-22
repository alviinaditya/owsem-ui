// Generated from components/date-range-picker by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import type { BaseUIChangeEventDetails } from "@base-ui/react/types";
import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { Button } from "../button/button";
import { CalendarRoot } from "../calendar/calendar";
import { changeDetails } from "../calendar/change-details";
import { type DateRange, dayKey, daysBetween, sameDay, toISODate } from "../calendar/dates";
import { DateFieldFrame } from "../date-picker/date-field";
import { type DatePickerLabels, type PickerProps, usePickerOpen } from "../date-picker/date-picker";
import { dateRangePickerSlots } from "./date-range-picker-variants";
import type { DateRangePreset } from "./presets";

export interface DateRangePickerLabels extends DatePickerLabels {
  /** The name of the group of preset buttons. @default "Presets" */
  presets?: string | undefined;
}

export type DateRangePickerChangeEventDetails = BaseUIChangeEventDetails<
  "day-press" | "preset-press" | "clear-press"
>;

export interface DateRangePickerRootProps extends PickerProps {
  value?: DateRange | undefined;
  defaultValue?: DateRange | undefined;
  /** When both ends are chosen, or the field is cleared, never for a start alone. */
  onValueChange?:
    | ((value: DateRange, details: DateRangePickerChangeEventDetails) => void)
    | undefined;
  /** Shortcuts beside the calendar; `dateRangePresets()` builds the common ones. */
  presets?: readonly DateRangePreset[] | undefined;
  /** The longest range, in days counting both ends. */
  maxDays?: number | undefined;
  /** Shown while no range is chosen. @default "Pick a date range" */
  placeholder?: ReactNode;
  labels?: DateRangePickerLabels | undefined;
}

const EMPTY: DateRange = { start: null, end: null };
const NO_LABELS: DateRangePickerLabels = {};
const NO_PRESETS: readonly DateRangePreset[] = [];
const MEDIUM: Intl.DateTimeFormatOptions = { dateStyle: "medium" };

interface Presets {
  items: readonly DateRangePreset[];
  value: DateRange;
  allowed: (range: DateRange) => boolean;
  choose: (range: DateRange, event: Event) => void;
  label: string;
}

const PresetsContext = createContext<Presets | null>(null);

// Two months from a tablet's width up; one on a phone.
const WIDE = "(min-width: 768px)";

/** Read when the popup is drawn, which is in the browser. */
function useWide(): boolean {
  const [wide, setWide] = useState(
    () => typeof window !== "undefined" && window.matchMedia(WIDE).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const change = () => setWide(query.matches);
    change();
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return wide;
}

export interface DateRangePickerPresetsProps
  extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

function presetsOf(
  items: readonly DateRangePreset[],
  value: DateRange,
  allowed: Presets["allowed"],
  labels: DateRangePickerLabels,
  choose: Presets["choose"],
): Presets {
  return { items, value, allowed, choose, label: labels.presets ?? "Presets" };
}

/** The preset buttons; it draws nothing without `presets`. */
export function DateRangePickerPresets({
  className,
  render,
  ref,
  children,
  ...props
}: DateRangePickerPresetsProps): ReactElement | null {
  const presets = useContext(PresetsContext);
  if (!presets) throw new Error("DateRangePicker.Presets must be inside DateRangePicker.Root.");
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "date-range-picker-presets",
        role: "group",
        "aria-label": presets.label,
        className: cn(dateRangePickerSlots.presets, className),
        children:
          children ??
          presets.items.map((preset) => {
            const range = typeof preset.range === "function" ? preset.range() : preset.range;
            const current =
              sameDay(range.start, presets.value.start) && sameDay(range.end, presets.value.end);
            return (
              <Button
                key={preset.label}
                data-slot="date-range-picker-preset"
                variant={current ? "secondary" : "ghost"}
                soft={current}
                size="sm"
                aria-pressed={current}
                className={dateRangePickerSlots.preset}
                disabled={!presets.allowed(range)}
                focusableWhenDisabled
                onClick={(event) => presets.choose(range, event.nativeEvent)}
              >
                {preset.label}
              </Button>
            );
          }),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
  return presets.items.length > 0 || children ? element : null;
}

interface CalendarContent {
  render: (months: 1 | 2) => ReactNode;
  months: 1 | 2 | undefined;
}

/** The calendar, with two months on a wide screen. */
function PickerCalendar({ render, months }: CalendarContent): ReactNode {
  const wide = useWide();
  return render(months ?? (wide ? 2 : 1));
}

/**
 * A field that opens a calendar for a range, with presets. The first day chosen is the start, the
 * second the end (swapped when earlier), and the popover closes. Without children it draws a
 * Trigger, the Clear button when `clearable`, and the Popup.
 */
export function DateRangePickerRoot(props: DateRangePickerRootProps): ReactElement {
  const {
    value: valueProp,
    defaultValue = EMPTY,
    onValueChange,
    presets = NO_PRESETS,
    maxDays,
    placeholder = "Pick a date range",
    labels = NO_LABELS,
    name,
    disabled = false,
    readOnly = false,
    required = false,
    size = "md",
    clearable = false,
    format = MEDIUM,
    open,
    defaultOpen,
    onOpenChange,
    min,
    max,
    isDateDisabled,
    locale = "en-US",
    weekStartsOn,
    month,
    defaultMonth,
    onMonthChange,
    numberOfMonths,
    showOutsideDays,
    renderDay,
    ...root
  } = props;
  const [own, setOwn] = useState<DateRange>(defaultValue);
  const value = valueProp ?? own;
  // The start chosen since the popover opened, until the end is.
  const [draft, setDraft] = useState<DateRange | null>(null);
  const popover = usePickerOpen({ open, defaultOpen, onOpenChange, readOnly });
  if (!popover.opened && draft) setDraft(null);

  const commit = (next: DateRange, details: DateRangePickerChangeEventDetails): boolean => {
    onValueChange?.(next, details);
    if (details.isCanceled) return false;
    if (valueProp === undefined) setOwn(next);
    return true;
  };

  const allowed = ({ start, end }: DateRange) =>
    !!start &&
    !!end &&
    (!min || dayKey(start) >= dayKey(min)) &&
    (!max || dayKey(end) <= dayKey(max)) &&
    (!maxDays || daysBetween(start, end) < maxDays);

  const formatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { calendar: "gregory", ...format }),
    [locale, format],
  );
  const { start, end } = value;
  const text =
    start && end
      ? formatter.formatRange(start, end)
      : start
        ? `${formatter.format(start)} –`
        : null;
  // The Field's value is the ISO 8601 interval, once both ends are there.
  const interval = start && end ? `${toISODate(start)}/${toISODate(end)}` : "";

  const calendar = (months: 1 | 2) => (
    <CalendarRoot
      mode="range"
      size={size}
      min={min}
      max={max}
      maxDays={maxDays}
      isDateDisabled={isDateDisabled}
      locale={locale}
      weekStartsOn={weekStartsOn}
      month={month}
      defaultMonth={defaultMonth}
      onMonthChange={onMonthChange}
      numberOfMonths={months}
      showOutsideDays={showOutsideDays}
      renderDay={renderDay}
      labels={labels}
      value={draft ?? value}
      onValueChange={(next, details) => {
        if (!next.end) {
          setDraft(next);
          return;
        }
        if (commit(next, changeDetails("day-press", details.event))) popover.close();
        else details.cancel();
      }}
    />
  );

  const shortcuts = presetsOf(presets, value, allowed, labels, (range, event) => {
    if (allowed(range) && commit(range, changeDetails("preset-press", event))) popover.close();
  });

  return (
    <PresetsContext value={shortcuts}>
      <DateFieldFrame
        popover={popover.popover}
        clearable={clearable}
        root={root}
        field={{
          slot: "date-range-picker",
          size,
          text,
          placeholder,
          serialized: interval,
          submitted: false,
          extra: [
            ["-start", start ? toISODate(start) : ""],
            ["-end", end ? toISODate(end) : ""],
          ],
          name,
          disabled,
          readOnly,
          required,
          filled: !!(start || end),
          clear: (event) => {
            commit(EMPTY, changeDetails("clear-press", event));
          },
          clearLabel: labels.clear ?? "Clear dates",
          dialogLabel: labels.dialog ?? "Choose date range",
          calendar: <PickerCalendar render={calendar} months={numberOfMonths} />,
          content: (
            <div data-slot="date-range-picker-panel" className={dateRangePickerSlots.panel}>
              <DateRangePickerPresets />
              <PickerCalendar render={calendar} months={numberOfMonths} />
            </div>
          ),
        }}
      />
    </PresetsContext>
  );
}

export declare namespace DateRangePickerRoot {
  type Props = DateRangePickerRootProps;
  type ChangeEventDetails = DateRangePickerChangeEventDetails;
  type Labels = DateRangePickerLabels;
}
