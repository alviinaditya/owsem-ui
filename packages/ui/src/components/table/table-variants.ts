// No "use client": the classes of Table can be used from Server Components.
import { cn } from "../../core/cn";

export type TableSize = "default" | "sm";

export interface TableVariantProps {
  /** Cell padding: `"sm"` is tighter. @default "default" */
  size?: TableSize | undefined;
}

/** The root's classes. */
export function tableVariants({ size = "default" }: TableVariantProps = {}): string {
  return cn("ow-table", size === "sm" && "ow-table--sm");
}

/** The classes of the other parts. */
export const tableSlots = {
  scroller: "ow-table__scroller",
  scroll: "ow-table__scroll",
  table: "ow-table__table",
  caption: "ow-table__caption",
  header: "ow-table__header",
  body: "ow-table__body",
  footer: "ow-table__footer",
  row: "ow-table__row",
  head: "ow-table__head",
  cell: "ow-table__cell",
  value: "ow-table__value",
  expandable: "ow-table__expandable",
  trigger: "ow-table__trigger",
  indicator: "ow-table__indicator",
  groupRow: "ow-table__group-row",
  groupLabel: "ow-table__group-label",
  panelRow: "ow-table__panel-row",
  panelCell: "ow-table__panel-cell",
  panel: "ow-table__panel",
  panelContent: "ow-table__panel-content",
} as const;
