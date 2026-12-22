import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { FileUpload } from "./index";

const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

const box = (el: Element | null | undefined) => {
  if (!el) throw new Error("not rendered");
  return el.getBoundingClientRect();
};

describe("File Upload geometry", () => {
  test("a single image fills a square zone, with its buttons inside at the foot", async () => {
    const screen = await render(
      <div style={{ inlineSize: 240 }}>
        <FileUpload.Root accept="image/*" defaultValue={[{ id: "1", name: "a", url: PIXEL }]} />
      </div>,
    );
    const find = (slot: string) => box(screen.container.querySelector(`[data-slot="${slot}"]`));
    const zone = find("file-upload-dropzone");
    expect(zone.width).toBe(240);
    expect(zone.height).toBe(240);
    const image = find("file-upload-item-image");
    expect([image.width, image.height]).toEqual([240, 240]);
    const remove = find("file-upload-item-remove");
    expect(zone.right - remove.right).toBe(8);
    expect(zone.bottom - remove.bottom).toBe(8);
  });

  test("the grid's tiles are square, and rows mirror right to left", async () => {
    const value = [1, 2, 3].map((n) => ({ id: `${n}`, name: `${n}.png`, url: PIXEL }));
    const screen = await render(
      <div dir="rtl" style={{ inlineSize: 400 }}>
        <FileUpload.Root multiple defaultValue={value}>
          <FileUpload.List layout="grid" />
        </FileUpload.Root>
        <FileUpload.Root multiple defaultValue={value.slice(0, 1)}>
          <FileUpload.List />
        </FileUpload.Root>
      </div>,
    );
    const items = [...screen.container.querySelectorAll('[data-slot="file-upload-item"]')];
    for (const item of items.slice(0, 3)) {
      const { width, height } = box(item);
      expect(width).toBeGreaterThanOrEqual(120);
      expect(Math.abs(width - height)).toBeLessThan(0.5);
    }
    const row = items[3] as Element;
    const part = (slot: string) => box(row.querySelector(`[data-slot="${slot}"]`));
    expect(part("file-upload-item-preview").left).toBeGreaterThan(
      part("file-upload-item-remove").left,
    );
  });
});
