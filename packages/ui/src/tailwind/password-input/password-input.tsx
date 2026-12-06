// Generated from components/password-input by scripts/build-tailwind.ts; do not edit.
"use client";

import {
  type ComponentPropsWithRef,
  type CSSProperties,
  Fragment,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { useBeforePaint } from "../lib/use-before-paint";
import { IconButton } from "../button/button";
import { IconMorph } from "../icon-morph/icon-morph";
import { Input, type InputProps } from "../input/input";
import { MeterLabel, MeterRoot, type MeterRootProps, MeterTrack, MeterValue } from "../meter/meter";
import type { MeterTone } from "../meter/meter-variants";
import {
  type PasswordInputSize,
  passwordInputSlots,
  passwordInputVariants,
} from "./password-input-variants";
import type { PasswordRequirement } from "./password-rules";

/** A Lucide icon's frame (ISC): a 24px grid, 2px round strokes in the text color. */
function Glyph({ children, className }: { children: ReactNode; className?: string }): ReactElement {
  return (
    <svg
      className={className}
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

// Lucide icons (ISC): eye and eye-off.
const EYE = (
  <Glyph key="eye">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <circle cx="12" cy="12" r="3" />
  </Glyph>
);
const EYE_OFF = (
  <Glyph key="eye-off">
    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
    <path d="m2 2 20 20" />
  </Glyph>
);

/** What in the input's `style` also sizes the root: custom properties and font size. */
function forRoot(style: InputProps["style"]): CSSProperties | undefined {
  if (typeof style !== "object") return undefined;
  return Object.fromEntries(
    Object.entries(style).filter(([key]) => key.startsWith("--") || key === "fontSize"),
  );
}

/** A press on the toggle leaves the focus, and so the caret, in the input. */
const keepFocus = (event: MouseEvent<HTMLButtonElement>) => event.preventDefault();

/**
 * Whether the input is disabled or read-only, read from the element: a disabled Field disables it
 * through Base UI without the prop, and the toggle follows it either way.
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

export interface PasswordInputLabels {
  /** The toggle's name; `aria-pressed` says whether the password shows. @default "Show password" */
  show?: string | undefined;
}

export interface PasswordInputProps extends Omit<InputProps, "type" | "endIcon"> {
  /** Whether the password shows as text; with `onRevealedChange`, controls it. */
  revealed?: boolean | undefined;
  /** Whether it starts shown, when uncontrolled. @default false */
  defaultRevealed?: boolean | undefined;
  /** After the toggle is pressed, with the state it asks for. */
  onRevealedChange?: ((revealed: boolean) => void) | undefined;
  /**
   * The value is on its way (fetched before it is shown): the toggle shows a spinner and ignores
   * presses, but keeps focus.
   */
  revealPending?: boolean | undefined;
  /** The toggle's name, for translation. */
  labels?: PasswordInputLabels | undefined;
}

/**
 * A password field: an Input with a toggle over its end that shows the password as text and hides
 * it again. A press on the toggle keeps the focus and the caret in the input. Give it an
 * `autoComplete` (`current-password` or `new-password`) so password managers fill it right.
 * `ref`, `className`, `style`, and every other prop reach the input.
 */
export function PasswordInput({
  "data-size": outerSize,
  size = outerSize ?? "md",
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  revealPending,
  labels,
  className,
  style,
  disabled,
  ref,
  ...props
}: PasswordInputProps): ReactElement {
  const [own, setOwn] = useState(defaultRevealed);
  const revealed = revealedProp ?? own;
  const input = useRef<HTMLInputElement | null>(null);
  const merged = useMergedRefs(input, ref);
  const locked = useLocked(input, disabled, undefined);
  // The selection to put back once the type has changed, when the input had the focus.
  const caret = useRef<[number, number, "forward" | "backward" | "none"] | null>(null);

  useBeforePaint(() => {
    const el = input.current;
    const saved = caret.current;
    caret.current = null;
    if (el && saved && document.activeElement === el) el.setSelectionRange(...saved);
  }, [revealed]);

  const toggle = () => {
    const el = input.current;
    if (el && document.activeElement === el && el.selectionStart !== null) {
      caret.current = [
        el.selectionStart,
        el.selectionEnd ?? el.selectionStart,
        el.selectionDirection ?? "none",
      ];
    }
    const next = !revealed;
    if (revealedProp === undefined) setOwn(next);
    onRevealedChange?.(next);
  };

  return (
    <span
      data-slot="password-input"
      data-size={size}
      data-revealed={revealed ? "" : undefined}
      className={passwordInputVariants({ size })}
      style={forRoot(style)}
    >
      <Input
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        {...props}
        ref={merged}
        size={size}
        type={revealed ? "text" : "password"}
        disabled={disabled}
        className={cn(passwordInputSlots.input, className)}
        style={style}
      />
      <IconButton
        data-slot="password-input-toggle"
        className={passwordInputSlots.toggle}
        size={size}
        aria-label={labels?.show ?? "Show password"}
        aria-pressed={revealed}
        icon={<IconMorph>{revealed ? EYE_OFF : EYE}</IconMorph>}
        disabled={locked.disabled}
        loading={revealPending}
        onMouseDown={keepFocus}
        onClick={toggle}
      />
    </span>
  );
}

export declare namespace PasswordInput {
  type Props = PasswordInputProps;
  type State = Input.State;
  type ChangeEventDetails = Input.ChangeEventDetails;
}

/** A level from 0 (very weak) to 4 (strong), as a password scorer such as zxcvbn gives it. */
export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

export type PasswordStrengthLevel = "very-weak" | "weak" | "fair" | "good" | "strong";

const LEVELS: readonly PasswordStrengthLevel[] = ["very-weak", "weak", "fair", "good", "strong"];

const TONES: Record<PasswordStrengthLevel, MeterTone> = {
  "very-weak": "critical",
  weak: "critical",
  fair: "warning",
  good: "good",
  strong: "good",
};

export interface PasswordStrengthLabels {
  /** The meter's name. @default "Password strength" */
  name?: string | undefined;
  /** @default "Very weak" */
  veryWeak?: string | undefined;
  /** @default "Weak" */
  weak?: string | undefined;
  /** @default "Fair" */
  fair?: string | undefined;
  /** @default "Good" */
  good?: string | undefined;
  /** @default "Strong" */
  strong?: string | undefined;
}

const WORDS: Record<PasswordStrengthLevel, keyof PasswordStrengthLabels> = {
  "very-weak": "veryWeak",
  weak: "weak",
  fair: "fair",
  good: "good",
  strong: "strong",
};

const ENGLISH: Required<PasswordStrengthLabels> = {
  name: "Password strength",
  veryWeak: "Very weak",
  weak: "Weak",
  fair: "Fair",
  good: "Good",
  strong: "Strong",
};

export interface PasswordStrengthProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "children"> {
  className?: string | undefined;
  /**
   * How strong the password is, from your own scorer: 0 to 4, or the level's name. `null` while
   * there is no password: the bar is empty and no level shows.
   */
  strength: PasswordStrengthScore | PasswordStrengthLevel | null;
  /** The meter's name and the levels' words, for translation. */
  labels?: PasswordStrengthLabels | undefined;
  /** The Meter's size. @default "sm" */
  size?: MeterRootProps["size"];
}

/**
 * How strong a password is: a Meter that fills a fifth per level, critical for very weak and
 * weak, warning for fair, and good for good and strong, with the level's word beside its name. A
 * status region says each new level. It scores nothing itself: pass the level your scorer gives,
 * ideally the same one the server checks.
 */
export function PasswordStrength({
  strength,
  labels,
  size = "sm",
  className,
  ...props
}: PasswordStrengthProps): ReactElement {
  const level =
    strength === null ? null : typeof strength === "number" ? LEVELS[strength] : strength;
  const word = level ? (labels?.[WORDS[level]] ?? ENGLISH[WORDS[level]]) : "";
  return (
    <div
      data-slot="password-strength"
      {...props}
      className={cn(passwordInputSlots.strength, className)}
      data-level={level ?? undefined}
    >
      <MeterRoot
        size={size}
        tone={level ? TONES[level] : "accent"}
        value={level ? LEVELS.indexOf(level) + 1 : 0}
        min={0}
        max={LEVELS.length}
        aria-valuetext={word || undefined}
      >
        <MeterLabel>{labels?.name ?? ENGLISH.name}</MeterLabel>
        <MeterValue>{() => word}</MeterValue>
        <MeterTrack />
      </MeterRoot>
      <span
        data-slot="password-strength-status"
        role="status"
        className={passwordInputSlots.status}
      >
        {word}
      </span>
    </div>
  );
}

export declare namespace PasswordStrength {
  type Props = PasswordStrengthProps;
}

// Lucide icons (ISC): circle, and circle-check for a rule that is met.
const CIRCLE = <circle cx="12" cy="12" r="10" />;
const CHECK = (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </>
);

export interface PasswordRequirementsLabels {
  /** The list's name. @default "Password requirements" */
  name?: string | undefined;
  /** Said after a rule that is met. @default "met" */
  met?: string | undefined;
  /** Said after a rule that is not met. @default "not met" */
  unmet?: string | undefined;
}

export interface PasswordRequirementsProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "children"> {
  className?: string | undefined;
  /** The password, as the field holds it. */
  value: string;
  /** The rules, in the order they show: `passwordRules()` gives the five common ones. */
  requirements: readonly PasswordRequirement[];
  /**
   * Unmet rules turn critical, for after the field is left or a submit fails. An empty password
   * keeps every rule neutral either way: saying it is required is the Field's error.
   */
  invalid?: boolean | undefined;
  /** The list's name and the words said after each rule, for translation. */
  labels?: PasswordRequirementsLabels | undefined;
}

interface Flip {
  id: string;
  met: boolean;
}

interface Heard {
  /** Each rule's result when last seen, by id. */
  met: Record<string, boolean>;
  /** The rules that changed then, which the status says. */
  flips: Flip[];
}

const sameResults = (a: Record<string, boolean>, b: Record<string, boolean>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
};

/**
 * A checklist of the rules a new password must meet, each with a circle that turns into a check
 * once it is met. While the password is empty every rule is neutral. A polite status region says
 * only the rules that change, not every keystroke. It checks nothing on submit: check the same
 * rules in the Field's `validate` and on the server.
 */
export function PasswordRequirements({
  value,
  requirements,
  invalid,
  labels,
  className,
  ...props
}: PasswordRequirementsProps): ReactElement {
  const empty = value === "";
  const met = Object.fromEntries(
    requirements.map((rule) => [rule.id, !empty && rule.test(value)] as const),
  );
  const [heard, setHeard] = useState<Heard>({ met, flips: [] });
  if (!sameResults(heard.met, met)) {
    // Clearing the field turns every rule neutral without a word; otherwise each rule that was
    // there before and changed is said.
    const flips = empty
      ? []
      : requirements
          .filter((rule) => rule.id in heard.met && heard.met[rule.id] !== met[rule.id])
          .map((rule) => ({ id: rule.id, met: !!met[rule.id] }));
    setHeard({ met, flips });
  }
  const metWord = labels?.met ?? "met";
  const unmetWord = labels?.unmet ?? "not met";
  const labelOf = (id: string) => requirements.find((rule) => rule.id === id)?.label;

  return (
    <div
      data-slot="password-requirements"
      {...props}
      className={cn(passwordInputSlots.requirements, className)}
    >
      <ul
        // biome-ignore lint/a11y/noRedundantRoles: with list-style none, Safari drops the list role unless it is set
        role="list"
        aria-label={labels?.name ?? "Password requirements"}
        className={passwordInputSlots.requirementList}
      >
        {requirements.map((rule) => {
          const ok = !!met[rule.id];
          return (
            <li
              key={rule.id}
              data-slot="password-requirement"
              className={passwordInputSlots.requirement}
              data-met={ok ? "" : undefined}
              data-invalid={invalid && !ok && !empty ? "" : undefined}
            >
              <span className={passwordInputSlots.requirementIcon} aria-hidden="true">
                <Glyph className={passwordInputSlots.requirementCircle}>{CIRCLE}</Glyph>
                <Glyph className={passwordInputSlots.requirementCheck}>{CHECK}</Glyph>
              </span>
              <span className={passwordInputSlots.requirementLabel}>{rule.label}</span>
              <span className={passwordInputSlots.requirementState}>
                , {ok ? metWord : unmetWord}
              </span>
            </li>
          );
        })}
      </ul>
      <span
        data-slot="password-requirements-status"
        role="status"
        className={passwordInputSlots.status}
      >
        {heard.flips.map((flip, i) => (
          <Fragment key={flip.id}>
            {i > 0 && ". "}
            {labelOf(flip.id)}, {flip.met ? metWord : unmetWord}
          </Fragment>
        ))}
      </span>
    </div>
  );
}

export declare namespace PasswordRequirements {
  type Props = PasswordRequirementsProps;
}

export type { PasswordInputSize };
