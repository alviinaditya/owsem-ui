// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
// What the marks written in a Chart make of its series: each one's axis, stack, and column.

import type { ChartAxis, ChartMark } from "./chart-context";
import {
  type ChartScale,
  type ChartSegment,
  type ChartValue,
  chartScale,
  chartStack,
} from "./chart-scale";

export interface ChartMarks {
  axisOf(series: string): ChartAxis;
  /** The column each bar series stands in. */
  column: Map<string, string>;
  /** The columns shown, in the config's order. */
  columns: string[];
  /** The segments of the stacked bar series. */
  segments: Map<string, ChartSegment>;
  /** The values an axis' scale holds. */
  domain(axis: ChartAxis): ChartValue[];
}

export function chartMarks(
  series: readonly string[],
  marks: ReadonlyMap<string, ChartMark>,
  values: (series: string) => ChartValue[],
  hidden: ReadonlySet<string>,
): ChartMarks {
  const all = [...marks.values()];
  const axisOf = (key: string): ChartAxis =>
    all.some((mark) => mark.series === key && mark.axis === "end") ? "end" : "start";

  // Each stack's series, in the order their bars are written.
  const stacks = new Map<string, string[]>();
  const column = new Map<string, string>();
  const known = new Set(series);
  for (const { series: key, kind, stack } of all) {
    if (kind !== "bar" || column.has(key) || !known.has(key)) continue;
    const id = stack === undefined ? `series:${key}` : `stack:${axisOf(key)}:${stack}`;
    column.set(key, id);
    if (stack !== undefined) stacks.set(id, [...(stacks.get(id) ?? []), key]);
  }

  const segments = new Map<string, ChartSegment>();
  for (const members of stacks.values()) {
    const piled = chartStack(
      members.map((key) => ({ values: values(key), hidden: hidden.has(key) })),
    );
    members.forEach((key, i) => {
      segments.set(key, piled[i] as ChartSegment);
    });
  }

  // A column stands where its first series is in the config, while any of its series shows.
  const shown = new Set(series.filter((key) => !hidden.has(key)).map((key) => column.get(key)));
  const columns = [...new Set(series.flatMap((key) => column.get(key) ?? []))].filter((id) =>
    shown.has(id),
  );

  // An axis holds what shows on it, a stack up to its total; all of it hidden, it keeps its range.
  const domain = (axis: ChartAxis): ChartValue[] => {
    const own = series.filter((key) => axisOf(key) === axis);
    const visible = own.filter((key) => !hidden.has(key));
    return (visible.length ? visible : own).flatMap(
      (key) => (visible.length ? segments.get(key)?.end : undefined) ?? values(key),
    );
  };

  return { axisOf, column, columns, segments, domain };
}

/** The scale of each axis: `end` only while a series is read on it. */
export function chartScales(
  series: readonly string[],
  { axisOf, domain }: ChartMarks,
  count: number,
): { scale: ChartScale; end: ChartScale | undefined; scaleOf: (series: string) => ChartScale } {
  const scale = chartScale(domain("start"), count);
  // With zero at the bottom of both, the end axis' ticks sit on the grid lines.
  const end = series.some((key) => axisOf(key) === "end")
    ? chartScale(domain("end"), count, scale.min === 0 ? scale.ticks.length - 1 : undefined)
    : undefined;
  return { scale, end, scaleOf: (key) => (end && axisOf(key) === "end" ? end : scale) };
}
