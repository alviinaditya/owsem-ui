// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of kanban-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-kanban keyframes.

// Columns are wells, cards are raised surfaces on them; a card's body turns to liquid while it
// is carried. Nothing animates at rest.
const root = [
  "[--_tint:color-mix(in_oklab,var(--ow-fg)_7%,transparent)]",
  "[--_line:color-mix(in_oklab,var(--ow-fg)_16%,transparent)]",
  "[--_card-bg:var(--ow-raised-bg)] [--_column-radius:calc(var(--ow-radius)_+_2px)]",
  "[--_card-radius:max(0px,var(--ow-radius)_-_2px)]",
  "min-w-0 text-(color:--ow-fg) text-[0.875rem] leading-[1.25]",
  // Something is held: the grabbing hand everywhere.
  "data-dragging:cursor-grabbing data-dragging:**:cursor-grabbing",
];

// Where fixed boxes start.
// A ruler for where a transformed ancestor puts fixed boxes, and at what scale.
const anchor = ["pointer-events-none invisible fixed top-0 left-0 h-[100px] w-[100px]"];

const hidden = ["absolute w-px h-px m-0 overflow-hidden [clip-path:inset(50%)] whitespace-nowrap"];

// The padding leaves room for a focus ring and a lifted column's shadow.
const board = [
  "overflow-x-auto overscroll-x-contain [scrollbar-width:thin] pt-[3px] px-[3px] pb-[8px]",
  // A dragged column rises and casts a wide shadow: more room while it does, moving nothing.
  "in-data-[dragging=column]:mt-[-28px] in-data-[dragging=column]:mb-[-52px]",
  "in-data-[dragging=column]:pt-[31px] in-data-[dragging=column]:pb-[60px]",
];

const row = ["relative flex items-start gap-[14px] w-max min-w-full"];

// Where the lifted column will land: a hatched outline of it.
const placeholder = [
  "absolute top-0 left-0 box-border border border-solid border-(color:--_line)",
  "rounded-(--_column-radius) pointer-events-none invisible",
  "bg-[repeating-linear-gradient(-45deg,transparent_0_7px,var(--_tint)_7px_8px)]",
  "contrast-more:border-(color:--ow-edge)",
];

const column = [
  "group/ow-kanban-column relative flex-none box-border w-[17rem] pt-[10px] px-[10px] pb-[6px]",
  "rounded-(--_column-radius) bg-[color-mix(in_oklab,var(--ow-fg)_5%,var(--ow-bg))]",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent contrast-more:outline-(color:--ow-edge)",
  "transition-[box-shadow] duration-220 ease-(--ow-ease-out)",
  "data-morphing:overflow-hidden",
  "data-lifted:z-5 data-lifted:origin-[50%_0] data-lifted:shadow-(shadow:--ow-popup-shadow)",
  "data-collapsed:w-[3rem] data-collapsed:p-[6px]",
];

// A strip or a column that just took the other's place fades in.
const freshIn = [
  "data-fresh:animate-[ow-kanban-fresh_280ms_var(--ow-ease-out)_60ms_both]",
  "motion-reduce:data-fresh:animate-none",
];

const header = [
  "flex items-center gap-[8px] min-h-[30px] pb-[8px] ps-[6px] select-none [-webkit-touch-callout:none]",
  "data-movable:cursor-grab",
];

const title = [
  "min-w-0 m-0 overflow-hidden text-[length:inherit] leading-[inherit] font-semibold",
  "tracking-[0.01em] text-ellipsis whitespace-nowrap",
];

// A pill, whatever the theme's radius.
const count = [
  "py-[2px] px-[8px] rounded-[999px] bg-(color:--_tint) text-(color:--ow-muted) text-[0.75rem] tabular-nums",
  "forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText]",
];

const tools = ["flex gap-[2px] ms-auto"];

// Small round buttons, 28px on the Button's own geometry.
const tool = [
  "[--py:0.4615em] flex-none rounded-[999px] text-(color:--ow-muted)",
  "pointer-fine:hover:text-(color:--ow-fg) data-popup-open:text-(color:--ow-fg)",
];

// Out of reach while something is carried.
const add = ["in-data-dragging:pointer-events-none"];

const addFooter = [
  "w-full rounded-(--_card-radius) text-(color:--ow-muted) pointer-fine:hover:text-(color:--ow-fg)",
  "in-data-dragging:pointer-events-none",
];

// The strip fills from the bottom while a held card is about to open it.
const strip = [
  "relative flex flex-col items-center gap-[12px] box-border w-full min-h-[208px] m-0",
  "pt-[6px] px-0 pb-[10px] overflow-hidden border-0 rounded-[calc(var(--_column-radius)_-_6px)]",
  "bg-transparent text-[color:inherit] [font:inherit] cursor-pointer select-none",
  "[-webkit-touch-callout:none] pointer-fine:hover:bg-(color:--_tint) *:relative",
  "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1",
  "focus-visible:outline-(color:--ow-focus) forced-colors:focus-visible:outline-[Highlight]",
  "group-data-armed/ow-kanban-column:before:content-['']",
  "group-data-armed/ow-kanban-column:before:absolute group-data-armed/ow-kanban-column:before:inset-0",
  "group-data-armed/ow-kanban-column:before:bg-[color-mix(in_oklab,var(--ow-accent)_16%,transparent)]",
  "group-data-armed/ow-kanban-column:before:origin-[50%_100%]",
  "group-data-armed/ow-kanban-column:before:animate-[ow-kanban-arm_var(--_arm,650ms)_linear_both]",
  "group-data-armed/ow-kanban-column:before:will-change-transform",
  "motion-reduce:group-data-armed/ow-kanban-column:before:animate-none",
  ...freshIn,
];

const stripTitle = ["[writing-mode:vertical-rl] font-semibold tracking-[0.01em] whitespace-nowrap"];

const stripCount = ["-order-1"];

const stripIcon = ["grid mt-auto text-(color:--ow-muted)"];

const content = [...freshIn];

const list = ["min-h-[56px] m-0 p-0 list-none"];

const card = [
  "relative box-border block mt-0 mx-0 mb-[8px] py-[12px] px-[14px] rounded-(--_card-radius)",
  "outline-1 -outline-offset-1 outline-transparent bg-(color:--_card-bg)",
  "shadow-(shadow:--ow-surface-shadow) cursor-grab touch-manipulation select-none",
  "[-webkit-touch-callout:none] contrast-more:outline-(color:--ow-edge)",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2",
  "focus-visible:outline-(color:--ow-focus) forced-colors:focus-visible:outline-[Highlight]",
];

// The lifted copy follows the pointer; its shadow grows as it lifts. As liquid, its body is
// drawn by the goo layer.
const lifted = [
  "[--_lift:0] fixed top-0 left-0 z-3 m-0 cursor-grabbing will-change-transform",
  "shadow-[0_calc(2px_+_16px_*_var(--_lift))_calc(8px_+_30px_*_var(--_lift))_calc(-4px_-_8px_*_var(--_lift))_rgb(0_0_0_/_calc(0.1_+_0.2_*_var(--_lift)))]",
  "data-liquid:bg-transparent data-liquid:shadow-none",
];

const gap = ["overflow-hidden list-none"];

const ghost = ["static m-0 cursor-default pointer-events-none"];

const ghostContent = [
  "animate-[ow-kanban-fresh_220ms_var(--ow-ease-out)_both] motion-reduce:animate-none",
];

const empty = [
  "grid place-items-center h-[48px] mb-[8px] border-[1.5px] border-dashed border-(color:--_line)",
  "rounded-(--_card-radius) text-(color:--ow-muted) text-[0.8125rem] list-none",
  "contrast-more:border-(color:--ow-edge)",
];

// The shadow layer is cast by the lifted card's body alone.
const goo = [
  "fixed top-0 left-0 z-2 pointer-events-none [filter:var(--_goo)] will-change-transform",
  "data-shadow:[--_lift:0]",
  "data-shadow:[filter:var(--_goo)_drop-shadow(0_calc(2px_+_12px_*_var(--_lift))_calc(6px_+_16px_*_var(--_lift))_rgb(0_0_0_/_calc(0.06_+_0.13_*_var(--_lift))))]",
];

const blob = ["absolute top-0 left-0 bg-(color:--_fill)"];

// At rest, one neutral shadow around the panel and its joint; while it pours, under the liquid.
const menuPositioner = [
  "group/ow-kanban-menu",
  "data-[pour=rest]:[filter:drop-shadow(0_10px_18px_rgb(0_0_0_/_0.16))_drop-shadow(0_0_1px_rgb(0_0_0_/_0.14))]",
  "data-[pour=moving]:[filter:drop-shadow(0_10px_18px_rgb(0_0_0_/_0.16))]",
];

// While it pours the goo draws the popup's body, so the popup is only its entries.
const menu = [
  "relative z-1 min-w-[13rem]",
  "group-data-pour/ow-kanban-menu:transform-none group-data-pour/ow-kanban-menu:shadow-none",
  "group-data-pour/ow-kanban-menu:[transition:none]",
  "group-data-pour/ow-kanban-menu:data-starting-style:opacity-100",
  "group-data-pour/ow-kanban-menu:data-ending-style:opacity-100",
  "group-data-pour/ow-kanban-menu:data-starting-style:transform-none",
  "group-data-pour/ow-kanban-menu:data-ending-style:transform-none",
  "group-data-[pour=moving]/ow-kanban-menu:bg-transparent",
];

const menuIcon = [
  "grid flex-none place-items-center w-[1rem] text-(color:--ow-muted) [[aria-checked=true]>&]:text-[color:inherit]",
];

const pour = [
  "absolute top-0 left-0 hidden pointer-events-none group-data-pour/ow-kanban-menu:block",
];

const pourGoo = ["absolute top-0 left-0 block group-data-[pour=rest]/ow-kanban-menu:hidden"];

const pourDrop = ["absolute top-0 left-0 rounded-[50%] bg-(color:--ow-raised-bg)"];

const bud = [
  "absolute top-0 left-0 w-px h-px overflow-visible fill-(--ow-raised-bg)",
  "group-data-[pour=moving]/ow-kanban-menu:hidden",
];

const dots = ["absolute top-0 left-0 grid place-items-center text-(color:--ow-fg)"];

/** The classes of the parts. */
export const kanbanSlots: Record<
  | "root"
  | "anchor"
  | "hidden"
  | "board"
  | "row"
  | "placeholder"
  | "column"
  | "content"
  | "header"
  | "title"
  | "count"
  | "tools"
  | "tool"
  | "add"
  | "addFooter"
  | "strip"
  | "stripTitle"
  | "stripCount"
  | "stripIcon"
  | "list"
  | "card"
  | "lifted"
  | "gap"
  | "ghost"
  | "ghostContent"
  | "empty"
  | "goo"
  | "blob"
  | "menuPositioner"
  | "menu"
  | "menuIcon"
  | "menuRun"
  | "pour"
  | "pourGoo"
  | "pourDrop"
  | "bud"
  | "dots",
  string
> = {
  root: root.join(" "),
  anchor: anchor.join(" "),
  hidden: hidden.join(" "),
  board: board.join(" "),
  row: row.join(" "),
  placeholder: placeholder.join(" "),
  column: column.join(" "),
  content: content.join(" "),
  header: header.join(" "),
  title: title.join(" "),
  count: count.join(" "),
  tools: tools.join(" "),
  tool: tool.join(" "),
  add: add.join(" "),
  addFooter: addFooter.join(" "),
  strip: strip.join(" "),
  stripTitle: stripTitle.join(" "),
  stripCount: stripCount.join(" "),
  stripIcon: stripIcon.join(" "),
  list: list.join(" "),
  card: card.join(" "),
  lifted: lifted.join(" "),
  gap: gap.join(" "),
  ghost: ghost.join(" "),
  ghostContent: ghostContent.join(" "),
  empty: empty.join(" "),
  goo: goo.join(" "),
  blob: blob.join(" "),
  menuPositioner: menuPositioner.join(" "),
  menu: menu.join(" "),
  menuIcon: menuIcon.join(" "),
  menuRun: "",
  pour: pour.join(" "),
  pourGoo: pourGoo.join(" "),
  pourDrop: pourDrop.join(" "),
  bud: bud.join(" "),
  dots: dots.join(" "),
};
