// No "use client": a Mention Input's classes can be used from Server Components.
import { cn } from "../../core/cn";
import { selectPopupVariants, selectSlots } from "../select/select-variants";

export type MentionInputSize = "sm" | "md" | "lg";

export interface MentionInputVariantProps {
  /** The text's and the items' type scale: 13, 14, or 16px. @default "md" */
  size?: MentionInputSize | undefined;
}

const sizeClass: Record<MentionInputSize, string> = {
  sm: "ow-mention-input--sm",
  md: "ow-mention-input--md",
  lg: "ow-mention-input--lg",
};

/** The root's classes. */
export function mentionInputVariants({ size = "md" }: MentionInputVariantProps = {}): string {
  return cn("ow-mention-input", sizeClass[size]);
}

/** The popup's classes: Select's, so the lists look alike. */
export function mentionInputPopupVariants({ size = "md" }: MentionInputVariantProps = {}): string {
  return cn(selectPopupVariants({ size }), "ow-mention-input__popup");
}

/** The classes of the other parts. The list and its items are Select's. */
export const mentionInputSlots: Record<
  | "field"
  | "area"
  | "highlight"
  | "textarea"
  | "mention"
  | "text"
  | "footer"
  | "trigger"
  | "submit"
  | "status"
  | "positioner"
  | "list"
  | "item"
  | "itemText"
  | "empty",
  string
> = {
  field: "ow-mention-input__field",
  area: "ow-mention-input__area",
  highlight: "ow-mention-input__highlight",
  textarea: "ow-mention-input__textarea",
  mention: "ow-mention-input__mention",
  text: "ow-mention-input__text",
  footer: "ow-mention-input__footer",
  trigger: "ow-mention-input__trigger",
  submit: "ow-mention-input__submit",
  status: "ow-mention-input__status",
  positioner: "ow-mention-input__positioner",
  list: cn(selectSlots.list, "ow-mention-input__list"),
  item: cn(selectSlots.item, "ow-mention-input__item"),
  itemText: cn(selectSlots.itemText, "ow-mention-input__item-text"),
  empty: "ow-mention-input__empty",
};
