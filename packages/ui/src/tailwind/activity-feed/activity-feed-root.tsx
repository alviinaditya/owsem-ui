// Generated from components/activity-feed by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "../lib/cn";
import { nextDayCheck } from "../lib/day";
import { subscribeTick } from "../lib/ticker";
import { ActivityFeedGroup, ActivityFeedGroupLabel, ActivityFeedList } from "./activity-feed";
import {
  type ActivityFeedLabels,
  FeedContext,
  type FeedContextValue,
  PresenceContext,
} from "./activity-feed-context";
import {
  byDay,
  dayLabel,
  type Entry,
  entriesOf,
  nextPresence,
  type Presence,
  presenceWithout,
} from "./activity-feed-days";
import { activityFeedSlots } from "./activity-feed-variants";

export interface ActivityFeedDay {
  /** "Today", "Yesterday", a weekday, or a date. */
  label: string;
  /** The first item's time. */
  date: Date;
  /** The day's items, to put in a List. */
  children: ReactNode;
}

export interface ActivityFeedRootProps<Item = unknown>
  extends Omit<useRender.ComponentProps<"div">, "className" | "children"> {
  /** Newest first: they are drawn and grouped in the order given. */
  items?: readonly Item[] | undefined;
  /** Draws one item as an ActivityFeed.Item. */
  renderItem?: ((item: Item) => ReactNode) | undefined;
  /** When it happened. @default the item's `at` or `date` */
  getDate?: ((item: Item) => Date | number | string) | undefined;
  /** What tells items apart. @default the item's `id` */
  getKey?: ((item: Item) => string | number) | undefined;
  /** `false` draws one list without day headings. @default "day" */
  groupBy?: "day" | false | undefined;
  /** Writes a day's heading. */
  formatDay?: ((date: Date, now: Date | null) => string) | undefined;
  /** Draws a day. @default a Group with its GroupLabel and a List */
  renderDay?: ((day: ActivityFeedDay) => ReactNode) | undefined;
  /** In place of the list when there are no items. */
  empty?: ReactNode;
  /** The time days and Relative Times are read against, held still. @default the clock */
  now?: Date | number | string | undefined;
  /** @default "en-US" */
  locale?: string | undefined;
  /** The zone days are counted in. @default the browser's; UTC before hydration */
  timeZone?: string | undefined;
  /** `compact` for side panels. @default "comfortable" */
  density?: "comfortable" | "compact" | undefined;
  labels?: ActivityFeedLabels | undefined;
  className?: string | undefined;
  /** Without `items`, your own groups, lists, and items. */
  children?: ReactNode;
}

const never = () => () => {};
const NONE: readonly never[] = [];
const DEFAULT_LABELS = { unread: "Unread" };

interface Loose {
  at?: Date | number | string;
  date?: Date | number | string;
  id?: string | number;
}

function renderGroup({ label, children }: ActivityFeedDay): ReactNode {
  return (
    <ActivityFeedGroup>
      <ActivityFeedGroupLabel>{label}</ActivityFeedGroupLabel>
      <ActivityFeedList>{children}</ActivityFeedList>
    </ActivityFeedGroup>
  );
}

/** The clock's day, which turns over at midnight; null before hydration. */
function useToday(held: number | undefined, ticking: boolean, timeZone: string | undefined) {
  const hydrated = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    if (held !== undefined || !ticking) return;
    return subscribeTick((at) => {
      setClock(at);
      return nextDayCheck(at, timeZone);
    });
  }, [held, ticking, timeZone]);
  return { hydrated, now: held ?? (hydrated ? clock : null) };
}

/** Tells one Item whether it is arriving or going. */
function ItemPresence({
  id,
  state,
  onDone,
  children,
}: {
  id: string;
  state: Entry<unknown>["state"];
  onDone: (key: string) => void;
  children: ReactNode;
}): ReactElement {
  const value = useMemo(() => ({ state, done: () => onDone(id) }), [state, onDone, id]);
  return <PresenceContext.Provider value={value}>{children}</PresenceContext.Provider>;
}

/** The items to draw, those leaving among them, and `done` for one that has arrived or gone. */
function usePresence<Item>(
  list: readonly Item[],
  getKey: ((item: Item) => string | number) | undefined,
) {
  const keys = list.map((item, index) =>
    String(getKey ? getKey(item) : ((item as Loose).id ?? index)),
  );
  const signature = keys.join("\u0000");
  const [seen, setSeen] = useState<Presence<Item> & { signature: string }>(() => ({
    signature,
    keys,
    items: list,
    entering: new Set(),
    leaving: new Map(),
  }));
  let presence = seen;
  // Also when only the items' contents change: one that leaves shows what it last showed.
  if (seen.items !== list || seen.signature !== signature) {
    presence =
      seen.signature === signature
        ? { ...seen, items: list }
        : { ...nextPresence(seen, keys, list), signature };
    setSeen(presence);
  }

  const done = (key: string) =>
    setSeen((prev) => {
      const next = presenceWithout(prev, key);
      return next === prev ? prev : { ...next, signature: prev.signature };
    });

  return { entries: entriesOf(presence), done };
}

/** A list of things that happened, by day. */
export function ActivityFeedRoot<Item = unknown>({
  items,
  renderItem,
  getDate,
  getKey,
  groupBy = "day",
  formatDay,
  renderDay = renderGroup,
  empty,
  now: heldNow,
  locale = "en-US",
  timeZone: zone,
  density = "comfortable",
  labels,
  className,
  children,
  render,
  ref,
  ...props
}: ActivityFeedRootProps<Item>): ReactElement {
  const held = heldNow === undefined ? undefined : new Date(heldNow).getTime();
  const { hydrated, now } = useToday(held, groupBy === "day" && !!items?.length, zone);
  const timeZone = zone ?? (hydrated ? undefined : "UTC");

  const { entries, done } = usePresence(items ?? NONE, getKey);

  const time = (item: Item) => {
    const value = getDate ? getDate(item) : ((item as Loose).at ?? (item as Loose).date);
    return value === undefined ? Number.NaN : new Date(value).getTime();
  };

  const draw = (entry: Entry<Item>) => (
    <ItemPresence key={entry.key} id={entry.key} state={entry.state} onDone={done}>
      {renderItem?.(entry.item)}
    </ItemPresence>
  );

  let body = children;
  if (items) {
    if (entries.length === 0) body = empty;
    else if (groupBy === false) body = <ActivityFeedList>{entries.map(draw)}</ActivityFeedList>;
    else {
      const seenDays = new Map<number, number>();
      body = byDay(entries, time, timeZone).map((day) => {
        // Items out of order can bring a day back; only then does its key need the position.
        const again = seenDays.get(day.day) ?? 0;
        const key = again ? `${day.day}-again-${again}` : day.day;
        seenDays.set(day.day, again + 1);
        const date = new Date(day.time);
        let label = "";
        if (!Number.isNaN(day.time)) {
          label = formatDay
            ? formatDay(date, now === null ? null : new Date(now))
            : dayLabel(day.time, now, locale, timeZone);
        }
        return (
          // A day keeps its key while items come and go at its top.
          <PresenceContext.Provider key={key} value={null}>
            {renderDay({ label, date, children: day.entries.map(draw) })}
          </PresenceContext.Provider>
        );
      });
    }
  }

  const unread = labels?.unread ?? DEFAULT_LABELS.unread;
  const context = useMemo<FeedContextValue>(
    () => ({ now: held, locale, timeZone: zone, density, labels: { unread } }),
    [held, locale, zone, density, unread],
  );
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "activity-feed",
        className: cn(activityFeedSlots.root, className),
        children: body,
      } as ComponentProps<"div">,
      {
        // A name needs a role to sit on.
        role: props["aria-label"] || props["aria-labelledby"] ? "region" : undefined,
        ...props,
        "data-density": density,
      } as object,
    ),
  });
  return <FeedContext.Provider value={context}>{element}</FeedContext.Provider>;
}

export declare namespace ActivityFeedRoot {
  type Props<Item = unknown> = ActivityFeedRootProps<Item>;
  type Day = ActivityFeedDay;
  type Labels = ActivityFeedLabels;
}
