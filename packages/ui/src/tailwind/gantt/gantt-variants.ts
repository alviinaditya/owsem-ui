// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of gantt-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css.

import { cn } from "../lib/cn";

// The rows' column stays at the start while the days scroll beside it, both in one scroller, so
// they scroll down together. Every place along time is calc(--_day * days), so the sizes are CSS's
// and only the connectors are measured. From the back: weekends and today's line, the connectors,
// the bars, the rows' column, and the header.
const root = [
  "group/ow-gantt",
  // A row, a column (a day, or a week in the month scale), the rows' column, and the header.
  "[--_row:2.5rem] [--_col:2rem] data-[scale=month]:[--_col:3.5rem] [--_head:3.5rem]",
  "[--_bg:var(--ow-panel)] [--_tone:var(--ow-accent)]",
  "[--_line:color-mix(in_oklab,var(--ow-line)_70%,transparent)] contrast-more:[--_line:var(--ow-edge)]",
  "[--_tint:color-mix(in_oklab,var(--ow-fg)_4%,var(--ow-panel))] [--_radius:calc(var(--ow-radius)_/_2)]",
  "flex flex-col gap-[0.75rem] box-border min-w-0 text-(color:--ow-fg) text-[0.8125rem]",
  "leading-[1.5]",
];

const toolbar = "flex flex-wrap items-center justify-between gap-[0.5rem]";

const chart = [
  "[--_day:var(--_col)] [--_time:calc(var(--_day)_*_var(--_days))]",
  "group-data-[scale=month]/ow-gantt:[--_day:calc(var(--_col)_/_7)]",
  // Queried by its content, so it needs a width of its own to offer a parent that asks.
  "@container [contain-intrinsic-inline-size:min(40rem,90vw)]",
  "relative isolate box-border flex-auto overflow-auto min-h-0 rounded-(--ow-radius)",
  "bg-(color:--_bg) shadow-(--ow-surface-shadow) overscroll-x-contain",
];

// The rows' column; a narrow chart gives the days more of its width.
const content =
  "relative w-max min-w-full [--_side:var(--_side-set,15rem)] @max-[34rem]:[--_side:var(--_side-set,8.5rem)]";

const probe = "absolute overflow-hidden w-0 h-0 invisible";
const probeBox = "w-[calc(var(--_day)_*_100)] h-(--_row)";

const backdrop = [
  "absolute z-0 overflow-hidden top-(--_head) bottom-0 start-(--_side) w-(--_time)",
  "pointer-events-none",
];

// What runs down the grid from a day.
const column = "absolute inset-y-0 start-[calc(var(--_day)_*_var(--_x))]";

const weekend = [column, "w-(--_day) bg-[color-mix(in_oklab,var(--ow-fg)_4%,transparent)]"];

const rule = [column, "w-[1px] bg-(color:--_line)"];

// Through the middle of today.
const now = [
  "absolute inset-y-0 start-[calc(var(--_day)_*_(var(--_x)_+_0.5)_-_1px)] w-[2px]",
  "bg-(color:--ow-accent) forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none",
];

const links = [
  "absolute z-1 overflow-visible top-(--_head) start-(--_side) [fill:none]",
  "[stroke:color-mix(in_oklab,var(--ow-fg)_32%,transparent)] [stroke-width:1.5]",
  "[stroke-linecap:round] [stroke-linejoin:round] pointer-events-none [&:dir(rtl)]:[scale:-1_1]",
  "contrast-more:[stroke:var(--ow-muted)] forced-colors:[stroke:CanvasText]",
];

const link = [
  "transition-[stroke] duration-150 ease-(--ow-ease-out)",
  "data-active:[stroke:var(--ow-accent)] data-active:[stroke-width:2]",
  "forced-colors:data-active:[stroke:Highlight]",
];

const head = [
  "sticky z-4 top-0 flex box-border h-(--_head) border-0 border-b border-solid",
  "border-(--ow-line) bg-(color:--_bg)",
];

// The rows' column, in the header and in each row.
const side = [
  "sticky start-0 flex box-border flex-none w-(--_side) px-[0.75rem] border-0 border-e",
  "border-solid border-e-(--ow-line) bg-(color:--_bg)",
];

const corner = [...side, "z-1 items-center h-(--_head) text-(color:--ow-muted) font-medium"];

const axis = "relative flex-none overflow-clip w-(--_time)";

const span = [
  "absolute start-[calc(var(--_day)_*_var(--_x))] w-[calc(var(--_day)_*_var(--_w))]",
  "whitespace-nowrap",
];

const month = [...span, "overflow-clip top-0 h-1/2 font-medium leading-[1.75rem]"];

// Stays in view while its month is.
const monthLabel = "sticky inline-block start-(--_side) px-[0.5rem]";

const tick = [
  ...span,
  "bottom-[4px] h-[1.25rem] rounded-(--_radius) text-(color:--ow-muted) tabular-nums",
  "leading-[1.25rem] text-center",
  "data-today:mx-[3px] data-today:w-[calc(var(--_day)_*_var(--_w)_-_6px)]",
  "data-today:bg-(color:--ow-accent) data-today:text-(color:--ow-on-accent) data-today:font-semibold",
  "forced-colors:data-today:bg-[Highlight] forced-colors:data-today:text-[HighlightText]",
  "forced-colors:data-today:forced-color-adjust-none",
];

const row = "flex h-(--_row)";

const rowHeader = [
  ...side,
  "z-3 overflow-hidden items-center gap-[0.5rem] border-b border-b-(--_line) whitespace-nowrap",
  "*:overflow-hidden *:min-w-0 *:text-ellipsis",
  "[[data-slot=gantt-rows]_&]:ps-[2rem]",
  "[[data-slot=gantt-group-row]>&]:px-[0.25rem] [[data-slot=gantt-group-row]>&]:bg-(color:--_tint)",
  "[[data-slot=gantt-group-row]>&]:font-semibold",
];

const cell = [
  "relative box-border flex-none w-(--_time) border-0 border-b border-solid border-(--_line)",
  "[[data-slot=gantt-group-row]>&]:bg-[color-mix(in_oklab,var(--ow-fg)_3%,transparent)]",
];

const groupToggle = [
  "flex items-center gap-[0.375rem] min-h-[1.75rem] m-0 py-0 ps-[0.25rem] pe-[0.5rem] border-0",
  "rounded-(--_radius) bg-transparent text-inherit [font:inherit] text-start cursor-pointer",
  "*:flex-none [&>[data-slot=gantt-group-title]]:overflow-hidden",
  "[&>[data-slot=gantt-group-title]]:[flex:0_1_auto] [&>[data-slot=gantt-group-title]]:min-w-0",
  "[&>[data-slot=gantt-group-title]]:text-ellipsis",
  "scroll-mt-(--_head) pointer-fine:hover:bg-(color:--ow-hover)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(color:--ow-focus)",
  "focus-visible:-outline-offset-2",
];

const chevron = [
  "w-[calc(1em_+_2px)] h-[calc(1em_+_2px)] text-(color:--ow-muted) will-change-[rotate]",
  "transition-[rotate] duration-(--ow-spring-settle-duration) ease-(--ow-spring-settle)",
  "motion-reduce:[transition:none] [&:dir(rtl)]:[scale:-1_1]",
  "[[aria-expanded=true]>&]:rotate-90 [[aria-expanded=true]>&:dir(rtl)]:[rotate:-90deg]",
];

const groupCount = "text-(color:--ow-muted) font-normal tabular-nums";

// A group on its way open or shut shows as many rows as the spring says.
const rows = "data-folding:overflow-y-clip data-folding:h-[calc(var(--_row)_*_var(--_rows))]";

// The box of a bar, and of its ghost.
const box = [
  "[--_bar:min(1.75rem,var(--_row)_-_8px)] absolute box-border",
  "top-[calc((var(--_row)_-_var(--_bar))_/_2_-_0.5px)]",
  "start-[calc(var(--_day)_*_var(--_x)_+_1px)] h-(--_bar) w-[calc(var(--_day)_*_var(--_w)_-_2px)]",
  "min-w-[0.5rem] rounded-(--_radius)",
];

const bar = [
  "group/ow-gantt-bar",
  ...box,
  "z-2 flex items-center m-0 p-0 border border-solid",
  "border-[color-mix(in_oklab,var(--_tone)_45%,transparent)]",
  "bg-[color-mix(in_oklab,var(--_tone)_16%,var(--_bg))] text-inherit [font:inherit] text-start",
  "cursor-pointer not-data-dragging:data-editable:cursor-grab select-none",
  "[-webkit-touch-callout:none] will-change-transform",
  // A focused bar is brought out from under the column and the header.
  "scroll-mt-(--_head) scroll-ms-(--_side)",
  "[transition:transform_var(--ow-spring-settle-duration)_var(--ow-spring-settle),border-color_150ms_var(--ow-ease-out)]",
  "motion-reduce:[transition-property:border-color]",
  "data-linked:border-(--_tone) data-dragging:border-(--_tone) contrast-more:border-(--_tone)",
  "pointer-fine:hover:border-(--_tone)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(color:--ow-focus)",
  "focus-visible:outline-offset-2",
  // Picked up: above the others, and a little higher.
  "data-dragging:z-5 data-dragging:shadow-(--ow-popup-shadow)",
  "data-[dragging=move]:cursor-grabbing data-[dragging=start]:cursor-ew-resize",
  "data-[dragging=end]:cursor-ew-resize",
  "data-dragging:[transform:translateY(calc(-2px_*_var(--ow-motion-scale)))]",
  "forced-colors:border-[CanvasText]",
];

const progress = [
  "absolute inset-y-0 start-0 w-[calc(var(--_done)_*_100%)] rounded-[inherit]",
  "bg-[color-mix(in_oklab,var(--_tone)_24%,transparent)] pointer-events-none",
  // A strip along the foot, so the label keeps its backplate.
  "forced-colors:top-auto forced-colors:h-[3px] forced-colors:bg-[CanvasText]",
  "forced-colors:forced-color-adjust-none",
];

const barContent = [
  // Stays past the rows' column while its bar scrolls under it.
  "sticky start-(--_side) flex flex-none items-center gap-[0.375rem] w-max px-[7px] whitespace-nowrap",
  // Too wide for the bar: just after it.
  "[[data-slot=gantt-bar][data-outside]>&]:absolute [[data-slot=gantt-bar][data-outside]>&]:start-full",
  "[[data-slot=gantt-bar][data-outside]>&]:px-[8px]",
  // A milestone's label.
  "[[data-slot=gantt-bar][data-milestone]>&]:absolute [[data-slot=gantt-bar][data-milestone]>&]:start-full",
  "[[data-slot=gantt-bar][data-milestone]>&]:px-[4px] [[data-slot=gantt-bar][data-milestone]>&]:font-medium",
];

// The bar's edges, to resize it by; on a short bar they leave the middle to move it by.
const handle = [
  "absolute inset-y-[-1px] w-[min(0.75rem,40%)] cursor-ew-resize",
  "data-[edge=start]:start-[-1px] data-[edge=end]:end-[-1px]",
  "after:content-[''] after:absolute after:inset-y-1/4 after:start-[calc(50%_-_1px)] after:w-[2px]",
  "after:rounded-(--_radius) after:bg-(color:--_tone) after:opacity-0",
  "after:transition-opacity after:duration-150 after:ease-(--ow-ease-out)",
  "pointer-fine:group-hover/ow-gantt-bar:after:opacity-100",
  "group-data-dragging/ow-gantt-bar:after:opacity-100",
];

// A 24px target on the middle of its day, with the label after it.
const milestone = [
  "absolute z-2 grid place-items-center top-[calc((var(--_row)_-_1.5rem)_/_2_-_0.5px)]",
  "start-[calc(var(--_day)_*_(var(--_x)_+_0.5)_-_0.75rem)] box-border w-[1.5rem] h-[1.5rem]",
  "m-0 p-0 border-0 rounded-[calc(var(--ow-radius)_/_4)] bg-transparent text-inherit",
  "[font:inherit] cursor-pointer not-data-dragging:data-editable:cursor-grab select-none",
  "[-webkit-touch-callout:none] scroll-mt-(--_head) scroll-ms-(--_side)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(color:--ow-focus)",
  "focus-visible:outline-offset-2 data-dragging:z-5 data-[dragging=move]:cursor-grabbing",
];

const diamond = [
  // The 2px softens the diamond's points; it is not a surface.
  "box-border w-[0.75rem] h-[0.75rem] border border-solid border-transparent rounded-[2px]",
  "bg-(color:--_tone) rotate-45 forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
];

// Where the carried bar was.
const ghost = [
  ...box,
  "z-1 border border-dashed border-(--_tone) opacity-45",
  "data-milestone:top-[calc((var(--_row)_-_0.75rem)_/_2_-_0.5px)]",
  "data-milestone:start-[calc(var(--_day)_*_(var(--_x)_+_0.5)_-_0.375rem)]",
  "data-milestone:h-[0.75rem] data-milestone:w-[0.75rem] data-milestone:min-w-0",
  "data-milestone:rounded-[2px] data-milestone:rotate-45",
];

// The dates of a carried bar, above it.
const tip = [
  "absolute z-6 bottom-[calc(100%_-_2px)] start-[calc(var(--_day)_*_var(--_x))] py-[0.125rem]",
  "px-[0.5rem] rounded-(--_radius) bg-(color:--ow-tooltip-bg) text-(color:--ow-tooltip-fg)",
  "text-[0.75rem] tabular-nums whitespace-nowrap pointer-events-none",
];

const empty = "py-[2rem] px-[1rem] text-(color:--ow-muted) text-center";

const hidden = [
  "absolute overflow-hidden [clip-path:inset(50%)] top-0 w-[1px] h-[1px] m-[-1px]",
  "whitespace-nowrap",
];

type Slot =
  | "root"
  | "toolbar"
  | "scale"
  | "todayButton"
  | "chart"
  | "content"
  | "grid"
  | "head"
  | "corner"
  | "axis"
  | "month"
  | "monthLabel"
  | "tick"
  | "backdrop"
  | "weekend"
  | "rule"
  | "now"
  | "probe"
  | "probeBox"
  | "links"
  | "link"
  | "linkLine"
  | "linkArrow"
  | "group"
  | "groupRow"
  | "groupToggle"
  | "chevron"
  | "groupCount"
  | "groupTitle"
  | "rows"
  | "row"
  | "rowHeader"
  | "rowLabel"
  | "cell"
  | "bar"
  | "progress"
  | "barContent"
  | "handle"
  | "milestone"
  | "diamond"
  | "ghost"
  | "tip"
  | "empty"
  | "hidden";

/** The classes of the parts. */
export const ganttSlots: Record<Slot, string> = {
  root: cn(...root),
  toolbar: cn(toolbar),
  scale: "",
  todayButton: "",
  chart: cn(...chart),
  content: cn(content),
  grid: "",
  head: cn(...head),
  corner: cn(...corner),
  axis: cn(axis),
  month: cn(...month),
  monthLabel: cn(monthLabel),
  tick: cn(...tick),
  backdrop: cn(...backdrop),
  weekend: cn(...weekend),
  rule: cn(...rule),
  now: cn(...now),
  probe: cn(probe),
  probeBox: cn(probeBox),
  links: cn(...links),
  link: cn(...link),
  linkLine: "",
  linkArrow: "",
  group: "",
  groupRow: row,
  groupToggle: cn(...groupToggle),
  chevron: cn(...chevron),
  groupCount: cn(groupCount),
  groupTitle: "",
  rows: cn(rows),
  row: cn(row),
  rowHeader: cn(...rowHeader),
  rowLabel: "",
  cell: cn(...cell),
  bar: cn(...bar),
  progress: cn(...progress),
  barContent: cn(...barContent),
  handle: cn(...handle),
  milestone: cn(...milestone),
  diamond: cn(...diamond),
  ghost: cn(...ghost),
  tip: cn(...tip),
  empty: cn(empty),
  hidden: cn(...hidden),
};
