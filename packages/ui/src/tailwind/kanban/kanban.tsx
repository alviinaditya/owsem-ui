// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { GooFilter } from "../lib/goo";
import { useMergedRefs } from "../lib/merge-refs";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";
import { Button, IconButton } from "../button/button";
import { type CardDrag, type CardHost, createCardDrag, type Gap } from "./card-drag";
import { type ColumnHost, createColumnDrag } from "./column-drag";
import { cardOf, columnOf, frameOf, isRtl } from "./kanban-dom";
import { ICONS } from "./kanban-icons";
import { Glyph, KanbanColumnMenu } from "./kanban-menu";
import { COLS, GHOST, ROWS, SPRING_LOAD_MS } from "./kanban-motion";
import { enter, morph, type Snapshot, slide, snapshot } from "./kanban-slides";
import {
  KANBAN_LABELS,
  type KanbanColumn,
  type KanbanItem,
  type KanbanLabels,
  type KanbanMenuItem,
  type KanbanRootProps,
} from "./kanban-types";
import { kanbanSlots } from "./kanban-variants";

// The goo's shapes: the body's strips and card, and for the goo layer the slot, the neck, and
// the two swells before them.
const BODY = Array.from({ length: ROWS + COLS + 1 }, (_, i) => `body-${i}`);
const ALL = [...Array.from({ length: 6 }, (_, i) => `extra-${i}`), ...BODY];

/**
 * A board of columns of cards. A card comes off like taffy, its body bends as it moves, and it
 * lands with a plop; columns collapse, have menus, and (with `onColumnMove`) can be dragged.
 */
export function KanbanRoot<T extends KanbanItem>({
  columns,
  renderCard,
  onMove,
  onColumnMove,
  onAddCard,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  columnMenu,
  getLabel,
  labels,
  className,
  render,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  ...props
}: KanbanRootProps<T>): ReactElement {
  const L: KanbanLabels = { ...KANBAN_LABELS, ...labels };
  const uid = `kanban-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [drag, setDrag] = useState<CardDrag<T> | null>(null);
  const [gaps, setGaps] = useState<Gap[]>([]);
  const [armed, setArmed] = useState<string | null>(null); // a collapsed column about to open
  const [order, setOrder] = useState<string[] | null>(null); // while a column is dragged
  const [lifted, setLifted] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ column: string; rtl: boolean } | null>(null);
  const [said, setSaid] = useState({ text: "", n: 0 });
  // Bumped when a card is put down, so its element starts afresh: it served as a gap.
  const [fresh, setFresh] = useState<Record<string, number>>({});
  const [ownCollapsed, setOwnCollapsed] = useState<string[]>(defaultCollapsed ?? []);
  const folded = collapsed ?? ownCollapsed;

  const rootRef = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs<HTMLDivElement>(rootRef, ref);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const gooRef = useRef<HTMLDivElement>(null);
  const placeRef = useRef<HTMLDivElement>(null);
  // What the next render has to act on.
  const pending = useRef<{
    focusCard: string | null;
    focusColumn: { id: string; slot: string } | null;
    flip: Snapshot | null;
    morphs: Map<string, { from: DOMRect; to: boolean }>;
    /** A fold asked for, to announce once it has happened. */
    said: { id: string; to: boolean } | null;
    /** An add button pressed, and the board's cards then: the new one may take focus. */
    add: { column: string; cards: string; had: Set<string>; button: Element } | null;
  }>({
    focusCard: null,
    focusColumn: null,
    flip: null,
    morphs: new Map(),
    said: null,
    add: null,
  });
  // The cards at the last render: one that was not among them has just arrived.
  const known = useRef<Set<string> | null>(null);
  const slides = useRef(new Map<Element, Animation>());

  const titleOf = (id: string) => columns.find((column) => column.id === id)?.title ?? id;
  const nameOf = (item: T) => getLabel?.(item) ?? item.id;
  const announce = (text: string) => setSaid(({ n }) => ({ text, n: n + 1 }));

  const fold = (id: string, to: boolean, focus = false, quiet = false) => {
    if (folded.includes(id) === to) return;
    const el = rowRef.current && columnOf(rowRef.current, id);
    if (el) pending.current.morphs.set(id, { from: el.getBoundingClientRect(), to });
    const next = to ? [...folded, id] : folded.filter((other) => other !== id);
    if (collapsed === undefined) setOwnCollapsed(next);
    onCollapsedChange?.(next);
    pending.current.said = quiet ? null : { id, to };
    if (focus) {
      pending.current.focusColumn = { id, slot: to ? "kanban-strip" : "kanban-collapse" };
    }
  };
  /** Which cards are where, to tell a change of the cards from any other render. */
  const layoutOf = () =>
    JSON.stringify(columns.map((column) => [column.id, column.items.map((item) => item.id)]));
  const addTo = (column: KanbanColumn<T>, button: Element) => {
    pending.current.add = {
      column: column.id,
      cards: layoutOf(),
      had: new Set(column.items.map((item) => item.id)),
      button,
    };
    onAddCard?.(column);
  };
  // Focus that leaves the button is the app's to place.
  const leftAdd = (button: Element) => {
    const root = button.getRootNode() as Document | ShadowRoot;
    if (root.activeElement !== button) pending.current.add = null;
  };
  const snap = () => {
    if (rowRef.current) pending.current.flip = snapshot(rowRef.current);
  };
  const moveColumn = (id: string, to: number) => {
    const ids = columns.map((column) => column.id);
    const from = ids.indexOf(id);
    if (!onColumnMove || from < 0 || to < 0 || to >= ids.length || to === from) return;
    snap();
    onColumnMove({ id, from, to });
    announce(L.columnMoved(titleOf(id), to + 1, ids.length));
  };

  // The drags read the latest props from here; they are only called from events and frames.
  const latest = useRef<{ card: CardHost<T>; column: ColumnHost } | null>(null);
  useBeforePaint(() => {
    latest.current = {
      card: {
        columns,
        folded,
        onMove,
        nameOf,
        labels: L,
        root: rootRef.current,
        board: boardRef.current,
        row: rowRef.current,
        anchor: anchorRef.current,
        get overlay() {
          return overlayRef.current;
        },
        get shadow() {
          return shadowRef.current;
        },
        get goo() {
          return gooRef.current;
        },
        announce,
        open: (id, quiet) => fold(id, false, false, quiet),
        setDrag,
        setGaps,
        setArmed,
        renew: (id, focus) => {
          if (focus) pending.current.focusCard = id;
          setFresh((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }));
        },
        lost: (at, id) => {
          if (id) {
            pending.current.focusCard = id;
            return;
          }
          const column = columns[at];
          if (!column) return;
          const slot = folded.includes(column.id) ? "kanban-strip" : "kanban-collapse";
          pending.current.focusColumn = { id: column.id, slot };
        },
        busy: () => mover.active,
      },
      column: {
        ids: columns.map((column) => column.id),
        titleOf,
        onColumnMove,
        labels: L,
        root: rootRef.current,
        board: boardRef.current,
        row: rowRef.current,
        get place() {
          return placeRef.current;
        },
        announce,
        snap,
        setOrder,
        setLifted,
        anchor: anchorRef.current,
        closeMenu: () => setMenu(null),
        busy: () => card.active,
      },
    };
  });
  const [card] = useState(() => createCardDrag<T>(() => latest.current?.card as CardHost<T>));
  const [mover] = useState(() => createColumnDrag(() => latest.current?.column as ColumnHost));

  useBeforePaint(() => {
    const row = rowRef.current;
    const { morphs } = pending.current;
    if (!row || !morphs.size) return;
    const closed = new Set(folded);
    for (const [id, { from, to }] of morphs) {
      // Not folded as asked: a controlled board's app has not (or not yet) taken it.
      if (closed.has(id) !== to) continue;
      morphs.delete(id);
      const el = columnOf(row, id);
      if (!el || prefersReducedMotion()) continue;
      const inside = el.querySelector<HTMLElement>(":scope > [data-slot]");
      if (inside) inside.dataset.fresh = "";
      morph(el, from, frameOf(anchorRef.current));
    }
  });
  useBeforePaint(() => {
    const asked = pending.current.said;
    if (!asked || folded.includes(asked.id) !== asked.to) return;
    pending.current.said = null;
    announce(asked.to ? L.collapsed(titleOf(asked.id)) : L.expanded(titleOf(asked.id)));
  });
  useBeforePaint(() => {
    const before = known.current;
    const now = new Set(columns.flatMap((column) => column.items.map((item) => item.id)));
    known.current = now;
    const row = rowRef.current;
    if (!before || !row) return;
    const added = new Set([...now].filter((id) => !before.has(id)));
    if (!added.size) return;
    // A move or a menu entry measured the board first: its slide takes the others along.
    enter(row, added, { still: prefersReducedMotion(), slides: !pending.current.flip });
  });
  useBeforePaint(() => {
    const row = rowRef.current;
    const { flip } = pending.current;
    if (!row || !flip) return;
    pending.current.flip = null;
    if (!prefersReducedMotion())
      slide(row, flip, slides.current, lifted, frameOf(anchorRef.current));
  });
  useBeforePaint(() => {
    card.sync();
    mover.sync();
  });

  useEffect(() => {
    if (drag?.keyboard) overlayRef.current?.focus({ preventScroll: true });
  }, [drag]);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const { focusCard, focusColumn } = pending.current;
    if (focusCard && !drag) {
      pending.current.focusCard = null;
      cardOf(row, focusCard)?.focus();
    }
    if (focusColumn) {
      pending.current.focusColumn = null;
      const el = columnOf(row, focusColumn.id);
      el?.querySelector<HTMLElement>(`[data-slot="${focusColumn.slot}"]`)?.focus({
        preventScroll: true,
      });
    }
  });
  useEffect(() => {
    const row = rowRef.current;
    const { add } = pending.current;
    if (!row || !add || add.cards === layoutOf()) return;
    pending.current.add = null;
    const items = columns.find((column) => column.id === add.column)?.items ?? [];
    const [added, ...others] = items.filter((item) => !add.had.has(item.id));
    if (!added || others.length || items.length !== add.had.size + 1) return;
    const root = add.button.getRootNode() as Document | ShadowRoot;
    if (root.activeElement !== add.button) return;
    const el = cardOf(row, added.id);
    if (!el) return;
    el.focus({ preventScroll: true });
    // To where it lands, not to where it starts dropping from.
    const runs = el.getAnimations();
    for (const run of runs) run.cancel();
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    for (const run of runs) run.play();
  });
  useEffect(() => {
    // A finger carrying a card must not scroll the page. The browser decides whether a touch may
    // scroll as it starts, so this listener is in place before any touch, and not passive.
    const board = boardRef.current;
    const block = (event: TouchEvent) => {
      if (card.holdsTouch || mover.holdsTouch) event.preventDefault();
    };
    board?.addEventListener("touchmove", block, { passive: false });
    return () => {
      board?.removeEventListener("touchmove", block);
      card.dispose();
      mover.dispose();
    };
  }, [card, mover]);

  const renderGap = (gap: Gap, ghost: ReactNode) => {
    const full = (drag?.h ?? 0) + (drag?.space ?? 0);
    return (
      <li
        key={`gap-${gap.key}`}
        data-slot="kanban-gap"
        data-gap={gap.key}
        aria-hidden="true"
        className={kanbanSlots.gap}
        style={{ height: Math.max(0, gap.p.p) * full }}
      >
        <div
          data-slot="kanban-ghost"
          className={cn(kanbanSlots.card, kanbanSlots.ghost)}
          inert
          style={{
            height: drag?.h,
            opacity: Math.min(1, Math.max(0, gap.p.p * 1.4 - 0.2)) * GHOST,
          }}
        >
          <div data-slot="kanban-ghost-content" className={kanbanSlots.ghostContent}>
            {ghost}
          </div>
        </div>
      </li>
    );
  };

  // The carried card as the data has it now.
  const held = drag
    ? (columns.flatMap((column) => column.items).find((item) => item.id === drag.id) ?? drag.item)
    : null;
  const ghost = held ? renderCard(held, { dragging: false, ghost: true }) : null;

  const cardsIn = (column: KanbanColumn<T>) => {
    const out: ReactNode[] = [];
    const here = gaps.filter((gap) => gap.col === column.id);
    const placed = new Set<number>(); // each gap once, even where the lifted card is skipped
    let seen = 0;
    const gapsAt = (i: number) => {
      for (const gap of here) {
        if (gap.index !== i || placed.has(gap.key)) continue;
        placed.add(gap.key);
        out.push(renderGap(gap, ghost));
      }
    };
    for (const item of column.items) {
      gapsAt(seen);
      // The lifted card's own element stays where it was as the gap it left (hidden, closing):
      // a finger's touch events keep going to the element it first touched, so that element
      // cannot leave the page during a drag.
      const gone = !!drag && item.id === drag.id && column.id === drag.from;
      out.push(
        <li
          key={`${item.id}:${fresh[item.id] ?? 0}`}
          data-slot={gone ? "kanban-gap" : "kanban-card"}
          data-origin={gone ? "" : undefined}
          data-id={item.id}
          tabIndex={gone ? -1 : 0}
          aria-hidden={gone || undefined}
          aria-roledescription={L.cardRole}
          aria-describedby={`${uid}-help`}
          className={kanbanSlots.card}
          style={
            gone
              ? { margin: 0, paddingBlock: 0, border: 0, overflow: "hidden", visibility: "hidden" }
              : undefined
          }
          onPointerDown={(e) =>
            card.pointerDown(e.nativeEvent, e.currentTarget, item.id, column.id)
          }
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget || (e.key !== " " && e.key !== "Enter")) return;
            e.preventDefault();
            card.pickUp(e.currentTarget, item.id, column.id);
          }}
          onContextMenu={(e) => card.active && e.preventDefault()}
          // A picture or a link inside would start the browser's own drag, ending ours.
          onDragStart={(e) => e.preventDefault()}
        >
          {renderCard(item, { dragging: false, ghost: false })}
        </li>,
      );
      if (!gone) seen++;
    }
    for (const gap of here) {
      if (gap.index >= seen && !placed.has(gap.key)) {
        placed.add(gap.key);
        out.push(renderGap(gap, ghost));
      }
    }
    if (column.items.length === 0 && here.length === 0) {
      out.push(
        <li key="empty" data-slot="kanban-empty" className={kanbanSlots.empty} aria-hidden="true">
          {L.empty}
        </li>,
      );
    }
    return out;
  };

  const menuItems = (column: KanbanColumn<T>): KanbanMenuItem[] => {
    const ids = columns.map((other) => other.id);
    const i = ids.indexOf(column.id);
    const rtl = menu?.rtl ?? false;
    const own: KanbanMenuItem[] = [
      {
        id: "ow:collapse",
        label: L.collapseItem,
        icon: <Glyph d={ICONS.collapse} />,
        onSelect: () => {
          setMenu(null);
          fold(column.id, true, true);
        },
      },
    ];
    if (onColumnMove) {
      // Columns mirror right to left, so "left" is the next one there.
      const side = (id: string, label: string, d: string, to: number): KanbanMenuItem => ({
        id,
        label,
        icon: <Glyph d={d} />,
        disabled: to < 0 || to >= ids.length,
        onSelect: () => moveColumn(column.id, to),
      });
      own.push(
        side("ow:left", L.moveLeft, ICONS.left, i + (rtl ? 1 : -1)),
        side("ow:right", L.moveRight, ICONS.right, i + (rtl ? -1 : 1)),
      );
    }
    // Whatever an entry does to the cards, sorting say, slides them to their places.
    const more = (columnMenu?.(column) ?? []).map((item) => ({
      ...item,
      onSelect: () => {
        snap();
        item.onSelect();
      },
    }));
    return [...own, ...more];
  };

  const renderColumn = (column: KanbanColumn<T>) => {
    const isFolded = folded.includes(column.id);
    const movable = !!onColumnMove;
    return (
      <section
        key={column.id}
        data-slot="kanban-column"
        data-id={column.id}
        data-collapsed={isFolded || undefined}
        data-lifted={lifted === column.id || undefined}
        data-armed={armed === column.id || undefined}
        aria-label={column.title}
        className={kanbanSlots.column}
        style={
          armed === column.id ? ({ "--_arm": `${SPRING_LOAD_MS}ms` } as CSSProperties) : undefined
        }
      >
        {isFolded ? (
          <button
            type="button"
            data-slot="kanban-strip"
            className={kanbanSlots.strip}
            aria-expanded={false}
            aria-label={L.expand(column.title, column.items.length)}
            title={movable ? L.columnHandle : undefined}
            onPointerDown={(e) => mover.pointerDown(e.nativeEvent, column.id)}
            onClick={() => !mover.dragged && fold(column.id, false, true)}
            onDragStart={(e) => e.preventDefault()}
          >
            {/* The title first, as the button's name reads it; the count is drawn above it. */}
            <span data-slot="kanban-title" className={kanbanSlots.stripTitle}>
              {column.title}
            </span>{" "}
            <span
              data-slot="kanban-count"
              className={cn(kanbanSlots.count, kanbanSlots.stripCount)}
            >
              {column.items.length}
            </span>
            <span data-slot="kanban-strip-icon" className={kanbanSlots.stripIcon}>
              <Glyph d={ICONS.expand} />
            </span>
          </button>
        ) : (
          <div data-slot="kanban-content" className={kanbanSlots.content}>
            {/* biome-ignore lint/a11y/noStaticElementInteractions: the drag is a pointer extra; the menu moves columns by keyboard */}
            <header
              data-slot="kanban-header"
              data-movable={movable || undefined}
              className={kanbanSlots.header}
              title={movable ? L.columnHandle : undefined}
              onPointerDown={(e) => mover.pointerDown(e.nativeEvent, column.id)}
              onDragStart={(e) => e.preventDefault()}
            >
              <h3 data-slot="kanban-title" className={kanbanSlots.title}>
                {column.title}
              </h3>
              <span data-slot="kanban-count" className={kanbanSlots.count}>
                {column.items.length}
              </span>
              <span data-slot="kanban-tools" className={kanbanSlots.tools}>
                <IconButton
                  data-slot="kanban-collapse"
                  variant="ghost"
                  size="sm"
                  className={kanbanSlots.tool}
                  aria-expanded={true}
                  aria-label={L.collapse(column.title)}
                  title={L.collapse(column.title)}
                  icon={<Glyph d={ICONS.collapse} />}
                  onClick={() => fold(column.id, true, true)}
                />
                {onAddCard ? (
                  <IconButton
                    data-slot="kanban-add"
                    variant="ghost"
                    size="sm"
                    className={cn(kanbanSlots.tool, kanbanSlots.add)}
                    aria-label={L.addCardTo(column.title)}
                    title={L.addCardTo(column.title)}
                    icon={<Glyph d={ICONS.add} />}
                    onClick={(e) => addTo(column, e.currentTarget)}
                    onBlur={(e) => leftAdd(e.currentTarget)}
                  />
                ) : null}
                <KanbanColumnMenu
                  label={L.columnMenu(column.title)}
                  items={menuItems(column)}
                  open={menu?.column === column.id}
                  onOpenChange={(next) => {
                    if (next && card.active) return;
                    const row = rowRef.current;
                    setMenu(next ? { column: column.id, rtl: !!row && isRtl(row) } : null);
                  }}
                  keepFocus={() => !pending.current.focusColumn}
                />
              </span>
            </header>
            <ul data-slot="kanban-list" className={kanbanSlots.list}>
              {cardsIn(column)}
            </ul>
            {onAddCard ? (
              <Button
                data-slot="kanban-add-footer"
                variant="ghost"
                size="sm"
                className={kanbanSlots.addFooter}
                startIcon={<Glyph d={ICONS.add} />}
                onClick={(e) => addTo(column, e.currentTarget)}
                onBlur={(e) => leftAdd(e.currentTarget)}
              >
                {L.addCard}
              </Button>
            ) : null}
          </div>
        )}
      </section>
    );
  };

  const gooStyle = { "--_goo": `url(#${uid}-goo)`, "--_fill": drag?.fill } as CSSProperties;

  const children = (
    <>
      {/* Where fixed boxes start: the viewport, unless an ancestor is transformed. */}
      <span
        ref={anchorRef}
        data-slot="kanban-anchor"
        className={kanbanSlots.anchor}
        aria-hidden="true"
      />
      <p id={`${uid}-help`} data-slot="kanban-instructions" className={kanbanSlots.hidden}>
        {L.instructions}
      </p>
      {/* biome-ignore lint/a11y/useSemanticElements: a named region, as a section would be */}
      <div
        ref={boardRef}
        data-slot="kanban-board"
        className={kanbanSlots.board}
        role="region"
        aria-label={labelledBy ? ariaLabel : (ariaLabel ?? L.board)}
        aria-labelledby={labelledBy}
      >
        <div ref={rowRef} data-slot="kanban-row" className={kanbanSlots.row}>
          {lifted ? (
            <div
              ref={placeRef}
              data-slot="kanban-placeholder"
              className={kanbanSlots.placeholder}
              aria-hidden="true"
            />
          ) : null}
          {(order ?? columns.map((column) => column.id)).map((id) => {
            const column = columns.find((other) => other.id === id);
            return column ? renderColumn(column) : null;
          })}
        </div>
      </div>
      {drag?.liquid ? (
        <>
          <GooFilter id={`${uid}-goo`} />
          {/* The lifted card's shadow is cast by its body alone, not by what it left behind. */}
          <div
            ref={shadowRef}
            data-slot="kanban-goo"
            data-shadow=""
            className={kanbanSlots.goo}
            style={gooStyle}
            aria-hidden="true"
          >
            {BODY.map((key) => (
              <span key={key} data-slot="kanban-blob" className={kanbanSlots.blob} />
            ))}
          </div>
          <div
            ref={gooRef}
            data-slot="kanban-goo"
            className={kanbanSlots.goo}
            style={gooStyle}
            aria-hidden="true"
          >
            {ALL.map((key) => (
              <span key={key} data-slot="kanban-blob" className={kanbanSlots.blob} />
            ))}
          </div>
        </>
      ) : null}
      {drag && held ? (
        // biome-ignore lint/a11y/useSemanticElements: the lifted copy of one card, not a form group
        <div
          ref={overlayRef}
          data-slot="kanban-card"
          data-dragging=""
          data-liquid={drag.liquid || undefined}
          role="group"
          aria-roledescription={L.cardRole}
          aria-label={nameOf(held)}
          tabIndex={drag.keyboard ? -1 : undefined}
          className={cn(kanbanSlots.card, kanbanSlots.lifted)}
          style={{ width: drag.w, height: drag.h }}
          onKeyDown={(e) => card.carryKey(e)}
          onBlur={(e) => {
            if (drag.keyboard && card.active) e.currentTarget.focus({ preventScroll: true });
          }}
        >
          {renderCard(held, { dragging: true, ghost: false })}
        </div>
      ) : null}
      <div data-slot="kanban-live" className={kanbanSlots.hidden} aria-live="polite">
        {/* The same words twice still get read. */}
        {said.text}
        {said.n % 2 ? "" : "\u200b"}
      </div>
    </>
  );

  return useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: {
      "data-slot": "kanban",
      ...props,
      "data-dragging": drag ? "card" : lifted ? "column" : undefined,
      className: cn(kanbanSlots.root, className),
      children,
    } as Record<string, unknown>,
  });
}
