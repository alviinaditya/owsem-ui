// No "use client": the classes of Progress Steps can be used from Server Components.

/** Where a step is: waiting, running, finished, failed, or left out. */
export type ProgressStepStatus = "pending" | "active" | "done" | "failed" | "skipped";

/** Top to bottom, or side by side for a few short steps. */
export type ProgressStepsOrientation = "vertical" | "horizontal";

/** The classes of the parts. */
export const progressStepsSlots = {
  root: "ow-progress-steps",
  item: "ow-progress-steps__item",
  marker: "ow-progress-steps__marker",
  markerGlyph: "ow-progress-steps__marker-glyph",
  label: "ow-progress-steps__label",
  labelStatus: "ow-progress-steps__label-status",
  description: "ow-progress-steps__description",
  status: "ow-progress-steps__status",
} as const;
