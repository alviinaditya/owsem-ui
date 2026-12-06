import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("breadcrumb", {
  examples: ["Default", "Collapsed", "Separator", "Long labels"],
  parts: ["Root", "List", "Link", "Separator", "Ellipsis", "Page"],
  specimen: ".ow-breadcrumb",
});

test("the trail is a named nav with the current page last", async ({ page }) => {
  await visit(page, "/en/breadcrumb");
  const nav = demo(page).getByRole("navigation", { name: "Breadcrumb" });
  await expect(nav.getByRole("link")).toHaveText(["Home", "Docs", "Components"]);
  const current = nav.locator('[aria-current="page"]');
  await expect(current).toHaveText("Breadcrumb");
  await expect(nav.locator(".ow-breadcrumb__separator")).toHaveCount(3);

  await pick(page, "Separator");
  await expect(demo(page).locator(".ow-breadcrumb__separator").first()).toHaveText("/");
});

test("the dots open a menu of the folded crumbs", async ({ page }) => {
  await visit(page, "/en/breadcrumb");
  await pick(page, "Collapsed");
  const dots = demo(page).getByRole("button", { name: "Show path" });
  await dots.click();
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem")).toHaveText(["Docs", "Components"]);
  await expect(dots).toHaveAttribute("data-popup-open", "");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});

test("a long label ends in an ellipsis", async ({ page }) => {
  await visit(page, "/en/breadcrumb");
  await pick(page, "Long labels");
  const link = demo(page).locator(".ow-breadcrumb__link").nth(1);
  const cut = await link.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(cut).toBe(true);
  expect(await link.evaluate((el) => getComputedStyle(el).textOverflow)).toBe("ellipsis");
});
