// Generated from components/icon-morph by scripts/build-tailwind.ts; do not edit.
"use client";

import {
  type ComponentProps,
  isValidElement,
  type ReactElement,
  type RefObject,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { useBeforePaint } from "../lib/use-before-paint";
import { iconMorphSlots } from "./icon-morph-variants";

export interface IconMorphProps extends Omit<ComponentProps<"span">, "children" | "className"> {
  className?: string | undefined;
  /**
   * One icon element. A new `key` swaps it: the old icon leaves as the new one enters, in the
   * same place. Nothing animates on the first render; `null` shows none.
   */
  children?: ReactElement | null | false | undefined;
  /**
   * The swap's length, as a CSS time such as `"300ms"`; the spring's curve keeps its shape.
   * @default the settle spring's, `--ow-spring-settle-duration`
   */
  duration?: string | undefined;
}

interface Leaving {
  key: string;
  element: ReactElement;
  id: number;
}

interface State {
  /** The key on show, or null for none. */
  key: string | null;
  /** The id the next leaving icon gets. */
  next: number;
  /** The icon on its way out; at most one. */
  leaving: Leaving | null;
  /** Whether the leaving icon is first in the DOM. Nodes never move: that would cancel their transitions. */
  leavingFirst: boolean;
  /** The key that just mounted, in its starting style until it is applied. */
  entering: string | null;
}

const keyOf = (child: unknown): string | null =>
  isValidElement(child) ? String(child.key ?? "") : null;

/**
 * The icon on show, the one leaving, and the order they sit in. A new key makes the icon last
 * committed leave, and the new one mount in its starting style until it is applied.
 */
function useMorph(icon: ReactElement | null, root: RefObject<HTMLSpanElement | null>): State {
  const key = keyOf(icon);
  // The icon last committed, which becomes the leaving one when the key changes.
  const shown = useRef<ReactElement | null>(icon);
  const [state, setState] = useState<State>({
    key,
    next: 0,
    leaving: null,
    leavingFirst: false,
    entering: null,
  });

  if (key !== state.key) {
    // The icon on show leaves, and one that was already leaving goes at once, unless the new key
    // is that one coming back: it turns around where it is.
    const back = state.leaving?.key === key;
    const leaving =
      state.key !== null && shown.current
        ? { key: state.key, element: shown.current, id: state.next }
        : back
          ? null
          : state.leaving;
    setState({
      key,
      next: state.next + 1,
      leaving,
      leavingFirst: back ? !state.leavingFirst : true,
      entering: back ? null : key,
    });
  }

  useBeforePaint(() => {
    shown.current = icon;
  });

  // The new icon mounted in its starting style: apply it, then take it off, so it transitions in.
  const { entering } = state;
  useBeforePaint(() => {
    if (entering === null) return;
    const el = root.current?.querySelector(":scope > [data-starting-style]");
    if (el) getComputedStyle(el).opacity;
    setState((s) => (s.entering === entering ? { ...s, entering: null } : s));
  }, [entering, root]);

  // The leaving icon goes once its transitions end, or at once without any (hidden, or none set).
  const leavingId = state.leaving?.id;
  useBeforePaint(() => {
    if (leavingId === undefined) return;
    const done = () => setState((s) => (s.leaving?.id === leavingId ? { ...s, leaving: null } : s));
    const el = root.current?.querySelector(":scope > [data-ending-style]");
    // getAnimations() applies the ending style first, so its transitions are there.
    const animations = el?.getAnimations() ?? [];
    if (!animations.length) {
      done();
      return;
    }
    let live = true;
    // A transition that turns around rejects; the state check keeps an icon that came back.
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (live) done();
    });
    return () => {
      live = false;
    };
  }, [leavingId, root]);

  return state;
}

/**
 * Swaps one icon for another: when the child's `key` changes, the old icon shrinks, blurs, and
 * fades out while the new one grows in, both in one grid cell, so nothing around them moves. CSS
 * transitions only, so a change mid-swap turns around where it is, and nothing runs at rest.
 */
export function IconMorph({
  children,
  className,
  duration,
  style,
  ref,
  ...props
}: IconMorphProps): ReactElement {
  const icon = isValidElement(children) ? children : null;
  const timing = duration ? ({ ...style, "--_duration": duration } as typeof style) : style;
  const key = keyOf(icon);
  const root = useRef<HTMLSpanElement | null>(null);
  const merged = useMergedRefs(root, ref);
  const state = useMorph(icon, root);

  const item = (itemKey: string, element: ReactElement, leaving: boolean) => (
    <span
      key={itemKey}
      data-slot="icon-morph-item"
      className={iconMorphSlots.item}
      data-starting-style={!leaving && itemKey === state.entering ? "" : undefined}
      data-ending-style={leaving ? "" : undefined}
      aria-hidden={leaving || undefined}
    >
      {element}
    </span>
  );
  const current = key === null || !icon ? null : item(key, icon, false);
  const leaving = state.leaving ? item(state.leaving.key, state.leaving.element, true) : null;

  return (
    <span
      data-slot="icon-morph"
      {...props}
      ref={merged}
      className={cn(iconMorphSlots.root, className)}
      style={timing}
    >
      {state.leavingFirst ? leaving : current}
      {state.leavingFirst ? current : leaving}
    </span>
  );
}
