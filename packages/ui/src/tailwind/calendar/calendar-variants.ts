// Generated from components/calendar by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of calendar-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css, Button's (the header's buttons), and from the bridge (tailwind.css) the
// ow-calendar-slide and ow-calendar-fade keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type CalendarSize = "sm" | "md" | "lg";

export interface CalendarVariantProps {
  /** Day cells of 32, 40, or 48px. @default "md" */
  size?: CalendarSize | undefined;
}

// --_cell is a day's side, Button's height for the size.
const root = [
  // The theme tokens it reads.
  "[--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_hover:var(--ow-hover)]",
  "[--_accent:var(--ow-accent)] [--_on-accent:var(--ow-on-accent)] [--_focus:var(--ow-focus)]",
  "[--_band:color-mix(in_oklab,var(--ow-accent)_14%,transparent)]",
  // More contrast asked for: a deeper band.
  "contrast-more:[--_band:color-mix(in_oklab,var(--ow-accent)_30%,transparent)]",
  "group/ow-calendar relative inline-flex flex-wrap items-start gap-[16px] text-(color:--_fg) tabular-nums",
  // Two months side by side, or one month wide when they stack, so the buttons stay at its edges.
  "[--_two:calc(var(--_cell)*14_+_16px)]",
  "data-[months=2]:w-[clamp(var(--_cell)*7,(100%_-_var(--_two)_+_1px)*9999,var(--_two))]",
  // A disabled calendar is dimmed once.
  "data-disabled:opacity-50",
];

const rootStyles = cva(root, {
  variants: {
    size: {
      sm: "[--_cell:32px] text-[0.8125rem] leading-[1.25]",
      md: "[--_cell:40px] text-[0.875rem] leading-[1.25]",
      lg: "[--_cell:48px] text-[1rem] leading-[1.25]",
    },
  },
  defaultVariants: { size: "md" },
});

/** The root's classes. */
export function calendarVariants({ size }: CalendarVariantProps = {}): string {
  return cn(rootStyles({ size }));
}

// The header's buttons sit at the two ends of the titles. The chevrons point back and forth in
// time, so they turn around in right-to-left writing.
const nav = [
  "absolute top-0 [&_svg:dir(rtl)]:[scale:-1_1]",
  "group-data-disabled/ow-calendar:opacity-100",
];

// Between the two buttons, at their height.
const title = [
  "flex items-center justify-center h-(--_cell) px-(--_cell) font-semibold text-center",
];

const columns = "grid grid-cols-[repeat(7,var(--_cell))]";

const weekday = [
  "flex items-center justify-center h-[2em] text-(color:--_muted) text-[0.86em] font-medium",
];

// The month that arrives slides in from where it was; with reduced motion it fades in place.
const weeks = [
  "flex flex-col gap-[2px]",
  "data-direction:will-change-transform data-[direction=previous]:[--_from:-1]",
  "data-[direction=next]:[--_from:1] data-[direction=next]:rtl:[--_from:-1]",
  "data-[direction=previous]:rtl:[--_from:1]",
  "data-direction:animate-[ow-calendar-slide_var(--ow-spring-settle-duration)_var(--ow-spring-settle)]",
  "motion-reduce:data-direction:animate-[ow-calendar-fade_150ms_var(--ow-ease-out)]",
];

// The band behind a range: half a cell at each end, so it meets the pills, rounded off at the ends
// of a week and of the month.
const cell = [
  "relative isolate flex h-(--_cell)",
  "data-band:before:absolute data-band:before:inset-0 data-band:before:-z-1 data-band:before:content-['']",
  "data-band:before:bg-(color:--_band)",
  "data-[band=start]:before:start-[50%] data-[band=end]:before:end-[50%]",
  "data-preview:data-band:before:bg-[color-mix(in_oklab,var(--_accent)_8%,transparent)]",
  "data-band:first:before:rounded-s-[calc(var(--_cell)/2)]",
  "data-band:data-first:before:rounded-s-[calc(var(--_cell)/2)]",
  "data-band:last:before:rounded-e-[calc(var(--_cell)/2)]",
  "data-band:data-last:before:rounded-e-[calc(var(--_cell)/2)]",
  // The band is two lines in forced colors.
  "forced-colors:data-[band=middle]:before:border-y forced-colors:data-[band=middle]:before:border-[Highlight]",
];

const day = [
  // Box.
  "relative flex flex-1 flex-col items-center justify-center box-border min-w-0 m-0 p-0 border-0",
  "rounded-[calc(var(--_cell)/2)] bg-transparent",
  // Invisible until forced colors draw it.
  "outline-1 -outline-offset-1 outline-transparent",
  // Type.
  "text-(color:--_fg) data-outside:text-(color:--_muted)",
  "[font:inherit] cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent]",
  "pointer-fine:hover:not-data-disabled:not-data-selected:bg-(color:--_hover)",
  // Today: a ring in the accent; the previewed end has one too.
  "data-today:shadow-[inset_0_0_0_1.5px_var(--_accent)] data-today:font-semibold",
  "data-preview:data-range-start:shadow-[inset_0_0_0_1.5px_var(--_accent)]",
  "data-preview:data-range-end:shadow-[inset_0_0_0_1.5px_var(--_accent)]",
  // Chosen: the accent pill.
  "data-selected:not-data-range-middle:bg-(color:--_accent)",
  "data-selected:not-data-range-middle:shadow-none",
  "data-selected:not-data-range-middle:text-(color:--_on-accent)",
  "data-selected:not-data-range-middle:font-semibold",
  // A press sinks a day at once; nothing is left on its own layer at rest.
  "active:not-data-disabled:not-disabled:transform-[scale(calc(1_-_0.06_*_var(--ow-motion-scale)))]",
  "motion-reduce:active:not-data-disabled:not-disabled:transform-none",
  "focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-1",
  "focus-visible:outline-(color:--_focus)",
  "data-disabled:cursor-not-allowed",
  // A disabled calendar is dimmed once, at the root.
  "not-group-data-disabled/ow-calendar:data-disabled:opacity-40",
  "group-data-readonly/ow-calendar:cursor-default",
  // Forced colors.
  "forced-colors:data-today:outline-[CanvasText] forced-colors:data-today:-outline-offset-4",
  "forced-colors:data-selected:not-data-range-middle:bg-[Highlight]",
  "forced-colors:data-selected:not-data-range-middle:text-[HighlightText]",
  "forced-colors:data-selected:not-data-range-middle:forced-color-adjust-none",
  "forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-offset-1",
  "forced-colors:data-disabled:text-[GrayText]",
  "forced-colors:not-group-data-disabled/ow-calendar:data-disabled:opacity-100",
];

const hidden = "absolute size-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap";

/** The classes of the other parts. */
export const calendarSlots: Record<
  | "previous"
  | "next"
  | "month"
  | "title"
  | "grid"
  | "weekdays"
  | "weekday"
  | "weeks"
  | "week"
  | "cell"
  | "day"
  | "hidden"
  | "status",
  string
> = {
  previous: cn(nav.join(" "), "start-0"),
  next: cn(nav.join(" "), "end-0"),
  month: "flex flex-col gap-[4px] group-data-pending/ow-calendar:invisible",
  title: title.join(" "),
  grid: "flex flex-col gap-[2px]",
  weekdays: columns,
  weekday: weekday.join(" "),
  weeks: weeks.join(" "),
  week: columns,
  cell: cell.join(" "),
  day: day.join(" "),
  hidden,
  status: hidden,
};
