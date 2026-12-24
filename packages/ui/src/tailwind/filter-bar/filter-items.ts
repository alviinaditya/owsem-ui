// Generated from components/filter-bar by scripts/build-tailwind.ts; do not edit.
// No "use client" and no React at runtime: a server can filter a list with the same filters.
import type { ReactNode } from "react";
import { day as calendarDay, dayKey, toISODate } from "../calendar/dates";

export type FilterOperator = "is" | "is-not" | "before" | "after" | "on";

/** One applied filter; plain data, so a saved view can store it as JSON. */
export interface Filter {
  id: string;
  /** The `id` of the field it filters. */
  field: string;
  operator: FilterOperator;
  /** The chosen options' values, or for a date one day as "YYYY-MM-DD". */
  value: string[];
}

interface FilterFieldBase {
  id: string;
  label: string;
  /** A node shown before the label. */
  icon?: ReactNode;
}

export interface OptionsFilterField<Item = never, Option = unknown> extends FilterFieldBase {
  type: "options";
  options: readonly Option[];
  /** An option's text. @default its `label`, or the option as a string */
  getLabel?: ((option: Option) => string) | undefined;
  /** What a filter stores for an option. @default its `value` or `id`, or the option as a string */
  getOptionValue?: ((option: Option) => string) | undefined;
  /** What a row and the chip show for an option. @default its label */
  renderOption?: ((option: Option) => ReactNode) | undefined;
  /** The item's value, or values, to match against the chosen options. */
  getValue: (item: Item) => string | number | readonly (string | number)[] | null | undefined;
}

export interface DateFilterField<Item = never> extends FilterFieldBase {
  type: "date";
  /** The item's date. A "YYYY-MM-DD" string is that day; anything else is read in local time. */
  getValue: (item: Item) => Date | string | number | null | undefined;
}

export type FilterField<Item = never> =
  // biome-ignore lint/suspicious/noExplicitAny: each field has an option type of its own
  OptionsFilterField<Item, any> | DateFilterField<Item>;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A "YYYY-MM-DD" day as a local date, or null when it names no day, such as "2026-02-30". */
export function parseDay(text: string): Date | null {
  const parts = DAY.exec(text);
  if (!parts) return null;
  const date = calendarDay(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return toISODate(date) === text ? date : null;
}

/** An item's date, or null when it has none that can be read. */
function itemDay(value: Date | string | number | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  // A bare day is already local: `new Date` would read it as midnight UTC.
  if (typeof value === "string" && DAY.test(value)) return parseDay(value);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Whether a filter narrows anything: its field is there, with a value, for a date a real day. */
export function isActive<Item>(filter: Filter, field: FilterField<Item> | undefined): boolean {
  if (!field || filter.value.length === 0) return false;
  return field.type !== "date" || parseDay(filter.value[0] ?? "") !== null;
}

function matches<Item>(item: Item, filter: Filter, field: FilterField<Item>): boolean {
  if (field.type === "date") {
    const own = itemDay(field.getValue(item));
    const chosen = parseDay(filter.value[0] ?? "");
    if (!own || !chosen) return false;
    if (filter.operator === "before") return dayKey(own) < dayKey(chosen);
    if (filter.operator === "after") return dayKey(own) > dayKey(chosen);
    return dayKey(own) === dayKey(chosen);
  }
  const own = field.getValue(item);
  const values = own === null || own === undefined ? [] : ([] as (string | number)[]).concat(own);
  const found = values.some((value) => filter.value.includes(String(value)));
  return filter.operator === "is-not" ? !found : found;
}

/**
 * The items every filter keeps, read with each field's `getValue`. A filter with no value, with a
 * date that is no day, or for a field that is not there, keeps everything. An item whose value is
 * null or undefined matches no "is"; give it a value of its own, such as "none", to choose it.
 */
export function filterItems<Item>(
  items: readonly Item[],
  filters: readonly Filter[],
  fields: readonly FilterField<Item>[],
): Item[] {
  const active = filters.flatMap((filter) => {
    const field = fields.find((one) => one.id === filter.field);
    return field && isActive(filter, field) ? [{ filter, field }] : [];
  });
  return items.filter((item) => active.every(({ filter, field }) => matches(item, filter, field)));
}
