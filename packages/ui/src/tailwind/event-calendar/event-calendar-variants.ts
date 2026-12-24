// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of event-calendar-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and Button's and Popover's.

// --_under is the surface a tint is mixed over. A week is as tall as --_max chips and the "+N more"
// line, in px like the drag's, so rows never jump.
const root = [
  "group/ow-event-calendar relative box-border",
  "[--_under:var(--ow-panel)] [--_line:var(--ow-line)]",
  "[--_row:calc(30px_+_var(--_max,3)_*_27px_+_18px_+_8px)]",
  "text-(color:--ow-fg) text-[0.8125rem] leading-[1.4] [-webkit-tap-highlight-color:transparent]",
  // More contrast asked for: a stronger line between the days.
  "contrast-more:[--_line:var(--ow-edge)]",
];

const header = "flex flex-wrap items-center gap-[10px] pb-[14px]";

// The two chevrons sit together.
// Their chevrons mirror right to left.
const chevron = "[&_svg:dir(rtl)]:[scale:-1_1]";
const next = `${chevron} [[data-slot=event-calendar-previous]+&]:ms-[-8px]`;

// It takes the free room, so what follows it sits at the end.
const title = [
  "m-0 ms-[2px] me-auto pe-[8px] text-[1.1875rem] leading-[1.4] font-semibold",
  "tracking-[-0.02em] whitespace-nowrap tabular-nums",
  // The server does not know today, and so which month: it keeps the room, unseen.
  "group-data-pending/ow-event-calendar:invisible",
];

// Wrapped onto a line of its own, it stays at the end.
const views = [
  "group/ow-event-calendar-views relative isolate flex ms-auto p-[3px]",
  "rounded-[max(0px,var(--ow-radius)_-_6px)]",
  "bg-[color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
];

const thumb = "color-mix(in_oklab,var(--ow-accent)_14%,var(--ow-raised-bg))";

// Until the marker is placed, the chosen view draws its own fill.
const view = [
  "relative z-1 box-border min-h-[28px] m-0 py-0 px-[14px] border-0",
  "rounded-[max(0px,var(--ow-radius)_-_9px)] bg-transparent text-(color:--ow-muted)",
  "font-medium cursor-pointer",
  "transition-[color] duration-200 ease-(--ow-ease-out)",
  "data-pressed:text-[color-mix(in_oklab,var(--ow-accent)_70%,var(--ow-fg))]",
  `group-not-data-marked/ow-event-calendar-views:data-pressed:bg-[${thumb}]`,
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1",
  "focus-visible:outline-(color:--ow-focus)",
  "forced-colors:data-pressed:[forced-color-adjust:none]",
  "forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText]",
];

// Moved by its two edges: the one in front first, so it stretches across. The edges are measured
// from the left, in any direction.
const marker = [
  "absolute top-[3px] bottom-[3px] left-(--_left) right-(--_right) invisible",
  "rounded-[max(0px,var(--ow-radius)_-_9px)]",
  `bg-[${thumb}]`,
  "[transition:left_300ms_cubic-bezier(0.3,1.35,0.5,1),right_300ms_cubic-bezier(0.3,1.35,0.5,1)]",
  "data-[direction=right]:[transition-delay:70ms,0s]",
  "data-[direction=left]:[transition-delay:0s,70ms]",
  "group-data-marked/ow-event-calendar-views:visible",
  "motion-reduce:[transition:none] forced-colors:hidden",
];

// Hairlines between the days: the line color shows through 1px gaps.
const grid = [
  "flex flex-col overflow-hidden border border-solid border-(color:--_line)",
  "rounded-[max(0px,var(--ow-radius)_-_2px)] bg-(--_line)",
  "group-data-pending/ow-event-calendar:invisible",
];

const columns = "grid grid-cols-[repeat(7,minmax(0,1fr))] gap-[1px]";

const weekday = [
  "overflow-hidden py-[9px] px-[10px] bg-(--_under) text-(color:--ow-muted)",
  "text-[0.75rem] leading-[1.4] font-medium text-ellipsis whitespace-nowrap",
];

// The week view opens the chosen week up and closes the others.
const week = [
  columns,
  "grid-rows-[100%] [block-size:var(--_row)] [margin-block-start:1px] overflow-hidden",
  "[transition:block-size_500ms_cubic-bezier(0.3,1.1,0.4,1),margin-block-start_500ms_cubic-bezier(0.3,1.1,0.4,1)]",
  "group-data-[view=week]/ow-event-calendar:[block-size:440px]",
  "group-data-[view=week]/ow-event-calendar:data-hidden:[block-size:0]",
  "group-data-[view=week]/ow-event-calendar:data-hidden:[margin-block-start:0]",
  "motion-reduce:[transition:none]",
];

// With less motion there is no goo to show where an event will go: the day is ringed.
const day = [
  "group/ow-event-calendar-day @container/ow-event-calendar-day relative flex flex-col min-w-0 min-h-0 overflow-hidden",
  "bg-(--_under)",
  "data-outside:bg-[color-mix(in_oklab,var(--ow-fg)_3%,var(--_under))]",
  "motion-reduce:data-over:shadow-[inset_0_0_0_2px_var(--ow-focus)]",
  "forced-colors:data-over:outline-2 forced-colors:data-over:outline-solid",
  "forced-colors:data-over:-outline-offset-2",
];

const number = [
  "grid place-items-center box-border min-w-[22px] h-[22px] py-0 px-[4px] rounded-[999px]",
  "font-medium tabular-nums",
  "group-data-outside/ow-event-calendar-day:text-(color:--ow-muted)",
  "group-data-today/ow-event-calendar-day:bg-(--ow-accent)",
  "group-data-today/ow-event-calendar-day:text-(color:--ow-on-accent)",
  "group-data-today/ow-event-calendar-day:font-semibold",
  "forced-colors:group-data-today/ow-event-calendar-day:[forced-color-adjust:none]",
  "forced-colors:group-data-today/ow-event-calendar-day:bg-[Highlight]",
  "forced-colors:group-data-today/ow-event-calendar-day:text-[HighlightText]",
];

const list = [
  "flex flex-1 flex-col min-h-0 pt-0 px-[6px] pb-[6px]",
  "group-data-[view=week]/ow-event-calendar:overflow-y-auto",
  "group-data-[view=week]/ow-event-calendar:[scrollbar-width:thin]",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2",
  "focus-visible:outline-(color:--ow-focus)",
];

// About 13% of the tone in light and 19% in dark, and 6% more under the pointer; an older browser
// keeps the light theme's amount. The ::after is the flash of the tone as it falls in as a drop.
const event = [
  "[--_tint:color-mix(in_oklab,var(--_tone)_13%,var(--_under))]",
  "[--_tint-hover:color-mix(in_oklab,var(--_tone)_19%,var(--_under))]",
  "supports-[color:light-dark(Canvas,Canvas)]:[--_tint:light-dark(color-mix(in_oklab,var(--_tone)_13%,var(--_under)),color-mix(in_oklab,var(--_tone)_19%,var(--_under)))]",
  "supports-[color:light-dark(Canvas,Canvas)]:[--_tint-hover:light-dark(color-mix(in_oklab,var(--_tone)_19%,var(--_under)),color-mix(in_oklab,var(--_tone)_25%,var(--_under)))]",
  "relative flex flex-none items-center gap-[6px] box-border min-w-0 [block-size:24px]",
  "[margin-block-end:3px] py-0 px-[6px] overflow-hidden",
  "rounded-[max(0px,var(--ow-radius)_-_10px)] bg-(--_tint) text-(color:--ow-fg)",
  "text-[0.78125rem] whitespace-nowrap select-none",
  // Invisible until forced colors draw it as the edge.
  "outline-1 outline-solid outline-transparent -outline-offset-1",
  "contrast-more:outline-(color:--ow-edge)",
  "after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] after:opacity-0",
  "after:bg-[color-mix(in_oklab,var(--_tone)_42%,var(--_under))] after:pointer-events-none",
  "[&[role=button]]:cursor-grab [&[role=button]]:touch-manipulation",
  "[&[role=button]]:[-webkit-touch-callout:none] [&[role=button]]:pointer-fine:hover:bg-(--_tint-hover)",
  "group-data-carrying/ow-event-calendar:cursor-grabbing",
  "group-data-carrying/ow-event-calendar:[&[role=button]]:cursor-grabbing",
  "focus-visible:outline-2 focus-visible:-outline-offset-2",
  "focus-visible:outline-(color:--ow-focus)",
  "data-lifted:invisible data-landing:invisible",
  "data-lifted:[transition:block-size_240ms_cubic-bezier(0.3,1.3,0.5,1),margin_240ms_cubic-bezier(0.3,1.3,0.5,1)]",
  "data-landing:[transition:block-size_240ms_cubic-bezier(0.3,1.3,0.5,1),margin_240ms_cubic-bezier(0.3,1.3,0.5,1)]",
  // It tore off: its place closes.
  "motion-safe:data-leaving:[block-size:0] motion-safe:data-leaving:[margin-block-end:0]",
  "motion-safe:data-leaving:[transition:block-size_325ms_cubic-bezier(0.5,0,0.9,0.6)_235ms,margin_325ms_cubic-bezier(0.5,0,0.9,0.6)_235ms]",
  "data-gone:[block-size:0] data-gone:[margin-block-end:0] data-gone:[outline:0]",
  "data-gone:[transition:block-size_240ms_cubic-bezier(0.4,0,0.2,1),margin_240ms_cubic-bezier(0.4,0,0.2,1)]",
  "motion-reduce:[transition:none]",
  // The face in a drag, and the chip's own room in it.
  "[[data-slot=event-calendar-drag]>&]:[block-size:100%] [[data-slot=event-calendar-drag]>&]:m-0",
];

const more = [
  "self-start flex-none h-[24px] m-0 mt-[-1px] py-0 px-[6px] border-0",
  "rounded-[max(0px,var(--ow-radius)_-_10px)] bg-transparent text-(color:--ow-muted)",
  "text-[0.75rem] font-medium whitespace-nowrap cursor-pointer",
  // A phone's day has no room for the words: "+2" alone.
  "@max-[68px]/ow-event-calendar-day:text-[0px]",
  "@max-[68px]/ow-event-calendar-day:after:content-[attr(data-short)]",
  "@max-[68px]/ow-event-calendar-day:after:text-[0.75rem]",
  "pointer-fine:hover:bg-(--ow-hover) pointer-fine:hover:text-(color:--ow-fg)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(color:--ow-focus)",
];

// The list pours out of its button (the script), in place of the popover's own growing.
const popover = [
  "[--_under:var(--ow-raised-bg)] box-border w-[max(var(--anchor-width)_+_16px,236px)]",
  "pt-[8px] px-[8px] pb-[6px] rounded-[max(0px,var(--ow-radius)_-_2px)]",
  "text-[0.8125rem] leading-[1.5]",
  "motion-safe:[transition:none]",
  "motion-safe:data-starting-style:opacity-100 motion-safe:data-starting-style:transform-none",
  "motion-safe:data-ending-style:opacity-100 motion-safe:data-ending-style:transform-none",
];

// The tint of a goo shape, and of a pool.
const blob = [
  "[--_tint:color-mix(in_oklab,var(--_tone)_13%,var(--_under))]",
  "[--_pool:color-mix(in_oklab,var(--_tone)_9%,var(--_under))]",
  "supports-[color:light-dark(Canvas,Canvas)]:[--_tint:light-dark(color-mix(in_oklab,var(--_tone)_13%,var(--_under)),color-mix(in_oklab,var(--_tone)_19%,var(--_under)))]",
  "supports-[color:light-dark(Canvas,Canvas)]:[--_pool:light-dark(color-mix(in_oklab,var(--_tone)_9%,var(--_under)),color-mix(in_oklab,var(--_tone)_13%,var(--_under)))]",
  "absolute top-0 left-0 bg-(--_tint) data-pool:bg-(--_pool)",
];

// The event, crisp, over the goo. Its shadow comes up as it lifts.
const drag = [
  "[--_lift:0] absolute top-0 left-0 z-21 pointer-events-none will-change-transform",
  "before:absolute before:inset-0 before:content-['']",
  "before:rounded-[max(0px,var(--ow-radius)_-_10px)]",
  "before:shadow-(shadow:--ow-popup-shadow) before:opacity-(--_lift)",
];

/** The classes of the parts. */
export const eventCalendarSlots: Record<
  | "root"
  | "header"
  | "today"
  | "previous"
  | "next"
  | "title"
  | "views"
  | "view"
  | "marker"
  | "grid"
  | "weekdays"
  | "weekday"
  | "week"
  | "day"
  | "date"
  | "number"
  | "digit"
  | "list"
  | "event"
  | "label"
  | "more"
  | "positioner"
  | "popover"
  | "popoverHeader"
  | "popoverWeekday"
  | "popoverDay"
  | "popoverClose"
  | "popoverList"
  | "goo"
  | "blob"
  | "drag"
  | "hidden",
  string
> = {
  root: root.join(" "),
  header,
  // A hook for a user's own rules: Button draws them.
  today: "",
  previous: chevron,
  next,
  title: title.join(" "),
  views: views.join(" "),
  view: view.join(" "),
  marker: marker.join(" "),
  grid: grid.join(" "),
  weekdays: columns,
  weekday: weekday.join(" "),
  week: week.join(" "),
  day: day.join(" "),
  date: "flex flex-none items-center h-[30px] py-0 px-[8px]",
  number: number.join(" "),
  digit: "",
  list: list.join(" "),
  event: event.join(" "),
  label: "min-w-0 overflow-hidden text-ellipsis",
  more: more.join(" "),
  positioner: "",
  popover: popover.join(" "),
  popoverHeader: "flex items-center gap-[8px] pt-0 pe-0 pb-[4px] ps-[4px]",
  popoverWeekday: "text-(color:--ow-muted) text-[0.75rem] font-medium tracking-[0.06em] uppercase",
  popoverDay: "text-[1.25rem] font-semibold tracking-[-0.02em] tabular-nums",
  popoverClose: "ms-auto",
  popoverList: "flex flex-col max-h-[300px] overflow-y-auto",
  goo: "absolute z-20 pointer-events-none forced-colors:hidden",
  blob: blob.join(" "),
  drag: drag.join(" "),
  hidden: "absolute overflow-hidden [clip-path:inset(50%)] size-px -m-px whitespace-nowrap",
};
