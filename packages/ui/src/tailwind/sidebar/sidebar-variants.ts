// Generated from components/sidebar by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of sidebar-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and from the bridge (tailwind.css) the keyframes of the pulse.

const provider = ["flex min-w-0"];

// Desktop: closed, it slides out and fades (translate and opacity only) and, once it has gone, leaves
// the tab order. Mobile: a drawer from the inline start, which is Base UI's popup. Its width is its
// own, 248px, and a class of yours sets another.
const root = [
  "[--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_focus:var(--ow-focus)]",
  // The rows sit 6px inside the surface, so their corners are nested.
  "[--_radius:max(0px,calc(var(--ow-radius)_-_6px))]",
  // The indent of the items: the pill lives in it.
  "[--_gutter:12px]",
  // The tint of the active background: the accent over the surface the sidebar sits on.
  "[--_surface:var(--ow-bg)] [--_tint:color-mix(in_oklab,var(--ow-accent)_12%,var(--_surface))]",
  "[--_dir:-1] [&:dir(rtl)]:[--_dir:1]",
  // Box.
  "flex flex-none flex-col box-border w-[248px] min-h-0",
  // Type.
  "text-(color:--_fg) text-[0.875rem] leading-[1.25rem]",
  // Motion. Its own layer, so it lands without a pixel jump.
  "[translate:0] will-change-[translate,opacity]",
  "transition-[translate,opacity,visibility] duration-[300ms,200ms,0s]",
  "ease-[var(--ow-ease-drawer),var(--ow-ease-out),linear] delay-[0s,0s,300ms]",
  // Closed: out of sight and out of the tab order once it has slid away.
  "data-[state=closed]:[translate:calc(var(--_dir)_*_100%_*_var(--ow-motion-scale))_0]",
  "data-[state=closed]:opacity-0 data-[state=closed]:invisible",
  "data-[state=open]:delay-0",
  // space="release": closed, a negative end margin as wide as the box (--_w, measured by sidebar.tsx)
  // gives the room to the page over the same 300ms. data-ready comes after the first measure.
  "data-[space=release]:data-[state=closed]:me-[calc(var(--_w,0px)*-1)]",
  "data-[space=release]:data-ready:transition-[translate,opacity,visibility,margin-inline-end]",
  "data-[space=release]:data-ready:duration-[300ms,200ms,0s,300ms]",
  "data-[space=release]:data-ready:ease-[var(--ow-ease-drawer),var(--ow-ease-out),linear,var(--ow-ease-drawer)]",
  "data-[space=release]:data-ready:delay-[0s,0s,300ms,0s]",
  "data-[space=release]:data-ready:data-[state=open]:delay-0",
  // The drawer: over the page, from the inline start.
  "data-mobile:fixed data-mobile:inset-y-0 data-mobile:start-0",
  "data-mobile:max-w-[calc(100%_-_48px)] data-mobile:rounded-se-(--ow-radius)",
  "data-mobile:rounded-ee-(--ow-radius) data-mobile:outline-none",
  "data-mobile:[--_surface:var(--ow-raised-bg)] data-mobile:bg-(color:--ow-raised-bg)",
  "data-mobile:shadow-(shadow:--ow-popup-shadow)",
  "data-mobile:transition-[translate] data-mobile:duration-300 data-mobile:ease-(--ow-ease-drawer)",
  "data-mobile:delay-0",
  "data-mobile:data-starting-style:[translate:calc(var(--_dir)_*_100%_*_var(--ow-motion-scale))_0]",
  "data-mobile:data-ending-style:[translate:calc(var(--_dir)_*_100%_*_var(--ow-motion-scale))_0]",
  "data-mobile:data-ending-style:duration-220",
  // No movement; it only fades.
  "motion-reduce:[translate:0] motion-reduce:data-[state=closed]:[translate:0]",
  "motion-reduce:data-mobile:data-starting-style:[translate:0]",
  "motion-reduce:data-mobile:data-ending-style:[translate:0]",
  "motion-reduce:transition-[opacity,visibility] motion-reduce:duration-[200ms,0s]",
  "motion-reduce:ease-[var(--ow-ease-out),linear] motion-reduce:delay-[0s,200ms]",
  "motion-reduce:data-[state=open]:delay-0",
  // The room changes at once: no margin in the list.
  "motion-reduce:data-[space=release]:data-ready:transition-[opacity,visibility]",
  "motion-reduce:data-[space=release]:data-ready:duration-[200ms,0s]",
  "motion-reduce:data-[space=release]:data-ready:ease-[var(--ow-ease-out),linear]",
  "motion-reduce:data-[space=release]:data-ready:delay-[0s,200ms]",
  "motion-reduce:data-[space=release]:data-ready:data-[state=open]:delay-0",
  "motion-reduce:data-mobile:transition-[opacity] motion-reduce:data-mobile:duration-200",
  "motion-reduce:data-mobile:ease-(--ow-ease-out) motion-reduce:data-mobile:delay-0",
  "motion-reduce:data-mobile:data-ending-style:duration-200",
  "motion-reduce:data-mobile:data-starting-style:opacity-0",
  "motion-reduce:data-mobile:data-ending-style:opacity-0",
];

// The scrim of the drawer.
const backdrop = [
  "fixed inset-0 bg-(color:--ow-backdrop)",
  "transition-opacity duration-250 ease-(--ow-ease-out)",
  "data-starting-style:opacity-0 data-ending-style:opacity-0",
];

const bar = ["flex-none p-[12px]"];

// The scrolling middle, and Glide's container (relative isolate). Its scrollbar is hidden; the edges fade where there is more to scroll.
// Glide's highlight is a faint tint with the rows' corners, inset 1px above and below like the
// active background; in forced colors its outline sits further in.
const content = [
  "relative isolate flex-auto min-h-0 px-[12px] pt-[12px] pb-[32px]",
  "overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "data-overflow-start:[mask-image:linear-gradient(to_bottom,transparent,#000_28px)]",
  "data-overflow-end:[mask-image:linear-gradient(to_top,transparent,#000_28px)]",
  "data-overflow-start:data-overflow-end:[mask-image:linear-gradient(to_bottom,transparent,#000_28px,#000_calc(100%_-_28px),transparent)]",
  "[&_[data-slot=glide]]:[--_bg:color-mix(in_oklab,var(--_fg)_4%,transparent)]",
  "[&_[data-slot=glide]]:[--_radius:max(0px,calc(var(--ow-radius)_-_6px))]",
  "[&_[data-slot=glide]]:[clip-path:inset(1px_0_round_var(--_radius))]",
  "forced-colors:[&_[data-slot=glide]]:-outline-offset-3",
];

const group = [
  // The next group keeps its distance.
  "[:where([data-slot=sidebar-group]~&)]:mt-[20px]",
];

// Not raised above the pill: a label in its own layer drew a seam at fractional zoom.
const groupLabel = [
  "pb-[6px] text-(color:--_muted) text-[0.75rem] font-medium tracking-[0.06em] leading-[1rem]",
  "uppercase",
];

const list = ["flex flex-col gap-[2px] m-0 p-0 ps-(--_gutter) list-none"];

// A row with actions. --_room is what its buttons take, --_on whether they show; the parts read
// them, so nothing changes the row's height or moves another row.
const actionRow = (on: string) =>
  [
    `${on}[--_on:0]`,
    `${on}[--_events:none]`,
    `${on}[--_room:calc(24em_/_14)]`,
    `${on}ow-sidebar-acting:[--_on:1]`,
    `${on}ow-sidebar-acting:[--_events:auto]`,
    // While they only visit, the badge gives way. Where they stay, it sits before them.
    `${on}ow-sidebar-yield:[--_badge-position:absolute]`,
    `${on}ow-sidebar-yield:[--_badge-opacity:0]`,
    `${on}ow-sidebar-yield:[--_chevron-start:auto]`,
  ].join(" ");

// Two buttons take more room, and three more.
const room = (on: string) =>
  [
    `${on}has-[>[data-slot=sidebar-item-actions]>[data-slot=sidebar-item-action]~[data-slot=sidebar-item-action]]:[--_room:calc(50em_/_14)]`,
    `${on}has-[>[data-slot=sidebar-item-actions]>[data-slot=sidebar-item-action]~[data-slot=sidebar-item-action]~[data-slot=sidebar-item-action]]:[--_room:calc(76em_/_14)]`,
  ].join(" ");

// A row spans the gutter too, so the active background and the hover highlight share one box.
const row = ["relative ms-[calc(var(--_gutter)_*_-1)]"];

// The link of an item, and the button of a folding row.
// The active look arrives with the liquid (data-landed); an active item it left is data-away.
const link = [
  // Box.
  "flex items-center gap-[8px] box-border h-[calc(32em_/_14)]",
  "ps-[calc(var(--_gutter)_+_10em_/_14)] pe-[calc(10em_/_14)] rounded-(--_radius)",
  // Type.
  "text-[color:color-mix(in_oklab,var(--_fg)_80%,transparent)] font-normal no-underline",
  "cursor-pointer [-webkit-tap-highlight-color:transparent]",
  "hover:text-(color:--_fg)",
  // The pointer on a row's action is still on the row.
  "[@media(hover:hover)]:[:where([data-actions]:hover)>&:where(:not([data-disabled]))]:text-(color:--_fg)",
  // Room for the actions while they show.
  "[:where([data-slot=sidebar-item][data-actions])>&]:pe-[calc(10em_/_14_+_var(--_on)_*_(var(--_room)_-_2em_/_14))]",
  "ow-sidebar-lit:text-(color:--_fg) ow-sidebar-lit:font-medium",
  "data-disabled:text-(color:--_muted) data-disabled:cursor-default",
  // Inside, so the scrolling content never cuts it.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(color:--_focus)",
];

const label = ["min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"];

const icon = ["inline-flex flex-none size-[1rem] [&>svg]:size-full"];

// It gives way to a row's actions: out of the flow, unseen, and still part of the name.
const badge = [
  "[position:var(--_badge-position,static)] [opacity:var(--_badge-opacity,1)]",
  "[--_badge:color-mix(in_oklab,var(--_fg)_8%,transparent)]",
  "flex-none ms-auto px-[6px] py-[1px] rounded-(--ow-radius) bg-(color:--_badge)",
  "text-(color:--_fg) text-[0.6875rem] font-medium leading-[1rem]",
];

// A row that folds is a button that looks like a link; these are its own classes over the link's.
const subMenuTrigger = [
  "w-full m-0 py-0 border-0 bg-transparent text-start",
  "font-[family-name:inherit] text-[length:inherit] leading-[inherit]",
  // Without a chevron, the trigger itself keeps the room of the row's actions.
  "[:where([data-slot=sidebar-sub-row][data-actions])>&:not(:has(>[data-slot=sidebar-chevron]))]:pe-[calc(10em_/_14_+_var(--_on)_*_(var(--_room)_-_2em_/_14))]",
];

// At the end of the row, with the room of the row's actions before it. A badge already sits there,
// so the chevron follows it, unless the badge has given way.
const chevron = [
  "[--_flip:0] in-[[data-slot=sidebar-sub-menu-trigger][data-panel-open]]:[--_flip:1]",
  "inline-flex flex-none box-content size-[calc(16em_/_14)] ms-auto",
  "ps-[calc(var(--_on,0)_*_var(--_room,0px))]",
  "[:where([data-slot=sidebar-item-badge])~&]:ms-[var(--_chevron-start,0px)]",
  "text-(color:--_muted) [&>:where(svg,img)]:size-full",
];

// Each stroke turns a quarter about its own center: down, flat halfway, then up.
const stroke = [
  "[--_turn:-1] data-[side=end]:[--_turn:1] [transform-box:fill-box] origin-center",
  "rotate-[calc(var(--_flip)_*_var(--_turn)_*_90deg)] will-change-[rotate] transition-[rotate]",
  "duration-[calc(var(--ow-spring-settle-duration)_*_var(--ow-motion-scale))]",
  "ease-(--ow-spring-settle) motion-reduce:transition-none",
];

// The guide line runs under the middle of the parent's icon; each level indents as much again.
// The folding box, as Collapsible's: clipped, with the height from Base UI and the items fading
// with it. No display utility here, so `hidden` still folds it away.
const subList = [
  "ms-[calc(18em_/_14)] ps-[3px] border-0 border-s border-solid border-(color:--ow-line)",
  "[--_duration:calc(300ms_*_var(--ow-motion-scale))] h-(--collapsible-panel-height) overflow-hidden",
  "supports-[interpolate-size:allow-keywords]:[interpolate-size:allow-keywords]",
  "supports-[interpolate-size:allow-keywords]:h-auto",
  "supports-[interpolate-size:allow-keywords]:data-starting-style:h-0",
  "supports-[interpolate-size:allow-keywords]:data-ending-style:h-0",
  "transition-[block-size,opacity] duration-[var(--_duration),calc(var(--_duration)_*_0.7)]",
  "ease-[var(--ow-ease-drawer),var(--ow-ease-out)]",
  "data-starting-style:h-0 data-starting-style:opacity-0",
  "data-ending-style:h-0 data-ending-style:opacity-0",
  // The items appear at once, with a short fade.
  "motion-reduce:transition-[opacity] motion-reduce:duration-[calc(120ms_*_var(--ow-motion-scale))]",
  "motion-reduce:ease-(--ow-ease-out)",
  "motion-reduce:data-starting-style:h-(--collapsible-panel-height)",
  "motion-reduce:data-ending-style:h-(--collapsible-panel-height)",
];

const subItems = ["flex flex-col gap-[2px] m-0 list-none pt-[2px] pe-0 pb-0 ps-(--_gutter)"];

// Before the chevron in a folding row, centred on the label's line in a group header.
const actions = [
  "absolute inset-y-0 end-[4px] flex items-center gap-[2px]",
  "opacity-(--_on) [pointer-events:var(--_events)]",
  "[:where([data-slot=sidebar-sub-row]:has(>*>[data-slot=sidebar-chevron]))>&]:end-[calc(30em_/_14)]",
  "[:where([data-slot=sidebar-group-header])>&]:bottom-[6px]",
];

const action = [
  // Box.
  "inline-flex flex-none items-center justify-center box-border size-[calc(24em_/_14)] m-0 p-0",
  "border-0 rounded-[max(0px,calc(var(--ow-radius)_-_8px))] bg-transparent",
  // Type.
  "text-(color:--_muted) font-[family-name:inherit] text-[length:inherit] leading-[inherit]",
  "font-[weight:inherit]",
  "cursor-pointer [-webkit-tap-highlight-color:transparent] [&>svg]:size-[calc(1em_+_2px)]",
  "hover:not-disabled:bg-(color:--ow-hover) hover:not-disabled:text-(color:--_fg)",
  "data-popup-open:bg-(color:--ow-hover) data-popup-open:text-(color:--_fg)",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(color:--_focus)",
  "disabled:opacity-50 disabled:cursor-not-allowed",
];

const groupHeader = [
  actionRow(""),
  room(""),
  "relative pe-[calc(var(--_on)_*_(var(--_room)_+_8em_/_14))]",
  "[&>[data-slot=sidebar-group-label]]:overflow-hidden",
  "[&>[data-slot=sidebar-group-label]]:text-ellipsis",
  "[&>[data-slot=sidebar-group-label]]:whitespace-nowrap",
];

const trigger = [
  // Box.
  "inline-flex flex-none items-center justify-center box-border size-[calc(32em_/_14)] m-0 p-0",
  "border-0 rounded-[max(0px,calc(var(--ow-radius)_-_6px))] bg-transparent",
  // Type.
  "text-[color:color-mix(in_oklab,var(--ow-fg)_80%,transparent)] text-[0.875rem]",
  "font-[family-name:inherit] font-[weight:inherit]",
  "cursor-pointer [-webkit-tap-highlight-color:transparent] [&>svg]:size-[1.125rem]",
  "hover:bg-(color:--ow-hover) hover:text-(color:--ow-fg)",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--ow-focus)",
];

// The current-page liquid. sidebar.indicator.ts draws an SVG in it (a background, a dot and the drop
// between items) and sets data-visible and data-moving. Behind the rows, in the content's stacking
// context; it takes no space.
const indicator = [
  "group/ow-sidebar-indicator absolute top-0 start-0 w-0 h-0 -z-1 opacity-0 pointer-events-none",
  // Its own layer, so it lands without a pixel jump.
  "will-change-[opacity] transition-[opacity] duration-150 ease-(--ow-ease-out)",
  "data-visible:opacity-100",
];

// The tint of the background; --_mix deepens it toward the accent while it moves. In forced colors
// the liquid is Highlight-tinted and the dot is Highlight.
const liquid = [
  "block overflow-visible will-change-transform",
  "[fill:color-mix(in_oklab,var(--ow-accent)_var(--_mix,0%),var(--_tint))]",
  "forced-colors:forced-color-adjust-none",
  "forced-colors:[fill:color-mix(in_srgb,Highlight_30%,Canvas)]",
];

const liquidDot = ["fill-(--ow-accent) forced-colors:fill-[Highlight]"];

// The loading pulse on the dot (data-waiting): transform and opacity only.
const pulse = [
  // Box.
  "hidden group-data-waiting/ow-sidebar-indicator:block absolute top-0 start-0 size-[7px]",
  "rounded-[50%] bg-(color:--ow-accent) [translate:var(--_x,0)_var(--_y,0)]",
  // Motion.
  "will-change-[transform,opacity]",
  "animate-[ow-sidebar-swell_calc(0.9s_*_var(--ow-motion-scale))_ease-in-out_infinite]",
  // The ring that spreads from it.
  "after:absolute after:inset-0 after:content-[''] after:rounded-[inherit] after:border",
  "after:border-(color:--ow-accent) after:opacity-0 after:will-change-[transform,opacity]",
  "after:animate-[ow-sidebar-ping_calc(0.9s_*_var(--ow-motion-scale))_ease-out_infinite]",
  "motion-reduce:animate-none motion-reduce:after:animate-none",
  "forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]",
  "forced-colors:after:border-[Highlight]",
];

/** The classes of every part, and of the elements the indicator draws itself. */
export const sidebarSlots: Record<
  | "provider"
  | "root"
  | "backdrop"
  | "header"
  | "content"
  | "footer"
  | "group"
  | "groupLabel"
  | "list"
  | "item"
  | "link"
  | "label"
  | "icon"
  | "badge"
  | "actions"
  | "action"
  | "groupHeader"
  | "subMenu"
  | "subRow"
  | "subMenuTrigger"
  | "chevron"
  | "stroke"
  | "subList"
  | "subItems"
  | "indicator"
  | "trigger"
  | "liquid"
  | "liquidPart"
  | "liquidDot"
  | "pulse",
  string
> = {
  provider: provider.join(" "),
  root: root.join(" "),
  backdrop: backdrop.join(" "),
  header: bar.join(" "),
  content: content.join(" "),
  footer: bar.join(" "),
  group: group.join(" "),
  groupLabel: groupLabel.join(" "),
  list: list.join(" "),
  item: [...row, actionRow("data-actions:"), room("data-actions:")].join(" "),
  link: link.join(" "),
  label: label.join(" "),
  icon: icon.join(" "),
  badge: badge.join(" "),
  actions: actions.join(" "),
  action: action.join(" "),
  groupHeader: groupHeader.join(" "),
  subMenu: "",
  subRow: [...row, actionRow("data-actions:"), room("data-actions:")].join(" "),
  subMenuTrigger: subMenuTrigger.join(" "),
  chevron: chevron.join(" "),
  stroke: stroke.join(" "),
  subList: subList.join(" "),
  subItems: subItems.join(" "),
  indicator: indicator.join(" "),
  trigger: trigger.join(" "),
  liquid: liquid.join(" "),
  liquidPart: "",
  liquidDot: liquidDot.join(" "),
  pulse: pulse.join(" "),
};
