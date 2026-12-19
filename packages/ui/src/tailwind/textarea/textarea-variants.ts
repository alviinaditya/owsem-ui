// Generated from components/textarea by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of textarea-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css and Input's twin, which draws the field.

import { cn } from "../lib/cn";
import { type InputVariantProps, inputVariants } from "../input/input-variants";

export type { InputSize as TextareaSize } from "../input/input-variants";

// The rows. Input's twin sets a textarea's floor through --_min-h with the same variant, so this
// one replaces it when the classes merge. Without --_max-rows the ceiling is invalid: no ceiling.
// It grows with its text where the browser can size a field to its content. Several lines are set
// at 1.5; the vertical padding gives back the extra half leading, so --px stays Input's.
const root = [
  "leading-[1.5]",
  "[--_py:calc(max(var(--py),calc((24px_-_1lh)_/_2))_-_0.125em)]",
  "[--_min-rows:3]",
  "[&:where(textarea)]:[--_min-h:calc(2_*_var(--_py)_+_var(--_min-rows)_*_1lh)]",
  "max-h-[calc(2_*_var(--_py)_+_var(--_max-rows)_*_1lh)]",
  "field-sizing-content",
];

/** The textarea's own class. Textarea adds it to Input's, which draw the field. */
export const textareaSlots: Record<"root", string> = { root: root.join(" ") };

/**
 * Every class a textarea takes: Input's field and the rows. Style a plain `<textarea>` with it:
 *
 *   <textarea className={textareaVariants({ size: "sm" })} />
 */
export function textareaVariants({ size = "md" }: InputVariantProps = {}): string {
  return cn(inputVariants({ size }), textareaSlots.root);
}
