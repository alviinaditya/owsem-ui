// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
import { createContext, type ReactNode, type RefObject, useContext } from "react";
import type { Weekday } from "../lib/dates";
import type {
  GanttChange,
  GanttGroup,
  GanttItem,
  GanttLabels,
  GanttRange,
  GanttScale,
} from "./gantt-types";

export interface GanttState {
  items: readonly GanttItem[];
  groups: readonly GanttGroup[];
  getLabel: (item: GanttItem) => string;
  renderRow: ((item: GanttItem) => ReactNode) | undefined;
  renderBar: ((item: GanttItem) => ReactNode) | undefined;
  renderGroup: ((group: GanttGroup, items: GanttItem[]) => ReactNode) | undefined;
  getTone: ((item: GanttItem) => string | undefined) | undefined;
  onItemChange: ((change: GanttChange) => void) | undefined;
  onItemActivate: ((item: GanttItem) => void) | undefined;
  scale: GanttScale;
  setScale: (scale: GanttScale) => void;
  range: GanttRange | undefined;
  /** `undefined` for the client's day. */
  today: Date | null | undefined;
  weekStartsOn: Weekday;
  locale: string;
  collapsed: ReadonlySet<string>;
  toggleGroup: (id: string) => void;
  labels: GanttLabels;
  table: boolean;
  label: string | undefined;
  labelledBy: string | undefined;
  /** The Chart's scroll to today, for the Today button. */
  todayScroll: RefObject<(() => void) | null>;
}

export const GanttContext: React.Context<GanttState | null> = createContext<GanttState | null>(
  null,
);

export function useGantt(): GanttState {
  const state = useContext(GanttContext);
  if (!state) throw new Error("Gantt parts must be inside Gantt.Root");
  return state;
}
