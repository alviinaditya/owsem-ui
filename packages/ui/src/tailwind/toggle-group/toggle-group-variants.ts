// Generated from components/toggle-group by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of toggle-group-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type ToggleGroupSize = "sm" | "md" | "lg";

export type ToggleGroupVariant = "soft" | "solid";

export interface ToggleGroupVariantProps {
  /** Font size and padding of the items. @default "md" */
  size?: ToggleGroupSize | undefined;
  /**
   * The thumb and the pressed keys: a tint of the accent, or the primary Button's fill.
   * @default "soft"
   */
  variant?: ToggleGroupVariant | undefined;
}

// A well (a tint of the text color, no shadow) holding a track with the items and a thumb that
// slides under the pressed one. The track scrolls when they do not fit.
const root = [
  "group/ow-toggle-group",
  "[--_track:color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
  // A key's fill with multiple selection: the thumb's, shifted a little on hover (in the item).
  "[--_key:var(--_thumb)] [--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_focus:var(--ow-focus)]",
  // The items' and the thumb's radius: the track's, --ow-radius, less its padding.
  "[--_radius:max(0px,var(--ow-radius)_-_var(--_inset))] [--_inset:4px]",
  // How far the items fade at an edge with more beyond it. Under its button they are gone.
  "[--_fade:2.75em]",
  // How far a held item presses in, scaled by the motion intensity.
  "[--_press:calc(1_-_0.03_*_var(--ow-motion-scale))]",
  // Box. A layer like the thumb's, so both snap to device pixels alike and the thumb's gaps to
  // the track stay even at a fractional zoom.
  "relative isolate inline-flex gap-[2px] box-border min-w-0 max-w-full max-h-full p-(--_inset)",
  "rounded-[calc(var(--_radius)_+_var(--_inset))] bg-(color:--_track) align-middle",
  "will-change-transform",
  "data-[orientation=vertical]:flex-col",
  // The track's edge shows.
  "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-transparent",
];

// The items, as wide as they are, scrolling without a scrollbar, and fading at an edge with more
// beyond it (data-overflow-start and -end). It covers the well, padding included, so the thumb and
// the focus ring have room inside what it clips. It is also Glide's container, so it holds the
// highlight behind the items (relative isolate).
const track = [
  "group/ow-toggle-group-track peer/ow-toggle-group-track",
  "[--_fade-start:0px] [--_fade-end:0px] [--_fade-dir:to_right]",
  "relative isolate flex flex-1 [flex-direction:inherit] gap-[inherit] box-border min-w-0 min-h-0",
  "m-[calc(-1_*_var(--_inset))] p-(--_inset)",
  "overflow-x-auto overflow-y-hidden [scrollbar-width:none]",
  "[&::-webkit-scrollbar]:hidden rounded-[inherit] will-change-transform",
  // An item brought in by focus keeps the well's gap to the edge, and clear of the fade.
  "scroll-p-(--_inset)",
  "data-[orientation=vertical]:overflow-x-hidden data-[orientation=vertical]:overflow-y-auto",
  "data-overflow-start:[--_fade-start:var(--_fade)] data-overflow-end:[--_fade-end:var(--_fade)]",
  "[&:where([data-overflow-start],[data-overflow-end])]:[mask-image:linear-gradient(var(--_fade-dir),transparent_calc(var(--_fade-start)_/_2),#000_var(--_fade-start),#000_calc(100%_-_var(--_fade-end)),transparent_calc(100%_-_var(--_fade-end)_/_2))]",
  "not-data-[orientation=vertical]:rtl:[--_fade-dir:to_left]",
  "data-[orientation=vertical]:[--_fade-dir:to_bottom]",
  "[&:where(:not([data-orientation=vertical]):is([data-overflow-start],[data-overflow-end]))]:scroll-px-(--_fade)",
  "[&:where([data-orientation=vertical]:is([data-overflow-start],[data-overflow-end]))]:scroll-py-(--_fade)",
  "[&:where([data-orientation=vertical]:is([data-overflow-start],[data-overflow-end]))]:scroll-px-(--_inset)",
  // Glide's highlight takes the items' corners.
  "[&>[data-slot=glide]]:[--_radius:max(0px,var(--ow-radius)_-_4px)]",
  // Equal columns: the widest item's width each, or equal shares once the group is stretched or
  // squeezed.
  "group-data-equal/ow-toggle-group:grid group-data-equal/ow-toggle-group:auto-cols-[minmax(0,1fr)]",
  "group-data-equal/ow-toggle-group:grid-flow-col",
  "group-data-equal/ow-toggle-group:data-[orientation=vertical]:auto-rows-[minmax(min-content,1fr)]",
  "group-data-equal/ow-toggle-group:data-[orientation=vertical]:grid-flow-row",
];

// A chevron over each faded end, out of the way until that end has more. Right-to-left writing
// turns it round, and a vertical group moves it to the top and bottom.
const scrollButton = [
  "absolute inset-y-0 flex items-center justify-center box-border w-[24px] m-0 p-0 border-0",
  "bg-transparent text-(color:--_muted) hover:text-(color:--_fg) cursor-pointer",
  "opacity-0 invisible transition-[opacity,visibility,color] duration-150 ease-(--ow-ease-out)",
  "motion-reduce:transition-none",
  "data-[edge=start]:start-0 data-[edge=end]:end-0",
  "[&>svg]:size-[1.125em] rtl:[&>svg]:[scale:-1_1]",
  "group-data-[orientation=vertical]/ow-toggle-group:inset-y-auto",
  "group-data-[orientation=vertical]/ow-toggle-group:inset-x-0",
  "group-data-[orientation=vertical]/ow-toggle-group:w-auto",
  "group-data-[orientation=vertical]/ow-toggle-group:h-[24px]",
  "group-data-[orientation=vertical]/ow-toggle-group:data-[edge=start]:top-0",
  "group-data-[orientation=vertical]/ow-toggle-group:data-[edge=end]:bottom-0",
  "group-data-[orientation=vertical]/ow-toggle-group:[&>svg]:[scale:none]",
  "peer-data-[overflow-start]/ow-toggle-group-track:data-[edge=start]:opacity-100",
  "peer-data-[overflow-start]/ow-toggle-group-track:data-[edge=start]:visible",
  "peer-data-[overflow-end]/ow-toggle-group-track:data-[edge=end]:opacity-100",
  "peer-data-[overflow-end]/ow-toggle-group-track:data-[edge=end]:visible",
];

const sizeStyles = {
  sm: "text-[13px]",
  md: "text-[14px]",
  lg: "text-[16px]",
};

// Soft: a tint of the accent. The thumb is the accent over the track, opaque so it hides nothing it
// should not; the accent text leans toward the text color, to read on its own tint in both themes.
const soft = [
  "[--_thumb:color-mix(in_oklab,var(--ow-accent)_14%,var(--ow-raised-bg))]",
  "[--_on:color-mix(in_oklab,var(--ow-accent)_70%,var(--ow-fg))]",
  "[--_key-shadow:none] [--_color-time:150ms]",
];

// Solid: the thumb and the pressed keys are the primary Button's: the accent with its edge, and the
// text that goes on it. With the thumb, an item's text turns as the thumb reaches it or leaves it:
// white on the track would not read, nor would gray on the fill. A short turn, since a slow one
// passes through the fill's own tone. Lighting an item turns its text at once, as in soft. The
// thumb only fades under reduced motion and in forced colors, so there the text turns with it.
const solid = [
  "[--_thumb:var(--ow-accent)] [--_on:var(--ow-on-accent)] [--_key-shadow:var(--ow-primary-shadow)]",
  "[--_color-time:40ms] [--_color-delay:calc(0.22_*_var(--ow-spring-travel-duration))]",
  "[--_leave-delay:calc(0.18_*_var(--ow-spring-travel-duration))]",
  "motion-reduce:[--_color-delay:0s] motion-reduce:[--_leave-delay:0s]",
  "forced-colors:[--_color-delay:0s] forced-colors:[--_leave-delay:0s]",
];

const variants = cva(root, {
  variants: { size: sizeStyles, variant: { soft, solid } },
  defaultVariants: { size: "md", variant: "soft" },
});

/** The group's classes. */
export function toggleGroupVariants({ size, variant }: ToggleGroupVariantProps = {}): string {
  return cn(variants({ size, variant }));
}

// The thumb reaches out to the track's edges and keeps the track's padding as a clear border. Its
// edges then round to the same pixels as the track's, and both border widths round alike, so it
// sits as far from the track above as below at any zoom. thumb.ts lays it out on the pressed
// item's box (--_x, --_y, --_w, --_h) and slides it there by --_dx, --_dy, --_sx, --_sy, which end
// at none; its key (the ::before) stretches along the travel.
const thumb = [
  "absolute -z-1 box-border",
  // Physical edges: the script measures them.
  "top-[calc(var(--_y,0px)_-_var(--_inset))] left-[calc(var(--_x,0px)_-_var(--_inset))]",
  "w-[calc(var(--_w,0px)_+_2_*_var(--_inset))] h-[calc(var(--_h,0px)_+_2_*_var(--_inset))]",
  "border-(length:--_inset) border-solid border-transparent",
  "rounded-[calc(var(--_radius)_+_var(--_inset))] opacity-0 pointer-events-none",
  "[translate:var(--_dx,0)_var(--_dy,0)] transform-[scale(var(--_sx,1),var(--_sy,1))]",
  // Its own layer, so it lands without a pixel jump. It travels on the travel spring and scales
  // on the settle spring.
  "will-change-[translate,transform,scale] transition-[translate,transform,scale,opacity]",
  "duration-[var(--ow-spring-travel-duration),var(--ow-spring-travel-duration),var(--ow-spring-settle-duration),150ms]",
  "ease-[var(--ow-spring-travel),var(--ow-spring-travel),var(--ow-spring-settle),var(--ow-ease-out)]",
  // The key, inside the clear border.
  "before:absolute before:content-[''] before:inset-0 before:rounded-(--_radius)",
  "before:bg-(color:--_thumb) before:[box-shadow:var(--_key-shadow)] before:will-change-transform",
  "data-visible:opacity-100",
  // Pressed in quickly, released with the settle spring.
  "data-held:scale-(--_press)",
  "data-held:duration-[var(--ow-spring-travel-duration),var(--ow-spring-travel-duration),90ms,150ms]",
  "data-held:ease-[var(--ow-spring-travel),var(--ow-spring-travel),var(--ow-ease-out),var(--ow-ease-out)]",
  // The thumb does not slide or press; it only fades. A held item dims instead.
  "motion-reduce:scale-none motion-reduce:data-held:scale-none",
  "motion-reduce:transition-[opacity] motion-reduce:duration-150 motion-reduce:ease-(--ow-ease-out)",
  "motion-reduce:data-held:duration-150 motion-reduce:data-held:ease-(--ow-ease-out)",
  "motion-reduce:data-held:data-visible:opacity-80",
  // The label turns as the fill arrives, so the fill does not travel.
  "forced-colors:before:forced-color-adjust-none forced-colors:before:bg-[Highlight]",
  "forced-colors:before:[box-shadow:none]",
  "forced-colors:not-data-held:transition-[opacity] forced-colors:not-data-held:duration-150",
  "forced-colors:not-data-held:ease-(--ow-ease-out)",
  // The first placement and every jump: nothing transitions.
  "data-instant:[transition:none] forced-colors:data-instant:[transition:none]",
];

// The group is 40px tall: the item, 32px, inside the inset.
const item = [
  "[--py:0.5179em] [--_py:max(var(--py),(24px_-_1lh)_/_2)]",
  "[--px:calc(var(--_py)_+_(1lh_-_1cap)_/_2)] [--icon:calc(1em_+_2px)]",
  "group-data-[size=sm]/ow-toggle-group:[--py:0.3em]",
  "group-data-[size=lg]/ow-toggle-group:[--py:0.625em]",
  // Box. An icon alone is shorter than a line: the item keeps the height of the others. Never
  // squeezed: the track scrolls instead.
  "relative isolate inline-flex flex-none items-center justify-center gap-[0.5em] box-border",
  "min-w-0 m-0",
  "py-(--_py) px-(--px) min-h-[calc(2_*_var(--_py)_+_1lh)] border-0 rounded-(--_radius)",
  // Invisible here, the item's edge in forced colors.
  "outline-1 -outline-offset-1 outline-transparent bg-transparent",
  // Type.
  "text-(color:--_muted) leading-[1.25] whitespace-nowrap",
  "cursor-pointer touch-manipulation will-change-[scale]",
  "transition-[color,scale] duration-[var(--_color-time),var(--ow-spring-settle-duration)]",
  "ease-[var(--ow-ease-out),var(--ow-spring-settle)]",
  // Lit by Glide, or pressed: the text color; pressed, the accent leaning toward it.
  "data-glide-active:not-data-pressed:text-(color:--_fg) data-pressed:text-(color:--_on)",
  // A pressed item as a key of its own: with multiple selection, and before the script places the
  // thumb (server-rendered HTML). It changes with the state, at once.
  "group-not-data-thumb/ow-toggle-group-track:data-pressed:bg-(color:--_key)",
  "group-data-multiple/ow-toggle-group:data-pressed:bg-(color:--_key)",
  "group-not-data-thumb/ow-toggle-group-track:data-pressed:[box-shadow:var(--_key-shadow)]",
  "group-data-multiple/ow-toggle-group:data-pressed:[box-shadow:var(--_key-shadow)]",
  // A hovered key with multiple selection, which a click turns off: its fill moves 3% toward the
  // label color. The thumb is not an action, so it keeps its fill.
  "group-data-multiple/ow-toggle-group:group-data-[variant=soft]/ow-toggle-group:data-glide-active:[--_key:color-mix(in_oklab,var(--_thumb),var(--_fg)_3%)]",
  // A solid key takes the primary Button's hover: 5% black over its fill.
  // literal: black darkens any fill
  "group-data-multiple/ow-toggle-group:group-data-[variant=solid]/ow-toggle-group:data-pressed:data-glide-active:bg-[linear-gradient(color-mix(in_oklab,black_5%,transparent)_0_0)]",
  // The text of an item the thumb arrives at or leaves turns with it (see the solid variant).
  "group-data-thumb/ow-toggle-group-track:group-not-data-multiple/ow-toggle-group:group-data-[variant=solid]/ow-toggle-group:data-pressed:delay-[var(--_color-delay),0s]",
  "group-data-thumb/ow-toggle-group-track:group-not-data-multiple/ow-toggle-group:group-data-[variant=solid]/ow-toggle-group:not-data-pressed:not-data-glide-active:delay-[var(--_leave-delay),0s]",
  "group-data-thumb/ow-toggle-group-track:group-not-data-multiple/ow-toggle-group:group-data-[variant=solid]/ow-toggle-group:data-glide-active:not-data-pressed:[--_color-time:150ms]",
  "data-held:scale-(--_press) data-held:duration-[var(--_color-time),90ms] data-held:ease-[var(--ow-ease-out),var(--ow-ease-out)]",
  // Above its neighbors, so a raised one beside it never covers the ring.
  "focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--_focus)",
  "disabled:cursor-not-allowed disabled:opacity-50",
  // The icon is the font size plus 2px, as far from the edge as from the top. With both margins,
  // an item with only an icon is square.
  "[&>svg]:flex-none [&>svg]:size-(--icon)",
  "[&>svg:first-child]:ms-[calc((1cap_-_var(--icon))_/_2)]",
  "[&>svg:last-child]:me-[calc((1cap_-_var(--icon))_/_2)]",
  // No pressing in; the material still changes.
  "motion-reduce:scale-none motion-reduce:data-held:scale-none",
  "motion-reduce:transition-[color] motion-reduce:duration-150 motion-reduce:ease-(--ow-ease-out)",
  "motion-reduce:data-held:duration-150 motion-reduce:data-held:ease-(--ow-ease-out)",
  // The pressed items are filled with the system highlight, and a disabled one stays gray.
  "forced-colors:data-pressed:forced-color-adjust-none",
  "forced-colors:data-pressed:text-[HighlightText]",
  "forced-colors:group-not-data-thumb/ow-toggle-group-track:data-pressed:forced-color-adjust-none",
  "forced-colors:group-not-data-thumb/ow-toggle-group-track:data-pressed:bg-[Highlight]",
  "forced-colors:group-data-multiple/ow-toggle-group:data-pressed:forced-color-adjust-none",
  "forced-colors:group-data-multiple/ow-toggle-group:data-pressed:bg-[Highlight]",
  "forced-colors:focus-visible:outline-[Highlight] forced-colors:disabled:text-[GrayText]",
  "forced-colors:disabled:opacity-100 forced-colors:disabled:data-pressed:text-[GrayText]",
  "forced-colors:group-data-[variant=solid]/ow-toggle-group:disabled:data-pressed:text-[GrayText]",
  "forced-colors:data-pressed:bg-none forced-colors:data-pressed:[box-shadow:none]",
  "forced-colors:group-not-data-thumb/ow-toggle-group-track:data-pressed:[box-shadow:none]",
  "forced-colors:group-data-multiple/ow-toggle-group:data-pressed:[box-shadow:none]",
  "forced-colors:group-data-multiple/ow-toggle-group:group-data-[variant=solid]/ow-toggle-group:data-pressed:data-glide-active:bg-none",
];

// Room for glyphs whose ink passes their advance (a monospace "m"), without changing the width.
const label = ["min-w-0 -mx-[0.125em] px-[0.125em] overflow-hidden text-ellipsis"];

/** The classes of the inner parts. */
export const toggleGroupSlots: Record<
  "track" | "scrollButton" | "thumb" | "item" | "label",
  string
> = {
  track: track.join(" "),
  scrollButton: scrollButton.join(" "),
  thumb: thumb.join(" "),
  item: item.join(" "),
  label: label.join(" "),
};
