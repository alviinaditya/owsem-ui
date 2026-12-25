// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
import { Autocomplete } from "@base-ui/react/autocomplete";
import {
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  type Edit,
  editDoc,
  findEdit,
  findToken,
  type MentionDoc,
  readDoc,
  shownOffset,
  snapOffset,
  storedOffset,
  type Token,
} from "./mention-doc";
import type { MentionMarkup } from "./mention-markup";

/** What one trigger character opens. */
// biome-ignore lint/suspicious/noExplicitAny: a list of triggers holds items of different types
export interface MentionTrigger<Item = any> {
  /** The character that opens the list, such as `@` or `#`. */
  char: string;
  items?: readonly Item[] | undefined;
  /** The text a mention shows. @default the item itself, its `label`, or its `name` */
  getLabel?: ((item: Item) => string) | undefined;
  /** The id a mention stores. @default the item's `id`, or its label */
  getId?: ((item: Item) => string) | undefined;
  /** The content of an item in the list. @default the label */
  renderItem?: ((item: Item) => ReactNode) | undefined;
  /**
   * Whether an item matches the text after the trigger. `null` keeps every item, for a list
   * filtered elsewhere. @default the label contains the text, ignoring case and accents
   */
  filter?: ((item: Item, query: string, label: string) => boolean) | null | undefined;
  /** The text after the trigger, as it changes: load items for it here. */
  onQueryChange?: ((query: string) => void) | undefined;
  /** Items are on their way: the empty row says so. */
  loading?: boolean | undefined;
}

const NOTHING: readonly never[] = [];

export function labelOf(trigger: MentionTrigger, item: unknown): string {
  if (trigger.getLabel) return trigger.getLabel(item);
  if (typeof item === "string") return item;
  const { label, name } = item as { label?: unknown; name?: unknown };
  return String(label ?? name ?? "");
}

export function idOf(trigger: MentionTrigger, item: unknown): string {
  if (trigger.getId) return trigger.getId(item);
  const id = typeof item === "string" ? undefined : (item as { id?: unknown }).id;
  return id === undefined ? labelOf(trigger, item) : String(id);
}

interface Session {
  token: Token;
  /** Closing keeps the token, so the list leaves with what it showed. */
  open: boolean;
}

export interface MentionOptions {
  value: string | undefined;
  defaultValue: string;
  onValueChange: ((value: string) => void) | undefined;
  onSubmit: ((value: string) => void) | undefined;
  triggers: readonly MentionTrigger[];
  markup: MentionMarkup;
  disabled: boolean;
  readOnly: boolean;
}

/** An edit about to be typed, whose stored form is not what is shown. */
interface Pending extends Edit {
  base: MentionDoc;
  /** The textarea's text once it is typed. */
  text: string;
}

export interface MentionState {
  value: string;
  doc: MentionDoc;
  textarea: RefObject<HTMLTextAreaElement | null>;
  /** The element the mirror is drawn in, which the list is placed by. */
  mirror: RefObject<HTMLElement | null>;
  open: boolean;
  token: Token | null;
  trigger: MentionTrigger | undefined;
  matches: readonly unknown[];
  active: number;
  setActive: (index: number) => void;
  pick: (item: unknown) => void;
  close: () => void;
  /** Types a stored string over the selection, as it reads. */
  paste: (stored: string) => void;
  /** Types a trigger at the caret, which opens its list. */
  insertTrigger: (char: string) => void;
  submit: () => void;
  handlers: {
    onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
    onSelect: (event: SyntheticEvent<HTMLTextAreaElement>) => void;
    onPointerDown: () => void;
    onBlur: () => void;
    onScroll: () => void;
  };
}

/** Where a key or a command types at the caret, so the browser's undo keeps the step. */
function type(el: HTMLTextAreaElement, text: string): boolean {
  el.focus();
  return el.ownerDocument.execCommand("insertText", false, text);
}

const HISTORY = 200;

/** The rest of the word after the caret. */
const WORD = /^(?:[\p{L}\p{M}\p{N}_]|['’-](?=[\p{L}\p{N}]))*/u;

export function useMention(options: MentionOptions): MentionState {
  const { triggers, markup, disabled, readOnly } = options;
  const chars = triggers.map((one) => one.char);
  const [own, setOwn] = useState(options.defaultValue);
  const value = options.value ?? own;
  const doc = readDoc(value, chars, markup);

  const textarea = useRef<HTMLTextAreaElement | null>(null);
  const mirror = useRef<HTMLElement | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [active, setActive] = useState(0);
  /** The trigger Escape shut: it stays shut until the caret is at another. */
  const dismissed = useRef<number | null>(null);
  const caretNext = useRef<number | null>(null);
  const selection = useRef({ start: 0, end: 0 });
  const byKey = useRef(false);
  const pending = useRef<Pending | null>(null);
  /** The stored string behind each text shown, for undo and redo. */
  const history = useRef(new Map<string, string>());

  const token = session?.token ?? null;
  const trigger = token ? triggers.find((one) => one.char === token.trigger) : undefined;
  const contains = Autocomplete.useFilter({ sensitivity: "base" }).contains;
  let matches: readonly unknown[] = trigger?.items ?? NOTHING;
  if (trigger && token && trigger.filter !== null) {
    const filter = trigger.filter;
    matches = matches.filter((item) => {
      const label = labelOf(trigger, item);
      return filter ? filter(item, token.query, label) : contains(label, token.query);
    });
  }
  const at = token ? token.start + token.trigger.length : 0;
  const open =
    !!session?.open &&
    !disabled &&
    !readOnly &&
    // The value may change under an open list, as when it is sent and cleared.
    doc.text.slice(at - session.token.trigger.length, at + session.token.query.length) ===
      session.token.trigger + session.token.query &&
    // A space with no match means the mention was not meant.
    (matches.length > 0 || !!trigger?.loading || !session.token.query.includes(" "));
  const current = Math.min(active, Math.max(0, matches.length - 1));

  useLayoutEffect(() => {
    const el = textarea.current;
    if (!el) return;
    if (caretNext.current !== null) {
      el.setSelectionRange(caretNext.current, caretNext.current);
      selection.current = { start: caretNext.current, end: caretNext.current };
      caretNext.current = null;
    }
    if (mirror.current) mirror.current.scrollTop = el.scrollTop;
  });

  // A form's reset puts the first value back.
  const reset = useRef(() => {});
  useLayoutEffect(() => {
    reset.current = () => {
      setOwn(options.defaultValue);
      setSession(null);
    };
  });
  useEffect(() => {
    const form = textarea.current?.form;
    const back = () => reset.current();
    form?.addEventListener("reset", back);
    return () => form?.removeEventListener("reset", back);
  }, []);

  const close = () => setSession((prev) => (prev?.open ? { ...prev, open: false } : prev));

  const show = (next: Token | null) => {
    if (!next) {
      dismissed.current = null;
      close();
      return;
    }
    if (dismissed.current === next.start) return;
    dismissed.current = null;
    const same =
      session?.open && session.token.start === next.start && session.token.query === next.query;
    if (same) return;
    setSession({ token: next, open: true });
    setActive(0);
    triggers.find((one) => one.char === next.trigger)?.onQueryChange?.(next.query);
  };

  const commit = (next: string, caret: number) => {
    const before = history.current;
    before.set(doc.text, doc.value);
    if (before.size > HISTORY) before.delete(before.keys().next().value as string);
    const after = readDoc(next, chars, markup);
    const shown = shownOffset(after, caret);
    if (textarea.current && after.text !== textarea.current.value) caretNext.current = shown;
    selection.current = { start: shown, end: shown };
    if (options.value === undefined) setOwn(next);
    options.onValueChange?.(next);
    show(findToken(after, shown, chars));
  };

  const apply = (text: string, caret: number, inputType: string) => {
    if (inputType.startsWith("history")) {
      const earlier = history.current.get(text);
      if (earlier !== undefined) {
        commit(earlier, storedOffset(readDoc(earlier, chars, markup), caret));
        caretNext.current = null;
        return;
      }
    }
    // Text with line breaks may arrive in pieces: the stored form goes in with the last.
    const known = pending.current;
    if (known?.text === text) pending.current = null;
    const next =
      known?.text === text
        ? editDoc(known.base, known)
        : editDoc(doc, findEdit(doc.text, text, caret));
    commit(next.value, next.caret);
  };

  /** Types `insert` over a range as the browser would, keeping its undo, and stores `stored`. */
  const write = (from: number, to: number, insert: string, stored: string) => {
    const el = textarea.current;
    if (!el) return;
    const text = doc.text.slice(0, from) + insert + doc.text.slice(to);
    pending.current = { from, to, insert, stored, base: doc, text };
    el.focus();
    el.setSelectionRange(from, to);
    type(el, insert);
    // No input event: the engine would not type it, so the edit is made here.
    if (pending.current) apply(text, from + insert.length, "insertText");
  };

  const pick = (item: unknown) => {
    if (!textarea.current || !token || !trigger || !open) return;
    const label = labelOf(trigger, item);
    let end = token.start + token.trigger.length + token.query.length;
    end += WORD.exec(doc.text.slice(end))?.[0].length ?? 0;
    const space = /^\s/.test(doc.text.slice(end)) ? "" : " ";
    const mention = { trigger: token.trigger, id: idOf(trigger, item), label };
    write(token.start, end, token.trigger + label + space, markup.serialize(mention) + space);
    close();
  };

  const paste = (stored: string) => {
    const el = textarea.current;
    if (!el) return;
    const lines = stored.replace(/\r\n?/g, "\n");
    write(el.selectionStart, el.selectionEnd, readDoc(lines, chars, markup).text, lines);
  };

  const insertTrigger = (char: string) => {
    const el = textarea.current;
    if (!el || el.disabled || el.readOnly) return;
    el.focus();
    const before = doc.text[el.selectionStart - 1];
    const text = before === undefined || /\s/.test(before) ? char : ` ${char}`;
    dismissed.current = null;
    if (!type(el, text)) {
      const start = el.selectionStart;
      el.setRangeText(text, start, el.selectionEnd, "end");
      apply(el.value, start + text.length, "insertText");
    }
  };

  const submit = () => {
    const el = textarea.current;
    if (disabled || readOnly || el?.disabled || el?.readOnly || value.trim() === "") return;
    options.onSubmit?.(value);
  };

  // Selected first, so the browser deletes a mention whole, as one step of its undo.
  const takeWhole = (el: HTMLTextAreaElement, edge: "start" | "end") => {
    if (el.selectionStart !== el.selectionEnd) return;
    const mention = doc.mentions.find((one) => one[edge] === el.selectionStart);
    if (mention) el.setSelectionRange(mention.start, mention.end);
  };

  // Some keyboards send no key for a delete, only this.
  const beforeDelete = useRef<(event: InputEvent) => void>(() => {});
  useLayoutEffect(() => {
    beforeDelete.current = (event) => {
      const el = event.currentTarget as HTMLTextAreaElement;
      if (event.inputType === "deleteContentBackward") takeWhole(el, "end");
      if (event.inputType === "deleteContentForward") takeWhole(el, "start");
    };
  });
  useEffect(() => {
    const el = textarea.current;
    const listen = (event: InputEvent) => beforeDelete.current(event);
    el?.addEventListener("beforeinput", listen);
    return () => el?.removeEventListener("beforeinput", listen);
  }, []);

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const el = event.currentTarget;
    const { inputType = "" } = event.nativeEvent as InputEvent;
    apply(el.value, el.selectionEnd, inputType);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // An input method takes its own Enter, arrows, and Escape.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    byKey.current = true;
    const { key } = event;
    const modified = event.ctrlKey || event.metaKey || event.altKey;
    if (key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
      return;
    }
    if (open && key === "Escape") {
      // The list shuts, and a dialog around it stays.
      event.preventDefault();
      event.stopPropagation();
      dismissed.current = token?.start ?? null;
      close();
      return;
    }
    if (open && matches.length > 0 && !modified) {
      const step = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
      if (step && !event.shiftKey) {
        event.preventDefault();
        setActive((current + step + matches.length) % matches.length);
        return;
      }
      if ((key === "Enter" || key === "Tab") && !event.shiftKey) {
        event.preventDefault();
        pick(matches[current]);
        return;
      }
    }
    if (key === "Backspace") takeWhole(event.currentTarget, "end");
    if (key === "Delete") takeWhole(event.currentTarget, "start");
  };

  const onSelect = (event: SyntheticEvent<HTMLTextAreaElement>) => {
    const el = event.currentTarget;
    // Mid-edit, before the text is drawn again, the offsets are of another text.
    if (el.value !== doc.text) return;
    const { selectionStart: start, selectionEnd: end, selectionDirection } = el;
    const last = selection.current;
    const backward = selectionDirection === "backward";
    let next: [number, number];
    if (start === end) {
      const to = snapOffset(doc.mentions, start, byKey.current ? start > last.start : undefined);
      next = [to, to];
    } else {
      // By key, the end that moves goes past the mention the way it was going.
      next = [
        snapOffset(doc.mentions, start, byKey.current && backward ? start > last.start : false),
        snapOffset(doc.mentions, end, byKey.current && !backward ? end > last.end : true),
      ];
    }
    if (next[0] !== start || next[1] !== end) {
      el.setSelectionRange(next[0], next[1], selectionDirection);
    }
    selection.current = { start: next[0], end: next[1] };
    if (!session?.open) return;
    const found = next[0] === next[1] ? findToken(doc, next[0], chars) : null;
    if (found?.start === session.token.start) show(found);
    else close();
  };

  return {
    value,
    doc,
    textarea,
    mirror,
    open,
    token,
    trigger,
    matches,
    active: current,
    setActive,
    pick,
    paste,
    close: () => {
      dismissed.current = token?.start ?? null;
      close();
    },
    insertTrigger,
    submit,
    handlers: {
      onChange,
      onKeyDown,
      onSelect,
      onPointerDown: () => {
        byKey.current = false;
      },
      onBlur: close,
      onScroll: () => {
        if (mirror.current && textarea.current) {
          mirror.current.scrollTop = textarea.current.scrollTop;
        }
      },
    },
  };
}
