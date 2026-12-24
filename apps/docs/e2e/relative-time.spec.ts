import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("relative-time", {
  examples: ["Default", "Styles", "Future", "Absolute", "Locales"],
  parts: ["Root"],
  specimen: ".ow-relative-time",
});

test("a time reads relative, and carries the machine date", async ({ page }) => {
  await visit(page, "/en/relative-time");
  const time = demo(page).locator("time");
  await expect(time).toHaveText("38 minutes ago");
  await expect(time).toHaveAttribute("datetime", /^\d{4}-\d\d-\d\dT/);
  await pick(page, "Locales");
  await expect(demo(page).locator("time")).toHaveText(["3 days ago", "3 hari yang lalu"]);
});
