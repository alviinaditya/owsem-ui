// Generated from components/search-input by scripts/build-tailwind.ts; do not edit.
"use client";

import {
  type CSSProperties,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { useBeforePaint } from "../lib/use-before-paint";
import { IconButton } from "../button/button";
import { Input, type InputProps } from "../input/input";
import { Kbd } from "../kbd/kbd";
import {
  type SearchInputSize,
  searchInputSlots,
  searchInputVariants,
} from "./search-input-variants";

/** A Lucide icon's frame (ISC): a 24px grid, 2px round strokes in the text color. */
function Glyph({ children }: { children: ReactNode }): ReactElement {
  return (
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
      {children}
    </svg>
  );
}

// Lucide icons (ISC): search and x.
const SEARCH = (
  <Glyph>
    <path d="m21 21-4.34-4.34" />
    <circle cx="11" cy="11" r="8" />
  </Glyph>
);
const X = (
  <Glyph>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Glyph>
);

/** What in the input's `style` also sizes the root: custom properties and font size. */
function forRoot(style: InputProps["style"]): CSSProperties | undefined {
  if (typeof style !== "object") return undefined;
  return Object.fromEntries(
    Object.entries(style).filter(([key]) => key.startsWith("--") || key === "fontSize"),
  );
}

/** A press on the clear button leaves the focus in the input. */
const keepFocus = (event: MouseEvent<HTMLButtonElement>) => event.preventDefault();

/**
 * Empties the input as typing would: React and Base UI see an input event, so `onValueChange`
 * fires with its details, a Field updates, and a controlled value follows only if its owner sets it.
 */
function empty(input: HTMLInputElement): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Whether the input is disabled or read-only, read from the element: a disabled Field disables it
 * through Base UI without the prop, and the end button follows it either way.
 */
function useLocked(
  input: { current: HTMLInputElement | null },
  disabled: boolean | undefined,
  readOnly: boolean | undefined,
): { disabled: boolean; readOnly: boolean } {
  const [locked, setLocked] = useState({ disabled: !!disabled, readOnly: !!readOnly });
  useBeforePaint(() => {
    const el = input.current;
    if (!el) return;
    const read = () =>
      setLocked((was) =>
        was.disabled === el.disabled && was.readOnly === el.readOnly
          ? was
          : { disabled: el.disabled, readOnly: el.readOnly },
      );
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: ["disabled", "readonly"] });
    return () => watch.disconnect();
  }, [input]);
  return locked;
}

export interface SearchInputLabels {
  /** The clear button's name. @default "Clear search" */
  clear?: string | undefined;
}

export interface SearchInputProps extends Omit<InputProps, "type" | "endIcon"> {
  /**
   * The icon at the start. @default Lucide's search icon. `null` shows none.
   */
  startIcon?: ReactNode;
  /**
   * A shortcut that focuses it, drawn in a Kbd at the end while it is empty (`⌘K`, `/`). It is
   * only a hint, hidden from assistive tech: name the keys with `aria-keyshortcuts` too.
   */
  shortcut?: ReactNode;
  /** The clear button's name, for translation. */
  labels?: SearchInputLabels | undefined;
}

/**
 * A search field: an Input of type `search` with a search icon at its start. While it has text a
 * button at its end clears it, and so does Escape; the focus stays in it. While it is empty the
 * end can show its shortcut. Controlled with `value` and `onValueChange`, or not. `ref`,
 * `className`, `style`, and every other prop reach the input.
 */
export function SearchInput({
  "data-size": outerSize,
  size = outerSize ?? "md",
  startIcon = SEARCH,
  shortcut,
  labels,
  value,
  defaultValue,
  onValueChange,
  onKeyDown,
  disabled,
  readOnly,
  className,
  style,
  ref,
  ...props
}: SearchInputProps): ReactElement {
  const root = useRef<HTMLSpanElement | null>(null);
  const hint = useRef<HTMLSpanElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const merged = useMergedRefs(input, ref);
  // Whether it has text, kept for an uncontrolled input; a controlled one reads its value.
  const [typed, setTyped] = useState(() => String(defaultValue ?? "") !== "");
  const filled = value === undefined ? typed : String(value) !== "";
  const locked = useLocked(input, disabled, readOnly);
  const clearable = filled && !locked.disabled && !locked.readOnly;
  const hinted = shortcut != null && !filled && !locked.disabled;

  // The text stops before the hint, however wide its keys are.
  useBeforePaint(() => {
    const el = root.current;
    const end = hint.current;
    if (!hinted || !el || !end) return;
    const fit = () => el.style.setProperty("--_end", `${end.offsetWidth}px`);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(end);
    return () => {
      watch.disconnect();
      el.style.removeProperty("--_end");
    };
  }, [hinted]);

  // A form's reset puts back the default value without an input event, after its reset event.
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const reset = () => setTimeout(() => setTyped((input.current?.value ?? "") !== ""));
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);

  const clear = () => {
    const el = input.current;
    if (!el || el.disabled || el.readOnly) return;
    empty(el);
    el.focus();
  };

  return (
    <span
      ref={root}
      data-slot="search-input"
      data-size={size}
      data-filled={filled ? "" : undefined}
      className={searchInputVariants({ size })}
      style={forRoot(style)}
    >
      <Input
        {...props}
        ref={merged}
        size={size}
        type="search"
        startIcon={startIcon}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        className={cn(searchInputSlots.input, className)}
        style={style}
        onValueChange={(next, details) => {
          setTyped(next !== "");
          onValueChange?.(next, details);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // Escape empties it first; once it is empty, Escape reaches a dialog around it.
          if (
            event.key !== "Escape" ||
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            !clearable
          ) {
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          clear();
        }}
      />
      {clearable ? (
        <IconButton
          data-slot="search-input-clear"
          className={searchInputSlots.clear}
          size={size}
          aria-label={labels?.clear ?? "Clear search"}
          icon={X}
          onMouseDown={keepFocus}
          onClick={clear}
        />
      ) : null}
      {hinted ? (
        <span
          ref={hint}
          data-slot="search-input-hint"
          aria-hidden="true"
          className={searchInputSlots.hint}
        >
          <Kbd>{shortcut}</Kbd>
        </span>
      ) : null}
    </span>
  );
}

export declare namespace SearchInput {
  type Props = SearchInputProps;
  type State = Input.State;
  type ChangeEventDetails = Input.ChangeEventDetails;
}

export type { SearchInputSize };
