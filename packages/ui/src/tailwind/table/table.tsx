// Generated from components/table by scripts/build-tailwind.ts; do not edit.
"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithRef,
  createContext,
  type FocusEvent,
  type ReactElement,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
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

/** How `Table.Group`'s `onOpenChange` learns why, as `Table.Expandable`'s does. */
export type TableGroupChangeEventDetails = BaseCollapsible.Root.ChangeEventDetails;

function changeDetails(event: MouseEvent, trigger: Element): TableGroupChangeEventDetails {
  let canceled = false;
  let propagates = false;
  return {
    reason: "trigger-press",
    event,
    trigger,
    cancel: () => {
      canceled = true;
    },
    allowPropagation: () => {
      propagates = true;
    },
    get isCanceled() {
      return canceled;
    },
    get isPropagationAllowed() {
      return propagates;
    },
  };
}

interface FoldContextValue {
  open: boolean;
  /** While the rows fold or unfold: the only time they transition. */
  folding: boolean;
  /** The id of the label's text, which describes the add row's button. */
  labelId: string;
  /** Adds a row's id; returns its removal. */
  addRow: (id: string) => () => void;
  toggle: (event: MouseEvent, trigger: Element) => void;
}

/** The collapsible group around, if any: `Table.Group`'s. */
const FoldContext = createContext<FoldContextValue | null>(null);
/** Whether there is one, apart, so the cells render again for nothing else. */
const InGroupContext = createContext(false);
/** The ids of the rows that fold, for the trigger's `aria-controls`: only the label reads them. */
const RowsContext = createContext<readonly string[]>([]);

/** What a row of a Group carries so it folds; nothing outside a Group. */
function useFold(ownId: string | undefined) {
  const group = useContext(FoldContext);
  const generated = useId();
  const id = ownId ?? generated;
  const addRow = group?.addRow;
  useLayoutEffect(() => addRow?.(id), [addRow, id]);
  if (!group) return { id: ownId };
  return {
    id,
    "data-folded": group.open ? undefined : "",
    "data-folding": group.folding ? "" : undefined,
    // Out of the tab order and hidden from assistive technology at once, while it still folds.
    inert: !group.open,
  };
}

/** In a Group, the box whose height folds around a cell's value. */
function useFoldBox(value: ReactNode): ReactNode {
  return useContext(InGroupContext) ? (
    <span data-slot="table-fold" className={tableSlots.fold}>
      {value}
    </span>
  ) : (
    value
  );
}

// The most a cell can span (HTML clamps colSpan to 1000). A span past the last column adds no
// column to an automatic layout without border spacing, so it covers any table until counted. With
// `table-layout: fixed` it would, so such a table passes `colSpan`.
const ANY_TABLE = 1000;

/** The table's columns, counted by its Root for the cells that span them all. */
const ColumnsContext = createContext(ANY_TABLE);

/** Rows of a table that are not a full row of their own: a panel's, a group's label. */
const SPANNING = new Set(["table-panel-row", "table-group-row", "table-add-row"]);

/** The columns of the first row of cells, the header's when there is one. */
function countColumns(table: HTMLTableElement): number {
  for (const row of table.rows) {
    if (SPANNING.has(row.dataset.slot ?? "")) continue;
    let count = 0;
    for (const cell of row.cells) count += cell.colSpan;
    return Math.max(1, count);
  }
  return ANY_TABLE;
}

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

  // Counted again when rows or cells come and go, whichever part rendered them. On the server, and
  // until this count, a spanning cell covers any table, so the first paint is right.
  const [columns, setColumns] = useState(ANY_TABLE);
  useLayoutEffect(() => {
    const table = scroller.current?.querySelector("table");
    if (!table) return;
    const count = () => setColumns(countColumns(table));
    count();
    const observer = new MutationObserver(count);
    observer.observe(table, { childList: true, subtree: true, attributeFilter: ["colspan"] });
    return () => observer.disconnect();
  }, []);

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
  const card = useRender({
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
  });
  // A table inside a cell of a Group is its own: nothing in it folds with the rows around it.
  return (
    <TableContext.Provider value={context}>
      <ColumnsContext.Provider value={columns}>
        <FoldContext.Provider value={null}>
          <InGroupContext.Provider value={false}>{card}</InGroupContext.Provider>
        </FoldContext.Provider>
      </ColumnsContext.Provider>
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

export interface TableGroupProps extends Omit<useRender.ComponentProps<"tbody">, "className"> {
  className?: string | undefined;
  /** Whether its rows show, when controlled. */
  open?: boolean | undefined;
  /** Whether its rows show at first. @default true */
  defaultOpen?: boolean | undefined;
  /** Called when the label's button asks to open or close; `eventDetails.cancel()` refuses. */
  onOpenChange?: ((open: boolean, eventDetails: TableGroupChangeEventDetails) => void) | undefined;
}

/**
 * A group of rows that folds: a row group (`tbody`) whose `GroupLabel` becomes a button, folding
 * the rows and the add row under it. Folded rows keep their cells' widths, so the columns never
 * move, and leave the tab order and the accessibility tree. Put it where a `Body` would go.
 */
export function TableGroup({
  className,
  render,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  onFocus,
  onBlur,
  ref,
  ...props
}: TableGroupProps): ReactElement {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  // Set in the render that changes `open`, so the rows have their transition when they change; a
  // mount or a change of layout never animates.
  const [shown, setShown] = useState(open);
  // The state the rows are on their way to, while they move.
  const [target, setTarget] = useState<boolean | null>(null);
  if (shown !== open) {
    setShown(open);
    setTarget(open);
  }
  const folding = target !== null;
  const body = useRef<HTMLTableSectionElement | null>(null);
  const merged = useMergedRefs(body, ref);
  useEffect(() => {
    const el = body.current;
    if (!el || target === null) return;
    let live = true;
    // Only transitions: a spinner in a cell never finishes. With reduced motion there are none.
    const moving = el
      .getAnimations({ subtree: true })
      .filter((animation) => "transitionProperty" in animation);
    Promise.allSettled(moving.map((animation) => animation.finished)).then(() => {
      if (live) setTarget(null);
    });
    return () => {
      live = false;
    };
  }, [target]);

  // Focus inside a row that folds goes to the group's button, not to the document's start. It is
  // remembered, since a browser may take it from an inert row before this effect runs.
  const held = useRef<Element | null>(null);
  useLayoutEffect(() => {
    const el = body.current;
    const focused = held.current;
    if (open || !el || !focused?.closest("[data-folded]")) return;
    const active = el.ownerDocument.activeElement;
    if (active !== focused && active !== el.ownerDocument.body) return;
    el.querySelector<HTMLElement>(
      ':scope > [data-slot="table-group-row"] [data-slot="table-group-trigger"]',
    )?.focus();
  }, [open]);

  const [rows, setRows] = useState<readonly string[]>([]);
  const addRow = useCallback((id: string) => {
    setRows((current) => [...current, id]);
    return () => setRows((current) => current.filter((row) => row !== id));
  }, []);
  const toggle = useCallback(
    (event: MouseEvent, trigger: Element) => {
      const details = changeDetails(event, trigger);
      onOpenChange?.(!open, details);
      if (!details.isCanceled) setOwnOpen(!open);
    },
    [open, onOpenChange],
  );
  const labelId = useId();
  const group = useMemo(
    () => ({ open, folding, labelId, addRow, toggle }),
    [open, folding, labelId, addRow, toggle],
  );
  const role = useRole("rowgroup");
  const element = useRender({
    defaultTagName: "tbody",
    render,
    ref: merged,
    props: {
      "data-slot": "table-group",
      role,
      ...props,
      onFocus: (event: FocusEvent<HTMLTableSectionElement>) => {
        onFocus?.(event);
        held.current = event.target;
      },
      onBlur: (event: FocusEvent<HTMLTableSectionElement>) => {
        onBlur?.(event);
        // Taken by `inert`, it is still to be moved.
        if (!event.target.closest("[inert]")) held.current = null;
      },
      className: cn(tableSlots.body, className),
      "data-closed": open ? undefined : "",
    },
  });
  return (
    <SectionContext.Provider value="body">
      <FoldContext.Provider value={group}>
        <InGroupContext.Provider value>
          <RowsContext.Provider value={rows}>{element}</RowsContext.Provider>
        </InGroupContext.Provider>
      </FoldContext.Provider>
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
  const counted = useContext(ColumnsContext);
  const rowRole = useRole("row");
  const cellRole = useRole("cell");
  return (
    <tr data-slot="table-panel-row" role={rowRole} className={tableSlots.panelRow}>
      <td
        data-slot="table-panel-cell"
        role={cellRole}
        colSpan={colSpan ?? counted}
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

/** Props for the button inside a part: any of a button's, `render` and `ref` too. */
export type TableTriggerProps = Omit<useRender.ComponentProps<"button">, "className"> & {
  className?: string | undefined;
};

export interface TableGroupLabelProps extends Omit<useRender.ComponentProps<"th">, "className"> {
  className?: string | undefined;
  /** The columns it spans; by default the table's, counted in the browser. */
  colSpan?: number | undefined;
  /** How many the group holds, shown after the label. */
  count?: ReactNode;
  /** Props for the button that folds a `Table.Group`. */
  triggerProps?: TableTriggerProps | undefined;
}

/**
 * The label of a group of rows: the first row of a `Body` or a `Group`, one heading cell across
 * every column (`th scope="rowgroup"`), so each cell of the group is read with it. In a `Group` it
 * holds the button that folds the rows.
 */
export function TableGroupLabel({
  className,
  colSpan,
  count,
  triggerProps,
  children,
  render,
  ref,
  ...props
}: TableGroupLabelProps): ReactElement {
  const columns = useContext(ColumnsContext);
  const rowRole = useRole("row");
  const headRole = useRole("rowheader");
  const group = useContext(FoldContext);
  const rows = useContext(RowsContext);
  const counted =
    count === undefined || count === null ? null : (
      <span data-slot="table-group-count" className={tableSlots.groupCount}>
        {count}
      </span>
    );
  const {
    className: triggerClass,
    render: triggerRender,
    ref: triggerRef,
    onClick,
    ...trigger
  } = triggerProps ?? {};
  const button = useRender({
    defaultTagName: "button",
    render: triggerRender,
    ref: triggerRef,
    enabled: group !== null,
    props: {
      type: triggerRender ? undefined : "button",
      "aria-expanded": group?.open,
      "aria-controls": rows.join(" ") || undefined,
      children: (
        <>
          <span data-slot="table-group-chevron" className={tableSlots.groupChevron}>
            <Chevron />
          </span>
          <span data-slot="table-group-text" id={group?.labelId} className={tableSlots.groupText}>
            {children}
          </span>
          {counted}
        </>
      ),
      ...trigger,
      // Found by this, so it stays.
      "data-slot": "table-group-trigger",
      className: cn(tableSlots.groupTrigger, triggerClass),
      onClick: (event: ReactMouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) group?.toggle(event.nativeEvent, event.currentTarget);
      },
    },
  });
  const label = useRender({
    defaultTagName: "th",
    render,
    ref,
    props: {
      "data-slot": "table-group-label",
      role: headRole,
      scope: "rowgroup",
      colSpan: colSpan ?? columns,
      "data-collapsible": group ? "" : undefined,
      children: group ? (
        button
      ) : counted ? (
        <>
          {children} {counted}
        </>
      ) : (
        children
      ),
      ...props,
      className: cn(tableSlots.groupLabel, className),
    },
  });
  return (
    <tr data-slot="table-group-row" role={rowRole} className={tableSlots.groupRow}>
      {label}
    </tr>
  );
}

/** The add row's sign, for the eye only. */
function Plus(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export interface TableAddRowProps
  extends Omit<useRender.ComponentProps<"tr">, "className" | "onClick"> {
  className?: string | undefined;
  /** The columns it spans; by default the table's, counted in the browser. */
  colSpan?: number | undefined;
  /** Before the label; `null` leaves it out. @default a plus */
  icon?: ReactNode;
  /** When the button is pressed. */
  onClick?: ComponentPropsWithRef<"button">["onClick"] | undefined;
  /** Turns the button off. */
  disabled?: boolean | undefined;
  /** Props for the button; `render={<a href="..." />}` makes it a link. */
  triggerProps?: TableTriggerProps | undefined;
}

/**
 * A last row holding one quiet button across the table, to add to a group or to the body. `ref`,
 * `render`, `className`, and other props are the row's; `triggerProps` are the button's. Its label,
 * the children, is "Add row" by default. In a `Group` the group's label describes it.
 */
export function TableAddRow({
  className,
  colSpan,
  icon = <Plus />,
  children = "Add row",
  onClick,
  disabled,
  triggerProps,
  render,
  id,
  ref,
  ...props
}: TableAddRowProps): ReactElement {
  const columns = useContext(ColumnsContext);
  const rowRole = useRole("row");
  const cellRole = useRole("cell");
  const fold = useFold(id);
  const labelId = useContext(FoldContext)?.labelId;
  const {
    className: triggerClass,
    render: triggerRender,
    ref: triggerRef,
    onClick: onTriggerClick,
    "aria-describedby": describedBy,
    ...trigger
  } = triggerProps ?? {};
  const button = useRender({
    defaultTagName: "button",
    render: triggerRender,
    ref: triggerRef,
    props: {
      "data-slot": "table-add-button",
      type: triggerRender ? undefined : "button",
      disabled,
      children: (
        <>
          {icon === null ? null : (
            <span data-slot="table-add-icon" className={tableSlots.addIcon}>
              {icon}
            </span>
          )}
          {children}
        </>
      ),
      ...trigger,
      "aria-describedby": [labelId, describedBy].filter(Boolean).join(" ") || undefined,
      className: cn(tableSlots.addButton, triggerClass),
      onClick: (event: ReactMouseEvent<HTMLButtonElement>) => {
        onTriggerClick?.(event);
        if (!event.defaultPrevented) onClick?.(event);
      },
    },
  });
  return useRender({
    defaultTagName: "tr",
    render,
    ref,
    props: {
      "data-slot": "table-add-row",
      role: rowRole,
      ...props,
      ...fold,
      className: cn(tableSlots.addRow, className),
      children: (
        <td
          data-slot="table-add-cell"
          role={cellRole}
          colSpan={colSpan ?? columns}
          className={tableSlots.addCell}
        >
          <span data-slot="table-fold" className={tableSlots.fold}>
            {button}
          </span>
        </td>
      ),
    },
  });
}

export interface TableRowActionProps extends Omit<useRender.ComponentProps<"button">, "className"> {
  className?: string | undefined;
}

/**
 * Makes a row clickable: put the row's title in it, in the title cell. It reads as that text, and
 * its hit area stretches over the whole row, while the row's other controls, such as a checkbox,
 * stay their own targets. A button; `render={<a href="..." />}` makes it a link.
 */
export function TableRowAction({
  className,
  render,
  ref,
  ...props
}: TableRowActionProps): ReactElement {
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      "data-slot": "table-row-action",
      type: render ? undefined : "button",
      ...props,
      className: cn(tableSlots.action, className),
    },
  });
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
  /** Marks it as selected: an accent tint. Say it to assistive technology with a checkbox. */
  selected?: boolean | undefined;
}

/** A row. Stacked, it is a block with its first cell as the title. */
export function TableRow({
  className,
  render,
  selected,
  id,
  ref,
  ...props
}: TableRowProps): ReactElement {
  const role = useRole("row");
  const fold = useFold(id);
  return useRender({
    defaultTagName: "tr",
    render,
    ref,
    props: {
      "data-slot": "table-row",
      role,
      "data-selected": selected ? "" : undefined,
      ...props,
      ...fold,
      className: cn(tableSlots.row, className),
    },
  });
}

export interface TableHeadProps extends Omit<useRender.ComponentProps<"th">, "className"> {
  className?: string | undefined;
  /** Makes its column only as wide as its content, such as a column of checkboxes. */
  fit?: boolean | undefined;
}

/**
 * A heading cell (`th`). In the header it is a column heading (`scope="col"`) and its text labels
 * that column's cells when stacked; elsewhere it is a row heading (`scope="row"`).
 */
export function TableHead({
  className,
  render,
  scope,
  fit,
  children,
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
  const inGroup = useContext(InGroupContext);
  const content = useFoldBox(
    inGroup ? (
      <span data-slot="table-value" className={tableSlots.value}>
        {children}
      </span>
    ) : (
      children
    ),
  );
  return useRender({
    defaultTagName: "th",
    render,
    ref: merged,
    props: {
      "data-slot": "table-head",
      role,
      scope: scope ?? (kind === "head" ? "col" : "row"),
      "data-fit": fit ? "" : undefined,
      ...props,
      className: cn(tableSlots.head, className),
      children: content,
    },
  });
}

export interface TableCellProps extends Omit<useRender.ComponentProps<"td">, "className"> {
  className?: string | undefined;
  /** Makes its column only as wide as its content, such as a column of checkboxes. */
  fit?: boolean | undefined;
}

/** A data cell (`td`). Stacked, it shows its column's heading before its value. */
export function TableCell({
  className,
  render,
  children,
  fit,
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
  // One box for the value, so stacked it sits beside its heading, however it is made up.
  const content = useFoldBox(
    <span data-slot="table-value" className={tableSlots.value}>
      {children}
    </span>,
  );
  return useRender({
    defaultTagName: "td",
    render,
    ref: merged,
    props: {
      "data-slot": "table-cell",
      role,
      "data-label": label || undefined,
      "data-fit": fit ? "" : undefined,
      ...props,
      className: cn(tableSlots.cell, className),
      children: content,
    },
  });
}
