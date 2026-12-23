// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
// What the Root draws itself: the placeholder while loading, the empty message, and the data table.

import type { ReactElement, ReactNode, RefObject } from "react";
import { useExit } from "../lib/use-exit";
import { pieChartSlots } from "./pie-chart-variants";

// A disc's and a ring's shape, in a box from -50 to 50 that fits the pie's.
function Ghost({
  slot,
  className,
  donut,
  leaving = false,
  ref,
}: {
  slot: string;
  className: string;
  donut: boolean;
  leaving?: boolean;
  ref?: RefObject<SVGCircleElement | null>;
}) {
  const shape = { ref, "data-leaving": leaving ? "" : undefined };
  return (
    <svg data-slot={slot} className={className} viewBox="-50 -50 100 100" aria-hidden="true">
      {donut ? (
        <circle {...shape} className={pieChartSlots.ghostRing} r="39.5" strokeWidth="17" />
      ) : (
        <circle {...shape} className={pieChartSlots.ghostDisc} r="48" />
      )}
    </svg>
  );
}

/**
 * Over the pie: the placeholder while loading, which then fades out over the slices; the message
 * when there is no data; a faint shape when the legend has hidden every slice.
 */
export function PieChartOverlay({
  loading,
  empty,
  hollow,
  donut,
  emptyLabel,
}: {
  loading: boolean;
  empty: boolean;
  hollow: boolean;
  donut: boolean;
  emptyLabel: ReactNode;
}): ReactElement {
  const exit = useExit<SVGCircleElement>(loading);
  return (
    <>
      {exit.mounted ? (
        <Ghost
          slot="pie-chart-loading"
          className={pieChartSlots.loading}
          donut={donut}
          leaving={exit.leaving}
          ref={exit.ref}
        />
      ) : null}
      {!loading && empty ? (
        <div data-slot="pie-chart-empty" className={pieChartSlots.empty}>
          {emptyLabel}
        </div>
      ) : null}
      {!loading && !empty && hollow ? (
        <Ghost slot="pie-chart-hollow" className={pieChartSlots.hollow} donut={donut} />
      ) : null}
    </>
  );
}

/** The data as a table, hidden from sight, for a screen reader to walk. */
export function PieChartTable({
  caption,
  labelledBy,
  headings,
  rows,
}: {
  caption: string | undefined;
  labelledBy: string | undefined;
  headings: string[];
  /** Each row's name, value, and percent. */
  rows: { key: string; cells: string[] }[];
}): ReactElement {
  const [name, value, share] = headings;
  return (
    <div data-slot="pie-chart-table" className={pieChartSlots.hidden}>
      <table aria-labelledby={labelledBy}>
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>
            <th scope="col">{name}</th>
            <th scope="col">{value}</th>
            <th scope="col">{share}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, cells }) => (
            <tr key={key}>
              <th scope="row">{cells[0]}</th>
              <td>{cells[1]}</td>
              <td>{cells[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
