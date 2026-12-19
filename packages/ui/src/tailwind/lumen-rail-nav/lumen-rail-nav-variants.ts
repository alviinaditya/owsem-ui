// Generated from components/lumen-rail-nav by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of lumen-rail-nav-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-lumen-rail-nav-*
// variants.

// A hairline rail and a point of light on the current link; the light is --ow-accent times
// --ow-glow. The outer rail holds the group labels, the inner one the links (px, read by the
// script). A row's middle is --_row-mid: rows are 32px.
const root = [
  "[--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_rail:var(--ow-line)]",
  "[--_node:color-mix(in_oklab,var(--_fg)_24%,transparent)] [--_accent:var(--ow-accent)]",
  // Dots are cut out of the rail with the page color behind them.
  "[--_surface:var(--ow-bg)] [--_focus:var(--ow-focus)] [--_radius:var(--ow-radius)]",
  "[--_r0:9px] [--_r1:22px] [--_row-mid:16px]",
  // The slab's wash: a base that stays at --ow-glow 0, and more of it with the glow.
  "[--_slab-a:color-mix(in_oklab,var(--_accent)_calc(12%_+_8%_*_var(--ow-glow)),transparent)]",
  "[--_slab-b:color-mix(in_oklab,var(--_accent)_calc(4%_+_4%_*_var(--ow-glow)),transparent)]",
  "text-[13.5px] leading-[1.4]",
  // Every part of the rail takes its system color from these.
  "forced-colors:[--_muted:CanvasText] forced-colors:[--_rail:GrayText]",
  "forced-colors:[--_node:GrayText] forced-colors:[--_accent:Highlight]",
  "forced-colors:[--_surface:Canvas]",
  // More contrast: the rail and the dots read as the text does.
  "contrast-more:[--_rail:var(--_muted)] contrast-more:[--_node:var(--_muted)]",
];

// Glide's container (relative isolate). The first draw (the script sets data-instant) lets nothing
// transition in; the attribute is doubled to outrank every transition below.
const tree = [
  "relative isolate pt-[4px] pb-[10px]",
  "[&[data-instant][data-instant]_*]:[transition:none]",
];

// The rail, the sparks, and the flare, under the rows. Mirrored for right-to-left text.
const layer = ["absolute inset-0 z-0 pointer-events-none [&:dir(rtl)]:[scale:-1_1]"];

// The wash behind the current row, placed and moved by the script, in the layer's own x. Its own
// layer, so it follows the light without a pixel jump.
const slab = [
  "absolute inset-[0_auto_auto_0] rounded-(--_radius) opacity-0 will-change-transform",
  "bg-[linear-gradient(to_right,var(--_slab-a),var(--_slab-b)_45%,transparent_85%)]",
  "transition-[opacity] duration-180 ease-(--ow-ease-out) data-on:opacity-100 forced-colors:hidden",
];

const rail = ["absolute inset-0 w-full h-full overflow-visible"];

const railBase = [
  "fill-none stroke-(color:--_rail) [stroke-width:1.25] [stroke-linecap:round]",
  "[stroke-linejoin:round]",
];

// The lit stretch behind the light: three windows of the rail, each shorter, so it brightens.
const railLit = [
  "fill-none stroke-(color:--_accent) [stroke-width:1.75] [stroke-linejoin:round]",
  "opacity-[calc(0.3*var(--ow-glow))] forced-colors:hidden",
];

// The light and its lit stretch fade in at the current link, and out when there is none.
const railActive = [
  "opacity-0 transition-[opacity] duration-180 ease-(--ow-ease-out) data-on:opacity-100",
];

// Soft light without a filter: two circles of the accent, fainter outward.
// It breathes a little while the light rests.
const railHalo = [
  "fill-(--_accent) opacity-[calc(0.1*var(--ow-glow))] forced-colors:hidden",
  "will-change-transform",
  "ow-lumen-rail-nav-idle:animate-[ow-lumen-rail-nav-breathe_3.6s_var(--ow-ease-in-out)_infinite]",
  "ow-lumen-rail-nav-idle:motion-reduce:animate-none",
];

// Motes: 2px specks, half text color, that rise from the dot while the light rests, each on its own
// drift, delay and length (set by the script).
const railMote = [
  "fill-[color-mix(in_oklab,var(--_accent),var(--_fg))] opacity-0 will-change-[transform,opacity] forced-colors:hidden",
  "ow-lumen-rail-nav-idle:animate-[ow-lumen-rail-nav-rise_var(--_for)_var(--ow-ease-out)_var(--_late)_infinite]",
  "ow-lumen-rail-nav-idle:motion-reduce:animate-none",
];

const railBloom = ["fill-(--_accent) opacity-[calc(0.2*var(--ow-glow))] forced-colors:hidden"];

// The point, cut out of the rail by its surface-coloured stroke.
const railCore = ["fill-(--_accent) stroke-(color:--_surface) [stroke-width:2]"];

// A stop per group and link. A group's is a ring: the page color inside, so the rail seems to pass
// behind it. Warm when hovered, the accent while lit by the light, dim when disabled.
const railNode = ["group/ow-lumen-rail-nav-node"];

const railDot = [
  "fill-(--_node) stroke-(color:--_surface) [stroke-width:1.5] transition-[fill] duration-300",
  "ease-(--ow-ease-out)",
  "group-data-group/ow-lumen-rail-nav-node:fill-(--_surface)",
  "group-data-group/ow-lumen-rail-nav-node:stroke-(color:--_node)",
  "group-data-group/ow-lumen-rail-nav-node:[stroke-width:1.25]",
  "group-data-group/ow-lumen-rail-nav-node:transition-[stroke]",
  "group-data-hot/ow-lumen-rail-nav-node:fill-(--_muted)",
  "group-data-lit/ow-lumen-rail-nav-node:fill-(--_accent)",
  "group-data-group/ow-lumen-rail-nav-node:group-data-lit/ow-lumen-rail-nav-node:fill-(--_surface)",
  "group-data-group/ow-lumen-rail-nav-node:group-data-lit/ow-lumen-rail-nav-node:stroke-(color:--_accent)",
  "group-data-disabled/ow-lumen-rail-nav-node:opacity-50",
];

// A stop passed by the light glints: a ring that grows and fades (WAAPI).
const railGlint = [
  "fill-none stroke-(color:--_accent) [stroke-width:1.25] opacity-0 forced-colors:hidden",
];

// Sparks: a small canvas over the rail, shown only while some are alive.
const sparks = [
  "absolute inset-[-24px_auto_auto_-24px] hidden w-[calc(100%_+_48px)] h-[calc(100%_+_48px)]",
  "text-(color:--_accent) data-on:block forced-colors:data-on:hidden forced-colors:hidden",
];

// The flare across the row the light lands on: placed and played by the script (WAAPI). Its own
// layer, so it lands without a pixel jump.
const flare = [
  "absolute inset-[0_auto_auto_0] hidden data-on:block rounded-(--_radius) opacity-0 origin-[0_50%] will-change-[transform,opacity]",
  "bg-[linear-gradient(to_right,color-mix(in_oklab,var(--_accent)_24%,transparent),color-mix(in_oklab,var(--_accent)_7%,transparent)_55%,transparent)]",
  "forced-colors:hidden forced-colors:data-on:hidden",
];

const group = ["[:where([data-slot=lumen-rail-nav-group]+&)]:mt-[14px]"];

// A group's label, a stop on the outer rail; its text lines up with a link's after an icon.
const groupLabel = [
  "[--_x:calc(var(--_r0)_+_11px)]",
  "relative flex items-center min-h-[28px] ms-(--_x) px-[10px]",
  "text-(color:--_muted) text-[11.5px] font-medium tracking-[0.04em] uppercase",
  // The resting stop on its rail, a ring, as the script draws it.
  "ow-lumen-rail-nav-resting:after:content-[''] ow-lumen-rail-nav-resting:after:absolute",
  "ow-lumen-rail-nav-resting:after:top-[calc(50%_-_2.5px)]",
  "ow-lumen-rail-nav-resting:after:start-[calc(var(--_r0)_-_var(--_x)_-_2.5px)]",
  "ow-lumen-rail-nav-resting:after:size-[5px] ow-lumen-rail-nav-resting:after:rounded-[50%]",
  "ow-lumen-rail-nav-resting:after:bg-(color:--_surface)",
  "ow-lumen-rail-nav-resting:after:shadow-[inset_0_0_0_1.25px_var(--_node)]",
  "forced-colors:ow-lumen-rail-nav-resting:after:forced-color-adjust-none",
];

const list = ["relative m-0 mt-[2px] p-0 list-none"];

// The resting rail between links: from a row's middle to the next row's.
const node = [
  "relative [:where([data-slot=lumen-rail-nav-node]+&)]:mt-[2px]",
  "ow-lumen-rail-nav-resting-node:before:content-[''] ow-lumen-rail-nav-resting-node:before:absolute",
  "ow-lumen-rail-nav-resting-node:before:top-(--_row-mid)",
  "ow-lumen-rail-nav-resting-node:before:bottom-[calc(-1_*_(2px_+_var(--_row-mid)))]",
  "ow-lumen-rail-nav-resting-node:before:start-[calc(var(--_r1)_-_0.625px)]",
  "ow-lumen-rail-nav-resting-node:before:w-[1.25px]",
  "ow-lumen-rail-nav-resting-node:before:bg-(color:--_rail)",
  "forced-colors:ow-lumen-rail-nav-resting-node:before:forced-color-adjust-none",
];

// A link: the text color while Glide lights it or it is current, and a disabled link is dimmed
// after all that.
const link = [
  "[--_x:calc(var(--_r1)_+_11px)] [--_dim:color-mix(in_oklab,var(--_muted)_60%,transparent)]",
  // Box.
  "relative z-1 flex items-center gap-[8px] box-border w-[calc(100%_-_var(--_x))] min-h-[32px]",
  "ms-(--_x) py-[6px] px-[10px] rounded-(--_radius)",
  // Type.
  "text-(color:--_muted) no-underline cursor-pointer transition-[color] duration-180",
  "ease-(--ow-ease-out) ow-lumen-rail-nav-bright:text-(color:--_fg)",
  // Inside, so nothing around the nav cuts it.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(color:--_focus)",
  "aria-disabled:text-(color:--_dim) aria-disabled:cursor-not-allowed",
  // The resting stop on its rail, as the script draws it, and the current link's point.
  "ow-lumen-rail-nav-resting:after:content-[''] ow-lumen-rail-nav-resting:after:absolute",
  "ow-lumen-rail-nav-resting:after:top-[calc(50%_-_2.5px)]",
  "ow-lumen-rail-nav-resting:after:start-[calc(var(--_r1)_-_var(--_x)_-_2.5px)]",
  "ow-lumen-rail-nav-resting:after:size-[5px] ow-lumen-rail-nav-resting:after:rounded-[50%]",
  "ow-lumen-rail-nav-resting:after:bg-(color:--_node)",
  "ow-lumen-rail-nav-resting:after:shadow-[0_0_0_1.5px_var(--_surface)]",
  "ow-lumen-rail-nav-resting:data-current:after:bg-(color:--_accent)",
  // Until the script draws the slab, the current row carries the same wash itself.
  "ow-lumen-rail-nav-resting:data-current:before:content-[''] ow-lumen-rail-nav-resting:data-current:before:absolute",
  "ow-lumen-rail-nav-resting:data-current:before:inset-0 ow-lumen-rail-nav-resting:data-current:before:-z-1",
  "ow-lumen-rail-nav-resting:data-current:before:rounded-[inherit] ow-lumen-rail-nav-resting:data-current:before:pointer-events-none",
  "ow-lumen-rail-nav-resting:data-current:before:bg-[linear-gradient(to_right,var(--_slab-a),var(--_slab-b)_45%,transparent_85%)]",
  "ow-lumen-rail-nav-resting:data-current:rtl:before:bg-[linear-gradient(to_left,var(--_slab-a),var(--_slab-b)_45%,transparent_85%)]",
  "forced-colors:ow-lumen-rail-nav-resting:data-current:before:content-none",
  "forced-colors:ow-lumen-rail-nav-resting:after:forced-color-adjust-none",
  // The system colors; the current link is underlined.
  "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-transparent",
  "forced-colors:data-current:underline",
  "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2",
  "forced-colors:focus-visible:outline-[Highlight]",
];

// An icon is the row's font size plus 2px, whatever icon is given.
const icon = ["inline-grid flex-none place-items-center size-[calc(1em_+_2px)] [&>svg]:size-full"];

/** The classes of every part, the React parts' and the rail's own drawing. */
export const lumenRailNavSlots: Record<
  | "root"
  | "tree"
  | "layer"
  | "slab"
  | "group"
  | "groupLabel"
  | "list"
  | "node"
  | "link"
  | "icon"
  | "rail"
  | "railBase"
  | "railLit"
  | "railNodes"
  | "railNode"
  | "railDot"
  | "railGlint"
  | "railActive"
  | "railHalo"
  | "railBloom"
  | "railMote"
  | "railCore"
  | "sparks"
  | "flare",
  string
> = {
  root: root.join(" "),
  tree: tree.join(" "),
  layer: layer.join(" "),
  slab: slab.join(" "),
  group: group.join(" "),
  groupLabel: groupLabel.join(" "),
  list: list.join(" "),
  node: node.join(" "),
  link: link.join(" "),
  icon: icon.join(" "),
  rail: rail.join(" "),
  railBase: railBase.join(" "),
  railLit: railLit.join(" "),
  railNodes: "",
  railNode: railNode.join(" "),
  railDot: railDot.join(" "),
  railGlint: railGlint.join(" "),
  railActive: railActive.join(" "),
  railHalo: railHalo.join(" "),
  railBloom: railBloom.join(" "),
  railMote: railMote.join(" "),
  railCore: railCore.join(" "),
  sparks: sparks.join(" "),
  flare: flare.join(" "),
};
