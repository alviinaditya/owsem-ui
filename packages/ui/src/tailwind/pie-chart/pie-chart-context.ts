// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { type Context, createContext, useContext } from "react";

export interface PieChartSlice {
  /** The slice's name in the legend, the tooltip, and the data table. */
  label: string;
  /** A color of your own in place of the theme's, any CSS color. */
  color?: string | undefined;
}

/** Each slice by the name its record has. */
export type PieChartConfig = Record<string, PieChartSlice>;

/** The slice the tooltip shows. */
export interface PieChartPoint {
  name: string;
  label: string;
  value: number;
  /** `value` as `formatValue` writes it. */
  text: string;
  /** The slice's part of the slices shown, 0 to 1. */
  share: number;
  /** `share` as a percent of the locale's. */
  percent: string;
}

export interface PieChartEntry {
  /** The record's own, since two may share a name. */
  key: string;
  name: string;
  label: string;
  /** Null for a value below zero or not a number. */
  value: number | null;
  text: string;
  /** 0 for a slice that is hidden or has nothing. */
  share: number;
  percent: string;
  hidden: boolean;
  /** Which of the theme's colors it takes. */
  color: number;
  /** A color from the config. */
  own: string | undefined;
}

export interface PieChartState {
  /** The measured box of the pie, 0 × 0 before the first measure. */
  width: number;
  height: number;
  rtl: boolean;
  donut: boolean;
  /** The outer and inner radius; 0 before the first measure, the inner 0 for a pie. */
  radius: number;
  hole: number;
  loading: boolean;
  /** Whether no value is above zero. */
  empty: boolean;
  /** Every record, in the data's order. */
  slices: PieChartEntry[];
  /** The position in `slices` of the one the tooltip shows. */
  active: number | undefined;
  toggle(name: string): void;
}

export const PieChartContext: Context<PieChartState | undefined> = createContext<
  PieChartState | undefined
>(undefined);

export function usePieChart(): PieChartState {
  const chart = useContext(PieChartContext);
  if (!chart) throw new Error("OwsemUI: PieChart parts must be inside <PieChart.Root>.");
  return chart;
}
