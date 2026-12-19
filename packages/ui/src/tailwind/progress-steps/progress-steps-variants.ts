// Generated from components/progress-steps by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of progress-steps-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-spin keyframes.

/** Where a step is: waiting, running, finished, failed, or left out. */
export type ProgressStepStatus = "pending" | "active" | "done" | "failed" | "skipped";

/** Top to bottom, or side by side for a few short steps. */
export type ProgressStepsOrientation = "vertical" | "horizontal";

// Side by side, the steps are equal columns.
const root = [
  "m-0 p-0 list-none text-(color:--ow-fg) text-[0.875rem] leading-[1.25rem]",
  "data-[orientation=horizontal]:flex data-[orientation=horizontal]:items-start",
];

// A row: the marker on the first line, the label beside it, the description under it, and the
// status at the end. A hairline joins each marker to the next, from 4px under it to 4px over the
// next: a border (the preflight's 0 solid, 1px at the start), so it stays in forced colors.
// Waiting or left out reads muted, a failure critical.
// Side by side, a step is a column: the marker centered, its words centered under it and wrapping
// within the step, 4px of air between neighbors' words. The hairline is at the markers' middle,
// from 4px after this marker to 4px before the next one, a step on.
const item = [
  "group/ow-progress-steps-item",
  "relative grid grid-cols-[20px_minmax(0,1fr)] has-[>[data-slot=progress-steps-status]]:grid-cols-[20px_minmax(0,1fr)_auto] gap-x-[12px] gap-y-[2px] [align-items:start]",
  "m-0 pb-[16px] last:pb-0",
  "before:content-[''] before:absolute before:top-[24px] before:bottom-[4px] before:start-[9.5px]",
  "before:w-0 before:border-s before:border-(color:--ow-line)",
  "last:before:hidden",
  "data-[status=pending]:text-(color:--ow-muted) data-[status=skipped]:text-(color:--ow-muted)",
  "data-[status=failed]:text-(color:--ow-critical)",
  "data-[orientation=horizontal]:flex data-[orientation=horizontal]:flex-[1_1_0]",
  "data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:items-center",
  "data-[orientation=horizontal]:min-w-0 data-[orientation=horizontal]:py-0",
  "data-[orientation=horizontal]:px-[4px] data-[orientation=horizontal]:text-center",
  "data-[orientation=horizontal]:wrap-anywhere",
  "data-[orientation=horizontal]:before:top-[9.5px] data-[orientation=horizontal]:before:bottom-auto",
  "data-[orientation=horizontal]:before:start-[calc(50%+14px)]",
  "data-[orientation=horizontal]:before:end-[calc(14px-50%)]",
  "data-[orientation=horizontal]:before:w-auto data-[orientation=horizontal]:before:h-0",
  "data-[orientation=horizontal]:before:border-s-0",
  "data-[orientation=horizontal]:before:[border-block-start-width:1px]",
];

const marker = [
  "grid [grid-area:1/1] size-[20px]",
  "group-data-[orientation=horizontal]/ow-progress-steps-item:mb-[6px]",
];

// Every glyph is stacked in the marker, a flat tint of its status with its mark; only the step's
// own shows. A change cross-fades from 0.95. The active arc turns while it shows, unless motion is
// reduced.
const markerGlyph = [
  "grid [grid-area:1/1] place-items-center rounded-[50%] bg-(color:--_tint) text-(color:--_ink)",
  "[--_tint:color-mix(in_oklab,var(--ow-fg)_8%,transparent)] [--_ink:var(--ow-muted)]",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent [print-color-adjust:exact]",
  "opacity-0 scale-[0.95] will-change-[scale]",
  "transition-[opacity,scale] duration-200 ease-(--ow-ease-out)",
  "data-visible:opacity-100 data-visible:scale-none",
  "[&>svg]:block [&>svg]:size-[12px]",
  "data-[glyph=active]:[--_tint:color-mix(in_oklab,var(--ow-accent)_14%,transparent)]",
  "data-[glyph=active]:[--_ink:var(--ow-accent)]",
  "data-[glyph=done]:[--_tint:color-mix(in_oklab,var(--ow-good)_14%,transparent)]",
  "data-[glyph=done]:[--_ink:var(--ow-good)]",
  "data-[glyph=failed]:[--_tint:color-mix(in_oklab,var(--ow-critical)_14%,transparent)]",
  "data-[glyph=failed]:[--_ink:var(--ow-critical)]",
  "data-[glyph=skipped]:[--_tint:color-mix(in_oklab,var(--ow-fg)_5%,transparent)]",
  "data-visible:data-[glyph=active]:[&>svg]:animate-[ow-spin_0.8s_linear_infinite]",
  // No travel, no turn: the glyphs cross-fade in place, and the arc stands still.
  "motion-reduce:scale-none motion-reduce:data-visible:data-[glyph=active]:[&>svg]:animate-none",
  // The tints are gone: the mark is the text color.
  "forced-colors:text-[CanvasText]",
];

const label = ["col-start-2 min-w-0 font-medium"];

// Read after the label, never seen.
const labelStatus = [
  "absolute w-px h-px -m-px p-0 overflow-hidden [clip-path:inset(50%)] border-0 whitespace-nowrap",
];

const description = [
  "col-start-2 min-w-0 text-(color:--ow-muted) text-[0.8125rem] leading-[1.125rem]",
];

// Side by side, the status word is the last line, at the description's size.
const status = [
  "[grid-area:1/3] whitespace-nowrap",
  "group-data-[orientation=horizontal]/ow-progress-steps-item:order-1",
  "group-data-[orientation=horizontal]/ow-progress-steps-item:text-[0.8125rem]",
  "group-data-[orientation=horizontal]/ow-progress-steps-item:leading-[1.125rem]",
  "group-data-[orientation=horizontal]/ow-progress-steps-item:whitespace-normal",
];

/** The classes of the parts. */
export const progressStepsSlots: Record<
  "root" | "item" | "marker" | "markerGlyph" | "label" | "labelStatus" | "description" | "status",
  string
> = {
  root: root.join(" "),
  item: item.join(" "),
  marker: marker.join(" "),
  markerGlyph: markerGlyph.join(" "),
  label: label.join(" "),
  labelStatus: labelStatus.join(" "),
  description: description.join(" "),
  status: status.join(" "),
};
