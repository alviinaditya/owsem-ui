// Generated from components/activity-feed by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ReactElement,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { AvatarFallback, AvatarImage, AvatarRoot, type AvatarRootProps } from "../avatar/avatar";
import { RelativeTime, type RelativeTimeProps } from "../relative-time/relative-time";
import { ItemContext, PresenceContext, useFeed } from "./activity-feed-context";
import { activityFeedSlots } from "./activity-feed-variants";

export interface ActivityFeedDivProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A part that is one element with a class. */
function part(
  tag: "div" | "span",
  slot: string,
  classes: string,
  { className, render, ref, ...props }: ActivityFeedDivProps,
) {
  return {
    defaultTagName: tag,
    render,
    ref,
    props: mergeProps<"div">(
      { "data-slot": slot, className: cn(classes, className) } as ComponentProps<"div">,
      props,
    ),
  } as const;
}

export type ActivityFeedGroupProps = ActivityFeedDivProps;

/** A day: its GroupLabel and List. */
export function ActivityFeedGroup({
  className,
  render,
  ref,
  ...props
}: ActivityFeedGroupProps): ReactElement {
  const defaults = {
    "data-slot": "activity-feed-group",
    className: cn(activityFeedSlots.group, className),
  };
  return useRender({
    defaultTagName: "section",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface ActivityFeedGroupLabelProps
  extends Omit<useRender.ComponentProps<"h3">, "className"> {
  className?: string | undefined;
}

/** A day's heading, an `h3`; give `render` another level. */
export function ActivityFeedGroupLabel({
  className,
  render,
  ref,
  ...props
}: ActivityFeedGroupLabelProps): ReactElement {
  return useRender({
    defaultTagName: "h3",
    render,
    ref,
    props: mergeProps<"h3">(
      {
        "data-slot": "activity-feed-group-label",
        className: cn(activityFeedSlots.groupLabel, className),
      } as ComponentProps<"h3">,
      props,
    ),
  });
}

export interface ActivityFeedListProps extends Omit<useRender.ComponentProps<"ul">, "className"> {
  className?: string | undefined;
}

/** The items of a day, or all of them. */
export function ActivityFeedList({
  className,
  render,
  ref,
  ...props
}: ActivityFeedListProps): ReactElement {
  return useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(
      {
        "data-slot": "activity-feed-list",
        className: cn(activityFeedSlots.list, className),
      } as ComponentProps<"ul">,
      props,
    ),
  });
}

const STAYS = '[data-slot="activity-feed-item"]:not([data-leaving])';
const PRESSED = '[data-slot="activity-feed-link"], a[href], button:not(:disabled)';

/** Focus goes to the next item, else the one before, else the feed itself. */
function moveFocus(from: HTMLElement) {
  const feed = from.closest<HTMLElement>('[data-slot="activity-feed"]');
  if (!feed) return;
  const items = [...feed.querySelectorAll<HTMLElement>(`${STAYS}, [data-leaving]`)];
  const at = items.indexOf(from);
  const stays = (item: HTMLElement) => item.matches(STAYS);
  const next = items.slice(at + 1).find(stays) ?? items.slice(0, at).reverse().find(stays);
  const target = next?.querySelector<HTMLElement>(PRESSED) ?? next?.parentElement ?? feed;
  if (!target.matches(PRESSED)) target.tabIndex = -1;
  target.focus();
}

export interface ActivityFeedItemProps extends Omit<useRender.ComponentProps<"li">, "className"> {
  /** A dot, and "Unread" for a screen reader. */
  unread?: boolean | undefined;
  /** The one shown beside the list, in an inbox. */
  selected?: boolean | undefined;
  className?: string | undefined;
}

/** One thing that happened: an Avatar, a Content, a Time, and ItemActions. */
export function ActivityFeedItem({
  unread = false,
  selected = false,
  className,
  children,
  render,
  ref,
  ...props
}: ActivityFeedItemProps): ReactElement {
  const { labels } = useFeed();
  const presence = useContext(PresenceContext);
  const state = presence?.state;
  const node = useRef<HTMLLIElement | null>(null);
  const merged = useMergedRefs(node, ref);
  const done = useRef(presence?.done);
  useLayoutEffect(() => {
    done.current = presence?.done;
  });

  // The arrival and the leaving are CSS; this waits for whatever they are, or nothing.
  useEffect(() => {
    const el = node.current;
    if (!state || !el) return;
    let live = true;
    Promise.allSettled(el.getAnimations().map((animation) => animation.finished)).then(() => {
      if (live) done.current?.();
    });
    return () => {
      live = false;
    };
  }, [state]);

  // Inert while it goes; focus in it moves on first, or it would be lost.
  useLayoutEffect(() => {
    const el = node.current;
    if (state !== "leaving" || !el) return;
    if (el.contains(el.ownerDocument.activeElement)) moveFocus(el);
    el.inert = true;
    return () => {
      el.inert = false;
    };
  }, [state]);

  const id = useId();
  const unreadId = unread ? id : undefined;
  const item = useMemo(() => ({ selected, unreadId }), [selected, unreadId]);

  const element = useRender({
    defaultTagName: "li",
    render,
    ref: merged,
    props: mergeProps<"li">(
      {
        "data-slot": "activity-feed-item",
        className: cn(activityFeedSlots.item, className),
        children: (
          // The clip closes to nothing with the item's track; the padding is inside it.
          <div data-slot="activity-feed-clip" className={activityFeedSlots.clip}>
            <div data-slot="activity-feed-row" className={activityFeedSlots.row}>
              {unread ? (
                <>
                  <span
                    data-slot="activity-feed-dot"
                    aria-hidden="true"
                    className={activityFeedSlots.dot}
                  />
                  <span
                    id={id}
                    data-slot="activity-feed-unread"
                    className={activityFeedSlots.unread}
                  >
                    {labels.unread}:{" "}
                  </span>
                </>
              ) : null}
              {children}
            </div>
          </div>
        ),
      } as ComponentProps<"li">,
      {
        ...props,
        "data-unread": unread ? "" : undefined,
        "data-selected": selected ? "" : undefined,
        "data-entering": state === "entering" ? "" : undefined,
        "data-leaving": state === "leaving" ? "" : undefined,
      } as object,
    ),
  });
  return <ItemContext.Provider value={item}>{element}</ItemContext.Provider>;
}

export interface ActivityFeedAvatarProps extends AvatarRootProps {
  /** The actor, for the picture's initials. */
  name?: string | undefined;
  /** The picture. */
  src?: string | undefined;
}

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words;
  return picked.map((word) => [...(word ?? "")][0]?.toLocaleUpperCase() ?? "").join("");
};

/** The actor's Avatar. It is decoration: the sentence names the actor. */
export function ActivityFeedAvatar({
  name = "",
  src,
  size = "sm",
  className,
  children,
  ...props
}: ActivityFeedAvatarProps): ReactElement {
  return (
    <AvatarRoot
      aria-hidden="true"
      size={size}
      {...props}
      data-slot="activity-feed-avatar"
      className={cn(activityFeedSlots.avatar, className)}
    >
      {children ?? (
        <>
          {src ? <AvatarImage src={src} alt="" /> : null}
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </>
      )}
    </AvatarRoot>
  );
}

export type ActivityFeedContentProps = ActivityFeedDivProps;

/** The sentence, and an Excerpt under it. */
export function ActivityFeedContent(props: ActivityFeedContentProps): ReactElement {
  return useRender(part("div", "activity-feed-content", activityFeedSlots.content, props));
}

export type ActivityFeedExcerptProps = ActivityFeedDivProps;

/** What was said or changed, set apart under the sentence. */
export function ActivityFeedExcerpt(props: ActivityFeedExcerptProps): ReactElement {
  return useRender(part("div", "activity-feed-excerpt", activityFeedSlots.excerpt, props));
}

export interface ActivityFeedLinkProps extends Omit<useRender.ComponentProps<"a">, "className"> {
  className?: string | undefined;
}

/**
 * Makes the whole item pressable: its own text is the link's name, and its box is stretched over
 * the item. ItemActions stay above it. Give `render` a button where it goes nowhere.
 */
export function ActivityFeedLink({
  className,
  render,
  ref,
  ...props
}: ActivityFeedLinkProps): ReactElement {
  const { selected, unreadId } = useContext(ItemContext);
  const described = [unreadId, props["aria-describedby"]].filter(Boolean).join(" ");
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: mergeProps<"a">(
      {
        "data-slot": "activity-feed-link",
        "aria-current": selected ? "true" : undefined,
        className: cn(activityFeedSlots.link, className),
      } as ComponentProps<"a">,
      { ...props, "aria-describedby": described || undefined },
    ),
  });
}

export interface ActivityFeedTimeProps extends RelativeTimeProps {}

/** A Relative Time, read as the Root is: its `now`, locale, and zone. */
export function ActivityFeedTime({ className, ...props }: ActivityFeedTimeProps): ReactElement {
  const { now, locale, timeZone, density } = useFeed();
  return (
    <RelativeTime
      now={now}
      locale={locale}
      timeZone={timeZone}
      formatStyle={density === "compact" ? "narrow" : "short"}
      {...props}
      data-slot="activity-feed-time"
      className={cn(activityFeedSlots.time, className)}
    />
  );
}

export type ActivityFeedItemActionsProps = ActivityFeedDivProps;

/** Buttons for the item. A fine pointer sees them over the item and with focus in it. */
export function ActivityFeedItemActions(props: ActivityFeedItemActionsProps): ReactElement {
  return useRender(part("div", "activity-feed-actions", activityFeedSlots.actions, props));
}
