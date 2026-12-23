// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of pie-chart-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-pie-chart-* keyframes.

// The pie is one grid cell, with the legend in the row below.
const root = [
  "group/ow-pie-chart relative grid grid-rows-[minmax(0,1fr)_auto] grid-cols-[minmax(0,1fr)]",
  "box-border w-full min-w-0 max-w-[20rem] mx-auto",
  "text-(color:--ow-fg) text-[0.8125rem] leading-[1.5]",
];

// It takes focus and the pointer, and gives the pie a square until the root is given a height. A
// sideways drag reads the pie; up and down still scrolls the page.
const surface = [
  "[grid-area:1/1/2/2] z-[1] self-stretch w-full aspect-square rounded-[calc(var(--ow-radius)_/_2)]",
  "outline-none touch-pan-y",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--ow-focus)",
];

// What is there already waits, dimmed, under the placeholder.
const layer = [
  "absolute [grid-area:1/1/2/2] inset-0 size-full overflow-visible pointer-events-none",
  "transition-opacity duration-200 ease-(--ow-ease-out)",
  "group-data-loading/ow-pie-chart:opacity-40",
];

// The one that is read moves out from the center, and the others step back. With more contrast
// asked for, and in forced colors, each has an edge.
const slice = [
  "fill-(--_color) will-change-transform",
  "[transition:transform_var(--ow-spring-settle-duration)_var(--ow-spring-settle),opacity_150ms_var(--ow-ease-out)]",
  "data-active:[transform:translate(calc(var(--_dx)*var(--ow-motion-scale)),calc(var(--_dy)*var(--ow-motion-scale)))]",
  "data-dimmed:opacity-50",
  "motion-reduce:[transition:opacity_150ms_var(--ow-ease-out)]",
  "motion-reduce:data-active:[transform:none]",
  "motion-reduce:animate-[ow-pie-chart-fade_200ms_var(--ow-ease-out)_backwards]",
  "contrast-more:[stroke:var(--ow-fg)] contrast-more:stroke-1",
  "forced-colors:[stroke:CanvasText] forced-colors:stroke-1",
];

// In a corner of its room: `--_x` and `--_y` are 0 at the left or top, 1 across. The outline is
// invisible until forced colors draw it.
const tooltip = [
  "absolute top-0 left-0 box-border max-w-[min(14rem,100%)] py-[8px] px-[12px]",
  "rounded-[calc(var(--ow-radius)_*_0.625)] outline-1 -outline-offset-1 outline-transparent",
  "bg-(--ow-raised-bg) shadow-(--ow-popup-shadow) text-(color:--ow-fg)",
  "[transform:translate(calc(var(--_x)_*_(100cqw_-_100%)),calc(var(--_y)_*_(100cqh_-_100%)))]",
  "[transition:transform_var(--ow-spring-glide-duration)_var(--ow-spring-glide)]",
  "will-change-transform animate-[ow-pie-chart-fade_150ms_var(--ow-ease-out)_backwards]",
  "motion-reduce:[transition:none] contrast-more:outline-(color:--ow-edge)",
];

// What comes with the data fades in as the placeholder leaves.
const arrive = "animate-[ow-pie-chart-fade_200ms_var(--ow-ease-out)_backwards]";

// When loading ends it leaves as the slices sweep in; with less motion it goes at once.
const leave =
  "motion-safe:data-leaving:animate-[ow-pie-chart-leave_200ms_var(--ow-ease-out)_forwards]";

// Hidden: the name is muted and struck, and the swatch is faint.
const legendItem = [
  "group/ow-pie-chart-legend inline-flex items-center gap-[8px] box-border min-h-[28px] m-0",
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
  "group-aria-[pressed=false]/ow-pie-chart-legend:opacity-40",
  "forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText]",
  "forced-colors:[forced-color-adjust:none]",
];

const ghost = "absolute [grid-area:1/1/2/2] inset-0 size-full pointer-events-none";

/** The classes of the parts. */
export const pieChartSlots: Record<
  | "root"
  | "surface"
  | "layer"
  | "pie"
  | "slice"
  | "sweep"
  | "center"
  | "float"
  | "tooltip"
  | "tooltipLabel"
  | "item"
  | "value"
  | "percent"
  | "legend"
  | "legendItem"
  | "swatch"
  | "loading"
  | "hollow"
  | "ghostRing"
  | "ghostDisc"
  | "empty"
  | "hidden",
  string
> = {
  root: root.join(" "),
  surface: surface.join(" "),
  layer: layer.join(" "),
  // A hook for a user's own rules: the group has no look of its own.
  pie: "",
  slice: slice.join(" "),
  // The mask's stroke, which uncovers the slices; with less motion they only fade.
  sweep: "motion-safe:animate-[ow-pie-chart-sweep_420ms_var(--ow-ease-out)_backwards]",
  center: [
    "[grid-area:1/1/2/2] place-self-center text-center wrap-anywhere pointer-events-none",
    arrive,
  ].join(" "),
  float: "absolute [grid-area:1/1/2/2] inset-0 z-[2] [container-type:size] pointer-events-none",
  tooltip: tooltip.join(" "),
  tooltipLabel: "flex gap-[8px] items-center text-(color:--ow-muted)",
  item: "flex flex-wrap gap-x-[8px] items-baseline",
  value: "tabular-nums font-semibold",
  // The legend's own goes to the end of its row when the legend is laid out as a list.
  percent: [
    "text-(color:--ow-muted) tabular-nums contrast-more:text-(color:--ow-fg)",
    "data-[slot=pie-chart-percent]:ms-auto",
  ].join(" "),
  legend: "flex [grid-area:2/1] flex-wrap justify-center gap-[4px] mt-[8px]",
  legendItem: legendItem.join(" "),
  swatch: swatch.join(" "),
  loading: [
    ghost,
    "animate-[ow-pie-chart-pulse_2s_var(--ow-ease-in-out)_infinite]",
    "motion-reduce:animate-[ow-pie-chart-fade_200ms_var(--ow-ease-out)_backwards]",
  ].join(" "),
  hollow: ghost,
  ghostRing: [
    "fill-none [stroke:color-mix(in_oklab,var(--ow-fg)_8%,transparent)]",
    "forced-colors:[stroke:GrayText] forced-colors:opacity-40",
    leave,
  ].join(" "),
  ghostDisc: [
    "fill-[color-mix(in_oklab,var(--ow-fg)_8%,transparent)]",
    "forced-colors:fill-none forced-colors:[stroke:CanvasText]",
    leave,
  ].join(" "),
  empty: "[grid-area:1/1/2/2] place-self-center text-(color:--ow-muted)",
  hidden: "absolute overflow-hidden [clip-path:inset(50%)] size-px -m-px whitespace-nowrap",
};

// Theme tokens, or a mix of them, each at 3:1 on the page and a panel. A color of the slice's own,
// from the config, wins; forced colors give system colors, a different one for each neighbor.
const series = [
  "[--_color:var(--_own,var(--ow-accent))] forced-colors:[--_color:Highlight]",
  "[--_color:var(--_own,color-mix(in_oklab,var(--ow-accent)_40%,var(--ow-fg)))] forced-colors:[--_color:CanvasText]",
  "[--_color:var(--_own,var(--ow-muted))] forced-colors:[--_color:GrayText]",
  "[--_color:var(--_own,var(--ow-good))] forced-colors:[--_color:LinkText]",
  "[--_color:var(--_own,var(--ow-warning))] forced-colors:[--_color:Canvas]",
] as const;

/** The color of the slice at `index`, repeating after five. */
export function pieChartSeriesVariants(index: number): string {
  return series[index % series.length] as string;
}
