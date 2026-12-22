// Generated from components/numpad by scripts/build-tailwind.ts; do not edit.
// The value rules, as pure functions. A value is a string of digits with "." as its decimal point,
// whatever the locale: "", "0", "1500", "12.", "1.5".

export type NumpadAction =
  | { type: "digit"; digits: string }
  | { type: "decimal" }
  | { type: "delete" }
  | { type: "clear" };

export interface NumpadRules {
  maxLength?: number | undefined;
  allowLeadingZeros: boolean;
  maxFractionDigits: number;
}

/** The digits of a value: the decimal point does not count. */
export const digitCount = (value: string): number => value.length - (value.includes(".") ? 1 : 0);

/** The value after an action, or the same value when the action adds nothing. */
export function applyAction(value: string, action: NumpadAction, rules: NumpadRules): string {
  const { maxLength, allowLeadingZeros, maxFractionDigits } = rules;
  const full = (digits: number) => maxLength !== undefined && digits > maxLength;
  if (action.type === "clear") return "";
  if (action.type === "delete") return value.slice(0, -1);
  if (action.type === "decimal") {
    if (value.includes(".") || maxFractionDigits <= 0) return value;
    const next = `${value || "0"}.`;
    // No room for a digit after it.
    return full(digitCount(next) + 1) ? value : next;
  }
  let next = value + action.digits;
  // An amount has no leading zeros: "0" then "7" is "7", and "000" on nothing is "0".
  if (!allowLeadingZeros) next = next.replace(/^0+(?=\d)/, "");
  const point = next.indexOf(".");
  if (point >= 0 && next.length - point - 1 > maxFractionDigits) return value;
  // A multi-digit key that would pass the limit adds nothing.
  return full(digitCount(next)) ? value : next;
}
