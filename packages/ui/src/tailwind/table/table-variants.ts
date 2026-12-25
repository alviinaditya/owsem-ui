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
// vertical lines. Only the rows of a group move, as it folds.
const root = [
  "group/ow-table",
  // The theme tokens it reads.
  "[--_panel:var(--ow-panel)] [--_shadow:var(--ow-surface-shadow)] [--_fg:var(--ow-fg)]",
  "[--_muted:var(--ow-muted)] [--_line:var(--ow-line)] [--_focus:var(--ow-focus)]",
  "[--_radius:var(--ow-radius)] [--_accent:var(--ow-accent)]",
  // A group folds in Collapsible's time.
  "[--_fold:calc(300ms_*_var(--ow-motion-scale))]",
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

// The fade's mask would also hide the caption, which sits above the card: it masks no outside.
const scroll = ["overscroll-x-contain [mask-clip:no-clip]"];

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
  // A fit heading, such as select-all, stays in sight and in reach: a slim bar above the rows that
  // holds only the fit cells.
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:relative",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:w-auto",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:h-auto",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:overflow-visible",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:[clip-path:none]",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:whitespace-normal",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:border-b",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:border-b-(color:--_line)",
  "group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:bg-(color:--_tint)",
  "forced-colors:group-data-[layout=stack]/ow-table:has-[[data-fit]:not(:empty)]:border-b-[CanvasText]",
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
  "group-data-[layout=stack]/ow-table:[:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group]):last-of-type>&]:last:border-b-0",
  // A row that opens leaves its hairline to the panel's row.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-expandable]>&]:border-b-0",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-footer]>&]:border-b-0",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-footer]>&]:bg-(color:--_tint)",
  // A row that opens is the box of its trigger's hit area; what else in it takes a click sits over it.
  "[[data-slot=table-expandable]>&]:relative",
  "[[data-slot=table-expandable]>&_:where(a[href],button,input,select,textarea,[tabindex]):not([data-slot=table-expandable-trigger])]:relative",
  "[[data-slot=table-expandable]>&_:where(a[href],button,input,select,textarea,[tabindex]):not([data-slot=table-expandable-trigger])]:z-1",
  "forced-colors:border-b-[CanvasText]",
  // A RowAction's row is the box of its hit area; what else in it takes a click sits over it.
  "has-[[data-slot=table-row-action]]:relative",
  "has-[[data-slot=table-row-action]]:[&_:where(a[href],button,input,select,textarea,[tabindex]):not([data-slot=table-row-action])]:relative",
  "has-[[data-slot=table-row-action]]:[&_:where(a[href],button,input,select,textarea,[tabindex]):not([data-slot=table-row-action])]:z-1",
  // Selected, stacked: the tint is the row's; in forced colors an edge at its start.
  "group-data-[layout=stack]/ow-table:data-selected:bg-[linear-gradient(color-mix(in_oklab,var(--\\_accent)_10%,transparent),color-mix(in_oklab,var(--\\_accent)_10%,transparent))]",
  "forced-colors:group-data-[layout=stack]/ow-table:data-selected:border-s-[3px]",
  "forced-colors:group-data-[layout=stack]/ow-table:data-selected:border-s-[Highlight]",
  "forced-colors:group-data-[layout=stack]/ow-table:data-selected:ps-[calc(var(--\\_px)_-_3px)]",
  // The header's row, when it is the bar of the fit cells.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>&]:flex",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>&]:flex-wrap",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>&]:items-center",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>&]:gap-x-[16px]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>&]:py-(--_py)",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>&]:border-0",
  // A fit first cell sits before the title, which is then the next cell.
  "group-data-[layout=stack]/ow-table:has-[>[data-fit]:first-child]:grid-cols-[max-content_max-content_minmax(0,1fr)]",
  // Folded in a group; it transitions only while it folds or unfolds.
  "data-folded:invisible",
  "group-data-[layout=stack]/ow-table:data-folded:gap-y-0",
  "group-data-[layout=stack]/ow-table:data-folded:py-0",
  "group-data-[layout=stack]/ow-table:data-folded:border-y-0",
  "motion-safe:data-folding:[transition:visibility_var(--\\_fold),padding_var(--\\_fold)_var(--ow-ease-drawer),row-gap_var(--\\_fold)_var(--ow-ease-drawer),border-width_var(--\\_fold)_var(--ow-ease-drawer)]",
];

// A cell of a row folding in a group: no padding and no hairline once folded.
const foldingCell = [
  "[[data-slot=table-group]>[data-folded][data-slot]>&]:py-0",
  "[[data-slot=table-group]>[data-folded][data-slot]>&]:border-y-0",
  "motion-safe:[[data-folding]>&]:[transition:padding_var(--\\_fold)_var(--ow-ease-drawer),border-width_var(--\\_fold)_var(--ow-ease-drawer)]",
];

// What the fold box holds: it shrinks to nothing and fades.
const folded = [
  "[:is([data-folded],[data-folding])>*>[data-slot=table-fold]>&]:overflow-clip",
  "[[data-slot][data-folded]>*>[data-slot=table-fold]>&]:min-h-0",
  "[[data-slot][data-folded]>*>[data-slot=table-fold]>&]:py-0",
  "[[data-slot][data-folded]>*>[data-slot=table-fold]>&]:opacity-0",
  "motion-safe:[[data-folding]>*>[data-slot=table-fold]>&]:[transition:padding_var(--\\_fold)_var(--ow-ease-drawer),min-height_var(--\\_fold)_var(--ow-ease-drawer),opacity_var(--\\_fold)_var(--ow-ease-out)]",
];

// The box around a value in a group: its height folds from the value's to none.
const fold = [
  "grid grid-rows-[1fr]",
  "[[data-folded]>*>&]:grid-rows-[0fr]",
  "motion-safe:[[data-folding]>*>&]:[transition:grid-template-rows_var(--\\_fold)_var(--ow-ease-drawer)]",
];

// A heading and a data cell share the box: a hairline below, the first cell the row's title.
const cell = [
  // One line to a cell, so a table wider than the card scrolls instead of squeezing.
  "group-data-nowrap/ow-table:group-not-data-[layout=stack]/ow-table:whitespace-nowrap",
  "py-(--_py) px-(--_px) border-b border-b-(color:--_line) border-t-(color:--_line) text-start align-top",
  // No hairline after the last row of the body.
  "[:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group]):last-of-type>[data-slot=table-row]:last-child>&]:border-b-0",
  // A row that opens: its hairline is drawn by the panel's cell under it.
  "[[data-slot=table-expandable]>[data-slot=table-row]>&]:border-b-0",
  // The header lets the table's tint through; the body and the footer are the sheet.
  "in-data-[slot=table-header]:border-b-0",
  "in-[:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group])]:bg-(color:--_panel)",
  "in-data-[slot=table-footer]:bg-(color:--_panel)",
  // The sheet's top edge: a hairline under the header that curves down at both ends.
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group])>[data-slot=table-row]:first-child>&]:border-t",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group])>[data-slot=table-row]:first-child>&]:first:rounded-ss-(--_sheet-radius)",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group])>[data-slot=table-row]:first-child>&]:last:rounded-se-(--_sheet-radius)",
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
  // A column only as wide as what is in it, such as checkboxes.
  "group-not-data-[layout=stack]/ow-table:data-fit:w-[1px]",
  "group-not-data-[layout=stack]/ow-table:data-fit:whitespace-nowrap",
  // A selected row: an accent tint over its cells; in forced colors an edge at its start.
  "[[data-slot=table-row][data-selected]>&]:bg-[linear-gradient(color-mix(in_oklab,var(--\\_accent)_10%,transparent),color-mix(in_oklab,var(--\\_accent)_10%,transparent))]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row][data-selected]>&]:bg-none",
  "forced-colors:group-not-data-[layout=stack]/ow-table:[[data-slot=table-row][data-selected]>&]:first:border-s-[3px]",
  "forced-colors:group-not-data-[layout=stack]/ow-table:[[data-slot=table-row][data-selected]>&]:first:border-s-[Highlight]",
  "forced-colors:group-not-data-[layout=stack]/ow-table:[[data-slot=table-row][data-selected]>&]:first:ps-[calc(var(--\\_px)_-_3px)]",
  // Stacked, a fit first cell sits before the title, the next cell; the others stay under it.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]:has(>[data-fit]:first-child)>&]:[grid-column:2/-1]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]:has(>[data-fit]:first-child)>&[data-fit]:first-child]:[grid-column:1]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]:has(>[data-fit]:first-child)>&[data-fit]:first-child]:row-start-1",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]:has(>[data-fit]:first-child)>&[data-fit]:first-child]:pb-0",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]>[data-fit]:first-child+&]:block",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]>[data-fit]:first-child+&]:pb-[4px]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]>[data-fit]:first-child+&]:font-semibold",
  ...foldingCell,
  // Stacked, baselines would hold a folded cell open.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-group]>[data-folded][data-slot]>&]:[align-items:start]",
];

// A column heading is quiet; a row heading in the body reads as text.
const head = [
  ...cell,
  // In the bar of fit cells, the other headings stay for screen readers only.
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:absolute",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:w-[1px]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:h-[1px]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:overflow-hidden",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:p-0",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:[clip-path:inset(50%)]",
  "group-data-[layout=stack]/ow-table:[[data-slot=table-header]:has([data-fit]:not(:empty))>*>&:not([data-fit])]:whitespace-nowrap",
  "text-(color:--_muted) text-[0.8125rem] font-medium",
  "in-[:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group])]:text-(color:--_fg)",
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
  "group-data-[layout=stack]/ow-table:[[data-slot=table-row]>[data-fit]:first-child+&]:before:content-none",
  // Folded, the heading folds too.
  "group-data-[layout=stack]/ow-table:[[data-folded]>&]:before:overflow-clip",
  "group-data-[layout=stack]/ow-table:[[data-folded]>&]:before:leading-[0]",
  "group-data-[layout=stack]/ow-table:[[data-folded]>&]:before:opacity-0",
  "group-data-[layout=stack]/ow-table:motion-safe:[[data-folding]>&]:before:[transition:line-height_var(--\\_fold)_var(--ow-ease-drawer),opacity_var(--\\_fold)_var(--ow-ease-out)]",
  // A cell with nothing in it, such as no default, leaves no heading either.
  "group-data-[layout=stack]/ow-table:has-[>[data-slot=table-value]:empty]:hidden",
  "group-data-[layout=stack]/ow-table:has-[>[data-slot=table-fold]>[data-slot=table-value]:empty]:hidden",
];

// One box for the value, so stacked it sits beside its heading, however it is made up.
const value = [
  "group-data-[layout=stack]/ow-table:block group-data-[layout=stack]/ow-table:min-w-0 group-data-[layout=stack]/ow-table:wrap-break-word",
  "[[data-slot=table-fold]>&]:min-h-0",
  ...folded,
];

// A row that opens is a row group of its own; it looks as a body does.
const expandable: string[] = [];

// The trigger is the row's title, a button that reads as text; its ::after stretches over the whole
// row, so a click anywhere on it toggles the panel, and that is where the hover, the press, and the
// focus ring show.
const trigger = [
  "group/ow-table-trigger m-0 p-0 border-0 bg-transparent text-inherit [font:inherit]",
  "tracking-[inherit] [text-align:inherit] no-underline cursor-pointer touch-manipulation",
  "[-webkit-tap-highlight-color:transparent]",
  // Rounded like the sheet, so the ring and the tints fit inside it and its bottom corners.
  "after:absolute after:inset-0 after:rounded-(--_sheet-radius) after:content-['']",
  "pointer-fine:hover:not-active:not-data-disabled:not-disabled:not-aria-disabled:after:bg-(color:--ow-hover)",
  "active:not-data-disabled:not-disabled:not-aria-disabled:after:bg-[color-mix(in_oklab,var(--\\_fg)_8%,transparent)]",
  "focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2",
  "focus-visible:after:outline-(color:--_focus)",
  "data-disabled:cursor-default disabled:cursor-default aria-disabled:cursor-default",
  "data-disabled:after:cursor-default disabled:after:cursor-default aria-disabled:after:cursor-default",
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
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-group])>[data-slot=table-group-row]:first-child>&]:border-t",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-group])>[data-slot=table-group-row]:first-child>&]:rounded-ss-(--_sheet-radius)",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-group])>[data-slot=table-group-row]:first-child>&]:rounded-se-(--_sheet-radius)",
  "group-data-[layout=stack]/ow-table:block",
  "group-data-[layout=stack]/ow-table:py-[calc(var(--\\_py)_-_2px)]",
  "forced-colors:border-b-[CanvasText] forced-colors:border-t-[CanvasText]",
  // With a button that folds the group, the button has the padding.
  "data-collapsible:p-0 group-data-[layout=stack]/ow-table:data-collapsible:p-0",
  // The last group, folded, ends the card with its label.
  "[[data-slot=table-group][data-closed]:last-of-type_&]:border-b-0",
];

// The button that folds a group, across the band: a chevron, the label, and the count.
const groupTrigger = [
  "group/ow-table-group flex box-border items-center gap-[8px] w-full min-h-[24px] m-0",
  "py-[calc(var(--\\_py)_-_4px)] px-(--_px) border-0 rounded-[inherit] bg-transparent text-inherit",
  "[font:inherit] tracking-[inherit] text-start cursor-pointer touch-manipulation",
  "[-webkit-tap-highlight-color:transparent]",
  "pointer-fine:hover:not-active:not-disabled:bg-(color:--ow-hover)",
  "pointer-fine:hover:not-active:not-disabled:text-(color:--_fg)",
  "active:not-disabled:bg-[color-mix(in_oklab,var(--\\_fg)_8%,transparent)]",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(color:--_focus)",
  "forced-colors:focus-visible:outline-[Highlight]",
  "group-data-[layout=stack]/ow-table:py-[calc(var(--\\_py)_-_2px)]",
];

const groupChevron = [
  "block flex-none size-[14px] [--_flip:0] group-aria-expanded/ow-table-group:[--_flip:1]",
  "[&>svg]:block [&>svg]:size-full",
];

const groupCount = ["font-normal tabular-nums"];

const groupText: string[] = [];

// The add row: one quiet button across the table, in a row as tall as the others.
const addRow = [
  "group-data-[layout=stack]/ow-table:block",
  "group-data-[layout=stack]/ow-table:border-b group-data-[layout=stack]/ow-table:border-b-(color:--_line)",
  "group-data-[layout=stack]/ow-table:[:is([data-slot=table-body],[data-slot=table-group]):last-of-type>&]:last:border-b-0",
  "forced-colors:border-b-[CanvasText]",
  "data-folded:invisible",
  "group-data-[layout=stack]/ow-table:data-folded:gap-y-0",
  "group-data-[layout=stack]/ow-table:data-folded:py-0",
  "group-data-[layout=stack]/ow-table:data-folded:border-y-0",
  "motion-safe:data-folding:[transition:visibility_var(--\\_fold),padding_var(--\\_fold)_var(--ow-ease-drawer),row-gap_var(--\\_fold)_var(--ow-ease-drawer),border-width_var(--\\_fold)_var(--ow-ease-drawer)]",
];

const addCell = [
  "p-[4px] border-b border-b-(color:--_line) border-t-(color:--_line) bg-(color:--_panel)",
  "[:is([data-slot=table-body],[data-slot=table-group]):last-of-type>[data-slot=table-add-row]:last-child>&]:border-b-0",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-group])>[data-slot=table-add-row]:first-child>&]:border-t",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-group])>[data-slot=table-add-row]:first-child>&]:rounded-ss-(--_sheet-radius)",
  "group-not-data-[layout=stack]/ow-table:[[data-slot=table-header]+:is([data-slot=table-body],[data-slot=table-group])>[data-slot=table-add-row]:first-child>&]:rounded-se-(--_sheet-radius)",
  "group-data-[layout=stack]/ow-table:block group-data-[layout=stack]/ow-table:border-b-0",
  "forced-colors:border-b-[CanvasText] forced-colors:border-t-[CanvasText]",
  ...foldingCell,
];

const addButton = [
  "flex box-border items-center gap-[8px] w-full min-h-[24px] m-0",
  "py-[calc(var(--\\_py)_-_4px)] px-[calc(var(--\\_px)_-_4px)] border-0 rounded-(--_sheet-radius)",
  "bg-transparent text-(color:--_muted) [font:inherit] text-start no-underline cursor-pointer",
  "touch-manipulation [-webkit-tap-highlight-color:transparent]",
  "pointer-fine:hover:not-active:not-disabled:bg-(color:--ow-hover)",
  "pointer-fine:hover:not-active:not-disabled:text-(color:--_fg)",
  "active:not-disabled:bg-[color-mix(in_oklab,var(--\\_fg)_8%,transparent)]",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(color:--_focus)",
  "forced-colors:focus-visible:outline-[Highlight]",
  "disabled:opacity-50 disabled:cursor-not-allowed",
  ...folded,
];

const addIcon = ["block flex-none size-[1em] [&>svg]:block [&>svg]:size-full"];

// The panel's row: stacked, a block with the hairline that the row above leaves to it.
const panelRow = [
  "group-data-[layout=stack]/ow-table:block",
  "group-data-[layout=stack]/ow-table:border-b group-data-[layout=stack]/ow-table:border-b-(color:--_line)",
  "group-data-[layout=stack]/ow-table:[:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group]):last-of-type>&]:last:border-b-0",
  "forced-colors:border-b-[CanvasText]",
];

// The panel's cell: empty and only a hairline while closed, so the rows keep their pitch.
const panelCell = [
  "p-0 border-b border-b-(color:--_line) bg-(color:--_panel)",
  "[:is([data-slot=table-body],[data-slot=table-expandable],[data-slot=table-group]):last-of-type>[data-slot=table-panel-row]:last-child>&]:border-b-0",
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
  | "groupTrigger"
  | "groupChevron"
  | "groupText"
  | "groupCount"
  | "fold"
  | "addRow"
  | "addCell"
  | "addButton"
  | "addIcon"
  | "action"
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
  groupTrigger: groupTrigger.join(" "),
  groupChevron: groupChevron.join(" "),
  groupText: groupText.join(" "),
  groupCount: groupCount.join(" "),
  fold: fold.join(" "),
  addRow: addRow.join(" "),
  addCell: addCell.join(" "),
  addButton: addButton.join(" "),
  addIcon: addIcon.join(" "),
  // A RowAction looks and reaches as the trigger does.
  action: trigger.join(" "),
  panelRow: panelRow.join(" "),
  panelCell: panelCell.join(" "),
  panel: panel.join(" "),
  panelContent: panelContent.join(" "),
};
