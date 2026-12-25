import { type ReactElement, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { Field as CssField } from "../src/components/field/index";
import { SelectPanel as CssSelectPanel } from "../src/components/select-panel/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { comboboxPopupVariants, comboboxSlots } from "../src/tailwind/combobox/combobox-variants";
import { fieldSlots } from "../src/tailwind/field/field-variants";
import { Field as TwField } from "../src/tailwind/field/index";
import { cn } from "../src/tailwind/lib/cn";
import { glideSlots } from "../src/tailwind/lib/glide/glide-variants";
import { SelectPanel as TwSelectPanel } from "../src/tailwind/select-panel/index";
import { selectPanelSlots } from "../src/tailwind/select-panel/select-panel-variants";
import {
  type Accepted,
  BUTTON_RIPPLE,
  type Case,
  classNames,
  expectStyles,
  frame,
  INPUT_RESIZE,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Select Panel in Tailwind CSS v4 (src/tailwind/select-panel, on Button's and Combobox's twins)
// against select-panel.css. The popup renders in a portal; here the portal's container is the side
// itself, so its parts are compared like any other.

const SIZES = ["sm", "md", "lg"] as const;
const OVERRIDES =
  "rounded-none text-red-500 text-sm gap-0 p-1 w-40 min-w-0 max-w-none cursor-default";

const candidates = classNames(
  ...Object.values(selectPanelSlots),
  ...Object.values(comboboxSlots),
  ...Object.values(fieldSlots),
  ...Object.values(glideSlots),
  ...Object.values(buttonSlots),
  ...SIZES.flatMap((size) => [comboboxPopupVariants({ size })]),
  ...(["ghost", "outline", "secondary"] as const).flatMap((variant) =>
    SIZES.map((size) => buttonVariants({ variant, size })),
  ),
  OVERRIDES,
  "w-80 max-w-none p-2",
);

const FOCUS_GUARDS: Accepted = {
  what: /^box [xy]$/,
  part: / span$/,
  reason: "Base UI's focus guards are fixed with no offsets, so they sit in each side's own box.",
};
const GLIDE_SUBPIXEL: Accepted = {
  what: /^transform$/,
  part: / glide$/,
  reason: "Glide's highlight lands a thousandth of a pixel apart.",
};
const accepted = [FOCUS_GUARDS, INPUT_RESIZE, GLIDE_SUBPIXEL, BUTTON_RIPPLE];
const tw = tailwindParity(candidates, accepted);
const twMotion = tailwindParity(candidates, [
  ...accepted,
  { what: /^box /, reason: "A transition in progress is measured part way." },
]);

// What these parts draw that PROPS leaves out.
const props = [
  ...PROPS,
  "overflowY",
  "maxWidth",
  "maxHeight",
  "minWidth",
  "flexBasis",
  "textOverflow",
  "marginInlineStart",
  "marginInlineEnd",
  "paddingInlineStart",
  "paddingInlineEnd",
  "borderBottomStyle",
  "borderBottomColor",
  "transformOrigin",
  "transitionProperty",
  "transitionDuration",
  "transitionTimingFunction",
  "transitionDelay",
];

interface Status {
  id: string;
  label: string;
}
const STATUSES: Status[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done, with a label so long that the panel has to cut it at its end" },
];
const [TODO, DOING, DONE] = STATUSES as [Status, Status, Status];
const GROUPS = [
  { label: "Open", items: [TODO, DOING] },
  { label: "Closed", items: [DONE] },
];
const NO_COLLISION = { side: "none", align: "none", fallbackAxisSide: "none" } as const;

const icon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

type Kit = { SelectPanel: typeof CssSelectPanel; Field: typeof CssField };
const css: Kit = { SelectPanel: CssSelectPanel, Field: CssField };
const twind: Kit = { SelectPanel: TwSelectPanel, Field: TwField };

interface Props {
  kit: Kit;
  size?: (typeof SIZES)[number];
  variant?: "ghost" | "outline" | "secondary";
  multiple?: boolean;
  picks?: Status[];
  disabled?: boolean;
  icons?: boolean;
  groups?: boolean;
  open?: boolean;
  create?: boolean;
  query?: string;
  field?: boolean;
  triggerClassName?: string;
  popupClassName?: string;
}

function Box({
  kit,
  size,
  variant,
  multiple,
  picks = [],
  disabled,
  icons,
  groups,
  open,
  create,
  query,
  field,
  triggerClassName,
  popupClassName,
}: Props): ReactElement {
  const { SelectPanel, Field } = kit;
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const panel = (
    <SelectPanel.Root
      items={(groups ? GROUPS : STATUSES) as Status[]}
      size={size}
      variant={variant}
      multiple={multiple as never}
      defaultValue={(multiple ? picks : (picks[0] ?? null)) as never}
      disabled={disabled}
      aria-label={field ? undefined : "Status"}
      {...(open ? { open: true } : {})}
      {...(query === undefined ? {} : { inputValue: query })}
      {...(create ? { onCreate: () => {} } : {})}
      {...(icons
        ? {
            renderItem: (status: Status) => (
              <>
                {icon}
                <span className={status.id}>{status.label}</span>
              </>
            ),
          }
        : {})}
    >
      <SelectPanel.Trigger className={triggerClassName} />
      {open ? (
        <SelectPanel.Portal container={host}>
          <SelectPanel.Positioner side="bottom" collisionAvoidance={NO_COLLISION}>
            <SelectPanel.Popup className={popupClassName} initialFocus={false} finalFocus={false} />
          </SelectPanel.Positioner>
        </SelectPanel.Portal>
      ) : null}
    </SelectPanel.Root>
  );
  return (
    <div ref={setHost} style={{ position: "relative", blockSize: open ? 300 : undefined }}>
      {host === null ? null : field ? (
        <Field.Root invalid name="status">
          <Field.Label>Status</Field.Label>
          {panel}
        </Field.Root>
      ) : (
        panel
      )}
    </div>
  );
}

const make = (name: string, p: Omit<Props, "kit">): Case => ({
  name,
  css: <Box kit={css} {...p} />,
  tw: <Box kit={twind} {...p} />,
});

const cases: Case[] = [
  ...SIZES.flatMap((size) => [
    make(`ghost ${size}`, { size, picks: [DOING] }),
    make(`outline ${size}`, { size, variant: "outline", picks: [DOING], icons: true }),
  ]),
  make("secondary", { variant: "secondary", picks: [TODO] }),
  make("placeholder", {}),
  make("several", { multiple: true, picks: [TODO, DOING, DONE], variant: "outline" }),
  make("several, icons", { multiple: true, picks: [TODO, DOING, DONE], icons: true }),
  make("a long pick", { picks: [DONE] }),
  make("disabled", { disabled: true, picks: [TODO] }),
  make("invalid", { field: true, picks: [TODO] }),
  make("a user's class", { picks: [DONE], triggerClassName: OVERRIDES }),
  ...SIZES.map((size) => make(`open ${size}`, { size, open: true, picks: [DOING] })),
  make("open, icons", { open: true, icons: true, picks: [DOING] }),
  make("open, several", { open: true, multiple: true, picks: [TODO, DONE] }),
  make("open, groups", { open: true, groups: true, picks: [DOING] }),
  make("open, create", { open: true, create: true, query: "do" }),
  make("open, no match", { open: true, query: "zzz" }),
  make("open, a user's class", { open: true, popupClassName: "w-80 max-w-none p-2 rounded-none" }),
  make("starting", { open: true }),
  make("ending", { open: true }),
];

// The states Base UI sets on the popup, put on by hand: the transitions are frozen.
const mark = async (side: Element) => {
  const name = side.closest("[data-case]")?.getAttribute("data-case") ?? "";
  await frame();
  if (!name.startsWith("open") && !/^(starting|ending)/.test(name)) return;
  const popup = () => side.querySelector("[data-slot=select-panel-popup]");
  await vi.waitFor(() => expect(popup()).not.toBeNull(), { timeout: 5000 });
  await frame();
  await frame();
  // The two sides stand at different places, so the room beside them differs; give both the same.
  (popup() as HTMLElement | null)?.style.setProperty("--available-width", "900px");
  await frame();
  if (name.startsWith("starting")) popup()?.setAttribute("data-starting-style", "");
  if (name.startsWith("ending")) popup()?.setAttribute("data-ending-style", "");
  await frame();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  // Glide's highlight stays where each side's popup put it.
  for (const lit of side.querySelectorAll("[data-glide-active]")) {
    lit.removeAttribute("data-glide-active");
  }
  for (const attr of ["data-visible", "style"]) {
    side.querySelector("[data-slot=glide]")?.removeAttribute(attr);
  }
  await frame();
};

const run = { props, pseudo: PSEUDO, prepare: mark };
const triggerOnly = { ...run, target: "[data-slot=select-panel-trigger]" };

describe("Select Panel in Tailwind CSS v4 against select-panel.css", () => {
  test("every size, state, and part matches in the light theme", async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("forced colors match", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("more contrast matches", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("reduced motion matches", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, run);
  });

  test("transitions are the same", async () => {
    await twMotion.motion(cases, { prepare: mark });
    await setMedia("reduced-motion");
    await twMotion.motion(cases, { prepare: mark });
  });

  test("hover and keyboard focus on the trigger match", { timeout: 60_000 }, async () => {
    await tw.states(cases, "ghost md", "hover", triggerOnly);
    await tw.states(cases, "outline md", "hover", triggerOnly);
    await tw.states(cases, "invalid", "hover", triggerOnly);
    await tw.states(cases, "ghost md", "focus", triggerOnly);
  });
});

describe("className on Select Panel in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    const screen = await tw.mount([
      make("mine", { open: true, triggerClassName: "w-40", popupClassName: "w-80 max-w-none" }),
    ]);
    const side = () => screen.container.querySelector("[data-side=tw]") as Element;
    await expect.poll(() => side().querySelector("[data-slot=select-panel-popup]")).not.toBeNull();
    expectStyles(side().querySelector("[data-slot=select-panel-trigger]") as Element, {
      width: "160px",
    });
    expectStyles(side().querySelector("[data-slot=select-panel-popup]") as Element, {
      width: "320px",
      maxWidth: "none",
    });
    expect(cn(selectPanelSlots.value, "gap-0")).toContain("gap-0");
    expect(cn(selectPanelSlots.value, "gap-0")).not.toContain("gap-[0.5em]");
  });
});
