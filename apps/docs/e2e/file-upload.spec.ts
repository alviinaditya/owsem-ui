import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("file-upload", {
  examples: ["Default", "Product photo", "CSV", "Gallery", "Validation", "In a form", "States"],
  parts: [
    "Root",
    "Dropzone",
    "Trigger",
    "Item",
    "ItemPreview",
    "ItemProgress",
    "ItemRetry",
    "ItemRemove",
  ],
  specimen: ".ow-file-upload",
});

const file = (name: string, mimeType: string, text = "x") => ({
  name,
  mimeType,
  buffer: Buffer.from(text),
});

test("a failed file retries, and a removed one leaves", async ({ page }) => {
  await visit(page, "/en/file-upload");
  const items = demo(page).locator(".ow-file-upload__item");
  await expect(items).toHaveCount(2);
  await demo(page).getByRole("button", { name: "Retry supplier-quote.pdf" }).click();
  await expect(items.nth(1)).toHaveAttribute("data-status", "done");
  await demo(page).getByRole("button", { name: "Remove invoice-november.pdf" }).click();
  await expect(items).toHaveCount(1);
});

test("a chosen file uploads with a named progress bar", async ({ page }) => {
  await visit(page, "/en/file-upload");
  await demo(page).locator("input[type=file]").setInputFiles(file("menu.txt", "text/plain"));
  await expect(demo(page).getByRole("progressbar", { name: "Uploading menu.txt" })).toBeVisible();
  await expect(demo(page).locator(".ow-file-upload__item").last()).toHaveAttribute(
    "data-status",
    "done",
  );
});

test("the product photo fills a square zone and is replaced", async ({ page }) => {
  await visit(page, "/en/file-upload");
  await pick(page, "Product photo");
  const zone = demo(page).locator(".ow-file-upload__dropzone");
  const box = await zone.boundingBox();
  if (!box) throw new Error("not laid out");
  expect(Math.abs(box.width - box.height)).toBeLessThan(0.5);
  await expect(demo(page).getByRole("button", { name: /Replace/ })).toBeVisible();
  await demo(page).getByRole("button", { name: "Remove arabica-coffee.svg" }).click();
  await expect(demo(page).getByRole("button", { name: /Choose file/ })).toBeVisible();
});

test("a CSV shows its row count once it arrives", async ({ page }) => {
  await visit(page, "/en/file-upload");
  await pick(page, "CSV");
  await demo(page)
    .locator("input[type=file]")
    .setInputFiles(file("products.csv", "text/csv", "sku,name\n1,a\n2,b\n3,c\n"));
  await expect(demo(page).getByText("3 rows")).toBeVisible();
});

test("a wrong type is turned away with its reason", async ({ page }) => {
  await visit(page, "/en/file-upload");
  await pick(page, "Validation");
  await demo(page).locator("input[type=file]").setInputFiles(file("a.gif", "image/gif"));
  await expect(demo(page).locator(".ow-file-upload__rejections")).toHaveText(
    "a.gif is not an accepted type",
  );
  await expect(demo(page).locator(".ow-file-upload__item")).toHaveCount(0);
});

test("a form needs a file, then submits its name", async ({ page }) => {
  await visit(page, "/en/file-upload");
  await pick(page, "In a form");
  await demo(page).getByRole("button", { name: "Save" }).click();
  await expect(demo(page).getByText("Choose at least one file.")).toBeVisible();
  await demo(page).locator("input[type=file]").setInputFiles(file("note.pdf", "application/pdf"));
  await demo(page).getByRole("button", { name: "Save" }).click();
  await expect(demo(page).getByText("Sent: note.pdf")).toBeVisible();
});

test("the Indonesian page says its words", async ({ page }) => {
  await visit(page, "/id/file-upload");
  await expect(demo(page).getByRole("button", { name: "Pilih berkas" })).toBeVisible();
  await expect(demo(page).getByText("maks. 5 MB per berkas")).toBeVisible();
});
