// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { type Context, createContext, useContext, useId } from "react";
import { useBeforePaint } from "../lib/use-before-paint";
import type { ChartScale, ChartValue } from "./chart-scale";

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

export interface ChartMark {
  series: string;
  kind: ChartMarkKind;
  dashed: boolean;
}

export interface ChartState {
  /** The measured box of the plot, 0 × 0 before the first measure. */
  width: number;
  height: number;
  rtl: boolean;
  /** Whether there is a box and data to draw. */
  drawn: boolean;
  plot: { left: number; right: number; top: number; bottom: number };
  scale: ChartScale;
  categories: ChartX[];
  /** Every series in `config`, in its order. */
  series: string[];
  hidden: ReadonlySet<string>;
  marks: ReadonlyMap<string, ChartMark>;
  /** The bar series shown, in the config's order: they share each category's width. */
  bars: string[];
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
  setGutter(side: "left" | "bottom", size: number): void;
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
export function useMark(series: string, kind: ChartMarkKind, dashed = false): void {
  const { setMark } = useChart();
  const id = useId();
  useBeforePaint(() => {
    setMark(id, { series, kind, dashed });
    return () => setMark(id, undefined);
  }, [setMark, id, series, kind, dashed]);
}
