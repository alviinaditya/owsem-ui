// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, type ReactNode, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { PieChartLegend, PieChartPie, PieChartTooltip } from "./pie-chart";
import { pieAt, pieShares, pieValue } from "./pie-chart-arc";
import {
  type PieChartConfig,
  PieChartContext,
  type PieChartEntry,
  type PieChartState,
} from "./pie-chart-context";
import { PieChartOverlay, PieChartTable } from "./pie-chart-fallbacks";
import { pieChartSlots } from "./pie-chart-variants";
import { useBox } from "./use-box";
import { usePosition } from "./use-position";

// Room around the pie for the slice that moves out, and the donut's ring as a part of the radius.
const LIFT = 6;
const HOLE = 0.64;

/** A data attribute that is there or not. */
const flag = (on: boolean) => (on ? "" : undefined);

/** The slices the legend hides, and the way to hide or show one. */
function useHidden(
  controlled: readonly string[] | undefined,
  initial: readonly string[] | undefined,
  onChange: ((hidden: string[]) => void) | undefined,
): [hidden: ReadonlySet<string>, toggle: (name: string) => void] {
  const [own, setOwn] = useState<readonly string[]>(initial ?? []);
  const hidden = new Set(controlled ?? own);
  const toggle = (name: string) => {
    const next = hidden.has(name)
      ? [...hidden].filter((other) => other !== name)
      : [...hidden, name];
    setOwn(next);
    onChange?.(next);
  };
  return [hidden, toggle];
}

/** The records as slices: their labels, texts, shares of what is shown, and colors. */
function useSlices({
  data,
  name,
  value,
  config,
  locale,
  formatValue,
  hidden,
}: {
  data: readonly object[];
  name: string;
  value: string;
  config: PieChartConfig;
  locale: string;
  formatValue: ((value: number, name: string) => string) | undefined;
  hidden: ReadonlySet<string>;
}) {
  const format = useMemo(
    () => ({
      number: new Intl.NumberFormat(locale),
      percent: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }),
    }),
    [locale],
  );
  const rows = data.map((row) => {
    const record = row as Record<string, unknown>;
    return { name: String(record[name]), value: pieValue(record[value]) };
  });
  // A slice keeps its color when the data changes: the config's order, then the data's.
  const order = [...new Set([...Object.keys(config), ...rows.map((row) => row.name)])];
  const values = rows.map((row) => row.value);
  const shares = pieShares(rows.map((row) => (hidden.has(row.name) ? null : row.value)));
  const whole = pieShares(values);
  const text = (sum: number | null, key: string) =>
    sum === null ? "–" : (formatValue?.(sum, key) ?? format.number.format(sum));
  const slices: PieChartEntry[] = rows.map((row, i) => ({
    key: `slice-${i}`,
    name: row.name,
    label: config[row.name]?.label ?? row.name,
    value: row.value,
    text: text(row.value, row.name),
    share: shares[i] as number,
    percent: format.percent.format(shares[i] as number),
    hidden: hidden.has(row.name),
    color: order.indexOf(row.name),
    own: config[row.name]?.color,
  }));
  return {
    slices,
    empty: !values.some(Boolean),
    // The table holds all the data, whatever the legend hides.
    percents: whole.map((share, i) => (values[i] === null ? "–" : format.percent.format(share))),
  };
}

export interface PieChartRootProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "onToggle"> {
  className?: string | undefined;
  /** One record for each slice, clockwise from 12 o'clock. */
  data: readonly object[];
  /** The key that names each record's slice. */
  name: string;
  /** The key of each record's value. A value below zero, or not a number, gets no slice. */
  value: string;
  /** Each slice's label and color, by its name. */
  config: PieChartConfig;
  /** A pie, or a donut with room in its middle. @default "pie" */
  variant?: "pie" | "donut" | undefined;
  /** Draws a placeholder and marks the chart busy; data there already stays, dimmed. */
  loading?: boolean | undefined;
  /** For the default formats of numbers and percents. @default "en-US" */
  locale?: string | undefined;
  /** A value in the tooltip and the data table. */
  formatValue?: ((value: number, name: string) => string) | undefined;
  /** The slices the legend hides, by name, controlled. */
  hiddenSlices?: readonly string[] | undefined;
  /** The slices hidden at first. */
  defaultHiddenSlices?: readonly string[] | undefined;
  onHiddenSlicesChange?: ((hidden: string[]) => void) | undefined;
  /** A visually hidden table of the data, for screen readers. @default true */
  table?: boolean | undefined;
  /** The heading of the table's name column. @default "Category" */
  nameLabel?: string | undefined;
  /** The heading of the table's value column. @default "Value" */
  valueLabel?: string | undefined;
  /** The heading of the table's percent column. @default "Share" */
  shareLabel?: string | undefined;
  /** Shown when no value is above zero. @default "No data yet" */
  emptyLabel?: ReactNode | undefined;
  /** Announced while loading. @default "Loading chart" */
  loadingLabel?: string | undefined;
}

/**
 * A pie or donut chart, drawn in SVG at the size of its box. With no children it draws the Pie, the
 * Tooltip, and the Legend. Name it with `aria-label`: the pie is one stop for Tab, and the arrow
 * keys read it.
 */
export function PieChartRoot({
  data,
  name,
  value,
  config,
  variant = "pie",
  loading = false,
  locale = "en-US",
  formatValue,
  hiddenSlices,
  defaultHiddenSlices,
  onHiddenSlicesChange,
  table = true,
  nameLabel = "Category",
  valueLabel = "Value",
  shareLabel = "Share",
  emptyLabel = "No data yet",
  loadingLabel = "Loading chart",
  "aria-label": label,
  "aria-labelledby": labelledBy,
  className,
  render,
  ref,
  children,
  ...props
}: PieChartRootProps): ReactElement {
  const surface = useRef<SVGSVGElement>(null);
  const box = useBox(surface);
  const [hidden, toggle] = useHidden(hiddenSlices, defaultHiddenSlices, onHiddenSlicesChange);
  const { slices, empty, percents } = useSlices({
    data,
    name,
    value,
    config,
    locale,
    formatValue,
    hidden,
  });

  const donut = variant === "donut";
  const radius = Math.max(0, Math.min(box.width, box.height) / 2 - LIFT);
  const hole = donut ? radius * HOLE : 0;
  const shown = loading ? [] : slices.filter((slice) => slice.share > 0);

  const position = usePosition({
    names: shown.map((slice) => slice.name),
    rtl: box.rtl,
    nameAt: (x, y) => {
      if (loading) return;
      const index = pieAt(
        box.rtl ? -x : x,
        y,
        slices.map((slice) => slice.share),
        radius + LIFT,
        hole,
      );
      return index === undefined ? undefined : slices[index]?.name;
    },
  });
  const active =
    position.name === undefined
      ? undefined
      : slices.findIndex((slice) => slice.name === position.name);

  const state: PieChartState = {
    width: box.width,
    height: box.height,
    rtl: box.rtl,
    donut,
    radius,
    hole,
    loading,
    empty,
    slices,
    active,
    toggle,
  };

  const read = active !== undefined && position.keys ? slices[active] : undefined;
  const announcement = read ? `${read.label}: ${read.text}, ${read.percent}` : "";

  const plotted = (
    <>
      <svg
        ref={surface}
        data-slot="pie-chart-surface"
        className={pieChartSlots.surface}
        role="img"
        aria-label={label}
        aria-labelledby={labelledBy}
        // An image that takes focus: the arrow keys read it.
        tabIndex={empty ? -1 : 0}
        {...position.handlers}
      />
      {children ?? (
        <>
          <PieChartPie />
          <PieChartTooltip />
          <PieChartLegend />
        </>
      )}
      <PieChartOverlay
        loading={loading}
        empty={empty}
        hollow={slices.every((slice) => slice.share === 0)}
        donut={donut}
        emptyLabel={emptyLabel}
      />
      {table && data.length > 0 ? (
        <PieChartTable
          caption={label}
          labelledBy={labelledBy}
          headings={[nameLabel, valueLabel, shareLabel]}
          rows={slices.map(({ key, label, text }, i) => ({
            key,
            cells: [label, text, percents[i] as string],
          }))}
        />
      ) : null}
      <span role="status" data-slot="pie-chart-status" className={pieChartSlots.hidden}>
        {loading ? loadingLabel : announcement}
      </span>
    </>
  );

  const defaults = {
    "data-slot": "pie-chart",
    className: cn(pieChartSlots.root, className),
    "data-variant": variant,
    "data-loading": flag(loading),
    "data-empty": flag(empty),
    "data-rtl": flag(box.rtl),
    "aria-busy": loading || undefined,
    children: plotted,
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
  return <PieChartContext value={state}>{element}</PieChartContext>;
}

export declare namespace PieChartRoot {
  type Props = PieChartRootProps;
}
