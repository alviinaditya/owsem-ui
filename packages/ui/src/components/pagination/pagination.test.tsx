import { type ComponentProps, type CSSProperties, createRef, type ReactNode } from "react";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Pagination, type PaginationRangeItem, paginationRange } from "./index";

const root = document.documentElement;

/** Resolves a color (e.g. `var(--ow-raised-bg)`) to its computed rgb() inside `scope`. */
function resolveColor(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const KEY = "color-mix(in oklab, var(--ow-accent) 14%, var(--ow-raised-bg))";
const ON = "color-mix(in oklab, var(--ow-accent) 70%, var(--ow-fg))";
const S = "ellipsis-start" as const;
const N = "ellipsis-end" as const;

/** Pages 1 to `count` with `page` current, as links, between Previous and Next. */
function Pages({
  page = 2,
  count = 3,
  children,
  ...props
}: { page?: number; count?: number } & Pagination.Root.Props) {
  return (
    <Pagination.Root {...props}>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href={`#${page - 1}`} disabled={page <= 1} />
        </Pagination.Item>
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
          <Pagination.Item key={n}>
            <Pagination.Link href={`#${n}`} current={n === page}>
              {n}
            </Pagination.Link>
          </Pagination.Item>
        ))}
        {children}
        <Pagination.Item>
          <Pagination.Next href={`#${page + 1}`} disabled={page >= count} />
        </Pagination.Item>
      </Pagination.List>
    </Pagination.Root>
  );
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const nav = screen.container.querySelector<HTMLElement>(".ow-pagination");
  if (!nav) throw new Error("not mounted");
  const link = (text: string) => {
    const el = [...nav.querySelectorAll<HTMLElement>("[data-slot^=pagination-]")].find(
      (one) =>
        one.matches("a, button") &&
        (one.textContent === text || one.getAttribute("aria-label") === text),
    );
    if (!el) throw new Error(`no link ${text}`);
    return el;
  };
  return { screen, nav, link };
}

/** A router's link: an `a` that takes its own `href` and handlers. */
function RouterLink(props: ComponentProps<"a">) {
  return <a {...props} data-router="" />;
}

/** A mouse moving to the middle of `el`, as Glide hears it. */
function hover(container: Element, el: Element) {
  const r = el.getBoundingClientRect();
  container.dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
      pointerType: "mouse",
    }),
  );
}

describe("paginationRange", () => {
  test("lists every page when they fit in the slots", () => {
    expect(paginationRange({ page: 1, pageCount: 1 })).toEqual([1]);
    expect(paginationRange({ page: 3, pageCount: 7 })).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(paginationRange({ page: 1, pageCount: 5, siblings: 0, boundaries: 1 })).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  test("keeps the ends and the current page's siblings, with ellipses between", () => {
    const at = (page: number) => paginationRange({ page, pageCount: 20 });
    expect(at(1)).toEqual([1, 2, 3, 4, 5, N, 20]);
    expect(at(4)).toEqual([1, 2, 3, 4, 5, N, 20]);
    expect(at(5)).toEqual([1, S, 4, 5, 6, N, 20]);
    expect(at(10)).toEqual([1, S, 9, 10, 11, N, 20]);
    expect(at(16)).toEqual([1, S, 15, 16, 17, N, 20]);
    expect(at(17)).toEqual([1, S, 16, 17, 18, 19, 20]);
    expect(at(20)).toEqual([1, S, 16, 17, 18, 19, 20]);
  });

  test("takes other siblings and boundaries", () => {
    expect(paginationRange({ page: 10, pageCount: 20, siblings: 2 })).toEqual([
      1,
      S,
      8,
      9,
      10,
      11,
      12,
      N,
      20,
    ]);
    expect(paginationRange({ page: 10, pageCount: 20, boundaries: 2 })).toEqual([
      1,
      2,
      S,
      9,
      10,
      11,
      N,
      19,
      20,
    ]);
    expect(paginationRange({ page: 10, pageCount: 20, siblings: 0, boundaries: 0 })).toEqual([
      S,
      10,
      N,
    ]);
  });

  test("clamps the page, and gives nothing for no pages", () => {
    expect(paginationRange({ page: 0, pageCount: 0 })).toEqual([]);
    expect(paginationRange({ page: 3, pageCount: -2 })).toEqual([]);
    expect(paginationRange({ page: -5, pageCount: 20 })).toEqual(
      paginationRange({ page: 1, pageCount: 20 }),
    );
    expect(paginationRange({ page: 99, pageCount: 20 })).toEqual(
      paginationRange({ page: 20, pageCount: 20 }),
    );
    expect(paginationRange({ page: 2.7, pageCount: 20 })).toEqual(
      paginationRange({ page: 2, pageCount: 20 }),
    );
  });

  test("for every page: one length, the ends and the page in it, sorted, and no ellipsis for one page", () => {
    for (const boundaries of [0, 1, 2]) {
      for (const siblings of [0, 1, 2]) {
        const slots = 2 * boundaries + 2 * siblings + 3;
        for (let pageCount = 1; pageCount <= 30; pageCount++) {
          for (let page = 1; page <= pageCount; page++) {
            const range = paginationRange({ page, pageCount, siblings, boundaries });
            const where = JSON.stringify({ page, pageCount, siblings, boundaries, range });
            expect(range.length, where).toBe(Math.min(pageCount, slots));
            const numbers = range.filter((item): item is number => typeof item === "number");
            expect(new Set(range).size, where).toBe(range.length);
            expect(numbers, where).toContain(page);
            if (boundaries > 0) expect(numbers, where).toContain(1);
            if (boundaries > 0) expect(numbers, where).toContain(pageCount);
            for (let i = 1; i < numbers.length; i++) {
              expect((numbers[i] ?? 0) > (numbers[i - 1] ?? 0), where).toBe(true);
            }
            // An ellipsis stands for two pages or more, and never sits at the edge of a gap-free
            // run: the numbers around it are at least three apart.
            range.forEach((item: PaginationRangeItem, i) => {
              if (typeof item === "number") return;
              const before = range[i - 1];
              const after = range[i + 1];
              const low = typeof before === "number" ? before : 0;
              const high = typeof after === "number" ? after : pageCount + 1;
              expect(high - low, where).toBeGreaterThanOrEqual(3);
            });
            // Neighbors without an ellipsis between them are consecutive.
            range.forEach((item, i) => {
              const next = range[i + 1];
              if (typeof item === "number" && typeof next === "number") {
                expect(next - item, where).toBe(1);
              }
            });
          }
        }
      }
    }
  });
});

describe("Pagination", () => {
  test("renders a nav named Pagination with a list of links, the current one marked", async () => {
    const { nav, link } = await mount(<Pages />);
    expect(nav.tagName).toBe("NAV");
    expect(nav.getAttribute("aria-label")).toBe("Pagination");
    expect(nav.querySelector("ul.ow-pagination__list > li.ow-pagination__item")).not.toBeNull();
    expect(link("2").tagName).toBe("A");
    expect(link("2").getAttribute("aria-current")).toBe("page");
    expect(link("1").hasAttribute("aria-current")).toBe(false);
    expect(link("Previous").getAttribute("href")).toBe("#1");
    expect(link("Next").getAttribute("href")).toBe("#3");
  });

  test("passes className, style, render, ref, and a localized name through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLElement>();
    const onClick = vi.fn();
    const { nav, link } = await mount(
      <Pagination.Root ref={ref} aria-label="Halaman" className="mine" style={{ marginInline: 3 }}>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous label="Sebelumnya" render={<button type="button" />} />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link render={<button type="button" />} onClick={onClick} className="page">
              4
            </Pagination.Link>
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>,
    );
    expect(ref.current).toBe(nav);
    expect(nav.getAttribute("aria-label")).toBe("Halaman");
    expect(nav.classList.contains("mine")).toBe(true);
    expect(nav.style.marginInline).toBe("3px");
    expect(link("Sebelumnya").tagName).toBe("BUTTON");
    link("4").click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(link("4").classList.contains("page")).toBe(true);
    expect(link("4").classList.contains("ow-pagination__link")).toBe(true);
  });

  test("pages are Button's ghost: 32, 40, and 48px tall, numbers at least square", async () => {
    for (const [size, height] of [
      ["sm", 32],
      ["md", 40],
      ["lg", 48],
    ] as const) {
      const { link, nav, screen } = await mount(<Pages size={size} />);
      expect(nav.dataset.size).toBe(size);
      expect(link("1").dataset.size).toBe(size);
      expect(link("1").classList.contains("ow-button--ghost")).toBe(true);
      const box = link("1").getBoundingClientRect();
      expect(box.height).toBeCloseTo(height, 0);
      expect(box.width).toBeGreaterThanOrEqual(height - 0.5);
      expect(link("Next").getBoundingClientRect().height).toBeCloseTo(height, 0);
      await screen.unmount();
    }
  });

  test("the current page is Toggle Group's accent key; the others are flat, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { link } = await mount(<Pages />);
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      const current = link("2");
      expect(getComputedStyle(current, "::before").backgroundColor).toBe(
        resolveColor(KEY, current),
      );
      expect(getComputedStyle(current).color).toBe(resolveColor(ON, current));
      expect(getComputedStyle(link("1"), "::before").backgroundColor).toBe("rgba(0, 0, 0, 0)");
      expect(getComputedStyle(link("1")).color).toBe(resolveColor("var(--ow-fg)"));
    }
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const { link } = await mount(
      <Pages style={{ "--ow-accent": "rgb(255, 0, 0)" } as CSSProperties} />,
    );
    expect(getComputedStyle(link("2")).color).not.toBe(resolveColor(ON));
  });

  test("Glide lights the page under the pointer, not the current one, and Button's tint stays off", async () => {
    const { nav, link } = await mount(<Pages />);
    const highlight = nav.querySelector<HTMLElement>(".ow-glide");
    if (!highlight) throw new Error("no highlight");
    hover(nav, link("3"));
    expect(link("3").hasAttribute("data-glide-active")).toBe(true);
    await expect.poll(() => highlight.hasAttribute("data-visible")).toBe(true);
    // The current page goes nowhere: over it, the highlight fades where it is.
    hover(nav, link("2"));
    await expect.poll(() => highlight.hasAttribute("data-visible")).toBe(false);
    // Button's own hover tint is off: under a real pointer the face stays as clear as at rest.
    await userEvent.hover(link("3"));
    expect(link("3").matches(":hover")).toBe(true);
    expect(getComputedStyle(link("3"), "::before").backgroundImage).toBe(
      getComputedStyle(link("1"), "::before").backgroundImage,
    );
    await expect.poll(() => highlight.hasAttribute("data-visible")).toBe(true);
  });

  test("a disabled Previous loses its href and its click, and dims", async () => {
    const onClick = vi.fn();
    const { link } = await mount(
      <Pagination.Root>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="#0" onClick={onClick} disabled />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="#2" />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>,
    );
    const previous = link("Previous");
    expect(previous.hasAttribute("href")).toBe(false);
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    expect(previous.hasAttribute("data-disabled")).toBe(true);
    expect(getComputedStyle(previous).opacity).toBe("0.5");
    previous.click();
    expect(onClick).not.toHaveBeenCalled();
    expect(link("Next").getAttribute("href")).toBe("#2");
  });

  test("disabled holds for a router link or a button passed to render", async () => {
    const onLink = vi.fn();
    const onButton = vi.fn();
    const { nav, link } = await mount(
      <Pagination.Root>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous render={<RouterLink href="#away" onClick={onLink} />} disabled />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next render={<button type="button" onClick={onButton} />} disabled />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>,
    );
    const previous = link("Previous");
    expect(previous.tagName).toBe("A");
    expect(previous.hasAttribute("href")).toBe(false);
    previous.click();
    expect(onLink).not.toHaveBeenCalled();
    expect(location.hash).not.toBe("#away");
    const next = link("Next");
    expect(next.tagName).toBe("BUTTON");
    expect(next.getAttribute("aria-disabled")).toBe("true");
    next.click();
    expect(onButton).not.toHaveBeenCalled();
    expect(nav.querySelectorAll("[href]")).toHaveLength(0);
  });

  test("Previous and Next show a chevron and their label, or only the chevron, named", async () => {
    const { link } = await mount(
      <Pagination.Root>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="#1" iconOnly />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="#3" label="Berikutnya" />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>,
    );
    const previous = link("Previous");
    expect(previous.textContent).toBe("");
    expect(previous.hasAttribute("data-icon-only")).toBe(true);
    const box = previous.getBoundingClientRect();
    expect(box.width).toBeCloseTo(box.height, 0);
    const next = link("Berikutnya");
    expect(next.hasAttribute("aria-label")).toBe(false);
    // The chevron comes after the label.
    expect(next.lastElementChild?.getAttribute("data-side")).toBe("end");
    expect(next.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  test("the ellipsis is a page's size, hidden from assistive technology", async () => {
    const { nav, link } = await mount(
      <Pages count={2}>
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
      </Pages>,
    );
    const ellipsis = nav.querySelector<HTMLElement>(".ow-pagination__ellipsis");
    if (!ellipsis) throw new Error("no ellipsis");
    expect(ellipsis.getAttribute("aria-hidden")).toBe("true");
    expect(ellipsis.getBoundingClientRect().height).toBeCloseTo(
      link("1").getBoundingClientRect().height,
      0,
    );
    expect(getComputedStyle(ellipsis).color).toBe(resolveColor("var(--ow-muted)"));
  });

  test("right to left: the chevrons turn around (FR-16)", async () => {
    const { link } = await mount(
      <div dir="rtl">
        <Pages />
      </div>,
    );
    const svg = link("Next").querySelector("svg");
    if (!svg) throw new Error("no chevron");
    expect(getComputedStyle(svg).scale).toBe("-1 1");
  });

  test("forced colors: the current page is filled with Highlight (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const { link } = await mount(<Pages />);
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    expect(getComputedStyle(link("2"), "::before").backgroundColor).toBe(resolveColor("Highlight"));
    expect(getComputedStyle(link("2")).color).toBe(resolveColor("HighlightText"));
    expect(getComputedStyle(link("1")).outlineStyle).toBe("solid");
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <Pages page={1} count={2}>
          <Pagination.Item>
            <Pagination.Ellipsis />
          </Pagination.Item>
        </Pages>
        <Pagination.Root size="sm" aria-label="Results">
          <Pagination.List>
            <Pagination.Item>
              <Pagination.Previous href="#1" iconOnly />
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Link href="#2" current>
                2
              </Pagination.Link>
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Next href="#3" iconOnly />
            </Pagination.Item>
          </Pagination.List>
        </Pagination.Root>
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      const { violations, contrastUnknown } = await axeReport(screen.container);
      expect(violations).toEqual([]);
      // axe cannot see a page's face (Button's pseudo-element); the next test checks those labels.
      for (const target of contrastUnknown) {
        expect(document.querySelector(target)?.closest(".ow-button")).not.toBeNull();
      }
    }
  });

  test("labels keep 4.5:1 on their face, the current page too, in light and dark (FR-12)", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { nav } = await mount(<Pages />);
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      const page = getComputedStyle(document.body).backgroundColor;
      for (const el of nav.querySelectorAll<HTMLElement>("a")) {
        const surface = composite(page, getComputedStyle(el, "::before").backgroundColor);
        const text = composite(page, getComputedStyle(el).color);
        expect
          .soft(contrast(text, surface), `${theme} ${el.textContent}`)
          .toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount(<Pages />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(
    <Pagination.Root>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href="#1" />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#2">2</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#3" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination.Root>,
  );
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual([
    "pagination",
    "glide",
    "pagination-list",
    "pagination-item",
    "pagination-previous",
    "pagination-icon",
    "pagination-item",
    "pagination-link",
    "pagination-item",
    "pagination-ellipsis",
    "pagination-item",
    "pagination-next",
    "pagination-icon",
  ]);
});
