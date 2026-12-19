// Generated from components/tag-input by scripts/build-tailwind.ts; do not edit.
import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import type { TagInputChangeDetails } from "./tag-input";

/** Field state that Base UI puts on the input (invalid, disabled), read and watched. */
function useFieldFlags(input: RefObject<HTMLInputElement | null>) {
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
export function useFresh(keys: string[]): ReadonlySet<string> {
  const [prev, setPrev] = useState(keys);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  if (prev !== keys && prev.join("\u0000") !== keys.join("\u0000")) {
    const before = new Set(prev);
    setPrev(keys);
    setFresh(new Set(keys.filter((key) => !before.has(key))));
  }
  return fresh;
}

/** The tags: the ones given when controlled, its own otherwise; `set` tells the app either way. */
export function useTagList(
  controlled: readonly string[] | undefined,
  defaultValue: readonly string[] | undefined,
  onValueChange: ((value: string[], details: TagInputChangeDetails) => void) | undefined,
): [readonly string[], (next: string[], details: TagInputChangeDetails) => void] {
  const [own, setOwn] = useState<readonly string[]>(defaultValue ?? []);
  const set = (next: string[], details: TagInputChangeDetails) => {
    if (controlled === undefined) setOwn(next);
    onValueChange?.(next, details);
  };
  return [controlled ?? own, set];
}

/** The words a screen reader gets; each call is a new node, so the same words read again. */
export function useAnnouncer(): [{ n: number; text: string }, (words: string) => void] {
  const [said, setSaid] = useState({ n: 0, text: "" });
  const say = (words: string) => setSaid((prev) => ({ n: prev.n + 1, text: words }));
  return [said, say];
}

interface FieldState {
  disabled: boolean;
  /** Invalid by the props or a rejected tag (a Field's invalid comes on the input from Base UI). */
  marked: boolean;
  invalid: boolean;
  armed: boolean;
}

interface FieldStateOptions {
  disabled: boolean;
  invalid: boolean;
  ariaInvalid: boolean | "true" | "false" | "grammar" | "spelling" | undefined;
  /** A tag was rejected. */
  rejected: boolean;
}

/**
 * Disabled and invalid as the props, a Field around it, and a rejected tag say. `armed` once it has
 * been valid, so a field invalid from the start does not shake on mount.
 */
export function useFieldState(
  input: RefObject<HTMLInputElement | null>,
  { disabled, invalid, ariaInvalid, rejected }: FieldStateOptions,
): FieldState {
  const flags = useFieldFlags(input);
  // A Field's invalid comes on the input from Base UI, so it is not `marked`.
  const marked = invalid || ariaInvalid === true || ariaInvalid === "true" || rejected;
  const isInvalid = marked || flags?.invalid === true;
  const [armed, setArmed] = useState(false);
  if (flags && !isInvalid && !armed) setArmed(true);
  return {
    disabled: disabled || flags?.disabled === true,
    marked,
    invalid: isInvalid,
    armed,
  };
}

const CHIPS = ':scope > [data-slot="tag-input-chip"]';

/** The chips, read from the DOM; `pending` is where focus goes once the tags have changed. */
export function useChips(
  root: RefObject<HTMLDivElement | null>,
  input: RefObject<HTMLInputElement | null>,
): { chips: () => HTMLElement[]; pending: RefObject<number | "input" | null> } {
  const pending = useRef<number | "input" | null>(null);
  const chips = () => [...(root.current?.querySelectorAll<HTMLElement>(CHIPS) ?? [])];
  useLayoutEffect(() => {
    const target = pending.current;
    if (target === null) return;
    pending.current = null;
    if (target === "input") input.current?.focus();
    else (chips()[target] ?? input.current)?.focus();
  });
  return { chips, pending };
}
