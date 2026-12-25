// Generated from components/sidebar by scripts/build-tailwind.ts; do not edit.
"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useDirection } from "@base-ui/react/direction-provider";
import { useRender } from "@base-ui/react/use-render";
import {
  Children,
  type ComponentProps,
  createContext,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "../lib/cn";
import { GlideHighlight, useGlide } from "../lib/glide/use-glide";
import { useMergedRefs } from "../lib/merge-refs";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { trackPointerType, useScrollLock } from "../lib/scroll-lock";
import { useBeforePaint } from "../lib/use-before-paint";
import { createIndicator } from "./sidebar.indicator";
import { sidebarSlots } from "./sidebar-variants";

// Rows are found by their data-slot, never by class. A row with actions is lit as a whole, so the
// highlight stays while the pointer is on one of its buttons.
const ROWS = [
  ':is([data-slot="sidebar-link"], [data-slot="sidebar-sub-menu-trigger"]):not([data-actions] > *)',
  ':is([data-slot="sidebar-item"], [data-slot="sidebar-sub-row"])[data-actions]',
].join(", ");

export interface SidebarContextValue {
  /** Whether the desktop sidebar is open. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Flips the state of the current mode: `open` on desktop, `mobileOpen` on mobile. */
  toggle: () => void;
  /** Whether `mobileQuery` matches, so the sidebar is a drawer. */
  mobile: boolean;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

interface InternalContext extends SidebarContextValue {
  rootId: string;
}

const SidebarContext = createContext<InternalContext | null>(null);

/** The sidebar's state, from anywhere under a `Sidebar.Provider`. */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar needs a Sidebar.Provider above it.");
  return context;
}

/** An open state that follows `value` when given, and keeps its own otherwise. */
function useOpenFlag(
  value: boolean | undefined,
  initial: boolean,
  onChange: ((open: boolean) => void) | undefined,
): [boolean, (open: boolean) => void] {
  const [own, setOwn] = useState(initial);
  const current = value ?? own;
  const latest = useRef({ value, onChange });
  useBeforePaint(() => {
    latest.current = { value, onChange };
  });
  const set = useCallback((next: boolean) => {
    if (latest.current.value === undefined) setOwn(next);
    latest.current.onChange?.(next);
  }, []);
  return [current, set];
}

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(query).matches,
    () => false,
  );
}

export interface SidebarProviderProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
  /** Controlled desktop state. */
  open?: boolean | undefined;
  /** @default true */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Controlled drawer state (mobile). */
  mobileOpen?: boolean | undefined;
  /** @default false */
  defaultMobileOpen?: boolean | undefined;
  onMobileOpenChange?: ((open: boolean) => void) | undefined;
  /** The media query under which the sidebar is a drawer. @default "(max-width: 767px)" */
  mobileQuery?: string | undefined;
  /** The key that, with Ctrl or Cmd, toggles the sidebar; `false` turns it off. @default "b" */
  shortcut?: string | false | undefined;
}

/**
 * Holds the state of both modes, so a `Sidebar.Trigger` can sit anywhere under it. It renders a
 * `div` (a real box, `display: flex`) that carries `data-sidebar-state="open|closed"` for the
 * current mode and `data-sidebar-mobile` while the sidebar is a drawer, so the page around the
 * sidebar can be laid out from CSS.
 */
export function SidebarProvider({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  mobileOpen: mobileOpenProp,
  defaultMobileOpen = false,
  onMobileOpenChange,
  mobileQuery = "(max-width: 767px)",
  shortcut = "b",
  className,
  render,
  ref,
  ...props
}: SidebarProviderProps): ReactElement {
  const rootId = useId();
  const [open, setOpen] = useOpenFlag(openProp, defaultOpen, onOpenChange);
  const [mobileOpen, setMobileOpen] = useOpenFlag(
    mobileOpenProp,
    defaultMobileOpen,
    onMobileOpenChange,
  );
  const mobile = useMediaQuery(mobileQuery);

  const toggle = useCallback(
    () => (mobile ? setMobileOpen(!mobileOpen) : setOpen(!open)),
    [mobile, mobileOpen, open, setMobileOpen, setOpen],
  );
  const toggleRef = useRef(toggle);
  useBeforePaint(() => {
    toggleRef.current = toggle;
  });

  useEffect(() => {
    if (shortcut === false) return;
    const key = shortcut.toLowerCase();
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !(event.metaKey || event.ctrlKey)) return;
      if (event.altKey || event.shiftKey || event.key.toLowerCase() !== key) return;
      if (event.target instanceof HTMLElement && event.target.isContentEditable) return;
      event.preventDefault();
      toggleRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const value = useMemo<InternalContext>(
    () => ({ rootId, open, setOpen, toggle, mobile, mobileOpen, setMobileOpen }),
    [rootId, open, setOpen, toggle, mobile, mobileOpen, setMobileOpen],
  );
  const shown = mobile ? mobileOpen : open;
  return (
    <SidebarContext.Provider value={value}>
      {useRender({
        defaultTagName: "div",
        render,
        ref,
        props: {
          "data-slot": "sidebar-provider",
          ...props,
          className: cn(sidebarSlots.provider, className),
          "data-sidebar-state": shown ? "open" : "closed",
          "data-sidebar-mobile": mobile ? "" : undefined,
        },
      })}
    </SidebarContext.Provider>
  );
}

export interface SidebarRootProps extends Omit<useRender.ComponentProps<"nav">, "className"> {
  className?: string | undefined;
  /** Where the drawer is rendered on mobile. Default: `document.body`. */
  container?: BaseDialog.Portal.Props["container"];
  /**
   * What a closed desktop sidebar does with its room. `"keep"`: its box stays and the page beside it
   * does not move. `"release"`: the page takes the inline size back while the sidebar slides out, and
   * gives it up again on open. The mobile drawer is not affected. @default "keep"
   */
  space?: "keep" | "release" | undefined;
}

/**
 * The sidebar. On desktop a `nav` labelled "Sidebar" (set `aria-label` to rename it): closed, it
 * slides out, fades, turns `inert`, and leaves its box for the page to reclaim (see the Provider's
 * data attributes). On mobile it is a modal drawer (Base UI Dialog) from the inline start, with
 * a focus trap, Esc, a scrim, and a quiet scroll lock. Its width is its CSS `inline-size`
 * (default 248px), set it with a class or `style`.
 */
export function SidebarRoot({
  className,
  container,
  space = "keep",
  render,
  children,
  "aria-label": label = "Sidebar",
  ref,
  ...props
}: SidebarRootProps): ReactElement {
  const sidebar = useSidebar() as InternalContext;
  if (sidebar.mobile) {
    return (
      <MobileDrawer
        open={sidebar.mobileOpen}
        onOpenChange={sidebar.setMobileOpen}
        id={sidebar.rootId}
        className={className}
        container={container}
        render={render}
        label={label}
        forwardedRef={ref}
        rest={props}
      >
        {children}
      </MobileDrawer>
    );
  }
  return (
    <DesktopRoot
      open={sidebar.open}
      release={space === "release"}
      id={sidebar.rootId}
      className={className}
      render={render}
      label={label}
      forwardedRef={ref}
      rest={props}
    >
      {children}
    </DesktopRoot>
  );
}

/**
 * Measures the box for `release`: a percentage margin would be of the parent, not of the sidebar,
 * and CSS cannot read its own width. The observer only fires when the width changes, never at rest.
 */
function useRoomVar(release: boolean): (node: HTMLElement | null) => void {
  const [node, setNode] = useState<HTMLElement | null>(null);
  useBeforePaint(() => {
    if (!node || !release) return;
    const measure = () => node.style.setProperty("--_w", `${node.offsetWidth}px`);
    // Measured before the first paint, and only then may the margin transition, so it never runs on load.
    measure();
    void node.offsetWidth;
    node.setAttribute("data-ready", "");
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.removeAttribute("data-ready");
      node.style.removeProperty("--_w");
    };
  }, [node, release]);
  return setNode;
}

function DesktopRoot({
  open,
  release,
  id,
  className,
  render,
  label,
  forwardedRef,
  rest,
  children,
}: {
  open: boolean;
  release: boolean;
  id: string;
  className: string | undefined;
  render: SidebarRootProps["render"];
  label: string;
  forwardedRef: Ref<HTMLElement> | undefined;
  rest: Record<string, unknown>;
  children: ReactNode;
}): ReactElement {
  const ref = useMergedRefs(useRoomVar(release), forwardedRef);
  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: {
      "data-slot": "sidebar",
      id,
      "aria-label": label,
      ...rest,
      ...(open ? undefined : { inert: true }),
      className: cn(sidebarSlots.root, className),
      "data-state": open ? "open" : "closed",
      "data-space": release ? "release" : undefined,
      children,
    },
  });
}

function MobileDrawer({
  open,
  onOpenChange,
  id,
  className,
  container,
  render,
  label,
  forwardedRef,
  rest,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: string;
  className: string | undefined;
  container: SidebarRootProps["container"];
  render: SidebarRootProps["render"];
  label: string;
  forwardedRef: Ref<HTMLElement> | undefined;
  rest: Record<string, unknown>;
  children: ReactNode;
}): ReactElement {
  const direction = useDirection();
  const [self, setSelf] = useState<HTMLElement | null>(null);
  const popup = useRef<HTMLElement | null>(null);
  useEffect(trackPointerType, []);
  useScrollLock(self, open);
  const merged = useMergedRefs(popup, useMergedRefs(setSelf, forwardedRef));
  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <BaseDialog.Portal container={container}>
        <BaseDialog.Backdrop
          data-slot="sidebar-backdrop"
          className={sidebarSlots.backdrop}
          forceRender
        />
        <BaseDialog.Popup
          data-slot="sidebar"
          {...(rest as object)}
          id={id}
          ref={merged as never}
          dir={direction}
          // The drawer itself, so no row shows a focus ring at once; Tab goes to the first.
          initialFocus={() => popup.current}
          aria-label={label}
          className={cn(sidebarSlots.root, className)}
          data-mobile=""
          render={render as never}
        >
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export interface SidebarHeaderProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** Fixed above the scrolling `Content`: a logo, a search field, a trigger. */
export function SidebarHeader({
  className,
  render,
  ref,
  ...props
}: SidebarHeaderProps): ReactElement {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      "data-slot": "sidebar-header",
      ...props,
      className: cn(sidebarSlots.header, className),
    },
  });
}

export interface SidebarFooterProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** Fixed below the scrolling `Content`. */
export function SidebarFooter({
  className,
  render,
  ref,
  ...props
}: SidebarFooterProps): ReactElement {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      "data-slot": "sidebar-footer",
      ...props,
      className: cn(sidebarSlots.footer, className),
    },
  });
}

const ScrollerContext = createContext<RefObject<HTMLElement | null> | null>(null);
const GroupContext = createContext<string | undefined>(undefined);

export interface SidebarContentProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/**
 * The scrolling middle, which also holds the hover highlight (Glide) that slides between items and
 * stays off the active one. The active item scrolls into view in it, and the page never scrolls.
 */
export function SidebarContent({
  className,
  render,
  children,
  ref,
  ...props
}: SidebarContentProps): ReactElement {
  const glide = useGlide<HTMLDivElement>({
    items: ROWS,
    skip: "[data-active], [data-active-child], [data-disabled]",
    // Disabled rows keep their box, so the highlight fades over them, not onto a neighbor.
    isDisabled: () => false,
  });
  const scroller = useRef<HTMLDivElement | null>(null);
  const merged = useMergedRefs(scroller, useMergedRefs(glide.ref, ref));
  // Edge fades: data-overflow-start/-end say which side has more to scroll. Passive, idle-free.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollHeight - el.clientHeight;
      el.toggleAttribute("data-overflow-start", el.scrollTop > 1);
      el.toggleAttribute("data-overflow-end", max - el.scrollTop > 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of Array.from(el.children)) observer.observe(child);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);
  return (
    <ScrollerContext.Provider value={scroller}>
      {useRender({
        defaultTagName: "div",
        render,
        ref: merged,
        props: {
          "data-slot": "sidebar-content",
          ...props,
          className: cn(sidebarSlots.content, className),
          children: (
            <>
              <GlideHighlight glide={glide} />
              {children}
            </>
          ),
        },
      })}
    </ScrollerContext.Provider>
  );
}

export interface SidebarIndicatorProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/**
 * The marker of the current page: a tinted background behind the active `Item`, with a small dot
 * in the gutter at its start end. Render it once inside `Content`; it scrolls with the list. To a
 * new item the background shrinks into a drop, the drop drips there, lands with a small splat and
 * spreads out to fill the new background, in the same time near or far. A click on an item moves
 * it there at once, before the page catches up, and it returns if `active` does not change within
 * 3 seconds. Hidden while no item is active. It draws an SVG inside its `span`.
 */
export function SidebarIndicator({
  className,
  render,
  ref,
  ...props
}: SidebarIndicatorProps): ReactElement {
  const scroller = useContext(ScrollerContext);
  const own = useRef<HTMLElement | null>(null);
  const merged = useMergedRefs(own, ref);
  useEffect(() => {
    const root = scroller?.current;
    const pill = own.current;
    if (!root || !pill) return;
    return createIndicator(root, pill).destroy;
  }, [scroller]);
  return useRender({
    defaultTagName: "span",
    render,
    ref: merged,
    props: {
      "data-slot": "sidebar-indicator",
      "aria-hidden": true,
      ...props,
      className: cn(sidebarSlots.indicator, className),
    },
  });
}

export interface SidebarGroupProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A labelled set of items; its `GroupLabel` names it. */
export function SidebarGroup({
  className,
  render,
  ref,
  ...props
}: SidebarGroupProps): ReactElement {
  const labelId = useId();
  return (
    <GroupContext.Provider value={labelId}>
      {useRender({
        defaultTagName: "div",
        render,
        ref,
        props: {
          "data-slot": "sidebar-group",
          role: "group",
          "aria-labelledby": labelId,
          ...props,
          className: cn(sidebarSlots.group, className),
        },
      })}
    </GroupContext.Provider>
  );
}

/** What the parts with buttons of their own share. */
interface WithActions {
  /**
   * Buttons at the end of the row (`Sidebar.ItemAction`, up to three), beside the row and never
   * inside its link or button.
   */
  actions?: ReactNode;
  /**
   * `"hover"`: the actions show while the row is hovered or holds the focus, while a popup opened
   * from them is open, and always where there is no hover. `"always"`: they never hide.
   * @default "hover"
   */
  showActions?: "hover" | "always" | undefined;
}

/** The attributes of a row with actions, which its styles read. */
function actionsState(actions: ReactNode, showActions: WithActions["showActions"]) {
  const has = actions !== undefined && actions !== null && actions !== false;
  return {
    "data-actions": has ? "" : undefined,
    "data-show-actions": has && showActions === "always" ? "always" : undefined,
  };
}

function Actions({ children }: { children: ReactNode }): ReactElement {
  return (
    <span data-slot="sidebar-item-actions" className={sidebarSlots.actions}>
      {children}
    </span>
  );
}

export interface SidebarGroupLabelProps
  extends Omit<useRender.ComponentProps<"div">, "className">,
    WithActions {
  className?: string | undefined;
}

/** The small uppercase heading of a group; `render` can make it a real heading. */
export function SidebarGroupLabel({
  className,
  render,
  actions,
  showActions,
  ref,
  ...props
}: SidebarGroupLabelProps): ReactElement {
  const id = useContext(GroupContext);
  const state = actionsState(actions, showActions);
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      "data-slot": "sidebar-group-label",
      id,
      ...props,
      className: cn(sidebarSlots.groupLabel, className),
    },
  });
  const has = state["data-actions"] !== undefined;
  // The buttons sit beside the label, so they are no part of the group's name. The box around the
  // label is always there, bare without actions, so adding one never remounts the label.
  return (
    <div
      data-slot="sidebar-group-header"
      className={has ? sidebarSlots.groupHeader : undefined}
      {...state}
    >
      {element}
      {has ? <Actions>{actions}</Actions> : null}
    </div>
  );
}

export interface SidebarListProps extends Omit<useRender.ComponentProps<"ul">, "className"> {
  className?: string | undefined;
}

/** The items of a group (`ul`). */
export function SidebarList({ className, render, ref, ...props }: SidebarListProps): ReactElement {
  return useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: {
      // Safari drops the list role from a list without bullets.
      role: "list",
      ...props,
      // Found by this, so it stays.
      "data-slot": "sidebar-list",
      className: cn(sidebarSlots.list, className),
    },
  });
}

/** Scrolls `el` into view inside `scroller` only, by the least distance. */
function reveal(scroller: HTMLElement, el: HTMLElement, smooth: boolean): void {
  const pad = 8;
  const box = scroller.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  // Folded away: there is nothing to bring into view.
  if (!rect.height) return;
  let delta = 0;
  if (rect.top < box.top + pad) delta = rect.top - box.top - pad;
  else if (rect.bottom > box.bottom - pad) delta = rect.bottom - box.bottom + pad;
  if (!delta) return;
  const still = prefersReducedMotion();
  scroller.scrollTo({
    top: scroller.scrollTop + delta,
    behavior: smooth && !still ? "smooth" : "auto",
  });
}

/** Neighboring text in one truncating span, so `Projects ({count})` stays one piece. */
function label(children: ReactNode): ReactNode {
  const out: ReactNode[] = [];
  let text = "";
  const flush = () => {
    if (!text) return;
    out.push(
      <span key={`text-${out.length}`} data-slot="sidebar-label" className={sidebarSlots.label}>
        {text}
      </span>,
    );
    text = "";
  };
  for (const child of Children.toArray(children)) {
    if (typeof child === "string" || typeof child === "number") text += child;
    else {
      flush();
      out.push(child);
    }
  }
  flush();
  return out;
}

/**
 * A row with actions is Glide's item, and Glide clicks its item on a gap click: that click, and one
 * on the row itself, is passed on to the row's link or trigger. Listened for natively, since the row
 * is no control of its own: the keyboard uses the link or the trigger inside.
 */
function useForwardClick(to: RefObject<HTMLElement | null>) {
  return useCallback(
    (row: HTMLElement | null) => {
      if (!row) return;
      const forward = (event: Event) => {
        if (event.target === row) to.current?.click();
      };
      row.addEventListener("click", forward);
      return () => row.removeEventListener("click", forward);
    },
    [to],
  );
}

interface Branch {
  open: boolean;
  disabled: boolean;
  /** Whether the current page is somewhere inside. */
  holds: boolean;
  /** Says the current page is inside, to this branch and the ones around it; returns the undo. */
  hold: () => () => void;
}

const BranchContext = createContext<Branch | null>(null);

export interface SidebarItemProps
  extends Omit<useRender.ComponentProps<"a">, "className">,
    WithActions {
  className?: string | undefined;
  /** Marks the current page; the same as `aria-current="page"`. */
  active?: boolean | undefined;
  /** Not available yet: muted, no highlight, no navigation, out of the tab order. */
  disabled?: boolean | undefined;
}

/**
 * One entry: an `li` holding an `<a>` (`render` swaps it for a router's link; every other prop,
 * `className` and `ref` included, goes to that link). Text children are truncated with an
 * ellipsis. The current one has `aria-current="page"` and `data-active`.
 */
export function SidebarItem({
  className,
  render,
  active,
  disabled,
  children,
  onClick,
  href,
  actions,
  showActions,
  ref,
  ...props
}: SidebarItemProps): ReactElement {
  const sidebar = useContext(SidebarContext);
  const scroller = useContext(ScrollerContext);
  const current = props["aria-current"];
  const isActive = active ?? (current !== undefined && current !== false && current !== "false");
  const link = useRef<HTMLAnchorElement | null>(null);
  const merged = useMergedRefs(link, ref);
  const first = useRef(true);

  useEffect(() => {
    const body = scroller?.current;
    if (isActive && body && link.current) reveal(body, link.current, !first.current);
    first.current = false;
  }, [isActive, scroller]);

  const hold = useContext(BranchContext)?.hold;
  useBeforePaint(() => (isActive ? hold?.() : undefined), [isActive, hold]);
  const row = useForwardClick(link);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (sidebar?.mobile && !event.defaultPrevented) sidebar.setMobileOpen(false);
  };
  const state = {
    "data-active": isActive ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
  };
  return (
    <li
      ref={row}
      data-slot="sidebar-item"
      className={sidebarSlots.item}
      {...state}
      {...actionsState(actions, showActions)}
    >
      {useRender({
        defaultTagName: "a",
        render,
        ref: merged,
        props: {
          ...props,
          href: disabled ? undefined : href,
          className: cn(sidebarSlots.link, className),
          "aria-current": isActive ? "page" : current,
          "aria-disabled": disabled ? true : undefined,
          tabIndex: disabled ? -1 : props.tabIndex,
          onClick: handleClick,
          ...state,
          // Found by this, so it stays.
          "data-slot": "sidebar-link",
          children: label(children),
        },
      })}
      {actionsState(actions, showActions)["data-actions"] === "" ? (
        <Actions>{actions}</Actions>
      ) : null}
    </li>
  );
}

export interface SidebarItemIconProps extends Omit<ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** An optional leading icon, sized 1rem; decorative unless you set `aria-label`. */
export function SidebarItemIcon({ className, ...props }: SidebarItemIconProps): ReactElement {
  return (
    <span
      data-slot="sidebar-item-icon"
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(sidebarSlots.icon, className)}
    />
  );
}

export interface SidebarItemBadgeProps extends Omit<ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** A small tag at the end of an item, such as "New". */
export function SidebarItemBadge({ className, ...props }: SidebarItemBadgeProps): ReactElement {
  return (
    <span data-slot="sidebar-item-badge" {...props} className={cn(sidebarSlots.badge, className)} />
  );
}

export interface SidebarItemActionProps
  extends Omit<useRender.ComponentProps<"button">, "className" | "aria-label"> {
  className?: string | undefined;
  /** The button's name: it holds only an icon. */
  "aria-label": string;
}

/**
 * An icon button in a row's `actions`. It navigates nowhere and closes nothing by itself; `render`
 * can make it a `Menu.Trigger`.
 */
export function SidebarItemAction({
  className,
  render,
  ref,
  ...props
}: SidebarItemActionProps): ReactElement {
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      // A `render` element brings its own type, or is no button at all.
      ...(render ? undefined : { type: "button" as const }),
      ...props,
      // Found by this, so it stays.
      "data-slot": "sidebar-item-action",
      className: cn(sidebarSlots.action, className),
    },
  });
}

export interface SidebarSubMenuProps extends Omit<BaseCollapsible.Root.Props, "className" | "ref"> {
  className?: string | undefined;
  ref?: Ref<HTMLLIElement> | undefined;
}

/**
 * A branch that folds: an `li` (a Base UI Collapsible) holding a `SubMenuTrigger` and a `SubList`.
 * It starts folded; pass `defaultOpen` to the one that holds the current page if it should not.
 */
export function SidebarSubMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  render,
  ref,
  ...props
}: SidebarSubMenuProps): ReactElement {
  const [own, setOwn] = useState(defaultOpen);
  const open = openProp ?? own;
  const [count, setCount] = useState(0);
  const outer = useContext(BranchContext)?.hold;
  const hold = useCallback(() => {
    setCount((n) => n + 1);
    const release = outer?.();
    return () => {
      setCount((n) => n - 1);
      release?.();
    };
  }, [outer]);
  const holds = count > 0;
  const disabled = !!props.disabled;
  const branch = useMemo(() => ({ open, disabled, holds, hold }), [open, disabled, holds, hold]);
  return (
    <BranchContext.Provider value={branch}>
      <BaseCollapsible.Root
        data-slot="sidebar-sub-menu"
        {...props}
        open={open}
        onOpenChange={(next, details) => {
          onOpenChange?.(next, details);
          if (!details.isCanceled) setOwn(next);
        }}
        render={render ?? <li />}
        ref={ref as Ref<HTMLDivElement> | undefined}
        className={cn(sidebarSlots.subMenu, className)}
      />
    </BranchContext.Provider>
  );
}

export interface SidebarSubMenuTriggerLabels {
  /**
   * Read after the trigger's name while it is folded over the current page.
   * @default "Contains the current page"
   */
  activeChild?: string | undefined;
}

export interface SidebarSubMenuTriggerProps
  extends Omit<BaseCollapsible.Trigger.Props, "className">,
    WithActions {
  className?: string | undefined;
  /** Replaces the chevron; `null` leaves it out. It sits at the end of the row. */
  icon?: ReactNode;
  /** The words for screen readers. */
  labels?: SidebarSubMenuTriggerLabels | undefined;
}

/**
 * The row that folds its `SubList`: a button that looks like an `Item`, so `ItemIcon` and
 * `ItemBadge` fit in it. While it is folded over the current page it has `data-active-child`, and
 * is described as containing it.
 */
export function SidebarSubMenuTrigger({
  className,
  children,
  icon,
  actions,
  showActions,
  labels,
  disabled: ownDisabled,
  "aria-describedby": describedBy,
  ref,
  ...props
}: SidebarSubMenuTriggerProps): ReactElement {
  const branch = useContext(BranchContext);
  const scroller = useContext(ScrollerContext);
  const own = useRef<HTMLElement | null>(null);
  const merged = useMergedRefs(own, ref);
  const noteId = useId();
  const row = useForwardClick(own);
  const open = branch?.open;
  const wasOpen = useRef(open);
  const current = !!branch?.holds && !branch.open;
  const disabled = ownDisabled ?? branch?.disabled ?? false;

  useEffect(() => {
    // Smoothly only for a fold: on load, the branch learns that it holds the page a render late.
    const folded = wasOpen.current !== open;
    wasOpen.current = open;
    const body = scroller?.current;
    if (current && body && own.current) reveal(body, own.current, folded);
  }, [current, open, scroller]);

  const state = { "data-active-child": current ? "" : undefined };
  return (
    <div
      ref={row}
      data-slot="sidebar-sub-row"
      className={sidebarSlots.subRow}
      {...state}
      data-disabled={disabled ? "" : undefined}
      {...actionsState(actions, showActions)}
    >
      <BaseCollapsible.Trigger
        {...props}
        {...state}
        disabled={disabled}
        data-disabled={disabled ? "" : undefined}
        ref={merged as Ref<HTMLButtonElement>}
        aria-describedby={current ? cn(describedBy, noteId) : describedBy}
        className={cn(sidebarSlots.link, sidebarSlots.subMenuTrigger, className)}
        // Found by this, so it stays.
        data-slot="sidebar-sub-menu-trigger"
      >
        {label(children)}
        {icon === null ? null : (
          <span data-slot="sidebar-chevron" aria-hidden="true" className={sidebarSlots.chevron}>
            {icon ?? <Chevron />}
          </span>
        )}
      </BaseCollapsible.Trigger>
      {/* Hidden, and still read as the description; the button's name stays as it is. */}
      {current ? (
        <span id={noteId} hidden>
          {labels?.activeChild ?? "Contains the current page"}
        </span>
      ) : null}
      {actionsState(actions, showActions)["data-actions"] === "" ? (
        <Actions>{actions}</Actions>
      ) : null}
    </div>
  );
}

/** Two strokes that turn about their own centers, as Accordion's: down, flat, then up. */
function Chevron(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className={sidebarSlots.stroke} data-side="start" d="m6 9 6 6" />
      <path className={sidebarSlots.stroke} data-side="end" d="m12 15 6-6" />
    </svg>
  );
}

export interface SidebarSubListProps
  extends Omit<BaseCollapsible.Panel.Props, "className" | "keepMounted" | "hiddenUntilFound"> {
  className?: string | undefined;
}

/**
 * The folding items: the Collapsible panel, whose height opens and closes, holding a `ul`. Folded,
 * they stay in the page but are `hidden`: out of the tab order and the accessibility tree.
 */
export function SidebarSubList({
  className,
  children,
  ...props
}: SidebarSubListProps): ReactElement {
  return (
    <BaseCollapsible.Panel
      {...props}
      // The current page inside must stay findable while folded.
      keepMounted
      // Found by this, so it stays.
      data-slot="sidebar-sub-list"
      className={cn(sidebarSlots.subList, className)}
    >
      {/* biome-ignore lint/a11y/noRedundantRoles: Safari drops the list role without bullets */}
      <ul role="list" data-slot="sidebar-sub-items" className={sidebarSlots.subItems}>
        {children}
      </ul>
    </BaseCollapsible.Panel>
  );
}

export interface SidebarTriggerProps extends Omit<useRender.ComponentProps<"button">, "className"> {
  className?: string | undefined;
}

/**
 * A button that toggles the sidebar of the current mode (the drawer on mobile). It can sit
 * anywhere under the Provider. Named "Toggle sidebar" unless you pass `aria-label` or children.
 */
export function SidebarTrigger({
  className,
  render,
  children,
  onClick,
  ref,
  ...props
}: SidebarTriggerProps): ReactElement {
  const sidebar = useSidebar() as InternalContext;
  const shown = sidebar.mobile ? sidebar.mobileOpen : sidebar.open;
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      "data-slot": "sidebar-trigger",
      type: "button",
      "aria-label": children ? undefined : "Toggle sidebar",
      "aria-expanded": shown,
      "aria-controls": !sidebar.mobile || sidebar.mobileOpen ? sidebar.rootId : undefined,
      ...props,
      className: cn(sidebarSlots.trigger, className),
      "data-state": shown ? "open" : "closed",
      "data-mobile": sidebar.mobile ? "" : undefined,
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) sidebar.toggle();
      },
      children: children ?? <PanelLeftIcon />,
    },
  });
}

function PanelLeftIcon(): ReactElement {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="3" width="12" height="10" rx="2.5" />
      <path d="M6.25 3v10" />
    </svg>
  );
}

export declare namespace SidebarSubMenu {
  type Props = SidebarSubMenuProps;
  type State = BaseCollapsible.Root.State;
  type ChangeEventReason = BaseCollapsible.Root.ChangeEventReason;
  type ChangeEventDetails = BaseCollapsible.Root.ChangeEventDetails;
}

export declare namespace SidebarSubMenuTrigger {
  type Props = SidebarSubMenuTriggerProps;
  type State = BaseCollapsible.Trigger.State;
}

export declare namespace SidebarSubList {
  type Props = SidebarSubListProps;
  type State = BaseCollapsible.Panel.State;
}
