// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type CSSProperties, type ReactElement, type ReactNode, useId, useRef } from "react";
import { cn } from "../lib/cn";
import { useBeforePaint } from "../lib/use-before-paint";
import { type ChartPoint, type ChartX, useChart, useMark } from "./chart-context";
import {
  type ChartCurve,
  chartArea,
  chartBar,
  chartBarGroup,
  chartLine,
  chartSegments,
} from "./chart-scale";
import { chartSeriesVariants, chartSlots } from "./chart-variants";
import { useTween } from "./use-tween";

export interface ChartPartProps extends Omit<useRender.ComponentProps<"g">, "className"> {
  className?: string | undefined;
}

/** A part's own SVG, laid over the plot, holding the element its props go to. */
function Layer({
  slot,
  part,
  className: layer,
  children,
}: {
  slot: string;
  part: Omit<ChartPartProps, "children">;
  className?: string | undefined;
  children: ReactNode;
}): ReactElement {
  const { className, render, ref, ...props } = part;
  const defaults = { "data-slot": slot, children };
  const element = useRender({
    defaultTagName: "g",
    render,
    ref,
    props: mergeProps<"g">(defaults, { ...props, className }),
  });
  return (
    <svg
      className={cn(chartSlots.layer, layer)}
      aria-hidden="true"
      // Positions are mirrored by hand for right to left; text is anchored from the left.
      direction="ltr"
    >
      {element}
    </svg>
  );
}

/** A series' classes and its own color, for a mark, a swatch, or a dot. */
function useSeries(series: string): { className: string; style: CSSProperties | undefined } {
  const { config, seriesIndex } = useChart();
  const color = config[series]?.color;
  return {
    className: chartSeriesVariants(seriesIndex(series)),
    style: color === undefined ? undefined : ({ "--_own": color } as CSSProperties),
  };
}

export type ChartGridProps = ChartPartProps;

/** A hairline across the plot at each of the y axis' ticks. */
export function ChartGrid({ className, ...props }: ChartGridProps): ReactElement {
  const { drawn, plot, scale, mirror } = useChart();
  const y = (value: number) =>
    plot.bottom - ((value - scale.min) / (scale.max - scale.min)) * (plot.bottom - plot.top);
  return (
    <Layer slot="chart-grid" part={{ ...props, className: cn(chartSlots.grid, className) }}>
      {drawn
        ? scale.ticks.map((tick) => {
            const at = Math.round(y(tick)) + 0.5;
            return (
              <line
                key={tick}
                className={tick === 0 ? chartSlots.baseline : chartSlots.gridLine}
                x1={mirror(plot.left)}
                x2={mirror(plot.right)}
                y1={at}
                y2={at}
              />
            );
          })
        : null}
    </Layer>
  );
}

export interface ChartXAxisProps extends Omit<ChartPartProps, "format" | "children"> {
  /** A category's label, in place of the Root's `formatX`. */
  format?: ((value: ChartX, index: number) => string) | undefined;
}

// The least space between two labels.
const GAP = 12;

/** The categories under the plot, thinned so they never overlap; the last one is always named. */
export function ChartXAxis({ format, className, ...props }: ChartXAxisProps): ReactElement {
  const chart = useChart();
  const { drawn, categories, width, height, xAt, setGutter } = chart;
  const texts = useRef<(SVGTextElement | null)[]>([]);
  const write = format ?? chart.formatX;
  const labels = drawn ? categories.map(write) : [];

  useBeforePaint(() => () => setGutter("bottom", 0), [setGutter]);
  // After each render, since the text, the font, and the width all decide what fits.
  useBeforePaint(() => {
    const nodes = texts.current.slice(0, labels.length);
    const sizes = nodes.map((node) => node?.getComputedTextLength() ?? 0);
    const line = nodes[0]?.getBBox().height;
    if (!line) return;
    setGutter("bottom", Math.ceil(line) + 10);
    // Each label's center, held inside the box; the pixel is for glyphs wider than their advance.
    const centers = sizes.map((size, i) =>
      Math.min(width - size / 2 - 1, Math.max(size / 2 + 1, xAt(i))),
    );
    const last = sizes.length - 1;
    const fits = (step: number) => {
      for (let i = last; i - step >= 0; i -= step) {
        const apart = Math.abs((centers[i] ?? 0) - (centers[i - step] ?? 0));
        if (apart < ((sizes[i] ?? 0) + (sizes[i - step] ?? 0)) / 2 + GAP) return false;
      }
      return true;
    };
    let step = 1;
    while (step <= last && !fits(step)) step++;
    nodes.forEach((node, i) => {
      if (!node) return;
      node.setAttribute("x", String(centers[i]));
      node.setAttribute("visibility", (last - i) % step === 0 ? "visible" : "hidden");
    });
  });

  return (
    <Layer slot="chart-x-axis" part={{ ...props, className: cn(chartSlots.axis, className) }}>
      {labels.map((label, i) => (
        <text
          // biome-ignore lint/suspicious/noArrayIndexKey: two positions may share a label
          key={i}
          ref={(node) => {
            texts.current[i] = node;
          }}
          y={height - 4}
          textAnchor="middle"
        >
          {label}
        </text>
      ))}
    </Layer>
  );
}

export interface ChartYAxisProps extends Omit<ChartPartProps, "format" | "children"> {
  /** A tick's label, in place of the Root's `formatValue`; often a shorter one. */
  format?: ((value: number) => string) | undefined;
}

/** The values beside the plot, at the start. It takes the width of its longest label. */
export function ChartYAxis({ format, className, ...props }: ChartYAxisProps): ReactElement {
  const chart = useChart();
  const { drawn, plot, scale, mirror, rtl, setGutter } = chart;
  const texts = useRef<(SVGTextElement | null)[]>([]);
  const write = format ?? ((value: number) => chart.formatValue(value, chart.series[0] ?? ""));
  const ticks = drawn ? scale.ticks : [];

  useBeforePaint(() => () => setGutter("left", 0), [setGutter]);
  useBeforePaint(() => {
    const nodes = texts.current.slice(0, ticks.length);
    const widest = Math.max(0, ...nodes.map((node) => node?.getComputedTextLength() ?? 0));
    if (widest) setGutter("left", Math.ceil(widest) + 11);
  });

  return (
    <Layer slot="chart-y-axis" part={{ ...props, className: cn(chartSlots.axis, className) }}>
      {ticks.map((tick, i) => (
        <text
          key={tick}
          ref={(node) => {
            texts.current[i] = node;
          }}
          x={mirror(plot.left - 10)}
          y={
            plot.bottom - ((tick - scale.min) / (scale.max - scale.min)) * (plot.bottom - plot.top)
          }
          dy="0.32em"
          textAnchor={rtl ? "start" : "end"}
        >
          {write(tick)}
        </text>
      ))}
    </Layer>
  );
}

export interface ChartMarkProps extends Omit<ChartPartProps, "children"> {
  /** The key of the series in `config`. */
  series: string;
}

export interface ChartLineProps extends ChartMarkProps {
  /** Dashes, for a comparison such as the period before. */
  dashed?: boolean | undefined;
  /** `smooth` never passes above or below the values it joins. @default "smooth" */
  curve?: ChartCurve | undefined;
}

/** The points of a series where the data has moved them, and the y of zero. */
function usePoints(series: string) {
  const { values, scale, plot, xAt, drawn } = useChart();
  // The domain moves with the values, so a new top value does not make the others jump.
  // Nothing before the first measure, so a chart appears where it is rather than moving there.
  const [min = 0, max = 1, ...shown] = useTween(
    drawn ? [scale.min, scale.max, ...values(series)] : [],
  );
  const y = (value: number) =>
    plot.bottom -
    ((value - (min as number)) / ((max as number) - (min as number) || 1)) *
      (plot.bottom - plot.top);
  return {
    zero: y(0),
    xs: drawn ? shown.map((_, i) => xAt(i)) : [],
    ys: shown.map((value) => (value === null ? null : y(value))),
  };
}

/** A series as a line, with a gap where a value is missing. */
export function ChartLine({
  series,
  dashed = false,
  curve = "smooth",
  className,
  style,
  ...props
}: ChartLineProps): ReactElement | null {
  const { hidden, drawn } = useChart();
  const own = useSeries(series);
  const { xs, ys } = usePoints(series);
  useMark(series, "line", dashed);
  if (hidden.has(series) || !drawn) return null;
  return (
    <Layer
      slot="chart-line"
      className={chartSlots.enterLine}
      part={{
        ...props,
        className: cn(own.className, chartSlots.line, className),
        style: { ...own.style, ...style },
        ...(dashed ? { "data-dashed": "" } : {}),
      }}
    >
      {chartSegments(xs, ys).map((points) =>
        points.length > 1 ? (
          <path
            key={points[0]?.[0]}
            className={dashed ? chartSlots.dashed : chartSlots.stroke}
            d={chartLine(points, curve)}
          />
        ) : (
          <circle
            key={points[0]?.[0]}
            className={chartSlots.lone}
            cx={points[0]?.[0]}
            cy={points[0]?.[1]}
            r="3"
          />
        ),
      )}
    </Layer>
  );
}

export interface ChartAreaProps extends ChartMarkProps {
  /** @default "smooth" */
  curve?: ChartCurve | undefined;
}

/** A series as a line over a fade of its color down to zero. */
export function ChartArea({
  series,
  curve = "smooth",
  className,
  style,
  ...props
}: ChartAreaProps): ReactElement | null {
  const { hidden, drawn } = useChart();
  const own = useSeries(series);
  const { xs, ys, zero } = usePoints(series);
  const gradient = `chart-fade-${useId().replace(/[^\w-]/g, "")}`;
  useMark(series, "area");
  if (hidden.has(series) || !drawn) return null;
  const segments = chartSegments(xs, ys);
  return (
    <Layer
      slot="chart-area"
      className={chartSlots.enterArea}
      part={{
        ...props,
        className: cn(own.className, chartSlots.area, className),
        style: { ...own.style, ...style },
      }}
    >
      <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" className={chartSlots.stopFrom} />
        <stop offset="1" className={chartSlots.stopTo} />
      </linearGradient>
      {segments.map((points) => (
        <path
          key={points[0]?.[0]}
          className={chartSlots.fill}
          fill={`url(#${gradient})`}
          d={chartArea(points, curve, zero)}
        />
      ))}
      {segments.map((points) =>
        points.length > 1 ? (
          <path key={points[0]?.[0]} className={chartSlots.stroke} d={chartLine(points, curve)} />
        ) : (
          <circle
            key={points[0]?.[0]}
            className={chartSlots.lone}
            cx={points[0]?.[0]}
            cy={points[0]?.[1]}
            r="3"
          />
        ),
      )}
    </Layer>
  );
}

export type ChartBarProps = ChartMarkProps;

/** A series as bars from zero. The bars of several series stand side by side. */
export function ChartBar({
  series,
  className,
  style,
  ...props
}: ChartBarProps): ReactElement | null {
  const { hidden, drawn, bars, band, rtl, active } = useChart();
  const own = useSeries(series);
  const { xs, ys, zero } = usePoints(series);
  useMark(series, "bar");
  if (hidden.has(series) || !drawn) return null;
  const count = Math.max(1, bars.length);
  const width = chartBarGroup(band, count).bar;
  const offset = (bars.indexOf(series) - (count - 1) / 2) * (width + 2) * (rtl ? -1 : 1);
  return (
    <Layer
      slot="chart-bar"
      part={{
        ...props,
        className: cn(own.className, chartSlots.bar, className),
        style: { transformOrigin: `0px ${zero}px`, ...own.style, ...style },
      }}
    >
      {xs.map((x, i) => {
        const y = ys[i];
        return y === null || y === undefined ? null : (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: a bar is its position
            key={i}
            className={chartSlots.column}
            d={chartBar(x + offset - width / 2, width, zero, y)}
            data-dimmed={active !== undefined && active !== i ? "" : undefined}
          />
        );
      })}
    </Layer>
  );
}

export interface ChartTooltipProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "children"> {
  className?: string | undefined;
  /** Content of your own for the card, in place of the category and each series' value. */
  children?: ((point: ChartPoint) => ReactNode) | undefined;
}

function Dot({ series, x, y }: { series: string; x: number; y: number }): ReactElement {
  const own = useSeries(series);
  return (
    <circle
      data-slot="chart-dot"
      className={cn(own.className, chartSlots.dot)}
      style={own.style}
      cx={x}
      cy={y}
      r="4"
    />
  );
}

function Swatch({ series, kind }: { series: string; kind: string }): ReactElement {
  const own = useSeries(series);
  return (
    <span
      data-slot="chart-swatch"
      data-kind={kind}
      className={cn(own.className, chartSlots.swatch)}
      style={own.style}
      aria-hidden="true"
    />
  );
}

/** How a series is drawn, for its swatch. */
function useKind(): (series: string) => string {
  const { marks } = useChart();
  const all = [...marks.values()];
  return (series) => {
    const mark = all.find((one) => one.series === series);
    return mark?.dashed ? "dashed" : (mark?.kind ?? "bar");
  };
}

/**
 * The values at the pointer, a tap, or the arrow keys: a line down the plot, a dot on each line,
 * and a card beside them. It is for the eyes; the Root announces the values.
 */
export function ChartTooltip({
  className,
  render,
  ref,
  style,
  children,
  ...props
}: ChartTooltipProps): ReactElement | null {
  const { active, xAt, width, plot, scale, bars, band, point, values, marks } = useChart();
  const kind = useKind();
  const current = active === undefined ? undefined : point(active);
  const x = active === undefined ? 0 : xAt(active);
  const content = current ? (
    children ? (
      children(current)
    ) : (
      <>
        <div data-slot="chart-tooltip-label" className={chartSlots.tooltipLabel}>
          {current.label}
        </div>
        {current.items.map((item) => (
          <div key={item.series} data-slot="chart-tooltip-item" className={chartSlots.item}>
            <Swatch series={item.series} kind={kind(item.series)} />
            <span className={chartSlots.name}>{item.label}</span>
            <span className={chartSlots.value}>{item.text}</span>
          </div>
        ))}
      </>
    )
  ) : null;
  const defaults = { "data-slot": "chart-tooltip", "aria-hidden": true, children: content };
  // Beside the line, or the bars' group, on the side with more room.
  const offset = 12 + (bars.length > 0 ? chartBarGroup(band, bars.length).width / 2 : 0);
  const before = x > width / 2;
  // What is left of the box on that side: a card wider than that wraps instead of leaving the chart.
  const room = Math.max(0, Math.floor(before ? x - offset : width - x - offset));
  const own = {
    "data-side": before ? "left" : "right",
    className: cn(chartSlots.tooltip, className),
    style: {
      "--_x": `${x}px`,
      "--_offset": `${offset}px`,
      "--_room": `${room}px`,
      ...style,
    } as CSSProperties,
  };
  const card = useRender({
    defaultTagName: "div",
    render,
    ref,
    enabled: current !== undefined,
    props: mergeProps<"div">(defaults, { ...props, ...own }),
  });
  if (active === undefined || !current) return null;
  const lined = current.items.filter((item) =>
    [...marks.values()].some((mark) => mark.series === item.series && mark.kind !== "bar"),
  );
  return (
    <>
      {bars.length === 0 || lined.length > 0 ? (
        <svg className={chartSlots.layer} aria-hidden="true">
          <line
            data-slot="chart-cursor"
            className={chartSlots.cursor}
            x1={x}
            x2={x}
            y1={plot.top}
            y2={plot.bottom}
          />
          {lined.map((item) => {
            const value = values(item.series)[active];
            return value === null || value === undefined ? null : (
              <Dot
                key={item.series}
                series={item.series}
                x={x}
                y={
                  plot.bottom -
                  ((value - scale.min) / (scale.max - scale.min)) * (plot.bottom - plot.top)
                }
              />
            );
          })}
        </svg>
      ) : null}
      {card}
    </>
  );
}

export interface ChartLegendProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A button for each series that shows and hides it. Name it in the page's language. */
export function ChartLegend({ className, render, ref, ...props }: ChartLegendProps): ReactElement {
  const { series, config, hidden, toggle } = useChart();
  const kind = useKind();
  const defaults = {
    "data-slot": "chart-legend",
    role: "group",
    "aria-label": "Series",
    className: cn(chartSlots.legend, className),
    children: series.map((key) => (
      <button
        key={key}
        type="button"
        data-slot="chart-legend-item"
        className={chartSlots.legendItem}
        aria-pressed={!hidden.has(key)}
        onClick={() => toggle(key)}
      >
        <Swatch series={key} kind={kind(key)} />
        {config[key]?.label}
      </button>
    )),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export declare namespace ChartGrid {
  type Props = ChartGridProps;
}
export declare namespace ChartXAxis {
  type Props = ChartXAxisProps;
}
export declare namespace ChartYAxis {
  type Props = ChartYAxisProps;
}
export declare namespace ChartLine {
  type Props = ChartLineProps;
}
export declare namespace ChartArea {
  type Props = ChartAreaProps;
}
export declare namespace ChartBar {
  type Props = ChartBarProps;
}
export declare namespace ChartTooltip {
  type Props = ChartTooltipProps;
}
export declare namespace ChartLegend {
  type Props = ChartLegendProps;
}
