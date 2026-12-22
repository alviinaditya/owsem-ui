// Generated from components/tabs by scripts/build-tailwind.ts; do not edit.
"use client";

import { Tabs } from "@base-ui/react/tabs";
import { Children, createContext, type ReactElement, useContext, useRef } from "react";
import { cn } from "../lib/cn";
import { GlideHighlight, useGlide } from "../lib/glide/use-glide";
import { useMergedRefs } from "../lib/merge-refs";
import { bringFocusedIn, bringIn, useOverflowTrack } from "../lib/overflow-track";
import { ScrollButtons } from "../lib/scroll-buttons";
import { useBeforePaint } from "../lib/use-before-paint";
import { createThumb } from "../toggle-group/thumb";
import { type TabsListVariantProps, tabsListVariants, tabsSlots } from "./tabs-variants";

// Base UI gives every tab this role, also when another element renders it.
const TAB = '[role="tab"]';

// For the List's Glide axis.
const OrientationContext = createContext<Tabs.Root.Orientation>("horizontal");

export interface TabsRootProps extends Omit<Tabs.Root.Props, "className"> {
  className?: string | undefined;
}

/** The tabs and their panels: the list above the panel, or beside it when vertical. */
export function TabsRoot({
  className,
  orientation = "horizontal",
  ...props
}: TabsRootProps): ReactElement {
  return (
    <OrientationContext.Provider value={orientation}>
      <Tabs.Root
        data-slot="tabs"
        {...props}
        orientation={orientation}
        className={cn(tabsSlots.root, className)}
      />
    </OrientationContext.Provider>
  );
}

export interface TabsListProps extends Omit<Tabs.List.Props, "className">, TabsListVariantProps {
  className?: string | undefined;
  /** Chevron buttons at the end with more tabs beyond it, when they do not fit. @default true */
  scrollButtons?: boolean | undefined;
}

/**
 * The tabs: a flat well as wide as they are. When they do not fit, they scroll inside it, with the
 * edges fading where more tabs hide and a chevron button there. It draws the indicator that slides
 * under the active tab, and the hover highlight (Glide).
 */
export function TabsList({
  size = "md",
  scrollButtons = true,
  className,
  onClick,
  onFocus,
  children,
  ...props
}: TabsListProps): ReactElement {
  const orientation = useContext(OrientationContext);
  const vertical = orientation === "vertical";
  const glide = useGlide<HTMLDivElement>({
    items: TAB,
    skip: "[data-active]",
    axis: vertical ? "y" : "x",
  });
  const track = useRef<HTMLDivElement | null>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const merged = useMergedRefs(track, glide.ref);

  useBeforePaint(() => {
    if (!track.current || !indicator.current) return;
    const instance = createThumb(track.current, indicator.current, TAB, "data-active");
    return () => instance.destroy();
  }, []);
  useOverflowTrack(track, vertical, TAB, "data-active");

  return (
    <Tabs.List
      data-slot="tabs-list"
      {...props}
      className={cn(tabsListVariants({ size }), className)}
      data-size={size}
      onClick={(event) => {
        bringIn(event.target, TAB);
        onClick?.(event);
      }}
      onFocus={(event) => {
        bringFocusedIn(event.target, TAB);
        onFocus?.(event);
      }}
    >
      <div
        data-slot="tabs-track"
        data-orientation={orientation}
        ref={merged}
        className={tabsSlots.track}
      >
        <GlideHighlight glide={glide} />
        <span
          ref={indicator}
          data-slot="tabs-indicator"
          className={tabsSlots.indicator}
          aria-hidden="true"
        />
        {children}
      </div>
      {scrollButtons ? (
        <ScrollButtons
          track={track}
          vertical={vertical}
          item={TAB}
          slot="tabs-scroll-button"
          className={tabsSlots.scrollButton}
        />
      ) : null}
    </Tabs.List>
  );
}

export interface TabsTabProps extends Omit<Tabs.Tab.Props, "className"> {
  className?: string | undefined;
}

/**
 * One tab: Base UI's Tab. It holds any node; its text is wrapped in a span, so a tab with only an
 * icon is square.
 */
export function TabsTab({ className, children, ...props }: TabsTabProps): ReactElement {
  return (
    <Tabs.Tab data-slot="tabs-tab" {...props} className={cn(tabsSlots.tab, className)}>
      {Children.map(children, (child) =>
        typeof child === "string" || typeof child === "number" ? (
          <span data-slot="tabs-label" className={tabsSlots.label}>
            {child}
          </span>
        ) : (
          child
        ),
      )}
    </Tabs.Tab>
  );
}

export interface TabsPanelProps extends Omit<Tabs.Panel.Props, "className"> {
  className?: string | undefined;
}

/** What a tab shows: Base UI's Panel, with no padding of its own. */
export function TabsPanel({ className, ...props }: TabsPanelProps): ReactElement {
  return (
    <Tabs.Panel data-slot="tabs-panel" {...props} className={cn(tabsSlots.panel, className)} />
  );
}

export declare namespace TabsRoot {
  type Props = TabsRootProps;
  type State = Tabs.Root.State;
  type ChangeEventDetails = Tabs.Root.ChangeEventDetails;
}

export declare namespace TabsList {
  type Props = TabsListProps;
  type State = Tabs.List.State;
}

export declare namespace TabsTab {
  type Props = TabsTabProps;
  type State = Tabs.Tab.State;
}

export declare namespace TabsPanel {
  type Props = TabsPanelProps;
  type State = Tabs.Panel.State;
}
