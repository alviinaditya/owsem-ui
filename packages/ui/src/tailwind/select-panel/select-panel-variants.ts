// Generated from components/select-panel by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of select-panel-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css; the popup, list, and items also get Combobox's classes.

import type { ButtonSize, ButtonVariant } from "../button/button-variants";

export type SelectPanelSize = ButtonSize;
export type SelectPanelTriggerVariant = ButtonVariant;

// The trigger is Button. Its label gives way, so a long pick is cut with an ellipsis; a Field's
// invalid mark is a field's tint over the chip's face.
const trigger = [
  "max-w-full min-w-0",
  "[&>[data-slot=button-label]]:flex [&>[data-slot=button-label]]:min-w-0",
  "ow-input-invalid:before:bg-[color-mix(in_oklab,var(--ow-critical)_14%,transparent)]",
];

const value = [
  "[--_muted:var(--ow-muted)] inline-flex items-center gap-[0.5em] min-w-0 h-[1lh]",
  "data-placeholder:text-(color:--_muted) forced-colors:data-placeholder:text-inherit",
  "[&>:where(svg)]:flex-none [&>:where(svg)]:size-(--icon)",
];

const label = ["min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"];

// One of several picks, drawn as its row is.
const pick = [
  "inline-flex items-center gap-[0.5em] min-w-0 overflow-hidden whitespace-nowrap",
  "[&>:where(svg)]:flex-none [&>:where(svg)]:size-(--icon)",
];

const more = [
  "[--_muted:var(--ow-muted)] flex-none text-(color:--_muted) forced-colors:text-inherit",
];

// The panel follows its content within a least and a most width, and about eight items high. It
// shows even with nothing to list, since the search field is always something.
const popup = [
  "w-max min-w-[max(var(--anchor-width),14rem)] max-w-[min(22rem,var(--available-width))]",
  "max-h-[min(24rem,var(--available-height))]",
  "data-empty:not-has-[>[role=status]:not(:empty)]:has-[>[data-slot=select-panel-search]]:flex",
];

// The magnifier stands where the items' first icon does.
const search = [
  "[--_py:0.5536em] [--_px:calc(var(--_py)_+_(1lh_-_1cap)_/_2)] [--_icon:calc(1em_+_2px)]",
  "flex flex-none items-center gap-[0.5em]",
  "ps-[calc(4px_+_var(--_px)_+_(1cap_-_var(--_icon))_/_2)] pe-[calc(4px_+_var(--_px))]",
  "border-0 border-solid border-b border-(color:--ow-line) cursor-text",
  // Items are padded by size, and at sm give up the list's own padding.
  "group-data-[size=sm]/ow-select-popup:[--_py:0.6058em] group-data-[size=lg]/ow-select-popup:[--_py:0.625em]",
  "group-data-[size=sm]/ow-select-popup:ps-[calc(var(--_px)_+_(1cap_-_var(--_icon))_/_2)]",
  "group-data-[size=sm]/ow-select-popup:pe-(--_px)",
];

const searchIcon = ["[--_muted:var(--ow-muted)] flex-none size-(--_icon) text-(color:--_muted)"];

// Focus stays here while the panel is open: the caret shows it, without a ring.
const input = [
  "[--_muted:var(--ow-muted)] flex-1 basis-0 box-border w-full min-w-0 m-0 py-[0.75em] px-0",
  "border-0 outline-none bg-transparent text-inherit",
  "font-[family-name:inherit] font-[weight:inherit] text-ellipsis",
  // Type from the popup, as the CSS's `font: inherit`.
  "text-[length:inherit] leading-[inherit]",
  "placeholder:text-(color:--_muted) placeholder:opacity-100",
];

// What an item shows, in one row that gives way before the check.
const content = [
  "flex flex-auto items-center gap-[0.5em] min-w-0 overflow-hidden",
  "[&>:where(svg)]:flex-none [&>:where(svg)]:size-(--icon)",
  "has-[>svg:first-child]:ms-[calc((1cap_-_var(--icon))_/_2)]",
];

const createIcon = ["flex-none size-(--icon) ms-[calc((1cap_-_var(--icon))_/_2)]"];

/** The classes of the parts. The popup, list, and items also carry Combobox's. */
export const selectPanelSlots: Record<
  | "trigger"
  | "value"
  | "label"
  | "pick"
  | "more"
  | "popup"
  | "search"
  | "searchIcon"
  | "input"
  | "list"
  | "empty"
  | "item"
  | "content"
  | "create"
  | "createIcon",
  string
> = {
  trigger: trigger.join(" "),
  value: value.join(" "),
  label: label.join(" "),
  pick: pick.join(" "),
  more: more.join(" "),
  popup: popup.join(" "),
  search: search.join(" "),
  searchIcon: searchIcon.join(" "),
  input: input.join(" "),
  list: "",
  empty: "",
  item: "",
  content: content.join(" "),
  create: "",
  createIcon: createIcon.join(" "),
};
