// Generated from components/spotlight-card by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  type PointerEvent,
  type ReactElement,
  useContext,
  useEffect,
  useRef,
} from "react";
import { cn } from "../lib/cn";
import { spotlightCardSlots } from "./spotlight-card-variants";

// How long a tap's light stays after the finger lifts, in ms.
const HOLD = 450;
const CARD = '[data-slot="spotlight-card-root"]';

// Whether a card is in a Group, which tracks the pointer for it.
const GroupContext = createContext(false);

/**
 * Tracks the pointer over `host` and lights its cards: it sets `data-lit` on the host (the light
 * fades in and out on it) and writes the pointer's place, in px from each card's corner, to
 * `--_x` and `--_y` on `cards(host)`. Writes once per frame, and only while the pointer moves.
 */
function useLight(cards: (host: HTMLElement) => Iterable<HTMLElement>) {
  const frame = useRef(0);
  const timer = useRef(0);
  const at = useRef({ x: 0, y: 0 });

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    },
    [],
  );

  // Reads every card's box before writing any variable, so the writes cost one style pass.
  const place = (host: HTMLElement) => {
    const boxes = [...cards(host)].map((card) => [card, card.getBoundingClientRect()] as const);
    for (const [card, box] of boxes) {
      card.style.setProperty("--_x", `${at.current.x - box.left}px`);
      card.style.setProperty("--_y", `${at.current.y - box.top}px`);
    }
  };

  const point = (event: PointerEvent<HTMLElement>) => {
    at.current = { x: event.clientX, y: event.clientY };
  };

  const light = (host: HTMLElement) => {
    clearTimeout(timer.current);
    host.setAttribute("data-lit", "");
  };

  return {
    // A touch is a tap: the light shows at the finger and fades after it lifts, so touch never
    // depends on hover.
    onPointerEnter(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === "touch") return;
      point(event);
      place(event.currentTarget);
      light(event.currentTarget);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === "touch") return;
      const host = event.currentTarget;
      point(event);
      // A pointer that was over the card before it mounted never entered.
      if (!host.hasAttribute("data-lit")) {
        place(host);
        light(host);
      } else if (!frame.current) {
        frame.current = requestAnimationFrame(() => {
          frame.current = 0;
          place(host);
        });
      }
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === "touch") return;
      event.currentTarget.removeAttribute("data-lit");
    },
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== "touch") return;
      point(event);
      place(event.currentTarget);
      light(event.currentTarget);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== "touch") return;
      const host = event.currentTarget;
      timer.current = window.setTimeout(() => host.removeAttribute("data-lit"), HOLD);
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== "touch") return;
      event.currentTarget.removeAttribute("data-lit");
    },
  };
}

export interface SpotlightCardGroupProps
  extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/**
 * A wrapper for a grid of cards that share one light: the pointer lights the edges of the cards
 * near it too, across the gaps. It sets no layout; `className` lays out the grid.
 */
export function SpotlightCardGroup({
  className,
  render,
  ref,
  ...props
}: SpotlightCardGroupProps): ReactElement {
  const light = useLight((host) => host.querySelectorAll<HTMLElement>(CARD));
  const forced = {
    "data-slot": "spotlight-card-group",
    className: cn(spotlightCardSlots.group, className),
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(light, props, forced),
  });
  return <GroupContext.Provider value>{element}</GroupContext.Provider>;
}

export interface SpotlightCardRootProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/**
 * A soft card that catches the pointer's light: a faint glow on its surface and its edge lit
 * near the pointer. `render` makes it a link or a button. In a Group, the group tracks the
 * pointer instead.
 */
export function SpotlightCardRoot({
  className,
  render,
  children,
  ref,
  ...props
}: SpotlightCardRootProps): ReactElement {
  const grouped = useContext(GroupContext);
  const light = useLight((host) => [host]);
  const forced = {
    "data-slot": "spotlight-card-root",
    className: cn(spotlightCardSlots.root, className),
    // The two layers of light come first, under and over the content.
    children: (
      <>
        <span
          data-slot="spotlight-card-glow"
          className={spotlightCardSlots.glow}
          aria-hidden="true"
        />
        <span
          data-slot="spotlight-card-edge"
          className={spotlightCardSlots.edge}
          aria-hidden="true"
        />
        {children}
      </>
    ),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(grouped ? {} : light, props, forced),
  });
}
