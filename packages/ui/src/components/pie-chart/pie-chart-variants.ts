// No "use client": a Pie Chart's classes can be used from Server Components.

/** The classes of the parts. */
export const pieChartSlots = {
  root: "ow-pie-chart",
  surface: "ow-pie-chart__surface",
  layer: "ow-pie-chart__layer",
  pie: "ow-pie-chart__pie",
  slice: "ow-pie-chart__slice",
  sweep: "ow-pie-chart__sweep",
  center: "ow-pie-chart__center",
  float: "ow-pie-chart__float",
  tooltip: "ow-pie-chart__tooltip",
  tooltipLabel: "ow-pie-chart__tooltip-label",
  item: "ow-pie-chart__tooltip-item",
  value: "ow-pie-chart__value",
  percent: "ow-pie-chart__percent",
  legend: "ow-pie-chart__legend",
  legendItem: "ow-pie-chart__legend-item",
  swatch: "ow-pie-chart__swatch",
  loading: "ow-pie-chart__loading",
  hollow: "ow-pie-chart__hollow",
  ghostRing: "ow-pie-chart__ghost-ring",
  ghostDisc: "ow-pie-chart__ghost-disc",
  empty: "ow-pie-chart__empty",
  hidden: "ow-pie-chart__sr-only",
} as const;

const seriesClass = [
  "ow-pie-chart__series--first",
  "ow-pie-chart__series--second",
  "ow-pie-chart__series--third",
  "ow-pie-chart__series--fourth",
  "ow-pie-chart__series--fifth",
] as const;

/** The color of the slice at `index`, repeating after five. */
export function pieChartSeriesVariants(index: number): string {
  return seriesClass[index % seriesClass.length] as string;
}
