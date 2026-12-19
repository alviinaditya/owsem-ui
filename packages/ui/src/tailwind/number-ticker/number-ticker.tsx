// Generated from components/number-ticker by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";
import { decimalsFor, format, lapsFor, mod10, type Token } from "./number-ticker-format";
import { numberTickerSlots } from "./number-ticker-variants";

export interface NumberTickerProps
  extends Omit<useRender.ComponentProps<"span">, "className" | "children"> {
  className?: string | undefined;
  /** The number to show. */
  value: number;
  /**
   * How to format it, as `Intl.NumberFormat` options. Digits roll; every other part (a currency
   * sign, separators, a minus, a percent sign, a compact suffix) is text that crossfades.
   */
  format?: Intl.NumberFormatOptions | undefined;
  /** The locale to format in. Set it on a server-rendered page, so the server and browser agree. */
  locale?: string | undefined;
  /**
   * `"roll"` turns each digit to its new value. `"count"` runs the number up or down through the
   * values in between, as a stat does.
   * @default "roll"
   */
  mode?: "roll" | "count" | undefined;
  /**
   * The number to start from when first shown, for a count-up on mount. Without it the first
   * value shows as it is, with no motion.
   */
  from?: number | undefined;
}

/* ---------------- the number on screen ---------------- */

/** Where a count starts: slower for a big jump, but never long. */
const COUNT_SPEED = 1.4;

const ease = (t: number) => 1 - (1 - t) ** 4;

/**
 * The number to show now. Rolling shows `value` at once and lets each digit turn; counting steps
 * through the values in between, with one frame loop that runs only while it counts.
 */
function useShown(
  value: number,
  from: number | undefined,
  mode: "roll" | "count",
  root: RefObject<HTMLElement | null>,
  locale: string | undefined,
  options: Intl.NumberFormatOptions | undefined,
): number {
  const start = from ?? value;
  // `from` shows on the server and in the first client render, so hydration matches, and it is
  // painted once; the value follows on the next frame. Without `from` there is nothing to wait for.
  const [begun, setBegun] = useState(from === undefined);
  useEffect(() => {
    if (begun) return;
    const frame = requestAnimationFrame(() => setBegun(true));
    return () => cancelAnimationFrame(frame);
  }, [begun]);
  const target = begun ? value : start;

  const [counted, setCounted] = useState(start);
  const current = useRef(start);
  // Read when a count starts; a new format or locale does not start one.
  const latest = useRef({ locale, options });
  useBeforePaint(() => {
    latest.current = { locale, options };
  });

  useEffect(() => {
    if (mode !== "count") {
      current.current = target;
      return;
    }
    const begin = current.current;
    if (begin === target) return;
    const style = root.current ? getComputedStyle(root.current) : null;
    const parsed = Number.parseFloat(style?.getPropertyValue("--ow-motion-scale") ?? "");
    const scale = Number.isFinite(parsed) ? parsed : 1;
    const travel = Number.parseFloat(style?.getPropertyValue("--ow-spring-travel-duration") ?? "");
    const jump = Math.abs(target - begin);
    const duration =
      (Number.isFinite(travel) ? travel : 650) *
      COUNT_SPEED *
      Math.min(2, Math.max(0.6, 0.55 + 0.2 * Math.log10(jump + 1)));
    if (!Number.isFinite(jump) || scale === 0 || prefersReducedMotion()) {
      current.current = target;
      setCounted(target);
      return;
    }
    const factor = 10 ** decimalsFor(begin, target, latest.current.locale, latest.current.options);
    const t0 = performance.now();
    let frame = 0;
    const step = (now: number) => {
      // A first frame stamped before t0 (a busy machine) would step backwards past the start.
      const t = Math.min(1, Math.max(0, (now - t0) / duration));
      const stepped =
        t >= 1 ? target : Math.round((begin + (target - begin) * ease(t)) * factor) / factor;
      // Never "-0": a count through zero rounds to it.
      const next = stepped === 0 ? 0 : stepped;
      current.current = next;
      setCounted(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, mode, root]);

  return mode === "count" ? counted : target;
}

/* ---------------- the slots ---------------- */

interface Slot {
  id: number;
  key: string;
  /** What it showed last, for a slot on its way out. */
  token: Token;
  leaving: boolean;
  /** Whether it grows in: not the slots the first render makes. */
  fresh: boolean;
}

/** The slots on screen, and the id the next new one gets: never one that was used before. */
interface Slots {
  slots: Slot[];
  next: number;
}

/**
 * Matches the new tokens to the slots on screen by key. A slot with no token leaves, where it
 * is: it stays between its neighbors until it has shrunk away. A token with no slot gets one.
 */
function reconcile({ slots, next }: Slots, tokens: Token[], last: Map<string, Token>): Slots {
  let id = next;
  const live = new Map<string, Slot>();
  for (const slot of slots) if (!slot.leaving) live.set(slot.key, slot);
  const keep = new Set(tokens.map((token) => token.key));
  const out: Slot[] = [];
  let at = 0;
  const flush = (to: number) => {
    for (; at < to; at++) {
      const slot = slots[at] as Slot;
      if (slot.leaving) out.push(slot);
      else if (!keep.has(slot.key)) {
        out.push({ ...slot, token: last.get(slot.key) ?? slot.token, leaving: true, fresh: false });
      }
    }
  };
  for (const token of tokens) {
    const slot = live.get(token.key);
    if (slot) {
      flush(slots.indexOf(slot));
      out.push(slot);
      at = Math.max(at, slots.indexOf(slot) + 1);
    } else out.push({ id: id++, key: token.key, token, leaving: false, fresh: true });
  }
  flush(slots.length);
  return { slots: out, next: id };
}

const sameSlots = (a: Slot[], b: Slot[]) => a.length === b.length && a.every((s, i) => s === b[i]);

/** How a change of value reads to the digits. */
interface Change {
  value: number;
  /** 1 when it grew, -1 when it shrank. */
  dir: number;
  delta: number;
}

/**
 * What a slot does when it enters and leaves: it starts shrunk and faded, grows to its size, and
 * on leaving shrinks and fades again, then goes once its transitions end (at once without any).
 */
function useSlotLife(
  ref: RefObject<HTMLElement | null>,
  fresh: boolean,
  leaving: boolean,
  onGone: () => void,
): boolean {
  const [starting, setStarting] = useState(fresh);
  useBeforePaint(() => {
    if (!starting) return;
    // Apply the starting style, then take it off, so the slot transitions in.
    void ref.current?.getBoundingClientRect();
    setStarting(false);
  }, [starting, ref]);
  useBeforePaint(() => {
    if (!leaving) return;
    // getAnimations() applies the ending style first, so its transitions are there.
    const animations = ref.current?.getAnimations() ?? [];
    if (!animations.length) {
      onGone();
      return;
    }
    let live = true;
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (live) onGone();
    });
    return () => {
      live = false;
    };
  }, [leaving, ref, onGone]);
  return starting;
}

/** Waits for the animations under `ref` to end, then calls `done`; at once if there are none. */
function useAnimationsEnd(ref: RefObject<HTMLElement | null>, active: boolean, done: () => void) {
  useBeforePaint(() => {
    if (!active) return;
    const animations = ref.current?.getAnimations({ subtree: true }) ?? [];
    if (!animations.length) {
      done();
      return;
    }
    let live = true;
    // A transition that is retargeted rejects; the next run of this effect waits for its own.
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (live) done();
    });
    return () => {
      live = false;
    };
  }, [active, ref, done]);
}

const asStyle = (vars: Record<string, string | number | undefined>) => vars as CSSProperties;

/* A digit: a column of the digits it passes through, moved by a transform. */

interface DigitState {
  /** The digit the column shows or is turning to. */
  digit: number;
  /** Where the column is going, counted without wrapping: pos mod 10 is `digit`. */
  pos: number;
  /** Where it came from, for the crossfade under reduced motion. */
  from: number;
  /** The entries on the page, as positions; one at rest. */
  lo: number;
  hi: number;
  /** Extra laps of the turn on the way, which lengthen it. */
  laps: number;
  moving: boolean;
  /** A digit that enters rolls in from a few steps away, once it has grown. */
  pending: boolean;
  /** The position was just wrapped back to 0 to 9, which must not transition. */
  rebased: boolean;
}

const rest = (digit: number, pos = digit): DigitState => ({
  digit,
  pos,
  from: pos,
  lo: pos,
  hi: pos,
  laps: 0,
  moving: false,
  pending: false,
  rebased: false,
});

/** A column that has run far from 0 is wrapped back, so its transforms stay small. */
const REBASE_AT = 200;

function advance(s: DigitState, digit: number, change: Change, token: Token, animate: boolean) {
  if (!animate) return rest(digit);
  const dir = change.dir || (digit > s.digit ? 1 : -1);
  // Reduced motion crossfades, so there is nothing to spin.
  const laps = prefersReducedMotion() ? 0 : lapsFor(token.exp, change.delta);
  const step = dir > 0 ? mod10(digit - s.digit) : -mod10(s.digit - digit);
  const pos = s.pos + step + dir * 10 * laps;
  return {
    ...s,
    digit,
    pos,
    from: s.pos,
    lo: Math.min(s.lo, s.pos - 1, pos - 1),
    hi: Math.max(s.hi, s.pos + 1, pos + 1),
    laps,
    moving: true,
    pending: false,
    rebased: false,
  };
}

interface SlotProps {
  fresh: boolean;
  leaving: boolean;
  onGone: () => void;
}

interface DigitProps extends SlotProps {
  token: Token;
  glyphs: string[];
  change: Change;
  /** Whether a new digit rolls; not while counting. */
  animate: boolean;
}

function Digit({ token, glyphs, change, animate, fresh, leaving, onGone }: DigitProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const digit = token.digit ?? 0;
  const starting = useSlotLife(ref, fresh, leaving, onGone);
  const [state, setState] = useState<DigitState>(() => {
    if (!fresh || !animate || !change.dir || typeof window === "undefined") return rest(digit);
    if (prefersReducedMotion()) return rest(digit);
    // A new digit rolls in from two steps back, as it grows.
    const pos = digit - 2 * change.dir;
    return {
      ...rest(digit, pos),
      digit,
      lo: Math.min(pos, digit) - 1,
      hi: Math.max(pos, digit) + 1,
      pending: true,
    };
  });

  let s = state;
  if (!leaving && s.digit !== digit) {
    s = advance(s, digit, change, token, animate);
    setState(s);
  }

  // The new digit has grown in: turn it to its place.
  useBeforePaint(() => {
    if (!s.pending || starting) return;
    setState({ ...s, pos: s.digit, pending: false, moving: true });
  }, [s, starting]);

  // Once the column's transitions end, only the digit on show stays on the page.
  const settle = () =>
    setState((x) => {
      if (!x.moving || x.pos !== s.pos) return x;
      const wrap = Math.abs(x.pos) >= REBASE_AT;
      return { ...rest(x.digit, wrap ? x.digit : x.pos), rebased: wrap };
    });
  useAnimationsEnd(ref, s.moving && !s.pending, settle);

  // A wrapped column moves from one place to the same-looking one: no transition for it.
  useBeforePaint(() => {
    if (!s.rebased) return;
    void ref.current?.getBoundingClientRect();
    setState((x) => ({ ...x, rebased: false }));
  }, [s.rebased]);

  const entries: ReactNode[] = [];
  for (let i = s.lo; i <= s.hi; i++) {
    entries.push(
      <span
        key={i}
        data-slot="number-ticker-entry"
        className={numberTickerSlots.entry}
        data-from={i === s.from ? "" : undefined}
        data-to={i === s.pos ? "" : undefined}
        data-moving={s.moving ? "" : undefined}
        style={asStyle({ "--_i": i })}
      >
        {glyphs[mod10(i)]}
      </span>,
    );
  }

  return (
    <span
      data-slot="number-ticker-digit"
      ref={ref}
      className={numberTickerSlots.digit}
      data-starting-style={starting ? "" : undefined}
      data-ending-style={leaving ? "" : undefined}
      style={asStyle({ "--_rank": token.rank, "--_laps": s.laps })}
    >
      <span className={numberTickerSlots.sizer}>{glyphs[0]}</span>
      <span className={numberTickerSlots.window}>
        <span
          className={numberTickerSlots.strip}
          data-snap={!animate || s.rebased ? "" : undefined}
          style={asStyle({ "--_pos": s.pos })}
        >
          {entries}
        </span>
      </span>
    </span>
  );
}

/* Text: crossfades in its place when it changes. */

interface SymbolProps extends SlotProps {
  text: string;
}

function TextSlot({ text, fresh, leaving, onGone }: SymbolProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const starting = useSlotLife(ref, fresh, leaving, onGone);
  const [state, setState] = useState<{
    text: string;
    old: { text: string; id: number } | null;
    /** The id the next leaving text gets. */
    next: number;
  }>({ text, old: null, next: 0 });
  if (!leaving && text !== state.text) {
    setState({ text, old: { text: state.text, id: state.next }, next: state.next + 1 });
  }
  const old = leaving ? null : state.old;
  useAnimationsEnd(ref, old !== null, () =>
    setState((x) => (x.old?.id === old?.id ? { ...x, old: null } : x)),
  );

  return (
    <span
      data-slot="number-ticker-symbol"
      ref={ref}
      className={numberTickerSlots.symbol}
      data-starting-style={starting ? "" : undefined}
      data-ending-style={leaving ? "" : undefined}
    >
      <span className={numberTickerSlots.symbolText} data-entering={old ? "" : undefined}>
        {text}
      </span>
      {old ? <span className={numberTickerSlots.symbolOld}>{old.text}</span> : null}
    </span>
  );
}

/* ---------------- the number ---------------- */

/**
 * A number that rolls to its next value like an odometer: each digit is a column that turns to
 * its new digit, so the eye sees the change and the text around the number does not move. The
 * other parts of the number (a currency sign, separators) crossfade. Screen readers read the
 * value once, never the numbers in between.
 */
export function NumberTicker({
  value,
  format: formatOptions,
  locale,
  mode = "roll",
  from,
  className,
  render,
  ref,
  ...props
}: NumberTickerProps): ReactElement {
  const root = useRef<HTMLElement | null>(null);
  const merged = useMergedRefs(root, ref);
  const shown = useShown(value, from, mode, root, locale, formatOptions);
  const { glyphs, tokens } = format(shown, locale, formatOptions);
  // What a screen reader reads is the final value, whatever the columns are showing.
  const text = format(value, locale, formatOptions).text;

  // How the number changed, for the digits.
  const [change, setChange] = useState<Change>({ value: shown, dir: 0, delta: 0 });
  let now = change;
  if (change.value !== shown) {
    const delta = Math.abs(shown - change.value);
    now = {
      value: shown,
      dir: Number.isFinite(delta) ? Math.sign(shown - change.value) : 0,
      delta: Number.isFinite(delta) ? delta : 0,
    };
    setChange(now);
  }

  // The slots on screen, with the ones that are leaving.
  const last = useRef(new Map<string, Token>());
  const [state, setState] = useState<Slots>(() => ({
    slots: tokens.map((token, id) => ({ id, key: token.key, token, leaving: false, fresh: false })),
    next: tokens.length,
  }));
  const next = reconcile(state, tokens, last.current);
  let list = state.slots;
  if (!sameSlots(list, next.slots)) {
    list = next.slots;
    setState(next);
  }
  useBeforePaint(() => {
    last.current = new Map(tokens.map((token) => [token.key, token]));
  });
  const gone = (id: number) => () =>
    setState((all) => ({ ...all, slots: all.slots.filter((slot) => slot.id !== id) }));

  const byKey = new Map(tokens.map((token) => [token.key, token]));
  const nodes = list.map((slot) => {
    const token = slot.leaving ? slot.token : (byKey.get(slot.key) ?? slot.token);
    const common = { fresh: slot.fresh, leaving: slot.leaving, onGone: gone(slot.id) };
    const node =
      token.digit === null ? (
        <TextSlot key={slot.id} text={token.text} {...common} />
      ) : (
        <Digit
          key={slot.id}
          token={token}
          glyphs={glyphs}
          change={now}
          animate={mode === "roll"}
          {...common}
        />
      );
    return { node, numeric: token.numeric };
  });
  // Digits and their separators are one run that always reads left to right, in a right-to-left
  // page too; the rest of the text keeps the page's direction.
  const children: ReactNode[] = [];
  let runs = 0;
  for (let i = 0; i < nodes.length; ) {
    const item = nodes[i] as (typeof nodes)[number];
    if (!item.numeric) {
      children.push(item.node);
      i++;
      continue;
    }
    let end = i;
    while (nodes[end + 1]?.numeric) end++;
    children.push(
      <span key={`run${runs++}`} className={numberTickerSlots.run}>
        {nodes.slice(i, end + 1).map((n) => n.node)}
      </span>,
    );
    i = end + 1;
  }

  const defaults = {
    "data-slot": "number-ticker",
    className: cn(numberTickerSlots.root, className),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref: merged,
    props: mergeProps<"span">(defaults, props, {
      children: (
        <>
          <span data-slot="number-ticker-text" className={numberTickerSlots.text}>
            {text}
          </span>
          <span aria-hidden="true">{children}</span>
        </>
      ),
    }),
  });
}

export declare namespace NumberTicker {
  type Props = NumberTickerProps;
}
