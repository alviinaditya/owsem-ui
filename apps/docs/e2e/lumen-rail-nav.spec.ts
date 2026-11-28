import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("lumen-rail-nav", {
  examples: ["Default", "Icons", "Controlled", "Recolor", "Glow off"],
  parts: ["Root", "Group", "GroupLabel", "List", "Link", "Icon"],
  specimen: ".ow-lumen-rail-nav__link[data-current]",
});

const nav = (page: Page) => demo(page).getByRole("navigation", { name: "App" });
const current = (page: Page) => nav(page).locator("a[aria-current]");
/** The light's y in the nav, and a link's middle. */
const lightY = (page: Page) =>
  nav(page)
    .locator(".ow-lumen-rail-nav__rail-core")
    .evaluate((el) => {
      const at = /translate\([\d.-]+ ([\d.-]+)\)/.exec(
        el.parentElement?.getAttribute("transform") ?? "",
      );
      const tree = el.closest(".ow-lumen-rail-nav__tree") as HTMLElement;
      return Number(at?.[1]) + tree.getBoundingClientRect().top;
    });
const middle = (page: Page, name: string) =>
  nav(page)
    .getByRole("link", { name, exact: true })
    .evaluate((el) => el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2);

test("a click picks a link, and the light travels to it and rests", async ({ page }) => {
  await visit(page, "/en/lumen-rail-nav");
  await expect(current(page)).toHaveText("Explore");
  await expect.poll(() => lightY(page)).toBeCloseTo(await middle(page, "Explore"), 0);
  await nav(page).getByRole("link", { name: "Settings", exact: true }).click();
  await expect(current(page)).toHaveText("Settings");
  await expect
    .poll(async () => lightY(page), { timeout: 4000 })
    .toBeCloseTo(await middle(page, "Settings"), 0);
  // Then nothing runs: no spark canvas, no flare.
  await expect(nav(page).locator(".ow-lumen-rail-nav__sparks[data-on]")).toHaveCount(0);
  await expect(nav(page).locator(".ow-lumen-rail-nav__flare[data-on]")).toHaveCount(0);
});

test("arrow keys move along the links across groups; the light follows a pick by key", async ({
  page,
}) => {
  await visit(page, "/en/lumen-rail-nav");
  const link = (name: string) => nav(page).getByRole("link", { name, exact: true });
  await link("Explore").focus();
  await page.keyboard.press("ArrowDown");
  await expect(link("Templates")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(link("Tokens")).toBeFocused();
  await page.keyboard.press("End");
  await expect(link("Settings")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(link("Dashboard")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(current(page)).toHaveText("Dashboard");
  await expect
    .poll(async () => lightY(page), { timeout: 4000 })
    .toBeCloseTo(await middle(page, "Dashboard"), 0);
});

test("Controlled: buttons outside the nav move the light", async ({ page }) => {
  await visit(page, "/en/lumen-rail-nav");
  await pick(page, "Controlled");
  await expect(current(page)).toHaveText("Explore");
  await demo(page).getByRole("button", { name: "Next" }).click();
  await expect(current(page)).toHaveText("Templates");
  await demo(page).getByRole("button", { name: "Previous" }).click();
  await demo(page).getByRole("button", { name: "Previous" }).click();
  await expect(current(page)).toHaveText("Dashboard");
});

test("Icons shows an icon before each link's text", async ({ page }) => {
  await visit(page, "/en/lumen-rail-nav");
  await expect(demo(page).locator(".ow-lumen-rail-nav__icon")).toHaveCount(0);
  await pick(page, "Icons");
  await expect(demo(page).locator(".ow-lumen-rail-nav__icon")).toHaveCount(7);
});

test("Glow off draws no light, and Recolor takes the accent", async ({ page }) => {
  await visit(page, "/en/lumen-rail-nav");
  await pick(page, "Glow off");
  const halo = nav(page).locator(".ow-lumen-rail-nav__rail-halo");
  await expect(halo).toHaveCSS("opacity", "0");
  await expect(nav(page).locator(".ow-lumen-rail-nav__rail-core")).toHaveCSS("fill", /rgb/);
  await pick(page, "Recolor");
  await expect(halo).not.toHaveCSS("opacity", "0");
  const accent = await nav(page).evaluate((el) => {
    const probe = document.createElement("span");
    probe.style.color = "var(--ow-good)";
    el.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  await expect(nav(page).locator(".ow-lumen-rail-nav__rail-core")).toHaveCSS("fill", accent);
});
