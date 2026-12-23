// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import {
  type ChartAxis,
  type ChartConfig,
  ChartContext,
  type ChartMark,
  type ChartPoint,
  type ChartState,
  type ChartX,
} from "./chart-context";
import { ChartOverlay, ChartTable } from "./chart-fallbacks";
import { chartMarks, chartScales } from "./chart-marks";
import type { ChartValue } from "./chart-scale";
import { chartSlots } from "./chart-variants";
import { type ChartBox, useBox } from "./use-box";
import { usePosition } from "./use-position";

// The plot's margins with no axis: room for a point's dot and the top tick's label.
const EDGE = 6;
const TOP = 8;

interface Gutter {
  start: number;
  end: number;
  bottom: number;
}

/** A record's value of a series: a finite number, or none. */
function sample(row: object, key: string): ChartValue {
  const value = (row as Record<string, unknown>)[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** A data attribute that is there or not. */
const flag = (on: boolean) => (on ? "" : undefined);

/** What a key's position is announced as. */
const say = ({ label, items }: ChartPoint): string =>
  `${label}: ${items.map((item) => `${item.label} ${item.text}`).join(", ")}`;

/** The series the legend hides, and the way to hide or show one. */
function useHidden(
  controlled: readonly string[] | undefined,
  initial: readonly string[] | undefined,
  onChange: ((hidden: string[]) => void) | undefined,
): [hidden: ReadonlySet<string>, toggle: (series: string) => void] {
  const [own, setOwn] = useState<readonly string[]>(initial ?? []);
  const hidden = new Set(controlled ?? own);
  const toggle = (key: string) => {
    const next = hidden.has(key) ? [...hidden].filter((other) => other !== key) : [...hidden, key];
    setOwn(next);
    onChange?.(next);
  };
  return [hidden, toggle];
}

/** The plot inside the axes, and where each of `count` categories sits along it. */
function layout(box: ChartBox, gutter: Gutter, count: number, banded: boolean) {
  const plot = {
    left: gutter.start || EDGE,
    right: box.width - (gutter.end || EDGE),
    top: TOP,
    bottom: box.height - (gutter.bottom || EDGE),
  };
  const width = Math.max(0, plot.right - plot.left);
  // Bars need a slot each; lines run from the first edge of the plot to the last.
  const band = width / Math.max(1, banded ? count : count - 1);
  const mirror = (value: number) => (box.rtl ? box.width - value : value);
  // How far into the first slot a category's center is.
  const lead = banded ? band / 2 : count > 1 ? 0 : width / 2;
  return {
    plot,
    width,
    band,
    mirror,
    xAt: (index: number) => mirror(plot.left + lead + index * band),
    indexAt: (fraction: number) => {
      const slots =
        (mirror(fraction * box.width) - plot.left - (banded ? band / 2 : 0)) / (band || 1);
      return Math.round(slots);
    },
  };
}

/** The given formats, or ones of the locale's. */
function useFormats(
  locale: string,
  formatX: ((value: ChartX, index: number) => string) | undefined,
  formatValue: ((value: number, series: string) => string) | undefined,
) {
  const fallback = useMemo(() => {
    const number = new Intl.NumberFormat(locale);
    const date = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
    return {
      number: (value: number) => number.format(value),
      category: (value: ChartX) => (value instanceof Date ? date.format(value) : String(value)),
    };
  }, [locale]);
  return { writeX: formatX ?? fallback.category, writeValue: formatValue ?? fallback.number };
}

export interface ChartRootProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "onToggle"> {
  className?: string | undefined;
  /** One record for each position along the x axis. */
  data: readonly object[];
  /** The key of each record's category: a string, a number, or a Date. */
  x: string;
  /** The series, by the key their value has in a record, in the legend's order. */
  config: ChartConfig;
  /** Draws a placeholder and marks the chart busy; data there already stays, dimmed. */
  loading?: boolean | undefined;
  /** For the default formats of numbers and dates. @default "en-US" */
  locale?: string | undefined;
  /** A category in the x axis, the tooltip, and the data table. */
  formatX?: ((value: ChartX, index: number) => string) | undefined;
  /** A value in the y axis, the tooltip, and the data table. */
  formatValue?: ((value: number, series: string) => string) | undefined;
  /** The series the legend hides, controlled. */
  hiddenSeries?: readonly string[] | undefined;
  /** The series hidden at first. */
  defaultHiddenSeries?: readonly string[] | undefined;
  onHiddenSeriesChange?: ((hidden: string[]) => void) | undefined;
  /** A visually hidden table of the data, for screen readers. @default true */
  table?: boolean | undefined;
  /** The heading of the table's category column. @default "Category" */
  xLabel?: string | undefined;
  /** Shown when `data` is empty. @default "No data yet" */
  emptyLabel?: ReactNode | undefined;
  /** Announced while loading. @default "Loading chart" */
  loadingLabel?: string | undefined;
}

/**
 * A chart, drawn in SVG at the size of its box. Put a Grid, the axes, and an Area, a Line, or a Bar
 * for each series in it, then a Tooltip and a Legend. Name it with `aria-label`: the plot is one
 * stop for Tab, and the arrow keys read it.
 */
export function ChartRoot({
  data,
  x,
  config,
  loading = false,
  locale = "en-US",
  formatX,
  formatValue,
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
  table = true,
  xLabel = "Category",
  emptyLabel = "No data yet",
  loadingLabel = "Loading chart",
  "aria-label": label,
  "aria-labelledby": labelledBy,
  className,
  render,
  ref,
  children,
  ...props
}: ChartRootProps): ReactElement {
  const surface = useRef<SVGSVGElement>(null);
  const [gutter, setGutters] = useState({ start: 0, end: 0, bottom: 0 });
  const [marks, setMarks] = useState<ReadonlyMap<string, ChartMark>>(() => new Map());
  const box = useBox(surface);
  const [hidden, toggle] = useHidden(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);

  const setMark = useCallback((id: string, mark: ChartMark | undefined) => {
    setMarks((now) => {
      const next = new Map(now);
      if (mark) next.set(id, mark);
      else next.delete(id);
      return next;
    });
  }, []);
  const setGutter = useCallback((side: ChartAxis | "bottom", size: number) => {
    setGutters((now) => (now[side] === size ? now : { ...now, [side]: size }));
  }, []);

  const series = Object.keys(config);
  const read = new Map(series.map((key) => [key, data.map((row) => sample(row, key))]));
  const values = (key: string): ChartValue[] => read.get(key) ?? [];
  const categories = data.map((row) => (row as Record<string, unknown>)[x] as ChartX);

  const drawn = box.width > 0 && box.height > 0 && data.length > 0;
  const made = chartMarks(series, marks, values, hidden);
  const { column, columns, segments } = made;
  const banded = column.size > 0;
  const { plot, width, band, mirror, xAt, indexAt } = layout(box, gutter, data.length, banded);
  const count = Math.min(5, Math.max(2, Math.floor((plot.bottom - plot.top) / 48)));
  const { scale, end, scaleOf } = chartScales(series, made, count);

  const { writeX, writeValue } = useFormats(locale, formatX, formatValue);
  const text = (value: ChartValue, key: string) => (value === null ? "–" : writeValue(value, key));

  const point = (index: number): ChartPoint => ({
    x: categories[index] as ChartX,
    label: writeX(categories[index] as ChartX, index),
    items: series
      .filter((key) => !hidden.has(key))
      .map((key) => {
        const value = values(key)[index] ?? null;
        return { series: key, label: config[key]?.label ?? key, value, text: text(value, key) };
      }),
  });

  const position = usePosition({
    count: loading || !drawn ? 0 : data.length,
    rtl: box.rtl,
    indexAt,
  });
  const active = position.index;

  const state: ChartState = {
    width: box.width,
    height: box.height,
    rtl: box.rtl,
    drawn,
    plot,
    scale,
    end,
    scaleOf,
    categories,
    series,
    hidden,
    marks,
    columns,
    column,
    segments,
    band,
    xAt,
    mirror,
    values,
    seriesIndex: (key) => Math.max(0, series.indexOf(key)),
    config,
    active,
    point,
    formatX: writeX,
    formatValue: writeValue,
    setMark,
    setGutter,
    toggle,
  };

  const announcement = active !== undefined && position.keys ? say(point(active)) : "";

  const plotted = (
    <>
      <svg
        ref={surface}
        data-slot="chart-surface"
        className={chartSlots.surface}
        role="img"
        aria-label={label}
        aria-labelledby={labelledBy}
        // An image that takes focus: the arrow keys read it.
        tabIndex={data.length > 0 ? 0 : -1}
        {...position.handlers}
      />
      {children}
      <ChartOverlay
        loading={loading}
        bare={data.length === 0}
        kinds={new Set([...marks.values()].flatMap((m) => (hidden.has(m.series) ? [] : m.kind)))}
        emptyLabel={emptyLabel}
        plot={
          box.width && box.height
            ? { x: plot.left, y: plot.top, width, height: Math.max(0, plot.bottom - plot.top) }
            : undefined
        }
      />
      {table && data.length > 0 ? (
        <ChartTable
          caption={label}
          labelledBy={labelledBy}
          columns={[
            { key: "", text: xLabel },
            ...series.map((key) => ({ key, text: config[key]?.label })),
          ]}
          rows={categories.map((category, index) => ({
            key: `row-${index}`,
            header: writeX(category, index),
            cells: series.map((key) => ({ key, text: text(values(key)[index] ?? null, key) })),
          }))}
        />
      ) : null}
      <span role="status" data-slot="chart-status" className={chartSlots.hidden}>
        {loading ? loadingLabel : announcement}
      </span>
    </>
  );

  const defaults = {
    "data-slot": "chart",
    className: cn(chartSlots.root, className),
    "data-loading": flag(loading),
    "data-empty": flag(data.length === 0),
    "data-rtl": flag(box.rtl),
    "aria-busy": loading || undefined,
    children: plotted,
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
  return <ChartContext value={state}>{element}</ChartContext>;
}

export declare namespace ChartRoot {
  type Props = ChartRootProps;
}
