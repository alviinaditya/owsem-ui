// Generated from components/number-ticker by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of number-ticker-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css and the two @keyframes in tailwind.css.

const root = [
  // The tokens it reads. Slots grow in and shrink out on the settle spring; motion scale 0 makes
  // that, and a roll, instant. --_band is the soft edge of a digit's window above and below the line:
  // at most the empty space around a digit, so a neighbour has left it as the column arrives.
  "[--_motion:var(--ow-motion-scale)] [--_travel:var(--ow-spring-travel)]",
  "[--_travel-duration:var(--ow-spring-travel-duration)] [--_settle:var(--ow-spring-settle)]",
  "[--_settle-duration:var(--ow-spring-settle-duration)]",
  "[--_grow:calc(var(--_settle-duration)_*_var(--_motion))_var(--_settle)]",
  "[--_fade:calc(0.4_*_var(--_settle-duration)_*_var(--_motion))]",
  "[--_band:max(0px,calc((1lh_-_1cap)_/_2_-_0.08em))]",
  // Text, not a box: the font is the context's, with tabular figures.
  "relative tabular-nums whitespace-pre",
  "motion-reduce:[--_fade:150ms]",
];

// What a screen reader reads: the final value, once. Not painted, not selected.
const text = [
  "absolute size-px overflow-hidden whitespace-nowrap select-none [clip-path:inset(50%)]",
];

// Digits and their separators read left to right, in a right-to-left page too.
const run = ["[direction:ltr] [unicode-bidi:isolate]"];

// A slot that enters or leaves is shrunk and faded: a track of 0fr grows to 1fr.
const slot = [
  "relative inline-grid grid-cols-[1fr]",
  "[transition:grid-template-columns_var(--_grow),opacity_var(--_grow)]",
  "data-starting-style:grid-cols-[0fr] data-starting-style:opacity-0 data-starting-style:overflow-x-clip",
  "data-ending-style:grid-cols-[0fr] data-ending-style:opacity-0 data-ending-style:overflow-x-clip",
  // FR-20: nothing grows; the slot fades.
  "motion-reduce:[transition:opacity_150ms_var(--ow-ease-out)]",
  "motion-reduce:data-starting-style:grid-cols-[1fr] motion-reduce:data-ending-style:grid-cols-[1fr]",
];

// A 0 in the digit's font: the slot is as wide as a digit and as tall as the line.
const sizer = ["[min-inline-size:0] invisible"];

// The line plus a soft band above and below, where a rolling digit fades.
const window = [
  "absolute [inset-inline:0] [inset-block:calc(var(--_band)_*_-1)] overflow-hidden",
  "[mask-image:linear-gradient(to_bottom,transparent,black_var(--_band),black_calc(100%_-_var(--_band)),transparent)]",
];

// The column moves by position: an entry sits at its own, so adding one moves none. Higher digits
// turn a beat after lower ones; a digit that goes far takes longer.
const strip = [
  "absolute [inset-inline:0] [inset-block-start:var(--_band)]",
  "[transform:translateY(calc(var(--_pos)_*_-1lh))]",
  // Its own layer, so a digit lands without a pixel jump.
  "will-change-transform",
  "[transition:transform_calc(var(--_travel-duration)_*_var(--_motion)_*_(1_+_0.15_*_var(--_laps,0)))_var(--_travel)_calc(min(var(--_rank,0),6)_*_28ms_*_var(--_motion))]",
  // A count steps the digits, and a wrapped column lands in the same look: no transition.
  "data-snap:[transition:none]",
  "motion-reduce:[transform:none] motion-reduce:[transition:none]",
];

const entry = [
  "absolute [inset-inline:0] [inset-block-start:calc(var(--_i)_*_1lh)] [block-size:1lh] text-center",
  // Reduced motion: the old digit fades out as the new one fades in, in place.
  "motion-reduce:[inset-block-start:0] motion-reduce:not-data-from:not-data-to:hidden",
  "motion-reduce:data-moving:data-to:animate-[ow-number-ticker-in_var(--_fade)_var(--ow-ease-out)_both]",
  "motion-reduce:data-moving:data-from:not-data-to:animate-[ow-number-ticker-out_var(--_fade)_var(--ow-ease-out)_both]",
];

// Text that changes: the new one fades in over the old one, in one cell.
const symbolText = [
  "[grid-area:1/1] [min-inline-size:0]",
  "data-entering:animate-[ow-number-ticker-in_var(--_fade)_var(--ow-ease-out)_both]",
];
const symbolOld = [
  "[grid-area:1/1] [min-inline-size:0] pointer-events-none",
  "animate-[ow-number-ticker-out_var(--_fade)_var(--ow-ease-out)_both]",
];

/** The classes of the parts. */
export const numberTickerSlots: Record<
  | "root"
  | "text"
  | "run"
  | "digit"
  | "sizer"
  | "window"
  | "strip"
  | "entry"
  | "symbol"
  | "symbolText"
  | "symbolOld",
  string
> = {
  root: root.join(" "),
  text: text.join(" "),
  run: run.join(" "),
  digit: slot.join(" "),
  sizer: sizer.join(" "),
  window: window.join(" "),
  strip: strip.join(" "),
  entry: entry.join(" "),
  symbol: slot.join(" "),
  symbolText: symbolText.join(" "),
  symbolOld: symbolOld.join(" "),
};
