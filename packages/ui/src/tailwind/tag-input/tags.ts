// Generated from components/tag-input by scripts/build-tailwind.ts; do not edit.
import type { KeyboardEvent } from "react";
import type { TagInputLabels, TagInputProps, TagInputRejection } from "./tag-input";

export const tidy = (text: string): string => text.trim().replace(/\s+/g, " ");
const escapeChar = (char: string) => char.replace(/[\\\]^-]/g, "\\$&");
/** What puts rejected tags back in the input, one delimiter apart. */
export const joinerOf = (delimiters: readonly string[]): string =>
  delimiters[0] === " " ? " " : `${delimiters[0] ?? ","} `;
export const splitter = (delimiters: readonly string[]): RegExp =>
  new RegExp(`[${delimiters.map(escapeChar).join("")}\\n\\r\\t]+`);
const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Keys that stay with a tag while others come and go: the tag and which of its twins it is. */
export function keysOf(tags: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return tags.map((tag) => {
    const n = seen.get(tag) ?? 0;
    seen.set(tag, n + 1);
    return `${n}:${tag}`;
  });
}
export const tagOfKey = (key: string): string => key.slice(key.indexOf(":") + 1);

export interface Merged {
  next: string[];
  added: string[];
  /** The chip already there for a tag typed again. */
  twin: string | null;
  rejection: TagInputRejection | null;
  /** Rejected text, put back in the input. */
  rest: string[];
}

export interface MergeOptions {
  normalize: (text: string) => string;
  validate: TagInputProps["validate"];
  maxTags: number | undefined;
  allowDuplicates: boolean;
  limit: (max: number) => string;
  invalid: (tag: string) => string;
}

/** Adds each candidate that passes, in order; the first rejection is the one reported. */
export function merge(tags: readonly string[], texts: readonly string[], o: MergeOptions): Merged {
  const next = [...tags];
  const added: string[] = [];
  const rest: string[] = [];
  let twin: string | null = null;
  let rejection: TagInputRejection | null = null;
  for (const text of texts) {
    const tag = o.normalize(text);
    if (!tag) continue;
    if (o.maxTags !== undefined && next.length >= o.maxTags) {
      rejection ??= { reason: "limit", tag, message: o.limit(o.maxTags) };
      rest.push(tag);
      continue;
    }
    const found = o.allowDuplicates ? undefined : next.find((t) => same(t, tag));
    if (found !== undefined) {
      twin = found;
      continue;
    }
    const verdict = o.validate?.(tag, next);
    if (verdict === false || typeof verdict === "string") {
      rejection ??= { reason: "invalid", tag, message: verdict || o.invalid(tag) };
      rest.push(tag);
      continue;
    }
    next.push(tag);
    added.push(tag);
  }
  return { next, added, twin, rejection, rest };
}

/** Plays the element's CSS animation again from the start, as Form does for a failed submit. */
export function replay(el: HTMLElement, attr: string): void {
  el.setAttribute(attr, "off");
  void el.offsetWidth;
  el.removeAttribute(attr);
}

export interface TagInputText {
  list: string;
  remove: (tag: string) => string;
  added: (tags: readonly string[]) => string;
  removed: (tag: string) => string;
  duplicate: (tag: string) => string;
  limit: (max: number) => string;
  invalid: (tag: string) => string;
}

/** The words it shows and announces: the labels given, and English for the rest. */
export function textOf(labels: TagInputLabels | undefined): TagInputText {
  return {
    list: labels?.list ?? "Tags",
    remove: labels?.remove ?? ((tag: string) => `Remove ${tag}`),
    added: labels?.added ?? ((list: readonly string[]) => `${list.join(", ")} added`),
    removed: labels?.removed ?? ((tag: string) => `${tag} removed`),
    duplicate: labels?.duplicate ?? ((tag: string) => `${tag} is already added`),
    limit: labels?.limit ?? ((max: number) => `Up to ${max} tags`),
    invalid: labels?.invalid ?? ((tag: string) => `${tag} can't be added`),
  };
}

interface ChipKeys {
  /** The chips, in order. */
  chips: HTMLElement[];
  input: HTMLElement | null;
  rtl: boolean;
  count: number;
  /** Removes a chip, and says where focus goes: a chip's index, or the input. */
  removeAt: (index: number, focus: number | "input") => void;
}

/** The arrow keys move between the chips, Backspace and Delete remove one, typing goes back. */
export function chipKeyDown(
  event: KeyboardEvent<HTMLSpanElement>,
  index: number,
  { chips, input, rtl, count, removeAt }: ChipKeys,
): void {
  const [back, forth] = rtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
  const focus = (i: number) => (chips[i] ?? input)?.focus();
  switch (event.key) {
    case back:
      event.preventDefault();
      focus(Math.max(0, index - 1));
      return;
    case forth:
      event.preventDefault();
      focus(index + 1);
      return;
    case "Home":
      event.preventDefault();
      focus(0);
      return;
    case "End":
    case "Escape":
      event.preventDefault();
      input?.focus();
      return;
    case "Backspace":
    case "Delete": {
      event.preventDefault();
      // A held key removes one chip, not the row.
      if (event.repeat) return;
      const left = count - 1;
      const next =
        event.key === "Backspace"
          ? index > 0
            ? index - 1
            : left > 0
              ? 0
              : "input"
          : index < left
            ? index
            : "input";
      removeAt(index, next);
      return;
    }
    default:
      // Typing goes back to the input, which takes the character.
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        input?.focus();
      }
  }
}
