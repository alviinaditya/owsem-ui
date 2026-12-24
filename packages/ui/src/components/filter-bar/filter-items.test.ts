import { describe, expect, test } from "vitest";
import { type Filter, type FilterField, filterItems } from "./filter-items";

interface Task {
  name: string;
  status?: string | null;
  labels?: string[];
  points?: number;
  due?: Date | string | null;
}

const fields: FilterField<Task>[] = [
  { id: "status", label: "Status", type: "options", options: [], getValue: (t) => t.status },
  { id: "labels", label: "Labels", type: "options", options: [], getValue: (t) => t.labels },
  { id: "points", label: "Points", type: "options", options: [], getValue: (t) => t.points },
  { id: "due", label: "Due", type: "date", getValue: (t) => t.due },
];

const tasks: Task[] = [
  { name: "a", status: "todo", labels: ["bug"], points: 1, due: "2026-12-24" },
  {
    name: "b",
    status: "done",
    labels: ["bug", "ui"],
    points: 0,
    due: new Date(2026, 11, 25, 23, 59),
  },
  { name: "c", status: null, labels: [], due: new Date(2026, 11, 26, 0, 0) },
  { name: "d" },
];

const names = (...filters: Omit<Filter, "id">[]) =>
  filterItems(
    tasks,
    filters.map((filter, i) => ({ id: String(i), ...filter })),
    fields,
  ).map((task) => task.name);

describe("filterItems", () => {
  test("no filters, empty values, and unknown fields keep everything", () => {
    expect(names()).toEqual(["a", "b", "c", "d"]);
    expect(names({ field: "status", operator: "is", value: [] })).toHaveLength(4);
    expect(names({ field: "gone", operator: "is", value: ["x"] })).toHaveLength(4);
    expect(names({ field: "due", operator: "before", value: [] })).toHaveLength(4);
  });

  test("is: any of the values; is-not: none of them, missing included", () => {
    expect(names({ field: "status", operator: "is", value: ["todo"] })).toEqual(["a"]);
    expect(names({ field: "status", operator: "is", value: ["todo", "done"] })).toEqual(["a", "b"]);
    expect(names({ field: "status", operator: "is-not", value: ["todo"] })).toEqual([
      "b",
      "c",
      "d",
    ]);
  });

  test("an item with several values matches when any is chosen", () => {
    expect(names({ field: "labels", operator: "is", value: ["ui"] })).toEqual(["b"]);
    expect(names({ field: "labels", operator: "is-not", value: ["ui", "bug"] })).toEqual([
      "c",
      "d",
    ]);
  });

  test("numbers match as text, zero included", () => {
    expect(names({ field: "points", operator: "is", value: ["0"] })).toEqual(["b"]);
  });

  test("dates compare by local day, whatever the time; no date never matches", () => {
    const due = (operator: Filter["operator"], day: string) =>
      names({ field: "due", operator, value: [day] });
    expect(due("on", "2026-12-25")).toEqual(["b"]);
    expect(due("before", "2026-12-25")).toEqual(["a"]);
    expect(due("after", "2026-12-25")).toEqual(["c"]);
    expect(due("on", "2026-12-24")).toEqual(["a"]);
  });

  test("a date it cannot read is no date", () => {
    const bad: Task[] = [
      { name: "x", due: "soon" },
      { name: "y", due: "" },
    ];
    expect(
      filterItems(
        bad,
        [{ id: "1", field: "due", operator: "after", value: ["2000-01-01"] }],
        fields,
      ),
    ).toEqual([]);
  });

  test("filters add up, and the list is not changed", () => {
    expect(
      names(
        { field: "labels", operator: "is", value: ["bug"] },
        { field: "status", operator: "is-not", value: ["done"] },
      ),
    ).toEqual(["a"]);
    expect(tasks).toHaveLength(4);
  });

  test("a chosen date that is no day filters nothing", () => {
    for (const day of ["2026-02-30", "2026-13-01", "soon", "2026-1-1"]) {
      expect(names({ field: "due", operator: "before", value: [day] })).toHaveLength(4);
    }
  });

  test("an item's date that is no day matches no date filter", () => {
    const bad: Task[] = [{ name: "x", due: "2026-02-30" }];
    for (const operator of ["before", "after", "on"] as const) {
      expect(
        filterItems(bad, [{ id: "1", field: "due", operator, value: ["2026-03-02"] }], fields),
      ).toEqual([]);
    }
  });

  test("a missing value is chosen by giving it one of its own", () => {
    const owners: FilterField<{ owner: string | null }>[] = [
      { id: "o", label: "Owner", type: "options", options: [], getValue: (t) => t.owner ?? "none" },
    ];
    const list = [{ owner: "sam" }, { owner: null }];
    expect(
      filterItems(list, [{ id: "1", field: "o", operator: "is", value: ["none"] }], owners),
    ).toEqual([{ owner: null }]);
  });
});
