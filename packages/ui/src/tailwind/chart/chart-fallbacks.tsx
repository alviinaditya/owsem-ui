// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
// What the Root draws itself: the placeholder while loading, the empty message, and the data table.

import { type ReactElement, type ReactNode, type RefObject, useState } from "react";
import { useExit } from "../lib/use-exit";
import type { ChartMarkKind } from "./chart-context";
import { chartBar, chartBarGroup } from "./chart-scale";
import { chartSlots } from "./chart-variants";

// A placeholder's wave, in a 100 by 100 box stretched to the plot.
const WAVE = "M0,68C10,60 16,76 27,66S42,34 54,44S70,62 80,40S94,28 100,24";

// A placeholder's columns, as parts of the plot's height.
const COLUMNS = [0.45, 0.68, 0.54, 0.84, 0.6, 0.94, 0.74];

interface Plot {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What the placeholder stands for. */
export interface ChartShape {
  /** No data yet, so it brings the grid and the line that data would. */
  bare: boolean;
  /** The plot the axes leave; none before the box is measured. */
  plot: Plot | undefined;
  /** The kinds of the marks shown. */
  kinds: ReadonlySet<ChartMarkKind>;
}

/** Soft columns in the plot's pixels, spaced and rounded as bars are. */
function Columns({ width, height }: Plot): ReactElement {
  const band = width / COLUMNS.length;
  const { bar } = chartBarGroup(band, 1);
  return (
    <>
      {COLUMNS.map((part, i) => (
        <path
          key={part}
          className={chartSlots.ghostColumn}
          d={chartBar((i + 0.5) * band - bar / 2, bar, height, height * (1 - part))}
        />
      ))}
    </>
  );
}

/** A box stretched to the plot, for what a viewBox may distort. */
function Stretched({ children }: { children: ReactNode }): ReactElement {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      overflow="visible"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/**
 * Faint axes and a soft shape like the marks to come: columns for bars, else a wave, filled for
 * areas.
 */
function Shape({ bare, plot, kinds }: ChartShape): ReactElement {
  // Before the box is measured there are no pixels to set columns by.
  const bars = plot !== undefined && kinds.has("bar");
  const lines = plot !== undefined && !bars && kinds.has("line") && !kinds.has("area");
  return (
    <svg
      {...(plot ?? { x: 0, y: 0, width: "100%", height: "100%" })}
      overflow="visible"
      aria-hidden="true"
    >
      {bare ? (
        <Stretched>
          <path className={chartSlots.ghostGrid} d="M0,0H100M0,33H100M0,67H100M0,100H100" />
        </Stretched>
      ) : null}
      {bars ? <Columns {...plot} /> : null}
      <Stretched>
        {bars || lines ? null : <path className={chartSlots.ghostArea} d={`${WAVE}V100H0Z`} />}
        {lines || (bars ? kinds.has("line") : bare) ? (
          <path className={chartSlots.ghostLine} d={WAVE} />
        ) : null}
      </Stretched>
    </svg>
  );
}

/** While loading it follows the chart; when that ends, the shape as it was fades out. */
function Placeholder({
  leaving,
  ghost,
  ...now
}: ChartShape & { leaving: boolean; ghost: RefObject<SVGGElement | null> }): ReactElement {
  const [held, setHeld] = useState<ChartShape>(now);
  if (!leaving && shapeKey(held) !== shapeKey(now)) setHeld(now);
  return (
    <svg data-slot="chart-loading" className={chartSlots.loading} aria-hidden="true">
      <g ref={ghost} className={chartSlots.ghost} data-leaving={leaving ? "" : undefined}>
        <Shape {...(leaving ? held : now)} />
      </g>
    </svg>
  );
}

const shapeKey = ({ bare, plot, kinds }: ChartShape) => JSON.stringify([bare, plot, ...kinds]);

/** Over the plot: the placeholder while loading and as it leaves, else the message when empty. */
export function ChartOverlay({
  loading,
  emptyLabel,
  bare,
  plot,
  kinds,
}: ChartShape & { loading: boolean; emptyLabel: ReactNode }): ReactElement {
  const exit = useExit<SVGGElement>(loading);
  return (
    <>
      {exit.mounted ? (
        <Placeholder
          leaving={exit.leaving}
          ghost={exit.ref}
          bare={bare}
          plot={plot}
          kinds={kinds}
        />
      ) : null}
      {bare && !loading ? (
        <div data-slot="chart-empty" className={chartSlots.empty}>
          {emptyLabel}
        </div>
      ) : null}
    </>
  );
}

interface Cell {
  key: string;
  text: string | undefined;
}

/** The data as a table, hidden from sight, for a screen reader to walk. */
export function ChartTable({
  caption,
  labelledBy,
  columns,
  rows,
}: {
  caption: string | undefined;
  labelledBy: string | undefined;
  columns: Cell[];
  /** Each row's header and cells, under `columns`. */
  rows: { key: string; header: string; cells: Cell[] }[];
}): ReactElement {
  return (
    <div data-slot="chart-table" className={chartSlots.hidden}>
      <table aria-labelledby={labelledBy}>
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.text}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.header}</th>
              {row.cells.map((cell) => (
                <td key={cell.key}>{cell.text}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
