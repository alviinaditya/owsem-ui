import { vi } from "vitest";

const sleep = () => new Promise<void>((resolve) => setTimeout(resolve));

export interface FrameClock {
  /** Frames asked for since the clock was put in. */
  readonly asked: number;
  /** Draws one frame, 16 ms after the last, then lets React render what it set. */
  step: (times?: number) => Promise<void>;
  /** Steps until nothing asks for a frame: springs have arrived. */
  run: () => Promise<void>;
  restore: () => void;
}

/**
 * Takes requestAnimationFrame over, so a test draws the frames itself. A browser on a busy machine
 * may draw none for over a second, longer than a poll waits. Smooth scrolls and CSS transitions are
 * the browser's own, and this clock does not drive them.
 */
export function frameClock(): FrameClock {
  const native = window.requestAnimationFrame;
  const queued = new Map<number, FrameRequestCallback>();
  let id = 0;
  let asked = 0;
  let now = performance.now();
  const request = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    asked++;
    queued.set(++id, callback);
    return id;
  });
  const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation((handle) => {
    queued.delete(handle);
  });
  const draw = () => {
    const due = [...queued.values()];
    queued.clear();
    now += 16;
    for (const callback of due) callback(now);
  };
  return {
    get asked() {
      return asked;
    },
    async step(times = 1) {
      for (let i = 0; i < times; i++) {
        await sleep();
        draw();
      }
      await sleep();
    },
    async run() {
      // A few quiet turns: a frame is asked for after React has rendered.
      for (let turns = 0, quiet = 0; quiet < 3; turns++) {
        if (turns > 2000) throw new Error("frames did not stop");
        await sleep();
        if (queued.size === 0) quiet++;
        else {
          quiet = 0;
          draw();
        }
      }
    },
    restore() {
      request.mockRestore();
      cancel.mockRestore();
      // What is still waiting goes to the browser, so no scheduler is left thinking it is due.
      for (const callback of queued.values()) native(callback);
      queued.clear();
    },
  };
}
