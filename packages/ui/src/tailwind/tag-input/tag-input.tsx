// Generated from components/tag-input by scripts/build-tailwind.ts; do not edit.
"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { ARMED_ATTR } from "../lib/shake";
import { type TagInputVariantProps, tagInputSlots, tagInputVariants } from "./tag-input-variants";

/** The words it shows and announces, for translation. */
export interface TagInputLabels {
  /** The name of the chips' grid, read before a chip's tag. @default "Tags" */
  list?: string | undefined;
  /** A chip's remove button. @default (tag) => `Remove ${tag}` */
  remove?: ((tag: string) => string) | undefined;
  /** Announced after tags are added. @default (tags) => `${tags.join(", ")} added` */
  added?: ((tags: readonly string[]) => string) | undefined;
  /** Announced after a tag is removed. @default (tag) => `${tag} removed` */
  removed?: ((tag: string) => string) | undefined;
  /** Announced when a tag is already there. @default (tag) => `${tag} is already added` */
  duplicate?: ((tag: string) => string) | undefined;
  /** The message when the field is full. @default (max) => `Up to ${max} tags` */
  limit?: ((max: number) => string) | undefined;
  /** The message when `validate` returns false. @default (tag) => `${tag} can't be added` */
  invalid?: ((tag: string) => string) | undefined;
}

export interface TagInputChangeDetails {
  reason: "add" | "remove";
  /** The tags added or removed. */
  tags: string[];
}

export interface TagInputRejection {
  reason: "invalid" | "limit";
  tag: string;
  message: string;
}

export interface TagInputProps
  extends Omit<
      BaseInput.Props,
      | "className"
      | "style"
      | "value"
      | "defaultValue"
      | "onValueChange"
      | "onChange"
      | "size"
      | "type"
      | "name"
      | "disabled"
      | "readOnly"
      | "render"
      | "children"
    >,
    TagInputVariantProps {
  /** The tags, controlled. */
  value?: readonly string[] | undefined;
  /** The tags at first, uncontrolled. */
  defaultValue?: readonly string[] | undefined;
  /** After tags are added or removed, with the whole new list. */
  onValueChange?: ((value: string[], details: TagInputChangeDetails) => void) | undefined;
  /**
   * Characters that commit the text as a tag when typed, besides Enter; a paste is split at them
   * and at line breaks and tabs. Single characters. @default [","]
   */
  delimiters?: readonly string[] | undefined;
  /**
   * Checks a tag before it is added: a string rejects it with that message, `false` rejects it
   * with `labels.invalid`, anything else accepts it. A rejected tag stays in the input, and the
   * field turns invalid until the text changes.
   */
  validate?:
    | ((tag: string, tags: readonly string[]) => string | boolean | null | undefined)
    | undefined;
  /** The most tags; one more is rejected with `labels.limit`. */
  maxTags?: number | undefined;
  /**
   * Lets the same tag in twice. Off, a tag already there (compared without case) is not added and
   * its chip shakes. @default false
   */
  allowDuplicates?: boolean | undefined;
  /**
   * Turns typed text into a tag; an empty result adds nothing. Replaces the default, which trims
   * and collapses spaces.
   */
  normalize?: ((text: string) => string) | undefined;
  /** Commits the text when focus leaves the field, so a click on Save does not lose it. @default true */
  addOnBlur?: boolean | undefined;
  /** When a tag is rejected, with the message shown under the field. */
  onReject?: ((rejection: TagInputRejection) => void) | undefined;
  /** Each tag is submitted as a hidden input with this name: read them with `formData.getAll()`. */
  name?: string | undefined;
  disabled?: boolean | undefined;
  /** The chips show without remove buttons, and no text can be typed. */
  readOnly?: boolean | undefined;
  /** Shows the field invalid, as `aria-invalid` does on Input. Inside a Field, Base UI sets it. */
  invalid?: boolean | undefined;
  labels?: TagInputLabels | undefined;
  /** On the field (the root), as are `style` and the data attributes of its state. */
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

const DELIMITERS = [","] as const;
const CHIPS = ':scope > [data-slot="tag-input-chip"]';

const tidy = (text: string) => text.trim().replace(/\s+/g, " ");
const escapeChar = (char: string) => char.replace(/[\\\]^-]/g, "\\$&");
const splitter = (delimiters: readonly string[]) =>
  new RegExp(`[${delimiters.map(escapeChar).join("")}\\n\\r\\t]+`);
const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Keys that stay with a tag while others come and go: the tag and which of its twins it is. */
function keysOf(tags: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return tags.map((tag) => {
    const n = seen.get(tag) ?? 0;
    seen.set(tag, n + 1);
    return `${n}:${tag}`;
  });
}
const tagOfKey = (key: string) => key.slice(key.indexOf(":") + 1);

interface Merged {
  next: string[];
  added: string[];
  /** The chip already there for a tag typed again. */
  twin: string | null;
  rejection: TagInputRejection | null;
  /** Rejected text, put back in the input. */
  rest: string[];
}

interface MergeOptions {
  normalize: (text: string) => string;
  validate: TagInputProps["validate"];
  maxTags: number | undefined;
  allowDuplicates: boolean;
  limit: (max: number) => string;
  invalid: (tag: string) => string;
}

/** Adds each candidate that passes, in order; the first rejection is the one reported. */
function merge(tags: readonly string[], texts: readonly string[], o: MergeOptions): Merged {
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
function replay(el: HTMLElement, attr: string) {
  el.setAttribute(attr, "off");
  void el.offsetWidth;
  el.removeAttribute(attr);
}

/** Field state that Base UI puts on the input (invalid, disabled), read and watched. */
function useFieldFlags(input: { current: HTMLInputElement | null }) {
  const [flags, setFlags] = useState<{ invalid: boolean; disabled: boolean } | null>(null);
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    const read = () => {
      const invalid = el.hasAttribute("data-invalid");
      const disabled = el.disabled;
      setFlags((prev) =>
        prev && prev.invalid === invalid && prev.disabled === disabled
          ? prev
          : { invalid, disabled },
      );
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: ["data-invalid", "disabled"] });
    return () => watch.disconnect();
  }, [input]);
  return flags;
}

/**
 * The keys that came in with the last change, so only those enter with motion. A removed chip goes
 * at once, so the input and its caret close up in the same frame.
 */
function useFresh(keys: string[]): ReadonlySet<string> {
  const [prev, setPrev] = useState(keys);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  if (prev !== keys && prev.join("\u0000") !== keys.join("\u0000")) {
    const before = new Set(prev);
    setPrev(keys);
    setFresh(new Set(keys.filter((key) => !before.has(key))));
  }
  return fresh;
}

// Lucide icon (ISC): x.
const X = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

interface ChipProps {
  tag: string;
  entering: boolean;
  removable: boolean;
  disabled: boolean;
  removeLabel: string;
  onKeyDown?: ((event: KeyboardEvent<HTMLSpanElement>) => void) | undefined;
  onRemove?: (() => void) | undefined;
}

function Chip({
  tag,
  entering,
  removable,
  disabled,
  removeLabel,
  onKeyDown,
  onRemove,
}: ChipProps): ReactElement {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [starting, setStarting] = useState(entering);
  const [moving, setMoving] = useState(entering);
  // A new chip is styled once from its starting style, then let go of it a frame later.
  useLayoutEffect(() => {
    if (!starting) return;
    const el = ref.current;
    if (el) void getComputedStyle(el).backgroundColor;
    const frame = requestAnimationFrame(() => setStarting(false));
    return () => cancelAnimationFrame(frame);
  }, [starting]);
  // It transitions only while it enters, so a change of focus or theme later is not drawn out.
  useLayoutEffect(() => {
    const el = ref.current;
    if (starting || !moving || !el) return;
    void getComputedStyle(el).backgroundColor;
    let live = true;
    Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => {
      if (live) setMoving(false);
    });
    return () => {
      live = false;
    };
  }, [starting, moving]);
  // A row of the chips' grid, named by its tag; its one cell holds the tag and the remove button,
  // which a screen reader on a touch screen reaches by swiping, as it cannot press Delete.
  return (
    // biome-ignore lint/a11y/useSemanticElements: a tr cannot wrap with the input in the field's rows
    <span
      ref={ref}
      role="row"
      aria-label={tag}
      data-slot="tag-input-chip"
      className={tagInputSlots.chip}
      tabIndex={-1}
      data-starting-style={starting ? "" : undefined}
      data-entering={moving ? "" : undefined}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? "" : undefined}
      onKeyDown={onKeyDown}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: a td cannot sit in a span */}
      {/* biome-ignore lint/a11y/useFocusableInteractive: the row takes focus, as a grid's rows may */}
      <span role="gridcell" data-slot="tag-input-chip-cell" className={tagInputSlots.chipCell}>
        <span data-slot="tag-input-chip-label" className={tagInputSlots.chipLabel}>
          {tag}
        </span>
        {removable ? (
          <button
            type="button"
            data-slot="tag-input-chip-remove"
            className={tagInputSlots.chipRemove}
            tabIndex={-1}
            aria-label={removeLabel}
            disabled={disabled}
            // The input keeps focus; the click moves it back there anyway.
            onMouseDown={(event) => event.preventDefault()}
            onClick={onRemove}
          >
            {X}
          </button>
        ) : null}
      </span>
    </span>
  );
}

/**
 * A field of tags: chips and a text input in one Input-like field. Enter or a delimiter commits the
 * text as a tag, a paste of "a, b" adds both, Backspace in an empty input selects the last chip and
 * then removes it, and the arrow keys move between the chips. `ref` and the input's props reach the
 * text input; `className` and `style` go on the field.
 */
export function TagInput({
  value: controlled,
  defaultValue,
  onValueChange,
  delimiters = DELIMITERS,
  validate,
  maxTags,
  allowDuplicates = false,
  normalize = tidy,
  addOnBlur = true,
  onReject,
  name,
  disabled: disabledProp = false,
  readOnly = false,
  invalid: invalidProp = false,
  labels,
  size = "md",
  className,
  style,
  ref,
  onKeyDown,
  onBlur,
  onPaste,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TagInputProps): ReactElement {
  const [own, setOwn] = useState<readonly string[]>(defaultValue ?? []);
  const tags = controlled ?? own;
  const [draft, setDraft] = useState("");
  const [rejection, setRejection] = useState<TagInputRejection | null>(null);
  const [said, setSaid] = useState({ n: 0, text: "" });
  const [armed, setArmed] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputRefs = useMergedRefs(inputRef, ref);
  // Where focus goes once the tags have changed: a chip's index, or the input.
  const pending = useRef<number | "input" | null>(null);
  const errorId = useId();

  const flags = useFieldFlags(inputRef);
  const disabled = disabledProp || flags?.disabled === true;
  // Invalid by the props or a rejected tag; a Field's invalid comes on the input from Base UI.
  const marked =
    invalidProp || ariaInvalid === true || ariaInvalid === "true" || rejection !== null;
  const invalid = marked || flags?.invalid === true;
  // Armed once it has been valid, so a field invalid from the start does not shake on mount.
  useEffect(() => {
    if (flags && !invalid) setArmed(true);
  }, [flags, invalid]);

  const keys = keysOf(tags);
  const fresh = useFresh(keys);

  const text = {
    list: labels?.list ?? "Tags",
    remove: labels?.remove ?? ((tag: string) => `Remove ${tag}`),
    added: labels?.added ?? ((list: readonly string[]) => `${list.join(", ")} added`),
    removed: labels?.removed ?? ((tag: string) => `${tag} removed`),
    duplicate: labels?.duplicate ?? ((tag: string) => `${tag} is already added`),
    limit: labels?.limit ?? ((max: number) => `Up to ${max} tags`),
    invalid: labels?.invalid ?? ((tag: string) => `${tag} can't be added`),
  };

  const say = (words: string) => setSaid((prev) => ({ n: prev.n + 1, text: words }));
  const setTags = (next: string[], details: TagInputChangeDetails) => {
    if (controlled === undefined) setOwn(next);
    onValueChange?.(next, details);
  };
  const chips = () => [...(rootRef.current?.querySelectorAll<HTMLElement>(CHIPS) ?? [])];

  useLayoutEffect(() => {
    const target = pending.current;
    if (target === null) return;
    pending.current = null;
    if (target === "input") inputRef.current?.focus();
    else (chips()[target] ?? inputRef.current)?.focus();
  });

  const shakeTwin = (tag: string) => {
    const el = chips()[tags.indexOf(tag)];
    if (!el) return;
    el.removeAttribute("data-duplicate");
    void el.offsetWidth;
    el.setAttribute("data-duplicate", "");
    Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() =>
      el.removeAttribute("data-duplicate"),
    );
  };

  const split = splitter(delimiters);
  // Rejected tags go back in the input, one delimiter apart.
  const joiner = delimiters[0] === " " ? " " : `${delimiters[0] ?? ","} `;

  /** Adds what passes; puts rejected text back in the input, and returns it. */
  const commit = (texts: readonly string[]): string => {
    const result = merge(tags, texts, {
      normalize,
      validate,
      maxTags,
      allowDuplicates,
      limit: text.limit,
      invalid: text.invalid,
    });
    const rest = result.rest.join(joiner);
    setDraft(rest);
    if (result.added.length > 0) setTags(result.next, { reason: "add", tags: result.added });
    if (result.twin !== null) shakeTwin(result.twin);
    setRejection(result.rejection);
    if (result.rejection) {
      onReject?.(result.rejection);
      say(result.rejection.message);
      // Already invalid: the CSS will not start the shake again on its own.
      const root = rootRef.current;
      if (root?.hasAttribute("data-invalid") && root.hasAttribute(ARMED_ATTR)) {
        replay(root, "data-shake");
      }
    } else if (result.added.length > 0) say(text.added(result.added));
    else if (result.twin !== null) say(text.duplicate(result.twin));
    return rest;
  };

  const removeAt = (index: number, focus: number | "input" | null) => {
    const gone = tags[index];
    if (gone === undefined || disabled || readOnly) return;
    pending.current = focus;
    setTags(
      tags.filter((_, i) => i !== index),
      { reason: "remove", tags: [gone] },
    );
    setRejection(null);
    say(text.removed(gone));
  };

  const rtl = () =>
    rootRef.current ? getComputedStyle(rootRef.current).direction === "rtl" : false;

  const onInputKeyDown: NonNullable<BaseInput.Props["onKeyDown"]> = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || disabled) return;
    const input = event.currentTarget;
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    if (event.key === "Enter" || delimiters.includes(event.key)) {
      // An empty field lets Enter submit the form; a delimiter never types.
      if (event.key !== "Enter") event.preventDefault();
      if (readOnly || !normalize(draft)) return;
      event.preventDefault();
      commit(draft.split(split));
      return;
    }
    const back = rtl() ? "ArrowRight" : "ArrowLeft";
    if ((event.key === "Backspace" && draft === "") || (event.key === back && atStart)) {
      if (event.repeat && event.key === "Backspace") return;
      const last = chips().at(-1);
      if (!last) return;
      event.preventDefault();
      last.focus();
    }
  };

  const onChipKeyDown = (index: number) => (event: KeyboardEvent<HTMLSpanElement>) => {
    const list = chips();
    const [back, forth] = rtl() ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
    const focus = (i: number) => (list[i] ?? inputRef.current)?.focus();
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
        inputRef.current?.focus();
        return;
      case "Backspace":
      case "Delete": {
        event.preventDefault();
        // A held key removes one chip, not the row.
        if (event.repeat) return;
        const left = tags.length - 1;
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
          inputRef.current?.focus();
        }
    }
  };

  const onInputValueChange = (next: string) => {
    if (rejection) setRejection(null);
    const parts = next.split(split);
    // A delimiter that came without its key (a phone keyboard, autocorrect): commit up to it. Text
    // put back after a rejection already holds delimiters, so only a new one counts.
    if (parts.length > draft.split(split).length && !readOnly) {
      const last = parts.pop() ?? "";
      const rest = commit(parts);
      setDraft([rest, last].filter(Boolean).join(joiner));
      return;
    }
    setDraft(next);
  };

  const onInputPaste: NonNullable<BaseInput.Props["onPaste"]> = (event) => {
    onPaste?.(event);
    if (event.defaultPrevented || readOnly || disabled) return;
    const pasted = event.clipboardData.getData("text");
    if (!split.test(pasted)) return;
    event.preventDefault();
    const input = event.currentTarget;
    const start = input.selectionStart ?? draft.length;
    const end = input.selectionEnd ?? draft.length;
    commit(`${draft.slice(0, start)}${pasted}${draft.slice(end)}`.split(split));
  };

  const onInputBlur: NonNullable<BaseInput.Props["onBlur"]> = (event) => {
    onBlur?.(event);
    const into = event.relatedTarget as Node | null;
    if (!addOnBlur || readOnly || disabled || rootRef.current?.contains(into)) return;
    if (normalize(draft)) commit(draft.split(split));
  };

  // A press on the field's own space, not a chip, puts the caret in the input.
  const onRootPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || disabled) return;
    event.preventDefault();
    inputRef.current?.focus();
  };

  const described = [describedBy, rejection ? errorId : undefined].filter(Boolean).join(" ");

  return (
    <>
      {/* A grid of one column: a row per chip, so its remove button stays reachable, then the input's. */}
      {/* biome-ignore lint/a11y/useSemanticElements: a table cannot wrap chips into rows of the field */}
      <div
        ref={rootRef}
        role="grid"
        aria-label={text.list}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        data-slot="tag-input"
        className={cn(tagInputVariants({ size }), className)}
        style={style}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-armed={armed ? "" : undefined}
        onPointerDown={onRootPointerDown}
      >
        {keys.map((key, index) => {
          const tag = tagOfKey(key);
          return (
            <Chip
              key={key}
              tag={tag}
              entering={fresh.has(key)}
              removable={!readOnly}
              disabled={disabled}
              removeLabel={text.remove(tag)}
              onKeyDown={disabled ? undefined : onChipKeyDown(index)}
              onRemove={() => removeAt(index, "input")}
            />
          );
        })}
        {/* The last row: the text input, with the submitted tags and the announcements. */}
        {/* biome-ignore lint/a11y/useSemanticElements: a tr cannot wrap with the chips in the field's rows */}
        {/* biome-ignore lint/a11y/useFocusableInteractive: the input in it takes focus */}
        <span role="row" data-slot="tag-input-entry" className={tagInputSlots.entry}>
          {/* biome-ignore lint/a11y/useSemanticElements: a td cannot sit in a span */}
          {/* biome-ignore lint/a11y/useFocusableInteractive: the input in it takes focus */}
          <span
            role="gridcell"
            data-slot="tag-input-entry-cell"
            className={tagInputSlots.entryCell}
          >
            <BaseInput
              data-slot="tag-input-input"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              {...props}
              ref={inputRefs}
              className={tagInputSlots.input}
              value={draft}
              onValueChange={onInputValueChange}
              onKeyDown={onInputKeyDown}
              onPaste={onInputPaste}
              onBlur={onInputBlur}
              disabled={disabledProp || undefined}
              readOnly={readOnly || undefined}
              aria-invalid={marked || undefined}
              aria-describedby={described || undefined}
            />
            {name
              ? tags.map((tag, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: twins share a tag; the order is the key
                  <input key={i} type="hidden" name={name} value={tag} disabled={disabled} />
                ))
              : null}
            <span role="status" data-slot="tag-input-status" className={tagInputSlots.status}>
              {said.text ? <span key={said.n}>{said.text}</span> : null}
            </span>
          </span>
        </span>
      </div>
      {rejection ? (
        <p id={errorId} data-slot="tag-input-error" className={tagInputSlots.error}>
          {rejection.message}
        </p>
      ) : null}
    </>
  );
}

export declare namespace TagInput {
  type Props = TagInputProps;
  type Labels = TagInputLabels;
  type ChangeDetails = TagInputChangeDetails;
  type Rejection = TagInputRejection;
}
