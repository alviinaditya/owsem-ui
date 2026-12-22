// Generated from components/file-upload by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of file-upload-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css, and from the bridge (tailwind.css) the ow-file-upload-in, -out, and -shake keyframes.

import { cn } from "../lib/cn";

const root = [
  // Box.
  "group/ow-file-upload relative flex min-w-0 flex-col gap-[8px]",
  // Type.
  "text-[0.875rem] leading-[1.5] text-(color:--ow-fg)",
  "data-disabled:opacity-50",
];

/** The root's classes. */
export function fileUploadVariants(): string {
  return cn(root.join(" "));
}

// The input a form submits, and what is announced, for no eyes.
const hidden =
  "absolute w-[1px] h-[1px] m-[-1px] overflow-hidden [clip-path:inset(50%)] whitespace-nowrap";

// A quiet tint; files held over it take the accent's.
const dropzone = [
  // Box.
  "relative box-border flex min-w-0 flex-col items-center justify-center",
  "rounded-(--ow-radius) py-[24px] px-[16px] text-center cursor-pointer",
  "bg-[color-mix(in_oklab,var(--ow-fg)_4%,transparent)]",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  // Motion.
  "transition-[background-color,outline-color] duration-150 ease-(--ow-ease-out)",
  // States.
  "pointer-fine:hover:not-data-disabled:not-data-invalid:bg-[color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
  "data-disabled:cursor-not-allowed",
  "data-invalid:bg-[color-mix(in_oklab,var(--ow-critical)_14%,transparent)]",
  "data-invalid:data-armed:animate-[ow-file-upload-shake_250ms_var(--ow-ease-in-out)]",
  "data-invalid:data-[shake=off]:animate-none",
  "data-dragging:outline-2 data-dragging:-outline-offset-2 data-dragging:outline-(color:--ow-focus)",
  "data-dragging:bg-[color-mix(in_oklab,var(--ow-accent)_10%,transparent)]!",
  "data-image:data-filled:overflow-hidden",
  // Media.
  "motion-reduce:data-invalid:data-armed:animate-none",
  "contrast-more:not-data-dragging:outline-(color:--ow-edge)",
  "forced-colors:data-dragging:outline-[Highlight]",
];

const icon = [
  "flex items-center justify-center w-[40px] h-[40px] mb-[8px]",
  "rounded-[calc(var(--ow-radius)_*_0.75)] bg-[color-mix(in_oklab,var(--ow-fg)_8%,transparent)]",
  "text-(color:--ow-muted) [&>svg]:w-[20px] [&>svg]:h-[20px]",
];

// Over an image the buttons sit at its foot.
const actions = [
  "group/ow-file-upload-actions flex gap-[8px] mt-[12px]",
  "data-filled:absolute data-filled:start-[8px] data-filled:end-[8px] data-filled:bottom-[8px]",
  "data-filled:justify-end",
];

// Over a picture the Buttons stand on raised faces.
const trigger = [
  "group-data-filled/ow-file-upload-actions:before:bg-(color:--ow-raised-bg)",
  "group-data-filled/ow-file-upload-actions:before:shadow-(shadow:--ow-surface-shadow)",
];

const list = [
  "flex flex-col gap-[8px] m-0 p-0 list-none",
  "data-[layout=grid]:grid data-[layout=grid]:grid-cols-[repeat(auto-fill,minmax(min(7.5rem,100%),1fr))]",
];

// A tinted row; a tile in a grid; the whole zone over a single image. It travels in and out, and
// with reduced motion only fades.
const item = [
  // Box.
  "group/ow-file-upload-item relative box-border flex min-w-0 items-center gap-[12px] p-[8px]",
  "rounded-[calc(var(--ow-radius)_*_0.75)] bg-[color-mix(in_oklab,var(--ow-fg)_4%,transparent)]",
  "[--_move:var(--ow-motion-scale)]",
  "outline-1 -outline-offset-1 outline-transparent",
  "data-[status=error]:not-data-[layout=image]:bg-[color-mix(in_oklab,var(--ow-critical)_8%,transparent)]",
  "data-[layout=grid]:aspect-square data-[layout=grid]:p-0 data-[layout=grid]:overflow-hidden",
  "data-[layout=image]:absolute data-[layout=image]:inset-0 data-[layout=image]:p-0",
  "data-[layout=image]:rounded-[inherit] data-[layout=image]:bg-transparent",
  // Motion.
  "data-entering:animate-[ow-file-upload-in_var(--ow-spring-settle-duration)_var(--ow-spring-settle)_backwards]",
  "data-entering:will-change-[transform,opacity]",
  "data-ending-style:animate-[ow-file-upload-out_150ms_var(--ow-ease-out)_forwards]",
  "data-ending-style:will-change-[transform,opacity] data-ending-style:pointer-events-none",
  // Media.
  "motion-reduce:[--_move:0]",
  "contrast-more:outline-(color:--ow-edge)",
];

const itemPreview = [
  "flex shrink-0 items-center justify-center w-[40px] h-[40px] overflow-hidden",
  "rounded-[calc(var(--ow-radius)_*_0.5)] bg-[color-mix(in_oklab,var(--ow-fg)_8%,transparent)]",
  "text-(color:--ow-muted) [&>svg]:w-[20px] [&>svg]:h-[20px]",
  "data-[layout=grid]:absolute data-[layout=grid]:inset-0 data-[layout=grid]:w-full",
  "data-[layout=grid]:h-full data-[layout=grid]:rounded-none",
  "data-[layout=image]:absolute data-[layout=image]:inset-0 data-[layout=image]:w-full",
  "data-[layout=image]:h-full data-[layout=image]:rounded-none",
];

const itemImage = ["w-full h-full object-cover"];

// In a tile and over a single image the words sit on a panel at the foot, only while there is
// something to say: an upload running or failed. The name stays for screen readers.
const itemBody = [
  "flex flex-1 flex-col min-w-0 text-start",
  "group-data-[layout=grid]/ow-file-upload-item:absolute",
  "group-data-[layout=grid]/ow-file-upload-item:start-[6px]",
  "group-data-[layout=grid]/ow-file-upload-item:end-[6px]",
  "group-data-[layout=grid]/ow-file-upload-item:bottom-[6px]",
  "group-data-[layout=grid]/ow-file-upload-item:py-[4px]",
  "group-data-[layout=grid]/ow-file-upload-item:px-[8px]",
  "group-data-[layout=grid]/ow-file-upload-item:rounded-[calc(var(--ow-radius)_*_0.5)]",
  "group-data-[layout=grid]/ow-file-upload-item:bg-(color:--ow-panel)",
  "group-data-[layout=grid]/ow-file-upload-item:shadow-(shadow:--ow-surface-shadow)",
  "group-data-[layout=image]/ow-file-upload-item:absolute",
  "group-data-[layout=image]/ow-file-upload-item:start-[6px]",
  "group-data-[layout=image]/ow-file-upload-item:end-[6px]",
  "group-data-[layout=image]/ow-file-upload-item:bottom-[48px]",
  "group-data-[layout=image]/ow-file-upload-item:py-[4px]",
  "group-data-[layout=image]/ow-file-upload-item:px-[8px]",
  "group-data-[layout=image]/ow-file-upload-item:rounded-[calc(var(--ow-radius)_*_0.5)]",
  "group-data-[layout=image]/ow-file-upload-item:bg-(color:--ow-panel)",
  "group-data-[layout=image]/ow-file-upload-item:shadow-(shadow:--ow-surface-shadow)",
  // Nothing to say.
  "group-[:is([data-layout=grid],[data-layout=image]):is([data-status=done],[data-status=ready])]/ow-file-upload-item:sr-only",
];

const itemName = [
  "overflow-hidden font-medium text-ellipsis whitespace-nowrap",
  "group-data-[layout=grid]/ow-file-upload-item:sr-only",
  "group-data-[layout=image]/ow-file-upload-item:sr-only",
];

const itemStatus = [
  "text-[0.8125rem] leading-[1.5] text-(color:--ow-muted) tabular-nums wrap-anywhere",
  "data-[status=error]:text-(color:--ow-critical)",
];

const itemProgress = ["mt-[4px]"];

const itemActions = [
  "flex shrink-0 items-center gap-[4px]",
  "group-data-[layout=grid]/ow-file-upload-item:absolute",
  "group-data-[layout=grid]/ow-file-upload-item:top-[4px]",
  "group-data-[layout=grid]/ow-file-upload-item:end-[4px]",
];

const raised = [
  "data-[layout=grid]:before:bg-(color:--ow-raised-bg)",
  "data-[layout=grid]:before:shadow-(shadow:--ow-surface-shadow)",
  "data-[layout=image]:before:bg-(color:--ow-raised-bg)",
  "data-[layout=image]:before:shadow-(shadow:--ow-surface-shadow)",
];

const itemRetry = [
  "data-[layout=image]:absolute data-[layout=image]:top-[8px] data-[layout=image]:start-[8px]",
  ...raised,
];

const rejections = [
  "flex flex-col m-0 p-0 list-none wrap-anywhere",
  "text-[0.8125rem] leading-[1.5] text-(color:--ow-critical)",
];

/**
 * The classes of the inner parts. The buttons are Buttons and the bar a Progress, so each also
 * carries that component's own classes.
 */
export const fileUploadSlots: Record<
  | "input"
  | "status"
  | "dropzone"
  | "dropzoneImage"
  | "icon"
  | "title"
  | "description"
  | "actions"
  | "trigger"
  | "list"
  | "item"
  | "itemPreview"
  | "itemImage"
  | "itemBody"
  | "itemName"
  | "itemStatus"
  | "itemProgress"
  | "itemActions"
  | "itemRetry"
  | "itemRemove"
  | "rejections"
  | "rejection",
  string
> = {
  input: hidden,
  status: hidden,
  dropzone: dropzone.join(" "),
  dropzoneImage: "aspect-square p-[16px]",
  icon: icon.join(" "),
  title: "m-0 font-medium",
  description: "m-0 text-[0.8125rem] leading-[1.5] text-balance text-(color:--ow-muted)",
  actions: actions.join(" "),
  trigger: trigger.join(" "),
  list: list.join(" "),
  item: item.join(" "),
  itemPreview: itemPreview.join(" "),
  itemImage: itemImage.join(" "),
  itemBody: itemBody.join(" "),
  itemName: itemName.join(" "),
  itemStatus: itemStatus.join(" "),
  itemProgress: itemProgress.join(" "),
  itemActions: itemActions.join(" "),
  itemRetry: itemRetry.join(" "),
  itemRemove: raised.join(" "),
  rejections: rejections.join(" "),
  rejection: "m-0",
};
