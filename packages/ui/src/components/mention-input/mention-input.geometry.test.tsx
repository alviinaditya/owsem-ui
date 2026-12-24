import { DirectionProvider } from "@base-ui/react/direction-provider";
import { describe, expect, onTestFinished, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { MentionInput } from "./index";

const PEOPLE = [{ id: "u1", name: "Rani Putri" }];
const LONG = `${"word ".repeat(30)}@[Rani Putri](u1) ${"supercalifragilistic".repeat(4)}\n\nend\n`;

const part = <T extends Element = HTMLElement>(slot: string) =>
  document.querySelector(`[data-slot="${slot}"]`) as unknown as T;
const rect = (el: Element) => el.getBoundingClientRect();
/** Scrolls and says so at once: the browser's own event waits for a frame, which may stall. */
function scroll(el: Element, top: number) {
  el.scrollTop = top;
  el.dispatchEvent(new Event("scroll"));
}

/**
 * The line each word of the text ends on, as the textarea and as the mirror wrap it. The textarea
 * is measured with no height of its own, so its scroll height is its text's.
 */
function lines() {
  const area = part<HTMLTextAreaElement>("mention-input-textarea");
  const mirror = part("mention-input-highlight");
  const style = getComputedStyle(area);
  const line = Number.parseFloat(style.lineHeight);
  const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
  const text = area.value;
  const nodes: Text[] = [];
  const walk = document.createTreeWalker(mirror, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) nodes.push(node as Text);
  const charTop = (at: number) => {
    let left = at;
    for (const node of nodes) {
      if (left < node.length) {
        const range = document.createRange();
        range.setStart(node, left);
        range.setEnd(node, left + 1);
        return range.getBoundingClientRect().top;
      }
      left -= node.length;
    }
    return Number.NaN;
  };
  const first = charTop(0);
  area.style.blockSize = "0px";
  area.style.minBlockSize = "0px";
  const full = area.scrollHeight;
  const typed: number[] = [];
  const shown: number[] = [];
  for (let at = 1; at < text.length; at++) {
    if (!/\s/.test(text[at] as string) || /\s/.test(text[at - 1] as string)) continue;
    area.value = text.slice(0, at);
    typed.push(Math.round((area.scrollHeight - padding) / line));
    shown.push(Math.round((charTop(at - 1) - first) / line) + 1);
  }
  area.value = text;
  area.style.blockSize = "";
  area.style.minBlockSize = "";
  return { area, mirror, full, typed, shown };
}

describe("Mention Input geometry", () => {
  for (const [fontSize, dir] of [
    ["100%", "ltr"],
    ["116%", "ltr"],
    ["116%", "rtl"],
  ] as const) {
    test(`the mirror wraps as the textarea does, at ${fontSize} ${dir}`, async () => {
      document.documentElement.style.fontSize = fontSize;
      onTestFinished(() => {
        document.documentElement.style.fontSize = "";
      });
      for (const width of [240, 317, 480]) {
        const screen = await render(
          <div dir={dir} style={{ inlineSize: width }}>
            <MentionInput.Root items={PEOPLE} aria-label="C" defaultValue={LONG} maxRows={40} />
          </div>,
        );
        const { area, mirror, full, typed, shown } = lines();
        expect(typed).toEqual(shown);
        expect(Math.abs(full - mirror.scrollHeight)).toBeLessThanOrEqual(1);
        expect(rect(area).height).toBeCloseTo(rect(mirror).height, 0);
        expect(rect(area).width).toBeCloseTo(rect(mirror).width, 0);
        const style = (el: Element) => {
          const s = getComputedStyle(el);
          return [s.font, s.padding, s.letterSpacing, s.textAlign, s.direction, s.lineHeight];
        };
        expect(style(area)).toEqual(style(mirror));
        await screen.unmount();
      }
    });
  }

  test("grows from minRows to maxRows, then the text and mirror scroll together", async () => {
    await render(
      <div style={{ inlineSize: 320 }}>
        <MentionInput.Root items={PEOPLE} aria-label="C" minRows={2} maxRows={4} />
      </div>,
    );
    const area = part<HTMLTextAreaElement>("mention-input-textarea");
    const mirror = part("mention-input-highlight");
    const line = Number.parseFloat(getComputedStyle(area).lineHeight);
    const empty = rect(area).height;
    await userEvent.type(area, "1{Enter}2{Enter}3");
    expect(rect(area).height).toBeCloseTo(empty + line, 0);
    await userEvent.type(area, "{Enter}4{Enter}5{Enter}6");
    expect(rect(area).height).toBeCloseTo(empty + 2 * line, 0);
    await expect.poll(() => area.scrollTop).toBeGreaterThan(0);
    area.dispatchEvent(new Event("scroll"));
    await expect.poll(() => Math.abs(mirror.scrollTop - area.scrollTop)).toBeLessThanOrEqual(1);
  });

  for (const dir of ["ltr", "rtl"] as const) {
    test(`the list opens under the trigger character, ${dir}`, async () => {
      await render(
        <DirectionProvider direction={dir}>
          <div dir={dir} style={{ inlineSize: 600, paddingBlockStart: 20 }}>
            <MentionInput.Root items={PEOPLE} aria-label="C" />
          </div>
        </DirectionProvider>,
      );
      const area = part<HTMLTextAreaElement>("mention-input-textarea");
      area.focus();
      await userEvent.keyboard("first line{Enter}hello @");
      await expect.poll(() => document.querySelector('[role="listbox"]')).not.toBeNull();
      const mirror = part("mention-input-highlight");
      const node = mirror.firstChild as Text;
      const range = document.createRange();
      range.setStart(node, node.data.indexOf("@"));
      range.setEnd(node, node.data.indexOf("@") + 1);
      const at = range.getBoundingClientRect();
      const popup = () => part("mention-input-popup");
      await expect.poll(() => popup().hasAttribute("data-starting-style")).toBe(false);
      for (const animation of popup().getAnimations()) animation.finish();
      await expect.poll(() => rect(popup()).top - at.bottom).toBeGreaterThanOrEqual(0);
      expect(rect(popup()).top - at.bottom).toBeLessThan(14);
      // It starts where the character starts, unless the screen's side pushes it in.
      const edge = dir === "ltr" ? rect(popup()).left - at.left : rect(popup()).right - at.right;
      expect(Math.abs(edge)).toBeLessThan(2);
    });
  }

  test("the list follows its trigger as the text scrolls, and hides with it", async () => {
    const screen = await render(
      <div style={{ inlineSize: 320, paddingBlockEnd: 300 }}>
        <MentionInput.Root
          items={PEOPLE}
          aria-label="C"
          defaultValue={`a\n${"\n".repeat(8)}`}
          maxRows={3}
        />
      </div>,
    );
    const area = part<HTMLTextAreaElement>("mention-input-textarea");
    area.focus();
    area.setSelectionRange(2, 2);
    await userEvent.keyboard("@ra");
    await expect.poll(() => part("mention-input-popup")).not.toBeNull();
    const top = () => rect(part("mention-input-popup")).top;
    for (const a of part("mention-input-popup").getAnimations()) a.finish();
    const line = Number.parseFloat(getComputedStyle(area).lineHeight);
    scroll(area, 0);
    await expect.poll(() => part("mention-input-positioner").style.visibility).toBe("");
    const before = top();
    scroll(area, line);
    await expect.poll(() => Math.abs(before - top() - line)).toBeLessThanOrEqual(1);
    scroll(area, area.scrollHeight);
    await expect
      .poll(() => getComputedStyle(part("mention-input-positioner")).visibility)
      .toBe("hidden");
    scroll(area, 0);
    await expect
      .poll(() => getComputedStyle(part("mention-input-positioner")).visibility)
      .toBe("visible");
    await screen.unmount();
  });
});
