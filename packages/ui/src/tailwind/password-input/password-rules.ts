// Generated from components/password-input by scripts/build-tailwind.ts; do not edit.
// No "use client": the rules check a password on the server too, in a form action.
import type { ReactNode } from "react";

/** One rule a password must meet, shown as a row of `PasswordRequirements`. */
export interface PasswordRequirement {
  /** Unique in its list; the row's React key. */
  id: string;
  /** What the rule asks, as the row shows it. */
  label: ReactNode;
  /** Whether a password meets it. */
  test: (value: string) => boolean;
}

export interface PasswordRulesLabels {
  /** @default (min) => `At least ${min} characters` */
  minLength?: ReactNode | ((min: number) => ReactNode);
  /** @default "Contains an uppercase letter" */
  uppercase?: ReactNode;
  /** @default "Contains a lowercase letter" */
  lowercase?: ReactNode;
  /** @default "At least 1 number" */
  number?: ReactNode;
  /** @default "At least 1 symbol" */
  symbol?: ReactNode;
}

export interface PasswordRulesOptions {
  /** The fewest characters, counted as the person sees them (code points). @default 8 */
  minLength?: number | undefined;
  /** Each rule's words, for translation. */
  labels?: PasswordRulesLabels | undefined;
}

/**
 * The five common rules, in this order: `min-length`, `uppercase`, `lowercase`, `number`, and
 * `symbol`. Letters and digits are Unicode's, so `É` is uppercase and `٣` a number; a symbol is any
 * character that is not a letter, a number, or a space. Pass the list to `PasswordRequirements`,
 * and check the same list in a Field's `validate` or on the server with `meetsPasswordRules`.
 */
export function passwordRules({
  minLength = 8,
  labels,
}: PasswordRulesOptions = {}): PasswordRequirement[] {
  const min = labels?.minLength;
  return [
    {
      id: "min-length",
      label:
        typeof min === "function" ? min(minLength) : (min ?? `At least ${minLength} characters`),
      test: (value) => [...value].length >= minLength,
    },
    {
      id: "uppercase",
      label: labels?.uppercase ?? "Contains an uppercase letter",
      test: (value) => /\p{Lu}/u.test(value),
    },
    {
      id: "lowercase",
      label: labels?.lowercase ?? "Contains a lowercase letter",
      test: (value) => /\p{Ll}/u.test(value),
    },
    {
      id: "number",
      label: labels?.number ?? "At least 1 number",
      test: (value) => /\p{N}/u.test(value),
    },
    {
      id: "symbol",
      label: labels?.symbol ?? "At least 1 symbol",
      test: (value) => /[^\p{L}\p{N}\s]/u.test(value),
    },
  ];
}

/** Whether a password meets every rule in the list. */
export function meetsPasswordRules(
  value: string,
  requirements: readonly PasswordRequirement[],
): boolean {
  return requirements.every((rule) => rule.test(value));
}
