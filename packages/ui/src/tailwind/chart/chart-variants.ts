// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of chart-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css, and from the bridge (tailwind.css) the ow-chart-* keyframes.

// The plot is one grid cell, with the legend in the row below.
const root = [
  "group/ow-chart relative grid grid-rows-[minmax(0,1fr)_auto] grid-cols-[minmax(0,1fr)]",
  "box-border min-w-0",
  "text-(color:--ow-fg) text-[0.8125rem] leading-[1.5]",
];

// It takes focus and the pointer, and gives the plot its height until the root is given one. A
// sideways drag reads the chart; up and down still scrolls the page.
const surface = [
  "[grid-area:1/1] z-[1] self-stretch w-full aspect-[2/1] rounded-[calc(var(--ow-radius)_/_2)]",
  "outline-none touch-pan-y",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--ow-focus)",
];

// What is there already waits, dimmed, under the placeholder.
const layer = [
  "absolute [grid-area:1/1] inset-0 size-full overflow-visible pointer-events-none",
  "transition-opacity duration-200 ease-(--ow-ease-out)",
  "group-data-loading/ow-chart:opacity-40",
];

// A mark arrives: a line draws from the start, an area rises, bars grow from zero. With less
// motion each only fades in.
const enterLine = [
  "animate-[ow-chart-draw_700ms_var(--ow-ease-out)_backwards]",
  "group-data-rtl/ow-chart:[animation-name:ow-chart-draw-rtl]",
  "motion-reduce:animate-[ow-chart-fade_200ms_var(--ow-ease-out)_backwards]",
];
const enterArea = [
  "animate-[ow-chart-rise_var(--ow-spring-travel-duration)_var(--ow-spring-travel)_backwards]",
  "motion-reduce:animate-[ow-chart-fade_200ms_var(--ow-ease-out)_backwards]",
];
const bar = [
  "animate-[ow-chart-grow_var(--ow-spring-travel-duration)_var(--ow-spring-travel)_backwards]",
  "will-change-transform",
  "motion-reduce:animate-[ow-chart-fade_200ms_var(--ow-ease-out)_backwards]",
];

// What comes with the data fades in as the placeholder leaves.
const arrive = "animate-[ow-chart-fade_200ms_var(--ow-ease-out)_backwards]";

const gridLine = [
  arrive,
  "[stroke:var(--ow-line)] contrast-more:[stroke:var(--ow-edge)]",
  "forced-colors:[stroke:GrayText]",
];
const baseline = [
  arrive,
  "[stroke:color-mix(in_oklab,var(--ow-fg)_24%,transparent)]",
  "contrast-more:[stroke:var(--ow-edge)] forced-colors:[stroke:CanvasText]",
];
const axis = [
  "fill-(--ow-muted) text-[0.75rem] tabular-nums",
  "contrast-more:fill-(--ow-fg) forced-colors:fill-[CanvasText]",
  "[&_text]:animate-[ow-chart-fade_200ms_var(--ow-ease-out)_backwards]",
];

const stroke = [
  "fill-none [stroke:var(--_color)] stroke-2 [stroke-linecap:round] [stroke-linejoin:round]",
];

// The others step back from the one the tooltip reads.
const column = [
  "fill-(--_color) transition-opacity duration-150 ease-(--ow-ease-out)",
  "data-dimmed:opacity-50",
];

const cursor = [
  "[stroke:color-mix(in_oklab,var(--ow-fg)_32%,transparent)]",
  "contrast-more:[stroke:var(--ow-edge)] forced-colors:[stroke:CanvasText]",
];

// Beside its position: `--_x` is the place, `--_offset` the room left for the marks. The outline
// is invisible until forced colors draw it.
const tooltip = [
  "absolute [grid-area:1/1] top-0 left-0 z-[2] box-border py-[8px] px-[12px]",
  // No wider than the chart leaves it: a row that does not fit wraps.
  "min-w-[min(8rem,var(--_room))] max-w-(--_room)",
  "rounded-[calc(var(--ow-radius)_*_0.625)] outline-1 -outline-offset-1 outline-transparent",
  "bg-(--ow-raised-bg) shadow-(--ow-popup-shadow) text-(color:--ow-fg) whitespace-nowrap",
  "pointer-events-none",
  "[transform:translate(calc(var(--_x)_+_var(--_offset)),4px)]",
  "data-[side=left]:[transform:translate(calc(var(--_x)_-_100%_-_var(--_offset)),4px)]",
  "[transition:transform_var(--ow-spring-glide-duration)_var(--ow-spring-glide)]",
  "will-change-transform animate-[ow-chart-fade_150ms_var(--ow-ease-out)_backwards]",
  "motion-reduce:[transition:none] contrast-more:outline-(color:--ow-edge)",
];

// Hidden: the name is muted and struck, and the swatch is a ring.
const legendItem = [
  "group/ow-chart-legend inline-flex items-center gap-[8px] box-border min-h-[28px] m-0",
  "py-[2px] px-[10px] border-0 rounded-[calc(var(--ow-radius)_/_2)] bg-transparent",
  "text-(color:--ow-fg) [font:inherit] cursor-pointer",
  "transition-[background-color] duration-150 ease-(--ow-ease-out)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--ow-focus) hover:bg-(--ow-hover)",
  "aria-[pressed=false]:text-(color:--ow-muted) aria-[pressed=false]:line-through",
  arrive,
];

const swatch = [
  "flex-none box-border size-[12px] rounded-[4px] bg-(--_color) [print-color-adjust:exact]",
  "data-[kind=line]:h-[4px] data-[kind=line]:rounded-[2px]",
  "data-[kind=dashed]:h-[4px] data-[kind=dashed]:rounded-[2px] data-[kind=dashed]:bg-transparent",
  "data-[kind=dashed]:bg-[linear-gradient(to_right,var(--_color)_0_5px,transparent_5px_7px,var(--_color)_7px)]",
  "group-aria-[pressed=false]/ow-chart-legend:opacity-40 forced-colors:[forced-color-adjust:none]",
];

const ghost = ["fill-none [vector-effect:non-scaling-stroke]"];

/** The classes of the parts. */
export const chartSlots: Record<
  | "root"
  | "surface"
  | "layer"
  | "enterLine"
  | "enterArea"
  | "grid"
  | "gridLine"
  | "baseline"
  | "axis"
  | "line"
  | "area"
  | "bar"
  | "stroke"
  | "dashed"
  | "lone"
  | "stopFrom"
  | "stopTo"
  | "fill"
  | "column"
  | "cursor"
  | "dot"
  | "tooltip"
  | "tooltipLabel"
  | "item"
  | "name"
  | "value"
  | "legend"
  | "legendItem"
  | "swatch"
  | "loading"
  | "ghost"
  | "ghostGrid"
  | "ghostColumn"
  | "ghostArea"
  | "ghostLine"
  | "empty"
  | "hidden",
  string
> = {
  root: root.join(" "),
  surface: surface.join(" "),
  layer: layer.join(" "),
  enterLine: enterLine.join(" "),
  enterArea: enterArea.join(" "),
  // Hooks for a user's own rules: these parts have no look of their own.
  grid: "",
  line: "",
  area: "",
  fill: "",
  // Takes the free room, which holds the value at the end of the row.
  name: "grow shrink-0 pe-[8px]",
  gridLine: gridLine.join(" "),
  baseline: baseline.join(" "),
  axis: axis.join(" "),
  bar: bar.join(" "),
  stroke: stroke.join(" "),
  dashed: [...stroke, "[stroke-dasharray:5_5]"].join(" "),
  lone: "fill-(--_color)",
  stopFrom: "[stop-color:var(--_color)] [stop-opacity:0.24] forced-colors:[stop-opacity:0]",
  stopTo: "[stop-color:var(--_color)] [stop-opacity:0]",
  column: column.join(" "),
  cursor: cursor.join(" "),
  dot: "fill-(--_color) [stroke:var(--ow-panel)] stroke-2 forced-colors:[stroke:Canvas]",
  tooltip: tooltip.join(" "),
  tooltipLabel: "text-(color:--ow-muted)",
  // A gap only between neighbors on a line: a value that wraps needs no more room than itself.
  item: "flex flex-wrap gap-x-[8px] items-center",
  // At the end of its row, and of its own line when it wraps.
  value: "ms-auto tabular-nums font-semibold",
  legend: "flex [grid-area:2/1] flex-wrap justify-center gap-[4px] mt-[8px]",
  legendItem: legendItem.join(" "),
  swatch: swatch.join(" "),
  loading: [
    "absolute [grid-area:1/1] inset-0 size-full pointer-events-none",
    "animate-[ow-chart-pulse_2s_var(--ow-ease-in-out)_infinite] motion-reduce:animate-none",
  ].join(" "),
  // When loading ends it leaves over the marks; with less motion it goes at once.
  ghost: "motion-safe:data-leaving:animate-[ow-chart-leave_200ms_var(--ow-ease-out)_forwards]",
  ghostColumn: [
    "fill-[color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
    "forced-colors:[stroke:CanvasText]",
  ].join(" "),
  ghostGrid: [...ghost, "[stroke:var(--ow-line)]"].join(" "),
  ghostArea: "fill-[color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
  ghostLine: [
    ...ghost,
    "stroke-2 [stroke:color-mix(in_oklab,var(--ow-fg)_16%,transparent)]",
    "forced-colors:[stroke:CanvasText]",
  ].join(" "),
  empty: "[grid-area:1/1] place-self-center text-(color:--ow-muted)",
  hidden: "absolute overflow-hidden [clip-path:inset(50%)] size-px -m-px whitespace-nowrap",
};

// Theme tokens, or a mix of them, each at 3:1 on the page and a panel. A color of the series' own,
// from the config, wins; forced colors give system colors, a different one for each neighbor.
const series = [
  "[--_color:var(--_own,var(--ow-accent))] forced-colors:[--_color:Highlight]",
  "[--_color:var(--_own,color-mix(in_oklab,var(--ow-accent)_40%,var(--ow-fg)))] forced-colors:[--_color:CanvasText]",
  "[--_color:var(--_own,var(--ow-muted))] forced-colors:[--_color:GrayText]",
  "[--_color:var(--_own,var(--ow-good))] forced-colors:[--_color:LinkText]",
  "[--_color:var(--_own,var(--ow-warning))] forced-colors:[--_color:CanvasText]",
] as const;

/** The color of the series at `index` in the config, repeating after five. */
export function chartSeriesVariants(index: number): string {
  return series[index % series.length] as string;
}
