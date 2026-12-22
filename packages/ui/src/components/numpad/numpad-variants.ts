// No "use client": a Numpad's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type NumpadSize = "sm" | "md" | "lg";

export interface NumpadVariantProps {
  /** Keys 48, 56, or 64 px tall. @default "md" */
  size?: NumpadSize | undefined;
}

const sizeClass: Record<NumpadSize, string> = {
  sm: "ow-numpad--sm",
  md: "ow-numpad--md",
  lg: "ow-numpad--lg",
};

/** The root's classes. */
export function numpadVariants({ size = "md" }: NumpadVariantProps = {}): string {
  return cn("ow-numpad", sizeClass[size]);
}

/**
 * The classes of the inner parts. A key is a Button, so it also carries Button's own classes;
 * `quietKey` is Clear's and Backspace's, besides `key`.
 */
export const numpadSlots = {
  input: "ow-numpad__input",
  display: "ow-numpad__display",
  value: "ow-numpad__value",
  dots: "ow-numpad__dots",
  dot: "ow-numpad__dot",
  label: "ow-numpad__label",
  keys: "ow-numpad__keys",
  key: "ow-numpad__key",
  quietKey: "ow-numpad__key--quiet",
} as const;
