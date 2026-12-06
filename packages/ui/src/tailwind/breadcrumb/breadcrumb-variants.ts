// Generated from components/breadcrumb by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of breadcrumb-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css.

const root = ["min-w-0"];

// Muted links in one row that wraps, with chevrons between them.
const list = [
  "[--_muted:var(--ow-muted)] [--_fg:var(--ow-fg)] [--_focus:var(--ow-focus)]",
  "flex flex-wrap items-center gap-x-[0.375em] gap-y-[0.25em] min-w-0 m-0 p-0",
  "text-(color:--_muted) text-[0.875rem] leading-[1.25] list-none",
];

const item = ["inline-flex items-center gap-[0.25em] min-w-0"];

// The labels: one line, cut with an ellipsis. Inline blocks, since a flex box cuts no text.
const label =
  "inline-block max-w-[12rem] overflow-hidden text-ellipsis whitespace-nowrap align-bottom";

const link = [
  label,
  // The focus ring's corners: small, as a link in text.
  "[--_radius:calc(var(--ow-radius)_/_4)] rounded-(--_radius) text-inherit no-underline",
  "transition-[color] duration-150 ease-(--ow-ease-out) motion-reduce:[transition:none]",
  "pointer-fine:hover:text-(color:--_fg)",
  // 2px outside the label.
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--_focus) forced-colors:focus-visible:outline-[Highlight]",
];

const page = [label, "text-(color:--_fg) font-medium"];

// The chevron: the size of the text, a step quieter than the links. It points the way down the
// trail, so it turns around in right-to-left writing.
const separator = [
  "[--_line:color-mix(in_oklab,var(--ow-muted)_70%,transparent)]",
  "inline-flex flex-none text-(color:--_line)",
  "[&>svg]:block [&>svg]:size-[1em] [&>svg:dir(rtl)]:[scale:-1_1]",
];

// Three dots; as a Menu's trigger, a quiet 24px button tinted on hover and while its menu is open.
const ellipsis = [
  "[--_radius:calc(var(--ow-radius)_/_2)] [--_hover:var(--ow-hover)]",
  "inline-flex flex-none items-center justify-center box-border size-[24px] m-0 p-0 border-0",
  "rounded-(--_radius) bg-transparent text-inherit [font:inherit]",
  "transition-[background-color,color] duration-150 ease-(--ow-ease-out) motion-reduce:[transition:none]",
  "[&>svg]:block [&>svg]:size-[calc(1em_+_2px)]",
  // Its edge is invisible until forced colors draw it.
  "[&:is(button,a)]:outline-1 [&:is(button,a)]:outline-solid [&:is(button,a)]:-outline-offset-1",
  "[&:is(button,a)]:outline-transparent [&:is(button,a)]:cursor-pointer [&:is(button,a)]:touch-manipulation",
  "data-popup-open:bg-(color:--_hover) data-popup-open:text-(color:--_fg)",
  "pointer-fine:[&:is(button,a)]:hover:bg-(color:--_hover) pointer-fine:[&:is(button,a)]:hover:text-(color:--_fg)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--_focus) forced-colors:focus-visible:outline-[Highlight]",
];

/** The classes of the parts. */
export const breadcrumbSlots: Record<
  "root" | "list" | "item" | "link" | "page" | "separator" | "ellipsis",
  string
> = {
  root: root.join(" "),
  list: list.join(" "),
  item: item.join(" "),
  link: link.join(" "),
  page: page.join(" "),
  separator: separator.join(" "),
  ellipsis: ellipsis.join(" "),
};
