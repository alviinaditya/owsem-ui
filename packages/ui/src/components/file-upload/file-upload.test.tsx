import { createRef, type ReactNode, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Field } from "../field";
import { Form } from "../form";
import { FileUpload } from "./index";

const root = document.documentElement;

const fileOf = (name: string, type = "text/plain", size = 10) =>
  new File(["x".repeat(size)], name, { type });
const png = (name = "photo.png") => {
  const bytes = atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  );
  const data = Uint8Array.from(bytes, (c) => c.charCodeAt(0));
  return new File([data], name, { type: "image/png" });
};

/** An upload the test ends itself. */
function deferred() {
  const calls: {
    file: File;
    context: FileUpload.UploadContext;
    resolve: () => void;
    reject: (error: Error) => void;
  }[] = [];
  const upload = vi.fn(
    (file: File, context: FileUpload.UploadContext) =>
      new Promise<void>((resolve, reject) => {
        calls.push({ file, context, resolve: () => resolve(), reject });
      }),
  );
  return { upload, calls };
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const all = (slot: string) => [
    ...screen.container.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`),
  ];
  const one = (slot: string) => {
    const el = all(slot)[0];
    if (!el) throw new Error(`no ${slot}`);
    return el;
  };
  const input = () => one("file-upload-input") as HTMLInputElement;
  const names = () => all("file-upload-item-name").map((el) => el.textContent);
  const status = () => one("file-upload-status").textContent;
  const pick = async (...files: File[]) => {
    await userEvent.upload(input(), files);
  };
  return { screen, all, one, input, names, status, pick };
}

function transferOf(files: File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  return data;
}

const drag = (el: Element, type: string, files: File[], related: Element | null = null) => {
  const event = new DragEvent(type, {
    dataTransfer: transferOf(files),
    bubbles: true,
    cancelable: true,
    relatedTarget: related,
  });
  el.dispatchEvent(event);
  return event;
};

describe("File Upload", () => {
  test("the shortest use draws a zone with its limits and a button, and no list", async () => {
    const { one, all, screen } = await mount(
      <FileUpload.Root accept="image/*" maxSize={5_000_000} multiple />,
    );
    expect(one("file-upload").className).toBe("ow-file-upload");
    expect(one("file-upload-title").textContent).toBe("Drop files here");
    expect(one("file-upload-description").textContent).toBe(
      "Images · up\u00a0to\u00a05\u00a0MB\u00a0each",
    );
    const trigger = screen.getByRole("button", { name: "Choose files" }).element();
    await expect
      .poll(() => trigger.getAttribute("aria-describedby"))
      .toBe(one("file-upload-description").id);
    expect(all("file-upload-list")).toEqual([]);
    expect(all("file-upload-rejections")).toEqual([]);
  });

  test("every part has its data-slot, its className, and takes a ref", async () => {
    const rootRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLLIElement>();
    const { one } = await mount(
      <FileUpload.Root ref={rootRef} className="mine">
        <FileUpload.Dropzone className="zone">
          <FileUpload.Title className="title" />
          <FileUpload.Description className="description" />
          <FileUpload.Trigger className="trigger">Browse</FileUpload.Trigger>
        </FileUpload.Dropzone>
        <FileUpload.List className="list">
          {(entry) => <FileUpload.Item ref={itemRef} entry={entry} className="item" />}
        </FileUpload.List>
        <FileUpload.Rejections />
      </FileUpload.Root>,
    );
    await userEvent.upload(one("file-upload-input") as HTMLInputElement, fileOf("a.txt"));
    expect(rootRef.current).toBe(one("file-upload"));
    expect(itemRef.current).toBe(one("file-upload-item"));
    for (const [slot, name] of [
      ["file-upload", "mine"],
      ["file-upload-dropzone", "zone"],
      ["file-upload-title", "title"],
      ["file-upload-description", "description"],
      ["file-upload-trigger", "trigger"],
      ["file-upload-list", "list"],
      ["file-upload-item", "item"],
    ] as const) {
      expect(one(slot).classList.contains(name), slot).toBe(true);
    }
    for (const slot of [
      "file-upload-item-preview",
      "file-upload-item-name",
      "file-upload-item-status",
      "file-upload-item-remove",
    ]) {
      expect(one(slot)).toBeTruthy();
    }
    expect(one("file-upload-trigger").textContent).toBe("Browse");
  });

  test("uploads each file on its own, reports progress, and says how it went", async () => {
    const { upload, calls } = deferred();
    const changes: string[] = [];
    const { pick, names, one, all, status } = await mount(
      <FileUpload.Root
        multiple
        onUpload={upload}
        onValueChange={(_, details) => changes.push(details.reason)}
      />,
    );
    await pick(fileOf("a.txt"), fileOf("b.txt", "text/plain", 2000));
    expect(names()).toEqual(["a.txt", "b.txt"]);
    expect(status()).toBe("2 files added");
    expect(upload).toHaveBeenCalledTimes(2);
    const bar = () => all("file-upload-item-progress");
    expect(bar()).toHaveLength(2);
    expect(bar()[0]?.getAttribute("aria-label")).toBe("Uploading a.txt");
    expect(bar()[0]?.hasAttribute("data-indeterminate")).toBe(true);

    calls[0]?.context.onProgress(0.4);
    await expect.poll(() => bar()[0]?.getAttribute("aria-valuenow")).toBe("40");
    expect(one("file-upload-item-status").textContent).toBe("10 bytes · 40%");

    calls[0]?.resolve();
    await expect.poll(() => bar().length).toBe(1);
    // One is still running, so nothing is said yet.
    expect(status()).toBe("2 files added");
    calls[1]?.reject(new Error("network error"));
    await expect.poll(status).toBe("1 uploaded, 1 failed");
    expect(all("file-upload-item-status").map((el) => el.textContent)).toEqual([
      "10 bytes · Uploaded",
      "network error",
    ]);
    expect(changes[0]).toBe("add");
    expect(changes).toContain("upload");
  });

  test("Retry calls onUpload again, and focus goes to the file's Remove", async () => {
    const { upload, calls } = deferred();
    const { pick, screen, all, one, status } = await mount(<FileUpload.Root onUpload={upload} />);
    await pick(fileOf("a.txt"));
    calls[0]?.reject(new Error(""));
    await expect.poll(() => all("file-upload-item-status")[0]?.textContent).toBe("Upload failed");
    expect(status()).toBe("a.txt failed to upload");
    await userEvent.click(screen.getByRole("button", { name: "Retry a.txt" }));
    expect(upload).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(one("file-upload-item-remove"));
    expect(all("file-upload-item-retry")).toEqual([]);
    calls[1]?.resolve();
    await expect.poll(status).toBe("a.txt uploaded");
  });

  test("Remove aborts the upload, drops the entry, and moves focus on", async () => {
    const { upload, calls } = deferred();
    const { pick, screen, names, status, one } = await mount(
      <FileUpload.Root multiple onUpload={upload} />,
    );
    await pick(fileOf("a.txt"), fileOf("b.txt"));
    screen.getByRole("button", { name: "Remove a.txt" }).element().focus();
    await userEvent.keyboard("{Enter}");
    expect(calls[0]?.context.signal.aborted).toBe(true);
    await expect.poll(names).toEqual(["b.txt"]);
    expect(status()).toBe("a.txt removed");
    await expect
      .poll(() => document.activeElement?.getAttribute("aria-label"))
      .toBe("Remove b.txt");
    await userEvent.keyboard("{Enter}");
    await expect.poll(names).toEqual([]);
    expect(document.activeElement).toBe(one("file-upload-trigger"));
    // A late report of a removed file changes nothing.
    calls[0]?.context.onProgress(1);
    calls[0]?.resolve();
    expect(status()).toBe("b.txt removed");
  });

  test("unmounting aborts what runs", async () => {
    const { upload, calls } = deferred();
    const { pick, screen } = await mount(<FileUpload.Root onUpload={upload} />);
    await pick(fileOf("a.txt"));
    await screen.unmount();
    expect(calls[0]?.context.signal.aborted).toBe(true);
  });

  test("a controlled value rules, and an entry it takes out is aborted", async () => {
    const { upload, calls } = deferred();
    let clear = () => {};
    function Controlled() {
      const [value, setValue] = useState<FileUpload.Entry[]>([]);
      clear = () => setValue([]);
      return <FileUpload.Root value={value} onValueChange={setValue} onUpload={upload} />;
    }
    const { pick, names, all } = await mount(<Controlled />);
    await pick(fileOf("a.txt"));
    calls[0]?.context.onProgress(0.5);
    await expect
      .poll(() => all("file-upload-item-progress")[0]?.getAttribute("aria-valuenow"))
      .toBe("50");
    clear();
    await expect.poll(names).toEqual([]);
    expect(calls[0]?.context.signal.aborted).toBe(true);
  });

  test("turns away the wrong type, too large, and too many, with their reasons", async () => {
    const onFilesReject = vi.fn();
    const { screen, one, all, names, status } = await mount(
      <FileUpload.Root
        accept=".csv,text/plain"
        maxSize={1000}
        maxFiles={2}
        onFilesReject={onFilesReject}
      />,
    );
    const zone = one("file-upload-dropzone");
    drag(zone, "drop", [
      fileOf("a.txt"),
      fileOf("big.txt", "text/plain", 2000),
      fileOf("b.png", "image/png"),
      fileOf("c.csv", "text/csv"),
      fileOf("d.txt"),
    ]);
    await expect.poll(names).toEqual(["a.txt", "c.csv"]);
    expect(all("file-upload-rejection").map((el) => el.textContent)).toEqual([
      "big.txt is larger than 1 kB",
      "b.png is not an accepted type",
      "d.txt was not added: up to 2 files",
    ]);
    expect(onFilesReject.mock.calls[0]?.[0].map((r: FileUpload.Rejection) => r.reason)).toEqual([
      "size",
      "type",
      "count",
    ]);
    expect(status()).toContain("2 files added. big.txt is larger than 1 kB");
    await userEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    await expect.poll(() => all("file-upload-rejection")).toEqual([]);
  });

  test("an image that cannot be drawn shows the file icon", async () => {
    const { one, pick } = await mount(<FileUpload.Root />);
    await pick(fileOf("photo.png", "image/png", 3));
    await expect.poll(() => one("file-upload-item-preview").dataset.kind).toBe("file");
    expect(one("file-upload-item-preview").querySelector("img")).toBeNull();
  });

  test("messages, sizes, and names are translated", async () => {
    const { one, pick, all } = await mount(
      <FileUpload.Root
        locale="id-ID"
        maxSize={1500}
        labels={{
          browse: () => "Pilih berkas",
          remove: (name) => `Hapus ${name}`,
          tooLarge: (name, max) => `${name} lebih dari ${max}`,
        }}
      />,
    );
    expect(one("file-upload-description").textContent).toBe("up\u00a0to\u00a01,5\u00a0kB");
    expect(one("file-upload-trigger").textContent).toBe("Pilih berkas");
    await pick(fileOf("a.txt", "text/plain", 3000));
    expect(all("file-upload-rejection")[0]?.textContent).toBe("a.txt lebih dari 1,5 kB");
  });

  test("the button and the zone open the dialog; Enter and Space too", async () => {
    const { one, input } = await mount(<FileUpload.Root />);
    const click = vi.fn((event: Event) => event.preventDefault());
    input().addEventListener("click", click);
    await userEvent.tab();
    expect(document.activeElement).toBe(one("file-upload-trigger"));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(click).toHaveBeenCalledTimes(2);
    await userEvent.click(one("file-upload-title"));
    expect(click).toHaveBeenCalledTimes(3);
  });

  test("marks a drag over the zone and takes what is dropped", async () => {
    const { one, names } = await mount(<FileUpload.Root />);
    const zone = one("file-upload-dropzone");
    expect(drag(zone, "dragover", [fileOf("a.txt")]).defaultPrevented).toBe(true);
    await expect.poll(() => zone.hasAttribute("data-dragging")).toBe(true);
    drag(zone, "dragleave", [], one("file-upload-title"));
    expect(zone.hasAttribute("data-dragging")).toBe(true);
    drag(zone, "dragleave", [], document.body);
    await expect.poll(() => zone.hasAttribute("data-dragging")).toBe(false);
    drag(zone, "drop", [fileOf("a.txt")]);
    await expect.poll(names).toEqual(["a.txt"]);
  });

  test("a disabled one takes nothing, and keeps the browser from opening the file", async () => {
    const { one, all } = await mount(
      <FileUpload.Root disabled defaultValue={[{ id: "1", name: "a" }]} />,
    );
    const zone = one("file-upload-dropzone");
    expect(drag(zone, "drop", [fileOf("b.txt")]).defaultPrevented).toBe(true);
    expect(all("file-upload-item")).toHaveLength(1);
    expect(zone.hasAttribute("data-dragging")).toBe(false);
    expect((one("file-upload-trigger") as HTMLButtonElement).disabled).toBe(true);
    expect((one("file-upload-item-remove") as HTMLButtonElement).disabled).toBe(true);
  });

  test("a paste on the focused zone adds the image", async () => {
    const { one, names } = await mount(<FileUpload.Root accept="image/*" multiple />);
    const event = new ClipboardEvent("paste", {
      clipboardData: transferOf([png("pasted.png")]),
      bubbles: true,
      cancelable: true,
    });
    one("file-upload-trigger").dispatchEvent(event);
    await expect.poll(names).toEqual(["pasted.png"]);
    expect(event.defaultPrevented).toBe(true);
  });

  test("a single image fills the zone, with Replace and Remove, and keeps focus", async () => {
    const { one, all, pick, screen } = await mount(<FileUpload.Root accept="image/*" />);
    one("file-upload-trigger").focus();
    await pick(png("one.png"));
    expect(all("file-upload-list")).toEqual([]);
    const zone = one("file-upload-dropzone");
    expect(zone.hasAttribute("data-filled")).toBe(true);
    const image = one("file-upload-item-image") as HTMLImageElement;
    await expect.poll(() => image.naturalWidth).toBe(1);
    expect(one("file-upload-trigger").textContent).toBe("Replace");
    expect(zone.getBoundingClientRect().width).toBe(zone.getBoundingClientRect().height);
    await pick(png("two.png"));
    expect(all("file-upload-item")).toHaveLength(1);
    expect(one("file-upload-item-name").textContent).toBe("two.png");
    await userEvent.click(screen.getByRole("button", { name: "Remove two.png" }));
    await expect.poll(() => all("file-upload-item")).toEqual([]);
    expect(one("file-upload-trigger").textContent).toBe("Choose file");
  });

  test("shows a file already on the server, with its url as the preview", async () => {
    const url = URL.createObjectURL(png());
    onTestFinished(() => URL.revokeObjectURL(url));
    const { one, input } = await mount(
      <FileUpload.Root accept="image/*" defaultValue={[{ id: "1", name: "kopi.png", url }]} />,
    );
    expect((one("file-upload-item-image") as HTMLImageElement).getAttribute("src")).toBe(url);
    expect(one("file-upload-item-status").textContent).toBe("Uploaded");
    expect(input().files).toHaveLength(0);
  });

  test("revokes the object URLs it made", async () => {
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    onTestFinished(() => revoke.mockRestore());
    const { pick, screen, one } = await mount(<FileUpload.Root multiple />);
    await pick(png());
    await expect.poll(() => one("file-upload-item-image").getAttribute("src")).toContain("blob:");
    const src = one("file-upload-item-image").getAttribute("src");
    await userEvent.click(screen.getByRole("button", { name: "Remove photo.png" }));
    await expect.poll(() => revoke.mock.calls.map((call) => call[0])).toContain(src);
  });

  test("a form submits the chosen files, and its reset clears them", async () => {
    const { pick, one, screen, names } = await mount(
      <form>
        <FileUpload.Root name="docs" multiple />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = one("file-upload").closest("form") as HTMLFormElement;
    const sent = () => new FormData(form).getAll("docs").map((file) => (file as File).name);
    await pick(fileOf("a.txt"));
    await pick(fileOf("b.txt"));
    await expect.poll(sent).toEqual(["a.txt", "b.txt"]);
    await userEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    await expect.poll(sent).toEqual(["b.txt"]);
    drag(one("file-upload-dropzone"), "drop", [fileOf("c.txt")]);
    await expect.poll(sent).toEqual(["b.txt", "c.txt"]);
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect.poll(names).toEqual([]);
  });

  test("turned-away files are not submitted", async () => {
    const { pick, one } = await mount(
      <form>
        <FileUpload.Root name="docs" maxSize={5} />
      </form>,
    );
    await pick(fileOf("big.txt"));
    const form = one("file-upload").closest("form") as HTMLFormElement;
    await expect.poll(() => (new FormData(form).get("docs") as File).name).toBe("");
  });

  test("inside a Field and a Form it is named, required, and shows the error", async () => {
    const submit = vi.fn();
    const { screen, one, pick } = await mount(
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          submit(new FormData(event.currentTarget).get("photo"));
        }}
      >
        <Field.Root name="photo">
          <Field.Label>Product photo</Field.Label>
          <FileUpload.Root required />
          <Field.Description>Square works best.</Field.Description>
          <Field.Error match="valueMissing">Choose a photo</Field.Error>
        </Field.Root>
        <button type="submit">Save</button>
      </Form>,
    );
    const trigger = screen.getByRole("button", { name: /Product photo/ }).element();
    await expect.poll(() => trigger.getAttribute("aria-describedby")?.split(" ").length).toBe(2);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await expect.element(screen.getByText("Choose a photo")).toBeVisible();
    expect(submit).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
    expect(one("file-upload-dropzone").hasAttribute("data-invalid")).toBe(true);
    await pick(fileOf("a.txt"));
    await expect.poll(() => one("file-upload-dropzone").hasAttribute("data-invalid")).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(submit.mock.lastCall?.[0]).toHaveProperty("name", "a.txt");
  });

  test("a disabled Field disables it", async () => {
    const { one } = await mount(
      <Field.Root disabled>
        <FileUpload.Root />
      </Field.Root>,
    );
    expect((one("file-upload-trigger") as HTMLButtonElement).disabled).toBe(true);
    expect(one("file-upload").hasAttribute("data-disabled")).toBe(true);
  });

  test("renders on the server without a warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    onTestFinished(() => error.mockRestore());
    const html = renderToString(
      <FileUpload.Root
        accept="image/*"
        defaultValue={[{ id: "1", name: "a.png", url: "/a.png" }]}
      />,
    );
    expect(html).toContain("/a.png");
    renderToString(<FileUpload.Root multiple maxSize={5_000_000} name="docs" />);
    expect(error).not.toHaveBeenCalled();
  });

  test("axe finds nothing, in light and dark", async () => {
    const { upload, calls } = deferred();
    const { pick, screen } = await mount(
      <div style={{ inlineSize: 320, background: "var(--ow-bg)", color: "var(--ow-fg)" }}>
        <FileUpload.Root accept="text/plain" maxSize={100} multiple onUpload={upload} />
        <FileUpload.Root accept="image/*" defaultValue={[{ id: "1", name: "a.png", url: "" }]} />
      </div>,
    );
    onTestFinished(() => root.removeAttribute("data-theme"));
    await userEvent.upload(screen.container.querySelector("input") as HTMLInputElement, [
      fileOf("a.txt"),
      fileOf("b.txt"),
      fileOf("big.txt", "text/plain", 200),
    ]);
    calls[0]?.reject(new Error("network error"));
    calls[1]?.context.onProgress(0.3);
    void pick;
    for (const theme of ["light", "dark"]) {
      root.setAttribute("data-theme", theme);
      await settle();
      expect((await axeReport(screen.container)).violations).toEqual([]);
    }
  });

  test("nothing runs at rest; reduced motion keeps items from travelling", async () => {
    const { pick, one } = await mount(<FileUpload.Root multiple />);
    await pick(fileOf("a.txt"));
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    expect(getComputedStyle(one("file-upload-item")).getPropertyValue("--_move")).toBe("0");
  });
});
