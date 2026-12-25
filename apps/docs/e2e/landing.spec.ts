import { expect, type Page, test } from "@playwright/test";
import { catalog } from "../lib/catalog";

const html = (page: Page) => page.locator("html");
const brand = (page: Page) => page.getByRole("banner").getByRole("link", { name: "OwsemUI" });

/** As on a second visit, where the page is simply there. */
const skipIntro = (page: Page) =>
  page.addInitScript(() => sessionStorage.setItem("owsem-intro", "1"));

test("the intro plays once a session and leaves its logo in the header", async ({ page }) => {
  await page.goto("/en", { waitUntil: "commit" });
  await expect(html(page)).toHaveAttribute("data-intro", "play");
  await expect(html(page)).not.toHaveAttribute("data-intro", { timeout: 10_000 });
  await expect(page.locator(".lp-curtain")).toBeHidden();
  const box = await brand(page).boundingBox();
  expect(box?.y).toBe(16);
  expect(box?.height).toBe(32);

  await page.reload();
  await expect(html(page)).not.toHaveAttribute("data-intro");
});

test("a key skips the intro", async ({ page }) => {
  await page.goto("/en");
  await expect(html(page)).toHaveAttribute("data-intro", "play");
  await page.keyboard.press("Escape");
  await expect(html(page)).not.toHaveAttribute("data-intro", "play");
  await expect(html(page)).not.toHaveAttribute("data-intro");
});

test("reduced motion has no intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(html(page)).not.toHaveAttribute("data-intro");
  await expect(page.getByRole("button", { name: "Replay the intro" })).toBeHidden();
});

const tile = (page: Page) =>
  page
    .locator('.lp-scope-calm .lp-scope-tile:has([data-name="switch"])')
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e);

test("a scroll moves the wall, then the whole page rests with no frames", async ({ page }) => {
  await skipIntro(page);
  await page.addInitScript(() => {
    const native = window.requestAnimationFrame.bind(window);
    Object.assign(window, { frames: 0 });
    window.requestAnimationFrame = (callback) => {
      (window as unknown as { frames: number }).frames++;
      return native(callback);
    };
  });
  await page.goto("/en");
  await expect(page.locator(".lp-scope-calm .ow-switch").first()).toBeAttached();
  const frames = () => page.evaluate(() => (window as unknown as { frames: number }).frames);
  const rest = async () => {
    let before = -1;
    await expect
      .poll(
        async () => {
          const now = await frames();
          const still = now === before;
          before = now;
          return still;
        },
        { intervals: [500], timeout: 12_000 },
      )
      .toBe(true);
  };
  await rest();
  const from = await tile(page);
  await page.evaluate(() => scrollBy(0, 120));
  await expect.poll(() => tile(page)).not.toBe(from);
  await rest();
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === "running").length,
    ),
  ).toBe(0);
});

test("the shades follow the pointer over the wall and name what is under it", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-390", "needs a mouse");
  await skipIntro(page);
  await page.goto("/en");
  await expect(page.locator(".lp-scope-calm .ow-switch").first()).toBeAttached();
  const box = await page.locator(".lp-scope").boundingBox();
  if (!box) throw new Error("no box");
  const at = { x: box.x + 400, y: box.y + 70 };
  await page.mouse.move(at.x - 5, at.y);
  await page.mouse.move(at.x, at.y);
  await expect
    .poll(async () => {
      const lens = await page.locator(".lp-lens").boundingBox();
      return lens ? Math.abs(lens.x + lens.width / 2 - at.x) : 999;
    })
    .toBeLessThan(3);
  await expect(page.locator(".lp-lens-name")).not.toHaveText("Drag the wall");
});

test("the scroll pulls the loose parts into one panel", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/en");
  const send = page.locator(".lp-piece", {
    has: page.getByRole("button", { name: "Send invite" }),
  });
  const away = () => send.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--away")));
  await expect.poll(away).toBe(1);
  await page.locator(".lp-still").evaluate((el) => el.scrollIntoView({ block: "end" }));
  await expect.poll(away).toBe(0);
});

test("reduced motion shows the panel in one piece", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const send = page.locator(".lp-piece", {
    has: page.getByRole("button", { name: "Send invite" }),
  });
  await expect(send).toHaveCSS("transform", "none");
});

test("the ink shades stand out from the mascot", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/en");
  await page
    .getByRole("group", { name: "Shades" })
    .getByRole("button", { name: "Ink", exact: true })
    .click();
  await expect(page.locator(".lp-model")).toHaveAttribute("data-shade", "ink");
  const fill = (selector: string) =>
    page
      .locator(selector)
      .last()
      .evaluate((el) => getComputedStyle(el).fill);
  expect(await fill(".lp-model-body")).not.toBe(await fill('.lp-model [fill="currentColor"]'));
});

test("a shade recolors the page, and leaves with it", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/en");
  const accent = () =>
    page
      .getByRole("main")
      .getByRole("link", { name: "Browse components" })
      .first()
      .evaluate((el) => getComputedStyle(el, "::before").backgroundColor);
  const before = await accent();
  await page.getByRole("group", { name: "Shades" }).getByRole("button", { name: "Orange" }).click();
  await expect.poll(accent).not.toBe(before);
  await page.getByRole("contentinfo").getByRole("link", { name: "Theming" }).click();
  await expect(page).toHaveURL(/\/en\/docs\/theming$/);
  expect(await html(page).evaluate((el) => el.style.getPropertyValue("--ow-accent"))).toBe("");
});

test("the wall lists every component, and a click in a gap opens the lit one", async ({
  page,
}, testInfo) => {
  await skipIntro(page);
  await page.goto("/en");
  const wall = page.getByRole("list", { name: "Components" });
  await expect(wall.getByRole("link")).toHaveCount(catalog.length);
  test.skip(testInfo.project.name === "mobile-390", "Glide is for a pointer that hovers");
  const link = wall.getByRole("link", { name: "Tabs", exact: true });
  await link.scrollIntoViewIfNeeded();
  const box = await link.boundingBox();
  if (!box) throw new Error("no box");
  // 2px past its end, in the gap.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width + 2, box.y + box.height / 2, { steps: 3 });
  await expect(link).toHaveAttribute("data-glide-active");
  await expect(page.locator('.lp-chaser [data-preview="tabs"]')).toBeVisible();
  await page.mouse.click(box.x + box.width + 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/en\/tabs$/);
});
