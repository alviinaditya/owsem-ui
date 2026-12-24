import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("select-panel", {
  examples: ["Default", "Multiple", "Assignee", "In a form", "Property list", "Sizes", "States"],
  parts: ["Root", "Trigger", "Value", "Popup", "Search", "Item", "Create"],
  specimen: ".ow-select-panel__create",
});

test("typing filters, Enter picks, and focus returns to the trigger", async ({ page }) => {
  await visit(page, "/en/select-panel");
  const trigger = demo(page).getByRole("combobox", { name: "Status" });
  await expect(trigger).toHaveText("In progress");
  await trigger.press("Enter");
  const search = page.getByRole("combobox", { name: "Search" });
  await expect(search).toBeFocused();
  await search.pressSequentially("do");
  await expect(page.getByRole("option")).toHaveText(["To do", "Done"]);
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(search).toBeHidden();
  await expect(trigger).toHaveText("Done");
  await expect(trigger).toBeFocused();
});

test("multiple toggles with the panel open, and a new label is made and picked", async ({
  page,
}) => {
  await visit(page, "/en/select-panel");
  await pick(page, "Multiple");
  const trigger = demo(page).getByRole("combobox", { name: "Labels" });
  await expect(trigger).toHaveText("BugFeature");
  await trigger.click();
  await page.getByRole("option", { name: "Design" }).click();
  await expect(trigger).toHaveText("BugFeature+1");
  const search = page.getByRole("combobox", { name: "Search" });
  await search.fill("Blocked");
  await page.getByRole("option", { name: "Create “Blocked”" }).click();
  await expect(trigger).toHaveText("BugFeature+2");
  await expect(page.getByRole("option", { name: "Blocked" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.press("Escape");
  await expect(trigger).toBeFocused();
});

test("in a form, the pick is submitted, and an empty one is refused", async ({ page }) => {
  await visit(page, "/en/select-panel");
  await pick(page, "In a form");
  await demo(page).getByRole("button", { name: "Save" }).click();
  await expect(demo(page).getByText("Pick an assignee first.")).toBeVisible();
  await demo(page).getByRole("combobox", { name: "Assignee" }).click();
  await page.getByRole("option", { name: "Citra Lestari" }).click();
  await demo(page).getByRole("button", { name: "Save" }).click();
  await expect(demo(page).getByText("Sent: citra")).toBeVisible();
});
