// No "use client": a Calendar's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type CalendarSize = "sm" | "md" | "lg";

export interface CalendarVariantProps {
  /** Day cells of 32, 40, or 48px. @default "md" */
  size?: CalendarSize | undefined;
}

const sizeClass: Record<CalendarSize, string> = {
  sm: "ow-calendar--sm",
  md: "ow-calendar--md",
  lg: "ow-calendar--lg",
};

/** The root's classes. */
export function calendarVariants({ size = "md" }: CalendarVariantProps = {}): string {
  return cn("ow-calendar", sizeClass[size]);
}

/** The classes of the other parts. */
export const calendarSlots = {
  previous: "ow-calendar__previous",
  next: "ow-calendar__next",
  month: "ow-calendar__month",
  title: "ow-calendar__title",
  grid: "ow-calendar__grid",
  weekdays: "ow-calendar__weekdays",
  weekday: "ow-calendar__weekday",
  weeks: "ow-calendar__weeks",
  week: "ow-calendar__week",
  cell: "ow-calendar__cell",
  day: "ow-calendar__day",
  hidden: "ow-calendar__hidden",
  status: "ow-calendar__status",
} as const;
