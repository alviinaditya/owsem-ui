// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { type Context, createContext, useContext, useId } from "react";
import { useBeforePaint } from "../lib/use-before-paint";
import type { ChartScale, ChartSegment, ChartValue } from "./chart-scale";

export interface ChartSeries {
  /** The series' name in the legend, the tooltip, and the data table. */
  label: string;
  /** A color of your own in place of the theme's, any CSS color. */
  color?: string | undefined;
}

export type ChartConfig = Record<string, ChartSeries>;

/** A category: what a row has under the `x` key. */
export type ChartX = string | number | Date;

/** The position the tooltip shows. */
export interface ChartPoint {
  x: ChartX;
  /** `x` as `formatX` writes it. */
  label: string;
  /** The series the legend has not hidden. */
  items: { series: string; label: string; value: ChartValue; text: string }[];
}

export type ChartMarkKind = "line" | "area" | "bar";

/** The y axis a series is read on. */
export type ChartAxis = "start" | "end";

export interface ChartMark {
  series: string;
  kind: ChartMarkKind;
  dashed: boolean;
  axis: ChartAxis;
  /** Bars with the same one share a column. */
  stack: string | undefined;
}

export interface ChartState {
  /** The measured box of the plot, 0 × 0 before the first measure. */
  width: number;
  height: number;
  rtl: boolean;
  /** Whether there is a box and data to draw. */
  drawn: boolean;
  plot: { left: number; right: number; top: number; bottom: number };
  /** The start axis' scale, which the grid follows. */
  scale: ChartScale;
  /** The end axis' scale, when a series is read on it. */
  end: ChartScale | undefined;
  /** The scale of a series' own axis. */
  scaleOf(series: string): ChartScale;
  categories: ChartX[];
  /** Every series in `config`, in its order. */
  series: string[];
  hidden: ReadonlySet<string>;
  marks: ReadonlyMap<string, ChartMark>;
  /** The columns of bars shown, in the config's order: they share each category's width. */
  columns: string[];
  /** The column each bar series stands in. */
  column: ReadonlyMap<string, string>;
  /** The segments of the stacked bar series. */
  segments: ReadonlyMap<string, ChartSegment>;
  /** The space each category has along the x axis. */
  band: number;
  /** The x of a category's center, mirrored right to left. */
  xAt(index: number): number;
  /** A distance from the inline start as an x. */
  mirror(x: number): number;
  values(series: string): ChartValue[];
  seriesIndex(series: string): number;
  config: ChartConfig;
  active: number | undefined;
  point(index: number): ChartPoint;
  formatX(value: ChartX, index: number): string;
  formatValue(value: number, series: string): string;
  setMark(id: string, mark: ChartMark | undefined): void;
  setGutter(side: ChartAxis | "bottom", size: number): void;
  toggle(series: string): void;
}

export const ChartContext: Context<ChartState | undefined> = createContext<ChartState | undefined>(
  undefined,
);

export function useChart(): ChartState {
  const chart = useContext(ChartContext);
  if (!chart) throw new Error("OwsemUI: Chart parts must be inside <Chart.Root>.");
  return chart;
}

/** Tells the Root what is drawn: bars need room side by side, and the legend draws its swatches. */
export function useMark({
  series,
  kind,
  axis,
  dashed = false,
  stack,
}: Pick<ChartMark, "series" | "kind" | "axis"> & {
  dashed?: boolean;
  stack?: string | undefined;
}): void {
  const { setMark } = useChart();
  const id = useId();
  // Apart from the next effect, so a change of props keeps the mark's place in the order written.
  useBeforePaint(() => () => setMark(id, undefined), [setMark, id]);
  useBeforePaint(() => {
    setMark(id, { series, kind, axis, dashed, stack });
  }, [setMark, id, series, kind, axis, dashed, stack]);
}
