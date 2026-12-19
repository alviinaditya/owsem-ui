// Generated from components/card by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of card-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type CardVariant = "default" | "well";

export type CardSize = "sm" | "md" | "lg";

export interface CardVariantProps {
  /**
   * `"default"` is a panel resting on the surface shadow; `"well"` is a recessed panel in the well
   * material, with no shadow, for content that sits back. @default "default"
   */
  variant?: CardVariant | undefined;
  /** The padding: 16, 20, or 24 px. @default "md" */
  size?: CardSize | undefined;
}

// A wrapper: a panel on the surface shadow, or a recessed well, with no edge. The root pads the top
// and the bottom and spaces its parts; each part pads its own sides, so anything else put directly
// in the root runs to the card's sides. Nothing moves, so nothing animates.
const root = [
  // The theme tokens it reads.
  "[--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_hover:var(--ow-hover)]",
  "[--_focus:var(--ow-focus)] [--_radius:var(--ow-radius)] [--_pressed:var(--ow-pressed-bg)]",
  // Box.
  "flex flex-col gap-(--_gap) box-border min-w-0 py-(--_pad) rounded-(--_radius)",
  "bg-(color:--_bg) shadow-(shadow:--_shadow)",
  // Type.
  "text-(color:--_fg) text-[0.875rem] leading-[1.5]",
  // Rendered as a link or a button, it looks the same as the div; a button is only as wide as its
  // content otherwise.
  "[&:where(a,button)]:m-0 [&:where(a,button)]:border-0 [&:where(a,button)]:font-[family-name:inherit]",
  "[&:where(a,button)]:text-start [&:where(a,button)]:no-underline [&:where(a,button)]:cursor-pointer",
  "[&:where(button)]:w-full",
  // The hover tone over the fill.
  "pointer-fine:hover:[&:where(a,button)]:bg-[linear-gradient(var(--_hover)_0_0)]",
  // Held down: the pressed tone instead, on touch as well.
  // Under a fine pointer the hover rule sits in a media query, which the plain one would lose to.
  "active:[&:where(a,button)]:bg-[linear-gradient(var(--_pressed)_0_0)]",
  "pointer-fine:hover:active:[&:where(a,button)]:bg-[linear-gradient(var(--_pressed)_0_0)]",
  // 2px outside the card.
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--_focus)",
  // The fill and the shadow drop out, so an outline draws the edge in the system color.
  "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-transparent",
  "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2",
  "forced-colors:focus-visible:outline-[Highlight]",
];

const variants = cva(root, {
  variants: {
    variant: {
      // More contrast asked for: an edge ring at 3:1, on the shadow; the well has the ring alone.
      default:
        "[--_bg:var(--ow-panel)] [--_shadow:var(--ow-surface-shadow)] contrast-more:[--_shadow:var(--ow-surface-shadow),0_0_0_1px_var(--ow-edge)]",
      well: "[--_bg:var(--ow-well-bg)] [--_shadow:none] contrast-more:[--_shadow:0_0_0_1px_var(--ow-edge)]",
    },
    size: {
      sm: "[--_pad:16px] [--_gap:12px]",
      md: "[--_pad:20px] [--_gap:16px]",
      lg: "[--_pad:24px] [--_gap:20px]",
    },
  },
  defaultVariants: { variant: "default", size: "md" },
});

/** The root's classes. */
export function cardVariants({ variant, size }: CardVariantProps = {}): string {
  return cn(variants({ variant, size }));
}

// The Title and Description in the first column, an Action in a second one that exists only when
// there is an Action, so a header without one has no gap at its end.
const header = [
  "grid grid-cols-[minmax(0,1fr)] items-start gap-x-4 px-(--_pad)",
  "[&>:where(:not([data-slot=card-action]))]:col-start-1",
];

const title = ["m-0 text-(color:--_fg) text-[1rem] font-semibold leading-[1.5] tracking-[-0.01em]"];

const description = ["m-0 mt-[4px] text-(color:--_muted) text-[0.875rem] leading-[1.5]"];

// Level with the Title, beside the Description.
// Centered on the Title's line, in the first row only; the negative margins keep a small or medium
// button from making that row taller.
const action = [
  "flex items-center gap-2 col-start-2 row-start-1 self-center justify-self-end -my-2",
];

const content = ["min-w-0 px-(--_pad)"];

// Buttons, or a short note in the muted color.
const footer = [
  "flex flex-wrap items-center gap-2 px-(--_pad) text-(color:--_muted) text-[0.8125rem]",
];

/** The classes of the other parts. */
export const cardSlots: Record<
  "header" | "title" | "description" | "action" | "content" | "footer",
  string
> = {
  header: header.join(" "),
  title: title.join(" "),
  description: description.join(" "),
  action: action.join(" "),
  content: content.join(" "),
  footer: footer.join(" "),
};
