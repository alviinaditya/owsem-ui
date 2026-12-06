// Generated from components/table by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of table-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type TableSize = "default" | "sm";

export interface TableVariantProps {
  /** Cell padding: `"sm"` is tighter. @default "default" */
  size?: TableSize | undefined;
}

// A card with a quiet header on a faint tint, and below it the body, a sheet of the panel color whose
// top corners curve away from the header under a hairline. Rows are split by hairlines, with no
// vertical lines. Nothing moves, so nothing animates.
const root = [
  "group/ow-table",
  // The theme tokens it reads.
  "[--_panel:var(--ow-panel)] [--_shadow:var(--ow-surface-shadow)] [--_fg:var(--ow-fg)]",
  "[--_muted:var(--ow-muted)] [--_line:var(--ow-line)] [--_focus:var(--ow-focus)]",
  "[--_radius:var(--ow-radius)]",
  // The header, and a stacked footer: a faint tint of the text color.
  "[--_tint:color-mix(in_oklab,var(--_fg)_4%,transparent)]",
  // The body's top corners: the card's radius less a 4px inset.
  "[--_sheet-radius:max(0px,calc(var(--\\_radius)_-_4px))]",
  // Stacked: the width of the headings that lead the values.
  "[--_label:5.5rem]",
  // Box.
  "relative box-border min-w-0 max-w-full rounded-(--_radius)",
  "bg-(color:--_panel) shadow-(shadow:--_shadow)",
  // Type.
  "text-(color:--_fg) text-[0.875rem] leading-[1.5]",
  // Room for the caption above the card.
  "has-[[data-slot=table-caption]:not([data-visually-hidden])]:mt-[28px]",
  "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]",
];

// Cell padding, by size.
const variants = cva(root, {
  variants: {
    size: {
      default: "[--_py:10px] [--_px:14px]",
      sm: "[--_py:6px] [--_px:12px]",
    },
  },
  defaultVariants: { size: "default" },
});

/** The root's classes. */
export function tableVariants({ size }: TableVariantProps = {}): string {
  return cn(variants({ size }));
}

// Wider than the card, the table scrolls inside it as a Scroll Area does: a thin scrollbar over it,
// and the edges fading by --fade-size.
const scroller = ["[--fade-size:28px] rounded-[inherit]"];

const scroll = ["overscroll-x-contain"];

const table = [
  "w-full border-separate border-spacing-0 tabular-nums",
  // With a header, the table takes the tint and the header row lets it through; the body and the
  // footer are a sheet of the panel color on it. On the table rather than the card, so where a wide
  // table fades at its sides it fades into the card's panel, header and body alike.
  "group-not-data-[layout=stack]/ow-table:has-[>[data-slot=table-header]]:bg-(color:--_tint)",
  // Stacked: the display types are overridden, so the table roles are stated again.
  "group-data-[layout=stack]/ow-table:block",
];

// A small title above the card, one line; it names the table.
const caption = [
  "absolute bottom-[calc(100%_+_8px)] inset-x-0 overflow-hidden px-[2px]",
  "text-(color:--_muted) text-[0.8125rem] font-medium leading-[1.25rem] text-start text-ellipsis",
  "whitespace-nowrap",
  // Hidden from sight, kept as the table's name.
  "data-visually-hidden:bottom-auto data-visually-hidden:w-[1px] data-visually-hidden:h-[1px]",
  "data-visually-hidden:p-0 data-visually-hidden:[clip-path:inset(50%)]",
];

// The header row stays for screen readers when stacked.
const header = [
  "group-data-[layout=stack]/ow-table:block group-data-[layout=stack]/ow-table:absolute",
  "group-data-[layout=stack]/ow-table:w-[1px] group-data-[layout=stack]/ow-table:h-[1px]",
  "group-data-[layout=stack]/ow-table:overflow-hidden",
  "group-data-[layout=stack]/ow-table:[clip-path:inset(50%)]",
  "group-data-[layout=stack]/ow-table:whitespace-nowrap",
];

const body = ["group-data-[layout=stack]/ow-table:block"];

const footer = ["group-data-[layout=stack]/ow-table:block"];

// Stacked: a row is a grid with room to grow. Its first cell is the title across the top; each other
// cell is a heading beside its value, the heading column as wide as the longest heading.
const row = [
  "group-data-[layout=stack]/ow-table:grid",
  "group-data-[layout=stack]/ow-table:grid-cols-[max-content_minmax(0,1fr)]",
  "group-data-[layout=stack]/ow-table:gap-x-[16px]",
  "group-data-[layout=stack]/ow-table:gap-y-[6px]",
  "group-data-[layout=stack]/ow-table:py-[calc(var(--_py)_+_6px)]",
  "group-data-[layout=stack]/ow-table:px-(--_px)",
  "group-data-[layout=stack]/ow-table:border-b",
  "group-data-[layout=stack]/ow-table:border-b-(color:--_line)",
  "group-data-[layout=stack]/ow-table:[:is([data-slot=table-body],[data-slot=table-expandable]):last-of-type>&]:last:border-b-0",
  // A row that opens leaves its hairline to the panel's row.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-expandable]>&]:border-b-0",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-footer]>&]:border-b-0",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-footer]>&]:bg-(color:--_tint)",
  // A row that opens is the box of its trigger's hit area; what else in it takes a click sits over it.
  "[[data-slot=table-expandable]>&]:relative",
  "[[data-slot=table-expandable]>&_:where(a[href],button,input,select,textarea,[tabindex]):not([data-slot=table-expandable-trigger])]:relative",
  "[[data-slot=table-expandable]>&_:where(a[href],button,input,select,textarea,[tabindex]):not([data-slot=table-expandable-trigger])]:z-1",
  "forced-colors:border-b-[CanvasText]",
];

// A heading and a data cell share the box: a hairline below, the first cell the row's title.
const cell = [
  // One line to a cell, so a table wider than the card scrolls instead of squeezing.
  "group-data-nowrap/ow-table:group-not-data-[layout=stack]/ow-table:whitespace-nowrap",
  "py-(--_py) px-(--_px) border-b border-b-(color:--_line) border-t-(color:--_line) text-start align-top",
  // No hairline after the last row of the body.
  "[:is([data-slot=table-body],[data-slot=table-expandable]):last-of-type>[data-slot=table-row]:last-child>&]:border-b-0",
  // A row that opens: its hairline is drawn by the panel's cell under it.
  "[[data-slot=table-expandable]>[data-slot=table-row]>&]:border-b-0",
  // The header lets the table's tint through; the body and the footer are the sheet.
  "in-data-[slot=table-header]:border-b-0",
  "in-[:is([data-slot=table-body],[data-slot=table-expandable])]:bg-(color:--_panel)",
  "in-data-[slot=table-footer]:bg-(color:--_panel)",
  // The sheet's top edge: a hairline under the header that curves down at both ends.
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-expandable])>[data-slot=table-row]:first-child>&]:border-t",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-expandable])>[data-slot=table-row]:first-child>&]:first:rounded-ss-(--_sheet-radius)",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-expandable])>[data-slot=table-row]:first-child>&]:last:rounded-se-(--_sheet-radius)",
  // With rows that open, the last column keeps room for their chevron.
  "group-not-data-[layout=stack]/ow-table:in-[table:has([data-slot=table-expandable])]:last:pe-[calc(var(--\\_px)_+_24px)]",
  // The footer is in the sheet, under a hairline.
  "in-data-[slot=table-footer]:border-b-0 in-data-[slot=table-footer]:border-t",
  "in-data-[slot=table-footer]:border-t-(color:--_line)",
  // Stacked: each is a grid of the row's columns, a heading beside its value.
  "group-data-[layout=stack]/ow-table:grid group-data-[layout=stack]/ow-table:col-span-full",
  "group-data-[layout=stack]/ow-table:grid-cols-subgrid",
  "group-data-[layout=stack]/ow-table:items-baseline",
  "group-data-[layout=stack]/ow-table:min-w-0 group-data-[layout=stack]/ow-table:p-0",
  "group-data-[layout=stack]/ow-table:border-0 group-data-[layout=stack]/ow-table:bg-transparent",
  "group-data-[layout=stack]/ow-table:text-(color:--_fg)",
  "group-data-[layout=stack]/ow-table:[font-size:inherit]",
  "group-data-[layout=stack]/ow-table:font-normal",
  // The title: the whole row's width, no heading.
  "group-data-[layout=stack]/ow-table:first:block",
  "group-data-[layout=stack]/ow-table:first:pb-[4px]",
  "group-data-[layout=stack]/ow-table:first:font-semibold",
  // A row that opens keeps room on its title's line for the chevron.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-expandable]>[data-slot=table-row]>&]:first:pe-[24px]",
  "forced-colors:border-b-[CanvasText] forced-colors:border-t-[CanvasText]",
  "forced-colors:group-data-[layout=stack]/ow-table:border-[CanvasText]",
];

// A column heading is quiet; a row heading in the body reads as text.
const head = [
  ...cell,
  "text-(color:--_muted) text-[0.8125rem] font-medium",
  "in-[:is([data-slot=table-body],[data-slot=table-expandable])]:text-(color:--_fg)",
];

const dataCell = [
  ...cell,
  // Stacked, the heading of its column leads the value.
  "group-data-[layout=stack]/ow-table:before:content-[attr(data-label)]",
  "group-data-[layout=stack]/ow-table:before:text-(color:--_muted)",
  "group-data-[layout=stack]/ow-table:before:text-[0.75rem]",
  "group-data-[layout=stack]/ow-table:before:font-medium",
  "group-data-[layout=stack]/ow-table:before:whitespace-nowrap",
  "group-data-[layout=stack]/ow-table:first:before:content-none",
  // A cell with nothing in it, such as no default, leaves no heading either.
  "group-data-[layout=stack]/ow-table:has-[>[data-slot=table-value]:empty]:hidden",
];

// One box for the value, so stacked it sits beside its heading, however it is made up.
const value = [
  "group-data-[layout=stack]/ow-table:block group-data-[layout=stack]/ow-table:min-w-0 group-data-[layout=stack]/ow-table:wrap-break-word",
];

// A row that opens is a row group of its own; it looks as a body does.
const expandable: string[] = [];

// The trigger is the row's title, a button that reads as text; its ::after stretches over the whole
// row, so a click anywhere on it toggles the panel, and that is where the hover, the press, and the
// focus ring show.
const trigger = [
  "group/ow-table-trigger m-0 p-0 border-0 bg-transparent text-inherit [font:inherit]",
  "tracking-[inherit] [text-align:inherit] cursor-pointer touch-manipulation",
  "[-webkit-tap-highlight-color:transparent]",
  "after:absolute after:inset-0 after:content-['']",
  // Under the header's curve, the row's top corners curve with the sheet.
  "[[data-slot=table-header]+[data-slot=table-expandable]>[data-slot=table-row]:first-child_&]:after:rounded-ss-(--_sheet-radius)",
  "[[data-slot=table-header]+[data-slot=table-expandable]>[data-slot=table-row]:first-child_&]:after:rounded-se-(--_sheet-radius)",
  "pointer-fine:hover:not-active:not-data-disabled:after:bg-(color:--ow-hover)",
  "active:not-data-disabled:after:bg-[color-mix(in_oklab,var(--\\_fg)_8%,transparent)]",
  "focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2",
  "focus-visible:after:outline-(color:--_focus)",
  "data-disabled:after:cursor-default",
  "forced-colors:focus-visible:after:outline-[Highlight]",
];

// The chevron, for the eye only: at the row's end, on its first line, Collapsible's two strokes
// turning from down to up as the panel opens.
const indicator = [
  "absolute top-[calc(var(--\\_py)_+_(1lh_-_16px)_/_2)] end-[calc(var(--\\_px)_-_2px)] size-[16px]",
  "text-(color:--_muted) pointer-events-none [--_flip:0]",
  "group-data-panel-open/ow-table-trigger:[--_flip:1]",
  "group-data-disabled/ow-table-trigger:opacity-50",
  "pointer-fine:group-hover/ow-table-trigger:group-not-data-disabled/ow-table-trigger:text-(color:--_fg)",
  "[&>svg]:block [&>svg]:size-full",
  // Under the header's curve, the row's cells are 1px lower: the sheet's hairline is above them.
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+[data-slot=table-expandable]>[data-slot=table-row]:first-child_&]:top-[calc(var(--\\_py)_+_1px_+_(1lh_-_16px)_/_2)]",
  // Stacked, on the title's line.
  "group-data-[layout=stack]/ow-table:top-[calc(var(--\\_py)_+_6px_+_(1lh_-_16px)_/_2)]",
  "group-data-[layout=stack]/ow-table:end-(--_px)",
  "forced-colors:group-data-disabled/ow-table-trigger:text-[GrayText]",
];

// A group of rows: its label is a band of the tint across the sheet, a small heading over the rows
// it names.
const groupRow = ["group-data-[layout=stack]/ow-table:block"];

const groupLabel = [
  "py-[calc(var(--\\_py)_-_4px)] px-(--_px) border-b border-b-(color:--_line) border-t-(color:--_line)",
  "bg-(color:--_panel) bg-[linear-gradient(var(--\\_tint),var(--\\_tint))]",
  "text-(color:--_muted) text-[0.75rem] font-medium text-start",
  // The sheet's top edge, when the group opens the body under the header.
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+[data-slot=table-body]>[data-slot=table-group-row]:first-child>&]:border-t",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+[data-slot=table-body]>[data-slot=table-group-row]:first-child>&]:rounded-ss-(--_sheet-radius)",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+[data-slot=table-body]>[data-slot=table-group-row]:first-child>&]:rounded-se-(--_sheet-radius)",
  "group-data-[layout=stack]/ow-table:block",
  "group-data-[layout=stack]/ow-table:py-[calc(var(--\\_py)_-_2px)]",
  "forced-colors:border-b-[CanvasText] forced-colors:border-t-[CanvasText]",
];

// The panel's row: stacked, a block with the hairline that the row above leaves to it.
const panelRow = [
  "group-data-[layout=stack]/ow-table:block",
  "group-data-[layout=stack]/ow-table:border-b group-data-[layout=stack]/ow-table:border-b-(color:--_line)",
  "group-data-[layout=stack]/ow-table:[:is([data-slot=table-body],[data-slot=table-expandable]):last-of-type>&]:last:border-b-0",
  "forced-colors:border-b-[CanvasText]",
];

// The panel's cell: empty and only a hairline while closed, so the rows keep their pitch.
const panelCell = [
  "p-0 border-b border-b-(color:--_line) bg-(color:--_panel)",
  "[:is([data-slot=table-body],[data-slot=table-expandable]):last-of-type>[data-slot=table-panel-row]:last-child>&]:border-b-0",
  "group-data-[layout=stack]/ow-table:block group-data-[layout=stack]/ow-table:border-0",
  "group-data-[layout=stack]/ow-table:bg-transparent",
  "forced-colors:border-b-[CanvasText]",
];

// The box that moves is Collapsible's.
const panel: string[] = [];

// The content never widens the columns.
const panelContent = [
  "[contain:inline-size] pt-0 px-(--_px) pb-[calc(var(--\\_py)_+_4px)]",
  "group-data-[layout=stack]/ow-table:pb-[calc(var(--\\_py)_+_6px)]",
];

/** The classes of the other parts. */
export const tableSlots: Record<
  | "scroller"
  | "scroll"
  | "table"
  | "caption"
  | "header"
  | "body"
  | "footer"
  | "row"
  | "head"
  | "cell"
  | "value"
  | "expandable"
  | "trigger"
  | "indicator"
  | "groupRow"
  | "groupLabel"
  | "panelRow"
  | "panelCell"
  | "panel"
  | "panelContent",
  string
> = {
  scroller: scroller.join(" "),
  scroll: scroll.join(" "),
  table: table.join(" "),
  caption: caption.join(" "),
  header: header.join(" "),
  body: body.join(" "),
  footer: footer.join(" "),
  row: row.join(" "),
  head: head.join(" "),
  cell: dataCell.join(" "),
  value: value.join(" "),
  expandable: expandable.join(" "),
  trigger: trigger.join(" "),
  indicator: indicator.join(" "),
  groupRow: groupRow.join(" "),
  groupLabel: groupLabel.join(" "),
  panelRow: panelRow.join(" "),
  panelCell: panelCell.join(" "),
  panel: panel.join(" "),
  panelContent: panelContent.join(" "),
};
