// Generated from components/date-picker by scripts/build-tailwind.ts; do not edit.
"use client";

import type { BaseUIChangeEventDetails } from "@base-ui/react/types";
import { type ReactElement, type ReactNode, useMemo, useRef, useState } from "react";
import { type CalendarLabels, CalendarRoot, type CalendarRootProps } from "../calendar/calendar";
import type { CalendarSize } from "../calendar/calendar-variants";
import { changeDetails } from "../calendar/change-details";
import { toISODate } from "../calendar/dates";
import type { PopoverRootProps } from "../popover/popover";
import { DateFieldFrame, type DateFieldRootProps } from "./date-field";

export interface DatePickerLabels extends CalendarLabels {
  /** The clear button's name. @default "Clear date" */
  clear?: string | undefined;
  /** The popover's name. @default "Choose date" */
  dialog?: string | undefined;
}

export type DatePickerChangeEventDetails = BaseUIChangeEventDetails<"day-press" | "clear-press">;

/** What the pickers pass on to their calendar. */
export type PickerCalendarProps = Pick<
  CalendarRootProps,
  | "min"
  | "max"
  | "isDateDisabled"
  | "locale"
  | "weekStartsOn"
  | "month"
  | "defaultMonth"
  | "onMonthChange"
  | "numberOfMonths"
  | "showOutsideDays"
  | "renderDay"
>;

export interface PickerProps extends DateFieldRootProps, PickerCalendarProps {
  /** Submits the value with a form. */
  name?: string | undefined;
  disabled?: boolean | undefined;
  /** Shows the value, but the popover does not open. */
  readOnly?: boolean | undefined;
  /** A form cannot be submitted without a value. */
  required?: boolean | undefined;
  /** @default "md" */
  size?: CalendarSize | undefined;
  /** Adds a clear button while there is a value. @default false */
  clearable?: boolean | undefined;
  /** How the trigger writes a date. @default { dateStyle: "medium" } */
  format?: Intl.DateTimeFormatOptions | undefined;
  /** Whether the popover is open, controlled. */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: PopoverRootProps["onOpenChange"];
}

const NO_LABELS: DatePickerLabels = {};
const MEDIUM: Intl.DateTimeFormatOptions = { dateStyle: "medium" };

export interface DatePickerRootProps extends PickerProps {
  value?: Date | null | undefined;
  defaultValue?: Date | null | undefined;
  onValueChange?: ((value: Date | null, details: DatePickerChangeEventDetails) => void) | undefined;
  /** Shown while no date is chosen. @default "Pick a date" */
  placeholder?: ReactNode;
  labels?: DatePickerLabels | undefined;
}

interface PickerOpen {
  opened: boolean;
  close: () => void;
  popover: Pick<PopoverRootProps, "open" | "onOpenChange" | "actionsRef">;
}

/** The popover's open state, which a choice closes and a read-only field keeps shut. */
export function usePickerOpen({
  open,
  defaultOpen = false,
  onOpenChange,
  readOnly,
}: PickerProps): PickerOpen {
  const [own, setOwn] = useState(defaultOpen);
  const actions = useRef<{ unmount: () => void; close: () => void } | null>(null);
  const opened = (open ?? own) && !readOnly;
  return {
    opened,
    close: () => actions.current?.close(),
    popover: {
      open: opened,
      actionsRef: actions,
      onOpenChange: ((next, details) => {
        if (next && readOnly) {
          details.cancel();
          return;
        }
        onOpenChange?.(next, details);
        if (!details.isCanceled) setOwn(next);
      }) satisfies PopoverRootProps["onOpenChange"],
    },
  };
}

/**
 * A field that opens a calendar in a popover. Without children it draws a Trigger, the Clear
 * button when `clearable`, and the Popup. A date is chosen, not typed.
 */
export function DatePickerRoot(props: DatePickerRootProps): ReactElement {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    placeholder = "Pick a date",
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
  const [own, setOwn] = useState<Date | null>(defaultValue);
  const value = valueProp === undefined ? own : valueProp;
  const popover = usePickerOpen({ open, defaultOpen, onOpenChange, readOnly });

  const commit = (next: Date | null, details: DatePickerChangeEventDetails): boolean => {
    onValueChange?.(next, details);
    if (details.isCanceled) return false;
    if (valueProp === undefined) setOwn(next);
    return true;
  };

  const iso = value ? toISODate(value) : "";
  const formatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { calendar: "gregory", ...format }),
    [locale, format],
  );

  return (
    <DateFieldFrame
      popover={popover.popover}
      clearable={clearable}
      root={root}
      field={{
        slot: "date-picker",
        size,
        text: value ? formatter.format(value) : null,
        placeholder,
        serialized: iso,
        submitted: true,
        extra: [],
        name,
        disabled,
        readOnly,
        required,
        filled: !!value,
        clear: (event) => {
          commit(null, changeDetails("clear-press", event));
        },
        clearLabel: labels.clear ?? "Clear date",
        dialogLabel: labels.dialog ?? "Choose date",
        calendar: (
          <CalendarRoot
            size={size}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            locale={locale}
            weekStartsOn={weekStartsOn}
            month={month}
            defaultMonth={defaultMonth}
            onMonthChange={onMonthChange}
            numberOfMonths={numberOfMonths}
            showOutsideDays={showOutsideDays}
            renderDay={renderDay}
            labels={labels}
            value={value}
            onValueChange={(next, details) => {
              const own = changeDetails("day-press", details.event);
              if (commit(next, own)) popover.close();
              else details.cancel();
            }}
          />
        ),
      }}
    />
  );
}

export declare namespace DatePickerRoot {
  type Props = DatePickerRootProps;
  type ChangeEventDetails = DatePickerChangeEventDetails;
  type Labels = DatePickerLabels;
}
