// Generated from components/activity-feed by scripts/build-tailwind.ts; do not edit.
import { type Context, createContext, useContext } from "react";

/** The words a screen reader gets, for translation. */
export interface ActivityFeedLabels {
  /** Read before an unread item. @default "Unread" */
  unread?: string | undefined;
}

export interface FeedContextValue {
  now: number | undefined;
  locale: string;
  timeZone: string | undefined;
  density: "comfortable" | "compact";
  labels: Required<ActivityFeedLabels>;
}

export const FeedContext: Context<FeedContextValue> = createContext<FeedContextValue>({
  now: undefined,
  locale: "en-US",
  timeZone: undefined,
  density: "comfortable",
  labels: { unread: "Unread" },
});

export const useFeed = (): FeedContextValue => useContext(FeedContext);

export interface PresenceValue {
  state: "entering" | "leaving" | undefined;
  /** The item finished arriving or leaving. */
  done: () => void;
}

/** What the Root knows about the Item that `renderItem` draws. */
export const PresenceContext: Context<PresenceValue | null> = createContext<PresenceValue | null>(
  null,
);

export interface ItemValue {
  selected: boolean;
  /** The hidden "Unread", which describes the item's Link. */
  unreadId: string | undefined;
}

export const ItemContext: Context<ItemValue> = createContext<ItemValue>({
  selected: false,
  unreadId: undefined,
});
