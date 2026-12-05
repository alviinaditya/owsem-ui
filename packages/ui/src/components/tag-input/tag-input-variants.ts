// No "use client": a Tag Input's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type TagInputSize = "sm" | "md" | "lg";

export interface TagInputVariantProps {
  /** Input's sizes: the field is 32, 40, or 48 px tall on one line. @default "md" */
  size?: TagInputSize | undefined;
}

const sizeClass: Record<TagInputSize, string> = {
  sm: "ow-tag-input--sm",
  md: "ow-tag-input--md",
  lg: "ow-tag-input--lg",
};

/** The field's classes: the root, which holds the chips and the text input. */
export function tagInputVariants({ size = "md" }: TagInputVariantProps = {}): string {
  return cn("ow-tag-input", sizeClass[size]);
}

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
  chip: "ow-tag-input__chip",
  chipCell: "ow-tag-input__chip-cell",
  chipLabel: "ow-tag-input__chip-label",
  chipRemove: "ow-tag-input__chip-remove",
  entry: "ow-tag-input__entry",
  entryCell: "ow-tag-input__entry-cell",
  input: "ow-tag-input__input",
  error: "ow-tag-input__error",
  status: "ow-tag-input__status",
};
