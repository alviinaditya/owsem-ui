// No "use client": Server Components render a Spinner.
import { cn } from "../../core/cn";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerVariantProps {
  /**
   * The text size of a Button of that size, so it matches a loading Button's spinner. Leave it
   * out to follow the text around it.
   */
  size?: SpinnerSize | undefined;
}

const sizeClass: Record<SpinnerSize, string> = {
  sm: "ow-spinner--sm",
  md: "ow-spinner--md",
  lg: "ow-spinner--lg",
};

/** The root's classes. */
export function spinnerVariants({ size }: SpinnerVariantProps = {}): string {
  return cn("ow-spinner", size && sizeClass[size]);
}

/** The classes of the inner parts. */
export const spinnerSlots = {
  indicator: "ow-spinner__indicator",
  label: "ow-spinner__label",
} as const;
