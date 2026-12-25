// No "use client": a Filter Bar's classes can be used from Server Components.

/** The classes of the parts. The panels also carry Combobox's popup classes. */
export const filterBarSlots: Record<
  | "root"
  | "add"
  | "count"
  | "chips"
  | "chip"
  | "field"
  | "operator"
  | "value"
  | "remove"
  | "clear"
  | "popup"
  | "panel"
  | "calendar"
  | "label",
  string
> = {
  root: "ow-filter-bar",
  add: "ow-filter-bar__add",
  count: "ow-filter-bar__count",
  chips: "ow-filter-bar__chips",
  chip: "ow-filter-bar__chip",
  field: "ow-filter-bar__field",
  operator: "ow-filter-bar__operator",
  value: "ow-filter-bar__value",
  remove: "ow-filter-bar__remove",
  clear: "ow-filter-bar__clear",
  popup: "ow-filter-bar__popup",
  panel: "ow-filter-bar__panel",
  calendar: "ow-filter-bar__calendar",
  label: "ow-filter-bar__label",
};
