// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
import type { GanttLabels } from "./gantt-types";

export const ganttLabels: GanttLabels = {
  items: "Item",
  timeline: "Timeline",
  today: "Today",
  weeks: "Weeks",
  months: "Months",
  scale: "Time scale",
  empty: "No items yet",
  milestone: "Milestone",
  days: (days) => (days === 1 ? "1 day" : `${days} days`),
  progress: (done, days) => `${done} of ${days} days`,
  after: (names) => `after ${names}`,
  moved: (label, dates) => `${label}: ${dates}`,
  keys: "Left and Right move it a day, Shift with Left or Right moves its end, Home and End show its start or end.",
  start: "Start",
  end: "End",
  group: "Group",
  dependencies: "After",
};
