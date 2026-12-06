// Generated from components/spinner by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of spinner-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css, and from the bridge (tailwind.css) the ow-spin and ow-pulse keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerVariantProps {
  /**
   * The text size of a Button of that size, so it matches a loading Button's spinner. Leave it
   * out to follow the text around it.
   */
  size?: SpinnerSize | undefined;
}

// The ring a loading Button shows: the text size plus 2px, in the current text color.
const root = ["relative inline-block flex-none box-border size-[calc(1em_+_2px)] align-middle"];

// Button's text sizes, so a Spinner matches a loading Button of the same size.
const sizeStyles = {
  sm: "text-[0.8125rem]",
  md: "text-[0.875rem]",
  lg: "text-[1rem]",
};

const variants = cva(root, { variants: { size: sizeStyles } });

/** The root's classes. */
export function spinnerVariants({ size }: SpinnerVariantProps = {}): string {
  return cn(variants({ size }));
}

// A turn every 0.8s on its own layer; when motion is reduced it pulses in place instead.
const indicator = [
  "block size-full will-change-transform animate-[ow-spin_0.8s_linear_infinite]",
  "motion-reduce:animate-[ow-pulse_0.8s_ease-in-out_infinite_alternate]",
];

// Read by screen readers, never drawn.
const label = ["absolute size-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]"];

/** The classes of the inner parts. */
export const spinnerSlots: Record<"indicator" | "label", string> = {
  indicator: indicator.join(" "),
  label: label.join(" "),
};
