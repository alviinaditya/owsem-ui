// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { Popover } from "@base-ui/react/popover";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { GlideHighlight, useGlide } from "../lib/glide/use-glide";
import { useMergedRefs } from "../lib/merge-refs";
import { useMentionContext } from "./mention-input-context";
import { mentionInputPopupVariants, mentionInputSlots } from "./mention-input-variants";
import { idOf, labelOf } from "./use-mention";

/** The box of the character at `at` in the mirror, which lies under the same character typed. */
function caretAnchor(mirror: { current: HTMLElement | null }, at: number, length: number) {
  return {
    get contextElement() {
      return mirror.current ?? undefined;
    },
    getBoundingClientRect(): DOMRect {
      const root = mirror.current;
      if (!root) return new DOMRect();
      const walk = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let left = at;
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const size = node.textContent?.length ?? 0;
        if (left < size) {
          const range = root.ownerDocument.createRange();
          range.setStart(node, left);
          range.setEnd(node, Math.min(size, left + length));
          return range.getBoundingClientRect();
        }
        left -= size;
      }
      return root.getBoundingClientRect();
    },
  };
}

export interface MentionInputPopupProps extends Omit<Popover.Popup.Props, "className"> {
  className?: string | undefined;
  /** The side of the caret it opens on, when there is room. @default "bottom" */
  side?: Popover.Positioner.Props["side"];
  /** @default "start" */
  align?: Popover.Positioner.Props["align"];
  /** The distance from the line. @default 6 */
  sideOffset?: Popover.Positioner.Props["sideOffset"];
  /** Where it is portalled to. @default document.body */
  container?: Popover.Portal.Props["container"];
}

/** The Popup, placed at the caret. The Root draws one when the app gives none. */
export function MentionPopup({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  container,
  ...props
}: MentionInputPopupProps): ReactElement {
  const { open, token, mirror, textarea, size, close } = useMentionContext("Popup");
  const direction = useDirection();
  const at = token?.start ?? 0;
  const length = token?.trigger.length ?? 1;
  // A new anchor when the text changes or scrolls, as the line it is on may have.
  const query = token?.query ?? "";
  const [scroll, setScroll] = useState({ top: 0, away: false });
  useEffect(() => {
    const area = textarea.current;
    if (!open || !area) return;
    const read = () => {
      if (mirror.current) mirror.current.scrollTop = area.scrollTop;
      const line = caretAnchor(mirror, at, length).getBoundingClientRect();
      const box = area.getBoundingClientRect();
      const away = line.bottom <= box.top || line.top >= box.bottom;
      setScroll({ top: area.scrollTop, away });
    };
    read();
    area.addEventListener("scroll", read);
    return () => area.removeEventListener("scroll", read);
  }, [open, textarea, mirror, at, length]);
  const anchor = useMemo(
    () => ({ ...caretAnchor(mirror, at, length), query, top: scroll.top }),
    [mirror, at, length, query, scroll.top],
  );
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next, details) => {
        // A press or focus in the text is not outside.
        const target = details.event?.target as Node | null;
        if (!next && !(target && textarea.current?.contains(target))) close();
      }}
    >
      <Popover.Portal container={container}>
        <Popover.Positioner
          data-slot="mention-input-positioner"
          className={mentionInputSlots.positioner}
          dir={direction}
          // Its trigger has scrolled out of sight.
          style={scroll.away ? { visibility: "hidden" } : undefined}
          anchor={anchor}
          side={side}
          align={align}
          sideOffset={sideOffset}
        >
          <Popover.Popup
            data-slot="mention-input-popup"
            data-size={size}
            // The listbox inside is the thing; the panel is only its face.
            role="presentation"
            {...props}
            initialFocus={false}
            finalFocus={false}
            className={cn(mentionInputPopupVariants({ size }), className)}
            // The textarea keeps focus and its caret.
            onMouseDown={(event) => {
              props.onMouseDown?.(event);
              event.preventDefault();
            }}
          >
            {children ?? (
              <>
                <MentionList />
                <MentionEmpty />
              </>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function MentionInputPopup(props: MentionInputPopupProps): ReactElement {
  const { setOwnPopup } = useMentionContext("Popup");
  useLayoutEffect(() => {
    setOwnPopup(true);
    return () => setOwnPopup(false);
  }, [setOwnPopup]);
  return <MentionPopup {...props} />;
}

export interface MentionInputListProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "children"> {
  className?: string | undefined;
  /** A function that draws each match. @default (item) => <MentionInput.Item item={item} /> */
  // biome-ignore lint/suspicious/noExplicitAny: each trigger has its own item type
  children?: ((item: any, index: number) => ReactNode) | undefined;
}

const ITEMS = '[role="option"]';

/** The matches. It is gone while there are none. */
export function MentionList({
  className,
  children,
  render,
  ref,
  ...props
}: MentionInputListProps): ReactElement | null {
  const { listId, labels, matches, active, trigger } = useMentionContext("List");
  const glide = useGlide<HTMLDivElement>({ axis: "y", items: ITEMS });
  const { setActive } = glide;
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const own = useMergedRefs<HTMLDivElement>(glide.ref, setList);
  const merged = useMergedRefs<HTMLDivElement>(own, ref);
  // The keyboard's item is lit, and kept in view; the text keeps focus.
  // biome-ignore lint/correctness/useExhaustiveDependencies: new matches move the lit row
  useEffect(() => {
    const item = list?.querySelectorAll<HTMLElement>(ITEMS)[active];
    if (!item) return;
    setActive(item);
    const scroller = item.closest<HTMLElement>('[role="listbox"]');
    if (!scroller) return;
    const room = scroller.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    if (box.top < room.top) scroller.scrollTop -= room.top - box.top;
    else if (box.bottom > room.bottom) scroller.scrollTop += box.bottom - room.bottom;
  }, [list, active, matches, setActive]);
  const element = useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input-list",
        "aria-label": labels.suggestions,
        className: cn(mentionInputSlots.list, className),
        children: (
          <>
            <GlideHighlight glide={glide} />
            {matches.map((item, index) =>
              children ? (
                children(item, index)
              ) : (
                <MentionItem key={trigger ? idOf(trigger, item) : String(item)} item={item} />
              ),
            )}
          </>
        ),
      } as ComponentProps<"div">,
      { ...props, id: listId, role: "listbox" },
    ),
  });
  return matches.length > 0 ? element : null;
}

export interface MentionInputItemProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  /** The item it picks, one of the trigger's `items`. */
  item: unknown;
  className?: string | undefined;
}

/** A match. */
export function MentionItem({
  item,
  className,
  children,
  render,
  ref,
  ...props
}: MentionInputItemProps): ReactElement {
  const { listId, matches, active, trigger, setActive, pick } = useMentionContext("Item");
  const index = matches.indexOf(item);
  const highlighted = index === active;
  const content =
    children ??
    trigger?.renderItem?.(item) ??
    (trigger ? (
      <span data-slot="mention-input-item-text" className={mentionInputSlots.itemText}>
        {labelOf(trigger, item)}
      </span>
    ) : null);
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input-item",
        "aria-selected": highlighted,
        tabIndex: -1,
        className: cn(mentionInputSlots.item, className),
        children: content,
        onPointerMove: () => {
          if (!highlighted) setActive(index);
        },
        onClick: () => pick(item),
      } as ComponentProps<"div">,
      {
        ...props,
        id: `${listId}-${index}`,
        role: "option",
        "data-highlighted": highlighted ? "" : undefined,
      } as object,
    ),
  });
  return element;
}

export type MentionInputEmptyProps = Omit<useRender.ComponentProps<"div">, "className"> & {
  className?: string | undefined;
};

/** What shows in place of the list when nothing matches, or while items load. */
export function MentionEmpty({
  className,
  children,
  render,
  ref,
  ...props
}: MentionInputEmptyProps): ReactElement | null {
  const { matches, trigger, labels } = useMentionContext("Empty");
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input-empty",
        className: cn(mentionInputSlots.empty, className),
        children: children ?? (trigger?.loading ? labels.loading : labels.empty),
      } as ComponentProps<"div">,
      props,
    ),
  });
  return matches.length > 0 ? null : element;
}
