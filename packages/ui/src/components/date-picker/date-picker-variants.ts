// No "use client": a Date Picker's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type DatePickerSize = "sm" | "md" | "lg";

export interface DatePickerVariantProps {
  /** Input's sizes: the field is 32, 40, or 48px tall. @default "md" */
  size?: DatePickerSize | undefined;
}

const triggerSizeClass: Record<DatePickerSize, string> = {
  sm: "ow-date-picker__trigger--sm",
  md: "ow-date-picker__trigger--md",
  lg: "ow-date-picker__trigger--lg",
};

/** The trigger's classes. */
export function datePickerTriggerVariants({ size = "md" }: DatePickerVariantProps = {}): string {
  return cn("ow-date-picker__trigger", triggerSizeClass[size]);
}

/** The classes of the other parts. */
export const datePickerSlots = {
  root: "ow-date-picker",
  icon: "ow-date-picker__icon",
  value: "ow-date-picker__value",
  input: "ow-date-picker__input",
  clear: "ow-date-picker__clear",
  popup: "ow-date-picker__popup",
} as const;
