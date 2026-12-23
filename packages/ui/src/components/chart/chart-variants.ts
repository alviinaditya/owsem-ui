// No "use client": a Chart's classes can be used from Server Components.

/** The classes of the parts. */
export const chartSlots = {
  root: "ow-chart",
  surface: "ow-chart__surface",
  layer: "ow-chart__layer",
  enterLine: "ow-chart__layer--line",
  enterArea: "ow-chart__layer--area",
  grid: "ow-chart__grid",
  gridLine: "ow-chart__grid-line",
  baseline: "ow-chart__baseline",
  axis: "ow-chart__axis",
  line: "ow-chart__line",
  area: "ow-chart__area",
  bar: "ow-chart__bar",
  stroke: "ow-chart__stroke",
  dashed: "ow-chart__dashed",
  lone: "ow-chart__lone",
  stopFrom: "ow-chart__stop-from",
  stopTo: "ow-chart__stop-to",
  fill: "ow-chart__fill",
  column: "ow-chart__column",
  cursor: "ow-chart__cursor",
  dot: "ow-chart__dot",
  tooltip: "ow-chart__tooltip",
  tooltipLabel: "ow-chart__tooltip-label",
  item: "ow-chart__tooltip-item",
  name: "ow-chart__name",
  value: "ow-chart__value",
  legend: "ow-chart__legend",
  legendItem: "ow-chart__legend-item",
  swatch: "ow-chart__swatch",
  loading: "ow-chart__loading",
  ghost: "ow-chart__ghost",
  ghostGrid: "ow-chart__ghost-grid",
  ghostColumn: "ow-chart__ghost-column",
  ghostArea: "ow-chart__ghost-area",
  ghostLine: "ow-chart__ghost-line",
  empty: "ow-chart__empty",
  hidden: "ow-chart__sr-only",
} as const;

const seriesClass = [
  "ow-chart__series--first",
  "ow-chart__series--second",
  "ow-chart__series--third",
  "ow-chart__series--fourth",
  "ow-chart__series--fifth",
] as const;

/** The color of the series at `index` in the config, repeating after five. */
export function chartSeriesVariants(index: number): string {
  return seriesClass[index % seriesClass.length] as string;
}
