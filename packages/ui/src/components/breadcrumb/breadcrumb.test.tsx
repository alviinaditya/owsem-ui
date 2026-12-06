import { type CSSProperties, createRef, type ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Menu } from "../menu/index";
import { Breadcrumb } from "./index";

const root = document.documentElement;

/** Resolves a color (e.g. `var(--ow-muted)`) to its computed rgb() inside `scope`. */
function resolveColor(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

function Trail({ children, ...props }: Breadcrumb.Root.Props & { children?: ReactNode }) {
  return (
    <Breadcrumb.Root {...props}>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        {children}
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#docs">Docs</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const nav = screen.container.querySelector<HTMLElement>(".ow-breadcrumb");
  if (!nav) throw new Error("not mounted");
  const part = (selector: string) => {
    const el = nav.querySelector<HTMLElement>(selector);
    if (!el) throw new Error(`no ${selector}`);
    return el;
  };
  return { screen, nav, part };
}

describe("Breadcrumb", () => {
  test("renders a nav named Breadcrumb with an ordered list, the current page marked", async () => {
    const { nav, part } = await mount(<Trail />);
    expect(nav.tagName).toBe("NAV");
    expect(nav.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(part("ol.ow-breadcrumb__list > li.ow-breadcrumb__item > a")).not.toBeNull();
    const page = part(".ow-breadcrumb__page");
    expect(page.tagName).toBe("SPAN");
    expect(page.getAttribute("aria-current")).toBe("page");
    const separator = part(".ow-breadcrumb__separator");
    expect(separator.tagName).toBe("LI");
    expect(separator.getAttribute("role")).toBe("presentation");
    expect(separator.getAttribute("aria-hidden")).toBe("true");
  });

  test("passes className, style, render, ref, and a localized name through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLElement>();
    const link = createRef<HTMLAnchorElement>();
    const { nav, part } = await mount(
      <Breadcrumb.Root ref={ref} aria-label="Jejak" className="mine" style={{ marginInline: 3 }}>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link ref={link} render={<a href="#router" data-router="" />}>
              Beranda
            </Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>/</Breadcrumb.Separator>
        </Breadcrumb.List>
      </Breadcrumb.Root>,
    );
    expect(ref.current).toBe(nav);
    expect(nav.getAttribute("aria-label")).toBe("Jejak");
    expect(nav.className).toBe("ow-breadcrumb mine");
    expect(nav.style.marginInline).toBe("3px");
    expect(link.current?.dataset.router).toBe("");
    expect(link.current?.className).toBe("ow-breadcrumb__link");
    expect(part(".ow-breadcrumb__separator").textContent).toBe("/");
  });

  test("links are muted and the page is in the text color, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { part } = await mount(<Trail />);
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      // The links' color eases in 150ms.
      await expect
        .poll(() => getComputedStyle(part(".ow-breadcrumb__link")).color)
        .toBe(resolveColor("var(--ow-muted)"));
      expect(getComputedStyle(part(".ow-breadcrumb__page")).color).toBe(
        resolveColor("var(--ow-fg)"),
      );
      expect(getComputedStyle(part(".ow-breadcrumb__page")).fontWeight).toBe("500");
    }
  });

  test("a link turns to the text color under the pointer", async () => {
    const { part } = await mount(<Trail />);
    const link = part(".ow-breadcrumb__link");
    await userEvent.hover(link);
    await expect.poll(() => getComputedStyle(link).color).toBe(resolveColor("var(--ow-fg)"));
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const { part } = await mount(
      <Trail style={{ "--ow-muted": "rgb(255, 0, 0)" } as CSSProperties} />,
    );
    expect(getComputedStyle(part(".ow-breadcrumb__link")).color).toBe("rgb(255, 0, 0)");
  });

  test("a long label ends in an ellipsis at 12rem", async () => {
    const long = "A very long page title that goes on and on well past any sensible width";
    const { part } = await mount(
      <Breadcrumb.Root>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#a">{long}</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>{long}</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>,
    );
    const rem = Number.parseFloat(getComputedStyle(root).fontSize);
    for (const selector of [".ow-breadcrumb__link", ".ow-breadcrumb__page"]) {
      const el = part(selector);
      expect(el.getBoundingClientRect().width).toBeCloseTo(12 * rem, 0);
      expect(el.scrollWidth).toBeGreaterThan(el.clientWidth);
      expect(getComputedStyle(el).textOverflow).toBe("ellipsis");
    }
  });

  test("shows a 2px focus ring on a link", async () => {
    const { part } = await mount(<Trail />);
    await userEvent.tab();
    const link = part(".ow-breadcrumb__link");
    expect(document.activeElement).toBe(link);
    expect(getComputedStyle(link).outlineWidth).toBe("2px");
    expect(getComputedStyle(link).outlineColor).toBe(resolveColor("var(--ow-focus)"));
  });

  test("right to left: the chevron turns around (FR-16)", async () => {
    const { part } = await mount(
      <div dir="rtl">
        <Trail />
      </div>,
    );
    const svg = part(".ow-breadcrumb__separator > svg");
    expect(getComputedStyle(svg).scale).toBe("-1 1");
  });

  test("the ellipsis alone is decorative; as a Menu's trigger it is a named 24px button that opens it", async () => {
    const { part, nav } = await mount(
      <Trail>
        <Breadcrumb.Item>
          <Breadcrumb.Ellipsis data-test="plain" />
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Menu.Root>
            <Breadcrumb.Ellipsis render={<Menu.Trigger />} aria-label="Show path" />
            <Menu.Portal>
              <Menu.Positioner>
                <Menu.Popup>
                  <Menu.LinkItem href="#guides">Guides</Menu.LinkItem>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
      </Trail>,
    );
    const plain = part("[data-test=plain]");
    expect(plain.tagName).toBe("SPAN");
    expect(plain.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    const trigger = part("button.ow-breadcrumb__ellipsis");
    expect(trigger.getAttribute("aria-label")).toBe("Show path");
    const box = trigger.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([24, 24]);
    trigger.click();
    await expect.poll(() => trigger.hasAttribute("data-popup-open")).toBe(true);
    await expect
      .poll(() => getComputedStyle(trigger).backgroundColor)
      .toBe(resolveColor("var(--ow-hover)"));
    expect(document.querySelector("a[href='#guides']")).not.toBeNull();
    expect(nav.contains(trigger)).toBe(true);
  });

  test("keeps the ellipsis button's edge in forced colors (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const { part } = await mount(
      <Trail>
        <Breadcrumb.Item>
          <Breadcrumb.Ellipsis render={<button type="button" />} aria-label="Show path" />
        </Breadcrumb.Item>
      </Trail>,
    );
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const trigger = part("button.ow-breadcrumb__ellipsis");
    expect(getComputedStyle(trigger).outlineStyle).toBe("solid");
    expect(getComputedStyle(trigger).outlineColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <Trail>
          <Breadcrumb.Item>
            <Breadcrumb.Ellipsis render={<button type="button" />} aria-label="Show path" />
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
        </Trail>
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount(<Trail />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(
    <Breadcrumb.Root>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#a">A</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Ellipsis />
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>B</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>,
  );
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual([
    "breadcrumb",
    "breadcrumb-list",
    "breadcrumb-item",
    "breadcrumb-link",
    "breadcrumb-separator",
    "breadcrumb-item",
    "breadcrumb-ellipsis",
    "breadcrumb-separator",
    "breadcrumb-item",
    "breadcrumb-page",
  ]);
});
