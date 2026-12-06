// No "use client": a Textarea's classes can be used from Server Components.
import { cn } from "../../core/cn";
import { type InputVariantProps, inputVariants } from "../input/input-variants";

export type { InputSize as TextareaSize } from "../input/input-variants";

/** The textarea's own class. Textarea adds it to Input's, which draw the field. */
export const textareaSlots = { root: "ow-textarea" } as const;

/**
 * Every class a textarea takes: Input's field and the rows. Style a plain `<textarea>` with it:
 *
 *   <textarea className={textareaVariants({ size: "sm" })} />
 */
export function textareaVariants({ size = "md" }: InputVariantProps = {}): string {
  return cn(inputVariants({ size }), textareaSlots.root);
}
