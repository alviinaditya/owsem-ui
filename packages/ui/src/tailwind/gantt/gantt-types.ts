// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
/** A bar, or a milestone, of the chart. */
export interface GanttItem {
  id: string;
  /** The first day. Only its year, month, and day are read. */
  start: Date;
  /** The last day, counted in. Without it the item is one day; a milestone reads only `start`. */
  end?: Date | undefined;
  /** The label, unless `getLabel` says otherwise. */
  title?: string | undefined;
  /** The id of its group. Without one, or with one not in `groups`, it comes before the groups. */
  group?: string | undefined;
  /** 0 to 1, filled inside the bar. */
  progress?: number | undefined;
  /** The ids of the items it waits for, drawn as connectors. */
  dependsOn?: readonly string[] | undefined;
  /** A diamond on `start`. */
  milestone?: boolean | undefined;
}

export interface GanttGroup {
  id: string;
  title: string;
}

/** A column per day, or per week. */
export type GanttScale = "week" | "month";

export interface GanttChange {
  id: string;
  start: Date;
  end: Date;
}

export interface GanttRange {
  start: Date;
  end: Date;
}

export interface GanttLabels {
  /** The heading of the rows' column. */
  items: string;
  /** The heading of the time column. */
  timeline: string;
  today: string;
  weeks: string;
  months: string;
  /** Names the Weeks and Months group. */
  scale: string;
  empty: string;
  milestone: string;
  /** A bar's length. */
  days: (days: number) => string;
  /** A bar's length and how much of it is done. */
  progress: (done: number, days: number) => string;
  after: (names: string) => string;
  /** Said when a key moves or resizes a bar. */
  moved: (label: string, dates: string) => string;
  /** Said of each bar that can be edited. */
  keys: string;
  /** Headings of the hidden table. */
  start: string;
  end: string;
  group: string;
  dependencies: string;
}
