// Generated from components/numpad by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of numpad-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-numpad keyframes.

import { cn } from "../lib/cn";

export type NumpadSize = "sm" | "md" | "lg";

export interface NumpadVariantProps {
  /** Keys 48, 56, or 64 px tall. @default "md" */
  size?: NumpadSize | undefined;
}

// A keypad stretched across a page is hard to hit, so it has a widest size.
const root = [
  "group/ow-numpad relative box-border flex w-full max-w-[20em] min-w-0 flex-col gap-[0.75em]",
  "text-(color:--ow-fg)",
];

const sizeClass: Record<NumpadSize, string> = {
  sm: "[--_key:3rem] [--_key-font:1.25rem] text-[0.8125rem] leading-[1.25]",
  md: "[--_key:3.5rem] [--_key-font:1.375rem] text-[0.875rem] leading-[1.25]",
  lg: "[--_key:4rem] [--_key-font:1.5rem] text-[1rem] leading-[1.25]",
};

/** The root's classes. */
export function numpadVariants({ size = "md" }: NumpadVariantProps = {}): string {
  return cn(root.join(" "), sizeClass[size]);
}

// What a form submits and the Field validates.
const input = [
  "absolute bottom-0 start-[50%] size-px m-0 p-0 border-0 opacity-0 pointer-events-none",
];

// A total: large, tabular, from the end edge. A value too long for the line wraps, never cut.
const display = [
  "relative m-0 box-border block min-h-[1.25em] min-w-0 px-[0.25em] text-end text-[2em] leading-[1.25]",
  "font-semibold tabular-nums [overflow-wrap:anywhere] data-mask:grid data-mask:place-items-center",
  "data-disabled:opacity-50 group-data-invalid/ow-numpad:text-(color:--ow-critical)",
  // The shake; data-armed is set while valid (core/shake.ts).
  "group-data-invalid/ow-numpad:group-data-armed/ow-numpad:will-change-transform",
  "group-data-invalid/ow-numpad:group-data-armed/ow-numpad:animate-[ow-numpad-shake_320ms_var(--ow-ease-out)]",
  "group-data-invalid/ow-numpad:group-data-armed/ow-numpad:motion-reduce:animate-[ow-numpad-blink_160ms_var(--ow-ease-out)]",
];

// An empty invalid one is critical too: a required amount is invalid while it shows its zero.
const value = [
  "in-data-empty:text-(color:--ow-muted)",
  "group-data-invalid/ow-numpad:in-data-empty:text-(color:--ow-critical)",
];

// Fills from the left in any page, as the keys read.
const dots = ["flex flex-wrap justify-center gap-[0.5em] [direction:ltr]"];

// A ring while empty, solid once typed: drawn with borders, which forced colors keep.
const dot = [
  "box-border size-[0.5em] rounded-[50%] border-2 border-solid border-(color:--ow-muted)",
  "data-filled:border-[0.25em] data-filled:border-current",
  "group-data-invalid/ow-numpad:border-(color:--ow-critical)",
];

// The count a masked value is read as.
const label = ["absolute -m-px h-px w-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap"];

// Left to right in any page: 1 2 3, as on a phone and a PIN pad.
const keys = ["grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[0.5em] [direction:ltr]"];

// On a Button: these replace its padding and font size, and add the height (a minimum, so a key can span rows).
const key = [
  "min-h-(--_key) min-w-0 p-0 text-[length:var(--_key-font)] leading-[1.25] tabular-nums select-none",
  // Read only: it keeps its look, and a pointer does nothing to it.
  "data-readonly:pointer-events-none",
  // An icon centers on the key, not on the text's baseline.
  "[&_svg]:block",
];

const quietKey = ["text-(color:--ow-muted)"];

export const numpadSlots: Record<
  "input" | "display" | "value" | "dots" | "dot" | "label" | "keys" | "key" | "quietKey",
  string
> = {
  input: input.join(" "),
  display: display.join(" "),
  value: value.join(" "),
  dots: dots.join(" "),
  dot: dot.join(" "),
  label: label.join(" "),
  keys: keys.join(" "),
  key: key.join(" "),
  quietKey: quietKey.join(" "),
};
