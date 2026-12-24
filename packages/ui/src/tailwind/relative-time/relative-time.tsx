// Generated from components/relative-time by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "../lib/cn";
import { DAY } from "../lib/day";
import { subscribeTick } from "../lib/ticker";
import {
  formatDate,
  formatFull,
  formatRelative,
  nextChange,
  type RelativeTimeFormatStyle,
} from "./relative-time-format";
import { relativeTimeSlots } from "./relative-time-variants";

export interface RelativeTimeProps
  extends Omit<useRender.ComponentProps<"time">, "className" | "children"> {
  /** The moment: a Date, milliseconds, or an ISO string. */
  date: Date | number | string;
  /**
   * The time it is read against, held still. With it the server renders the relative text too.
   * @default the clock, kept up to date
   */
  now?: Date | number | string | undefined;
  /** @default "en-US" */
  locale?: string | undefined;
  /** The zone of dates and calendar days. @default the browser's; UTC before hydration */
  timeZone?: string | undefined;
  /** Intl.RelativeTimeFormat's style. @default "long" */
  formatStyle?: RelativeTimeFormatStyle | undefined;
  /** Milliseconds away, either way, past which it shows the date. @default a week */
  absoluteAfter?: number | undefined;
  /** Writes the text in place of the relative one, at the same moments. */
  format?: ((date: Date, now: Date) => ReactNode) | undefined;
  className?: string | undefined;
}

const never = () => () => {};

/** False on the server and while hydrating, true after, and from the start in a client render. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

/** "38 minutes ago" in a `<time>`, kept up to date, with the full date and time on hover. */
export function RelativeTime({
  date,
  now: heldNow,
  locale = "en-US",
  timeZone: zone,
  formatStyle = "long",
  absoluteAfter = 7 * DAY,
  format,
  className,
  render,
  ref,
  ...props
}: RelativeTimeProps): ReactElement {
  const time = new Date(date).getTime();
  const held = heldNow === undefined ? undefined : new Date(heldNow).getTime();
  const hydrated = useHydrated();
  const [clock, setClock] = useState(() => Date.now());
  // The server does not know the reader's zone, so both sides first write UTC.
  const timeZone = zone ?? (hydrated ? undefined : "UTC");
  const now = held ?? (hydrated ? clock : null);
  const valid = !Number.isNaN(time);

  useEffect(() => {
    if (held !== undefined || !valid) return;
    const options = { locale, timeZone: zone, formatStyle, absoluteAfter };
    return subscribeTick((at) => {
      setClock(at);
      return nextChange(time, at, options);
    });
  }, [held, valid, time, locale, zone, formatStyle, absoluteAfter]);

  let text: ReactNode = "";
  if (valid && now === null) text = formatDate(time, null, locale, timeZone);
  else if (valid && now !== null) {
    text = format
      ? format(new Date(time), new Date(now))
      : formatRelative(time, now, { locale, timeZone, formatStyle, absoluteAfter });
  }

  return useRender({
    defaultTagName: "time",
    render,
    ref,
    props: mergeProps<"time">(
      {
        "data-slot": "relative-time",
        dateTime: valid ? new Date(time).toISOString() : undefined,
        title: valid ? formatFull(time, locale, timeZone) : undefined,
        className: cn(relativeTimeSlots.root, className),
        children: text,
      } as ComponentProps<"time">,
      props,
    ),
  });
}

export declare namespace RelativeTime {
  type Props = RelativeTimeProps;
}
