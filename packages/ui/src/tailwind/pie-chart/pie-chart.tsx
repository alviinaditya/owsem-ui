// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type CSSProperties, type ReactElement, type ReactNode, useId } from "react";
import { cn } from "../lib/cn";
import { pieSlice } from "./pie-chart-arc";
import {
  type PieChartEntry,
  type PieChartPoint,
  type PieChartState,
  usePieChart,
} from "./pie-chart-context";
import { pieChartSeriesVariants, pieChartSlots } from "./pie-chart-variants";
import { useTween } from "./use-tween";

// The space between slices, their corners, and how far the one that is read moves out.
const GAP = 3;
const CORNER = 5;
const LIFT = 6;

/** The middle of a slice, in radians from 12 o'clock, clockwise. */
const middle = (slices: PieChartEntry[], index: number) =>
  (slices.slice(0, index).reduce((sum, slice) => sum + slice.share, 0) +
    (slices[index]?.share ?? 0) / 2) *
  Math.PI *
  2;

/** A slice's classes and its own color, for the slice or a swatch. */
function paint(slice: { color: number; own: string | undefined }) {
  return {
    className: pieChartSeriesVariants(slice.color),
    style: slice.own === undefined ? undefined : ({ "--_own": slice.own } as CSSProperties),
  };
}

/**
 * A mask that uncovers the slices clockwise from 12 o'clock as they appear: a stroke as wide as the
 * circle, drawn by CSS. The slices are where they belong from the first frame.
 */
function Sweep({ id, radius }: { id: string; radius: number }): ReactElement {
  // Out to a lifted slice and its edge.
  const reach = radius + LIFT + 2;
  const length = Math.ceil(Math.PI * reach) + 1;
  return (
    <mask
      id={id}
      maskUnits="userSpaceOnUse"
      x={-reach}
      y={-reach}
      width={reach * 2}
      height={reach * 2}
      // By its alpha, so the stroke's color does not matter.
      style={{ maskType: "alpha" }}
    >
      <circle
        className={pieChartSlots.sweep}
        r={reach / 2}
        fill="none"
        stroke="currentColor"
        strokeWidth={reach}
        strokeDasharray={length}
        transform="rotate(-90)"
        style={{ "--_length": `${length}px` } as CSSProperties}
      />
    </mask>
  );
}

/** The slices, swept in when they appear and turning to new angles when the data changes. */
function Slices({ chart }: { chart: PieChartState }): ReactElement {
  const { slices, active, radius, hole } = chart;
  const shares = useTween(slices.map((slice) => slice.share));
  const mask = `pie-sweep-${useId().replace(/[^\w-]/g, "")}`;
  let turn = 0;
  return (
    <>
      <Sweep id={mask} radius={radius} />
      <g mask={`url(#${mask})`}>
        {slices.map((slice, i) => {
          const from = turn;
          turn += shares[i] ?? 0;
          const to = Math.min(turn, 1);
          if (to - from < 0.0005) return null;
          const own = paint(slice);
          // A lone slice has nowhere to move to.
          const lift = slice.share > 0.999 ? 0 : LIFT;
          const angle = middle(slices, i);
          return (
            <path
              key={slice.key}
              data-slot="pie-chart-slice"
              data-name={slice.name}
              data-active={active === i ? "" : undefined}
              data-dimmed={active !== undefined && active !== i ? "" : undefined}
              className={cn(own.className, pieChartSlots.slice)}
              style={
                {
                  ...own.style,
                  "--_dx": `${Math.sin(angle) * lift}px`,
                  "--_dy": `${-Math.cos(angle) * lift}px`,
                } as CSSProperties
              }
              d={pieSlice({ from, to, radius, hole, gap: GAP, corner: CORNER })}
            />
          );
        })}
      </g>
    </>
  );
}

export interface PieChartPieProps extends Omit<useRender.ComponentProps<"g">, "className"> {
  className?: string | undefined;
}

/** The slices. The Root draws it when it has no children. */
export function PieChartPie({ className, render, ref, ...props }: PieChartPieProps): ReactElement {
  const chart = usePieChart();
  const defaults = {
    "data-slot": "pie-chart-pie",
    className: cn(pieChartSlots.pie, className),
    // Right to left the slices run counterclockwise: the same paths, mirrored.
    transform: chart.rtl ? "scale(-1 1)" : undefined,
    children: chart.radius > 0 && !chart.empty ? <Slices chart={chart} /> : null,
  };
  const element = useRender({
    defaultTagName: "g",
    render,
    ref,
    props: mergeProps<"g">(defaults, props),
  });
  return (
    <svg className={pieChartSlots.layer} aria-hidden="true">
      <svg x="50%" y="50%" overflow="visible" aria-hidden="true">
        {element}
      </svg>
    </svg>
  );
}

export interface PieChartCenterProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** Content in the middle of a donut, such as the total. A pie has no middle, so it draws none. */
export function PieChartCenter({
  className,
  render,
  ref,
  style,
  ...props
}: PieChartCenterProps): ReactElement | null {
  const { donut, hole, loading, empty } = usePieChart();
  const shown = donut && !loading && !empty;
  const defaults = {
    "data-slot": "pie-chart-center",
    className: cn(pieChartSlots.center, className),
  };
  // Inside the hole, with air to the ring.
  const own = { style: { maxInlineSize: hole ? Math.floor(hole * 1.8) : undefined, ...style } };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    enabled: shown,
    props: mergeProps<"div">(defaults, { ...props, ...own }),
  });
  return shown ? element : null;
}

export interface PieChartTooltipProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "children"> {
  className?: string | undefined;
  /** Content of your own for the card, in place of the label, value, and percent. */
  children?: ((point: PieChartPoint) => ReactNode) | undefined;
}

function Swatch({ slice }: { slice: PieChartEntry }): ReactElement {
  const own = paint(slice);
  return (
    <span
      data-slot="pie-chart-swatch"
      className={cn(own.className, pieChartSlots.swatch)}
      style={own.style}
      aria-hidden="true"
    />
  );
}

/** What a card of your own gets of a slice. */
const point = ({ name, label, value, text, share, percent }: PieChartEntry): PieChartPoint => ({
  name,
  label,
  value: value ?? 0,
  text,
  share,
  percent,
});

/**
 * The slice at the pointer, a tap, or the arrow keys, on a card in the corner across from it, so it
 * never leaves the box or covers its slice. It is for the eyes; the Root announces the values.
 */
export function PieChartTooltip({
  className,
  render,
  ref,
  style,
  children,
  ...props
}: PieChartTooltipProps): ReactElement | null {
  const { slices, active, rtl } = usePieChart();
  const slice = active === undefined ? undefined : slices[active];
  const angle = active === undefined ? 0 : middle(slices, active);
  const right = Math.sin(angle) * (rtl ? -1 : 1) < 0;
  const bottom = Math.cos(angle) > 0;
  const content = slice ? (
    children ? (
      children(point(slice))
    ) : (
      <>
        <div data-slot="pie-chart-tooltip-label" className={pieChartSlots.tooltipLabel}>
          <Swatch slice={slice} />
          {slice.label}
        </div>
        <div data-slot="pie-chart-tooltip-item" className={pieChartSlots.item}>
          <span className={pieChartSlots.value}>{slice.text}</span>
          <span className={pieChartSlots.percent}>{slice.percent}</span>
        </div>
      </>
    )
  ) : null;
  const defaults = { "data-slot": "pie-chart-tooltip", "aria-hidden": true, children: content };
  const own = {
    "data-side": right ? "right" : "left",
    "data-edge": bottom ? "bottom" : "top",
    className: cn(pieChartSlots.tooltip, className),
    style: { "--_x": right ? 1 : 0, "--_y": bottom ? 1 : 0, ...style } as CSSProperties,
  };
  const card = useRender({
    defaultTagName: "div",
    render,
    ref,
    enabled: slice !== undefined,
    props: mergeProps<"div">(defaults, { ...props, ...own }),
  });
  return slice ? <div className={pieChartSlots.float}>{card}</div> : null;
}

export interface PieChartLegendProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
  /** Each slice's percent beside its name: a pie's angles are hard to compare by eye. @default true */
  percent?: boolean | undefined;
}

/** A button for each slice that shows and hides it. Name it in the page's language. */
export function PieChartLegend({
  className,
  render,
  ref,
  percent = true,
  ...props
}: PieChartLegendProps): ReactElement {
  const { slices, toggle } = usePieChart();
  const defaults = {
    "data-slot": "pie-chart-legend",
    role: "group",
    "aria-label": "Slices",
    className: cn(pieChartSlots.legend, className),
    children: slices.map((slice) => (
      <button
        key={slice.key}
        type="button"
        data-slot="pie-chart-legend-item"
        className={pieChartSlots.legendItem}
        aria-pressed={!slice.hidden}
        onClick={() => toggle(slice.name)}
      >
        <Swatch slice={slice} />
        {slice.label}
        {percent && !slice.hidden ? (
          <span data-slot="pie-chart-percent" className={pieChartSlots.percent}>
            {slice.percent}
          </span>
        ) : null}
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

export declare namespace PieChartPie {
  type Props = PieChartPieProps;
}
export declare namespace PieChartCenter {
  type Props = PieChartCenterProps;
}
export declare namespace PieChartTooltip {
  type Props = PieChartTooltipProps;
}
export declare namespace PieChartLegend {
  type Props = PieChartLegendProps;
}
