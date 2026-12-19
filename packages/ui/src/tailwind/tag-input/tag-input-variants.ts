// Generated from components/tag-input by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of tag-input-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-input-shake and
// ow-input-blink keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type TagInputSize = "sm" | "md" | "lg";

export interface TagInputVariantProps {
  /** Input's sizes: the field is 32, 40, or 48 px tall on one line. @default "md" */
  size?: TagInputSize | undefined;
}

// The field, drawn as Input is: a 6% tint of the text color, 9% on hover, a ring while anything in
// it has keyboard focus, critical when invalid (and one shake), dim when disabled. As tall as an
// Input of the size on one line; it grows by rows as the chips wrap.
const root = [
  // The theme tokens it reads.
  "[--_bg:color-mix(in_oklab,var(--ow-fg)_6%,transparent)] [--_fg:var(--ow-fg)]",
  "[--_focus:var(--ow-focus)] [--_radius:var(--ow-radius)]",
  "[--_py:max(var(--py),(24px_-_1lh)_/_2)] [--px:calc(var(--_py)_+_(1lh_-_1cap)_/_2)]",
  "[--_inset:4px]",
  // Input's height; a row inside is that less the inset on both sides.
  "[--_height:calc(2_*_var(--_py)_+_1lh)] [--_row:calc(var(--_height)_-_2_*_var(--_inset))]",
  // 24px in sm and md, 32px in lg: a remove target never under 24px (WCAG 2.5.8).
  "[--_chip:max(24px,var(--_row)_-_8px)] [--_chip-radius:max(0px,var(--_radius)_-_var(--_inset))]",
  // Box.
  "relative flex flex-wrap items-center gap-[4px] box-border w-full min-w-0 min-h-(--_height) p-(--_inset)",
  "rounded-(--_radius) bg-(color:--_bg) text-(color:--_fg) cursor-text",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  // The tint deepens on hover, and turns critical when invalid.
  "pointer-fine:hover:not-data-disabled:not-data-readonly:not-data-invalid:[--_bg:color-mix(in_oklab,var(--ow-fg)_9%,transparent)]",
  "data-invalid:[--_bg:color-mix(in_oklab,var(--ow-critical)_14%,transparent)]",
  // Rejects once when it becomes invalid, as Input does (its keyframes). data-armed is set once it
  // has been valid, so a field invalid from the start stays still.
  "data-invalid:data-armed:not-data-[shake=off]:will-change-transform",
  "data-invalid:data-armed:not-data-[shake=off]:animate-[ow-input-shake_320ms_var(--ow-ease-out)]",
  "motion-reduce:data-invalid:data-armed:not-data-[shake=off]:animate-[ow-input-blink_160ms_var(--ow-ease-out)]",
  // The ring is the field's, while the input or a chip has keyboard focus.
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
  "has-[:focus-visible]:outline-(color:--_focus)",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  // More contrast asked for: the edge comes back at 3:1.
  "contrast-more:shadow-[inset_0_0_0_1px_var(--ow-edge)]",
  // The transparent outline is the edge; invalid thickens it, since its color is gone.
  "forced-colors:data-invalid:outline-2 forced-colors:data-invalid:-outline-offset-2",
  "forced-colors:has-[:focus-visible]:outline-[Highlight] forced-colors:has-[:focus-visible]:outline-offset-2",
  "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
];

const sizes = {
  sm: "[--py:0.6058em] text-[0.8125rem] leading-[1.25]",
  md: "[--py:0.8036em] text-[0.875rem] leading-[1.25]",
  lg: "[--py:0.875em] text-[1rem] leading-[1.25]",
};

const rootStyles = cva(root, {
  variants: { size: sizes },
  defaultVariants: { size: "md" },
});

/** The field's classes: the root, which holds the chips and the text input. */
export function tagInputVariants({ size }: TagInputVariantProps = {}): string {
  return cn(rootStyles({ size }));
}

// The input's row of the grid takes what is left of the field's row, then wraps.
const entry = ["flex flex-[1_1_5em] min-w-[5em]"];
const entryCell = ["flex flex-[1_1_0] min-w-0"];

// The field draws the box, so the input is bare, as wide as its row.
const input = [
  "[--_muted:var(--ow-muted)] flex-[1_1_0] box-border min-w-0 h-(--_row) m-0",
  "py-0 px-[calc(var(--px)_-_var(--_inset))] border-0 bg-transparent text-inherit",
  "font-[family-name:inherit] font-[weight:inherit] text-ellipsis outline-none",
  "placeholder:text-(color:--_muted) placeholder:opacity-100",
  "disabled:cursor-not-allowed disabled:caret-transparent",
];

// A pill on the field: the raised fill with the surface shadow, the remove button at its end. It
// takes the accent tint with focus and shakes when typed again. New, its text is there at once while
// its fill, shadow, and remove button fade in; removed, it goes at once.
const chip = [
  "[--_bg:var(--ow-raised-bg)] [--_fg:var(--ow-fg)]",
  "inline-flex items-center box-border min-w-0 max-w-full h-(--_chip) px-[0.75em]",
  "has-[[data-slot=tag-input-chip-remove]]:pe-0",
  "rounded-(--_chip-radius) bg-(color:--_bg) shadow-(shadow:--ow-surface-shadow)",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  "text-(color:--_fg) whitespace-nowrap cursor-default",
  "focus:[--_bg:color-mix(in_oklab,var(--ow-accent)_14%,var(--ow-raised-bg))]",
  "focus:[--_fg:color-mix(in_oklab,var(--ow-accent)_70%,var(--ow-fg))] focus:outline-transparent",
  "data-duplicate:[--_bg:color-mix(in_oklab,var(--ow-accent)_14%,var(--ow-raised-bg))]",
  "data-duplicate:will-change-transform",
  "data-duplicate:animate-[ow-input-shake_320ms_var(--ow-ease-out)]",
  // Entering: the text stays where it was typed, so it never blinks; the pill fades in around it.
  // Only then, so a change of focus or theme later is not drawn out.
  "data-entering:transition-[background-color,box-shadow] data-entering:duration-150",
  "data-entering:ease-(--ow-ease-out)",
  "data-starting-style:bg-transparent not-contrast-more:data-starting-style:[box-shadow:none]",
  "data-entering:[&_[data-slot=tag-input-chip-remove]]:transition-[opacity]",
  "data-entering:[&_[data-slot=tag-input-chip-remove]]:duration-150",
  "data-entering:[&_[data-slot=tag-input-chip-remove]]:ease-(--ow-ease-out)",
  "data-starting-style:[&_[data-slot=tag-input-chip-remove]]:opacity-0",
  // Reduced motion: a blink for a twin.
  "motion-reduce:data-duplicate:animate-[ow-input-blink_160ms_var(--ow-ease-out)]",
  "contrast-more:shadow-[inset_0_0_0_1px_var(--ow-edge)]",
  // The tint is gone in forced colors, so the chip with focus keeps a ring of its own.
  "forced-colors:focus:outline-2 forced-colors:focus:-outline-offset-2",
  "forced-colors:focus:outline-[Highlight]",
  "forced-colors:in-data-disabled:text-[GrayText]",
];

// The chip's one cell: the tag, then the remove button.
const chipCell = ["inline-flex items-center min-w-0"];

const chipLabel = ["min-w-0 overflow-hidden text-ellipsis"];

const chipRemove = [
  "[--_muted:var(--ow-muted)] inline-grid flex-none place-items-center box-border size-(--_chip)",
  "m-0 p-0 border-0 rounded-(--_chip-radius) bg-transparent text-(color:--_muted)",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  "font-[family-name:inherit] font-[weight:inherit]",
  "cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent]",
  "pointer-fine:hover:not-disabled:bg-(color:--ow-hover) pointer-fine:hover:not-disabled:text-(color:--ow-fg)",
  "active:not-disabled:bg-(color:--ow-pressed-bg) active:not-disabled:text-(color:--ow-fg)",
  // Again under a fine pointer, so a press outranks the hover there too.
  "pointer-fine:active:not-disabled:bg-(color:--ow-pressed-bg)",
  "pointer-fine:active:not-disabled:text-(color:--ow-fg)",
  "disabled:cursor-not-allowed",
  // A heavier stroke for the small ×, so it weighs as the others (about 1.5px).
  "[&>:where(svg)]:size-[0.875em] [&>:where(svg)]:[stroke-width:3]",
];

// The message under the field; in a Field's column, the column's gap spaces it.
const error = [
  "[--_critical:var(--ow-critical)] m-0 [margin-block-start:0.5em] text-(color:--_critical)",
  "text-[0.8125rem] leading-[1.4]",
  "[[data-slot=field]>&]:[margin-block-start:0]",
];

// Read out, never seen.
const status = ["absolute w-px h-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap"];

/** The classes of the inner parts. */
export const tagInputSlots: Record<
  | "chip"
  | "chipCell"
  | "chipLabel"
  | "chipRemove"
  | "entry"
  | "entryCell"
  | "input"
  | "error"
  | "status",
  string
> = {
  chip: chip.join(" "),
  chipCell: chipCell.join(" "),
  chipLabel: chipLabel.join(" "),
  chipRemove: chipRemove.join(" "),
  entry: entry.join(" "),
  entryCell: entryCell.join(" "),
  input: input.join(" "),
  error: error.join(" "),
  status: status.join(" "),
};
