// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, type ReactNode, useRef } from "react";
import { cn } from "../lib/cn";
import { Glyph } from "../lib/glyph";
import { useMergedRefs } from "../lib/merge-refs";
import { useBeforePaint } from "../lib/use-before-paint";
import { Button, type ButtonProps, IconButton, type IconButtonProps } from "../button/button";
import { useEventCalendar } from "./event-calendar-context";
import { eventCalendarSlots as slots } from "./event-calendar-variants";

export interface EventCalendarPartProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** The row of controls above the grid. */
export function EventCalendarHeader({
  className,
  render,
  ref,
  children,
  ...props
}: EventCalendarPartProps): ReactElement {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "event-calendar-header",
        className: cn(slots.header, className),
        children: children ?? (
          <>
            <EventCalendarToday />
            <EventCalendarPrevious />
            <EventCalendarNext />
            <EventCalendarTitle />
            <EventCalendarViews />
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
}

/** Shows today's month or week: our Button. */
export function EventCalendarToday({
  className,
  onClick,
  children,
  ...props
}: ButtonProps): ReactElement {
  const { labels, goToday } = useEventCalendar();
  return (
    <Button
      data-slot="event-calendar-today"
      variant="secondary"
      size="sm"
      {...props}
      className={cn(slots.today, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) goToday();
      }}
    >
      {children ?? labels.today}
    </Button>
  );
}

export interface EventCalendarNavProps extends Omit<IconButtonProps, "icon" | "aria-label"> {
  "aria-label"?: string | undefined;
  icon?: ReactNode;
}

// Lucide icons (ISC): chevron-left and chevron-right.
const BEFORE = (
  <Glyph>
    <path d="m15 18-6-6 6-6" />
  </Glyph>
);
const AFTER = (
  <Glyph>
    <path d="m9 18 6-6-6-6" />
  </Glyph>
);

function Nav({
  by,
  className,
  onClick,
  icon,
  "aria-label": label,
  ...props
}: EventCalendarNavProps & { by: -1 | 1 }): ReactElement {
  const { labels, view, shift } = useEventCalendar();
  const name =
    view === "week"
      ? by < 0
        ? labels.previousWeek
        : labels.nextWeek
      : by < 0
        ? labels.previousMonth
        : labels.nextMonth;
  return (
    <IconButton
      data-slot={by < 0 ? "event-calendar-previous" : "event-calendar-next"}
      size="sm"
      {...props}
      icon={icon ?? (by < 0 ? BEFORE : AFTER)}
      aria-label={label ?? name}
      className={cn(by < 0 ? slots.previous : slots.next, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) shift(by);
      }}
    />
  );
}

/** Shows the month or week before. */
export function EventCalendarPrevious(props: EventCalendarNavProps): ReactElement {
  return <Nav {...props} by={-1} />;
}

/** Shows the month or week after. */
export function EventCalendarNext(props: EventCalendarNavProps): ReactElement {
  return <Nav {...props} by={1} />;
}

export interface EventCalendarTitleProps extends Omit<useRender.ComponentProps<"h2">, "className"> {
  className?: string | undefined;
}

/** The month, or the week's days; announced when it changes. */
export function EventCalendarTitle({
  className,
  render,
  ref,
  ...props
}: EventCalendarTitleProps): ReactElement {
  const { title } = useEventCalendar();
  return useRender({
    defaultTagName: "h2",
    render,
    ref,
    props: mergeProps<"h2">(
      {
        "data-slot": "event-calendar-title",
        "aria-live": "polite",
        className: cn(slots.title, className),
        children: title,
      } as useRender.ElementProps<"h2">,
      props,
    ),
  });
}

/**
 * Keeps the marker under the chosen view. It moves by its two edges, the one in front first, so it
 * stretches across (CSS); its first place is instant.
 */
function useMarker(view: string) {
  const host = useRef<HTMLDivElement | null>(null);
  const marker = useRef<HTMLSpanElement | null>(null);
  const placed = useRef<number | null>(null);
  // `view` is a dependency because the pressed item moves with it.
  useBeforePaint(() => {
    const box = host.current;
    const mark = marker.current;
    if (!box || !mark) return;
    const measure = () => {
      const item = box.querySelector<HTMLElement>("[data-pressed]");
      if (!item?.offsetWidth) return;
      // Sub-pixel boxes, with an ancestor's scale divided out.
      const outer = box.getBoundingClientRect();
      const inner = item.getBoundingClientRect();
      // offsetWidth is rounded to whole px, so less than 1px apart is not a scale.
      const scale =
        Math.abs(outer.width - box.offsetWidth) < 1 ? 1 : outer.width / box.offsetWidth || 1;
      const left = (inner.left - outer.left) / scale;
      const moved = placed.current === null ? 0 : Math.sign(left - placed.current);
      if (moved) mark.dataset.direction = moved > 0 ? "right" : "left";
      placed.current = left;
      mark.style.setProperty("--_left", `${left}px`);
      mark.style.setProperty("--_right", `${(outer.right - inner.right) / scale}px`);
      box.setAttribute("data-marked", "");
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(box);
    return () => sizes.disconnect();
  }, [view]);
  return { host, marker };
}

export interface EventCalendarViewsProps
  extends Omit<ToggleGroup.Props, "className" | "value" | "onValueChange" | "children"> {
  className?: string | undefined;
}

/** The switch between the month and the week. */
export function EventCalendarViews({
  className,
  ref,
  ...props
}: EventCalendarViewsProps): ReactElement {
  const { labels, view, setView } = useEventCalendar();
  const { host, marker } = useMarker(view);
  const merged = useMergedRefs<HTMLDivElement>(host, ref);
  return (
    <ToggleGroup
      data-slot="event-calendar-views"
      aria-label={labels.views}
      {...props}
      ref={merged}
      className={cn(slots.views, className)}
      value={[view]}
      onValueChange={(value) => {
        // Pressing the chosen view keeps it.
        const next = value[0];
        if (next === "month" || next === "week") setView(next);
      }}
    >
      <span
        ref={marker}
        data-slot="event-calendar-marker"
        aria-hidden="true"
        className={slots.marker}
      />
      {(["month", "week"] as const).map((value) => (
        <Toggle key={value} data-slot="event-calendar-view" value={value} className={slots.view}>
          {labels[value]}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
