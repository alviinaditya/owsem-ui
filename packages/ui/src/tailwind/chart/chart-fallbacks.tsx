// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
// What the Root draws itself: the placeholder while loading, the empty message, and the data table.

import type { ReactElement, ReactNode } from "react";
import { chartSlots } from "./chart-variants";

// A placeholder's shape, in a 100 by 100 box stretched to the plot.
const WAVE = "M0,68C10,60 16,76 27,66S42,34 54,44S70,62 80,40S94,28 100,24";

/**
 * Faint axes and a soft shape, over the plot the axes leave; the whole box before it is measured.
 * With `bare` false, data there already brings its own grid and line.
 */
function Placeholder({
  bare,
  plot,
}: {
  bare: boolean;
  plot: { x: number; y: number; width: number; height: number } | undefined;
}): ReactElement {
  return (
    <svg data-slot="chart-loading" className={chartSlots.loading} aria-hidden="true">
      <svg
        {...(plot ?? { x: 0, y: 0, width: "100%", height: "100%" })}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        overflow="visible"
        aria-hidden="true"
      >
        {bare ? (
          <path className={chartSlots.ghostGrid} d="M0,0H100M0,33H100M0,67H100M0,100H100" />
        ) : null}
        <path className={chartSlots.ghostArea} d={`${WAVE}V100H0Z`} />
        {bare ? <path className={chartSlots.ghostLine} d={WAVE} /> : null}
      </svg>
    </svg>
  );
}

/** Over the plot: the placeholder while loading, else the message when there is no data. */
export function ChartOverlay({
  loading,
  empty,
  emptyLabel,
  plot,
}: {
  loading: boolean;
  empty: boolean;
  emptyLabel: ReactNode;
  plot: { x: number; y: number; width: number; height: number } | undefined;
}): ReactElement | null {
  if (loading) return <Placeholder bare={empty} plot={plot} />;
  return empty ? (
    <div data-slot="chart-empty" className={chartSlots.empty}>
      {emptyLabel}
    </div>
  ) : null;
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
