// Generated from components/date-picker by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of date-picker-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, Popover's and Calendar's, and from the bridge (tailwind.css) the
// ow-input-invalid variant and the ow-date-picker-shake and ow-date-picker-blink keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type DatePickerSize = "sm" | "md" | "lg";

export interface DatePickerVariantProps {
  /** Input's sizes: the field is 32, 40, or 48px tall. @default "md" */
  size?: DatePickerSize | undefined;
}

// Select's trigger: a tint of the text color with no edge or shadow, as tall as a Button, wide
// enough for a long date. The block padding never drops a target below 24px.
const trigger = [
  // The theme tokens it reads.
  "[--_bg:color-mix(in_oklab,var(--ow-fg)_6%,transparent)] [--_fg:var(--ow-fg)]",
  "[--_focus:var(--ow-focus)] [--_critical:var(--ow-critical)]",
  "[--_py:max(var(--py),(24px_-_1lh)_/_2)] [--px:calc(var(--_py)_+_(1lh_-_1cap)_/_2)]",
  "[--icon:calc(1em_+_2px)]",
  // Box.
  "inline-flex flex-1 items-center gap-[0.5em] box-border min-w-[min(100%,13em)] m-0",
  "py-(--_py) ps-(--px) pe-(--px) border-0 rounded-(--ow-radius) bg-(color:--_bg) align-middle",
  // Room for the clear button, there or not.
  "group-data-clearable/ow-date-picker:pe-[calc(1.5lh_+_var(--px)_+_8px)]",
  "group-has-[>[data-slot$=-clear]]/ow-date-picker:pe-[calc(1.5lh_+_var(--px)_+_8px)]",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  // Type.
  "text-(color:--_fg) font-[family-name:inherit] font-[weight:inherit] tabular-nums text-start",
  "cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent]",
  // The tint deepens on hover and while open, and turns critical when invalid.
  "pointer-fine:hover:not-data-disabled:not-disabled:not-data-readonly:not-ow-input-invalid:[--_bg:color-mix(in_oklab,var(--ow-fg)_9%,transparent)]",
  "data-popup-open:not-ow-input-invalid:[--_bg:color-mix(in_oklab,var(--ow-fg)_9%,transparent)]",
  "ow-input-invalid:[--_bg:color-mix(in_oklab,var(--_critical)_14%,transparent)]",
  // Rejects once when it becomes invalid, as Input does (core/shake.ts).
  "ow-input-invalid:data-armed:not-data-[shake=off]:will-change-transform",
  "ow-input-invalid:data-armed:not-data-[shake=off]:animate-[ow-date-picker-shake_320ms_var(--ow-ease-out)]",
  "motion-reduce:ow-input-invalid:data-armed:not-data-[shake=off]:animate-[ow-date-picker-blink_160ms_var(--ow-ease-out)]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--_focus)",
  "data-readonly:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-50",
  // More contrast asked for: the edge comes back.
  "contrast-more:shadow-[inset_0_0_0_1px_var(--ow-edge)]",
  // Forced colors.
  "forced-colors:focus-visible:outline-[Highlight]",
  "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
  "forced-colors:ow-input-invalid:outline-2 forced-colors:ow-input-invalid:-outline-offset-2",
];

const triggerStyles = cva(trigger, {
  variants: {
    size: {
      sm: "[--py:0.6058em] text-[0.8125rem] leading-[1.25]",
      md: "[--py:0.8036em] text-[0.875rem] leading-[1.25]",
      lg: "[--py:0.875em] text-[1rem] leading-[1.25]",
    },
  },
  defaultVariants: { size: "md" },
});

/** The trigger's classes. */
export function datePickerTriggerVariants({ size }: DatePickerVariantProps = {}): string {
  return cn(triggerStyles({ size }));
}

const icon = [
  "inline-flex flex-none size-(--icon) ms-[calc((1cap_-_var(--icon))_/_2)] text-(color:--ow-muted)",
  "[&>:where(svg)]:size-full",
];

const value = [
  "block flex-auto min-w-0 min-h-[1lh] overflow-hidden text-ellipsis whitespace-nowrap",
  "data-placeholder:text-(color:--ow-muted)",
];

// Under the field, where the browser points its own "required" message.
const input = [
  "absolute bottom-0 start-[50%] size-px m-0 p-0 border-0 opacity-0 pointer-events-none",
];

// Over the field's end, a little inside it, and never under 24px.
// A disabled field, its own or the Field's, has nothing to clear.
const clear = [
  "absolute top-0 bottom-0 end-[4px] my-auto [--py:0.3em]",
  "group-has-[>[data-slot$=-trigger][data-disabled]]/ow-date-picker:hidden",
];

const popup = ["max-h-(--available-height) overflow-auto overscroll-contain p-[12px]"];

/** The classes of the other parts. */
export const datePickerSlots: Record<
  "root" | "icon" | "value" | "input" | "clear" | "popup",
  string
> = {
  root: "group/ow-date-picker relative inline-flex max-w-full",
  icon: icon.join(" "),
  value: value.join(" "),
  input: input.join(" "),
  clear: clear.join(" "),
  popup: popup.join(" "),
};
