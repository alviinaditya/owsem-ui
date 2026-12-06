import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("tag-input", {
  examples: ["Default", "Sizes", "Rules", "States"],
  parts: ["Root", "Chip", "Remove", "Input"],
  specimen: ".ow-tag-input__chip-remove",
});

test("Enter adds a tag, Backspace selects and then removes the last one", async ({ page }) => {
  await visit(page, "/en/tag-input");
  const input = demo(page).getByRole("textbox", { name: "Topics" });
  const chips = demo(page).locator(".ow-tag-input__chip");
  await expect(chips).toHaveText(["design", "research"]);
  await input.fill("motion");
  await input.press("Enter");
  await expect(chips).toHaveText(["design", "research", "motion"]);
  await expect(demo(page).getByRole("status")).toHaveText("motion added");
  await input.press("Backspace");
  await expect(chips.last()).toBeFocused();
  await page.keyboard.press("Backspace");
  await expect(chips).toHaveText(["design", "research"]);
  await expect(demo(page).getByRole("status")).toHaveText("motion removed");
});

test("a rejected tag turns the field invalid with its message, and a twin is not added", async ({
  page,
}) => {
  await visit(page, "/en/tag-input");
  await pick(page, "Rules");
  const field = demo(page).locator(".ow-tag-input");
  const input = demo(page).getByRole("textbox", { name: "Labels" });
  await input.fill("Needs Triage");
  await input.press("Enter");
  // normalize made it a slug, so it passes.
  await expect(demo(page).locator(".ow-tag-input__chip")).toHaveText(["bug", "ui", "needs-triage"]);
  await input.fill("café");
  await input.press("Enter");
  await expect(field).toHaveAttribute("data-invalid", "");
  await expect(demo(page).locator(".ow-tag-input__error")).toHaveText(
    "Use lowercase letters, digits, or hyphens only.",
  );
  await expect(input).toHaveValue("café");
  await input.fill("bug");
  await expect(field).not.toHaveAttribute("data-invalid", "");
  await input.press("Enter");
  // A twin is not added: it is announced, and its chip shakes.
  await expect(demo(page).getByRole("status")).toHaveText("bug is already added");
  await expect(demo(page).locator(".ow-tag-input__chip")).toHaveCount(3);
  await expect(input).toHaveValue("");
});
