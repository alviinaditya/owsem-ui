// Generated from components/spotlight-card by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of spotlight-card-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css.

// A soft card that catches the pointer's light. The light is --ow-accent scaled by --ow-glow.
// The card and its Group share a group name, so either one's data-lit lights the layers.
const root = [
  "group/ow-spotlight-card",
  "[--_bg:var(--ow-panel)] [--_shadow:var(--ow-surface-shadow)] [--_fg:var(--ow-fg)]",
  "[--_light:var(--ow-accent)] [--_focus:var(--ow-focus)]",
  // The light's reach (px) and strength, before --ow-glow.
  "[--_glow-r:180px] [--_edge-r:140px]",
  "[--_glow-a:calc(13%_*_var(--ow-glow))] [--_edge-a:calc(70%_*_var(--ow-glow))]",
  // The pointer, from the card's corner; off the card until it arrives.
  "[--_x:-999px] [--_y:-999px]",
  "relative isolate box-border p-[20px] rounded-(--ow-radius) no-underline",
  // Invisible until forced colors draw it as the edge (DP-8).
  "outline outline-1 outline-transparent -outline-offset-1",
  "bg-(--_bg) [box-shadow:var(--_shadow)] text-(--_fg) text-[0.875rem] leading-normal",
  "focus-visible:outline-2 focus-visible:outline-(--_focus) focus-visible:outline-offset-2",
  // More contrast asked for: a visible edge.
  "contrast-more:[--_shadow:var(--ow-surface-shadow),0_0_0_1px_var(--ow-edge)]",
  "forced-colors:focus-visible:outline-[Highlight]",
];

const group = ["group/ow-spotlight-card"];

// Both layers sit apart from the content, pass the pointer through, and fade with data-lit: slower
// out than in. FR-20: they only fade, so reduced motion changes nothing.
const layer = [
  "absolute inset-0 rounded-[inherit] pointer-events-none opacity-0",
  "transition-opacity duration-480 ease-(--ow-ease-out)",
  "group-data-lit/ow-spotlight-card:opacity-100 group-data-lit/ow-spotlight-card:duration-220",
  "forced-colors:hidden",
  // The disc: fixed size, centered on the pointer by translate. Physical left, as the pointer is.
  // Its own layer, so a move composites without repainting (NF-8).
  "before:content-[''] before:absolute before:top-0 before:left-0 before:will-change-[translate]",
];

const glow = [
  ...layer,
  "-z-1 overflow-hidden",
  "before:w-[calc(var(--_glow-r)_*_2)] before:h-[calc(var(--_glow-r)_*_2)]",
  "before:[translate:calc(var(--_x)_-_var(--_glow-r))_calc(var(--_y)_-_var(--_glow-r))]",
  "before:[background:radial-gradient(closest-side,color-mix(in_oklab,var(--_light)_var(--_glow-a),transparent),color-mix(in_oklab,var(--_light)_calc(var(--_glow-a)_*_0.4),transparent)_55%,transparent)]",
];

// A 1px ring that the light shows through, over the glow and under the content.
const edge = [
  ...layer,
  "-z-1 p-px",
  "[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
  "before:w-[calc(var(--_edge-r)_*_2)] before:h-[calc(var(--_edge-r)_*_2)]",
  "before:[translate:calc(var(--_x)_-_var(--_edge-r))_calc(var(--_y)_-_var(--_edge-r))]",
  "before:[background:radial-gradient(closest-side,color-mix(in_oklab,var(--_light)_var(--_edge-a),transparent),color-mix(in_oklab,var(--_light)_calc(var(--_edge-a)_*_0.35),transparent)_55%,transparent)]",
];

/** The classes of every part, the React parts' and the two layers of light. */
export const spotlightCardSlots: Record<"root" | "group" | "glow" | "edge", string> = {
  root: root.join(" "),
  group: group.join(" "),
  glow: glow.join(" "),
  edge: edge.join(" "),
};
