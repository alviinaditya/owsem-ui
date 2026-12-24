// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
// A row of the grid, and a connector. Both are memoized: a drag or a spring draws again only what
// moved. A treegrid of divs: bars are placed along the days, which a table cannot do. Its cells
// take no focus; the bars in them do.
// biome-ignore-all lint/a11y/useSemanticElements: see above
// biome-ignore-all lint/a11y/useFocusableInteractive: see above
"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { GanttBarContent } from "./gantt-bar";
import type { GanttState } from "./gantt-context";
import { itemDays, linkPath } from "./gantt-scale";
import type { GanttItem } from "./gantt-types";
import { ganttSlots } from "./gantt-variants";
import { type DragMode, draggedDays, type GanttDrag } from "./use-gantt-drag";

/** What a bar asks of the chart. The same object for as long as the chart is there. */
export interface GanttBarActions {
  press: (event: PointerEvent<HTMLElement>, item: GanttItem, mode: DragMode) => void;
  click: (item: GanttItem) => void;
  key: (event: KeyboardEvent<HTMLElement>, item: GanttItem) => void;
  activate: (id: string | undefined) => void;
  outside: (id: string, outside: boolean) => void;
}

export interface GanttRowProps {
  gantt: GanttState;
  item: GanttItem;
  /** Its depth in the treegrid; none in a plain grid. */
  level: number | undefined;
  /** Its bar's first day, from the first one shown, and its length; none while folded away. */
  x: number | undefined;
  w: number | undefined;
  /** The drag, when it is this item's. */
  held: GanttDrag | null;
  linked: boolean;
  outside: boolean;
  description: string;
  descriptionId: string;
  keysId: string;
  /** A day in layout px, and the first day shown. */
  day: number;
  first: number;
  dates: (start: number, end: number) => string;
  actions: GanttBarActions;
}

/** What a bar of days holds: its progress, its content, and its edges. */
function BarSpan({
  item,
  width,
  editable,
  onOutside,
  children,
}: {
  item: GanttItem;
  width: number;
  editable: boolean;
  onOutside: (outside: boolean) => void;
  children: ReactNode;
}) {
  return (
    <>
      {item.progress === undefined ? null : (
        <span
          data-slot="gantt-progress"
          className={ganttSlots.progress}
          style={{ "--_done": Math.min(1, Math.max(0, item.progress)) } as CSSProperties}
        />
      )}
      <GanttBarContent width={width} onOutside={onOutside}>
        {children}
      </GanttBarContent>
      {editable
        ? (["start", "end"] as const).map((edge) => (
            <span
              key={edge}
              data-slot="gantt-handle"
              data-edge={edge}
              className={ganttSlots.handle}
              aria-hidden="true"
            />
          ))
        : null}
    </>
  );
}

function GanttBar({
  gantt,
  item,
  x,
  w,
  held,
  linked,
  outside,
  description,
  descriptionId,
  keysId,
  day,
  first,
  dates,
  actions,
}: GanttRowProps & { x: number; w: number }) {
  const editable = !!gantt.onItemChange;
  const tone = gantt.getTone?.(item);
  const toned = tone === undefined ? {} : ({ "--_tone": tone } as CSSProperties);
  const at = (from: number, days: number) =>
    ({ ...toned, "--_x": from, "--_w": days }) as CSSProperties;
  const label = gantt.renderBar ? gantt.renderBar(item) : gantt.getLabel(item);
  const target = held ? draggedDays(held, true) : itemDays(item);
  return (
    <>
      {held ? (
        <span
          data-slot="gantt-ghost"
          data-milestone={item.milestone ? "" : undefined}
          className={ganttSlots.ghost}
          style={at(held.start - first, held.end - held.start + 1)}
          aria-hidden="true"
        />
      ) : null}
      <button
        type="button"
        data-slot="gantt-bar"
        data-id={item.id}
        data-milestone={item.milestone ? "" : undefined}
        data-editable={editable ? "" : undefined}
        data-dragging={held?.mode}
        data-linked={linked ? "" : undefined}
        data-outside={outside ? "" : undefined}
        className={cn(item.milestone ? ganttSlots.milestone : ganttSlots.bar)}
        style={at(x, w)}
        aria-label={gantt.getLabel(item)}
        aria-describedby={editable ? `${descriptionId} ${keysId}` : descriptionId}
        onPointerDown={
          editable
            ? (event) => {
                const edge = (event.target as Element)
                  .closest<HTMLElement>("[data-edge]")
                  ?.getAttribute("data-edge") as DragMode | undefined;
                actions.press(event, item, edge ?? "move");
              }
            : undefined
        }
        // An image or a link inside the bar would otherwise start a native drag, which ends this one.
        onDragStart={(event) => event.preventDefault()}
        onClick={() => actions.click(item)}
        onKeyDown={(event) => actions.key(event, item)}
        onPointerEnter={() => actions.activate(item.id)}
        onPointerLeave={() => actions.activate(undefined)}
        onFocus={() => actions.activate(item.id)}
        onBlur={() => actions.activate(undefined)}
      >
        {item.milestone ? (
          <>
            <span data-slot="gantt-diamond" className={ganttSlots.diamond} />
            <span data-slot="gantt-bar-content" className={ganttSlots.barContent}>
              {label}
            </span>
          </>
        ) : (
          <BarSpan
            item={item}
            width={w * day}
            editable={editable}
            onOutside={(out) => actions.outside(item.id, out)}
          >
            {label}
          </BarSpan>
        )}
      </button>
      {held ? (
        <span data-slot="gantt-tip" className={ganttSlots.tip} style={at(x, w)} aria-hidden="true">
          {dates(target.start, target.end)}
        </span>
      ) : null}
      {/* Read through aria-describedby only, so browsing does not meet it twice. */}
      <span id={descriptionId} data-slot="gantt-description" className={ganttSlots.hidden} hidden>
        {description}
      </span>
    </>
  );
}

export const GanttRow: React.NamedExoticComponent<GanttRowProps> = memo(function GanttRow(
  props: GanttRowProps,
) {
  const { gantt, item, level, x, w } = props;
  return (
    <div
      role="row"
      aria-level={level}
      data-slot="gantt-row"
      data-id={item.id}
      className={ganttSlots.row}
    >
      <div role="rowheader" data-slot="gantt-row-header" className={ganttSlots.rowHeader}>
        {gantt.renderRow ? (
          gantt.renderRow(item)
        ) : (
          <span data-slot="gantt-row-label" className={ganttSlots.rowLabel}>
            {gantt.getLabel(item)}
          </span>
        )}
      </div>
      <div role="gridcell" data-slot="gantt-cell" className={ganttSlots.cell}>
        {x === undefined || w === undefined ? null : <GanttBar {...props} x={x} w={w} />}
      </div>
    </div>
  );
});

export interface GanttLinkProps {
  from: string;
  to: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  row: number;
  lit: boolean;
  opacity: number;
}

export const GanttLink: React.NamedExoticComponent<GanttLinkProps> = memo(function GanttLink({
  from,
  to,
  x1,
  y1,
  x2,
  y2,
  row,
  lit,
  opacity,
}: GanttLinkProps) {
  return (
    <g
      data-slot="gantt-link"
      data-from={from}
      data-to={to}
      data-active={lit ? "" : undefined}
      className={ganttSlots.link}
      opacity={opacity}
    >
      <path
        data-slot="gantt-link-line"
        className={ganttSlots.linkLine}
        d={linkPath([x1, y1], [x2, y2], row)}
      />
      <path
        data-slot="gantt-link-arrow"
        className={ganttSlots.linkArrow}
        d={`M${x2 - 4} ${y2 - 3.5}L${x2} ${y2}L${x2 - 4} ${y2 + 3.5}`}
      />
    </g>
  );
});
