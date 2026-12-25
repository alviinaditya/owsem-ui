import { readdirSync, readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { isChangesetFile, readChangesets } from "../lib/changelog.ts";
import { isColor, parseTokens } from "../lib/tokens.ts";
import { showSidebar } from "./helpers.ts";

const main = (page: Page) => page.getByRole("main");
const repo = (path: string) => new URL(`../../../${path}`, import.meta.url);

test("the sidebar lists the docs pages in order", async ({ page }, testInfo) => {
  await page.goto("/id/docs/theming");
  if (testInfo.project.name === "mobile-390") await showSidebar(page, "Navigasi dokumentasi");
  await expect(page.getByRole("group", { name: "Mulai" }).getByRole("link")).toHaveText([
    "Pengenalan",
    "Tema",
    "Glide",
    "Aksesibilitas",
    "Skills",
    "Changelog",
  ]);
});

test("the theming page lists every theme token with its light and dark value", async ({ page }) => {
  const tokens = parseTokens(readFileSync(repo("packages/ui/src/core/tokens/tokens.css"), "utf8"));
  await page.goto("/en/docs/theming");
  const table = page.locator(".token-table");
  await expect(table.getByRole("columnheader")).toHaveText(["Token", "Light", "Dark"]);
  await expect(table.locator("tbody tr")).toHaveCount(tokens.length);
  for (const token of tokens) {
    const row = table.locator("tr", {
      has: page.getByRole("cell", { name: token.name, exact: true }),
    });
    await expect(row.getByRole("cell")).toHaveText([token.name, token.light, token.dark]);
    // Only literal colors get a swatch.
    await expect(row.locator(".token-table-chip")).toHaveCount(
      [token.light, token.dark].filter(isColor).length,
    );
  }
});

test("On this page marks the section being read, and the link picked", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-390", "the list shows beside the text from 1280 px");
  await page.goto("/en/docs/theming");
  const toc = page.getByRole("navigation", { name: "On this page" });
  const current = toc.locator('[aria-current="location"]');
  await expect(toc.getByRole("link")).toHaveText([
    "Light, dark, and system",
    "Switching without a flash",
    "Recoloring",
    "Customizing one component",
    "Cascade layers",
    "Token reference",
    "Token modes and prefix",
  ]);
  await expect(current).toHaveCount(0);
  await page.evaluate(() =>
    document.getElementById("recoloring")?.scrollIntoView({ behavior: "instant" }),
  );
  await expect(current).toHaveText("Recoloring");
  await expect(toc.locator(".ow-table-of-contents__marker")).toHaveAttribute("data-visible", "");
  // The page glides to the section; the wheel below waits until it lands.
  const landed = page.evaluate(
    () => new Promise((done) => addEventListener("scrollend", done, { once: true })),
  );
  await toc.getByRole("link", { name: "Cascade layers" }).click();
  await expect(page).toHaveURL(/#cascade-layers$/);
  await expect(current).toHaveText("Cascade layers");
  await landed;
  // The end of the page makes the last section current.
  await page.mouse.move(600, 300);
  await page.mouse.wheel(0, 20000);
  await expect(current).toHaveText("Token modes and prefix");
});

test("docs links open a component page on the section they name", async ({ page }) => {
  await page.goto("/en/docs/theming");
  await main(page).getByRole("link", { name: "Separator", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/separator#theming$/);
  await expect(page.locator("#theming")).toBeAttached();
});

test("the changelog shows the changesets waiting for release", async ({ page }) => {
  const dir = repo(".changeset/");
  const pending = readChangesets(
    readdirSync(dir)
      .filter(isChangesetFile)
      .map((file) => ({ file, source: readFileSync(new URL(file, dir), "utf8") })),
  );
  await page.goto("/id/docs/changelog");
  for (const pkg of pending) {
    const section = main(page).locator("section", {
      has: page.getByRole("heading", { level: 3, name: pkg.name }),
    });
    await expect(section.locator(".changelog-list > li")).toHaveCount(pkg.changes.length);
  }
  // Summaries render as markdown: code spans, not backticks.
  for (const body of await main(page).locator(".changelog-body").allTextContents()) {
    expect(body).not.toContain("`");
  }
  // No CHANGELOG.md before the first release.
  await expect(main(page).getByText("Belum ada versi yang dirilis.")).toBeVisible();
});

test("changesets are read the way Changesets reads them", () => {
  test.skip(test.info().project.name !== "desktop", "no page involved");
  for (const file of ["README.md", "AGENTS.md", "CLAUDE.md", ".hidden.md", "config.json"]) {
    expect(isChangesetFile(file), file).toBe(false);
  }
  const pending = readChangesets([
    { file: "a.md", source: '---\n"owsem-ui": patch # a comment\n"owsem": none\n---\n\nFix.' },
    { file: "b.md", source: "---\nowsem-ui: minor\n---\n\nAdd." },
  ]);
  expect(pending).toEqual([
    {
      name: "owsem-ui",
      bump: "minor",
      changes: [
        { file: "b.md", bump: "minor", summary: "Add." },
        { file: "a.md", bump: "patch", summary: "Fix." },
      ],
    },
  ]);
  expect(() =>
    readChangesets([{ file: "c.md", source: '---\n"owsem-ui": huge\n---\n\nX' }]),
  ).toThrow(/huge/);
});

test("Glide lights the item nearest the pointer, in the sidebar and the demo", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-390", "hover needs a mouse and a visible sidebar");
  await page.goto("/en/docs/glide");
  const sidebar = page.getByRole("navigation", { name: "Documentation navigation" });
  const theming = sidebar.getByRole("link", { name: "Theming" });
  // Hydrated: before that the page has no pointer handlers, and a dev server takes a while.
  await expect(sidebar.locator(".ow-sidebar__indicator")).toHaveAttribute("data-visible", "");
  const link = await theming.boundingBox();
  if (!link) throw new Error("no sidebar link");
  await page.mouse.move(link.x + 20, link.y + link.height / 2);
  await expect(theming).toHaveAttribute("data-glide-active", "");
  await expect(sidebar.locator(".ow-glide")).toHaveAttribute("data-visible", "");

  // The disabled item is skipped.
  const list = page.locator(".glide-demo-list");
  const [profile, billing] = await Promise.all(
    ["Profile", "Billing"].map((name) => list.getByRole("button", { name }).boundingBox()),
  );
  if (!profile || !billing) throw new Error("no demo items");
  await page.mouse.move(billing.x + 20, billing.y + billing.height / 2);
  await expect(list.getByRole("button", { name: "Billing" })).not.toHaveAttribute(
    "data-glide-active",
  );
  // A click goes to the item that is lit: Profile, still lit 2px into the gap below it.
  await page.mouse.move(profile.x + 20, profile.y + profile.height / 2);
  await page.mouse.click(profile.x + 20, profile.y + profile.height + 2);
  await expect(page.locator(".glide-demo-status")).toHaveText("Picked: Profile");
  await expect(theming).not.toBeFocused();
});

test("code blocks are Code Blocks: the language's icon and name, and Copy takes the code", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/en/docs");
  const blocks = main(page).locator(".ow-code-block");
  // The install command by package manager, then the MDX blocks.
  await expect(blocks.first().getByRole("tab", { name: "pnpm" })).toBeVisible();
  const tsx = blocks.filter({ hasText: 'import "owsem-ui/styles.css";' }).first();
  await expect(tsx.locator(".ow-code-block__title")).toHaveText("TSX");
  await expect(tsx.locator(".ow-code-block__icon svg")).toHaveCount(1);
  await tsx.getByRole("button", { name: "Copy" }).click();
  await expect(tsx.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'import "owsem-ui/styles.css";\nimport { Separator } from "owsem-ui/base";',
  );
  const css = blocks.filter({ hasText: "isolation: isolate;" }).first();
  await expect(css.locator(".ow-code-block__title")).toHaveText("CSS");
});
