import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Pagination as CssPagination } from "../src/components/pagination/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { cn } from "../src/tailwind/lib/cn";
import { glideSlots } from "../src/tailwind/lib/glide/glide-variants";
import { Pagination as TwPagination } from "../src/tailwind/pagination/index";
import {
  type PaginationSize,
  paginationLinkVariants,
  paginationSlots,
  paginationVariants,
} from "../src/tailwind/pagination/pagination-variants";
import {
  type Case,
  classNames,
  expectStyles,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Pagination in Tailwind CSS v4 (src/tailwind/pagination, with Glide and Button's ghost) against
// pagination.css, button.css, and glide.css.

const SIZES: PaginationSize[] = ["sm", "md", "lg"];
const LINK_OVERRIDES = "rounded-none text-red-500 px-8 min-w-0 font-bold";
const ROOT_OVERRIDES = "w-full justify-end";

const tw = tailwindParity(
  classNames(
    ...Object.values(paginationSlots),
    ...Object.values(buttonSlots),
    ...Object.values(glideSlots),
    ...SIZES.flatMap((size) => [
      paginationVariants({ size }),
      ...(["link", "previous", "next"] as const).map((part) =>
        paginationLinkVariants({ size, part }),
      ),
      buttonVariants({ variant: "ghost", size }),
    ]),
    LINK_OVERRIDES,
    ROOT_OVERRIDES,
  ),
);

// What these parts draw that PROPS leaves out.
const props = [
  ...PROPS,
  "maxWidth",
  "listStyleType",
  "flexWrap",
  "fontVariantNumeric",
  "forcedColorAdjust",
];
const pseudo = [...PSEUDO, "forcedColorAdjust"];

type Kit = typeof CssPagination;
const css: Kit = CssPagination;
const twind: Kit = TwPagination;

interface PagesProps {
  kit: Kit;
  size?: PaginationSize;
  /** The current page, of 1 to 3, with an ellipsis and page 9 after them. */
  page?: number;
  iconOnly?: boolean;
  /** The pages as buttons instead of links. */
  buttons?: boolean;
  className?: string;
  linkClassName?: string;
}

function Pages({
  kit,
  size,
  page = 2,
  iconOnly,
  buttons,
  className,
  linkClassName,
}: PagesProps): ReactElement {
  const { Root, List, Item, Link, Previous, Next, Ellipsis } = kit;
  const as = (href: string) =>
    buttons ? { render: <button type="button" /> } : ({ href } as { href: string });
  return (
    <Root size={size} className={className}>
      <List>
        <Item>
          <Previous {...as(`#${page - 1}`)} disabled={page <= 1} iconOnly={iconOnly} />
        </Item>
        {[1, 2, 3].map((n) => (
          <Item key={n}>
            {/* The current page's own look wins over plain utilities: restyle it with aria-[current=page]:. */}
            <Link
              {...as(`#${n}`)}
              current={n === page}
              className={n === page ? undefined : linkClassName}
            >
              {n}
            </Link>
          </Item>
        ))}
        <Item>
          <Ellipsis />
        </Item>
        <Item>
          <Link {...as("#9")} current={page === 9}>
            9
          </Link>
        </Item>
        <Item>
          <Next {...as(`#${page + 1}`)} disabled={page >= 9} iconOnly={iconOnly} />
        </Item>
      </List>
    </Root>
  );
}

const make = (name: string, pages: Omit<PagesProps, "kit">): Case => ({
  name,
  css: <Pages kit={css} {...pages} />,
  tw: <Pages kit={twind} {...pages} />,
});

const cases: Case[] = [
  ...SIZES.map((size) => make(size, { size })),
  make("first page", { page: 1 }),
  make("last page", { page: 9 }),
  make("icon only", { iconOnly: true }),
  make("icon only, sm", { iconOnly: true, size: "sm" }),
  make("buttons", { buttons: true }),
  make("a user's class", { className: ROOT_OVERRIDES, linkClassName: LINK_OVERRIDES }),
  {
    name: "in a larger font",
    css: (
      <div style={{ fontSize: 24 }}>
        <Pages kit={css} />
      </div>
    ),
    tw: (
      <div style={{ fontSize: 24 }}>
        <Pages kit={twind} />
      </div>
    ),
  },
];

const run = { props, pseudo };
const page = { ...run, target: "[data-slot=pagination-link]:not([aria-current])" };
const current = { ...run, target: "[aria-current=page]" };
const next = { ...run, target: "[data-slot=pagination-next]" };

describe("Pagination in Tailwind CSS v4 against pagination.css", () => {
  test("every size and state matches in the light theme", async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and in a right-to-left page, where the chevrons turn around", async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("and in forced colors, where the current page is the highlight", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("Glide lights a hovered page; Button's tint stays off, and the current page is not lit", {
    timeout: 60_000,
  }, async () => {
    for (const name of ["md", "sm", "lg", "icon only", "buttons"]) {
      await tw.states(cases, name, "hover", page);
    }
    await tw.states(cases, "md", "hover", { ...page, theme: "dark" });
    await tw.states(cases, "md", "hover", next);
    await tw.states(cases, "md", "hover", current);
    await tw.states(cases, "md", "hover", { ...current, theme: "dark" });
  });

  test("a held press presses a page in; the current page stays", { timeout: 60_000 }, async () => {
    for (const name of ["md", "lg", "buttons"]) {
      await tw.states(cases, name, "held", page);
      await tw.states(cases, name, "held", current);
    }
    await tw.states(cases, "md", "held", next);
  });

  test("keyboard focus draws the ring", { timeout: 60_000 }, async () => {
    await tw.states(cases, "md", "focus", page);
    await tw.states(cases, "md", "focus", current);
    await tw.states(cases, "icon only", "focus", next);
    await tw.states(cases, "buttons", "focus", page);
  });

  test("transitions and animations match", async () => {
    await tw.motion(cases);
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });
});

describe("className on Pagination in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <Pages kit={twind} className={ROOT_OVERRIDES} linkClassName={LINK_OVERRIDES} />,
    );
    const nav = screen.container.querySelector("nav");
    const link = screen.container.querySelector("[data-slot=pagination-link]");
    if (!nav || !link) throw new Error("not rendered");
    expectStyles(nav, { justifyContent: "flex-end" });
    expectStyles(link, {
      borderTopLeftRadius: "0px",
      color: "oklch(0.637 0.237 25.331)",
      paddingLeft: "32px",
      minWidth: "0px",
      fontWeight: "700",
    });
  });

  test("a merged class string drops what the user replaces", () => {
    const merged = cn(paginationLinkVariants(), "min-w-0");
    expect(merged).toContain("min-w-0");
    expect(merged).not.toContain("min-w-[calc(2_*_var(--_py)_+_1lh)]");
  });
});
