// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
// The stored string and the text shown are two views of one document: a mention is its markup in
// the first and `@Label` in the second. Everything here is pure.

import type { ReactNode } from "react";
import type { Mention, MentionMarkup } from "./mention-markup";

export interface ShownMention extends Omit<Mention, "start" | "end"> {
  /** Where it is in the shown text. */
  start: number;
  end: number;
  /** Where its markup is in the stored string. */
  storedStart: number;
  storedEnd: number;
}

export interface MentionDoc {
  value: string;
  /** What the textarea holds. */
  text: string;
  mentions: ShownMention[];
}

export interface Edit {
  /** The range of the shown text that is replaced. */
  from: number;
  to: number;
  insert: string;
  /** What `insert` is written as in the stored string. @default `insert` */
  stored?: string | undefined;
}

export function readDoc(
  value: string,
  triggers: readonly string[],
  markup: MentionMarkup,
): MentionDoc {
  let text = "";
  let done = 0;
  const mentions = markup.parse(value, triggers).map((found) => {
    text += value.slice(done, found.start);
    const start = text.length;
    text += found.trigger + found.label;
    done = found.end;
    return { ...found, start, end: text.length, storedStart: found.start, storedEnd: found.end };
  });
  return { value, text: text + value.slice(done), mentions };
}

/** The shown offset of an offset in the stored string; inside a mention's markup, its end. */
export function shownOffset(doc: MentionDoc, stored: number): number {
  let less = 0;
  for (const mention of doc.mentions) {
    if (stored <= mention.storedStart) break;
    if (stored < mention.storedEnd) return mention.end;
    less = mention.storedEnd - mention.end;
  }
  return stored - less;
}

/** The stored offset of a shown offset that is not inside a mention. */
export function storedOffset(doc: MentionDoc, shown: number): number {
  let more = 0;
  for (const mention of doc.mentions) {
    if (shown < mention.end) break;
    more = mention.storedEnd - mention.end;
  }
  return shown + more;
}

/** The one edit that turns `before` into `after`, with the caret left at its end. */
export function findEdit(before: string, after: string, caret: number): Edit {
  // The text after the caret stayed, if it ends `before` too.
  let tail = after.length - caret;
  if (tail > before.length || !before.endsWith(after.slice(caret))) {
    tail = 0;
    const most = Math.min(before.length, after.length);
    while (tail < most && before.at(-1 - tail) === after.at(-1 - tail)) tail++;
  }
  const most = Math.min(before.length - tail, after.length - tail);
  let from = 0;
  while (from < most && before[from] === after[from]) from++;
  return { from, to: before.length - tail, insert: after.slice(from, after.length - tail) };
}

/**
 * The stored string after an edit of the shown text, and where its caret is in it. A mention the
 * edit cuts into goes whole.
 */
export function editDoc(
  doc: MentionDoc,
  { from, to, insert, stored = insert }: Edit,
): { value: string; caret: number } {
  let start = from;
  let end = to;
  for (const one of doc.mentions) {
    const cut = from < one.end && to > one.start;
    const inside = from === to && from > one.start && from < one.end;
    if (!cut && !inside) continue;
    start = Math.min(start, one.start);
    end = Math.max(end, one.end);
  }
  const before = doc.value.slice(0, storedOffset(doc, start)) + stored;
  return { value: before + doc.value.slice(storedOffset(doc, end)), caret: before.length };
}

/**
 * Where a caret at `at` belongs: a mention is one unit. `forward` says which way it was moving;
 * without it, the nearer edge.
 */
export function snapOffset(
  mentions: readonly ShownMention[],
  at: number,
  forward?: boolean | undefined,
): number {
  const mention = mentions.find((one) => at > one.start && at < one.end);
  if (!mention) return at;
  const after = forward ?? at - mention.start > mention.end - at;
  return after ? mention.end : mention.start;
}

export interface Token {
  trigger: string;
  /** Where the trigger is in the shown text. */
  start: number;
  /** The text between the trigger and the caret. */
  query: string;
}

const LONGEST = 40;
const BEFORE = /[\s([{"'“‘]/;

/** The trigger and query the caret is at the end of, if it is at one. */
export function findToken(
  doc: MentionDoc,
  caret: number,
  triggers: readonly string[],
): Token | null {
  for (let at = caret - 1; at >= Math.max(0, caret - LONGEST - 1); at--) {
    if (doc.text[at] === "\n") return null;
    const trigger = triggers.find((one) => doc.text.startsWith(one, at));
    if (!trigger || at + trigger.length > caret) continue;
    if (at > 0 && !BEFORE.test(doc.text[at - 1] as string)) continue;
    const query = doc.text.slice(at + trigger.length, caret);
    if (/^\s/.test(query) || /\s{2}$/.test(query)) return null;
    if (doc.mentions.some((one) => at < one.end && caret > one.start)) return null;
    return { trigger, start: at, query };
  }
  return null;
}

/** The text in pieces, each mention as `chip` draws it. */
export function mentionPieces(
  text: string,
  mentions: readonly ShownMention[],
  chip: (mention: ShownMention) => ReactNode,
): ReactNode[] {
  const pieces: ReactNode[] = [];
  let done = 0;
  for (const mention of mentions) {
    pieces.push(text.slice(done, mention.start), chip(mention));
    done = mention.end;
  }
  pieces.push(text.slice(done));
  return pieces;
}
