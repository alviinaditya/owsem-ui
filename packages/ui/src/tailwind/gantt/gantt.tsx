// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { type Weekday, weekStartOf } from "../lib/dates";
import { Button, type ButtonProps } from "../button/button";
import {
  ToggleGroupItem,
  ToggleGroupRoot,
  type ToggleGroupRootProps,
} from "../toggle-group/toggle-group";
import { GanttChart } from "./gantt-chart";
import { GanttContext, type GanttState, useGantt } from "./gantt-context";
import { ganttLabels } from "./gantt-labels";
import type {
  GanttChange,
  GanttGroup,
  GanttItem,
  GanttLabels,
  GanttRange,
  GanttScale,
} from "./gantt-types";
import { ganttSlots } from "./gantt-variants";

/** A value of the app's, or the part's own. */
function useControlled<T>(
  value: T | undefined,
  initial: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [own, setOwn] = useState(initial);
  return [
    value ?? own,
    (next) => {
      setOwn(next);
      onChange?.(next);
    },
  ];
}

export interface GanttRootProps<T extends GanttItem = GanttItem>
  extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
  items: readonly T[];
  /** The rows' groups, in order. Items without one come first. */
  groups?: readonly GanttGroup[] | undefined;
  /** An item's name: in its row and bar, and to screen readers. @default its `title` */
  getLabel?: ((item: T) => string) | undefined;
  /** The content of a row's first cell, in place of the label. */
  renderRow?: ((item: T) => ReactNode) | undefined;
  /** The content of a bar, in place of the label. */
  renderBar?: ((item: T) => ReactNode) | undefined;
  /** The content of a group row, in place of its title and count. */
  renderGroup?: ((group: GanttGroup, items: T[]) => ReactNode) | undefined;
  /** A bar's color, any CSS color. @default the accent */
  getTone?: ((item: T) => string | undefined) | undefined;
  /** Makes bars movable and resizable. Update `items` from it, or the bar springs back. */
  onItemChange?: ((change: GanttChange) => void) | undefined;
  /** A bar was clicked, or pressed with Enter or Space: open the app's own detail. */
  onItemActivate?: ((item: T) => void) | undefined;
  /** A column per day (`week`) or per week (`month`), controlled. */
  scale?: GanttScale | undefined;
  /** @default "week" */
  defaultScale?: GanttScale | undefined;
  onScaleChange?: ((scale: GanttScale) => void) | undefined;
  /** The first and last day shown. @default the items and today, with room around */
  range?: GanttRange | undefined;
  /** The day of the today line; `null` for none. @default the client's day */
  today?: Date | null | undefined;
  /** 0 for Sunday to 6 for Saturday. @default the locale's */
  weekStartsOn?: Weekday | undefined;
  /** @default "en-US" */
  locale?: string | undefined;
  /** The ids of the folded groups, controlled. */
  collapsedGroups?: readonly string[] | undefined;
  defaultCollapsedGroups?: readonly string[] | undefined;
  onCollapsedGroupsChange?: ((ids: string[]) => void) | undefined;
  /** A row's height in px, in place of 2.5rem. */
  rowHeight?: number | undefined;
  /**
   * A column's width in px: a day in the week scale, a week in the month scale. One number is used
   * in both; give `{ week, month }` to set them apart.
   */
  columnWidth?: number | Partial<Record<GanttScale, number>> | undefined;
  /** The width of the rows' column in px, in place of 15rem (8.5rem in a narrow chart). */
  rowHeaderWidth?: number | undefined;
  labels?: Partial<GanttLabels> | undefined;
  /** A visually hidden table of the items, for screen readers. @default true */
  table?: boolean | undefined;
}

/**
 * A timeline of work: rows on the left, their bars over days on the right. With no children it
 * draws the Toolbar and the Chart. Name it with `aria-label`.
 */
export function GanttRoot<T extends GanttItem = GanttItem>({
  items,
  groups = [],
  getLabel,
  renderRow,
  renderBar,
  renderGroup,
  getTone,
  onItemChange,
  onItemActivate,
  scale: scaleProp,
  defaultScale = "week",
  onScaleChange,
  range,
  today,
  weekStartsOn,
  locale = "en-US",
  collapsedGroups,
  defaultCollapsedGroups,
  onCollapsedGroupsChange,
  rowHeight,
  columnWidth,
  rowHeaderWidth,
  labels,
  table = true,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  className,
  style,
  render,
  ref,
  children,
  ...props
}: GanttRootProps<T>): ReactElement {
  const [scale, setScale] = useControlled(scaleProp, defaultScale, onScaleChange);
  const [folded, setFolded] = useControlled<readonly string[]>(
    collapsedGroups,
    defaultCollapsedGroups ?? [],
    onCollapsedGroupsChange && ((ids) => onCollapsedGroupsChange([...ids])),
  );
  const todayScroll = useRef<(() => void) | null>(null);
  const collapsed = new Set(folded);
  const column = typeof columnWidth === "object" ? columnWidth[scale] : columnWidth;

  // The parts read items as GanttItem; only the app's own functions see them as T.
  const state: GanttState = {
    items,
    groups,
    getLabel: (getLabel as GanttState["getLabel"] | undefined) ?? ((item) => item.title ?? item.id),
    renderRow: renderRow as GanttState["renderRow"],
    renderBar: renderBar as GanttState["renderBar"],
    renderGroup: renderGroup as GanttState["renderGroup"],
    getTone: getTone as GanttState["getTone"],
    onItemChange,
    onItemActivate: onItemActivate as GanttState["onItemActivate"],
    scale,
    setScale,
    range,
    today,
    weekStartsOn: weekStartsOn ?? weekStartOf(locale),
    locale,
    collapsed,
    toggleGroup: (id) =>
      setFolded(collapsed.has(id) ? folded.filter((other) => other !== id) : [...folded, id]),
    labels: { ...ganttLabels, ...labels },
    table,
    label,
    labelledBy,
    todayScroll,
  };

  const defaults = {
    "data-slot": "gantt",
    className: cn(ganttSlots.root, className),
    "data-scale": scale,
    style: {
      ...(rowHeight === undefined ? null : { "--_row": `${rowHeight}px` }),
      ...(column === undefined ? null : { "--_col": `${column}px` }),
      ...(rowHeaderWidth === undefined ? null : { "--_side-set": `${rowHeaderWidth}px` }),
      ...style,
    } as React.CSSProperties,
    children: children ?? (
      <>
        <GanttToolbar />
        <GanttChart />
      </>
    ),
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
  return <GanttContext value={state}>{element}</GanttContext>;
}

export interface GanttToolbarProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** The row above the chart. With no children it holds the ScaleToggle and the TodayButton. */
export function GanttToolbar({
  className,
  render,
  ref,
  children,
  ...props
}: GanttToolbarProps): ReactElement {
  const defaults = {
    "data-slot": "gantt-toolbar",
    className: cn(ganttSlots.toolbar, className),
    children: children ?? (
      <>
        <GanttScaleToggle />
        <GanttTodayButton />
      </>
    ),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export type GanttScaleToggleProps = Omit<
  ToggleGroupRootProps,
  "value" | "defaultValue" | "onValueChange" | "multiple" | "children"
>;

/** Weeks or months, a Toggle Group. */
export function GanttScaleToggle({ className, ...props }: GanttScaleToggleProps): ReactElement {
  const { scale, setScale, labels } = useGantt();
  return (
    <ToggleGroupRoot
      data-slot="gantt-scale"
      size="sm"
      aria-label={labels.scale}
      {...props}
      value={[scale]}
      // Pressing the pressed one keeps it: the chart always has a scale.
      onValueChange={([next]) => next && setScale(next as GanttScale)}
      className={cn(ganttSlots.scale, className)}
    >
      <ToggleGroupItem value="week">{labels.weeks}</ToggleGroupItem>
      <ToggleGroupItem value="month">{labels.months}</ToggleGroupItem>
    </ToggleGroupRoot>
  );
}

export type GanttTodayButtonProps = ButtonProps;

/** Scrolls the chart to today. */
export function GanttTodayButton({
  className,
  onClick,
  children,
  ...props
}: GanttTodayButtonProps): ReactElement {
  const { labels, todayScroll } = useGantt();
  return (
    <Button
      data-slot="gantt-today"
      variant="secondary"
      size="sm"
      {...props}
      className={cn(ganttSlots.todayButton, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) todayScroll.current?.();
      }}
    >
      {children ?? labels.today}
    </Button>
  );
}

export declare namespace GanttRoot {
  type Props<T extends GanttItem = GanttItem> = GanttRootProps<T>;
}
export declare namespace GanttToolbar {
  type Props = GanttToolbarProps;
}
export declare namespace GanttScaleToggle {
  type Props = GanttScaleToggleProps;
}
export declare namespace GanttTodayButton {
  type Props = GanttTodayButtonProps;
}
