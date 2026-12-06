import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Breadcrumb as CssBreadcrumb } from "../src/components/breadcrumb/index";
import { breadcrumbSlots } from "../src/tailwind/breadcrumb/breadcrumb-variants";
import { Breadcrumb as TwBreadcrumb } from "../src/tailwind/breadcrumb/index";
import { cn } from "../src/tailwind/lib/cn";
import { type Case, classNames, expectStyles, PROPS, setMedia, tailwindParity } from "./parity";

// Breadcrumb in Tailwind CSS v4 (src/tailwind/breadcrumb) against breadcrumb.css.

const LINK_OVERRIDES =
  "max-w-none text-red-500 underline rounded-none focus-visible:outline-red-500";
const LIST_OVERRIDES = "gap-0 text-base flex-nowrap";
const ELLIPSIS_OVERRIDES = "size-8 rounded-none bg-red-500";

const tw = tailwindParity(
  classNames(...Object.values(breadcrumbSlots), LINK_OVERRIDES, LIST_OVERRIDES, ELLIPSIS_OVERRIDES),
);

// What these parts draw that PROPS leaves out.
const props = [...PROPS, "textOverflow", "maxWidth", "listStyleType", "flexWrap"];

type Kit = typeof CssBreadcrumb;
const css: Kit = CssBreadcrumb;
const twind: Kit = TwBreadcrumb;

const LONG = "A very long page title that goes on and on well past any sensible width";

interface TrailProps {
  kit: Kit;
  /** The page's label. */
  page?: string;
  /** A collapsed crumb: dots alone, or a button. */
  ellipsis?: "plain" | "button";
  /** A separator of your own instead of the chevron. */
  slash?: boolean;
  listClassName?: string;
  linkClassName?: string;
  ellipsisClassName?: string;
}

function Trail({
  kit,
  page = "Breadcrumb",
  ellipsis,
  slash,
  listClassName,
  linkClassName,
  ellipsisClassName,
}: TrailProps): ReactElement {
  const { Root, List, Item, Link, Page, Separator, Ellipsis } = kit;
  const separator = <Separator>{slash ? "/" : undefined}</Separator>;
  return (
    <Root>
      <List className={listClassName}>
        <Item>
          <Link href="#home" className={linkClassName}>
            Home
          </Link>
        </Item>
        {separator}
        {ellipsis ? (
          <>
            <Item>
              <Ellipsis
                className={ellipsisClassName}
                {...(ellipsis === "button"
                  ? { render: <button type="button" />, "aria-label": "Show path" }
                  : {})}
              />
            </Item>
            {separator}
          </>
        ) : null}
        <Item>
          <Link href="#docs">Components</Link>
        </Item>
        {separator}
        <Item>
          <Page>{page}</Page>
        </Item>
      </List>
    </Root>
  );
}

const make = (name: string, trail: Omit<TrailProps, "kit">): Case => ({
  name,
  css: <Trail kit={css} {...trail} />,
  tw: <Trail kit={twind} {...trail} />,
});

const cases: Case[] = [
  make("default", {}),
  make("a long page, cut", { page: LONG }),
  make("collapsed", { ellipsis: "plain" }),
  make("collapsed, a button", { ellipsis: "button" }),
  make("a slash", { slash: true }),
  make("a user's class", {
    listClassName: LIST_OVERRIDES,
    linkClassName: LINK_OVERRIDES,
    ellipsisClassName: ELLIPSIS_OVERRIDES,
    ellipsis: "button",
  }),
  {
    name: "in a larger font, wrapping",
    css: (
      <div style={{ fontSize: 24, inlineSize: 220 }}>
        <Trail kit={css} />
      </div>
    ),
    tw: (
      <div style={{ fontSize: 24, inlineSize: 220 }}>
        <Trail kit={twind} />
      </div>
    ),
  },
];

const run = { props };
const link = { ...run, target: "a[href='#home']" };
const button = { ...run, target: "button" };

describe("Breadcrumb in Tailwind CSS v4 against breadcrumb.css", () => {
  test("matches in the light theme", async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and in a right-to-left page, where the chevron turns around", async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("and in forced colors, where the ellipsis button keeps its edge", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("a hovered link and ellipsis button take the text color", { timeout: 30_000 }, async () => {
    await tw.states(cases, "default", "hover", link);
    await tw.states(cases, "default", "hover", { ...link, theme: "dark" });
    await tw.states(cases, "collapsed, a button", "hover", button);
    await tw.states(cases, "collapsed, a button", "hover", { ...button, theme: "dark" });
  });

  test("keyboard focus draws the ring", { timeout: 30_000 }, async () => {
    await tw.states(cases, "default", "focus", link);
    await tw.states(cases, "collapsed, a button", "focus", button);
    await tw.states(cases, "a user's class", "focus", link);
  });

  test("a Menu's open trigger is tinted", async () => {
    const open = (side: Element) => {
      side.querySelector("button")?.setAttribute("data-popup-open", "");
    };
    await tw.parity(cases, { ...run, names: ["collapsed, a button"], prepare: open });
    await tw.parity(cases, {
      ...run,
      names: ["collapsed, a button"],
      prepare: open,
      theme: "dark",
    });
  });

  test("transitions and animations match", async () => {
    await tw.motion(cases);
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });
});

describe("className on Breadcrumb in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(<Trail kit={twind} linkClassName={LINK_OVERRIDES} />);
    const anchor = screen.container.querySelector("a");
    if (!anchor) throw new Error("not rendered");
    expectStyles(anchor, {
      maxWidth: "none",
      color: "oklch(0.637 0.237 25.331)",
      textDecorationLine: "underline",
      borderTopLeftRadius: "0px",
    });
    expect(anchor.className).not.toContain("max-w-[12rem]");
  });

  test("a merged class string drops what the user replaces", () => {
    const merged = cn(breadcrumbSlots.link, "max-w-64");
    expect(merged).toContain("max-w-64");
    expect(merged).not.toContain("max-w-[12rem]");
  });
});
