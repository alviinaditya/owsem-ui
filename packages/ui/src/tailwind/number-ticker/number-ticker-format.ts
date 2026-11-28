// Generated from components/number-ticker by scripts/build-tailwind.ts; do not edit.
// Pure helpers of Number Ticker: how a number splits into slots, and how far a digit turns.

/** One slot of the formatted number: a digit that rolls, or text that crossfades. */
export interface Token {
  /** Identity across values: a digit by its power of ten, other text by its type and place. */
  key: string;
  text: string;
  /** The digit's value, 0 to 9; null for text. */
  digit: number | null;
  /** The power of ten a digit stands for (2 for hundreds, -1 for tenths). */
  exp: number;
  /** How many digits stand to its right: 0 for the last one. */
  rank: number;
  /** Whether it reads left to right in any page: digits and their separators. */
  numeric: boolean;
}

export interface Formatted {
  /** The glyph of each digit, 0 to 9, in the locale's numbering system. */
  glyphs: string[];
  text: string;
  tokens: Token[];
}

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(locale: string | undefined, options: Intl.NumberFormatOptions) {
  const key = JSON.stringify([locale ?? null, options]);
  let nf = formatters.get(key);
  if (!nf) {
    nf = new Intl.NumberFormat(locale, options);
    formatters.set(key, nf);
  }
  return nf;
}

const NUMERIC = new Set(["integer", "group", "decimal", "fraction"]);

/** Splits `value`, formatted as Intl would, into slots. */
export function format(
  value: number,
  locale?: string | undefined,
  options?: Intl.NumberFormatOptions | undefined,
): Formatted {
  const opts = options ?? {};
  const glyphFormat = formatter(locale, {
    useGrouping: false,
    numberingSystem: opts.numberingSystem,
  });
  const glyphs = Array.from({ length: 10 }, (_, digit) => glyphFormat.format(digit));
  const parts = formatter(locale, opts).formatToParts(value);

  const integers = parts
    .filter((part) => part.type === "integer")
    .reduce((sum, part) => sum + Array.from(part.value).length, 0);
  const tokens: Token[] = [];
  let integer = 0;
  let fraction = 0;
  for (const part of parts) {
    if (part.type === "integer" || part.type === "fraction") {
      for (const char of Array.from(part.value)) {
        const digit = glyphs.indexOf(char);
        if (digit < 0) {
          tokens.push({ key: part.type, text: char, digit: null, exp: 0, rank: 0, numeric: true });
          continue;
        }
        const exp = part.type === "integer" ? integers - 1 - integer++ : -++fraction;
        tokens.push({ key: `d${exp}`, text: char, digit, exp, rank: 0, numeric: true });
      }
    } else {
      // A whole part (a currency sign) is one slot, so its letters crossfade together.
      const numeric = NUMERIC.has(part.type);
      tokens.push({ key: part.type, text: part.value, digit: null, exp: 0, rank: 0, numeric });
    }
  }

  // Text keeps its place by type and count from the right, so a separator that appears or goes
  // does not shift the others.
  const seen = new Map<string, number>();
  let rank = 0;
  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i] as Token;
    if (token.digit === null) {
      const n = seen.get(token.key) ?? 0;
      seen.set(token.key, n + 1);
      token.key = `${token.key}:${n}`;
    } else token.rank = rank++;
  }

  return { glyphs, text: tokens.map((token) => token.text).join(""), tokens };
}

/** The most extra laps a digit turns on a big jump. */
export const MAX_LAPS = 2;

/**
 * Extra laps for a digit worth 10^exp on a jump of `delta`: none until the jump is a hundred
 * times the digit's place, then one, then two. The lower the digit, the more it turns.
 */
export function lapsFor(exp: number, delta: number): number {
  if (!Number.isFinite(delta) || delta <= 0) return 0;
  const laps = Math.floor(Math.log10(delta / 10 ** exp)) - 1;
  return Math.max(0, Math.min(MAX_LAPS, laps));
}

/** Fraction digits worth showing while counting between two values, so no step shows more. */
export function decimalsFor(
  from: number,
  to: number,
  locale?: string | undefined,
  options?: Intl.NumberFormatOptions | undefined,
): number {
  const own = (x: number) => {
    const text = String(x);
    if (text.includes("e-")) return Math.min(20, Number.parseInt(text.split("e-")[1] ?? "0", 10));
    const dot = text.indexOf(".");
    return dot < 0 ? 0 : text.length - dot - 1;
  };
  const resolved = formatter(locale, options ?? {}).resolvedOptions();
  const wanted = Math.max(own(from), own(to), resolved.minimumFractionDigits ?? 0);
  return Math.min(resolved.maximumFractionDigits ?? 20, wanted);
}

export const mod10 = (n: number): number => ((n % 10) + 10) % 10;
