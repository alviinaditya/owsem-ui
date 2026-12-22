import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { FileUpload as CssFileUpload } from "../src/components/file-upload/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import {
  fileUploadSlots,
  fileUploadVariants,
} from "../src/tailwind/file-upload/file-upload-variants";
import { FileUpload as TwFileUpload } from "../src/tailwind/file-upload/index";
import { progressSlots, progressVariants } from "../src/tailwind/progress/progress-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  expectStyles,
  frame,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// File Upload in Tailwind CSS v4 (src/tailwind/file-upload, with Button and Progress) against
// file-upload.css, button.css, and progress.css.

const OVERRIDES = "p-0 rounded-none bg-red-500";

const tw = tailwindParity(
  classNames(
    fileUploadVariants(),
    ...Object.values(fileUploadSlots),
    ...Object.values(buttonSlots),
    ...Object.values(progressSlots),
    progressVariants({ size: "sm" }),
    buttonVariants({ variant: "secondary", size: "sm" }),
    buttonVariants({ variant: "ghost", size: "sm" }),
    OVERRIDES,
    "aspect-video",
  ),
  [
    BUTTON_RIPPLE,
    {
      what: /^transition(Duration|TimingFunction)$/,
      part: /progress-indicator/,
      reason: "With reduced motion, transition-none keeps the duration but transitions nothing.",
    },
  ],
);

const props = [...PROPS, "aspectRatio", "textAlign", "clipPath", "objectFit", "overflowWrap"];
const run = { props, pseudo: PSEUDO };

const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

type Value = CssFileUpload.Value;
const ENTRIES: Value[] = [
  { id: "a", name: "report-of-a-very-long-name-that-has-to-be-cut.csv", size: 1234 },
  { id: "b", name: "photo.png", url: PIXEL, status: "uploading", progress: 0.4 },
  { id: "c", name: "notes.txt", status: "uploading" },
  { id: "d", name: "scan.pdf", status: "error", error: "network error", file: new File([], "d") },
];

type Kit = typeof CssFileUpload;
const css: Kit = CssFileUpload;
const twind: Kit = TwFileUpload;

const make = (name: string, draw: (kit: Kit) => ReactElement): Case => ({
  name,
  css: draw(css),
  tw: draw(twind),
});

const listed =
  (layout: "list" | "grid") =>
  ({ Root, Dropzone, List }: Kit) => (
    <Root multiple defaultValue={ENTRIES}>
      <Dropzone />
      <List layout={layout} />
    </Root>
  );

const image =
  (value: Value[]) =>
  ({ Root }: Kit) => <Root accept="image/*" defaultValue={value} />;

const cases: Case[] = [
  make("empty", ({ Root }) => <Root accept="image/*" multiple maxSize={1000} />),
  make("disabled", ({ Root }) => <Root disabled defaultValue={ENTRIES} />),
  make("list", listed("list")),
  make("grid", listed("grid")),
  make("image, empty", image([])),
  make("image, filled", image([{ id: "a", name: "a.png", url: PIXEL }])),
  make(
    "image, uploading",
    image([{ id: "a", name: "a.png", url: PIXEL, status: "uploading", progress: 0.5 }]),
  ),
  make(
    "image, failed",
    image([{ id: "a", name: "a.png", url: PIXEL, status: "error", file: new File([], "a") }]),
  ),
];

/** Drops a file that is turned away, so the rejections show. */
const reject = async (side: Element) => {
  const data = new DataTransfer();
  data.items.add(new File(["xx"], "a-file.zip"));
  side
    .querySelector("[data-slot=file-upload-dropzone]")
    ?.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }));
  await frame();
};

const over = async (side: Element) => {
  const data = new DataTransfer();
  data.items.add(new File([], "a.png"));
  side
    .querySelector("[data-slot=file-upload-dropzone]")
    ?.dispatchEvent(
      new DragEvent("dragover", { dataTransfer: data, bubbles: true, cancelable: true }),
    );
  await frame();
};

const rejected = [make("rejected", ({ Root }) => <Root accept=".csv" />)];
const trigger = { ...run, target: "[data-slot=file-upload-trigger]" };

describe("File Upload in Tailwind CSS v4 against file-upload.css", () => {
  test("every layout and status matches in the light theme", async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme, and right to left", async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("turned-away files match", async () => {
    await tw.parity(rejected, { ...run, prepare: reject });
  });

  test("a drag over the zone matches", async () => {
    await tw.parity(cases.slice(0, 1), { ...run, prepare: over });
  });

  test("and in forced colors", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("a hovered zone and button match", { timeout: 60_000 }, async () => {
    await tw.states(cases, "empty", "hover", run);
    await tw.states(cases, "empty", "hover", trigger);
    await tw.states(cases, "empty", "focus", trigger);
    await tw.states(cases, "image, filled", "hover", trigger);
  });

  test("transitions and animations match", async () => {
    await tw.motion(cases);
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });
});

describe("className on File Upload in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's, and reshape the single image", async () => {
    tw.load();
    const screen = await render(
      <twind.Root accept="image/*">
        <twind.Dropzone className={`${OVERRIDES} aspect-video`} />
      </twind.Root>,
    );
    const zone = screen.container.querySelector("[data-slot=file-upload-dropzone]");
    if (!zone) throw new Error("not rendered");
    expectStyles(zone, {
      paddingTop: "0px",
      borderTopLeftRadius: "0px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      aspectRatio: "16 / 9",
    });
    await expect.element(screen.getByRole("button")).toBeInTheDocument();
  });
});
