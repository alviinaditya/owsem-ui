// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
// A treegrid of divs: bars are placed along the days, which a table cannot do. Its cells take no
// focus; the bars and group buttons in them do.
// biome-ignore-all lint/a11y/useSemanticElements: see above
// biome-ignore-all lint/a11y/useFocusableInteractive: see above
// biome-ignore-all lint/a11y/useAriaPropsSupportedByRole: the role is grid or treegrid, both named
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { plainSpaces } from "../lib/dates";
import { Glyph } from "../lib/glyph";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";
import { useToday } from "../lib/use-today";
import { useGantt } from "./gantt-context";
import { type GanttBarActions, GanttLink, GanttRow } from "./gantt-row";
import {
  type Days,
  dayDate,
  dayNumber,
  itemDays,
  monthSegments,
  shownDays,
  waitsFor,
} from "./gantt-scale";
import type { GanttGroup, GanttItem } from "./gantt-types";
import { ganttSlots } from "./gantt-variants";
import { draggedDays, dragLimits, useGanttDrag } from "./use-gantt-drag";
import { useSprings } from "./use-springs";

// The least width, in px, that a month's name is written in.
const MONTH_ROOM = 112;
// Half a milestone's diamond, corner to middle, and where Home, End, and Today put a day.
const DIAMOND = 9;
const AT_START = 0.1;
const AT_END = 0.9;
const AT_TODAY = 0.3;

interface Box {
  /** A day's and a row's size in layout px, which an ancestor's scale does not change. */
  day: number;
  row: number;
  /** The rows' column and the chart's inside width. */
  side: number;
  width: number;
  rtl: boolean;
}

const UNMEASURED: Box = { day: 0, row: 0, side: 0, width: 0, rtl: false };

/** The chart's sizes, read again when one of them changes: nothing runs at rest. */
function useBox(
  chart: React.RefObject<HTMLElement | null>,
  probe: React.RefObject<HTMLElement | null>,
  corner: React.RefObject<HTMLElement | null>,
  scale: string,
): Box {
  const [box, setBox] = useState(UNMEASURED);
  useBeforePaint(() => {
    if (!chart.current || !probe.current || !corner.current) return;
    const nodes = [chart.current, probe.current, corner.current] as const;
    const measure = () => {
      const [outer, days, head] = nodes;
      const size = getComputedStyle(days);
      const side = getComputedStyle(head);
      const next: Box = {
        day: (Number.parseFloat(size.width) || 0) / 100,
        row: Number.parseFloat(size.height) || 0,
        side: Number.parseFloat(side.width) || 0,
        width: outer.clientWidth,
        rtl: size.direction === "rtl",
      };
      setBox((now) =>
        (Object.keys(next) as (keyof Box)[]).every((key) => now[key] === next[key]) ? now : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
    // A new scale is measured at once, before the scroll it clamps is reported.
  }, [scale]);
  return box;
}

/** Dates, numbers, and lists as the chart writes them: the same text on server and browser. */
function useFormats(locale: string) {
  return useMemo(() => {
    const date = (options: Intl.DateTimeFormatOptions) =>
      // The chart counts Gregorian months, so the names follow it in every locale.
      new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options });
    const month = date({ month: "long", year: "numeric" });
    const full = date({ month: "short", day: "numeric", year: "numeric" });
    const short = date({ month: "short", day: "numeric" });
    const number = new Intl.NumberFormat(locale);
    const list = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
    return {
      month: (at: Date) => plainSpaces(month.format(at)),
      day: (n: number) => plainSpaces(full.format(dayDate(n))),
      range: (start: number, end: number) =>
        plainSpaces(full.formatRange(dayDate(start), dayDate(end))),
      shortRange: (start: number, end: number) =>
        plainSpaces(short.formatRange(dayDate(start), dayDate(end))),
      number: (value: number) => plainSpaces(number.format(value)),
      list: (values: string[]) => plainSpaces(list.format(values)),
    };
  }, [locale]);
}

/** A group's rows, or the rows before the groups (`group` is `undefined`). */
interface Section {
  group: GanttGroup | undefined;
  items: GanttItem[];
}

function sectionsOf(items: readonly GanttItem[], groups: readonly GanttGroup[]): Section[] {
  const byId = new Map(groups.map((group) => [group.id, { group, items: [] as GanttItem[] }]));
  const loose: Section = { group: undefined, items: [] };
  for (const item of items) (byId.get(item.group ?? "") ?? loose).items.push(item);
  return [loose, ...byId.values()];
}

/** Where a bar stands: days from the first one shown, and its row's middle. */
interface Place {
  x: number;
  w: number;
  mid: number;
  open: number;
  milestone: boolean;
}

export interface GanttChartProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/**
 * The grid: a column of rows that stays, and the days that scroll beside it, with a bar for each
 * item and connectors for what waits on what.
 */
export function GanttChart({
  className,
  render,
  ref,
  style,
  onScroll,
  ...props
}: GanttChartProps): ReactElement {
  const gantt = useGantt();
  const { items, groups, labels, scale, collapsed, getLabel, onItemChange } = gantt;
  const id = useId();
  const chart = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const corner = useRef<HTMLDivElement>(null);
  const box = useBox(chart, probe, corner, scale);
  const client = useToday();
  const given = gantt.today === undefined ? client : gantt.today;
  const today = given && dayNumber(given);
  const formats = useFormats(gantt.locale);
  const [active, setActive] = useState<string>();
  const [said, setSaid] = useState("");
  const [outside, setOutside] = useState<ReadonlySet<string>>(() => new Set());

  const shown = useRef<Days>({ first: 0, count: 0 });
  // The range as it was when a bar was pressed.
  const [frozen, setFrozen] = useState<Days>({ first: 0, count: 0 });
  const { drag, press, swallowed, cancel } = useGanttDrag({
    chart,
    probe,
    dayPx: box.day,
    sidePx: box.side,
    days: shown,
    onEnd: (itemId, start, end) =>
      onItemChange?.({ id: itemId, start: dayDate(start), end: dayDate(end) }),
  });
  const fitted = shownDays({
    items,
    range: gantt.range,
    today,
    scale,
    weekStartsOn: gantt.weekStartsOn,
    least: box.day ? Math.ceil((box.width - box.side) / box.day) : 0,
  });
  // The range holds still under a drag, so the bar stays under the pointer.
  const days = drag ? frozen : fitted;
  useBeforePaint(() => {
    shown.current = days;
  });
  // The app took the carried item away.
  const gone = !!drag && !items.some((item) => item.id === drag.id);
  useBeforePaint(() => {
    if (gone) cancel();
  }, [gone]);
  // A day changed width under the pointer (another scale): where it has gone means nothing now.
  useBeforePaint(() => {
    cancel();
  }, [box.day]);

  const sections = useMemo(() => sectionsOf(items, groups), [items, groups]);
  const targets = new Map<string, number>();
  for (const { group } of sections) {
    if (group) targets.set(`open:${group.id}`, collapsed.has(group.id) ? 0 : 1);
  }
  for (const item of items) {
    const { start, end } = drag?.id === item.id ? draggedDays(drag) : itemDays(item);
    targets.set(`x:${item.id}`, start);
    targets.set(`w:${item.id}`, end - start + 1);
  }
  const carried = drag ? [`x:${drag.id}`, `w:${drag.id}`] : [];
  const value = useSprings(targets, (key) => carried.includes(key));

  const places = new Map<string, Place>();
  let height = 0;
  for (const { group, items: own } of sections) {
    const open = group ? value(`open:${group.id}`) : 1;
    if (group) height += box.row;
    // A folding group clips its rows from the foot: they stand where they would, open.
    if (open > 0) {
      for (const [at, item] of own.entries()) {
        places.set(item.id, {
          x: value(`x:${item.id}`) - days.first,
          w: value(`w:${item.id}`),
          // A bar stands in its row above the hairline.
          mid: height + at * box.row + (box.row - 1) / 2,
          open,
          milestone: !!item.milestone,
        });
      }
    }
    height += own.length * box.row * open;
  }

  /* ---- scrolling ---- */
  const width = days.count * box.day;
  const visible = Math.max(0, box.width - box.side);
  /** Puts a day, counted from the first shown, at `align` of the time column. */
  const reveal = (at: number, align: number, behavior: ScrollBehavior) => {
    const left = at * box.day - align * visible;
    chart.current?.scrollTo({ left: box.rtl ? -left : left, behavior });
  };
  const smooth = (): ScrollBehavior => (prefersReducedMotion() ? "auto" : "smooth");

  const { todayScroll } = gantt;
  useBeforePaint(() => {
    todayScroll.current = () => {
      if (today !== null) reveal(today - days.first + 0.5, AT_TODAY, smooth());
    };
  });

  const scrolled = useRef(0);
  const before = useRef<{ first: number; day: number }>(undefined);
  const placed = useRef(false);
  useBeforePaint(() => {
    if (!box.day || !days.count || !probe.current) return;
    // A new scale's sizes are read in this same commit; wait for the render that has them.
    if (Number.parseFloat(getComputedStyle(probe.current).width) / 100 !== box.day) return;
    const last = before.current;
    before.current = { first: days.first, day: box.day };
    if (!placed.current && today !== null) {
      placed.current = true;
      reveal(today - days.first + 0.5, AT_TODAY, "auto");
    } else if (last && (last.first !== days.first || last.day !== box.day)) {
      // The day in the middle stays there when the range or the scale changes.
      const middle = (Math.abs(scrolled.current) + visible / 2) / last.day + last.first;
      reveal(middle - days.first, 0.5, "auto");
    }
    scrolled.current = chart.current?.scrollLeft ?? 0;
  }, [box.day, days.first, days.count, today]);

  // A new scale fades in over the old one's place.
  const faded = useRef(scale);
  useBeforePaint(() => {
    if (faded.current === scale) return;
    faded.current = scale;
    content.current?.animate?.([{ opacity: 0.4 }, { opacity: 1 }], {
      duration: 240,
      easing: "ease-out",
    });
  }, [scale]);

  /* ---- words ---- */
  const words = useMemo(() => {
    const names = new Map(items.map((item) => [item.id, getLabel(item)]));
    const waits = new Map(items.map((item) => [item.id, waitsFor(item, names)]));
    const after = (item: GanttItem) =>
      (waits.get(item.id) ?? []).map((other) => names.get(other) ?? other);
    const descriptions = new Map(
      items.map((item, index) => {
        const { start, end } = itemDays(item);
        const length = end - start + 1;
        const parts = [formats.range(start, end)];
        if (item.milestone) parts.push(labels.milestone);
        else if (item.progress === undefined) parts.push(labels.days(length));
        else parts.push(labels.progress(Math.round(item.progress * length), length));
        const names = after(item);
        if (names.length) parts.push(labels.after(formats.list(names)));
        // An index, not the item's id, which may hold anything.
        return [item.id, { id: `${id}-${index}`, text: parts.join(", ") }];
      }),
    );
    return { waits, after, descriptions };
  }, [items, getLabel, formats, labels, id]);

  // The hovered or focused bar, and those joined to it.
  const linked = useMemo(() => {
    const joined = new Set<string>();
    if (active === undefined) return joined;
    joined.add(active);
    for (const [item, others] of words.waits) {
      if (item === active) for (const other of others) joined.add(other);
      else if (others.includes(active)) joined.add(item);
    }
    return joined;
  }, [active, words]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>, item: GanttItem) => {
    const { start, end } = itemDays(item);
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const home = event.key === "Home";
      reveal((home ? start : end + 1) - days.first, home ? AT_START : AT_END, smooth());
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (!onItemChange || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (event.shiftKey && item.milestone) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = (event.key === "ArrowRight") === !rtl ? 1 : -1;
    const mode = event.shiftKey ? "end" : "move";
    const [low, high] = dragLimits(mode, start, end, days);
    const delta = Math.min(high, Math.max(low, step));
    if (!delta) return;
    const next = draggedDays({ id: item.id, mode, start, end, delta });
    onItemChange({ id: item.id, start: dayDate(next.start), end: dayDate(next.end) });
    setSaid(labels.moved(getLabel(item), formats.range(next.start, next.end)));
  };

  // The rows keep one set of handlers, so that only what moved draws again.
  const handlers = useRef<Pick<GanttBarActions, "press" | "click" | "key">>(null);
  useBeforePaint(() => {
    handlers.current = {
      press: (event, item, mode) => {
        setFrozen(days);
        press(event, { id: item.id, mode, ...itemDays(item) });
      },
      click: (item) => {
        if (!swallowed()) gantt.onItemActivate?.(item);
      },
      key: onKeyDown,
    };
  });
  const [actions] = useState<GanttBarActions>(() => ({
    press: (event, item, mode) => handlers.current?.press(event, item, mode),
    click: (item) => handlers.current?.click(item),
    key: (event, item) => handlers.current?.key(event, item),
    activate: setActive,
    outside: (itemId, out) =>
      setOutside((now) => {
        if (now.has(itemId) === out) return now;
        const next = new Set(now);
        if (out) next.add(itemId);
        else next.delete(itemId);
        return next;
      }),
  }));

  /* ---- parts ---- */
  const treed = groups.length > 0;
  const columns = scale === "week" ? 1 : 7;
  const nowAt = today === null ? -1 : today - days.first;
  const shownNow = nowAt >= 0 && nowAt < days.count;

  // What stands still while a bar moves: the header's days and the grid behind the rows.
  const { first, count } = days;
  const [months, backdrop] = useMemo(() => {
    const segments = monthSegments({ first, count });
    const ticks = Array.from({ length: Math.ceil(count / columns) }, (_, i) => i * columns);
    const weekends =
      columns === 1 ? ticks.filter((at) => [0, 6].includes(dayDate(first + at).getDay())) : [];
    return [
      <>
        {segments.map((month) => (
          <span
            key={first + month.at}
            data-slot="gantt-month"
            className={ganttSlots.month}
            style={{ "--_x": month.at, "--_w": month.days } as CSSProperties}
            aria-hidden="true"
          >
            <span data-slot="gantt-month-label" className={ganttSlots.monthLabel}>
              {/* A sliver of a month at either end has no room for its name. */}
              {!box.day || month.days * box.day >= MONTH_ROOM ? formats.month(month.date) : null}
            </span>
          </span>
        ))}
        {ticks.map((at) => (
          <span
            key={first + at}
            data-slot="gantt-tick"
            className={ganttSlots.tick}
            data-today={nowAt >= at && nowAt < at + columns ? "" : undefined}
            style={{ "--_x": at, "--_w": columns } as CSSProperties}
            aria-hidden="true"
          >
            {formats.number(dayDate(first + at).getDate())}
          </span>
        ))}
      </>,
      <>
        {weekends.map((at) => (
          <span
            key={first + at}
            data-slot="gantt-weekend"
            className={ganttSlots.weekend}
            style={{ "--_x": at } as CSSProperties}
          />
        ))}
        {segments.slice(1).map(({ at }) => (
          <span
            key={first + at}
            data-slot="gantt-rule"
            className={ganttSlots.rule}
            style={{ "--_x": at } as CSSProperties}
          />
        ))}
      </>,
    ];
  }, [first, count, columns, box.day, formats, nowAt]);

  const table = useMemo(
    () =>
      gantt.table && items.length > 0 ? (
        <div data-slot="gantt-table" className={ganttSlots.hidden}>
          <table>
            <caption>{gantt.label}</caption>
            <thead>
              <tr>
                <th scope="col">{labels.items}</th>
                <th scope="col">{labels.group}</th>
                <th scope="col">{labels.start}</th>
                <th scope="col">{labels.end}</th>
                <th scope="col">{labels.dependencies}</th>
              </tr>
            </thead>
            <tbody>
              {sections.flatMap(({ group, items: own }) =>
                own.map((item) => {
                  const { start, end } = itemDays(item);
                  return (
                    <tr key={item.id}>
                      <th scope="row">{getLabel(item)}</th>
                      <td>{group?.title ?? "–"}</td>
                      <td>{formats.day(start)}</td>
                      <td>{formats.day(end)}</td>
                      <td>{formats.list(words.after(item)) || "–"}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      ) : null,
    [gantt.table, gantt.label, items, sections, labels, getLabel, formats, words],
  );

  const row = (item: GanttItem, level: number) => {
    const place = places.get(item.id);
    const description = words.descriptions.get(item.id);
    return (
      <GanttRow
        key={item.id}
        gantt={gantt}
        item={item}
        level={treed ? level : undefined}
        x={place?.x}
        w={place?.w}
        held={drag?.id === item.id ? drag : null}
        linked={linked.has(item.id)}
        outside={outside.has(item.id)}
        description={description?.text ?? ""}
        descriptionId={description?.id ?? ""}
        keysId={`${id}-keys`}
        day={box.day}
        first={days.first}
        dates={formats.shortRange}
        actions={actions}
      />
    );
  };

  const section = ({ group, items: own }: Section): ReactNode => {
    if (!group) return own.map((item) => row(item, 1));
    const open = value(`open:${group.id}`);
    const folded = collapsed.has(group.id);
    return (
      <div key={group.id} role="rowgroup" data-slot="gantt-group" className={ganttSlots.group}>
        <div
          role="row"
          aria-level={1}
          aria-expanded={!folded}
          data-slot="gantt-group-row"
          data-id={group.id}
          className={ganttSlots.groupRow}
        >
          <div
            role="rowheader"
            aria-colspan={2}
            data-slot="gantt-row-header"
            className={ganttSlots.rowHeader}
          >
            <button
              type="button"
              data-slot="gantt-group-toggle"
              className={ganttSlots.groupToggle}
              aria-expanded={!folded}
              onClick={() => gantt.toggleGroup(group.id)}
            >
              <Glyph data-slot="gantt-chevron" className={ganttSlots.chevron}>
                <path d="m9 6 6 6-6 6" />
              </Glyph>
              {gantt.renderGroup ? (
                gantt.renderGroup(group, own)
              ) : (
                <>
                  <span data-slot="gantt-group-title" className={ganttSlots.groupTitle}>
                    {group.title}
                  </span>
                  <span data-slot="gantt-group-count" className={ganttSlots.groupCount}>
                    {formats.number(own.length)}
                  </span>
                </>
              )}
            </button>
          </div>
          {/* Only the row's tint across the days. */}
          <div data-slot="gantt-cell" className={ganttSlots.cell} aria-hidden="true" />
        </div>
        {open > 0 ? (
          <div
            data-slot="gantt-rows"
            className={ganttSlots.rows}
            data-folding={open < 1 ? "" : undefined}
            style={open < 1 ? ({ "--_rows": own.length * open } as CSSProperties) : undefined}
            // Rows on their way out take no focus.
            inert={folded}
          >
            {own.map((item) => row(item, 2))}
          </div>
        ) : null}
      </div>
    );
  };

  const links = box.day
    ? items.flatMap((item) =>
        (words.waits.get(item.id) ?? []).map((other) => {
          const from = places.get(other);
          const to = places.get(item.id);
          if (!from || !to) return null;
          return (
            <GanttLink
              key={JSON.stringify([other, item.id])}
              from={other}
              to={item.id}
              x1={
                from.milestone
                  ? (from.x + 0.5) * box.day + DIAMOND
                  : (from.x + from.w) * box.day - 1
              }
              y1={from.mid}
              x2={to.milestone ? (to.x + 0.5) * box.day - DIAMOND : to.x * box.day + 1}
              y2={to.mid}
              row={box.row}
              lit={active === item.id || active === other}
              opacity={Math.min(from.open, to.open)}
            />
          );
        }),
      )
    : null;

  const defaults = {
    "data-slot": "gantt-chart",
    className: cn(ganttSlots.chart, className),
    style: { "--_days": days.count, ...style } as CSSProperties,
    onScroll: () => {
      scrolled.current = chart.current?.scrollLeft ?? 0;
    },
    "data-dragging": drag ? "" : undefined,
    children: (
      <>
        <div ref={content} data-slot="gantt-content" className={ganttSlots.content}>
          <div data-slot="gantt-probe" className={ganttSlots.probe} aria-hidden="true">
            <div ref={probe} data-slot="gantt-probe-box" className={ganttSlots.probeBox} />
          </div>
          <div data-slot="gantt-backdrop" className={ganttSlots.backdrop} aria-hidden="true">
            {backdrop}
            {shownNow ? (
              <span
                data-slot="gantt-now"
                className={ganttSlots.now}
                style={{ "--_x": nowAt } as CSSProperties}
              />
            ) : null}
          </div>
          <svg
            data-slot="gantt-links"
            className={ganttSlots.links}
            width={width}
            height={height}
            // Drawn left to right, and mirrored by CSS.
            aria-hidden="true"
          >
            {links}
          </svg>
          <div
            role={treed ? "treegrid" : "grid"}
            aria-label={gantt.label}
            aria-labelledby={gantt.labelledBy}
            data-slot="gantt-grid"
            className={ganttSlots.grid}
          >
            <div role="row" data-slot="gantt-head" className={ganttSlots.head}>
              <div
                ref={corner}
                role="columnheader"
                data-slot="gantt-corner"
                className={ganttSlots.corner}
              >
                {labels.items}
              </div>
              <div
                role="columnheader"
                aria-label={labels.timeline}
                data-slot="gantt-axis"
                className={ganttSlots.axis}
              >
                {months}
              </div>
            </div>
            {sections.map(section)}
          </div>
          {items.length === 0 ? (
            <div data-slot="gantt-empty" className={ganttSlots.empty}>
              {labels.empty}
            </div>
          ) : null}
        </div>
        {table}
        <span id={`${id}-keys`} data-slot="gantt-keys" className={ganttSlots.hidden} hidden>
          {labels.keys}
        </span>
        <span role="status" data-slot="gantt-status" className={ganttSlots.hidden}>
          {said}
        </span>
      </>
    ),
  };

  return useRender({
    defaultTagName: "div",
    render,
    ref: [chart, ref].filter(Boolean) as React.Ref<HTMLDivElement>[],
    props: mergeProps<"div">(defaults, { ...props, onScroll }),
  });
}

export declare namespace GanttChart {
  type Props = GanttChartProps;
}
