// Generated from components/numpad by scripts/build-tailwind.ts; do not edit.
/** The decimal separator a locale writes. */
export function decimalSymbol(locale: string): string {
  const parts = new Intl.NumberFormat(locale).formatToParts(1.5);
  return parts.find((part) => part.type === "decimal")?.value ?? ".";
}

/**
 * A value as the locale writes it. A fraction keeps what was typed: "12." shows its separator, and
 * "1.50" both digits.
 */
export function formatValue(
  value: string,
  locale: string,
  format?: Intl.NumberFormatOptions | undefined,
): string {
  const number = Number(value);
  if (value === "" || !Number.isFinite(number)) return value;
  const point = value.indexOf(".");
  if (point < 0) return new Intl.NumberFormat(locale, format).format(number);
  const typed = value.length - point - 1;
  const parts = new Intl.NumberFormat(locale, {
    ...format,
    minimumFractionDigits: typed,
    maximumFractionDigits: typed,
  }).formatToParts(number);
  if (typed === 0) {
    // After the last digit, so a currency written after the number stays last.
    const last = parts.findLastIndex((part) => part.type === "integer");
    parts.splice(last + 1, 0, { type: "decimal", value: decimalSymbol(locale) });
  }
  return parts.map((part) => part.value).join("");
}
