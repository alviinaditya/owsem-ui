// Generated from components/filter-bar by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of filter-bar-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css; the panels also get Combobox's popup classes.

// One wrapping row; it places the chips that are leaving, too.
const root = ["relative flex flex-wrap items-center gap-2 min-w-0 text-sm leading-[1.25]"];

const count = [
  "[--_muted:var(--ow-muted)] text-(color:--_muted) tabular-nums forced-colors:text-inherit",
];

const chips = ["contents"];

// One bordered pill in segments.
const chip = [
  "inline-flex items-stretch box-border max-w-full min-w-0 h-8",
  "border border-solid border-(color:--ow-line) rounded-[min(var(--ow-radius),1rem)] overflow-clip",
  "contrast-more:border-(color:--ow-edge)",
];

// A segment of a chip, parted from the one before it by a line.
const part = [
  "inline-flex items-center gap-[0.4em] box-border min-w-0 m-0 py-0 px-2.5",
  "border-0 border-solid border-s border-(color:--ow-line) first:border-s-0",
  "bg-transparent text-inherit font-[family-name:inherit] text-[length:inherit] leading-[inherit]",
  "whitespace-nowrap outline-none",
  "[&>:where(svg)]:flex-none [&>:where(svg)]:size-[calc(1em_+_2px)]",
];

// A segment that is a quiet button.
const segment = [
  ...part,
  "[--_focus:var(--ow-focus)] cursor-pointer",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(color:--_focus) focus-visible:-outline-offset-2",
  "pointer-fine:hover:bg-[color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
  "data-popup-open:bg-[color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
];

// The field is text.
const field = [...part, "flex-none"];

const operator = [...segment, "[--_muted:var(--ow-muted)] flex-none text-(color:--_muted)"];

const value = [...segment, "flex-[0_1_auto]"];

const remove = [...segment, "[--_muted:var(--ow-muted)] flex-none px-2 text-(color:--_muted)"];

const label = ["min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"];

// The popover is only the surface; the panel inside lays out as Combobox's popup does.
const popup = ["p-0 overflow-hidden"];

const panel = [
  "w-64 min-w-0 max-w-full max-h-[min(24rem,var(--available-height))]",
  "rounded-none outline-none bg-transparent shadow-none [transition:none]",
];

const calendar = ["p-2"];

export const filterBarSlots: Record<
  | "root"
  | "add"
  | "count"
  | "chips"
  | "chip"
  | "field"
  | "operator"
  | "value"
  | "remove"
  | "clear"
  | "popup"
  | "panel"
  | "calendar"
  | "label",
  string
> = {
  root: root.join(" "),
  add: "",
  count: count.join(" "),
  chips: chips.join(" "),
  chip: chip.join(" "),
  field: field.join(" "),
  operator: operator.join(" "),
  value: value.join(" "),
  remove: remove.join(" "),
  clear: "",
  popup: popup.join(" "),
  panel: panel.join(" "),
  calendar: calendar.join(" "),
  label: label.join(" "),
};
