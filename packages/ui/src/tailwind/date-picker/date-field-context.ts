// Generated from components/date-picker by scripts/build-tailwind.ts; do not edit.
// The state Date Picker's and Date Range Picker's parts read, which their roots give.

import { type Context, createContext, type ReactNode, type RefObject, useContext } from "react";
import type { CalendarSize } from "../calendar/calendar-variants";

export interface DateField {
  /** The data-slot prefix. */
  slot: "date-picker" | "date-range-picker";
  size: CalendarSize;
  /** The value as the trigger shows it; `null` shows the placeholder. */
  text: string | null;
  placeholder: ReactNode;
  /** The Field's value: empty until the picker's value is complete. */
  serialized: string;
  /** The names the value is submitted under: none for a range, whose ends have their own. */
  submitted: boolean;
  /** Hidden inputs besides, as `[name suffix, value]`. */
  extra: readonly (readonly [string, string])[];
  name: string | undefined;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  /** Something to clear. */
  filled: boolean;
  clear: (event: Event) => void;
  clearLabel: string;
  dialogLabel: string;
  /** The calendar, wired to the value. */
  calendar: ReactNode;
  /** What the popup holds when it has no children; the calendar when left out. */
  content?: ReactNode;
  trigger: RefObject<HTMLButtonElement | null>;
}

export const DateFieldContext: Context<DateField | null> = createContext<DateField | null>(null);

export function useDateField(): DateField {
  const context = useContext(DateFieldContext);
  if (!context) throw new Error("Date picker parts must be inside their Root.");
  return context;
}
