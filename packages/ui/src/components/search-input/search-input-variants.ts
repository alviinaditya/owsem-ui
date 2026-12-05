// No "use client": a Search Input's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type SearchInputSize = "sm" | "md" | "lg";

export interface SearchInputVariantProps {
  /** Input's sizes: 32, 40, or 48 px tall. @default "md" */
  size?: SearchInputSize | undefined;
}

const sizeClass: Record<SearchInputSize, string> = {
  sm: "ow-search-input--sm",
  md: "ow-search-input--md",
  lg: "ow-search-input--lg",
};

/** The root's classes: it holds the Input and places the clear button or the hint over its end. */
export function searchInputVariants({ size = "md" }: SearchInputVariantProps = {}): string {
  return cn("ow-search-input", sizeClass[size]);
}

/**
 * The classes of the inner parts. The input is an Input, the clear button an IconButton, and the
 * hint holds a Kbd, so each also carries that component's own classes.
 */
export const searchInputSlots = {
  input: "ow-search-input__input",
  clear: "ow-search-input__clear",
  hint: "ow-search-input__hint",
} as const;
