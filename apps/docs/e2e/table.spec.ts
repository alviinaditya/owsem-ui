import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, tools, visit } from "./example-page.ts";

pageTests("table", {
  examples: [
    "Default",
    "With caption",
    "Sizes",
    "Stacked",
    "Scrolling",
    "Rows that open",
    "Grouped rows",
    "With pages",
    "TanStack Table",
    "Task list",
    "Collapsible groups",
    "Add row",
    "Hiding columns",
  ],
  parts: [
    "Root",
    "Caption",
    "Header",
    "Head",
    "Body",
    "Row",
    "Cell",
    "Expandable",
    "Trigger",
    "Panel",
    "GroupLabel",
    "Footer",
    "Group",
    "GroupTrigger",
    "GroupCount",
    "AddRow",
    "RowAction",
  ],
  specimen: ".ow-table__cell",
});

const table = (page: Parameters<typeof demo>[0]) => demo(page).locator(".ow-table").first();

test("the default table is a card with its rows in a table", async ({ page }) => {
  await visit(page, "/en/table");
  await expect(table(page)).toHaveAttribute("data-layout", "table");
  await expect(demo(page).getByRole("columnheader")).toHaveText([
    "Invoice",
    "Status",
    "Method",
    "Amount",
  ]);
  await expect(demo(page).getByRole("row")).toHaveCount(5);
});

test("the caption sits above the card", async ({ page }) => {
  await visit(page, "/en/table");
  await pick(page, "With caption");
  const card = await table(page).boundingBox();
  const caption = await demo(page).locator("caption").boundingBox();
  expect(caption && card && caption.y + caption.height <= card.y + 1).toBe(true);
  await expect(demo(page).getByRole("table", { name: "Recent invoices" })).toBeVisible();
});

test("a narrow table stacks its rows, each cell led by its heading", async ({ page }) => {
  await visit(page, "/en/table");
  await pick(page, "Stacked");
  await expect(table(page)).toHaveAttribute("data-layout", "stack");
  const status = demo(page).locator("tbody tr").first().locator("td").nth(1);
  await expect(status).toHaveAttribute("data-label", "Status");
  await expect(status).toHaveCSS("display", "grid");
});

test("a wide table scrolls inside its card and can be focused", async ({ page }) => {
  await visit(page, "/en/table");
  await pick(page, "Scrolling");
  const scroller = demo(page).locator(".ow-table__scroll");
  await expect(scroller).toHaveAttribute("tabindex", "0");
  await expect(scroller).toHaveAttribute("data-overflow-x-end", "");
  await scroller.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(scroller).toHaveAttribute("data-overflow-x-start", "");
});

test("a mouse on desktop scrolls it: the scrollbar shows on hover and a sideways wheel moves it", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "a mouse wheel is a desktop input");
  await visit(page, "/en/table");
  await pick(page, "Scrolling");
  const scroller = demo(page).locator(".ow-table__scroll");
  const bar = demo(page).locator(".ow-table__scroller .ow-scroll-area__scrollbar");
  await expect(bar).toHaveCSS("opacity", "0");
  await scroller.hover();
  await expect(bar).toHaveCSS("opacity", "1");
  // Cells keep to one line, so it scrolls instead of squeezing.
  const cell = demo(page).locator(".ow-table__cell").first();
  await expect(cell).toHaveCSS("white-space", "nowrap");
  await page.mouse.wheel(200, 0);
  await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test("the docs' own tables are Tables, and two in a row stay apart", async ({ page }) => {
  await visit(page, "/en/button");
  await tools(page).getByRole("button", { name: "Docs", exact: true }).click();
  const docs = page.locator(".cp-docs");
  expect(await docs.locator(".ow-table").count()).toBeGreaterThan(1);
  const h3 = docs.locator("h3");
  await expect(h3.filter({ hasText: "Props" }).first()).toBeVisible();
  await expect(h3.filter({ hasText: "Data attributes" }).first()).toBeVisible();
  await expect(h3.filter({ hasText: "CSS classes" })).toHaveCount(1);
});

test("a click anywhere on a row opens it, Enter closes it, and the columns keep their widths", async ({
  page,
}) => {
  await visit(page, "/en/table");
  await pick(page, "Rows that open");
  const widths = () =>
    demo(page)
      .locator("thead th")
      .evaluateAll((ths) => ths.map((th) => Math.round(th.getBoundingClientRect().width)));
  const before = await widths();
  const trigger = demo(page).getByRole("button", { name: "INV-002" });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  // On the amount, far from the title: the trigger's hit area covers the row.
  const amount = await demo(page).getByRole("cell", { name: "$150.00" }).boundingBox();
  if (!amount) throw new Error("no amount cell");
  await page.mouse.click(amount.x + amount.width / 2, amount.y + amount.height / 2);
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(demo(page).getByText("Ray Porter")).toBeVisible();
  expect(await widths()).toEqual(before);
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(demo(page).getByText("Ray Porter")).toHaveCount(0);
});

test("grouped rows: each group's label is a heading for its rows", async ({ page }) => {
  await visit(page, "/en/table");
  await pick(page, "Grouped rows");
  const labels = demo(page).locator("th[scope=rowgroup]");
  await expect(labels).toHaveText(["November 2026", "October 2026"]);
  await expect(labels.first()).toHaveAttribute("colspan", "4");
  await expect(demo(page).locator("tbody").first().locator("tr")).toHaveCount(3);
});

test("the footer pages through the rows, and a new page size goes back to page 1", async ({
  page,
}) => {
  await visit(page, "/en/table");
  await pick(page, "With pages");
  const rows = demo(page).locator("tbody tr");
  await expect(rows).toHaveCount(5);
  await demo(page).getByRole("button", { name: "3", exact: true }).click();
  await expect(rows.first()).toContainText("INV-011");
  await expect(demo(page).getByText("11–15 of 23")).toBeVisible();
  await demo(page).getByRole("combobox", { name: "Rows per page" }).click();
  await page.getByRole("option", { name: "10", exact: true }).click();
  await expect(rows).toHaveCount(10);
  await expect(rows.first()).toContainText("INV-001");
  await expect(demo(page).getByText("1–10 of 23")).toBeVisible();
});

test("TanStack Table: headings sort, the search filters, rows select, and pages turn", async ({
  page,
}) => {
  await visit(page, "/en/table");
  await pick(page, "TanStack Table");
  const stage = demo(page);
  const rows = stage.locator("tbody tr");
  const first = rows.first();
  await expect(rows).toHaveCount(5);
  await expect(first).toContainText("INV-001");

  // By number: $100.00, then the largest.
  const amount = stage.getByRole("columnheader", { name: "Amount" });
  const sort = amount.getByRole("button", { name: "Amount" });
  await expect(amount).not.toHaveAttribute("aria-sort");
  await sort.click();
  await expect(amount).toHaveAttribute("aria-sort", "ascending");
  await expect(first).toContainText("$100.00");
  await sort.click();
  await expect(amount).toHaveAttribute("aria-sort", "descending");
  await expect(first).toContainText("$530.00");
  await sort.click();
  await expect(amount).not.toHaveAttribute("aria-sort");
  await expect(first).toContainText("INV-001");

  await stage.getByRole("button", { name: "2", exact: true }).click();
  await expect(first).toContainText("INV-006");
  await expect(stage.getByText("6–10 of 23")).toBeVisible();

  const search = stage.getByRole("searchbox", { name: "Search invoices" });
  await search.fill("INV-02");
  await expect(rows).toHaveCount(4);
  await expect(stage.getByText("1–4 of 4")).toBeVisible();
  await search.fill("nothing");
  await expect(rows).toHaveText(["No invoices match your search."]);
  await expect(rows.locator("td")).toHaveAttribute("colspan", "5");
  await search.fill("");
  await expect(rows).toHaveCount(5);

  const all = stage.getByRole("checkbox", { name: "Select all invoices" });
  await expect(all).toHaveAttribute("aria-checked", "false");
  await stage.getByRole("checkbox", { name: "Select INV-001" }).click();
  await stage.getByRole("checkbox", { name: "Select INV-002" }).click();
  await expect(stage.getByRole("status")).toHaveText("2 of 23 selected");
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await all.click();
  await expect(all).toHaveAttribute("aria-checked", "true");
  await expect(stage.getByRole("status")).toHaveText("23 of 23 selected");

  await stage.getByRole("button", { name: "Next", exact: true }).click();
  await expect(first).toContainText("INV-006");
  await stage.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(first).toContainText("INV-001");
});

test("a group folds by click and by keyboard, and its folded rows cannot be focused", async ({
  page,
}) => {
  await visit(page, "/en/table");
  await pick(page, "Task list");
  const stage = demo(page);
  const toDo = stage.getByRole("button", { name: "To do 3", exact: true });
  const box = stage.getByRole("checkbox", { name: "Select Design the pricing page", exact: true });
  await expect(toDo).toHaveAttribute("aria-expanded", "true");
  await toDo.click();
  await expect(toDo).toHaveAttribute("aria-expanded", "false");
  await expect(box).toHaveCount(0);
  await toDo.focus();
  await page.keyboard.press("Tab");
  await expect(stage.getByRole("button", { name: "In progress 2", exact: true })).toBeFocused();
  await toDo.press("Enter");
  await expect(toDo).toHaveAttribute("aria-expanded", "true");
  await expect(box).toBeVisible();
  await toDo.press("Space");
  await expect(toDo).toHaveAttribute("aria-expanded", "false");
});

test("the add row adds a task to its group", async ({ page }) => {
  await visit(page, "/en/table");
  await pick(page, "Task list");
  const stage = demo(page);
  await stage.getByRole("button", { name: "Add task", exact: true }).first().click();
  await expect(stage.getByRole("button", { name: "To do 4", exact: true })).toBeVisible();
  await expect(stage.getByRole("button", { name: "New task 10", exact: true })).toBeVisible();
});

test("the column menu hides a column and leaves no cell behind", async ({ page }) => {
  await visit(page, "/en/table");
  await pick(page, "Task list");
  const stage = demo(page);
  const heads = stage.getByRole("columnheader");
  await expect(heads).toHaveCount(6);
  await stage.getByRole("button", { name: "Columns", exact: true }).click();
  await page.getByRole("menuitemcheckbox", { name: "Assignee", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(heads).toHaveCount(5);
  await expect(stage.getByRole("columnheader", { name: "Assignee", exact: true })).toHaveCount(0);
  await expect(stage.locator('[data-slot="table-group-label"]').first()).toHaveAttribute(
    "colspan",
    "5",
  );
});

test("select-all is mixed while some rows are selected, then selects them all", async ({
  page,
}) => {
  await visit(page, "/en/table");
  await pick(page, "Task list");
  const stage = demo(page);
  const all = stage.getByRole("checkbox", { name: "Select all tasks", exact: true });
  await stage
    .getByRole("checkbox", { name: "Select Design the pricing page", exact: true })
    .click();
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await expect(stage.locator("tr[data-selected]")).toHaveCount(1);
  await all.click();
  await expect(all).toHaveAttribute("aria-checked", "true");
  await expect(stage.locator("tr[data-selected]")).toHaveCount(9);
  await stage.getByRole("button", { name: "Test the checkout flow", exact: true }).click();
  await expect(stage.getByRole("status")).toHaveText("Opened: Test the checkout flow");
});
