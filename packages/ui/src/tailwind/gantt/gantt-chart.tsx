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
  useSyncExternalStore,
} from "react";
import { cn } from "../lib/cn";
import { dayKey } from "../lib/dates";
import { Glyph } from "../lib/glyph";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";
import { GanttBarContent } from "./gantt-bar";
import { useGantt } from "./gantt-context";
import {
  type Days,
  dayDate,
  dayNumber,
  itemDays,
  linkPath,
  monthSegments,
  shownDays,
} from "./gantt-scale";
import type { GanttGroup, GanttItem } from "./gantt-types";
import { ganttSlots } from "./gantt-variants";
import { type DragMode, draggedDays, useGanttDrag } from "./use-gantt-drag";
import { useSprings } from "./use-springs";

// The least width, in px, that a month's name is written in.
const MONTH_ROOM = 112;
// Half a milestone's diamond, corner to middle, and where Home, End, and Today put a day.
const DIAMOND = 9;
const AT_START = 0.1;
const AT_END = 0.9;
const AT_TODAY = 0.3;

const never = () => () => {};
const readToday = () => dayKey(new Date());

/** Today as a day number: `null` while the server renders and React hydrates its markup. */
function useToday(given: Date | null | undefined): number | null {
  const key = useSyncExternalStore(never, readToday, () => 0);
  if (given !== undefined) return given && dayNumber(given);
  return key ? dayNumber(new Date()) : null;
}

interface Box {
  /** A day's and a row's size in layout px, which an ancestor's scale does not change. */
  day: number;
  row: number;
  /** The rows' column, the header's height, and the chart's inside width. */
  side: number;
  head: number;
  width: number;
  rtl: boolean;
}

const UNMEASURED: Box = { day: 0, row: 0, side: 0, head: 0, width: 0, rtl: false };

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
        head: Number.parseFloat(side.height) || 0,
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

function useFormats(locale: string) {
  return useMemo(() => {
    const date = (options: Intl.DateTimeFormatOptions) =>
      // The chart counts Gregorian months, so the names follow it in every locale.
      new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options });
    return {
      month: date({ month: "long", year: "numeric" }),
      full: date({ month: "short", day: "numeric", year: "numeric" }),
      short: date({ month: "short", day: "numeric" }),
      number: new Intl.NumberFormat(locale),
      list: new Intl.ListFormat(locale, { style: "long", type: "conjunction" }),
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
  const today = useToday(gantt.today);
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
    headPx: box.head,
    rtl: box.rtl,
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

  const sections = sectionsOf(items, groups);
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
    for (const item of own) {
      if (open > 0) {
        places.set(item.id, {
          x: value(`x:${item.id}`) - days.first,
          w: value(`w:${item.id}`),
          // A bar stands in its row above the hairline.
          mid: height + ((box.row - 1) * open) / 2,
          open,
          milestone: !!item.milestone,
        });
      }
      height += box.row * open;
    }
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
  const dates = (start: number, end: number) =>
    formats.full.formatRange(dayDate(start), dayDate(end));
  const names = new Map(items.map((item) => [item.id, getLabel(item)]));
  const describe = (item: GanttItem) => {
    const { start, end } = itemDays(item);
    const length = end - start + 1;
    const parts = [dates(start, end)];
    if (item.milestone) parts.push(labels.milestone);
    else if (item.progress === undefined) parts.push(labels.days(length));
    else parts.push(labels.progress(Math.round(item.progress * length), length));
    const after = (item.dependsOn ?? []).flatMap((other) => names.get(other) ?? []);
    if (after.length) parts.push(labels.after(formats.list.format(after)));
    return parts.join(", ");
  };

  const onKeyDown = (event: KeyboardEvent, item: GanttItem) => {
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
    const step = (event.key === "ArrowRight") === !box.rtl ? 1 : -1;
    const resize = event.shiftKey;
    if (resize && item.milestone) return;
    const next = {
      start: resize ? start : start + step,
      end: resize ? Math.max(start, end + step) : end + step,
    };
    if (next.start === start && next.end === end) return;
    onItemChange({ id: item.id, start: dayDate(next.start), end: dayDate(next.end) });
    setSaid(labels.moved(getLabel(item), dates(next.start, next.end)));
  };

  /* ---- parts ---- */
  const treed = groups.length > 0;
  const columns = scale === "week" ? 1 : 7;
  const segments = monthSegments(days);
  const ticks = Array.from({ length: Math.ceil(days.count / columns) }, (_, i) => i * columns);
  const weekends =
    scale === "week"
      ? ticks.filter((at) => [0, 6].includes(dayDate(days.first + at).getDay()))
      : [];
  const nowAt = today === null ? -1 : today - days.first;

  const bar = (item: GanttItem) => {
    const place = places.get(item.id);
    if (!place) return null;
    const editable = !!onItemChange;
    const held = drag?.id === item.id ? drag : null;
    const tone = gantt.getTone?.(item);
    const toned = tone === undefined ? {} : ({ "--_tone": tone } as CSSProperties);
    const at = (x: number, w: number) => ({ ...toned, "--_x": x, "--_w": w }) as CSSProperties;
    const linked =
      active !== undefined &&
      (item.id === active ||
        !!item.dependsOn?.includes(active) ||
        !!items.find((other) => other.id === active)?.dependsOn?.includes(item.id));
    const described = `${id}-${item.id}`;
    const handlers = {
      onPointerDown: editable
        ? (event: React.PointerEvent<HTMLElement>) => {
            const edge = (event.target as Element)
              .closest<HTMLElement>("[data-edge]")
              ?.getAttribute("data-edge") as DragMode | undefined;
            setFrozen(days);
            press(event, { id: item.id, mode: edge ?? "move", ...itemDays(item) });
          }
        : undefined,
      onClick: () => {
        if (!swallowed()) gantt.onItemActivate?.(item);
      },
      onKeyDown: (event: KeyboardEvent) => onKeyDown(event, item),
      onPointerEnter: () => setActive(item.id),
      onPointerLeave: () => setActive(undefined),
      onFocus: () => setActive(item.id),
      onBlur: () => setActive(undefined),
    };
    const label = gantt.renderBar ? gantt.renderBar(item) : getLabel(item);
    const target = held ? draggedDays(held, true) : itemDays(item);
    return (
      <>
        {held ? (
          <span
            data-slot="gantt-ghost"
            data-milestone={item.milestone ? "" : undefined}
            className={ganttSlots.ghost}
            style={at(held.start - days.first, held.end - held.start + 1)}
            aria-hidden="true"
          />
        ) : null}
        <button
          type="button"
          data-slot="gantt-bar"
          data-id={item.id}
          data-milestone={item.milestone ? "" : undefined}
          data-editable={editable ? "" : undefined}
          data-dragging={held ? "" : undefined}
          data-linked={linked ? "" : undefined}
          data-outside={outside.has(item.id) ? "" : undefined}
          className={cn(item.milestone ? ganttSlots.milestone : ganttSlots.bar)}
          style={at(place.x, place.w)}
          aria-label={getLabel(item)}
          aria-describedby={editable ? `${described} ${id}-keys` : described}
          {...handlers}
        >
          {item.milestone ? (
            <>
              <span data-slot="gantt-diamond" className={ganttSlots.diamond} />
              <span data-slot="gantt-bar-content" className={ganttSlots.barContent}>
                {label}
              </span>
            </>
          ) : (
            <>
              {item.progress === undefined ? null : (
                <span
                  data-slot="gantt-progress"
                  className={ganttSlots.progress}
                  style={{ "--_done": Math.min(1, Math.max(0, item.progress)) } as CSSProperties}
                />
              )}
              <GanttBarContent
                width={place.w * box.day}
                onOutside={(out) =>
                  setOutside((now) => {
                    if (now.has(item.id) === out) return now;
                    const next = new Set(now);
                    if (out) next.add(item.id);
                    else next.delete(item.id);
                    return next;
                  })
                }
              >
                {label}
              </GanttBarContent>
              {editable
                ? (["start", "end"] as const).map((edge) => (
                    <span
                      key={edge}
                      data-slot="gantt-handle"
                      data-edge={edge}
                      className={ganttSlots.handle}
                      aria-hidden="true"
                    />
                  ))
                : null}
            </>
          )}
        </button>
        {held ? (
          <span
            data-slot="gantt-tip"
            className={ganttSlots.tip}
            style={at(place.x, place.w)}
            aria-hidden="true"
          >
            {formats.short.formatRange(dayDate(target.start), dayDate(target.end))}
          </span>
        ) : null}
        <span id={described} data-slot="gantt-description" className={ganttSlots.hidden}>
          {describe(item)}
        </span>
      </>
    );
  };

  const row = (item: GanttItem, level: number) => (
    <div
      key={item.id}
      role="row"
      aria-level={treed ? level : undefined}
      data-slot="gantt-row"
      data-id={item.id}
      className={ganttSlots.row}
    >
      <div role="rowheader" data-slot="gantt-row-header" className={ganttSlots.rowHeader}>
        {gantt.renderRow ? gantt.renderRow(item) : <span>{getLabel(item)}</span>}
      </div>
      <div role="gridcell" data-slot="gantt-cell" className={ganttSlots.cell}>
        {bar(item)}
      </div>
    </div>
  );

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
              <Glyph className={ganttSlots.chevron}>
                <path d="m9 6 6 6-6 6" />
              </Glyph>
              {gantt.renderGroup ? (
                gantt.renderGroup(group, own)
              ) : (
                <>
                  <span>{group.title}</span>
                  <span data-slot="gantt-group-count" className={ganttSlots.groupCount}>
                    {formats.number.format(own.length)}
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
        (item.dependsOn ?? []).map((other) => {
          const from = places.get(other);
          const to = places.get(item.id);
          if (!from || !to) return null;
          const end = from.milestone
            ? (from.x + 0.5) * box.day + DIAMOND
            : (from.x + from.w) * box.day - 1;
          const start = to.milestone ? (to.x + 0.5) * box.day - DIAMOND : to.x * box.day + 1;
          const lit = active === item.id || active === other;
          return (
            <g
              key={`${other}-${item.id}`}
              data-slot="gantt-link"
              data-from={other}
              data-to={item.id}
              data-active={lit ? "" : undefined}
              className={ganttSlots.link}
              opacity={Math.min(from.open, to.open)}
            >
              <path d={linkPath([end, from.mid], [start, to.mid], box.row)} />
              <path
                d={`M${start - 4} ${to.mid - 3.5}L${start} ${to.mid}L${start - 4} ${to.mid + 3.5}`}
              />
            </g>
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
            {weekends.map((at) => (
              <span
                key={days.first + at}
                data-slot="gantt-weekend"
                className={ganttSlots.weekend}
                style={{ "--_x": at } as CSSProperties}
              />
            ))}
            {segments.slice(1).map(({ at }) => (
              <span
                key={days.first + at}
                data-slot="gantt-rule"
                className={ganttSlots.rule}
                style={{ "--_x": at } as CSSProperties}
              />
            ))}
            {nowAt >= 0 && nowAt < days.count ? (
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
                {segments.map((month) => (
                  <span
                    key={days.first + month.at}
                    data-slot="gantt-month"
                    className={ganttSlots.month}
                    style={{ "--_x": month.at, "--_w": month.days } as CSSProperties}
                    aria-hidden="true"
                  >
                    <span data-slot="gantt-month-label" className={ganttSlots.monthLabel}>
                      {/* A sliver of a month at either end has no room for its name. */}
                      {!box.day || month.days * box.day >= MONTH_ROOM
                        ? formats.month.format(month.date)
                        : null}
                    </span>
                  </span>
                ))}
                {ticks.map((at) => (
                  <span
                    key={days.first + at}
                    data-slot="gantt-tick"
                    className={ganttSlots.tick}
                    data-today={nowAt >= at && nowAt < at + columns ? "" : undefined}
                    style={{ "--_x": at, "--_w": columns } as CSSProperties}
                    aria-hidden="true"
                  >
                    {formats.number.format(dayDate(days.first + at).getDate())}
                  </span>
                ))}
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
        {gantt.table && items.length > 0 ? (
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
                        <td>{formats.full.format(dayDate(start))}</td>
                        <td>{formats.full.format(dayDate(end))}</td>
                        <td>
                          {formats.list.format(
                            (item.dependsOn ?? []).flatMap((other) => names.get(other) ?? []),
                          ) || "–"}
                        </td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
        ) : null}
        <span id={`${id}-keys`} data-slot="gantt-keys" className={ganttSlots.hidden}>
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
