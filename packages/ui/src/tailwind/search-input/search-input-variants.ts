// Generated from components/search-input by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of search-input-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, and Input's, Button's, and Kbd's twins, which draw the field,
// the clear button, and the key.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type SearchInputSize = "sm" | "md" | "lg";

export interface SearchInputVariantProps {
  /** Input's sizes: 32, 40, or 48 px tall. @default "md" */
  size?: SearchInputSize | undefined;
}

// Input's font and --py for the size, so the root measures the field as Input does.
const sizeStyles = {
  sm: "[--py:0.6058em] text-[0.8125rem] leading-[1.25]",
  md: "[--py:0.8036em] text-[0.875rem] leading-[1.25]",
  lg: "[--py:0.875em] text-[1rem] leading-[1.25]",
};

// Places the end part over the Input's end. The field's height, the clear button's side (that less
// 4px each way), and the room the end part takes; the component writes the hint's own width there.
const root = [
  "group/ow-search-input relative flex w-full min-w-0",
  "[--_field:calc(2_*_max(var(--py),calc((24px_-_1lh)_/_2))_+_1lh)] [--_square:calc(var(--_field)_-_8px)]",
  "[--_end:calc(4px_+_var(--_square))] [--_hint-chars:1]",
  // A hint's room before it is measured: the key's padding and its characters, at least one key.
  "data-hinted:[--_end:calc(0.5em_+_(var(--_field)_-_1.125em)_/_2_+_max(1.3125em,calc(0.6em_+_var(--_hint-chars)_*_0.38em)))]",
];

const rootStyles = cva(root, {
  variants: { size: sizeStyles },
  defaultVariants: { size: "md" },
});

/** The root's classes: it holds the Input and places the clear button or the hint over its end. */
export function searchInputVariants({ size }: SearchInputVariantProps = {}): string {
  return cn(rootStyles({ size }));
}

// Merged into Input's classes: the text always stops short of the end part (through Input's --_pe,
// so a pe-* of yours still wins); no native look or clear button; and the tint deepens while the
// pointer is anywhere on the root.
const input = [
  "[--_pe:var(--_end)] appearance-none",
  "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
  "pointer-fine:group-hover/ow-search-input:not-data-disabled:not-disabled:not-ow-input-readonly:not-ow-input-invalid:[--_bg:color-mix(in_oklab,var(--ow-fg)_9%,transparent)]",
];

// Merged into IconButton's classes: a flat square inset 4px, in the field's font, so --py makes it
// exactly the square; the radius is the field's less that inset. Muted until hovered.
const clear = [
  "absolute top-[4px] end-[4px] text-[length:inherit] [--py:calc((var(--_square)_-_1lh)_/_2)]",
  "rounded-[max(0px,calc(var(--ow-radius)_-_4px))]",
  "not-data-disabled:not-disabled:text-(color:--ow-muted)",
  "pointer-fine:hover:not-data-disabled:not-disabled:text-(color:--ow-fg)",
];

// The key, as far from the end as from the top and bottom (a Kbd is 1.125em tall in the field's
// font); the text stops 0.5em before it. Clicks pass to the input.
const hint = [
  "absolute inset-y-0 end-0 flex items-center pointer-events-none",
  "ps-[0.5em] pe-[calc((var(--_field)_-_1.125em)_/_2)]",
];

/**
 * The classes of the inner parts. The input is an Input, the clear button an IconButton, and the
 * hint holds a Kbd, so each also carries that component's own classes.
 */
export const searchInputSlots: Record<"input" | "clear" | "hint", string> = {
  input: input.join(" "),
  clear: clear.join(" "),
  hint: hint.join(" "),
};
