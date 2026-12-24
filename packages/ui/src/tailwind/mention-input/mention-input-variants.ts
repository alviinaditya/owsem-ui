// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of mention-input-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, Select's twin, which draws the popup and items, and from the
// bridge (tailwind.css) the ow-mention-input-shake and ow-mention-input-blink keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";
import { selectPopupVariants, selectSlots } from "../select/select-variants";

export type MentionInputSize = "sm" | "md" | "lg";

export interface MentionInputVariantProps {
  /** The text's and the items' type scale: 13, 14, or 16px. @default "md" */
  size?: MentionInputSize | undefined;
}

const root = [
  "group/ow-mention-input",
  "relative flex flex-col box-border w-full min-w-0 [--_min-rows:2] [--_max-rows:8]",
];

const sizes = {
  sm: "text-[0.8125rem] leading-[1.5]",
  md: "text-[0.875rem] leading-[1.5]",
  lg: "text-[1rem] leading-[1.5]",
};

const rootStyles = cva(root, { variants: { size: sizes }, defaultVariants: { size: "md" } });

/** The root's classes. */
export function mentionInputVariants({ size }: MentionInputVariantProps = {}): string {
  return cn(rootStyles({ size }));
}

// The popup is Select's panel; the anchor is a character, so it has its own width.
const popup = [
  "min-w-[14em] max-w-[min(22em,calc(100vw_-_10px))] max-h-[min(18em,var(--available-height))]",
];

/** The popup's classes: Select's, so the lists look alike. */
export function mentionInputPopupVariants({ size }: MentionInputVariantProps = {}): string {
  return cn(selectPopupVariants({ size }), popup.join(" "));
}

// A comment box: a tint of the text color, 9% on hover, a ring while the text has focus, critical
// when invalid (and one shake), dim when disabled. The mirror gives the height.
const field = [
  "[--py:0.8036em] group-data-[size=sm]/ow-mention-input:[--py:0.6058em]",
  "group-data-[size=lg]/ow-mention-input:[--py:0.875em]",
  "[--_bg:color-mix(in_oklab,var(--ow-fg)_6%,transparent)] [--_focus:var(--ow-focus)]",
  "[--_py:calc(max(var(--py),(24px_-_1lh)_/_2)_-_0.125em)]",
  "[--_px:calc(var(--_py)_+_0.125em_+_(1lh_-_1cap)_/_2)]",
  "flex flex-col box-border min-w-0 rounded-(--ow-radius) bg-(color:--_bg) text-(color:--ow-fg)",
  "cursor-text",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  "pointer-fine:hover:not-has-[textarea:disabled,textarea:read-only,textarea[data-invalid],textarea[aria-invalid=true]]:[--_bg:color-mix(in_oklab,var(--ow-fg)_9%,transparent)]",
  "has-[textarea[data-invalid],textarea[aria-invalid=true]]:[--_bg:color-mix(in_oklab,var(--ow-critical)_14%,transparent)]",
  // Rejects once when it becomes invalid, as Input does (core/shake.ts arms the textarea).
  "has-[textarea[data-armed]:is([data-invalid],[aria-invalid=true])]:will-change-transform",
  "has-[textarea[data-armed]:is([data-invalid],[aria-invalid=true])]:animate-[ow-mention-input-shake_320ms_var(--ow-ease-out)]",
  "motion-reduce:has-[textarea[data-armed]:is([data-invalid],[aria-invalid=true])]:animate-[ow-mention-input-blink_160ms_var(--ow-ease-out)]",
  "has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2",
  "has-[textarea:focus-visible]:outline-(color:--_focus)",
  "has-[textarea:disabled]:cursor-not-allowed has-[textarea:disabled]:opacity-50",
  // More contrast asked for: the edge comes back at 3:1.
  "contrast-more:shadow-[inset_0_0_0_1px_var(--ow-edge)]",
  "forced-colors:has-[textarea[data-invalid],textarea[aria-invalid=true]]:outline-2",
  "forced-colors:has-[textarea[data-invalid],textarea[aria-invalid=true]]:-outline-offset-2",
  "forced-colors:has-[textarea:focus-visible]:outline-[Highlight]",
  "forced-colors:has-[textarea:disabled]:text-[GrayText] forced-colors:has-[textarea:disabled]:opacity-100",
];

// The mirror and the textarea set their text the same way, to the pixel.
const same = [
  "box-border m-0 py-(--_py) px-(--_px) border-0 [font:inherit] tracking-normal text-start",
  "whitespace-pre-wrap wrap-break-word [scrollbar-width:none]",
];

const highlight = [
  ...same,
  "min-h-[calc(2_*_var(--_py)_+_var(--_min-rows)_*_1lh)]",
  "max-h-[calc(2_*_var(--_py)_+_var(--_max-rows)_*_1lh)]",
  "overflow-hidden",
];

const textarea = [
  ...same,
  "[--_muted:var(--ow-muted)] absolute inset-0 block size-full overflow-y-auto",
  "rounded-(--ow-radius) outline-none bg-transparent text-transparent caret-(--ow-fg) resize-none",
  // Forced colors would paint its text over the mirror's.
  "forced-color-adjust-none",
  "placeholder:text-(color:--_muted) placeholder:opacity-100",
  // See-through, so the mirror's text reads on it.
  "selection:bg-[color-mix(in_oklab,var(--ow-accent)_30%,transparent)] selection:text-transparent",
  "disabled:cursor-not-allowed disabled:caret-transparent",
  "forced-colors:caret-[CanvasText] forced-colors:placeholder:text-[GrayText]",
  "forced-colors:selection:bg-[Highlight]",
];

// A tint that takes no room: its width must be the text's in the textarea.
const mention = [
  "rounded-[max(0px,var(--ow-radius)_-_8px)] bg-[color-mix(in_oklab,var(--ow-accent)_14%,transparent)]",
  "shadow-[0_0_0_1px_color-mix(in_oklab,var(--ow-accent)_14%,transparent)]",
  "text-[color-mix(in_oklab,var(--ow-accent)_70%,var(--ow-fg))] box-decoration-clone",
  "contrast-more:underline forced-colors:underline",
];

const text = ["block whitespace-pre-wrap wrap-break-word"];

const footer = ["flex flex-wrap items-center gap-[4px] px-[8px] pb-[8px] cursor-auto"];

// A flat square for one character; give `render` a Button for another look.
const trigger = [
  "[--_muted:var(--ow-muted)] [--_focus:var(--ow-focus)]",
  "inline-grid place-items-center box-border min-w-[32px] min-h-[32px] m-0 p-0 border-0",
  "rounded-[max(0px,var(--ow-radius)_-_8px)] bg-transparent text-(color:--_muted)",
  "font-[family-name:inherit] font-[weight:inherit] [font-size:inherit] leading-[inherit]",
  "outline-1 -outline-offset-1 outline-transparent cursor-pointer",
  "pointer-fine:hover:not-disabled:bg-(color:--ow-hover) pointer-fine:hover:not-disabled:text-(color:--ow-fg)",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--_focus)",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "forced-colors:focus-visible:outline-[Highlight]",
  "forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100",
];

// Read, not seen.
const status = ["absolute w-px h-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap"];

const positioner = ["z-50"];

const item = [selectSlots.item, "relative cursor-pointer"];

const empty = ["[--_muted:var(--ow-muted)] box-border p-[1em] text-(color:--_muted) text-center"];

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
  field: field.join(" "),
  area: "relative",
  highlight: highlight.join(" "),
  textarea: textarea.join(" "),
  mention: mention.join(" "),
  text: text.join(" "),
  footer: footer.join(" "),
  trigger: trigger.join(" "),
  // At the end of the Footer's row, only there.
  submit: "[[data-slot=mention-input-footer]>&]:ms-auto",
  status: status.join(" "),
  positioner: positioner.join(" "),
  list: selectSlots.list,
  item: cn(item.join(" ")),
  itemText: selectSlots.itemText,
  empty: empty.join(" "),
};
