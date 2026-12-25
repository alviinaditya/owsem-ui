// Generated from components/activity-feed by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of activity-feed-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, Avatar's and Relative Time's twins, and from the bridge
// (tailwind.css) the ow-activity-feed keyframes.

// Things that happened, by day.
const root = [
  "group/ow-activity-feed [--_pad:12px] [--_gap:12px] data-[density=compact]:[--_pad:8px]",
  "data-[density=compact]:[--_gap:8px]",
  "flex flex-col gap-[16px] data-[density=compact]:gap-[8px] box-border min-w-0",
  "text-(color:--ow-fg) text-[0.875rem] leading-[1.5] data-[density=compact]:text-[0.8125rem]",
];

const group = ["flex flex-col gap-[4px] min-w-0"];

const groupLabel = [
  "[--_muted:var(--ow-muted)] m-0 px-(--_pad) text-(color:--_muted) text-[0.8125rem] font-medium",
  "leading-[1.5]",
];

const list = ["flex flex-col m-0 p-0 list-none"];

// One grid row, so it can close to nothing. One that arrives opens its row and slides down into
// it; one that leaves closes its row.
const item = [
  "group/ow-activity-item grid grid-rows-[1fr] min-w-0 rounded-(--ow-radius)",
  "data-entering:will-change-transform",
  "data-entering:animate-[ow-activity-feed-enter_320ms_var(--ow-ease-out)_both]",
  "data-leaving:animate-[ow-activity-feed-leave_220ms_var(--ow-ease-out)_both]",
  "motion-reduce:data-entering:animate-[ow-activity-feed-fade-in_160ms_var(--ow-ease-out)_both]",
  "motion-reduce:data-leaving:animate-[ow-activity-feed-fade-out_160ms_var(--ow-ease-out)_both]",
];

// What closes with the item's track: no padding of its own. Clipped only while the row is
// shorter than its content, so rings are whole at rest.
const clip = [
  "min-h-0 group-data-entering/ow-activity-item:overflow-hidden",
  "group-data-leaving/ow-activity-item:overflow-hidden",
];

const row = [
  "group/ow-activity-row relative grid grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_1fr]",
  "gap-x-(--_gap) p-(--_pad) rounded-(--ow-radius)",
  "pointer-fine:hover:bg-(color:--ow-hover)",
  // Selected, over hover.
  "group-data-selected/ow-activity-item:outline-1 group-data-selected/ow-activity-item:-outline-offset-1",
  "group-data-selected/ow-activity-item:outline-transparent",
  "group-data-selected/ow-activity-item:bg-[color-mix(in_oklab,var(--ow-accent)_12%,transparent)]",
  "contrast-more:group-data-selected/ow-activity-item:shadow-[inset_0_0_0_1px_var(--ow-edge)]",
  "forced-colors:group-data-selected/ow-activity-item:outline-2",
  "forced-colors:group-data-selected/ow-activity-item:-outline-offset-2",
  "forced-colors:group-data-selected/ow-activity-item:outline-[Highlight]",
];

// In the padding before the avatar.
const dot = [
  "absolute start-[calc((var(--_pad)_-_6px)_/_2)] top-[calc(var(--_pad)_+_13px)] size-[6px]",
  "rounded-[50%] bg-(color:--ow-accent) forced-colors:bg-[CanvasText]",
];

// Read, not seen.
const unread = ["absolute w-px h-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap"];

const avatar = [
  "col-start-1 row-start-1 row-span-2",
  "group-data-[density=compact]/ow-activity-feed:[--_size:24px]",
  "group-data-[density=compact]/ow-activity-feed:text-[0.6875rem]",
];

// The sentence sits level with the avatar's middle.
const content = [
  "col-start-2 row-start-1 row-span-2 min-w-0 pt-[5px] wrap-break-word",
  "group-data-[density=compact]/ow-activity-feed:pt-[2px]",
  "group-data-unread/ow-activity-item:font-medium",
  // What can be pressed or hovered is above the Link's stretched box.
  "[&_:is(a[href],button,input,select,textarea,summary,label,time,[title],[tabindex]):not([data-slot=activity-feed-link])]:relative",
  "[&_:is(a[href],button,input,select,textarea,summary,label,time,[title],[tabindex]):not([data-slot=activity-feed-link])]:z-1",
];

const excerpt = [
  "[--_muted:var(--ow-muted)] mt-[4px] py-[6px] px-[10px] rounded-[max(0px,var(--ow-radius)_-_8px)]",
  "bg-[color-mix(in_oklab,var(--ow-fg)_5%,transparent)] text-(color:--ow-fg) font-normal",
  "contrast-more:shadow-[inset_0_0_0_1px_var(--ow-edge)]",
  "forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
];

// Its box is stretched over the row, which is the positioned one.
const link = [
  "[--_focus:var(--ow-focus)] m-0 p-0 border-0 outline-none bg-transparent text-inherit [font:inherit]",
  "text-start no-underline cursor-pointer",
  "after:content-[''] after:absolute after:inset-0 after:rounded-(--ow-radius)",
  "focus-visible:after:outline-2 focus-visible:after:-outline-offset-2",
  "focus-visible:after:outline-solid focus-visible:after:outline-(color:--_focus)",
  "forced-colors:focus-visible:after:outline-[Highlight]",
];

const time = [
  "[--_muted:var(--ow-muted)] relative z-1 col-start-3 row-start-1 justify-self-end pt-[5px]",
  "text-(color:--_muted) text-[0.75rem] leading-[1.75]",
  "group-data-[density=compact]/ow-activity-feed:pt-[2px]",
];

// Above the link's stretched box. A fine pointer sees them over the item and with focus in it;
// out of sight they stay in the Tab order.
const actions = [
  "relative z-1 flex col-start-3 row-start-2 gap-[4px] self-start justify-self-end",
  "[@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:transition-[opacity] [@media(hover:hover)_and_(pointer:fine)]:duration-120",
  "[@media(hover:hover)_and_(pointer:fine)]:ease-(--ow-ease-out)",
  "group-hover/ow-activity-row:opacity-100",
  "group-focus-within/ow-activity-row:opacity-100",
];

/** The classes of the parts. */
export const activityFeedSlots: Record<
  | "root"
  | "group"
  | "groupLabel"
  | "list"
  | "item"
  | "clip"
  | "row"
  | "dot"
  | "unread"
  | "avatar"
  | "content"
  | "excerpt"
  | "link"
  | "time"
  | "actions",
  string
> = {
  root: root.join(" "),
  group: group.join(" "),
  groupLabel: groupLabel.join(" "),
  list: list.join(" "),
  item: item.join(" "),
  clip: clip.join(" "),
  row: row.join(" "),
  dot: dot.join(" "),
  unread: unread.join(" "),
  avatar: avatar.join(" "),
  content: content.join(" "),
  excerpt: excerpt.join(" "),
  link: link.join(" "),
  time: time.join(" "),
  actions: actions.join(" "),
};
