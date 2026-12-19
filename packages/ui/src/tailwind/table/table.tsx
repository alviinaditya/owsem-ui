// Generated from components/table by scripts/build-tailwind.ts; do not edit.
"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithRef,
  createContext,
  type ReactElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { collapsibleSlots } from "../collapsible/collapsible-variants";
import {
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaViewport,
} from "../scroll-area/scroll-area";
import { type TableSize, tableSlots, tableVariants } from "./table-variants";

export type TableLayout = "table" | "stack" | "auto";

interface TableContextValue {
  /** The layout in use now: stacked rows, or the plain table. */
  stacked: boolean;
  /** Header labels by column index, for the stacked cells. */
  labels: readonly string[];
  setLabel: (index: number, label: string) => void;
}

const TableContext = createContext<TableContextValue>({
  stacked: false,
  labels: [],
  setLabel: () => {},
});
type Section = "head" | "body" | "foot";
const SectionContext = createContext<Section>("body");

/** In a stacked table the display types are overridden, so the table roles are stated again. */
const useRole = (role: string) => (useContext(TableContext).stacked ? role : undefined);

export interface TableRootProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
  /**
   * `"table"` always draws a table that scrolls sideways when it is wider; `"stack"` always shows
   * each row as a block; `"auto"` stacks when the Root is narrower than `stackBelow`.
   */
  layout?: TableLayout | undefined;
  /** Cell padding: `"sm"` is tighter. */
  size?: TableSize | undefined;
  /** The Root width in pixels under which `layout="auto"` stacks. */
  stackBelow?: number | undefined;
  /** Keeps every cell on one line, so a wide table scrolls instead of squeezing its columns. */
  nowrap?: boolean | undefined;
  /** Props for the `<table>` inside the Root. */
  tableProps?: ComponentPropsWithRef<"table"> | undefined;
}

/**
 * The table as a card: a `div` that holds a Scroll Area and the `<table>`. `ref`, `className`,
 * `style`, and `render` are the card's. Wider than the card, the table scrolls inside it as a
 * Scroll Area does: a thin scrollbar over it on hover, focus, and scroll, and its edges fading on
 * the sides that have more. It is focusable then, so the keyboard can scroll it, and `aria-label`
 * or `aria-labelledby` (else the Caption) name it. Narrow, rows can stack.
 */
export function TableRoot({
  className,
  render,
  layout = "auto",
  stackBelow = 480,
  nowrap,
  size,
  tableProps,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledby,
  ref,
  ...props
}: TableRootProps): ReactElement {
  const own = useRef<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const [labels, setLabels] = useState<readonly string[]>([]);
  const stacked = layout === "stack" || (layout === "auto" && narrow);

  const setLabel = useCallback((index: number, label: string) => {
    setLabels((current) => {
      if (current[index] === label) return current;
      const next = [...current];
      next[index] = label;
      return next;
    });
  }, []);
  const context = useMemo(() => ({ stacked, labels, setLabel }), [stacked, labels, setLabel]);

  // The Root's own width decides `auto`. Stacked rows do not change it, so it cannot flip back. It is
  // the layout width, not the box on screen, so a scaled ancestor (a zoom, a fitted preview) does not
  // stack a table that has room.
  useLayoutEffect(() => {
    const el = own.current;
    if (!el || layout !== "auto") return;
    // A table of one or two columns fits at any width, so it never stacks.
    const update = () => {
      const columns = el.querySelector("tr")?.children.length ?? 0;
      setNarrow(columns > 2 && el.offsetWidth < stackBelow);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [layout, stackBelow]);

  // Whether it scrolls, for the keyboard stop's name; and the Caption's id.
  const [captionId, setCaptionId] = useState<string>();
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      setOverflowing(el.scrollWidth - el.clientWidth > 1);
      setCaptionId(el.querySelector("caption")?.id || undefined);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of Array.from(el.querySelectorAll("table"))) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  const merged = useMergedRefs(own, ref);

  const name = labelledby ?? captionId;
  // While it scrolls it is a named region, so the keyboard user knows what they reached.
  const region = {
    role: name || ariaLabel ? "region" : undefined,
    "aria-label": ariaLabel,
    "aria-labelledby": name,
  };
  const { className: tableClass, role, ...table } = tableProps ?? {};
  return (
    <TableContext.Provider value={context}>
      {useRender({
        defaultTagName: "div",
        render,
        ref: merged,
        props: {
          "data-slot": "table",
          ...props,
          className: cn(tableVariants({ size }), className),
          "data-layout": stacked ? "stack" : "table",
          "data-size": size,
          "data-nowrap": nowrap ? "" : undefined,
          children: (
            <ScrollAreaRoot data-slot="table-scroller" className={tableSlots.scroller} fade>
              {/* Scroll Area's Viewport takes the keyboard stop only while it scrolls. */}
              <ScrollAreaViewport
                ref={scroller}
                className={tableSlots.scroll}
                {...(overflowing ? region : null)}
              >
                <table
                  data-slot="table-table"
                  {...table}
                  className={cn(tableSlots.table, tableClass)}
                  role={role ?? (stacked ? "table" : undefined)}
                >
                  {children}
                </table>
              </ScrollAreaViewport>
              <ScrollAreaScrollbar orientation="horizontal" />
            </ScrollAreaRoot>
          ),
        },
      })}
    </TableContext.Provider>
  );
}

export interface TableCaptionProps extends Omit<useRender.ComponentProps<"caption">, "className"> {
  className?: string | undefined;
  /** Hides it from sight but keeps it as the table's name. */
  visuallyHidden?: boolean | undefined;
}

/** The table's title, above the card; it names the table. */
export function TableCaption({
  className,
  render,
  visuallyHidden,
  ref,
  ...props
}: TableCaptionProps): ReactElement {
  const id = useId();
  return useRender({
    defaultTagName: "caption",
    render,
    ref,
    props: {
      "data-slot": "table-caption",
      id,
      ...props,
      className: cn(tableSlots.caption, className),
      "data-visually-hidden": visuallyHidden ? "" : undefined,
    },
  });
}

export interface TableHeaderProps extends Omit<useRender.ComponentProps<"thead">, "className"> {
  className?: string | undefined;
}

/** The header rows: their cells name the columns, and label the stacked cells. */
export function TableHeader({ className, render, ref, ...props }: TableHeaderProps): ReactElement {
  const role = useRole("rowgroup");
  return (
    <SectionContext.Provider value="head">
      {useRender({
        defaultTagName: "thead",
        render,
        ref,
        props: {
          "data-slot": "table-header",
          role,
          ...props,
          className: cn(tableSlots.header, className),
        },
      })}
    </SectionContext.Provider>
  );
}

export interface TableBodyProps extends Omit<useRender.ComponentProps<"tbody">, "className"> {
  className?: string | undefined;
}

/** The body rows. */
export function TableBody({ className, render, ref, ...props }: TableBodyProps): ReactElement {
  const role = useRole("rowgroup");
  return (
    <SectionContext.Provider value="body">
      {useRender({
        defaultTagName: "tbody",
        render,
        ref,
        props: {
          "data-slot": "table-body",
          role,
          ...props,
          className: cn(tableSlots.body, className),
        },
      })}
    </SectionContext.Provider>
  );
}

export interface TableExpandableProps
  extends Omit<BaseCollapsible.Root.Props, "className" | "render"> {
  className?: string | undefined;
}

/**
 * A row that opens to show more under it: its own row group (`tbody`), holding the row with an
 * `ExpandableTrigger` and the `ExpandablePanel` after it. A Collapsible underneath, so `open`,
 * `defaultOpen`, `onOpenChange`, and `disabled` work as there. Put it where a `Body` would go.
 */
export function TableExpandable({ className, ...props }: TableExpandableProps): ReactElement {
  const role = useRole("rowgroup");
  return (
    <SectionContext.Provider value="body">
      <BaseCollapsible.Root
        data-slot="table-expandable"
        role={role}
        {...props}
        render={<tbody />}
        className={cn(tableSlots.body, tableSlots.expandable, className)}
      />
    </SectionContext.Provider>
  );
}

/** A chevron of two strokes that turn about their own centers: down, flat, then up. */
function Chevron(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className={collapsibleSlots.stroke} data-side="start" d="m6 9 6 6" />
      <path className={collapsibleSlots.stroke} data-side="end" d="m12 15 6-6" />
    </svg>
  );
}

/** Rows of a table that are not a full row of their own: a panel's, a group's label. */
const SPANNING = new Set(["table-panel-row", "table-group-row"]);

// The most a cell can span (HTML clamps colSpan to 1000). A span past the last column adds no
// column to an automatic layout without border spacing, so it covers any table until counted. With
// `table-layout: fixed` it would, so such a table passes `colSpan`.
const ANY_TABLE = 1000;

/**
 * The columns of the table, counted in the browser from its first row of cells; `colSpan` wins.
 * On the server, and until that count, the cell spans any table, so the first paint is right.
 */
function useColumns(ref: { current: HTMLElement | null }, colSpan: number | undefined): number {
  const [measured, setMeasured] = useState(ANY_TABLE);
  // Counted again on each render: a column can come or go.
  useLayoutEffect(() => {
    const table = ref.current?.closest("table");
    if (colSpan !== undefined || !table) return;
    for (const row of table.rows) {
      if (SPANNING.has(row.dataset.slot ?? "")) continue;
      let count = 0;
      for (const cell of row.cells) count += cell.colSpan;
      setMeasured(Math.max(1, count));
      return;
    }
  });
  return colSpan ?? measured;
}

export interface TableExpandableTriggerProps
  extends Omit<BaseCollapsible.Trigger.Props, "className"> {
  className?: string | undefined;
}

/**
 * The button that opens and closes its row's panel. Put the row's title in it, in the title cell:
 * it reads as that text, and its hit area stretches over the whole row, so a click anywhere on the
 * row toggles it, and its focus ring goes around the row. A chevron at the row's end, for the eye
 * only, turns up while open. With no children it is named "Details".
 */
export function TableExpandableTrigger({
  className,
  children,
  ...props
}: TableExpandableTriggerProps): ReactElement {
  return (
    <BaseCollapsible.Trigger
      data-slot="table-expandable-trigger"
      aria-label={children ? undefined : "Details"}
      {...props}
      className={cn(tableSlots.trigger, className)}
    >
      {children}
      <span data-slot="table-expandable-indicator" className={tableSlots.indicator}>
        <Chevron />
      </span>
    </BaseCollapsible.Trigger>
  );
}

export interface TableExpandablePanelProps extends Omit<BaseCollapsible.Panel.Props, "className"> {
  className?: string | undefined;
  /** The columns it spans; by default the table's, counted in the browser. */
  colSpan?: number | undefined;
}

/**
 * What the row shows when open: a row of one cell across every column, whose height opens and
 * closes as a Collapsible's panel. Closed, the cell is empty and only its hairline is left, so the
 * rows keep their pitch. Its content never widens the columns.
 */
export function TableExpandablePanel({
  className,
  colSpan,
  children,
  ...props
}: TableExpandablePanelProps): ReactElement {
  const row = useRef<HTMLTableRowElement | null>(null);
  const columns = useColumns(row, colSpan);
  const rowRole = useRole("row");
  const cellRole = useRole("cell");
  return (
    <tr ref={row} data-slot="table-panel-row" role={rowRole} className={tableSlots.panelRow}>
      <td
        data-slot="table-panel-cell"
        role={cellRole}
        colSpan={columns}
        className={tableSlots.panelCell}
      >
        <BaseCollapsible.Panel
          data-slot="table-expandable-panel"
          {...props}
          className={cn(collapsibleSlots.panel, tableSlots.panel, className)}
        >
          <div data-slot="table-panel-content" className={tableSlots.panelContent}>
            {children}
          </div>
        </BaseCollapsible.Panel>
      </td>
    </tr>
  );
}

export interface TableGroupLabelProps extends Omit<useRender.ComponentProps<"th">, "className"> {
  className?: string | undefined;
  /** The columns it spans; by default the table's, counted in the browser. */
  colSpan?: number | undefined;
}

/**
 * The label of a group of rows: the first row of a `Body`, one heading cell across every column
 * (`th scope="rowgroup"`), so each cell of the group is read with it. One `Body` to a group.
 */
export function TableGroupLabel({
  className,
  colSpan,
  render,
  ref,
  ...props
}: TableGroupLabelProps): ReactElement {
  const row = useRef<HTMLTableRowElement | null>(null);
  const columns = useColumns(row, colSpan);
  const rowRole = useRole("row");
  const headRole = useRole("rowheader");
  const label = useRender({
    defaultTagName: "th",
    render,
    ref,
    props: {
      "data-slot": "table-group-label",
      role: headRole,
      scope: "rowgroup",
      colSpan: columns,
      ...props,
      className: cn(tableSlots.groupLabel, className),
    },
  });
  return (
    <tr ref={row} data-slot="table-group-row" role={rowRole} className={tableSlots.groupRow}>
      {label}
    </tr>
  );
}

export interface TableFooterProps extends Omit<useRender.ComponentProps<"tfoot">, "className"> {
  className?: string | undefined;
}

/** The footer rows, such as totals. */
export function TableFooter({ className, render, ref, ...props }: TableFooterProps): ReactElement {
  const role = useRole("rowgroup");
  return (
    <SectionContext.Provider value="foot">
      {useRender({
        defaultTagName: "tfoot",
        render,
        ref,
        props: {
          "data-slot": "table-footer",
          role,
          ...props,
          className: cn(tableSlots.footer, className),
        },
      })}
    </SectionContext.Provider>
  );
}

export interface TableRowProps extends Omit<useRender.ComponentProps<"tr">, "className"> {
  className?: string | undefined;
}

/** A row. Stacked, it is a block with its first cell as the title. */
export function TableRow({ className, render, ref, ...props }: TableRowProps): ReactElement {
  const role = useRole("row");
  return useRender({
    defaultTagName: "tr",
    render,
    ref,
    props: { "data-slot": "table-row", role, ...props, className: cn(tableSlots.row, className) },
  });
}

export interface TableHeadProps extends Omit<useRender.ComponentProps<"th">, "className"> {
  className?: string | undefined;
}

/**
 * A heading cell (`th`). In the header it is a column heading (`scope="col"`) and its text labels
 * that column's cells when stacked; elsewhere it is a row heading (`scope="row"`).
 */
export function TableHead({
  className,
  render,
  scope,
  ref,
  ...props
}: TableHeadProps): ReactElement {
  const kind = useContext(SectionContext);
  const { setLabel } = useContext(TableContext);
  const el = useRef<HTMLTableCellElement | null>(null);
  const merged = useMergedRefs(el, ref);
  // Registers the text by column index; runs again when the content changes.
  useLayoutEffect(() => {
    const cell = el.current;
    if (cell && kind === "head") setLabel(cell.cellIndex, cell.textContent?.trim() ?? "");
  });
  const role = useRole(kind === "head" ? "columnheader" : "rowheader");
  return useRender({
    defaultTagName: "th",
    render,
    ref: merged,
    props: {
      "data-slot": "table-head",
      role,
      scope: scope ?? (kind === "head" ? "col" : "row"),
      ...props,
      className: cn(tableSlots.head, className),
    },
  });
}

export interface TableCellProps extends Omit<useRender.ComponentProps<"td">, "className"> {
  className?: string | undefined;
}

/** A data cell (`td`). Stacked, it shows its column's heading before its value. */
export function TableCell({
  className,
  render,
  children,
  ref,
  ...props
}: TableCellProps): ReactElement {
  const { labels } = useContext(TableContext);
  const el = useRef<HTMLTableCellElement | null>(null);
  const merged = useMergedRefs(el, ref);
  const [label, setLabel] = useState<string>();
  useLayoutEffect(() => {
    const index = el.current?.cellIndex;
    setLabel(index === undefined ? undefined : labels[index]);
  }, [labels]);
  const role = useRole("cell");
  return useRender({
    defaultTagName: "td",
    render,
    ref: merged,
    props: {
      "data-slot": "table-cell",
      role,
      "data-label": label || undefined,
      ...props,
      className: cn(tableSlots.cell, className),
      // One box for the value, so stacked it sits beside its heading, however it is made up.
      children: (
        <span data-slot="table-value" className={tableSlots.value}>
          {children}
        </span>
      ),
    },
  });
}
