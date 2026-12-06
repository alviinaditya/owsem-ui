import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("spinner", {
  examples: ["Default", "Sizes", "With text", "Over an area"],
  parts: ["Root", "Indicator"],
  specimen: ".ow-spinner",
});

test("a status that reads its label, in the page's language", async ({ page }) => {
  await visit(page, "/en/spinner");
  await expect(demo(page).getByRole("status")).toHaveText("Loading");
  await visit(page, "/id/spinner");
  await expect(demo(page).getByRole("status")).toHaveText("Memuat");
});

test("each size matches the spinner of a loading Button of that size", async ({ page }) => {
  await visit(page, "/en/spinner");
  await pick(page, "Sizes");
  const rings = (selector: string) =>
    demo(page)
      .locator(selector)
      .evaluateAll((els) =>
        // The computed size, not the bounding box: a turning ring's box grows with its angle.
        els.map((el) => {
          const style = getComputedStyle(el);
          return [style.width, style.height, style.animationDuration];
        }),
      );
  const spinners = await rings(".ow-spinner__indicator");
  expect(spinners).toHaveLength(3);
  expect(spinners).toEqual(await rings(".ow-button__spinner > svg"));
});

test("beside a text that says it, the spinner is decoration and the text is the status", async ({
  page,
}) => {
  await visit(page, "/en/spinner");
  await pick(page, "With text");
  const status = demo(page).getByRole("status");
  await expect(status).toHaveCount(1);
  await expect(status).toHaveText("Saving the draft…");
  await expect(status.locator(".ow-spinner")).toHaveAttribute("aria-hidden", "true");
});

test("over an area that loads, until it is done", async ({ page }) => {
  await visit(page, "/en/spinner");
  await pick(page, "Over an area");
  const area = demo(page).getByRole("region", { name: "Monthly report" });
  await expect(area).toHaveAttribute("aria-busy", "true");
  await expect(area.getByRole("status")).toHaveText("Loading the report");
  await demo(page).getByRole("button", { name: "Stop" }).click();
  await expect(area).toHaveAttribute("aria-busy", "false");
  await expect(area.locator(".ow-spinner")).toHaveCount(0);
  // The button says what it does next: Reload starts it again.
  await demo(page).getByRole("button", { name: "Reload" }).click();
  await expect(area).toHaveAttribute("aria-busy", "true");
});
